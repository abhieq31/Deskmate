import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Game, fenPieces } from '../src/game.ts';

const at = (fen: string) => {
  const g = new Game();
  g.chess.load(fen);
  return g;
};

test('kingside and queenside castling move the rook next to the king', () => {
  const g = at('r3k2r/8/8/8/8/8/8/R3K2R w KQkq - 0 1');
  assert.equal(g.move('e1', 'g1').san, 'O-O');
  assert.equal(fenPieces(g.chess.fen()).get('f1'), 'wR');
  assert.equal(g.move('e8', 'c8').san, 'O-O-O');
  assert.equal(fenPieces(g.chess.fen()).get('d8'), 'bR');
});

test('no castling out of check, through check, or into check', () => {
  assert.equal(at('4r2k/8/8/8/8/8/8/4K2R w K - 0 1').move('e1', 'g1'), null);
  assert.equal(at('5r1k/8/8/8/8/8/8/4K2R w K - 0 1').move('e1', 'g1'), null);
  assert.equal(at('6rk/8/8/8/8/8/8/4K2R w K - 0 1').move('e1', 'g1'), null);
});

test('once the king has moved, castling is gone', () => {
  const g = at('r3k2r/8/8/8/8/8/8/R3K2R w KQkq - 0 1');
  g.move('e1', 'e2');
  g.move('e8', 'e7');
  g.move('e2', 'e1');
  g.move('e7', 'e8');
  assert.equal(g.move('e1', 'g1'), null);
});

test('en passant works on the next move only, and removes the pawn', () => {
  const g = new Game();
  for (const [f, t] of [['e2', 'e4'], ['a7', 'a6'], ['e4', 'e5'], ['d7', 'd5']]) assert.ok(g.move(f, t));
  assert.ok(g.dests().get('e5').includes('d6'));
  const missed = new Game({ moves: ['e4', 'a6', 'e5', 'd5', 'a3', 'h6'] });
  assert.equal(missed.turn, 'w');
  assert.ok(!missed.dests().get('e5')?.includes('d6'));
  const took = new Game();
  for (const [f, t] of [['e2', 'e4'], ['a7', 'a6'], ['e4', 'e5'], ['d7', 'd5']]) took.move(f, t);
  const ply = took.move('e5', 'd6');
  assert.equal(ply.san, 'exd6');
  assert.equal(ply.captured, 'p');
  assert.equal(fenPieces(took.chess.fen()).has('d5'), false);
});

test('a pinned knight has no legal move', () => {
  const g = at('6k1/8/8/2b5/8/8/5N2/6K1 w - - 0 1');
  assert.equal(g.dests().has('f2'), false);
});

test('stalemate', () => {
  const g = at('k7/8/8/8/8/8/1Q6/7K w - - 0 1');
  assert.ok(g.move('b2', 'b6'));
  assert.equal(g.result, '1/2-1/2');
  assert.equal(g.termination, 'Stalemate');
});

test('insufficient material after the last piece is taken', () => {
  const knight = at('4k3/8/8/8/8/8/4n3/4K3 w - - 0 1');
  knight.move('e1', 'e2');
  assert.equal(knight.termination, 'Insufficient material');
  const bishop = at('4k3/8/8/8/8/8/4n3/4KB2 w - - 0 1');
  bishop.move('e1', 'e2');
  assert.equal(bishop.termination, 'Insufficient material');
});

test('threefold repetition', () => {
  const g = new Game();
  const dance = [['g1', 'f3'], ['g8', 'f6'], ['f3', 'g1'], ['f6', 'g8']];
  for (let i = 0; i < 2; i++) for (const [f, t] of dance) g.move(f, t);
  assert.equal(g.result, '1/2-1/2');
  assert.equal(g.termination, 'Threefold repetition');
});

test('fifty-move rule', () => {
  const g = at('4k3/8/8/8/8/8/8/4K2R w - - 99 80');
  g.move('h1', 'h2');
  assert.equal(g.result, '1/2-1/2');
  assert.equal(g.termination, 'Fifty-move rule');
});

test('a pawn can promote to any piece', () => {
  for (const [role, san] of [['q', 'bxa8=Q'], ['r', 'bxa8=R'], ['b', 'bxa8=B'], ['n', 'bxa8=N']] as const) {
    const g = new Game({ moves: ['a4', 'h5', 'a5', 'h4', 'a6', 'h3', 'axb7', 'hxg2'] });
    assert.equal(g.move('b7', 'a8', role).san, san);
  }
});
