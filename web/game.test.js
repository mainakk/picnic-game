import { test } from 'node:test';
import assert from 'node:assert/strict';
import { once } from 'node:events';
import { spawn } from 'node:child_process';
import { createGame, play } from './game.js';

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
  move(0, 'roll', 4);
  assert.equal(game.winner, 0);
  assert.equal(game.phase, 'finished');
});

test('two clients can join, start, reconnect, and reject a duplicate roll', async t => {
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
  for (const path of ['/', '/app.js', '/game.js', '/style.css']) {
    assert.equal((await fetch(base + path)).status, 200);
  }
  const [created, host] = await call('/api/rooms', { name: 'River' });
  assert.equal(created, 201);
  const path = `/api/rooms/${host.code}`;
  const [joined, guest] = await call(path + '/join', { name: 'Ash' });
  assert.equal(joined, 201);
  assert.equal((await call(path))[0], 401);
  const [started, state] = await call(path + '/action', { type: 'start', version: guest.version }, host.token);
  assert.equal(started, 200);
  assert.equal(state.game.cards, undefined);
  const roll = { type: 'roll', version: state.version };
  const [moved, updated] = await call(path + '/action', roll, host.token);
  assert.equal(moved, 200);
  assert.equal((await call(path + '/action', roll, host.token))[0], 409);
  assert.deepEqual((await call(path, undefined, guest.token))[1].game, updated.game);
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
  assert.equal(play(game, 0, { type: 'roll' }, () => 3), true);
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
