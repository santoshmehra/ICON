// ICON Capital — 3D scenes (Dec 2026)
import { THREE, TAU, C, PALETTE, rng, createStage, glowSprite, makePoints, lerp, clamp01, smooth, RENDER_MODE, STUDIO, LIGHT, STAGE_BG, studioRoom, castAll, LOOK, fineLine, lineInk, lineAccent } from './engine.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import LAND from './land_dots.json';
// crisp boxes: small chamfer for the glass finish, true edges for the line finish
const sharpBox = (w, h, d, r = 0.022) => LOOK === 'line' ? new THREE.BoxGeometry(w, h, d) : new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 4, h / 4, d / 4));
const role = (o, r) => { o.userData.role = r; return o; };
const LINE = LOOK === 'line';
// a small violet marker that travels along a flow line
const marker = (r = 0.07) => role(new THREE.Mesh(new THREE.SphereGeometry(r, 16, 12), new THREE.MeshStandardMaterial({ color: C.violet })), 'accent');

const frac = x => x - Math.floor(x);
const V = (x, y, z) => new THREE.Vector3(x, y, z);

function visible(camera, dist) {
  const vh = 2 * Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2) * dist;
  return { vh, vw: vh * camera.aspect };
}
function setPR(st, ...objs) { const pr = st.renderer.getPixelRatio(); objs.forEach(o => { if (o.material.uniforms) o.material.uniforms.uPR.value = pr; }); }

// background star dust, gently twinkling (periodic in P so videos loop)
function dust(st, n, seed, { r0 = 6, r1 = 20, flatten = 0.55, size = 3, z0 = -6 } = {}) {
  const pts = makePoints(n, { size });
  const R = rng(seed);
  const g = pts.geometry, pos = g.attributes.position.array, col = g.attributes.color.array, sz = g.attributes.aSize.array;
  const base = new Float32Array(n), ph = new Float32Array(n), k = new Uint8Array(n);
  for (let i = 0; i < n; i++) {
    const th = R() * TAU, u = R() * 2 - 1, rad = lerp(r0, r1, Math.pow(R(), 0.8)), s = Math.sqrt(1 - u * u);
    pos[i * 3] = Math.cos(th) * s * rad; pos[i * 3 + 1] = u * rad * flatten; pos[i * 3 + 2] = Math.min(3, Math.sin(th) * s * rad * 0.6 + z0);
    const c = PALETTE[Math.floor(R() * PALETTE.length)]; col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b;
    sz[i] = lerp(0.45, 2.1, Math.pow(R(), 2.4)); base[i] = lerp(0.2, 0.85, R()); ph[i] = R() * TAU; k[i] = 1 + Math.floor(R() * 3);
  }
  setPR(st, pts);
  pts.userData.tick = (t, P) => {
    const a = g.attributes.aAlpha.array;
    for (let i = 0; i < n; i++) a[i] = base[i] * (0.5 + 0.5 * Math.sin(TAU * t / P * k[i] + ph[i]));
    g.attributes.aAlpha.needsUpdate = true;
  };
  return pts;
}

function additiveLines(nVerts, segments = true) {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(nVerts * 3), 3));
  g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(nVerts * 3), 3));
  const m = new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false });
  const l = segments ? new THREE.LineSegments(g, m) : new THREE.Line(g, m);
  l.frustumCulled = false;
  return l;
}

/* =========================================================
   1. ICON mark — glass layers of the logomark (home hero)
   ========================================================= */
export function iconScene(container) {
  const st = createStage(container, { env: true, fov: 30, cam: [0, 0, 12], bloomStrength: 0.4, bloomRadius: 0.45, bloomThreshold: 0.7, exposure: 0.95, tone: 'neutral' });
  if (!st) return null;
  const { scene, camera } = st;
  const P = 12;

  // logomark geometry, traced from icon-logo.png (567 px square, y down)
  const X = x => (x - 283.5) / 283.5, Y = y => -(y - 283.5) / 283.5;
  const rr = (l, r, t, b, { tl = 0, tr = 0, br = 0, bl = 0 }) => {
    const s = new THREE.Shape();
    s.moveTo(l + tl, t); s.lineTo(r - tr, t);
    if (tr) s.absarc(r - tr, t - tr, tr, Math.PI / 2, 0, true);
    s.lineTo(r, b + br);
    if (br) s.absarc(r - br, b + br, br, 0, -Math.PI / 2, true);
    s.lineTo(l + bl, b);
    if (bl) s.absarc(l + bl, b + bl, bl, -Math.PI / 2, -Math.PI, true);
    s.lineTo(l, t - tl);
    if (tl) s.absarc(l + tl, t - tl, tl, Math.PI, Math.PI / 2, true);
    return s;
  };
  const tail = new THREE.Shape();
  tail.moveTo(X(40), Y(246)); tail.lineTo(X(286), Y(289)); tail.lineTo(X(286), Y(470)); tail.lineTo(X(312), Y(522)); tail.closePath();

  const holder = new THREE.Group(); scene.add(holder);
  const mark = new THREE.Group(); holder.add(mark);
  // The mark is one rigid object: every colour region is cut from the same slab, front faces flush,
  // so it turns and floats as a single piece and the logo drawing never changes.
  const layers = [
    { shape: rr(X(140), X(567), Y(0), Y(430), { tl: 0.12, tr: 0.494, br: 0.14, bl: 0.12 }), color: C.violet, order: 0 },
    { shape: tail, color: C.sky, order: 1 },
    { shape: rr(X(0), X(285), Y(0), Y(290), { tl: 0.511, tr: 0.494, br: 0.02, bl: 0.511 }), color: C.cyan, order: 2 },
    { shape: rr(X(282), X(567), Y(283), Y(567), { tl: 0.02, tr: 0.494, br: 0.494, bl: 0.494 }), color: C.magenta, order: 2 },
  ];
  const DEPTH = 0.26;
  for (const L of layers) {
    // lower layers sit a hair behind the ones drawn over them, so no side wall shows through a face
    const recess = (2 - L.order) * 0.006;
    const g = new THREE.ExtrudeGeometry(L.shape, { depth: DEPTH - recess, bevelEnabled: false, curveSegments: 72 });
    g.translate(0, 0, -DEPTH / 2); g.computeVertexNormals();
    const m = new THREE.MeshPhysicalMaterial({
      color: L.color, roughness: 0.16, metalness: 0.0, clearcoat: 1, clearcoatRoughness: 0.05,
      iridescence: 0.35, iridescenceIOR: 1.3, emissive: L.color, emissiveIntensity: 0.06, envMapIntensity: 0.7,
    });
    L.mesh = new THREE.Mesh(g, m); L.mesh.renderOrder = L.order; mark.add(L.mesh);
  }

  let room = null;
  if (STUDIO) { room = studioRoom(scene, { y: -2, light: [3, 9, 6], span: 6 }); camera.position.set(0, 1.4, 12); camera.lookAt(0, 0, 0); }
  scene.add(new THREE.AmbientLight(0xffffff, STUDIO ? 0.05 : 0.12));
  const key = new THREE.DirectionalLight(0xffffff, STUDIO ? 0.35 : 0.9); key.position.set(3, 5, 7); scene.add(key);
  const rimC = new THREE.PointLight(C.cyan, 9, 30); rimC.position.set(-5, 2.5, 3); scene.add(rimC);
  const rimM = new THREE.PointLight(C.magenta, 9, 30); rimM.position.set(5, -2.5, 3); scene.add(rimM);

  // soft halos behind the mark
  const halo1 = glowSprite(C.violet, 8, 0.2); halo1.position.set(0.3, 0.2, -2.5); holder.add(halo1);
  const halo2 = glowSprite(C.cyan, 4.5, 0.1); halo2.position.set(-1.2, 0.9, -2); holder.add(halo2);
  const halo3 = glowSprite(C.magenta, 4.5, 0.1); halo3.position.set(1.3, -1.0, -2); holder.add(halo3);

  // orbit rings with comet heads
  const rings = [];
  [[1.7, 1.05, 0.25, 1, C.cyan], [2.05, 1.3, -0.4, -1, C.violetSoft], [2.45, 1.5, 0.6, 1, C.magenta]].forEach(([R, rx, ry, dir, col]) => {
    const n = 300, pts = makePoints(n, { size: 2.6 });
    const g = pts.geometry, pos = g.attributes.position.array, c = g.attributes.color.array, a = g.attributes.aAlpha.array, s = g.attributes.aSize.array;
    for (let i = 0; i < n; i++) {
      const th = (i / n) * TAU * dir, f = i / n;
      pos[i * 3] = Math.cos(th) * R; pos[i * 3 + 1] = Math.sin(th) * R; pos[i * 3 + 2] = 0;
      c[i * 3] = col.r; c[i * 3 + 1] = col.g; c[i * 3 + 2] = col.b;
      a[i] = 0.05 + 0.9 * Math.pow(f, 3); s[i] = 0.5 + 2.2 * Math.pow(f, 10);
    }
    setPR(st, pts);
    const tilt = new THREE.Group(); tilt.rotation.set(rx, ry, 0); tilt.add(pts); holder.add(tilt);
    rings.push({ pts, dir });
  });

  // rising light streaks — capital moving up
  const NS = 56, streaks = additiveLines(NS * 2); scene.add(streaks);
  const R = rng(7), sd = [];
  for (let i = 0; i < NS; i++) sd.push({ x: lerp(-11, 11, R()), z: lerp(-10, -3, R()), len: lerp(0.5, 1.9, R()), ph: R(), k: 1 + Math.floor(R() * 2), c: PALETTE[Math.floor(R() * 3)] });

  const stars = dust(st, st.small ? 900 : 1700, 3, { r0: 5, r1: 22, size: 3.2 }); scene.add(stars);
  if (STUDIO) { stars.visible = streaks.visible = false; rings.forEach(r => { r.pts.parent.visible = false; }); halo1.visible = halo2.visible = halo3.visible = false; castAll(mark); }

  let base = { x: 0, y: 0 };
  const place = () => {
    const { vw, vh } = visible(camera, camera.position.z);
    if (st.aspect > 1.1) { base = { x: vw * 0.235, y: -vh * 0.01 }; holder.scale.setScalar(Math.min(1.3, vh * 0.185)); }
    else { base = { x: 0, y: vh * 0.262 }; holder.scale.setScalar(Math.min(0.74, vw * 0.19)); }
    if (room) { room.floor.position.set(base.x, base.y - holder.scale.x * 1.75, 0); room.sun.target.position.set(base.x, base.y, 0); room.sun.position.set(base.x + 3, base.y + 9, 6); }
  };
  st.onResize.push(place); place();

  st.add((t) => {
    const s1 = Math.sin(TAU * t / P), c1 = Math.cos(TAU * t / P), s2 = Math.sin(TAU * t / P * 2);
    const hp = smooth(st.heroProgress * 1.5);
    // whole-logo motion only: a gentle turn and float, never separating the parts
    mark.rotation.y = -0.22 + 0.2 * s1 + st.pointer.sx * 0.18 + hp * 0.25;
    mark.rotation.x = 0.06 * s2 - st.pointer.sy * 0.1;
    holder.position.set(base.x, base.y + 0.09 * Math.sin(TAU * t / P + 1) + hp * 0.6, 0);
    rings.forEach((r, i) => { r.pts.rotation.z = r.dir * TAU * t / P * (i === 1 ? 2 : 1); });
    stars.userData.tick(t, P); stars.rotation.y = 0.1 * s1;
    const pa = streaks.geometry.attributes.position.array, ca = streaks.geometry.attributes.color.array;
    sd.forEach((d, i) => {
      const f = frac(d.ph + (t / P) * d.k), y = f * 16 - 8, a = Math.sin(Math.PI * f) * 0.5;
      pa.set([d.x, y, d.z, d.x, y + d.len, d.z], i * 6);
      ca.set([0, 0, 0, d.c.r * a, d.c.g * a, d.c.b * a], i * 6);
    });
    streaks.geometry.attributes.position.needsUpdate = true; streaks.geometry.attributes.color.needsUpdate = true;
  });
  return st;
}

/* =========================================================
   2. Journey — readiness → filing → listing (home pin, IPO hero)
   ========================================================= */
