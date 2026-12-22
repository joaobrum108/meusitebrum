// One canvas, one world. `P` is the position in the story: 0 to 9, where the whole part is the chapter.
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import * as F from './formations.js';
import * as G from './shaders.js';
import { builders, open } from './products.js';
import { PRODUCTS } from '../content/content.js';

const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const smooth = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };
const { C } = F;

// Scalar track: eased between keys. Camera track: a continuous curve through its keys.
const track = keys => p => {
  if (p <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) if (p <= keys[i][0]) { const [a, x] = keys[i - 1], [b, y] = keys[i]; return x + (y - x) * smooth(a, b, p); }
  return keys[keys.length - 1][1];
};
const colorTrack = keys => { const k = keys.map(([p, c]) => [p, new THREE.Color(c)]); return (p, out) => {
  let i = 1; while (i < k.length - 1 && p > k[i][0]) i++;
  return out.copy(k[i - 1][1]).lerp(k[i][1], smooth(k[i - 1][0], k[i][0], p));
}; };
function curve(keys) {
  const n = keys.length, d = keys[0].length, m = keys.map(() => new Float64Array(d));
  for (let i = 1; i < n - 1; i++) for (let j = 1; j < d; j++) {
    const a = (keys[i][j] - keys[i - 1][j]) / (keys[i][0] - keys[i - 1][0]), b = (keys[i + 1][j] - keys[i][j]) / (keys[i + 1][0] - keys[i][0]);
    m[i][j] = a * b <= 0 ? 0 : 2 * a * b / (a + b);          // never overshoots
  }
  return (p, out) => {
    let i = 0; while (i < n - 2 && p > keys[i + 1][0]) i++;
    const A = keys[i], B = keys[i + 1], h = B[0] - A[0], t = clamp((p - A[0]) / h), t2 = t * t, t3 = t2 * t;
    for (let j = 1; j < d; j++) out[j] = (2 * t3 - 3 * t2 + 1) * A[j] + (t3 - 2 * t2 + t) * h * m[i][j] + (3 * t2 - 2 * t3) * B[j] + (t3 - t2) * h * m[i + 1][j];
    return out;
  };
}

const PN = PRODUCTS.length, BEATS = [2, 3, 4, 5, 3, PN + 2];
const B = (c, i, o = 0.2) => c + (i + o) / BEATS[c];      // the moment beat i of chapter c is on screen
const productZ = i => -100 - i * 35, hallEnd = productZ(PN);
const Q = C.quiet, E = [C.earth[0], C.earth[1], hallEnd - 85], EN = C.end;

//          P, camera xyz, target xyz, subject shift (+ right), roll
const camera = curve([
  [0, 0, 7.5, 31, 0, 6, 0, 0, 0],
  [0.32, 0, 6, 21, 0, 3.4, -6, 0, 0.02],
  [0.6, 0, 3.4, 9, 0, -1.6, -8, 0, 0.05],
  [0.82, 0, -7, 0, 0, -28, -16, 0, 0],
  [B(1, 0), 0, -28, 13, 0, -41, -26, 0.17, 0],
  [B(1, 1), -13, -35, 5, 6, -42, -32, -0.17, 0.04],
  [B(1, 2), 9, -28, 8, -3, -45, -34, 0.02, -0.03],
  [1.95, 14, -52, 2, 0, -86, -38, 0.05, 0.05],
  [B(2, 0), 21, -66, 2, 0, -95, -40, 0.17, 0.16],
  [B(2, 1), 15, -73, -18, -1, -101, -43, -0.17, 0.32],
  [B(2, 2), -10, -86, -16, 3, -102, -48, 0.04, -0.12],
  [B(2, 3), 0, -94, -4, 0, -95, -40, 0, 0],
  [B(3, 0), 31, -79, 6, 0, -95, -40, 0.2, 0],
  [B(3, 1), 34, -81, 16, 0, -95, -40, 0.13, 0],
  [B(3, 1, 0.45), 32, -82, 17, 0, -95, -40, 0.13, 0],
  [B(3, 2), 15, -76, -16, 0, -88, -40, 0.2, 0.05],
  [B(3, 3), -22, -96, -20, 0, -101, -41, -0.2, -0.03],
  [B(3, 4), -8, -72, 4, 0, -96, -40, 0.06, 0],
  [B(4, 0), 0, -141, 16, 0, -160, -40, 0.17, 0],
  [B(4, 1), 17, -156, 4, 0, -158, -42, 0.04, 0.03],
  [B(4, 2), 20, -151, -2, 0, -160, -40, -0.2, -0.08],
  [4.9, -1, -168, -38, 0, -196, -86, 0, 0],
  [B(5, 0), 0, -197, -60, 0, -200, -110, 0, 0],
  ...PRODUCTS.map((_, i) => [B(5, i + 1), 0, -199.4, productZ(i) + 19, 0, -200, productZ(i), i % 2 ? -0.225 : 0.215, 0]),
  [B(5, PN + 1), 0, -199.6, hallEnd + 18, 0, -200, hallEnd, 0.19, 0],
  
  [6.12, 7, -191, E[2] + 47, 0, E[1], E[2], 0.2, 0.04],
  [6.4, -14, -180, E[2] + 66, 0, E[1], E[2], 0.24, 0],
  [6.82, -10, -162, E[2] + 118, 0, E[1], E[2], 0.27, 0],
  [7.1, 0, -166, Q[2] + 46, 0, -168, Q[2], 0, 0],
  [7.62, 0, -166, Q[2] + 34, 0, -168, Q[2], 0, 0],
  [7.95, 0, -166, EN[2] + 40, 0, -148, EN[2], 0, 0],
  [8.25, 0, -147, EN[2] + 35, 0, -147, EN[2] - 4, 0, 0.03],
  [8.6, 0, -138, EN[2] + 34, 0, -146, EN[2] - 4, 0.08, 0],
  [9, -3, -134.5, EN[2] + 38, 0, -146, EN[2] - 4, 0.12, 0],
].sort((a, b) => a[0] - b[0]));

