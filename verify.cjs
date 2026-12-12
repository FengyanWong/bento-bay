'use strict';

// Run with node verify.cjs. Uses only the Node standard library.
const test = require('node:test');
const assert = require('node:assert/strict');
const game = require('./dist/engine.js');
require('./dist/food.js');
require('./dist/guests.js');

function fill(state, food = game.current(state).food) {
  for (const item of food) game.pack(state, item);
}

function checkLocked(state) {
  const before = structuredClone(state);
  game.select(state, 1);
  game.pack(state, 7);
  game.undo(state);
  game.serve(state);
  game.next(state);
  game.tick(state, game.limit);
  assert.deepEqual(state, before);
}

test('each ingredient and each guest expression has its own inline SVG', () => {
  assert.equal(globalThis.Bento, game);
  const { icon } = globalThis.BentoFood;
  const { portrait } = globalThis.BentoGuests;
  assert.equal(game.menu.length, 8);
  assert.equal(game.customers.length, 6);
  const drawings = [
    ...game.menu.map(([id]) => icon(id)),
    ...game.customers.flatMap((_, guest) => [portrait(guest), portrait(guest, true)])
  ];
  assert.equal(new Set(drawings).size, drawings.length);
  for (const svg of drawings) {
    assert.match(svg, /^<svg\b[^>]*viewBox="0 0 \d+ \d+"[^>]*>[\s\S]*<path\b[\s\S]*<\/svg>$/);
    assert.doesNotMatch(svg, /undefined|NaN|Infinity|\sid=|<script\b|\bhref=/);
  }
});

test('the welcome lunch starts with Mochi and the first four ingredients', () => {
  const state = game.create('welcome');
  const { guest, food } = game.current(state);
  assert.equal(game.customers[guest], 'Mochi');
  assert.deepEqual(food.map(i => game.menu[i][0]), ['rice', 'salmon', 'egg', 'peas']);
  assert.equal(game.score(state), 0);
  assert.equal(state.phase, 'pack');
  assert.equal(state.started, false);
});

test('seeded shifts replay all eight tickets with increasing difficulty', () => {
  assert.equal(game.size, 8);
  const sequences = new Set();
  for (const seed of ['welcome', '2026-12-12', ...Array.from({ length: 64 }, (_, i) => i)]) {
    const tickets = game.orders(seed);
    assert.deepEqual(game.orders(seed), tickets);
    sequences.add(JSON.stringify(tickets));
    assert.equal(tickets.length, 8);
    assert.equal(new Set(tickets.slice(0, 6).map(t => t.guest)).size, 6);
    const state = game.create(seed);
    for (const [i, ticket] of tickets.entries()) {
      const { guest, food } = ticket;
      assert.ok(game.customers[guest]);
      assert.notEqual(guest, tickets[i - 1]?.guest);
      assert.equal(food.length, i < 3 ? 4 : 6);
      assert.equal(new Set(food).size, food.length - Number(i >= 5));
      assert.ok(food.every(id => Number.isInteger(id) && game.menu[id]));
      assert.deepEqual(game.current(state), ticket);
      assert.deepEqual(state.box, Array(food.length).fill(null));
      assert.equal(state.slot, 0);
      assert.deepEqual(state.history, []);
      fill(state);
      assert.equal(game.serve(state), true);
      assert.equal(state.phase, i === 7 ? 'complete' : 'served');
      assert.deepEqual(game.current(state), ticket);
      assert.deepEqual(state.results[i], { guest, tip: true });
      game.serve(state);
      assert.equal(game.score(state), 125 * (i + 1));
      if (i < 7) game.next(state);
    }
    checkLocked(state);
  }
  assert.ok(sequences.size > 1);
});

test('a wrong arrangement focuses each mismatch and costs just this tip', () => {
  const state = game.create('welcome');
  fill(state, [0, 2, 1, 3]);
  for (const slot of [1, 2]) {
    assert.equal(game.serve(state), false);
    assert.equal(state.slot, slot);
    assert.equal(game.score(state), 0);
    game.pack(state, slot);
  }
  assert.equal(game.serve(state), true);
  assert.equal(game.score(state), 100);
  game.next(state);
  assert.equal(state.corrected, false);
  fill(state);
  game.serve(state);
  assert.equal(game.score(state), 225);
});

test('selection, replacement and undo restore both position and food', () => {
  const state = game.create('welcome');
  game.select(state, 2);
  game.pack(state, 2);
  assert.equal(state.slot, 0);
  game.select(state, 2);
  game.pack(state, 2);
  assert.equal(state.history.length, 1);
  game.pack(state, 6);
  assert.equal(state.corrected, true);
  game.undo(state);
  assert.equal(state.slot, 2);
  assert.deepEqual(state.box, [null, null, 2, null]);
  game.undo(state);
  assert.deepEqual(state.box, [null, null, null, null]);
  game.select(state, 0);
  fill(state);
  game.serve(state);
  assert.equal(game.score(state), 100);
  game.tick(state, 999);
  assert.equal(state.remaining, game.limit);
});

test('rush waits for a valid placement, then runs through the served screen', () => {
  const state = game.create('welcome', true);
  assert.equal(game.limit, 90);
  for (const bad of [-1, 8, 0.5, '2', NaN]) {
    game.select(state, bad);
    game.pack(state, bad);
  }
  game.undo(state);
  game.serve(state);
  game.tick(state, 100);
  assert.deepEqual(state, game.create('welcome', true));
  game.pack(state, 0);
  game.serve(state);
  assert.equal(state.phase, 'pack');
  for (const bad of [0, -1, NaN, Infinity]) game.tick(state, bad);
  game.tick(state, 1.5);
  assert.equal(state.remaining, 88.5);
  fill(state, [1, 2, 3]);
  game.serve(state);
  const served = structuredClone(state);
  game.undo(state);
  game.select(state, 0);
  game.pack(state, 4);
  game.serve(state);
  assert.deepEqual(state, served);
  game.tick(state, 2);
  assert.equal(state.phase, 'served');
  game.next(state);
  assert.equal(state.remaining, 86.5);
  const ticket = game.current(state);
  game.tick(state, 100);
  assert.equal(state.phase, 'timeout');
  assert.equal(state.remaining, 0);
  assert.deepEqual(game.current(state), ticket);
  assert.equal(game.score(state), 125);
  checkLocked(state);
});

test('a rush can end on the first lunch without awarding points', () => {
  const state = game.create('welcome', true);
  const ticket = game.current(state);
  game.pack(state, 0);
  game.undo(state);
  game.tick(state, game.limit);
  assert.equal(state.phase, 'timeout');
  assert.deepEqual(game.current(state), ticket);
  assert.equal(game.score(state), 0);
  checkLocked(state);
});

test('timeout between lunches keeps the ticket that was just served', () => {
  const state = game.create('welcome', true);
  const ticket = game.current(state);
  fill(state);
  game.serve(state);
  game.tick(state, game.limit);
  assert.equal(state.phase, 'timeout');
  assert.deepEqual(game.current(state), ticket);
  assert.equal(game.score(state), 125);
  checkLocked(state);
});

test('a completed rush stays complete when the clock would have expired', () => {
  const state = game.create('rush', true);
  for (let i = 0; i < game.size; i++) {
    fill(state);
    game.tick(state, 10);
    assert.equal(game.serve(state), true);
    game.next(state);
  }
  assert.equal(state.remaining, 10);
  assert.equal(state.phase, 'complete');
  assert.equal(game.score(state), 1000);
  checkLocked(state);
});
