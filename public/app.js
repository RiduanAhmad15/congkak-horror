import * as E from './engine.js';
import { casper } from './casper.js';
import { PAGES } from './story.js';
import { aisha } from './aisha.js';
import { HOUSES, AISHA_STORY, HISTORY, HISTORY_SOURCE, HOW_TO } from './guide.js';
const H = { tuah:['Tuah','#0f7c80','#ffe08a','🗡️','The Steadfast'], jebat:['Jebat','#a3213b','#fff','🔥','The Fearless'],
  lekir:['Lekir','#13704a','#ffd9a8','⚡','The Loyal Companion'], lekiu:['Lekiu','#5b3f99','#eef0ff','🌙','The Clever Adventurers'] };
const SKINS = [['','Carved Wood',0],['batik','Batik Gold',1],['marble','Moonlit Marble',5],['spirit','Spirit Wood',10]];
const app = document.getElementById('app');
let save = { history: [], wins: 0, best: 0, matches: 0, skin: '', sound: true, haptics: true, dailies: [] };
try { Object.assign(save, JSON.parse(localStorage.ck || '{}')); } catch {}
const keep = () => { try { localStorage.ck = JSON.stringify(save); } catch {} };
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const wait = ms => new Promise(r => setTimeout(r, ms));
const style = h => `--c:${H[h][1]};--t:${H[h][2]}`;
const banners = () => `<div class="banners lit">${Object.keys(H).map(h => `<div class="banner" style="${style(h)}">${H[h][3]}</div>`).join('')}</div>`;
const honor = p => `${p.title ? `<em class="title">${p.title}</em> ` : ''}${esc(p.name)}${p.me ? ' <small>(you)</small>' : ''}`;
const when = iso => new Date(iso).toLocaleDateString(undefined, { day: 'numeric', month: 'short' });
const weekLabel = w => 'Week of ' + new Date(w + 'T00:00:00Z').toLocaleDateString(undefined, { day: 'numeric', month: 'short', timeZone: 'UTC' });
const monthLabel = s => new Date(s + '-01T00:00:00Z').toLocaleDateString(undefined, { month: 'long', year: 'numeric', timeZone: 'UTC' });
let view = 0;
function show(html, binds = {}) { view++; app.innerHTML = html; for (const [k, f] of Object.entries(binds)) app.querySelectorAll(`[data-a="${k}"]`).forEach(el => el.onclick = () => f(el.dataset.v)); scrollTo(0, 0); }

// Snow falls behind every screen in this edition.
document.body.insertAdjacentHTML('afterbegin', `<div class="snow" aria-hidden="true">${Array.from({ length: 36 }, (_, k) => `<i style="left:${(k * 2.83) % 100}%;animation-delay:-${(k * 0.71) % 12}s;animation-duration:${9 + (k % 5) * 2}s;--s:${3 + (k % 4) * 2}px"></i>`).join('')}</div>`);

// Sound: iPhone Safari only allows web audio after a tap, so the engine is created and "unlocked"
// on the first touch. audioSession 'playback' (Safari 17+) lets sound play even with the silent switch on.
let ac;
try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch {}
function audio() {
  if (!ac) { const C = window.AudioContext || window.webkitAudioContext; if (!C) return null; ac = new C(); }
  if (ac.state !== 'running') ac.resume().catch(() => {});
  return ac;
}
let spoke = false;
function unlock() {
  const a = audio();
  if (a) { const src = a.createBufferSource(); src.buffer = a.createBuffer(1, 1, 22050); src.connect(a.destination); src.start(0); }
  if (!spoke && window.speechSynthesis) { const u = new SpeechSynthesisUtterance(' '); u.volume = 0; speechSynthesis.speak(u); spoke = true; }
  if (a && a.state === 'running') ['pointerdown', 'touchend', 'click'].forEach(e => removeEventListener(e, unlock, true));
}
['pointerdown', 'touchend', 'click'].forEach(e => addEventListener(e, unlock, true));
document.addEventListener('visibilitychange', () => { if (!document.hidden && ac) ac.resume().catch(() => {}); });

