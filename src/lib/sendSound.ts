// The little "sent" sound for the contact form: a soft tick as the arrow is
// released, then a short rising whoosh as it flies off. Made with the Web
// Audio API, so there is no file to load. It only ever plays from a click.

let ctx: AudioContext | null = null;

export function playSendSound() {
  try {
    const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AC) return;
    ctx ??= new AC();
    if (ctx.state === "suspended") void ctx.resume();

    const t = ctx.currentTime + 0.02;
    const out = ctx.createGain();
    out.gain.value = 0.5;
    out.connect(ctx.destination);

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
