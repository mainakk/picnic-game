# Picnic repository instructions

## Project layout

- Keep browser code, assets, tests, and tooling in `web/`. Keep the original reference assets in their current locations.
- Use [DEVELOPMENT.md](DEVELOPMENT.md) for the release plan, source findings, design decisions, verification, and progress. Use [web/RULEBOOK.md](web/RULEBOOK.md) for player-facing rules. Update both when a gameplay change affects them.

## Reference priority

1. Use `original/full.jpg`, `original/left.jpg`, and `original/right.jpg` first for the physical board's layout, connections, and printed effects.
2. Use the TeX and PDF reconstructions and text lists as supporting references. Where they disagree with a legible photograph, follow the photograph.
3. Treat `original/81kcbKtHIQL.jpg` and its OCR in `rules.md` as rules for a similar game. Where the photos leave behavior open, document the chosen browser rule in the development log.

Keep the playable board, card text, and visual presentation original. Make branches, costs, rewards, and special effects visible to players.

## Implementation and verification

- Keep gameplay rules in `web/game.js`. The server owns the dice, deck, and legal game state. Clients submit choices and render versioned snapshots.
- From the repository root, use `npm --prefix web start` to run the app and `npm --prefix web test` for rules and API checks.
- For changes to the player interface or room flow, run `npm --prefix web run test:browser`. The README documents the Firefox setup. Run a Chrome smoke test when relevant.
- Update the development log with what changed, what passed, and any outstanding verification. Commit and push tested milestones to the configured GitHub remote as requested by the project owner.
- Revisit these instructions when repository conventions or the development workflow change.
