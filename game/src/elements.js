// The five petals of the Starfall Circuit. Every card belongs to one element,
// and each element is told apart by colour AND by the shape of its sigil, so a
// player can read the table at thumbnail size without squinting at text.

export const ELEMENTS = {
  fire:   { name: 'Fire',   color: '#ff6a3d', deep: '#8f2b12', soft: '#ffd9c4', sigil: 'flame' },
  water:  { name: 'Water',  color: '#2fb7e8', deep: '#0d4d73', soft: '#cdeffb', sigil: 'drop' },
  leaf:   { name: 'Leaf',   color: '#58c96b', deep: '#1d5c2e', soft: '#d7f5d2', sigil: 'leaf' },
  light:  { name: 'Light',  color: '#ffc93d', deep: '#8a5d07', soft: '#fff0bf', sigil: 'sun' },
  shadow: { name: 'Shadow', color: '#9a6ee8', deep: '#3c2470', soft: '#e4d8ff', sigil: 'moon' },
};

export const ELEMENT_KEYS = Object.keys(ELEMENTS);

// The counter ring: fire scorches leaf, leaf drinks water, water douses fire,
// and light and shadow wound each other. A countering hit lands for +2.
const BEATS = { fire: 'leaf', leaf: 'water', water: 'fire', light: 'shadow', shadow: 'light' };

export function elementCounters(attacker, defender) {
  return BEATS[attacker] === defender;
}

export function counterBonus(attacker, defender) {
  return elementCounters(attacker, defender) ? 2 : 0;
}

// Draws one element sigil centred on (x, y) with the given radius. The shapes
// are deliberately chunky: flame, droplet, leaf, sun disc, crescent.
export function drawElementSigil(ctx, element, x, y, r) {
  const e = ELEMENTS[element];
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = e.color;
  ctx.strokeStyle = 'rgba(20,16,40,0.55)';
  ctx.lineWidth = Math.max(1, r * 0.12);
  ctx.beginPath();
  if (e.sigil === 'flame') {
    ctx.moveTo(0, -r);
    ctx.quadraticCurveTo(r * 0.95, -r * 0.1, r * 0.62, r * 0.55);
    ctx.quadraticCurveTo(r * 0.35, r, 0, r);
    ctx.quadraticCurveTo(-r * 0.75, r * 0.8, -r * 0.62, r * 0.1);
    ctx.quadraticCurveTo(-r * 0.5, -r * 0.45, 0, -r);
  } else if (e.sigil === 'drop') {
    ctx.moveTo(0, -r);
    ctx.quadraticCurveTo(r * 0.85, r * 0.15, r * 0.68, r * 0.55);
    ctx.quadraticCurveTo(r * 0.45, r, 0, r);
    ctx.quadraticCurveTo(-r * 0.45, r, -r * 0.68, r * 0.55);
    ctx.quadraticCurveTo(-r * 0.85, r * 0.15, 0, -r);
  } else if (e.sigil === 'leaf') {
    ctx.moveTo(-r * 0.8, r * 0.85);
    ctx.quadraticCurveTo(-r * 0.85, -r * 0.7, r * 0.85, -r * 0.85);
    ctx.quadraticCurveTo(r * 0.85, r * 0.75, -r * 0.8, r * 0.85);
  } else if (e.sigil === 'sun') {
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      ctx.moveTo(Math.cos(a) * r * 0.55, Math.sin(a) * r * 0.55);
      ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    ctx.lineWidth = r * 0.3;
    ctx.strokeStyle = e.color;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.55, 0, Math.PI * 2);
  } else { // crescent moon
    ctx.arc(0, 0, r * 0.92, Math.PI * 0.35, Math.PI * 1.65);
    ctx.quadraticCurveTo(r * 0.55, 0, Math.cos(Math.PI * 0.35) * r * 0.92, Math.sin(Math.PI * 0.35) * r * 0.92);
  }
  ctx.fill();
  ctx.restore();
}

// The little ring diagram shown in the sidebar: five sigils in a circle with
// arrows pointing from each element to the one it counters.
export function drawCounterRing(ctx, cx, cy, radius) {
  const order = ['fire', 'leaf', 'water', 'light', 'shadow'];
  const pos = {};
  order.forEach((key, i) => {
    const a = -Math.PI / 2 + (i / order.length) * Math.PI * 2;
    pos[key] = [cx + Math.cos(a) * radius, cy + Math.sin(a) * radius];
  });
  ctx.save();
  ctx.strokeStyle = 'rgba(255,233,199,0.75)';
  ctx.fillStyle = 'rgba(255,233,199,0.9)';
  ctx.lineWidth = 1.6;
  for (const key of order) {
    const [x1, y1] = pos[key];
    const [x2, y2] = pos[BEATS[key]];
    const mx = (x1 + x2) / 2 + (cx - (x1 + x2) / 2) * 0.25;
    const my = (y1 + y2) / 2 + (cy - (y1 + y2) / 2) * 0.25;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.quadraticCurveTo(mx, my, x2, y2);
    ctx.stroke();
    const ang = Math.atan2(y2 - my, x2 - mx);
    ctx.beginPath();
    ctx.moveTo(x2 - Math.cos(ang) * 13, y2 - Math.sin(ang) * 13);
    ctx.lineTo(x2 - Math.cos(ang - 0.45) * 22, y2 - Math.sin(ang - 0.45) * 22);
    ctx.lineTo(x2 - Math.cos(ang + 0.45) * 22, y2 - Math.sin(ang + 0.45) * 22);
    ctx.closePath();
    ctx.fill();
  }
  for (const key of order) {
    const [x, y] = pos[key];
    ctx.beginPath();
    ctx.fillStyle = '#1b2148';
    ctx.arc(x, y, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = ELEMENTS[key].color;
    ctx.lineWidth = 2;
    ctx.stroke();
    drawElementSigil(ctx, key, x, y, 8);
  }
  ctx.restore();
}
