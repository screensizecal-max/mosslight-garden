// render.js — draws Mosslight Garden on one canvas: sky, sun and moon,
// beds, and every crop at every stage. All art is drawn in code; no images.
import { COLS, ROWS, CROPS, SEASONS } from './config.js';
import { seasonOf, seasonDay } from './state.js';

export const W = 760, H = 540;
const PLOT_W = 108, PLOT_H = 96, GAP = 10, OX = 28, OY = 96;

export function plotRect(i) {
  const c = i % COLS, r = Math.floor(i / COLS);
  return { x: OX + c * (PLOT_W + GAP), y: OY + r * (PLOT_H + GAP), w: PLOT_W, h: PLOT_H };
}

function sky(ctx, state, t) {
  const season = SEASONS[seasonOf(state.day)];
  const phases = [
    ['#cfe9ff', '#fdf6d8'], // morning
    [season.sky[0], season.sky[1]], // noon
    ['#ffb36b', '#ffe9c9'], // evening
    ['#1d2b4a', '#3a4a6b'], // night
  ];
  const [top, bot] = phases[state.phase] || phases[1];
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, top); g.addColorStop(1, bot);
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  // sun or moon
  const cx = 660, cy = state.phase === 3 ? 62 : 58 + state.phase * 12;
  if (state.phase === 3) {
    ctx.fillStyle = '#f4f1de'; ctx.beginPath(); ctx.arc(cx, cy, 26, 0, 7); ctx.fill();
    ctx.fillStyle = '#d9d4b8';
    ctx.beginPath(); ctx.arc(cx - 8, cy - 4, 6, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.arc(cx + 9, cy + 8, 4, 0, 7); ctx.fill();
  } else {
    ctx.fillStyle = '#ffd93b'; ctx.beginPath(); ctx.arc(cx, cy, 28, 0, 7); ctx.fill();
    ctx.fillStyle = 'rgba(255,217,59,.35)'; ctx.beginPath(); ctx.arc(cx, cy, 40, 0, 7); ctx.fill();
  }
  // clouds
  ctx.fillStyle = state.phase === 3 ? 'rgba(255,255,255,.12)' : 'rgba(255,255,255,.85)';
  for (const [x, y, s] of [[120, 52, 1], [330, 34, 0.7], [520, 44, 0.85]]) {
    ctx.beginPath();
    ctx.ellipse(x, y, 42 * s, 14 * s, 0, 0, 7); ctx.ellipse(x + 26, y + 4, 30 * s, 11 * s, 0, 0, 7);
    ctx.fill();
  }
  // grass
  ctx.fillStyle = season.grass; ctx.fillRect(0, OY - 26, W, H - OY + 26);
  ctx.fillStyle = 'rgba(0,0,0,.06)';
  for (let x = 0; x < W; x += 34) ctx.fillRect(x, OY - 26, 2, H - OY + 26);
  // fence along the back
  ctx.strokeStyle = '#8a5a33'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(0, OY - 30); ctx.lineTo(W, OY - 30); ctx.moveTo(0, OY - 14); ctx.lineTo(W, OY - 14); ctx.stroke();
  for (let x = 8; x < W; x += 64) { ctx.fillStyle = '#a06a3d'; ctx.fillRect(x, OY - 44, 8, 34); }
  // path
  ctx.fillStyle = '#e8d9b0'; ctx.fillRect(0, H - 26, W, 26);
}

function leaf(ctx, x, y, s, color, angle) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(angle); ctx.fillStyle = color;
  ctx.beginPath(); ctx.ellipse(0, -s, s * 0.45, s, 0, 0, 7); ctx.fill(); ctx.restore();
}