const form = track([[0.5, 0], [0.95, 1], [1.1, 1], [1.42, 2], [1.86, 2], [2.32, 3], [2.95, 3], [B(3, 1), 4], [3.82, 4], [B(4, 0), 5], [4.46, 5], [4.72, 6], [4.86, 6], [5.02, 7], [5.88, 7], [6.1, 8], [6.86, 8], [7.12, 9], [7.66, 9], [8.2, 10]]);
const netDraw = track([[1.24, 0], [1.72, 1], [1.94, 1], [2.1, 0], [7.95, 0], [8.55, 1]]);
const mindDraw = track([[3.94, 0], [4.08, 0.3], [4.36, 0.8], [4.7, 1], [4.86, 1], [4.98, 0]]);
const glassOp = track([[1.88, 0], [2.1, 0.8], [2.5, 1], [3.86, 1], [4.02, 0]]);
const glassForm = track([[2.02, 0], [B(2, 1), 1], [2.86, 1], [B(3, 0), 2], [3.18, 2], [4, 2]]);
const explode = track([[B(3, 0), 0], [B(3, 1), 1], [3.72, 1], [B(3, 4), 0]]);
const drift = track([[0, 0.7], [1, 0.5], [1.7, 0.12], [2.4, 0.06], [4.4, 0.15], [5, 0.3], [6, 0.02], [6.9, 0.02], [7.2, 1.3], [8.2, 0.12]]);
const wave = track([[1.4, 0], [1.75, 0.55], [2, 0], [7.9, 0], [8.4, 0.6]]);
const fog = track([[0, 0.014], [1, 0.02], [2, 0.014], [3, 0.01], [4, 0.011], [5, 0.015], [5.9, 0.015], [6.1, 0.0035], [6.9, 0.0035], [7.2, 0.02], [8, 0.018]]);
const rays = track([[0.4, 0.05], [0.85, 0.8], [1.3, 0.35], [1.7, 0.1], [2.2, 0.05], [4, 0], [7.6, 0], [7.95, 0.8], [8.5, 0.15]]);
const pop = track([[0, 0.75], [1, 1], [2.3, 0.75], [4, 1], [5, 0.8], [6, 1], [7, 0.6], [8.2, 1]]);
const top = colorTrack([[0, '#030305'], [0.9, '#0a1330'], [2, '#04050b'], [3, '#070b1b'], [4, '#07061a'], [5, '#04050c'], [6, '#030305'], [7, '#0b0d15'], [8, '#0a1230'], [8.6, '#05060f']]);
const low = colorTrack([[0, '#050814'], [0.9, '#030305'], [2, '#050a18'], [3, '#030407'], [4, '#0b0a26'], [5, '#070b1c'], [6, '#04060f'], [7, '#07080d'], [8, '#030407'], [8.6, '#0a0f2a']]);
const glow = colorTrack([[0, '#0d1b52'], [1, '#101f5c'], [1.7, '#2a1f66'], [2.3, '#0c1f4a'], [3.4, '#0b1740'], [4.2, '#1c1a63'], [4.8, '#3a2a86'], [5.2, '#0e1a48'], [6, '#0a1440'], [7.2, '#161a2a'], [8, '#182a72'], [8.6, '#2e2a86']]);
const c1 = colorTrack([[0, '#8fb0ff'], [1, '#6f86ff'], [1.7, '#4965FF'], [2.3, '#a9c8ff'], [3.5, '#7f9cff'], [4.4, '#4965FF'], [5, '#8fa8ff'], [6, '#5b7dff'], [7.2, '#c9cfe6'], [8.4, '#6f8cff']]);
const c2 = colorTrack([[0, '#ffffff'], [1, '#a694ff'], [1.7, '#8a4fe8'], [2.3, '#4965FF'], [3.5, '#c4d4ff'], [4.4, '#7357D9'], [4.8, '#a86bff'], [5, '#7357D9'], [6, '#b9c9ff'], [7.2, '#ffffff'], [8.4, '#9a6bf0']]);

