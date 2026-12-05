import test from 'node:test'; import assert from 'node:assert';
import * as E from '../public/engine.js';
test('setup', () => { const s = E.newGame('a'); assert.deepEqual(s.board, [5,5,5,5,5,0,5,5,5,5,5,0]); assert(s.magic[0] < 5 && s.magic[1] > 5); assert.equal(new Set(s.magic).size, 4); assert.deepEqual([...s.mult].sort(), [2,2,3,5]); assert.equal(s.found.length, 4); });
test('extra turn', () => { const { state, ev } = E.move(Object.assign(E.newGame('a'), { board: [5,5,3,5,5,0,5,5,5,5,5,0] }), 2); assert(ev.again); assert.equal(state.turn, 0); });
test('capture', () => { const s = E.newGame('a'); s.magic = [4, 10]; s.mult = [2, 2]; s.board = [1,0,5,5,5,0,5,5,5,4,5,0]; const r = E.move(s, 0); assert.equal(r.ev.capture, 5); assert.equal(r.state.board[5], 5); });
test('empty magic gives 2', () => { const s = E.newGame('a'); s.magic = [1, 10]; s.mult = [2, 2]; s.board = [1,0,5,5,5,0,5,5,5,0,5,0]; assert.equal(E.move(s, 0).ev.bonus, 2); });
test('magic bonus capped', () => { const s = E.newGame('a'); s.magic = [1, 10]; s.mult = [2, 2]; s.board = [1,9,5,5,5,0,5,5,5,5,5,0]; const { ev } = E.move(s, 0); assert.equal(ev.capture, 10); assert.equal(ev.bonus, 6); });
test('500 matches finish and replay identically', () => {
  let max = 0, wins = 0;
  for (let g = 0; g < 500; g++) { const daily = g % 2 === 1, r = E.rng('x' + g), moves = []; let s = E.newGame('m' + g, daily);
    while (!s.over) { const l = E.legal(s), m = l[Math.floor(r() * l.length)]; moves.push(m); s = E.runAI(E.move(s, m).state); assert(moves.length < 300); }
    assert.deepEqual(E.replay('m' + g, daily, moves).board, s.board); max = Math.max(max, s.turns); wins += s.board[5] > s.board[11]; }
  console.log('max turns', max, 'random-player wins', wins);
});
test('forged and names', () => { assert.throws(() => E.replay('a', false, [0])); assert.throws(() => E.replay('a', false, [7])); assert(E.checkName('a').error); assert(E.checkName('b4b1').error); assert.equal(E.checkName(' Riduan ').name, 'Riduan'); });
test('weeks start Monday SGT', () => { assert.equal(E.weekOf(new Date('2026-12-06T15:59:00Z')), '2026-11-30'); assert.equal(E.weekOf(new Date('2026-12-06T16:00:00Z')), '2026-12-07'); assert.equal(E.seasonOf(new Date('2026-11-30T16:30:00Z')), '2026-12'); });
test('tripler', () => { const s = E.newGame('a'); s.magic = [1, 10, 8]; s.mult = [3, 2, 2]; s.found = [false, false, false]; s.board = [1,9,5,5,5,0,5,5,5,5,5,0]; const { ev } = E.move(s, 0); assert.equal(ev.mult, 3); assert.equal(ev.capture, 10); assert.equal(ev.bonus, 12); });
test('quintupler', () => { const s = E.newGame('a'); s.magic = [1, 10, 8, 7]; s.mult = [5, 2, 2, 3]; s.found = [false, false, false, false]; s.board = [1,0,5,5,5,0,5,5,5,5,5,0]; const { ev } = E.move(s, 0); assert.equal(ev.mult, 5); assert.equal(ev.capture, 6); assert.equal(ev.bonus, 5 + 6 * 4); });
test('ghost bonus when far behind', () => { const s = E.newGame('a'); s.magic = []; s.mult = []; s.found = []; s.board = [1,0,5,5,5,0,5,5,5,4,5,9]; const { ev, state } = E.move(s, 0); assert.equal(ev.capture, 5); assert.equal(ev.ghost, 3); assert.equal(state.board[5], 8); });
test('no ghost when close', () => { const s = E.newGame('a'); s.magic = []; s.mult = []; s.found = []; s.board = [1,0,5,5,5,2,5,5,5,4,5,9]; assert.equal(E.move(s, 0).ev.ghost, 0); });
test('levels replay', () => { for (const L of [0, 1, 2]) { const seed = `L${L}-abc`, r = E.rng('q' + L), moves = []; let s = E.newGame(seed); while (!s.over) { const l = E.legal(s); const m = l[Math.floor(r() * l.length)]; moves.push(m); s = E.runAI(E.move(s, m).state, L); } assert.deepEqual(E.replay(seed, false, moves).board, s.board); } assert.equal(E.levelOf('L2-x'), 2); assert.equal(E.levelOf('uuid'), 1); });
test('practice and preview', () => { const s = E.practiceGame(); const p = E.preview(s, 2); assert(p.again); assert.equal(p.land, 5); const h = E.newGame('a'); const q = E.preview(h, 0); assert.equal(q.magic, false); });
test('themes', () => {
  const w = E.newGame('L1-Twinter-x'); assert.equal(w.board[0], 6); assert.equal(w.board[6], 6);
  const f = E.newGame('L1-Tfirefly-x'); assert.deepEqual([...f.mult].sort(), [2,2,2,2,3,5]); assert.equal(new Set(f.magic).size, 6);
  const g = E.newGame('L1-Tgolden-x'); assert.deepEqual([...g.mult].sort((a,b)=>a-b), [2,2,3,7]);
  const k = E.newGame('L2-Tkeris-x'); assert.equal(k.board[0], 6); assert.deepEqual([...k.mult].sort((a,b)=>a-b), [2,2,3,5,7]);
  const b = E.newGame('L1-Tblood-x'); assert.equal(b.board[3], 6); assert.deepEqual([...b.mult].sort((a,b)=>a-b), [2,2,3,5,8]);
  const m = E.newGame('L1-Twindmill-x'); assert.equal(m.board[3], 7); assert.deepEqual([...m.mult].sort((a,b)=>a-b), [2,2,3,5,9]);
  const bt = E.newGame('L1-Tbatik-x'); bt.board = [0,0,0,0,0,30,0,0,0,0,0,10]; assert.equal(E.points(bt), 60);
  const wd = E.newGame('L1-x'); wd.board = [0,0,0,0,0,30,0,0,0,0,0,10]; assert.equal(E.points(wd), 50);
  assert.equal(E.newGame('daily-2026-12-05', true).winBonus, 20); assert.equal(E.themeOf('L1-Tnope-x'), 'wood'); assert.equal(E.levelOf('L2-Twinter-x'), 2);
  for (const th of Object.keys(E.RULES)) { const seed = `L1-T${th}-z`, r = E.rng(th), mv = []; let s = E.newGame(seed);
    while (!s.over) { const l = E.legal(s), x = l[Math.floor(r() * l.length)]; mv.push(x); s = E.runAI(E.move(s, x).state, 1); }
    assert.deepEqual(E.replay(seed, false, mv).board, s.board); }
});
