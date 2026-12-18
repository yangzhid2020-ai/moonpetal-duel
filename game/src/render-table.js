// The duel table: night-festival backdrop, both duelists' bars, the two rows
// of familiars, and the sidebar with intent, log and the counter ring. Every
// frame also records hitboxes into G.ui for input and the smoke test.

import { G } from './state.js';
import { RIVALS, HERO_NAME, HERO_LOOK, CARD_BY_ID } from './cards.js';
import { ELEMENTS, drawCounterRing, elementCounters } from './elements.js';
import { drawDuelist } from './characters.js';
import { drawCardFace, drawCardBack, roundRectPath } from './card-art.js';
import { drawHand } from './render-hand.js';
import { cardOf } from './battle.js';
import { isMuted } from './audio.js';
import {
  SIDEBAR_X, RIVAL_BAR, PLAYER_BAR, BOARD_CARD_W, BOARD_CARD_H,
  RIVAL_BOARD_Y, PLAYER_BOARD_Y, boardSlotX, END_TURN_BTN,
  RIVAL_FACE, PLAYER_FACE,
} from './layout.js';

export function addButton(x, y, w, h, label, action, opts = {}) {
  const btn = { x, y, w, h, label, action, disabled: !!opts.disabled };
  G.buttons.push(btn);
  return btn;
}

