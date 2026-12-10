// ICON Capital — page behaviour (Dec 2026)
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

export function initUI() {
  // sticky nav
  const nav = $('.nav');
  if (nav) { const on = () => nav.classList.toggle('scrolled', window.scrollY > 24); window.addEventListener('scroll', on, { passive: true }); on(); }

  // mobile menu
  const burger = $('.nav-burger'), menu = $('.mobile-menu');
  if (burger && menu) {
    burger.addEventListener('click', () => { const o = menu.classList.toggle('open'); burger.classList.toggle('open', o); document.body.style.overflow = o ? 'hidden' : ''; burger.setAttribute('aria-expanded', o); });
    $$('a', menu).forEach(a => a.addEventListener('click', () => { menu.classList.remove('open'); burger.classList.remove('open'); document.body.style.overflow = ''; }));
  }

  // reveal on scroll
  const ro = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('visible'); ro.unobserve(e.target); } }), { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
  $$('.reveal').forEach(el => ro.observe(el));

  // count-up numbers, Indian grouping (2,065 · 4,950)
  const fmt = new Intl.NumberFormat('en-IN');
  const count = el => {
    const target = parseFloat(el.dataset.count), dec = (el.dataset.count.split('.')[1] || '').length, t0 = performance.now(), dur = 1700;
    const step = now => { const p = Math.min((now - t0) / dur, 1), e = 1 - Math.pow(1 - p, 3), v = target * e;
      el.textContent = dec ? v.toFixed(dec) : fmt.format(Math.round(v)); if (p < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  };
  const co = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { count(e.target); co.unobserve(e.target); } }), { threshold: 0.5 });
  $$('[data-count]').forEach(el => { el.textContent = fmt.format(parseFloat(el.dataset.count)); co.observe(el); });

  // accordions (+ hook for the 3D conductor)
  const openAcc = (item, force) => {
    const body = $('.acc-body', item), isOpen = item.classList.contains('open'), group = item.closest('[data-acc-group]');
    const open = force != null ? force : !isOpen;
    if (group && open) $$('.acc-item.open', group).forEach(o => { if (o !== item) { o.classList.remove('open'); $('.acc-body', o).style.maxHeight = null; } });
    item.classList.toggle('open', open); body.style.maxHeight = open ? body.scrollHeight + 'px' : null;
    if (group && window.__conductorHighlight) window.__conductorHighlight(open ? $$('.acc-item', group).indexOf(item) : -1);
  };
  $$('.acc-head').forEach(h => h.addEventListener('click', () => openAcc(h.closest('.acc-item'))));
  window.__openAcc = i => { const it = $$('[data-acc-group] .acc-item')[i]; if (it) { openAcc(it, true); it.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); } };

  // 3D tilt + glow on cards
  const fine = window.matchMedia('(pointer: fine)').matches;
  $$('.card, .tilt').forEach(card => {
    card.addEventListener('pointermove', e => {
      const r = card.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      card.style.setProperty('--mx', x * 100 + '%'); card.style.setProperty('--my', y * 100 + '%');
      if (fine && card.classList.contains('tilt')) card.style.transform = `perspective(900px) rotateX(${(0.5 - y) * 7}deg) rotateY(${(x - 0.5) * 9}deg) translateY(-4px)`;
    });
    card.addEventListener('pointerleave', () => { if (card.classList.contains('tilt')) card.style.transform = ''; });
  });

  // pinned journey: scroll progress drives the 3D comet and the steps
  const journey = $('.journey');
  if (journey) {
    const stage = $('[data-scene="journey"]', journey), steps = $$('.journey-steps li', journey), bar = $('.journey-bar i', journey);
    const upd = () => {
      const r = journey.getBoundingClientRect(), span = r.height - window.innerHeight;
      const p = Math.min(1, Math.max(0, -r.top / Math.max(1, span)));
      if (stage) stage._progress = p;
      const k = p < 0.36 ? 0 : p < 0.68 ? 1 : 2;
      steps.forEach((s, i) => s.classList.toggle('active', i === k));
      if (bar) bar.style.transform = `scaleY(${p})`;
    };
    window.addEventListener('scroll', upd, { passive: true }); window.addEventListener('resize', upd); upd();
  }

  // videos: play only while on screen; film button
  const vo = new IntersectionObserver(es => es.forEach(e => { const v = e.target; if (e.isIntersecting) { v.play().catch(() => {}); } else v.pause(); }), { threshold: 0.2 });
  $$('video[data-autoplay]').forEach(v => { v.muted = true; vo.observe(v); });
  $$('.film').forEach(f => {
    const v = $('video', f), b = $('.film-play', f);
    if (!v || !b) return;
    b.addEventListener('click', () => { f.classList.add('playing'); v.controls = true; v.muted = false; v.currentTime = 0; v.play().catch(() => { v.muted = true; v.play(); }); });
    v.addEventListener('ended', () => { f.classList.remove('playing'); v.controls = false; });
  });

  // contact form → email (no backend needed)
  const form = $('#contact-form');
  if (form) form.addEventListener('submit', e => {
    e.preventDefault();
    const f = form, subject = encodeURIComponent('Website enquiry — ' + f.interest.value);
    const body = encodeURIComponent(`Name: ${f.name.value}\nCompany: ${f.company.value}\nEmail: ${f.email.value}\nPhone: ${f.phone.value}\nInterest: ${f.interest.value}\n\n${f.message.value}`);
    window.location.href = `mailto:santosh@iconventures.in?subject=${subject}&body=${body}`;
  });

  // footer year
  $$('[data-year]').forEach(el => { el.textContent = new Date().getFullYear(); });
}