// Vibration: Android uses navigator.vibrate. iPhone Safari has no vibrate API, but on iOS 18+ toggling a
// hidden switch control plays the system haptic, which works best right after a tap.
const IOS = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
let hapticEl;
function buzz(pattern = 15) {
  if (!save.haptics) return;
  if (navigator.vibrate) { try { navigator.vibrate(pattern); } catch {} return; }
  if (!IOS) return;
  if (!hapticEl) {
    hapticEl = document.createElement('label'); hapticEl.setAttribute('aria-hidden', 'true');
    hapticEl.innerHTML = '<input type="checkbox" switch tabindex="-1">';
    hapticEl.style.cssText = 'position:fixed;left:-200px;top:0;opacity:0;pointer-events:none';
    document.body.append(hapticEl);
  }
  const n = Array.isArray(pattern) ? Math.ceil(pattern.length / 2) : 1;
  for (let k = 0; k < n; k++) setTimeout(() => hapticEl.click(), k * 140);
}

function tone(f, d = .18, type = 'sine', at = 0) {
  if (!save.sound) return;
  const ac = audio(); if (!ac) return;
  const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + at;
  o.type = type; o.frequency.value = f; g.gain.setValueAtTime(.12, t); g.gain.exponentialRampToValueAtTime(.001, t + d);
  o.connect(g).connect(ac.destination); o.start(t); o.stop(t + d);
}
const chime = () => [523, 587, 698, 784, 1047].forEach((f, k) => tone(f, .7, 'sine', k * .09));
const drum = () => [0, .15, .3, .4].forEach(t => tone(110, .12, 'triangle', t));
const jingle = () => [1319, 1568, 1319, 1760].forEach((f, k) => tone(f, .25, 'sine', k * .12));
function say(text) { if (!save.sound || !window.speechSynthesis) return; speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(text); u.pitch = 1.35; u.rate = .95; speechSynthesis.speak(u); }
const hush = () => window.speechSynthesis?.cancel();
function sparks(el, n = 6) { if (!el) return; const r = el.getBoundingClientRect(); for (let k = 0; k < n; k++) { const p = document.createElement('i'); p.className = 'fly'; p.style.cssText = `left:${r.x + r.width / 2}px;top:${r.y + r.height / 2}px;--x:${Math.random() * 120 - 60}px;--y:${Math.random() * 120 - 80}px`; document.body.append(p); setTimeout(() => p.remove(), 1400); } }

async function call(path, body, retry = true) {
  const r = await fetch(path, { method: body ? 'POST' : 'GET', headers: { 'content-type': 'application/json', authorization: 'Bearer ' + (save.token || '') }, body: body && JSON.stringify(body) });
  if (r.status === 401 && retry && save.name && save.gender) { save.token = ''; await register(); if (save.token) return call(path, body, false); }
  if (!r.ok) throw new Error((await r.json().catch(() => ({}))).error || r.status);
  return r.json();
}
async function register() { try { save.token = (await call('/api/profile', { name: save.name, house: save.house, gender: save.gender }, false)).token; keep(); } catch {} }

function splash() {
  hush();
  show(`${banners()}<h1>Mini-Congkak Horror</h1><h3>Our bloodz is the same!</h3><p class="edition">❄️ Snowy Story Edition ❄️</p>${casper('wink', 140)}
  <button data-a="go">${save.name ? 'Enter the Council' : 'Begin'}</button>
  <div class="row"><button class="alt" data-a="story">Story</button><button class="alt" data-a="guide">📚 Congkak Guide</button><button class="alt" data-a="win">🏆 Winners</button><button class="alt" data-a="sound">Sound: ${save.sound ? 'on' : 'off'}</button><button class="alt" data-a="vib">Vibration: ${save.haptics ? 'on' : 'off'}</button></div>`,
  { go: () => save.name && save.gender ? home() : story(), story: () => story(), guide: () => guide(), win: () => winners(), sound: () => { save.sound = !save.sound; keep(); if (save.sound) { audio(); chime(); } splash(); }, vib: () => { save.haptics = !save.haptics; keep(); buzz(30); splash(); } });
}

