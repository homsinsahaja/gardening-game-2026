// The garden itself: plots, crops, water, weeds, seasons, the shop and the
// day cycle. The renderer only reads this state; every rule lives here.
import {
  COLS, ROWS, CROPS, SEASONS, START_COINS, START_SEEDS, DRY_DAYS_TO_WILT,
  cropById, seasonById, rollWeather,
} from './config.js';

export const EVENT_NONE = 0;
export const EVENT_PLANTED = 1 << 0;
export const EVENT_WATERED = 1 << 1;
export const EVENT_HARVESTED = 1 << 2;
export const EVENT_SOLD = 1 << 3;
export const EVENT_DAY_ENDED = 1 << 4;
export const EVENT_FESTIVAL = 1 << 5;
export const EVENT_ERROR = 1 << 6;

export const TOOL_PLANT = 'plant';
export const TOOL_CAN = 'can';
export const TOOL_HAND = 'hand';
export const TOOL_HOE = 'hoe';

function freshPlot() {
  return {
    crop: null,      // crop id or null
    stage: 0,        // 0 seed .. 3 mature (stage 3 is harvestable)
    progress: 0,     // fractional progress toward the next stage
    watered: false,  // watered today
    dryDays: 0,      // consecutive unwatered days while planted
    weed: false,
    wilted: false,
    waterFx: 0,      // droplet animation timer, seconds
    sproutFx: 0,     // sparkle timer after planting
  };
}

