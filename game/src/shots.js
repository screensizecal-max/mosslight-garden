// shots.js — deterministic staged gardens for the 4 screenshots. Each shot
// is a real game state (no mock rendering): the same code path as play, with
// a fixed seed, so the pictures are true renders of the game.
//   ?shot=start   Spring Day 1, fresh beds, a few seeds sown, can in hand
//   ?shot=play    Summer Day 11, crops at every stage, watering in progress
//   ?shot=harvest Autumn Day 17, ripe crops, a full basket, orders ready
//   ?shot=night   Winter Day 24 at night, fireflies, lantern glow, turnips
import { newState } from './state.js';
import { CROPS } from './config.js';

function setPlot(state, i, crop, stage, progress, moisture = 2, fed = false) {
  state.plots[i] = { crop, stage, progress, moisture, fed, dryDays: 0, pest: false };
}

export function stagedState(shot) {
  const s = newState(1);
  s.log = [];
  if (shot === 'start') {
    s.day = 1; s.phase = 1; s.weather = 'sunny'; s.coins = 60;
    s.seeds = { lettuce: 3, carrot: 2, strawberry: 2, tomato: 1 };
    setPlot(s, 0, 'lettuce', 1, 0);
    setPlot(s, 1, 'carrot', 1, 0);
    setPlot(s, 2, 'strawberry', 1, 0);
    setPlot(s, 6, 'strawberry', 2, 1);
    setPlot(s, 7, 'lettuce', 2, 1);
    setPlot(s, 8, 'carrot', 2, 1);
    s.log = ['Welcome to Mosslight Garden! Plant a seed, water it, and harvest.'];
    return { state: s, tool: 'water', seed: 'carrot', mouse: { x: 300, y: 260 }, hover: 8 };
  }
  if (shot === 'play') {
    s.day = 11; s.phase = 1; s.weather = 'sunny'; s.coins = 148;
    s.seeds = { tomato: 2, corn: 1, sunflower: 2, lettuce: 1 };
    s.basket = { lettuce: 4, carrot: 2 };
    setPlot(s, 0, 'tomato', 4, 4, 2, true);
    setPlot(s, 1, 'tomato', 3, 3, 2);
    setPlot(s, 2, 'corn', 4, 4, 2);
    setPlot(s, 3, 'corn', 2, 1, 1);
    setPlot(s, 4, 'sunflower', 4, 4, 2, true);
    setPlot(s, 5, 'sunflower', 1, 0, 2);
    setPlot(s, 6, 'lettuce', 4, 2, 2);
    setPlot(s, 7, 'carrot', 3, 2, 1);
    setPlot(s, 8, 'tomato', 2, 1, 0);
    setPlot(s, 9, 'corn', 3, 2, 2);
    setPlot(s, 12, 'strawberry', 4, 3, 2);
    setPlot(s, 13, 'lettuce', 2, 1, 2);
    setPlot(s, 14, 'carrot', 3, 2, 2);
    setPlot(s, 15, 'corn', 2, 1, 1);
    setPlot(s, 16, 'tomato', 3, 2, 2);
    setPlot(s, 17, 'sunflower', 2, 1, 2);
    setPlot(s, 18, 'lettuce', 3, 1, 1);
    setPlot(s, 19, 'strawberry', 2, 1, 2);
    setPlot(s, 20, 'carrot', 4, 3, 2, true);
    setPlot(s, 21, 'tomato', 1, 0, 2);
    s.orders = [
      { crop: 'tomato', amount: 3, reward: 32, done: false },
      { crop: 'lettuce', amount: 4, reward: 26, done: false },
      { crop: 'corn', amount: 2, reward: 40, done: false },
    ];
    s.harvestedTotal = 21; s.earnedTotal = 88;
    s.log = ['Watered the Tomato.', 'Harvested 2 Lettuces!', 'Rain fell overnight — every bed is watered.'];
    return { state: s, tool: 'water', seed: 'tomato', mouse: { x: 200, y: 220 }, hover: 1 };
  }
  if (shot === 'harvest') {
    s.day = 17; s.phase = 2; s.weather = 'breeze'; s.coins = 312;
    s.seeds = { pumpkin: 2, turnip: 1 };
    s.basket = { tomato: 6, corn: 4, pumpkin: 1, sunflower: 2 };
    setPlot(s, 0, 'pumpkin', 4, 5, 1, true);
    setPlot(s, 1, 'pumpkin', 4, 5, 2);
    setPlot(s, 2, 'pumpkin', 3, 3, 1);
    setPlot(s, 3, 'corn', 4, 4, 2);
    setPlot(s, 4, 'tomato', 4, 4, 2, true);
    setPlot(s, 5, 'sunflower', 4, 4, 1);
    setPlot(s, 6, 'carrot', 4, 3, 2);
    setPlot(s, 7, 'lettuce', 4, 2, 2);
    setPlot(s, 8, 'pumpkin', 2, 1, 2);
    setPlot(s, 12, 'turnip', 3, 2, 1);
    setPlot(s, 13, 'strawberry', 4, 3, 2);
    setPlot(s, 14, 'pumpkin', 3, 3, 2);
    setPlot(s, 15, 'corn', 4, 4, 1);
    setPlot(s, 16, 'carrot', 2, 1, 2);
    setPlot(s, 17, 'tomato', 4, 4, 2);
    setPlot(s, 18, 'lettuce', 3, 1, 2);
    setPlot(s, 19, 'sunflower', 4, 4, 1, true);
    setPlot(s, 20, 'pumpkin', 4, 5, 2);
    setPlot(s, 21, 'carrot', 3, 2, 1);
    s.orders = [
      { crop: 'pumpkin', amount: 2, reward: 56, done: false },
      { crop: 'tomato', amount: 3, reward: 32, done: true },
      { crop: 'corn', amount: 2, reward: 40, done: false },
    ];
    s.harvestedTotal = 58; s.earnedTotal = 252;
    s.log = ['Harvested 3 Tomatoes!', 'Sold 12 produce for 121 coins!', 'Order filled: +32 coins!'];
    return { state: s, tool: 'harvest', seed: 'pumpkin', mouse: { x: 150, y: 180 }, hover: 0 };
  }
  // night
  s.day = 24; s.phase = 3; s.weather = 'cloudy'; s.coins = 421;
  s.seeds = { turnip: 3 };
  s.basket = { pumpkin: 2, turnip: 4 };
  setPlot(s, 0, 'turnip', 4, 3, 1, true);
  setPlot(s, 1, 'turnip', 3, 2, 1);
  setPlot(s, 2, 'turnip', 2, 1, 2);
  setPlot(s, 6, 'pumpkin', 4, 5, 0);
  setPlot(s, 7, 'carrot', 4, 3, 1);
  setPlot(s, 12, 'turnip', 4, 3, 2);
  setPlot(s, 13, 'turnip', 2, 1, 2);
  setPlot(s, 14, 'pumpkin', 3, 3, 1);
  setPlot(s, 15, 'turnip', 3, 2, 2);
  setPlot(s, 18, 'carrot', 3, 2, 1);
  setPlot(s, 19, 'turnip', 4, 3, 1, true);
  setPlot(s, 20, 'pumpkin', 2, 1, 2);
  s.orders = [
    { crop: 'turnip', amount: 4, reward: 30, done: false },
    { crop: 'pumpkin', amount: 2, reward: 56, done: false },
    { crop: 'carrot', amount: 2, reward: 30, done: false },
  ];
  s.harvestedTotal = 84; s.earnedTotal = 361;
  s.log = ['Night falls over Mosslight Garden.', 'Fireflies are out. The turnips sleep.'];
  return { state: s, tool: 'water', seed: 'turnip', mouse: null, hover: null };
}
export function cropName(id) { return CROPS[id]?.name ?? id; }
