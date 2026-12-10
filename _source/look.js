// ICON Capital — two finishes for the same 3D scenes.
//   'glass' : frosted glass, brushed metal and graphite, one violet accent, soft studio shadows
//   'line'  : fine line-work, like an engineering drawing — flat fills, 1px edges, violet accent
// The scenes are built once with neutral materials; applyLook() converts every object in place,
// so animation code that holds on to a material keeps working.
import * as THREE from 'three';
import { LineSegments2 } from 'three/examples/jsm/lines/LineSegments2.js';
import { LineSegmentsGeometry } from 'three/examples/jsm/lines/LineSegmentsGeometry.js';
import { LineMaterial } from 'three/examples/jsm/lines/LineMaterial.js';
import { Line2 } from 'three/examples/jsm/lines/Line2.js';
import { LineGeometry } from 'three/examples/jsm/lines/LineGeometry.js';

export const LOOK = (typeof window !== 'undefined' && window.__ICON_LOOK) || 'line';
const RENDERING = typeof window !== 'undefined' && !!window.__RENDER_MODE;
const STILL = typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
export const lineInk = light => new THREE.Color(light ? '#2b2840' : '#d9d4f2');
export const lineAccent = light => new THREE.Color(light ? '#5b3bf0' : '#a995ff');
// a fine polyline (optionally dashed) in screen-space pixels; used for flows, spokes and trend lines
export function fineLine(st, pts, color, { opacity = 1, dashed = false, dash = 0.14, gap = 0.11, width = 1.25 } = {}) {
  const lg = new LineGeometry(); lg.setPositions(pts.flatMap(p => [p.x, p.y, p.z]));
  const lm = new LineMaterial({ color, linewidth: width, transparent: true, opacity, dashed, dashSize: dash, gapSize: gap, worldUnits: false, depthTest: true });
  lm.resolution.set(st.w, st.h); st._lineMats.push(lm);
  const l = new Line2(lg, lm); l.computeLineDistances(); l.userData.lookLine = true; l.renderOrder = 3;
  return l;
}

const VIOLET = new THREE.Color('#6d48ff');
const hsl = {};
function roleOf(obj, mat) {
  if (obj.userData.role) return obj.userData.role;
  const c = mat.color; if (!c) return 'neutral';
  c.getHSL(hsl, THREE.SRGBColorSpace);
  const h = hsl.h * 360, s = hsl.s, l = hsl.l;
  if (s < 0.16) return l < 0.32 ? 'dark' : 'neutral';
  if (h >= 22 && h <= 62) return 'gold';
  if (h >= 238 && h < 280) return l < 0.26 ? 'dark' : 'accent';
  if (l < 0.26) return 'dark';
  return 'neutral';
}
// size in the object's own units: animated scales (things growing in, popping up) don't change what an object is
function worldRadius(obj) {
  const g = obj.geometry; if (!g) return 1;
  if (!g.boundingSphere) g.computeBoundingSphere();
  return g.boundingSphere.radius;
}
// keep highlight animations (emissiveIntensity) meaningful in each finish
function wrapHighlight(m, apply) {
  // the highlight is the original glow strength: intensity x brightness of the original emissive colour
  if (m.userData._k == null) { const e = m.emissive; m.userData._k = e ? Math.max(e.r, e.g, e.b) : 0; m.userData._raw = m.emissiveIntensity != null ? m.emissiveIntensity : 0; }
  const k = m.userData._k;
  m.userData._ei = 0;
  Object.defineProperty(m, 'emissiveIntensity', { configurable: true, get() { return m.userData._ei; }, set(v) { m.userData._raw = v; apply(v * k); } });
  apply(m.userData._raw * k);
}