export function drawButton(ctx, x, y, w, h, label, opts = {}) {
  const hover = !opts.disabled && G.mouse.x >= x && G.mouse.x <= x + w && G.mouse.y >= y && G.mouse.y <= y + h;
  ctx.save();
  if (opts.primary && !opts.disabled) { ctx.shadowColor = 'rgba(255,183,47,0.65)'; ctx.shadowBlur = hover ? 24 : 14; }
  roundRectPath(ctx, x, y, w, h, h * 0.32);
  ctx.fillStyle = opts.disabled ? '#4a4f6e' : opts.primary ? (hover ? '#ffc93d' : '#ffb52e') : (hover ? '#39406e' : '#2a2f57');
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = opts.primary && !opts.disabled ? '#fff0bf' : 'rgba(255,233,199,0.55)';
  ctx.stroke();
  ctx.fillStyle = opts.disabled ? '#aab2cc' : opts.primary ? '#4a2c05' : '#ffe9c7';
  ctx.font = `900 ${opts.fontSize || Math.min(24, h * 0.42)}px "Trebuchet MS", sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, x + w / 2, y + h / 2 + 1);
  ctx.restore();
  return hover;
}

function panel(ctx, x, y, w, h, fill = 'rgba(24,28,58,0.88)') {
  roundRectPath(ctx, x, y, w, h, 14);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = 'rgba(255,183,207,0.4)';
  ctx.stroke();
}

// Starry festival sky: moon, lanterns, rooftops and drifting petals. Shared
// by the title and result screens so the whole game feels like one place.
export function drawBackdrop(ctx, dim = 0) {
  const sky = ctx.createLinearGradient(0, 0, 0, 720);
  sky.addColorStop(0, '#141a3d');
  sky.addColorStop(0.55, '#232a5e');
  sky.addColorStop(1, '#3a2a5e');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 1280, 720);

  // Stars (fixed pattern, gentle twinkle).
  for (let i = 0; i < 90; i++) {
    const sx = (i * 173) % 1280;
    const sy = (i * 97) % 430;
    const tw = 0.45 + 0.55 * Math.abs(Math.sin(G.time * 1.3 + i * 1.7));
    ctx.globalAlpha = tw * 0.9;
    ctx.fillStyle = i % 5 === 0 ? '#ffe9a8' : '#ffffff';
    const s = i % 7 === 0 ? 2.4 : 1.4;
    ctx.fillRect(sx, sy, s, s);
  }
  ctx.globalAlpha = 1;

  // Big festival moon, top right.
  const moonGlow = ctx.createRadialGradient(1140, 92, 10, 1140, 92, 150);
  moonGlow.addColorStop(0, 'rgba(255,240,191,0.5)');
  moonGlow.addColorStop(1, 'rgba(255,240,191,0)');
  ctx.fillStyle = moonGlow;
  ctx.fillRect(970, -60, 340, 320);
  ctx.beginPath();
  ctx.fillStyle = '#fff3c4';
  ctx.arc(1140, 92, 52, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(240,214,150,0.7)';
  ctx.beginPath(); ctx.arc(1122, 78, 10, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(1158, 108, 7, 0, Math.PI * 2); ctx.fill();

  // Rooftop silhouettes and a torii gate along the bottom.
  ctx.fillStyle = '#10142f';
  ctx.beginPath();
  ctx.moveTo(0, 720);
  ctx.lineTo(0, 648); ctx.lineTo(120, 612); ctx.lineTo(250, 648);
  ctx.lineTo(420, 620); ctx.lineTo(590, 652); ctx.lineTo(760, 618);
  ctx.lineTo(930, 650); ctx.lineTo(1100, 616); ctx.lineTo(1280, 646);
  ctx.lineTo(1280, 720);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#7e2a3a';
  ctx.fillRect(596, 560, 14, 110);
  ctx.fillRect(670, 560, 14, 110);
  ctx.fillRect(572, 548, 136, 13);
  ctx.fillRect(584, 580, 112, 9);

  // Hanging lanterns on two sagging strings.
  for (const [yBase, count, phase] of [[26, 7, 0], [58, 6, 2.2]]) {
    ctx.beginPath();
    ctx.strokeStyle = 'rgba(255,233,199,0.35)';
    ctx.lineWidth = 1.5;
    for (let x = 0; x <= 1280; x += 32) {
      const y = yBase + Math.sin((x / 1280) * Math.PI * 2 + phase) * 12;
      if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.stroke();
    for (let i = 0; i < count; i++) {
      const lx = 90 + i * (1100 / Math.max(1, count - 1));
      const ly = yBase + Math.sin((lx / 1280) * Math.PI * 2 + phase) * 12 + 16;
      const sway = Math.sin(G.time * 1.1 + i * 1.3 + phase) * 3;
      const colors = ['#ff8fb3', '#ffb52e', '#7fdcff', '#b79af0'];
      const c = colors[(i + (phase ? 1 : 0)) % colors.length];
      ctx.save();
      ctx.translate(lx + sway, ly);
      const glow = ctx.createRadialGradient(0, 0, 2, 0, 0, 34);
      glow.addColorStop(0, 'rgba(255,220,150,0.4)');
      glow.addColorStop(1, 'rgba(255,220,150,0)');
      ctx.fillStyle = glow;
      ctx.fillRect(-36, -36, 72, 72);
      ctx.beginPath();
      ctx.fillStyle = c;
      ctx.ellipse(0, 0, 13, 16, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(90,40,60,0.5)';
      ctx.lineWidth = 1.2;
      for (const off of [-7, 0, 7]) {
        ctx.beginPath();
        ctx.ellipse(off * 0.4, 0, Math.abs(off) + 3, 16, 0, -Math.PI / 2, Math.PI / 2);
        ctx.stroke();
      }
      ctx.fillStyle = '#5e3a1e';
      ctx.fillRect(-6, -19, 12, 4);
      ctx.fillRect(-6, 15, 12, 4);
      ctx.restore();
    }
  }

  // Ambient falling petals.
  for (let i = 0; i < 26; i++) {
    const speed = 14 + (i % 5) * 5;
    const px = ((i * 211 + G.time * speed * 0.6) % 1340) - 30;
    const py = ((i * 137 + G.time * speed) % 760) - 20;
    ctx.save();
    ctx.translate(px + Math.sin(G.time + i) * 12, py);
    ctx.rotate(G.time * 0.8 + i);
    ctx.globalAlpha = 0.5;
    ctx.fillStyle = i % 3 ? '#ffb7cf' : '#ffd9e6';
    ctx.beginPath();
    ctx.ellipse(0, 0, 6, 3.4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.globalAlpha = 1;
  if (dim > 0) {
    ctx.fillStyle = `rgba(10,12,32,${dim})`;
    ctx.fillRect(0, 0, 1280, 720);
  }
}

function drawHpBar(ctx, x, y, w, hp, maxHp, shield) {
  roundRectPath(ctx, x, y, w, 20, 10);
  ctx.fillStyle = 'rgba(10,12,32,0.75)';
  ctx.fill();
  const frac = Math.max(0, Math.min(1, hp / maxHp));
  if (frac > 0) {
    roundRectPath(ctx, x + 2, y + 2, (w - 4) * frac, 16, 8);
    ctx.fillStyle = frac > 0.45 ? '#3aa655' : frac > 0.22 ? '#ffb52e' : '#d93b4e';
    ctx.fill();
  }
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 15px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(`♥ ${Math.max(0, hp)} / ${maxHp}${shield > 0 ? `   🛡 ${shield}` : ''}`, x + w / 2, y + 11);
}

function drawEnergyCrystals(ctx, x, y, energy, maxEnergy) {
  for (let i = 0; i < 8; i++) {
    const cx = x + i * 21;
    ctx.save();
    ctx.translate(cx, y);
    ctx.rotate(Math.PI / 4);
    const size = i < maxEnergy ? 11 : 8;
    ctx.fillStyle = i < energy ? '#39c2ff' : i < maxEnergy ? 'rgba(57,194,255,0.28)' : 'rgba(255,255,255,0.1)';
    ctx.fillRect(-size / 2, -size / 2, size, size);
    if (i < energy) {
      ctx.strokeStyle = '#d8f4ff';
      ctx.lineWidth = 1.6;
      ctx.strokeRect(-size / 2, -size / 2, size, size);
    }
    ctx.restore();
  }
  ctx.fillStyle = '#aee6ff';
  ctx.font = '900 17px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(`${energy}/${maxEnergy}`, x + 8 * 21 + 2, y + 1);
}

function drawRivalBar(ctx) {
  const rival = RIVALS[G.rivalIndex];
  panel(ctx, RIVAL_BAR.x, RIVAL_BAR.y, RIVAL_BAR.w, RIVAL_BAR.h);
  // Face in a ring; clicking it attacks the rival directly.
  ctx.save();
  ctx.beginPath();
  ctx.arc(RIVAL_FACE.x, RIVAL_FACE.y, RIVAL_FACE.r + 4, 0, Math.PI * 2);
  ctx.fillStyle = '#2a2f63';
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = G.selection?.kind === 'minion' ? '#ffd23d' : '#ffb7cf';
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(RIVAL_FACE.x, RIVAL_FACE.y, RIVAL_FACE.r, 0, Math.PI * 2);
  ctx.clip();
  drawDuelist(ctx, RIVAL_FACE.x, RIVAL_FACE.y + 16, 40, rival.look, G.rival.hp <= 8 ? 'hurt' : 'determined');
  ctx.restore();

  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 25px "Trebuchet MS", sans-serif';
  ctx.fillText(rival.name, 132, 34);
  ctx.fillStyle = '#ffb7cf';
  ctx.font = '700 14px "Trebuchet MS", sans-serif';
  ctx.fillText(rival.title, 132, 56);
  drawHpBar(ctx, 300, 22, 210, G.rival.hp, G.rival.maxHp, G.rival.shield);
  drawEnergyCrystals(ctx, 312, 66, G.rival.energy, G.rival.maxEnergy);

  // Intent badge: the readable plan the player gets to counter.
  if (G.intent) {
    const tones = { danger: '#d93b4e', spell: '#9a6ee8', summon: '#2fb7e8', attack: '#ff6a3d', wait: '#58c96b' };
    panel(ctx, 548, 18, 252, 70, 'rgba(16,19,44,0.92)');
    ctx.beginPath();
    ctx.fillStyle = tones[G.intent.tone] || '#ffb52e';
    ctx.arc(578, 53, 21, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 22px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(G.intent.icon, 578, 55);
    ctx.textAlign = 'left';
    ctx.fillStyle = '#ffe9a8';
    ctx.font = '800 12px "Trebuchet MS", sans-serif';
    ctx.fillText('NEXT TURN INTENT', 608, 32);
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 16px "Trebuchet MS", sans-serif';
    ctx.fillText(G.intent.label, 608, 52, 186);
    ctx.fillStyle = '#c9d2f2';
    ctx.font = '600 12.5px "Trebuchet MS", sans-serif';
    ctx.fillText(G.intent.detail, 608, 72, 186);
  }

  // Rival hand backs and deck.
  const backs = Math.min(G.rival.hand.length, 7);
  for (let i = 0; i < backs; i++) {
    drawCardBack(ctx, 818 + i * 24, 22, 40, 56);
  }
  ctx.fillStyle = '#c9d2f2';
  ctx.font = '800 13px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`hand ${G.rival.hand.length}`, 818 + Math.max(0, backs - 1) * 12 + 20, 88 - 2);
  drawCardBack(ctx, 972, 16, 44, 62);
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 16px "Trebuchet MS", sans-serif';
  ctx.fillText(String(G.rival.deck.length), 994, 47);
  ctx.fillStyle = '#c9d2f2';
  ctx.font = '700 11px "Trebuchet MS", sans-serif';
  ctx.fillText('DECK', 994, 88 - 2);
}

function drawPlayerBar(ctx) {
  panel(ctx, PLAYER_BAR.x, PLAYER_BAR.y, PLAYER_BAR.w, PLAYER_BAR.h);
  ctx.save();
  ctx.beginPath();
  ctx.arc(PLAYER_FACE.x, PLAYER_FACE.y, PLAYER_FACE.r + 4, 0, Math.PI * 2);
  ctx.fillStyle = '#2a2f63';
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = '#ffd23d';
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(PLAYER_FACE.x, PLAYER_FACE.y, PLAYER_FACE.r, 0, Math.PI * 2);
  ctx.clip();
  drawDuelist(ctx, PLAYER_FACE.x, PLAYER_FACE.y + 13, 34, HERO_LOOK, G.player.hp <= 8 ? 'hurt' : 'smile');
  ctx.restore();

  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 23px "Trebuchet MS", sans-serif';
  ctx.fillText(HERO_NAME, 126, 450);
  ctx.fillStyle = '#ffb7cf';
  ctx.font = '700 13px "Trebuchet MS", sans-serif';
  ctx.fillText('Moonpetal Duelist', 126, 472);
  drawHpBar(ctx, 292, 440, 210, G.player.hp, G.player.maxHp, G.player.shield);
  drawEnergyCrystals(ctx, 304, 478, G.player.energy, G.player.maxEnergy);

  if (G.combo >= 2 && G.phase === 'player') {
    ctx.fillStyle = '#ffd23d';
    ctx.font = '900 22px "Trebuchet MS", sans-serif';
    ctx.fillText(`COMBO x${G.combo}`, 540, 452);
    ctx.fillStyle = '#ffe9c7';
    ctx.font = '700 13px "Trebuchet MS", sans-serif';
    ctx.fillText(`${ELEMENTS[G.lastElement].name} chain: next ${ELEMENTS[G.lastElement].name} card costs 1 less`, 540, 474);
  } else {
    ctx.fillStyle = '#c9d2f2';
    ctx.font = '600 14px "Trebuchet MS", sans-serif';
    ctx.fillText('Chain cards of one element: each next one costs 1 less energy.', 540, 460);
  }

  drawCardBack(ctx, 906, 434, 40, 52);
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 15px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(String(G.player.deck.length), 926, 461);
  ctx.fillStyle = '#c9d2f2';
  ctx.font = '700 11px "Trebuchet MS", sans-serif';
  ctx.fillText('DECK', 926, 488);
  ctx.font = '800 13px "Trebuchet MS", sans-serif';
  ctx.fillText(`discard ${G.player.discard.length}`, 982, 461);
}

function drawBoardRow(ctx, sideKey) {
  const y = sideKey === 'rival' ? RIVAL_BOARD_Y : PLAYER_BOARD_Y;
  const board = G[sideKey].board;
  G.ui.boardRects[sideKey] = [];
  for (let i = 0; i < 4; i++) {
    const x = boardSlotX(i);
    // Empty slot outline.
    roundRectPath(ctx, x, y, BOARD_CARD_W, BOARD_CARD_H, 12);
    ctx.fillStyle = 'rgba(16,19,44,0.45)';
    ctx.fill();
    ctx.setLineDash([6, 6]);
    ctx.lineWidth = 2;
    ctx.strokeStyle = sideKey === 'player' ? 'rgba(255,183,207,0.45)' : 'rgba(174,230,255,0.35)';
    ctx.stroke();
    ctx.setLineDash([]);
    if (i >= board.length) continue;

    const minion = board[i];
    const card = cardOf(minion);
    const lunge = minion.lungeT > 0 ? Math.sin((0.32 - minion.lungeT) / 0.32 * Math.PI) * 26 * minion.lungeDir : 0;
    const pop = minion.justPlayed > 0 ? 1 + minion.justPlayed * 0.25 : 1;
    const w = BOARD_CARD_W * pop;
    const h = BOARD_CARD_H * pop;
    const dx = x + (BOARD_CARD_W - w) / 2;
    const dy = y + (BOARD_CARD_H - h) / 2 + lunge;
    const selected = G.selection?.kind === 'minion' && G.selection.uid === minion.uid;
    const canAct = sideKey === 'player' && G.phase === 'player' && minion.canAttack && !minion.frozen;
    drawCardFace(ctx, card, dx, dy, w, h, {
      compact: true, live: minion,
      glow: selected || canAct, glowColor: selected ? '#ffd23d' : 'rgba(123,228,149,0.9)',
    });
    if (minion.hurtT > 0) {
      roundRectPath(ctx, dx, dy, w, h, 12);
      ctx.fillStyle = `rgba(255,60,80,${Math.min(0.45, minion.hurtT)})`;
      ctx.fill();
    }
    // Status badges: shield bubble, freeze crust, guard banner, sleepy Z.
    if (minion.shield) {
      ctx.beginPath();
      ctx.strokeStyle = 'rgba(174,230,255,0.95)';
      ctx.lineWidth = 3;
      ctx.arc(dx + w / 2, dy + h / 2, w * 0.52, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = '#aee6ff';
      ctx.font = '900 15px "Trebuchet MS", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('🛡', dx + w - 8, dy + 14);
    }
    if (minion.frozen) {
      roundRectPath(ctx, dx, dy, w, h, 12);
      ctx.fillStyle = 'rgba(150,220,255,0.4)';
      ctx.fill();
      ctx.fillStyle = '#eaf9ff';
      ctx.font = '900 26px "Trebuchet MS", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('❄ FROZEN', dx + w / 2, dy + h / 2);
    }
    if (card.keyword === 'guard') {
      roundRectPath(ctx, dx + w / 2 - 34, dy + h - 26, 68, 20, 9);
      ctx.fillStyle = '#1d5c2e';
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.font = '900 12px "Trebuchet MS", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('🛡 GUARD', dx + w / 2, dy + h - 15);
    }
    if (sideKey === 'player' && !minion.canAttack && !minion.frozen && G.phase === 'player') {
      ctx.fillStyle = 'rgba(255,255,255,0.85)';
      ctx.font = '900 17px "Trebuchet MS", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('💤', dx + 16, dy + 18);
    }
    // Counter marker while the player is choosing a target.
    const selCard = selectedAttackerCard() || selectedSpellCard();
    if (sideKey === 'rival' && selCard && elementCounters(selCard.element, card.element)) {
      roundRectPath(ctx, dx + w / 2 - 46, dy - 12, 92, 22, 11);
      ctx.fillStyle = '#ffb52e';
      ctx.fill();
      ctx.fillStyle = '#4a2c05';
      ctx.font = '900 13px "Trebuchet MS", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('COUNTER +2', dx + w / 2, dy - 1);
    }
    G.ui.boardRects[sideKey].push({ x, y, w: BOARD_CARD_W, h: BOARD_CARD_H, uid: minion.uid });
  }
  // Row label.
  ctx.fillStyle = 'rgba(255,233,199,0.75)';
  ctx.font = '800 12px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(sideKey === 'rival' ? `${RIVALS[G.rivalIndex].name.toUpperCase()}'S FAMILIARS` : 'YOUR FAMILIARS', 24, y + BOARD_CARD_H / 2);
}