export function journeyScene(container) {
  if (STUDIO) return journeySteps(container);
  const st = createStage(container, { fov: 34, cam: [0, 0.4, 11], bloomStrength: 0.85, bloomRadius: 0.6, bloomThreshold: 0.08 });
  if (!st) return null;
  const { scene, camera } = st;
  const P = 10;
  const world = new THREE.Group(); scene.add(world);
  const curve = new THREE.CatmullRomCurve3([V(-5.3, -2.3, 1.2), V(-3.1, -1.6, 0.4), V(-1.0, -0.7, -0.6), V(1.0, 0.3, -0.4), V(2.9, 1.3, -1.0), V(5.0, 2.5, -1.8)], false, 'catmullrom', 0.5);
  const grad = u => (u < 0.5 ? C.cyan.clone().lerp(C.violetSoft, u * 2) : C.violetSoft.clone().lerp(C.magenta, (u - 0.5) * 2));

  const TS = 420, RS = 8;
  const tubeG = new THREE.TubeGeometry(curve, TS, 0.024, RS, false);
  const tc = new Float32Array(tubeG.attributes.position.count * 3);
  for (let i = 0; i < tubeG.attributes.position.count; i++) { const c = grad(Math.floor(i / (RS + 1)) / TS).multiplyScalar(1.6); tc.set([c.r, c.g, c.b], i * 3); }
  tubeG.setAttribute('color', new THREE.BufferAttribute(tc, 3));
  world.add(new THREE.Mesh(tubeG, new THREE.MeshBasicMaterial({ vertexColors: true })));
  const haloG = new THREE.TubeGeometry(curve, 200, 0.1, 10, false);
  world.add(new THREE.Mesh(haloG, new THREE.MeshBasicMaterial({ color: C.violet, transparent: true, opacity: 0.12, blending: THREE.AdditiveBlending, depthWrite: false })));

  // floor of dots
  const FX = 52, FZ = 26, floor = makePoints(FX * FZ, { size: 2.4 });
  { const g = floor.geometry, p = g.attributes.position.array, c = g.attributes.color.array, a = g.attributes.aAlpha.array;
    let k = 0;
    for (let ix = 0; ix < FX; ix++) for (let iz = 0; iz < FZ; iz++) {
      const x = (ix - FX / 2) * 0.5, z = -9 + iz * 0.5;
      p.set([x, -3.2, z], k * 3); const cc = C.violetSoft; c.set([cc.r, cc.g, cc.b], k * 3);
      a[k] = 0.32 * Math.max(0, 1 - Math.hypot(x / 13, (z + 3) / 8)); k++;
    } }
  setPR(st, floor); world.add(floor);

  // stations
  const us = [0.13, 0.5, 0.87], cols = [C.cyan, C.violetSoft, C.magenta], names = ['Readiness', 'Filing', 'Listing'];
  const stations = us.map((u, i) => {
    const p = curve.getPointAt(u), g = new THREE.Group(); g.position.copy(p); world.add(g);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.02, 16, 120), new THREE.MeshBasicMaterial({ color: cols[i].clone().multiplyScalar(1.6) }));
    g.add(ring);
    const ring2 = new THREE.Mesh(new THREE.TorusGeometry(0.52, 0.006, 8, 120), new THREE.MeshBasicMaterial({ color: cols[i], transparent: true, opacity: 0.5 }));
    g.add(ring2);
    const glow = glowSprite(cols[i], 1.8, 0.7); g.add(glow);
    const h = p.y + 3.2;
    const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, h, 6), new THREE.MeshBasicMaterial({ color: cols[i], transparent: true, opacity: 0.35 }));
    pillar.position.y = -h / 2; g.add(pillar);
    const foot = glowSprite(cols[i], 0.9, 0.5); foot.position.y = -h; g.add(foot);
    return { g, ring, ring2, glow, u };
  });
  const labels = st.labels(stations.map((s, i) => ({ obj: s.g, pos: V(0, 0.78, 0), html: `<span>0${i + 1}</span>${names[i]}`, className: 'lbl-station' })));

  // particles flowing along the path
  const NF = 190, flow = makePoints(NF, { size: 2.4 });
  const fr = rng(11), fph = Array.from({ length: NF }, () => [fr(), fr() * 0.18 - 0.09, fr() * 0.18 - 0.09, 0.5 + fr() * 1.6]);
  setPR(st, flow); world.add(flow);
  const comet = new THREE.Group(); world.add(comet);
  comet.add(glowSprite(new THREE.Color('#ffffff'), 1.1, 0.95)); comet.add(glowSprite(C.cyan, 2.6, 0.5));
  comet.add(new THREE.Mesh(new THREE.SphereGeometry(0.07, 16, 16), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.2, 2.2, 2.4) })));

  const stars = dust(st, st.small ? 500 : 900, 5, { r0: 8, r1: 24, size: 3 }); scene.add(stars);

  const place = () => { const { vw, vh } = visible(camera, 11); if (st.aspect > 1.1) { const s = Math.min(1, (vw * 0.6) / 10.6); world.scale.setScalar(s); world.position.set(vw * 0.2, 0, 0); } else { world.scale.setScalar(Math.min(0.9, (vw * 1.05) / 10.6)); world.position.set(0, vh * 0.3, 0); } };
  st.onResize.push(place); place();

  st.add((t) => {
    const scrollMode = container._progress != null && !RENDER_MODE;
    const uc = scrollMode ? lerp(0.03, 0.97, container._progress) : frac(t / P);
    const pc = curve.getPointAt(uc);
    comet.position.copy(pc);
    const ca = smooth(uc / 0.04) * smooth((1 - uc) / 0.04);
    comet.scale.setScalar(0.4 + 0.6 * ca);
    stations.forEach((s, i) => {
      const act = smooth(1 - Math.abs(uc - s.u) / 0.13), passed = uc > s.u ? 1 : 0;
      const k = 1 + act * 0.45;
      s.ring.scale.setScalar(k); s.ring2.scale.setScalar(1 + act * 0.9 + 0.08 * Math.sin(TAU * t / P * 3 + i));
      s.ring2.material.opacity = 0.25 + 0.5 * act;
      s.glow.material.opacity = 0.35 + 0.55 * Math.max(act, passed * 0.4);
      s.glow.scale.setScalar(1.6 + act * 1.6);
      s.g.quaternion.copy(camera.quaternion);
      labels.items[i].alpha = 0.55 + 0.45 * Math.max(act, passed * 0.6);
      labels.items[i].el.classList.toggle('on', act > 0.35);
    });
    const g = flow.geometry, p = g.attributes.position.array, c = g.attributes.color.array, a = g.attributes.aAlpha.array, sz = g.attributes.aSize.array;
    for (let i = 0; i < NF; i++) {
      const [ph, ox, oy, s] = fph[i], u = frac(ph + t / P), q = curve.getPointAt(u), col = grad(u);
      p.set([q.x + ox, q.y + oy, q.z], i * 3); c.set([col.r, col.g, col.b], i * 3);
      a[i] = 0.25 + 0.6 * Math.pow(Math.sin(Math.PI * u), 0.6); sz[i] = s;
    }
    g.attributes.position.needsUpdate = g.attributes.color.needsUpdate = g.attributes.aAlpha.needsUpdate = g.attributes.aSize.needsUpdate = true;
    stars.userData.tick(t, P);
    if (scrollMode) {
      camera.position.set(lerp(-0.35, 0.25, uc) + st.pointer.sx * 0.4, 0.5 + lerp(-0.3, 0.45, uc) + st.pointer.sy * 0.3, lerp(11, 10.4, uc));
      camera.lookAt(lerp(-0.3, 0.2, uc), lerp(-0.45, 0.45, uc), -0.6);
    } else {
      camera.position.set(0.9 * Math.sin(TAU * t / P) + st.pointer.sx * 0.5, 0.45 + 0.25 * Math.cos(TAU * t / P) + st.pointer.sy * 0.3, 11);
      camera.lookAt(0, 0, -0.6);
    }
  });
  return st;
}

/* =========================================================
   3. Fund orbit — ICON Capital Trust (home)
   ========================================================= */
export function orbitScene(container) {
  const st = createStage(container, { env: true, fov: 32, cam: [0, 1.4, 10.5], bloomStrength: 0.75, bloomThreshold: 0.15, bg: '#0b0716' });
  if (!st) return null;
  const { scene, camera } = st; camera.lookAt(0, 0, 0);
  const P = 20;
  const root = new THREE.Group(); scene.add(root);
  const core = new THREE.Mesh(new THREE.SphereGeometry(0.56, 64, 64), new THREE.MeshPhysicalMaterial({ color: C.violet, emissive: C.magenta, emissiveIntensity: 0.35, roughness: 0.15, clearcoat: 1, iridescence: 0.6 }));
  root.add(core);
  const wire = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.IcosahedronGeometry(0.98, 1)), new THREE.LineBasicMaterial({ color: C.violetSoft, transparent: true, opacity: 0.55 }));
  root.add(wire);
  root.add(glowSprite(C.violet, 5, 0.55)); root.add(glowSprite(C.magenta, 2.4, 0.4));
  scene.add(new THREE.AmbientLight(0xffffff, 0.4));
  const kl = new THREE.DirectionalLight(0xffffff, 1.4); kl.position.set(3, 4, 5); scene.add(kl);

  const orbits = [
    { r: 1.75, tilt: [1.25, 0, 0.25], n: 3, dir: 1, col: C.cyan },
    { r: 2.4, tilt: [1.05, 0.5, -0.35], n: 4, dir: -1, col: C.magenta },
    { r: 3.05, tilt: [1.4, -0.45, 0.45], n: 5, dir: 1, col: C.gold },
  ].map((o, oi) => {
    const g = new THREE.Group(); g.rotation.set(...o.tilt); root.add(g);
    const pts = []; for (let i = 0; i <= 180; i++) { const th = i / 180 * TAU; pts.push(V(Math.cos(th) * o.r, Math.sin(th) * o.r, 0)); }
    g.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: o.col, transparent: true, opacity: 0.22 })));
    o.nodes = Array.from({ length: o.n }, (_, i) => {
      const m = new THREE.Group();
      m.add(new THREE.Mesh(new THREE.SphereGeometry(0.075 + 0.02 * (i % 2), 20, 20), new THREE.MeshBasicMaterial({ color: o.col.clone().multiplyScalar(1.5) })));
      m.add(glowSprite(o.col, 0.75, 0.8)); g.add(m);
      return { m, ph: (i / o.n) * TAU + oi };
    });
    o.g = g; return o;
  });
  const total = orbits.reduce((s, o) => s + o.n, 0), links = additiveLines(total * 2); root.add(links);
  const stars = dust(st, 500, 9, { r0: 7, r1: 18, size: 2.6 }); scene.add(stars);
  const wp = new THREE.Vector3(), inv = new THREE.Matrix4();
  st.add((t) => {
    root.rotation.y = 0.35 * Math.sin(TAU * t / P) + st.pointer.sx * 0.35;
    root.rotation.x = 0.12 * Math.sin(TAU * t / P * 2) - st.pointer.sy * 0.2;
    wire.rotation.y = TAU * t / P; wire.rotation.x = TAU * t / P;
    const la = links.geometry.attributes.position.array, lc = links.geometry.attributes.color.array; let k = 0;
    root.updateMatrixWorld(); inv.copy(root.matrixWorld).invert();
    for (const o of orbits) for (const nd of o.nodes) {
      const th = nd.ph + o.dir * TAU * t / P; nd.m.position.set(Math.cos(th) * o.r, Math.sin(th) * o.r, 0);
      nd.m.getWorldPosition(wp); wp.applyMatrix4(inv);
      la.set([0, 0, 0, wp.x, wp.y, wp.z], k * 6);
      lc.set([o.col.r * 0.5, o.col.g * 0.5, o.col.b * 0.5, o.col.r * 0.08, o.col.g * 0.08, o.col.b * 0.08], k * 6); k++;
    }
    links.geometry.attributes.position.needsUpdate = links.geometry.attributes.color.needsUpdate = true;
    stars.userData.tick(t, P);
  });
  return st;
}

/* =========================================================
   4. Conductor — seven IPO intermediaries around the company
   ========================================================= */
export function conductorScene(container) {
  if (STUDIO) return roundTable(container);
  const st = createStage(container, { env: true, fov: 34, cam: [0, 2.6, 9.6], bloomStrength: 0.7, bloomThreshold: 0.15, bg: '#0b0716' });
  if (!st) return null;
  const { scene, camera } = st; camera.lookAt(0, -0.15, 0);
  const items = [...document.querySelectorAll('[data-acc-group] .acc-item')];
  const names = items.map(el => el.dataset.short || el.querySelector('.acc-title')?.textContent || '');
  const N = names.length || 7;
  const root = new THREE.Group(); root.rotation.x = 0.08; scene.add(root);
  const core = new THREE.Mesh(new THREE.SphereGeometry(0.5, 64, 64), new THREE.MeshPhysicalMaterial({ color: C.magenta, emissive: C.violet, emissiveIntensity: 0.35, roughness: 0.12, clearcoat: 1, iridescence: 0.7 }));
  root.add(core); root.add(glowSprite(C.violet, 4.2, 0.55));
  scene.add(new THREE.AmbientLight(0xffffff, 0.45));
  const kl = new THREE.DirectionalLight(0xffffff, 1.4); kl.position.set(2, 5, 4); scene.add(kl);
  const R = 3.15;
  const ringPts = []; for (let i = 0; i <= 200; i++) { const th = i / 200 * TAU; ringPts.push(V(Math.cos(th) * R, 0, Math.sin(th) * R)); }
  root.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(ringPts), new THREE.LineBasicMaterial({ color: C.violetSoft, transparent: true, opacity: 0.3 })));
  const nodes = Array.from({ length: N }, (_, i) => {
    const col = [C.cyan, C.violetSoft, C.magenta][i % 3];
    const g = new THREE.Group();
    g.add(new THREE.Mesh(new THREE.SphereGeometry(0.13, 24, 24), new THREE.MeshBasicMaterial({ color: col.clone().multiplyScalar(1.5) })));
    const gl = glowSprite(col, 1.1, 0.75); g.add(gl); root.add(g);
    return { g, gl, col };
  });
  const spokes = additiveLines(N * 2); root.add(spokes);
  const pulses = makePoints(N * 3, { size: 3 }); setPR(st, pulses); root.add(pulses);
  const labels = st.labels(names.map((n, i) => ({
    obj: nodes[i].g, pos: V(0, 0.42, 0), html: `<span>0${i + 1}</span>${n}`, className: 'lbl-node',
    onClick: () => window.__openAcc && window.__openAcc(i),
  })));
  const stars = dust(st, 450, 21, { r0: 7, r1: 18, size: 2.6 }); scene.add(stars);
  let ang = 0, speed = 1, target = 1, last = 0, hot = -1;
  container.addEventListener('pointerenter', () => { target = 0.12; });
  container.addEventListener('pointerleave', () => { target = 1; });
  window.__conductorHighlight = i => { hot = i; };
  const wp = new THREE.Vector3();
  const place = () => { const { vw } = visible(camera, 9.6); root.scale.setScalar(Math.min(1, vw / 8.6)); };
  st.onResize.push(place); place();
  st.add((t) => {
    const dt = Math.min(0.05, Math.max(0, t - last)); last = t;
    speed += (target - speed) * 0.05; ang += dt * speed * 0.16;
    const sa = spokes.geometry.attributes.position.array, sc = spokes.geometry.attributes.color.array;
    const pg = pulses.geometry, pp = pg.attributes.position.array, pc = pg.attributes.color.array, pa = pg.attributes.aAlpha.array;
    nodes.forEach((nd, i) => {
      const th = ang + (i / N) * TAU, x = Math.cos(th) * R, z = Math.sin(th) * R;
      nd.g.position.set(x, 0.18 * Math.sin(th * 2 + t), z);
      const isHot = hot === i, k = isHot ? 1.7 : 1;
      nd.g.scale.setScalar(k + 0.06 * Math.sin(t * 2 + i));
      sa.set([0, 0, 0, nd.g.position.x, nd.g.position.y, nd.g.position.z], i * 6);
      const lv = isHot ? 0.9 : 0.35;
      sc.set([nd.col.r * 0.2, nd.col.g * 0.2, nd.col.b * 0.2, nd.col.r * lv, nd.col.g * lv, nd.col.b * lv], i * 6);
      for (let j = 0; j < 3; j++) {
        const u = frac(t * 0.32 + j / 3 + i * 0.11), q = i * 3 + j;
        pp.set([nd.g.position.x * u, nd.g.position.y * u, nd.g.position.z * u], q * 3);
        pc.set([nd.col.r, nd.col.g, nd.col.b], q * 3); pa[q] = Math.sin(Math.PI * u) * 0.9;
      }
      nd.g.getWorldPosition(wp);
      labels.items[i].alpha = 0.38 + 0.62 * smooth((wp.z + R * 0.6) / (R * 1.6));
      labels.items[i].el.classList.toggle('on', isHot);
    });
    spokes.geometry.attributes.position.needsUpdate = spokes.geometry.attributes.color.needsUpdate = true;
    pg.attributes.position.needsUpdate = pg.attributes.color.needsUpdate = pg.attributes.aAlpha.needsUpdate = true;
    root.rotation.z = st.pointer.sx * 0.06; root.rotation.x = 0.08 - st.pointer.sy * 0.06;
    stars.userData.tick(t, 20);
  });
  return st;
}

