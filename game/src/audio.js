// ASHDECK procedural audio: no assets, WebAudio oscillators + noise only.
'use strict';
const Sfx = (() => {
  let ctx = null, muted = false;
  function ac() {
    if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { ctx = null; } }
    if (ctx && ctx.state === 'suspended') ctx.resume();
    return ctx;
  }
  function tone(freq, dur, type, vol, slideTo) {
    if (muted) return; const a = ac(); if (!a) return;
    const o = a.createOscillator(), g = a.createGain(), t = a.currentTime;
    o.type = type || 'square'; o.frequency.setValueAtTime(freq, t);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), t + dur);
    g.gain.setValueAtTime(vol || 0.08, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(a.destination); o.start(t); o.stop(t + dur + 0.02);
  }
  function noise(dur, vol, low) {
    if (muted) return; const a = ac(); if (!a) return;
    const n = Math.floor(a.sampleRate * dur), buf = a.createBuffer(1, n, a.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
    const src = a.createBufferSource(); src.buffer = buf;
    const f = a.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = low || 900;
    const g = a.createGain(); g.gain.value = vol || 0.12;
    src.connect(f); f.connect(g); g.connect(a.destination); src.start();
  }
  return {
    toggleMute() { muted = !muted; return muted; },
    isMuted() { return muted; },
    play() { tone(660, 0.07, 'square', 0.05, 990); },
    hit() { noise(0.12, 0.16, 700); tone(140, 0.14, 'sawtooth', 0.09, 60); },
    block() { tone(320, 0.1, 'triangle', 0.09, 210); },
    burn() { noise(0.45, 0.14, 2400); tone(90, 0.4, 'sawtooth', 0.05, 45); },
    coin() { tone(1180, 0.07, 'square', 0.05); setTimeout(() => tone(1560, 0.1, 'square', 0.05), 60); },
    hurt() { tone(220, 0.2, 'sawtooth', 0.1, 80); noise(0.2, 0.12, 500); },
    win() { [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, 0.22, 'square', 0.07), i * 130)); },
    lose() { [392, 311, 233, 155].forEach((f, i) => setTimeout(() => tone(f, 0.3, 'triangle', 0.09), i * 170)); },
  };
})();
