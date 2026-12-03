import { test } from 'node:test';
import assert from 'node:assert/strict';
import { once } from 'node:events';
import { spawn } from 'node:child_process';
import { board, createGame, passAwayTurn, play, resorts } from './game.js';

test('all board roads and shortcuts connect to the airport or the finish', () => {
  const grid = new Set();
  for (const [id, square] of Object.entries(board)) {
    const key = `${square.col},${square.row}`;
    assert.ok(!grid.has(key), `More than one square at ${key}`);
    grid.add(key);
    for (const to of square.next) {
      const next = board[to];
      assert.ok(next, `Unknown square: ${to}`);
      assert.equal(Math.abs(square.col - next.col) + Math.abs(square.row - next.row), 1, `${id} → ${to} must share an edge`);
    }
  }
  function follow(id, goal, visited = new Set()) {
    assert.ok(board[id], `Unknown square: ${id}`);
    if (id === goal) return new Set([id]);
    assert.ok(!visited.has(id), `Route loops at ${id}`);
    const square = board[id];
    const destinations = [
      ...square.next,
      ...(square.shuttle ? ['airport'] : []),
      ...(square.transfer ? [square.transfer.to] : [])
    ];
    assert.ok(destinations.length, `${id} cannot reach ${goal}`);
    return new Set([id, ...destinations.flatMap(to => [...follow(to, goal, new Set([...visited, id]))])]);
  }
  const squares = new Set([...follow('home', 'airport'), ...resorts.flatMap(id => [...follow(id, 'finish')])]);
  assert.deepEqual(squares, new Set(Object.keys(board)));
});

test('a trip pauses at forks, applies a card, and requires an exact finish', () => {
  const game = createGame([{ id: 0, name: 'River' }, { id: 1, name: 'Ash' }], max => max - 1);
  const move = (id, type, value) => play(game, id, { type, choice: value }, () => value - 1);
  assert.equal(move(1, 'roll', 3), false);
  assert.equal(move(0, 'roll', 3), true);
  assert.equal(game.phase, 'route');
  assert.equal(game.remaining, 2);
  assert.equal(move(0, 'route', 'market'), true);
  assert.equal(game.players[0].at, 'bridge');
  assert.equal(game.phase, 'draw');
  assert.equal(move(1, 'draw'), false);
  assert.equal(move(0, 'draw'), true);
  assert.equal(game.lastCard.player, 'River');
  assert.equal(game.players[0].cash, 400);
  move(1, 'roll', 1);
  move(0, 'roll', 6);
  assert.equal(game.players[0].at, 'airport');
  move(1, 'roll', 6);
  move(1, 'route', 'orchard');
  move(1, 'cash');
  assert.equal(game.phase, 'resort');
  move(0, 'resort', 'lodge');
  assert.equal(game.players[0].cash, 200);
  move(0, 'roll', 6);
  assert.equal(game.players[0].at, 'lodge');
  move(1, 'roll', 1);
  move(0, 'roll', 5);
  assert.equal(game.winner, 0);
  assert.equal(game.phase, 'finished');
});

