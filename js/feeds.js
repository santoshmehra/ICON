/* ICON Capital · Amatya Advisors — feeds for the IPO tracker, Media Center and Insights.
   Data lives in data/ipos.js, data/videos.js and data/insights.js, refreshed daily. */
(function () {
  'use strict';
  var D = window.ICON_DATA || {};
  var MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function day(iso) { var p = String(iso).split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); }
  function fmt(iso, year) { var d = day(iso); return d.getDate() + ' ' + MON[d.getMonth()] + (year ? ' ' + d.getFullYear() : ''); }
  function today() { var n = new Date(); return new Date(n.getFullYear(), n.getMonth(), n.getDate()); }
  var ARROW = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
  var PLAY = '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M7 4.5v15l13-7.5z"/></svg>';

  /* ---------- IPO tracker ---------- */
  function ipoStatus(x) {
    var t = today(), o = day(x.open), c = day(x.close);
    if (x.listed) return { k: 'listed', t: 'Listed ' + fmt(x.listed), order: 3 };
    if (t < o) return { k: 'soon', t: 'Opens ' + fmt(x.open), order: 2 };
    if (t <= c) return { k: 'open', t: t.getTime() === c.getTime() ? 'Closes today' : 'Open now', order: 1 };
    return { k: 'closed', t: 'Closed ' + fmt(x.close), order: 4 };
  }
  function renderIpos(el) {
    var list = (D.ipos || []).map(function (x) { return { x: x, s: ipoStatus(x) }; });
    list.sort(function (a, b) { return a.s.order - b.s.order || (day(a.x.open) - day(b.x.open)); });
    el.innerHTML = list.map(function (r) {
      var x = r.x, s = r.s;
      return '<article class="ipo-card">' +
        '<div class="ipo-top"><span class="ipo-status st-' + s.k + '">' + esc(s.t) + '</span><span class="ipo-seg seg-' + (x.seg === 'SME' ? 'sme' : 'main') + '">' + esc(x.seg) + '</span></div>' +
        '<h3>' + esc(x.name) + '</h3><span class="ipo-exch">' + esc(x.exch) + '</span>' +
        '<dl><div><dt>Issue dates</dt><dd>' + esc(fmt(x.open) + ' – ' + fmt(x.close)) + '</dd></div>' +
        '<div><dt>' + (x.listed ? 'Issue price' : 'Price band') + '</dt><dd>' + esc(x.band) + '</dd></div>' +
        (x.size ? '<div><dt>Issue size</dt><dd>' + esc(x.size) + '</dd></div>' : '') + '</dl></article>';
    }).join('');
    var up = document.querySelectorAll('[data-ipos-updated]');
    for (var i = 0; i < up.length; i++) up[i].textContent = D.iposUpdated ? fmt(D.iposUpdated, true) : '';
  }

  /* ---------- Videos ---------- */
  function thumbErr() {
    var img = this;
    if (!img.getAttribute('data-f')) { img.setAttribute('data-f', '1'); img.src = 'https://i.ytimg.com/vi/' + img.getAttribute('data-vid') + '/hqdefault.jpg'; return; }
    img.removeEventListener('error', thumbErr); if (img.parentNode) img.parentNode.classList.add('noimg'); img.remove();
  }
  function thumb(v) { return 'https://i.ytimg.com/vi/' + v.id + (v.kind === 'short' ? '/oardefault.jpg' : '/maxresdefault.jpg'); }
  function renderVideos(el) {
    var n = +(el.getAttribute('data-limit') || 0), list = (D.videos || []).slice(0, n || undefined);
    el.innerHTML = list.map(function (v) {
      return '<button class="vcard' + (v.kind === 'short' ? ' is-short' : '') + '" data-yt="' + esc(v.id) + '" data-cat="' + esc(v.cat) + '" aria-label="Play: ' + esc(v.title) + '">' +
        '<span class="vthumb"><img loading="lazy" alt="" src="' + thumb(v) + '" data-vid="' + esc(v.id) + '"><span class="vplay">' + PLAY + '</span><span class="vkind">' + (v.kind === 'short' ? 'Short' : 'Video') + '</span></span>' +
        '<span class="vmeta"><span class="vdate">' + esc(fmt(v.date, true)) + '</span><span class="vtitle">' + esc(v.title) + '</span></span></button>';
    }).join('');
    Array.prototype.forEach.call(el.querySelectorAll('img[data-vid]'), function (img) { img.addEventListener('error', thumbErr); });
  }
  function modal(id) {
    var m = document.createElement('div');
    m.className = 'vmodal';
    m.innerHTML = '<div class="vmodal-box"><button class="vmodal-x" aria-label="Close video">×</button><div class="vmodal-frame"><iframe src="https://www.youtube-nocookie.com/embed/' + encodeURIComponent(id) + '?autoplay=1&rel=0" title="Video" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe></div><a class="vmodal-link" href="https://www.youtube.com/watch?v=' + encodeURIComponent(id) + '" target="_blank" rel="noopener">Watch on YouTube ' + ARROW + '</a></div>';
    function close() { m.remove(); document.removeEventListener('keydown', key); }
    function key(e) { if (e.key === 'Escape') close(); }
    m.addEventListener('click', function (e) { if (e.target === m || e.target.closest('.vmodal-x')) close(); });
    document.addEventListener('keydown', key);
    document.body.appendChild(m);
  }

  /* ---------- Insights ---------- */
  var CATS = { IPO: 'IPOs & DRHPs', Markets: 'Listed companies & markets', Deals: 'Deals' };
  function renderInsights(el) {
    var n = +(el.getAttribute('data-limit') || 0), list = (D.insights || []).slice(0, n || undefined);
    el.innerHTML = list.map(function (x) {
      return '<a class="icard" href="' + esc(x.url) + '" target="_blank" rel="noopener" data-cat="' + esc(x.cat) + '">' +
        '<span class="icover"><img loading="lazy" alt="" src="' + esc(x.cover) + '"></span>' +
        '<span class="ibody"><span class="imeta"><span>' + esc(CATS[x.cat] || x.cat) + '</span><span>' + esc(fmt(x.date, true)) + '</span></span>' +
        '<span class="ititle">' + esc(x.title) + '</span><span class="iex">' + esc(x.excerpt) + '</span>' +
        '<span class="card-link">Read the full deck ' + ARROW + '</span></span></a>';
    }).join('');
  }

  /* ---------- sliders and filters ---------- */
  function sliders() {
    var bs = document.querySelectorAll('[data-slide]');
    for (var i = 0; i < bs.length; i++) bs[i].addEventListener('click', function () {
      var t = document.getElementById(this.getAttribute('data-target')); if (!t) return;
      var card = t.firstElementChild, step = card ? card.getBoundingClientRect().width + 20 : 300;
      t.scrollBy({ left: (this.getAttribute('data-slide') === 'next' ? 1 : -1) * step * 2, behavior: 'smooth' });
    });
  }
  function filters() {
    var groups = document.querySelectorAll('[data-filter-for]');
    for (var g = 0; g < groups.length; g++) (function (grp) {
      var target = document.getElementById(grp.getAttribute('data-filter-for'));
      grp.addEventListener('click', function (e) {
        var b = e.target.closest('button[data-filter]'); if (!b || !target) return;
        var f = b.getAttribute('data-filter'), all = grp.querySelectorAll('button');
        for (var i = 0; i < all.length; i++) all[i].classList.toggle('on', all[i] === b);
        var items = target.children;
        for (var j = 0; j < items.length; j++) items[j].style.display = (f === 'all' || items[j].getAttribute('data-cat') === f) ? '' : 'none';
      });
    })(groups[g]);
  }

  function init() {
    var e = document.querySelectorAll('[data-feed]');
    for (var i = 0; i < e.length; i++) {
      var k = e[i].getAttribute('data-feed');
      if (k === 'ipos') renderIpos(e[i]); else if (k === 'videos') renderVideos(e[i]); else if (k === 'insights') renderInsights(e[i]);
    }
    document.addEventListener('click', function (ev) { var b = ev.target.closest('[data-yt]'); if (b) { ev.preventDefault(); modal(b.getAttribute('data-yt')); } });
    sliders(); filters();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
