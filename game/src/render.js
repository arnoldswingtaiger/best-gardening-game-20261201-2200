// Sunnyplot — render: everything the player sees, drawn on one canvas.
// The beds are the hero; the panels stay tidy so the garden reads at a glance.

import { CANVAS_H, CANVAS_W, CAN_CAPACITY, FESTIVAL_DAY, SEASON_DAYS } from './tuning.js';
import { CROPS, CROP_ORDER, inSeason, sellValue, stageName, stageOf } from './crops.js';
import { seasonBand } from './tuning.js';
import {
  CAL_H,
  GARDEN,
  HINT_H,
  PANEL_W,
  TOP_H,
  bedRect,
  calendarRect,
  endDayRect,
  finalAgainRect,
  inRect,
  modalRect,
  muteRect,
  plotRect,
  refillRect,
  sellRect,
  seedRowRect,
  shopBuyRect,
  shopCloseRect,
  shopButtonRect,
  shopRowRect,
  shopTopRect,
  summaryContinueRect,
  toolButtonRect,
  TOOL_BUTTONS,
} from './layout.js';

const CREAM = '#f8f1de';
const PANEL = '#efe4c8';
const DARK = '#2e4a22';
const GREEN = '#3e6b2f';
const BROWN = '#6b4a2f';
const SOIL = '#7a5233';
const SOIL_DARK = '#5d3d24';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, str, x, y, size, color, align = 'left', weight = 'normal') {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px "Trebuchet MS", Verdana, sans-serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}

