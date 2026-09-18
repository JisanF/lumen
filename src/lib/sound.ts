let audioCtx: AudioContext | null = null;

function getCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (AC) audioCtx = new AC();
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export function unlockAudio() {
  getCtx();
}

function playTone(
  freq: number,
  duration: number,
  type: OscillatorType = 'sine',
  volume = 0.15,
  freqEnd?: number
) {
  const ctx = getCtx();
  if (!ctx) return;

  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(freq, ctx.currentTime);
  if (freqEnd !== undefined) {
    osc.frequency.exponentialRampToValueAtTime(
      Math.max(freqEnd, 0.01),
      ctx.currentTime + duration
    );
  }

  gain.gain.setValueAtTime(0, ctx.currentTime);
  gain.gain.linearRampToValueAtTime(volume, ctx.currentTime + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(ctx.currentTime);
  osc.stop(ctx.currentTime + duration);
}

export const sounds = {
  collect() {
    playTone(880, 0.12, 'sine', 0.12, 1320);
    setTimeout(() => playTone(1320, 0.08, 'sine', 0.08), 60);
  },
  hit() {
    playTone(200, 0.3, 'sawtooth', 0.15, 60);
  },
  levelUp() {
    playTone(523, 0.1, 'sine', 0.12);
    setTimeout(() => playTone(659, 0.1, 'sine', 0.12), 80);
    setTimeout(() => playTone(784, 0.15, 'sine', 0.12), 160);
  },
  click() {
    playTone(600, 0.05, 'square', 0.08);
  },
  gameOver() {
    playTone(400, 0.2, 'sine', 0.12, 300);
    setTimeout(() => playTone(300, 0.2, 'sine', 0.12, 200), 150);
    setTimeout(() => playTone(200, 0.4, 'sine', 0.12, 100), 300);
  },
  start() {
    playTone(523, 0.08, 'sine', 0.1);
    setTimeout(() => playTone(784, 0.12, 'sine', 0.1), 80);
  },
};
