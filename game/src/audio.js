// Tiny synthesized sound effects with WebAudio — no audio files, no network.
// The context is created on the first user gesture so browsers stay happy.

let ctx = null;
let muted = false;

export function setMuted(value) { muted = value; }
export function isMuted() { return muted; }

function ensureContext() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) ctx = new AC();
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type, gain, slideTo) {
  if (muted) return;
  const ac = ensureContext();
  if (!ac) return;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  const t = ac.currentTime;
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  amp.gain.setValueAtTime(gain, t);
  amp.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(t);
  osc.stop(t + dur + 0.02);
}

export function sfxPlay() { tone(520, 0.12, 'triangle', 0.12, 780); }
export function sfxDraw() { tone(880, 0.07, 'sine', 0.05, 1180); }
export function sfxHit() { tone(190, 0.16, 'square', 0.1, 70); }
export function sfxCounter() { tone(990, 0.14, 'triangle', 0.12, 1560); }
export function sfxSpell() { tone(660, 0.25, 'sine', 0.1, 1320); }
export function sfxHeal() { tone(523, 0.3, 'sine', 0.09, 784); }
export function sfxError() { tone(160, 0.14, 'sawtooth', 0.06, 120); }
export function sfxTurn() { tone(440, 0.1, 'triangle', 0.07, 587); }
export function sfxVictory() {
  [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, 0.35, 'triangle', 0.12), i * 130));
}
export function sfxDefeat() {
  [392, 330, 262].forEach((f, i) => setTimeout(() => tone(f, 0.4, 'sine', 0.1), i * 180));
}
