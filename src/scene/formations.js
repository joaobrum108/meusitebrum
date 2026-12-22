// Where every particle, connection and glass plane stands in each chapter.
// The same 16,384 particles live through the whole story; only their targets change.
import { LAND, LAND_W, LAND_H } from './land.js';

export const TEX = 128, COUNT = TEX * TEX;
export const GX = 72, GZ = 56, GRID = GX * GZ;           // woven terrain (chapters 1 and 8)
const LX = 32, LY = 14, LZ = 9;                          // ordered lattice (chapter 4)
export const FORMS = 11;

// Chapter centres: the story sinks, travels, then comes back up.
export const C = {
  net: [0, -44, -30], arch: [0, -95, -40], mind: [0, -160, -40], hall: [0, -200, 0],
  earth: [0, -200, -290], quiet: [0, -168, -205], end: [0, -150, -260],
};
export const EARTH_R = 20;
export const PRODUCT_Z = [-100, -135, -170, -205];

let seed = 7;
const R = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
const S = (a = 1) => (R() * 2 - 1) * a;
const G = () => (R() + R() + R() - 1.5) / 1.5;

export function sphere(lon, lat, r) {
  const a = lon * Math.PI / 180, b = lat * Math.PI / 180;
  return [Math.cos(b) * Math.sin(a) * r, Math.sin(b) * r, Math.cos(b) * Math.cos(a) * r];
}

function landBits() {
  const s = atob(LAND);
  return (lon, lat) => {
    const x = Math.min(LAND_W - 1, Math.floor((lon + 180) / 360 * LAND_W));
    const y = Math.min(LAND_H - 1, Math.floor((90 - lat) / 180 * LAND_H));
    const i = y * LAND_W + x;
    return (s.charCodeAt(i >> 3) >> (i & 7)) & 1;
  };
}