function story(page = 0) {
  const p = PAGES[page], last = page === PAGES.length - 1;
  show(`<div class="story"><div class="scene-wrap">${p.scene(casper)}</div>
  <div class="story-text"><small>Chapter ${page + 1} of ${PAGES.length}</small><h2>${p.title}</h2><p>${p.text}</p></div></div>
  <div class="dotsnav">${PAGES.map((_, k) => `<i class="${k === page ? 'on' : ''}"></i>`).join('')}</div>
  <div class="row">${page ? '<button class="alt" data-a="b">Back</button>' : ''}<button data-a="n">${last ? (save.name && save.gender ? 'To the council' : 'Choose your house') : 'Next'}</button><button class="alt" data-a="s">Skip</button></div>`,
  { n: () => last ? (save.name && save.gender ? home() : houses()) : story(page + 1), b: () => story(page - 1), s: () => save.name && save.gender ? home() : houses() });
  say(p.text.replace(/<[^>]+>/g, '')); page === 2 ? jingle() : drum();
}
function houses() {
  hush();
  show(`<h2>Choose your house</h2><div class="houses">${Object.entries(H).map(([k, h]) => `<button class="house" style="${style(k)}" data-a="p" data-v="${k}"><b>${h[3]}</b>House ${h[0]}<small>${h[4]}</small><small class="motto">“${HOUSES[k].motto}”</small></button>`).join('')}</div>
  <button class="alt" data-a="g">📚 Read the House stories</button>`,
  { p: k => { save.house = k; nameEntry(); }, g: () => guide('houses') });
}
function guide(tab = 'history') {
  hush();
  const tabs = [['history', '📜 History'], ['play', '🎮 How to play'], ['houses', '🏰 Houses'], ['aisha', '👑 Aisha']];
  const body = {
    history: () => `<h2>The real story of congkak</h2>${HISTORY.map(([t, b]) => `<div class="card"><h3>${t}</h3><p>${b}</p></div>`).join('')}<p class="muted">Source: <a href="${HISTORY_SOURCE[1]}" target="_blank" rel="noopener">${HISTORY_SOURCE[0]}</a></p>`,
    play: () => `<h2>How to play Mini-Congkak</h2>${HOW_TO.map(([t, b]) => `<div class="card"><h3>${t}</h3><p>${b}</p></div>`).join('')}`,
    houses: () => `<h2>The Four Houses</h2>${Object.entries(HOUSES).map(([k, x]) => `<div class="card house-card" style="${style(k)}"><h3>${H[k][3]} House of ${H[k][0]} — ${x.title}</h3>
      <p class="motto">“${x.motto}”</p>${x.story.map(t => `<p>${t}</p>`).join('')}<p><b>Fictional strength:</b> ${x.strength}</p></div>`).join('')}`,
    aisha: () => `<h2>Princess Aisha and the Four Houses</h2><div class="row">${aisha(110)}</div>${AISHA_STORY.map(t => `<p class="card">${t}</p>`).join('')}`
  }[tab]();
  show(`<h1>📚 Congkak Guide</h1><div class="row tabs">${tabs.map(([k, n]) => `<button class="${k === tab ? '' : 'alt'}" data-a="t" data-v="${k}">${n}</button>`).join('')}</div>
  <div class="guide">${body}</div><button data-a="h">${save.name ? 'Home' : 'Back'}</button>`,
  { t: k => guide(k), h: save.name && save.gender ? home : splash });
}
function nameEntry() {
  let g = save.gender || '';
  const draw = () => show(`${casper('happy')}<h2>Whisper your name</h2><input id="n" maxlength="16" aria-label="Display name" value="${esc(save.name || '')}">
  <p>Shall the council call you…</p><div class="row"><button class="${g === 'm' ? '' : 'alt'}" data-a="g" data-v="m" aria-pressed="${g === 'm'}">🧔 Abang (male)</button><button class="${g === 'f' ? '' : 'alt'}" data-a="g" data-v="f" aria-pressed="${g === 'f'}">🧕 Kakak (female)</button></div>
  <p id="e" role="alert"></p><div class="row"><button class="alt" data-a="b">Back</button><button data-a="ok">Join House ${H[save.house][0]}</button></div>`,
  { b: houses, g: v => { save.name = app.querySelector('#n').value; g = v; draw(); },
    ok: async () => { const c = E.checkName(app.querySelector('#n').value); const e = app.querySelector('#e');
      if (c.error) return e.textContent = c.error; if (!g) return e.textContent = 'Choose Abang or Kakak.';
      save.name = c.name; save.gender = g; keep(); e.textContent = 'Joining…'; await register(); home(); } });
  draw();
}
function home() {
  if (!save.house) return houses(); if (!save.name || !save.gender) return nameEntry();
  hush(); const h = H[save.house];
  show(`${casper('happy')}<h2>${h[3]} ${save.gender === 'f' ? 'Kakak' : 'Abang'} ${esc(save.name)}</h2><p>House ${h[0]} • ${h[4]}</p><p id="mytitle"></p>
  <button data-a="play">⚔️ Quick match</button><button data-a="daily">📅 Daily challenge</button>
  <div class="row"><button class="alt" data-a="win">🏆 Winners</button><button class="alt" data-a="lb">📜 Leaderboard</button><button class="alt" data-a="rec">🕯️ Recent scores</button></div>
  <div class="row"><button class="alt" data-a="me">👤 Profile</button><button class="alt" data-a="h">Change house</button><button class="alt" data-a="st">📖 Story</button><button class="alt" data-a="gd">📚 Guide</button></div>
  <p class="card">Tip: end your last seed in your rumah to play again. Scores are shared with every player.</p>`,
  { play: () => match(false), daily: () => match(true), win: () => winners(), lb: () => board(), rec: recent, me: profile, h: houses, st: () => story(), gd: () => guide() });
  const v = view;
  call('/api/me').then(d => { if (v === view && d.title) app.querySelector('#mytitle').innerHTML = `You are <em class="title">${d.title}</em> this month${d.champion ? ' — the Current Winner! 👑' : ''}`; }).catch(() => {});
}

