// One independent 3D object per product. Each builder returns { group, update(k, t, lang) }
// where k runs 0 to 1 while the product is on stage.
import * as THREE from 'three';
import { panelVert, panelFrag } from './shaders.js';

const FONT = 'Archivo, "Helvetica Neue", Arial, sans-serif';
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const step = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };

function round(w, h, r) {
  const s = new THREE.Shape(), x = -w / 2, y = -h / 2;
  s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r); s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
  return s;
}
// A rounded screen whose face is drawn with canvas; draw(ctx, w, h, lang) uses 100 px per unit.
function panel(w, h, r, draw, edge = 0x8ea2ff) {
  const cv = document.createElement('canvas'), q = 100; cv.width = w * q; cv.height = h * q;
  const ctx = cv.getContext('2d'), tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const geo = new THREE.ShapeGeometry(round(w, h, r), 10), p = geo.attributes.position, uv = geo.attributes.uv;
  for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / w + 0.5, p.getY(i) / h + 0.5);
  const mat = new THREE.ShaderMaterial({ vertexShader: panelVert, fragmentShader: panelFrag, transparent: true, side: THREE.DoubleSide, uniforms: { uMap: { value: tex }, uOp: { value: 1 } } });
  const g = new THREE.Group(), mesh = new THREE.Mesh(geo, mat); g.add(mesh);
  const pts = round(w, h, r).getPoints(10).map(v => new THREE.Vector3(v.x, v.y, 0));
  const lm = new THREE.LineBasicMaterial({ color: edge, transparent: true, opacity: 0.6 });
  const rim = new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(pts), lm), back = rim.clone(); back.position.z = -0.14; back.material = lm.clone(); g.add(rim, back);
  g.paint = lang => { ctx.clearRect(0, 0, cv.width, cv.height); draw(ctx, w * q, h * q, lang); tex.needsUpdate = true; };
  g.fade = o => { mat.uniforms.uOp.value = o; lm.opacity = o * 0.6; back.material.opacity = o * 0.2; mesh.visible = rim.visible = back.visible = o > 0.004; };
  return g;
}
const txt = (c, s, x, y, size, color = '#F5F5F7', weight = 400) => { c.fillStyle = color; c.font = `${weight} ${size}px ${FONT}`; c.fillText(s, x, y); };
const box = (c, x, y, w, h, r, fill) => { c.fillStyle = fill; c.beginPath(); c.roundRect(x, y, w, h, r); c.fill(); };
const wrap = (c, s, x, y, max, lh) => { let l = ''; for (const w of s.split(' ')) { if (c.measureText(l + w).width > max && l) { c.fillText(l.trim(), x, y); y += lh; l = ''; } l += w + ' '; } c.fillText(l.trim(), x, y); return y; };

