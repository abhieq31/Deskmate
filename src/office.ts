// The office table: who beats whom, worked out from the games saved on this laptop.

// placeholder names that say nothing about who played
const ANON = new Set(['', '?', 'white', 'black', 'opponent', 'player 1', 'player 2']);

/**
 * Standings from finished games, best first: { name, played, won, drawn, lost, score }.
 * A win is 1 point, a draw ½. Names match regardless of case and spacing.
 */
export function standings(games) {
  const rows = new Map();
  const row = (raw) => {
    const name = String(raw || '').trim().replace(/\s+/g, ' ');
    const key = name.toLowerCase();
    if (ANON.has(key)) return null;
    if (!rows.has(key)) rows.set(key, { name, played: 0, won: 0, drawn: 0, lost: 0, score: 0 });
    return rows.get(key);
  };
  for (const g of games) {
    if (!['1-0', '0-1', '1/2-1/2'].includes(g.result)) continue;
    const w = row(g.white), b = row(g.black);
    for (const [r, mine] of [[w, '1-0'], [b, '0-1']]) {
      if (!r) continue;
      r.played++;
      if (g.result === '1/2-1/2') { r.drawn++; r.score += 0.5; } else if (g.result === mine) { r.won++; r.score++; } else r.lost++;
    }
  }
  return [...rows.values()].sort((a, b) => b.score - a.score || b.score / b.played - a.score / a.played || a.name.localeCompare(b.name));
}

/** Calendar day in the viewer's timezone, `YYYY-MM-DD`. */
export function localDay(t: number): string {
  const d = new Date(t);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

const daySpan = (earlier: string, later: string) => {
  const [ay, am, ad] = earlier.split('-').map(Number);
  const [by, bm, bd] = later.split('-').map(Number);
  return Math.round((Date.UTC(by, bm - 1, bd) - Date.UTC(ay, am - 1, ad)) / 86400000);
};

/**
 * One line for the home page. Finished games only. A "run" is consecutive local days
 * ending today or yesterday — not UTC dates, which put an evening game on the next day.
 */
export function deskSummary(games: { result?: string | null; endedAt?: number | null; startedAt?: number | null }[], now = Date.now()): string {
  const done = games.filter((g) => g.result && (g.endedAt || g.startedAt));
  if (!done.length) return '';
  const days = [...new Set(done.map((g) => localDay((g.endedAt || g.startedAt) as number)))].sort();
  const today = localDay(now);
  const y = new Date(now);
  y.setDate(y.getDate() - 1);
  let streak = 0;
  if (days.at(-1) === today || days.at(-1) === localDay(y.getTime())) {
    streak = 1;
    for (let i = days.length - 1; i > 0; i--) {
      if (daySpan(days[i - 1], days[i]) === 1) streak++;
      else break;
    }
  }
  return `${done.length} game${done.length === 1 ? '' : 's'} on this desk${streak > 1 ? ` · ${streak}-day run` : ''}. The board keeps every one.`;
}