async function match(daily) {
  show(`${casper('thinking')}<p>Calling the council…</p>`); const v = view;
  if (!save.token) await register();
  let m; try { m = await call('/api/match/start', { daily }); } catch { m = { seed: daily ? 'daily-' + new Date(Date.now() + 288e5).toISOString().slice(0, 10) : crypto.randomUUID(), local: true }; }
  if (v !== view) return;
  let s = E.newGame(m.seed, daily), busy = true, mood = 'happy', msg = 'Princess Aisha is hiding her magic…', hot = -1, roll = [], disp = null;
  const moves = [];
  show(`<div class="board ${save.skin}" id="bd"></div>${m.local ? '<p class="warn">Offline: this match will be saved on this device only.</p>' : ''}<button class="alt" data-a="q">Leave match</button>`, { q: home });
  const mine = view, el = app.querySelector('#bd');
  function draw() {
    const b = disp || s.board;
    const pit = (i, row) => `<button class="pit ${!busy && s.turn === 0 && E.side(i) === 0 && b[i] ? 'can' : ''} ${s.magic.some((x, k) => x === i && s.found[k]) ? 'magic' : ''}" data-x="×${s.mult[s.magic.indexOf(i)] || 2} ${hot === i ? 'hot' : ''} ${roll.includes(i) ? 'roll' : ''}" style="grid-column:${E.side(i) ? 3 : 1};grid-row:${row}" data-i="${i}" aria-label="${E.side(i) ? 'Spirit' : 'Your'} hole, ${b[i]} seeds" ${busy || s.turn || E.side(i) || !b[i] ? 'disabled' : ''}><span>${b[i]}</span><div class="dots">${'<i></i>'.repeat(Math.min(b[i], 10))}</div></button>`;
    // Clockwise: your holes (left) run upward into your rumah at the top.
    el.innerHTML = `<div class="pit store ${hot === 5 ? 'hot' : ''}" style="grid-row:1">${b[5]}<small>Your rumah</small></div>
    ${[0,1,2,3,4].map(k => pit(k, 6 - k) + pit(6 + k, 2 + k)).join('')}
    <div class="mid" aria-live="polite">${casper(mood, 80)}<b>${msg}</b></div>
    <div class="pit store ${hot === 11 ? 'hot' : ''}" style="grid-row:7">${b[11]}<small>Council Spirit</small></div>`;
    el.querySelectorAll('[data-i]').forEach(x => x.onclick = () => turn(+x.dataset.i));
  }
  async function turn(i) {
    busy = true; const me = s.turn, { state, ev } = E.move(s, i); if (me === 0) { moves.push(i); buzz(12); }
    disp = [...s.board]; disp[i] = 0; mood = 'happy'; msg = me ? 'The Spirit sows…' : 'Sowing…';
    for (const p of ev.path) { disp[p]++; hot = p; draw(); tone(300 + p * 35, .12, 'triangle'); sparks(el.querySelector(`[data-i="${p}"]`), 3); await wait(230); if (mine !== view) return; }
    s = state; disp = null; hot = -1;
    if (ev.magic !== null) { chime(); mood = 'excited'; msg = `Princess Aisha casts ×${ev.mult}! +${ev.capture + ev.bonus} seeds`; cast(ev.mult); buzz(ev.mult === 3 ? [30, 40, 30, 40, 80] : [30, 40, 60]); }
    else if (ev.capture) { drum(); buzz([25, 35, 25]); mood = me ? 'wow' : 'excited'; msg = `${me ? 'Spirit' : 'You'} captured ${ev.capture}! The snow melts a little.`; el.classList.add('thaw'); setTimeout(() => el.classList.remove('thaw'), 900); }
    else if (ev.again) { mood = 'wink'; msg = me ? 'Spirit goes again.' : 'Rumah! Go again.'; }
    else msg = me ? 'Your turn.' : 'Spirit’s turn.';
    draw(); if (ev.magic !== null) sparks(el, 30);
    await wait(ev.magic !== null || ev.capture ? 1400 : 600); if (mine !== view) return;
    if (s.over) return result(s, m, moves, daily);
    if (s.turn === 1) return turn(E.aiMove(s));
    busy = false; draw();
  }
  function cast(x) { // Princess Aisha pops up over the board casting her doubler or tripler
    const d = document.createElement('div'); d.className = 'cast'; d.innerHTML = aisha(110, x) + `<b>×${x}</b>`;
    el.append(d); setTimeout(() => d.remove(), 1900);
    if (x === 3) [784, 988, 1175].forEach((f, k) => tone(f, .4, 'sine', .5 + k * .12));
  }
  draw();
  const rnd = () => { const a = [...E.pits(0), ...E.pits(1)].sort(() => Math.random() - .5); return a.slice(0, 3); };
  for (let k = 0; k < 16; k++) { roll = rnd(); draw(); tone(500 + k * 30, .08, 'square'); await wait(70 + k * 9); if (mine !== view) return; }
  roll = []; msg = 'Princess Aisha hid two ×2 doublers and one ×3 tripler!'; draw(); await wait(1600); if (mine !== view) return;
  msg = 'LET THE FIGHT BEGIN!'; mood = 'excited'; drum(); say('Let the fight begin!'); draw(); await wait(1500); if (mine !== view) return;
  busy = false; mood = 'happy'; msg = 'Your turn. Tap a glowing hole.'; draw();
}