function fidelizae() {
  const G = new THREE.Group(), green = '#2fbf72';
  const phone = panel(5, 10, 0.62, (c, w, h, l) => {
    const pt = l === 'pt'; c.fillStyle = '#07110d'; c.fillRect(0, 0, w, h);
    box(c, 40, 46, w - 80, 58, 14, '#12241c'); txt(c, 'fidelizaê', 66, 84, 25, '#a9c9b9');
    txt(c, pt ? 'Seu cartão' : 'Your card', 42, 190, 48, '#F5F5F7', 500);
    txt(c, pt ? 'Abre no navegador.' : 'Opens in the browser.', 42, 238, 25, '#8fa79b');
    box(c, 42, 610, w - 84, 2, 0, '#1e3a2e');
    [[pt ? 'Última visita' : 'Last visit', pt ? 'hoje' : 'today'], [pt ? 'Carimbos' : 'Stamps', '7 / 10'], [pt ? 'Recompensa' : 'Reward', pt ? 'faltam 3' : '3 to go']].forEach(([a, b], i) => {
      txt(c, a, 42, 668 + i * 66, 27, '#8fa79b'); c.textAlign = 'right'; txt(c, b, w - 42, 668 + i * 66, 27); c.textAlign = 'left';
    });
    box(c, 42, 860, w - 84, 82, 18, green); c.textAlign = 'center'; txt(c, pt ? 'Mostrar código' : 'Show code', w / 2, 911, 29, '#04120b', 500); c.textAlign = 'left';
  }, 0x7fe0ae);
  const card = panel(7.4, 4.5, 0.36, (c, w, h, l) => {
    const g = c.createLinearGradient(0, 0, w, h); g.addColorStop(0, '#0f3b2a'); g.addColorStop(0.55, '#0a1f17'); g.addColorStop(1, '#06100c');
    c.fillStyle = g; c.fillRect(0, 0, w, h);
    txt(c, 'Fidelizaê', 44, 82, 48, '#F5F5F7', 500);
    txt(c, l === 'pt' ? '10 carimbos, 1 recompensa' : '10 stamps, 1 reward', 44, h - 38, 25, '#9cc3b0');
  }, 0x9bf0c4);
  card.position.set(-0.6, 0.55, 1.6); G.add(phone, card);
  const ring = new THREE.TorusGeometry(0.44, 0.022, 8, 40), disc = new THREE.CylinderGeometry(0.38, 0.38, 0.12, 40).rotateX(Math.PI / 2);
  const stamps = [], mat = new THREE.MeshBasicMaterial({ color: green, transparent: true }), rm = new THREE.MeshBasicMaterial({ color: '#4c8f70', transparent: true });
  for (let i = 0; i < 10; i++) {
    const x = -2.56 + (i % 5) * 1.28, y = 0.42 - Math.floor(i / 5) * 1.22, r = new THREE.Mesh(ring, rm), d = new THREE.Mesh(disc, mat);
    r.position.set(x, y, 0.03); d.position.set(x, y, 0.1); card.add(r, d); stamps.push(d);
  }
  G.paint = l => { phone.paint(l); card.paint(l); };
  G.update = (k, t, o) => {
    const out = step(0, 0.35, k); G.rotation.y = -0.5 + out * 0.2 + Math.sin(t * 0.4) * 0.05; G.rotation.x = 0.04 * Math.sin(t * 0.33);
    card.position.set(-0.4 - out * 1.7, 0.55 - out * 0.1 + Math.sin(t * 0.7) * 0.08, 0.2 + out * 2.6); card.rotation.set(-0.12 * out, 0.34 * out, 0.13 * out);
    stamps.forEach((d, i) => { const s = i < 7 ? step(0.22 + i * 0.05, 0.3 + i * 0.05, k) : 0; d.scale.setScalar(s || 0.001); d.position.z = 0.1 + (1 - s) * 2; });
    phone.fade(o); card.fade(o); mat.opacity = rm.opacity = o;
  };
  return G;
}