function drawPlant(ctx, plot, rect, t) {
  const cx = rect.x + rect.w / 2, base = rect.y + rect.h - 14;
  const crop = CROPS[plot.crop];
  const wilted = plot.dryDays >= 2 && plot.stage > 1;
  const green = wilted ? '#a08a4a' : '#3f9e4d';
  if (plot.stage === 1) {
    ctx.fillStyle = '#5b3a1e';
    for (const [dx, dy] of [[-14, 0], [0, -4], [14, 2]]) { ctx.beginPath(); ctx.arc(cx + dx, base + dy, 3, 0, 7); ctx.fill(); }
    return;
  }
  if (plot.stage === 2) {
    leaf(ctx, cx - 6, base, 12, green, -0.5); leaf(ctx, cx + 6, base, 12, green, 0.5);
    ctx.strokeStyle = green; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(cx, base); ctx.lineTo(cx, base - 12); ctx.stroke();
    return;
  }
  const h = plot.crop === 'corn' ? 52 : plot.crop === 'sunflower' ? 48 : 34;
  ctx.strokeStyle = wilted ? '#8a7a3a' : '#2f7d3a'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(cx, base); ctx.lineTo(cx, base - h); ctx.stroke();
  leaf(ctx, cx - 10, base - h * 0.45, 13, green, -0.6); leaf(ctx, cx + 10, base - h * 0.6, 13, green, 0.6);
  if (plot.stage === 3) {
    leaf(ctx, cx - 8, base - h * 0.8, 10, green, -0.4); leaf(ctx, cx + 8, base - h * 0.75, 10, green, 0.4);
    return;
  }
  // stage 4: buds and fruit
  if (plot.crop === 'tomato') {
    for (const [dx, dy] of [[-13, -h + 6], [10, -h + 12], [0, -h - 2]]) {
      ctx.fillStyle = crop.fruit; ctx.beginPath(); ctx.arc(cx + dx, base + dy, 8, 0, 7); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.beginPath(); ctx.arc(cx + dx - 3, base + dy - 3, 2.5, 0, 7); ctx.fill();
    }
  } else if (plot.crop === 'carrot') {
    leaf(ctx, cx, base - h - 6, 12, '#5fbf3f', 0); leaf(ctx, cx - 9, base - h - 2, 10, '#5fbf3f', -0.7); leaf(ctx, cx + 9, base - h - 2, 10, '#5fbf3f', 0.7);
    ctx.fillStyle = crop.fruit; ctx.beginPath(); ctx.ellipse(cx, base - 4, 11, 9, 0, 0, 7); ctx.fill();
  } else if (plot.crop === 'pumpkin') {
    ctx.fillStyle = crop.fruit; ctx.beginPath(); ctx.ellipse(cx, base - 8, 20, 15, 0, 0, 7); ctx.fill();
    ctx.strokeStyle = '#c25e00'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(cx - 8, base - 20); ctx.quadraticCurveTo(cx - 10, base - 2, cx - 8, base + 4); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx + 8, base - 20); ctx.quadraticCurveTo(cx + 10, base - 2, cx + 8, base + 4); ctx.stroke();
  } else if (plot.crop === 'corn') {
    for (const [dx, dy] of [[-12, -26], [12, -34]]) {
      ctx.fillStyle = crop.fruit; ctx.beginPath(); ctx.ellipse(cx + dx, base + dy, 7, 12, dx > 0 ? 0.3 : -0.3, 0, 7); ctx.fill();
      ctx.fillStyle = '#7ed957'; ctx.beginPath(); ctx.ellipse(cx + dx, base + dy + 4, 8, 10, 0, 0, 7); ctx.fill();
      ctx.fillStyle = crop.fruit; ctx.beginPath(); ctx.ellipse(cx + dx, base + dy - 2, 5, 8, 0, 0, 7); ctx.fill();
    }
  } else if (plot.crop === 'sunflower') {
    ctx.fillStyle = '#ffb703'; for (let a = 0; a < 12; a++) { const ang = (a / 12) * Math.PI * 2; ctx.beginPath(); ctx.ellipse(cx + Math.cos(ang) * 15, base - h - 8 + Math.sin(ang) * 15, 7, 4, ang, 0, 7); ctx.fill(); }
    ctx.fillStyle = '#7a4a21'; ctx.beginPath(); ctx.arc(cx, base - h - 8, 11, 0, 7); ctx.fill();
  } else if (plot.crop === 'strawberry') {
    for (const [dx, dy] of [[-12, -h + 8], [11, -h + 4], [0, -h - 4]]) {
      ctx.fillStyle = crop.fruit; ctx.beginPath(); ctx.ellipse(cx + dx, base + dy, 6, 8, 0, 0, 7); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.fillRect(cx + dx - 1, base + dy - 2, 1.5, 1.5); ctx.fillRect(cx + dx + 2, base + dy + 2, 1.5, 1.5);
    }
  } else if (plot.crop === 'lettuce') {
    ctx.fillStyle = crop.color;
    for (const [dx, dy, r] of [[-10, -6, 11], [10, -6, 11], [0, -12, 13]]) { ctx.beginPath(); ctx.arc(cx + dx, base + dy, r, 0, 7); ctx.fill(); }
  } else if (plot.crop === 'turnip') {
    ctx.fillStyle = crop.fruit; ctx.beginPath(); ctx.arc(cx, base - 8, 13, 0, 7); ctx.fill();
    ctx.fillStyle = '#8e6bb8'; ctx.beginPath(); ctx.arc(cx, base - 14, 9, 0, 7); ctx.fill();
    leaf(ctx, cx, base - 26, 11, green, 0);
  }
}

