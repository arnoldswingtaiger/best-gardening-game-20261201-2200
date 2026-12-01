// Sunnyplot — shots: staged scenes for the screenshots. Each one sets the
// garden to a real, playable state — beds at several growth stages, the
// watering can in hand, the seed pouch and harvest basket full, the season
// calendar on screen — so a screenshot shows the game at its best.

import { CROPS } from './crops.js';
import { newSeason } from './state.js';
import { plotRect } from './layout.js';

function setPlot(state, i, crop, growth, water, extra) {
  const plot = state.plots[i];
  plot.crop = crop;
  plot.growth = growth;
  plot.water = water;
  Object.assign(plot, extra || {});
}

export function stageScene(name, seed) {
  const state = newSeason(seed);
  state.started = true;
  if (name === 'cover') {
    state.day = 14;
    state.coins = 86;
    state.seeds = { lettuce: 6, carrot: 4, tomato: 3, pumpkin: 2 };
    state.harvest = { lettuce: 5, carrot: 3, tomato: 2, pumpkin: 1 };
    state.weather = 'sunny';
    state.tool = 'water';
    state.selectedSeed = 'tomato';
    // Bed 1: a full row of stages — sprout, young, mature, ready.
    setPlot(state, 0, 'lettuce', 0.4, 0.9);
    setPlot(state, 1, 'lettuce', 1.2, 0.8);
    setPlot(state, 2, 'carrot', 2.4, 0.9);
    setPlot(state, 3, 'carrot', 3, 0.6);
    // Bed 2: tomatoes climbing, one ready.
    setPlot(state, 4, 'tomato', 1.5, 0.9);
    setPlot(state, 5, 'tomato', 3.2, 0.7);
    setPlot(state, 6, 'tomato', 4, 0.5);
    setPlot(state, 7, 'lettuce', 2, 1);
    // Bed 3: pumpkins coming on, a weed to hoe.
    setPlot(state, 8, 'pumpkin', 2.5, 0.9);
    setPlot(state, 9, 'pumpkin', 4.5, 0.8);
    setPlot(state, 10, 'pumpkin', 6, 0.4);
    setPlot(state, 11, null, 0, 0, { weed: true });
    // Bed 4: young carrots, one aphid attack.
    setPlot(state, 12, 'carrot', 0.8, 0.9);
    setPlot(state, 13, 'carrot', 1.8, 0.9);
    setPlot(state, 14, 'tomato', 2.8, 0.6, { pest: true });
    setPlot(state, 15, 'lettuce', 2, 0.9);
    // Bed 5: mixed late bed.
    setPlot(state, 16, 'pumpkin', 1.2, 0.9);
    setPlot(state, 17, 'tomato', 4, 0.5);
    setPlot(state, 18, 'lettuce', 0.6, 1);
    setPlot(state, 19, 'carrot', 3, 0.7);
    // Bed 6: one bare plot waiting for a seed.
    setPlot(state, 20, 'lettuce', 1.6, 0.8);
    setPlot(state, 21, 'carrot', 2.2, 0.9);
    setPlot(state, 22, 'tomato', 3.6, 0.6);
    // The watering can hovers over the thirsty tomato in bed 2.
    const r = plotRect(6);
    state.mouse = { x: r.x + r.w / 2, y: r.y + r.h / 2, inside: true };
    state.canWater = 4;
  } else if (name === 'plant') {
    state.day = 3;
    state.coins = 18;
    state.seeds = { lettuce: 5, carrot: 3, tomato: 2, pumpkin: 0 };
    state.harvest = { lettuce: 2, carrot: 0, tomato: 0, pumpkin: 0 };
    state.weather = 'cloudy';
    state.tool = 'plant';
    state.selectedSeed = 'lettuce';
    setPlot(state, 0, 'lettuce', 1.4, 0.9);
    setPlot(state, 1, 'lettuce', 0.5, 0.8);
    setPlot(state, 4, 'carrot', 0.9, 0.9);
    setPlot(state, 5, 'carrot', 0.3, 0.7);
    setPlot(state, 8, 'tomato', 0.6, 0.8);
    const r = plotRect(2);
    state.mouse = { x: r.x + r.w / 2, y: r.y + r.h / 2, inside: true };
  } else if (name === 'harvest') {
    state.day = 27;
    state.coins = 142;
    state.seeds = { lettuce: 2, carrot: 2, tomato: 1, pumpkin: 1 };
    state.harvest = { lettuce: 8, carrot: 6, tomato: 4, pumpkin: 3 };
    state.weather = 'sunny';
    state.tool = 'harvest';
    state.selectedSeed = 'pumpkin';
    setPlot(state, 0, 'pumpkin', 6, 0.5);
    setPlot(state, 1, 'pumpkin', 6, 0.4);
    setPlot(state, 2, 'pumpkin', 5.2, 0.6);
    setPlot(state, 3, 'tomato', 4, 0.5);
    setPlot(state, 4, 'tomato', 4, 0.6);
    setPlot(state, 5, 'carrot', 3, 0.5);
    setPlot(state, 6, 'carrot', 3, 0.4);
    setPlot(state, 7, 'lettuce', 2, 0.5);
    setPlot(state, 8, 'pumpkin', 6, 0.5);
    setPlot(state, 9, 'lettuce', 2, 0.6);
    setPlot(state, 10, 'tomato', 3.4, 0.7);
    setPlot(state, 11, 'carrot', 2.6, 0.8);
    setPlot(state, 12, 'pumpkin', 4.8, 0.7);
    setPlot(state, 13, 'lettuce', 2, 0.9);
    setPlot(state, 14, 'tomato', 4, 0.5);
    setPlot(state, 15, 'carrot', 3, 0.6);
    setPlot(state, 16, 'pumpkin', 6, 0.4);
    setPlot(state, 17, 'pumpkin', 3.6, 0.8);
    setPlot(state, 18, 'lettuce', 1.8, 0.9);
    setPlot(state, 19, 'carrot', 2.4, 0.8);
    setPlot(state, 20, 'tomato', 4, 0.5);
    setPlot(state, 21, 'lettuce', 2, 0.6);
    setPlot(state, 22, 'carrot', 3, 0.5);
    setPlot(state, 23, 'pumpkin', 6, 0.5);
    const r = plotRect(0);
    state.mouse = { x: r.x + r.w / 2, y: r.y + r.h / 2, inside: true };
    state.pops = [{ x: r.x + r.w / 2, y: r.y - 6, text: '+34 coins', color: '#ffe66d', born: performance.now(), dur: 120000 }];
  } else if (name === 'summary') {
    state.day = 13;
    state.coins = 64;
    state.seeds = { lettuce: 3, carrot: 3, tomato: 2, pumpkin: 1 };
    state.harvest = { lettuce: 4, carrot: 2, tomato: 1, pumpkin: 0 };
    state.weather = 'rainy';
    state.tool = 'water';
    state.selectedSeed = 'carrot';
    setPlot(state, 0, 'lettuce', 2, 1);
    setPlot(state, 1, 'carrot', 3, 1);
    setPlot(state, 2, 'tomato', 2.2, 1);
    setPlot(state, 3, 'carrot', 1.8, 1);
    setPlot(state, 4, 'tomato', 4, 1);
    setPlot(state, 5, 'lettuce', 1.2, 1);
    setPlot(state, 8, 'pumpkin', 3.4, 1);
    setPlot(state, 9, 'pumpkin', 1.8, 1);
    setPlot(state, 12, 'carrot', 2.6, 1);
    setPlot(state, 13, 'lettuce', 2, 1);
    setPlot(state, 16, 'tomato', 3.2, 1);
    setPlot(state, 17, 'carrot', 3, 1);
    setPlot(state, 20, 'pumpkin', 2.4, 1);
    setPlot(state, 21, 'lettuce', 0.8, 1);
    state.summary = {
      day: 12,
      grown: ['Tomato', 'Carrot'],
      wilted: [],
      weather: 'rainy',
      ready: 3,
    };
    state.modal = 'summary';
    const r = plotRect(4);
    state.mouse = { x: r.x + r.w / 2, y: r.y + r.h / 2, inside: true };
  }
  return state;
}

export function shotNames() {
  return ['cover', 'plant', 'harvest', 'summary'];
}

export { CROPS };