/* =========================================================
   5. Network — investors ↔ ICON ↔ companies (Private Equity)
   ========================================================= */
export function networkScene(container) {
  const st = createStage(container, { env: true, fov: 32, cam: [0, 0.6, 12], bloomStrength: 0.75, bloomThreshold: 0.12 });
  if (!st) return null;
  const { scene, camera } = st; camera.lookAt(0, 0, 0);
  const P = 12, R = rng(42);
  const holder = new THREE.Group(); scene.add(holder);
  const root = new THREE.Group(); holder.add(root);
  const inSphere = (cx, r) => { let x, y, z; do { x = R() * 2 - 1; y = R() * 2 - 1; z = R() * 2 - 1; } while (x * x + y * y + z * z > 1); return V(cx + x * r, y * r * 0.9, z * r); };
  const inv = Array.from({ length: 26 }, () => inSphere(-2.7, 1.45));
  const com = Array.from({ length: 16 }, () => inSphere(2.7, 1.2));
  const hub = V(0, 0, 0);
  const nodePts = makePoints(inv.length + com.length, { size: 4.2 });
  { const g = nodePts.geometry, p = g.attributes.position.array, c = g.attributes.color.array, s = g.attributes.aSize.array;
    [...inv, ...com].forEach((v, i) => { p.set([v.x, v.y, v.z], i * 3); const col = i < inv.length ? C.cyan : C.magenta; c.set([col.r, col.g, col.b], i * 3); s[i] = 0.8 + R() * 1.4; }); }
  setPR(st, nodePts); root.add(nodePts);
  [...inv.filter((_, i) => i % 4 === 0).map(v => [v, C.cyan]), ...com.filter((_, i) => i % 3 === 0).map(v => [v, C.magenta])].forEach(([v, c]) => { const s = glowSprite(c, 0.7, 0.55); s.position.copy(v); root.add(s); });
  const hubM = new THREE.Mesh(new THREE.SphereGeometry(0.34, 48, 48), new THREE.MeshPhysicalMaterial({ color: C.violet, emissive: C.violet, emissiveIntensity: 0.5, roughness: 0.1, clearcoat: 1, iridescence: 0.6 }));
  root.add(hubM); root.add(glowSprite(C.violet, 3.6, 0.6));
  scene.add(new THREE.AmbientLight(0xffffff, 0.4)); const kl = new THREE.DirectionalLight(0xffffff, 1.4); kl.position.set(2, 4, 5); scene.add(kl);
  // links: investor → hub → company curves
  const links = [];
  com.forEach((c, ci) => { for (let j = 0; j < 2; j++) { const a = inv[Math.floor(R() * inv.length)]; links.push({ a, c, k: 1 + Math.floor(R() * 2), ph: R(), cp: V(0, (R() - 0.5) * 1.2, (R() - 0.5) * 1.2) }); } });
  const SEG = 36, lines = additiveLines(links.length * SEG * 2); root.add(lines);
  { const p = lines.geometry.attributes.position.array, c = lines.geometry.attributes.color.array; let k = 0;
    links.forEach(L => { L.curve = new THREE.QuadraticBezierCurve3(L.a, L.cp, L.c); const pts = L.curve.getPoints(SEG);
      for (let i = 0; i < SEG; i++) { const u = i / SEG, col = C.cyan.clone().lerp(C.magenta, u).multiplyScalar(0.16 + 0.12 * Math.sin(Math.PI * u));
        const col2 = C.cyan.clone().lerp(C.magenta, (i + 1) / SEG).multiplyScalar(0.16 + 0.12 * Math.sin(Math.PI * (i + 1) / SEG));
        p.set([pts[i].x, pts[i].y, pts[i].z, pts[i + 1].x, pts[i + 1].y, pts[i + 1].z], k * 6); c.set([col.r, col.g, col.b, col2.r, col2.g, col2.b], k * 6); k++; } }); }
  const pulses = makePoints(links.length * 2, { size: 3.2 }); setPR(st, pulses); root.add(pulses);
  const stars = dust(st, st.small ? 500 : 900, 13, { r0: 7, r1: 22, size: 3 }); scene.add(stars);
  const labels = st.labels([
    { obj: root, pos: V(-2.7, 1.95, 0), html: 'PE funds &amp; family offices', className: 'lbl-soft' },
    { obj: root, pos: V(2.7, 1.75, 0), html: 'Founders &amp; growth companies', className: 'lbl-soft' },
    { obj: root, pos: V(0, -0.72, 0), html: 'Amatya · ICON', className: 'lbl-hub' },
  ]);
  let base = 0, baseY = 0;
  const place = () => { const { vw, vh } = visible(camera, 12); if (st.aspect > 1.1) { base = vw * 0.2; baseY = 0; holder.scale.setScalar(Math.min(1.08, vw * 0.07)); } else { base = 0; baseY = vh * 0.27; holder.scale.setScalar(Math.min(0.85, vw / 8.2)); } };
  st.onResize.push(place); place();
  st.add((t) => {
    holder.position.set(base, baseY, 0);
    root.rotation.y = 0.38 * Math.sin(TAU * t / P) + st.pointer.sx * 0.3;
    root.rotation.x = 0.1 * Math.sin(TAU * t / P * 2) - st.pointer.sy * 0.15;
    const g = pulses.geometry, p = g.attributes.position.array, c = g.attributes.color.array, a = g.attributes.aAlpha.array;
    links.forEach((L, i) => { for (let j = 0; j < 2; j++) { const u = frac(L.ph + j * 0.5 + (t / P) * L.k), q = L.curve.getPoint(u), col = C.cyan.clone().lerp(C.magenta, u), n = i * 2 + j;
      p.set([q.x, q.y, q.z], n * 3); c.set([col.r, col.g, col.b], n * 3); a[n] = Math.sin(Math.PI * u) * 0.95; } });
    g.attributes.position.needsUpdate = g.attributes.color.needsUpdate = g.attributes.aAlpha.needsUpdate = true;
    hubM.scale.setScalar(1 + 0.06 * Math.sin(TAU * t / P * 3));
    stars.userData.tick(t, P);
  });
  return st;
}

/* =========================================================
   6. Capital stack — private credit sits between debt and equity
   ========================================================= */
export function stackScene(container) {
  const st = createStage(container, { env: true, fov: 30, cam: [0, 2.2, 12], bloomStrength: 0.45, bloomThreshold: 0.6, tone: 'neutral', exposure: 0.95, bg: '#0b0716', studioBg: STAGE_BG });
  if (!st) return null;
  const { scene, camera } = st; camera.lookAt(0, -0.1, 0);
  const P = 10;
  const holder = new THREE.Group(); scene.add(holder);
  const root = new THREE.Group(); holder.add(root);
  const slabs = [
    { w: 4.4, d: 2.8, col: C.cyan, y: -1.05, name: 'Senior secured debt', emissive: 0.04, op: 1, r: 'stone' },
    { w: 3.8, d: 2.4, col: C.violet, y: 0, name: 'Private credit · mezzanine &amp; structured', emissive: 0.16, op: 1, hot: true, r: 'accent' },
    { w: 3.2, d: 2.0, col: C.cyan, y: 1.05, name: 'Promoter equity · ownership intact', emissive: 0.05, op: 1, r: 'neutral' },
  ].map(s => {
    const m = new THREE.Mesh(sharpBox(s.w, 0.5, s.d, 0.03), new THREE.MeshPhysicalMaterial({
      color: s.col, emissive: s.col, emissiveIntensity: s.emissive, roughness: 0.2, clearcoat: 1, clearcoatRoughness: 0.08, iridescence: 0.35, envMapIntensity: 0.6, transparent: s.op < 1, opacity: s.op }));
    root.add(m); s.m = m; role(m, s.r);
    const edge = new THREE.Mesh(new RoundedBoxGeometry(s.w + 0.06, 0.53, s.d + 0.06, 4, 0.13), new THREE.MeshBasicMaterial({ color: s.col, transparent: true, opacity: s.hot ? 0.22 : 0.1, blending: THREE.AdditiveBlending, side: THREE.BackSide, depthWrite: false }));
    m.add(edge);
    if (s.hot) { const gl = glowSprite(C.magenta, 5, 0.14); gl.position.z = -1.5; m.add(gl); s.glow = gl; }
    return s;
  });
  scene.add(new THREE.AmbientLight(0xffffff, 0.15));
  const kl = new THREE.DirectionalLight(0xffffff, 1.0); kl.position.set(4, 6, 5); scene.add(kl);
  const rl = new THREE.PointLight(C.cyan, 8, 30); rl.position.set(-5, 1, 4); scene.add(rl);
  // stream of capital into the middle layer
  const NF = 170, flow = makePoints(NF, { size: 2.6 }); setPR(st, flow); root.add(flow);
  const stream = new THREE.CatmullRomCurve3([V(-7.5, 2.6, 1.6), V(-5, 1.6, 1.2), V(-3, 0.4, 0.7), V(-1.4, 0.02, 0.3), V(0.6, 0, 0)]);
  const fr = rng(17), fd = Array.from({ length: NF }, () => [fr(), (fr() - 0.5) * 0.35, (fr() - 0.5) * 0.35, fr() < 0.5 ? C.magenta : C.cyan]);
  let beads = null; const bm = new THREE.Matrix4(), bq = new THREE.Quaternion(), bs = new THREE.Vector3(), bp = new THREE.Vector3();
  if (STUDIO) {
    const room = studioRoom(scene, { y: -1.75, span: 7, light: [3, 10, 6] }); holder.add(room.floor);
    slabs.forEach(sl => { sl.m.children.forEach(ch => { ch.visible = false; }); });
    flow.visible = false;
    beads = new THREE.InstancedMesh(new THREE.SphereGeometry(0.05, 12, 10), new THREE.MeshStandardMaterial({ color: C.magenta, roughness: 0.35 }), 120); root.add(beads);
    castAll(root); beads.castShadow = false;
  }
  let sLine = null, sMk = [];
  if (LINE) { if (beads) beads.visible = false; sLine = fineLine(st, stream.getPoints(90), lineAccent(st.light), { dashed: true, dash: 0.12, gap: 0.1 }); root.add(sLine);
    sMk = [0, 1].map(() => { const m = marker(0.08); root.add(m); return m; }); }
  const labels = st.labels(slabs.map(s => ({ obj: s.m, pos: V(s.w / 2 + 0.55, 0, 0), html: s.name, className: 'lbl-slab' + (s.hot ? ' on' : ''), anchor: 'left', offset: [26, 0] })));
  const stars = dust(st, st.small ? 500 : 800, 23, { r0: 8, r1: 22, size: 3 }); scene.add(stars); if (STUDIO) stars.visible = false;
  let base = 0, baseY = 0;
  const place = () => { const { vw, vh } = visible(camera, 12); if (st.aspect > 1.1) { base = -vw * 0.1; baseY = -vh * 0.02; holder.scale.setScalar(Math.min(1, vh / 4.9)); } else { base = -vw * 0.17; baseY = 0; holder.scale.setScalar(Math.min(0.8, vw / 7.4)); } };
  st.onResize.push(place); place();
  st.add((t) => {
    holder.position.set(base, baseY, 0);
    const sep = 0.12 + 0.22 * (0.5 - 0.5 * Math.cos(TAU * t / P));
    slabs[0].m.position.y = -1.0 - sep; slabs[1].m.position.y = 0; slabs[2].m.position.y = 1.0 + sep;
    if (slabs[1].glow) slabs[1].glow.material.opacity = 0.12 + 0.06 * Math.sin(TAU * t / P * 2);
    root.rotation.y = -0.62 + 0.22 * Math.sin(TAU * t / P) + st.pointer.sx * 0.3;
    root.rotation.x = 0.28 - st.pointer.sy * 0.12;
    const g = flow.geometry, p = g.attributes.position.array, c = g.attributes.color.array, a = g.attributes.aAlpha.array;
    for (let i = 0; i < NF; i++) { const [ph, oy, oz, col] = fd[i], u = frac(ph + t / P), q = stream.getPoint(u);
      p.set([q.x, q.y + oy * (1 - u), q.z + oz * (1 - u)], i * 3); c.set([col.r, col.g, col.b], i * 3); a[i] = smooth(u / 0.15) * smooth((1 - u) / 0.12) * 0.9;
      if (beads && i < 120) { bp.set(q.x, q.y + oy * (1 - u), q.z + oz * (1 - u)); bs.setScalar(Math.max(0.0001, a[i])); bm.compose(bp, bq, bs); beads.setMatrixAt(i, bm); } }
    if (beads) beads.instanceMatrix.needsUpdate = true;
    if (sLine) { sLine.material.dashOffset = -t * 0.6; sMk.forEach((m, j) => { const u = frac(t / 3.2 + j / 2); m.position.copy(stream.getPoint(u)); m.scale.setScalar(Math.max(0.001, Math.min(1, smooth(u / 0.15) * smooth((1 - u) / 0.12) * 1.2))); }); }
    g.attributes.position.needsUpdate = g.attributes.color.needsUpdate = g.attributes.aAlpha.needsUpdate = true;
    stars.userData.tick(t, P);
  });
  return st;
}

/* =========================================================
   7. Funnel — 200+ tracked → 8–10 co-investments (ICON Capital)
   ========================================================= */
