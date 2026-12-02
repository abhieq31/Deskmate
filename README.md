<div align="center">

<img src="assets/icon.svg" width="72" alt="Deskmate logo" />

# Deskmate

**Chess with the person at the next desk.**
Share one short code and play live, each on your own work laptop. Or put one laptop between you.

[**▶ Play now**](https://abhieq31.com/deskmate) · [Report a bug](https://github.com/abhieq31/Deskmate/issues/new?template=bug_report.md) · [Suggest a feature](https://github.com/abhieq31/Deskmate/issues/new?template=feature_request.md)

<img src="docs/home.png" alt="Deskmate home page: Play a colleague, Join with a code, Play on this laptop, recent games" width="760" />
<img src="docs/screenshot.png" alt="Focus mode: a large board with each player, their captured pieces and clock above and below it" width="760" />
<img src="docs/phone.png" alt="The same game on a phone: players with clocks above and below the board, Draw, Resign and Menu underneath" width="190" />

</div>

## Why

Chess sites get blocked on work networks. Deskmate is a static page with no
account, no tracking and no Deskmate server. Two colleagues can play on one
laptop, or each on their own laptop with one short code.

This came from specific knowledge of the office: the constraints, the blocked sites, the desire to play a quick game without friction. Code is the leverage — once written, it scales to anyone who opens the page, with zero marginal cost and no permission needed. The design is authentic to that setting rather than a copy of existing chess sites: the short code, the office table that compounds on one laptop, overtime that costs you your best piece instead of the game. Long-term games matter; the ratings and results stay in the browser and build over time.

Please use it in line with your employer's policies.

## Features

- **Play a colleague on their own laptop.** One of you creates a game and
  gets a 6-character code like `K7Q-M2X`. The other types it in once, and
  moves appear on both screens within moments. Clocks, draw offers,
  resignations and rematches sync too. ([How it works](#play-a-colleague))
- **Play the computer** when you're alone at your desk, at eight levels
  from Newcomer to Immortal, any colour, with or without a clock. Below
  Immortal it plays like a person, not like a crippled engine: it looks a
  few moves ahead, weighs a handful of moves and picks one that looks good
  to it, and it takes longer over hard choices than obvious ones.
  ([How strong is it?](#how-strong-is-the-computer)) Takeback undoes your
  move and its reply.
- **Pause** any timed game, against a colleague too: both clocks stop and
  the board is covered on both laptops until either of you resumes. Space
  pauses and resumes.
- **Overtime.** Out of time? You don't lose: you give up your best piece
  (queen, then rook, then bishop or knight, then a pawn) and get another
  minute. Only a bare king loses on time. Turn it off in Settings → Play.
- **Ratings.** Everyone who plays gets an Elo rating, shown by their name
  and saved in the browser. ([How](#ratings))
- **The office table.** The home page keeps a league table of everyone who
  has played on that laptop: played, won, drawn, lost, rating. Settle who
  is actually best on the floor.
- **Ten clocks**, from 1+0 to 30+0, or none.
- **A home page** with Play a colleague, Join with a code, Play on this
  laptop, Resume, your recent games and the office table. The logo always
  brings you back to it.
- **The game view.** Each player's bar sits above and below the board,
  exactly as wide as it: name and the pieces they've taken on the left,
  the clock flush with the board's right edge. The panel on the right is
  level with both bars and holds the opening's name, every move, move
  navigation, and ½ Draw / ⚑ Resign.
- **Focus mode** (on by default, **Z** or the button by the board's top
  right corner): the board as large as the window allows (full height less
  a thin margin), the players with big avatars at its top and bottom edge,
  both clocks stacked between them, Draw / Resign as two square buttons
  on the right and ‹ › to step through the moves.
- **Winning chances, quietly.** A slim bar beside the board shows each
  side's chances (lichess's win% from a short Stockfish search), updated
  after every move. No best moves, no arrows, nothing in the move list;
  turn it off in Settings.
- **Board tools when you want them.** Only ⚙ shows by the board; move the
  pointer next to it for focus, flip and sound, and a corner handle to drag
  the board smaller or larger (double-click it to reset).
- **Settings like a chess site's:** Board (theme, coordinates, figurine or
  letter notation, animation speed, win celebration, drag / click / both,
  highlight last move, sounds, legal moves, white always on bottom), Play
  (auto-queen, winning chances, focus mode) and Analysis (engine depth,
  best-move arrow, evaluation bar). Save applies, Cancel throws it away.
- **Opening names** for every game, from lichess's open
  [chess-openings](https://github.com/lichess-org/chess-openings) data set
  (3,865 named lines, transpositions included).
- **Replay with clocks.** Stepping back through a game shows each clock as
  it stood at that move, and exported PGNs carry `[%clk]` times.
- **Ink and ember.** Black, white and one red. Three boards: Ember (ivory
  and crimson, the default), Stone (grey with a fine grain) and Green.
- **No clock, no clock face.** Untimed games show no timers at all.
- **Pieces you can pick up.** Press a piece and it lifts into your hand,
  a little bigger with a deeper shadow, and follows the pointer once per
  screen frame. Drop it on any square; the target is outlined while you
  drag. The cursor shows an open hand over pieces you can move and a
  closed one while you hold one. Or tap a piece once: it stays in your
  hand and follows the mouse until you click or release on a square it can
  go to (tap it again or press Esc to put it back). Mouse drag, trackpad
  double-tap-drag (with or without drag lock) and touch all work, and none
  of it depends on the browser reporting the button state. If dragging ever
  misbehaves on your device, open `…/deskmate?debug-input` and send a
  screenshot of the event log in the corner.
- **Post-game analysis with Stockfish.** Once a game ends (or for any saved
  game), Stockfish 11 analyses every move in your browser. You
  get an evaluation bar, the engine's best line and an arrow for its best
  move, an evaluation graph, accuracy for both players, and ?? / ? / ?!
  marks on blunders, mistakes and inaccuracies, the way lichess calculates
  them. A line names the move ("Nf6?? is a blunder. Best was Qe7."), the
  whole game is listed under the graph, and clicking the graph, a move or
  a player's "1??" count jumps there. It works even where company Chrome
  has WebAssembly switched off (a slower plain-JavaScript engine takes
  over). There is no engine during play.
- **Same-laptop games.** After each move the board switches to the side of
  whoever moves next. The view just changes; nothing spins. (Auto-flip can be
  turned off in the menu.)
- **Move hints.** Click or drag a piece: dots show its legal moves, rings
  show captures. The last move is highlighted, and a king in check glows.
- **Full rules.** Castling, en passant and promotion (with a piece picker).
  The game ends on checkmate, stalemate, threefold repetition, the 50-move
  rule or insufficient material.
- **Clocks** from bullet to classical, with increment.
- **Quiet.** The only sound is a soft water drop when a piece is captured.
- **Games stay in your browser.** A game in progress survives a reload.
  Finished games go to **Saved games** (review, resume, PGN download).
- **PGN export**, FEN copy and takeback.

<img src="docs/analysis.png" alt="Post-game analysis: evaluation bar, best-move arrow, evaluation graph and accuracy for both players" width="760" />

## How strong is the computer?

Each level searches to a fixed depth with several candidate moves, then
picks one with probability `exp(−loss / T)`, where `loss` is how much worse
than its best the move looks to it, in centipawns. The three weakest levels
also notice only a few of the legal moves each turn, at random (2, 4 or 8),
so, like a person starting out, they miss the piece you left hanging as
often as their own. Immortal is Stockfish 11 at full strength.

The measurements come from games between neighbouring levels in the browser
build, every move scored by a separate Stockfish search (depth 11); the
parameters live in `src/levels.ts`:

| Level | Rating | Notices | Depth | T (cp) | Avg. loss per move (cp) | Blunders | Beat the level below |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Newcomer | 250 | 2 moves | 1 | 30 | ~300 | 1 move in 4 | — |
| Beginner | 500 | 4 moves | 2 | 30 | ~250 | 1 in 6 | 10/10 |
| Casual | 800 | 8 moves | 2 | 40 | ~200 | 1 in 7 | 9/10 |
| Club | 1100 | all | 2 | 80 | ~135 | 1 in 12 | 10/10 |
| Expert | 1400 | all | 4 | 30 | ~95 | 1 in 35 | 10/10 |
| Master | 1900 | all | 9 | 15 | ~50 | rare | 6/6 |
| Grandmaster | 2300 | all | 12 | 9 | ~30 | rare | 6/6 |
| Immortal | 3000 | all | 22 | 0 | ~20 (the scorer's noise) | none | 5.5/6 |

The ratings are estimates of how each level plays against people, and they
are what your rating is measured against. The ladder's order is measured;
the absolute numbers are not (engine-vs-engine results and loss per move
map onto human ratings only loosely). If a level feels too strong or too
weak for its number, its row in `src/levels.ts` is the one place to change.

## Ratings

Everyone who plays on a laptop gets an Elo rating, kept in that browser.
You start at 800. A game moves it by `K × (score − expected)`, with K = 40
for your first 20 games and 20 after, and `expected = 1 / (1 + 10^((them − you) / 400))`.
Rated: games against the computer (against the level's rating), games on one
laptop (both players), and live games (against the rating your colleague's
own laptop sends). Unfinished games and placeholder names ("White") are not.

Only results are stored (`deskmate:results`, about 100 bytes a game); the
ratings are replayed from them in order (`src/rating.ts`). Deleting saved
games doesn't touch your rating, and a takeback that changes a result can't
count it twice.

## Play a colleague

1. **☰ → Play a colleague → Start a game.** Enter your name, pick a colour
   and a clock, then press **Create game**. You get a code like `K7Q-M2X`.
2. Your colleague opens Deskmate and goes to **☰ → Play a colleague → Join
   with a code**, then types the code and their name. You can also send them
   the link (`…/deskmate#K7QM2X`), which fills the code in for them.
3. That's it. The game is live on both laptops until it ends, and **Rematch**
   swaps colours in the same room. If a laptop reloads or loses its connection,
   it rejoins the game by itself.

<img src="docs/invite.png" alt="The Share this code dialog showing a 6-character game code" width="560" />

### How it works

Deskmate has no server of its own. The two browsers exchange the game
through public [Nostr](https://nostr.com) relays: plain secure WebSockets on
port 443 to `relay.damus.io`, `nos.lol`, `relay.primal.net` and
`offchain.pub`. Every update goes to all four at once, so the game keeps
going while any one of them is up.

Each update is the whole game state, a few hundred bytes: one byte per move,
plus the clocks and the result. It is signed with a key derived from the room
code, so a relay can't alter it. Anyone who has the code can see the game,
so treat it like a meeting link.

**Company networks.** If your network blocks those relays, you can run any
Nostr relay internally and point Deskmate at it. Run this in the browser
console:
`localStorage['deskmate:relays'] = '["wss://relay.your-company.internal"]'`.
If you host Deskmate behind a Content-Security-Policy, allow the relays in
`connect-src`.

## Hosting it on your own site

`deskmate.html` is self-contained (inline CSS, JS and images), so any web
server can host it at any path. Drop it in as `deskmate/index.html`, with
`vendor/` next to it (`deskmate/vendor/stockfish/` for analysis and the
computer opponent, `deskmate/vendor/openings/` for opening names). That's
how [abhieq31.com/deskmate](https://abhieq31.com/deskmate) runs: the file sits
in the site's `public/` folder. If your site sends a Content-Security-Policy,
it needs `script-src 'unsafe-inline'`, `img-src data:` and the relays in
`connect-src`.

## Run it locally

The app is written in TypeScript (`src/*.ts`) and SCSS (`src/styles/`).
The built files (`js/app.js`, `css/style.css`, `deskmate.html`) are
committed, so serving the folder works without building:

```bash
git clone https://github.com/abhieq31/Deskmate.git
cd Deskmate
npm install                       # TypeScript, esbuild, Sass (development only)
npm run build                     # src/*.ts → js/app.js, src/styles → css/style.css, → deskmate.html
python3 -m http.server 8080       # or: npx serve .   then open http://localhost:8080
npm run typecheck                 # tsc, no emit
npm test                          # node --test, straight on the .ts sources (Node 22.18+)
```

## Deploy your own copy

1. Fork this repo.
2. Go to **Settings → Pages → Build and deployment**, choose **Deploy from a
   branch**, then **main** and **/ (root)**.
3. Your copy goes live at `https://<you>.github.io/Deskmate/`. The address is
   case-sensitive and matches the repository name exactly. Every push to
   `main` updates it. `.github/workflows/test.yml` runs the tests on each
   push and pull request.

Any static host works too (Netlify, Cloudflare Pages, an internal web
server): copy the repository as it is. The built files are committed, so
serving needs no build step.

## Project layout

```
index.html            page shell & dialogs
src/app.ts            controller: UI wiring, clocks, persistence, dialogs, the computer opponent
src/board.ts          interactive board: render, click/drag, hints, arrows, flip
src/game.ts           game model on top of chess.js: plies, results, PGN (pure, tested)
src/live.ts           live rooms: room codes, signed snapshots over Nostr relays (tested)
src/remote.ts         compact move encoding for snapshots, one byte per move (tested)
src/engine.ts         Stockfish in a Web Worker over UCI (analysis and play)
src/levels.ts         the computer's levels: how it picks a move and how long it thinks (tested)
src/rating.ts         Elo ratings replayed from the saved results (tested)
src/analysis.ts       win chances, ??/?/?! classification, accuracy (tested)
src/office.ts         the office table from saved games (tested)
src/openings.ts       opening names from vendor/openings
src/storage.ts        localStorage wrapper
src/sound.ts          Web Audio synthesized sounds
src/confetti.ts       celebration effect
src/styles/*.scss     all styling, one partial per part of the page
types/vendor.d.ts     types for the vendored chess.js and secp256k1
js/app.js             built: one esbuild bundle of src/*.ts (committed)
css/style.css         built: compiled SCSS (committed)
deskmate.html         built: the single file abhieq31.com serves (committed)
sw.js                 offline cache (service worker)
scripts/build-single.mjs  inlines the built CSS, JS and images into deskmate.html
vendor/chess.js       chess rules engine (chess.js 1.4.0, BSD-2-Clause)
vendor/secp256k1.js   Schnorr signatures for room snapshots (noble-secp256k1 3.2.0, MIT)
vendor/stockfish/     Stockfish 11 (WebAssembly + plain-JS fallback), for analysis and the computer opponent (GPLv3)
vendor/openings/      opening names from lichess's chess-openings (CC0), built by scripts/build-openings.mjs
tests/                node:test unit tests for the game model, move encoding and live rooms
```

## Contributing

Contributions are welcome, from typo fixes to new features. See
[CONTRIBUTING.md](CONTRIBUTING.md). Some ideas:

- Opening name display (ECO lookup)
- More piece sets and board themes
- Play from a custom FEN position or Chess960
- Translations
- A direct WebRTC connection between the two laptops when the network allows it, with relays as the fallback

## Credits & licenses

- Deskmate source code: [MIT](LICENSE)
- Rules engine: [chess.js](https://github.com/jhlywa/chess.js) by Jeff Hlywa, BSD-2-Clause
- Signatures: [noble-secp256k1](https://github.com/paulmillr/noble-secp256k1) by Paul Miller, MIT
- Opening names: lichess's [chess-openings](https://github.com/lichess-org/chess-openings), CC0 1.0. See [vendor/openings/README.md](vendor/openings/README.md)
- Analysis: [Stockfish](https://stockfishchess.org) 11, compiled to WebAssembly by [stockfish.js](https://github.com/nmrugg/stockfish.js), GPLv3. It is a separate program that Deskmate runs in a Web Worker. See [vendor/stockfish/README.md](vendor/stockfish/README.md)
- Pieces: *cburnett* set by Colin M.L. Burnett, GPLv2+, via [lichess](https://github.com/lichess-org/lila). See [assets/pieces/cburnett/LICENSE.md](assets/pieces/cburnett/LICENSE.md)
- Visual language inspired by [lichess.org](https://lichess.org). Please support them.

Please use Deskmate where your employer's policies allow it.
