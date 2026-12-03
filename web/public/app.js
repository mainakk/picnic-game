import { board, fuelPrice, resorts } from '/game.js';

const byId = id => document.getElementById(id);
const invite = new URL(location.href).searchParams.get('room');
const storageKey = code => `picnic-seat-${code}`;
const colors = ['#9f4435', '#235e85', '#535380', '#47632e', '#88436d', '#795014'];
const map = byId('map');
const tiles = new Map();
const routes = {
  market: '#a95836', bridge: '#a95836', toll: '#a95836',
  quay: '#8b527d', arcade: '#8b527d', lantern: '#8b527d', streetFair: '#8b527d', plaza: '#8b527d',
  orchard: '#527346', meadow: '#527346', stand: '#527346', shuttle: '#527346', windsock: '#527346', service: '#527346', apron: '#527346',
  lodge: '#916524', spa: '#916524',
  inn: '#337883', bakery: '#337883', ferry: '#337883',
  camp: '#4d6997', boardwalk: '#4d6997', creek: '#4d6997', grove: '#4d6997', roadwork: '#4d6997', turnout: '#4d6997'
};
let token = invite && sessionStorage.getItem(storageKey(invite));
let room;
let pending = false;

function element(tag, content, className) {
  const node = document.createElement(tag);
  if (content) node.textContent = content;
  if (className) node.className = className;
  return node;
}

for (const [id, square] of Object.entries(board)) {
  const [name, effect] = square.name.split(' · ');
  const tile = element('div', '', ['home', 'airport', 'finish'].includes(id) ? 'square anchor' : 'square');
  tile.style.gridColumn = square.col;
  tile.style.gridRow = square.row;
  tile.style.setProperty('--route', routes[square.route ?? id] ?? '#536047');
  if (square.bank) tile.classList.add('bank');
  const tokens = element('div', '', 'tokens');
  tile.append(element('span', name, 'square-name'));
  if (effect) tile.append(element('span', effect, 'square-effect'));
  tile.append(tokens);
  for (const id of square.next) {
    const next = board[id];
    const direction = next.col > square.col ? 'east' : next.col < square.col ? 'west'
      : next.row > square.row ? 'south' : 'north';
    const arrow = element('span', '›', `road-arrow ${direction}`);
    arrow.setAttribute('aria-hidden', 'true');
    tile.append(arrow);
  }
  map.append(tile);
  tiles.set(id, tokens);
}

new ResizeObserver(() => {
  const canvas = byId('roads');
  const width = map.clientWidth;
  const height = map.clientHeight;
  const scale = devicePixelRatio;
  canvas.width = width * scale;
  canvas.height = height * scale;
  const pen = canvas.getContext('2d');
  pen.scale(scale, scale);
  pen.lineWidth = 3;
  pen.setLineDash([6, 5]);
  const bounds = map.getBoundingClientRect();
  const center = id => {
    const box = tiles.get(id).parentElement.getBoundingClientRect();
    return [box.left - bounds.left + box.width / 2, box.top - bounds.top + box.height / 2];
  };
  for (const [id, from] of Object.entries(board)) {
    const shortcut = from.transfer?.to ?? (from.shuttle ? 'airport' : null);
    const destinations = id === 'airport' ? resorts : shortcut ? [shortcut] : [];
    for (const destination of destinations) {
      pen.strokeStyle = routes[destination] ?? routes[id] ?? '#68775b';
      const [startX, startY] = center(id);
      const [x, y] = center(destination);
      pen.beginPath();
      pen.moveTo(startX, startY);
      if (id === 'airport') {
        pen.bezierCurveTo(startX, startY - 140, x - 100, y, x, y);
      } else if (id === 'ferry') {
        pen.bezierCurveTo(startX + 170, startY - 70, x + 170, y + 90, x, y);
      } else {
        pen.quadraticCurveTo((startX + x) / 2 - 20, (startY + y) / 2 + 30, x, y);
      }
      pen.stroke();
    }
  }
}).observe(map);

async function request(path, input) {
  const response = await fetch(path, {
    method: input ? 'POST' : 'GET',
    headers: {
      ...(input && { 'Content-Type': 'application/json' }),
      ...(token && { Authorization: `Bearer ${token}` })
    },
    body: input && JSON.stringify(input)
  });
  const result = await response.json();
  if (result.error) {
    if (result.game !== undefined) update(result);
    const error = new Error(result.error);
    error.status = response.status;
    throw error;
  }
  return result;
}

function marker(player) {
  const token = element('span', String(player.id + 1), 'token');
  token.style.background = colors[player.id];
  token.title = player.name;
  token.setAttribute('aria-label', player.name);
  return token;
}

function actionButton(label, type, choice, disabled = false) {
  const button = element('button', label);
  button.disabled = disabled;
  button.onclick = () => act(type, choice);
  byId('actions').append(button);
}