// xyz = position, w = size and brightness (0 hides the particle)
export function buildForms() {
  const d = new Float32Array(COUNT * FORMS * 4);
  const put = (f, i, x, y, z, w) => { const o = (f * COUNT + i) * 4; d[o] = x; d[o + 1] = y; d[o + 2] = z; d[o + 3] = w; };

  // Peaks that pull the woven terrain up, like tents
  const hubs = [];
  for (let k = 0; k < 17; k++) hubs.push([S(43), S(32), 4 + R() * 8]);
  hubs.push([5, 6, 11]);
  const pull = (x, z) => {
    let y = 0, px = x, pz = z, near = 1e9, top = 0;
    for (const [hx, hz, hh] of hubs) {
      const q = Math.hypot(x - hx, z - hz);
      y += hh / (1 + Math.pow(q / 2.6, 1.6));
      const g = 0.42 * Math.exp(-q * q / 60); px += (hx - x) * g; pz += (hz - z) * g;
      if (q < near) { near = q; top = hh; }
    }
    return [px, y, pz, near, top];
  };

  const isLand = landBits();
  const lattice = GRID;
  for (let i = 0; i < COUNT; i++) {
    const grid = i < GRID, gx = i % GX, gz = Math.floor(i / GX);

    // 0 dust above the surface
    put(0, i, S(60), 1 + Math.pow(R(), 2) * 26, S(55), R() < 0.12 ? 0.5 + R() : 0.22 * R());

    // 1 isolated points, 2 woven terrain
    if (grid) {
      const x = (gx / (GX - 1) - 0.5) * 92 + S(0.75), z = (gz / (GZ - 1) - 0.5) * 74 + S(0.75);
      const [px, y, pz, near] = pull(x, z), hub = near < 0.75;
      const lone = R() < 0.035;
      put(1, i, C.net[0] + x * 1.1, C.net[1] + 6 + S(11), C.net[2] + z * 1.1, lone ? 2.6 : hub ? 2.6 : 0.1);
      put(2, i, C.net[0] + px, C.net[1] + y, C.net[2] + pz, hub ? 6.5 : R() < 0.03 ? 1.8 : 0.42);
    } else {
      const far = R() < 0.05;
      put(1, i, S(75), C.net[1] + S(26), C.net[2] + S(60), far ? 1.2 : 0.12);
      put(2, i, S(75), C.net[1] + 6 + R() * 26, C.net[2] + S(60), far ? 1.6 : 0.13);
    }

    // 3 sparks held in the architecture, 4 the same sparks sorted into layers
    const axis = Math.floor(R() * 3), a = [S(17), S(17), S(17)];
    for (let k = 0; k < 3; k++) if (k !== axis) a[k] = Math.round(a[k] / 3.4) * 3.4;
    const out = R() < 0.3;
    put(3, i, C.arch[0] + a[0] * (out ? 2.6 : 1), C.arch[1] + a[1] * (out ? 1.8 : 1), C.arch[2] + a[2] * (out ? 2.6 : 1), R() < 0.06 ? 0.9 + R() : 0.16);
    const lay = i % 5;
    put(4, i, C.arch[0] + Math.round(S(12)) + S(0.06), C.arch[1] + (2 - lay) * 7.5 + 0.2 + (R() < 0.2 ? S(3.7) : 0), C.arch[2] + S(12), R() < 0.05 ? 1 : 0.17);

    // 5 ordered lattice, 6 the same lattice folded into something that thinks
    if (i < lattice) {
      const x = i % LX, y = Math.floor(i / LX) % LY, z = Math.floor(i / (LX * LY));
      const u = x / (LX - 1) - 0.5, v = y / (LY - 1) - 0.5, w = z / (LZ - 1) - 0.5;
      put(5, i, C.mind[0] + u * 36, C.mind[1] + v * 26, C.mind[2] + w * 34, R() < 0.07 ? 3.2 : 0.9);
      const th = u * Math.PI * 2.0, ph = v * Math.PI * 0.94;
      const r = 10.5 + 8 * w + 2.6 * Math.sin(th * 3 + ph * 4) + 1.8 * Math.cos(ph * 6 - th * 2 + w * 5);
      const tw = th + w * 1.9 + ph * 0.55;
      put(6, i, C.mind[0] + Math.cos(ph) * Math.cos(tw) * r * 1.35, C.mind[1] + Math.sin(ph) * r * 0.92, C.mind[2] + Math.cos(ph) * Math.sin(tw) * r * 1.2, R() < 0.09 ? 2.6 : 0.5);
    } else {
      const q = 26 + R() * 34, th = R() * 6.283, y = S(1), k = Math.sqrt(1 - y * y);
      put(5, i, C.mind[0] + k * Math.cos(th) * q, C.mind[1] + y * q * 0.8, C.mind[2] + k * Math.sin(th) * q, 0.14);
      const e = 8 + 13 * Math.pow(R(), 1.5), f = R() * 40;
      put(6, i, C.mind[0] + Math.cos(f) * e * (1.2 + 0.4 * Math.sin(f * 0.31)) + G(), C.mind[1] + Math.sin(f * 0.73) * 14 + G(), C.mind[2] + Math.sin(f) * e + G(), R() < 0.02 ? 1.2 : 0.2);
    }

    // 7 the hall the products come out of
    const rail = Math.floor(R() * 46) / 46 * 6.283, rr = 15 + Math.floor(R() * 4) * 7;
    put(7, i, C.hall[0] + Math.cos(rail) * rr * 1.35 + S(0.15), C.hall[1] + Math.sin(rail) * rr + S(0.15), -50 - R() * 205, R() < 0.07 ? 2 : 0.5);

    // 8 Earth
    if (i < 12200) {
      let lon, lat, n = 0;
      do { lon = S(180); lat = Math.asin(S(1)) * 57.2958; } while (!(isLand(lon, lat) && lat > -62) && ++n < 200);
      const p = sphere(lon, lat, EARTH_R * (1 + R() * 0.006));
      put(8, i, C.earth[0] + p[0], C.earth[1] + p[1], C.earth[2] + p[2], 0.62 + (R() < 0.05 ? 1.1 : 0));
    } else if (i < 14300) {
      const lat = Math.round(S(80) / 10) * 10, p = sphere(S(180), lat, EARTH_R);
      put(8, i, C.earth[0] + p[0], C.earth[1] + p[1], C.earth[2] + p[2], 0.2);
    } else {
      const y = S(1), th = R() * 6.283, q = 70 + R() * 90, k = Math.sqrt(1 - y * y);
      put(8, i, C.earth[0] + k * Math.cos(th) * q, C.earth[1] + y * q, C.earth[2] + k * Math.sin(th) * q, R() < 0.2 ? 1.3 : 0.3);
    }

    // 9 quiet air
    put(9, i, C.quiet[0] + S(48), C.quiet[1] + S(26), C.quiet[2] + S(42), R() < 0.018 ? 0.9 + R() * 1.2 : R() < 0.1 ? 0.18 : 0);

    // 10 the surface again, now carrying everything it learned
    if (grid) {
      const x = (gx / (GX - 1) - 0.5) * 104, z = (gz / (GZ - 1) - 0.5) * 70;
      const [px, y, pz, near] = pull(x * 0.88, z);
      put(10, i, C.end[0] + px * 1.13, C.end[1] - 9 + y * 1.05, C.end[2] + pz, near < 0.8 ? 5 : 0.4);
    } else put(10, i, C.end[0] + S(60), C.end[1] + S(24), C.end[2] + S(46), R() < 0.06 ? 0.9 : 0.12);
  }
  return d;
}

