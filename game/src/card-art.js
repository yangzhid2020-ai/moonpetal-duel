// Card faces and the little creatures printed on them. Each familiar is a
// bold two-tone silhouette with one signature feature (horns, wings, ears),
// drawn over an element-coloured sky so the card reads from across the room.

import { ELEMENTS, drawElementSigil } from './elements.js';
import { RARITY_FRAME } from './cards.js';

export function roundRectPath(ctx, x, y, w, h, r) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

function blob(ctx, x, y, rx, ry, color, rot = 0) {
  ctx.beginPath();
  ctx.fillStyle = color;
  ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
  ctx.fill();
}

function tri(ctx, pts, color) {
  ctx.beginPath();
  ctx.fillStyle = color;
  pts.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
  ctx.closePath();
  ctx.fill();
}

function cuteEyes(ctx, x, y, gap, s, happy = false) {
  ctx.strokeStyle = '#241a33';
  ctx.fillStyle = '#241a33';
  ctx.lineWidth = s * 0.16;
  ctx.lineCap = 'round';
  for (const side of [-1, 1]) {
    if (happy) {
      ctx.beginPath();
      ctx.arc(x + side * gap, y, s * 0.42, Math.PI * 1.1, Math.PI * 1.9);
      ctx.stroke();
    } else {
      blob(ctx, x + side * gap, y, s * 0.3, s * 0.44, '#241a33');
      blob(ctx, x + side * gap - s * 0.1, y - s * 0.16, s * 0.11, s * 0.11, '#ffffff');
    }
  }
  blob(ctx, x - gap * 1.7, y + s * 0.55, s * 0.34, s * 0.2, 'rgba(255,130,160,0.55)');
  blob(ctx, x + gap * 1.7, y + s * 0.55, s * 0.34, s * 0.2, 'rgba(255,130,160,0.55)');
}

