// One shared game state object. Every module reads and mutates G; rendering
// never owns rules, and rules never draw. Keeping the whole duel in one plain
// object makes the screenshot poses and the smoke test trivial to drive.

export const VIEW_W = 1280;
export const VIEW_H = 720;
export const BOARD_LIMIT = 4;
export const HAND_LIMIT = 7;
export const ENERGY_CAP = 8;

let uidCounter = 1;
export function nextUid() { return uidCounter++; }

// Small deterministic PRNG so screenshot poses and shuffles can be seeded.
export function makeRng(seed) {
  let s = (seed >>> 0) || 1;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export const G = {
  screen: 'title',          // title | duel | victory | defeat
  showHelp: false,
  rivalIndex: 0,
  unlocked: 1,              // duels available on the title screen
  stars: [0, 0, 0],
  seed: 7,
  rng: makeRng(7),
  frozen: false,            // screenshot poses hold still
  time: 0,
  mouse: { x: -99, y: -99 },
  buttons: [],              // rebuilt every frame by the renderers
  ui: {},                   // hitboxes the smoke test and input share

  turn: 1,
  phase: 'player',          // player | rival | over
  busy: false,              // an animation or the rival is mid-move
  banner: '',               // centre-screen turn banner text
  bannerT: 0,
  hint: '',
  log: [],
  combo: 0,                 // same-element chain this turn
  lastElement: null,
  startedAt: 0,
  stats: { played: 0, dealt: 0, taken: 0 },

  player: freshSide(),
  rival: freshSide(),
  intent: null,             // what the rival plans next, shown to the player
  selection: null,          // { kind: 'hand'|'minion', index } | { kind:'minion', uid }
  hoverHand: -1,
  result: null,             // victory/defeat summary
};

export function freshSide() {
  return {
    hp: 30, maxHp: 30, shield: 0,
    energy: 0, maxEnergy: 0,
    deck: [], hand: [], board: [], discard: [],
  };
}

export function logLine(text) {
  G.log.unshift(text);
  if (G.log.length > 6) G.log.length = 6;
}

export function loadProgress() {
  try {
    const raw = localStorage.getItem('moonpetal-progress-v1');
    if (!raw) return;
    const saved = JSON.parse(raw);
    if (Array.isArray(saved.stars)) G.stars = saved.stars.slice(0, 3).map((n) => n | 0);
    if (saved.unlocked >= 1 && saved.unlocked <= 3) G.unlocked = saved.unlocked;
  } catch { /* a fresh circuit is fine too */ }
}

export function saveProgress() {
  try {
    localStorage.setItem('moonpetal-progress-v1',
      JSON.stringify({ stars: G.stars, unlocked: G.unlocked }));
  } catch { /* progress is a nicety, never a blocker */ }
}
