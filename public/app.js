import * as E from './engine.js';
import { casper } from './casper.js';
const H = { tuah:['Tuah','#0f7c80','#ffe08a','🗡️','Wisdom'], jebat:['Jebat','#a3213b','#fff','🔥','Courage'],
  lekir:['Lekir','#13704a','#ffd9a8','⚡','Speed'], lekiu:['Lekiu','#5b3f99','#eef0ff','🌙','Calm'] };
const SKINS = [['','Carved Wood',0],['batik','Batik Gold',1],['marble','Moonlit Marble',5],['spirit','Spirit Wood',10]];
const app = document.getElementById('app');
let save = { history: [], wins: 0, best: 0, matches: 0, skin: '', sound: true, dailies: [] };
try { Object.assign(save, JSON.parse(localStorage.ck || '{}')); } catch {}
const keep = () => { try { localStorage.ck = JSON.stringify(save); } catch {} };
const esc = s => String(s).replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`);
const wait = ms => new Promise(r => setTimeout(r, ms));
const style = h => `--c:${H[h][1]};--t:${H[h][2]}`;
const banners = () => `<div class="banners lit">${Object.keys(H).map(h => `<div class="banner" style="${style(h)}">${H[h][3]}</div>`).join('')}</div>`;
let view = 0;
function show(html, binds = {}) { view++; app.innerHTML = html; for (const [k, f] of Object.entries(binds)) app.querySelectorAll(`[data-a="${k}"]`).forEach(el => el.onclick = () => f(el.dataset.v)); scrollTo(0, 0); }

let ac;
function tone(f, d = .18, type = 'sine', at = 0) {
  if (!save.sound) return;
  ac ||= new AudioContext(); const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + at;
  o.type = type; o.frequency.value = f; g.gain.setValueAtTime(.12, t); g.gain.exponentialRampToValueAtTime(.001, t + d);
  o.connect(g).connect(ac.destination); o.start(t); o.stop(t + d);
}
const chime = () => [523, 587, 698, 784, 1047].forEach((f, k) => tone(f, .7, 'sine', k * .09));
const drum = () => [0, .15, .3, .4].forEach(t => tone(110, .12, 'triangle', t));
function say(text) { if (!save.sound || !window.speechSynthesis) return; speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(text); u.pitch = 1.35; u.rate = .95; speechSynthesis.speak(u); }
function sparks(el, n = 6) { if (!el) return; const r = el.getBoundingClientRect(); for (let k = 0; k < n; k++) { const p = document.createElement('i'); p.className = 'fly'; p.style.cssText = `left:${r.x + r.width / 2}px;top:${r.y + r.height / 2}px;--x:${Math.random() * 120 - 60}px;--y:${Math.random() * 120 - 80}px`; document.body.append(p); setTimeout(() => p.remove(), 1400); } }

async function call(path, body) {
  const r = await fetch(path, { method: body ? 'POST' : 'GET', headers: { 'content-type': 'application/json', authorization: 'Bearer ' + (save.token || '') }, body: body && JSON.stringify(body) });
  if (!r.ok) throw new Error((await r.json().catch(() => ({}))).error || r.status);
  return r.json();
}
async function register() { try { save.token = (await call('/api/profile', { name: save.name, house: save.house })).token; keep(); } catch {} }

function splash() {
  show(`${banners()}<h1>Mini-Congkak Horror</h1><h3>Our bloodz is the same!</h3>${casper('wink', 150)}
  <button data-a="go">${save.name ? 'Enter the Council' : 'Begin'}</button><div class="row"><button class="alt" data-a="story">Story</button><button class="alt" data-a="sound">Sound: ${save.sound ? 'on' : 'off'}</button></div>`,
  { go: () => save.name ? home() : story(), story, sound: () => { save.sound = !save.sound; keep(); splash(); } });
}
function story() {
  const text = 'Long ago, the High Council of Kudrat guarded the Seeds of Harmony. Four houses, Tuah, Jebat, Lekir, and Lekiu, each swore to protect them. But the seeds scattered across the spirit board, and only a worthy player can gather them again. Choose your house, whisper your name, and let the council decide your fate.';
  show(`<h1>The Seeds of Kudrat</h1>${banners()}<div id="c">${casper('happy', 130)}</div><p class="card" style="line-height:1.7">${text}</p><button data-a="n">Choose your house</button>`, { n: houses });
  say(text); const v = view; drum();
  setTimeout(() => v === view && sparks(app.querySelector('#c'), 40), 2000);
  setTimeout(() => { if (v === view) app.querySelector('#c').innerHTML = casper('shy', 130); }, 6000);
}
function houses() {
  speechSynthesis?.cancel();
  show(`<h2>Choose your house</h2><div class="houses">${Object.entries(H).map(([k, h]) => `<button class="house" style="${style(k)}" data-a="p" data-v="${k}"><b>${h[3]}</b>House ${h[0]}<small>${h[4]}</small></button>`).join('')}</div>`,
  { p: k => { save.house = k; nameEntry(); } });
}
function nameEntry() {
  show(`${casper('happy')}<h2>Whisper your name</h2><input id="n" maxlength="16" aria-label="Display name" value="${esc(save.name || '')}"><p id="e" role="alert"></p><div class="row"><button class="alt" data-a="b">Back</button><button data-a="ok">Join House ${H[save.house][0]}</button></div>`,
  { b: houses, ok: async () => { const c = E.checkName(app.querySelector('#n').value); if (c.error) return app.querySelector('#e').textContent = c.error; save.name = c.name; keep(); await register(); home(); } });
}
function home() {
  const h = H[save.house];
  show(`${casper('happy')}<h2>${h[3]} ${esc(save.name)}</h2><p>House ${h[0]} • ${h[4]}</p>
  <button data-a="play">⚔️ Quick match</button><button data-a="daily">📅 Daily challenge</button>
  <div class="row"><button class="alt" data-a="lb">🏆 Leaderboard</button><button class="alt" data-a="me">👤 Profile</button><button class="alt" data-a="h">Change house</button></div>
  <p class="card">Tip: end your last seed in your rumah to play again.</p>`,
  { play: () => match(false), daily: () => match(true), lb: () => board(), me: profile, h: houses });
}

async function match(daily) {
  show(`${casper('thinking')}<p>Calling the council…</p>`); const v = view;
  if (!save.token) await register();
  let m; try { m = await call('/api/match/start', { daily }); } catch { m = { seed: daily ? 'daily-' + new Date(Date.now() + 288e5).toISOString().slice(0, 10) : crypto.randomUUID(), local: true }; }
  if (v !== view) return;
  let s = E.newGame(m.seed, daily), busy = true, mood = 'happy', msg = 'Shuffling the magic double holes…', hot = -1, roll = [], disp = null;
  const moves = [];
  show(`<div class="board ${save.skin}" id="bd"></div><button class="alt" data-a="q">Leave match</button>`, { q: home });
  const mine = view, el = app.querySelector('#bd');
  function draw() {
    const b = disp || s.board;
    const pit = (i, row) => `<button class="pit ${!busy && s.turn === 0 && E.side(i) === 0 && b[i] ? 'can' : ''} ${s.magic.some((x, k) => x === i && s.found[k]) ? 'magic' : ''} ${hot === i ? 'hot' : ''} ${roll.includes(i) ? 'roll' : ''}" style="grid-column:${E.side(i) ? 3 : 1};grid-row:${row}" data-i="${i}" aria-label="${E.side(i) ? 'Spirit' : 'Your'} hole, ${b[i]} seeds" ${busy || s.turn || E.side(i) || !b[i] ? 'disabled' : ''}><span>${b[i]}</span><div class="dots">${'<i></i>'.repeat(Math.min(b[i], 10))}</div></button>`;
    // Clockwise: your holes (left) run upward into your rumah at the top.
    el.innerHTML = `<div class="pit store ${hot === 5 ? 'hot' : ''}" style="grid-row:1">${b[5]}<small>Your rumah</small></div>
    ${[0,1,2,3,4].map(k => pit(k, 6 - k) + pit(6 + k, 2 + k)).join('')}
    <div class="mid" aria-live="polite">${casper(mood, 80)}<b>${msg}</b></div>
    <div class="pit store ${hot === 11 ? 'hot' : ''}" style="grid-row:7">${b[11]}<small>Council Spirit</small></div>`;
    el.querySelectorAll('[data-i]').forEach(x => x.onclick = () => turn(+x.dataset.i));
  }
  async function turn(i) {
    busy = true; const me = s.turn, { state, ev } = E.move(s, i); if (me === 0) moves.push(i);
    disp = [...s.board]; disp[i] = 0; mood = 'happy'; msg = me ? 'The Spirit sows…' : 'Sowing…';
    for (const p of ev.path) { disp[p]++; hot = p; draw(); tone(300 + p * 35, .12, 'triangle'); sparks(el.querySelector(`[data-i="${p}"]`), 3); await wait(230); if (mine !== view) return; }
    s = state; disp = null; hot = -1;
    if (ev.magic !== null) { chime(); mood = 'excited'; msg = `Magic double hole! +${ev.capture + ev.bonus} seeds`; }
    else if (ev.capture) { drum(); mood = me ? 'wow' : 'excited'; msg = `${me ? 'Spirit' : 'You'} captured ${ev.capture}!`; }
    else if (ev.again) { mood = 'wink'; msg = me ? 'Spirit goes again.' : 'Rumah! Go again.'; }
    else msg = me ? 'Your turn.' : 'Spirit’s turn.';
    draw(); if (ev.magic !== null) sparks(el, 30);
    await wait(ev.magic !== null || ev.capture ? 1400 : 600); if (mine !== view) return;
    if (s.over) return result(s, m, moves, daily);
    if (s.turn === 1) return turn(E.aiMove(s));
    busy = false; draw();
  }
  draw();
  for (let k = 0; k < 16; k++) { roll = [Math.floor(Math.random() * 5), 6 + Math.floor(Math.random() * 5)]; draw(); tone(500 + k * 30, .08, 'square'); await wait(70 + k * 9); if (mine !== view) return; }
  roll = []; msg = 'Hidden! One double hole on each side.'; draw(); await wait(1300); if (mine !== view) return;
  msg = 'LET THE FIGHT BEGIN!'; mood = 'excited'; drum(); say('Let the fight begin!'); draw(); await wait(1500); if (mine !== view) return;
  busy = false; mood = 'happy'; msg = 'Your turn. Tap a glowing hole.'; draw();
}

async function result(s, m, moves, daily) {
  const [a, b] = [s.board[5], s.board[11]], res = a > b ? 'win' : a < b ? 'loss' : 'draw';
  const repeat = daily && save.dailies.includes(m.seed); let score = repeat ? 0 : E.points(s), note = 'Saved on this device only.';
  save.matches++; save.wins += res === 'win'; save.best = Math.max(save.best, score); if (daily) save.dailies = [...save.dailies, m.seed].slice(-40);
  save.history = [{ date: new Date().toISOString(), opponent: 'Council Spirit', result: res, captured: s.captured[0], magic_hits: s.hits[0], score }, ...save.history].slice(0, 20); keep();
  show(`${casper(res === 'win' ? 'excited' : res === 'loss' ? 'shy' : 'wink', 150)}<h1>${{ win: 'Victory!', loss: 'So close!', draw: 'A draw!' }[res]}</h1>
  <div class="card"><h2>${a} : ${b}</h2><p>Captured ${s.captured[0]} • Magic hits ${s.hits[0]} • ${score} house points</p><p id="note">Sending to the council…</p></div>
  <div class="row"><button data-a="r">Play again</button><button class="alt" data-a="lb">Leaderboard</button><button class="alt" data-a="h">Home</button></div>`, { r: () => match(daily), lb: () => board(), h: home });
  const el = app.querySelector('#note');
  if (!m.local) try { await call('/api/match/finish', { id: m.id, moves }); note = 'Verified and saved by the council.'; } catch (e) { note = 'Server did not save this score: ' + e.message; }
  el.textContent = note;
}

async function board(filter = '') {
  show(`${casper('thinking')}<p>Reading the scrolls…</p>`); const v = view;
  let d, local = false;
  try { d = await call('/api/leaderboard?house=' + filter); } catch {
    local = true; const pts = save.history.filter(x => x.date.slice(0, 7) === new Date().toISOString().slice(0, 7)).reduce((t, x) => t + x.score, 0);
    d = { houses: [{ house: save.house, points: pts }], players: !filter || filter === save.house ? [{ name: save.name, house: save.house, points: pts }] : [], archive: [] };
  }
  if (v !== view) return;
  const total = d.houses.reduce((t, x) => t + x.points, 0) || 1;
  show(`<div class="row">${casper('wink', 70)}<h2>House rivalry</h2></div>${local ? '<p>Offline mode: only your scores on this device.</p>' : ''}
  <div class="meter">${d.houses.map(x => `<i style="${style(x.house)};width:${x.points / total * 100}%"></i>`).join('')}</div>
  <div class="card"><table>${Object.keys(H).map(k => [k, d.houses.find(x => x.house === k)?.points || 0]).sort((a, b) => b[1] - a[1]).map(([k, p]) => `<tr><td>${H[k][3]} ${H[k][0]}</td><td>${p}</td></tr>`).join('')}</table></div>
  <div class="row"><button class="alt" data-a="f" data-v="">All</button>${Object.keys(H).map(k => `<button class="alt" data-a="f" data-v="${k}" aria-label="${H[k][0]}">${H[k][3]}</button>`).join('')}</div>
  <div class="card"><table><tr><th>#</th><th>Player</th><th>Points</th></tr>${d.players.map((p, i) => `<tr><td>${i + 1}</td><td>${H[p.house][3]} ${esc(p.name)}</td><td>${p.points}</td></tr>`).join('') || '<tr><td colspan=3>No scores yet.</td></tr>'}</table></div>
  ${d.archive.length ? `<div class="card"><h3>Past seasons</h3><table>${d.archive.map(x => `<tr><td>${x.season}</td><td>${H[x.house][0]}</td><td>${x.points}</td></tr>`).join('')}</table></div>` : ''}
  <button data-a="h">Home</button>`, { f: board, h: home });
}
async function profile() {
  show(`<p>Loading…</p>`); const v = view;
  let p = save, hist = save.history;
  try { const d = await call('/api/me'); p = { wins: d.profile.wins, best: d.profile.best_score, matches: d.profile.matches }; hist = d.history; } catch {}
  if (v !== view) return;
  show(`${casper('happy', 80)}<h2>${H[save.house][3]} ${esc(save.name)}</h2><div class="card">Wins ${p.wins} • Best ${p.best} • Matches ${p.matches}</div>
  <h3>Board skins</h3><div class="row">${SKINS.map(([k, n, w]) => `<button class="${save.skin === k ? '' : 'alt'}" data-a="s" data-v="${k}" ${p.wins < w ? 'disabled style="opacity:.5"' : ''}>${n}${p.wins < w ? ` 🔒 ${w} win${w > 1 ? 's' : ''}` : ''}</button>`).join('')}</div>
  <div class="card"><table><tr><th>Date</th><th>Result</th><th>Captured</th><th>Magic</th></tr>${hist.map(x => `<tr><td>${x.date.slice(0, 10)}</td><td>${x.result} vs ${esc(x.opponent)}</td><td>${x.captured}</td><td>${x.magic_hits}</td></tr>`).join('') || '<tr><td colspan=4>No matches yet.</td></tr>'}</table></div>
  <button data-a="h">Home</button>`, { s: k => { save.skin = k; keep(); profile(); }, h: home });
}
splash();