// One creature per card, centred at (0,0) in a box about 2 units wide.
// `main` is the body colour, `accent` the belly/feature colour.
const CREATURES = {
  pup(ctx, m, a) {
    blob(ctx, 0, 0.18, 0.62, 0.55, m);
    tri(ctx, [[-0.55, -0.35], [-0.3, -0.95], [-0.08, -0.4]], m);
    tri(ctx, [[0.55, -0.35], [0.3, -0.95], [0.08, -0.4]], m);
    blob(ctx, 0, 0.42, 0.34, 0.28, a);
    cuteEyes(ctx, 0, -0.05, 0.26, 0.3);
    blob(ctx, 0, 0.22, 0.09, 0.07, '#241a33');
  },
  fox(ctx, m, a) {
    for (let i = -1; i <= 1; i++) blob(ctx, i * 0.5, 0.55, 0.3, 0.55, a, i * 0.5);
    blob(ctx, 0, 0, 0.6, 0.58, m);
    tri(ctx, [[-0.58, -0.3], [-0.42, -1.0], [-0.1, -0.45]], m);
    tri(ctx, [[0.58, -0.3], [0.42, -1.0], [0.1, -0.45]], m);
    tri(ctx, [[-0.46, -0.42], [-0.4, -0.8], [-0.2, -0.46]], a);
    tri(ctx, [[0.46, -0.42], [0.4, -0.8], [0.2, -0.46]], a);
    blob(ctx, 0, 0.34, 0.36, 0.3, '#fff6ea');
    cuteEyes(ctx, 0, -0.08, 0.27, 0.3);
    blob(ctx, 0, 0.24, 0.08, 0.06, '#241a33');
  },
  dragon(ctx, m, a) {
    blob(ctx, -0.72, -0.25, 0.42, 0.2, a, -0.6);
    blob(ctx, 0.72, -0.25, 0.42, 0.2, a, 0.6);
    blob(ctx, 0, 0.15, 0.58, 0.62, m);
    blob(ctx, 0, 0.42, 0.34, 0.4, a);
    tri(ctx, [[-0.4, -0.45], [-0.62, -0.95], [-0.12, -0.55]], '#ffe08a');
    tri(ctx, [[0.4, -0.45], [0.62, -0.95], [0.12, -0.55]], '#ffe08a');
    cuteEyes(ctx, 0, -0.18, 0.26, 0.3);
    blob(ctx, -0.14, 0.12, 0.05, 0.05, '#8f2b12');
    blob(ctx, 0.14, 0.12, 0.05, 0.05, '#8f2b12');
  },
  cat(ctx, m, a) {
    blob(ctx, 0, 0.15, 0.6, 0.55, m);
    tri(ctx, [[-0.55, -0.3], [-0.45, -0.85], [-0.08, -0.42]], m);
    tri(ctx, [[0.55, -0.3], [0.45, -0.85], [0.08, -0.42]], m);
    tri(ctx, [[-0.44, -0.4], [-0.4, -0.68], [-0.2, -0.44]], '#ffb7cf');
    tri(ctx, [[0.44, -0.4], [0.4, -0.68], [0.2, -0.44]], '#ffb7cf');
    blob(ctx, 0.45, -0.62, 0.2, 0.2, 'rgba(190,240,255,0.85)');
    blob(ctx, -0.55, -0.5, 0.13, 0.13, 'rgba(190,240,255,0.7)');
    cuteEyes(ctx, 0, -0.02, 0.26, 0.3, true);
    blob(ctx, 0, 0.22, 0.07, 0.05, '#e87a9a');
    void a;
  },
  owl(ctx, m, a) {
    blob(ctx, 0, 0.1, 0.58, 0.66, m);
    blob(ctx, 0, 0.38, 0.36, 0.4, a);
    tri(ctx, [[-0.5, -0.42], [-0.55, -0.85], [-0.15, -0.55]], m);
    tri(ctx, [[0.5, -0.42], [0.55, -0.85], [0.15, -0.55]], m);
    blob(ctx, -0.24, -0.18, 0.24, 0.24, '#ffffff');
    blob(ctx, 0.24, -0.18, 0.24, 0.24, '#ffffff');
    blob(ctx, -0.24, -0.18, 0.11, 0.14, '#241a33');
    blob(ctx, 0.24, -0.18, 0.11, 0.14, '#241a33');
    tri(ctx, [[-0.1, 0.02], [0.1, 0.02], [0, 0.2]], '#ffb52e');
  },
  serpent(ctx, m, a) {
    ctx.beginPath();
    ctx.strokeStyle = m;
    ctx.lineWidth = 0.42;
    ctx.lineCap = 'round';
    ctx.moveTo(-0.75, 0.6);
    ctx.quadraticCurveTo(-0.2, 0.15, 0.25, 0.45);
    ctx.quadraticCurveTo(0.65, 0.7, 0.55, 0.05);
    ctx.stroke();
    blob(ctx, 0.5, -0.25, 0.4, 0.36, m);
    blob(ctx, 0.78, -0.12, 0.22, 0.16, a);
    tri(ctx, [[0.28, -0.55], [0.42, -0.95], [0.55, -0.52]], a);
    cuteEyes(ctx, 0.42, -0.32, 0.17, 0.24);
    blob(ctx, -0.75, 0.6, 0.2, 0.28, a, 0.6);
  },
  slime(ctx, m, a) {
    ctx.beginPath();
    ctx.fillStyle = m;
    ctx.moveTo(-0.68, 0.65);
    ctx.quadraticCurveTo(-0.68, -0.55, 0, -0.6);
    ctx.quadraticCurveTo(0.68, -0.55, 0.68, 0.65);
    ctx.closePath();
    ctx.fill();
    blob(ctx, -0.3, -0.3, 0.16, 0.1, 'rgba(255,255,255,0.65)', -0.5);
    ctx.beginPath();
    ctx.strokeStyle = '#1d5c2e';
    ctx.lineWidth = 0.07;
    ctx.moveTo(0, -0.58);
    ctx.quadraticCurveTo(0.05, -0.85, 0.25, -0.92);
    ctx.stroke();
    blob(ctx, 0.38, -0.9, 0.24, 0.13, a, -0.5);
    cuteEyes(ctx, 0, 0.05, 0.26, 0.3, true);
    blob(ctx, 0, 0.34, 0.1, 0.08, '#e87a9a');
  },
  dryad(ctx, m, a) {
    blob(ctx, 0, 0.35, 0.5, 0.55, m);
    blob(ctx, 0, -0.25, 0.44, 0.46, '#ffe3d0');
    for (let i = 0; i < 7; i++) {
      const ang = Math.PI * (0.95 + i * 0.18);
      blob(ctx, Math.cos(ang) * 0.52, -0.3 + Math.sin(ang) * 0.5, 0.24, 0.24, i % 2 ? '#ffb7cf' : a);
    }
    cuteEyes(ctx, 0, -0.22, 0.2, 0.26);
    blob(ctx, 0, 0.02, 0.07, 0.05, '#e87a9a');
  },
  bear(ctx, m, a) {
    blob(ctx, -0.48, -0.5, 0.24, 0.24, m);
    blob(ctx, 0.48, -0.5, 0.24, 0.24, m);
    blob(ctx, -0.48, -0.5, 0.12, 0.12, a);
    blob(ctx, 0.48, -0.5, 0.12, 0.12, a);
    blob(ctx, 0, 0.08, 0.64, 0.62, m);
    blob(ctx, 0, 0.34, 0.34, 0.26, a);
    tri(ctx, [[-0.62, 0.3], [-0.95, 0.05], [-0.6, -0.05]], '#1d5c2e');
    tri(ctx, [[0.62, 0.3], [0.95, 0.05], [0.6, -0.05]], '#1d5c2e');
    cuteEyes(ctx, 0, -0.12, 0.27, 0.3);
    blob(ctx, 0, 0.24, 0.1, 0.08, '#241a33');
  },
  rabbit(ctx, m, a) {
    blob(ctx, -0.3, -0.72, 0.17, 0.5, m, -0.15);
    blob(ctx, 0.3, -0.72, 0.17, 0.5, m, 0.15);
    blob(ctx, -0.3, -0.72, 0.08, 0.36, '#ffb7cf', -0.15);
    blob(ctx, 0.3, -0.72, 0.08, 0.36, '#ffb7cf', 0.15);
    blob(ctx, 0, 0.15, 0.58, 0.56, m);
    blob(ctx, 0, 0.55, 0.3, 0.24, a);
    cuteEyes(ctx, 0, 0.02, 0.25, 0.3);
    blob(ctx, 0, 0.26, 0.07, 0.05, '#e87a9a');
  },
  knight(ctx, m, a) {
    blob(ctx, 0, 0.3, 0.52, 0.55, m);
    blob(ctx, 0, -0.28, 0.46, 0.48, '#dfe7f2');
    ctx.fillStyle = a;
    ctx.fillRect(-0.46, -0.42, 0.92, 0.16);
    tri(ctx, [[-0.1, -0.72], [0.35, -1.0], [0.18, -0.6]], '#ff8fb3');
    cuteEyes(ctx, 0, -0.18, 0.2, 0.26);
    tri(ctx, [[0.55, 0.05], [0.95, 0.25], [0.8, 0.85], [0.5, 0.6]], a);
    blob(ctx, 0.68, 0.42, 0.1, 0.12, '#ffd23d');
  },
  phoenix(ctx, m, a) {
    blob(ctx, -0.68, -0.1, 0.45, 0.18, a, -0.7);
    blob(ctx, 0.68, -0.1, 0.45, 0.18, a, 0.7);
    blob(ctx, -0.4, 0.62, 0.16, 0.5, a, 0.35);
    blob(ctx, 0.4, 0.62, 0.16, 0.5, a, -0.35);
    blob(ctx, 0, 0.62, 0.16, 0.55, m);
    blob(ctx, 0, 0.05, 0.5, 0.58, m);
    blob(ctx, 0, 0.32, 0.3, 0.36, '#fff6ea');
    tri(ctx, [[-0.16, -0.5], [0, -0.98], [0.16, -0.5]], a);
    cuteEyes(ctx, 0, -0.15, 0.22, 0.28);
    tri(ctx, [[-0.1, 0.06], [0.1, 0.06], [0, 0.24]], '#ffb52e');
  },
  bat(ctx, m, a) {
    blob(ctx, -0.68, 0, 0.42, 0.24, a, 0.45);
    blob(ctx, 0.68, 0, 0.42, 0.24, a, -0.45);
    blob(ctx, 0, 0.08, 0.5, 0.52, m);
    tri(ctx, [[-0.42, -0.32], [-0.38, -0.8], [-0.1, -0.42]], m);
    tri(ctx, [[0.42, -0.32], [0.38, -0.8], [0.1, -0.42]], m);
    cuteEyes(ctx, 0, -0.05, 0.22, 0.3);
    tri(ctx, [[-0.14, 0.28], [-0.05, 0.28], [-0.1, 0.42]], '#ffffff');
    tri(ctx, [[0.05, 0.28], [0.14, 0.28], [0.1, 0.42]], '#ffffff');
  },
  wolf(ctx, m, a) {
    blob(ctx, 0, 0.12, 0.6, 0.56, m);
    tri(ctx, [[-0.56, -0.28], [-0.5, -0.92], [-0.12, -0.44]], m);
    tri(ctx, [[0.56, -0.28], [0.5, -0.92], [0.12, -0.44]], m);
    tri(ctx, [[-0.44, -0.4], [-0.42, -0.72], [-0.24, -0.44]], a);
    tri(ctx, [[0.44, -0.4], [0.42, -0.72], [0.24, -0.44]], a);
    blob(ctx, 0, 0.4, 0.34, 0.26, a);
    cuteEyes(ctx, 0, -0.08, 0.26, 0.3);
    blob(ctx, 0, 0.28, 0.09, 0.07, '#241a33');
  },
  witch(ctx, m, a) {
    blob(ctx, 0, 0.42, 0.5, 0.5, m);
    blob(ctx, 0, -0.18, 0.44, 0.46, '#f3e2ff');
    blob(ctx, -0.48, 0.15, 0.18, 0.5, '#5b3a9e');
    blob(ctx, 0.48, 0.15, 0.18, 0.5, '#5b3a9e');
    tri(ctx, [[-0.62, -0.42], [0.62, -0.42], [0.12, -1.15]], m);
    blob(ctx, 0, -0.42, 0.68, 0.14, m);
    blob(ctx, 0.12, -0.78, 0.11, 0.11, a);
    cuteEyes(ctx, 0, -0.14, 0.2, 0.27);
    blob(ctx, 0, 0.12, 0.07, 0.05, '#b04a5e');
  },
  // Spell art: one big emblem each.
  meteor(ctx, m, a) {
    blob(ctx, 0.25, 0.3, 0.48, 0.48, m);
    blob(ctx, 0.08, 0.16, 0.13, 0.13, a);
    blob(ctx, 0.42, 0.45, 0.1, 0.1, a);
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.strokeStyle = a;
      ctx.lineWidth = 0.13;
      ctx.lineCap = 'round';
      ctx.moveTo(-0.85 + i * 0.18, -0.75 + i * 0.3);
      ctx.lineTo(-0.15 + i * 0.18, -0.1 + i * 0.3);
      ctx.stroke();
    }
  },
  rain(ctx, m, a) {
    blob(ctx, -0.25, -0.4, 0.45, 0.34, '#ffffff');
    blob(ctx, 0.28, -0.45, 0.5, 0.4, '#ffffff');
    blob(ctx, 0, -0.25, 0.55, 0.34, '#ffffff');
    for (const dx of [-0.5, -0.15, 0.2, 0.55]) {
      ctx.beginPath();
      ctx.fillStyle = m;
      ctx.moveTo(dx, 0.12);
      ctx.quadraticCurveTo(dx + 0.16, 0.42, dx + 0.08, 0.58);
      ctx.quadraticCurveTo(dx, 0.68, dx - 0.08, 0.58);
      ctx.quadraticCurveTo(dx - 0.16, 0.42, dx, 0.12);
      ctx.fill();
    }
    void a;
  },
  storm(ctx, m, a) {
    for (let i = 0; i < 9; i++) {
      const ang = i * 0.85;
      const rad = 0.18 + i * 0.075;
      blob(ctx, Math.cos(ang) * rad, Math.sin(ang) * rad, 0.3, 0.17, i % 2 ? '#ffb7cf' : m, ang);
    }
    blob(ctx, 0, 0, 0.16, 0.16, a);
  },
  blessing(ctx, m, a) {
    ctx.beginPath();
    ctx.fillStyle = m;
    for (let i = 0; i < 10; i++) {
      const ang = -Math.PI / 2 + (i / 10) * Math.PI * 2;
      const rad = i % 2 ? 0.42 : 0.85;
      const px = Math.cos(ang) * rad;
      const py = Math.sin(ang) * rad;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    blob(ctx, 0, 0, 0.22, 0.22, a);
  },
  lullaby(ctx, m, a) {
    ctx.beginPath();
    ctx.fillStyle = m;
    ctx.arc(-0.1, 0, 0.72, Math.PI * 0.35, Math.PI * 1.65);
    ctx.quadraticCurveTo(0.45, 0, Math.cos(Math.PI * 0.35) * 0.72 - 0.1, Math.sin(Math.PI * 0.35) * 0.72);
    ctx.fill();
    blob(ctx, 0.55, -0.5, 0.09, 0.09, a);
    blob(ctx, 0.75, 0.1, 0.07, 0.07, a);
    blob(ctx, 0.4, 0.55, 0.06, 0.06, '#ffffff');
  },
  draw(ctx, m, a) {
    for (const [dx, rot] of [[-0.38, -0.28], [0, 0], [0.38, 0.28]]) {
      ctx.save();
      ctx.translate(dx, 0.05);
      ctx.rotate(rot);
      ctx.fillStyle = '#fff6ea';
      ctx.fillRect(-0.3, -0.55, 0.6, 0.95);
      ctx.strokeStyle = m;
      ctx.lineWidth = 0.06;
      ctx.strokeRect(-0.3, -0.55, 0.6, 0.95);
      blob(ctx, 0, -0.05, 0.14, 0.14, a);
      ctx.restore();
    }
  },
};

