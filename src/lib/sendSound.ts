// The contact form's sounds, made with the Web Audio API so there is no file to
// load: a tick and a rising whoosh as the Send arrow is fired off, then a soft
// two-note chime as the tick is drawn on "Message sent". Both follow a click on
// Send, which is what lets the browser play them.

let ctx: AudioContext | null = null;

function audio() {
  const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AC) return null;
  ctx ??= new AC();
  if (ctx.state === "suspended") void ctx.resume();
  const out = ctx.createGain();
  out.gain.value = 0.5;
  out.connect(ctx.destination);
  return { ctx, out };
}

export function playSendSound() {
  try {
    const a = audio();
    if (!a) return;
    const { ctx, out } = a;
    const t = ctx.currentTime + 0.02;

    // The tick, timed with the wind-up.
    const tick = ctx.createOscillator();
    const tickGain = ctx.createGain();
    tick.type = "triangle";
    tick.frequency.setValueAtTime(1400, t);
    tick.frequency.exponentialRampToValueAtTime(700, t + 0.05);
    tickGain.gain.setValueAtTime(0.0001, t);
    tickGain.gain.exponentialRampToValueAtTime(0.22, t + 0.004);
    tickGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.07);
    tick.connect(tickGain).connect(out);
    tick.start(t);
    tick.stop(t + 0.08);

    // The whoosh: filtered noise sweeping up as the arrow leaves.
    const start = t + 0.1;
    const length = 0.36;
    const noise = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * length), ctx.sampleRate);
    const data = noise.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    const air = ctx.createBufferSource();
    air.buffer = noise;
    const band = ctx.createBiquadFilter();
    band.type = "bandpass";
    band.Q.value = 0.9;
    band.frequency.setValueAtTime(600, start);
    band.frequency.exponentialRampToValueAtTime(4200, start + 0.26);
    const airGain = ctx.createGain();
    airGain.gain.setValueAtTime(0.0001, start);
    airGain.gain.exponentialRampToValueAtTime(0.32, start + 0.07);
    airGain.gain.exponentialRampToValueAtTime(0.0001, start + length);
    air.connect(band).connect(airGain).connect(out);
    air.start(start);
    air.stop(start + length);
  } catch {
    // Sound is a nicety; never let it get in the way of sending.
  }
}

/**
 * The chime for "Message sent": two soft bell notes a fifth apart, one for each
 * stroke of the tick. `delay` is in seconds, to line it up with the drawing.
 */
export function playSentSound(delay = 0) {
  try {
    const a = audio();
    if (!a) return;
    const { ctx, out } = a;
    const t = ctx.currentTime + 0.02 + delay;
    const note = (freq: number, at: number, level: number) => {
      // A sine with a quieter octave above it rings like a small bell.
      for (const [mult, share] of [
        [1, 1],
        [2, 0.18],
      ]) {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.value = freq * mult;
        gain.gain.setValueAtTime(0.0001, at);
        gain.gain.exponentialRampToValueAtTime(level * share, at + 0.006);
        gain.gain.exponentialRampToValueAtTime(0.0001, at + 0.9);
        osc.connect(gain).connect(out);
        osc.start(at);
        osc.stop(at + 0.95);
      }
    };
    note(1046.5, t, 0.16); // C6, as the tick starts down
    note(1568, t + 0.16, 0.14); // G6, as it swings up
  } catch {
    // As above: never let sound get in the way.
  }
}