async function result(s, m, moves, daily) {
  const [a, b] = [s.board[5], s.board[11]], res = a > b ? 'win' : a < b ? 'loss' : 'draw';
  const repeat = daily && save.dailies.includes(m.seed); let score = repeat ? 0 : E.points(s), note = 'Saved on this device only.';
  save.matches++; save.wins += res === 'win'; save.best = Math.max(save.best, score); if (daily) save.dailies = [...save.dailies, m.seed].slice(-40);
  save.history = [{ date: new Date().toISOString(), opponent: 'Council Spirit', result: res, captured: s.captured[0], magic_hits: s.hits[0], score }, ...save.history].slice(0, 20); keep();
  const hero = res === 'win' ? `<div class="runaway">${casper('wow', 140)}</div>`
    : res === 'loss' ? `<div class="boo-wrap"><div class="boo">Boooo!</div>${casper('wink', 150)}</div>` : casper('wink', 150);
  show(`${hero}<h1>${{ win: 'You are the winner!', loss: 'Boooo! Casper wins this time', draw: 'A draw!' }[res]}</h1>
  ${res === 'win' ? `<p>Casper Kuda runs away from you! House ${H[save.house][0]} cheers your name.</p>` : ''}
  <div class="card"><h2>${a} : ${b}</h2><p>Captured ${s.captured[0]} • Aisha’s magic hits ${s.hits[0]} • ${score} points this game</p><p id="best"></p><p id="note">Sending to the council…</p></div>
  <div class="row"><button data-a="r">Play again</button><button class="alt" data-a="hs">🏰 House scores</button><button class="alt" data-a="w">🏆 Winners</button><button class="alt" data-a="h">Home</button></div>`,
  { r: () => match(daily), hs: () => board(save.house), w: () => winners(), h: home });
  const v = view, el = app.querySelector('#note');
  if (res === 'win') { [523, 659, 784, 1047].forEach((f, k) => tone(f, .35, 'triangle', k * .12)); say('Noooo! I am running away!'); buzz([40, 40, 40, 40, 120]); }
  if (res === 'loss') { [220, 196, 175].forEach((f, k) => tone(f, .5, 'sawtooth', k * .25)); say('Boooo!'); buzz(200); }
  const started = Date.now();
  let fin = null;
  if (!m.local) try { fin = await call('/api/match/finish', { id: m.id, moves }); note = 'Verified and saved to the shared scoreboard.'; } catch (e) { note = 'The council did not save this score: ' + e.message; }
  if (v !== view) return; el.textContent = note;
  if (fin) app.querySelector('#best').innerHTML = fin.newBest ? `🌟 <b>New top score: ${fin.best}!</b> Your leaderboard score is updated.` : `Your top score this month stays at <b>${fin.best}</b>. Beat it to climb the leaderboard!`;
  // Winners see their House's score page once Casper has fled.
  if (res === 'win') { await wait(Math.max(0, 3800 - (Date.now() - started))); if (v === view) board(save.house, fin?.newBest ? `🎉 Victory! New top score ${fin.best} for House ${H[save.house][0]}.` : `🎉 Victory! House ${H[save.house][0]} cheers you on. Your top score this month: ${fin?.best ?? score}.`); }
}