function vivax() {
  const G = new THREE.Group(), red = '#ff4b4b';
  const page = panel(10.4, 7, 0.3, (c, w, h, l) => {
    const pt = l === 'pt'; c.fillStyle = '#0b0c14'; c.fillRect(0, 0, w, h);
    const g = c.createRadialGradient(w * 0.86, h * 0.3, 10, w * 0.86, h * 0.3, 520); g.addColorStop(0, '#6d1a26'); g.addColorStop(1, '#0b0c1400'); c.fillStyle = g; c.fillRect(0, 0, w, h);
    txt(c, 'Vivax Automation', 56, 78, 28, '#F5F5F7', 500);
    for (let i = 0; i < 3; i++) box(c, w - 330 + i * 98, 64, 66, 8, 4, '#4a4d5e');
    c.fillStyle = '#F5F5F7'; c.font = `300 68px ${FONT}`; wrap(c, pt ? 'Seu atendimento, sempre respondendo.' : 'Your front desk, always answering.', 56, 240, 660, 76);
    box(c, 56, 392, 440, 12, 6, '#3a3d4e'); box(c, 56, 420, 350, 12, 6, '#3a3d4e'); box(c, 56, 478, 230, 66, 8, red);
    txt(c, pt ? 'Conversar' : 'Start a chat', 90, 520, 27, '#14060a', 500);
  }, 0xff9a9a);
  G.add(page);
  const talk = { en: ['Hi! Do you have time this week?', 'We do. Is a morning or an afternoon better for you?', 'Thursday afternoon.', 'Booked. See you Thursday.'], pt: ['Oi! Vocês têm horário esta semana?', 'Temos, sim. Fica melhor de manhã ou à tarde?', 'Quinta à tarde.', 'Combinado. Até quinta.'] };
  const bub = [0, 1, 2, 3].map(i => {
    const mine = i % 2, p = panel(4.9, i === 1 ? 1.55 : 1.1, 0.34, (c, w, h, l) => {
      c.fillStyle = mine ? '#cdd1de' : '#20222f'; c.fillRect(0, 0, w, h); c.fillStyle = mine ? '#12131a' : '#F5F5F7'; c.font = `400 30px ${FONT}`; wrap(c, talk[l][i], 32, i === 1 ? 62 : 66, w - 60, 40);
    }, mine ? 0xffffff : 0x8a8fa8);
    G.add(p); return p;
  });
  G.paint = l => { page.paint(l); bub.forEach(b => b.paint(l)); };
  G.update = (k, t, o) => {
    G.rotation.y = 0.42 - step(0, 0.5, k) * 0.2 + Math.sin(t * 0.37) * 0.04; G.rotation.x = -0.04; page.position.z = -1.2; page.fade(o * 0.96);
    bub.forEach((b, i) => {
      const s = step(0.12 + i * 0.11, 0.26 + i * 0.11, k); b.fade(o * s);
      b.position.set((i % 2 ? 1.9 : 0.1), 2.5 - i * 1.55 + (i > 1 ? -0.2 : 0) + Math.sin(t * 0.6 + i) * 0.05, -1 + s * (2 + i * 0.35)); b.rotation.y = -0.12;
    });
  };
  return G;
}

