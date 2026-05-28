let ctx = null;
let enabled = true;
let masterGain = null;

function getCtx() {
  if (!ctx) {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    masterGain = ctx.createGain();
    masterGain.gain.value = 0.4;
    masterGain.connect(ctx.destination);
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function out() { return masterGain; }

export function setSoundEnabled(val) { enabled = val; }
export function getSoundEnabled() { return enabled; }
export function setVolume(v) { if (masterGain) masterGain.gain.value = v; }

// ── Primitive builders ───────────────────────────────────────

function osc(type, freq, start, duration, gainStart, gainEnd, dest) {
  const c = getCtx();
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, start);
  g.gain.setValueAtTime(gainStart, start);
  g.gain.exponentialRampToValueAtTime(Math.max(0.001, gainEnd), start + duration);
  o.connect(g);
  g.connect(dest || out());
  o.start(start);
  o.stop(start + duration + 0.05);
}

function freqRamp(type, freqStart, freqEnd, start, duration, gainStart, gainEnd, dest) {
  const c = getCtx();
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freqStart, start);
  o.frequency.exponentialRampToValueAtTime(freqEnd, start + duration);
  g.gain.setValueAtTime(gainStart, start);
  g.gain.exponentialRampToValueAtTime(Math.max(0.001, gainEnd), start + duration);
  o.connect(g);
  g.connect(dest || out());
  o.start(start);
  o.stop(start + duration + 0.05);
}

function reverb(seconds = 1.5) {
  const c = getCtx();
  const conv = c.createConvolver();
  const len = c.sampleRate * seconds;
  const buf = c.createBuffer(2, len, c.sampleRate);
  for (let ch = 0; ch < 2; ch++) {
    const data = buf.getChannelData(ch);
    for (let i = 0; i < len; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2);
    }
  }
  conv.buffer = buf;
  const g = c.createGain();
  g.gain.value = 0.18;
  conv.connect(g);
  g.connect(out());
  return conv;
}

// ── Sound definitions ────────────────────────────────────────

export function playClick() {
  if (!enabled) return;
  const c = getCtx();
  const t = c.currentTime;
  // Soft magical pling — sine + high harmonic
  osc('sine', 880, t, 0.15, 0.3, 0.001);
  osc('sine', 1320, t + 0.01, 0.12, 0.12, 0.001);
}

export function playBuy() {
  if (!enabled) return;
  const c = getCtx();
  const t = c.currentTime;
  // Ascending two-tone chime
  osc('sine', 440, t,        0.18, 0.35, 0.001);
  osc('sine', 660, t + 0.08, 0.18, 0.3,  0.001);
  osc('sine', 880, t + 0.16, 0.18, 0.25, 0.001);
}

export function playResearch() {
  if (!enabled) return;
  const c = getCtx();
  const t = c.currentTime;
  const rv = reverb(1.2);
  // Mystical ascending arpeggio
  const notes = [523, 659, 784, 1047];
  notes.forEach((freq, i) => {
    osc('sine', freq, t + i * 0.1, 0.4, 0.25, 0.001, rv);
    osc('triangle', freq * 2, t + i * 0.1, 0.3, 0.08, 0.001, rv);
  });
}

export function playEventGood() {
  if (!enabled) return;
  const c = getCtx();
  const t = c.currentTime;
  const rv = reverb(2);
  // Fanfare — major chord + shimmer
  const chord = [523, 659, 784, 1047];
  chord.forEach((f, i) => {
    osc('sine', f, t + i * 0.06, 0.6, 0.3, 0.001, rv);
  });
  // Shimmer sweep
  freqRamp('sine', 2000, 4000, t, 0.5, 0.15, 0.001, rv);
}

export function playEventBad() {
  if (!enabled) return;
  const c = getCtx();
  const t = c.currentTime;
  // Dark descending rumble
  freqRamp('sawtooth', 220, 80, t, 0.6, 0.3, 0.001);
  freqRamp('square',   110, 60, t, 0.5, 0.1, 0.001);
  osc('sine', 60, t + 0.1, 0.5, 0.2, 0.001);
}

export function playPrestige() {
  if (!enabled) return;
  const c = getCtx();
  const t = c.currentTime;
  const rv = reverb(3);
  // Epic ascending sequence + sustained chord
  const sequence = [261, 329, 392, 523, 659, 784, 1047, 1319];
  sequence.forEach((freq, i) => {
    osc('sine', freq, t + i * 0.08, 0.5, 0.3, 0.001, rv);
  });
  // Sustained final chord
  [523, 659, 784, 1047].forEach(f => {
    osc('sine', f, t + 0.8, 1.2, 0.2, 0.001, rv);
    osc('triangle', f * 0.5, t + 0.8, 1.2, 0.08, 0.001, rv);
  });
  // Low drone
  osc('sine', 65, t + 0.8, 1.5, 0.15, 0.001);
}

export function playMilestone() {
  if (!enabled) return;
  const c = getCtx();
  const t = c.currentTime;
  const rv = reverb(1.5);
  // Quick upward sweep + bell
  freqRamp('sine', 400, 1200, t, 0.3, 0.3, 0.001, rv);
  osc('sine', 1047, t + 0.2, 0.4, 0.35, 0.001, rv);
  osc('sine', 1319, t + 0.3, 0.35, 0.25, 0.001, rv);
}
