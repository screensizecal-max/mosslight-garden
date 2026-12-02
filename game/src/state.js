// state.js — the garden's saveable state: plots, coins, inventory, day,
// season, weather, orders and the log. Pure data; world.js changes it.
import { COLS, ROWS, START_COINS, YEAR_DAYS } from './config.js';

export function emptyPlot() {
  return { crop: null, stage: 0, progress: 0, moisture: 0, fed: false, dryDays: 0, pest: false };
}

export function newState(seed = (Date.now() % 2147483647)) {
  const plots = [];
  for (let i = 0; i < COLS * ROWS; i++) plots.push(emptyPlot());
  return {
    seed,
    day: 1,                 // 1..28, 7 days per season
    phase: 1,               // 0 morning, 1 noon, 2 evening, 3 night — advances with play
    coins: START_COINS,
    seeds: { lettuce: 2, carrot: 1, tomato: 1 }, // a starter packet
    basket: {},             // cropId -> count harvested, unsold
    plots,
    weather: 'sunny',
    orders: [],
    harvestedTotal: 0,
    earnedTotal: 0,
    bestDay: 1,
    log: ['Welcome to Mosslight Garden! Plant a seed, water it, and harvest.'],
    over: false,
    won: false,
  };
}

export function seasonOf(day) {
  const idx = Math.min(3, Math.floor((day - 1) / 7));
  return idx; // 0 spring, 1 summer, 2 autumn, 3 winter
}
export function seasonDay(day) { return ((day - 1) % 7) + 1; }
export function isYearOver(state) { return state.day > YEAR_DAYS; }

export function save(state) {
  try { localStorage.setItem('mosslight-garden-v1', JSON.stringify(state)); } catch { /* private mode */ }
}
export function load() {
  try {
    const raw = localStorage.getItem('mosslight-garden-v1');
    if (!raw) return null;
    const s = JSON.parse(raw);
    if (!s || !Array.isArray(s.plots) || s.plots.length !== COLS * ROWS) return null;
    return s;
  } catch { return null; }
}
