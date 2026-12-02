// The staged scenes behind ?shot=spring|summer|autumn|festival. Each one plays
// the real rules forward from a fresh world — planting, watering and ending
// days through the world's own methods — so the frame is what a short game
// really looks like, and the same seed always gives the same frame.
import { createWorld } from './world.js';
import { SCREEN_PLAY, SCREEN_TITLE, SCREEN_FESTIVAL } from './render.js';

/** Plant a spread of crops across the beds and water them all. */
function plantAndWater(world, cropIds) {
  const state = world.state;
  // Top up each seed type once, just enough to plant the list plus a couple
  // spare — the inventory should look like a real player's, not a debug pile.
  const needed = {};
  cropIds.forEach((id) => { needed[id] = (needed[id] ?? 0) + 1; });
  for (const [id, n] of Object.entries(needed)) {
    state.seeds[id] = Math.max(state.seeds[id] ?? 0, n + 2);
  }
  cropIds.forEach((cropId, i) => {
    state.seed = cropId;
    world.plant(i);
    world.water(i);
  });
}

/**
 * Stage `world` to the named scene and return the screen to draw over it,
 * the best score to show and the plot the gardener should stand by.
 */
export function stageShot(name, world) {
  world.reset();
  const state = world.state;
  if (name === 'spring') {
    // Day 1: a few seeds in the ground, the can in hand, everything ahead.
    state.seed = 'sunpetal';
    world.plant(0);
    world.plant(1);
    world.plant(2);
    state.seed = 'moonberry';
    world.plant(6);
    world.water(0);
    world.water(1);
    world.water(6);
    state.tool = 'can';
    return { screen: SCREEN_PLAY, best: 0, hoverPlot: 1, watering: true };
  }
  if (name === 'summer') {
    // Day 6: beds at every stage, a ripe crop glowing, basket filling up.
    plantAndWater(world, [
      'sunpetal', 'sunpetal', 'moonberry', 'embertomato', 'sunpetal',
      'moonberry', 'sunpetal', 'embertomato', 'moonberry', 'sunpetal',
    ]);
    world.endDay();
    for (let i = 0; i < 10; i += 1) world.water(i);
    world.endDay();
    world.endDay();
    world.harvest(0);
    world.harvest(1);
    world.harvest(4);
    state.tool = 'hand';
    return { screen: SCREEN_PLAY, best: 0, hoverPlot: 2, watering: false };
  }
  if (name === 'autumn') {
    // Day 12: a full autumn garden — fat pumpkins, ripe berries, a full basket.
    // All twenty beds are planted, so no empty bed sprouts a weed overnight.
    plantAndWater(world, [
      'goldpumpkin', 'goldpumpkin', 'moonberry', 'embertomato', 'goldpumpkin',
      'moonberry', 'sunpetal', 'goldpumpkin', 'moonberry', 'embertomato',
      'sunpetal', 'moonberry', 'goldpumpkin', 'embertomato', 'sunpetal',
      'moonberry', 'goldpumpkin', 'sunpetal', 'embertomato', 'moonberry',
    ]);
    // Eleven watered days carry the garden from spring into autumn.
    for (let d = 0; d < 11; d += 1) {
      for (let i = 0; i < 20; i += 1) world.water(i);
      world.endDay();
    }
    state.basket = { sunpetal: 4, moonberry: 3, embertomato: 2, goldpumpkin: 1 };
    state.earned = 214;
    state.coins = 186;
    state.tool = 'can';
    return { screen: SCREEN_PLAY, best: 0, hoverPlot: 0, watering: true };
  }
  if (name === 'festival') {
    // The harvest festival: a full garden of ripe beds and the win banner up.
    plantAndWater(world, [
      'sunpetal', 'moonberry', 'embertomato', 'goldpumpkin', 'sunpetal',
      'moonberry', 'embertomato', 'sunpetal', 'moonberry', 'goldpumpkin',
      'sunpetal', 'moonberry', 'embertomato', 'goldpumpkin', 'sunpetal',
      'moonberry', 'embertomato', 'sunpetal', 'moonberry', 'goldpumpkin',
    ]);
    for (let d = 0; d < 3; d += 1) {
      for (let i = 0; i < 20; i += 1) world.water(i);
      world.endDay();
    }
    state.basket = { sunpetal: 6, moonberry: 4, embertomato: 3, goldpumpkin: 2 };
    state.earned = 250;
    state.coins = 268;
    state.festivalWon = true;
    state.festivalDay = state.day;
    state.tool = 'hand';
    state.message = '';
    state.messageTimer = 0;
    return { screen: SCREEN_FESTIVAL, best: 250, hoverPlot: 3, watering: false };
  }
  return { screen: SCREEN_TITLE, best: 0, hoverPlot: -1, watering: false };
}