export function funnelScene(container) {
  if (STUDIO) return funnelStudio(container);
  const st = createStage(container, { fov: 32, cam: [0, 2.4, 12], bloomStrength: 0.8, bloomThreshold: 0.1 });
  if (!st) return null;
  const { scene, camera } = st; camera.lookAt(0, -0.1, 0);
  const P = 12;
  const holder = new THREE.Group(); scene.add(holder);
  const root = new THREE.Group(); holder.add(root);
  const lv = [
    { y: 2.0, r: 2.45, col: C.violetSoft, txt: '<b>200+</b> companies tracked' },
    { y: 0.75, r: 1.7, col: C.cyan, txt: '<b>30–40</b> pass the readiness filter' },
    { y: -0.5, r: 1.08, col: C.magenta, txt: '<b>15–20</b> institutionally validated' },
    { y: -1.75, r: 0.56, col: C.gold, txt: '<b>8–10</b> co-investments' },
  ];
  const profile = y => { if (y >= lv[0].y) return lv[0].r + (y - lv[0].y) * 0.5; for (let i = 0; i < 3; i++) if (y >= lv[i + 1].y) return lerp(lv[i + 1].r, lv[i].r, (y - lv[i + 1].y) / (lv[i].y - lv[i + 1].y)); return Math.max(0.12, lv[3].r + (y - lv[3].y) * 0.4); };
  lv.forEach(l => {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(l.r, 0.014, 12, 160), new THREE.MeshBasicMaterial({ color: l.col.clone().multiplyScalar(1.5) }));
    ring.rotation.x = Math.PI / 2; ring.position.y = l.y; root.add(ring); l.ring = ring;
  });
  const lathePts = []; for (let y = -2.7; y <= 2.6; y += 0.1) lathePts.push(new THREE.Vector2(profile(y), y));
  const lathe = new THREE.Mesh(new THREE.LatheGeometry(lathePts, 48), new THREE.MeshBasicMaterial({ color: C.violet, wireframe: true, transparent: true, opacity: 0.07, blending: THREE.AdditiveBlending, depthWrite: false }));
  root.add(lathe);
  const goldCore = new THREE.Group(); goldCore.position.y = -2.75; root.add(goldCore);
  goldCore.add(glowSprite(C.gold, 2.2, 0.9)); goldCore.add(glowSprite(new THREE.Color('#fff3d6'), 0.7, 1));
  const N = 260, parts = makePoints(N, { size: 3 }); setPR(st, parts); root.add(parts);
  const R = rng(5), pd = Array.from({ length: N }, (_, i) => ({ s0: frac(i * 0.6180339887), ph: R() * TAU, rf: 0.7 + R() * 0.3, surv: i < 10 ? 4 : i < 20 ? 3 : i < 40 ? 2 : 1, sz: 0.7 + R() * 1.1 }));
  const labels = st.labels(lv.map(l => ({ obj: root, pos: V(l.r + 0.08, l.y, 0), html: l.txt, className: 'lbl-funnel', anchor: 'left', offset: [16, 0] })));
  labels.items.forEach(it => { it.el.style.textAlign = 'left'; });
  const stars = dust(st, st.small ? 500 : 800, 31, { r0: 8, r1: 22, size: 3 }); scene.add(stars);
  let base = 0, baseY = 0;
  const place = () => { const { vw, vh } = visible(camera, 12); if (st.aspect > 1.1) { base = vw * 0.21; baseY = -0.15; holder.scale.setScalar(Math.min(0.78, vw * 0.055)); } else { base = -vw * 0.2; baseY = vh * 0.25; holder.scale.setScalar(Math.min(0.85, vw / 8.6)); } };
  st.onResize.push(place); place();
  st.add((t) => {
    holder.position.set(base, baseY, 0);
    root.rotation.y = 0.0; lathe.rotation.y = TAU * t / P / 4;
    root.rotation.x = 0.06 - st.pointer.sy * 0.08; root.rotation.z = st.pointer.sx * 0.04;
    const g = parts.geometry, p = g.attributes.position.array, c = g.attributes.color.array, a = g.attributes.aAlpha.array, sz = g.attributes.aSize.array;
    for (let i = 0; i < N; i++) {
      const d = pd[i], s = frac(d.s0 + t / P), y = lerp(2.9, -2.75, s), r = profile(y) * d.rf * (d.surv === 4 && y < lv[3].y ? smooth((y + 2.75) / 1.0) : 1);
      const th = d.ph + s * TAU * 1.4;
      p.set([Math.cos(th) * r, y, Math.sin(th) * r], i * 3);
      const dieY = d.surv >= 4 ? -99 : lv[d.surv].y;
      let al = smooth((2.9 - y) / 0.4);
      if (y < dieY + 0.35) al *= smooth((y - dieY + 0.25) / 0.6);
      a[i] = al * (d.surv >= 3 ? 1 : 0.75);
      const col = d.surv === 4 && y < lv[2].y ? C.gold : (y > lv[1].y ? C.violetSoft : y > lv[2].y ? C.cyan : C.magenta);
      c.set([col.r, col.g, col.b], i * 3); sz[i] = d.sz * (d.surv === 4 ? 1.6 : 1);
    }
    g.attributes.position.needsUpdate = g.attributes.color.needsUpdate = g.attributes.aAlpha.needsUpdate = g.attributes.aSize.needsUpdate = true;
    lv.forEach((l, i) => l.ring.scale.setScalar(1 + 0.025 * Math.sin(TAU * t / P * 2 + i)));
    stars.userData.tick(t, P);
  });
  return st;
}

/* =========================================================
   8. Constellation — the team (Team page)
   ========================================================= */
export function constellationScene(container) {
  const st = createStage(container, { fov: 34, cam: [0, 0, 11], bloomStrength: 0.8, bloomThreshold: 0.1 });
  if (!st) return null;
  const { scene, camera } = st;
  const P = 16;
  const holder = new THREE.Group(); scene.add(holder);
  const root = new THREE.Group(); holder.add(root);
  const N = 12, nodes = [];
  for (let i = 0; i < N; i++) { const y = 1 - (i / (N - 1)) * 2, r = Math.sqrt(1 - y * y), th = i * 2.399963; nodes.push(V(Math.cos(th) * r * 2.6, y * 2.1, Math.sin(th) * r * 2.6)); }
  nodes.forEach((v, i) => {
    const col = PALETTE[i % 3]; const g = new THREE.Group(); g.position.copy(v); root.add(g);
    g.add(new THREE.Mesh(new THREE.SphereGeometry(i === 0 ? 0.16 : 0.1, 20, 20), new THREE.MeshBasicMaterial({ color: col.clone().multiplyScalar(1.6) })));
    g.add(glowSprite(col, i === 0 ? 1.8 : 1.0, 0.75));
  });
  const pairs = []; nodes.forEach((a, i) => { const d = nodes.map((b, j) => [a.distanceTo(b), j]).filter(x => x[1] !== i).sort((x, y) => x[0] - y[0]); [0, 1, 2].forEach(k => { const j = d[k][1]; if (!pairs.some(p => (p[0] === j && p[1] === i))) pairs.push([i, j]); }); });
  const lines = additiveLines(pairs.length * 2); root.add(lines);
  { const p = lines.geometry.attributes.position.array, c = lines.geometry.attributes.color.array; pairs.forEach(([i, j], k) => { const a = nodes[i], b = nodes[j], ca = PALETTE[i % 3], cb = PALETTE[j % 3]; p.set([a.x, a.y, a.z, b.x, b.y, b.z], k * 6); c.set([ca.r * 0.35, ca.g * 0.35, ca.b * 0.35, cb.r * 0.35, cb.g * 0.35, cb.b * 0.35], k * 6); }); }
  const pulses = makePoints(pairs.length, { size: 3 }); setPR(st, pulses); root.add(pulses);
  const stars = dust(st, st.small ? 700 : 1400, 51, { r0: 6, r1: 24, size: 3 }); scene.add(stars);
  let base = 0, baseY = 0;
  const place = () => { const { vw, vh } = visible(camera, 11); if (st.aspect > 1.1) { base = vw * 0.22; baseY = 0; holder.scale.setScalar(Math.min(1, vw * 0.065)); } else { base = 0; baseY = vh * 0.26; holder.scale.setScalar(Math.min(0.8, vw / 6)); } };
  st.onResize.push(place); place();
  st.add((t) => {
    holder.position.set(base, baseY, 0);
    root.rotation.y = TAU * t / P + st.pointer.sx * 0.3; root.rotation.x = 0.2 * Math.sin(TAU * t / P) - st.pointer.sy * 0.2;
    const g = pulses.geometry, p = g.attributes.position.array, c = g.attributes.color.array, a = g.attributes.aAlpha.array;
    pairs.forEach(([i, j], k) => { const u = frac(t / P * 3 + k * 0.137), q = nodes[i].clone().lerp(nodes[j], u), col = PALETTE[k % 3]; p.set([q.x, q.y, q.z], k * 3); c.set([col.r, col.g, col.b], k * 3); a[k] = Math.sin(Math.PI * u); });
    g.attributes.position.needsUpdate = g.attributes.color.needsUpdate = g.attributes.aAlpha.needsUpdate = true;
    stars.userData.tick(t, P / 2); stars.rotation.y = TAU * t / P * 0.25;
  });
  return st;
}

/* =========================================================
   9. Globe — Hyderabad to the markets (Contact)
   ========================================================= */
export function globeScene(container) {
  const st = createStage(container, { fov: 30, cam: [0, 0, 12], bloomStrength: 0.6, bloomThreshold: 0.2, tone: 'neutral' });
  if (!st) return null;
  const { scene, camera } = st;
  const P = 12, RG = 2.4, LON0 = 79, LAT0 = 15;
  const d2r = Math.PI / 180;
  const ll = (lat, lon, r = RG) => { const la = lat * d2r, lo = (lon - LON0) * d2r; return V(r * Math.cos(la) * Math.sin(lo), r * Math.sin(la), r * Math.cos(la) * Math.cos(lo)); };
  const holder = new THREE.Group(); scene.add(holder);
  const tilt = new THREE.Group(); tilt.rotation.x = LAT0 * d2r; holder.add(tilt);
  const spin = new THREE.Group(); tilt.add(spin);
  spin.add(new THREE.Mesh(new THREE.SphereGeometry(RG * 0.992, 64, 64), new THREE.MeshBasicMaterial({ color: '#0d0920' })));
  const atm = new THREE.Mesh(new THREE.SphereGeometry(RG * 1.14, 64, 64), new THREE.ShaderMaterial({
    uniforms: { c1: { value: C.violet }, c2: { value: C.cyan } }, side: THREE.BackSide, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false,
    vertexShader: 'varying vec3 vN; varying vec3 vV; void main(){ vN = normalize(normalMatrix*normal); vec4 mv = modelViewMatrix*vec4(position,1.0); vV = normalize(-mv.xyz); gl_Position = projectionMatrix*mv; }',
    fragmentShader: 'uniform vec3 c1; uniform vec3 c2; varying vec3 vN; varying vec3 vV; void main(){ float f = pow(1.0 - abs(dot(vN, vV)), 2.2); float i = smoothstep(0.0, 1.0, f) * 1.3; vec3 col = mix(c1, c2, vN.y*0.5+0.5); gl_FragColor = vec4(col * i, i); }',
  }));
  tilt.add(atm);
  const HYD = [17.385, 78.4867];
  const hv = ll(...HYD).normalize();
  const nL = LAND.length / 2, land = makePoints(nL, { size: 2.6, additive: true });
  { const g = land.geometry, p = g.attributes.position.array, c = g.attributes.color.array, s = g.attributes.aSize.array, a = g.attributes.aAlpha.array;
    const dim = new THREE.Color('#a796ee');
    for (let i = 0; i < nL; i++) { const v = ll(LAND[i * 2 + 1], LAND[i * 2], RG * 1.004); p.set([v.x, v.y, v.z], i * 3);
      const ang = Math.acos(Math.min(1, v.clone().normalize().dot(hv))), w = Math.exp(-(ang * ang) / (2 * 0.13 * 0.13));
      const col = dim.clone().lerp(C.cyan, w); c.set([col.r, col.g, col.b], i * 3); const far = Math.abs(LAND[i * 2 + 1]) > 0 && (LAND[i * 2] < 38 || LAND[i * 2] > 112 || LAND[i * 2 + 1] < -12 || LAND[i * 2 + 1] > 46); s[i] = far ? 1.7 : 1.25 + 0.5 * w; a[i] = far ? 0.45 : 0.72 + 0.28 * w; } }
  land.material.depthTest = true; setPR(st, land); spin.add(land);
  const cities = [
    ['Mumbai · NSE &amp; BSE', 19.076, 72.8777, [-86, 0]], ['GIFT City', 23.1636, 72.6807, [-52, -4]], ['Bengaluru', 12.9716, 77.5946, [-58, 6]], ['Chennai', 13.0827, 80.2707, [50, 6]],
    ['Kochi', 9.9312, 76.2673, [-40, 8]], ['Visakhapatnam', 17.6868, 83.2185, [70, 0]], ['New Delhi', 28.6139, 77.209, [0, -22]], ['Singapore', 1.3521, 103.8198, [0, -22]], ['Dubai', 25.2048, 55.2708, [0, -22]],
  ];
  const SEG = 64, arcs = cities.map(([n, la, lo, off], i) => {
    const a = ll(...HYD), b = ll(la, lo), ang = a.angleTo(b), h = 0.12 + ang * 0.55, pts = [];
    for (let k = 0; k <= SEG; k++) { const u = k / SEG; const v = a.clone().normalize().lerp(b.clone().normalize(), u).normalize().multiplyScalar(RG * 1.004 + h * Math.sin(Math.PI * u)); pts.push(v); }
    return { n, pts, end: b, k: 1 + (i % 2), ph: i * 0.137, off };
  });
  const arcLines = additiveLines(arcs.length * SEG * 2); spin.add(arcLines);
  { const p = arcLines.geometry.attributes.position.array; let q = 0; arcs.forEach(A => { for (let k = 0; k < SEG; k++) { p.set([A.pts[k].x, A.pts[k].y, A.pts[k].z, A.pts[k + 1].x, A.pts[k + 1].y, A.pts[k + 1].z], q * 6); q++; } }); }
  const hydG = new THREE.Group(); hydG.position.copy(ll(...HYD, RG * 1.01)); spin.add(hydG);
  hydG.add(glowSprite(new THREE.Color('#ffffff'), 0.07, 1)); hydG.add(glowSprite(C.cyan, 0.2, 0.8));
  const pulseRings = [0, 1, 2].map(() => { const m = new THREE.Mesh(new THREE.RingGeometry(0.035, 0.042, 48), new THREE.MeshBasicMaterial({ color: C.cyan, transparent: true, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false })); m.lookAt(hydG.position.clone().multiplyScalar(2)); hydG.add(m); return m; });
  arcs.forEach(A => { const s = glowSprite(C.magenta, 0.07, 0.95); s.position.copy(A.end.clone().multiplyScalar(1.01)); spin.add(s); });
  const labels = st.labels([
    { obj: spin, pos: ll(...HYD, RG * 1.01), html: '<b>Hyderabad</b> · Head office', className: 'lbl-city on', offset: [0, -26] },
    ...arcs.map(A => ({ obj: spin, pos: A.end.clone().multiplyScalar(1.01), html: A.n, className: 'lbl-city', offset: A.off })),
  ]);
  const stars = dust(st, st.small ? 600 : 1100, 61, { r0: 7, r1: 24, size: 3 }); scene.add(stars);
  let base = 0;
  let baseY = 0; const place = () => { const { vw, vh } = visible(camera, 12); if (st.aspect > 1.1) { base = vw * 0.17; baseY = -vh * 0.05; holder.scale.setScalar(vh * 1.05 / RG); } else { base = 0; baseY = vh * 0.2; holder.scale.setScalar(vw * 1.3 / RG); } };
  st.onResize.push(place); place();
  const wp = new THREE.Vector3();
  st.add((t) => {
    holder.position.set(base, baseY, -RG * holder.scale.x + 1.2);
    spin.rotation.y = 0.11 * Math.sin(TAU * t / P) + st.pointer.sx * 0.12;
    tilt.rotation.x = LAT0 * d2r + 0.04 * Math.sin(TAU * t / P * 2) - st.pointer.sy * 0.06;
    const c = arcLines.geometry.attributes.color.array; let q = 0;
    arcs.forEach(A => { const head = frac(A.ph + t / P * A.k); for (let k = 0; k < SEG; k++) { const u = k / SEG, dd = head - u, tail = dd >= 0 && dd < 0.35 ? Math.pow(1 - dd / 0.35, 2) : 0, lvl = 0.12 + 0.95 * tail, col = C.cyan.clone().lerp(C.magenta, u);
      const u2 = (k + 1) / SEG, dd2 = head - u2, tail2 = dd2 >= 0 && dd2 < 0.35 ? Math.pow(1 - dd2 / 0.35, 2) : 0, lvl2 = 0.12 + 0.95 * tail2, col2 = C.cyan.clone().lerp(C.magenta, u2);
      c.set([col.r * lvl, col.g * lvl, col.b * lvl, col2.r * lvl2, col2.g * lvl2, col2.b * lvl2], q * 6); q++; } });
    arcLines.geometry.attributes.color.needsUpdate = true;
    pulseRings.forEach((m, i) => { const f = frac(t / P * 4 + i / 3); m.scale.setScalar(1 + f * 4); m.material.opacity = (1 - f) * 0.8; });
    labels.items.forEach((it, i) => { const pos = i === 0 ? ll(...HYD) : arcs[i - 1].end; wp.copy(pos); spin.localToWorld(wp); holder.worldToLocal(wp); const facing = wp.z / RG; it.alpha = i === 0 ? 1 : smooth((facing - 0.15) / 0.5) * 0.95; });
    stars.userData.tick(t, P);
  });
  return st;
}


