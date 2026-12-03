# Picnic development

## Handoff

The playable browser version on `main` uses the tested square-track board from `3f205a5`. It supports private rooms for two to six people, card draws, an exact-roll finish, and same-room rematches. Run `npm --prefix web start` from the repository root. The [README](README.md) covers tests and hosting.

The project owner's requested end state is a browser version of the physical board, including its route geometry. The playable browser adaptation has different paths, tile counts, and square effects. Its [rulebook](web/RULEBOOK.md) documents the playable build. The original photos and reconstructions described below are the reference material for any future fidelity work.

- **Board and rules.** The physical board's exact route geometry, tile sequence, and full rules are unfinished. The photos are the primary evidence. Rules the photos cannot establish need a documented interpretation because the downloaded rule sheet is for a similar game.
- **Layout draft.** Commit `5da18be` preserves an alternate perimeter layout with longer resort lanes and a shared Home landmark. It was reverted from the playable build. Its movement test still expects the shorter route and fails after the first Lodge roll. The draft's route lengths and rulebook were never reconciled.
- **Playtesting.** The API test completes a six-player match and rematch. Firefox and Chrome smoke tests exercise two players, including a phone-width guest view. Full browser matches with real groups, balance tuning, and an end-to-end away-player timeout test remain open.
- **Hosting.** [render.yaml](render.yaml) prepares a single-instance Render playtest. No live service was deployed. Cross-device verification and restart recovery are open. Rooms currently live in memory and reset on restart.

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
| Chrome browser testing | A two-player Playwright smoke test passed in installed Chrome. Both players joined the same room, loaded the board, and saw the same roll. |
| Browser rulebook | Documented each current square, all eight card effects, and the browser decisions for turn order, debts, transfers, and extra rolls. The rules panel links to the [full rulebook](web/RULEBOOK.md). |
| Same-room rematch | The host can start a fresh match after a win. The API test plays through to a winner and verifies that the rematch resets the game and keeps both seats. |
| Expanded board and deck | Added Tollgate, Boardwalk, and Fire Tower. Roadside Dispatch now has twelve original cards. The mobile board includes a button to find your marker. |
| Square-track board | Reworked the map into contiguous, countable spaces. Every ordinary move shares an edge with its destination and shows a direction arrow. Dashed connectors indicate transfers. Added three ordinary spaces to complete bends without diagonal moves. |
| Away turns | The room marks a player away after 45 seconds without a request. The host can pass that player's turn. Pending cards still resolve and the seat stays available for reconnect. |
| Release verification | Automated coverage includes a complete two-player rules scenario, a six-seat API match through a rematch, and desktop and phone-width smoke tests in Firefox and Chrome. Full group browser playtests for balance and match length are still pending. |
| Hosted playtest | Render Blueprint and health endpoint are ready. The first deployment requires a connected Render account with repo access. Use one in-memory instance for the scheduled playtest. Add persistence before promising that matches survive restarts. |

Update this document as part of each development milestone. Record what changed, what was verified, and what remains before pushing the milestone to GitHub.

## Plan for the first complete release

| Phase | Work | Completion check |
| --- | --- | --- |
| 1. Gameplay specification | Use the photos to verify road junctions, printed effects, and the airport and resort structure. Write the browser rulebook with explicit answers for timing, fees, movement, skipped turns, and debt. List every planned board effect and card effect. | Every square and card has a defined outcome. Any ambiguous rule has a recorded browser decision. |
| 2. Final board and deck | Build an original, full-length board with readable branches, event squares, an airport, three distinct resort routes, and a shared return. Complete the Roadside Dispatch deck and give each draw a clear reveal and journal entry. Make the route, player position, and legal action easy to find on phones. | All routes can reach home, every transfer has a visible destination, and each square and card resolves as described in the rulebook. |
| 3. Room and match lifecycle | Make it clear who hosts, whose turn it is, and who is disconnected. Handle refreshed tabs, lost connections, duplicate commands, and abandoned turns. Add a rematch for the same party. | Two to six players can finish and start again from one invite. A retry cannot apply an action twice, and a disconnected player can reclaim their seat. |
| 4. Balance and browser playtests | Play complete two- and six-player games. Check desktop Firefox and Chrome, narrow-screen layouts, and the impact of route prices, bonus rolls, card effects, and exact-roll finishes on match length. | Complete games in both browsers. Cover draw, debt, delay, transfer, reconnect, and winning with automated checks. Resolve defects that block play or obscure legal moves. |
| 5. Hosted release | Deploy one instance with HTTPS for a private remote playtest. Check invites from another device and observe reconnects and restarts. Before sharing a long-lived link, decide the room lifetime and whether matches must survive a deploy. | Remote players can join and finish. The documented room lifetime and restart behavior match what players see. |

The first release is complete when a group of two to six can join by link, understand their choices from the board and rulebook, play to a winner, and start a rematch. Public matchmaking and accounts can be evaluated after the private-room release.
