# Chess

A chess.com-style chess game in a single `index.html`. No build step, no dependencies, works offline.

## Features
- Lobby: play against a **Robot**, a **Coach**, or a second player on the same device
- Three difficulty levels, choose White, Black or Random
- Full rules: castling, en passant, promotion (you pick the piece), check, checkmate, stalemate, 50-move draw
- **Coach mode**: a thumb up or down after every move, hints, and undo
- **Game review**: evaluation graph, accuracy and good/bad move counts, step through the game with arrow keys
- Smooth piece movement and wooden chess sounds (synthesized with Web Audio), with special sounds for check and checkmate
- Dark mode, responsive board

## Run
Open `index.html` in a browser, or serve the folder with any static server.

## Test
```bash
npm install
npm test
```
`tests/perft.test.js` checks move generation against published perft counts. `tests/ui.test.js` drives the page in jsdom (lobby, moves, coach, promotion, review).

## Deploy to GitHub Pages
Push to `main`. In the repository go to Settings, Pages, and set Source to GitHub Actions. The included workflow publishes the site.

## Notes
The robot and coach use a small alpha-beta search (depth 1 to 3), so ratings are approximate and not a replacement for a real engine.

## License
MIT
