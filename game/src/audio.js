// Tiny synthesized sounds: no audio files, no network — a few oscillator
// blips through the Web Audio API, created lazily on first use.
export function createAudio() {
  let ctx = null;
  let muted = false;

  function ensure() {
    if (ctx) return ctx;
    try {
      const AC = window.AudioContext ?? window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    } catch {
      return null;
    }
    return ctx;
  }

  function tone(freq, startAt, length, type = 'sine', volume = 0.12) {
    const audio = ensure();
    if (!audio || muted) return;
    const now = audio.currentTime + startAt;
    const osc = audio.createOscillator();
    const gain = audio.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + length);
    osc.connect(gain).connect(audio.destination);
    osc.start(now);
    osc.stop(now + length + 0.05);
  }

  return {
    get muted() {
      return muted;
    },
    toggleMute() {
      muted = !muted;
      return muted;
    },
    unlock() {
      ensure();
    },
    plant() {
      tone(220, 0, 0.12, 'triangle', 0.1);
      tone(330, 0.07, 0.14, 'sine', 0.09);
    },
    water() {
      tone(880, 0, 0.1, 'sine', 0.05);
      tone(660, 0.08, 0.1, 'sine', 0.05);
      tone(520, 0.16, 0.14, 'sine', 0.05);
    },
    harvest() {
      tone(523, 0, 0.1, 'triangle', 0.1);
      tone(659, 0.08, 0.1, 'triangle', 0.1);
      tone(784, 0.16, 0.18, 'triangle', 0.11);
    },
    coin() {
      tone(988, 0, 0.09, 'sine', 0.1);
      tone(1319, 0.07, 0.16, 'sine', 0.1);
    },
    error() {
      tone(140, 0, 0.16, 'square', 0.05);
    },
    day() {
      tone(392, 0, 0.12, 'triangle', 0.08);
      tone(523, 0.1, 0.2, 'triangle', 0.08);
    },
    festival() {
      [523, 659, 784, 1047, 784, 1047].forEach((f, i) => tone(f, i * 0.11, 0.2, 'triangle', 0.1));
    },
  };
}
