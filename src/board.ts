// Interactive chessboard: rendering, click & drag moves, legal-move hints,
// last-move/check highlights, right-click arrows and an animated board flip.
import { fenPieces, isCaptureTarget, type Color } from './game.ts';

const FILES = 'abcdefgh';
const ROLE_NAMES: Record<string, string> = { K: 'king', Q: 'queen', R: 'rook', B: 'bishop', N: 'knight', P: 'pawn' };

const el = <K extends keyof HTMLElementTagNameMap>(tag: K, cls?: string, parent?: Element): HTMLElementTagNameMap[K] => {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (parent) parent.appendChild(e);
  return e;
};

const reflow = (e: HTMLElement) => void e.offsetWidth;

/** What the app tells the board: position, highlights and who may move where. */
export interface BoardState {
  fen: string;
  lastMove: [string, string] | null;
  check: string | null;
  dests: Map<string, string[]>;
  movable: Color | null;
}
interface Shape { from: string; to: string }
/**
 * A piece in hand. `pressed`: the button (or finger) is down. `held`: it was lifted with a tap and
 * now follows the pointer until the next press or release on a square it can go to. `retap`: the
 * current press started on the piece already in hand, so a plain tap puts it back.
 */
interface Drag {
  from: string; el: HTMLElement; x: number; y: number; rect: DOMRect; moved: boolean; wasSelected: boolean;
  over: string | null; px?: number; py?: number; raf?: number;
  pressed: boolean; held: boolean; retap: boolean;
}
type PointerLike = { clientX: number; clientY: number; pointerType?: string };

export class Board {
  root: HTMLElement;
  onMove: (from: string, to: string) => void;
  orientation: Color;
  state: BoardState;
  prefs: { showDests: boolean; coords: boolean; highlightLast: boolean; moveMethod: 'both' | 'drag' | 'click' };
  pieces: Map<string, { el: HTMLElement; code: string }>;
  selected: string | null;
  /** Square under the pointer when it is a piece this side can move. Shows its legal moves before a click. */
  hover: string | null;
  drag: Drag | null;
  shapes: Shape[];
  autoShapes: Shape[];
  drawing: { from: string } | null;
  inner: HTMLDivElement;
  squaresEl: HTMLDivElement;
  squareEls: HTMLDivElement[];
  piecesEl: HTMLDivElement;
  svg: SVGSVGElement;
  promoEl: HTMLDivElement;
  _sqByName: Map<string, HTMLDivElement>;

  constructor(root: HTMLElement, opts: { onMove: (from: string, to: string) => void }) {
    this.root = root;
    this.onMove = opts.onMove;
    this.orientation = 'w';
    this.state = { fen: '8/8/8/8/8/8/8/8', lastMove: null, check: null, dests: new Map(), movable: null };
    this.prefs = { showDests: true, coords: true, highlightLast: true, moveMethod: 'both' };
    this.pieces = new Map(); // square -> { el, code }
    this.selected = null;
    this.hover = null;
    this.drag = null;
    this.shapes = []; // { from, to } arrows drawn by the player, from === to is a circle
    this.autoShapes = []; // arrows the app draws (engine's best move)
    this.drawing = null;

    root.classList.add('board');
    this.inner = el('div', 'board-inner', root);
    this.squaresEl = el('div', 'squares', this.inner);
    this.squareEls = [];
    for (let i = 0; i < 64; i++) this.squareEls.push(el('div', 'sq', this.squaresEl));
    this.piecesEl = el('div', 'pieces', this.inner);
    this.svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    this.svg.setAttribute('class', 'arrows');
    this.svg.setAttribute('viewBox', '0 0 8 8');
    this.svg.innerHTML = `<defs><marker id="ah" orient="auto" markerWidth="4" markerHeight="8" refX="2.05" refY="2.01">
      <path d="M0,0 V4 L3,2 Z" fill="currentColor"/></marker>
      <marker id="ah-auto" orient="auto" markerWidth="4" markerHeight="8" refX="2.05" refY="2.01">
      <path d="M0,0 V4 L3,2 Z" fill="#121212" fill-opacity="0.62"/></marker></defs><g></g>`;
    this.inner.appendChild(this.svg);
    this.promoEl = el('div', 'promo hidden', root);

    root.addEventListener('pointerdown', (e) => this._down(e));
    window.addEventListener('pointermove', (e) => this._move(e));
    window.addEventListener('pointerup', (e) => this._up(e));
    document.addEventListener('pointerout', (e) => {
      if (!e.relatedTarget && this.hover) { this.hover = null; this._highlight(); }
    });
    window.addEventListener('pointercancel', () => this._cancelDrag());
    window.addEventListener('blur', () => this._cancelDrag());
    root.addEventListener('contextmenu', (e) => e.preventDefault());

    this._layoutSquares();
  }

