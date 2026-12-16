<div align="center">

<img src="assets/icon.svg" width="72" alt="" />

# Deskmate

**Chess with the person at the next desk**, for when the usual chess sites are blocked.
One short code, two laptops, no account. Or one laptop between you.

**[Play at abhieq31.com/deskmate](https://abhieq31.com/deskmate/)**

<img src="docs/home.png" alt="Deskmate home: Play a colleague, Join with a code, Play on this laptop, Play the computer" width="720" />

<img src="docs/screenshot.png" alt="A game in focus: the board, both players and their clocks" width="720" />

</div>

## Quick start

The link above is the game. To run this repository:

```bash
git clone https://github.com/abhieq31/Deskmate.git
cd Deskmate
npm install          # TypeScript, esbuild, Sass — development only
npm test             # chess rules, clocks, ratings, live rooms
npm run build        # js/app.js, css/style.css, and deskmate.html
python3 -m http.server 8080
```

Open `http://localhost:8080`. `deskmate.html` is the same app in one file (CSS, script and pieces inlined). That file is what [abhieq31.com/deskmate](https://abhieq31.com/deskmate/) serves, with `vendor/stockfish/` and `vendor/openings/` beside it for the computer, analysis and opening names.

## How it works

`src/game.ts` plays the rules on top of chess.js: castling, en passant, promotion, checkmate, stalemate, threefold repetition, the fifty-move rule and insufficient material. `npm test` covers them.

A live game has no Deskmate server. Both browsers sign each snapshot with a key derived from the room code and send it through public [Nostr](https://nostr.com) relays (`relay.damus.io`, `nos.lol`, `relay.primal.net`, `offchain.pub`). The code is the whole access control: anyone who has it can read the game, the way anyone with a meeting link can join. Moves, clocks, draws, resignations, pauses and rematches travel in that snapshot. The address bar keeps the code, and **Share** on the board opens it again.

On one laptop the board turns to whoever moves next. The computer is Stockfish 11. Below the top level it looks at fewer moves and does not always pick the best one (`src/levels.ts`). The ratings next to those levels are the numbers the Elo math uses, not measured results against people.

A move sounds like a soft knock, a capture like a drop, check a little brighter. Legal moves show as dots, captures as rings, including en passant, as soon as the pointer is over a piece you can move.

## Limitations

- Games, ratings and the office table stay in this browser. Clearing site data clears them. There is no account to sign back into.
- Live play needs a relay the network allows. If the four defaults are blocked, point Deskmate at another with `localStorage['deskmate:relays'] = '["wss://relay.example"]'`. The code is unguessable; it is not end-to-end private.
- No Chess960, no custom starting position, and no engine help while a game is still going. Analysis opens afterwards.
- Stockfish is Stockfish 11 (GPLv3), in a separate worker. Where WebAssembly is unavailable a slower plain-JavaScript build runs instead.

## Layout

`src/app.ts` wires the page, `src/board.ts` is the board, `src/live.ts` is the room. Tests are `tests/*.test.ts`. [CONTRIBUTING.md](CONTRIBUTING.md) says how a change should land.

Deskmate's own code is [MIT](LICENSE). chess.js is BSD-2-Clause, noble-secp256k1 is MIT, the piece images are GPLv2+, Stockfish is GPLv3, and the opening names are CC0. The license files next to those files say so.
