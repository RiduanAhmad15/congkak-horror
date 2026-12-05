import * as E from './engine.js';
import { casper } from './casper.js';
import { PAGES, RESCUE } from './story.js';
import { aisha } from './aisha.js';
import { HOUSES, AISHA_STORY, HISTORY, HISTORY_SOURCE, HOW_TO, WARRIORS, POEM } from './guide.js';
import { startMusic, stopMusic, duck } from './music.js';
const H = { tuah:['Tuah','#0f7c80','#ffe08a','🗡️','The Steadfast'], jebat:['Jebat','#a3213b','#fff','🔥','The Fearless'],
  lekir:['Lekir','#13704a','#ffd9a8','⚡','The Loyal Companion'], lekiu:['Lekiu','#5b3f99','#eef0ff','🌙','The Clever Adventurers'] };
// Board themes unlock with wins. Each one also changes the seed style.
const THEMES = [['wood', 'Carved Wood', 0, '🪵', 'Classic rules'], ['haunted', 'Haunted Board', 3, '👻', 'Glowing ghost seeds'],
  ['winter', 'Winter Edition', 5, '❄️', '+1 seed in every hole'], ['batik', 'Batik Patterns', 7, '🌺', 'Win bonus +30 (not +20)'],
  ['firefly', 'Fireflies Board', 10, '✨', 'Green fireflies • 2 extra ×2 holes'], ['golden', 'Golden Lace Wood', 15, '🏵️', '×7 instead of ×5'],
  ['keris', 'High Council Keris', 25, '🗡️', '+1 seed • extra ×7 hole'], ['blood', 'Blood Red Board', 35, '🩸', '+1 seed • extra ×8 hole'],
  ['windmill', 'Windmill, Cow & Dutch Lady', 50, '🌷', '+2 seeds • extra ×9 hole']];
const LEVELS = ['Playful', 'Clever', 'Fierce'];
const RESCUE_WINS = 5;
// One quest a day, checked at the end of every Compete match.
const QUESTS = [
  ['🛡️', 'Win while Casper captures 5 seeds or fewer', q => q.win && q.lost <= 5],
  ['⚔️', 'Make 3 captures in one match', q => q.caps >= 3],
  ['🏠', 'Earn 3 extra turns in one match', q => q.agains >= 3],
  ['👑', 'Find 2 of Princess Aisha’s magic holes', q => q.magic >= 2],
  ['🎯', 'Win by 10 seeds or more', q => q.win && q.margin >= 10],
  ['👻', 'Earn a ghost bonus', q => q.ghosts >= 1],
  ['💯', 'Score 50 points in one match', q => q.score >= 50]
];
const app = document.getElementById('app');
let save = { history: [], wins: 0, best: 0, matches: 0, streak: 0, bestStreak: 0, theme: 'wood', sound: true, voice: true, music: true, preview: true, learned: false, dailies: [], quest: {} };
try { Object.assign(save, JSON.parse(localStorage.ck || '{}')); } catch {}
if (!THEMES.some(t => t[0] === save.theme)) save.theme = 'wood';
const keep = () => { try { localStorage.ck = JSON.stringify(save); } catch {} };
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const wait = ms => new Promise(r => setTimeout(r, ms));
const style = h => `--c:${H[h][1]};--t:${H[h][2]}`;
const banners = () => `<div class="banners lit">${Object.keys(H).map(h => `<div class="banner" style="${style(h)}">${H[h][3]}</div>`).join('')}</div>`;
const honor = p => `${p.title ? `<em class="title">${p.title}</em> ` : ''}${esc(p.name)}${p.me ? ' <small>(you)</small>' : ''}`;
const when = iso => new Date(iso).toLocaleDateString(undefined, { day: 'numeric', month: 'short' });
const weekLabel = w => 'Week of ' + new Date(w + 'T00:00:00Z').toLocaleDateString(undefined, { day: 'numeric', month: 'short', timeZone: 'UTC' });
const monthLabel = s => new Date(s + '-01T00:00:00Z').toLocaleDateString(undefined, { month: 'long', year: 'numeric', timeZone: 'UTC' });
const sgtDay = () => new Date(Date.now() + 288e5).toISOString().slice(0, 10);
const levelFor = () => save.wins < 3 ? 0 : save.wins < 10 ? 1 : 2;
const todayQuest = () => QUESTS[Math.floor(Date.parse(sgtDay()) / 864e5) % QUESTS.length];
const questDone = () => save.quest.day === sgtDay() && save.quest.done;
const nextTheme = () => THEMES.find(t => t[2] > save.wins);
const applyTheme = () => { document.body.className = 't-' + save.theme; };
const back = () => save.name && save.gender ? home() : splash();
applyTheme();
let view = 0;
function show(html, binds = {}, music = false) {
  view++; if (!music) stopMusic(); app.innerHTML = html;
  for (const [k, f] of Object.entries(binds)) app.querySelectorAll(`[data-a="${k}"]`).forEach(el => el.onclick = () => f(el.dataset.v));
  scrollTo(0, 0);
}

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

