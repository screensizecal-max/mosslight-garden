// main.js — wires Mosslight Garden together: the canvas loop, the shop and
// inventory panels, the season calendar, market orders, and saving.
import { CROPS, CROP_IDS, SEASONS, TOOLS, FERTILIZER_PRICE, GOAL_COINS, YEAR_DAYS, WEATHER } from './config.js';
import { newState, load, save, seasonOf, seasonDay } from './state.js';
import { plant, water, fertilize, harvest, clearPlot, buySeed, sellBasket, endDay, makeOrders, deliverOrder, seasonId, stageName, isMature } from './world.js';
import { render, W, H } from './render.js';
import { sfx, setMuted, isMuted } from './audio.js';
import { plotAt, bindKeys } from './input.js';
import { stagedState } from './shots.js';
import { mulberry32 } from './rng.js';

const $ = (id) => document.getElementById(id);
const canvas = $('garden');
const ctx = canvas.getContext('2d');
canvas.width = W; canvas.height = H;

const params = new URLSearchParams(location.search);
const shotName = params.get('shot');
const isShot = !!shotName && ['start', 'play', 'harvest', 'night'].includes(shotName);

let state, ui;
if (isShot) {
  const staged = stagedState(shotName);
  state = staged.state; ui = { tool: staged.tool, seed: staged.seed, mouse: staged.mouse, hover: staged.hover, muted: true };
  setMuted(true);
} else {
  state = load() || newState();
  if (!state.orders.length) makeOrders(mulberry32(state.seed + state.day), state);
  ui = { tool: 'plant', seed: 'lettuce', mouse: null, hover: null, muted: false };
}

let toastTimer = null;
function toast(msg, bad = false) {
  const el = $('toast'); el.textContent = msg; el.className = 'show' + (bad ? ' bad' : '');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => { el.className = ''; }, 2600);
}
function err(msg) { if (msg) { toast(msg, true); sfx.error(); } }

function refresh() {
  const season = SEASONS[seasonOf(state.day)];
  $('coins').textContent = `🪙 ${state.coins}`;
  $('dayLabel').textContent = `Day ${Math.min(state.day, YEAR_DAYS)} / ${YEAR_DAYS}`;
  $('seasonLabel').textContent = `${season.name} · Day ${seasonDay(state.day)} of 7`;
  const w = WEATHER.find((x) => x.id === state.weather) || WEATHER[0];
  $('weatherLabel').textContent = `${w.icon} ${w.name}`;
  $('weatherLabel').title = w.desc;
  $('phaseLabel').textContent = ['🌅 Morning', '☀️ Noon', '🌇 Evening', '🌙 Night'][state.phase];
  $('goalText').textContent = state.over
    ? (state.won ? '🏆 Golden Spade! You reached 500 coins!' : 'Year over — start a new garden!')
    : `Goal: ${state.coins} / ${GOAL_COINS} coins by Day 28`;
  $('goalFill').style.width = `${Math.min(100, (state.coins / GOAL_COINS) * 100)}%`;
  $('harvestStat').textContent = `Harvested: ${state.harvestedTotal} · Earned: ${state.earnedTotal} coins`;
  // tools
  $('toolList').innerHTML = TOOLS.map((t) => {
    const extra = t.id === 'water' ? ' 🚰' : '';
    return `<button class="tool${ui.tool === t.id ? ' active' : ''}" data-tool="${t.id}" title="${t.hint} (key ${t.key})"><b>${t.key}</b> ${t.name}${extra}</button>`;
  }).join('');
  // shop
  $('shopList').innerHTML = CROP_IDS.map((id) => {
    const c = CROPS[id];
    const inSeason = c.season === seasonId(state);
    const price = inSeason ? c.price : c.price * 2;
    const owned = state.seeds[id] || 0;
    return `<button class="shop-item${ui.seed === id ? ' active' : ''}" data-seed="${id}" title="${c.desc} Grows in ${c.growth} watered days, sells for ${c.sell} coins.">
      <span class="dot" style="background:${c.color}"></span><b>${c.name}</b>
      <span class="tag">${inSeason ? 'in season' : c.season}</span>
      <span class="price">${price}🪙 · have ${owned}</span></button>`;
  }).join('');
  // inventory
  const seedRows = CROP_IDS.filter((id) => state.seeds[id] > 0).map((id) => `<li>${CROPS[id].name} × ${state.seeds[id]}</li>`).join('') || '<li>—</li>';
  const basketRows = Object.entries(state.basket).filter(([, n]) => n > 0).map(([id, n]) => `<li>${CROPS[id].name} × ${n}</li>`).join('') || '<li>—</li>';
  $('seedInv').innerHTML = seedRows; $('basketInv').innerHTML = basketRows;
  $('fertNote').textContent = `Compost: ${FERTILIZER_PRICE} coins per plot (tool 3)`;
  // orders
  $('ordersList').innerHTML = state.orders.map((o, i) => {
    const have = state.basket[o.crop] || 0;
    return `<li class="${o.done ? 'done' : ''}">${o.done ? '✓ ' : ''}${o.amount}× ${CROPS[o.crop].name} — reward ${o.reward}🪙 (${have}/${o.amount})
      ${o.done ? '' : `<button data-order="${i}">Deliver</button>`}</li>`;
  }).join('') || '<li>No orders today.</li>';
  // log
  $('logList').innerHTML = state.log.map((l) => `<li>${l}</li>`).join('');
  // calendar: 28 days, 4 seasons
  $('calendar').innerHTML = SEASONS.map((s, si) => {
    const days = Array.from({ length: 7 }, (_, d) => {
      const day = si * 7 + d + 1;
      const cls = day === state.day ? 'today' : day < state.day ? 'past' : '';
      return `<span class="${cls}">${day}</span>`;
    }).join('');
    return `<div class="cal-season" style="--sc:${s.color}"><b>${s.name}</b><div class="cal-days">${days}</div></div>`;
  }).join('');
  $('endDay').disabled = state.over;
  if (!isShot) save(state);
}

