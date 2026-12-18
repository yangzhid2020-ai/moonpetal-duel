// Procedural anime busts: big cel-shaded eyes, blush, and a hairstyle plus
// accessory per duelist, so Hana and her three rivals read as distinct people
// at any size. Everything is ellipses and beziers — no image assets.

function ellipse(ctx, x, y, rx, ry, color, rot = 0) {
  ctx.beginPath();
  ctx.fillStyle = color;
  ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
  ctx.fill();
}

// One glossy anime eye. `flip` mirrors the highlight for the other side.
function drawEye(ctx, x, y, w, iris, flip) {
  ellipse(ctx, x, y, w * 0.52, w * 0.72, '#ffffff');
  ellipse(ctx, x, y + w * 0.06, w * 0.4, w * 0.58, iris);
  ellipse(ctx, x, y + w * 0.1, w * 0.2, w * 0.34, '#241a33');
  ellipse(ctx, x - flip * w * 0.14, y - w * 0.2, w * 0.13, w * 0.13, '#ffffff');
  ellipse(ctx, x + flip * w * 0.16, y + w * 0.28, w * 0.07, w * 0.07, 'rgba(255,255,255,0.85)');
  // Upper lash line, thicker at the outer corner.
  ctx.beginPath();
  ctx.strokeStyle = '#2b1d33';
  ctx.lineWidth = w * 0.16;
  ctx.lineCap = 'round';
  ctx.arc(x, y + w * 0.12, w * 0.56, Math.PI * 1.08, Math.PI * 1.92);
  ctx.stroke();
  ctx.beginPath();
  ctx.lineWidth = w * 0.1;
  ctx.moveTo(x + flip * w * 0.52, y - w * 0.3);
  ctx.lineTo(x + flip * w * 0.78, y - w * 0.48);
  ctx.stroke();
}

function drawAccessory(ctx, kind, x, y, s) {
  ctx.save();
  ctx.translate(x, y);
  if (kind === 'sakura') {
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2 - Math.PI / 2;
      ellipse(ctx, Math.cos(a) * s * 0.42, Math.sin(a) * s * 0.42, s * 0.42, s * 0.3, '#ffb7cf', a);
    }
    ellipse(ctx, 0, 0, s * 0.26, s * 0.26, '#ffe08a');
  } else if (kind === 'drop') {
    ctx.beginPath();
    ctx.fillStyle = '#7fdcff';
    ctx.moveTo(0, -s);
    ctx.quadraticCurveTo(s * 0.8, s * 0.2, s * 0.55, s * 0.6);
    ctx.quadraticCurveTo(s * 0.3, s, 0, s);
    ctx.quadraticCurveTo(-s * 0.3, s, -s * 0.55, s * 0.6);
    ctx.quadraticCurveTo(-s * 0.8, s * 0.2, 0, -s);
    ctx.fill();
    ellipse(ctx, -s * 0.2, s * 0.25, s * 0.14, s * 0.22, 'rgba(255,255,255,0.8)');
  } else if (kind === 'moon') {
    ctx.beginPath();
    ctx.fillStyle = '#ffe08a';
    ctx.arc(0, 0, s, Math.PI * 0.35, Math.PI * 1.65);
    ctx.quadraticCurveTo(s * 0.6, 0, Math.cos(Math.PI * 0.35) * s, Math.sin(Math.PI * 0.35) * s);
    ctx.fill();
  } else if (kind === 'band') {
    ctx.fillStyle = '#ffd23d';
    ctx.fillRect(-s * 1.9, -s * 0.32, s * 3.8, s * 0.64);
    ellipse(ctx, 0, 0, s * 0.34, s * 0.34, '#e8503a');
  }
  ctx.restore();
}