function tone(f, d = .18, type = 'sine', at = 0, vol = .12) {
  if (!save.sound) return;
  const a = audio(); if (!a) return;
  const o = a.createOscillator(), g = a.createGain(), t = a.currentTime + at;
  o.type = type; o.frequency.value = f; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + d);
  o.connect(g).connect(a.destination); o.start(t); o.stop(t + d);
}
// A soft wooden "tic tok" for every seed that drops.
const tick = k => { const f = k % 2 ? 820 : 1250; tone(f, .06, 'triangle', 0, .16); tone(f * 2.7, .04, 'sine', 0, .04); };
const chime = () => [523, 587, 698, 784, 1047].forEach((f, k) => tone(f, .7, 'sine', k * .09));
const drum = () => [0, .15, .3, .4].forEach(t => tone(110, .12, 'triangle', t));
const jingle = () => [1319, 1568, 1319, 1760].forEach((f, k) => tone(f, .25, 'sine', k * .12));
const ding = () => [1047, 1568].forEach((f, k) => tone(f, .4, 'sine', k * .08, .1));
let nb;
function whisper() { // breathy spirit whisper on big moves
  if (!save.sound) return; const a = audio(); if (!a) return;
  if (!nb) { nb = a.createBuffer(1, a.sampleRate * 1.6, a.sampleRate); const d = nb.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
  const t = a.currentTime, s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain();
  s.buffer = nb; f.type = 'bandpass'; f.Q.value = 4; f.frequency.setValueAtTime(2400, t); f.frequency.linearRampToValueAtTime(5200, t + 1.3);
  g.gain.setValueAtTime(0, t); [.2, .45, .7, 1, 1.25].forEach((x, k) => g.gain.linearRampToValueAtTime(k % 2 ? .03 : .16, t + x)); g.gain.linearRampToValueAtTime(0, t + 1.5);
  s.connect(f).connect(g).connect(a.destination); s.start(t); s.stop(t + 1.6);
}
function say(text, pitch = 1.35) { if (!save.sound || !window.speechSynthesis) return; speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(text); u.pitch = pitch; u.rate = .95; speechSynthesis.speak(u); }
const hush = () => window.speechSynthesis?.cancel();
// Story mode storyteller: a lady's voice where the device has one.
const LADY = /female|samantha|victoria|karen|moira|tessa|fiona|zira|aria|jenny|susan|serena|allison|ava|kate|libby|sonia|natasha|catherine|nicky|joanna|salli|kimberly|ivy|emma|amy|amira|damayanti|yasmin|zarina|siti|hazel|heera|neerja|clara|olivia|luna/i;
function ladyVoice() {
  const vs = window.speechSynthesis?.getVoices() || [];
  return vs.find(v => /^en[-_](GB|AU|SG|MY|IN)/i.test(v.lang) && LADY.test(v.name)) || vs.find(v => /^en/i.test(v.lang) && LADY.test(v.name))
    || vs.find(v => /^ms/i.test(v.lang) && LADY.test(v.name)) || vs.find(v => /^en/i.test(v.lang)) || null;
}
window.speechSynthesis?.getVoices(); if (window.speechSynthesis) speechSynthesis.onvoiceschanged = () => {};
function narrate(text) {
  if (!save.voice || !window.speechSynthesis) return;
  speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(text), v = ladyVoice();
  if (v) { u.voice = v; u.lang = v.lang; }
  u.pitch = v && LADY.test(v.name) ? 1.08 : 1.3; u.rate = .9;
  u.onstart = () => duck(true); u.onend = u.onerror = () => duck(false);
  speechSynthesis.speak(u);
}
const music = () => { if (save.music && save.sound) startMusic(audio()); };
const at = el => { const r = el.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; };
function sparks(el, n = 6) { if (!el) return; const [x, y] = at(el); for (let k = 0; k < n; k++) { const p = document.createElement('i'); p.className = 'fly'; p.style.cssText = `left:${x}px;top:${y}px;--x:${Math.random() * 120 - 60}px;--y:${Math.random() * 120 - 80}px`; document.body.append(p); setTimeout(() => p.remove(), 1400); } }
// One seed hops from hole to hole.
function hop(from, to, dur = 190) {
  if (!from || !to) return; const [x0, y0] = at(from), [x1, y1] = at(to), dx = x1 - x0, dy = y1 - y0;
  const d = document.createElement('i'); d.className = 'seedfly'; d.style.left = x0 + 'px'; d.style.top = y0 + 'px'; document.body.append(d);
  d.animate([{ transform: 'translate(-50%,-50%)' }, { transform: `translate(calc(-50% + ${dx / 2}px),calc(-50% + ${dy / 2 - 26}px)) scale(1.3)` }, { transform: `translate(calc(-50% + ${dx}px),calc(-50% + ${dy}px))` }],
    { duration: dur, easing: 'ease-in-out' }).onfinish = () => d.remove();
}
// Captured seeds become glowing spirits that drift into the store.
function spirits(froms, to, n) {
  if (!to) return; const [x1, y1] = at(to);
  froms.filter(Boolean).forEach((f, j) => { const [x0, y0] = at(f);
    for (let k = 0; k < n; k++) { const d = document.createElement('i'); d.className = 'spirit'; d.style.left = x0 + 'px'; d.style.top = y0 + 'px'; document.body.append(d);
      const dx = x1 - x0, dy = y1 - y0, w = (Math.random() - .5) * 90;
      d.animate([{ transform: 'translate(-50%,-50%) scale(.5)', opacity: 0 }, { transform: `translate(calc(-50% + ${dx * .35 + w}px),calc(-50% + ${dy * .35 - 34}px)) scale(1.25)`, opacity: 1, offset: .4 },
        { transform: `translate(calc(-50% + ${dx}px),calc(-50% + ${dy}px)) scale(.4)`, opacity: .15 }], { duration: 950 + k * 80, delay: k * 70 + j * 50, easing: 'ease-in-out', fill: 'both' }).onfinish = () => d.remove(); } });
}

async function call(path, body, retry = true) {
  const r = await fetch(path, { method: body ? 'POST' : 'GET', headers: { 'content-type': 'application/json', authorization: 'Bearer ' + (save.token || '') }, body: body && JSON.stringify(body) });
  if (r.status === 401 && retry && save.name && save.gender) { save.token = ''; await register(); if (save.token) return call(path, body, false); }
  if (!r.ok) throw new Error((await r.json().catch(() => ({}))).error || r.status);
  return r.json();
}
async function register() { try { save.token = (await call('/api/profile', { name: save.name, house: save.house, gender: save.gender }, false)).token; keep(); } catch {} }

const corners = (left = 'win') => `<div class="corners"><button class="icon" data-a="${left}" aria-label="${left === 'win' ? 'Trophy cabinet' : 'Home'}" title="${left === 'win' ? 'Trophy cabinet' : 'Home'}">${left === 'win' ? '🏆' : '🏠'}</button>
  <button class="icon" data-a="sound" aria-label="Sound ${save.sound ? 'on' : 'off'}" title="Sound ${save.sound ? 'on' : 'off'}">${save.sound ? '🔊' : '🔇'}</button></div>`;
const toggleSound = redraw => { save.sound = !save.sound; keep(); if (save.sound) { audio(); chime(); } else { hush(); stopMusic(); } redraw(); };
// Animated hand tapping a hole and seeds hopping into the store.
const demo = () => `<div class="demo" aria-hidden="true"><div class="dh"></div><div class="dh"></div><div class="dh"></div><div class="ds">rumah</div>
  <i class="dseed a"></i><i class="dseed b"></i><i class="dseed c"></i><span class="hand">👆</span></div>`;
// Extra scenery around the board for some themes.
const deco = () => save.theme === 'firefly' ? `<div class="flies" aria-hidden="true">${Array.from({ length: 14 }, (_, k) => `<i style="left:${(k * 37) % 100}%;top:${(k * 53) % 100}%;animation-delay:-${(k * .7) % 5}s;animation-duration:${4 + k % 4}s"></i>`).join('')}</div>`
  : save.theme === 'windmill' ? `<svg class="dutch" viewBox="0 0 330 70" aria-hidden="true"><g transform="translate(40 66)"><path d="M-12 0l5-40h14l5 40z" fill="#c0392b" stroke="#1f3d7a" stroke-width="2"/><g class="dmill">${[0, 90, 180, 270].map(a => `<rect x="-3" y="-26" width="6" height="26" fill="#fff" stroke="#1f3d7a" transform="rotate(${a})"/>`).join('')}</g></g>
    <g transform="translate(150 48)"><ellipse cx="0" cy="0" rx="26" ry="13" fill="#fff" stroke="#222" stroke-width="2"/><circle cx="-8" cy="-3" r="5" fill="#222"/><circle cx="10" cy="4" r="4" fill="#222"/><ellipse cx="30" cy="-4" rx="9" ry="7" fill="#fff" stroke="#222" stroke-width="2"/><ellipse cx="35" cy="-2" rx="4" ry="3" fill="#f7a8b8"/><path d="M-16 12v8M-6 12v8M8 12v8M18 12v8" stroke="#222" stroke-width="3"/></g>
    <g transform="translate(270 66)"><path d="M-14 0l6-30h16l6 30z" fill="#1f5fbf"/><rect x="-10" y="-22" width="20" height="14" fill="#fff" opacity=".85"/><circle cy="-38" r="9" fill="#f6d1b3"/><path d="M-12-40q12-16 24 0l4 4h-32z" fill="#fff" stroke="#1f3d7a" stroke-width="1.5"/><circle cx="-3" cy="-37" r="1.4" fill="#222"/><circle cx="3" cy="-37" r="1.4" fill="#222"/><path d="M-3-33q3 2 6 0" stroke="#c0392b" fill="none"/></g>
    ${[0, 1, 2, 3, 4].map(k => `<circle cx="${190 + k * 12}" cy="62" r="4" fill="${['#e64a6a', '#ff8c1a', '#f2c14e', '#e64a6a', '#ff8ab0'][k]}"/>`).join('')}</svg>` : '';
const poem = () => { const lines = POEM.map(([m, e]) => `<p><i>${m}</i><br><small>${e}</small></p>`).join(''); return `<div class="poem" aria-label="Pantun: ${POEM.map(p => p[0]).join(' ')}"><div class="roll">${lines}${lines}</div></div>`; };

function splash() {
  hush();
  const ret = save.name && save.gender;
  show(`${corners()}${banners()}<h1>Mini-Congkak Horror</h1><h3>Our bloodz is the same!</h3><p class="edition">❄️ Snowy Story Edition ❄️</p>
  ${demo()}<p class="howline">Tap a hole with seeds. Seeds move anticlockwise. Land your last seed in your store for another turn.</p>
  <button class="play" data-a="go"><span class="tri">▶</span> Play</button>
  ${ret ? `<p class="welcome">Welcome back, ${save.gender === 'f' ? 'Kakak' : 'Abang'} ${esc(save.name)} of House ${H[save.house][0]}</p>` : ''}
  <div class="row menu3"><button class="alt" data-a="learn">🎓 How to Play</button><button class="alt" data-a="set">⚙️ Settings</button><button class="alt" data-a="lb">📜 Leaderboard</button></div>
  <button class="alt" data-a="story">📖 Story mode</button>${poem()}`,
  { go: () => ret ? home() : houses(), learn: () => game({ practice: true }), set: () => settings(splash), lb: () => board(), story: () => storyMode(), win: () => winners(), sound: () => toggleSound(splash) });
}

const MODE_TABS = [['story', '📖 Story'], ['history', '📜 History'], ['play', '🎮 How to play'], ['houses', '🏰 Houses'], ['aisha', '👑 Aisha']];
const modeTabs = tab => `<h1 class="mode-title">📖 Story mode</h1><div class="row tabs">${MODE_TABS.map(([k, n]) => `<button class="${k === tab ? '' : 'alt'}" data-a="t" data-v="${k}">${n}</button>`).join('')}</div>`;
const done = () => save.name && save.gender ? home() : houses();
function storyMode(tab = 'story') { return tab === 'story' ? story() : guide(tab); }
function story(page = 0) {
  const pages = save.wins >= RESCUE_WINS ? [...PAGES, RESCUE] : PAGES, p = pages[page], last = page === pages.length - 1, w = Math.min(save.wins, RESCUE_WINS);
  const mission = p.mission ? `<div class="mission"><div class="bar"><i style="width:${w / RESCUE_WINS * 100}%"></i></div><small>${w >= RESCUE_WINS ? '👑 All five gates thawed: Aisha is free!' : `🧊 ${w} of ${RESCUE_WINS} ice gates thawed`}</small></div>` : '';
  show(`${modeTabs('story')}<div class="story"><div class="scene-wrap">${p.scene(casper)}</div>
  <div class="story-text"><small>Chapter ${page + 1} of ${pages.length}</small><h2>${p.title}</h2><p>${p.text}</p>${mission}</div></div>
  <div class="dotsnav">${pages.map((_, k) => `<i class="${k === page ? 'on' : ''}"></i>`).join('')}</div>
  <div class="row">${page ? '<button class="alt" data-a="b">Back</button>' : ''}<button data-a="n">${last ? '▶ Play' : 'Next'}</button><button class="alt" data-a="s">${last ? 'Read the guide' : 'Skip'}</button>
  <button class="alt" data-a="mu" aria-label="Story voice and music">${save.voice ? '🗣️' : '🤐'} ${save.music ? '🎵' : '🔕'}</button></div>`,
  { n: () => last ? done() : story(page + 1), b: () => story(page - 1), s: () => last ? guide('history') : done(), t: k => storyMode(k),
    mu: () => { const on = save.voice || save.music; save.voice = save.music = !on; keep(); if (on) { hush(); stopMusic(); } story(page); } }, true);
  music(); narrate(p.text.replace(/<[^>]+>/g, ''));
}
function houses() {
  hush();
  show(`<h2>Choose your house</h2><div class="houses">${Object.entries(H).map(([k, h]) => `<button class="house" style="${style(k)}" data-a="p" data-v="${k}"><b>${h[3]}</b>House ${h[0]}<small>${h[4]}</small><small class="motto">“${HOUSES[k].motto}”</small></button>`).join('')}</div>
  <button class="alt" data-a="g">📚 Read the House stories</button>`,
  { p: k => { save.house = k; nameEntry(); }, g: () => storyMode('houses') });
}
function guide(tab = 'history') {
  hush();
  const body = {
    history: () => `<h2>The real story of congkak</h2>${HISTORY.map(([t, b]) => `<div class="card"><h3>${t}</h3><p>${b}</p></div>`).join('')}<p class="muted">Source: <a href="${HISTORY_SOURCE[1]}" target="_blank" rel="noopener">${HISTORY_SOURCE[0]}</a></p>`,
    play: () => `<h2>How to play Mini-Congkak</h2><button data-a="learn">🎓 Try the 30-second practice round</button>${HOW_TO.map(([t, b]) => `<div class="card"><h3>${t}</h3><p>${b}</p></div>`).join('')}`,
    houses: () => `<h2>The Four Houses</h2>${Object.entries(HOUSES).map(([k, x]) => `<div class="card house-card" style="${style(k)}"><h3>${H[k][3]} House of ${H[k][0]} — ${x.title}</h3>
      <p class="motto">“${x.motto}”</p><p class="warrior-quote"><b>${WARRIORS[k][0]}:</b> “${WARRIORS[k][1]}”</p>${x.story.map(t => `<p>${t}</p>`).join('')}<p><b>Fictional strength:</b> ${x.strength}</p></div>`).join('')}`,
    aisha: () => `<h2>Princess Aisha and the Four Houses</h2><div class="row">${aisha(110)}</div>${AISHA_STORY.map(t => `<p class="card">${t}</p>`).join('')}`
  }[tab]();
  show(`${modeTabs(tab)}<div class="guide">${body}</div><div class="row"><button class="play small" data-a="go"><span class="tri">▶</span> Play</button><button class="alt" data-a="h">${save.name && save.gender ? 'Home' : 'Back'}</button></div>`,
  { t: k => storyMode(k), go: done, h: save.name && save.gender ? home : splash, learn: () => game({ practice: true }) }, true);
  music();
}
function nameEntry() {
  let g = save.gender || '';
  const draw = () => show(`${casper('happy')}<h2>Whisper your name</h2><input id="n" maxlength="16" aria-label="Display name" value="${esc(save.name || '')}">
  <p>Shall the council call you…</p><div class="row"><button class="${g === 'm' ? '' : 'alt'}" data-a="g" data-v="m" aria-pressed="${g === 'm'}">🧔 Abang (male)</button><button class="${g === 'f' ? '' : 'alt'}" data-a="g" data-v="f" aria-pressed="${g === 'f'}">🧕 Kakak (female)</button></div>
  <p id="e" role="alert"></p><div class="row"><button class="alt" data-a="b">Back</button><button data-a="ok">Join House ${H[save.house][0]}</button></div>`,
  { b: houses, g: v => { save.name = app.querySelector('#n').value; g = v; draw(); },
    ok: async () => { const c = E.checkName(app.querySelector('#n').value); const e = app.querySelector('#e');
      if (c.error) return e.textContent = c.error; if (!g) return e.textContent = 'Choose Abang or Kakak.';
      save.name = c.name; save.gender = g; keep(); e.textContent = 'Joining…'; await register(); save.learned ? home() : game({ practice: true }); } });
  draw();
}
function home() {
  if (!save.house) return houses(); if (!save.name || !save.gender) return nameEntry();
  hush(); const h = H[save.house], w = WARRIORS[save.house], lv = levelFor(), q = todayQuest(), qd = questDone(), nt = nextTheme(), r = Math.min(save.wins, RESCUE_WINS);
  show(`${corners()}<div class="home-head" style="${style(save.house)}"><span class="crest">${h[3]}</span><div><h2>${save.gender === 'f' ? 'Kakak' : 'Abang'} ${esc(save.name)}</h2><p>House ${h[0]} • ${h[4]}</p><p id="mytitle"></p></div></div>
  <p class="warrior-quote" style="${style(save.house)}"><b>${w[0]}:</b> “${w[1]}”</p>
  <button class="play" data-a="play">⚔️ Compete</button>
  <p class="muted">Casper plays <b>${LEVELS[lv]}</b>${lv < 2 ? ` • gets ${LEVELS[lv + 1].toLowerCase()} at ${lv ? 10 : 3} wins` : ''}</p>
  <div class="stats"><span>🏆 <b>${save.wins}</b> wins</span><span>🔥 streak <b>${save.streak}</b></span><span>⭐ best streak <b>${save.bestStreak}</b></span><span>🎯 best <b>${save.best}</b></span></div>
  <div class="card mission">${r >= RESCUE_WINS ? '<b>👑 Mission complete: Princess Aisha is free!</b>' : `<b>🧭 Mission: rescue Princess Aisha</b><div class="bar"><i style="width:${r / RESCUE_WINS * 100}%"></i></div><small>${r} of ${RESCUE_WINS} ice gates thawed. Every Compete win thaws one.</small>`}
    ${nt ? `<small class="next">🔓 Next unlock: ${nt[3]} ${nt[1]} at ${nt[2]} wins</small>` : '<small class="next">🔓 Every board unlocked. Legend!</small>'}</div>
  <div class="card quest ${qd ? 'done' : ''}"><h3>📅 Today’s quest</h3><p>${q[0]} ${q[1]}</p><small>${qd ? '✅ Completed! A new quest arrives tomorrow.' : 'Complete it in any Compete match.'}</small></div>
  <div class="row"><button data-a="daily">📅 Daily board</button><button class="alt" data-a="learn">🎓 Learn to play</button><button class="alt" data-a="st">📖 Story mode</button></div>
  <div class="row"><button class="alt" data-a="win">🏆 Trophy cabinet</button><button class="alt" data-a="lb">📜 Leaderboard</button><button class="alt" data-a="rec">🕯️ Recent</button></div>
  <div class="row"><button class="alt" data-a="me">👤 Profile</button><button class="alt" data-a="set">⚙️ Settings</button><button class="alt" data-a="h">Change house</button></div>`,
  { play: () => game(), daily: () => game({ daily: true }), learn: () => game({ practice: true }), win: () => winners(), lb: () => board(), rec: recent, me: profile, set: () => settings(home), h: houses, st: () => storyMode(), sound: () => toggleSound(home) });
  const v = view;
  call('/api/me').then(d => {
    if (d.profile?.wins > save.wins) { save.wins = d.profile.wins; keep(); if (v === view) return home(); }
    if (v === view && d.title) app.querySelector('#mytitle').innerHTML = `You are <em class="title">${d.title}</em> this month${d.champion ? ' — the Current Winner! 👑' : ''}`;
  }).catch(() => {});
}

function settings(from = back) {
  const tog = (k, label) => `<button class="toggle ${save[k] ? 'on' : ''}" data-a="tg" data-v="${k}" aria-pressed="${!!save[k]}"><span>${label}</span><b>${save[k] ? 'ON' : 'OFF'}</b></button>`;
  show(`<h1>⚙️ Settings</h1><div class="card toggles">${tog('sound', '🔊 Sound effects')}${tog('voice', '🗣️ Story voice')}${tog('music', '🎵 Story music')}${tog('preview', '👁️ Move preview (tap twice to sow)')}</div>
  <h2>🎨 Board themes</h2><p class="muted">You have ${save.wins} win${save.wins === 1 ? '' : 's'}. Win Compete matches to unlock new boards. Some boards change the rules too (Daily boards always use classic rules).</p>
  <div class="themes">${THEMES.map(([k, n, w, ic, perk]) => { const open = save.wins >= w; return `<button class="theme t-${k} ${save.theme === k ? 'on' : ''}" data-a="th" data-v="${k}" ${open ? '' : 'disabled'}><span class="sw"><i></i><i></i><i></i></span><b>${ic} ${n}</b><em class="perk">${perk}</em><small>${open ? (save.theme === k ? '✔ In use' : 'Tap to use') : `🔒 ${w} wins`}</small></button>`; }).join('')}</div>
  <div class="row">${save.name ? '<button class="alt" data-a="e">Edit name / Abang or Kakak</button><button class="alt" data-a="h">Change house</button>' : ''}<button data-a="b">Done</button></div>`,
  { tg: k => { save[k] = !save[k]; keep(); if (k === 'sound' && save.sound) chime(); if (!save.sound || !save.voice) hush(); settings(from); },
    th: k => { save.theme = k; keep(); applyTheme(); ding(); settings(from); }, e: nameEntry, h: houses, b: () => from() });
}

// One engine for Compete, the daily board and the Learn-to-play practice round.
async function game({ daily = false, practice = false } = {}) {
  hush();
  let m = { local: true };
  if (!practice) {
    show(`${casper('thinking')}<p>Calling the council…</p>`); const v0 = view;
    if (!save.token) await register();
    const level = levelFor();
    try { m = await call('/api/match/start', { daily, level, theme: save.theme }); } catch { m = { seed: daily ? 'daily-' + sgtDay() : `L${level}-T${save.theme}-${crypto.randomUUID()}`, local: true }; }
    if (v0 !== view) return;
  }
  let s = practice ? E.practiceGame() : E.newGame(m.seed, daily);
  const lv = practice ? 0 : daily ? 1 : E.levelOf(m.seed), hs = save.house ? H[save.house] : null;
  const th = practice || daily ? 'wood' : E.themeOf(m.seed), perk = THEMES.find(t => t[0] === th);
  let busy = true, mood = 'happy', msg = '', tip = '', hot = -1, roll = [], disp = null, sel = -1, pv = null, flash = -1, allow = null, rec = -1, coach = 0, myMoves = 0;
  const moves = [], st = { caps: 0, agains: 0, ghosts: 0 };
  show(`${practice ? '<h2>🎓 Learn to play</h2><p class="coach" id="coach" aria-live="polite"></p>' : ''}<div class="bwrap" id="bw">${deco()}<div class="board" id="bd"></div></div>
  ${m.local && !practice ? '<p class="warn">Offline: this match will be saved on this device only.</p>' : ''}
  <div class="row">${practice ? '<button class="alt" data-a="skip">Skip practice</button>' : '<button class="alt" data-a="q">Leave match</button>'}</div>`, { q: home, skip: learnDone });
  const mine = view, el = app.querySelector('#bd'), bw = app.querySelector('#bw'), gone = () => mine !== view;
  const pitEl = i => el.querySelector(i === 5 || i === 11 ? `[data-s="${i}"]` : `[data-i="${i}"]`);
  const previewOn = () => practice ? coach >= 1 : save.preview;
  const coachSay = t => { const c = app.querySelector('#coach'); if (c) c.innerHTML = t; };
  function draw() {
    const b = disp || s.board, can = i => !busy && s.turn === 0 && E.side(i) === 0 && b[i] > 0 && (!allow || allow.includes(i));
    const pit = (i, row) => { const k = s.magic.indexOf(i), found = k >= 0 && s.found[k];
      return `<button class="pit ${can(i) ? 'can' : ''} ${found ? 'magic' : ''} ${hot === i ? 'hot' : ''} ${roll.includes(i) ? 'roll' : ''} ${sel === i ? 'sel' : ''} ${pv && pv.land === i ? 'land' : ''} ${rec === i && can(i) ? 'rec' : ''}" ${found ? `data-x="×${s.mult[k]}"` : ''}
        style="grid-column:${E.side(i) ? 1 : 3};grid-row:${row}" data-i="${i}" aria-label="${E.side(i) ? 'Spirit' : 'Your'} hole, ${b[i]} seeds" ${can(i) ? '' : 'disabled'}><span>${b[i]}</span><div class="dots">${'<i></i>'.repeat(Math.min(b[i], 10))}</div></button>`; };
    // Anticlockwise: your holes (right) run upward into your rumah at the top, then down Casper's side on the left.
    el.innerHTML = `<div class="pit store home ${hot === 5 ? 'hot' : ''} ${flash === 5 ? 'flash' : ''} ${pv && pv.land === 5 ? 'land' : ''}" data-s="5" style="grid-row:1;${hs ? style(save.house) : ''}">${hs ? `<span class="crest">${hs[3]}</span>` : ''}<b>${b[5]}</b><small>${hs ? `Rumah ${hs[0]}` : 'Your rumah'}</small></div>
    ${[0, 1, 2, 3, 4].map(k => pit(k, 6 - k) + pit(6 + k, 2 + k)).join('')}
    <div class="mid" aria-live="polite">${casper(mood, 72)}<b>${msg}</b>${tip ? `<span class="tip">${tip}</span>` : ''}${sel >= 0 ? '<button class="sow" data-sow>Sow ▶</button>' : ''}</div>
    <div class="pit store ${hot === 11 ? 'hot' : ''} ${flash === 11 ? 'flash' : ''}" data-s="11" style="grid-row:7"><b>${b[11]}</b><small>Council Spirit</small></div>`;
    el.querySelectorAll('[data-i]').forEach(x => x.onclick = () => pick(+x.dataset.i));
    const sw = el.querySelector('[data-sow]'); if (sw) sw.onclick = () => turn(sel);
  }
  const describe = p => p.again ? '🏠 Lands in your rumah: extra turn!' : p.capture ? `⚔️ Captures ${p.capture} seeds${p.ghost ? ' + 👻 ghost bonus' : ''}!`
    : p.magic ? '👑 Lands on Aisha’s magic hole!' : E.side(p.land) === 0 ? 'Lands on your side. Casper plays next.' : 'Lands on Casper’s side. Casper plays next.';
  function pick(i) {
    if (busy) return;
    if (!previewOn() || sel === i) return turn(i);
    sel = i; pv = E.preview(s, i); tip = describe(pv) + '<br><small>Tap again or press Sow.</small>'; tick(0); draw();
  }
  async function turn(i) {
    busy = true; sel = -1; pv = null; tip = ''; rec = -1;
    const me = s.turn, { state, ev } = E.move(s, i);
    if (me === 0) { if (!practice) moves.push(i); myMoves++; }
    disp = [...s.board]; disp[i] = 0; mood = 'happy'; msg = me ? 'Casper sows…' : 'Sowing…'; draw();
    let prev = pitEl(i);
    for (const [k, p] of ev.path.entries()) {
      hop(prev, pitEl(p)); await wait(185); if (gone()) return;
      disp[p]++; hot = p; draw(); tick(k); prev = pitEl(p); await wait(45); if (gone()) return;
    }
    const land = ev.path.at(-1), froms = ev.capture ? [pitEl(land), pitEl(10 - land)] : [];
    s = state; disp = null; hot = -1;
    if (me === 0) { st.caps += !!ev.capture; st.agains += ev.again; st.ghosts += !!ev.ghost; }
    if (ev.magic !== null) { chime(); mood = 'excited'; msg = `Princess Aisha casts ×${ev.mult}! +${ev.capture + ev.bonus} seeds`; }
    else if (ev.capture) { drum(); mood = me ? 'wow' : 'excited'; msg = `${me ? 'Casper' : 'You'} captured ${ev.capture}!`; }
    else if (ev.again) { mood = 'wink'; msg = me ? 'Casper goes again.' : 'Rumah! Go again.'; ding(); }
    else msg = me ? 'Your turn.' : 'Casper’s turn.';
    if (ev.ghost) msg += ` 👻 Ghost bonus +${ev.ghost}!`;
    if (ev.again) { flash = E.STORE[me]; setTimeout(() => { flash = -1; }, 900); }
    draw();
    if (ev.capture) { el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake'); spirits(froms, pitEl(E.STORE[me]), Math.min(Math.ceil(ev.capture / 2), 5)); }
    if (ev.magic !== null) { cast(ev.mult); sparks(el, 30); }
    if (ev.capture >= 6 || ev.magic !== null || ev.ghost) { whisper(); float(ev.ghost ? '…the spirits help the brave…' : ev.magic !== null ? '…the compass glows…' : '…sssss… the spirits are pleased…'); }
    if (practice && me === 0 && coach === 0) { coach = 1; coachSay('✅ Seeds move <b>anticlockwise</b>, one per hole. Your last seed landed in your <b>rumah</b>, so you go again!<br><small>Tip: tap a hole once to preview where the last seed lands, then tap again to sow.</small>'); }
    await wait(ev.magic !== null || ev.capture ? 1400 : ev.again ? 650 : 550); if (gone()) return;
    if (s.over) return practice ? learnDone(s) : result(s, m, moves, daily, st);
    if (s.turn === 1) { if (practice && coach >= 1) coachSay('👻 Casper’s turn. He sows anticlockwise too, skipping your rumah.'); return turn(E.aiMove(s, lv)); }
    if (practice) { if (myMoves >= 5) return learnDone(s); coachNext(); }
    busy = false; draw();
  }
  function coachNext() { // suggest a good move and say why
    allow = null; const opts = E.legal(s).map(i => ({ i, p: E.preview(s, i) }));
    const best = opts.find(o => o.p.capture) || opts.find(o => o.p.again) || opts.sort((a, b) => s.board[b.i] - s.board[a.i])[0];
    rec = best.i; const lead = coach === 1 ? app.querySelector('#coach')?.innerHTML + '<hr>' : ''; coach = 2;
    coachSay(lead + (best.p.capture ? '⚔️ <b>Capture!</b> Land your last seed in an <b>empty hole on your side</b> to take the seeds opposite. Try the hand 👆'
      : best.p.again ? '🏠 This hole ends in your <b>rumah</b>: another turn! Try the hand 👆' : '👆 Pick any glowing hole. Plan to land in your rumah or an empty hole of yours.'));
  }
  function cast(x) { // Princess Aisha pops up over the board casting her magic
    const d = document.createElement('div'); d.className = 'cast'; d.innerHTML = aisha(110, x) + `<b>×${x}</b>`;
    bw.append(d); setTimeout(() => d.remove(), 1900);
    if (x >= 3) [784, 988, 1175, 1568].slice(0, x === 5 ? 4 : 3).forEach((f, k) => tone(f, .4, 'sine', .5 + k * .12));
  }
  function float(t) { const d = document.createElement('div'); d.className = 'whisper-text'; d.textContent = t; bw.append(d); setTimeout(() => d.remove(), 1800); }
  draw();
  if (practice) {
    allow = [2]; rec = 2; coachSay('👆 <b>Tap a hole with seeds.</b> Try the glowing one with the hand!'); busy = false; mood = 'happy'; msg = 'Practice: 5 holes, 3 seeds each'; draw(); return;
  }
  const rnd = () => [...E.pits(0), ...E.pits(1)].sort(() => Math.random() - .5).slice(0, 4);
  for (let k = 0; k < 16; k++) { roll = rnd(); draw(); tone(500 + k * 30, .08, 'square'); await wait(70 + k * 9); if (gone()) return; }
  const ms = [...s.mult].sort((a, b) => a - b), list = ms.map(x => '×' + x);
  roll = []; msg = `Princess Aisha hid ${list.slice(0, -1).join(', ')} and ${list.at(-1)}!`; draw(); await wait(1600); if (gone()) return;
  const plain = ['wood', 'haunted'];
  if (!plain.includes(th)) { msg = `${perk[3]} ${perk[1]}: ${perk[4]}`; draw(); await wait(1700); if (gone()) return; }
  else if (daily && !plain.includes(save.theme)) { msg = '📅 Daily board: classic rules for everyone.'; draw(); await wait(1500); if (gone()) return; }
  else if (!daily && th !== save.theme && !plain.includes(save.theme)) { msg = 'Classic rules this match: the scoreboard has fewer verified wins than this board needs.'; draw(); await wait(2200); if (gone()) return; }
  if (hs) { // the House's legendary warrior rallies the player
    const w = WARRIORS[save.house], d = document.createElement('div'); d.className = 'warrior'; d.style.cssText = style(save.house);
    d.innerHTML = `<span class="crest">${hs[3]}</span><b>${w[0]}</b><p>“${w[1]}”</p>`; msg = ''; draw(); bw.append(d); say(w[1], 1); await wait(3200); d.remove(); if (gone()) return;
  }
  msg = 'LET THE FIGHT BEGIN!'; mood = 'excited'; drum(); say('Let the fight begin!'); draw(); await wait(1300); if (gone()) return;
  busy = false; mood = 'happy'; msg = previewOn() ? 'Your turn. Tap a glowing hole to preview.' : 'Your turn. Tap a glowing hole.'; draw();
}

function learnDone() {
  hush(); save.learned = true; keep();
  show(`${casper('excited', 120)}<h1>🎉 Practice complete!</h1><div class="card recap"><p>👆 Tap a hole with seeds.</p><p>↺ Seeds move anticlockwise, one per hole.</p><p>🏠 Last seed in your rumah = another turn.</p><p>⚔️ Last seed in your own empty hole = capture the seeds opposite.</p><p>👑 In Compete, Aisha hides ×2, ×2, ×3 and ×5 holes.</p></div>
  <button class="play" data-a="go"><span class="tri">▶</span> Play for real</button><div class="row"><button class="alt" data-a="again">Practise again</button><button class="alt" data-a="h">${save.name ? 'Home' : 'Back'}</button></div>`,
  { go: () => save.name && save.gender ? game() : houses(), again: () => game({ practice: true }), h: back });
  jingle();
}

async function result(s, m, moves, daily, st) {
  const [a, b] = [s.board[5], s.board[11]], res = a > b ? 'win' : a < b ? 'loss' : 'draw';
  const repeat = daily && save.dailies.includes(m.seed); let score = repeat ? 0 : E.points(s), note = 'Saved on this device only.';
  const before = save.wins;
  save.matches++; if (res === 'win') { save.wins++; save.streak++; save.bestStreak = Math.max(save.bestStreak, save.streak); } else if (res === 'loss') save.streak = 0;
  save.best = Math.max(save.best, score); if (daily) save.dailies = [...save.dailies, m.seed].slice(-40);
  const unlocked = THEMES.filter(t => t[2] > before && t[2] <= save.wins), q = todayQuest();
  const quest = !questDone() && q[2]({ ...st, win: res === 'win', lost: s.captured[1], margin: a - b, magic: s.hits[0], score });
  if (quest) save.quest = { day: sgtDay(), done: true };
  save.history = [{ date: new Date().toISOString(), opponent: 'Council Spirit', result: res, captured: s.captured[0], magic_hits: s.hits[0], score }, ...save.history].slice(0, 20); keep();
  const rescued = before < RESCUE_WINS && save.wins >= RESCUE_WINS;
  const news = [...(rescued ? ['👑 <b>Princess Aisha is free!</b> The last ice gate melted.'] : []),
    ...unlocked.map(t => `🔓 New board unlocked: <b>${t[3]} ${t[1]}</b>`), ...(quest ? [`✅ Today’s quest complete: ${q[1]}!`] : []),
    ...(res === 'win' && save.wins < RESCUE_WINS ? [`🧊 Ice gate ${save.wins} of ${RESCUE_WINS} thawed on the way to Aisha.`] : [])];
  const gap = b - a, hero = res === 'win' ? `<div class="runaway">${casper('wow', 140)}</div>`
    : res === 'loss' ? `<div class="boo-wrap"><div class="boo">Boooo!</div>${casper('wink', 150)}</div>` : casper('wink', 150);
  show(`${hero}<h1>${{ win: 'You are the winner!', loss: 'Boooo! Casper wins this time', draw: 'A draw!' }[res]}</h1>
  ${res === 'win' ? `<p>Casper Kuda runs away from you! House ${H[save.house][0]} cheers your name.</p>` : ''}
  ${res === 'loss' ? `<p class="close">${gap <= 4 ? `😱 So close! Just <b>${gap} seed${gap > 1 ? 's' : ''}</b> behind.` : `You were <b>${gap} seeds</b> behind. Casper won’t be so lucky next time!`}</p>` : ''}
  <div class="card"><h2>${a} : ${b}</h2><p>Captured ${s.captured[0]} • Aisha’s magic hits ${s.hits[0]} • ${score} points this game</p>
    <p>🔥 Win streak ${save.streak} • ⭐ Best streak ${save.bestStreak}</p><p id="best"></p><p id="note">Sending to the council…</p></div>
  ${news.length ? `<div class="card news">${news.map(n => `<p>${n}</p>`).join('')}</div>` : ''}
  <button class="play" data-a="r"><span class="tri">⚔️</span> Rematch</button>
  <div class="row"><button class="alt" data-a="hs">🏰 House scores</button><button class="alt" data-a="w">🏆 Trophy cabinet</button><button class="alt" data-a="h">Home</button></div>`,
  { r: () => game({ daily }), hs: () => board(save.house), w: () => winners(), h: home });
  const v = view, el = app.querySelector('#note');
  if (res === 'win') { [523, 659, 784, 1047].forEach((f, k) => tone(f, .35, 'triangle', k * .12)); say('Noooo! I am running away!'); }
  if (res === 'loss') { [220, 196, 175].forEach((f, k) => tone(f, .5, 'sawtooth', k * .25)); say('Boooo!'); }
  if (unlocked.length || quest) setTimeout(() => sparks(app.querySelector('.news'), 24), 400);
  const started = Date.now();
  let fin = null;
  if (!m.local) try { fin = await call('/api/match/finish', { id: m.id, moves }); note = 'Verified and saved to the shared scoreboard.'; } catch (e) { note = 'The council did not save this score: ' + e.message; }
  if (v !== view) return; el.textContent = note;
  if (fin) app.querySelector('#best').innerHTML = fin.newBest ? `🌟 <b>New top score: ${fin.best}!</b> Your leaderboard score is updated.` : `Your top score this month stays at <b>${fin.best}</b>. Beat it to climb the leaderboard!`;
  // Winners see their House's score page once Casper has fled.
  if (res === 'win') {
    await wait(Math.max(0, (news.length ? 5200 : 3800) - (Date.now() - started)));
    if (v === view) board(save.house, (fin?.newBest ? `🎉 Victory! New top score ${fin.best} for House ${H[save.house][0]}.` : `🎉 Victory! House ${H[save.house][0]} cheers you on. Your top score this month: ${fin?.best ?? score}.`) + (news.length ? '<br>' + news.join('<br>') : ''), daily);
  }
}

const offline = `${casper('shy', 90)}<p class="card">The council can't be reached right now, so shared scores can't load. Check your connection and try again.</p>`;

async function board(filter = '', banner = '', rematch = null) {
  show(`${casper('thinking')}<p>Reading the scrolls…</p>`); const v = view;
  let d; try { d = await call('/api/leaderboard?house=' + filter); } catch { if (v === view) show(offline + '<button data-a="h">Home</button>', { h: back }); return; }
  if (v !== view) return;
  const total = d.houses.reduce((t, x) => t + x.points, 0) || 1;
  show(`${banner ? `<p class="card win-banner">${banner}</p>` : ''}${rematch !== null ? '<button class="play" data-a="r"><span class="tri">⚔️</span> Rematch</button>' : ''}<div class="row">${casper('wink', 70)}<h2>House rivalry — ${monthLabel(d.season)}</h2></div>
  <div class="meter">${d.houses.map(x => `<i style="${style(x.house)};width:${x.points / total * 100}%"></i>`).join('')}</div>
  <div class="card"><table>${Object.keys(H).map(k => [k, d.houses.find(x => x.house === k)?.points || 0]).sort((a, b) => b[1] - a[1]).map(([k, p]) => `<tr><td>${H[k][3]} ${H[k][0]}</td><td>${p}</td></tr>`).join('')}</table></div>
  <div class="row"><button class="${filter ? 'alt' : ''}" data-a="f" data-v="">All</button>${Object.keys(H).map(k => `<button class="${filter === k ? '' : 'alt'}" data-a="f" data-v="${k}" aria-label="${H[k][0]}">${H[k][3]}</button>`).join('')}</div>
  <div class="card"><table><tr><th>#</th><th>Player</th><th>Top score</th></tr>${d.players.map((p, i) => `<tr class="${p.me ? 'mine' : ''}"><td>${i + 1}</td><td>${H[p.house][3]} ${honor(p)}</td><td>${p.points}</td></tr>`).join('') || '<tr><td colspan=3>No scores yet this month. Be the first!</td></tr>'}</table></div>
  ${d.archive.length ? `<div class="card"><h3>Past seasons</h3><table>${d.archive.map(x => `<tr><td>${x.season}</td><td>${H[x.house][0]}</td><td>${x.points}</td></tr>`).join('')}</table></div>` : ''}
  <div class="row"><button data-a="w">🏆 Trophy cabinet</button><button class="alt" data-a="h">Home</button></div>`, { f: k => board(k), w: () => winners(), h: back, r: () => game({ daily: !!rematch }) });
}

// Winners' stage: No. 1 in the centre, No. 2 on the left, No. 3 on the right.
function podium(list) {
  if (!list.length) return '<p class="muted">No winner yet.</p>';
  const step = (p, i) => p ? `<div class="step s${i + 1} ${p.me ? 'mine' : ''}" style="${style(p.house)}"><span class="medal">${['🥇', '🥈', '🥉'][i]}</span><b class="pname">${honor(p)}</b>
    <small class="phouse">${H[p.house][3]} House ${H[p.house][0]}</small><div class="block"><span>${i + 1}</span><em>${p.points} pts</em></div></div>` : `<div class="step s${i + 1} empty"><div class="block"><span>${i + 1}</span></div></div>`;
  return `<div class="stage">${step(list[1], 1)}${step(list[0], 0)}${step(list[2], 2)}</div>`;
}
function periodCard(label, p) {
  return `<div class="card"><h3>${label} — overall</h3>${podium(p.overall)}
  <div class="house-wins">${Object.keys(H).map(h => `<div style="${style(h)}"><b>${H[h][3]} ${H[h][0]}</b>${p.houses[h].length ? p.houses[h].map((x, i) => `<p>${i + 1}. ${honor(x)} <small>${x.points}</small></p>`).join('') : '<p class="muted">—</p>'}</div>`).join('')}</div></div>`;
}

async function winners(tab = 'week') {
  show(`${casper('thinking')}<p>Summoning the winners…</p>`); const v = view;
  let d; try { d = await call('/api/winners'); } catch { if (v === view) show(offline + '<button data-a="h">Home</button>', { h: back }); return; }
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
  show(`<h1>🏆 Trophy Cabinet</h1>${champ}<div class="row tabs">${Object.entries(tabs).map(([k, [n]]) => `<button class="${k === tab ? '' : 'alt'}" data-a="t" data-v="${k}">${n}</button>`).join('')}</div>
  ${tabs[tab][1]()}<p class="muted">Top 2 in each house this month are called Abang or Kakak. The top player overall is Abang Besar or Kakak Besar.</p>
  <div class="row"><button class="alt" data-a="rec">🕯️ Recent scores</button><button data-a="h">Home</button></div>`,
  { t: k => winners(k), rec: recent, h: back,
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
  let d; try { d = await call('/api/recent'); } catch { if (v === view) show(offline + '<button data-a="h">Home</button>', { h: back }); return; }
  if (v !== view) return;
  show(`<h2>🕯️ Recent scores</h2><p class="muted">The latest matches from every player.</p>
  <div class="card"><table><tr><th>Player</th><th>Result</th><th>Pts</th><th>Date</th></tr>${d.matches.map(x => `<tr class="${x.me ? 'mine' : ''}"><td>${H[x.house][3]} ${honor(x)}</td><td>${{ win: 'Won', loss: 'Lost', draw: 'Draw' }[x.result]}${x.daily ? ' 📅' : ''}</td><td>${x.score}</td><td>${when(x.date)}</td></tr>`).join('') || '<tr><td colspan=4>No matches yet.</td></tr>'}</table></div>
  <div class="row"><button class="alt" data-a="w">🏆 Trophy cabinet</button><button data-a="h">Home</button></div>`, { w: () => winners(), h: back });
}

async function profile() {
  show(`<p>Loading…</p>`); const v = view;
  let p = save, hist = save.history, title = '';
  try { const d = await call('/api/me'); p = { wins: d.profile.wins, best: d.profile.best_score, matches: d.profile.matches }; hist = d.history; title = d.title; } catch {}
  if (v !== view) return;
  show(`${casper('happy', 80)}<h2>${H[save.house][3]} ${title ? `<em class="title">${title}</em> ` : ''}${esc(save.name)}</h2>
  <div class="card">Wins ${Math.max(p.wins, save.wins)} • Best ${p.best} • Matches ${p.matches}<br>🔥 Streak ${save.streak} • ⭐ Best streak ${save.bestStreak}</div>
  <div class="card"><table><tr><th>Date</th><th>Result</th><th>Pts</th><th>Captured</th></tr>${hist.map(x => `<tr><td>${x.date.slice(0, 10)}</td><td>${x.result} vs ${esc(x.opponent)}</td><td>${x.score ?? ''}</td><td>${x.captured}</td></tr>`).join('') || '<tr><td colspan=4>No matches yet.</td></tr>'}</table></div>
  <div class="row"><button class="alt" data-a="t">🎨 Board themes</button><button class="alt" data-a="e">Edit name / Abang or Kakak</button><button data-a="h">Home</button></div>`, { t: () => settings(profile), e: nameEntry, h: home });
}
splash();
