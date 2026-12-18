// Title, victory, defeat and the how-to-play overlay. The title screen is
// also the ladder: three rival cards with stars and locks, Hana's portrait,
// the rules in brief, and the whole 21-card pool as a thumbnail wall.

import { G } from './state.js';
import { CARDS, CARD_BY_ID, RIVALS, HERO_NAME, HERO_LOOK } from './cards.js';
import { drawDuelist } from './characters.js';
import { drawCardFace, roundRectPath } from './card-art.js';
import { drawBackdrop, drawButton, addButton } from './render-table.js';

function panel(ctx, x, y, w, h, fill = 'rgba(24,28,58,0.9)') {
  roundRectPath(ctx, x, y, w, h, 16);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = 'rgba(255,183,207,0.45)';
  ctx.stroke();
}

function starRow(ctx, cx, y, earned, size = 17) {
  for (let i = 0; i < 3; i++) {
    ctx.font = `${size * 1.7}px "Trebuchet MS", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = i < earned ? '#ffd23d' : 'rgba(255,255,255,0.28)';
    ctx.fillText('★', cx + (i - 1) * size * 2.1, y);
  }
}

export function drawTitle(ctx) {
  drawBackdrop(ctx, 0.08);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.save();
  ctx.shadowColor = 'rgba(255,143,179,0.8)';
  ctx.shadowBlur = 26;
  ctx.fillStyle = '#fff6ea';
  ctx.font = '900 66px "Trebuchet MS", sans-serif';
  ctx.fillText('MOONPETAL DUEL', 700, 58);
  ctx.restore();
  ctx.fillStyle = '#ffd9e6';
  ctx.font = '700 20px "Trebuchet MS", sans-serif';
  ctx.fillText('✦  Starfall Circuit — an anime card battler under the festival moon  ✦', 700, 102);

  // Hana's portrait panel.
  panel(ctx, 28, 128, 262, 384);
  ctx.save();
  roundRectPath(ctx, 40, 140, 238, 250, 14);
  ctx.clip();
  const grad = ctx.createLinearGradient(0, 140, 0, 390);
  grad.addColorStop(0, '#ffd9e6');
  grad.addColorStop(1, '#ff8fb3');
  ctx.fillStyle = grad;
  ctx.fillRect(40, 140, 238, 250);
  drawDuelist(ctx, 159, 252, 92, HERO_LOOK, 'smile');
  ctx.restore();
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 28px "Trebuchet MS", sans-serif';
  ctx.fillText(HERO_NAME, 159, 418);
  ctx.fillStyle = '#ffb7cf';
  ctx.font = '700 15px "Trebuchet MS", sans-serif';
  ctx.fillText('Moonpetal Duelist · 30 ♥', 159, 444);
  ctx.fillStyle = '#c9d2f2';
  ctx.font = '600 13.5px "Trebuchet MS", sans-serif';
  ctx.fillText('Chain one element for combo', 159, 472);
  ctx.fillText('discounts. Counter with +2.', 159, 492);

  // Rival ladder cards.
  RIVALS.forEach((rival, i) => {
    const x = 314 + i * 318;
    const y = 128;
    const w = 302;
    const h = 384;
    const locked = i >= G.unlocked;
    panel(ctx, x, y, w, h, locked ? 'rgba(20,22,44,0.92)' : 'rgba(24,28,58,0.92)');
    ctx.save();
    roundRectPath(ctx, x + 12, y + 12, w - 24, 196, 14);
    ctx.clip();
    const tones = [['#bfe9ff', '#3fa7d6'], ['#ffd9c4', '#e8503a'], ['#e4d8ff', '#5b3a9e']][i];
    const g2 = ctx.createLinearGradient(0, y, 0, y + 208);
    g2.addColorStop(0, tones[0]);
    g2.addColorStop(1, tones[1]);
    ctx.fillStyle = g2;
    ctx.fillRect(x + 12, y + 12, w - 24, 196);
    drawDuelist(ctx, x + w / 2, y + 112, 74, rival.look, locked ? 'defeated' : 'determined');
    if (locked) {
      ctx.fillStyle = 'rgba(12,14,34,0.55)';
      ctx.fillRect(x + 12, y + 12, w - 24, 196);
      ctx.font = '52px "Trebuchet MS", sans-serif';
      ctx.fillText('🔒', x + w / 2, y + 112);
    }
    ctx.restore();
    ctx.fillStyle = '#ffe9a8';
    ctx.font = '900 15px "Trebuchet MS", sans-serif';
    ctx.fillText(`DUEL ${i + 1}`, x + w / 2, y + 232);
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 27px "Trebuchet MS", sans-serif';
    ctx.fillText(rival.name, x + w / 2, y + 262);
    ctx.fillStyle = '#ffb7cf';
    ctx.font = '700 14.5px "Trebuchet MS", sans-serif';
    ctx.fillText(`${rival.title} · ${rival.hp} ♥`, x + w / 2, y + 288);
    starRow(ctx, x + w / 2, y + 316, G.stars[i], 13);
    const label = locked ? 'LOCKED — WIN DUEL ' + i : G.stars[i] > 0 ? 'REMATCH ▸' : 'START DUEL ▸';
    drawButton(ctx, x + 36, y + 334, w - 72, 40, label, { primary: !locked, disabled: locked, fontSize: 18 });
    addButton(x + 36, y + 334, w - 72, 40, label, `duel:${i}`, { disabled: locked });
  });

  // How-to strip and the full card-pool wall.
  panel(ctx, 28, 526, 1224, 178);
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffe9a8';
  ctx.font = '900 16px "Trebuchet MS", sans-serif';
  ctx.fillText('HOW TO PLAY', 48, 548);
  ctx.fillStyle = '#e8ecff';
  ctx.font = '600 14.5px "Trebuchet MS", sans-serif';
  const rules = [
    'Click a hand card to summon or cast · click a glowing familiar, then a target, to attack.',
    'Energy grows each turn (max 8). Same-element chains cost 1 less. Counters deal +2.',
    'Read the rival INTENT badge and counter it. Keys: 1-7 cards · E end turn · H help · S sound.',
  ];
  rules.forEach((line, i) => ctx.fillText(line, 48, 574 + i * 22));
  ctx.fillStyle = '#ffb7cf';
  ctx.font = '800 13px "Trebuchet MS", sans-serif';
  ctx.fillText(`THE ${CARDS.length}-CARD FESTIVAL POOL — 15 FAMILIARS · 6 SPELLS · 5 ELEMENTS`, 48, 652);
  CARDS.forEach((card, i) => {
    const cw = 52;
    const ch = 44;
    const x = 48 + i * (cw + 4.6);
    drawCardFace(ctx, card, x, 656, cw, ch, { compact: true });
  });
}

function statLine(ctx, x, y, label, value) {
  ctx.textAlign = 'left';
  ctx.fillStyle = '#c9d2f2';
  ctx.font = '700 16px "Trebuchet MS", sans-serif';
  ctx.fillText(label, x, y);
  ctx.textAlign = 'right';
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 19px "Trebuchet MS", sans-serif';
  ctx.fillText(String(value), x + 300, y);
}

export function drawResult(ctx, won) {
  drawBackdrop(ctx, won ? 0.25 : 0.55);
  const rival = RIVALS[G.rivalIndex];
  const result = G.result || { stars: 0, seconds: 0, turns: G.turn, hpLeft: 0, played: 0, dealt: 0, reward: null };
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.save();
  ctx.shadowColor = won ? 'rgba(255,210,61,0.85)' : 'rgba(217,59,78,0.8)';
  ctx.shadowBlur = 30;
  ctx.fillStyle = won ? '#ffe9a8' : '#ff8fa0';
  ctx.font = '900 84px "Trebuchet MS", sans-serif';
  ctx.fillText(won ? 'VICTORY!' : 'DEFEAT', 640, 92);
  ctx.restore();
  ctx.fillStyle = '#ffd9e6';
  ctx.font = '700 20px "Trebuchet MS", sans-serif';
  ctx.fillText(won
    ? `${rival.name} bows beneath the lanterns. The circuit crowd goes wild!`
    : `"${rival.taunt}" — ${rival.name}`, 640, 148);

  // Portraits: winner bright, loser greyed.
  panel(ctx, 120, 190, 300, 360);
  ctx.save();
  roundRectPath(ctx, 134, 204, 272, 262, 14);
  ctx.clip();
  const g1 = ctx.createLinearGradient(0, 204, 0, 466);
  g1.addColorStop(0, won ? '#ffd9e6' : '#8b93a8');
  g1.addColorStop(1, won ? '#ff8fb3' : '#4a4f6e');
  ctx.fillStyle = g1;
  ctx.fillRect(134, 204, 272, 262);
  drawDuelist(ctx, 270, 322, 96, HERO_LOOK, won ? 'smile' : 'defeated');
  ctx.restore();
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 26px "Trebuchet MS", sans-serif';
  ctx.fillText(HERO_NAME, 270, 500);
  if (won) starRow(ctx, 270, 530, result.stars, 15);

  panel(ctx, 860, 190, 300, 360);
  ctx.save();
  roundRectPath(ctx, 874, 204, 272, 262, 14);
  ctx.clip();
  const g2 = ctx.createLinearGradient(0, 204, 0, 466);
  g2.addColorStop(0, won ? '#8b93a8' : '#e4d8ff');
  g2.addColorStop(1, won ? '#4a4f6e' : '#5b3a9e');
  ctx.fillStyle = g2;
  ctx.fillRect(874, 204, 272, 262);
  drawDuelist(ctx, 1010, 322, 96, rival.look, won ? 'defeated' : 'smile');
  ctx.restore();
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 26px "Trebuchet MS", sans-serif';
  ctx.fillText(rival.name, 1010, 500);
  ctx.fillStyle = '#ffb7cf';
  ctx.font = '700 14px "Trebuchet MS", sans-serif';
  ctx.fillText(rival.title, 1010, 528);

  // Stats and reward card in the middle.
  panel(ctx, 452, 190, 376, 360);
  ctx.fillStyle = '#ffe9a8';
  ctx.font = '900 19px "Trebuchet MS", sans-serif';
  ctx.fillText('DUEL RECORD', 640, 222);
  const mins = Math.floor(result.seconds / 60);
  const secs = String(result.seconds % 60).padStart(2, '0');
  statLine(ctx, 490, 262, 'Turns', result.turns);
  statLine(ctx, 490, 296, 'Time', `${mins}:${secs}`);
  statLine(ctx, 490, 330, 'Life remaining', `${result.hpLeft} ♥`);
  statLine(ctx, 490, 364, 'Cards played', result.played);
  statLine(ctx, 490, 398, 'Damage dealt', result.dealt);
  ctx.textAlign = 'center';
  if (won && result.reward) {
    ctx.fillStyle = '#ffd23d';
    ctx.font = '900 15px "Trebuchet MS", sans-serif';
    ctx.fillText('★ FESTIVAL REWARD CARD ★', 640, 436);
    drawCardFace(ctx, CARD_BY_ID[result.reward], 640 - 41, 450, 82, 92, { compact: true, glow: true });
  } else {
    ctx.fillStyle = '#c9d2f2';
    ctx.font = '600 15px "Trebuchet MS", sans-serif';
    ctx.fillText('Tip: counter her element for +2,', 640, 452);
    ctx.fillText('and freeze the intent attacker.', 640, 476);
  }

  const buttons = [];
  if (won && G.rivalIndex < 2) buttons.push(['NEXT DUEL ▸', `duel:${G.rivalIndex + 1}`, true]);
  buttons.push([won ? 'REMATCH' : 'RETRY ▸', `duel:${G.rivalIndex}`, !won || G.rivalIndex >= 2]);
  buttons.push(['TITLE SCREEN', 'title', false]);
  const bw = 250;
  const totalW = buttons.length * bw + (buttons.length - 1) * 24;
  buttons.forEach(([label, action, primary], i) => {
    const x = 640 - totalW / 2 + i * (bw + 24);
    drawButton(ctx, x, 592, bw, 58, label, { primary, fontSize: 22 });
    addButton(x, 592, bw, 58, label, action);
  });
}

export function drawHelpOverlay(ctx) {
  ctx.fillStyle = 'rgba(8,10,28,0.78)';
  ctx.fillRect(0, 0, 1280, 720);
  panel(ctx, 290, 92, 700, 536);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffe9a8';
  ctx.font = '900 36px "Trebuchet MS", sans-serif';
  ctx.fillText('HOW TO PLAY', 640, 140);
  ctx.textAlign = 'left';
  ctx.font = '600 17px "Trebuchet MS", sans-serif';
  const lines = [
    ['Goal', 'Reduce the rival duelist to 0 life before she does the same to you.'],
    ['Energy', 'Grows by 1 each of your turns, up to 8, and refills fully.'],
    ['Summon', 'Click a familiar card in hand. Up to 4 familiars per side.'],
    ['Attack', 'Click a glowing familiar, then an enemy familiar or the rival portrait.'],
    ['Guard', 'Guard familiars must be attacked before anything behind them.'],
    ['Counters', 'Fire>Leaf>Water>Fire, Light<>Shadow. Counter hits deal +2.'],
    ['Combo', 'Play cards of one element back-to-back: each next costs 1 less.'],
    ['Intent', 'The badge by the rival shows her next move. Freeze it, kill it, race it.'],
    ['Keywords', 'Rush attacks at once · Shield negates one hit · Frozen skips a turn.'],
    ['Keys', '1-7 select card · E end turn · H help · S sound · Esc deselect.'],
  ];
  lines.forEach(([head, body], i) => {
    const y = 196 + i * 38;
    ctx.fillStyle = '#ffd23d';
    ctx.font = '900 16px "Trebuchet MS", sans-serif';
    ctx.fillText(head, 340, y);
    ctx.fillStyle = '#e8ecff';
    ctx.font = '600 15.5px "Trebuchet MS", sans-serif';
    ctx.fillText(body, 448, y, 500);
  });
  drawButton(ctx, 520, 576, 240, 48, 'CLOSE (H)', { primary: true, fontSize: 20 });
  addButton(520, 576, 240, 48, 'CLOSE (H)', 'help');
}
