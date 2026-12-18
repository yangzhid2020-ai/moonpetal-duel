// Mouse and keyboard control. Clicks are resolved against the hitboxes the
// last render recorded: buttons first, then hand, board and portraits. The
// selection model is "pick a card or familiar, then pick its target".

import { G } from './state.js';
import { CARD_BY_ID } from './cards.js';
import {
  playCard, attackWith, endTurn, canAfford, refreshHint, cardOf,
} from './battle.js';
import { refreshIntent } from './ai.js';
import * as sfx from './audio.js';

let actionHandler = null;
export function setActionHandler(fn) { actionHandler = fn; }

function inside(x, y, rect) {
  return x >= rect.x && x <= rect.x + rect.w && y >= rect.y && y <= rect.y + rect.h;
}

function deny(reason) {
  G.hint = reason;
  sfx.sfxError();
}

function afterPlayerAction() {
  refreshIntent();
  refreshHint();
}

// Clicking a hand card: familiars and untargeted spells resolve at once,
// targeted spells arm the selection and wait for a target click.
function clickHandCard(index) {
  const card = CARD_BY_ID[G.player.hand[index]];
  if (!card) return;
  if (!canAfford('player', card)) { deny(`${card.name} needs more energy.`); return; }
  if (card.kind === 'spell' && card.target !== 'none') {
    if (G.selection?.kind === 'hand' && G.selection.index === index) {
      G.selection = null;
      refreshHint();
    } else {
      G.selection = { kind: 'hand', index };
      G.hint = card.target === 'allyMinion'
        ? `${card.name}: click one of your familiars.`
        : card.target === 'enemyMinion'
          ? `${card.name}: click an enemy familiar.`
          : `${card.name}: click an enemy familiar or the rival portrait.`;
      sfx.sfxDraw();
    }
    return;
  }
  const result = playCard('player', index);
  if (!result.ok) { deny(result.reason); return; }
  G.selection = null;
  afterPlayerAction();
}

function clickOwnMinion(uid) {
  // A buff spell is waiting for an ally target.
  if (G.selection?.kind === 'hand') {
    const card = CARD_BY_ID[G.player.hand[G.selection.index]];
    if (card?.target === 'allyMinion') {
      const result = playCard('player', G.selection.index, { kind: 'minion', side: 'player', uid });
      G.selection = null;
      if (!result.ok) deny(result.reason); else afterPlayerAction();
      return;
    }
  }
  const minion = G.player.board.find((m) => m.uid === uid);
  if (!minion) return;
  if (minion.frozen) { deny(`${cardOf(minion).name} is frozen this turn.`); return; }
  if (!minion.canAttack) { deny(`${cardOf(minion).name} cannot attack yet (Rush familiars can).`); return; }
  G.selection = G.selection?.uid === uid ? null : { kind: 'minion', uid };
  G.hint = G.selection
    ? `${cardOf(minion).name} ready — click an enemy familiar or the rival portrait.`
    : '';
  if (!G.selection) refreshHint();
  sfx.sfxDraw();
}

function clickEnemyTarget(target) {
  if (G.selection?.kind === 'hand') {
    const card = CARD_BY_ID[G.player.hand[G.selection.index]];
    if (card?.target === 'enemy' || (card?.target === 'enemyMinion' && target.kind === 'minion')) {
      const result = playCard('player', G.selection.index, target);
      G.selection = null;
      if (!result.ok) deny(result.reason); else afterPlayerAction();
      return true;
    }
    if (card) { deny(`${card.name} needs a different target.`); return true; }
  }
  if (G.selection?.kind === 'minion') {
    const result = attackWith('player', G.selection.uid, target);
    G.selection = null;
    if (!result.ok) deny(result.reason); else afterPlayerAction();
    return true;
  }
  return false;
}

export function handleClick(x, y) {
  // Buttons sit on top of everything else.
  for (let i = G.buttons.length - 1; i >= 0; i--) {
    const btn = G.buttons[i];
    if (!btn.disabled && inside(x, y, btn)) {
      if (actionHandler) actionHandler(btn.action);
      return;
    }
  }
  if (G.screen !== 'duel' || G.showHelp) return;
  if (G.phase !== 'player' || G.busy) return;

  // Hand first (it overlaps the player bar), newest card on top.
  const handRects = G.ui.handRects || [];
  for (let i = handRects.length - 1; i >= 0; i--) {
    if (inside(x, y, handRects[i])) { clickHandCard(handRects[i].index); return; }
  }
  const rivalRects = G.ui.boardRects?.rival || [];
  for (const rect of rivalRects) {
    if (inside(x, y, rect)) {
      if (!clickEnemyTarget({ kind: 'minion', side: 'rival', uid: rect.uid })) {
        const minion = G.rival.board.find((m) => m.uid === rect.uid);
        if (minion) G.hint = `${cardOf(minion).name}: ${minion.atk} ATK / ${minion.hp} HP, ${cardOf(minion).element}.`;
      }
      return;
    }
  }
  const face = G.ui.rivalFace;
  if (face && Math.hypot(x - face.x, y - face.y) <= face.r + 6) {
    if (!clickEnemyTarget({ kind: 'hero', side: 'rival' })) {
      G.hint = 'Select a glowing familiar first, then click the rival to strike her directly.';
    }
    return;
  }
  const ownRects = G.ui.boardRects?.player || [];
  for (const rect of ownRects) {
    if (inside(x, y, rect)) { clickOwnMinion(rect.uid); return; }
  }
  G.selection = null;
  refreshHint();
}

export function handleHover(x, y) {
  G.mouse.x = x;
  G.mouse.y = y;
  G.hoverHand = -1;
  if (G.screen !== 'duel') return;
  const handRects = G.ui.handRects || [];
  for (let i = handRects.length - 1; i >= 0; i--) {
    if (inside(x, y, handRects[i])) { G.hoverHand = handRects[i].index; break; }
  }
}

export function handleKey(key) {
  const k = key.toLowerCase();
  if (k === 'h') { if (actionHandler) actionHandler('help'); return; }
  if (k === 's') { if (actionHandler) actionHandler('mute'); return; }
  if (G.screen !== 'duel' || G.showHelp) return;
  if (k === 'escape') { G.selection = null; refreshHint(); return; }
  if (G.phase !== 'player' || G.busy) return;
  if (k === 'e' || k === 'enter') { endTurn('player'); return; }
  const num = Number.parseInt(k, 10);
  if (num >= 1 && num <= G.player.hand.length) clickHandCard(num - 1);
}
