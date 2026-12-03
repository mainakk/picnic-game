export const board = {
  home: { name: 'Home', x: 8, y: 72, next: ['fork'] },
  fork: { name: 'Crossroads', x: 22, y: 53, next: ['market', 'orchard', 'quay'] },
  market: { name: 'Market · −₹50', x: 35, y: 32, cash: -50, next: ['bridge'] },
  bridge: { name: 'Bridge · draw a card', x: 51, y: 28, card: true, next: ['toll'] },
  toll: { name: 'Tollgate · −₹50', x: 61, y: 30, cash: -50, next: ['airport'] },
  quay: { name: 'Quay', x: 12, y: 40, next: ['arcade'] },
  arcade: { name: 'Dice booth · ₹150 prize', x: 24, y: 22, prize: 150, next: ['lantern'] },
  lantern: { name: 'Lantern lane', x: 40, y: 18, next: ['streetFair'] },
  streetFair: { name: 'Street fair · +₹75', x: 51, y: 12, cash: 75, next: ['bridge'] },
  orchard: { name: 'Orchard · +₹50', x: 20, y: 72, cash: 50, next: ['meadow'] },
  meadow: { name: 'Meadow bank · +₹100', x: 34, y: 81, bank: 100, next: ['stand'] },
  stand: { name: 'Farm stand · +₹50', x: 44, y: 66, cash: 50, next: ['shuttle'] },
  shuttle: { name: 'Shuttle · ₹75', x: 54, y: 52, shuttle: 75, next: ['windsock'] },
  windsock: { name: 'Windsock lane', x: 64, y: 64, next: ['service'] },
  service: { name: 'Service stop · −₹75', x: 65, y: 54, cash: -75, next: ['airport'] },
  airport: { name: 'Airport', x: 67, y: 43, next: [] },
  lodge: { name: 'Lodge · ₹200', x: 79, y: 25, fare: 200, next: ['spa'] },
  spa: { name: 'Spa · −₹100', x: 91, y: 43, cash: -100, next: ['picnic'] },
  inn: { name: 'Inn · ₹100', x: 76, y: 56, fare: 100, next: ['bakery'] },
  bakery: { name: 'Bakery · −₹50', x: 78, y: 70, cash: -50, next: ['ferry'] },
  ferry: { name: 'Ferry · ₹75', x: 90, y: 76, transfer: { price: 75, to: 'picnic' }, next: ['overlook'] },
  camp: { name: 'Campsite · free', x: 59, y: 83, fare: 0, next: ['boardwalk'] },
  boardwalk: { name: 'Boardwalk', x: 63, y: 92, next: ['creek'] },
  creek: { name: 'Creek bank · +₹100', x: 74, y: 91, bank: 100, next: ['grove'] },
  grove: { name: 'Draw a card', x: 88, y: 91, card: true, next: ['roadwork'] },
  roadwork: { name: 'Roadwork · skip a turn', x: 94, y: 81, delay: true, next: ['overlook'] },
  overlook: { name: 'Overlook', x: 91, y: 64, next: ['picnic'] },
  picnic: { name: 'Picnic stop', x: 74, y: 11, next: ['lookout'] },
  lookout: { name: 'Fire tower', x: 63, y: 9, next: ['trail'] },
  trail: { name: 'Trailhead', x: 30, y: 9, next: ['finish'] },
  finish: { name: 'Home again', x: 8, y: 13, next: [] }
};

export const resorts = ['lodge', 'inn', 'camp'];
export const fuelPrice = 100;
const deck = [
  { name: 'A roadside raffle pays ₹100.', cash: 100 },
  { name: 'You replace a flat tire for ₹50.', cash: -50 },
  { name: 'A neighbor buys your spare picnic basket for ₹50.', cash: 50 },
  { name: 'You stop to help a stranded cyclist. Miss a turn.', skip: true },
  { name: 'Your spare map sells for ₹75.', cash: 75 },
  { name: 'A torn tent needs a ₹75 patch.', cash: -75 },
  { name: 'The trail cleanup crew pays you ₹125.', cash: 125 },
  { name: 'You wait out a thunderstorm. Miss a turn.', skip: true },
  { name: 'You deliver fresh bread to a trail shelter. Collect ₹75.', cash: 75 },
  { name: 'A wind gust breaks your umbrella. Pay ₹25 for a replacement.', cash: -25 },
  { name: 'Your photo wins the visitor center contest. Collect ₹150.', cash: 150 },
  { name: 'A closed bridge holds up traffic. Miss a turn.', skip: true }
];