// Connections as pairs of particle ids. position = (id, other id, 0 or 1)
function edges(pairs) {
  const p = new Float32Array(pairs.length * 3), s = new Float32Array(pairs.length);
  for (let i = 0; i < pairs.length; i += 2) {
    const r = R();
    p.set([pairs[i], pairs[i + 1], 0, pairs[i + 1], pairs[i], 1], i * 3);
    s[i] = s[i + 1] = r;
  }
  return { p, s };
}
export function terrainEdges() {
  const e = [];
  for (let z = 0; z < GZ; z++) for (let x = 0; x < GX; x++) {
    const i = z * GX + x;
    if (x < GX - 1) e.push(i, i + 1);
    if (z < GZ - 1) e.push(i, i + GX);
    if (x < GX - 1 && z < GZ - 1 && R() < 0.22) e.push(i, i + GX + 1);
  }
  return edges(e);
}
export function latticeEdges() {
  const e = [];
  for (let z = 0; z < LZ; z++) for (let y = 0; y < LY; y++) for (let x = 0; x < LX; x++) {
    const i = z * LX * LY + y * LX + x;
    if (x < LX - 1 && R() < 0.62) e.push(i, i + 1);
    if (y < LY - 1 && R() < 0.5) e.push(i, i + LX);
    if (z < LZ - 1 && R() < 0.5) e.push(i, i + LX * LY);
  }
  return edges(e);
}

// Routes over the Earth. Every one of the first set starts in Brazil.
const BR = [-47, -19];
const CITIES = [[-74, 40.7], [-122, 37.7], [-0.1, 51.5], [-3.7, 40.4], [13.4, 52.5], [139.7, 35.7], [103.8, 1.35], [77.2, 28.6], [151.2, -33.9], [18.4, -33.9], [3.4, 6.5], [31.2, 30], [-99.1, 19.4], [-58.4, -34.6], [126.9, 37.5], [55.3, 25.2]];
export function arcs() {
  const list = CITIES.map(c => [BR, c]);
  for (let i = 0; i < 15; i++) list.push([CITIES[i], CITIES[(i * 5 + 3) % 16]]);
  const pos = [], t = [], sd = [], N = 44;
  list.forEach(([a, b]) => {
    const p = sphere(a[0], a[1], 1), q = sphere(b[0], b[1], 1), r = R();
    const w = Math.acos(Math.max(-1, Math.min(1, p[0] * q[0] + p[1] * q[1] + p[2] * q[2])));
    const at = k => {
      const f = Math.sin((1 - k) * w) / Math.sin(w), g = Math.sin(k * w) / Math.sin(w);
      const h = EARTH_R * (1.004 + Math.sin(k * Math.PI) * 0.17 * w);
      return [0, 1, 2].map(j => (p[j] * f + q[j] * g) * h);
    };
    for (let i = 0; i < N; i++) { pos.push(...at(i / N), ...at((i + 1) / N)); t.push(i / N, (i + 1) / N); sd.push(r, r); }
  });
  return { pos: new Float32Array(pos), t: new Float32Array(t), s: new Float32Array(sd) };
}

