// Boot and the one loop: input is read every frame, the world advances in
// fixed 1/60 s steps, and the renderer paints what is there. The game moves
// between four screens: title, play, paused and the harvest festival.
//
// ?seed=N fixes the weather and weed rolls. ?shot=spring|summer|autumn|festival
// (with &seed=N) stages that scene instead of running the loop, paints it
// twice and sets window.__shotReady for a screenshot.
import { BEST_KEY, STEP, CROPS } from './config.js';
import { createRandom } from './random.js';
import { createWorld, EVENT_ERROR, EVENT_FESTIVAL, EVENT_HARVESTED, EVENT_PLANTED, EVENT_SOLD, EVENT_WATERED, TOOL_CAN, TOOL_HAND, TOOL_HOE, TOOL_PLANT } from './world.js';
import {
  ACTION_CONFIRM, ACTION_END_DAY, ACTION_MUTE, ACTION_PAUSE, ACTION_SELL,
  ACTION_SHOP, ACTION_TOOL_CAN, ACTION_TOOL_HAND, ACTION_TOOL_HOE, createInput,
} from './input.js';
import { createRenderer, SCREEN_FESTIVAL, SCREEN_PAUSED, SCREEN_PLAY, SCREEN_TITLE, plotAtPoint } from './render.js';
import { createAudio } from './audio.js';
import { stageShot } from './shots.js';

const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const world = createWorld(createRandom(seed));
const renderer = createRenderer(canvas);
const audio = createAudio();
const input = createInput(canvas);

function readBest() {
  try {
    return Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '0', 10) || 0;
  } catch {
    return 0;
  }
}

function saveBest(value) {
  try {
    window.localStorage.setItem(BEST_KEY, String(value));
  } catch {
    // Storage can be off (private windows): the best score lasts this visit only.
  }
}

