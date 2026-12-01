// Sunnyplot — main: boots the game, runs the loop, and turns clicks and keys
// into garden work. The rules live in state.js; the pictures in render.js.

import { CANVAS_H, CANVAS_W, SEASON_DAYS } from './tuning.js';
import { CROPS, CROP_ORDER, sellValue, stageOf } from './crops.js';
import { createAudio } from './audio.js';
import { attachInput } from './input.js';
import { drawFrame } from './render.js';
import {
  buySeeds,
  clearPlot,
  endDay,
  harvestPlot,
  newSeason,
  plantSeed,
  refillCan,
  sellHarvest,
  setToast,
  addPop,
  waterPlot,
} from './state.js';
import { stageScene } from './shots.js';
import {
  bedRect,
  endDayRect,
  finalAgainRect,
  inRect,
  muteRect,
  plotAt,
  plotRect,
  refillRect,
  sellRect,
  seedRowRect,
  shopBuyRect,
  shopCloseRect,
  shopButtonRect,
  shopTopRect,
  summaryContinueRect,
  toolButtonRect,
  TOOL_BUTTONS,
} from './layout.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');
const audio = createAudio();

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seed = Number(params.get('seed') || 7);
let state = shot ? stageScene(shot, seed) : newSeason(Date.now() % 2147483647);

function fitCanvas() {
  const scale = Math.min(window.innerWidth / CANVAS_W, window.innerHeight / CANVAS_H);
  canvas.width = CANVAS_W;
  canvas.height = CANVAS_H;
  canvas.style.width = `${Math.floor(CANVAS_W * scale)}px`;
  canvas.style.height = `${Math.floor(CANVAS_H * scale)}px`;
}
window.addEventListener('resize', fitCanvas);
fitCanvas();

function announce() {
  const ready = state.plots.filter((p) => p.crop && p.growth >= CROPS[p.crop].daysToGrow).length;
  statusEl.textContent = `Sunnyplot, day ${state.day} of ${SEASON_DAYS}. ${state.coins} coins. ${ready} crops ready to harvest.`;
}

function tryPlant(i) {
  const plot = state.plots[i];
  if (!plot) return;
  if (plot.crop) return setToast(state, 'Something already grows here.');
  if (plot.weed) return setToast(state, 'Hoe the weeds first!');
  if ((state.seeds[state.selectedSeed] ?? 0) <= 0) {
    audio.error();
    return setToast(state, `No ${CROPS[state.selectedSeed].name} seeds left — visit the Seed Shop (B).`);
  }
  if (plantSeed(state, i)) {
    audio.plant();
    const r = plotRect(i);
    addPop(state, r.x + r.w / 2, r.y + 6, CROPS[state.selectedSeed].name + ' planted', '#cfe3b0');
  }
}

function tryWater(i) {
  const plot = state.plots[i];
  if (!plot || !plot.crop) return setToast(state, 'Nothing planted here to water.');
  if (state.canWater <= 0) {
    audio.error();
    return setToast(state, 'The can is empty — refill at the barrel (R).');
  }
  if (plot.water >= 0.99) return setToast(state, 'This plot is soaked already.');
  if (waterPlot(state, i)) {
    audio.water();
    const r = plotRect(i);
    addPop(state, r.x + r.w / 2, r.y + 6, 'Watered', '#9ecfff');
  }
}

function tryHarvest(i) {
  const plot = state.plots[i];
  if (!plot || !plot.crop) return;
  const crop = CROPS[plot.crop];
  if (plot.growth < crop.daysToGrow) {
    return setToast(state, `${crop.name} is ${['a sprout', 'young', 'mature'][stageOf(plot)]} — not ready yet.`);
  }
  if (harvestPlot(state, i)) {
    audio.harvest();
    const r = plotRect(i);
    addPop(state, r.x + r.w / 2, r.y + 6, `${crop.name} picked`, '#ffe66d');
  }
}

function tryHoe(i) {
  const plot = state.plots[i];
  if (!plot) return;
  if (clearPlot(state, i)) {
    if (plot.pest) audio.pest();
    else audio.weed();
    const r = plotRect(i);
    addPop(state, r.x + r.w / 2, r.y + 6, 'Cleared!', '#ffffff');
  } else if (plot.crop) {
    setToast(state, 'Nothing to hoe here — this crop is fine.');
  }
}

