// Sunnyplot — tuning: every number that shapes the season lives here, so
// balancing the game means editing this one file and nothing else.

export const CANVAS_W = 1280;
export const CANVAS_H = 720;

export const SEASON_DAYS = 28;
export const FESTIVAL_DAY = 28;

export const PLOTS_PER_BED = 4;
export const BED_COUNT = 6;
export const PLOT_COUNT = BED_COUNT * PLOTS_PER_BED;

export const CAN_CAPACITY = 6;
export const START_COINS = 24;
export const START_SEEDS = { lettuce: 4, carrot: 2, tomato: 2, pumpkin: 0 };

// Days 1-9 Early Spring, 10-18 High Spring, 19-28 Harvest Weeks.
export function seasonBand(day) {
  if (day <= 9) return { name: 'Early Spring', start: 1, end: 9 };
  if (day <= 18) return { name: 'High Spring', start: 10, end: 18 };
  return { name: 'Harvest Weeks', start: 19, end: 28 };
}

export const WEATHERS = ['sunny', 'cloudy', 'rainy', 'sunny', 'sunny', 'cloudy'];

export const RANKS = [
  { min: 400, title: 'Master of the Allotment' },
  { min: 260, title: 'Fine Market Gardener' },
  { min: 150, title: 'Steady Plot Keeper' },
  { min: 60, title: 'Sprouting Gardener' },
  { min: 0, title: 'First-Season Gardener' },
];