function runShot(name) {
  const scene = stageShot(name, world);
  const view = {
    screen: scene.screen,
    best: scene.best,
    hoverPlot: scene.hoverPlot,
    pointer: { x: 0, y: 0 },
    watering: scene.watering,
  };
  let painted = 0;
  function paint() {
    renderer.draw(world.state, view);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  let screen = SCREEN_TITLE;
  let best = readBest();
  let accumulator = 0;
  let last = performance.now();
  let hoverPlot = -1;
  let watering = false;

  function announce(message) {
    status.textContent = message;
  }

  function startGame() {
    world.reset();
    screen = SCREEN_PLAY;
    announce('Playing. Plant seeds, water them, harvest at the festival.');
  }

  function endGameFestival() {
    screen = SCREEN_FESTIVAL;
    if (world.state.earned > best) {
      best = world.state.earned;
      saveBest(best);
    }
    audio.festival();
    announce(`Harvest festival! You earned ${world.state.earned} coins.`);
  }

  function playEventSound(events) {
    if (events & EVENT_FESTIVAL) return; // festival() plays its own fanfare
    if (events & EVENT_HARVESTED) audio.harvest();
    else if (events & EVENT_SOLD) audio.coin();
    else if (events & EVENT_WATERED) audio.water();
    else if (events & EVENT_PLANTED) audio.plant();
    else if (events & EVENT_ERROR) audio.error();
  }

  function clickAt(point) {
    const state = world.state;
    if (state.shopOpen) {
      // Click a shop row to buy, or anywhere else to close.
      const row = Math.floor((point.y - 250) / 68);
      if (point.x >= 370 && point.x <= 910 && row >= 0 && row < CROPS.length) {
        playEventSound(world.buySeed(CROPS[row].id));
      } else {
        state.shopOpen = false;
      }
      return;
    }
    // End Day and Shop buttons in the bottom-right.
    if (point.x >= 916 && point.x <= 1066 && point.y >= 588 && point.y <= 640) {
      playEventSound(world.endDay());
      audio.day();
      return;
    }
    if (point.x >= 916 && point.x <= 1066 && point.y >= 648 && point.y <= 692) {
      state.shopOpen = true;
      return;
    }
    // Inventory rows pick a seed to plant.
    if (point.x >= 920 && point.x <= 1244 && point.y >= 280 && point.y <= 400) {
      const row = Math.floor((point.y - 280) / 30);
      if (row >= 0 && row < CROPS.length) {
        state.seed = CROPS[row].id;
        state.tool = TOOL_PLANT;
        announce(`${CROPS[row].name} selected. Click a bed to plant.`);
      }
      return;
    }
    const index = plotAtPoint(point.x, point.y);
    if (index >= 0) {
      watering = state.tool === TOOL_CAN;
      playEventSound(world.useTool(index));
      if (world.state.earned >= 250 && !world.state.festivalWon) endGameFestival();
      else if (world.state.festivalWon && screen === SCREEN_PLAY) endGameFestival();
    }
  }

  function handleActions() {
    // Seed keys live in the same action word: read them before takeActions clears it.
    const seedKey = input.takeSeedKey();
    const actions = input.takeActions();
    if (seedKey >= 1 && seedKey <= CROPS.length) {
      world.state.seed = CROPS[seedKey - 1].id;
      world.state.tool = TOOL_PLANT;
    }
    if (actions & ACTION_MUTE) audio.toggleMute();
    if (actions & ACTION_TOOL_CAN) world.state.tool = TOOL_CAN;
    if (actions & ACTION_TOOL_HAND) world.state.tool = TOOL_HAND;
    if (actions & ACTION_TOOL_HOE) world.state.tool = TOOL_HOE;
    if (screen === SCREEN_TITLE || screen === SCREEN_FESTIVAL) {
      if (actions & ACTION_CONFIRM) startGame();
      return;
    }
    if (actions & ACTION_PAUSE) {
      screen = screen === SCREEN_PAUSED ? SCREEN_PLAY : SCREEN_PAUSED;
      announce(screen === SCREEN_PAUSED ? 'Paused.' : 'Playing.');
      return;
    }
    if (screen !== SCREEN_PLAY) return;
    if (actions & ACTION_SHOP) {
      world.state.shopOpen = !world.state.shopOpen;
      return;
    }
    if (world.state.shopOpen) return;
    if (actions & ACTION_END_DAY) {
      playEventSound(world.endDay());
      audio.day();
      if (world.state.festivalWon) endGameFestival();
      return;
    }
    if (actions & ACTION_SELL) {
      const events = world.sellBasket();
      playEventSound(events);
      if (events & EVENT_FESTIVAL) endGameFestival();
    }
  }

  function frame(now) {
    const dt = Math.min(MAX_FRAME, (now - last) / 1000);
    last = now;
    accumulator += dt;
    handleActions();
    const click = input.takeClick();
    if (click && screen === SCREEN_PLAY) {
      audio.unlock();
      clickAt(click);
    } else if (click && screen === SCREEN_TITLE) {
      audio.unlock();
      startGame();
    } else if (click && screen === SCREEN_FESTIVAL) {
      startGame();
    }
    if (screen === SCREEN_PLAY && !world.state.shopOpen) {
      while (accumulator >= STEP) {
        world.step(STEP);
        accumulator -= STEP;
      }
    } else {
      accumulator = 0;
    }
    const pointer = input.pointer;
    hoverPlot = screen === SCREEN_PLAY ? plotAtPoint(pointer.x, pointer.y) : -1;
    if (!pointer.down) watering = false;
    renderer.draw(world.state, {
      screen,
      best,
      hoverPlot,
      pointer,
      watering: watering && world.state.tool === TOOL_CAN,
    });
    // Expose the live state for play-tests and debugging.
    window.__game = { screen, world, state: world.state };
    requestAnimationFrame(frame);
  }

  announce('Sunpetal Acres. Press Enter to start.');
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