// 220 glass pieces: scattered, architecture, five layers (44 pieces each).
export const PIECES = 220;
export function buildPieces() {
  const out = [], pick = (a, b) => a + R() * (b - a);
  for (let L = 0; L < 5; L++) for (let k = 0; k < 44; k++) {
    const o = { L, tint: R(), glow: 0.5 + R() * 0.6, rnd: R() };
    o.p0 = [S(38), S(30), S(34)]; o.r0 = [S(1.5), S(1.5), S(1.5)];
    o.s0 = [pick(0.3, 2.4), pick(0.1, 3), 0.06];

    // Architecture: hanging panels, beams, floors, a lit ground, tall posts
    if (L === 0) { o.p1 = [S(15), pick(3, 13), S(14)]; o.s1 = k % 2 ? [pick(1.6, 4.4), pick(7, 15), 0.06] : [0.06, pick(6, 13), pick(1.4, 3.6)]; o.tint *= 0.35; }
    if (L === 1) { o.p1 = [S(12), S(13), S(12)]; o.s1 = k % 2 ? [pick(8, 24), 0.12, 0.34] : [0.34, 0.12, pick(8, 24)]; }
    if (L === 2) { o.p1 = [S(12), S(9), S(12)]; o.s1 = [pick(3, 14), 0.06, pick(2, 5)]; }
    if (L === 3) { o.p1 = [S(12), -14 + S(1.4), S(12)]; o.s1 = [pick(3, 13), 0.06, pick(3, 13)]; o.tint = 0.7 + R() * 0.3; }
    if (L === 4) { o.p1 = [S(16), S(4), S(16)]; o.s1 = k % 3 ? [0.13, pick(12, 28), 0.13] : [0.3, 0.3, 0.3]; o.tint *= 0.3; }

    // Layers
    let x, z, w, h, dd;
    if (k === 0) { x = z = 0; w = dd = 24; h = 0.12; o.tint = 0.75; o.glow = 0.5; }
    else if (L === 0) {                                   // interface: a screen lying flat
      if (k === 1) [x, z, w, dd] = [0, -10.4, 22, 1.8];
      else if (k === 2) [x, z, w, dd] = [-9, 1.2, 4, 19.4];
      else if (k < 9) { const c = (k - 3) % 3, r = Math.floor((k - 3) / 3); [x, z, w, dd] = [-3.4 + c * 6.2, -5 + r * 6.4, 5.4, 5.4]; }
      else if (k < 26) [x, z, w, dd] = [-9 + S(0.2), -6.6 + (k - 9) * 1.02, 2.8, 0.22];
      else { const q = k - 26, l = pick(4, 15); [x, z, w, dd] = [-6 + l / 2, 5.4 + (q % 9) * 0.68, l, 0.2]; }
      h = 0.25; if (k > 8) o.glow *= 0.45;
    } else if (L === 1) {                                 // application: sixteen modules
      if (k < 17) { const c = (k - 1) % 4, r = Math.floor((k - 1) / 4); [x, z, w, dd] = [-8.4 + c * 5.6, -8.4 + r * 5.6, 3.6, 3.6]; h = 1.7; o.glow = 0.9; }
      else { const c = (k - 17) % 4, r = Math.floor((k - 17) / 4) % 4, f = k % 2; [x, z, w, dd] = f ? [-8.4 + c * 5.6, -5.6 + r * 5.6, 0.16, 2] : [-5.6 + c * 5.6, -8.4 + r * 5.6, 2, 0.16]; h = 0.16; }
    } else if (L === 2) {                                 // business rules: paths that turn
      const f = k % 2, a = Math.round(S(5)) * 2, b = Math.round(S(4)) * 2, l = 3 + Math.round(R() * 5) * 2;
      [x, z, w, dd] = f ? [a, b, l, 0.24] : [a, b, 0.24, l]; h = 0.24;
      if (k > 34) { w = dd = 0.9; h = 0.9; }
    } else if (L === 3) {                                 // data: columns
      const c = (k - 1) % 7, r = Math.floor((k - 1) / 7); [x, z, w, dd] = [-9 + c * 3, -9 + r * 3, 1.5, 1.5]; h = 0.4 + R() * 3.2; o.tint = 0.5 + R() * 0.5;
    } else {                                              // infrastructure: rows of machines
      const c = (k - 1) % 9, r = Math.floor((k - 1) / 9); [x, z, w, dd] = [-10 + c * 2.5, -8.8 + r * 4.4, 1.7, 3]; h = 1.1;
    }
    o.p2 = [x, h / 2, z]; o.s2 = [w, h, dd];
    out.push(o);
  }
  return out;
}
