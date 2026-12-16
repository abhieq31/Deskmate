import { test } from 'node:test';
import assert from 'node:assert/strict';
import { deskSummary, standings } from '../src/office.ts';

test('office table counts wins, draws and losses per person', () => {
  const t = standings([
    { white: 'Asha', black: 'Ben', result: '1-0' },
    { white: 'ben ', black: 'asha', result: '1/2-1/2' },
    { white: 'Ben', black: 'Chen', result: '0-1' },
    { white: 'Asha', black: 'White', result: '0-1' }, // placeholder name: only Asha counts
    { white: 'Asha', black: 'Ben', result: null }, // unfinished: ignored
  ]);
  assert.deepEqual(t.map((r) => [r.name, r.played, r.won, r.drawn, r.lost, r.score]), [
    ['Asha', 3, 1, 1, 1, 1.5],
    ['Chen', 1, 1, 0, 0, 1],
    ['Ben', 3, 0, 1, 2, 0.5],
  ]);
});

test('a desk run counts local days, and a gap ends it', () => {
  const now = new Date(2026, 11, 16, 21, 0, 0).getTime();
  const day = (n: number, hour = 21) => new Date(2026, 11, n, hour, 0, 0).getTime();
  const games = [14, 15, 16].map((n) => ({ result: '1-0', endedAt: day(n) }));
  assert.equal(deskSummary(games, now), '3 games on this desk · 3-day run. The board keeps every one.');
  assert.equal(deskSummary([{ result: '1-0', endedAt: day(16) }], now), '1 game on this desk. The board keeps every one.');
  assert.equal(
    deskSummary([{ result: '1-0', endedAt: day(10) }, { result: '0-1', endedAt: day(16) }], now),
    '2 games on this desk. The board keeps every one.',
  );
  assert.equal(deskSummary([{ result: null, startedAt: day(16) }], now), '');
});