  /* ---------- geometry ---------- */

  /** Visual (col,row) for a square under the current orientation. */
  _pos(sq: string): [number, number] {
    const f = FILES.indexOf(sq[0]), r = +sq[1] - 1;
    return this.orientation === 'w' ? [f, 7 - r] : [7 - f, r];
  }

  _squareAt(col: number, row: number): string {
    return this.orientation === 'w' ? FILES[col] + (8 - row) : FILES[7 - col] + (row + 1);
  }

  _eventSquare(e: { clientX: number; clientY: number }): string | null {
    const rect = this.inner.getBoundingClientRect();
    const col = Math.floor(((e.clientX - rect.left) / rect.width) * 8);
    const row = Math.floor(((e.clientY - rect.top) / rect.height) * 8);
    if (col < 0 || col > 7 || row < 0 || row > 7) return null;
    return this._squareAt(col, row);
  }

  _layoutSquares() {
    this.squareEls.forEach((s, i) => {
      const col = i % 8, row = Math.floor(i / 8);
      const sq = this._squareAt(col, row);
      s.dataset.sq = sq;
      s.classList.toggle('light', (col + row) % 2 === 0);
      s.classList.toggle('dark', (col + row) % 2 === 1);
      s.innerHTML = '';
      if (col === 0) el('span', 'coord rank', s).textContent = sq[1];
      if (row === 7) el('span', 'coord file', s).textContent = sq[0];
    });
    this._sqByName = new Map(this.squareEls.map((s) => [s.dataset.sq, s]));
  }

  _place(pieceEl: HTMLElement, sq: string) {
    const [c, r] = this._pos(sq);
    pieceEl.style.transform = `translate(${c * 100}%, ${r * 100}%)`;
  }

  /* ---------- public API ---------- */

  setPrefs(prefs: Partial<Board['prefs']>) {
    Object.assign(this.prefs, prefs);
    this.root.classList.toggle('no-coords', !this.prefs.coords);
    this._highlight();
  }

  /** Update position & highlights. Pieces that moved glide to their new square. */
  set(state: Partial<BoardState>) {
    const posChanged = state.fen !== this.state.fen;
    this.state = { ...this.state, ...state };
    if (posChanged) {
      this.shapes = [];
      this._renderShapes();
    }
    if (this.drag && (posChanged || !this.state.movable)) this._cancelDrag();
    if (this.selected && !(this.state.dests.get(this.selected) && this.state.movable)) this.selected = null;
    this._syncPieces();
    this._highlight();
  }

  setOrientation(color: Color) {
    if (color === this.orientation) return;
    this.root.classList.add('no-anim');
    this.orientation = color;
    this._layoutSquares();
    for (const [sq, p] of this.pieces) this._place(p.el, sq);
    this._renderShapes();
    this._highlight();
    reflow(this.root);
    this.root.classList.remove('no-anim');
  }

  /** Turn the board to the other side, instantly: no spin, no pieces sliding across. */
  flip() {
    this._cancelDrag();
    this.root.classList.add('no-anim');
    this.setOrientation(this.orientation === 'w' ? 'b' : 'w');
    reflow(this.root);
    this.root.classList.remove('no-anim');
  }

  /** Show the promotion picker over the target file; resolves to 'q'|'r'|'b'|'n' or null. */
  askPromotion(to: string, color: Color): Promise<string | null> {
    return new Promise((resolve) => {
      const [col, row] = this._pos(to);
      const fromTop = row === 0;
      this.promoEl.innerHTML = '';
      this.promoEl.classList.remove('hidden');
      const close = (v: string | null) => {
        this.promoEl.classList.add('hidden');
        this.promoEl.innerHTML = '';
        resolve(v);
      };
      ['q', 'n', 'r', 'b'].forEach((role, i) => {
        const b = el('button', 'promo-choice', this.promoEl);
        b.style.left = `${col * 12.5}%`;
        b.style.top = `${(fromTop ? i : 7 - i) * 12.5}%`;
        b.setAttribute('aria-label', `Promote to ${ROLE_NAMES[role.toUpperCase()]}`);
        el('span', `piece-img ${color}${role.toUpperCase()}`, b);
        b.addEventListener('pointerdown', (e) => { e.stopPropagation(); close(role); });
      });
      this.promoEl.onpointerdown = (e) => { e.stopPropagation(); close(null); };
    });
  }

