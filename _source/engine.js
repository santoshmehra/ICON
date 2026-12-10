// ICON Capital — shared WebGL stage (three.js)
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { LOOK, prepareStage, applyLook, syncLook, fineLine, lineInk, lineAccent } from './look.js';
export { LOOK, fineLine, lineInk, lineAccent };

export { THREE };
export const TAU = Math.PI * 2;
export const C = {
  violet: new THREE.Color('#6D48FF'),
  violetSoft: new THREE.Color('#9A82FF'),
  cyan: new THREE.Color('#3EC9FF'),
  magenta: new THREE.Color('#D766FF'),
  sky: new THREE.Color('#B8E9FF'),
  gold: new THREE.Color('#E8C47C'),
  ink: new THREE.Color('#07040d'),
};
export const PALETTE = [C.violet, C.cyan, C.magenta, C.violetSoft, C.sky];

export const RENDER_MODE = typeof window !== 'undefined' && !!window.__RENDER_MODE;
// visual style: 'night' (glow, star dust) or 'studio-dark' / 'studio-light' (grounded objects, real light and soft shadows)
export const STYLE = (typeof window !== 'undefined' && window.__ICON_STYLE) || 'studio';
export const STUDIO = STYLE !== 'night';
// Light or dark studio is decided per stage: a scene inside a white (.lt) section is lit as a light studio,
// one in the dark top band (hero) as a dark studio. A render can force either with ?style=studio-light|studio.
export let LIGHT = STYLE === 'studio-light';
export const STUDIO_BG = '#07040d';
export const STAGE_BG = '#110b1d';
export const LIGHT_BG = '#f6f5fa';
function stageIsLight(container) {
  const forced = typeof window !== 'undefined' && window.__ICON_STYLE;
  if (forced === 'studio-light') return true;
  if (forced) return false;
  return !!(container && container.closest && container.closest('.lt') && !container.closest('.dk'));
}
const REDUCED = typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const IS_SMALL = typeof window !== 'undefined' && window.innerWidth < 760;