test('six clients can play to a winner, reconnect, and start a fresh rematch', async t => {
  const child = spawn(process.execPath, ['server.js'], {
    env: { ...process.env, HOST: '127.0.0.1', PORT: '0' },
    stdio: ['ignore', 'pipe', 'inherit']
  });
  t.after(() => child.kill());
  const [line] = await Promise.race([
    once(child.stdout, 'data'),
    once(child, 'exit').then(([code]) => { throw new Error(`Server exited with code ${code}`); })
  ]);
  const base = `http://127.0.0.1:${String(line).trim().split(' ').at(-1)}`;
  async function call(path, data, token) {
    const response = await fetch(base + path, {
      method: data ? 'POST' : 'GET',
      headers: {
        ...(data && { 'Content-Type': 'application/json' }),
        ...(token && { Authorization: `Bearer ${token}` })
      },
      body: data && JSON.stringify(data)
    });
    return [response.status, await response.json()];
  }
  for (const path of ['/', '/app.js', '/game.js', '/style.css', '/rulebook']) {
    assert.equal((await fetch(base + path)).status, 200);
  }
  assert.deepEqual(await call('/health'), [200, { status: 'ok' }]);
  const [created, host] = await call('/api/rooms', { name: 'River' });
  assert.equal(created, 201);
  const path = `/api/rooms/${host.code}`;
  const [joined, guest] = await call(path + '/join', { name: 'Ash' });
  assert.equal(joined, 201);
  const seats = [host, guest];
  for (const name of ['Willow', 'Fern', 'Sage', 'Lark']) {
    const [status, seat] = await call(path + '/join', { name });
    assert.equal(status, 201);
    seats.push(seat);
  }
  assert.equal((await call(path + '/join', { name: 'Robin' }))[0], 409);
  assert.equal((await call(path))[0], 401);
  const [started, state] = await call(path + '/action', { type: 'start', version: seats.at(-1).version }, host.token);
  assert.equal(started, 200);
  assert.equal(state.game.cards, undefined);
  assert.equal((await call(path + '/action', { type: 'pass-away', version: state.version }, host.token))[0], 400);
  const roll = { type: 'roll', version: state.version };
  const [moved, updated] = await call(path + '/action', roll, host.token);
  assert.equal(moved, 200);
  assert.equal((await call(path + '/action', roll, host.token))[0], 409);
  assert.deepEqual((await call(path, undefined, guest.token))[1].game, updated.game);

  let current = updated;
  const actions = {
    prepare: { type: 'roll' },
    roll: { type: 'roll' },
    route: { type: 'route', choice: 'orchard' },
    resort: { type: 'resort', choice: 'camp' },
    bonus: { type: 'roll' },
    draw: { type: 'draw' },
    shuttle: { type: 'shuttle', choice: true }
  };
  for (let step = 0; step < 500 && current.game.winner === null; step++) {
    const action = actions[current.game.phase];
    assert.ok(action, `Missing action for ${current.game.phase}`);
    const { token } = seats[current.game.turn];
    const [status, next] = await call(path + '/action', { ...action, version: current.version }, token);
    assert.equal(status, 200);
    current = next;
  }
  assert.notEqual(current.game.winner, null);
  const rematch = { type: 'rematch', version: current.version };
  assert.equal((await call(path + '/action', rematch, guest.token))[0], 400);
  const [rematched, fresh] = await call(path + '/action', rematch, host.token);
  assert.equal(rematched, 200);
  assert.equal(fresh.game.winner, null);
  assert.deepEqual(fresh.game.players.map(player => [player.at, player.cash]), seats.map(() => ['home', 300]));
  assert.equal((await call(path, undefined, guest.token))[1].seat, guest.seat);
});

test('passing an away player resolves their pending card and clears remaining rolls', () => {
  const game = createGame([{ id: 0, name: 'River' }, { id: 1, name: 'Ash' }], max => max - 1);
  play(game, 0, { type: 'fuel' });
  play(game, 0, { type: 'roll' }, () => 2);
  play(game, 0, { type: 'route', choice: 'market' });
  assert.equal(game.phase, 'draw');
  passAwayTurn(game);
  assert.equal(game.lastCard.player, 'River');
  assert.equal(game.players[0].cash, 300);
  assert.equal(game.players[0].at, 'bridge');
  assert.equal(game.prepaid, false);
  assert.equal(game.turn, 1);
});

