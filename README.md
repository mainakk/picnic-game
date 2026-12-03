# Picnic · The long way home

A browser board game for 2–6 players. Choose a route to the airport, budget for a resort, and race to get home.

## Run locally

Requires Node.js 22 or newer. The game has no third-party runtime dependencies.

```sh
npm --prefix web start
```

Open http://127.0.0.1:3000, create a room, and open its invite link in another tab or browser to join as a second player. Start the trip from the host tab. Refreshing a tab restores its seat while the room exists.

Run `npm --prefix web test` to check the rules and multiplayer API.

## Test in Firefox

Install the development dependencies and Playwright's Firefox build once per checkout or browser version:

```sh
npm --prefix web ci
npm --prefix web exec -- playwright install firefox
```

Run the browser smoke test with `npm --prefix web run test:browser`. It starts its own local server on port 43127 and checks room creation, joining, shared state, and seat recovery in two isolated Firefox sessions. Add `-- --headed` to watch the test in a Firefox window.

## Host a playtest

Set the Node web service's root directory to `web` and run `npm start` with `HOST=0.0.0.0` and its assigned `PORT`. Send players the invite URL from that service. Use a single instance. Rooms expire after 12 hours without a move or join and are cleared when the server restarts.

The original board and rules references remain in the repository. The playable prototype uses its own board, event deck, and simplified rules.

See [Development](DEVELOPMENT.md) for the reference hierarchy, design decisions, and milestone progress.
See the [browser rulebook](web/RULEBOOK.md) for the current turn order, board squares, and card effects.