// deterministic pseudo-random (so video loops are repeatable)
export function rng(seed = 1) {
  let s = seed >>> 0;
  return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

let glowTex = null;
export function glowTexture() {
  if (glowTex) return glowTex;
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const g = c.getContext('2d');
  const grd = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  grd.addColorStop(0, 'rgba(255,255,255,1)');
  grd.addColorStop(0.18, 'rgba(255,255,255,0.75)');
  grd.addColorStop(0.45, 'rgba(255,255,255,0.18)');
  grd.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = grd; g.fillRect(0, 0, 128, 128);
  glowTex = new THREE.CanvasTexture(c);
  glowTex.colorSpace = THREE.SRGBColorSpace;
  return glowTex;
}

export function glowSprite(color, scale = 1, opacity = 1) {
  const m = new THREE.SpriteMaterial({ map: glowTexture(), color, transparent: true, opacity, depthWrite: false, blending: THREE.AdditiveBlending });
  const s = new THREE.Sprite(m); s.scale.setScalar(scale); return s;
}

// Soft round points with per-point colour, size and alpha
export function pointsMaterial({ size = 1, additive = true } = {}) {
  return new THREE.ShaderMaterial({
    uniforms: { uSize: { value: size }, uPR: { value: 1 } },
    vertexShader: `
      attribute float aSize; attribute float aAlpha;
      varying vec3 vColor; varying float vAlpha;
      uniform float uSize; uniform float uPR;
      void main(){
        vColor = color; vAlpha = aAlpha;
        vec4 mv = modelViewMatrix * vec4(position,1.0);
        gl_PointSize = aSize * uSize * uPR * (12.0 / -mv.z);
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: `
      varying vec3 vColor; varying float vAlpha;
      void main(){
        vec2 d = gl_PointCoord - 0.5; float r = length(d);
        float a = smoothstep(0.5, 0.0, r); a = pow(a, 1.6);
        gl_FragColor = vec4(vColor * (0.6 + 0.8*a), a * vAlpha);
      }`,
    transparent: true, depthWrite: false,
    blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending,
    vertexColors: true,
  });
}

export function makePoints(n, { size = 1, additive = true } = {}) {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3));
  g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(n * 3), 3));
  g.setAttribute('aSize', new THREE.BufferAttribute(new Float32Array(n).fill(1), 1));
  g.setAttribute('aAlpha', new THREE.BufferAttribute(new Float32Array(n).fill(1), 1));
  const mat = pointsMaterial({ size, additive });
  const p = new THREE.Points(g, mat); p.frustumCulled = false;
  return p;
}

// HTML labels projected from 3D positions
export function makeLabels(container, defs) {
  const layer = document.createElement('div');
  layer.className = 'stage-labels';
  container.appendChild(layer);
  const v = new THREE.Vector3();
  const items = defs.map(d => {
    const el = document.createElement(d.href ? 'a' : 'div');
    el.className = 'stage-label ' + (d.className || '');
    el.innerHTML = d.html;
    if (d.href) el.href = d.href;
    if (d.onClick) el.addEventListener('click', d.onClick);
    layer.appendChild(el);
    return { el, obj: d.obj || null, pos: d.pos ? d.pos.clone() : new THREE.Vector3(), def: d };
  });
  return {
    items,
    update(camera, w, h) {
      for (const it of items) {
        if (it.obj) { v.copy(it.pos); it.obj.localToWorld(v); } else v.copy(it.pos);
        v.project(camera);
        const x = (v.x * 0.5 + 0.5) * w, y = (-v.y * 0.5 + 0.5) * h;
        const hidden = v.z > 1 || (it.def.hideBehind && it.def.hideBehind(v));
        const o = it.def.offset || [0, 0], an = it.def.anchor === 'left' ? '0%' : '-50%';
        it.el.style.transform = `translate(${an},-50%) translate(${(x + o[0]).toFixed(1)}px,${(y + o[1]).toFixed(1)}px)`;
        it.el.style.opacity = hidden ? 0 : (it.alpha != null ? it.alpha : 1);
      }
    }
  };
}

const stages = [];
if (typeof window !== 'undefined') {
  window.__stages = stages;
  // used by the video renderer: draw every stage at an exact time
  window.__renderAt = (t, progress) => {
    for (const s of stages) { if (progress != null) s.progress = s.heroProgress = progress; s.frame(t); }
  };
}

export function createStage(container, opts = {}) {
  const {
    fov = 35, cam = [0, 0, 10], bloom = true, bloomStrength = 0.65, bloomRadius = 0.55,
    bloomThreshold = 0.12, env = false, bg = '#07040d', maxDpr = 1.75, exposure = 1.0, tone = 'aces',
  } = opts;
  LIGHT = STUDIO && stageIsLight(container);
  const useBloom = bloom && !STUDIO, bgc = STUDIO ? ((typeof window !== 'undefined' && window.__BG_OVERRIDE) || (LIGHT ? LIGHT_BG : (opts.studioBg || STUDIO_BG))) : bg, toneUse = STUDIO ? 'neutral' : tone;
  if (STUDIO) container.classList.add(LIGHT ? 'studio-light' : 'studio-dark');
  const canvas = document.createElement('canvas');
  canvas.className = 'stage-canvas';
  container.prepend(canvas);
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: 'high-performance', preserveDrawingBuffer: RENDER_MODE });
  } catch (e) { canvas.remove(); container.classList.add('no-webgl'); return null; }
  if (!renderer.getContext()) { canvas.remove(); container.classList.add('no-webgl'); return null; }

  const dpr = RENDER_MODE ? 1 : Math.min(window.devicePixelRatio || 1, IS_SMALL ? 1.5 : maxDpr);
  renderer.setPixelRatio(dpr);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = toneUse === 'neutral' ? THREE.NeutralToneMapping : THREE.ACESFilmicToneMapping;
  if (STUDIO) { renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; }
  renderer.toneMappingExposure = exposure;
  renderer.setClearColor(new THREE.Color(bgc), 1);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(fov, 1, 0.1, 300);
  camera.position.set(...cam);

  if (env || LOOK === 'glass') {
    const pm = new THREE.PMREMGenerator(renderer);
    scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
    pm.dispose();
  }

  let composer = null, bloomPass = null;
  if (useBloom) {
    composer = new EffectComposer(renderer);
    composer.addPass(new RenderPass(scene, camera));
    bloomPass = new UnrealBloomPass(new THREE.Vector2(256, 256), IS_SMALL ? bloomStrength * 0.8 : bloomStrength, bloomRadius, bloomThreshold);
    composer.addPass(bloomPass);
    composer.addPass(new OutputPass());
  }

  const stage = {
    THREE, scene, camera, renderer, composer, container, canvas, light: LIGHT, _fr: 0,
    w: 1, h: 1, aspect: 1, small: IS_SMALL,
    pointer: { x: 0, y: 0, sx: 0, sy: 0 },
    progress: 0, heroProgress: 0, visible: true, updates: [], labelSets: [],
    onResize: [],
    add(fn) { this.updates.push(fn); },
    labels(defs) { const l = makeLabels(container, defs); this.labelSets.push(l); return l; },
    resize() {
      const r = container.getBoundingClientRect();
      const w = Math.max(2, Math.round(r.width)), h = Math.max(2, Math.round(r.height));
      if (w === this.w && h === this.h) return;
      this.w = w; this.h = h; this.aspect = w / h;
      renderer.setSize(w, h, false);
      canvas.style.width = w + 'px'; canvas.style.height = h + 'px';
      if (composer) { composer.setSize(w, h); composer.setPixelRatio(dpr); }
      camera.aspect = w / h; camera.updateProjectionMatrix();
      this.onResize.forEach(f => f(w, h));
    },
    frame(t) {
      this.resize();
      const p = this.pointer;
      p.sx += (p.x - p.sx) * (RENDER_MODE ? 1 : 0.045);
      p.sy += (p.y - p.sy) * (RENDER_MODE ? 1 : 0.045);
      for (const u of this.updates) u(t, this);
      if (this._fr < 3 || this._fr % 30 === 0) applyLook(this, this.light);
      this._fr++; syncLook(this);
      if (composer) composer.render(); else renderer.render(scene, camera);
      for (const l of this.labelSets) l.update(camera, this.w, this.h);
    },
  };
  prepareStage(stage, LIGHT);
  stages.push(stage);
  stage.resize();

  if (!RENDER_MODE) {
    window.addEventListener('resize', () => stage.resize());
    window.addEventListener('pointermove', e => {
      stage.pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
      stage.pointer.y = -((e.clientY / window.innerHeight) * 2 - 1);
    }, { passive: true });
    const io = new IntersectionObserver(es => es.forEach(e => { stage.visible = e.isIntersecting; }), { rootMargin: '120px' });
    io.observe(container);
    const t0 = performance.now();
    const tick = () => {
      requestAnimationFrame(tick);
      if (!stage.visible || document.hidden) return;
      const r = container.getBoundingClientRect(), vh = window.innerHeight;
      stage.progress = Math.min(1, Math.max(0, (vh - r.top) / (vh + r.height)));
      stage.heroProgress = Math.min(1, Math.max(0, -r.top / Math.max(1, r.height)));
      const t = REDUCED ? 2.0 : (performance.now() - t0) / 1000;
      stage.frame(t);
    };
    if (REDUCED) { stage.frame(2.0); setTimeout(() => stage.frame(2.0), 300); window.addEventListener('scroll', () => stage.visible && stage.frame(2.0), { passive: true }); }
    else requestAnimationFrame(tick);
  }
  container.classList.add('has-webgl');
  return stage;
}

// helpers
export const lerp = (a, b, t) => a + (b - a) * t;
export const clamp01 = x => Math.min(1, Math.max(0, x));
export const smooth = x => { x = clamp01(x); return x * x * (3 - 2 * x); };

// a soft studio: sky/ground fill, one key light casting soft shadows onto an invisible floor
export function studioRoom(scene, { y = -0.3, size = 60, light = [4, 10, 7], span = 9 } = {}) {
  scene.add(new THREE.HemisphereLight(0xffffff, LIGHT ? 0xd8d3e8 : 0x2a2140, LIGHT ? 1.15 : 0.95));
  if (!LIGHT) { const rim = new THREE.DirectionalLight(0xb9a8ff, 0.9); rim.position.set(-5, 6, -9); scene.add(rim); }
  const sun = new THREE.DirectionalLight(0xffffff, LIGHT ? 1.7 : 1.4); sun.position.set(...light); sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048); const c = sun.shadow.camera; c.left = -span; c.right = span; c.top = span; c.bottom = -span; c.near = 0.5; c.far = 50;
  sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.02; scene.add(sun); scene.add(sun.target);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(size, size), new THREE.ShadowMaterial({ opacity: LIGHT ? 0.17 : 0.4 }));
  floor.rotation.x = -Math.PI / 2; floor.position.y = y; floor.receiveShadow = true; scene.add(floor);
  return { sun, floor };
}
export function castAll(root) { root.traverse(o => { if (o.isMesh && !(o.material && o.material.blending === THREE.AdditiveBlending)) { o.castShadow = true; o.receiveShadow = true; } }); }
