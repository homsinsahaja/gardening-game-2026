// Sunpetal Acres — tuning, crops, seasons and layout in one place.
// Every number the world and the renderer agree on lives here so a balance
// tweak never has to hunt through two files.
export const VIEW = { width: 1280, height: 720 };

export const STEP = 1 / 60;
export const BEST_KEY = 'sunpetal-acres-best';
export const FESTIVAL_GOAL = 250;

export const COLS = 5;
export const ROWS = 4;
export const PLOT_W = 158;
export const PLOT_H = 104;
export const PLOT_GAP_X = 14;
export const PLOT_GAP_Y = 12;
export const GARDEN_X = 36;
export const GARDEN_Y = 96;
export const PANEL_X = 920;
export const PANEL_W = 324;

// A crop's growth is measured in stages: 0 seed, 1 sprout, 2 growing, 3 mature.
export const STAGES = 4;

export const CROPS = [
  {
    id: 'sunpetal',
    name: 'Sunpetal',
    key: '1',
    seedCost: 3,
    sellPrice: 8,
    stagesToMature: 2,
    seasons: ['spring', 'summer'],
    petal: '#ffd94a',
    stem: '#3f9e4d',
    blurb: 'Fast and cheerful. Loves spring sun.',
  },
  {
    id: 'moonberry',
    name: 'Moonberry',
    key: '2',
    seedCost: 6,
    sellPrice: 16,
    stagesToMature: 3,
    seasons: ['summer', 'autumn'],
    petal: '#7b6ff0',
    stem: '#2f7d46',
    blurb: 'Sweet night berries. Best in late summer.',
  },
  {
    id: 'embertomato',
    name: 'Ember Tomato',
    key: '3',
    seedCost: 8,
    sellPrice: 22,
    stagesToMature: 3,
    seasons: ['summer'],
    petal: '#ff6b4a',
    stem: '#2e8b3a',
    blurb: 'Slow to ripen, worth the wait in high summer.',
  },
  {
    id: 'goldpumpkin',
    name: 'Golden Pumpkin',
    key: '4',
    seedCost: 15,
    sellPrice: 45,
    stagesToMature: 5,
    seasons: ['autumn'],
    petal: '#ff9f1c',
    stem: '#3a7d2c',
    blurb: 'The autumn prize. Plant early, harvest big.',
  },
];

export const SEASONS = [
  { id: 'spring', name: 'Spring', days: 5, sky: '#bfe8ff', grass: '#7cc46a', accent: '#ff8fb3', leaf: '#5da24f' },
  { id: 'summer', name: 'Summer', days: 5, sky: '#a5dcff', grass: '#5fb84e', accent: '#ffd94a', leaf: '#3f9e4d' },
  { id: 'autumn', name: 'Autumn', days: 5, sky: '#ffd9a8', grass: '#c99a4a', accent: '#ff7b2f', leaf: '#c47b2d' },
  { id: 'winter', name: 'Winter', days: 5, sky: '#dfe9f2', grass: '#9db3a4', accent: '#8fc7e8', leaf: '#7d9b8a' },
];

export const WEATHER = [
  { id: 'sunny', name: 'Sunny', weight: 55, rain: false, icon: '☀' },
  { id: 'cloudy', name: 'Cloudy', weight: 28, rain: false, icon: '☁' },
  { id: 'rainy', name: 'Rainy', weight: 17, rain: true, icon: '☂' },
];

export const START_COINS = 40;
export const START_SEEDS = { sunpetal: 5, moonberry: 2, embertomato: 1, goldpumpkin: 0 };
export const DRY_DAYS_TO_WILT = 2;

export function cropById(id) {
  return CROPS.find((c) => c.id === id) ?? null;
}

export function seasonById(id) {
  return SEASONS.find((s) => s.id === id) ?? SEASONS[0];
}

/** Pick a day's weather from the weights with the seeded random. */
export function rollWeather(random) {
  let roll = random.next() * 100;
  for (const w of WEATHER) {
    roll -= w.weight;
    if (roll <= 0) return w;
  }
  return WEATHER[0];
}