export function createWorld(random) {
  const state = {
    day: 1,
    seasonIndex: 0,
    dayInSeason: 1,
    weather: null,
    coins: START_COINS,
    earned: 0,
    seeds: { ...START_SEEDS },
    basket: { sunpetal: 0, moonberry: 0, embertomato: 0, goldpumpkin: 0 },
    plots: [],
    tool: TOOL_PLANT,
    seed: 'sunpetal',
    shopOpen: false,
    festivalWon: false,
    festivalDay: 0,
    message: '',
    messageTimer: 0,
    waterFxTotal: 0,
  };
  for (let i = 0; i < COLS * ROWS; i += 1) state.plots.push(freshPlot());

  function season() {
    return SEASONS[state.seasonIndex];
  }

  function setMessage(text, seconds = 2.5) {
    state.message = text;
    state.messageTimer = seconds;
  }

  function rollDayWeather() {
    state.weather = rollWeather(random);
    if (state.weather.rain) {
      for (const plot of state.plots) {
        if (plot.crop) plot.watered = true;
      }
    }
  }

  function reset() {
    state.day = 1;
    state.seasonIndex = 0;
    state.dayInSeason = 1;
    state.coins = START_COINS;
    state.earned = 0;
    state.seeds = { ...START_SEEDS };
    state.basket = { sunpetal: 0, moonberry: 0, embertomato: 0, goldpumpkin: 0 };
    state.plots = [];
    for (let i = 0; i < COLS * ROWS; i += 1) state.plots.push(freshPlot());
    state.tool = TOOL_PLANT;
    state.seed = 'sunpetal';
    state.shopOpen = false;
    state.festivalWon = false;
    state.festivalDay = 0;
    state.message = '';
    state.messageTimer = 0;
    rollDayWeather();
  }

  /** Plant the selected seed in an empty plot. */
  function plant(index) {
    const plot = state.plots[index];
    if (!plot || plot.crop || plot.weed) return EVENT_ERROR;
    if ((state.seeds[state.seed] ?? 0) <= 0) {
      setMessage(`Out of ${cropById(state.seed).name} seeds — open the shop (B)!`);
      return EVENT_ERROR;
    }
    state.seeds[state.seed] -= 1;
    plot.crop = state.seed;
    plot.stage = 0;
    plot.progress = 0;
    plot.watered = false;
    plot.dryDays = 0;
    plot.wilted = false;
    plot.sproutFx = 0.9;
    setMessage(`${cropById(state.seed).name} planted. Water it!`);
    return EVENT_PLANTED;
  }

  /** Water a planted plot. */
  function water(index) {
    const plot = state.plots[index];
    if (!plot || !plot.crop || plot.wilted) return EVENT_ERROR;
    if (plot.watered) {
      setMessage('Already watered today.');
      return EVENT_ERROR;
    }
    plot.watered = true;
    plot.waterFx = 0.8;
    state.waterFxTotal += 1;
    return EVENT_WATERED;
  }

  /** Harvest a mature crop into the basket. */
  function harvest(index) {
    const plot = state.plots[index];
    if (!plot || !plot.crop) return EVENT_ERROR;
    const crop = cropById(plot.crop);
    if (plot.stage < crop.stagesToMature) {
      setMessage(`${crop.name} is not ripe yet — stage ${plot.stage + 1} of ${crop.stagesToMature + 1}.`);
      return EVENT_ERROR;
    }
    if (plot.wilted) return EVENT_ERROR;
    state.basket[plot.crop] += 1;
    state.plots[index] = freshPlot();
    setMessage(`${crop.name} harvested! Sell it with S.`);
    return EVENT_HARVESTED;
  }

  /** Hoe a plot: clear a weed, or dig out a wilted crop. */
  function hoe(index) {
    const plot = state.plots[index];
    if (!plot) return EVENT_ERROR;
    if (plot.weed) {
      plot.weed = false;
      setMessage('Weed pulled.');
      return EVENT_PLANTED;
    }
    if (plot.wilted) {
      state.plots[index] = freshPlot();
      setMessage('Wilted crop cleared.');
      return EVENT_PLANTED;
    }
    setMessage('Nothing to hoe here.');
    return EVENT_ERROR;
  }

  /** Use the current tool on a plot. */
  function useTool(index) {
    if (state.tool === TOOL_PLANT) return plant(index);
    if (state.tool === TOOL_CAN) return water(index);
    if (state.tool === TOOL_HAND) return harvest(index);
    return hoe(index);
  }

  function buySeed(cropId) {
    const crop = cropById(cropId);
    if (!crop) return EVENT_ERROR;
    if (state.coins < crop.seedCost) {
      setMessage(`Not enough coins for ${crop.name} seeds.`);
      return EVENT_ERROR;
    }
    state.coins -= crop.seedCost;
    state.seeds[cropId] = (state.seeds[cropId] ?? 0) + 1;
    setMessage(`Bought 1 ${crop.name} seed.`);
    return EVENT_PLANTED;
  }

  /** Sell everything in the harvest basket. */
  function sellBasket() {
    let total = 0;
    let count = 0;
    for (const crop of CROPS) {
      const n = state.basket[crop.id] ?? 0;
      total += n * crop.sellPrice;
      count += n;
      state.basket[crop.id] = 0;
    }
    if (count === 0) {
      setMessage('Basket is empty — harvest something first!');
      return EVENT_ERROR;
    }
    state.coins += total;
    state.earned += total;
    setMessage(`Sold ${count} crops for ${total} coins!`);
    if (!state.festivalWon && state.earned >= 250) {
      state.festivalWon = true;
      state.festivalDay = state.day;
      return EVENT_SOLD | EVENT_FESTIVAL;
    }
    return EVENT_SOLD;
  }

  /** How fast a crop grows today: in-season crops grow a full stage per watered day. */
  function growthRate(crop) {
    const inSeason = crop.seasons.includes(season().id);
    if (season().id === 'winter') return inSeason ? 0.5 : 0.25;
    return inSeason ? 1 : 0.5;
  }

  /** Advance one day: crops grow, weeds sprout, the calendar moves. */
  function endDay() {
    for (const plot of state.plots) {
      if (!plot.crop) {
        plot.watered = false;
        continue;
      }
      if (plot.wilted) continue;
      const crop = cropById(plot.crop);
      if (plot.watered) {
        plot.dryDays = 0;
        plot.progress += growthRate(crop);
        while (plot.progress >= 1 && plot.stage < crop.stagesToMature) {
          plot.progress -= 1;
          plot.stage += 1;
        }
        if (plot.stage >= crop.stagesToMature) plot.progress = 0;
      } else {
        plot.dryDays += 1;
        if (plot.dryDays >= DRY_DAYS_TO_WILT) plot.wilted = true;
      }
      plot.watered = false;
      plot.waterFx = 0;
    }
    // Overnight weeds: one or two empty plots sprout a weed.
    const empty = state.plots.map((p, i) => (p.crop === null && !p.weed ? i : -1)).filter((i) => i >= 0);
    const weedCount = empty.length > 0 ? random.int(1, 2) : 0;
    for (let n = 0; n < weedCount && empty.length > 0; n += 1) {
      const pick = empty.splice(random.int(0, empty.length - 1), 1)[0];
      state.plots[pick].weed = true;
    }
    state.day += 1;
    state.dayInSeason += 1;
    const seasonDef = season();
    if (state.dayInSeason > seasonDef.days) {
      state.dayInSeason = 1;
      state.seasonIndex = (state.seasonIndex + 1) % SEASONS.length;
      setMessage(`${seasonById(SEASONS[state.seasonIndex].id).name} has arrived!`, 3.5);
    }
    rollDayWeather();
    if (state.weather.rain) setMessage(`Day ${state.day}: rain waters the garden for free!`, 3);
    return EVENT_DAY_ENDED;
  }

  function basketCount() {
    return Object.values(state.basket).reduce((a, b) => a + b, 0);
  }

  function basketValue() {
    return CROPS.reduce((sum, c) => sum + (state.basket[c.id] ?? 0) * c.sellPrice, 0);
  }

  function matureCount() {
    return state.plots.filter((p) => p.crop && p.stage >= cropById(p.crop).stagesToMature && !p.wilted).length;
  }

  function step(dt) {
    if (state.messageTimer > 0) state.messageTimer = Math.max(0, state.messageTimer - dt);
    for (const plot of state.plots) {
      if (plot.waterFx > 0) plot.waterFx = Math.max(0, plot.waterFx - dt);
      if (plot.sproutFx > 0) plot.sproutFx = Math.max(0, plot.sproutFx - dt);
    }
  }

  reset();

  return {
    state,
    reset,
    season,
    plant,
    water,
    harvest,
    hoe,
    useTool,
    buySeed,
    sellBasket,
    endDay,
    growthRate,
    basketCount,
    basketValue,
    matureCount,
    setMessage,
    step,
  };
}