function update(next) {
  if (room && next.version < room.version) return;
  if (room?.version === next.version && next.players.every((player, i) => player.away === room.players[i].away)) return;
  room = next;
  const { game, players, seat, code } = room;
  byId('entry').hidden = true;
  byId('lobby').hidden = Boolean(game);
  byId('match').hidden = !game;
  if (!game) {
    byId('invite').value = `${location.origin}/?room=${code}`;
    byId('members').replaceChildren(...players.map(player => element(
      'li', `${player.name}${player.id === 0 ? ' · Host' : ''}${player.away ? ' · Away' : ''}`
    )));
    byId('start').hidden = seat !== 0;
    byId('start').disabled = players.length < 2;
    return;
  }
  const active = game.players[game.turn];
  const mine = active.id === seat;
  const titles = {
    prepare: 'Ready to travel', roll: 'Roll the die', route: 'Choose a route',
    resort: 'Choose a resort', bonus: 'Take a bonus', dice: 'Pick a number',
    shuttle: 'Take the shuttle?', transfer: 'Catch the ferry?', draw: 'Draw a dispatch'
  };
  byId('turn').textContent = game.winner !== null
    ? `${game.players[game.winner].name} wins!`
    : mine ? titles[game.phase] : `${active.name}’s turn`;
  byId('die').textContent = game.die === null ? '' : `Last roll: ${game.die}`;
  byId('event-card').hidden = !game.lastCard;
  byId('card-text').textContent = game.lastCard?.name ?? '';
  byId('card-player').textContent = game.lastCard ? `Drawn by ${game.lastCard.player}` : '';
  byId('actions').replaceChildren();
  if (game.winner !== null && seat === 0) actionButton('Start rematch', 'rematch');
  if (game.winner === null && seat === 0 && players[active.id].away) actionButton('Pass away player’s turn', 'pass-away');
  if (mine && game.winner === null) {
    if (['prepare', 'roll', 'bonus'].includes(game.phase)) actionButton('Roll die', 'roll');
    if (game.phase === 'prepare') actionButton(`Extra roll · ₹${fuelPrice}`, 'fuel', undefined, active.cash < fuelPrice);
    if (game.phase === 'bonus') actionButton('Take ₹50', 'cash');
    if (game.phase === 'draw') actionButton('Draw card', 'draw');
    if (game.phase === 'dice') {
      for (let pick = 1; pick <= 6; pick++) actionButton(String(pick), 'guess', pick);
    }
    if (game.phase === 'shuttle') {
      actionButton(`Airport shuttle · ₹${board[active.at].shuttle}`, 'shuttle', true);
      actionButton('Keep driving', 'shuttle', false);
    }
    if (game.phase === 'transfer') {
      actionButton(`Take ferry · ₹${board[active.at].transfer.price}`, 'transfer', true);
      actionButton('Keep driving', 'transfer', false);
    }
    if (game.phase === 'route') {
      for (const id of board[active.at].next) actionButton(board[id].name, 'route', id);
    }
    if (game.phase === 'resort') {
      for (const id of resorts) actionButton(board[id].name, 'resort', id, active.cash < board[id].fare);
    }
  }
  for (const stack of tiles.values()) stack.replaceChildren();
  byId('players').replaceChildren(...game.players.map(player => {
    tiles.get(player.at).append(marker(player));
    const item = element('li');
    item.append(marker(player), document.createTextNode(
      `${player.name}${player.id === seat ? ' (you)' : ''} · ₹${player.cash} · ${board[player.at].name.split(' · ')[0]}${players[player.id].away ? ' · Away' : ''}`
    ));
    return item;
  }));
  byId('log').replaceChildren(...game.log.map(line => element('li', line)));
}

async function act(type, choice) {
  if (pending) return;
  pending = true;
  byId('status').textContent = '';
  try {
    update(await request(`/api/rooms/${room.code}/action`, { type, choice, version: room.version }));
  } catch (error) {
    byId('status').textContent = error.message;
  } finally {
    pending = false;
  }
}

async function refresh() {
  try {
    if (token && !pending) {
      const next = await request(`/api/rooms/${invite ?? room.code}`);
      update(next);
      if (byId('status').dataset.connection) byId('status').textContent = '';
      delete byId('status').dataset.connection;
    }
  } catch (error) {
    if (error.status === 401 || error.status === 404) {
      sessionStorage.removeItem(storageKey(invite ?? room.code));
      token = null;
      room = null;
      byId('lobby').hidden = byId('match').hidden = true;
      byId('entry').hidden = false;
    } else {
      byId('status').dataset.connection = 'retry';
    }
    byId('status').textContent = error.message;
  } finally {
    setTimeout(refresh, 1000);
  }
}

if (invite) {
  byId('entry-title').textContent = 'Join the trip';
  byId('join-button').textContent = 'Join room';
}
byId('join').onsubmit = async event => {
  event.preventDefault();
  byId('join-button').disabled = true;
  try {
    const path = invite ? `/api/rooms/${encodeURIComponent(invite)}/join` : '/api/rooms';
    const result = await request(path, { name: byId('name').value });
    token = result.token;
    sessionStorage.setItem(storageKey(result.code), token);
    history.replaceState(null, '', `/?room=${result.code}`);
    byId('status').textContent = '';
    update(result);
  } catch (error) {
    byId('status').textContent = error.message;
  } finally {
    byId('join-button').disabled = false;
  }
};
byId('start').onclick = () => act('start');
byId('find-player').onclick = () => {
  const player = room.game.players[room.seat];
  tiles.get(player.at).scrollIntoView({ block: 'nearest', inline: 'center' });
};
byId('copy').onclick = async () => {
  try {
    await navigator.clipboard.writeText(byId('invite').value);
    byId('status').textContent = 'Invite link copied.';
  } catch {
    byId('invite').select();
    byId('status').textContent = 'Copy the selected invite link.';
  }
};
refresh();
