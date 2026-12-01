// Sunnyplot — state: one season of the allotment. Everything the game knows
// lives in this object, so saving, staging a screenshot or starting over is
// just swapping the state.

import {
  CAN_CAPACITY,
  PLOT_COUNT,
  SEASON_DAYS,
  START_COINS,
  START_SEEDS,
  WEATHERS,
} from './tuning.js';
import { CROPS, inSeason, sellValue } from './crops.js';
import { chance, mulberry32, pick } from './rng.js';

export function emptyPlot() {
  return { crop: null, growth: 0, water: 0, weed: false, pest: false, dryDays: 0 };
}

export function newSeason(seed) {
  const rng = mulberry32(seed);
  return {
    seed,
    rng,
    day: 1,
    coins: START_COINS,
    seeds: { ...START_SEEDS },
    harvest: { lettuce: 0, carrot: 0, tomato: 0, pumpkin: 0 },
    plots: Array.from({ length: PLOT_COUNT }, () => emptyPlot()),
    canWater: CAN_CAPACITY,
    weather: pick(rng, WEATHERS),
    tomorrowWeather: pick(rng, WEATHERS),
    tool: 'plant',
    selectedSeed: 'lettuce',
    started: false,
    over: false,
    modal: null, // 'shop' | 'summary' | 'final'
    summary: null,
    toast: '',
    toastUntil: 0,
    mouse: { x: 640, y: 360, inside: false },
    pops: [], // floating "+6" labels: {x, y, text, until, color}
    stats: { planted: 0, watered: 0, harvested: 0, earned: 0, sold: 0, pestsCleared: 0, weedsCleared: 0 },
  };
}

export function setToast(state, text, ms = 2200) {
  state.toast = text;
  state.toastUntil = performance.now() + ms;
}

export function addPop(state, x, y, text, color) {
  state.pops.push({ x, y, text, color: color || '#ffffff', born: performance.now(), dur: 1400 });
}

// --- plot actions: each returns true when it did something ---------------

export function plantSeed(state, i) {
  const plot = state.plots[i];
  if (!plot || plot.crop || plot.weed) return false;
  const cropId = state.selectedSeed;
  if ((state.seeds[cropId] ?? 0) <= 0) return false;
  state.seeds[cropId] -= 1;
  plot.crop = cropId;
  plot.growth = 0;
  plot.water = 0.4;
  state.stats.planted += 1;
  return true;
}

export function waterPlot(state, i) {
  const plot = state.plots[i];
  if (!plot || !plot.crop || state.canWater <= 0) return false;
  if (plot.water >= 0.99) return false;
  state.canWater -= 1;
  plot.water = 1;
  plot.dryDays = 0;
  state.stats.watered += 1;
  return true;
}

export function harvestPlot(state, i) {
  const plot = state.plots[i];
  if (!plot || !plot.crop) return false;
  const crop = CROPS[plot.crop];
  if (plot.growth < crop.daysToGrow) return false;
  state.harvest[plot.crop] += 1;
  state.stats.harvested += 1;
  plot.crop = null;
  plot.growth = 0;
  plot.water = 0.3;
  return true;
}

export function clearPlot(state, i) {
  const plot = state.plots[i];
  if (!plot) return false;
  if (plot.pest) {
    plot.pest = false;
    state.stats.pestsCleared += 1;
    return true;
  }
  if (plot.weed) {
    plot.weed = false;
    state.stats.weedsCleared += 1;
    return true;
  }
  return false;
}

export function refillCan(state) {
  if (state.canWater >= CAN_CAPACITY) return false;
  state.canWater = CAN_CAPACITY;
  return true;
}

export function buySeeds(state, cropId, count) {
  const crop = CROPS[cropId];
  const cost = crop.seedPrice * count;
  if (state.coins < cost) return false;
  state.coins -= cost;
  state.seeds[cropId] = (state.seeds[cropId] ?? 0) + count;
  return true;
}

export function sellHarvest(state) {
  let total = 0;
  let count = 0;
  for (const id of Object.keys(state.harvest)) {
    const n = state.harvest[id];
    if (n > 0) {
      total += n * sellValue(id, state.day);
      count += n;
      state.harvest[id] = 0;
    }
  }
  if (count === 0) return 0;
  state.coins += total;
  state.stats.earned += total;
  state.stats.sold += count;
  return total;
}

// --- the day turns --------------------------------------------------------

export function endDay(state) {
  const grown = [];
  const wilted = [];
  for (const plot of state.plots) {
    if (!plot.crop) continue;
    const crop = CROPS[plot.crop];
    const wasReady = plot.growth >= crop.daysToGrow;
    if (plot.pest) {
      // Aphids eat the day: no growth at all.
      plot.dryDays += 1;
      continue;
    }
    if (plot.water > 0.3) {
      plot.growth += inSeason(crop, state.day) ? 2 : 1;
      if (plot.growth > crop.daysToGrow) plot.growth = crop.daysToGrow;
      plot.water = Math.max(0, plot.water - 0.55);
      plot.dryDays = 0;
      if (!wasReady && plot.growth >= crop.daysToGrow) grown.push(crop.name);
    } else {
      plot.dryDays += 1;
      plot.water = Math.max(0, plot.water - 0.2);
      if (plot.dryDays >= 2 && plot.growth > 0) {
        plot.growth -= 1;
        wilted.push(crop.name);
      }
    }
  }

  // Overnight visitors: weeds on bare soil, aphids on leafy crops.
  const rng = state.rng;
  for (const plot of state.plots) {
    if (!plot.crop && !plot.weed && chance(rng, 0.1)) plot.weed = true;
    if (plot.crop && !plot.pest && chance(rng, 0.09)) plot.pest = true;
  }

  const summary = {
    day: state.day,
    grown: [...new Set(grown)],
    wilted: [...new Set(wilted)],
    weather: state.tomorrowWeather,
    ready: state.plots.filter((p) => p.crop && p.growth >= CROPS[p.crop].daysToGrow).length,
  };

  state.day += 1;
  state.weather = state.tomorrowWeather;
  state.tomorrowWeather = pick(rng, WEATHERS);
  if (state.weather === 'rainy') {
    for (const plot of state.plots) if (plot.crop) plot.water = 1;
  }
  state.canWater = CAN_CAPACITY; // a fresh can each morning
  state.summary = summary;
  if (state.day > SEASON_DAYS) {
    state.over = true;
    state.modal = 'final';
  } else {
    state.modal = 'summary';
  }
  return summary;
}

export function seasonScore(state) {
  return state.coins + state.stats.earned;
}