/* ---------------- A · glass & metal ---------------- */
function glassMaterial(o, m, light) {
  const r = roleOf(o, m), small = o.isInstancedMesh || worldRadius(o) < 0.09;
  if (m.isMeshBasicMaterial) {
    m.color.set(r === 'accent' ? '#7a5cff' : r === 'gold' ? '#c9a86a' : light ? '#9aa1b2' : '#c3c7d4');
    return;
  }
  if (!(m.isMeshStandardMaterial)) return;
  const P = m.isMeshPhysicalMaterial;
  if (P) { m.iridescence = 0; m.sheen = 0; m.clearcoat = 0.35; m.clearcoatRoughness = 0.25; }
  m.envMapIntensity = 1.0;
  if (r === 'veil') { m.color.set('#ffffff'); m.roughness = 0.05; m.metalness = 0; if (P) m.transmission = 0; m.transparent = true; m.opacity = light ? 0.1 : 0.08; return; }
  if (r === 'beads') { m.color.set('#ffffff'); m.metalness = 0.55; m.roughness = 0.3; return; }
  if (small) {
    if (r === 'gold') { m.color.set('#c9a86a'); m.metalness = 1; m.roughness = 0.28; }
    else if (r === 'accent' || r === 'neutral') { m.color.set(r === 'accent' ? '#6f5bd8' : '#a7adbd'); m.metalness = r === 'accent' ? 0.3 : 1; m.roughness = 0.3; }
    else { m.color.set('#3b3a44'); m.metalness = 0.6; m.roughness = 0.4; }
  } else if (r === 'gold') { m.color.set('#c9a86a'); m.metalness = 1; m.roughness = 0.3; }
  else if (r === 'dark') { m.color.set(light ? '#34333c' : '#4a4858'); m.metalness = 0.55; m.roughness = 0.38; }
  else if (r === 'stone') { m.color.set(light ? '#dfe0e6' : '#3a3946'); m.metalness = 0.7; m.roughness = 0.42; }
  else if (P) {
    const acc = r === 'accent';
    m.color.set(acc ? '#efeaff' : '#ffffff');
    m.metalness = 0; m.roughness = acc ? 0.22 : 0.3;
    m.transmission = 1; m.thickness = 1.4; m.ior = 1.5;
    m.attenuationColor.set(acc ? '#6d48ff' : (light ? '#a9b3c9' : '#8e9ab8')); m.attenuationDistance = acc ? 2.1 : 1.3;
    m.specularIntensity = 1; m.clearcoat = 0.5; m.clearcoatRoughness = 0.18;
  } else {
    m.color.set(r === 'accent' ? '#6d48ff' : light ? '#d9dbe2' : '#6b6c78'); m.metalness = r === 'accent' ? 0.2 : 0.85; m.roughness = 0.36;
  }
  wrapHighlight(m, v => { m.emissive.copy(VIOLET); m.userData._ei = Math.min(0.22, Math.max(0, (v - 0.05) * 0.6)); });
}

/* ---------------- B · line-work ---------------- */
function lineMaterial(st, color, opacity = 1) {
  const lm = new LineMaterial({ color, linewidth: 1.15, transparent: true, opacity, depthTest: true, worldUnits: false });
  lm.resolution.set(st.w, st.h); st._lineMats.push(lm); return lm;
}
function circleSegments(r, n = 128) {
  const p = []; for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2, b = ((i + 1) / n) * Math.PI * 2; p.push(Math.cos(a) * r, Math.sin(a) * r, 0, Math.cos(b) * r, Math.sin(b) * r, 0); }
  return p;
}
function lineLook(st, o, m, light) {
  const bg = new THREE.Color(light ? '#f6f5fa' : '#07040d');
  const ink = new THREE.Color(light ? '#2b2840' : '#d9d4f2');
  const r = roleOf(o, m), acc = r === 'accent' || r === 'gold';
  const lineCol = acc ? new THREE.Color(light ? '#5b3bf0' : '#a995ff') : ink;
  const fill = acc ? bg.clone().lerp(VIOLET, light ? 0.1 : 0.16) : bg.clone().lerp(ink, 0.025);
  const rad = worldRadius(o);
  const geo = o.geometry, type = geo && geo.type;
  const thin = (type === 'CylinderGeometry' && geo.parameters.radiusTop < 0.05 && geo.parameters.radiusBottom < 0.05);
  const dot = o.isInstancedMesh || rad < 0.09 || thin || (type === 'SphereGeometry' && rad < 0.2);
  // flat fill: no lighting, colour comes from emissive only
  const flat = c => {
    if (m.isMeshStandardMaterial) {
      m.color.setRGB(0, 0, 0); m.metalness = 0; m.roughness = 1; m.envMapIntensity = 0;
      if (m.isMeshPhysicalMaterial) { m.clearcoat = 0; m.iridescence = 0; m.sheen = 0; m.transmission = 0; m.specularIntensity = 0; }
      const base = c.clone();
      wrapHighlight(m, v => { m.emissive.copy(base).lerp(light ? new THREE.Color('#e4dcff') : new THREE.Color('#2a1f55'), Math.min(1, Math.max(0, (v - 0.06) * 3))); m.userData._ei = 1; });
    } else if (m.isMeshBasicMaterial) m.color.copy(c);
  };
  o.castShadow = false; o.receiveShadow = false;
  if (r === 'veil') {
    flat(bg); m.transparent = true; m.opacity = 0; m.depthWrite = false;
    const e = new THREE.EdgesGeometry(geo, 12), segs = Array.from(e.attributes.position.array); e.dispose();
    if (segs.length) { const lg = new LineSegmentsGeometry(); lg.setPositions(segs); const ln = new LineSegments2(lg, lineMaterial(st, ink, 0.35)); ln.userData.lookLine = true; o.add(ln);
      ln.computeLineDistances(); const de = lg.attributes.instanceDistanceEnd; st._lineSync.push({ o, m: { transparent: false }, ln, baseOp: 0.35, len: de ? de.getX(de.count - 1) : 1, keepHidden: true }); }
    return;
  }
  if (r === 'beads') { o.material = new THREE.MeshBasicMaterial({ color: 0xffffff }); return; }
  if (dot) { flat(acc ? lineCol : ink.clone().lerp(bg, 0.15)); return; }
  flat(fill);
  m.polygonOffset = true; m.polygonOffsetFactor = 1; m.polygonOffsetUnits = 1;
  let segs;
  if (type === 'TorusGeometry') {
    // a ring is drawn as one fine circle; its own fill is hidden (on a copy, so shared materials stay visible)
    segs = circleSegments(geo.parameters.radius);
    const mc = m.clone(); o.material = mc; mc.transparent = true; mc.opacity = 0; mc.depthWrite = false; mc.colorWrite = false;
  }
  else { const e = new THREE.EdgesGeometry(geo, 24); segs = Array.from(e.attributes.position.array); e.dispose(); }
  if (!segs.length) return;
  const lg = new LineSegmentsGeometry(); lg.setPositions(segs);
  const baseOp = acc ? 1 : 0.9;
  const ln = new LineSegments2(lg, lineMaterial(st, lineCol, baseOp));
  ln.userData.lookLine = true; ln.renderOrder = 2; o.add(ln);
  ln.computeLineDistances(); const de = lg.attributes.instanceDistanceEnd, len = de ? de.getX(de.count - 1) : 1;
  st._lineSync.push({ o, m: o.material, ln, baseOp, len, keepHidden: type === 'TorusGeometry' });
}

