// WebAudio synthesizer for Vowel Vault SFX (zero external assets, offline-safe).

export function createAudio() {
  let ctx = null;
  let muted = false;

  function ensureContext() {
    if (muted) return null;
    if (!ctx && typeof window !== 'undefined') {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        try {
          ctx = new AudioCtx();
        } catch {
          ctx = null;
        }
      }
    }
    if (ctx && ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function playTone(freq, duration, type = 'triangle', gainPeak = 0.14, delay = 0) {
    const audio = ensureContext();
    if (!audio) return;
    const now = audio.currentTime + delay;
    const osc = audio.createOscillator();
    const gain = audio.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(gainPeak, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(audio.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  return {
    isMuted() {
      return muted;
    },
    setMuted(next) {
      muted = Boolean(next);
      return muted;
    },
    toggleMute() {
      muted = !muted;
      return muted;
    },
    playType() {
      playTone(540, 0.045, 'sine', 0.05);
    },
    playCrack() {
      playTone(523.25, 0.11, 'triangle', 0.14, 0);
      playTone(659.25, 0.12, 'triangle', 0.14, 0.06);
      playTone(783.99, 0.22, 'triangle', 0.16, 0.12);
    },
    playGolden() {
      playTone(587.33, 0.1, 'triangle', 0.14, 0);
      playTone(739.99, 0.11, 'triangle', 0.14, 0.06);
      playTone(880.0, 0.14, 'triangle', 0.16, 0.12);
      playTone(1174.66, 0.28, 'sine', 0.18, 0.18);
    },
    playWrong() {
      playTone(190, 0.14, 'sawtooth', 0.11, 0);
      playTone(150, 0.22, 'sawtooth', 0.11, 0.09);
    },
    playHint() {
      playTone(660, 0.09, 'sine', 0.1, 0);
      playTone(880, 0.13, 'sine', 0.1, 0.06);
    },
    playTick() {
      playTone(420, 0.035, 'square', 0.04, 0);
    },
    playGameOver() {
      playTone(392, 0.16, 'triangle', 0.14, 0);
      playTone(349.23, 0.16, 'triangle', 0.14, 0.14);
      playTone(311.13, 0.18, 'triangle', 0.14, 0.28);
      playTone(261.63, 0.36, 'triangle', 0.15, 0.42);
    },
  };
}
