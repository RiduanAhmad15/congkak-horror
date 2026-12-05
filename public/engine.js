// Shared rules: used by the browser AND by the server to replay matches.
export const HOLES = 5, SEEDS = 5, STORE = [5, 11];
export const VERSION = '3.2.1';
// Seasons are calendar months and weeks start on Monday, both in SGT/MYT.
const sgt = d => new Date(d.getTime() + 8 * 36e5);
export const seasonOf = (d = new Date()) => sgt(d).toISOString().slice(0, 7);
export function weekOf(d = new Date()) { const t = sgt(d); t.setUTCDate(t.getUTCDate() - (t.getUTCDay() + 6) % 7); return t.toISOString().slice(0, 10); }
export const side = i => (i < 6 ? 0 : 1);
export const pits = p => [0,1,2,3,4].map(k => k + p * 6);

export function rng(seed) {
  let a = 2166136261;
  for (const c of String(seed)) a = Math.imul(a ^ c.charCodeAt(0), 16777619);
  return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

// Board themes change the rules a little. Each unlocks at a number of verified wins.
// extra: seeds added to every hole; mult: Aisha's magic multipliers; win: bonus points for winning.
export const RULES = {
  wood: { wins: 0 }, haunted: { wins: 3 }, winter: { wins: 5, extra: 1 }, batik: { wins: 7, win: 30 },
  firefly: { wins: 10, mult: [2, 2, 3, 5, 2, 2] }, golden: { wins: 15, mult: [2, 2, 3, 7] },
  keris: { wins: 25, extra: 1, mult: [2, 2, 3, 5, 7] }, blood: { wins: 35, extra: 1, mult: [2, 2, 3, 5, 8] },
  windmill: { wins: 50, extra: 2, mult: [2, 2, 3, 5, 9] }
};
// The theme travels inside the match seed ("L1-Twinter-…") so the server replays the same rules. Daily boards use classic rules.
export const themeOf = seed => { const m = /^L[0-2]-T([a-z]+)-/.exec(String(seed)); return m && RULES[m[1]] ? m[1] : 'wood'; };
export function newGame(seed, daily = false) {
  const r = rng(seed), rule = daily ? RULES.wood : RULES[themeOf(seed)];
  let row = Array(HOLES).fill(SEEDS + (rule.extra || 0));
  if (daily) { row = Array(HOLES).fill(1); for (let n = 0; n < HOLES * (SEEDS - 1); n++) row[Math.floor(r() * HOLES)]++; }
  // Princess Aisha hides four bonus holes: one on each side plus two anywhere else.
  // Two are doublers (x2), one a tripler (x3) and one a quintupler (x5), in a random order.
  const magic = [Math.floor(r() * HOLES), 6 + Math.floor(r() * HOLES)];
  const mult = [...(rule.mult || [2, 2, 3, 5])];
  for (let k = 0; k < mult.length - 2; k++) { const rest = [...pits(0), ...pits(1)].filter(i => !magic.includes(i)); magic.push(rest[Math.floor(r() * rest.length)]); }
  for (let k = mult.length - 1; k > 0; k--) { const j = Math.floor(r() * (k + 1)); [mult[k], mult[j]] = [mult[j], mult[k]]; }
  return { board: [...row, 0, ...row, 0], magic, mult, found: magic.map(() => false), turn: 0, over: false, captured: [0, 0], hits: [0, 0], turns: 0, winBonus: rule.win || 20 };
}
// Learn to play: 5 holes with 3 seeds each and no magic holes.
export const practiceGame = () => ({ board: [3,3,3,3,3,0,3,3,3,3,3,0], magic: [], mult: [], found: [], turn: 0, over: false, captured: [0, 0], hits: [0, 0], turns: 0, practice: true });
// How strong Casper plays is part of the match seed ("L0-…" easy, "L1-…" normal, "L2-…" strong), so the server replays the same opponent.
export const levelOf = seed => { const m = /^L([0-2])-/.exec(String(seed)); return m ? +m[1] : 1; };
export const GHOST_GAP = 8, GHOST = 3;

export const legal = s => s.over ? [] : pits(s.turn).filter(i => s.board[i] > 0);

export function move(state, from) {
  if (!legal(state).includes(from)) throw new Error('illegal move');
  const s = structuredClone(state), b = s.board, me = s.turn, ev = { path: [], capture: 0, bonus: 0, ghost: 0, magic: null, mult: 1, again: false };
  const behind = b[STORE[1 - me]] - b[STORE[me]];
  let n = b[from], i = from; b[from] = 0;
  while (n) { i = (i + 1) % 12; if (i === STORE[1 - me]) continue; b[i]++; n--; ev.path.push(i); }
  const wasEmpty = b[i] === 1, m = s.magic.indexOf(i);
  if (i === STORE[me]) ev.again = true;
  else if (i !== STORE[1 - me]) {
    const x = m >= 0 ? (s.mult?.[m] ?? 2) : 1;
    if (m >= 0) { s.found[m] = true; s.hits[me]++; ev.magic = i; ev.mult = x; }
    if (wasEmpty && side(i) === me && b[10 - i] > 0) {
      ev.capture = b[10 - i] + b[i]; b[10 - i] = 0; b[i] = 0;
    } else if (m >= 0 && !wasEmpty) { ev.capture = b[i]; b[i] = 0; }
    // A doubler adds the capture again (up to 6); a tripler adds it twice (up to 12).
    if (m >= 0) ev.bonus = (wasEmpty ? x : 0) + (ev.capture && (!wasEmpty || side(i) === me) ? Math.min(ev.capture, 6) * (x - 1) : 0);
    // Ghost bonus: a capture made while far behind summons 3 extra spirit seeds.
    if (ev.capture && behind >= GHOST_GAP) ev.ghost = GHOST;
    b[STORE[me]] += ev.capture + ev.bonus + ev.ghost; s.captured[me] += ev.capture;
  }
  s.turns++;
  if (!ev.again) s.turn = 1 - me;
  if ([0, 1].some(p => pits(p).every(k => !b[k]))) {
    for (const p of [0, 1]) for (const k of pits(p)) { b[STORE[p]] += b[k]; b[k] = 0; }
    s.over = true;
  }
  return { state: s, ev };
}

// Deterministic opponent. It cannot see a magic hole nobody has landed on.
// Level 0 is playful, 1 is the classic Spirit, 2 also looks at your best reply.
const gain = (s, i, me) => { const { state, ev } = move(s, i); return { state, v: (state.board[STORE[me]] - s.board[STORE[me]]) * 3 + (ev.again ? 5 : 0) }; };
export function aiMove(s, level = 1) {
  const me = s.turn, view = { ...s, magic: s.magic.map((m, k) => (s.found[k] ? m : -1)) };
  let best = null, top = -Infinity;
  for (const i of legal(s)) {
    const { state, v: base } = gain(view, i, me), noise = rng(s.board.join() + i)() * (level === 0 ? 14 : 4);
    let v = base + noise;
    if (level === 2 && !state.over && state.turn !== me) v -= Math.max(0, ...legal(state).map(j => gain(state, j, 1 - me).v)) * .7;
    if (v > top) { top = v; best = i; }
  }
  return best;
}

export function runAI(s, level = 1) { while (!s.over && s.turn === 1) s = move(s, aiMove(s, level)).state; return s; }
export function replay(seed, daily, moves) {
  let s = newGame(seed, daily); const level = daily ? 1 : levelOf(seed);
  for (const m of moves) { if (s.turn !== 0) throw new Error('out of turn'); s = runAI(move(s, m).state, level); }
  if (!s.over) throw new Error('match not finished');
  return s;
}
// What a move would do, judged only from what the player can see (unfound magic stays hidden).
export function preview(s, i) {
  const view = { ...s, magic: s.magic.map((m, k) => (s.found[k] ? m : -1)) }, { ev } = move(view, i);
  return { land: ev.path.at(-1), again: ev.again, capture: ev.capture, magic: ev.magic !== null, ghost: ev.ghost };
}
export const points = s => s.board[5] + (s.board[5] > s.board[11] ? (s.winBonus || 20) : 0);

const BAD = ['fuck','shit','bitch','cunt','dick','pussy','nigg','faggot','rape','porn','babi','pukimak','puki','lancau','kimak','sial','bodoh','pantat'];
export function checkName(raw) {
  const name = String(raw ?? '').trim().replace(/\s+/g, ' ');
  if (name.length < 2 || name.length > 16) return { error: 'Use 2 to 16 characters.' };
  if (!/^[\p{L}\p{N} _.-]+$/u.test(name)) return { error: 'Letters, numbers, spaces, _ . - only.' };
  const flat = name.toLowerCase().replace(/[013457]/g, c => ({0:'o',1:'i',3:'e',4:'a',5:'s',7:'t'}[c])).replace(/[^a-z]/g, '');
  if (BAD.some(w => flat.includes(w))) return { error: 'The council asks for a kinder name.' };
  return { name };
}
