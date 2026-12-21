// Procedural WebAudio synthesizer for BRINELOCK — zero external audio assets.

export function createSoundSynth() {
  let ctx = null;
  let muted = false;

  function ensure() {
    if (muted) return null;
    if (!ctx && typeof window !== 'undefined') {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) ctx = new AC();
    }
    if (ctx && ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function tone(freqStart, freqEnd, dur, type = 'triangle', gainPeak = 0.16, delay = 0) {
    const c = ensure();
    if (!c) return;
    const t0 = c.currentTime + delay;
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freqStart, t0);
    if (freqEnd !== freqStart) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), t0 + dur);
    }
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime(gainPeak, t0 + Math.min(0.02, dur * 0.2));
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(g).connect(c.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  }

  function noiseBurst(dur, filterFreq, q, gainPeak = 0.14, delay = 0) {
    const c = ensure();
    if (!c) return;
    const t0 = c.currentTime + delay;
    const samples = Math.max(1, Math.floor(c.sampleRate * dur));
    const buf = c.createBuffer(1, samples, c.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < samples; i++) data[i] = Math.random() * 2 - 1;
    const src = c.createBufferSource();
    src.buffer = buf;
    const flt = c.createBiquadFilter();
    flt.type = 'bandpass';
    flt.frequency.setValueAtTime(filterFreq, t0);
    flt.Q.setValueAtTime(q, t0);
    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime(gainPeak, t0 + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    src.connect(flt).connect(g).connect(c.destination);
    src.start(t0);
  }

  return {
    unlock() {
      ensure();
    },
    isMuted() {
      return muted;
    },
    toggleMute() {
      muted = !muted;
      return muted;
    },
    pickup() {
      tone(520, 780, 0.12, 'triangle', 0.14, 0);
      tone(780, 1040, 0.14, 'sine', 0.12, 0.07);
    },
    clank() {
      tone(210, 92, 0.16, 'sawtooth', 0.13, 0);
      noiseBurst(0.11, 1400, 3.0, 0.12, 0);
    },
    dialClick() {
      tone(880, 380, 0.05, 'square', 0.07, 0);
    },
    tumblerMatch(step) {
      const f = 420 + step * 130;
      tone(f, f * 1.22, 0.14, 'triangle', 0.13, 0);
    },
    tumblerReset() {
      tone(220, 130, 0.18, 'sawtooth', 0.11, 0);
    },
    lockerPop() {
      tone(190, 95, 0.14, 'sawtooth', 0.15, 0);
      tone(440, 660, 0.18, 'triangle', 0.14, 0.08);
      tone(660, 880, 0.22, 'sine', 0.13, 0.16);
    },
    floodRush() {
      noiseBurst(0.75, 420, 1.1, 0.16, 0);
      tone(140, 290, 0.16, 'sine', 0.09, 0.1);
      tone(190, 360, 0.15, 'sine', 0.08, 0.28);
      tone(240, 440, 0.16, 'sine', 0.08, 0.45);
    },
    blowdownHiss() {
      noiseBurst(0.65, 1900, 1.4, 0.18, 0);
      tone(320, 110, 0.45, 'sawtooth', 0.1, 0.04);
    },
    chainSnip() {
      noiseBurst(0.09, 2600, 4.0, 0.18, 0);
      tone(980, 320, 0.14, 'square', 0.12, 0);
    },
    sheerPinSnap() {
      noiseBurst(0.16, 2200, 2.5, 0.2, 0);
      tone(740, 160, 0.24, 'sawtooth', 0.16, 0);
      tone(520, 920, 0.26, 'triangle', 0.13, 0.12);
    },
    bubble() {
      tone(280 + Math.random() * 140, 620 + Math.random() * 200, 0.09, 'sine', 0.05, 0);
    },
    hatchBlow() {
      noiseBurst(0.9, 680, 0.8, 0.22, 0);
      tone(120, 48, 0.5, 'sawtooth', 0.18, 0);
      tone(392, 523, 0.35, 'triangle', 0.15, 0.25);
      tone(523, 784, 0.55, 'sine', 0.16, 0.42);
    },
    fail() {
      tone(220, 110, 0.45, 'sawtooth', 0.14, 0);
      tone(160, 72, 0.65, 'triangle', 0.14, 0.3);
    },
  };
}