function drawPlot(ctx, state, i, t) {
  const plot = state.plots[i];
  const r = plotRect(i);
  const wet = plot.moisture > 0;
  ctx.fillStyle = wet ? '#5a3a20' : '#8a6238';
  ctx.beginPath(); ctx.roundRect(r.x, r.y, r.w, r.h, 10); ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,.18)'; ctx.lineWidth = 2; ctx.stroke();
  ctx.strokeStyle = 'rgba(0,0,0,.12)';
  for (let f = 1; f < 3; f++) { ctx.beginPath(); ctx.moveTo(r.x + 8, r.y + (r.h / 3) * f); ctx.lineTo(r.x + r.w - 8, r.y + (r.h / 3) * f); ctx.stroke(); }
  if (plot.crop) {
    drawPlant(ctx, plot, r, t);
    if (wet) {
      ctx.fillStyle = 'rgba(120,180,255,.9)';
      for (const [dx, dy] of [[-30, 8], [28, 14], [0, 20]]) { ctx.beginPath(); ctx.ellipse(r.x + r.w / 2 + dx, r.y + r.h - 10 + dy * 0.2, 3, 4.5, 0, 0, 7); ctx.fill(); }
    }
    if (plot.fed) { ctx.fillStyle = '#ffd93b'; ctx.font = '13px sans-serif'; ctx.fillText('✦', r.x + r.w - 20, r.y + 18); }
    if (plot.pest) { ctx.fillStyle = '#222'; ctx.beginPath(); ctx.arc(r.x + 18, r.y + 16, 5, 0, 7); ctx.fill(); ctx.fillStyle = '#e63946'; ctx.font = '9px sans-serif'; ctx.fillText('!', r.x + 16, r.y + 19); }
    if (plot.stage >= 4) {
      ctx.fillStyle = 'rgba(255,255,255,.92)'; ctx.beginPath(); ctx.roundRect(r.x + r.w - 46, r.y + r.h - 24, 40, 18, 9); ctx.fill();
      ctx.fillStyle = '#2f7d3a'; ctx.font = 'bold 11px sans-serif'; ctx.fillText('RIPE', r.x + r.w - 40, r.y + r.h - 11);
    }
  } else {
    ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.font = '11px sans-serif'; ctx.fillText('empty bed', r.x + 30, r.y + r.h / 2);
  }
}

