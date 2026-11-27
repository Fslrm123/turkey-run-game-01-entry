// Seeded PRNG (mulberry32) so screenshot staging is deterministic.
export function makeRandom(seed) {
  let a = (seed >>> 0) || 1;
  return function next() {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export function seedFromQuery() {
  const s = new URLSearchParams(location.search).get('seed');
  const n = s === null ? 20261128 : Number(s);
  return Number.isFinite(n) ? n : 20261128;
}
