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
  for (let i = 0; i < 4; i++) {
    const n = 1 - Math.abs(noise(x, y) * 2 - 1);
    s += n * n * a;
    const nx = x * 1.62 - y * 1.21 + 7.1;
    y = x * 1.21 + y * 1.62 + 3.7;
    x = nx;
    a *= 0.5;
  }
  return s;
}

function smoothstep(a, b, x) {
  const t = Math.min(Math.max((x - a) / (b - a), 0), 1);
  return t * t * (3 - 2 * t);
}

function peak(x, z, px, pz, height, radius, power) {
  return height * Math.pow(Math.max(1 - Math.hypot(x - px, z - pz) / radius, 0), power);
}

const HEIGHT = 2.2;       // average rim height
const RIM = 0.65;         // crater radius
const BASE = 5.4;         // radius where the cone meets the ground
const CRATER_FLOOR = 1.6; // height at the crater centre
const HEIGHT_SCALE = 1.3;  // makes every mountain taller by the same ratio

function cone(x, z, r) {
  const invR = r > 1e-6 ? 1 / r : 0;
  const cx = r > 1e-6 ? x * invR : 1;
  const cz = r > 1e-6 ? z * invR : 0;

  // uneven, broken crater lip (sampled on a circle, so there is no seam)
  const lip = HEIGHT + (noise(cx * 2.2 + 5, cz * 2.2 + 5) - 0.5) * 0.5;

  if (r < RIM) {
    return CRATER_FLOOR + (lip - CRATER_FLOOR) * Math.pow(r / RIM, 3);
  }

  // concave flanks: steep near the top, spreading out at the base
  const t = Math.min((r - RIM) / (BASE - RIM), 1);
  let h = lip * Math.pow(1 - t, 2.2);

  // Skip ridged gully noise where smoothstep mask is 0 (flat ground beyond BASE)
  if (r < BASE) {
    const gully = ridged(cx * 4.5 + r * 0.2, cz * 4.5 - r * 0.2) - 0.45;
    h += gully * 0.4 * smoothstep(RIM, RIM + 0.7, r) * (1 - smoothstep(2.8, BASE, r));
  }

  return h;
}

export function heightAt(x, z) {
  const r = Math.hypot(x, z);

  // low background hills, kept well below the main cone
  const side = Math.max(
    peak(x, z, -3.8, -0.4, 1.6, 3.5, 1.6),
    peak(x, z, 3.6, -0.3, 1.4, 3.6, 1.6),
    peak(x, z, 5.6, -0.8, 1.75, 4.3, 1.6)
  );

  let h = Math.max(cone(x, z, r), side);

  // rock detail: light at the summit so the crater stays crisp
  const crag = ridged(x * 0.9 + 4, z * 0.9 - 2) - 0.45;
  const fine = ridged(x * 2.8, z * 2.8) - 0.45;
  h += crag * (0.06 + 0.3 * smoothstep(RIM, 3, r)) + fine * 0.1;

  return h * HEIGHT_SCALE;
}