export function createGame(players, randomInt) {
  const cards = [...deck];
  for (let i = cards.length - 1; i > 0; i--) {
    const j = randomInt(i + 1);
    [cards[i], cards[j]] = [cards[j], cards[i]];
  }
  return {
    players: players.map(({ id, name }) => ({ id, name, at: 'home', cash: 300, skip: false })),
    turn: 0, phase: 'prepare', remaining: 0, die: null, winner: null, cards,
    prepaid: false, lastCard: null,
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
  game.phase = game.players[game.turn].at === 'airport' ? 'resort' : 'prepare';
  game.remaining = 0;
  game.prepaid = false;
}

function settleCash(game, player, amount) {
  if (player.cash + amount < 0) {
    const checkpoint = player.checkpoint ?? player.resort ?? 'home';
    player.at = checkpoint;
    player.cash = Math.max(0, player.cash + amount + (board[checkpoint].bank ?? 100));
    game.log.unshift(`${player.name} returns to ${board[checkpoint].name.split(' · ')[0]} for emergency funds.`);
    nextTurn(game);
    return false;
  }
  player.cash += amount;
  game.log.unshift(`${player.name} ${amount < 0 ? 'pays' : 'collects'} ₹${Math.abs(amount)}.`);
  return true;
}

function afterLanding(game, player) {
  if (player.at === 'airport' || player.skip) nextTurn(game);
  else if (game.die === 6) game.phase = 'bonus';
  else if (game.prepaid) {
    game.prepaid = false;
    game.phase = 'roll';
  } else nextTurn(game);
}

function drawCard(game, player) {
  const card = game.cards.shift();
  game.cards.push(card);
  game.lastCard = { ...card, player: player.name };
  game.log.unshift(card.name);
  if (card.skip) player.skip = true;
  return !card.cash || settleCash(game, player, card.cash);
}

export function passAwayTurn(game) {
  const player = game.players[game.turn];
  game.log.unshift(`${player.name} is away. The host passes their turn.`);
  if (game.phase !== 'draw' || drawCard(game, player)) nextTurn(game);
  game.log.length = Math.min(game.log.length, 30);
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
    if (board[player.at].bank) player.checkpoint = player.at;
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
  if ((square.cash || square.bank) && !settleCash(game, player, square.cash ?? square.bank)) return;
  if (square.delay) player.skip = true;
  if (square.card) game.phase = 'draw';
  else if (square.prize) game.phase = 'dice';
  else if (square.shuttle && player.cash >= square.shuttle) game.phase = 'shuttle';
  else if (square.transfer && player.cash >= square.transfer.price) game.phase = 'transfer';
  else afterLanding(game, player);
}

export function play(game, seat, action, randomInt) {
  const player = game.players[game.turn];
  if (game.winner !== null || seat !== player.id) return false;
  const { type, choice } = action;
  if (game.phase === 'resort' && type === 'resort' && resorts.includes(choice)) {
    const { fare, name } = board[choice];
    if (player.cash < fare) return false;
    player.cash -= fare;
    player.at = choice;
    player.resort = choice;
    player.checkpoint = null;
    player.returning = true;
    game.phase = 'prepare';
    game.log.unshift(`${player.name} checks in at ${name.split(' · ')[0]}.`);
  } else if (game.phase === 'route' && type === 'route' && board[player.at].next.includes(choice)) {
    walk(game, player, choice);
  } else if (game.phase === 'bonus' && type === 'cash') {
    settleCash(game, player, 50);
    if (game.prepaid) {
      game.prepaid = false;
      game.phase = 'roll';
    } else nextTurn(game);
  } else if (game.phase === 'prepare' && type === 'fuel' && player.cash >= fuelPrice) {
    settleCash(game, player, -fuelPrice);
    game.prepaid = true;
    game.phase = 'roll';
  } else if (game.phase === 'draw' && type === 'draw') {
    if (drawCard(game, player)) afterLanding(game, player);
  } else if (game.phase === 'dice' && type === 'guess' && Number.isInteger(choice) && choice >= 1 && choice <= 6) {
    const result = 1 + randomInt(6);
    game.log.unshift(`${player.name} picks ${choice}. The booth rolls ${result}.`);
    if (result === choice) settleCash(game, player, board[player.at].prize);
    afterLanding(game, player);
  } else if (game.phase === 'shuttle' && type === 'shuttle' && typeof choice === 'boolean') {
    if (choice) {
      settleCash(game, player, -board[player.at].shuttle);
      player.at = 'airport';
      game.log.unshift(`${player.name} takes the shuttle to the airport.`);
    }
    afterLanding(game, player);
  } else if (game.phase === 'transfer' && type === 'transfer' && typeof choice === 'boolean') {
    if (choice) {
      const { price, to } = board[player.at].transfer;
      settleCash(game, player, -price);
      player.at = to;
      game.log.unshift(`${player.name} takes the ferry to the picnic stop.`);
    }
    afterLanding(game, player);
  } else if (['prepare', 'roll', 'bonus'].includes(game.phase) && type === 'roll') {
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
