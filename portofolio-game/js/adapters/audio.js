export function createAudio() {
  let context = null;
  let enabled = false;

  function ensureContext() {
    if (!context) {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (!AudioContextClass) return null;
      context = new AudioContextClass();
    }
    if (context.state === "suspended") context.resume();
    return context;
  }

  function tone(frequency, duration, type = "sine", gainValue = 0.05, delay = 0) {
    const ctx = ensureContext();
    if (!ctx) return;
    const start = ctx.currentTime + delay;
    const oscillator = ctx.createOscillator();
    const gain = ctx.createGain();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, start);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(gainValue, start + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    oscillator.connect(gain).connect(ctx.destination);
    oscillator.start(start);
    oscillator.stop(start + duration + 0.03);
  }

  const sounds = {
    hello: () => {
      tone(440, 0.12, "triangle", 0.045);
      tone(554, 0.14, "triangle", 0.04, 0.1);
    },
    jump: () => {
      tone(320, 0.1, "sine", 0.035);
      tone(480, 0.12, "sine", 0.03, 0.07);
    },
    star: () => {
      tone(659, 0.1, "triangle", 0.05);
      tone(880, 0.12, "triangle", 0.045, 0.08);
      tone(1047, 0.18, "triangle", 0.04, 0.16);
    },
    open: () => tone(520, 0.1, "sine", 0.035),
    click: () => tone(380, 0.07, "square", 0.02),
  };

  return {
    get enabled() {
      return enabled;
    },
    setEnabled(value) {
      enabled = Boolean(value);
      if (enabled) ensureContext();
    },
    play(name) {
      if (!enabled) return;
      const sound = sounds[name];
      if (sound) sound();
    },
  };
}
