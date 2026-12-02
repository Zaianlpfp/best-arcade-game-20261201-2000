// All sound is synthesized with the WebAudio API — oscillators only, no audio
// files, no network. Created lazily on the first user gesture so browsers allow it.
export function createSound() {
  let ctx = null;
  let muted = false;
  function ensure() {
    if (!ctx) {
      try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; }
    }
    if (ctx && ctx.state === 'suspended') ctx.resume();
    return ctx;
  }
  function tone(freq, dur, type, vol, slideTo) {
    if (muted) return;
    const c = ensure();
    if (!c) return;
    const t = c.currentTime;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    gain.gain.setValueAtTime(vol, t);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(gain).connect(c.destination);
    osc.start(t);
    osc.stop(t + dur + 0.02);
  }
  return {
    unlock() { ensure(); },
    toggleMute() { muted = !muted; return muted; },
    catch(combo) { tone(620 + Math.min(combo, 12) * 36, 0.09, 'sine', 0.16); },
    edge() { tone(990, 0.1, 'triangle', 0.18); tone(1480, 0.14, 'sine', 0.12); },
    bomb() { tone(160, 0.35, 'sawtooth', 0.22, 55); },
    waveUp() { [523, 659, 784].forEach((f, i) => setTimeout(() => tone(f, 0.12, 'triangle', 0.15), i * 90)); },
    over() { [392, 311, 233].forEach((f, i) => setTimeout(() => tone(f, 0.22, 'sine', 0.16), i * 160)); },
  };
}