  /* ---------- pieces ---------- */

  _syncPieces() {
    const next = fenPieces(this.state.fen);
    const removed = [];
    for (const [sq, p] of this.pieces) {
      if (next.get(sq) !== p.code) { removed.push({ sq, ...p }); this.pieces.delete(sq); }
    }
    const added = [];
    for (const [sq, code] of next) if (!this.pieces.has(sq)) added.push({ sq, code });

    for (const a of added) {
      // reuse the nearest vanished piece of the same kind so it glides across the board
      let best = -1, bestD = Infinity;
      removed.forEach((r, i) => {
        if (r.code !== a.code) return;
        const [c1, r1] = this._pos(r.sq), [c2, r2] = this._pos(a.sq);
        const d = Math.hypot(c1 - c2, r1 - r2);
        if (d < bestD) { bestD = d; best = i; }
      });
      if (best >= 0) {
        const [r] = removed.splice(best, 1);
        r.el.classList.add('moving');
        this._place(r.el, a.sq);
        this._settle(r.el);
        setTimeout(() => r.el.classList.remove('moving'), 260);
        this.pieces.set(a.sq, { el: r.el, code: a.code });
      } else {
        const p = el('div', `piece piece-img ${a.code} appear`, this.piecesEl);
        p.setAttribute('role', 'img');
        p.setAttribute('aria-label', `${a.code[0] === 'w' ? 'white' : 'black'} ${ROLE_NAMES[a.code[1]]} on ${a.sq}`);
        this._place(p, a.sq);
        setTimeout(() => p.classList.remove('appear'), 260);
        this.pieces.set(a.sq, { el: p, code: a.code });
      }
    }
    for (const r of removed) {
      r.el.classList.add('fade');
      setTimeout(() => r.el.remove(), 220);
    }
    for (const [sq, p] of this.pieces) {
      p.el.setAttribute('role', 'img');
      p.el.setAttribute('aria-label', `${p.code[0] === 'w' ? 'white' : 'black'} ${ROLE_NAMES[p.code[1]]} on ${sq}`);
    }
  }

  /* ---------- highlights ---------- */

  _highlight() {
    const { lastMove, check, dests, movable } = this.state;
    const hintFrom = this.drag?.from || this.selected || (this.hover && this._canMoveFrom(this.hover) ? this.hover : null);
    const targets = hintFrom ? dests.get(hintFrom) || [] : [];
    for (const s of this.squareEls) {
      const sq = s.dataset.sq;
      s.classList.toggle('last-move', this.prefs.highlightLast && !!lastMove && lastMove.includes(sq));
      s.classList.toggle('selected', this.selected === sq);
      s.classList.toggle('check', check === sq);
      const isDest = this.prefs.showDests && targets.includes(sq);
      const takes = isDest && isCaptureTarget(this.state.fen, sq);
      s.classList.toggle('move-dest', isDest && !takes);
      s.classList.toggle('capture-dest', takes);
      s.classList.toggle('hover', !!(this.drag?.moved || this.drag?.held) && this.drag.over === sq);
      s.classList.toggle('can-move', !!movable && dests.has(sq));
    }
    this.root.classList.toggle('movable', !!movable);
    this.root.classList.toggle('dragging-piece', !!this.drag);
  }

  /* ---------- input ---------- */

  _canMoveFrom(sq: string): boolean {
    const { movable, dests } = this.state;
    const p = this.pieces.get(sq);
    return !!movable && !!p && p.code[0] === movable && dests.has(sq);
  }

