// input.js — mouse and keyboard for the garden canvas: which plot the
// pointer is over, which tool is in hand, and the key shortcuts.
import { plotRect, W, H } from './render.js';

export function plotAt(canvas, clientX, clientY) {
  const r = canvas.getBoundingClientRect();
  const x = (clientX - r.left) * (W / r.width);
  const y = (clientY - r.top) * (H / r.height);
  for (let i = 0; i < 24; i++) {
    const p = plotRect(i);
    if (x >= p.x && x <= p.x + p.w && y >= p.y && y <= p.y + p.h) return { index: i, x, y };
  }
  return { index: null, x, y };
}

export function bindKeys(onTool, onEndDay, onMute, onHelp) {
  window.addEventListener('keydown', (e) => {
    if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA')) return;
    const map = { 1: 'plant', 2: 'water', 3: 'fertilize', 4: 'harvest', 5: 'clear' };
    if (map[e.key]) onTool(map[e.key]);
    else if (e.key === ' ' || e.key.toLowerCase() === 'n') { e.preventDefault(); onEndDay(); }
    else if (e.key.toLowerCase() === 'm') onMute();
    else if (e.key.toLowerCase() === 'h') onHelp();
  });
}
