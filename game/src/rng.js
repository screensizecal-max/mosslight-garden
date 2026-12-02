// rng.js — a tiny deterministic RNG so screenshot staging and replays are
// stable. The live game seeds it from the clock; shots seed it with 1.
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export function pick(rng, list) { return list[Math.floor(rng() * list.length)]; }
export function weighted(rng, items) {
  const total = items.reduce((s, w) => s + w.weight, 0);
  let r = rng() * total;
  for (const w of items) { r -= w.weight; if (r <= 0) return w; }
  return items[items.length - 1];
}