/* =========================================================
   Shared pieces for the stake-sale and credit stories
   ========================================================= */
const seg = (t, a, b) => smooth((t - a) / (b - a));
function wedgeMesh(r, a0, a1, h, color, { emissive = 0.04, full = false } = {}) {
  const s = new THREE.Shape();
  if (full) s.absarc(0, 0, r, 0, TAU, false);
  else { s.moveTo(0, 0); s.absarc(0, 0, r, a0, a1, false); s.lineTo(0, 0); }
  const g = new THREE.ExtrudeGeometry(s, LOOK === 'line' ? { depth: h, bevelEnabled: false, curveSegments: 120 } : { depth: h, bevelEnabled: true, bevelThickness: 0.014, bevelSize: 0.014, bevelSegments: 2, curveSegments: 120 });
  g.rotateX(-Math.PI / 2); g.translate(0, -h / 2, 0); g.computeVertexNormals();
  const m = new THREE.Mesh(g, new THREE.MeshPhysicalMaterial({ color, roughness: 0.3, clearcoat: 0.8, clearcoatRoughness: 0.12, iridescence: 0.25,
    emissive: color, emissiveIntensity: emissive, envMapIntensity: 0.42, transparent: true, opacity: 1 }));
  const mid = (a0 + a1) / 2; m.userData.dir = V(Math.cos(mid), 0, -Math.sin(mid));
  return m;
}
function gearMesh(ro, ri, teeth, depth, color) {
  const s = new THREE.Shape(), n = teeth * 4;
  for (let i = 0; i < n; i++) { const a = (i / n) * TAU, r = (i % 4 < 2) ? ro : ri; i ? s.lineTo(Math.cos(a) * r, Math.sin(a) * r) : s.moveTo(Math.cos(a) * r, Math.sin(a) * r); }
  s.closePath();
  const hole = new THREE.Path(); hole.absarc(0, 0, ri * 0.35, 0, TAU, true); s.holes.push(hole);
  const g = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.015, bevelSegments: 2 });
  g.translate(0, 0, -depth / 2);
  return new THREE.Mesh(g, new THREE.MeshPhysicalMaterial({ color, roughness: 0.25, metalness: 0.2, clearcoat: 0.8, emissive: color, emissiveIntensity: 0.12, envMapIntensity: 0.8 }));
}
const glossy = (color, emissive = 0.08, extra = {}) => new THREE.MeshPhysicalMaterial({ color, roughness: 0.26, clearcoat: 0.9, clearcoatRoughness: 0.1, emissive: color, emissiveIntensity: emissive, envMapIntensity: 0.45, ...extra });
function storyLights(scene) {
  scene.add(new THREE.AmbientLight(0xffffff, 0.2));
  const k = new THREE.DirectionalLight(0xffffff, 0.95); k.position.set(3, 7, 6); scene.add(k);
  const r = new THREE.PointLight(C.cyan, 6, 30); r.position.set(-6, 2, 4); scene.add(r);
}
function storyFit(st, root, span, { y = 0, x = 0, onNarrow } = {}) {
  // wide stages lay the story out left to right; narrow (phone) stages turn it to run from back to front
  const place = () => { const { vw, vh } = visible(st.camera, st.camera.position.length());
    const R = typeof window !== 'undefined' && window.__STORY_FIT; // render mode: wide layout, scaled and shifted right
    if (R) { const k = Math.min(1.15, vw / span, vh / (span * 0.48)) * R.k; root.scale.setScalar(k); root.position.set(x * k + R.x * vw, y * R.k, 0); root.userData.ry = 0; if (onNarrow) onNarrow(false); return; }
    if (st.aspect >= 1.2) { const k = Math.min(1.15, vw / span, vh / (span * 0.48)); root.scale.setScalar(k); root.position.set(x * k, y, 0); root.userData.ry = 0; }
    else { const k = Math.min(0.62, vh / (span * 0.7), vw / 7.0); root.scale.setScalar(k); root.position.set(0, -0.2 - vh * 0.1, -1.4 - x * k); root.userData.ry = -Math.PI / 2; }
    if (onNarrow) onNarrow(st.aspect < 1.2); };
  st.onResize.push(place); place();
}

/* =========================================================
   10. Minority stake sale — a slice of the company becomes capital
   ========================================================= */
export function minorityScene(container) {
  const st = createStage(container, { env: true, fov: 30, cam: [0, 4.6, 10.6], bloomStrength: 0.45, bloomThreshold: 0.62, tone: 'neutral', bg: '#0b0716', studioBg: STAGE_BG });
  if (!st) return null;
  const { scene, camera } = st; camera.lookAt(0, -0.3, 0);
  const P = 12, root = new THREE.Group(); scene.add(root);
  if (STUDIO) root.add(studioRoom(scene, { y: -0.3, span: 10 }).floor); else storyLights(scene);
  const pie = new THREE.Group(); pie.position.set(-2.5, 0, 0.1); root.add(pie);
  const sh = 0.2;   // the slice sold
  const owner = role(wedgeMesh(1.75, sh * Math.PI, TAU - sh * Math.PI, 0.5, C.violet), 'accent'); pie.add(owner);
  const slice = role(wedgeMesh(1.75, -sh * Math.PI, sh * Math.PI, 0.5, C.magenta, { emissive: 0.08 }), 'neutral'); pie.add(slice);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(2.05, 0.012, 8, 160), new THREE.MeshBasicMaterial({ color: C.violetSoft, transparent: true, opacity: 0.35 }));
  ring.rotation.x = Math.PI / 2; ring.position.y = -0.24; pie.add(ring);
  // four uses of the money
  const dests = [V(1.35, 0, -1.7), V(4.05, 0, -1.7), V(1.35, 0, 1.45), V(4.05, 0, 1.45)].map((p, k) => {
    const g = new THREE.Group(); g.position.copy(p); g.scale.setScalar(1.25); root.add(g);
    const pad = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 0.05, 64), STUDIO ? new THREE.MeshStandardMaterial({ color: LIGHT ? '#e3dfee' : '#2a2142', roughness: 0.8 }) : new THREE.MeshBasicMaterial({ color: '#1b1236', transparent: true, opacity: 0.9 }));
    pad.position.y = -0.03; role(pad, 'stone'); g.add(pad);
    const halo = glowSprite([C.cyan, C.gold, C.violetSoft, C.sky][k], 1.6, 0.2); halo.position.y = 0.35; g.add(halo);
    return { g, halo, k };
  });
  // growth: rising bars
  const bars = [0.35, 0.6, 0.95].map((h, j) => { const m = role(new THREE.Mesh(new THREE.BoxGeometry(0.18, h, 0.18).translate(0, h / 2, 0), glossy(C.cyan, 0.15)), j === 2 ? 'accent' : 'neutral'); m.position.x = (j - 1) * 0.26; dests[0].g.add(m); return m; });
  // repay loans: a coin stack that lifts away
  const coins = [0, 1, 2, 3].map(j => { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.075, 48), glossy(C.gold, 0.12, { metalness: 0.5, transparent: true })); m.position.y = 0.05 + j * 0.085; dests[1].g.add(m); return m; });
  // capex: a plant — two plain blocks
  const gear = role(new THREE.Mesh(sharpBox(0.46, 0.62, 0.46).translate(0, 0.31, 0), glossy(C.cyan, 0.04)), 'neutral'); gear.position.set(-0.12, 0, -0.05); dests[2].g.add(gear);
  const wing = role(new THREE.Mesh(sharpBox(0.34, 0.34, 0.34).translate(0, 0.17, 0), glossy(C.cyan, 0.04)), 'neutral'); wing.position.set(0.3, 0, 0.12); dests[2].g.add(wing);
  // exit early investors: an arrow leaving a ring
  // exit early investors: an arrow walking out through a doorway
  const exitG = new THREE.Group(); exitG.position.y = 0.02; dests[3].g.add(exitG);
  const doorMat = glossy(C.gold, 0.04, { metalness: 0.9 });
  [[-0.3, 0.42, 0, 0.07, 0.84, 0.07], [0.3, 0.42, 0, 0.07, 0.84, 0.07], [0, 0.84, 0, 0.67, 0.07, 0.07]].forEach(([x, y, z, w, h, d]) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), doorMat); m.position.set(x, y, z); exitG.add(m); });
  const arrow = new THREE.Group(); arrow.position.y = 0.4; exitG.add(arrow);
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.42, 16), glossy(C.sky, 0.1, { transparent: true })); shaft.rotation.z = -Math.PI / 2; arrow.add(shaft);
  const head = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.22, 24), glossy(C.sky, 0.1, { transparent: true })); head.rotation.z = -Math.PI / 2; head.position.x = 0.3; arrow.add(head);
  // capital particles from the slice to the four uses
  const NF = 240, flow = makePoints(NF, { size: 3.8 }); setPR(st, flow); root.add(flow);
  const fr = rng(77), fd = Array.from({ length: NF }, (_, i) => ({ k: i % 4, ph: fr(), j: V((fr() - 0.5) * 0.25, (fr() - 0.5) * 0.25, (fr() - 0.5) * 0.25) }));
  const curves = [0, 1, 2, 3].map(() => new THREE.QuadraticBezierCurve3(V(), V(), V()));
  const sp = new THREE.Vector3();
  const L = st.labels([
    { obj: pie, pos: V(-0.9, 0.45, 1.6), html: 'Promoter keeps <b>control</b>', className: 'lbl-dest' },
    { obj: slice, pos: V(1.2, 0.5, 0), html: 'Minority stake to the investor', className: 'lbl-dest hot' },
    { obj: dests[0].g, pos: V(0, 0, 0.62), html: 'Fuel growth', className: 'lbl-dest', offset: [0, 14] },
    { obj: dests[1].g, pos: V(0, 0, 0.62), html: 'Repay loans', className: 'lbl-dest', offset: [0, 14] },
    { obj: dests[2].g, pos: V(0, 0, 0.62), html: 'Fund capex', className: 'lbl-dest', offset: [0, 14] },
    { obj: dests[3].g, pos: V(0, 0, 0.62), html: 'Exit early investors', className: 'lbl-dest', offset: [0, 14] },
  ]);
  const stars = dust(st, 420, 91, { r0: 8, r1: 20, size: 2.6 }); scene.add(stars);
  // studio style: solid capital beads instead of glowing particles
  let beads = null; const bm = new THREE.Matrix4(), bq = new THREE.Quaternion(), bs = new THREE.Vector3(), bp = new THREE.Vector3();
  if (STUDIO) {
    stars.visible = false; flow.visible = false; dests.forEach(d => { d.halo.visible = false; });
    beads = new THREE.InstancedMesh(new THREE.SphereGeometry(0.05, 12, 10), new THREE.MeshStandardMaterial({ color: C.magenta, roughness: 0.35, metalness: 0.1 }), 120);
    root.add(beads); castAll(root); beads.castShadow = false;
  }
  let flows = null;
  if (LINE) {
    if (beads) beads.visible = false;
    const s0 = pie.position.clone().addScaledVector(slice.userData.dir, 1.85); s0.y = 0.75;
    flows = dests.map((d, k) => { const e = d.g.position.clone(); e.y = 0.55; const mid = s0.clone().lerp(e, 0.5); mid.y += 1.5;
      const c = new THREE.QuadraticBezierCurve3(s0, mid, e), ln = fineLine(st, c.getPoints(72), lineAccent(st.light), { dashed: true, dash: 0.1, gap: 0.09, opacity: 0 });
      root.add(ln); const mk = marker(); root.add(mk); return { c, ln, mk }; });
  }
  storyFit(st, root, 12.2, { x: -0.2, onNarrow: n => { L.items[1].el.innerHTML = n ? 'Minority stake sold' : 'Minority stake to the investor'; } });
  st.add((t) => {
    root.rotation.y = (root.userData.ry || 0) + 0.06 * Math.sin(TAU * t / P) + st.pointer.sx * 0.08;
    const out = seg(t, 1.2, 2.8) * (1 - seg(t, 10.2, 11.6));
    const dis = seg(t, 3.0, 4.0) * (1 - seg(t, 9.6, 10.4));
    slice.position.copy(slice.userData.dir).multiplyScalar(0.95 * out); slice.position.y = 0.55 * out;
    slice.material.opacity = 1 - 0.78 * dis; slice.scale.setScalar(1 - 0.2 * dis);
    root.updateMatrixWorld();
    slice.getWorldPosition(sp); root.worldToLocal(sp); sp.y += 0.2; sp.addScaledVector(slice.userData.dir, 0.9);
    dests.forEach((d, k) => { const e = d.g.position.clone(); e.y = 0.55; const c = curves[k]; c.v0.copy(sp); c.v2.copy(e); c.v1.copy(sp).lerp(e, 0.5); c.v1.y += 1.7; });
    const fa = seg(t, 3.2, 4.0) * (1 - seg(t, 8.8, 9.6));
    const g = flow.geometry, p = g.attributes.position.array, c = g.attributes.color.array, a = g.attributes.aAlpha.array;
    for (let i = 0; i < NF; i++) { const f = fd[i], u = frac(f.ph + t / 1.5), q = curves[f.k].getPoint(u), col = C.magenta.clone().lerp([C.cyan, C.gold, C.violetSoft, C.sky][f.k], u);
      p.set([q.x + f.j.x * (1 - u), q.y + f.j.y, q.z + f.j.z * (1 - u)], i * 3); c.set([col.r, col.g, col.b], i * 3); a[i] = fa * Math.sin(Math.PI * u); }
    g.attributes.position.needsUpdate = g.attributes.color.needsUpdate = g.attributes.aAlpha.needsUpdate = true;
    if (beads) for (let i = 0; i < 120; i++) { const f = fd[i], u = frac(f.ph + t / 1.5), q = curves[f.k].getPoint(u), sc = fa * Math.min(1, Math.sin(Math.PI * u) * 2.5);
      bp.set(q.x, q.y, q.z); bs.setScalar(Math.max(0.0001, sc)); bm.compose(bp, bq, bs); beads.setMatrixAt(i, bm); }
    if (beads) beads.instanceMatrix.needsUpdate = true;
    const gl = [0, 1, 2, 3].map(k => seg(t, 4.0 + 0.4 * k, 5.2 + 0.4 * k) * (1 - seg(t, 10.0, 11.4)));
    if (flows) flows.forEach((f, k) => { f.ln.material.opacity = fa * (0.35 + 0.65 * gl[k]); f.ln.material.dashOffset = -t * 0.5; f.ln.visible = fa > 0.01;
      const u = frac(t / 2.2 + k * 0.23); f.mk.position.copy(f.c.getPoint(u)); f.mk.scale.setScalar(Math.max(0.001, fa * Math.min(1, Math.sin(Math.PI * u) * 3))); });
    dests.forEach((d, k) => { d.halo.material.opacity = 0.12 + 0.6 * gl[k]; d.halo.scale.setScalar(1.3 + 0.9 * gl[k]); });
    bars.forEach((b, j) => { b.scale.y = 0.4 + 0.6 * seg(gl[0], j * 0.2, 0.5 + j * 0.2) + 0.25 * gl[0] * j / 2; });
    coins.forEach((cn, j) => { const lift = j >= 1 ? seg(gl[1], (3 - j) * 0.25, (3 - j) * 0.25 + 0.4) : 0; cn.position.y = 0.05 + j * 0.085 + lift * (0.9 + 0.2 * j); cn.material.opacity = 1 - lift; });
    gear.material.emissiveIntensity = 0.12 + 0.6 * gl[2]; gear.scale.y = 0.85 + 0.15 * gl[2];
    arrow.position.set(-0.15 + gl[3] * 0.75, 0.4, 0.05); head.material.opacity = shaft.material.opacity = 0.55 + 0.45 * gl[3];
    L.items[1].alpha = seg(out, 0.3, 0.8) * (1 - dis * 0.6);
    gl.forEach((v, k) => { L.items[2 + k].alpha = 0.45 + 0.55 * v; L.items[2 + k].el.classList.toggle('on', v > 0.5); });
    stars.userData.tick(t, P);
  });
  return st;
}