function leaf(ctx, x, y, len, angle, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(0, -len / 2, len * 0.32, len / 2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// --- plants ---------------------------------------------------------------

function drawPlant(ctx, cropId, stage, cx, cy, s) {
  const crop = CROPS[cropId];
  const u = s / 100; // unit scale
  ctx.save();
  ctx.translate(cx, cy);
  if (cropId === 'lettuce') {
    const r = (stage === 0 ? 6 : stage === 1 ? 11 : stage === 2 ? 17 : 23) * u;
    ctx.fillStyle = crop.leaf;
    for (let i = 0; i < 5; i += 1) {
      const a = (i / 5) * Math.PI * 2;
      ctx.beginPath();
      ctx.arc(Math.cos(a) * r * 0.55, Math.sin(a) * r * 0.45 - r * 0.2, r * 0.62, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = crop.color;
    ctx.beginPath();
    ctx.arc(0, -r * 0.25, r * 0.55, 0, Math.PI * 2);
    ctx.fill();
  } else if (cropId === 'carrot') {
    ctx.strokeStyle = crop.leaf;
    ctx.lineWidth = 4 * u;
    ctx.lineCap = 'round';
    for (let i = -1; i <= 1; i += 1) {
      ctx.beginPath();
      ctx.moveTo(i * 6 * u, 2 * u);
      ctx.quadraticCurveTo(i * 10 * u, -14 * u, i * 14 * u, -24 * u - Math.abs(i) * 4 * u);
      ctx.stroke();
    }
    if (stage >= 2) {
      ctx.fillStyle = crop.color;
      ctx.beginPath();
      ctx.moveTo(-9 * u, 2 * u);
      ctx.lineTo(9 * u, 2 * u);
      ctx.lineTo(0, (stage === 3 ? 26 : 16) * u);
      ctx.closePath();
      ctx.fill();
    }
  } else if (cropId === 'tomato') {
    ctx.strokeStyle = crop.leaf;
    ctx.lineWidth = 4 * u;
    ctx.beginPath();
    ctx.moveTo(0, 14 * u);
    ctx.quadraticCurveTo(-8 * u, -6 * u, 2 * u, -22 * u);
    ctx.stroke();
    leaf(ctx, -6 * u, -4 * u, 16 * u, -0.9, crop.leaf);
    leaf(ctx, 6 * u, -10 * u, 16 * u, 0.9, crop.leaf);
    const fruits = stage === 0 ? 0 : stage === 1 ? 0 : stage === 2 ? 1 : 3;
    const spots = [[-10, 4], [10, 8], [0, 14]];
    ctx.fillStyle = stage === 2 ? '#c96a3a' : crop.color;
    for (let i = 0; i < fruits; i += 1) {
      ctx.beginPath();
      ctx.arc(spots[i][0] * u, spots[i][1] * u, (stage === 3 ? 9 : 7) * u, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (cropId === 'pumpkin') {
    ctx.strokeStyle = crop.leaf;
    ctx.lineWidth = 4 * u;
    ctx.beginPath();
    ctx.moveTo(0, 16 * u);
    ctx.quadraticCurveTo(14 * u, 0, 20 * u, -14 * u);
    ctx.stroke();
    leaf(ctx, 10 * u, -6 * u, 18 * u, -0.5, crop.leaf);
    if (stage >= 2) {
      ctx.fillStyle = crop.color;
      ctx.beginPath();
      ctx.arc(0, 8 * u, (stage === 3 ? 22 : 13) * u, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#b45f16';
      ctx.lineWidth = 2 * u;
      for (let i = -1; i <= 1; i += 1) {
        ctx.beginPath();
        ctx.arc(i * 6 * u, 8 * u, (stage === 3 ? 18 : 10) * u, -1.1, 1.1);
        ctx.stroke();
      }
    }
  }
  if (stage === 0) {
    // A sprout is just two small leaves, whatever the crop.
    ctx.fillStyle = '#69a84f';
    ctx.beginPath();
    ctx.ellipse(-6 * u, -4 * u, 6 * u, 3.5 * u, -0.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(6 * u, -4 * u, 6 * u, 3.5 * u, 0.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#4c8a3a';
    ctx.lineWidth = 2.5 * u;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -8 * u);
    ctx.stroke();
  }
  if (stage === 3) {
    // Ready sparkle.
    ctx.fillStyle = '#ffe66d';
    const sx = 20 * u;
    const sy = -18 * u;
    ctx.beginPath();
    ctx.moveTo(sx, sy - 6 * u);
    ctx.lineTo(sx + 2 * u, sy - 2 * u);
    ctx.lineTo(sx + 6 * u, sy);
    ctx.lineTo(sx + 2 * u, sy + 2 * u);
    ctx.lineTo(sx, sy + 6 * u);
    ctx.lineTo(sx - 2 * u, sy + 2 * u);
    ctx.lineTo(sx - 6 * u, sy);
    ctx.lineTo(sx - 2 * u, sy - 2 * u);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

function drawWeed(ctx, cx, cy, s) {
  const u = s / 100;
  ctx.strokeStyle = '#69b34c';
  ctx.lineWidth = 5 * u;
  ctx.lineCap = 'round';
  for (let i = -2; i <= 2; i += 1) {
    ctx.beginPath();
    ctx.moveTo(i * 11 * u, 14 * u);
    ctx.quadraticCurveTo(i * 13 * u, -10 * u, i * 19 * u, -26 * u);
    ctx.stroke();
  }
  ctx.fillStyle = '#8fd06a';
  ctx.beginPath();
  ctx.ellipse(0, -6 * u, 10 * u, 5 * u, 0, 0, Math.PI * 2);
  ctx.fill();
  text(ctx, 'WEED', cx, cy + 30 * u, 11 * u, '#c9e8a8', 'center', 'bold');
}

function drawPest(ctx, cx, cy, s) {
  const u = s / 100;
  ctx.fillStyle = '#241a10';
  for (const [dx, dy] of [[-14, -6], [10, 4], [0, -14]]) {
    ctx.beginPath();
    ctx.arc(dx * u, dy * u, 6 * u, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#d23b2e';
  ctx.beginPath();
  ctx.arc(26 * u, -22 * u, 11 * u, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = `bold ${15 * u}px Verdana, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('!', 26 * u, -21 * u);
}

// --- watering can ---------------------------------------------------------

function drawWateringCan(ctx, x, y, scale, tilt) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(tilt);
  ctx.scale(scale, scale);
  // Spout with falling drops.
  ctx.strokeStyle = '#8d97a3';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-26, -6);
  ctx.lineTo(-52, 6);
  ctx.stroke();
  ctx.fillStyle = '#6b7683';
  ctx.beginPath();
  ctx.arc(-54, 7, 7, 0, Math.PI * 2);
  ctx.fill();
  // Body.
  ctx.fillStyle = '#5f8f5a';
  roundRect(ctx, -28, -18, 56, 40, 8);
  ctx.fill();
  ctx.fillStyle = '#4a7a45';
  roundRect(ctx, -28, 8, 56, 14, 6);
  ctx.fill();
  // Handle.
  ctx.strokeStyle = '#7a8894';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(6, -18, 16, Math.PI, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

function drawDroplets(ctx, x, y, t) {
  ctx.fillStyle = 'rgba(90, 160, 230, 0.85)';
  for (let i = 0; i < 5; i += 1) {
    const fall = ((t / 300 + i * 0.2) % 1) * 34;
    ctx.beginPath();
    ctx.ellipse(x - 58 + i * 7, y + 14 + fall, 2.5, 4, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

// --- the whole frame ------------------------------------------------------

export function drawFrame(ctx, state, audio, now) {
  // Lawn.
  ctx.fillStyle = '#8fbf5a';
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  ctx.fillStyle = '#84b452';
  for (let i = 0; i < 40; i += 1) {
    const gx = ((i * 173) % 1280) + 10;
    const gy = 110 + ((i * 97) % 560);
    ctx.beginPath();
    ctx.arc(gx, gy, 3, 0, Math.PI * 2);
    ctx.fill();
  }

  drawTopBar(ctx, state, audio);
  drawCalendar(ctx, state);
  drawPanel(ctx, state);
  drawGarden(ctx, state, now);
  drawHint(ctx, state);
  drawPops(ctx, state, now);
  drawToast(ctx, state, now);

  if (!state.started) drawTitle(ctx);
  else if (state.modal === 'shop') drawShop(ctx, state);
  else if (state.modal === 'summary') drawSummary(ctx, state);
  else if (state.modal === 'final') drawFinal(ctx, state);
}

function drawTopBar(ctx, state, audio) {
  ctx.fillStyle = GREEN;
  ctx.fillRect(0, 0, CANVAS_W, 56);
  ctx.fillStyle = '#2c4f22';
  ctx.fillRect(0, 52, CANVAS_W, 4);
  leaf(ctx, 34, 30, 26, -0.5, '#7cc24f');
  text(ctx, 'SUNNYPLOT', 52, 30, 26, '#fdf6df', 'left', 'bold');
  text(ctx, 'a season in the allotment', 52, 50, 12, '#cfe3b0');
  text(ctx, `Day ${Math.min(state.day, SEASON_DAYS)} / ${SEASON_DAYS}`, 330, 24, 20, '#ffffff', 'left', 'bold');
  text(ctx, seasonBand(state.day).name, 330, 46, 13, '#cfe3b0');
  text(ctx, `Coins  ${state.coins}`, 520, 30, 20, '#ffe66d', 'left', 'bold');
  drawWeather(ctx, state.weather, 700, 28);
  text(ctx, state.weather, 726, 30, 15, '#ffffff');

  const mute = muteRect();
  ctx.fillStyle = '#2c4f22';
  roundRect(ctx, mute.x, mute.y, mute.w, mute.h, 8);
  ctx.fill();
  text(ctx, audio.muted ? 'Sound: off (M)' : 'Sound: on (M)', mute.x + mute.w / 2, mute.y + mute.h / 2 + 1, 13, '#ffffff', 'center');

  const shop = shopTopRect();
  ctx.fillStyle = '#8a5a2b';
  roundRect(ctx, shop.x, shop.y, shop.w, shop.h, 8);
  ctx.fill();
  text(ctx, 'Seed Shop (B)', shop.x + shop.w / 2, shop.y + shop.h / 2 + 1, 14, '#ffffff', 'center', 'bold');

  const end = endDayRect();
  ctx.fillStyle = state.over ? '#555' : '#d23b2e';
  roundRect(ctx, end.x, end.y, end.w, end.h, 8);
  ctx.fill();
  text(ctx, state.over ? 'Season over' : 'End Day (N)', end.x + end.w / 2, end.y + end.h / 2 + 1, 14, '#ffffff', 'center', 'bold');
}

function drawWeather(ctx, weather, x, y) {
  if (weather === 'sunny') {
    ctx.fillStyle = '#ffd94d';
    ctx.beginPath();
    ctx.arc(x, y, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#ffd94d';
    ctx.lineWidth = 2.5;
    for (let i = 0; i < 8; i += 1) {
      const a = (i / 8) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(x + Math.cos(a) * 15, y + Math.sin(a) * 15);
      ctx.lineTo(x + Math.cos(a) * 19, y + Math.sin(a) * 19);
      ctx.stroke();
    }
  } else if (weather === 'rainy') {
    ctx.fillStyle = '#8fa3b8';
    ctx.beginPath();
    ctx.arc(x - 5, y - 2, 8, 0, Math.PI * 2);
    ctx.arc(x + 6, y - 2, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#5aa0e6';
    ctx.lineWidth = 2;
    for (let i = 0; i < 3; i += 1) {
      ctx.beginPath();
      ctx.moveTo(x - 8 + i * 8, y + 8);
      ctx.lineTo(x - 10 + i * 8, y + 14);
      ctx.stroke();
    }
  } else {
    ctx.fillStyle = '#dfe6ee';
    ctx.beginPath();
    ctx.arc(x - 5, y, 8, 0, Math.PI * 2);
    ctx.arc(x + 6, y, 9, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawCalendar(ctx, state) {
  ctx.fillStyle = CREAM;
  ctx.fillRect(0, TOP_H, CANVAS_W, CAL_H);
  ctx.fillStyle = '#d8c9a3';
  ctx.fillRect(0, TOP_H + CAL_H - 4, CANVAS_W, 4);
  for (let d = 1; d <= SEASON_DAYS; d += 1) {
    const r = calendarRect(d);
    ctx.fillStyle = d <= 9 ? '#dcebb8' : d <= 18 ? '#f2e6a8' : '#f6d9a0';
    roundRect(ctx, r.x, r.y, r.w, r.h, 4);
    ctx.fill();
    if (d === FESTIVAL_DAY) {
      ctx.fillStyle = '#e8a13a';
      roundRect(ctx, r.x, r.y, r.w, r.h, 4);
      ctx.fill();
    }
    if (d < state.day) {
      ctx.fillStyle = 'rgba(120, 110, 80, 0.45)';
      roundRect(ctx, r.x, r.y, r.w, r.h, 4);
      ctx.fill();
    }
    if (d === state.day && !state.over) {
      ctx.strokeStyle = '#d23b2e';
      ctx.lineWidth = 3;
      roundRect(ctx, r.x, r.y, r.w, r.h, 4);
      ctx.stroke();
    }
    text(ctx, String(d), r.x + r.w / 2, r.y + 14, d === FESTIVAL_DAY ? 13 : 12, d === FESTIVAL_DAY ? '#7a3d00' : '#4a3a22', 'center', d === state.day ? 'bold' : 'normal');
  }
  const bandCenter = (a, b) => (calendarRect(a).x + calendarRect(b).x + calendarRect(b).w) / 2;
  text(ctx, 'Early Spring', bandCenter(1, 9), TOP_H + 46, 11, '#6b7a3a', 'center', 'bold');
  text(ctx, 'High Spring', bandCenter(10, 18), TOP_H + 46, 11, '#8a7a2a', 'center', 'bold');
  text(ctx, 'Harvest Weeks  •  Day 28 Festival — prices double!', bandCenter(19, 28), TOP_H + 46, 11, '#8a5a2b', 'center', 'bold');
}

function drawPanel(ctx, state) {
  ctx.fillStyle = PANEL;
  ctx.fillRect(0, TOP_H + CAL_H, PANEL_W, CANVAS_H - TOP_H - CAL_H);
  ctx.fillStyle = '#d8c9a3';
  ctx.fillRect(PANEL_W - 3, TOP_H + CAL_H, 3, CANVAS_H - TOP_H - CAL_H);

  text(ctx, 'TOOLS  (keys 1–4)', 10, 122, 12, '#7a5a2b', 'left', 'bold');
  TOOL_BUTTONS.forEach((tool, i) => {
    const r = toolButtonRect(i);
    const active = state.tool === tool.id;
    ctx.fillStyle = active ? GREEN : CREAM;
    roundRect(ctx, r.x, r.y, r.w, r.h, 8);
    ctx.fill();
    ctx.strokeStyle = active ? '#2c4f22' : '#c9b98f';
    ctx.lineWidth = active ? 2.5 : 1.5;
    roundRect(ctx, r.x, r.y, r.w, r.h, 8);
    ctx.stroke();
    if (tool.id === 'water') drawWateringCan(ctx, r.x + 26, r.y + 19, 0.42, -0.15);
    else if (tool.id === 'plant') leaf(ctx, r.x + 26, r.y + 20, 18, -0.5, active ? '#cfe3b0' : '#5da83c');
    else if (tool.id === 'harvest') {
      ctx.fillStyle = active ? '#ffe66d' : '#e8a13a';
      ctx.beginPath();
      ctx.arc(r.x + 26, r.y + 19, 8, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.strokeStyle = active ? '#fff' : '#8a5a2b';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(r.x + 18, r.y + 27);
      ctx.lineTo(r.x + 34, r.y + 11);
      ctx.stroke();
    }
    text(ctx, `${tool.key}  ${tool.label}`, r.x + 46, r.y + 19, 14, active ? '#ffffff' : '#3a2f1c', 'left', active ? 'bold' : 'normal');
  });

  // Watering can gauge.
  const rr = refillRect();
  ctx.fillStyle = '#dfe9f5';
  roundRect(ctx, 10, 320, PANEL_W - 20, 12, 6);
  ctx.fill();
  ctx.fillStyle = '#5aa0e6';
  roundRect(ctx, 10, 320, (PANEL_W - 20) * (state.canWater / CAN_CAPACITY), 12, 6);
  ctx.fill();
  text(ctx, `Watering can  ${state.canWater}/${CAN_CAPACITY}`, 10, 314, 12, '#3a5a7a', 'left', 'bold');
  ctx.fillStyle = '#3a6b8a';
  roundRect(ctx, rr.x, rr.y, rr.w, rr.h, 7);
  ctx.fill();
  text(ctx, 'Refill at the barrel (R)', rr.x + rr.w / 2, rr.y + 12, 12, '#ffffff', 'center');

  // Seed inventory.
  text(ctx, 'SEED POUCH — click to pick', 10, 378, 12, '#7a5a2b', 'left', 'bold');
  CROP_ORDER.forEach((id, i) => {
    const crop = CROPS[id];
    const r = seedRowRect(i);
    const selected = state.selectedSeed === id && state.tool === 'plant';
    ctx.fillStyle = selected ? '#dcebb8' : CREAM;
    roundRect(ctx, r.x, r.y, r.w, r.h, 7);
    ctx.fill();
    ctx.strokeStyle = selected ? GREEN : '#c9b98f';
    ctx.lineWidth = selected ? 2 : 1;
    roundRect(ctx, r.x, r.y, r.w, r.h, 7);
    ctx.stroke();
    drawPlant(ctx, id, 2, r.x + 18, r.y + 14, 30);
    text(ctx, crop.name, r.x + 36, r.y + 9, 13, '#3a2f1c', 'left', 'bold');
    text(ctx, inSeason(crop, state.day) ? '★ in season' : crop.seasonNote, r.x + 36, r.y + 20, 10, inSeason(crop, state.day) ? '#b57a00' : '#8a7a5a');
    text(ctx, `×${state.seeds[id] ?? 0}`, r.x + r.w - 10, r.y + 14, 15, '#3a2f1c', 'right', 'bold');
  });

  // Harvest basket.
  text(ctx, 'HARVEST BASKET', 10, 528, 12, '#7a5a2b', 'left', 'bold');
  let hy = 542;
  CROP_ORDER.forEach((id) => {
    const crop = CROPS[id];
    const n = state.harvest[id] ?? 0;
    text(ctx, crop.name, 14, hy, 13, '#3a2f1c');
    text(ctx, `×${n}   ·   ${sellValue(id, state.day)}c each`, 120, hy, 12, '#6b5a3a', 'left');
    hy += 18;
  });
  const sr = sellRect();
  const totalHarvest = CROP_ORDER.reduce((s, id) => s + (state.harvest[id] ?? 0), 0);
  ctx.fillStyle = totalHarvest > 0 ? '#8a5a2b' : '#a89a7a';
  roundRect(ctx, sr.x, sr.y, sr.w, sr.h, 7);
  ctx.fill();
  text(ctx, totalHarvest > 0 ? 'Sell all harvest' : 'Basket is empty', sr.x + sr.w / 2, sr.y + 14, 13, '#ffffff', 'center', 'bold');

  const shop = shopButtonRect();
  ctx.fillStyle = '#8a5a2b';
  roundRect(ctx, shop.x, shop.y, shop.w, shop.h, 8);
  ctx.fill();
  text(ctx, 'Seed Shop (B)', shop.x + shop.w / 2, shop.y + 13, 14, '#ffffff', 'center', 'bold');
}

function drawGarden(ctx, state, now) {
  for (let b = 0; b < 6; b += 1) {
    const r = bedRect(b);
    ctx.fillStyle = BROWN;
    roundRect(ctx, r.x, r.y, r.w, r.h, 12);
    ctx.fill();
    ctx.fillStyle = '#8a6238';
    roundRect(ctx, r.x + 4, r.y + 4, r.w - 8, r.h - 8, 9);
    ctx.fill();
    text(ctx, `Bed ${b + 1}`, r.x + 14, r.y + 13, 13, '#f3e2c2', 'left', 'bold');
    const ready = [0, 1, 2, 3].filter((k) => {
      const p = state.plots[b * 4 + k];
      return p.crop && p.growth >= CROPS[p.crop].daysToGrow;
    }).length;
    if (ready > 0) text(ctx, `${ready} ready!`, r.x + r.w - 12, r.y + 13, 12, '#ffe66d', 'right', 'bold');
  }

  for (let i = 0; i < state.plots.length; i += 1) {
    const plot = state.plots[i];
    const r = plotRect(i);
    ctx.fillStyle = plot.water > 0.3 ? SOIL_DARK : SOIL;
    roundRect(ctx, r.x, r.y, r.w, r.h, 8);
    ctx.fill();
    // Furrows.
    ctx.strokeStyle = 'rgba(0,0,0,0.18)';
    ctx.lineWidth = 2;
    for (let f = 1; f <= 2; f += 1) {
      ctx.beginPath();
      ctx.moveTo(r.x + 8, r.y + (r.h / 3) * f);
      ctx.lineTo(r.x + r.w - 8, r.y + (r.h / 3) * f);
      ctx.stroke();
    }
    if (plot.water > 0.7) {
      ctx.fillStyle = 'rgba(90, 160, 230, 0.25)';
      roundRect(ctx, r.x, r.y, r.w, r.h, 8);
      ctx.fill();
    }
    if (plot.water < 0.15 && plot.crop) {
      ctx.strokeStyle = 'rgba(60, 35, 15, 0.5)';
      ctx.beginPath();
      ctx.moveTo(r.x + r.w * 0.2, r.y + r.h * 0.3);
      ctx.lineTo(r.x + r.w * 0.35, r.y + r.h * 0.55);
      ctx.moveTo(r.x + r.w * 0.7, r.y + r.h * 0.6);
      ctx.lineTo(r.x + r.w * 0.6, r.y + r.h * 0.8);
      ctx.stroke();
    }
    const cx = r.x + r.w / 2;
    const cy = r.y + r.h / 2 + 6;
    if (plot.weed) drawWeed(ctx, cx, cy, 70);
    if (plot.crop) {
      drawPlant(ctx, plot.crop, stageOf(plot), cx, cy, 95);
      if (stageOf(plot) === 3) {
        text(ctx, 'READY', cx, r.y + 13, 11, '#ffe66d', 'center', 'bold');
      } else {
        text(ctx, stageName(stageOf(plot)), cx, r.y + 13, 10, '#e8dcc0', 'center');
      }
    }
    if (plot.pest) drawPest(ctx, cx + 18, cy - 8, 70);
  }

  // The watering can, in hand over the garden.
  if (state.tool === 'water' && state.mouse.inside && state.mouse.x > GARDEN.x - 20 && state.mouse.y > GARDEN.y - 10) {
    drawDroplets(ctx, state.mouse.x, state.mouse.y, now);
    drawWateringCan(ctx, state.mouse.x, state.mouse.y - 6, 0.85, -0.35);
  }
}

function drawHint(ctx, state) {
  ctx.fillStyle = 'rgba(46, 74, 34, 0.92)';
  ctx.fillRect(0, CANVAS_H - HINT_H, CANVAS_W, HINT_H);
  const hints = {
    plant: `Planting: pick a seed in your pouch, then click a bare plot. ${CROPS[state.selectedSeed].name} — ${CROPS[state.selectedSeed].blurb}`,
    water: 'Watering: click a planted plot to water it. Watered crops grow overnight; rain waters everything for free.',
    harvest: 'Harvest: click a READY crop to pick it into your basket, then sell it for coins.',
    hoe: 'Hoe: click a plot to clear weeds and shoo aphids — pests stop a crop growing.',
  };
  text(ctx, hints[state.tool] ?? '', 16, CANVAS_H - HINT_H / 2, 14, '#f3ecd8');
  const ready = state.plots.filter((p) => p.crop && p.growth >= CROPS[p.crop].daysToGrow).length;
  text(ctx, `${ready} crop${ready === 1 ? '' : 's'} ready`, CANVAS_W - 16, CANVAS_H - HINT_H / 2, 13, '#ffe66d', 'right', 'bold');
}

function drawPops(ctx, state, now) {
  for (const pop of state.pops) {
    const age = (now - pop.born) / pop.dur;
    if (age < 0 || age > 1) continue;
    ctx.globalAlpha = 1 - age * 0.7;
    ctx.strokeStyle = 'rgba(40, 30, 10, 0.9)';
    ctx.lineWidth = 3;
    ctx.font = 'bold 18px "Trebuchet MS", Verdana, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.strokeText(pop.text, pop.x, pop.y - age * 34);
    text(ctx, pop.text, pop.x, pop.y - age * 34, 18, pop.color, 'center', 'bold');
    ctx.globalAlpha = 1;
  }
}

function drawToast(ctx, state, now) {
  if (!state.toast || now > state.toastUntil) return;
  const w = ctx.measureText(state.toast).width + 36;
  ctx.fillStyle = 'rgba(40, 40, 30, 0.88)';
  roundRect(ctx, (CANVAS_W - w) / 2, CANVAS_H - 118, w, 34, 17);
  ctx.fill();
  text(ctx, state.toast, CANVAS_W / 2, CANVAS_H - 100, 14, '#ffffff', 'center');
}

function drawTitle(ctx) {
  ctx.fillStyle = 'rgba(30, 50, 22, 0.82)';
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  const m = modalRect(720, 480);
  ctx.fillStyle = CREAM;
  roundRect(ctx, m.x, m.y, m.w, m.h, 16);
  ctx.fill();
  ctx.strokeStyle = GREEN;
  ctx.lineWidth = 3;
  roundRect(ctx, m.x, m.y, m.w, m.h, 16);
  ctx.stroke();
  leaf(ctx, m.x + 70, m.y + 66, 44, -0.5, '#5da83c');
  text(ctx, 'SUNNYPLOT', m.x + m.w / 2, m.y + 66, 44, DARK, 'center', 'bold');
  text(ctx, 'A season in the allotment — 28 days, six beds, one market stall.', m.x + m.w / 2, m.y + 112, 16, '#6b5a3a', 'center');
  const lines = [
    '1  Pick a seed, plant it in a bare plot, water it with your can.',
    '2  Crops grow overnight when watered — sprout, young, mature, ready.',
    '3  Harvest ready crops, sell them at the market, buy more seeds.',
    '4  Each crop has its season: plant in season to grow twice as fast.',
    '5  Mind the weeds and aphids. Day 28 is the Harvest Festival — prices double!',
  ];
  lines.forEach((line, i) => text(ctx, line, m.x + 56, m.y + 168 + i * 32, 16, '#3a2f1c'));
  text(ctx, 'Keys: 1 plant · 2 water · 3 harvest · 4 hoe · B shop · N end day · R refill · M sound', m.x + m.w / 2, m.y + 348, 14, '#7a5a2b', 'center');
  ctx.fillStyle = GREEN;
  roundRect(ctx, m.x + m.w / 2 - 130, m.y + 380, 260, 52, 12);
  ctx.fill();
  text(ctx, 'Click to start Day 1', m.x + m.w / 2, m.y + 407, 20, '#ffffff', 'center', 'bold');
}

function drawShop(ctx, state) {
  ctx.fillStyle = 'rgba(30, 50, 22, 0.6)';
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  const m = modalRect(560, 420);
  ctx.fillStyle = CREAM;
  roundRect(ctx, m.x, m.y, m.w, m.h, 14);
  ctx.fill();
  ctx.strokeStyle = GREEN;
  ctx.lineWidth = 2.5;
  roundRect(ctx, m.x, m.y, m.w, m.h, 14);
  ctx.stroke();
  text(ctx, 'Seed Shop', m.x + 24, m.y + 34, 24, DARK, 'left', 'bold');
  text(ctx, `Coins: ${state.coins}`, m.x + m.w - 24, m.y + 34, 18, '#8a5a2b', 'right', 'bold');
  text(ctx, 'In-season crops grow twice as fast and sell for 25% more.', m.x + 24, m.y + 64, 13, '#6b5a3a');
  CROP_ORDER.forEach((id, i) => {
    const crop = CROPS[id];
    const row = shopRowRect(i);
    ctx.fillStyle = '#fffdf4';
    roundRect(ctx, row.x, row.y, row.w, row.h, 8);
    ctx.fill();
    drawPlant(ctx, id, 2, row.x + 26, row.y + 28, 44);
    text(ctx, crop.name, row.x + 52, row.y + 14, 15, '#3a2f1c', 'left', 'bold');
    text(ctx, `${crop.blurb} ${crop.seasonNote}.`, row.x + 52, row.y + 34, 11, '#6b5a3a');
    text(ctx, `${crop.seedPrice}c / seed`, row.x + 52, row.y + 46, 11, '#8a5a2b');
    const b1 = shopBuyRect(i, 1);
    const b5 = shopBuyRect(i, 5);
    const afford1 = state.coins >= crop.seedPrice;
    const afford5 = state.coins >= crop.seedPrice * 5;
    ctx.fillStyle = afford1 ? GREEN : '#a89a7a';
    roundRect(ctx, b1.x, b1.y, b1.w, b1.h, 7);
    ctx.fill();
    text(ctx, 'Buy 1', b1.x + b1.w / 2, b1.y + 17, 13, '#fff', 'center', 'bold');
    ctx.fillStyle = afford5 ? GREEN : '#a89a7a';
    roundRect(ctx, b5.x, b5.y, b5.w, b5.h, 7);
    ctx.fill();
    text(ctx, 'Buy 5', b5.x + b5.w / 2, b5.y + 17, 13, '#fff', 'center', 'bold');
  });
  const close = shopCloseRect();
  ctx.fillStyle = '#8a5a2b';
  roundRect(ctx, close.x, close.y, close.w, close.h, 7);
  ctx.fill();
  text(ctx, 'Close (B)', close.x + close.w / 2, close.y + 18, 13, '#fff', 'center', 'bold');
}

function drawSummary(ctx, state) {
  ctx.fillStyle = 'rgba(30, 50, 22, 0.6)';
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  const s = state.summary;
  const m = modalRect(520, 340);
  ctx.fillStyle = CREAM;
  roundRect(ctx, m.x, m.y, m.w, m.h, 14);
  ctx.fill();
  ctx.strokeStyle = GREEN;
  ctx.lineWidth = 2.5;
  roundRect(ctx, m.x, m.y, m.w, m.h, 14);
  ctx.stroke();
  text(ctx, `Day ${s.day} done`, m.x + m.w / 2, m.y + 40, 26, DARK, 'center', 'bold');
  const lines = [];
  if (s.grown.length > 0) lines.push(`${s.grown.join(', ')} finished growing — ready to harvest!`);
  if (s.wilted.length > 0) lines.push(`${s.wilted.join(', ')} went thirsty and lost growth. Water daily!`);
  if (lines.length === 0) lines.push('Your crops drank and grew overnight.');
  lines.push(`${s.ready} crop${s.ready === 1 ? '' : 's'} ready to harvest now.`);
  lines.push(`Tomorrow: ${s.weather}${s.weather === 'rainy' ? ' — free watering for every plot!' : '.'}`);
  lines.forEach((line, i) => text(ctx, line, m.x + m.w / 2, m.y + 96 + i * 30, 15, '#3a2f1c', 'center'));
  const btn = summaryContinueRect();
  ctx.fillStyle = GREEN;
  roundRect(ctx, btn.x, btn.y, btn.w, btn.h, 9);
  ctx.fill();
  text(ctx, `Start Day ${Math.min(state.day, SEASON_DAYS)}`, btn.x + btn.w / 2, btn.y + 20, 16, '#fff', 'center', 'bold');
}

function drawFinal(ctx, state) {
  ctx.fillStyle = 'rgba(30, 50, 22, 0.7)';
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  const m = modalRect(560, 420);
  ctx.fillStyle = CREAM;
  roundRect(ctx, m.x, m.y, m.w, m.h, 14);
  ctx.fill();
  ctx.strokeStyle = '#e8a13a';
  ctx.lineWidth = 3;
  roundRect(ctx, m.x, m.y, m.w, m.h, 14);
  ctx.stroke();
  text(ctx, 'Harvest Festival!', m.x + m.w / 2, m.y + 44, 30, DARK, 'center', 'bold');
  text(ctx, 'The season is over. The market stall counts your coins…', m.x + m.w / 2, m.y + 80, 15, '#6b5a3a', 'center');
  const total = state.coins + state.stats.earned;
  text(ctx, `${state.coins} coins in hand`, m.x + m.w / 2, m.y + 128, 22, '#8a5a2b', 'center', 'bold');
  const rank = rankFor(total);
  text(ctx, rank, m.x + m.w / 2, m.y + 166, 20, GREEN, 'center', 'bold');
  const st = state.stats;
  const lines = [
    `Planted ${st.planted} seeds · watered ${st.watered} times`,
    `Harvested ${st.harvested} crops · sold ${st.sold} for ${st.earned} coins`,
    `Cleared ${st.weedsCleared} weeds and ${st.pestsCleared} aphid attacks`,
  ];
  lines.forEach((line, i) => text(ctx, line, m.x + m.w / 2, m.y + 212 + i * 28, 15, '#3a2f1c', 'center'));
  const btn = finalAgainRect();
  ctx.fillStyle = GREEN;
  roundRect(ctx, btn.x, btn.y, btn.w, btn.h, 9);
  ctx.fill();
  text(ctx, 'Play a new season', btn.x + btn.w / 2, btn.y + 20, 16, '#fff', 'center', 'bold');
}

function rankFor(total) {
  if (total >= 400) return 'Master of the Allotment';
  if (total >= 260) return 'Fine Market Gardener';
  if (total >= 150) return 'Steady Plot Keeper';
  if (total >= 60) return 'Sprouting Gardener';
  return 'First-Season Gardener';
}

export { drawWateringCan, inRect };