const BODY_TONES = {
  fire: ['#ff8a5c', '#ffd9a8'], water: ['#6fcdf2', '#d8f4ff'], leaf: ['#8fd97e', '#e4f7c8'],
  light: ['#ffd76e', '#fff3c4'], shadow: ['#b79af0', '#e4d8ff'],
};

// Paints the art window: element sky, sparkles, then the creature.
export function drawCardArt(ctx, card, x, y, w, h) {
  const e = ELEMENTS[card.element];
  const grad = ctx.createLinearGradient(x, y, x, y + h);
  grad.addColorStop(0, e.soft);
  grad.addColorStop(1, e.color);
  ctx.fillStyle = grad;
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  const sparkles = [[0.16, 0.2], [0.84, 0.16], [0.72, 0.78], [0.2, 0.82], [0.5, 0.1]];
  for (const [fx, fy] of sparkles) {
    const sx = x + fx * w;
    const sy = y + fy * h;
    const s = Math.min(w, h) * 0.045;
    ctx.beginPath();
    ctx.moveTo(sx, sy - s * 2);
    ctx.lineTo(sx + s * 0.6, sy - s * 0.6);
    ctx.lineTo(sx + s * 2, sy);
    ctx.lineTo(sx + s * 0.6, sy + s * 0.6);
    ctx.lineTo(sx, sy + s * 2);
    ctx.lineTo(sx - s * 0.6, sy + s * 0.6);
    ctx.lineTo(sx - s * 2, sy);
    ctx.lineTo(sx - s * 0.6, sy - s * 0.6);
    ctx.closePath();
    ctx.fill();
  }
  const draw = CREATURES[card.art] || CREATURES.slime;
  const [main, accent] = BODY_TONES[card.element];
  ctx.save();
  ctx.translate(x + w / 2, y + h / 2);
  const unit = Math.min(w, h) * 0.42;
  ctx.scale(unit, unit);
  draw(ctx, main, accent);
  ctx.restore();
}

