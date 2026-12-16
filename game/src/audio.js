// Tiny WebAudio sounds for the night train: a warm lamp chime on a
// find, a conductor's two-tone whistle on a miss, a soft bell for a
// hint. No assets, created on first gesture.

let ctx = null;

function ensure() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) ctx = new AC();
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, delay, dur, type, gain, slideTo) {
  const ac = ensure();
  if (!ac) return;
  const t = ac.currentTime + delay;
  const osc = ac.createOscillator();
  const g = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(gain, t + 0.015);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(g).connect(ac.destination);
  osc.start(t);
  osc.stop(t + dur + 0.05);
}

export function playFind(streak) {
  const base = 587.33 * Math.pow(2, Math.min(streak, 8) / 12);
  tone(base, 0, 0.22, 'sine', 0.15);
  tone(base * 1.5, 0.07, 0.30, 'triangle', 0.13);
}

export function playMiss() {
  // Two-tone whistle, dropping as the conductor shakes his head.
  tone(784, 0, 0.30, 'triangle', 0.13, 659);
  tone(1046.5, 0, 0.30, 'sine', 0.07, 880);
}

export function playHint() {
  tone(1318.5, 0, 0.42, 'sine', 0.09);
  tone(1760, 0.12, 0.45, 'sine', 0.07);
}

export function playComplete() {
  [587.33, 739.99, 880, 1174.66].forEach((f, i) => tone(f, i * 0.13, 0.5, 'triangle', 0.14));
  tone(392, 0.55, 0.7, 'sine', 0.10, 523.25);
}
