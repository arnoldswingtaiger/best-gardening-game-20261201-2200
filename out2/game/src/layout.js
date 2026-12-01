// Sunnyplot — layout: every rectangle the game draws and clicks, in one
// place, so input and render always agree about where things are.

import { BED_COUNT, CANVAS_H, CANVAS_W, PLOTS_PER_BED, SEASON_DAYS } from './tuning.js';
import { CROP_ORDER } from './crops.js';

export const TOP_H = 56;
export const CAL_H = 56;
export const PANEL_W = 208;
export const HINT_H = 44;
export const GARDEN = { x: PANEL_W + 8, y: TOP_H + CAL_H + 8, w: CANVAS_W - PANEL_W - 16, h: CANVAS_H - TOP_H - CAL_H - HINT_H - 16 };

const BED_COLS = 3;
const BED_ROWS = 2;
const BED_GAP = 14;

export function bedRect(bed) {
  const bw = (GARDEN.w - BED_GAP * (BED_COLS - 1)) / BED_COLS;
  const bh = (GARDEN.h - BED_GAP * (BED_ROWS - 1)) / BED_ROWS;
  const col = bed % BED_COLS;
  const row = Math.floor(bed / BED_COLS);
  return {
    x: GARDEN.x + col * (bw + BED_GAP),
    y: GARDEN.y + row * (bh + BED_GAP),
    w: bw,
    h: bh,
  };
}

export function plotRect(plotIndex) {
  const bed = Math.floor(plotIndex / PLOTS_PER_BED);
  const within = plotIndex % PLOTS_PER_BED;
  const bedR = bedRect(bed);
  const pad = 12;
  const gap = 10;
  const pw = (bedR.w - pad * 2 - gap) / 2;
  const ph = (bedR.h - pad * 2 - gap - 22) / 2; // 22px for the bed label
  const col = within % 2;
  const row = Math.floor(within / 2);
  return {
    x: bedR.x + pad + col * (pw + gap),
    y: bedR.y + 22 + pad + row * (ph + gap),
    w: pw,
    h: ph,
  };
}

export function plotAt(x, y) {
  for (let i = 0; i < BED_COUNT * PLOTS_PER_BED; i += 1) {
    const r = plotRect(i);
    if (x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h) return i;
  }
  return -1;
}

export const TOOL_BUTTONS = [
  { id: 'plant', key: '1', label: 'Plant' },
  { id: 'water', key: '2', label: 'Water' },
  { id: 'harvest', key: '3', label: 'Harvest' },
  { id: 'hoe', key: '4', label: 'Hoe pests & weeds' },
];

export function toolButtonRect(i) {
  return { x: 10, y: 130 + i * 44, w: PANEL_W - 20, h: 38 };
}

export function seedRowRect(i) {
  return { x: 10, y: 388 + i * 32, w: PANEL_W - 20, h: 28 };
}

export function refillRect() {
  return { x: 10, y: 338, w: PANEL_W - 20, h: 24 };
}

export function sellRect() {
  return { x: 10, y: 618, w: PANEL_W - 20, h: 28 };
}

export function shopButtonRect() {
  return { x: 10, y: 650, w: PANEL_W - 20, h: 26 };
}

export function endDayRect() {
  return { x: CANVAS_W - 150, y: 10, w: 138, h: 36 };
}

export function shopTopRect() {
  return { x: CANVAS_W - 296, y: 10, w: 132, h: 36 };
}

export function muteRect() {
  return { x: CANVAS_W - 442, y: 10, w: 132, h: 36 };
}

export function calendarRect(day) {
  const x0 = 10;
  const w = (CANVAS_W - 20) / SEASON_DAYS;
  return { x: x0 + (day - 1) * w, y: TOP_H + 4, w: w - 3, h: 26 };
}

export function modalRect(w, h) {
  return { x: (CANVAS_W - w) / 2, y: (CANVAS_H - h) / 2, w, h };
}

export function shopRowRect(i) {
  const m = modalRect(560, 420);
  return { x: m.x + 24, y: m.y + 96 + i * 62, w: m.w - 48, h: 52 };
}

export function shopBuyRect(i, which) {
  const row = shopRowRect(i);
  if (which === 1) return { x: row.x + row.w - 168, y: row.y + 10, w: 78, h: 32 };
  return { x: row.x + row.w - 82, y: row.y + 10, w: 72, h: 32 };
}

export function shopCloseRect() {
  const m = modalRect(560, 420);
  return { x: m.x + m.w - 114, y: m.y + m.h - 50, w: 90, h: 34 };
}

export function summaryContinueRect() {
  const m = modalRect(520, 340);
  return { x: m.x + m.w / 2 - 75, y: m.y + m.h - 58, w: 150, h: 38 };
}

export function finalAgainRect() {
  const m = modalRect(560, 420);
  return { x: m.x + m.w / 2 - 75, y: m.y + m.h - 58, w: 150, h: 38 };
}

export function inRect(r, x, y) {
  return x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h;
}

export { CROP_ORDER };