const offline = `${casper('shy', 90)}<p class="card">The council can't be reached right now, so shared scores can't load. Check your connection and try again.</p>`;

async function board(filter = '', banner = '') {
  show(`${casper('thinking')}<p>Reading the scrolls…</p>`); const v = view;
  let d; try { d = await call('/api/leaderboard?house=' + filter); } catch { if (v === view) show(offline + '<button data-a="h">Home</button>', { h: home }); return; }
  if (v !== view) return;
  const total = d.houses.reduce((t, x) => t + x.points, 0) || 1;
  show(`${banner ? `<p class="card win-banner">${banner}</p>` : ''}<div class="row">${casper('wink', 70)}<h2>House rivalry — ${monthLabel(d.season)}</h2></div>
  <div class="meter">${d.houses.map(x => `<i style="${style(x.house)};width:${x.points / total * 100}%"></i>`).join('')}</div>
  <div class="card"><table>${Object.keys(H).map(k => [k, d.houses.find(x => x.house === k)?.points || 0]).sort((a, b) => b[1] - a[1]).map(([k, p]) => `<tr><td>${H[k][3]} ${H[k][0]}</td><td>${p}</td></tr>`).join('')}</table></div>
  <div class="row"><button class="${filter ? 'alt' : ''}" data-a="f" data-v="">All</button>${Object.keys(H).map(k => `<button class="${filter === k ? '' : 'alt'}" data-a="f" data-v="${k}" aria-label="${H[k][0]}">${H[k][3]}</button>`).join('')}</div>
  <div class="card"><table><tr><th>#</th><th>Player</th><th>Top score</th></tr>${d.players.map((p, i) => `<tr class="${p.me ? 'mine' : ''}"><td>${i + 1}</td><td>${H[p.house][3]} ${honor(p)}</td><td>${p.points}</td></tr>`).join('') || '<tr><td colspan=3>No scores yet this month. Be the first!</td></tr>'}</table></div>
  ${d.archive.length ? `<div class="card"><h3>Past seasons</h3><table>${d.archive.map(x => `<tr><td>${x.season}</td><td>${H[x.house][0]}</td><td>${x.points}</td></tr>`).join('')}</table></div>` : ''}
  <div class="row"><button data-a="w">🏆 Winners</button><button class="alt" data-a="h">Home</button></div>`, { f: board, w: () => winners(), h: save.name ? home : splash });
}

