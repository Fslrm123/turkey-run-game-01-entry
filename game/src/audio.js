// Tiny WebAudio synth: gobble, jump, hurt, catch sting, corn sparkle + a soft loop.
export function createAudio() {
  let ctx = null, master = null, loopTimer = null;
  function ensure() {
    if (ctx) return true;
    try {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
      master = ctx.createGain(); master.gain.value = 0.25; master.connect(ctx.destination);
      return true;
    } catch { return false; }
  }
  function tone(freq, dur, type = 'sine', vol = 0.5, slideTo = null, delay = 0) {
    if (!ensure()) return;
    const t0 = ctx.currentTime + delay;
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t0);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t0 + dur);
    g.gain.setValueAtTime(vol, t0); g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    o.connect(g); g.connect(master); o.start(t0); o.stop(t0 + dur + 0.02);
  }
  return {
    unlock() { if (ensure() && ctx.state === 'suspended') ctx.resume(); },
    gobble() { for (let i = 0; i < 4; i++) tone(420 + i * 40, 0.09, 'square', 0.18, 260, i * 0.07); },
    jump() { tone(300, 0.18, 'sine', 0.35, 720); },
    land() { tone(140, 0.08, 'triangle', 0.25, 80); },
    corn() { tone(880, 0.08, 'sine', 0.3); tone(1320, 0.12, 'sine', 0.25, null, 0.06); },
    hurt() { tone(220, 0.25, 'sawtooth', 0.35, 90); },
    spot() { tone(660, 0.1, 'square', 0.3); tone(660, 0.14, 'square', 0.3, null, 0.12); },
    heartbeat() { tone(58, 0.12, 'sine', 0.6, 40); tone(52, 0.1, 'sine', 0.45, 38, 0.16); },
    step() { tone(180 + Math.random() * 40, 0.04, 'triangle', 0.07, 120); },
    caught() { tone(392, 0.3, 'triangle', 0.4); tone(330, 0.3, 'triangle', 0.4, null, 0.3); tone(262, 0.6, 'triangle', 0.45, null, 0.6); },
    escape() { [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.22, 'triangle', 0.35, null, i * 0.13)); },
    startLoop() {
      if (!ensure() || loopTimer) return;
      const notes = [262, 330, 392, 330, 294, 349, 440, 349];
      let i = 0;
      loopTimer = setInterval(() => { tone(notes[i % notes.length], 0.32, 'triangle', 0.08); i++; }, 340);
    },
    stopLoop() { if (loopTimer) { clearInterval(loopTimer); loopTimer = null; } },
  };
}
