import { SCENES } from './scenes.js';
import { initUI } from './ui.js';

function webglOK() {
  try { const c = document.createElement('canvas'); return !!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl'))); } catch (e) { return false; }
}

function mount(el) {
  const fn = SCENES[el.dataset.scene];
  if (!fn) return;
  try { const st = fn(el); if (!st) el.classList.add('no-webgl'); }
  catch (err) { console.error('[ICON 3D]', err); el.classList.add('no-webgl'); }
  if (el.classList.contains('no-webgl')) fallback(el);
}
function fallback(el) { const v = el.querySelector('video.scene-fallback'); if (v) { v.muted = true; v.play().catch(() => {}); } }

window.ICON3D = { SCENES, mount };

if (!window.__RENDER_MODE) {
  const start = () => {
    initUI();
    const ok = webglOK();
    const els = [...document.querySelectorAll('[data-scene]')];
    if (!ok) { els.forEach(el => { el.classList.add('no-webgl'); fallback(el); }); return; }
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { io.unobserve(e.target); mount(e.target); } }), { rootMargin: '400px 0px' });
    els.forEach(el => io.observe(el));
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
}