/* ---------------- apply to a stage ---------------- */
export function prepareStage(st, light) {
  st._lineMats = []; st._lineSync = []; st._seen = new WeakSet(); st._grids = [];
  st._reveal = { start: null, done: RENDERING || STILL || LOOK !== 'line' };
  st.container.classList.add('look-' + LOOK);
  if (st._reveal.done) st.container.classList.add('drawn');
  if (LOOK === 'line') {
    st.renderer.toneMapping = THREE.NoToneMapping;
    st.renderer.shadowMap.enabled = false;
    st.onResize.push((w, h) => st._lineMats.forEach(lm => lm.resolution.set(w, h)));
  }
}
export function applyLook(st, light) {
  const list = [];
  st.scene.traverse(o => { if (!st._seen.has(o) && !o.userData.lookLine) list.push(o); });
  for (const o of list) {
    st._seen.add(o);
    if (o.isSprite) { if (LOOK === 'line') o.visible = false; continue; }
    if (o.isLight) { continue; }
    const m = o.material; if (!m || Array.isArray(m)) continue;
    if (m.blending === THREE.AdditiveBlending) { if (LOOK === 'line' && o.isPoints) o.visible = false; continue; }
    if (m.isShadowMaterial) {
      if (LOOK === 'line') {
        o.visible = false;
        const grid = new THREE.GridHelper(26, 26, light ? 0x2b2840 : 0xd9d4f2, light ? 0x2b2840 : 0xd9d4f2);
        grid.material.transparent = true; grid.material.opacity = light ? 0.06 : 0.07; grid.material.depthWrite = false;
        grid.position.copy(o.position); grid.position.y += 0.001; grid.userData.lookLine = true; o.parent.add(grid);
        grid.userData.op = grid.material.opacity; st._grids.push(grid);
      }
      continue;
    }
    if (o.isLine || o.isLineSegments) {
      if (m.color) { const r = roleOf(o, m); m.color.set(r === 'accent' ? '#6d48ff' : r === 'gold' ? (LOOK === 'line' ? '#6d48ff' : '#b8955a') : light ? '#6a6680' : '#b9b3d6'); }
      continue;
    }
    if (!o.isMesh) continue;
    if (LOOK === 'glass') glassMaterial(o, m, light); else lineLook(st, o, m, light);
    m.needsUpdate = true;
  }
}
// the drawing draws itself in the first time a stage comes into view: each object's edges are traced
// in order (a dash that grows to the full length), the drafting grid fades up, then the labels appear
function revealAmount(st) {
  const R = st._reveal;
  if (R.done) return 1;
  if (R.start == null) {
    const r = st.container.getBoundingClientRect(), vh = window.innerHeight || 800;
    if (r.top > vh * 0.92 || r.bottom < vh * 0.05) return 0;
    R.start = R.last = performance.now(); R.el = 0;
  }
  // time is counted frame by frame (at most 50 ms a frame), so a slow first frame doesn't skip the drawing
  const now = performance.now(); R.el += Math.min(50, now - R.last); R.last = now;
  const x = Math.min(1, R.el / 1900), k = x * x * (3 - 2 * x);
  if (x > 0.62) st.container.classList.add('drawn');
  if (x >= 1) { R.done = true; for (const s of st._lineSync) s.ln.material.dashed = false; }
  return k;
}
export function syncLook(st) {
  if (LOOK !== 'line') return;
  const k = revealAmount(st), drawing = !st._reveal.done;
  for (const g of st._grids) g.material.opacity = g.userData.op * k;
  for (const s of st._lineSync) {
    const op = s.m.transparent && !s.keepHidden ? s.m.opacity : 1;
    const lm = s.ln.material;
    lm.opacity = s.baseOp * op;
    s.ln.visible = op > 0.02 && k > 0.001;
    if (drawing) { if (!lm.dashed) lm.dashed = true; lm.dashSize = Math.max(1e-4, k * (s.len || 1) * 1.001); lm.gapSize = 1e6; lm.dashOffset = 0; }
  }
}