/* =========================================================
   11. Majority stake sale — the investor runs the show, the promoter steps back
   ========================================================= */
export function majorityScene(container) {
  const st = createStage(container, { env: true, fov: 30, cam: [0, 4.4, 10.8], bloomStrength: 0.45, bloomThreshold: 0.62, tone: 'neutral', bg: '#0b0716', studioBg: STAGE_BG });
  if (!st) return null;
  const { scene, camera } = st; camera.lookAt(0, -0.1, 0);
  const P = 14, root = new THREE.Group(); scene.add(root);
  if (STUDIO) root.add(studioRoom(scene, { y: -0.36, span: 10 }).floor); else storyLights(scene);
  const pie = new THREE.Group(); pie.position.set(-0.4, 0, 0.6); root.add(pie);
  const share = 0.7;
  const inv = role(wedgeMesh(1.55, -share * Math.PI, share * Math.PI, 0.5, C.magenta, { emissive: 0.06 }), 'neutral'); pie.add(inv);
  const pro = role(wedgeMesh(1.55, share * Math.PI, TAU - share * Math.PI, 0.5, C.violet), 'accent'); pie.add(pro);
  // operations: a platform with meshing gears
  const ops = new THREE.Group(); ops.position.set(3.1, 0, -0.5); root.add(ops);
  const plat = role(new THREE.Mesh(sharpBox(3.0, 0.1, 2.2), new THREE.MeshPhysicalMaterial({ color: LIGHT ? '#dcd6ee' : '#1d1438', roughness: 0.5, clearcoat: 0.5 })), 'stone'); plat.position.y = -0.3; ops.add(plat);
  // board, management, operations: three columns that rise as the investor takes charge
  const gears = new THREE.Group(); gears.position.set(0, -0.25, -0.55); ops.add(gears);
  const col3 = (x, h) => { const m = role(new THREE.Mesh(sharpBox(0.42, h, 0.42).translate(0, h / 2, 0), glossy(C.cyan, 0.04)), 'neutral'); m.position.x = x; gears.add(m); return m; };
  const gA = col3(-0.75, 1.1), gB = col3(0, 1.6), gC = col3(0.75, 1.3);
  const opsGlow = glowSprite(C.magenta, 3.2, 0.15); opsGlow.position.set(0, 1.0, -0.8); ops.add(opsGlow);
  // the promoter's calm place, under a setting sun
  const calm = new THREE.Group(); calm.position.set(-3.7, 1.0, -1.7); root.add(calm);
  const sun = glowSprite(C.gold, 4.2, 0.2); sun.position.set(-0.3, 0.6, -1.4); calm.add(sun);
  const sunCore = glowSprite(new THREE.Color('#ffe6b0'), 1.1, 0.35); sunCore.position.copy(sun.position); calm.add(sunCore);
  const isle = role(new THREE.Mesh(new THREE.CylinderGeometry(1.2, 1.2, 0.06, 96), new THREE.MeshPhysicalMaterial({ color: '#3a2a1e', emissive: C.gold, emissiveIntensity: 0.12, roughness: 0.4, transparent: true, opacity: 0.85 })), 'stone');
  isle.position.y = -0.3; calm.add(isle);
  if (STUDIO) {
    sun.visible = sunCore.visible = opsGlow.visible = false;
    isle.material = new THREE.MeshStandardMaterial({ color: LIGHT ? '#dfe0e6' : '#3a3946', roughness: 0.6 });
  }
  const invHome = new THREE.Vector3(), proHome = new THREE.Vector3();
  const invTarget = V(2.7, 0.05, 0.25).sub(pie.position), proTarget = calm.position.clone().add(STUDIO ? V(0, -0.62, 0) : V(0, 0, 0)).sub(pie.position);
  const L = st.labels([
    { obj: pie, pos: V(0, 0.55, 1.75), html: 'Promoter-owned company', className: 'lbl-dest' },
    { obj: inv, pos: V(0.8, 0.45, 0.2), html: 'Investor takes the majority', className: 'lbl-dest hot' },
    { obj: ops, pos: V(0, 1.85, -0.55), html: 'The investor runs the show — board, management, operations', className: 'lbl-dest' },
    { obj: calm, pos: V(0, -0.15, 1.0), html: 'Promoter steps back from day-to-day · keeps a rollover stake', className: 'lbl-dest' },
  ]);
  const stars = dust(st, 420, 93, { r0: 8, r1: 20, size: 2.6 }); scene.add(stars);
  if (STUDIO) { stars.visible = false; castAll(root); }
  storyFit(st, root, 12.6, { x: 0.35, y: -1.1, onNarrow: n => { gears.rotation.y = 0;
    L.items[2].el.innerHTML = n ? 'Investor runs the show' : 'The investor runs the show — board, management, operations';
    L.items[3].el.innerHTML = n ? 'Promoter steps back' : 'Promoter steps back from day-to-day · keeps a rollover stake'; } });
  st.add((t) => {
    root.rotation.y = (root.userData.ry || 0) + 0.05 * Math.sin(TAU * t / P) + st.pointer.sx * 0.08;
    const m1 = seg(t, 1.4, 3.6) * (1 - seg(t, 11.6, 13.4));
    const m2 = seg(t, 3.8, 6.0) * (1 - seg(t, 11.2, 13.0));
    inv.position.copy(invHome).lerp(invTarget, m1); inv.position.y += Math.sin(Math.PI * m1) * 0.2;
    pro.position.copy(proHome).lerp(proTarget, m2); pro.position.y += Math.sin(Math.PI * m2) * 0.15;
    pro.scale.setScalar(1 - (STUDIO ? 0.35 : 0.12) * m2); pro.rotation.y = m2 * 0.6;
    const run = seg(t, 2.8, 3.8) * (1 - seg(t, 11.6, 12.6));
    const ang = TAU * t / P * 2;
    [gA, gB, gC].forEach((g, k) => { g.scale.y = 0.35 + 0.65 * seg(run, k * 0.15, 0.55 + k * 0.15); });
    [gA, gB, gC].forEach(g => { g.material.emissiveIntensity = 0.1 + 0.55 * run; });
    opsGlow.material.opacity = 0.08 + 0.35 * run;
    sun.material.opacity = 0.12 + 0.3 * m2; sunCore.material.opacity = 0.2 + 0.5 * m2;
    L.items[0].alpha = 1 - seg(m1, 0, 0.4);
    L.items[1].alpha = seg(m1, 0.2, 0.6) * (1 - seg(m1, 0.85, 1)) + 0.0;
    L.items[2].alpha = 0.3 + 0.7 * run; L.items[2].el.classList.toggle('on', run > 0.5);
    L.items[3].alpha = 0.3 + 0.7 * m2; L.items[3].el.classList.toggle('on', m2 > 0.5);
    stars.userData.tick(t, P);
  });
  return st;
}

/* =========================================================
   12. Private credit — capital in, ownership intact, repaid from cash flows
   ========================================================= */
