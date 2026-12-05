// Story mode background: a soft Malay gamelan loop (saron and bonang bells, gong, rebana drum),
// played live with Web Audio so there are no audio files to download.
let ctx, master, timer, step = 0, next = 0, on = false, nb;
const SC = [293.66, 329.63, 349.23, 440, 466.16, 587.33, 659.25, 698.46];
const MEL = [3,-1,2,-1,3,-1,5,-1, 4,-1,3,-1,2,-1,0,-1, 1,-1,2,-1,3,-1,2,-1, 1,-1,0,-1,1,-1,2,-1,
             3,-1,5,-1,6,-1,5,-1, 4,-1,3,-1,4,-1,5,-1, 3,-1,2,-1,1,-1,2,-1, 0,-1,-1,-1,0,-1,-1,-1];
const ORN = [5, 6, 5, 7, 6, 5, 3, 5];
const DRUM = 'D..tD.t.D.t.tt.t';
const BEAT = .26, LOUD = .5, SOFT = .18;

function bell(f, t, v, dec) {
  for (const [h, g] of [[1, v], [2.76, v * .3], [5.4, v * .08]]) {
    const o = ctx.createOscillator(), a = ctx.createGain(); o.frequency.value = f * h;
    a.gain.setValueAtTime(0, t); a.gain.linearRampToValueAtTime(g, t + .006); a.gain.exponentialRampToValueAtTime(.0005, t + dec / Math.sqrt(h));
    o.connect(a).connect(master); o.start(t); o.stop(t + dec + .1);
  }
}
function gong(t) {
  for (const [f, g] of [[73.4, .2], [74.7, .16], [146.8, .05]]) {
    const o = ctx.createOscillator(), a = ctx.createGain(); o.frequency.value = f;
    a.gain.setValueAtTime(0, t); a.gain.linearRampToValueAtTime(g, t + .04); a.gain.exponentialRampToValueAtTime(.0005, t + 4.5);
    o.connect(a).connect(master); o.start(t); o.stop(t + 4.6);
  }
}
function rebana(t, low) {
  if (low) {
    const o = ctx.createOscillator(), a = ctx.createGain(); o.frequency.setValueAtTime(150, t); o.frequency.exponentialRampToValueAtTime(70, t + .15);
    a.gain.setValueAtTime(.22, t); a.gain.exponentialRampToValueAtTime(.001, t + .22); o.connect(a).connect(master); o.start(t); o.stop(t + .25);
  } else {
    if (!nb) { nb = ctx.createBuffer(1, ctx.sampleRate * .2, ctx.sampleRate); const d = nb.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
    const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), a = ctx.createGain(); s.buffer = nb; f.type = 'highpass'; f.frequency.value = 1800;
    a.gain.setValueAtTime(.07, t); a.gain.exponentialRampToValueAtTime(.001, t + .07); s.connect(f).connect(a).connect(master); s.start(t); s.stop(t + .1);
  }
}
function sched() {
  while (next < ctx.currentTime + .35) {
    const t = next, k = step % MEL.length, n = MEL[k];
    if (n >= 0) bell(SC[n], t, .07, 1.5);
    if (step % 2 === 1) bell(SC[ORN[(step >> 1) % ORN.length]] * 2, t, .018, .5);
    if (k === 0) gong(t);
    if (k === 32) bell(110, t, .07, 2);
    const d = DRUM[step % 16]; if (d !== '.') rebana(t, d === 'D');
    next += BEAT; step++;
  }
}
export function startMusic(ac) {
  if (on || !ac) return;
  ctx = ac; on = true; step = 0; next = ac.currentTime + .1;
  master = ac.createGain(); master.gain.setValueAtTime(0, ac.currentTime); master.gain.linearRampToValueAtTime(LOUD, ac.currentTime + 1.5); master.connect(ac.destination);
  timer = setInterval(sched, 90); sched();
}
export function stopMusic() {
  if (!on) return; on = false; clearInterval(timer);
  const m = master, t = ctx.currentTime; m.gain.cancelScheduledValues(t); m.gain.setValueAtTime(m.gain.value, t); m.gain.linearRampToValueAtTime(0, t + .6);
  setTimeout(() => m.disconnect(), 900);
}
// Quieter while the storyteller speaks.
export function duck(down) {
  if (!on) return; const t = ctx.currentTime;
  master.gain.cancelScheduledValues(t); master.gain.setValueAtTime(master.gain.value, t); master.gain.linearRampToValueAtTime(down ? SOFT : LOUD, t + .4);
}
export const playing = () => on;