  _down(e: PointerEvent) {
    const sq = this._eventSquare(e);
    if (!sq) return;
    if (e.button === 2) {
      this.drawing = { from: sq };
      return;
    }
    if (e.button !== 0) return;
    if (this.shapes.length) { this.shapes = []; this._renderShapes(); }

    // a piece already in hand: this press puts it down, or picks it up again to drag it
    const d = this.drag;
    if (d) {
      e.preventDefault();
      if (sq !== d.from && (this.state.dests.get(d.from) || []).includes(sq)) { this._drop(d, sq); return; }
      if (sq === d.from) {
        Object.assign(d, { x: e.clientX, y: e.clientY, moved: false, pressed: true, retap: true });
        this._capture(e);
        this._follow(e.clientX, e.clientY);
        return;
      }
      this._putBack(d, false); // somewhere else: put it back, then handle the press as usual
    }

    const targets = this.selected ? this.state.dests.get(this.selected) || [] : [];
    if (this.selected && targets.includes(sq) && this.prefs.moveMethod !== 'drag') {
      const from = this.selected;
      this.selected = null;
      this._highlight();
      this.onMove(from, sq);
      return;
    }
    if (this._canMoveFrom(sq) && this.prefs.moveMethod === 'click') {
      e.preventDefault();
      this.selected = this.selected === sq ? null : sq; // click only: select, never lift
      this._highlight();
    } else if (this._canMoveFrom(sq)) {
      e.preventDefault();
      this._capture(e);
      const wasSelected = this.selected === sq;
      this.selected = sq;
      const el = this.pieces.get(sq).el;
      // lift the piece at once and centre it under the pointer, like chess.com and lichess
      this.drag = {
        from: sq, el, x: e.clientX, y: e.clientY, rect: this.inner.getBoundingClientRect(), moved: false, wasSelected,
        over: sq, pressed: true, held: false, retap: false,
      };
      el.classList.add('dragging');
      this._follow(e.clientX, e.clientY);
      this._highlight();
    } else if (this.selected) {
      this.selected = null;
      this._highlight();
    }
  }

  /** Keep getting pointer events even if the pointer leaves the board mid-drag. */
  _capture(e: PointerEvent) {
    try { this.root.setPointerCapture(e.pointerId); } catch { /* not supported: window listeners still work */ }
  }

  /** Put the dragged piece's centre at the pointer; batched to one update per frame. */
  _follow(x: number, y: number) {
    const d = this.drag;
    d.px = x;
    d.py = y;
    if (d.raf) return;
    d.raf = requestAnimationFrame(() => {
      d.raf = 0;
      if (this.drag !== d) return;
      const size = d.rect.width / 8;
      d.el.style.transform = `translate3d(${d.px - d.rect.left - size / 2}px, ${d.py - d.rect.top - size / 2}px, 0) scale(1.14)`;
    });
  }

  _move(e: PointerEvent) {
    const d = this.drag;
    if (!d) {
      const over = this._eventSquare(e);
      const next = over && this._canMoveFrom(over) ? over : null;
      if (next !== this.hover) { this.hover = next; this._highlight(); }
      return;
    }
    // a held piece follows the mouse with no button down; a finger can only drag while touching
    if (!d.pressed && e.pointerType !== 'mouse') return;
    // never trust e.buttons here: macOS tap-to-drag reports 0 while the drag is in progress
    if (d.pressed && !d.moved && Math.hypot(e.clientX - d.x, e.clientY - d.y) > 3) d.moved = true;
    this._follow(e.clientX, e.clientY);
    const over = this._eventSquare(e);
    if (over !== d.over) { d.over = over; this._highlight(); }
  }

  _up(e: PointerLike) {
    if (this.drawing) {
      const to = this._eventSquare(e);
      if (to) this._toggleShape(this.drawing.from, to);
      this.drawing = null;
      return;
    }
    const d = this.drag;
    if (!d) return;
    const to = this._eventSquare(e);
    // released over a square it can go to: put it down there, whatever happened before
    if (to && to !== d.from && (this.state.dests.get(d.from) || []).includes(to)) { this._drop(d, to); return; }
    if (!d.pressed) return; // a stray release while the piece is held: keep holding
    d.pressed = false;
    if (d.moved) { this._putBack(d, true); return; } // dragged somewhere it can't go
    // a tap: on the piece already in hand (or selected) it puts it back; otherwise the piece stays
    // in hand and follows the mouse until the next click (on touch it waits on its square)
    if (d.retap || d.wasSelected || this.prefs.moveMethod === 'drag') this._putBack(d, false);
    else if (e.pointerType === 'mouse') { d.held = true; this._highlight(); }
    else this._putBack(d, true);
  }