test('paid fuel and a dice booth payout resolve independently of the movement roll', () => {
  const game = createGame([{ id: 0, name: 'River' }, { id: 1, name: 'Ash' }], max => max - 1);
  assert.equal(play(game, 0, { type: 'fuel' }), true);
  assert.equal(play(game, 0, { type: 'fuel' }), false);
  assert.equal(play(game, 0, { type: 'roll' }, () => 2), true);
  assert.equal(play(game, 0, { type: 'route', choice: 'quay' }), true);
  assert.equal(game.phase, 'dice');
  assert.equal(play(game, 0, { type: 'guess', choice: 7 }), false);
  assert.equal(play(game, 0, { type: 'guess', choice: 6 }, () => 5), true);
  assert.equal(game.players[0].cash, 350);
  assert.equal(game.players[0].at, 'arcade');
  assert.equal(game.die, 3);
  assert.equal(game.phase, 'roll');
  assert.equal(play(game, 0, { type: 'roll' }, () => 5), true);
  assert.equal(game.players[0].at, 'airport');
  assert.equal(game.turn, 1);
});

test('an unpaid roadside bill sends a traveler back to the bank and clears prepaid fuel', () => {
  const game = createGame([{ id: 0, name: 'River' }, { id: 1, name: 'Ash' }], max => max - 1);
  const player = game.players[0];
  player.cash = 150;
  play(game, 0, { type: 'fuel' });
  play(game, 0, { type: 'roll' }, () => 5);
  play(game, 0, { type: 'route', choice: 'orchard' });
  assert.equal(game.phase, 'bonus');
  play(game, 0, { type: 'roll' }, () => 0);
  assert.equal(player.at, 'meadow');
  assert.equal(player.cash, 75);
  assert.equal(game.prepaid, false);
  assert.equal(game.turn, 1);
});

test('the airport cancels paid and earned extra rolls', () => {
  const game = createGame([{ id: 0, name: 'River' }, { id: 1, name: 'Ash' }], max => max - 1);
  play(game, 0, { type: 'fuel' });
  play(game, 0, { type: 'roll' }, () => 5);
  play(game, 0, { type: 'route', choice: 'market' });
  assert.equal(game.players[0].at, 'airport');
  assert.equal(game.prepaid, false);
  assert.equal(game.remaining, 0);
  assert.equal(game.turn, 1);
  play(game, 1, { type: 'roll' }, () => 0);
  assert.equal(game.phase, 'resort');
});

test('the return ferry charges the fare and skips the overlook without another roll', () => {
  const game = createGame([{ id: 0, name: 'River' }, { id: 1, name: 'Ash' }], max => max - 1);
  const player = game.players[0];
  play(game, 0, { type: 'roll' }, () => 5);
  play(game, 0, { type: 'route', choice: 'market' });
  play(game, 1, { type: 'roll' }, () => 0);
  play(game, 0, { type: 'resort', choice: 'inn' });
  play(game, 0, { type: 'roll' }, () => 1);
  assert.equal(game.phase, 'transfer');
  assert.equal(play(game, 0, { type: 'transfer', choice: true }), true);
  assert.equal(player.cash, 125);
  assert.equal(player.at, 'picnic');
  assert.equal(game.die, 2);
  assert.equal(game.turn, 1);
});

test('a bank passed earlier becomes a checkpoint and the shuttle charges its fare', () => {
  const game = createGame([{ id: 0, name: 'River' }, { id: 1, name: 'Ash' }], max => max - 1);
  const player = game.players[0];
  play(game, 0, { type: 'roll' }, () => 4);
  play(game, 0, { type: 'route', choice: 'orchard' });
  assert.equal(game.phase, 'shuttle');
  assert.equal(player.checkpoint, 'meadow');
  assert.equal(player.cash, 300);
  play(game, 0, { type: 'shuttle', choice: true });
  assert.equal(player.at, 'airport');
  assert.equal(player.cash, 225);
  play(game, 1, { type: 'roll' }, () => 0);
  play(game, 0, { type: 'resort', choice: 'lodge' });
  play(game, 0, { type: 'roll' }, () => 0);
  assert.equal(player.at, 'lodge');
  assert.equal(player.cash, 25);
  assert.equal(player.checkpoint, null);
  assert.equal(game.turn, 1);
});
