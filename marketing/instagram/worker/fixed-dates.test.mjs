import {test} from 'node:test';
import assert from 'node:assert/strict';
import {pickPost} from './fixed-dates.mjs';

const q = ids => ids.map(id => ({id}));
const fixed = {natal: '2026-12-25', reveillon: '2026-12-31', ano: '2027-01-01'};

test('undated posts keep queue order and skip a fixed post before its day', () => {
  const r = pickPost(q(['natal', 'a', 'b']), new Set(), '2026-12-24', fixed);
  assert.equal(r.post.id, 'a');
  assert.deepEqual(r.waiting.map(p => p.id), ['natal']);
});

test('a fixed post goes out on its day ahead of reels and of the queue', () => {
  const r = pickPost(q(['reel', 'a', 'natal']), new Set(), '2026-12-25', fixed);
  assert.equal(r.post.id, 'natal');
});

test('a fixed post whose day passed is never picked and is reported', () => {
  const r = pickPost(q(['natal', 'a']), new Set(), '2026-12-26', fixed);
  assert.equal(r.post.id, 'a');
  assert.deepEqual(r.missed.map(p => p.id), ['natal']);
});

test('only fixed posts left before their day: nothing is published', () => {
  const r = pickPost(q(['a', 'reveillon', 'ano']), new Set(['a']), '2026-12-30', fixed);
  assert.equal(r.post, null);
  assert.deepEqual(r.waiting.map(p => p.id), ['reveillon', 'ano']);
});

test('without fixed dates it is the first unpublished post, as before', () => {
  const r = pickPost(q(['a', 'b', 'c']), new Set(['a']), '2026-12-12');
  assert.equal(r.post.id, 'b');
});
