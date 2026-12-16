import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cueFor } from '../src/sound.ts';

test('a ply picks one sound, and check wins', () => {
  assert.equal(cueFor('Nf3', null), 'move');
  assert.equal(cueFor('exd5', 'p'), 'capture');
  assert.equal(cueFor('O-O', null), 'castle');
  assert.equal(cueFor('O-O-O', null), 'castle');
  assert.equal(cueFor('Qh4+', null), 'check');
  assert.equal(cueFor('Qxf7+', 'p'), 'check');
  assert.equal(cueFor('Qh4#', null), 'check');
});
