// Moonpetal Duel — entry point. Owns the canvas, the frame loop, screen
// routing and button actions; every other module owns one slice of the game.

import { G, VIEW_W, VIEW_H, loadProgress } from './state.js';
import { startDuel, endTurn, setTurnHook } from './battle.js';
import { runRivalTurn, refreshIntent } from './ai.js';
import { drawDuel } from './render-table.js';
import { drawTitle, drawResult, drawHelpOverlay } from './screens.js';
import { handleClick, handleHover, handleKey, setActionHandler } from './input.js';
import { tickEffects, drawEffects, shakeOffset } from './effects.js';
import { applyShotPose } from './shots.js';
import { isMuted, setMuted, sfxTurn } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');

function fitCanvas() {
  const scale = Math.min(window.innerWidth / VIEW_W, window.innerHeight / VIEW_H);
  canvas.width = Math.round(VIEW_W * scale * window.devicePixelRatio);
  canvas.height = Math.round(VIEW_H * scale * window.devicePixelRatio);
  canvas.style.width = `${Math.round(VIEW_W * scale)}px`;
  canvas.style.height = `${Math.round(VIEW_H * scale)}px`;
}
window.addEventListener('resize', fitCanvas);
fitCanvas();

function toGameCoords(event) {
  const rect = canvas.getBoundingClientRect();
  return [
    (event.clientX - rect.left) / rect.width * VIEW_W,
    (event.clientY - rect.top) / rect.height * VIEW_H,
  ];
}

canvas.addEventListener('pointermove', (event) => {
  const [x, y] = toGameCoords(event);
  handleHover(x, y);
});
canvas.addEventListener('pointerdown', (event) => {
  const [x, y] = toGameCoords(event);
  handleHover(x, y);
  handleClick(x, y);
});
window.addEventListener('keydown', (event) => {
  if ([' ', 'ArrowUp', 'ArrowDown'].includes(event.key)) event.preventDefault();
  handleKey(event.key);
});

function runAction(action) {
  if (action === 'help') { G.showHelp = !G.showHelp; return; }
  if (action === 'mute') { setMuted(!isMuted()); return; }
  if (action === 'title') {
    G.screen = 'title';
    G.showHelp = false;
    G.phase = 'player';
    G.busy = false;
    return;
  }
  if (action === 'endTurn') {
    if (G.screen === 'duel' && G.phase === 'player' && !G.busy) endTurn('player');
    return;
  }
  if (action.startsWith('duel:')) {
    const index = Number.parseInt(action.slice(5), 10);
    startDuel(index);
    refreshIntent();
    sfxTurn();
  }
}
setActionHandler(runAction);
setTurnHook(runRivalTurn);

loadProgress();
applyShotPose(new URLSearchParams(window.location.search));

// Exposed for the headless smoke test: real state, real clicks.
window.__moonpetal = G;

let lastStamp = performance.now();
let lastStatus = '';
function frame(stamp) {
  const dt = Math.min(0.05, (stamp - lastStamp) / 1000);
  lastStamp = stamp;
  if (!G.frozen) {
    G.time += dt;
    if (G.bannerT > 0) G.bannerT -= dt;
    for (const side of [G.player, G.rival]) {
      for (const minion of side.board) {
        if (minion.justPlayed > 0) minion.justPlayed -= dt;
        if (minion.hurtT > 0) minion.hurtT -= dt;
        if (minion.lungeT > 0) minion.lungeT -= dt;
      }
    }
    tickEffects(dt);
  }

  ctx.setTransform(canvas.width / VIEW_W, 0, 0, canvas.height / VIEW_H, 0, 0);
  const [sx, sy] = shakeOffset();
  ctx.translate(sx, sy);
  G.buttons = [];
  if (G.screen === 'title') drawTitle(ctx);
  else if (G.screen === 'victory') drawResult(ctx, true);
  else if (G.screen === 'defeat') drawResult(ctx, false);
  else drawDuel(ctx);
  drawEffects(ctx);
  if (G.showHelp) drawHelpOverlay(ctx);

  const line = G.screen === 'duel'
    ? `Turn ${G.turn}. You ${Math.max(0, G.player.hp)} life, rival ${Math.max(0, G.rival.hp)} life. ${G.hint}`
    : `Moonpetal Duel, ${G.screen} screen.`;
  if (line !== lastStatus) { status.textContent = line; lastStatus = line; }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
