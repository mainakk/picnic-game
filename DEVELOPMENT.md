# Picnic development

## Reference hierarchy

1. [Full board](original/full.jpg), [left board](original/left.jpg), and [right board](original/right.jpg) are photographs of the physical game. Use them first to check layout, connections, labels, and printed effects. Where a printed effect conflicts with the secondary rules, follow the board as evidence of the physical game's behavior.
2. [Board TeX](game.tex), [board PDF](game.pdf), [card TeX](gala.tex), and [card PDF](gala.pdf) are the owner's reconstructions. Cross-check discrepancies against the photos where legible. [Board sketch](board.txt), [square list](squares.txt), and [card list](gala.txt) are supporting working files.
3. The [downloaded rules image](original/81kcbKtHIQL.jpg) describes a similar game. [rules.md](rules.md) is its OCR transcription. Use it to inform questions the board leaves open and record any resulting browser rule as a design decision.

One discrepancy to check during the board review is the puncture event, indexed as 102 in the square list and 101 in the TeX. Board connections also include intermediate IDs, so infer routes from visible roads and verify the connections individually.

## Browser design

- Keep the browser board, event text, and presentation original. Preserve the road-trip decisions through readable square effects, distinct routes, money pressure, and a choice between a shorter paid resort route and a longer free route.
- Keep browser implementation and tests in `web/`. The [rules engine](web/game.js) handles gameplay, and the [Node server](web/server.js) owns the dice, deck, and room state. The browser submits choices, polls for versioned snapshots, and keeps a seat token for refresh recovery.
- Record any rule that the physical board does not resolve. Keep the player-facing rules in [the game page](web/public/index.html) aligned with the engine and cover interactions with deterministic tests.
- The prototype starts players at ₹300, offers a ₹100 prepaid roll and a ₹50 bonus alternative, and uses the last bank passed on the current leg as the emergency checkpoint. These are browser design choices.

## Progress

| Milestone | Status |
| --- | --- |
| Local prototype | Shipped in `f2093c0`. Supports two to six players, private invite links, refresh recovery, and a complete game. The user confirmed the prototype ran locally. |
| Expanded map and travel rules | Shipped in `44e6f70`. Added three outbound routes, directional roads, prepaid rolls, checkpoints, a dice booth, an optional shuttle, and eight original cards. Four automated tests passed. The user confirmed the updated board rendered locally. |
| App directory | Moved code, browser assets, and tests into `web/` and updated the run and hosting instructions. |
| Reference review and rule decisions | Next. Review the physical board photos first, identify ambiguous route connections and printed effects, and record the browser decisions they inform. |
| Full playtest | Pending. Play complete games with two and six players. Verify map readability on phones and exercise debts, extra rolls, skipped turns, and reconnecting during a choice. |
| Hosted playtest | Pending. Use one instance for the first scheduled test. Decide whether rooms need persistent storage before offering a longer-lived shared link. |

Update this document as part of each development milestone. Record what changed, what was verified, and what remains before pushing the milestone to GitHub.