export function drawWateringCan(ctx, x, y, scale = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(scale, scale);
  ctx.strokeStyle = 'rgba(255,255,255,.9)'; ctx.lineWidth = 2;
  ctx.fillStyle = '#3a86ff'; ctx.beginPath(); ctx.roundRect(-22, -14, 44, 28, 8); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#2f6fd6'; ctx.beginPath(); ctx.roundRect(-22, -14, 44, 8, 6); ctx.fill();
  ctx.strokeStyle = '#2f6fd6'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(20, -6); ctx.lineTo(34, -16); ctx.stroke();
  ctx.strokeStyle = '#3a86ff'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(-22, -4); ctx.quadraticCurveTo(-38, -14, -36, 2); ctx.stroke();
  ctx.fillStyle = '#ffd93b'; ctx.beginPath(); ctx.arc(36, -16, 4, 0, 7); ctx.fill();
  // droplets falling from the spout
  ctx.fillStyle = 'rgba(120,180,255,.95)';
  for (const [dx, dy] of [[38, -6], [42, 4], [36, 14]]) { ctx.beginPath(); ctx.ellipse(dx, dy, 2.5, 4, 0, 0, 7); ctx.fill(); }
  ctx.restore();
}

export function render(ctx, state, ui, t) {
  ctx.clearRect(0, 0, W, H);
  sky(ctx, state, t);
  // rain
  if (state.weather === 'rain') {
    ctx.strokeStyle = 'rgba(180,210,255,.7)'; ctx.lineWidth = 2;
    for (let i = 0; i < 40; i++) {
      const x = (i * 53 + t * 0.4) % W, y = (i * 97 + t * 1.2) % H;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 6, y + 16); ctx.stroke();
    }
  }
  state.plots.forEach((_, i) => drawPlot(ctx, state, i, t));
  // bees by day, fireflies by night
  if (state.phase === 3) {
    ctx.fillStyle = '#ffe066';
    for (let i = 0; i < 14; i++) {
      const x = (i * 67 + Math.sin(t / 500 + i) * 20 + W) % W, y = 120 + ((i * 41) % 300) + Math.cos(t / 400 + i * 2) * 10;
      ctx.globalAlpha = 0.5 + 0.5 * Math.sin(t / 300 + i);
      ctx.beginPath(); ctx.arc(x, y, 2.5, 0, 7); ctx.fill();
    }
    ctx.globalAlpha = 1;
  } else {
    // bees: yellow bodies, dark stripes, pale wings — in the sky, not on the fence
    for (let i = 0; i < 3; i++) {
      const x = 200 + i * 220 + Math.sin(t / 900 + i * 3) * 24, y = 62 + Math.cos(t / 700 + i) * 7;
      ctx.fillStyle = 'rgba(255,255,255,.75)';
      ctx.beginPath(); ctx.ellipse(x + 3, y - 6, 7, 4, -0.4, 0, 7); ctx.fill();
      ctx.fillStyle = '#ffcf3f'; ctx.beginPath(); ctx.ellipse(x, y, 7, 5, 0, 0, 7); ctx.fill();
      ctx.strokeStyle = '#333'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(x - 2, y - 4); ctx.lineTo(x - 2, y + 4); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x + 2, y - 4); ctx.lineTo(x + 2, y + 4); ctx.stroke();
    }
  }
  // watering can follows the mouse when the Water tool is in hand
  if (ui.tool === 'water' && ui.mouse) drawWateringCan(ctx, ui.mouse.x, ui.mouse.y - 18, 0.9);
  // hover highlight
  if (ui.hover != null) {
    const r = plotRect(ui.hover);
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.beginPath(); ctx.roundRect(r.x - 3, r.y - 3, r.w + 6, r.h + 6, 12); ctx.stroke();
  }
  // night tint
  if (state.phase === 3) { ctx.fillStyle = 'rgba(20,30,70,.18)'; ctx.fillRect(0, 0, W, H); }
  // season label on the fence
  ctx.fillStyle = 'rgba(255,255,255,.9)'; ctx.font = 'bold 13px sans-serif';
  ctx.fillText(`${SEASONS[seasonOf(state.day)].name} · Day ${seasonDay(state.day)} of 7`, 14, 18);
}
