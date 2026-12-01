// Sunnyplot — crops: the four things you can grow, each on its own schedule.
// Fast greens pay a little, quickly; slow pumpkins pay a lot, late. Every crop
// has a season window where it grows a day faster and sells for more.

export const CROPS = {
  lettuce: {
    id: 'lettuce',
    name: 'Lettuce',
    color: '#5da83c',
    leaf: '#7cc24f',
    seedPrice: 2,
    sellPrice: 6,
    daysToGrow: 2,
    seasonStart: 1,
    seasonEnd: 12,
    seasonNote: 'loves Early Spring',
    blurb: 'Quick greens. Plant often, sell often.',
  },
  carrot: {
    id: 'carrot',
    name: 'Carrot',
    color: '#e07b2a',
    leaf: '#4c9a3f',
    seedPrice: 4,
    sellPrice: 11,
    daysToGrow: 3,
    seasonStart: 6,
    seasonEnd: 18,
    seasonNote: 'best in High Spring',
    blurb: 'Steady roots, steady coins.',
  },
  tomato: {
    id: 'tomato',
    name: 'Tomato',
    color: '#d23b2e',
    leaf: '#3f7d33',
    seedPrice: 6,
    sellPrice: 18,
    daysToGrow: 4,
    seasonStart: 10,
    seasonEnd: 24,
    seasonNote: 'ripens in the warm weeks',
    blurb: 'Vines that pay for the wait.',
  },
  pumpkin: {
    id: 'pumpkin',
    name: 'Pumpkin',
    color: '#e8862a',
    leaf: '#2f6b2a',
    seedPrice: 10,
    sellPrice: 34,
    daysToGrow: 6,
    seasonStart: 16,
    seasonEnd: 28,
    seasonNote: 'the Harvest Weeks star',
    blurb: 'Slow, heavy, worth a fortune.',
  },
};

export const CROP_ORDER = ['lettuce', 'carrot', 'tomato', 'pumpkin'];

// Growth is tracked in points; a crop is ready at daysToGrow points. One
// watered day adds one point, two in its season window.
export function growthNeeded(crop) {
  return crop.daysToGrow;
}

export function inSeason(crop, day) {
  return day >= crop.seasonStart && day <= crop.seasonEnd;
}

// Stage 0 sprout, 1 young, 2 mature, 3 ready to harvest.
export function stageOf(plot) {
  if (!plot.crop) return -1;
  const need = growthNeeded(CROPS[plot.crop]);
  if (plot.growth >= need) return 3;
  const frac = plot.growth / need;
  if (frac < 0.34) return 0;
  if (frac < 0.67) return 1;
  return 2;
}

export function sellValue(cropId, day) {
  const crop = CROPS[cropId];
  let value = crop.sellPrice;
  if (inSeason(crop, day)) value = Math.round(value * 1.25);
  if (day === 28) value *= 2; // Harvest Festival doubles every price.
  return value;
}

export function stageName(stage) {
  return ['Sprout', 'Young', 'Mature', 'Ready'][stage] ?? '';
}
