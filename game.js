export const board = {
  home: { name: 'Home', x: 8, y: 72, next: ['fork'] },
  fork: { name: 'Crossroads', x: 23, y: 55, next: ['market', 'orchard'] },
  market: { name: 'Market · −₹50', x: 36, y: 27, cash: -50, next: ['bridge'] },
  bridge: { name: 'Draw a card', x: 52, y: 27, card: true, next: ['airport'] },
  orchard: { name: 'Orchard · +₹50', x: 24, y: 79, cash: 50, next: ['meadow'] },
  meadow: { name: 'Meadow', x: 39, y: 79, next: ['stand'] },
  stand: { name: 'Farm stand · +₹50', x: 53, y: 63, cash: 50, next: ['airport'] },
  airport: { name: 'Airport', x: 67, y: 43, next: [] },
  lodge: { name: 'Lodge · ₹200', x: 79, y: 25, fare: 200, next: ['spa'] },
  spa: { name: 'Spa · −₹100', x: 91, y: 43, cash: -100, next: ['picnic'] },
  inn: { name: 'Inn · ₹100', x: 76, y: 56, fare: 100, next: ['bakery'] },
  bakery: { name: 'Bakery · −₹50', x: 78, y: 70, cash: -50, next: ['overlook'] },
  camp: { name: 'Campsite · free', x: 64, y: 78, fare: 0, next: ['creek'] },
  creek: { name: 'Creek', x: 74, y: 91, next: ['grove'] },
  grove: { name: 'Draw a card', x: 89, y: 87, card: true, next: ['overlook'] },
  overlook: { name: 'Overlook', x: 91, y: 64, next: ['picnic'] },
  picnic: { name: 'Picnic stop', x: 61, y: 11, next: ['trail'] },
  trail: { name: 'Trailhead', x: 32, y: 11, next: ['finish'] },
  finish: { name: 'Home again', x: 9, y: 31, next: [] }
};

export const resorts = ['lodge', 'inn', 'camp'];
const deck = [
  { name: 'A roadside raffle pays ₹100.', cash: 100 },
  { name: 'You replace a flat tire for ₹50.', cash: -50 },
  { name: 'A neighbor buys your spare picnic basket for ₹50.', cash: 50 },
  { name: 'You stop to help a stranded cyclist. Miss a turn.', skip: true }
];

export function createGame(players, randomInt) {
  const cards = [...deck];
  for (let i = cards.length - 1; i > 0; i--) {
    const j = randomInt(i + 1);
    [cards[i], cards[j]] = [cards[j], cards[i]];
  }
  return {
    players: players.map(({ id, name }) => ({ id, name, at: 'home', cash: 300, skip: false })),
    turn: 0, phase: 'roll', remaining: 0, die: null, winner: null, cards,
    log: [`The trip begins. ${players[0].name} goes first.`]
  };
}

function nextTurn(game) {
  do {
    game.turn = (game.turn + 1) % game.players.length;
    const player = game.players[game.turn];
    if (!player.skip) break;
    player.skip = false;
    game.log.unshift(`${player.name} misses a turn.`);
  } while (true);
  game.phase = game.players[game.turn].at === 'airport' ? 'resort' : 'roll';
  game.remaining = 0;
}

function settleCash(game, player, amount) {
  if (player.cash + amount < 0) {
    player.cash = 0;
    player.skip = true;
    game.log.unshift(`${player.name} spends their remaining cash and misses a turn for roadside work.`);
    return;
  }
  player.cash += amount;
  game.log.unshift(`${player.name} ${amount < 0 ? 'pays' : 'collects'} ₹${Math.abs(amount)}.`);
}

function returnDistance(at) {
  let distance = 0;
  while (at !== 'finish') {
    at = board[at].next[0];
    distance++;
  }
  return distance;
}

function walk(game, player, firstStep) {
  if (firstStep) {
    player.at = firstStep;
    game.remaining--;
  }
  while (game.remaining && player.at !== 'airport') {
    const next = board[player.at].next;
    if (next.length > 1) {
      game.phase = 'route';
      return;
    }
    player.at = next[0];
    game.remaining--;
  }
  if (player.at === 'finish') {
    game.winner = player.id;
    game.phase = 'finished';
    game.log.unshift(`${player.name} makes it home first!`);
    return;
  }
  const square = board[player.at];
  game.log.unshift(`${player.name} reaches ${square.name.split(' · ')[0]}.`);
  if (square.cash) settleCash(game, player, square.cash);
  if (square.card) {
    const card = game.cards.shift();
    game.cards.push(card);
    game.log.unshift(card.name);
    if (card.cash) settleCash(game, player, card.cash);
    if (card.skip) player.skip = true;
  }
  if (game.die === 6 && player.at !== 'airport' && !player.skip) {
    game.phase = 'bonus';
  } else {
    nextTurn(game);
  }
}

export function play(game, seat, action, randomInt) {
  const player = game.players[game.turn];
  if (game.winner || seat !== player.id) return false;
  const { type, choice } = action;
  if (game.phase === 'resort' && type === 'resort' && resorts.includes(choice)) {
    const { fare, name } = board[choice];
    if (player.cash < fare) return false;
    player.cash -= fare;
    player.at = choice;
    player.returning = true;
    game.phase = 'roll';
    game.log.unshift(`${player.name} checks in at ${name.split(' · ')[0]}.`);
  } else if (game.phase === 'route' && type === 'route' && board[player.at].next.includes(choice)) {
    walk(game, player, choice);
  } else if (game.phase === 'bonus' && type === 'cash') {
    settleCash(game, player, 50);
    nextTurn(game);
  } else if ((game.phase === 'roll' || game.phase === 'bonus') && type === 'roll') {
    game.die = 1 + randomInt(6);
    game.log.unshift(`${player.name} rolls a ${game.die}.`);
    if (player.returning && game.die > returnDistance(player.at)) {
      game.log.unshift('An exact roll is needed to reach home.');
      nextTurn(game);
    } else {
      game.remaining = game.die;
      walk(game, player);
    }
  } else {
    return false;
  }
  game.log.length = Math.min(game.log.length, 30);
  return true;
}