export function creditScene(container) {
  const st = createStage(container, { env: true, fov: 30, cam: [0, 4.0, 11.4], bloomStrength: 0.45, bloomThreshold: 0.62, tone: 'neutral' });
  if (!st) return null;
  const { scene, camera } = st; camera.lookAt(0, 0.1, 0);
  const P = 12, holder = new THREE.Group(); scene.add(holder);
  const root = new THREE.Group(); holder.add(root); storyLights(scene);
  // the company: a whole pie, 100% promoter-owned, inside a shield ring
  const co = new THREE.Group(); co.position.set(1.6, 0, 0.2); root.add(co);
  const pie = role(wedgeMesh(1.55, 0, TAU, 0.5, C.violet, { full: true, emissive: 0.08 }), 'accent'); co.add(pie);
  const shield = new THREE.Mesh(new THREE.TorusGeometry(1.95, 0.03, 12, 180), new THREE.MeshBasicMaterial({ color: C.cyan.clone().multiplyScalar(1.4), transparent: true, opacity: 0.8 }));
  shield.rotation.x = Math.PI / 2; shield.position.y = 0.02; co.add(shield);
  const shield2 = new THREE.Mesh(new THREE.TorusGeometry(2.15, 0.008, 8, 180), new THREE.MeshBasicMaterial({ color: C.cyan, transparent: true, opacity: 0.4 }));
  shield2.rotation.x = Math.PI / 2; co.add(shield2);
  // growth on the company: bars rise from the pie
  const H = [0.7, 1.05, 1.45, 1.9];
  const bars = H.map((h, j) => { const m = role(new THREE.Mesh(new THREE.BoxGeometry(0.24, 1, 0.24).translate(0, 0.5, 0), glossy(C.cyan.clone().lerp(C.magenta, j / 3), 0.18)), 'neutral'); m.position.set(-0.6 + j * 0.4, 0.27, -0.15 + (j % 2) * 0.25); co.add(m); return m; });
  // the lender: credit funds
  const lender = new THREE.Group(); lender.position.set(-3.6, 0, -0.6); root.add(lender);
  const slabs = [0, 1, 2].map(j => { const m = role(new THREE.Mesh(sharpBox(1.5, 0.2, 1.1), glossy(j === 1 ? C.violetSoft : C.cyan, 0.03)), j === 1 ? 'accent' : 'neutral'); m.position.y = j * 0.3; lender.add(m); return m; });
  const lGlow = glowSprite(C.cyan, 2.6, 0.08); lGlow.position.y = 0.4; lender.add(lGlow);
  // flows
  const inflow = new THREE.QuadraticBezierCurve3(V(-3.6, 0.85, -0.6), V(-1.0, 3.2, -0.6), V(1.6, 0.6, 0.0));
  const outflow = new THREE.QuadraticBezierCurve3(V(0.6, 0.05, 1.6), V(-1.4, -0.3, 2.9), V(-3.3, 0.05, 0.2));
  const inTrack = new THREE.Line(new THREE.BufferGeometry().setFromPoints(inflow.getPoints(60)), new THREE.LineBasicMaterial({ color: C.cyan, transparent: true, opacity: 0.18 })); root.add(inTrack);
  const outTrack = new THREE.Line(new THREE.BufferGeometry().setFromPoints(outflow.getPoints(60)), new THREE.LineBasicMaterial({ color: C.gold, transparent: true, opacity: 0.16 })); root.add(outTrack);
  const NI = 200, inP = makePoints(NI, { size: 3.8 }); setPR(st, inP); root.add(inP);
  const NR = 6, rep = makePoints(NR, { size: 7 }); setPR(st, rep); root.add(rep);
  const coins = Array.from({ length: NR }, () => { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.05, 36), glossy(C.gold, 0.1, { metalness: 0.5, transparent: true })); m.rotation.x = 0.4; root.add(m); return m; });
  const fr = rng(5), ind = Array.from({ length: NI }, () => [fr(), (fr() - 0.5) * 0.3, (fr() - 0.5) * 0.3]);
  let beads = null; const bm = new THREE.Matrix4(), bq = new THREE.Quaternion(), bs = new THREE.Vector3(), bp = new THREE.Vector3();
  if (STUDIO) {
    const room = studioRoom(scene, { y: -0.3, span: 9 }); holder.add(room.floor);
    lGlow.visible = inP.visible = rep.visible = shield2.visible = false;
    shield.material = new THREE.MeshStandardMaterial({ color: '#c9a86a', roughness: 0.3, metalness: 0.9 }); role(shield, 'gold');
    inTrack.material.opacity = 0.4; outTrack.material.opacity = 0.4;
    beads = new THREE.InstancedMesh(new THREE.SphereGeometry(0.05, 12, 10), new THREE.MeshStandardMaterial({ color: C.cyan, roughness: 0.35 }), 120); root.add(beads);
    castAll(root); beads.castShadow = false;
  }
  let inLine = null, outLine = null, inMk = [];
  if (LINE) {
    if (beads) beads.visible = false; inTrack.visible = outTrack.visible = false;
    inLine = fineLine(st, inflow.getPoints(80), lineAccent(st.light), { dashed: true, dash: 0.12, gap: 0.1 }); root.add(inLine);
    outLine = fineLine(st, outflow.getPoints(80), lineInk(st.light), { dashed: true, dash: 0.06, gap: 0.1, opacity: 0.6 }); root.add(outLine);
    inMk = [0, 1, 2].map(() => { const m = marker(); root.add(m); return m; });
  }
  const L = st.labels([
    { obj: lender, pos: V(0, -0.15, 0.95), html: 'Private credit funds · CAT-II AIFs', className: 'lbl-dest' },
    { obj: root, pos: V(-1.0, 2.35, -0.6), html: 'Capital in — no dilution', className: 'lbl-dest hot' },
    { obj: co, pos: V(0, -0.2, 2.35), html: 'Promoter ownership stays <b>100%</b>', className: 'lbl-dest' },
    { obj: co, pos: V(0.2, 2.45, 0), html: 'Growth · capex · acquisitions', className: 'lbl-dest' },
    { obj: root, pos: V(-1.4, 0.2, 2.35), html: 'Repaid from cash flows', className: 'lbl-dest' },
  ]);
  const stars = dust(st, st.small ? 500 : 800, 29, { r0: 8, r1: 22, size: 3 }); scene.add(stars); if (STUDIO) stars.visible = false;
  let base = 0, baseY = 0;
  const place = () => { const { vw, vh } = visible(camera, 12); if (st.aspect > 1.1) { base = vw * 0.265; baseY = -vh * 0.03; holder.scale.setScalar(Math.min(1.05, (vw * 0.47) / 7.6)); } else { base = 0.35; baseY = vh * 0.2; holder.scale.setScalar(Math.min(0.9, vw / 9.6)); } };
  st.onResize.push(place); place();
  st.add((t) => {
    holder.position.set(base, baseY, 0);
    root.rotation.y = -0.08 + 0.07 * Math.sin(TAU * t / P) + st.pointer.sx * 0.1;
    const fin = seg(t, 0.4, 1.2) * (1 - seg(t, 5.0, 6.0));
    const g = inP.geometry, p = g.attributes.position.array, c = g.attributes.color.array, a = g.attributes.aAlpha.array;
    for (let i = 0; i < NI; i++) { const [ph, oy, oz] = ind[i], u = frac(ph + t / 1.6), q = inflow.getPoint(u); p.set([q.x, q.y + oy * Math.sin(Math.PI * u), q.z + oz * Math.sin(Math.PI * u)], i * 3);
      c.set([C.cyan.r, C.cyan.g, C.cyan.b], i * 3); a[i] = fin * Math.sin(Math.PI * u); }
    g.attributes.position.needsUpdate = g.attributes.color.needsUpdate = g.attributes.aAlpha.needsUpdate = true;
    if (beads) { for (let i = 0; i < 120; i++) { const [ph, oy, oz] = ind[i], u = frac(ph + t / 1.6), q = inflow.getPoint(u), sc = fin * Math.min(1, Math.sin(Math.PI * u) * 2.5);
      bp.set(q.x, q.y + oy * Math.sin(Math.PI * u), q.z + oz * Math.sin(Math.PI * u)); bs.setScalar(Math.max(0.0001, sc)); bm.compose(bp, bq, bs); beads.setMatrixAt(i, bm); } beads.instanceMatrix.needsUpdate = true; }
    if (inLine) { inLine.material.opacity = 0.2 + 0.8 * fin; inLine.material.dashOffset = -t * 0.6;
      inMk.forEach((m, j) => { const u = frac(t / 1.6 + j / 3); m.position.copy(inflow.getPoint(u)); m.scale.setScalar(Math.max(0.001, fin * Math.min(1, Math.sin(Math.PI * u) * 3))); }); }
    const shrink = seg(t, 11.0, 11.9);
    bars.forEach((b, j) => { const gr = seg(t, 2.2 + 0.45 * j, 4.2 + 0.45 * j); b.scale.y = lerp(lerp(0.12, H[j], gr), 0.12, shrink); });
    const fo = seg(t, 6.0, 6.6) * (1 - seg(t, 10.6, 11.2));
    const rg = rep.geometry, rp = rg.attributes.position.array, rc = rg.attributes.color.array, ra = rg.attributes.aAlpha.array;
    for (let i = 0; i < NR; i++) { const u = frac(t / 1.2 + i / NR), q = outflow.getPoint(u); rp.set([q.x, q.y, q.z], i * 3); rc.set([C.gold.r, C.gold.g, C.gold.b], i * 3); ra[i] = 0.6 * fo * Math.sin(Math.PI * u);
      coins[i].position.copy(q); coins[i].position.y += 0.12; coins[i].material.opacity = fo * Math.min(1, Math.sin(Math.PI * u) * 2); coins[i].visible = coins[i].material.opacity > 0.01; coins[i].rotation.y = u * TAU; }
    rg.attributes.position.needsUpdate = rg.attributes.color.needsUpdate = rg.attributes.aAlpha.needsUpdate = true;
    if (outLine) { outLine.material.opacity = 0.15 + 0.6 * fo; outLine.material.dashOffset = -t * 0.4; }
    const pulse = 0.5 + 0.5 * Math.sin(TAU * t / P * 3);
    if (!STUDIO) shield.material.opacity = 0.55 + 0.35 * pulse; shield2.scale.setScalar(1 + 0.03 * pulse);
    lGlow.material.opacity = 0.14 + 0.3 * fo * (0.5 + 0.5 * Math.sin(TAU * t / 1.2));
    L.items[1].alpha = 0.25 + 0.75 * fin; L.items[3].alpha = 0.25 + 0.75 * seg(t, 3.0, 4.5) * (1 - shrink); L.items[4].alpha = 0.25 + 0.75 * fo;
    L.items[1].el.classList.toggle('on', fin > 0.5); L.items[4].el.classList.toggle('on', fo > 0.5);
    stars.userData.tick(t, P);
  });
  return st;
}


/* =========================================================
   Studio builds: IPO steps, the round table, the sourcing funnel
   ========================================================= */
function journeySteps(container) {
  const st = createStage(container, { env: true, fov: 30, cam: [0, 3.6, 12.6] });
  if (!st) return null;
  const { scene, camera } = st; camera.lookAt(0, 0.8, 0);
  const P = 10, world = new THREE.Group(); scene.add(world);
  const room = studioRoom(scene, { y: 0, span: 9, light: [-3, 11, 7] }); world.add(room.floor);
  const steps = [{ x: -3.0, h: 0.55, col: C.cyan, name: 'Readiness', r: 'neutral' }, { x: 0, h: 1.25, col: C.cyan, name: 'Filing', r: 'neutral' }, { x: 3.0, h: 1.95, col: C.violet, name: 'Listing', r: 'accent' }];
  steps.forEach(s => { s.m = role(new THREE.Mesh(sharpBox(2.7, s.h, 2.3), glossy(s.col, 0.03)), s.r); s.m.position.set(s.x, s.h / 2, 0); world.add(s.m); });
  // the listing mast on the top step: a ring rises up it when the company lists
  const brass = new THREE.MeshPhysicalMaterial({ color: C.gold, metalness: 0.9, roughness: 0.3 });
  const mast = new THREE.Group(); mast.position.set(4.05, 1.95, -0.75); world.add(mast);
  const pole = role(new THREE.Mesh(sharpBox(0.07, 2.1, 0.07, 0.01), brass), 'gold'); pole.position.y = 1.05; mast.add(pole);
  const foot = role(new THREE.Mesh(sharpBox(0.42, 0.05, 0.42, 0.01), brass), 'gold'); foot.position.y = 0.025; mast.add(foot);
  const marker = role(new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.022, 12, 96), brass), 'gold'); marker.rotation.x = Math.PI / 2; mast.add(marker);
  // the company, moving up the steps
  const puck = new THREE.Group(); world.add(puck);
  const body = role(new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.2, 64), glossy(new THREE.Color('#ffffff'), 0.0)), 'stone'); body.position.y = 0.1; puck.add(body);
  const cap = role(new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.03, 64), glossy(C.violet, 0.05)), 'accent'); cap.position.y = 0.215; puck.add(cap);
  castAll(world);
  const spot = i => V(steps[i].x - (i === 2 ? 0.55 : 0.2), steps[i].h, 0.35);
  const L = st.labels([
    ...steps.map((s, i) => ({ obj: s.m, pos: V(0, 0, 1.16), html: `<span>0${i + 1}</span>${s.name}`, className: 'lbl-station' })),
    { obj: puck, pos: V(0, 0.75, 0), html: 'Your company', className: 'lbl-dest hot' },
  ]);
  const place = () => { const { vw, vh } = visible(camera, 13); if (st.aspect > 1.1) { const k = Math.min(0.95, (vw * 0.42) / 9.4); world.scale.setScalar(k); world.position.set(vw * 0.235, -vh * 0.08, 0); } else { world.scale.setScalar(Math.min(0.62, vw / 11.5)); world.position.set(0, vh * 0.33, 0); } };
  st.onResize.push(place); place();
  const ph = [[0, 0.16], [0.16, 0.32], [0.32, 0.5], [0.5, 0.66], [0.66, 1]];
  st.add((t) => {
    const scrollMode = container._progress != null && !RENDER_MODE;
    const u = scrollMode ? lerp(0.0, 0.9, container._progress) : frac(t / P);
    let pos, at = 0;
    if (u < ph[0][1]) { pos = spot(0); at = 0; }
    else if (u < ph[1][1]) { const e = smooth((u - ph[1][0]) / 0.16); pos = spot(0).lerp(spot(1), e); pos.y += Math.sin(Math.PI * e) * 0.3; at = e > 0.5 ? 1 : 0; }
    else if (u < ph[2][1]) { pos = spot(1); at = 1; }
    else if (u < ph[3][1]) { const e = smooth((u - ph[3][0]) / 0.16); pos = spot(1).lerp(spot(2), e); pos.y += Math.sin(Math.PI * e) * 0.3; at = e > 0.5 ? 2 : 1; }
    else { pos = spot(2); at = 2; }
    puck.position.copy(pos);
    const fade = scrollMode ? 1 : (1 - seg(u, 0.93, 0.985)) * seg(u, 0.0, 0.02);
    puck.scale.setScalar(Math.max(0.001, scrollMode ? 1 : (u < 0.03 ? smooth(u / 0.03) : fade)));
    const ring = u > 0.66 ? seg(u, 0.66, 0.7) * (scrollMode ? 1 : 1 - seg(u, 0.9, 0.95)) : 0;
    marker.position.y = lerp(0.12, 1.95, smooth(ring));
    steps.forEach((s, i) => { s.m.material.emissiveIntensity = i === at ? 0.16 : 0.03; L.items[i].el.classList.toggle('on', i === at); L.items[i].alpha = i === at ? 1 : 0.7; });
    if (scrollMode) { camera.position.set(lerp(-0.4, 0.4, container._progress) + st.pointer.sx * 0.3, 3.6 + st.pointer.sy * 0.2, 12.6); }
    else { camera.position.set(0.6 * Math.sin(TAU * t / P) + st.pointer.sx * 0.3, 3.6 + st.pointer.sy * 0.2, 12.6); }
    camera.lookAt(0, 0.8, 0);
  });
  return st;
}

