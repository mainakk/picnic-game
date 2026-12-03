export const board = {
  home: { name: 'Home', col: 2, row: 11, next: ['fork'] },
  fork: { name: 'Crossroads', col: 2, row: 10, next: ['market', 'orchard', 'quay'] },
  market: { name: 'Market · −₹50', col: 2, row: 9, cash: -50, next: ['bridge'] },
  bridge: { name: 'Bridge · draw a card', col: 2, row: 8, card: true, next: ['toll'] },
  toll: { name: 'Tollgate · −₹50', col: 3, row: 8, cash: -50, next: ['airport'] },
  quay: { name: 'Quay', col: 1, row: 10, next: ['arcade'] },
  arcade: { name: 'Dice booth · ₹150 prize', col: 1, row: 9, prize: 150, next: ['lantern'] },
  lantern: { name: 'Lantern lane', col: 1, row: 8, next: ['streetFair'] },
  streetFair: { name: 'Street fair · +₹75', col: 1, row: 7, cash: 75, next: ['plaza'] },
  orchard: { name: 'Orchard · +₹50', col: 3, row: 10, cash: 50, next: ['meadow'] },
  meadow: { name: 'Meadow bank · +₹100', col: 4, row: 10, bank: 100, next: ['stand'] },
  stand: { name: 'Farm stand · +₹50', col: 5, row: 10, cash: 50, next: ['shuttle'] },
  shuttle: { name: 'Shuttle · ₹75', col: 6, row: 10, shuttle: 75, next: ['windsock'] },
  windsock: { name: 'Windsock lane', col: 6, row: 9, next: ['service'] },
  service: { name: 'Service stop · −₹75', col: 6, row: 8, cash: -75, next: ['apron'] },
  airport: { name: 'Airport', col: 4, row: 8, next: [] },
  lodge: { name: 'Lodge · ₹200', col: 8, row: 6, fare: 200, next: ['spa'] },
  spa: { name: 'Spa · −₹100', col: 9, row: 6, cash: -100, next: ['lodgeLane'] },
  inn: { name: 'Inn · ₹100', col: 7, row: 4, fare: 100, next: ['bakery'] },
  bakery: { name: 'Bakery · −₹50', col: 8, row: 4, cash: -50, next: ['ferry'] },
  ferry: { name: 'Ferry · ₹75', col: 9, row: 4, transfer: { price: 75, to: 'picnic' }, next: ['innLane'] },
  camp: { name: 'Campsite · free', col: 5, row: 2, fare: 0, next: ['boardwalk'] },
  boardwalk: { name: 'Boardwalk', col: 6, row: 2, next: ['creek'] },
  creek: { name: 'Creek bank · +₹100', col: 7, row: 2, bank: 100, next: ['grove'] },
  grove: { name: 'Draw a card', col: 8, row: 2, card: true, next: ['roadwork'] },
  roadwork: { name: 'Roadwork · skip a turn', col: 9, row: 2, delay: true, next: ['turnout'] },
  overlook: { name: 'Overlook', col: 11, row: 8, next: ['picnic'] },
  picnic: { name: 'Picnic stop', col: 11, row: 9, next: ['lookout'] },
  lookout: { name: 'Fire tower', col: 11, row: 10, next: ['riverBend'] },
  trail: { name: 'Trailhead', col: 3, row: 12, next: ['finish'] },
  finish: { name: 'Home again', col: 2, row: 12, next: [] },
  plaza: { name: 'Station plaza', col: 2, row: 7, next: ['bridge'] },
  apron: { name: 'Terminal road', col: 5, row: 8, next: ['airport'] },
  turnout: { name: 'Scenic turnout', col: 10, row: 2, next: ['cedarRoad'] },
  lodgeLane: { name: 'Terrace road', col: 10, row: 6, next: ['ridgeCorner'], route: 'lodge' },
  ridgeCorner: { name: 'Ridge corner', col: 11, row: 6, next: ['ridgeDescent'], route: 'lodge' },
  ridgeDescent: { name: 'Ridge descent', col: 11, row: 7, next: ['overlook'], route: 'lodge' },
  innLane: { name: 'Seabreeze road', col: 10, row: 4, next: ['seaWall'], route: 'inn' },
  seaWall: { name: 'Sea wall', col: 11, row: 4, next: ['harborTurn'], route: 'inn' },
  harborTurn: { name: 'Harbor turn', col: 11, row: 5, next: ['ridgeCorner'], route: 'inn' },
  cedarRoad: { name: 'Cedar road', col: 11, row: 2, next: ['waterside'], route: 'camp' },
  waterside: { name: 'Waterside', col: 12, row: 2, next: ['duneCorner'], route: 'camp' },
  duneCorner: { name: 'Dune corner', col: 13, row: 2, next: ['sandLane'], route: 'camp' },
  sandLane: { name: 'Sand lane', col: 13, row: 3, next: ['duneTrail'], route: 'camp' },
  duneTrail: { name: 'Dune trail', col: 13, row: 4, next: ['saltMarsh'], route: 'camp' },
  saltMarsh: { name: 'Salt marsh', col: 13, row: 5, next: ['birdHide'], route: 'camp' },
  birdHide: { name: 'Bird hide', col: 13, row: 6, next: ['sandyBend'], route: 'camp' },
  sandyBend: { name: 'Sandy bend', col: 13, row: 7, next: ['coastTurn'], route: 'camp' },
  coastTurn: { name: 'Coast turn', col: 13, row: 8, next: ['headland'], route: 'camp' },
  headland: { name: 'Headland', col: 12, row: 8, next: ['overlook'], route: 'camp' },
  riverBend: { name: 'River bend', col: 11, row: 11, next: ['returnCorner'] },
  returnCorner: { name: 'South bend', col: 11, row: 12, next: ['stoneRoad'] },
  stoneRoad: { name: 'Stone road', col: 10, row: 12, next: ['willows'] },
  willows: { name: 'Willows', col: 9, row: 12, next: ['oldMill'] },
  oldMill: { name: 'Old mill', col: 8, row: 12, next: ['canalRoad'] },
  canalRoad: { name: 'Canal road', col: 7, row: 12, next: ['woodBridge'] },
  woodBridge: { name: 'Wood bridge', col: 6, row: 12, next: ['greenway'] },
  greenway: { name: 'Greenway', col: 5, row: 12, next: ['villageLane'] },
  villageLane: { name: 'Village lane', col: 4, row: 12, next: ['trail'] }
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
