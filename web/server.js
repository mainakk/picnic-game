import { createServer } from 'node:http';
import { randomBytes, randomInt } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { createGame, passAwayTurn, play } from './game.js';

const rooms = new Map();
const lifetime = 12 * 60 * 60 * 1000;
const awayAfter = 45_000;
const files = new Map([
  ['/', ['public/index.html', 'text/html']],
  ['/app.js', ['public/app.js', 'text/javascript']],
  ['/style.css', ['public/style.css', 'text/css']],
  ['/rulebook', ['RULEBOOK.md', 'text/plain']],
  ['/game.js', ['game.js', 'text/javascript']]
]);

function json(response, status, value) {
  response.writeHead(status, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' });
  response.end(JSON.stringify(value));
}

async function body(request) {
  let data = '';
  for await (const chunk of request) {
    data += chunk;
    if (data.length > 4096) throw new Error('Request is too large.');
  }
  const value = JSON.parse(data);
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw new Error('Invalid request.');
  return value;
}

function snapshot(room, seat) {
  const { cards, ...game } = room.game ?? {};
  const now = Date.now();
  return {
    code: room.code, version: room.version, seat: seat.id,
    players: room.seats.map(({ id, name, seen }) => ({ id, name, away: now - seen >= awayAfter })),
    game: room.game ? game : null
  };
}

function addSeat(room, name) {
  const seat = { id: room.seats.length, name, token: randomBytes(24).toString('hex'), seen: Date.now() };
  room.seats.push(seat);
  room.version++;
  return seat;
}

const server = createServer(async (request, response) => {
  try {
    const { pathname } = new URL(request.url, 'http://localhost');
    if (request.method === 'GET' && pathname === '/health') {
      return json(response, 200, { status: 'ok' });
    }
    if (request.method === 'GET' && files.has(pathname)) {
      const [path, type] = files.get(pathname);
      const content = await readFile(new URL(path, import.meta.url));
      response.writeHead(200, { 'Content-Type': `${type}; charset=utf-8` });
      return response.end(content);
    }
    const match = /^\/api\/rooms\/([a-f0-9]{12})(?:\/(join|action))?$/.exec(pathname);
    const create = request.method === 'POST' && pathname === '/api/rooms';
    if (!match && !create) return json(response, 404, { error: 'Page not found.' });
    const input = request.method === 'POST' ? await body(request) : {};
    const joining = request.method === 'POST' && match?.[2] === 'join';
    let room = match ? rooms.get(match[1]) : null;
    if (create || joining) {
      const name = typeof input.name === 'string' ? input.name.trim() : '';
      if (!name || name.length > 24) return json(response, 400, { error: 'Enter a name of 1–24 characters.' });
      if (create) {
        if (rooms.size >= 500) return json(response, 503, { error: 'Room capacity reached.' });
        const code = randomBytes(6).toString('hex');
        room = { code, version: 0, seats: [], game: null, updated: Date.now() };
        rooms.set(code, room);
      }
      if (!room) return json(response, 404, { error: 'Room expired or does not exist.' });
      if (room.game || room.seats.length >= 6) return json(response, 409, { error: 'This room is full or has started.' });
      const seat = addSeat(room, name);
      room.updated = Date.now();
      return json(response, 201, { ...snapshot(room, seat), token: seat.token });
    }
    if (!room) return json(response, 404, { error: 'Room expired or does not exist.' });
    const seat = room.seats.find(({ token }) => request.headers.authorization === `Bearer ${token}`);
    if (!seat) return json(response, 401, { error: 'Your seat could not be verified.' });
    seat.seen = Date.now();
    if (request.method === 'GET' && !match[2]) return json(response, 200, snapshot(room, seat));
    if (request.method !== 'POST' || match[2] !== 'action') return json(response, 405, { error: 'Method not allowed.' });
    if (input.version !== room.version) return json(response, 409, { ...snapshot(room, seat), error: 'The room changed. Try again.' });
    const canStart = input.type === 'start' && !room.game && room.seats.length >= 2;
    const canRematch = input.type === 'rematch' && room.game?.phase === 'finished';
    if (seat.id === 0 && (canStart || canRematch)) {
      room.game = createGame(room.seats, randomInt);
    } else if (seat.id === 0 && input.type === 'pass-away' && room.game?.winner === null &&
      Date.now() - room.seats[room.game.turn].seen >= awayAfter) {
      passAwayTurn(room.game);
    } else if (!room.game || !play(room.game, seat.id, input, randomInt)) {
      return json(response, 400, { error: 'That move is unavailable.' });
    }
    room.version++;
    room.updated = Date.now();
    return json(response, 200, snapshot(room, seat));
  } catch {
    return json(response, 400, { error: 'Could not process the request.' });
  }
});

setInterval(() => {
  for (const [code, room] of rooms) {
    if (Date.now() - room.updated > lifetime) rooms.delete(code);
  }
}, 60_000).unref();

const port = Number(process.env.PORT ?? 3000);
server.listen(port, process.env.HOST ?? '127.0.0.1', () => {
  console.log(`Picnic Game listening on port ${server.address().port}`);
});