function roundTable(container) {
  const st = createStage(container, { env: true, fov: 30, cam: [0, 6.2, 10.4], studioBg: STAGE_BG });
  if (!st) return null;
  const { scene, camera } = st; camera.lookAt(0, 0.5, 0);
  const items = [...document.querySelectorAll('[data-acc-group] .acc-item')];
  let names = items.map(el => el.dataset.short || el.querySelector('.acc-title')?.textContent || '');
  if (!names.length) names = ['BRLM', 'Legal', 'PR Agency', 'Registrar', 'Industry Report', 'Sponsor Bank', 'Auditors'];
  const N = names.length;
  const root = new THREE.Group(); scene.add(root);
  studioRoom(scene, { y: 0, span: 7, light: [3, 11, 6] });
  const lacquer = new THREE.MeshPhysicalMaterial({ color: '#2a2a33', roughness: 0.3, metalness: 0.5, envMapIntensity: 0.6 });
  const top = role(new THREE.Mesh(new THREE.CylinderGeometry(2.25, 2.25, 0.08, 128), lacquer), 'dark'); top.position.y = 0.78; root.add(top);
  const ped = role(new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.74, 48), lacquer), 'dark'); ped.position.y = 0.37; root.add(ped);
  const foot = role(new THREE.Mesh(new THREE.CylinderGeometry(0.8, 0.8, 0.04, 96), lacquer), 'dark'); foot.position.y = 0.02; root.add(foot);
  // the company at the centre of the table
  const co = role(new THREE.Mesh(sharpBox(0.9, 0.3, 0.9), glossy(new THREE.Color('#ffffff'), 0)), 'neutral'); co.position.y = 0.97; root.add(co);
  const coTop = role(new THREE.Mesh(sharpBox(0.6, 0.04, 0.6, 0.01), glossy(C.violet, 0.05)), 'accent'); coTop.position.y = 1.14; root.add(coTop);
  const cushion = new THREE.MeshStandardMaterial({ color: '#f7f2ea', roughness: 0.85 });
  const legMat = new THREE.MeshStandardMaterial({ color: '#3a3550', roughness: 0.5, metalness: 0.4 });
  const R = 2.95, chairs = [];
  // each seat is a slim upright panel facing the table
  const mkChair = (col, r) => {
    const c = new THREE.Group();
    const base = role(new THREE.Mesh(sharpBox(0.62, 0.04, 0.22, 0.01), legMat), 'dark'); base.position.y = 0.02; c.add(base);
    const back = role(new THREE.Mesh(sharpBox(0.62, 0.82, 0.05, 0.012), glossy(col, 0.03)), r); back.position.set(0, 0.45, 0); c.add(back);
    c.userData.back = back; return c;
  };
  const head = mkChair(C.violet, 'accent'); head.position.set(0, 0, R); head.lookAt(0, 0, 0); root.add(head);
  for (let i = 0; i < N; i++) { const th = ((i + 1) / (N + 1)) * TAU; const c = mkChair(C.cyan, 'neutral'); c.position.set(Math.sin(th) * R, 0, Math.cos(th) * R); c.lookAt(0, 0, 0); root.add(c); chairs.push(c); }
  const lines = new THREE.LineSegments(new THREE.BufferGeometry(), new THREE.LineBasicMaterial({ vertexColors: true }));
  { const pts = [], cols = []; chairs.forEach((c, i) => { const d = c.position.clone().setY(0).normalize().multiplyScalar(1.9); pts.push(0, 0.85, 1.9, d.x, 0.85, d.z); const col = new THREE.Color('#b9aee0'); cols.push(col.r, col.g, col.b, col.r, col.g, col.b); });
    lines.geometry.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3)); lines.geometry.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3)); }
  root.add(lines);
  let spokes = null;
  if (LINE) { lines.visible = false;
    spokes = chairs.map(c => { const d = c.position.clone().setY(0).normalize(); const ln = fineLine(st, [V(d.x * 0.62, 0.84, d.z * 0.62), V(d.x * 2.05, 0.84, d.z * 2.05)], lineInk(st.light), { opacity: 0.3 }); root.add(ln); return ln; }); }
  castAll(root);
  const L = st.labels([
    ...names.map((n, i) => ({ obj: chairs[i], pos: V(0, 1.2, 0), html: `<span>0${i + 1}</span>${n}`, className: 'lbl-node', onClick: () => window.__openAcc && window.__openAcc(i) })),
    { obj: head, pos: V(0, 1.2, 0), html: 'Amatya · conducts', className: 'lbl-dest hot' },
    { obj: co, pos: V(0, 0.55, 0), html: 'Your company', className: 'lbl-dest' },
  ]);
  let hot = -1; window.__conductorHighlight = i => { hot = i; };
  const place = () => { const { vw, vh } = visible(camera, 12); root.scale.setScalar(Math.min(1.05, vw / (st.aspect < 1 ? 10.2 : 8.9), vh / 6.6)); };
  st.onResize.push(place); place();
  st.add((t) => {
    root.rotation.y = 0.1 * Math.sin(TAU * t / 24) + st.pointer.sx * 0.12;
    const cur = hot >= 0 ? hot : (LINE ? Math.floor(t / 1.8) % N : -1);
    chairs.forEach((c, i) => { const on = cur === i; c.position.y = RENDER_MODE ? (on ? 0.14 : 0) : lerp(c.position.y, on ? 0.14 : 0, 0.15); c.userData.back.material.emissiveIntensity = on ? 0.3 : 0.03; L.items[i].el.classList.toggle('on', on);
      if (spokes) { const m = spokes[i].material; m.color.copy(on ? lineAccent(st.light) : lineInk(st.light)); m.opacity = on ? 1 : 0.3; } });
  });
  return st;
}

function funnelStudio(container) {
  const st = createStage(container, { env: true, fov: 32, cam: [0, 2.6, 12] });
  if (!st) return null;
  const { scene, camera } = st; camera.lookAt(0, -0.2, 0);
  const P = 12, holder = new THREE.Group(); scene.add(holder);
  const root = new THREE.Group(); holder.add(root);
  const room = studioRoom(scene, { y: -3.05, span: 6, light: [3, 9, 6] }); holder.add(room.floor);
  const lv = [
    { y: 2.0, r: 2.45, col: C.violetSoft, txt: '<b>200+</b> companies tracked' },
    { y: 0.75, r: 1.7, col: C.cyan, txt: '<b>30–40</b> pass the readiness filter' },
    { y: -0.5, r: 1.08, col: C.magenta, txt: '<b>15–20</b> institutionally validated' },
    { y: -1.75, r: 0.56, col: C.gold, txt: '<b>8–10</b> co-investments' },
  ];
  const profile = y => { if (y >= lv[0].y) return lv[0].r + (y - lv[0].y) * 0.5; for (let i = 0; i < 3; i++) if (y >= lv[i + 1].y) return lerp(lv[i + 1].r, lv[i].r, (y - lv[i + 1].y) / (lv[i].y - lv[i + 1].y)); return Math.max(0.12, lv[3].r + (y - lv[3].y) * 0.4); };
  lv.forEach((l, k) => { const ring = role(new THREE.Mesh(new THREE.TorusGeometry(l.r, 0.03, 16, 200), glossy(l.col, 0.04, l.col === C.gold ? { metalness: 0.7 } : {})), k === 3 ? 'accent' : 'stone'); ring.rotation.x = Math.PI / 2; ring.position.y = l.y; root.add(ring); });
  const lathePts = []; for (let y = -2.7; y <= 2.6; y += 0.1) lathePts.push(new THREE.Vector2(profile(y), y));
  const glass = role(new THREE.Mesh(new THREE.LatheGeometry(lathePts, 72), new THREE.MeshPhysicalMaterial({ color: '#ffffff', transparent: true, opacity: 0.16, roughness: 0.1, side: THREE.DoubleSide, depthWrite: false })), 'veil'); root.add(glass);
  const tray = role(new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.75, 0.08, 96), new THREE.MeshPhysicalMaterial({ color: C.gold, metalness: 0.8, roughness: 0.28 })), 'accent'); tray.position.y = -2.95; root.add(tray);
  const N = LINE ? 150 : 180, beads = role(new THREE.InstancedMesh(new THREE.SphereGeometry(LINE ? 0.034 : 0.055, 12, 10), new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.35 }), N), 'beads'); root.add(beads);
  const BEAD = new THREE.Color(LINE ? (st.light ? '#8e8aa6' : '#9e98c0') : '#c3c8d4'), BEAD_HOT = new THREE.Color(LINE ? (st.light ? '#5b3bf0' : '#a995ff') : '#7a5cff');
  const R = rng(5), pd = Array.from({ length: N }, (_, i) => ({ s0: frac(i * 0.6180339887), ph: R() * TAU, rf: 0.7 + R() * 0.3, surv: i < 10 ? 4 : i < 20 ? 3 : i < 40 ? 2 : 1 }));
  const bm = new THREE.Matrix4(), bq = new THREE.Quaternion(), bs = new THREE.Vector3(), bp = new THREE.Vector3(), cc = new THREE.Color();
  for (let i = 0; i < N; i++) beads.setColorAt(i, BEAD);
  castAll(root); glass.castShadow = false; glass.receiveShadow = false; beads.castShadow = false;
  const labels = st.labels(lv.map(l => ({ obj: root, pos: V(l.r + 0.08, l.y, 0), html: l.txt, className: 'lbl-funnel', anchor: 'left', offset: [16, 0] })));
  let base = 0, baseY = 0;
  const place = () => { const { vw, vh } = visible(camera, 12); if (st.aspect > 1.1) { base = vw * 0.21; baseY = -0.15; holder.scale.setScalar(Math.min(0.78, vw * 0.055)); } else { base = -vw * 0.2; baseY = vh * 0.25; holder.scale.setScalar(Math.min(0.85, vw / 8.6)); } };
  st.onResize.push(place); place();
  st.add((t) => {
    holder.position.set(base, baseY, 0);
    root.rotation.x = 0.04 - st.pointer.sy * 0.06; root.rotation.z = st.pointer.sx * 0.03;
    for (let i = 0; i < N; i++) {
      const d = pd[i], s = frac(d.s0 + t / P), y = lerp(2.9, -2.8, s), r = profile(y) * d.rf * (d.surv === 4 && y < lv[3].y ? smooth((y + 2.8) / 1.0) : 1);
      const th = d.ph + s * TAU * 1.4, dieY = d.surv >= 4 ? -99 : lv[d.surv].y;
      let al = smooth((2.9 - y) / 0.4); if (y < dieY + 0.35) al *= smooth((y - dieY + 0.25) / 0.6);
      bp.set(Math.cos(th) * r, y, Math.sin(th) * r); bs.setScalar(Math.max(0.0001, al * (d.surv === 4 ? 1.35 : 1))); bm.compose(bp, bq, bs); beads.setMatrixAt(i, bm);
      cc.copy(d.surv === 4 && y < lv[2].y ? BEAD_HOT : BEAD); beads.setColorAt(i, cc);
    }
    beads.instanceMatrix.needsUpdate = true; beads.instanceColor.needsUpdate = true;
  });
  return st;
}


/* =========================================================
   Hero — an abstract market: rows of columns rising left to right, one series in violet
   ========================================================= */
export function marketsScene(container) {
  const st = createStage(container, { env: true, fov: 28, cam: [8.4, 6.2, 11.6] });
  if (!st) return null;
  const { scene, camera } = st;
  const P = 16, root = new THREE.Group(); scene.add(root);
  const room = studioRoom(scene, { y: 0, span: 8, light: [-4, 12, 7] }); root.add(room.floor);
  const NX = 9, NZ = 4, gap = 0.56, w = 0.36;
  const plinth = role(new THREE.Mesh(sharpBox(NX * gap + 0.44, 0.07, NZ * gap + 0.44, 0.012), new THREE.MeshPhysicalMaterial({ color: '#2a2a33', roughness: 0.4, metalness: 0.5 })), 'dark');
  plinth.position.y = 0.035; root.add(plinth);
  const geo = sharpBox(w, 1, w, 0.014).translate(0, 0.5, 0);
  const cols = [];
  for (let z = 0; z < NZ; z++) for (let x = 0; x < NX; x++) {
    const acc = z === 0;
    const m = role(new THREE.Mesh(geo, glossy(acc ? C.violet : C.cyan, 0.02)), acc ? 'accent' : 'neutral');
    m.position.set((x - (NX - 1) / 2) * gap, 0.07, ((NZ - 1) / 2 - z) * gap);
    const hb = (0.32 + 2.5 * Math.pow(x / (NX - 1), 1.3)) * (0.62 + 0.38 * z / (NZ - 1));
    cols.push({ m, x, z, hb }); root.add(m);
  }
  castAll(root);
  let trend = null, tip = null; const front = cols.filter(c => c.z === 0), tp = front.map(() => new THREE.Vector3());
  let pts = [];
  if (LINE) { trend = fineLine(st, front.map(c => c.m.position), lineAccent(st.light), { width: 2.1 }); root.add(trend); tip = marker(0.085); root.add(tip);
    pts = front.slice(0, -1).map(() => { const m = marker(0.045); root.add(m); return m; }); }
  const tgt = V(0, 0.9, 0);
  const place = (w2, h2) => { const W = w2 || st.w, H = h2 || st.h;
    if (st.aspect > 1.1) { camera.setViewOffset(W, H, -W * 0.245, H * 0.03, W, H); root.scale.setScalar(Math.min(0.95, 0.55 + 0.2 * st.aspect)); }
    else { camera.setViewOffset(W, H, 0, H * 0.325, W, H); root.scale.setScalar(Math.min(0.42, st.aspect * 0.8)); }
    camera.updateProjectionMatrix(); };
  st.onResize.push(place); place();
  st.add((t) => {
    const grow = RENDER_MODE ? 1 : smooth(t / 1.8);
    cols.forEach(c => { const wv = 0.92 + 0.08 * Math.sin(TAU * t / P * 2 + c.x * 0.55 + c.z * 1.2); c.m.scale.y = Math.max(0.02, c.hb * wv * grow); });
    if (trend) { front.forEach((c, i) => tp[i].set(c.m.position.x, c.m.position.y + c.m.scale.y + 0.17, c.m.position.z)); trend.geometry.setPositions(tp.flatMap(p => [p.x, p.y, p.z])); tip.position.copy(tp[tp.length - 1]); pts.forEach((m, i) => m.position.copy(tp[i])); }
    const a = 0.62 + 0.1 * Math.sin(TAU * t / P) + st.pointer.sx * 0.06, R = 14.6;
    camera.position.set(Math.sin(a) * R, 6.4 + st.pointer.sy * 0.25, Math.cos(a) * R);
    camera.lookAt(tgt);
  });
  return st;
}

export const SCENES = { markets: marketsScene, icon: iconScene, journey: journeyScene, orbit: orbitScene, conductor: conductorScene, network: networkScene, stack: stackScene, funnel: funnelScene, constellation: constellationScene, globe: globeScene, minority: minorityScene, majority: majorityScene, credit: creditScene };
