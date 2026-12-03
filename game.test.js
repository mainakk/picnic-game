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
  assert.equal(game.players[0].cash, 400);
  move(1, 'roll', 1);
  move(0, 'roll', 6);
  assert.equal(game.players[0].at, 'airport');
  move(1, 'roll', 5);
  move(1, 'route', 'orchard');
  assert.equal(game.phase, 'resort');
  move(0, 'resort', 'lodge');
  assert.equal(game.players[0].cash, 200);
  move(0, 'roll', 6);
  assert.equal(game.players[0].at, 'lodge');
  move(1, 'resort', 'camp');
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
