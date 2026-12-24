// Volcano heightfield & noise functions

function hash(x, y) {
  const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return n - Math.floor(n);
}

function noise(x, y) {
  const i = Math.floor(x);
  const j = Math.floor(y);
  const f = x - i;
  const g = y - j;
  const u = f * f * (3 - 2 * f);
  const v = g * g * (3 - 2 * g);
  const a = hash(i, j);
  const b = hash(i + 1, j);
  const c = hash(i, j + 1);
  const d = hash(i + 1, j + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}

function ridged(x, y) {
  let s = 0;
  let a = 0.5;
  for (let i = 0; i < 5; i++) {
    const n = 1 - Math.abs(noise(x, y) * 2 - 1);
    s += n * n * a;
    const nx = x * 1.62 - y * 1.21 + 7.1;
    y = x * 1.21 + y * 1.62 + 3.7;
    x = nx;
    a *= 0.5;
  }
  return s;
}

function peak(x, z, px, pz, height, radius, power) {
  return height * Math.pow(Math.max(1 - Math.hypot(x - px, z - pz) / radius, 0), power);
}

export function heightAt(x, z) {
  const r = Math.hypot(x, z);
  const main = 3.5 * Math.pow(Math.max(1 - Math.max(r - 0.55, 0) / 4.6, 0), 2.1);
  const side = Math.max(
    peak(x, z, -3.3, 0.3, 1.9, 2.4, 1.3),
    peak(x, z, 3.1, 0.1, 1.5, 2.6, 1.3),
    peak(x, z, -1.7, 1.6, 1.1, 1.6, 1.2),
    peak(x, z, 5.6, -0.8, 1.7, 2.8, 1.4)
  );
  let h = Math.max(main, side);
  const crag = ridged(x * 0.9 + 4, z * 0.9 - 2) - 0.45;
  const fine = ridged(x * 2.8, z * 2.8) - 0.45;
  h += crag * (0.25 + 0.55 * Math.min(r / 1.5, 1)) + fine * 0.18;
  if (r < 0.65) h -= (1 - (r * r) / 0.42) * 0.8; // crater
  return h;
}