function statBadge(ctx, x, y, r, value, fill) {
  ctx.beginPath();
  ctx.fillStyle = fill;
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.lineWidth = Math.max(2, r * 0.16);
  ctx.strokeStyle = '#fff6ea';
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.font = `900 ${r * 1.15}px "Trebuchet MS", sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(String(value), x, y + r * 0.06);
}

// A full readable card face. `live` optionally carries current atk/hp and
// status flags for a minion already on the table. Options: dim (unaffordable),
// glow (selected / can act), costOverride (combo discount), compact (board).
export function drawCardFace(ctx, card, x, y, w, h, opts = {}) {
  const e = ELEMENTS[card.element];
  ctx.save();
  if (opts.glow) {
    ctx.shadowColor = opts.glowColor || '#ffd23d';
    ctx.shadowBlur = 22;
  }
  roundRectPath(ctx, x, y, w, h, w * 0.09);
  ctx.fillStyle = '#fff8ec';
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.lineWidth = Math.max(3, w * 0.035);
  ctx.strokeStyle = RARITY_FRAME[card.rarity];
  ctx.stroke();
  roundRectPath(ctx, x + w * 0.045, y + h * 0.03, w * 0.91, h * 0.94, w * 0.07);
  ctx.lineWidth = Math.max(1.5, w * 0.014);
  ctx.strokeStyle = e.color;
  ctx.stroke();

  // Name banner.
  const bannerH = h * 0.13;
  ctx.save();
  roundRectPath(ctx, x + w * 0.05, y + h * 0.035, w * 0.9, bannerH, w * 0.05);
  ctx.fillStyle = e.deep;
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = `800 ${Math.min(w * 0.115, bannerH * 0.62)}px "Trebuchet MS", sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(card.name, x + w / 2 + w * 0.09, y + h * 0.035 + bannerH / 2 + 1, w * 0.7);
  ctx.restore();

  // Art window.
  const artY = y + h * 0.185;
  const artH = h * (opts.compact ? 0.52 : 0.44);
  ctx.save();
  roundRectPath(ctx, x + w * 0.07, artY, w * 0.86, artH, w * 0.05);
  ctx.clip();
  drawCardArt(ctx, card, x + w * 0.07, artY, w * 0.86, artH);
  ctx.restore();
  roundRectPath(ctx, x + w * 0.07, artY, w * 0.86, artH, w * 0.05);
  ctx.lineWidth = Math.max(1.5, w * 0.016);
  ctx.strokeStyle = 'rgba(36,26,51,0.35)';
  ctx.stroke();

  // Element sigil chip, top-right of the art.
  ctx.beginPath();
  ctx.fillStyle = '#1b2148';
  ctx.arc(x + w * 0.86, artY + w * 0.11, w * 0.085, 0, Math.PI * 2);
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = e.color;
  ctx.stroke();
  drawElementSigil(ctx, card.element, x + w * 0.86, artY + w * 0.11, w * 0.055);

  // Cost gem, top-left corner, big enough to read in a thumbnail.
  const cost = opts.costOverride ?? card.cost;
  const gemR = w * 0.14;
  ctx.beginPath();
  ctx.fillStyle = opts.dim ? '#8b93a8' : '#2f6fe4';
  ctx.arc(x + gemR * 0.82, y + gemR * 0.82, gemR, 0, Math.PI * 2);
  ctx.fill();
  ctx.lineWidth = Math.max(2.5, w * 0.025);
  ctx.strokeStyle = '#ffe9a8';
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.font = `900 ${gemR * 1.25}px "Trebuchet MS", sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(String(cost), x + gemR * 0.82, y + gemR * 0.88);
  if (opts.costOverride !== undefined && opts.costOverride < card.cost) {
    ctx.beginPath();
    ctx.strokeStyle = '#2ee66b';
    ctx.lineWidth = Math.max(3, w * 0.03);
    ctx.arc(x + gemR * 0.82, y + gemR * 0.82, gemR + w * 0.035, 0, Math.PI * 2);
    ctx.stroke();
    ctx.font = `900 ${w * 0.1}px "Trebuchet MS", sans-serif`;
    ctx.fillStyle = '#2ee66b';
    ctx.fillText('-1', x + gemR * 2.15, y + gemR * 0.82);
  }

  if (!opts.compact) {
    // Rules text, wrapped to the card width.
    ctx.fillStyle = '#3a2c4a';
    ctx.font = `600 ${w * 0.088}px "Trebuchet MS", sans-serif`;
    ctx.textAlign = 'center';
    const words = card.text.split(' ');
    const lines = [];
    let line = '';
    for (const word of words) {
      const trial = line ? `${line} ${word}` : word;
      if (ctx.measureText(trial).width > w * 0.82 && line) { lines.push(line); line = word; }
      else line = trial;
    }
    if (line) lines.push(line);
    lines.slice(0, 3).forEach((l, i) => {
      ctx.fillText(l, x + w / 2, y + h * 0.685 + i * w * 0.105);
    });
    ctx.font = `700 ${w * 0.075}px "Trebuchet MS", sans-serif`;
    ctx.fillStyle = e.deep;
    ctx.fillText(`${e.name} · ${card.kind === 'spell' ? 'Spell' : 'Familiar'} · ${card.rarity}`,
      x + w / 2, y + h * 0.945);
  }

  // Attack / health badges for familiars; spells get a star instead.
  const badgeR = w * 0.135;
  if (card.kind === 'minion') {
    const atk = opts.live ? opts.live.atk : card.atk;
    const hp = opts.live ? opts.live.hp : card.hp;
    statBadge(ctx, x + badgeR * 0.9, y + h - badgeR * 0.9, badgeR, atk, '#e8a13a');
    const hurt = opts.live && hp < opts.live.maxHp;
    statBadge(ctx, x + w - badgeR * 0.9, y + h - badgeR * 0.9, badgeR, hp, hurt ? '#d93b4e' : '#3aa655');
  } else if (opts.compact) {
    ctx.font = `${w * 0.2}px "Trebuchet MS", sans-serif`;
    ctx.fillStyle = e.color;
    ctx.textAlign = 'center';
    ctx.fillText('✦', x + w / 2, y + h - badgeR * 0.95);
  }

  if (opts.dim) {
    roundRectPath(ctx, x, y, w, h, w * 0.09);
    ctx.fillStyle = 'rgba(27,33,72,0.42)';
    ctx.fill();
  }
  ctx.restore();
}

// The rival's hand: identical backs with a crescent-and-petal emblem.
export function drawCardBack(ctx, x, y, w, h) {
  ctx.save();
  roundRectPath(ctx, x, y, w, h, w * 0.1);
  ctx.fillStyle = '#2a2f63';
  ctx.fill();
  ctx.lineWidth = Math.max(2, w * 0.04);
  ctx.strokeStyle = '#ffd23d';
  ctx.stroke();
  roundRectPath(ctx, x + w * 0.09, y + h * 0.06, w * 0.82, h * 0.88, w * 0.07);
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = 'rgba(255,183,207,0.8)';
  ctx.stroke();
  ctx.beginPath();
  ctx.fillStyle = '#ffe08a';
  const cx = x + w / 2;
  const cy = y + h / 2;
  const r = w * 0.26;
  ctx.arc(cx, cy, r, Math.PI * 0.35, Math.PI * 1.65);
  ctx.quadraticCurveTo(cx + r * 0.6, cy, cx + Math.cos(Math.PI * 0.35) * r, cy + Math.sin(Math.PI * 0.35) * r);
  ctx.fill();
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    blob(ctx, cx + Math.cos(a) * w * 0.36, cy + Math.sin(a) * h * 0.3, w * 0.055, w * 0.04, '#ffb7cf', a);
  }
  ctx.restore();
}
