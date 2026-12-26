/** A soft two-note chime made with the Web Audio API, so no sound file is needed. */
export function playChime(): void {
  try {
    const ctx = new AudioContext();
    const notes = [659.25, 880];
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;
      const start = ctx.currentTime + i * 0.25;
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(0.25, start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.9);
      osc.connect(gain).connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 1);
    });
    setTimeout(() => void ctx.close(), 1600);
  } catch {
    // Audio can be blocked until the user has interacted with the page. Silence is fine.
  }
}