function podium(list) {
  return list.length ? `<ol class="podium">${list.map((p, i) => `<li class="${p.me ? 'mine' : ''}"><span>${['🥇', '🥈', '🥉'][i]}</span>${H[p.house][3]} ${honor(p)}<b>${p.points}</b></li>`).join('')}</ol>` : '<p class="muted">No winner yet.</p>';
}
function periodCard(label, p) {
  return `<div class="card"><h3>${label} — overall</h3>${podium(p.overall)}
  <div class="house-wins">${Object.keys(H).map(h => `<div style="${style(h)}"><b>${H[h][3]} ${H[h][0]}</b>${p.houses[h].length ? p.houses[h].map((x, i) => `<p>${i + 1}. ${honor(x)} <small>${x.points}</small></p>`).join('') : '<p class="muted">—</p>'}</div>`).join('')}</div></div>`;
}

async function winners(tab = 'week') {
  show(`${casper('thinking')}<p>Summoning the winners…</p>`); const v = view;
  let d; try { d = await call('/api/winners'); } catch { if (v === view) show(offline + '<button data-a="h">Home</button>', { h: save.name ? home : splash }); return; }
  if (v !== view) return;
  const c = d.champion;
  const champ = c ? `<div class="champion" id="champ"><div class="crown">👑</div><div class="frame">${c.photo ? `<img src="${c.photo}" alt="Photo of ${esc(c.name)}">` : casper('excited', 110)}</div>
    <div class="label">CURRENT WINNER</div><h2>${honor({ ...c, me: false })}</h2><p>${H[c.house][3]} House ${H[c.house][0]} • ${c.points} points • ${monthLabel(d.season)}</p>
    <small>Mini-Congkak Horror — Our bloodz is the same!</small></div>
    ${c.me ? `<div class="card"><p>You're the Current Winner! Add a photo for your winner card, then take a screenshot to share.</p>
      <input type="file" id="ph" accept="image/*" hidden><div class="row"><button data-a="up">📷 ${c.photo ? 'Change' : 'Add'} photo</button>${c.photo ? '<button class="alt" data-a="rm">Remove photo</button>' : ''}</div>
      <p id="pe" role="alert"></p><small class="muted">Your photo is public while you hold the title.</small></div>` : ''}`
    : `<div class="card">${casper('wink', 90)}<p>No Current Winner yet this month. Play a match and claim the crown!</p></div>`;
  const tabs = { week: ['This week', () => periodCard(weekLabel(d.week), d.thisWeek)], month: ['This month', () => periodCard(monthLabel(d.season), d.thisMonth)],
    all: ['All-time', () => periodCard('All-time', d.allTime)],
    past: ['Past weeks', () => d.pastWeeks.length ? d.pastWeeks.map(w => `<div class="card"><h3>${weekLabel(w.week)}</h3>${w.overall[0] ? `<p>👑 ${H[w.overall[0].house][3]} ${honor(w.overall[0])} — ${w.overall[0].points}</p>` : ''}
      <div class="house-wins">${Object.keys(H).map(h => `<div style="${style(h)}"><b>${H[h][3]} ${H[h][0]}</b><p>${w.houses[h][0] ? `${honor(w.houses[h][0])} <small>${w.houses[h][0].points}</small>` : '—'}</p></div>`).join('')}</div></div>`).join('') : '<p class="card">Past weekly winners will appear here after the first full week.</p>'] };
  show(`<h1>🏆 Winners</h1>${champ}<div class="row tabs">${Object.entries(tabs).map(([k, [n]]) => `<button class="${k === tab ? '' : 'alt'}" data-a="t" data-v="${k}">${n}</button>`).join('')}</div>
  ${tabs[tab][1]()}<p class="muted">Top 2 in each house this month are called Abang or Kakak. The top player overall is Abang Besar or Kakak Besar.</p>
  <div class="row"><button class="alt" data-a="rec">🕯️ Recent scores</button><button data-a="h">Home</button></div>`,
  { t: k => winners(k), rec: recent, h: save.name ? home : splash,
    up: () => app.querySelector('#ph').click(), rm: async () => { try { await call('/api/photo', { photo: null }); winners(tab); } catch (e) { app.querySelector('#pe').textContent = e.message; } } });
  if (c) setTimeout(() => sparks(app.querySelector('#champ'), 24), 300);
  const ph = app.querySelector('#ph');
  if (ph) ph.onchange = async () => {
    const f = ph.files[0], pe = app.querySelector('#pe'); if (!f) return; pe.textContent = 'Uploading…';
    try { await call('/api/photo', { photo: await shrink(f) }); winners(tab); } catch (e) { pe.textContent = 'Could not upload: ' + e.message; }
  };
}
// Crop to a square and shrink to a small JPEG so it fits the shared scoreboard.
function shrink(file) {
  return new Promise((ok, bad) => { const img = new Image(); img.onload = () => {
    const n = Math.min(img.width, img.height), c = document.createElement('canvas'); c.width = c.height = 320;
    c.getContext('2d').drawImage(img, (img.width - n) / 2, (img.height - n) / 2, n, n, 0, 0, 320, 320); URL.revokeObjectURL(img.src);
    let q = .85, out = c.toDataURL('image/jpeg', q); while (out.length > 190000 && q > .3) out = c.toDataURL('image/jpeg', q -= .15); ok(out);
  }; img.onerror = () => bad(new Error('not an image')); img.src = URL.createObjectURL(file); });
}

