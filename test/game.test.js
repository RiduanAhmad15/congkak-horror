import test from 'node:test'; import assert from 'node:assert';
import * as E from '../public/engine.js';
test('setup', () => { const s = E.newGame('a'); assert.deepEqual(s.board, [7,7,7,7,7,0,7,7,7,7,7,0]); assert(s.magic[0] < 5 && s.magic[1] > 5); assert.equal(new Set(s.magic).size, 3); assert.deepEqual([...s.mult].sort(), [2,2,3]); });
test('extra turn', () => { const { state, ev } = E.move(Object.assign(E.newGame('a'), { board: [7,7,3,7,7,0,7,7,7,7,7,0] }), 2); assert(ev.again); assert.equal(state.turn, 0); });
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
