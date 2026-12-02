// config.js — every tunable fact about Mosslight Garden: crops, seasons,
// weather, prices and pacing. No game logic lives here, only data.
export const SEASONS = [
  { id: 'spring', name: 'Spring', days: 7, color: '#8fce6e', sky: ['#bfe8ff', '#e8f7d9'], soil: '#7a5230', grass: '#7cc46a' },
  { id: 'summer', name: 'Summer', days: 7, color: '#f2b705', sky: ['#8fd4ff', '#fff3c4'], soil: '#6e4a28', grass: '#5fb84e' },
  { id: 'autumn', name: 'Autumn', days: 7, color: '#e07b39', sky: ['#ffd9a0', '#ffeecf'], soil: '#5f3d22', grass: '#c9a24a' },
  { id: 'winter', name: 'Winter', days: 7, color: '#7fb3d5', sky: ['#cfe4f5', '#eef6fb'], soil: '#4e3a28', grass: '#a8b8a0' },
];
export const YEAR_DAYS = 28;
export const COLS = 6;
export const ROWS = 4;

// growth: days of watering needed to reach maturity. yield: produce per harvest.
export const CROPS = {
  lettuce:   { name: 'Lettuce',   season: 'spring', growth: 2, yield: 2, price: 4,  sell: 7,  color: '#7ed957', fruit: '#a8e063', desc: 'Fast and forgiving. Loves spring.' },
  carrot:    { name: 'Carrot',    season: 'spring', growth: 3, yield: 2, price: 5,  sell: 9,  color: '#ff8c42', fruit: '#ff7f2a', desc: 'Sweet roots, ready in three watered days.' },
  strawberry:{ name: 'Strawberry',season: 'spring', growth: 3, yield: 3, price: 8,  sell: 8,  color: '#ff5d73', fruit: '#e63956', desc: 'Berries by the handful. Spring star.' },
  tomato:    { name: 'Tomato',    season: 'summer', growth: 4, yield: 3, price: 7,  sell: 10, color: '#ff6b5e', fruit: '#e63946', desc: 'Sun-hungry. The summer money-maker.' },
  corn:      { name: 'Corn',      season: 'summer', growth: 4, yield: 2, price: 9,  sell: 14, color: '#ffd23f', fruit: '#f4c20d', desc: 'Tall stalks, fat cobs, big payout.' },
  sunflower: { name: 'Sunflower', season: 'summer', growth: 4, yield: 1, price: 6,  sell: 16, color: '#ffb703', fruit: '#ff9f1c', desc: 'One proud flower, worth a fortune.' },
  pumpkin:   { name: 'Pumpkin',   season: 'autumn', growth: 5, yield: 1, price: 10, sell: 22, color: '#ff8c1a', fruit: '#e76f00', desc: 'Slow, heavy, and worth every day.' },
  turnip:    { name: 'Turnip',    season: 'winter', growth: 3, yield: 2, price: 5,  sell: 9,  color: '#e8e0f0', fruit: '#c9b8e0', desc: 'The only crop that shrugs at frost.' },
};
export const CROP_IDS = Object.keys(CROPS);

export const WEATHER = [
  { id: 'sunny',  name: 'Sunny',  icon: '☀', weight: 46, waters: false, desc: 'Clear skies. Water your beds!' },
  { id: 'rain',   name: 'Rain',   icon: '🌧', weight: 24, waters: true,  desc: 'Rain waters every bed for free.' },
  { id: 'cloudy', name: 'Cloudy', icon: '☁', weight: 18, waters: false, desc: 'Soft light. Soil dries slowly.' },
  { id: 'breeze', name: 'Breeze', icon: '🍃', weight: 12, waters: false, desc: 'A kind wind. Bees are out.' },
];

export const FERTILIZER_PRICE = 6;   // compost: +1 growth and +1 yield on that plot
export const WATER_TANK = 12;        // watering-can refills are free at the tap; tank is flavour
export const START_COINS = 60;
export const GOAL_COINS = 500;       // reach this by Day 28 for the Golden Spade
export const TOOLS = [
  { id: 'plant',    name: 'Plant',    key: '1', hint: 'Click a tilled plot to sow the chosen seed' },
  { id: 'water',    name: 'Water 💧', key: '2', hint: 'Click a plot to water it with the can' },
  { id: 'fertilize',name: 'Compost',  key: '3', hint: 'Click a plot to feed it (+growth, +yield)' },
  { id: 'harvest',  name: 'Harvest',  key: '4', hint: 'Click a ripe crop to pick it' },
  { id: 'clear',    name: 'Clear',    key: '5', hint: 'Click a plot to dig it out and re-till' },
];