function transport() {
  const G = new THREE.Group(), base = new THREE.Group(); G.add(base);
  const map = panel(11, 8, 0.2, (c, w, h) => {
    c.fillStyle = '#080d20'; c.fillRect(0, 0, w, h); c.strokeStyle = '#1d3272'; c.lineWidth = 2;
    for (let x = 0; x <= w; x += 55) { c.globalAlpha = x % 220 ? 0.35 : 0.9; c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke(); }
    for (let y = 0; y <= h; y += 50) { c.globalAlpha = y % 200 ? 0.35 : 0.9; c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); } c.globalAlpha = 1;
  }, 0x6d8bff);
  map.rotation.x = -Math.PI / 2; base.add(map);
  const V = (x, z) => new THREE.Vector3(x, 0.12, z), hub = V(-3.6, 1.6);
  const ways = [[hub, V(-1.6, 0.2), V(1.2, 1), V(4.4, -0.8)], [hub, V(-2.6, -1), V(-0.4, -2.6), V(2.6, -3)], [hub, V(-1, 2.6), V(1.6, 2.4), V(3.8, 3)]];
  const cols = ['#8fa8ff', '#F5F5F7', '#a08bf0'], pins = [], trucks = [], mats = [];
  const M = (color, op = 1) => { const m = new THREE.MeshBasicMaterial({ color, transparent: true }); m.userData.o = op; mats.push(m); return m; };
  ways.forEach((w, i) => {
    const curve = new THREE.CatmullRomCurve3(w), tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 80, 0.045, 6), M(cols[i])); base.add(tube);
    const truck = new THREE.Group(), body = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.44, 0.95), M(cols[i])), cab = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.32, 0.3), M('#33488f'));
    body.position.set(0, 0.32, -0.1); cab.position.set(0, 0.26, 0.56); truck.add(body, cab); base.add(truck); trucks.push([truck, curve, tube]);
    const e = w[3], pin = new THREE.Mesh(new THREE.BoxGeometry(0.05, 1.7, 0.05), M(cols[i], 0.8)), head = new THREE.Mesh(new THREE.OctahedronGeometry(0.2), M('#ffffff')); pin.position.set(e.x, 0.85, e.z); head.position.set(e.x, 1.8, e.z); base.add(pin, head); pins.push(pin, head);
  });
  const depot = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.8, 1.1), M('#4965FF')); depot.position.set(hub.x, 0.42, hub.z); base.add(depot);
  const board = panel(7.6, 4.3, 0.24, (c, w, h, l) => {
    const pt = l === 'pt'; c.fillStyle = '#0c1128'; c.fillRect(0, 0, w, h); txt(c, pt ? 'Viagens de hoje' : 'Trips today', 40, 68, 36, '#F5F5F7', 500);
    [['A', pt ? 'Rota leste' : 'East route', pt ? 'Em trânsito' : 'On the road'], ['B', pt ? 'Rota norte' : 'North route', pt ? 'Carregando' : 'Loading'], ['C', pt ? 'Rota sul' : 'South route', pt ? 'Entregue' : 'Delivered']].forEach((r, i) => {
      const y = 150 + i * 92; box(c, 40, y + 34, w - 80, 2, 0, '#223063'); box(c, 40, y - 24, 12, 34, 2, cols[i]); txt(c, r[1], 74, y + 4, 31); c.textAlign = 'right'; txt(c, r[2], w - 40, y + 4, 28, '#a9b4da'); c.textAlign = 'left';
    });
  });
  G.add(board); base.position.y = -2.2; base.rotation.x = 0.34;
  G.paint = l => { map.paint(l); board.paint(l); };
  G.update = (k, t, o) => {
    G.rotation.y = -0.62 + step(0, 0.6, k) * 0.34 + Math.sin(t * 0.3) * 0.03; map.fade(o); mats.forEach(m => { m.opacity = o * m.userData.o; });
    trucks.forEach(([tr, cu, tube], i) => {
      const g = step(0.08 + i * 0.06, 0.42 + i * 0.06, k); tube.geometry.setDrawRange(0, Math.floor(80 * g) * 36);
      const u = clamp((i === 2 ? 1 : (t * 0.05 + i * 0.37) % 1) * g, 0, 0.999), p = cu.getPointAt(u), q = cu.getTangentAt(u); tr.position.copy(p); tr.rotation.y = Math.atan2(q.x, q.z);
    });
    pins.forEach((p, i) => { p.scale.y = step(0.35, 0.55, k) || 0.001; if (i % 2) p.rotation.y = t; });
    const s = step(0.1, 0.4, k); board.fade(o * s); board.position.set(0.6, 1.9 + s * 0.9 + Math.sin(t * 0.5) * 0.06, -1.6);
  };
  return G;
}

export function open() {
  const G = new THREE.Group(), cubes = [];
  for (let i = 0; i < 6; i++) {
    const e = new THREE.EdgesGeometry(new THREE.BoxGeometry(1, 1, 1)), l = new THREE.LineSegments(e, new THREE.LineDashedMaterial({ color: i % 2 ? '#7357D9' : '#8fa8ff', dashSize: 0.07, gapSize: 0.045, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
    l.computeLineDistances(); G.add(l); cubes.push(l);
  }
  G.paint = () => {};
  G.update = (k, t, o) => cubes.forEach((c, i) => { c.scale.setScalar(1.3 + i * 1.25 * step(0, 0.7, k) + Math.sin(t * 0.5 + i) * 0.1); c.rotation.set(t * 0.05 * (i % 2 ? 1 : -1) + i * 0.24 + k * 0.6, t * 0.07 + i * 0.3 + k, 0); c.material.opacity = o * (0.95 - i * 0.11); });
  return G;
}
export const builders = { fidelizae, vivax, transport };