function doEndDay() {
  if (state.over || !state.started) return;
  if (state.modal) return;
  endDay(state);
  audio.day();
  announce();
}

function doSell() {
  const total = sellHarvest(state);
  if (total > 0) {
    audio.coin();
    setToast(state, `Sold the harvest for ${total} coins!`);
  } else {
    setToast(state, 'Your basket is empty — harvest something first.');
  }
  announce();
}

function handleClick(x, y) {
  audio.unlock();
  if (!state.started) {
    state.started = true;
    audio.day();
    announce();
    return;
  }
  if (state.modal === 'shop') {
    for (let i = 0; i < CROP_ORDER.length; i += 1) {
      if (inRect(shopBuyRect(i, 1), x, y)) {
        if (buySeeds(state, CROP_ORDER[i], 1)) audio.buy();
        else audio.error();
        return;
      }
      if (inRect(shopBuyRect(i, 5), x, y)) {
        if (buySeeds(state, CROP_ORDER[i], 5)) audio.buy();
        else {
          audio.error();
          setToast(state, 'Not enough coins for five seeds.');
        }
        return;
      }
    }
    if (inRect(shopCloseRect(), x, y)) state.modal = null;
    return;
  }
  if (state.modal === 'summary') {
    if (inRect(summaryContinueRect(), x, y)) state.modal = null;
    return;
  }
  if (state.modal === 'final') {
    if (inRect(finalAgainRect(), x, y)) {
      state = newSeason(Date.now() % 2147483647);
      state.started = true;
      announce();
    }
    return;
  }

  if (inRect(muteRect(), x, y)) {
    audio.toggleMute();
    return;
  }
  if (inRect(shopTopRect(), x, y) || inRect(shopButtonRect(), x, y)) {
    state.modal = 'shop';
    return;
  }
  if (inRect(endDayRect(), x, y)) {
    doEndDay();
    return;
  }
  if (inRect(refillRect(), x, y)) {
    if (refillCan(state)) {
      audio.water();
      setToast(state, 'Can refilled at the barrel.');
    } else setToast(state, 'The can is already full.');
    return;
  }
  if (inRect(sellRect(), x, y)) {
    doSell();
    return;
  }
  for (let i = 0; i < TOOL_BUTTONS.length; i += 1) {
    if (inRect(toolButtonRect(i), x, y)) {
      state.tool = TOOL_BUTTONS[i].id;
      return;
    }
  }
  for (let i = 0; i < CROP_ORDER.length; i += 1) {
    if (inRect(seedRowRect(i), x, y)) {
      state.selectedSeed = CROP_ORDER[i];
      state.tool = 'plant';
      return;
    }
  }
  const plot = plotAt(x, y);
  if (plot >= 0) {
    if (state.tool === 'plant') tryPlant(plot);
    else if (state.tool === 'water') tryWater(plot);
    else if (state.tool === 'harvest') tryHarvest(plot);
    else tryHoe(plot);
  }
  announce();
}

attachInput(canvas, {
  onMove(x, y) {
    state.mouse = { x, y, inside: true };
  },
  onLeave() {
    state.mouse.inside = false;
  },
  onClick(x, y) {
    handleClick(x, y);
  },
  onTool(tool) {
    if (state.started && !state.modal) state.tool = tool;
  },
  onEndDay() {
    doEndDay();
  },
  onShop() {
    if (!state.started) return;
    if (state.modal === 'shop') state.modal = null;
    else if (!state.modal) state.modal = 'shop';
  },
  onRefill() {
    if (refillCan(state)) setToast(state, 'Can refilled at the barrel.');
  },
  onMute() {
    audio.toggleMute();
  },
  onEscape() {
    if (state.modal === 'shop' || state.modal === 'summary') state.modal = null;
  },
  onConfirm() {
    if (!state.started) {
      state.started = true;
      audio.day();
    } else if (state.modal === 'summary') state.modal = null;
    else if (state.modal === 'final') {
      state = newSeason(Date.now() % 2147483647);
      state.started = true;
    }
  },
});

function frame(now) {
  state.pops = state.pops.filter((p) => now < p.born + p.dur);
  drawFrame(ctx, state, audio, now);
  // Signal the screenshot harness that the first frame is on screen.
  window.__shotReady = true;
  window.__sunnyplot = { get state() { return state; } };
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
announce();

export { bedRect, sellValue };