async function recent() {
  show(`${casper('thinking')}<p>Listening to the snow…</p>`); const v = view;
  let d; try { d = await call('/api/recent'); } catch { if (v === view) show(offline + '<button data-a="h">Home</button>', { h: save.name ? home : splash }); return; }
  if (v !== view) return;
  show(`<h2>🕯️ Recent scores</h2><p class="muted">The latest matches from every player.</p>
  <div class="card"><table><tr><th>Player</th><th>Result</th><th>Pts</th><th>Date</th></tr>${d.matches.map(x => `<tr class="${x.me ? 'mine' : ''}"><td>${H[x.house][3]} ${honor(x)}</td><td>${{ win: 'Won', loss: 'Lost', draw: 'Draw' }[x.result]}${x.daily ? ' 📅' : ''}</td><td>${x.score}</td><td>${when(x.date)}</td></tr>`).join('') || '<tr><td colspan=4>No matches yet.</td></tr>'}</table></div>
  <div class="row"><button class="alt" data-a="w">🏆 Winners</button><button data-a="h">Home</button></div>`, { w: () => winners(), h: save.name ? home : splash });
}

async function profile() {
  show(`<p>Loading…</p>`); const v = view;
  let p = save, hist = save.history, title = '';
  try { const d = await call('/api/me'); p = { wins: d.profile.wins, best: d.profile.best_score, matches: d.profile.matches }; hist = d.history; title = d.title; } catch {}
  if (v !== view) return;
  show(`${casper('happy', 80)}<h2>${H[save.house][3]} ${title ? `<em class="title">${title}</em> ` : ''}${esc(save.name)}</h2><div class="card">Wins ${p.wins} • Best ${p.best} • Matches ${p.matches}</div>
  <h3>Board skins</h3><div class="row">${SKINS.map(([k, n, w]) => `<button class="${save.skin === k ? '' : 'alt'}" data-a="s" data-v="${k}" ${p.wins < w ? 'disabled style="opacity:.5"' : ''}>${n}${p.wins < w ? ` 🔒 ${w} win${w > 1 ? 's' : ''}` : ''}</button>`).join('')}</div>
  <div class="card"><table><tr><th>Date</th><th>Result</th><th>Pts</th><th>Captured</th></tr>${hist.map(x => `<tr><td>${x.date.slice(0, 10)}</td><td>${x.result} vs ${esc(x.opponent)}</td><td>${x.score ?? ''}</td><td>${x.captured}</td></tr>`).join('') || '<tr><td colspan=4>No matches yet.</td></tr>'}</table></div>
  <div class="row"><button class="alt" data-a="e">Edit name / Abang or Kakak</button><button data-a="h">Home</button></div>`, { s: k => { save.skin = k; keep(); profile(); }, e: nameEntry, h: home });
}
splash();
