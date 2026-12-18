// The rival duelist. Her plan for next turn is computed openly and shown as
// an intent badge, so the player can counter it — freeze the attacker, kill
// the summon target, or race her face. Smarter rivals pick better trades.

import { G, logLine } from './state.js';
import { CARD_BY_ID, RIVALS } from './cards.js';
import { elementCounters } from './elements.js';
import {
  beginTurn, endTurn, playCard, attackWith, canAfford, effectiveCost,
  legalAttackTargets, cardOf, checkDuelEnd, refreshHint,
} from './battle.js';

// Reads the rival's hand and board and announces her most likely move.
export function computeIntent() {
  const rival = G.rival;
  const smart = RIVALS[G.rivalIndex].smart;
  const nextEnergy = Math.min(8, rival.maxEnergy + 1);

  const affordable = rival.hand
    .map((id) => CARD_BY_ID[id])
    .filter((c) => c.cost <= nextEnergy + 1)
    .sort((a, b) => b.cost - a.cost);
  const bigSpell = affordable.find((c) => c.kind === 'spell' && (c.effect === 'damage' || c.effect === 'aoe'));
  const bigMinion = affordable.find((c) => c.kind === 'minion');
  const readyAttackers = rival.board.filter((m) => !m.frozen);
  const boardPower = readyAttackers.reduce((sum, m) => sum + m.atk, 0);

  if (boardPower >= G.player.hp && boardPower > 0) {
    return { icon: '⚔', label: 'Lethal next turn!', detail: `${boardPower} damage aimed at you`, tone: 'danger' };
  }
  if (smart >= 1 && bigSpell && G.player.board.length >= 2) {
    return { icon: '✦', label: `Casting ${bigSpell.name}`, detail: bigSpell.text, tone: 'spell' };
  }
  if (bigMinion && rival.board.length < 4) {
    return { icon: '♟', label: `Summoning ${bigMinion.name}`, detail: `${bigMinion.atk}/${bigMinion.hp} ${bigMinion.element} familiar`, tone: 'summon' };
  }
  if (readyAttackers.length > 0) {
    const strongest = [...readyAttackers].sort((a, b) => b.atk - a.atk)[0];
    return { icon: '⚔', label: `${cardOf(strongest).name} attacks`, detail: `${boardPower} total attack ready`, tone: 'attack' };
  }
  if (bigSpell) {
    return { icon: '✦', label: `Casting ${bigSpell.name}`, detail: bigSpell.text, tone: 'spell' };
  }
  return { icon: '☾', label: 'Gathering petals', detail: 'Drawing and waiting', tone: 'wait' };
}

export function refreshIntent() {
  G.intent = G.screen === 'duel' ? computeIntent() : null;
}

// Picks a spell target the way a person would: finish a minion, else face.
function chooseSpellTarget(card) {
  if (card.effect === 'damage') {
    const killable = G.player.board
      .filter((m) => m.hp <= card.amount + (elementCounters(card.element, cardOf(m).element) ? 2 : 0))
      .sort((a, b) => b.atk - a.atk)[0];
    if (killable) return { kind: 'minion', side: 'player', uid: killable.uid };
    return { kind: 'hero', side: 'player' };
  }
  if (card.effect === 'freeze') {
    const threat = [...G.player.board].sort((a, b) => b.atk - a.atk)[0];
    return threat ? { kind: 'minion', side: 'player', uid: threat.uid } : null;
  }
  if (card.effect === 'buff') {
    const ally = [...G.rival.board].sort((a, b) => b.atk - a.atk)[0];
    return ally ? { kind: 'minion', side: 'rival', uid: ally.uid } : null;
  }
  return null;
}

function chooseAttackTarget(attacker) {
  const smart = RIVALS[G.rivalIndex].smart;
  const legal = legalAttackTargets('rival');
  const atkCard = cardOf(attacker);
  const minionTargets = legal.filter((t) => t.kind === 'minion')
    .map((t) => G.player.board.find((m) => m.uid === t.uid))
    .filter(Boolean);

  if (smart >= 1) {
    // Take a counter trade that kills for free, or any clean kill.
    const goodTrade = minionTargets.find((m) => {
      const dmg = attacker.atk + (elementCounters(atkCard.element, cardOf(m).element) ? 2 : 0);
      return dmg >= m.hp && m.atk < attacker.hp;
    });
    if (goodTrade) return { kind: 'minion', side: 'player', uid: goodTrade.uid };
    const mustKill = minionTargets.find((m) => m.atk >= 5);
    if (mustKill) return { kind: 'minion', side: 'player', uid: mustKill.uid };
  }
  const hero = legal.find((t) => t.kind === 'hero');
  if (hero && (smart === 0 || G.player.hp <= 14 || minionTargets.length === 0)) return hero;
  if (minionTargets.length > 0) {
    const weakest = [...minionTargets].sort((a, b) => a.hp - b.hp)[0];
    return { kind: 'minion', side: 'player', uid: weakest.uid };
  }
  return hero || legal[0];
}

// One rival action per call; returns true while she still has moves. Playing
// the announced intent first keeps the badge honest.
function rivalStep() {
  if (G.screen !== 'duel' || G.phase !== 'rival') return false;

  // Play cards: prefer the announced summon/spell, then anything affordable,
  // chaining elements for the combo discount when possible.
  const hand = G.rival.hand.map((id, index) => ({ card: CARD_BY_ID[id], index }));
  const playable = hand.filter(({ card }) => {
    if (!canAfford('rival', card)) return false;
    if (card.kind === 'minion' && G.rival.board.length >= 4) return false;
    if (card.kind === 'spell' && card.target !== 'none' && !chooseSpellTarget(card)) return false;
    if (card.effect === 'aoe' && G.player.board.length === 0) return false;
    if (card.effect === 'healDraw' && G.rival.hp > G.rival.maxHp - 3 && G.rival.hand.length > 3) return false;
    return true;
  }).sort((a, b) => {
    const chainA = G.lastElement === a.card.element ? 1 : 0;
    const chainB = G.lastElement === b.card.element ? 1 : 0;
    return chainB - chainA || effectiveCost(b.card) - effectiveCost(a.card);
  });

  if (playable.length > 0 && G.rival.energy > 0) {
    const { card, index } = playable[0];
    const target = card.kind === 'spell' ? chooseSpellTarget(card) : null;
    const result = playCard('rival', index, target);
    if (result.ok) return true;
  }

  const attacker = G.rival.board.find((m) => m.canAttack && !m.frozen && m.atk > 0);
  if (attacker) {
    const target = chooseAttackTarget(attacker);
    if (target) {
      const result = attackWith('rival', attacker.uid, target);
      if (result.ok) return true;
      attacker.canAttack = false;
      return true;
    }
  }
  return false;
}

// Drives the whole rival turn with pauses so each move can be watched.
export function runRivalTurn() {
  if (G.screen !== 'duel') return;
  G.busy = true;
  beginTurn('rival');
  refreshHint();
  const step = () => {
    if (G.screen !== 'duel' || G.phase !== 'rival') { G.busy = false; return; }
    if (checkDuelEnd()) { G.busy = false; return; }
    let moved = false;
    try { moved = rivalStep(); } catch { moved = false; }
    if (moved && G.phase === 'rival' && G.screen === 'duel') {
      setTimeout(step, 620);
    } else {
      G.busy = false;
      if (G.phase === 'rival' && G.screen === 'duel') {
        endTurn('rival');
        refreshIntent();
        logLine(`Turn ${G.turn}. ${G.intent ? `Intent: ${G.intent.label}.` : ''}`);
      }
    }
  };
  setTimeout(step, 700);
}