// Draws a bust centred at (x, y); `r` is roughly the head radius. Mood is
// 'smile' | 'determined' | 'hurt' | 'defeated' and only changes brows/mouth.
export function drawDuelist(ctx, x, y, r, look, mood = 'smile') {
  const { hair, hairStyle, accessory, skin, outfit } = look;
  ctx.save();
  ctx.translate(x, y);

  // Back hair mass behind the shoulders for long styles.
  if (hairStyle === 'long') {
    ellipse(ctx, -r * 0.78, r * 0.75, r * 0.42, r * 1.05, hair);
    ellipse(ctx, r * 0.78, r * 0.75, r * 0.42, r * 1.05, hair);
  }
  if (hairStyle === 'twintails') {
    ellipse(ctx, -r * 1.05, r * 0.55, r * 0.4, r * 0.95, hair, 0.25);
    ellipse(ctx, r * 1.05, r * 0.55, r * 0.4, r * 0.95, hair, -0.25);
    ellipse(ctx, -r * 0.82, -r * 0.42, r * 0.2, r * 0.2, '#ffd23d');
    ellipse(ctx, r * 0.82, -r * 0.42, r * 0.2, r * 0.2, '#ffd23d');
  }

  // Shoulders and outfit with a collar and a gem brooch.
  ctx.beginPath();
  ctx.fillStyle = outfit;
  ctx.moveTo(-r * 1.25, r * 1.9);
  ctx.quadraticCurveTo(-r * 1.15, r * 0.95, -r * 0.42, r * 0.82);
  ctx.lineTo(r * 0.42, r * 0.82);
  ctx.quadraticCurveTo(r * 1.15, r * 0.95, r * 1.25, r * 1.9);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.fillStyle = '#fff6ea';
  ctx.moveTo(-r * 0.42, r * 0.82);
  ctx.lineTo(0, r * 1.28);
  ctx.lineTo(r * 0.42, r * 0.82);
  ctx.lineTo(r * 0.24, r * 0.78);
  ctx.lineTo(0, r * 1.08);
  ctx.lineTo(-r * 0.24, r * 0.78);
  ctx.closePath();
  ctx.fill();
  ellipse(ctx, 0, r * 1.22, r * 0.14, r * 0.18, '#ffd23d');

  // Neck and face.
  ctx.fillStyle = skin;
  ctx.fillRect(-r * 0.2, r * 0.55, r * 0.4, r * 0.42);
  ellipse(ctx, 0, 0, r * 0.82, r * 0.95, skin);
  // Soft cheek shading.
  ellipse(ctx, -r * 0.55, r * 0.42, r * 0.3, r * 0.2, 'rgba(255,150,170,0.35)');
  ellipse(ctx, r * 0.55, r * 0.42, r * 0.3, r * 0.2, 'rgba(255,150,170,0.35)');
  // Blush strokes.
  ctx.strokeStyle = 'rgba(255,110,150,0.65)';
  ctx.lineWidth = Math.max(1.4, r * 0.045);
  ctx.lineCap = 'round';
  for (const side of [-1, 1]) {
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.moveTo(side * r * (0.42 + i * 0.13), r * 0.34);
      ctx.lineTo(side * r * (0.52 + i * 0.13), r * 0.46);
      ctx.stroke();
    }
  }

  const iris = hairStyle === 'spiky' ? '#c33d1e' : hairStyle === 'long' && accessory === 'moon' ? '#7a4fd0' : '#d14f7e';
  drawEye(ctx, -r * 0.34, r * 0.08, r * 0.34, iris, -1);
  drawEye(ctx, r * 0.34, r * 0.08, r * 0.34, iris, 1);

  // Brows and mouth by mood.
  ctx.strokeStyle = 'rgba(60,35,50,0.8)';
  ctx.lineWidth = Math.max(1.6, r * 0.055);
  for (const side of [-1, 1]) {
    ctx.beginPath();
    if (mood === 'determined') {
      ctx.moveTo(side * r * 0.14, -r * 0.3);
      ctx.lineTo(side * r * 0.52, -r * 0.42);
    } else if (mood === 'defeated') {
      ctx.moveTo(side * r * 0.14, -r * 0.42);
      ctx.lineTo(side * r * 0.52, -r * 0.28);
    } else {
      ctx.arc(side * r * 0.34, -r * 0.18, r * 0.24, Math.PI * 1.15, Math.PI * 1.85);
    }
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.strokeStyle = '#b04a5e';
  ctx.lineWidth = Math.max(1.8, r * 0.06);
  if (mood === 'defeated') ctx.arc(0, r * 0.72, r * 0.16, Math.PI * 1.15, Math.PI * 1.85);
  else if (mood === 'hurt') { ctx.moveTo(-r * 0.14, r * 0.58); ctx.lineTo(r * 0.14, r * 0.52); }
  else ctx.arc(0, r * 0.44, r * 0.18, Math.PI * 0.15, Math.PI * 0.85);
  ctx.stroke();
  ellipse(ctx, 0, r * 0.3, r * 0.035, r * 0.06, 'rgba(200,120,110,0.7)');

  // Front hair: a scalloped fringe, or spikes for Renji.
  ctx.fillStyle = hair;
  if (hairStyle === 'spiky') {
    ctx.beginPath();
    const spikes = [[-0.85, -0.1], [-0.95, -0.75], [-0.45, -0.55], [-0.3, -1.15], [0.05, -0.7],
      [0.35, -1.2], [0.55, -0.62], [0.95, -0.85], [0.85, -0.05], [0.45, -0.42], [0, -0.3], [-0.45, -0.45]];
    spikes.forEach(([px, py], i) => {
      if (i === 0) ctx.moveTo(px * r, py * r); else ctx.lineTo(px * r, py * r);
    });
    ctx.closePath();
    ctx.fill();
  } else {
    ctx.beginPath();
    ctx.moveTo(-r * 0.88, r * 0.15);
    ctx.quadraticCurveTo(-r * 0.95, -r * 1.0, 0, -r * 1.02);
    ctx.quadraticCurveTo(r * 0.95, -r * 1.0, r * 0.88, r * 0.15);
    ctx.quadraticCurveTo(r * 0.62, -r * 0.28, r * 0.44, r * 0.02);
    ctx.quadraticCurveTo(r * 0.24, -r * 0.34, 0, -r * 0.05);
    ctx.quadraticCurveTo(-r * 0.24, -r * 0.34, -r * 0.44, r * 0.02);
    ctx.quadraticCurveTo(-r * 0.62, -r * 0.28, -r * 0.88, r * 0.15);
    ctx.fill();
    // Side locks framing the face.
    ellipse(ctx, -r * 0.84, r * 0.45, r * 0.2, r * 0.62, hair);
    ellipse(ctx, r * 0.84, r * 0.45, r * 0.2, r * 0.62, hair);
    // Hair shine.
    ctx.beginPath();
    ctx.strokeStyle = 'rgba(255,255,255,0.55)';
    ctx.lineWidth = r * 0.09;
    ctx.arc(0, -r * 0.25, r * 0.62, Math.PI * 1.2, Math.PI * 1.62);
    ctx.stroke();
  }

  if (accessory === 'band') drawAccessory(ctx, 'band', 0, -r * 0.52, r * 0.3);
  else if (accessory) drawAccessory(ctx, accessory, r * 0.68, -r * 0.62, r * 0.3);
  ctx.restore();
}