export function selectedAttackerCard() {
  if (G.selection?.kind !== 'minion') return null;
  const minion = G.player.board.find((m) => m.uid === G.selection.uid);
  return minion ? cardOf(minion) : null;
}

export function selectedSpellCard() {
  if (G.selection?.kind !== 'hand') return null;
  const id = G.player.hand[G.selection.index];
  const card = id ? CARD_BY_ID[id] : null;
  return card && card.kind === 'spell' ? card : null;
}

function drawSidebar(ctx) {
  panel(ctx, SIDEBAR_X, 10, 224, 700);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffe9a8';
  ctx.font = '900 19px "Trebuchet MS", sans-serif';
  ctx.fillText('MOONPETAL DUEL', SIDEBAR_X + 112, 32);
  ctx.fillStyle = '#ffb7cf';
  ctx.font = '700 12.5px "Trebuchet MS", sans-serif';
  ctx.fillText(`Duel ${G.rivalIndex + 1} of 3 · Turn ${G.turn}`, SIDEBAR_X + 112, 54);
  // Ladder pips.
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.fillStyle = i === G.rivalIndex ? '#ffd23d' : G.stars[i] > 0 ? '#7be495' : 'rgba(255,255,255,0.25)';
    ctx.arc(SIDEBAR_X + 82 + i * 30, 76, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1b2148';
    ctx.font = '900 10px "Trebuchet MS", sans-serif';
    ctx.fillText(String(i + 1), SIDEBAR_X + 82 + i * 30, 77);
  }

  // Battle log.
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffe9a8';
  ctx.font = '900 13px "Trebuchet MS", sans-serif';
  ctx.fillText('BATTLE LOG', SIDEBAR_X + 16, 104);
  ctx.font = '600 12.5px "Trebuchet MS", sans-serif';
  G.log.slice(0, 5).forEach((line, i) => {
    ctx.fillStyle = i === 0 ? '#ffffff' : 'rgba(201,210,242,0.85)';
    wrapSidebarText(ctx, line, SIDEBAR_X + 16, 124 + i * 34, 192, 15, 2);
  });

  // Counter ring legend.
  ctx.fillStyle = '#ffe9a8';
  ctx.font = '900 13px "Trebuchet MS", sans-serif';
  ctx.fillText('ELEMENT COUNTERS +2', SIDEBAR_X + 16, 306);
  drawCounterRing(ctx, SIDEBAR_X + 112, 382, 52);
  ctx.textAlign = 'center';
  ctx.font = '700 12px "Trebuchet MS", sans-serif';
  const legend = [['fire', 'Fire'], ['water', 'Water'], ['leaf', 'Leaf'], ['light', 'Light'], ['shadow', 'Shadow']];
  legend.forEach(([key, name], i) => {
    const lx = SIDEBAR_X + 26 + (i % 3) * 72;
    const ly = 452 + Math.floor(i / 3) * 22;
    ctx.fillStyle = ELEMENTS[key].color;
    ctx.beginPath();
    ctx.arc(lx, ly, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e8ecff';
    ctx.textAlign = 'left';
    ctx.fillText(name, lx + 10, ly + 1);
  });
  ctx.textAlign = 'center';
  ctx.fillStyle = '#c9d2f2';
  ctx.font = '600 12px "Trebuchet MS", sans-serif';
  ctx.fillText('Arrows point at the element', SIDEBAR_X + 112, 502);
  ctx.fillText('that takes +2 damage.', SIDEBAR_X + 112, 518);

  // Help / mute buttons.
  drawButton(ctx, SIDEBAR_X + 14, 534, 94, 38, 'HOW TO (H)', { fontSize: 14 });
  addButton(SIDEBAR_X + 14, 534, 94, 38, 'HOW TO (H)', 'help');
  drawButton(ctx, SIDEBAR_X + 116, 534, 94, 38, isMuted() ? 'SOUND OFF' : 'SOUND ON', { fontSize: 14 });
  addButton(SIDEBAR_X + 116, 534, 94, 38, 'SOUND', 'mute');
  drawButton(ctx, SIDEBAR_X + 14, 582, 196, 38, 'FORFEIT TO TITLE', { fontSize: 14 });
  addButton(SIDEBAR_X + 14, 582, 196, 38, 'FORFEIT TO TITLE', 'title');

  const canEnd = G.phase === 'player' && !G.busy && G.screen === 'duel';
  drawButton(ctx, END_TURN_BTN.x, END_TURN_BTN.y, END_TURN_BTN.w, END_TURN_BTN.h,
    G.phase === 'player' ? 'END TURN ▸' : 'RIVAL TURN…', { primary: true, disabled: !canEnd, fontSize: 24 });
  addButton(END_TURN_BTN.x, END_TURN_BTN.y, END_TURN_BTN.w, END_TURN_BTN.h, 'END TURN', 'endTurn', { disabled: !canEnd });
  G.ui.endTurn = { ...END_TURN_BTN };
}

function wrapSidebarText(ctx, text, x, y, maxW, lineH, maxLines) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const trial = line ? `${line} ${word}` : word;
    if (ctx.measureText(trial).width > maxW && line) { lines.push(line); line = word; }
    else line = trial;
  }
  if (line) lines.push(line);
  lines.slice(0, maxLines).forEach((l, i) => ctx.fillText(l, x, y + i * lineH));
}