function actOnPlot(idx) {
  if (state.over) { toast('The year is over — start a new garden!', true); return; }
  let msg = null, sound = null;
  if (ui.tool === 'plant') { msg = plant(state, idx, ui.seed); sound = 'plant'; }
  else if (ui.tool === 'water') { msg = water(state, idx); sound = 'water'; }
  else if (ui.tool === 'fertilize') { msg = fertilize(state, idx); sound = 'plant'; }
  else if (ui.tool === 'harvest') { msg = harvest(state, idx); sound = 'harvest'; }
  else if (ui.tool === 'clear') { msg = clearPlot(state, idx); sound = 'plant'; }
  if (msg) { err(msg); return; }
  if (sound) sfx[sound]();
  // the day drifts on: every few actions the light changes
  state.phase = Math.min(3, state.phase + (Math.random() < 0.25 ? 1 : 0));
  refresh();
}

canvas.addEventListener('mousemove', (e) => {
  const p = plotAt(canvas, e.clientX, e.clientY);
  ui.mouse = { x: p.x, y: p.y }; ui.hover = p.index;
});
canvas.addEventListener('mouseleave', () => { ui.mouse = null; ui.hover = null; });
canvas.addEventListener('click', (e) => {
  const p = plotAt(canvas, e.clientX, e.clientY);
  if (p.index != null) actOnPlot(p.index);
});

document.addEventListener('click', (e) => {
  const toolBtn = e.target.closest('[data-tool]');
  if (toolBtn) { ui.tool = toolBtn.dataset.tool; refresh(); return; }
  const seedBtn = e.target.closest('[data-seed]');
  if (seedBtn) {
    const id = seedBtn.dataset.seed;
    if (ui.seed === id) { const m = buySeed(state, id); if (m) err(m); else sfx.coin(); }
    else { ui.seed = id; ui.tool = 'plant'; }
    refresh(); return;
  }
  const orderBtn = e.target.closest('[data-order]');
  if (orderBtn) { const m = deliverOrder(state, +orderBtn.dataset.order); if (m) err(m); else sfx.coin(); refresh(); }
});

$('endDay').addEventListener('click', () => {
  if (state.over) return;
  endDay(state); sfx.day();
  toast(state.over ? 'The year is over!' : `Day ${state.day} begins — ${state.weather}.`);
  refresh();
});
$('sellBtn').addEventListener('click', () => { const m = sellBasket(state); if (m) err(m); else sfx.coin(); refresh(); });
$('soundBtn').addEventListener('click', () => {
  setMuted(!isMuted()); $('soundBtn').textContent = isMuted() ? '🔇 Sound off' : '🔊 Sound on';
});
$('helpBtn').addEventListener('click', () => { $('helpPanel').classList.toggle('open'); });
$('newBtn').addEventListener('click', () => {
  if (!confirm('Start a fresh garden? Your coins and crops will reset.')) return;
  state = newState(); makeOrders(mulberry32(state.seed + 1), state);
  ui.tool = 'plant'; ui.seed = 'lettuce'; refresh();
});
bindKeys(
  (t) => { ui.tool = t; refresh(); },
  () => $('endDay').click(),
  () => $('soundBtn').click(),
  () => $('helpPanel').classList.toggle('open'),
);

refresh();
let last = 0;
function loop(t) {
  render(ctx, state, ui, t || 0);
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
if (isShot) { render(ctx, state, ui, 1200); document.title = `Mosslight Garden — ${shotName}`; }