export function createScene(canvas, { small, still }) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
  if (!renderer.capabilities.isWebGL2) throw new Error('WebGL2 needed');
  renderer.setClearColor(0x030305);
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(42, 1, 0.1, 420);
  const U = v => ({ value: v }), add = { transparent: true, depthWrite: false, blending: THREE.AdditiveBlending };
  const T = U(0), fogU = U(0.014), aspect = U(1);

  // Light behind everything
  const bg = new THREE.ShaderMaterial({ vertexShader: G.bgVert, fragmentShader: G.bgFrag, depthTest: false, depthWrite: false, uniforms: { uTop: U(new THREE.Color()), uLow: U(new THREE.Color()), uGlow: U(new THREE.Color()), uAt: U(new THREE.Vector2()), uT: T, uRays: U(0), uAspect: aspect } });
  const bgm = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), bg); bgm.frustumCulled = false; bgm.renderOrder = -10; scene.add(bgm);

  // Particles and the connections between them
  const data = F.buildForms(), shiftEarth = E[2] - C.earth[2];
  if (shiftEarth) for (let i = 0; i < F.COUNT; i++) data[(8 * F.COUNT + i) * 4 + 2] += shiftEarth;
  const tex = new THREE.DataTexture(data, F.TEX, F.TEX * F.FORMS, THREE.RGBAFormat, THREE.FloatType); tex.needsUpdate = true;
  const shared = { uForm: U(tex), uA: U(0), uB: U(1), uMix: U(0), uT: T, uRot: U(0), uStag: U(0.7), uDrift: U(0.5), uWave: U(0), uFog: fogU, uEarth: U(new THREE.Vector3(...E)), uPtr: U(new THREE.Vector3()), uAspect: aspect, uC1: U(new THREE.Color()), uC2: U(new THREE.Color()) };
  const pg = new THREE.BufferGeometry(), ids = new Float32Array(F.COUNT * 3);
  for (let i = 0; i < F.COUNT; i++) ids.set([i, (i * 0.618034) % 1, 0], i * 3);
  pg.setAttribute('position', new THREE.BufferAttribute(ids, 3));
  const pm = new THREE.ShaderMaterial({ vertexShader: G.particleVert, fragmentShader: G.particleFrag, ...add, uniforms: { ...shared, uPx: U(1), uSize: U(0.16), uOp: U(1), uSquare: U(0) } });
  const points = new THREE.Points(pg, pm); points.frustumCulled = false; points.renderOrder = 3; scene.add(points);
  const web = (e, pulse) => {
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(e.p, 3)); g.setAttribute('aS', new THREE.BufferAttribute(e.s, 1));
    const m = new THREE.ShaderMaterial({ vertexShader: G.edgeVert, fragmentShader: G.edgeFrag, ...add, uniforms: { ...shared, uDraw: U(0), uOp: U(1), uPulse: U(pulse) } });
    const l = new THREE.LineSegments(g, m); l.frustumCulled = false; l.renderOrder = 2; scene.add(l); return l;
  };
  const net = web(F.terrainEdges(), 0.55), mind = web(F.latticeEdges(), 1.5);

  // The surface: one sheet and the ribbons that fold through it
  const surf = new THREE.Group(); scene.add(surf);
  const hit = U(new THREE.Vector3()), evo = U(0), sOp = U(1);
  const sheets = [0, 1, 2, 3, 4].map(k => {
    const g = k ? new THREE.PlaneGeometry(1, 1, small ? 140 : 220, 28) : new THREE.PlaneGeometry(1, 1, small ? 150 : 240, small ? 100 : 170);
    const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ vertexShader: G.surfVert, fragmentShader: G.surfFrag, transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { uT: T, uKind: U(k), uEvo: evo, uAmp: U(1), uHit: hit, uOp: k > 2 ? U(0) : sOp, uFog: fogU } }));
    m.frustumCulled = false; m.renderOrder = k ? 0 : 1; surf.add(m); return m;
  });

  // Glass
  const pieces = F.buildPieces(), box = new THREE.BoxGeometry(1, 1, 1), look = new Float32Array(F.PIECES * 3);
  pieces.forEach((o, i) => look.set([o.tint, o.glow, o.rnd], i * 3)); box.setAttribute('aLook', new THREE.InstancedBufferAttribute(look, 3));
  const gm = new THREE.ShaderMaterial({ vertexShader: G.glassVert, fragmentShader: G.glassFrag, ...add, side: THREE.DoubleSide, uniforms: { uOp: U(0), uFog: fogU, uT: T } });
  const glass = new THREE.InstancedMesh(box, gm, F.PIECES); glass.position.set(...C.arch); glass.frustumCulled = false; glass.renderOrder = 1; scene.add(glass);
  // A few panes carry real lines of the kind of work described in the text
  const CODE = [['select c.id, c.name', 'from customers c', 'join contracts k on k.customer_id = c.id', 'where k.active'], ['router.get("/customers/:id",', '  authorize("customers:read"),', '  controller.show)'], ['const rows = await repository', '  .findByCustomer(id)', 'return rows.map(toView)'], ['begin;', 'insert into invoices', 'select * from staging.invoices', 'on conflict (id) do nothing;', 'commit;']];
  const codes = CODE.map((lines, i) => {
    const cv = document.createElement('canvas'); cv.width = 768; cv.height = 300; const x = cv.getContext('2d'); x.font = '400 30px ui-monospace, Menlo, Consolas, monospace'; x.fillStyle = '#fff'; lines.forEach((l, j) => x.fillText(l, 8, 44 + j * 50));
    const m = new THREE.Mesh(new THREE.PlaneGeometry(10, 3.9), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(cv), color: i % 2 ? '#8fa8ff' : '#dbe6ff', side: THREE.DoubleSide, ...add }));
    m.position.set(...[[-9, 4, -36], [7, -4, -34], [-3, -11, -30], [10, 7, -48]][i]).add(new THREE.Vector3(0, C.arch[1], 0)); m.rotation.y = [0.5, 0.35, 0.1, 0.9][i]; m.renderOrder = 2; scene.add(m); return m;
  });

  // Products
  const objs = [...PRODUCTS.map(p => (builders[p.id] || open)()), open()];
  objs.forEach((o, i) => { o.position.set(0, C.hall[1], productZ(i)); o.traverse(m => { m.renderOrder = 4; }); scene.add(o); });

  // Earth
  const earth = new THREE.Group(); earth.position.set(...E); scene.add(earth);
  const eOp = U(1), ball = new THREE.SphereGeometry(F.EARTH_R * 0.992, 64, 48);
  const globe = new THREE.Mesh(ball, new THREE.ShaderMaterial({ vertexShader: G.earthVert, fragmentShader: G.earthFrag, uniforms: { uOp: eOp }, transparent: true })); globe.renderOrder = 1;
  const air = new THREE.Mesh(new THREE.SphereGeometry(F.EARTH_R * 1.17, 64, 48), new THREE.ShaderMaterial({ vertexShader: G.earthVert, fragmentShader: G.airFrag, uniforms: { uOp: eOp }, side: THREE.BackSide, ...add }));
  const ar = F.arcs(), ag = new THREE.BufferGeometry(); ag.setAttribute('position', new THREE.BufferAttribute(ar.pos, 3)); ag.setAttribute('aT', new THREE.BufferAttribute(ar.t, 1)); ag.setAttribute('aS', new THREE.BufferAttribute(ar.s, 1));
  const arcM = new THREE.ShaderMaterial({ vertexShader: G.arcVert, fragmentShader: G.arcFrag, uniforms: { uT: T, uDraw: U(0), uOp: eOp }, ...add });
  const arcL = new THREE.LineSegments(ag, arcM); arcL.renderOrder = 4; earth.add(globe, air, arcL);

  const composer = new EffectComposer(renderer, new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: small ? 2 : 4 }));
  const bloom = new UnrealBloomPass(new THREE.Vector2(4, 4), 0.34, 0.7, 0.5);
  composer.addPass(new RenderPass(scene, cam)); composer.addPass(bloom); composer.addPass(new OutputPass());

  let w = 1, h = 1, tall = false, dpr = Math.min(devicePixelRatio || 1, small ? 1.5 : 1.75);
  if (small) pg.setDrawRange(0, 14400);
  function resize() {
    w = innerWidth; h = canvas.clientHeight || innerHeight; tall = w / h < 0.85;
    renderer.setPixelRatio(dpr); renderer.setSize(w, h, false); composer.setPixelRatio(dpr); composer.setSize(w, h);
    bloom.resolution.set(w / 2, h / 2); cam.aspect = w / h; aspect.value = w / h; cam.fov = tall ? 60 : w / h < 1.25 ? 50 : 42;
    pm.uniforms.uPx.value = h * dpr;
  }

  const st = new Float64Array(9), ptr = new THREE.Vector2(), soft = new THREE.Vector2(), M = new THREE.Matrix4(), q = new THREE.Quaternion(), eu = new THREE.Euler(), a = new THREE.Vector3(), b = new THREE.Vector3(), ray = new THREE.Raycaster(), plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
  let force = 0, move = 0;

  function pose(p) {
    const f = glassForm(p), ex = explode(p), t = T.value;
    const i0 = Math.min(1, Math.floor(f)), k = f - i0;
    pieces.forEach((o, i) => {
      const m = clamp(k * 1.6 - o.rnd * 0.6), e = m * m * (3 - 2 * m);
      const p0 = i0 ? o.p1 : o.p0, s0 = i0 ? o.s1 : o.s0, p1 = i0 ? o.p2 : o.p1, s1 = i0 ? o.s2 : o.s1;
      const ly = (2 - o.L) * (2.1 + ex * 5.4), on = i0 ? e : 0;
      a.set(p0[0] + (p1[0] - p0[0]) * e, p0[1] + (p1[1] + (i0 ? ly : 0) - p0[1]) * e, p0[2] + (p1[2] - p0[2]) * e);
      a.y += Math.sin(t * 0.3 + o.rnd * 30) * 0.25 * (1 - on); if (on) a.y += Math.sin(t * 0.5 + o.L) * 0.12 * ex;
      b.set(s0[0] + (s1[0] - s0[0]) * e, s0[1] + (s1[1] - s0[1]) * e, s0[2] + (s1[2] - s0[2]) * e);
      const r = i0 ? 0 : 1 - e; eu.set(o.r0[0] * r + (r && t * 0.04), o.r0[1] * r, o.r0[2] * r); q.setFromEuler(eu);
      glass.setMatrixAt(i, M.compose(a, q, b));
    });
    glass.instanceMatrix.needsUpdate = true;
  }

  function render(p, time, dt) {
    T.value = time;
    const damp = still ? 1 : 1 - Math.exp(-dt * 4); soft.lerp(ptr, damp); move *= Math.exp(-dt * 1.4); force += (Math.min(1, move) - force) * damp;
    camera(p, st);
    const calm = 1 - smooth(6.95, 7.15, p) * (1 - smooth(7.7, 8, p)) * 0.7;
    cam.position.set(st[1] + soft.x * 1.3 * calm, st[2] + soft.y * 0.8 * calm + (still ? 0 : Math.sin(time * 0.35) * 0.12), st[3]);
    cam.up.set(Math.sin(st[8]), Math.cos(st[8]), 0); cam.lookAt(st[4], st[5], st[6]);
    if (tall) { a.set(st[1] - st[4], st[2] - st[5], st[3] - st[6]).multiplyScalar(p > 5.96 && p < 6.98 ? 0.28 : 0.1); cam.position.add(a); }
    // Subjects sit beside the text on wide screens and above it on tall ones
    const up = tall ? smooth(0.95, 1.05, p) * (1 - smooth(6.9, 7.05, p)) * 0.17 : 0;
    cam.setViewOffset(w, h, tall ? 0 : -st[7] * w, up * h, w, h); cam.updateProjectionMatrix();

    fogU.value = fog(p); top(p, bg.uniforms.uTop.value); low(p, bg.uniforms.uLow.value); glow(p, bg.uniforms.uGlow.value);
    bg.uniforms.uAt.value.set(st[7] * 2.4 + soft.x * 0.1 + Math.sin(time * 0.07) * 0.2, 0.1 + Math.cos(time * 0.09) * 0.15); bg.uniforms.uRays.value = rays(p);

    const f = form(p), A = Math.min(F.FORMS - 2, Math.floor(f)); shared.uA.value = A; shared.uB.value = A + 1; shared.uMix.value = f - A;
    shared.uStag.value = A === 5 ? 0 : 0.7; shared.uDrift.value = drift(p); shared.uWave.value = wave(p);
    shared.uPtr.value.set(soft.x, soft.y, force * calm); c1(p, shared.uC1.value); c2(p, shared.uC2.value);
    pm.uniforms.uOp.value = pop(p); pm.uniforms.uSquare.value = smooth(2, 2.3, p) * (1 - smooth(3.8, 4.05, p));
    net.material.uniforms.uDraw.value = netDraw(p); net.visible = netDraw(p) > 0.001; mind.material.uniforms.uDraw.value = mindDraw(p); mind.visible = mindDraw(p) > 0.001;

    bloom.strength = 0.34 - 0.24 * smooth(5.1, 5.25, p) * (1 - smooth(5.75, 5.9, p)); net.material.uniforms.uOp.value = p > 5 ? 0.6 : 1;
    const late = p > 5; surf.visible = p < 1.1 || p > 7.7;
    if (surf.visible) {
      surf.position.set(...(late ? EN : [0, 0, 0])); evo.value = late ? smooth(8, 8.6, p) : 0; sOp.value = late ? smooth(7.72, 7.95, p) : 1 - smooth(0.92, 1.08, p);
      sheets[3].material.uniforms.uOp.value = sheets[4].material.uniforms.uOp.value = evo.value; sheets[3].visible = sheets[4].visible = evo.value > 0.01;
      plane.constant = -surf.position.y; ray.setFromCamera(soft, cam);
      if (ray.ray.intersectPlane(plane, a)) hit.value.set(a.x - surf.position.x, a.z - surf.position.z, force);
    }
    gm.uniforms.uOp.value = glassOp(p) * (1 - 0.35 * smooth(2.9, 3.1, p)); glass.visible = glassOp(p) > 0.002; if (glass.visible) pose(p);
    const cOp = smooth(2.3, 2.45, p) * (1 - smooth(2.84, 2.98, p)); codes.forEach((m, i) => { m.visible = cOp > 0.01; m.material.opacity = cOp * 0.5; });

    objs.forEach((o, i) => {
      const c = B(5, i + 1, 0), n = 1 / BEATS[5], k = (p - c) / n + 0.45, op = smooth(0.02, 0.4, k) * (1 - smooth(1.05, 1.28, k));
      o.visible = op > 0.003; if (!o.visible) return;
      const rise = smooth(0, 0.5, k), s = tall ? 0.8 : 1; o.position.y = C.hall[1] - (1 - rise) * 5; o.position.z = productZ(i) - (1 - rise) * 22; o.scale.setScalar(s * (0.7 + 0.3 * rise));
      o.update(clamp((k - 0.1) / 0.95), time, op); o.rotation.y += soft.x * 0.1; o.rotation.x -= soft.y * 0.06;
    });

    eOp.value = smooth(5.93, 6.06, p) * (1 - smooth(6.95, 7.1, p)); earth.visible = eOp.value > 0.002;
    const rot = 0.8 + (p - 6) * 0.5 + time * 0.012; shared.uRot.value = rot; arcL.rotation.y = rot; arcM.uniforms.uDraw.value = smooth(6.1, 6.62, p);
    composer.render();
  }

  // Screen positions of the five layers, for their HTML labels
  function layers(p) {
    const ex = explode(p); return [0, 1, 2, 3, 4].map(L => {
      a.set(tall ? 6 : 12, C.arch[1] + (2 - L) * (2.1 + ex * 5.4), C.arch[2] + (tall ? 12 : -8)).project(cam); return [(a.x * 0.5 + 0.5) * w, (0.5 - a.y * 0.5) * h];
    });
  }
  resize();
  return {
    render, resize, layers, explode,
    paint: lang => objs.forEach(o => o.paint(lang)),
    pointer(x, y) { move = Math.min(1.4, move + Math.hypot(x - ptr.x, y - ptr.y) * 3); ptr.set(x, y); },
    // Called when frames run slow: first fewer pixels, then no bloom
    lighten() { if (dpr > 1) { dpr = Math.max(1, dpr - 0.25); resize(); return true; } if (bloom.enabled) { bloom.enabled = false; return true; } if (dpr > 0.7) { dpr = 0.7; resize(); return true; } return false; },
  };
}
