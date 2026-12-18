// Particles, floating numbers and screen shake. Effects are fire-and-forget:
// battle code spawns them at a position, the renderer ticks them each frame.

import { G } from './state.js';

const particles = [];
const floaters = [];
let shake = 0;

export function burst(x, y, color, count = 16, speed = 160) {
  for (let i = 0; i < count; i++) {
    const a = Math.random() * Math.PI * 2;
    const v = speed * (0.35 + Math.random() * 0.85);
    particles.push({
      x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 60,
      life: 0.55 + Math.random() * 0.5, age: 0,
      size: 2.5 + Math.random() * 4.5, color,
    });
  }
}

export function petalRain(count = 90) {
  for (let i = 0; i < count; i++) {
    particles.push({
      x: Math.random() * 1280, y: -20 - Math.random() * 260,
      vx: -30 + Math.random() * 60, vy: 55 + Math.random() * 85,
      life: 3.4, age: 0, size: 4 + Math.random() * 6,
      color: ['#ffb7cf', '#ff8fb3', '#ffd9e6', '#ffe9a8'][i % 4], petal: true,
      spin: Math.random() * Math.PI * 2,
    });
  }
}

export function floatText(x, y, text, color = '#ffffff', size = 26) {
  floaters.push({ x, y, text, color, size, age: 0, life: 1.05 });
}

export function screenShake(amount = 6) { shake = Math.max(shake, amount); }

export function clearEffects() {
  particles.length = 0;
  floaters.length = 0;
  shake = 0;
}

export function tickEffects(dt) {
  if (G.frozen) return;
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.age += dt;
    if (p.age >= p.life) { particles.splice(i, 1); continue; }
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    if (!p.petal) p.vy += 320 * dt;
    else { p.x += Math.sin((p.age + p.spin) * 3) * 26 * dt; p.spin += dt * 2; }
  }
  for (let i = floaters.length - 1; i >= 0; i--) {
    const f = floaters[i];
    f.age += dt;
    f.y -= 44 * dt;
    if (f.age >= f.life) floaters.splice(i, 1);
  }
  shake = Math.max(0, shake - dt * 26);
}

export function shakeOffset() {
  if (shake <= 0 || G.frozen) return [0, 0];
  return [(Math.random() - 0.5) * shake, (Math.random() - 0.5) * shake];
}

export function drawEffects(ctx) {
  for (const p of particles) {
    const fade = 1 - p.age / p.life;
    ctx.save();
    ctx.globalAlpha = Math.max(0, fade);
    ctx.fillStyle = p.color;
    ctx.translate(p.x, p.y);
    if (p.petal) {
      ctx.rotate(p.spin || 0);
      ctx.beginPath();
      ctx.ellipse(0, 0, p.size, p.size * 0.55, 0, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.beginPath();
      ctx.arc(0, 0, p.size * fade + 0.6, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  for (const f of floaters) {
    const fade = 1 - f.age / f.life;
    ctx.globalAlpha = Math.min(1, fade * 1.6);
    ctx.font = `900 ${f.size}px "Trebuchet MS", sans-serif`;
    ctx.lineWidth = 5;
    ctx.strokeStyle = 'rgba(24,18,48,0.85)';
    ctx.strokeText(f.text, f.x, f.y);
    ctx.fillStyle = f.color;
    ctx.fillText(f.text, f.x, f.y);
  }
  ctx.restore();
}