  /** Put the piece in hand down on `to` without sliding, and report the move. */
  _drop(d: Drag, to: string) {
    this.drag = null;
    if (d.raf) cancelAnimationFrame(d.raf);
    this.root.classList.add('no-anim');
    d.el.classList.remove('dragging');
    const { code } = this.pieces.get(d.from);
    this.pieces.get(to)?.el.remove();
    this.pieces.delete(d.from);
    this.pieces.set(to, { el: d.el, code });
    this._place(d.el, to);
    reflow(d.el);
    this.root.classList.remove('no-anim');
    this._settle(d.el);
    this.selected = null;
    this._highlight();
    this.onMove(d.from, to);
  }

  /** Put the piece in hand back on its square; `keepSelected` leaves its moves showing. */
  _putBack(d: Drag, keepSelected: boolean) {
    this.drag = null;
    if (d.raf) cancelAnimationFrame(d.raf);
    this.root.classList.add('no-anim');
    d.el.classList.remove('dragging');
    this._place(d.el, d.from);
    reflow(d.el);
    this.root.classList.remove('no-anim');
    if (d.moved) this._shake(d.el);
    this.selected = keepSelected ? d.from : null;
    this._highlight();
  }

  /** A piece that just arrived: a short shadow so the landing has weight. */
  _settle(el: HTMLElement) {
    el.classList.remove('land');
    reflow(el);
    el.classList.add('land');
    setTimeout(() => el.classList.remove('land'), 320);
  }

  /** Dragged somewhere it cannot go. */
  _shake(el: HTMLElement) {
    el.classList.remove('shake');
    reflow(el);
    el.classList.add('shake');
    setTimeout(() => el.classList.remove('shake'), 300);
  }

  /** Drop whatever is in hand back on its square (Escape, window switch, new position). */
  cancel() { this._cancelDrag(); }

  _cancelDrag() {
    if (!this.drag) return;
    if (this.drag.raf) cancelAnimationFrame(this.drag.raf);
    this.drag.el.classList.remove('dragging');
    this._place(this.drag.el, this.drag.from);
    this.drag = null;
    this.selected = null;
    this._highlight();
  }

  /* ---------- arrows & circles ---------- */

  setAutoShapes(shapes: Shape[]) {
    this.autoShapes = shapes;
    this._renderShapes();
  }

  _toggleShape(from: string, to: string) {
    const i = this.shapes.findIndex((s) => s.from === from && s.to === to);
    if (i >= 0) this.shapes.splice(i, 1);
    else this.shapes.push({ from, to });
    this._renderShapes();
  }

  _renderShapes() {
    const g = this.svg.querySelector('g');
    g.innerHTML = '';
    const ns = 'http://www.w3.org/2000/svg';
    for (const { from, to, auto } of [...this.autoShapes.map((x) => ({ ...x, auto: true })), ...this.shapes.map((x) => ({ ...x, auto: false }))]) {
      const [c1, r1] = this._pos(from), [c2, r2] = this._pos(to);
      if (from === to) {
        const c = document.createElementNS(ns, 'circle');
        c.setAttribute('cx', String(c1 + 0.5)); c.setAttribute('cy', String(r1 + 0.5)); c.setAttribute('r', '0.45');
        c.setAttribute('class', 'shape-circle');
        g.appendChild(c);
        continue;
      }
      const x1 = c1 + 0.5, y1 = r1 + 0.5, x2 = c2 + 0.5, y2 = r2 + 0.5;
      const len = Math.hypot(x2 - x1, y2 - y1);
      const shorten = 0.3; // leave room for the arrow head
      const line = document.createElementNS(ns, 'line');
      line.setAttribute('x1', String(x1)); line.setAttribute('y1', String(y1));
      line.setAttribute('x2', String(x2 - ((x2 - x1) / len) * shorten));
      line.setAttribute('y2', String(y2 - ((y2 - y1) / len) * shorten));
      line.setAttribute('class', auto ? 'shape-arrow auto' : 'shape-arrow');
      line.setAttribute('marker-end', auto ? 'url(#ah-auto)' : 'url(#ah)');
      g.appendChild(line);
    }
  }
}
