// world.js — the rules of Mosslight Garden: planting, watering, growth,
// harvest, market orders and the turning of days and seasons.
import { CROPS, CROP_IDS, SEASONS, WEATHER, FERTILIZER_PRICE, GOAL_COINS, YEAR_DAYS } from './config.js';
import { seasonOf } from './state.js';
import { mulberry32, weighted, pick } from './rng.js';

export function seasonId(state) { return SEASONS[seasonOf(state.day)].id; }
export function cropSeasonBonus(state, cropId) {
  return CROPS[cropId].season === seasonId(state) ? 1 : 0.5;
}
export function isMature(plot) {
  return plot.crop && plot.stage >= 4;
}
export function stageName(plot) {
  return ['Empty', 'Seed', 'Sprout', 'Growing', 'Budding', 'Ripe'][plot.stage] || 'Empty';
}

function log(state, msg) {
  state.log.unshift(msg);
  if (state.log.length > 6) state.log.length = 6;
}

export function plant(state, idx, cropId) {
  const plot = state.plots[idx];
  if (plot.crop) return 'That plot is already planted.';
  if ((state.seeds[cropId] || 0) <= 0) return `No ${CROPS[cropId].name} seeds — buy some in the shop.`;
  state.seeds[cropId]--;
  plot.crop = cropId; plot.stage = 1; plot.progress = 0; plot.moisture = 1; plot.fed = false; plot.dryDays = 0; plot.pest = false;
  log(state, `Planted ${CROPS[cropId].name}.`);
  return null;
}

export function water(state, idx) {
  const plot = state.plots[idx];
  if (!plot.crop) return 'Nothing planted here to water.';
  if (plot.moisture >= 2) return 'This soil is already soaked.';
  plot.moisture = 2;
  log(state, `Watered the ${CROPS[plot.crop].name}.`);
  return null;
}

export function fertilize(state, idx) {
  const plot = state.plots[idx];
  if (!plot.crop) return 'Fertiliser needs a growing crop.';
  if (plot.fed) return 'This plot is already fed.';
  if (state.coins < FERTILIZER_PRICE) return `Compost costs ${FERTILIZER_PRICE} coins.`;
  state.coins -= FERTILIZER_PRICE;
  plot.fed = true; plot.progress += 1;
  advanceStage(plot);
  log(state, `Fed the ${CROPS[plot.crop].name} with compost.`);
  return null;
}

export function harvest(state, idx) {
  const plot = state.plots[idx];
  if (!plot.crop) return 'Nothing to harvest here.';
  if (!isMature(plot)) return `The ${CROPS[plot.crop].name} is not ripe yet (${stageName(plot)}).`;
  const crop = CROPS[plot.crop];
  const amount = crop.yield + (plot.fed ? 1 : 0);
  state.basket[plot.crop] = (state.basket[plot.crop] || 0) + amount;
  state.harvestedTotal += amount;
  log(state, `Harvested ${amount} ${crop.name}${amount > 1 ? 's' : ''}!`);
  state.plots[idx] = { crop: null, stage: 0, progress: 0, moisture: 0, fed: false, dryDays: 0, pest: false };
  return null;
}

export function clearPlot(state, idx) {
  const plot = state.plots[idx];
  if (!plot.crop) return 'This plot is already empty.';
  const name = CROPS[plot.crop].name;
  state.plots[idx] = { crop: null, stage: 0, progress: 0, moisture: 0, fed: false, dryDays: 0, pest: false };
  log(state, `Dug out the ${name}.`);
  return null;
}

export function buySeed(state, cropId) {
  const crop = CROPS[cropId];
  const inSeason = crop.season === seasonId(state);
  const price = inSeason ? crop.price : crop.price * 2;
  if (state.coins < price) return `Need ${price} coins for ${crop.name} seeds.`;
  state.coins -= price;
  state.seeds[cropId] = (state.seeds[cropId] || 0) + 1;
  log(state, `Bought 1 ${crop.name} seed for ${price} coins${inSeason ? '' : ' (out of season)'}.`);
  return null;
}

export function sellBasket(state) {
  let total = 0; let count = 0;
  for (const [id, n] of Object.entries(state.basket)) {
    if (!n) continue;
    const crop = CROPS[id];
    const bonus = crop.season === seasonId(state) ? 0 : 2; // off-season produce fetches more
    total += n * (crop.sell + bonus); count += n;
  }
  if (count === 0) return 'Your basket is empty — harvest something first.';
  state.basket = {};
  state.coins += total; state.earnedTotal += total;
  log(state, `Sold ${count} produce for ${total} coins!`);
  return null;
}

export function makeOrders(rng, state) {
  const ids = [...CROP_IDS].sort(() => rng() - 0.5).slice(0, 3);
  state.orders = ids.map((id) => ({
    crop: id, amount: 2 + Math.floor(rng() * 2),
    reward: CROPS[id].sell * 2 + 12, done: false,
  }));
}

export function deliverOrder(state, i) {
  const o = state.orders[i];
  if (!o || o.done) return 'That order is already done.';
  if ((state.basket[o.crop] || 0) < o.amount) return `Need ${o.amount} ${CROPS[o.crop].name} in your basket.`;
  state.basket[o.crop] -= o.amount;
  state.coins += o.reward; state.earnedTotal += o.reward;
  o.done = true;
  log(state, `Order filled: +${o.reward} coins!`);
  return null;
}

function advanceStage(plot) {
  const crop = CROPS[plot.crop];
  const need = crop.growth;
  // Stages 1 seed, 2 sprout, 3 growing/budding, 4 ripe — only at full growth.
  plot.stage = plot.progress >= need ? 4 : 1 + Math.floor((plot.progress / need) * 3);
}

function rollWeather(rng) { return weighted(rng, WEATHER).id; }

export function endDay(state) {
  const rng = mulberry32(state.seed + state.day * 7919);
  // Growth: a watered plot grows; a dry plot stalls and may wilt.
  for (const plot of state.plots) {
    if (!plot.crop) continue;
    if (plot.pest) { plot.progress = Math.max(0, plot.progress - 1); plot.pest = false; log(state, `Aphids nibbled a ${CROPS[plot.crop].name}!`); }
    if (plot.moisture > 0 && !isMature(plot)) {
      plot.progress += cropSeasonBonus(state, plot.crop);
      plot.dryDays = 0;
    } else if (!isMature(plot)) {
      plot.dryDays++;
      if (plot.dryDays >= 2) { plot.stage = 1; plot.progress = Math.max(0, plot.progress - 1); }
    }
    plot.moisture = Math.max(0, plot.moisture - 1);
    advanceStage(plot);
  }
  // A new day, a new sky.
  state.day++;
  if (state.day > YEAR_DAYS) {
    state.over = true;
    state.won = state.coins >= GOAL_COINS;
    log(state, state.won ? 'Golden Spade! You reached 500 coins!' : 'The year is over. A new garden awaits.');
    return;
  }
  state.phase = 0;
  state.weather = rollWeather(rng);
  if (state.weather === 'rain') {
    for (const p of state.plots) if (p.crop) p.moisture = 2;
    log(state, 'Rain fell overnight — every bed is watered.');
  }
  // A pest sometimes moves in.
  if (rng() < 0.22) {
    const grown = state.plots.map((p, i) => (p.crop && p.stage >= 2 ? i : -1)).filter((i) => i >= 0);
    if (grown.length) state.plots[pick(rng, grown)].pest = true;
  }
  makeOrders(rng, state);
  const s = SEASONS[seasonOf(state.day)];
  log(state, `Day ${state.day} — ${s.name}, ${state.weather}.`);
}