export function drawDuel(ctx) {
  drawBackdrop(ctx, 0.18);
  // Table felt.
  roundRectPath(ctx, 14, 100, 1018, 336, 20);
  ctx.fillStyle = 'rgba(24,34,72,0.72)';
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = 'rgba(255,183,207,0.35)';
  ctx.stroke();
  ctx.beginPath();
  ctx.strokeStyle = 'rgba(255,233,199,0.25)';
  ctx.lineWidth = 2;
  ctx.moveTo(40, 268);
  ctx.lineTo(1006, 268);
  ctx.stroke();
  ctx.fillStyle = 'rgba(255,233,199,0.5)';
  ctx.font = '900 15px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('✦  STARFALL CIRCUIT  ✦', 514, 268);

  G.ui.boardRects = { player: [], rival: [] };
  drawRivalBar(ctx);
  drawBoardRow(ctx, 'rival');
  drawBoardRow(ctx, 'player');
  drawPlayerBar(ctx);
  drawHand(ctx);
  drawSidebar(ctx);

  // Hint pill above the hand.
  if (G.hint) {
    ctx.font = '700 15px "Trebuchet MS", sans-serif';
    const w = Math.min(880, ctx.measureText(G.hint).width + 36);
    roundRectPath(ctx, 514 - w / 2, 492, w, 26, 13);
    ctx.fillStyle = 'rgba(16,19,44,0.88)';
    ctx.fill();
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = 'rgba(255,217,138,0.6)';
    ctx.stroke();
    ctx.fillStyle = '#ffe9c7';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(G.hint, 514, 506, w - 20);
  }

  // Turn banner.
  if (G.bannerT > 0 && G.banner) {
    const alpha = Math.min(1, G.bannerT / 0.4, (1.5 - G.bannerT) / 0.25 + 0.2);
    ctx.save();
    ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
    roundRectPath(ctx, 514 - 300, 316, 600, 64, 18);
    ctx.fillStyle = 'rgba(16,19,44,0.9)';
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#ffd23d';
    ctx.stroke();
    ctx.fillStyle = '#ffe9a8';
    ctx.font = '900 34px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(G.banner, 514, 349);
    ctx.restore();
  }
  G.ui.rivalFace = { ...RIVAL_FACE };
  G.ui.playerFace = { ...PLAYER_FACE };
}
