// Duel rules: setup, drawing, playing cards, attacks, spell resolution and
// win/loss detection. This module never draws; it mutates state, writes log
// lines and spawns effects at layout coordinates.

import { G, freshSide, nextUid, logLine, saveProgress, BOARD_LIMIT, HAND_LIMIT, ENERGY_CAP } from './state.js';
import { CARD_BY_ID, PLAYER_DECK, RIVALS, HERO_NAME } from './cards.js';
import { ELEMENTS, counterBonus } from './elements.js';
import { burst, floatText, screenShake, petalRain, clearEffects } from './effects.js';
import { boardSlotCenter, RIVAL_FACE, PLAYER_FACE } from './layout.js';
import * as sfx from './audio.js';

let turnHook = null;
// main.js registers the rival driver here so battle stays free of AI imports.
export function setTurnHook(fn) { turnHook = fn; }

export function otherSide(side) { return side === 'player' ? 'rival' : 'player'; }
export function sideName(side) { return side === 'player' ? HERO_NAME : RIVALS[G.rivalIndex].name; }
export function cardOf(minion) { return CARD_BY_ID[minion.cardId]; }

function shuffled(ids) {
  const deck = [...ids];
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(G.rng() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

export function startDuel(rivalIndex) {
  const rival = RIVALS[rivalIndex];
  G.rivalIndex = rivalIndex;
  G.screen = 'duel';
  G.showHelp = false;
  G.turn = 1;
  G.phase = 'player';
  G.busy = false;
  G.combo = 0;
  G.lastElement = null;
  G.log = [];
  G.selection = null;
  G.result = null;
  G.stats = { played: 0, dealt: 0, taken: 0 };
  G.startedAt = performance.now();
  clearEffects();

  G.player = freshSide();
  G.player.hp = G.player.maxHp = 30;
  G.player.deck = shuffled(PLAYER_DECK);
  G.player.maxEnergy = 1;
  G.player.energy = 1;

  G.rival = freshSide();
  G.rival.hp = G.rival.maxHp = rival.hp;
  G.rival.deck = shuffled(rival.deck);

  drawCards('player', 5);
  drawCards('rival', 4);
  showBanner(`DUEL ${rivalIndex + 1} — ${rival.name.toUpperCase()}`);
  logLine(`Duel ${rivalIndex + 1}: ${HERO_NAME} vs ${rival.name}, ${rival.title}.`);
  logLine('Play a familiar, then click it to attack.');
  refreshHint();
}

export function showBanner(text) {
  G.banner = text;
  G.bannerT = 1.5;
}

export function drawCards(sideKey, count) {
  const side = G[sideKey];
  let drawn = 0;
  for (let i = 0; i < count; i++) {
    if (side.deck.length === 0) {
      if (side.discard.length === 0) break;
      side.deck = shuffled(side.discard);
      side.discard = [];
      logLine(`${sideName(sideKey)} reshuffles the discard pile.`);
    }
    const id = side.deck.pop();
    if (side.hand.length < HAND_LIMIT) { side.hand.push(id); drawn++; }
    else { side.discard.push(id); logLine(`${sideName(sideKey)}'s hand is full — a card burns away.`); }
  }
  if (drawn > 0 && sideKey === 'player') sfx.sfxDraw();
  return drawn;
}

// Same-element chains discount the next card: the combo layer of the game.
export function effectiveCost(card) {
  return G.lastElement === card.element ? Math.max(0, card.cost - 1) : card.cost;
}

export function canAfford(sideKey, card) {
  return G[sideKey].energy >= effectiveCost(card);
}

function noteCombo(card) {
  if (G.lastElement === card.element) {
    G.combo += 1;
    logLine(`Combo x${G.combo}! ${ELEMENTS[card.element].name} chain saves 1 energy.`);
  } else {
    G.combo = 1;
  }
  G.lastElement = card.element;
}

export function summonMinion(sideKey, cardId) {
  const card = CARD_BY_ID[cardId];
  const minion = {
    uid: nextUid(), cardId, atk: card.atk, hp: card.hp, maxHp: card.hp,
    shield: card.keyword === 'shield' || card.keyword === 'rushShield',
    frozen: false,
    canAttack: card.keyword === 'rush' || card.keyword === 'rushShield',
    justPlayed: 0.45, hurtT: 0, lungeT: 0, lungeDir: sideKey === 'player' ? -1 : 1,
  };
  G[sideKey].board.push(minion);
  const [x, y] = boardSlotCenter(sideKey, G[sideKey].board.length - 1);
  burst(x, y, ELEMENTS[card.element].color, 18, 150);
  return minion;
}

function strongestMinion(sideKey) {
  return [...G[sideKey].board].sort((a, b) => b.atk - a.atk || b.hp - a.hp)[0] || null;
}

// On-play keyword effects resolve immediately and automatically, so a turn
// never stalls waiting for a second click.
function resolveOnPlay(sideKey, card) {
  const foe = otherSide(sideKey);
  if (card.keyword === 'draw') { drawCards(sideKey, 1); logLine(`${card.name} splashes up a card.`); }
  if (card.keyword === 'heal') { healHero(sideKey, 4); logLine(`${card.name} restores 4 life.`); }
  if (card.keyword === 'freeze') {
    const target = strongestMinion(foe);
    if (target) { target.frozen = true; target.canAttack = false; logLine(`${card.name} freezes ${cardOf(target).name}.`); }
  }
  if (card.keyword === 'zap') {
    const target = strongestMinion(foe);
    if (target) { logLine(`${card.name} zaps ${cardOf(target).name} for 2.`); damageMinion(foe, target, 2, card.element); }
    else damageHero(foe, 2);
  }
}

// Plays hand[index] for a side. Targeted spells need `target`; without one
// the call reports needsTarget and changes nothing, so input can ask.
export function playCard(sideKey, handIndex, target = null) {
  const side = G[sideKey];
  const cardId = side.hand[handIndex];
  if (!cardId) return { ok: false, reason: 'No card there.' };
  const card = CARD_BY_ID[cardId];
  const cost = effectiveCost(card);
  if (side.energy < cost) return { ok: false, reason: `Needs ${cost} energy.` };
  if (card.kind === 'minion' && side.board.length >= BOARD_LIMIT) {
    return { ok: false, reason: 'The table is full (4 familiars).' };
  }
  if (card.kind === 'spell' && card.target !== 'none' && !target) {
    return { ok: false, reason: 'Choose a target.', needsTarget: true };
  }

  side.energy -= cost;
  side.hand.splice(handIndex, 1);
  side.discard.push(cardId);
  noteCombo(card);
  if (sideKey === 'player') G.stats.played += 1;

  if (card.kind === 'minion') {
    const minion = summonMinion(sideKey, cardId);
    logLine(`${sideName(sideKey)} summons ${card.name} (${card.atk}/${card.hp}).`);
    sfx.sfxPlay();
    resolveOnPlay(sideKey, card);
    cleanupDead();
    return { ok: true, minion };
  }
  castSpell(sideKey, card, target);
  cleanupDead();
  checkDuelEnd();
  return { ok: true };
}

function castSpell(sideKey, card, target) {
  const foe = otherSide(sideKey);
  logLine(`${sideName(sideKey)} casts ${card.name}.`);
  sfx.sfxSpell();
  if (card.effect === 'damage') {
    if (target.kind === 'hero') damageHero(foe, card.amount);
    else {
      const minion = G[foe].board.find((m) => m.uid === target.uid);
      if (minion) damageMinion(foe, minion, card.amount, card.element);
    }
  } else if (card.effect === 'healDraw') {
    healHero(sideKey, card.amount);
    drawCards(sideKey, 1);
    sfx.sfxHeal();
  } else if (card.effect === 'aoe') {
    for (const minion of [...G[foe].board]) damageMinion(foe, minion, card.amount, card.element);
    screenShake(5);
  } else if (card.effect === 'buff') {
    const minion = G[sideKey].board.find((m) => m.uid === target.uid);
    if (minion) {
      minion.atk += card.amount;
      minion.hp += card.amount;
      minion.maxHp += card.amount;
      minion.shield = true;
      const [x, y] = minionCenter(sideKey, minion);
      burst(x, y, '#ffd23d', 22, 170);
      floatText(x, y - 60, '+2/+2 SHIELD', '#ffd23d', 24);
      logLine(`${cardOf(minion).name} shines with starlight.`);
    }
  } else if (card.effect === 'freeze') {
    const minion = G[foe].board.find((m) => m.uid === target.uid);
    if (minion) {
      minion.frozen = true;
      minion.canAttack = false;
      const [x, y] = minionCenter(foe, minion);
      burst(x, y, '#aee6ff', 20, 140);
      floatText(x, y - 60, 'FROZEN', '#aee6ff', 26);
      logLine(`${cardOf(minion).name} is frozen solid.`);
    }
    drawCards(sideKey, 1);
  } else if (card.effect === 'draw') {
    drawCards(sideKey, card.amount);
  }
}

export function minionCenter(sideKey, minion) {
  const index = G[sideKey].board.indexOf(minion);
  return boardSlotCenter(sideKey, Math.max(0, index));
}

export function healHero(sideKey, amount) {
  const side = G[sideKey];
  const healed = Math.min(amount, side.maxHp - side.hp);
  side.hp += healed;
  const face = sideKey === 'player' ? PLAYER_FACE : RIVAL_FACE;
  if (healed > 0) floatText(face.x + 70, face.y - 26, `+${healed}`, '#7be495', 28);
  return healed;
}

export function damageHero(sideKey, amount) {
  const side = G[sideKey];
  let remaining = amount;
  if (side.shield > 0) {
    const absorbed = Math.min(side.shield, remaining);
    side.shield -= absorbed;
    remaining -= absorbed;
  }
  side.hp -= remaining;
  const face = sideKey === 'player' ? PLAYER_FACE : RIVAL_FACE;
  floatText(face.x + 78, face.y - 30, `-${amount}`, '#ff5d73', 34);
  burst(face.x, face.y, '#ff5d73', 16, 190);
  screenShake(6);
  sfx.sfxHit();
  if (sideKey === 'rival') G.stats.dealt += amount; else G.stats.taken += amount;
  logLine(`${sideName(sideKey)} takes ${amount} damage (${Math.max(0, side.hp)} life left).`);
  checkDuelEnd();
}

// Element counters add +2 and announce themselves, which is the readable
// counterplay the whole ring exists for.
export function damageMinion(sideKey, minion, amount, attackerElement = null) {
  const card = cardOf(minion);
  let total = amount;
  if (attackerElement && counterBonus(attackerElement, card.element) > 0) {
    total += 2;
    const [cx, cy] = minionCenter(sideKey, minion);
    floatText(cx, cy - 88, 'COUNTER +2!', '#ffd23d', 24);
    sfx.sfxCounter();
  }
  const [x, y] = minionCenter(sideKey, minion);
  if (minion.shield) {
    minion.shield = false;
    floatText(x, y - 58, 'SHIELD!', '#aee6ff', 24);
    burst(x, y, '#aee6ff', 14, 150);
    logLine(`${card.name}'s shield absorbs the hit.`);
    return 0;
  }
  minion.hp -= total;
  minion.hurtT = 0.35;
  floatText(x, y - 58, `-${total}`, '#ff5d73', 30);
  burst(x, y, ELEMENTS[card.element].color, 14, 170);
  sfx.sfxHit();
  return total;
}

export function cleanupDead() {
  for (const sideKey of ['player', 'rival']) {
    const side = G[sideKey];
    for (let i = side.board.length - 1; i >= 0; i--) {
      if (side.board[i].hp <= 0) {
        const [x, y] = boardSlotCenter(sideKey, i);
        burst(x, y, '#ffb7cf', 26, 220);
        logLine(`${cardOf(side.board[i]).name} bursts into petals.`);
        side.discard.push(side.board[i].cardId);
        side.board.splice(i, 1);
      }
    }
  }
}

// Guard familiars must be attacked before anything behind them.
export function legalAttackTargets(attackerSide) {
  const foe = otherSide(attackerSide);
  const guards = G[foe].board.filter((m) => cardOf(m).keyword === 'guard');
  if (guards.length > 0) return guards.map((m) => ({ kind: 'minion', side: foe, uid: m.uid }));
  return [
    ...G[foe].board.map((m) => ({ kind: 'minion', side: foe, uid: m.uid })),
    { kind: 'hero', side: foe },
  ];
}

export function attackWith(sideKey, attackerUid, target) {
  const foe = otherSide(sideKey);
  const attacker = G[sideKey].board.find((m) => m.uid === attackerUid);
  if (!attacker || !attacker.canAttack || attacker.frozen) {
    return { ok: false, reason: 'That familiar cannot attack yet.' };
  }
  const legal = legalAttackTargets(sideKey);
  const isLegal = legal.some((t) => t.kind === target.kind && t.uid === target.uid);
  if (!isLegal) return { ok: false, reason: 'A Guard familiar blocks the way!' };

  attacker.canAttack = false;
  attacker.lungeT = 0.32;
  const atkCard = cardOf(attacker);
  if (target.kind === 'hero') {
    logLine(`${atkCard.name} strikes ${sideName(foe)} for ${attacker.atk}.`);
    damageHero(foe, attacker.atk);
    if (atkCard.keyword === 'lifesteal') healHero(sideKey, attacker.atk);
  } else {
    const defender = G[foe].board.find((m) => m.uid === target.uid);
    if (!defender) return { ok: false, reason: 'Target is gone.' };
    const defCard = cardOf(defender);
    logLine(`${atkCard.name} attacks ${defCard.name}.`);
    damageMinion(foe, defender, attacker.atk, atkCard.element);
    if (atkCard.keyword === 'lifesteal') healHero(sideKey, attacker.atk);
    // The defender bites back with its own attack value.
    if (defender.hp > 0) damageMinion(sideKey, attacker, defender.atk, defCard.element);
  }
  cleanupDead();
  checkDuelEnd();
  return { ok: true };
}

export function beginTurn(sideKey) {
  const side = G[sideKey];
  side.maxEnergy = Math.min(ENERGY_CAP, side.maxEnergy + 1);
  side.energy = side.maxEnergy;
  for (const minion of side.board) minion.canAttack = !minion.frozen;
  G.combo = 0;
  G.lastElement = null;
  drawCards(sideKey, 1);
}

export function endTurn(sideKey) {
  for (const minion of G[sideKey].board) minion.frozen = false;
  if (sideKey === 'player') {
    G.phase = 'rival';
    G.selection = null;
    showBanner(`${RIVALS[G.rivalIndex].name.toUpperCase()}'S TURN`);
    sfx.sfxTurn();
    if (turnHook) turnHook();
  } else {
    G.turn += 1;
    G.phase = 'player';
    beginTurn('player');
    showBanner('YOUR TURN');
    sfx.sfxTurn();
    refreshHint();
  }
}

export function refreshHint() {
  if (G.phase !== 'player') { G.hint = `${RIVALS[G.rivalIndex].name} is plotting...`; return; }
  const playable = G.player.hand.some((id) => canAfford('player', CARD_BY_ID[id]));
  const canAttack = G.player.board.some((m) => m.canAttack && !m.frozen);
  if (playable && canAttack) G.hint = 'Play a card or click a glowing familiar to attack.';
  else if (playable) G.hint = 'Click a card in your hand to play it. Chain one element for a combo discount.';
  else if (canAttack) G.hint = 'Click a glowing familiar, then its target.';
  else G.hint = 'Nothing left to do — press END TURN (E).';
}

export function checkDuelEnd() {
  if (G.screen !== 'duel') return false;
  if (G.rival.hp > 0 && G.player.hp > 0) return false;
  const won = G.rival.hp <= 0;
  G.phase = 'over';
  G.busy = false;
  G.selection = null;
  const seconds = Math.max(1, Math.round((performance.now() - G.startedAt) / 1000));
  const stars = won ? (G.player.hp >= 20 ? 3 : G.player.hp >= 10 ? 2 : 1) : 0;
  G.result = {
    won, stars, seconds, turns: G.turn,
    hpLeft: Math.max(0, G.player.hp),
    played: G.stats.played, dealt: G.stats.dealt,
    reward: won ? ['star-phoenix', 'cinder-drake', 'night-witch'][G.rivalIndex] : null,
  };
  if (won) {
    G.stars[G.rivalIndex] = Math.max(G.stars[G.rivalIndex], stars);
    G.unlocked = Math.max(G.unlocked, Math.min(3, G.rivalIndex + 2));
    saveProgress();
    petalRain(110);
    sfx.sfxVictory();
    logLine(`${RIVALS[G.rivalIndex].name} bows to the moonpetal duelist!`);
  } else {
    sfx.sfxDefeat();
    logLine(`${HERO_NAME} falls beneath the festival lanterns.`);
  }
  // Let the final blow land visually before the result screen takes over.
  setTimeout(() => { if (G.phase === 'over') G.screen = won ? 'victory' : 'defeat'; }, G.frozen ? 0 : 900);
  return true;
}
