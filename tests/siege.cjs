const assert = require('node:assert/strict');
require('../src/sim.js');
require('../src/rush.js');

function battle(defend) {
  const game = new SiegeRush();
  assert.equal(game.waves, 1);
  if (defend) {
    for (const row of [0, 1, 3, 4]) assert.ok(game.place(0, row, 3));
    assert.equal(game.dew, 25);
  }
  assert.ok(game.start());
  while (game.phase === 'play' && game.time < 100) {
    game.step(0.1);
    if (!defend) continue;
    if (game.bugs.some(foe => foe.kind === 8 && foe.atGate)) game.cast(0);
    game.cast(1);
    game.cast(2);
  }
  return game;
}

const idle = battle(false);
assert.equal(idle.phase, 'lose');
assert.equal(idle.hearts, 0);
const defended = battle(true);
assert.equal(defended.phase, 'win');
assert.equal(defended.kills, 22);
assert.equal(defended.bugs.length, 0);
assert.deepEqual(defended.heroUsed, [true, true, true]);
console.log('Siege checks passed.');
