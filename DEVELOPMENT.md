# Picnic development

## Reference hierarchy

1. [Full board](original/full.jpg), [left board](original/left.jpg), and [right board](original/right.jpg) are photographs of the physical game. Use them first to check layout, connections, labels, and printed effects. Where a printed effect conflicts with the secondary rules, follow the board as evidence of the physical game's behavior.
2. [Board TeX](game.tex), [board PDF](game.pdf), [card TeX](gala.tex), and [card PDF](gala.pdf) are the owner's reconstructions. Cross-check discrepancies against the photos where legible. [Board sketch](board.txt), [square list](squares.txt), and [card list](gala.txt) are supporting working files.
3. The [downloaded rules image](original/81kcbKtHIQL.jpg) describes a similar game. [rules.md](rules.md) is its OCR transcription. Use it to inform questions the board leaves open and record any resulting browser rule as a design decision.

One discrepancy to check during the board review is the puncture event, indexed as 102 in the square list and 101 in the TeX. Board connections also include intermediate IDs, so infer routes from visible roads and verify the connections individually.

### Photo review

- The left photo shows a toll road, a dice-prize lane, a paid flight shortcut, and the airport instruction to wait until the next turn. The airport lists three priced receptions. The browser game uses three original resort routes, with a free campsite to keep a traveler from getting stuck at the airport.
- The right photo shows a reward-rich road beside a shortcut with a missed turn, an optional paid move between resort paths, and a luggage setback on the shared return. The browser map adapts those trade-offs with the street fair, roadwork delay, and optional ferry. Paid shortcuts move the player to the marked destination and preserve any eligible extra roll, except when the destination is the airport.
- Both halves show designated card spaces. The browser deck is called Roadside Dispatch. On landing, the active player draws explicitly. The server applies the effect, moves the card to the back of the deck, and sends the reveal to everyone. The photographs establish the draw spaces. The playable deck uses original event text.
- The left photo and [board TeX](game.tex) both place an ordinary road square between the paid flight and puncture. The TeX assigns `node-101` to both the intervening square and the puncture. The square list assigns 102 to the puncture, which fits the three consecutive positions.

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
| Photo review and expanded route effects | Added roadside fees and rewards, a roadwork delay, a paid return ferry, and a shared card reveal. Automated coverage includes a complete match, drawing, bank recovery, and the airport canceling prepaid and earned rolls. |
| Firefox browser testing | Playwright's Firefox smoke test passed with two isolated browser sessions. It covers lobby creation, joining, the board, a shared roll, and seat recovery after reload. The [README](README.md#test-in-firefox) documents the repeatable setup. |
| Full playtest | Pending. Play complete games with two and six players. Verify map readability on phones and exercise debts, extra rolls, skipped turns, and reconnecting during a choice. |
| Hosted playtest | Pending. Use one instance for the first scheduled test. Decide whether rooms need persistent storage before offering a longer-lived shared link. |

Update this document as part of each development milestone. Record what changed, what was verified, and what remains before pushing the milestone to GitHub.
