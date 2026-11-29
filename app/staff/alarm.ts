// Loud, repeating new-order alarm built with the Web Audio API (no audio files).
// Square waves through a compressor sound much louder than sine tones at the
// same volume; the device's own volume still sets the ceiling.

const NOTES = [1047, 1319, 1568]; // C6, E6, G6
const BEEP = 0.16;
const GAP = 0.06;

export function createAlarm() {
  const ctx = new AudioContext();
  const compressor = ctx.createDynamicsCompressor();
  compressor.threshold.value = -10;
  compressor.knee.value = 0;
  compressor.ratio.value = 20;
  const master = ctx.createGain();
  master.gain.value = 1;
  compressor.connect(master).connect(ctx.destination);

  function burst() {
    const start = ctx.currentTime + 0.02;
    // Two rising arpeggios back to back.
    [...NOTES, ...NOTES].forEach((freq, i) => {
      const t = start + i * (BEEP + GAP);
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "square";
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(0.9, t + 0.01);
      gain.gain.setValueAtTime(0.9, t + BEEP - 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + BEEP);
      osc.connect(gain).connect(compressor);
      osc.start(t);
      osc.stop(t + BEEP + 0.02);
    });
  }

  return {
    async unlock() {
      await ctx.resume();
    },
    get ready() {
      return ctx.state === "running";
    },
    burst,
  };
}

export type Alarm = ReturnType<typeof createAlarm>;
