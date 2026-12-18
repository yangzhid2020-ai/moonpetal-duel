// Deterministic screenshot poses via ?shot=cover|title|victory|defeat.
// Each pose builds a real game state through the same rules code a player
// uses, then freezes time so the capture is identical on every run.

import { G, makeRng, logLine } from './state.js';
import { startDuel, summonMinion, refreshHint } from './battle.js';
import { refreshIntent } from './ai.js';
import { burst, floatText } from './effects.js';
import { boardSlotCenter } from './layout.js';

function placeMinion(side, cardId, atk, hp, opts = {}) {
  const minion = summonMinion(side, cardId);
  if (atk !== undefined) minion.atk = atk;
  if (hp !== undefined) { minion.hp = hp; minion.maxHp = Math.max(hp, minion.maxHp); }
  minion.canAttack = opts.canAttack ?? side === 'player';
  minion.justPlayed = 0;
  if (opts.shield !== undefined) minion.shield = opts.shield;
  if (opts.frozen) { minion.frozen = true; minion.canAttack = false; }
  return minion;
}

// The cover: a packed mid-duel against Renji — full boards, a five-card
// readable hand, combo running, intent showing, a counter hit mid-flight.
function poseCover() {
  startDuel(1);
  G.turn = 6;
  G.player.hp = 22;
  G.rival.hp = 18;
  G.player.maxEnergy = 6;
  G.player.energy = 3;
  G.rival.maxEnergy = 6;
  G.rival.energy = 0;
  G.player.hand = ['ember-fox', 'meteor-kiss', 'sakura-dryad', 'star-blessing', 'frozen-lullaby'];
  G.rival.hand = ['gloom-wolf', 'meteor-kiss', 'magma-pup', 'night-witch'];
  G.player.deck = G.player.deck.slice(0, 14);
  G.rival.deck = G.rival.deck.slice(0, 11);
  G.player.discard = ['magma-pup', 'bubble-cat', 'moonlit-draw'];
  G.rival.discard = ['magma-pup', 'ember-fox'];

  placeMinion('rival', 'thorn-bear', 5, 3, { canAttack: false });
  placeMinion('rival', 'gloom-wolf', 4, 2, { canAttack: false });
  placeMinion('rival', 'dawn-knight', 4, 4, { canAttack: false, shield: true });
  placeMinion('rival', 'frost-owl', 3, 1, { canAttack: false });

  placeMinion('player', 'tide-serpent', 4, 5);
  placeMinion('player', 'dawn-knight', 6, 6, { shield: true });
  const fox = placeMinion('player', 'ember-fox', 3, 2);
  placeMinion('player', 'sakura-dryad', 2, 5);

  G.combo = 2;
  G.lastElement = 'fire';
  G.selection = { kind: 'minion', uid: fox.uid };
  G.log = [];
  logLine('Ember Fox attacks Thorn Bear.');
  logLine('Combo x2! Fire chain saves 1 energy.');
  logLine('Hana summons Ember Fox (3/2).');
  logLine("Renji's Dawn Knight shines with starlight.");
  logLine('Turn 6. Intent: Summoning Night Witch.');
  G.hint = 'Ember Fox ready — Thorn Bear is a COUNTER +2 target!';
  G.banner = '';
  G.bannerT = 0;
  refreshIntent();
  G.intent = { icon: '♟', label: 'Summoning Night Witch', detail: '6/4 shadow familiar — freeze it?', tone: 'summon' };

  const [bx, by] = boardSlotCenter('rival', 0);
  burst(bx, by, '#ff6a3d', 26, 230);
  floatText(bx + 10, by - 34, '-5', '#ff5d73', 36);
  const [fx, fy] = boardSlotCenter('player', 2);
  burst(fx, fy - 40, '#ffb7cf', 14, 150);
}

function poseResult(won) {
  startDuel(won ? 2 : 1);
  G.turn = won ? 9 : 8;
  G.player.hp = won ? 17 : 0;
  G.rival.hp = won ? 0 : 12;
  G.result = {
    won, stars: won ? 2 : 0, seconds: won ? 214 : 186, turns: G.turn,
    hpLeft: won ? 17 : 0, played: won ? 14 : 11, dealt: won ? 36 : 18,
    reward: won ? 'night-witch' : null,
  };
  G.phase = 'over';
  G.screen = won ? 'victory' : 'defeat';
  G.banner = '';
  G.bannerT = 0;
}

export function applyShotPose(params) {
  const shot = params.get('shot');
  if (!shot) return false;
  const seed = Number.parseInt(params.get('seed') || '7', 10);
  G.seed = Number.isFinite(seed) ? seed : 7;
  G.rng = makeRng(G.seed);
  G.frozen = true;
  G.time = 4.2;
  if (shot === 'cover' || shot === 'play') poseCover();
  else if (shot === 'victory' || shot === 'win') poseResult(true);
  else if (shot === 'defeat' || shot === 'lose') poseResult(false);
  else if (shot === 'title') { G.screen = 'title'; G.unlocked = 3; G.stars = [3, 2, 0]; }
  else { G.frozen = false; return false; }
  if (G.screen === 'duel') refreshHintKeep();
  return true;
}

function refreshHintKeep() {
  if (!G.hint) refreshHint();
}
