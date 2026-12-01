// Sunnyplot — audio: every sound is a short WebAudio tone built from scratch.
// No audio files, no copied samples; the garden hums in sine waves.

export function createAudio() {
  let ctx = null;
  let muted = false;

  function ensure() {
    if (!ctx) {
      try {
        ctx = new (window.AudioContext || window.webkitAudioContext)();
      } catch {
        ctx = null;
      }
    }
    if (ctx && ctx.state === 'suspended') void ctx.resume();
    return ctx;
  }

  function tone(freq, dur, type, vol, slideTo) {
    if (muted) return;
    const ac = ensure();
    if (!ac) return;
    const now = ac.currentTime;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, now + dur);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(vol, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    osc.connect(gain).connect(ac.destination);
    osc.start(now);
    osc.stop(now + dur + 0.05);
  }

  return {
    unlock() {
      ensure();
    },
    toggleMute() {
      muted = !muted;
      return muted;
    },
    get muted() {
      return muted;
    },
    plant() {
      tone(320, 0.12, 'sine', 0.16, 180);
    },
    water() {
      tone(900, 0.22, 'sine', 0.07, 420);
      setTimeout(() => tone(700, 0.18, 'sine', 0.05, 380), 70);
    },
    harvest() {
      tone(520, 0.1, 'triangle', 0.16);
      setTimeout(() => tone(780, 0.14, 'triangle', 0.16), 90);
    },
    coin() {
      tone(990, 0.09, 'square', 0.06);
      setTimeout(() => tone(1320, 0.16, 'square', 0.06), 80);
    },
    pest() {
      tone(220, 0.12, 'sawtooth', 0.07, 140);
    },
    weed() {
      tone(180, 0.1, 'sawtooth', 0.08, 260);
    },
    day() {
      tone(392, 0.14, 'triangle', 0.12);
      setTimeout(() => tone(523, 0.14, 'triangle', 0.12), 130);
      setTimeout(() => tone(659, 0.2, 'triangle', 0.12), 260);
    },
    buy() {
      tone(660, 0.08, 'sine', 0.12);
      setTimeout(() => tone(880, 0.12, 'sine', 0.12), 70);
    },
    error() {
      tone(160, 0.16, 'square', 0.06, 110);
    },
  };
}
