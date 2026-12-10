#!/usr/bin/env python3
"""Generates the Dec 2026 pages for iconventures.in (shared nav + footer)."""
import os

OUT = os.path.join(os.path.dirname(__file__), 'site')
LOOK = os.environ.get('ICON_LOOK', 'line')
VER = '20261210'

I = {
 'arrow': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
 'rupee': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>',
 'chart': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 3v18h18"/><path d="m7 14 4-4 4 4 5-6"/></svg>',
 'pe': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20 7h-9M14 17H5"/><circle cx="17" cy="17" r="3"/><circle cx="7" cy="7" r="3"/></svg>',
 'card': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="6" width="18" height="13" rx="2"/><path d="M3 10h18M7 15h4"/></svg>',
 'shield': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>',
 'shieldok': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/></svg>',
 'flask': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M10 2v7.31L4.34 19.1A2 2 0 0 0 6.07 22h11.86a2 2 0 0 0 1.73-2.9L14 9.31V2"/><path d="M8.5 2h7M7 16h10"/></svg>',
 'sun': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"/></svg>',
 'truck': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M10 17h4V5H2v12h3"/><path d="M20 17h2v-3.34a4 4 0 0 0-1.17-2.83L19 9h-5v8h1"/><circle cx="7.5" cy="17.5" r="2.5"/><circle cx="17.5" cy="17.5" r="2.5"/></svg>',
 'chip': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="4" width="16" height="16" rx="2"/><path d="M9 9h6v6H9zM9 1v3M15 1v3M9 20v3M15 20v3M1 9h3M1 15h3M20 9h3M20 15h3"/></svg>',
 'heart': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M19.5 12.57 12 20l-7.5-7.43A5 5 0 1 1 12 6.01a5 5 0 1 1 7.5 6.56z"/><path d="M8 12h2l1.5-3 2 6L15 12h1.5"/></svg>',
 'bag': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><path d="M3 6h18M16 10a4 4 0 0 1-8 0"/></svg>',
 'bank': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 21h18M4 21V8l8-5 8 5v13M9 21v-4a3 3 0 0 1 6 0v4M9 12h.01M15 12h.01"/></svg>',
 'target': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/></svg>',
 'people': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/></svg>',
 'clock': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/></svg>',
 'repeat': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M17 2.1l4 4-4 4"/><path d="M3 12.2v-2a4 4 0 0 1 4-4h12.8M7 21.9l-4-4 4-4"/><path d="M21 11.8v2a4 4 0 0 1-4 4H4.2"/></svg>',
 'case': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/></svg>',
 'pin': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>',
 'mail': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-10 6L2 7"/></svg>',
 'phone': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z"/></svg>',
 'play': '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M7 4.5v15l13-7.5z"/></svg>',
 'linkedin': '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.86 0-2.14 1.45-2.14 2.94v5.67H9.34V9h3.42v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28zM5.34 7.43a2.07 2.07 0 1 1 0-4.13 2.07 2.07 0 0 1 0 4.13zM7.12 20.45H3.56V9h3.56v11.45zM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0z"/></svg>',
 'youtube': '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.6 12 3.6 12 3.6s-7.5 0-9.4.5A3 3 0 0 0 .5 6.2 31 31 0 0 0 0 12a31 31 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.5 9.4.5 9.4.5s7.5 0 9.4-.5a3 3 0 0 0 2.1-2.1A31 31 0 0 0 24 12a31 31 0 0 0-.5-5.8zM9.6 15.6V8.4l6.2 3.6-6.2 3.6z"/></svg>',
 'instagram': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="2.5" y="2.5" width="19" height="19" rx="5.5"/><circle cx="12" cy="12" r="4.2"/><circle cx="17.6" cy="6.4" r=".6" fill="currentColor"/></svg>',
 'chev': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>',
 'layers': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m12 2 10 5-10 5L2 7z"/><path d="m2 17 10 5 10-5M2 12l10 5 10-5"/></svg>',
 'bell': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.7 21a2 2 0 0 1-3.4 0"/></svg>',
 'users': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/></svg>',
}
A = I['arrow']

NAV = [('index.html', 'Home'), ('about.html', 'About Us'), ('SERVICES', 'Services'), ('insights.html', 'Insights'), ('media.html', 'Media Center')]
SERVICES = [('ipo-advisory.html', 'layers', 'Mainboard IPO Advisory', 'Readiness to listing on the NSE and BSE main boards'),
            ('ipo-advisory.html#platforms', 'bell', 'SME IPO Advisory', 'Listings on NSE Emerge and BSE SME, and migration to the main board'),
            ('icon-capital.html', 'rupee', 'Pre-IPO Funding', 'Growth capital through ICON Capital Trust and our investor network'),
            ('private-equity.html', 'pe', 'Private Equity &amp; M&amp;A', 'Minority raises, control transactions and secondaries'),
            ('private-credit.html', 'card', 'Private Credit', 'Venture debt, mezzanine and special situations'),
            ('ipo-advisory.html#roadmap', 'target', 'IPO Execution', 'Project management across finance, secretarial and legal workstreams')]
SVC_PAGES = {'ipo-advisory.html', 'private-equity.html', 'private-credit.html', 'icon-capital.html'}
SOC = [('https://www.linkedin.com/company/iconbyamatya/', 'linkedin', 'ICON by Amatya on LinkedIn'),
       ('https://www.youtube.com/@capitalmarketsbyicon', 'youtube', 'Capital Markets by ICON on YouTube'),
       ('https://www.instagram.com/capitalmarketsbyicon/', 'instagram', 'Capital Markets by ICON on Instagram')]
def soc_links(cls='soc'):
    return ''.join(f'<a class="{cls}" href="{h}" target="_blank" rel="noopener" aria-label="{t}" title="{t}">{I[k]}</a>' for h, k, t in SOC)


def head(title, desc):
    return f'''<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>{title}</title>
<meta name="description" content="{desc}">
<meta name="author" content="Amatya Advisors Private Limited">
<meta name="theme-color" content="#07040d">
<meta property="og:type" content="website">
<meta property="og:site_name" content="ICON Capital · Amatya Advisors">
<meta property="og:title" content="{title}">
<meta property="og:description" content="{desc}">
<meta property="og:image" content="https://iconventures.in/assets/og-image.jpg">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" type="image/png" href="assets/icon-logo.png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Sorts+Mill+Goudy:ital@0;1&display=swap" rel="stylesheet">
<link href="https://fonts.cdnfonts.com/css/goudy-old-style" rel="stylesheet">
<link rel="stylesheet" href="css/style.css?v={VER}">
</head>
<body>
'''


def nav(active):
    def item(h, n):
        if h == 'SERVICES':
            mega = ''.join(f'<a href="{u}"><span class="mi">{I[ic]}</span><span><b>{t}</b><span class="d">{d}</span></span></a>' for u, ic, t, d in SERVICES)
            return f'<div class="nav-drop{" active" if active in SVC_PAGES else ""}"><button aria-haspopup="true">Services {I["chev"]}</button><div class="mega">{mega}</div></div>'
        return f'<a href="{h}"{" class=\"active\"" if h == active else ""}>{n}</a>'
    links = ''.join(item(h, n) for h, n in NAV)
    mob = ''
    for h, n in NAV:
        if h == 'SERVICES':
            mob += ''.join(f'<a class="mm-sub" href="{u}">{t}</a>' for u, ic, t, d in SERVICES)
        else:
            mob += f'<a href="{h}"{" class=\"active\"" if h == active else ""}>{n}</a>'
    mob += '<a href="contact.html">Contact Us</a>'
    return f'''<nav class="nav" aria-label="Main">
  <div class="topbar">
    <div class="topbar-inner">
      <div class="topbar-info"><span class="hide-m">Mainboard &amp; SME IPOs · Private Equity · Private Credit</span><a class="tb-mail" href="mailto:santosh@iconventures.in">{I['mail']}santosh@iconventures.in</a><a href="tel:+919000066774">{I['phone']}+91 90000 66774</a></div>
      <div class="topbar-right">{soc_links()}<a class="topbar-cta" href="contact.html">Book a consultation</a></div>
    </div>
  </div>
  <div class="nav-inner">
    <a href="index.html" class="nav-logo" aria-label="ICON Capital home"><img src="assets/brand-logo.png" alt="ICON Capital by Amatya Advisors"></a>
    <div class="nav-links">{links}<a href="contact.html" class="nav-cta">Contact Us</a></div>
    <button class="nav-burger" aria-label="Open menu" aria-expanded="false"><span></span><span></span><span></span></button>
  </div>
</nav>
<div class="mobile-menu">{mob}<div class="mm-soc">{soc_links()}</div></div>
'''


FOOT = f'''<footer class="footer">
  <div class="container">
    <div class="footer-grid v3">
      <div class="footer-brand">
        <img src="assets/brand-logo.png" alt="ICON Capital">
        <p>Capital markets and investment advisory for growth companies across South India: mainboard and SME IPOs, pre-IPO funding, private equity, private credit and ICON Capital Trust.</p>
        <div class="soc-row">{soc_links()}</div>
      </div>
      <div>
        <h4>Services</h4>
        <div class="footer-links">{''.join(f'<a href="{u}">{t}</a>' for u, ic, t, d in SERVICES)}</div>
      </div>
      <div>
        <h4>Company</h4>
        <div class="footer-links"><a href="index.html">Home</a><a href="about.html">About Us</a><a href="insights.html">Insights</a><a href="media.html">Media Center</a><a href="contact.html">Contact Us</a></div>
      </div>
      <div>
        <h4>Get in Touch</h4>
        <div class="footer-contact">
          <p>#4A – The Law Chambers, Silver Cloud,<br>Opp. KIMS Hospital, Raidurg,<br>Hyderabad, Telangana, India – 500089</p>
          <a href="mailto:santosh@iconventures.in">santosh@iconventures.in</a>
          <a href="tel:+919000066774">+91 90000 66774</a>
        </div>
      </div>
    </div>
    <div class="footer-bottom">
      <span>© <span data-year>2026</span> Amatya Advisors Private Limited. All rights reserved.</span>
      <span>ICON Capital Trust — SEBI-Registered Alternative Investment Fund</span>
    </div>
    <p class="footer-note">Information on this website is for general information only and does not constitute an offer, solicitation or recommendation to buy or sell any security or to invest in any fund. IPO data, videos and insights are commentary and education based on public filings, not investment advice. Investments in alternative investment funds are subject to market risks; read all scheme documents carefully.</p>
  </div>
</footer>
'''


def scene(name, extra_cls='', poster=True):
    p = f' style="background-image:url(assets/video/hero-{name}.jpg)"' if poster else ''
    vid = (f'<video class="scene-fallback" muted loop playsinline preload="none" poster="assets/video/hero-{name}.jpg">'
           f'<source src="assets/video/hero-{name}.mp4" type="video/mp4"></video>') if poster else ''
    return f'<div class="{extra_cls}" data-scene="{name}"{p} aria-hidden="true">{vid}</div>'


def story(name, tag):
    return (f'<div class="story-stage reveal" data-scene="{name}" style="background-image:url(assets/video/still-{name}.jpg)" aria-hidden="true">'
            f'<span class="story-tag">{tag}</span></div>')


def cta(title_html, text, btn, href='contact.html'):
    return f'''<section class="section-tight">
  <div class="container">
    <div class="cta reveal">
      <h2>{title_html}</h2>
      <p>{text}</p>
      <a href="{href}" class="btn btn-primary">{btn} {A}</a>
    </div>
  </div>
</section>
'''


def page(fname, title, desc, body, feeds=False):
    import re as _re
    def lt(m):
        cls = m.group(1)
        return m.group(0) if any(k in cls.split() for k in ('dk',)) else f'<section class="lt {cls}"'
    body = _re.sub(r'<section class="([^"]*)"', lt, body)
    data = ''.join(f'<script src="data/{d}.js?v={VER}"></script>' for d in ('ipos', 'videos', 'insights')) + f'<script src="js/feeds.js?v={VER}"></script>' if feeds else ''
    html = head(title, desc) + nav(fname) + body + FOOT + data + f'<script>window.__ICON_LOOK = "{LOOK}";</script>\n<script src="js/icon3d.js?v={VER}"></script>\n</body>\n</html>\n'
    with open(os.path.join(OUT, fname), 'w') as f:
        f.write(html)
    print('wrote', fname, len(html))


# ------------------------------------------------------------------ HOME
home = f'''
<header class="hero hero-home">
  {scene('markets')}
  <div class="container">
    <div class="hero-content">
      <div class="hero-badge reveal"><span class="dot"></span> SEBI-Registered Fund Platform · South India</div>
      <h1 class="reveal d1">Architects of<br><span class="grad-text">Growth &amp; Capital</span></h1>
      <p class="lead reveal d2">Full-stack capital markets and investment advisory — bridging private wealth and public markets for India's next generation of listed companies.</p>
      <div class="btn-row reveal d3">
        <a href="contact.html" class="btn btn-primary">Start a Conversation {A}</a>
        <a href="ipo-advisory.html" class="btn btn-ghost">Explore IPO Advisory</a>
      </div>
    </div>
  </div>
  <div class="scroll-cue"><i></i>Scroll</div>
</header>

<section class="stats">
  <div class="container">
    <div class="stat-band reveal">
      <div class="stat"><div class="num"><span class="r">₹</span><span data-count="2065">2,065</span><small>Cr</small></div><span class="label">Funds raised so far</span></div>
      <div class="stat"><div class="num"><span data-count="4">4</span></div><span class="label">IPOs successfully listed</span></div>
      <div class="stat"><div class="num"><span class="r">₹</span><span data-count="1800">1,800</span><small>Cr</small></div><span class="label">IPOs pending listing</span></div>
      <div class="stat"><div class="num"><span class="r">₹</span><span data-count="4950">4,950</span><small>Cr</small></div><span class="label">Funds mandated for</span></div>
    </div>
  </div>
  <div class="ticker" aria-hidden="true"><div class="ticker-track">{''.join(f'<span>{t}</span>' for t in ['Pre-IPO Funding','IPO Execution &amp; Handholding','Private Equity &amp; M&amp;A','Private Credit','Fund Management','Mainboard &amp; SME Listings']*2)}</div></div>
</section>

<section class="section grid-bg">
  <div class="container">
    <div class="section-head center reveal">
      <span class="eyebrow center">Our Services</span>
      <h2>Mainboard and SME listings, and the capital that comes before them</h2>
      <p>One team across the capital journey: preparing the company, raising pre-IPO, equity and credit capital, and running the issue through to listing.</p>
    </div>
    <div class="grid-3 svc-grid">
      <a class="card svc tilt reveal" href="ipo-advisory.html">
        <div class="svc-media"><video data-autoplay muted loop playsinline preload="metadata" poster="assets/video/card-journey.jpg"><source src="assets/video/card-journey.mp4" type="video/mp4"></video></div>
        <div class="svc-body"><h3>Mainboard IPO Advisory</h3><p>Readiness, valuation, intermediary selection, DRHP and SEBI process through to listing on NSE and BSE.</p><span class="card-link">IPO Advisory {A}</span></div>
      </a>
      <a class="card svc tilt reveal d1" href="ipo-advisory.html#platforms">
        <div class="svc-media tile"><div class="tile-in"><b>SME</b><span>NSE Emerge · BSE SME</span></div></div>
        <div class="svc-body"><h3>SME IPO Advisory</h3><p>A shorter route to listing for smaller companies, with a planned path to migrate to the main board.</p><span class="card-link">Mainboard or SME {A}</span></div>
      </a>
      <a class="card svc tilt reveal d2" href="icon-capital.html">
        <div class="svc-media"><video data-autoplay muted loop playsinline preload="metadata" poster="assets/video/card-funnel.jpg"><source src="assets/video/card-funnel.mp4" type="video/mp4"></video></div>
        <div class="svc-body"><h3>Pre-IPO Funding</h3><p>Growth capital for IPO-bound companies through our SEBI-registered fund and investor network.</p><span class="card-link">ICON Capital Trust {A}</span></div>
      </a>
      <a class="card svc tilt reveal" href="private-equity.html">
        <div class="svc-media"><video data-autoplay muted loop playsinline preload="metadata" poster="assets/video/card-minority.jpg"><source src="assets/video/card-minority.mp4" type="video/mp4"></video></div>
        <div class="svc-body"><h3>Private Equity &amp; M&amp;A</h3><p>Minority raises, control transactions and secondaries, matched with investors whose thesis fits the company.</p><span class="card-link">Private Equity {A}</span></div>
      </a>
      <a class="card svc tilt reveal d1" href="private-credit.html">
        <div class="svc-media"><video data-autoplay muted loop playsinline preload="metadata" poster="assets/video/card-credit.jpg"><source src="assets/video/card-credit.mp4" type="video/mp4"></video></div>
        <div class="svc-body"><h3>Private Credit</h3><p>Non-dilutive structured financing: venture debt, mezzanine and special situations.</p><span class="card-link">Private Credit {A}</span></div>
      </a>
      <a class="card svc tilt reveal d2" href="ipo-advisory.html#roadmap">
        <div class="svc-media tile"><div class="tile-in"><b>3</b><span>Finance · Secretarial · Legal</span></div></div>
        <div class="svc-body"><h3>IPO Execution</h3><p>We act as project manager for the company's finance, secretarial and legal workstreams through the issue.</p><span class="card-link">The roadmap {A}</span></div>
      </a>
    </div>
  </div>
</section>

<section class="journey" aria-label="The IPO journey">
  <div class="journey-sticky">
    {scene('journey', poster=False)}
    <div class="container journey-copy">
      <div class="inner">
        <span class="eyebrow">IPO Advisory</span>
        <h2>From readiness<br>to the listing bell</h2>
        <ol class="journey-steps">
          <span class="journey-bar"><i></i></span>
          <li class="active"><span class="k">01 · Readiness</span><h3>Planning &amp; strategic assessment</h3><p>Benchmarking, peer analysis, valuation modelling and the choice of every intermediary.</p></li>
          <li><span class="k">02 · Filing</span><h3>Due diligence &amp; documentation</h3><p>Data room, DRHP drafting with the KMPs, capital structure and the SEBI filing.</p></li>
          <li><span class="k">03 · Listing</span><h3>Approval, marketing &amp; listing</h3><p>SEBI observations, roadshows, price discovery, allotment and the listing ceremony.</p></li>
        </ol>
        <a href="ipo-advisory.html" class="btn btn-ghost">View the Full Roadmap {A}</a>
      </div>
    </div>
  </div>
</section>

<section class="section-tight">
  <div class="container">
    <div class="grid-3">
      <div class="card track reveal"><span class="tag tag-cyan">Mainboard IPO</span><div class="dur">8–12<small>months</small></div><p>Comprehensive regulatory process for large-scale public offerings on NSE &amp; BSE.</p></div>
      <div class="card track reveal d1"><span class="tag tag-violet">SME IPO</span><div class="dur">4–6<small>months</small></div><p>Streamlined listing pathway for high-growth small and medium enterprises.</p></div>
      <div class="card track reveal d2"><span class="tag tag-magenta">Pre-IPO Round</span><div class="dur">3–6<small>months</small></div><p>Institutional capital and cap-table preparation ahead of the public issue.</p></div>
    </div>
  </div>
</section>

<section class="section">
  <div class="container">
    <div class="fund reveal">
      <div class="fund-copy">
        <span class="tag tag-gold">SEBI-Registered AIF</span>
        <h2>ICON Capital Trust</h2>
        <p class="lead">A professional gateway to private markets.</p>
        <p>Our investment thesis: enter high-growth companies early at competent valuations, hold through IPO readiness, and exit via OFS or the public markets for multifold returns. A GIFT City AIF with a ₹500 Cr corpus is planned for 2026.</p>
        <div class="btn-row" style="margin-top:34px"><a href="icon-capital.html" class="btn btn-primary">Explore the Fund {A}</a></div>
      </div>
      <div class="fund-stage">
        <img src="assets/video/still-funnel.jpg" alt="" loading="lazy">
        <div class="fund-tiles">
          <div class="fund-tile"><b>₹100 Cr</b><span>Fund corpus, registered with SEBI in 2024</span></div>
          <div class="fund-tile"><b>Pre-IPO &amp; Late Stage</b><span>Companies 12–24 months from listing</span></div>
          <div class="fund-tile"><b>Institution-Led</b><span>Co-investing alongside marquee lead investors</span></div>
          <div class="fund-tile"><b>Guardrailed</b><span>Concentration limits, covenants &amp; exit readiness</span></div>
        </div>
      </div>
    </div>
  </div>
</section>

<section class="section bg-panel">
  <div class="container">
    <div class="section-head center reveal">
      <span class="eyebrow center">Our Work, Our Testimony</span>
      <h2>Outcomes speak<br>for themselves</h2>
      <p class="muted">Client names withheld for confidentiality.</p>
    </div>
    <div class="grid-3">
      <div class="card outcome reveal" style="--w:.42"><span class="tag tag-cyan">Listed</span><div class="big"><span class="r">₹</span><span data-count="2065">2,065</span><small>Cr</small></div><h3>Already listed successfully</h3><p>IPOs taken from readiness to the listing bell on NSE &amp; BSE between 2023 and 2025.</p><div class="meter"><i></i></div></div>
      <div class="card outcome reveal d1" style="--w:.36"><span class="tag tag-gold">DRHP Filed</span><div class="big"><span class="r">₹</span><span data-count="1800">1,800</span><small>Cr</small></div><h3>Awaiting listing</h3><p>Offer documents filed with SEBI and the exchanges — listings in the pipeline.</p><div class="meter"><i></i></div></div>
      <div class="card outcome reveal d2" style="--w:1"><span class="tag tag-violet">Ongoing Mandates</span><div class="big"><span class="r">₹</span><span data-count="4950">4,950</span><small>Cr</small></div><h3>DRHP underway</h3><p>Mandated transactions in active preparation, with listings expected through 2026–27.</p><div class="meter"><i></i></div></div>
    </div>
  </div>
</section>

<section class="section">
  <div class="container">
    <div class="section-head center reveal">
      <span class="eyebrow center">Sector Experience</span>
      <h2>Industries we have<br>worked with</h2>
      <p>Broad sector coverage across India's manufacturing, technology and consumer economy.</p>
    </div>
    <div class="grid-4">
      {''.join(f'<div class="card sector tilt reveal d{i % 4}"><div class="card-icon">{I[ic]}</div><h3>{t}</h3></div>' for i, (ic, t) in enumerate([('shield','Defence &amp; Aerospace'),('flask','Speciality Chemicals<br>&amp; Explosives'),('sun','Industrial Gases<br>&amp; Solar Energy'),('truck','Logistics &amp; Mobility'),('chip','Technology &amp; SaaS'),('heart','Healthcare &amp; MedTech'),('bag','Consumer &amp; Retail'),('bank','Fintech &amp; Financial Services')]))}
    </div>
  </div>
</section>

<section class="section bg-panel">
  <div class="container">
    <div class="section-head center reveal">
      <span class="eyebrow center">Why Amatya</span>
      <h2>A trusted partner for the<br>public-market journey</h2>
      <p>Depth of experience, a fund ecosystem and end-to-end execution — for companies aspiring to scale and list on India's public markets.</p>
    </div>
    <div class="grid-3">
      <div class="card reveal"><div class="card-icon">{I['target']}</div><h3>360° Execution</h3><p>One team across funding, advisory, compliance and listing — no hand-offs, no gaps, no surprises between phases.</p></div>
      <div class="card reveal d1"><div class="card-icon">{I['people']}</div><h3>Institutional Network</h3><p>Deep relationships with merchant bankers, PE funds, family offices, credit funds and every IPO intermediary.</p></div>
      <div class="card reveal d2"><div class="card-icon">{I['shield']}</div><h3>Skin in the Game</h3><p>Through ICON Capital we invest our own fund capital in the companies we believe in — advisor and investor, aligned.</p></div>
    </div>
  </div>
</section>

<section class="section">
  <div class="container">
    <div class="feed-head reveal">
      <div class="section-head"><span class="eyebrow">Insights</span><h2>Our latest reads on IPOs and listed companies</h2><p>Every deck we publish on LinkedIn, collected here as it goes out.</p></div>
      <div class="feed-ctl"><button class="arrow-btn prev" data-slide="prev" data-target="ins-track" aria-label="Previous">{A}</button><button class="arrow-btn" data-slide="next" data-target="ins-track" aria-label="Next">{A}</button><a class="link-more" href="insights.html">All insights {A}</a></div>
    </div>
    <div class="hscroll" id="ins-track" data-feed="insights" data-limit="12"></div>
  </div>
</section>

<section class="media-band">
  <div class="container">
    <div class="feed-head reveal">
      <div class="section-head"><span class="eyebrow">Media Center</span><h2>Capital Markets by ICON</h2><p>Short reads of IPOs, DRHPs and listed companies, worked from the filings. New videos every week.</p></div>
      <div class="feed-ctl"><button class="arrow-btn prev" data-slide="prev" data-target="vid-track" aria-label="Previous">{A}</button><button class="arrow-btn" data-slide="next" data-target="vid-track" aria-label="Next">{A}</button><a class="link-more" href="media.html">All videos {A}</a></div>
    </div>
    <div class="hscroll" id="vid-track" data-feed="videos" data-limit="12"></div>
    <div class="chan-row reveal">{''.join(f'<a class="chan" href="{h}" target="_blank" rel="noopener">{I[k]}{t.split(" on ")[1]}</a>' for h, k, t in SOC)}</div>
  </div>
</section>

<section class="section" id="ipo-tracker">
  <div class="container">
    <div class="feed-head reveal">
      <div class="section-head"><span class="eyebrow">IPO Tracker</span><h2>Open, upcoming and recently listed issues</h2><p>Mainboard and SME issues on NSE and BSE, refreshed every day from exchange notices and offer documents.</p></div>
      <div class="feed-ctl"><button class="arrow-btn prev" data-slide="prev" data-target="ipo-track" aria-label="Previous">{A}</button><button class="arrow-btn" data-slide="next" data-target="ipo-track" aria-label="Next">{A}</button></div>
    </div>
    <div class="hscroll" id="ipo-track" data-feed="ipos"></div>
    <p class="feed-note">Updated <span data-ipos-updated></span>. Facts from exchange notices and offer documents, shown for information only; not a recommendation to subscribe.</p>
  </div>
</section>
''' + cta('Ready to write your <span class="grad-text">listing story</span>?', 'Whether you are raising a pre-IPO round, planning a listing, or exploring credit — start with a conversation.', 'Talk to Our Team')

page('index.html', 'ICON Capital · Amatya Advisors — IPO Advisory, Private Equity, Private Credit & Fund Management',
     'Capital markets and investment advisory for growth companies across South India — mainboard and SME IPO advisory, pre-IPO funding, private equity & M&A, private credit and the SEBI-registered ICON Capital Trust.', home, feeds=True)

# ------------------------------------------------------------------ IPO ADVISORY
inter = [('BRLM', 'BRLM — Merchant Bankers', 'Book Running Lead Managers who divide the functions of lead management, post-issue compliance and roadshows.'),
         ('Legal', 'Legal Attorneys', 'One legal team prepares the DRHP while another runs due diligence. International counsel is engaged where the issue requires it.'),
         ('PR Agency', 'PR Agency', 'Runs the SEBI-mandated newspaper advertisements, enables retail roadshows and manages press conferences through the issue window.'),
         ('Registrar', 'RTA — Registrar', 'Responsible for dematerialisation of securities and the allotment of shares upon completion of the IPO.'),
         ('Industry Report', 'Industry Report Agencies', 'Professional research agencies whose industry reports form an essential, cited component of the DRHP.'),
         ('Sponsor Bank', 'Sponsor Bank', 'Bankers to the issue — the essential intermediary operating the escrow account for IPO proceeds.'),
         ('Auditors', 'Auditors', 'A peer-reviewed auditor with proficiency in IPOs and IND-AS financial statements.')]
adv = [('Preparation vs. Execution', 'Merchant bankers only execute; the advisory prepares the company — numbers, structure, governance and compliance.'),
       ('IPO Readiness Prep', 'The equity story, valuation narrative and sector positioning are built by the advisory — bankers sell what you give them.'),
       ('Focus &amp; Attention', 'Bankers handle dozens of IPOs; an advisory takes only a few — giving the company far more focus and senior involvement.'),
       ('Stronger Valuation', 'Valuation is stronger because the advisory benchmarks peers, justifies multiples and avoids conservative pricing.'),
       ('Early Risk Mitigation', 'Red flags get cleaned early — cap-table issues, ESOPs, related-party matters, audit gaps and financial inconsistencies.'),
       ('Right Banker Selection', "The advisory knows which banker fits the company's size and sector — avoiding rejections and wasted months."),
       ('Accelerated Process', 'All due-diligence material and the IPO data room are prepared upfront, so bankers can move faster.'),
       ('Timeline Control', 'Timelines stay tight and predictable because documentation, SEBI responses and audits are coordinated properly.'),
       ('Cost Optimisation', 'Fee negotiations with bankers become easier and more effective — often reducing overall IPO costs meaningfully.'),
       ('Promoter Protection', 'Promoter interests stay protected — dilution planning, ESOP pool sizing, OFS design and shareholding control.'),
       ('Founder Readiness', 'Founders get trained for investor meetings and roadshows, so anchor and QIB interactions are strong and confident.'),
       ('Post-Listing Support', 'Support continues after listing — quarterly messaging, investor relations and maintaining market confidence.')]
phases = [('01', 'Foundation &amp; Strategy', 'Planning &amp; Strategic Assessment', 'Setting the issue up for success before a single document is filed.',
           [('Industry Benchmarking', 'Deep-dive market assessment of competitive density, differentiators and disruption trends.'), ('Peer Analysis', 'Listed and unlisted peer identification to benchmark valuations and recent IPO / PE activity.'), ('Valuation Modelling', 'Estimating valuation and IPO size from YoY growth, competitive advantages and financial ratios.'), ('Intermediary Selection', 'Appointing merchant bankers, legal counsels, PR agencies and market-research firms.')]),
          ('02', 'Execution &amp; Filing', 'Due Diligence &amp; Documentation', 'Building the institutional-grade paper trail regulators and investors expect.',
           [('Data Room Management', 'Overseeing the VDR population with critical documents for legal and financial due diligence.'), ('DRHP Drafting', 'Collaborating with KMPs to shape the narrative in the Draft Red Herring Prospectus.'), ('Capital Structure', 'Advising the split between Fresh Issue (primary capital) and Offer for Sale (secondary exit).'), ('Filing', 'Completion and filing of the DRHP with SEBI and the stock exchanges.')]),
          ('03', 'Approval to Bell Ringing', 'SEBI Approval, Marketing &amp; Listing', 'Converting regulatory clearance into investor demand — and demand into a successful listing.',
           [('Regulatory Clearances', "Managing responses to SEBI's observation letters and questionnaires to secure the final observation card."), ('Roadshows &amp; Price Discovery', 'Domestic and international roadshows with QIB and retail investors to drive demand and discover the optimal price.'), ('Listing', 'Post-approval management of issue opening, allotment and the final listing ceremony on the exchanges.'), ('Cost-Conscious Execution', 'Keeping the overall cost of the IPO within the commitment given to the company.')])]

ipo = f'''
<header class="hero hero-sub">
  {scene('journey')}
  <div class="container">
    <div class="hero-content">
      <div class="hero-badge reveal"><span class="dot"></span> Mainboard · SME · Pre-IPO</div>
      <h1 class="reveal d1">IPO<br><span class="grad-text">Advisory</span></h1>
      <p class="lead reveal d2">From readiness to listing — a 360° end-to-end approach that makes companies not just market-ready, but market-favoured.</p>
      <div class="btn-row reveal d3"><a href="contact.html" class="btn btn-primary">Request an Assessment {A}</a><a href="#roadmap" class="btn btn-ghost">See the Roadmap</a></div>
      <div class="hero-facts reveal d3"><div><b>₹2,065 Cr</b>Raised</div><div><b>4</b>IPOs listed</div><div><b>₹4,950 Cr</b>Mandated</div></div>
    </div>
  </div>
</header>

<section class="section-tight grid-bg" id="platforms">
  <div class="container">
    <div class="section-head reveal">
      <span class="eyebrow">Mainboard or SME</span>
      <h2>We take companies to both platforms</h2>
      <p>The right platform depends on the size of the issue, the track record and where the company wants to be in five years. We advise on the choice before anything is filed.</p>
    </div>
    <div class="platforms">
      <div class="card platform tilt reveal"><span class="tag tag-cyan">Mainboard IPO</span><h3>NSE and BSE main boards</h3><span class="ex">8–12 months · SEBI review of the DRHP</span><ul><li>Larger issues with institutional bookbuilding: anchor, QIB, non-institutional and retail books</li><li>Eligibility under the ICDR main-board criteria on net tangible assets, operating profit and net worth</li><li>Full SEBI observation process on the draft offer document</li><li>National distribution, analyst coverage and index eligibility over time</li></ul></div>
      <div class="card platform tilt reveal d1"><span class="tag tag-violet">SME IPO</span><h3>NSE Emerge and BSE SME</h3><span class="ex">4–6 months · exchange review of the DRHP</span><ul><li>A shorter route for smaller companies, with the offer document reviewed by the exchange</li><li>Market-making support after listing</li><li>Lower issue costs, with eligibility set by each SME platform</li><li>A planned path to migrate to the main board once the company qualifies</li></ul></div>
    </div>
  </div>
</section>

<section class="section" id="roadmap">
  <div class="container">
    <div class="section-head center reveal">
      <span class="eyebrow center">The Roadmap</span>
      <h2>Three phases.<br>One disciplined journey.</h2>
      <p>A rigorous, timeline-driven framework covering every decision between the first board meeting and the listing ceremony.</p>
    </div>
    <div class="roadmap">
      {''.join(f"""<div class="phase reveal"><div class="phase-num">{n}</div><div><div class="phase-sub">{sub}</div><h3>{t}</h3><p>{d}</p><div class="points">{''.join(f'<div class="point"><b>{a}</b><span>{b}</span></div>' for a, b in pts)}</div></div></div>""" for n, sub, t, d, pts in phases)}
    </div>
  </div>
</section>

<section class="section bg-panel">
  <div class="container">
    <div class="section-head reveal">
      <span class="eyebrow">The Ecosystem</span>
      <h2>Seven intermediaries.<br>One conductor.</h2>
      <p>A successful IPO is an orchestra of professional groups. Amatya acts on behalf of the company — screening, appointing and coordinating every intermediary so management stays focused on the business.</p>
    </div>
    <div class="conductor">
      <div class="conductor-stage reveal" data-scene="conductor" aria-hidden="true"><span class="hint">Tap a node to see its role</span></div>
      <div class="reveal d1" data-acc-group>
        {''.join(f'<div class="acc-item" data-short="{s}"><button class="acc-head"><span class="acc-num">0{i+1}</span><span class="acc-title">{t}</span><span class="acc-plus">+</span></button><div class="acc-body"><div class="acc-body-inner">{d}</div></div></div>' for i, (s, t, d) in enumerate(inter))}
      </div>
    </div>
  </div>
</section>

<section class="section">
  <div class="container">
    <div class="section-head center reveal">
      <span class="eyebrow center">The ICON Advantage</span>
      <h2>Bankers execute;<br>an advisor <span class="grad-text">prepares</span></h2>
      <p>Why an advisor, not just a banker — twelve ways preparation changes the outcome of a listing.</p>
    </div>
    <div class="grid-4">
      {''.join(f'<div class="card adv reveal d{i % 4}"><span class="n">{i+1:02d}</span><h3>{t}</h3><p>{d}</p></div>' for i, (t, d) in enumerate(adv))}
    </div>
  </div>
</section>
''' + cta('Is your company <span class="grad-text">IPO-ready</span>?', 'Get a candid readiness assessment — valuation potential, timeline and the gaps to close before you file.', 'Request an Assessment')
page('ipo-advisory.html', 'IPO Advisory — Mainboard & SME IPOs | ICON Capital · Amatya Advisors',
     'End-to-end IPO advisory for mainboard and SME listings: benchmarking, valuation, DRHP, intermediary selection, SEBI and exchange approval, roadshows and listing on NSE & BSE.', ipo)

# ------------------------------------------------------------------ PRIVATE EQUITY
four = lambda items: ''.join(f'<div class="card tilt reveal d{i % 4}"><span class="card-num">0{i+1}</span><h3>{t}</h3><p>{d}</p></div>' for i, (t, d) in enumerate(items))
pe = f'''
<header class="hero hero-sub hero-plain">
  <div class="container">
    <div class="hero-content">
      <div class="hero-badge reveal"><span class="dot"></span> 8 PE Fund Raises Completed</div>
      <h1 class="reveal d1">Private Equity<br><span class="grad-text">&amp; M&amp;A</span></h1>
      <p class="lead reveal d2">Strategic growth capital and liquidity solutions — we don't just raise capital, we onboard the right partners for your long-term vision.</p>
      <div class="btn-row reveal d3"><a href="contact.html" class="btn btn-primary">Discuss Your Transaction {A}</a></div>
    </div>
  </div>
</header>

<section class="section-tight">
  <div class="container"><p class="lead reveal" style="max-width:900px;font-size:clamp(22px,2.2vw,30px);color:var(--ink);line-height:1.45">We act as the bridge between high-growth enterprises and the global institutional investment community — managing the entire transaction lifecycle from deal structuring to final closure.</p></div>
</section>

<section class="section">
  <div class="container">
    <div class="section-head reveal"><span class="eyebrow">Growth Capital · Minority Stake Sale</span><h2>Minority raises that fund expansion without surrendering control</h2><p>A small slice of the company is sold and the promoter keeps control. The capital goes to work — fuelling growth, repaying loans, funding capex or giving early investors an exit.</p></div>
    {story('minority', 'Minority stake sale')}
    <div class="grid-4">{four([('Thesis Matching', 'Rigorous screening of PE funds and family offices to find investors whose sector focus directly enhances your value proposition.'), ('Investment Readiness', 'Pressure-testing the business model, preparing Quality of Earnings (QoE) assessments and populating institutional-grade data rooms.'), ('Deal Structuring', 'Negotiating the critical terms — board representation, voting rights and anti-dilution — to protect founder interests.'), ('Exit Horizon', "Ensuring the incoming investor's fund life matches your liquidity roadmap — preventing forced-exit pressure ahead of an IPO.")])}</div>
  </div>
</section>

<section class="section bg-panel">
  <div class="container">
    <div class="section-head reveal"><span class="eyebrow">Control Transactions · Majority Stake Sale</span><h2>Majority sales &amp; buyouts, managed with sensitivity and precision</h2><p>For founders looking to monetise wealth or divest a controlling interest. The new partner runs the show; the promoter steps back from day-to-day operations, often keeping a rollover stake for a second bite at exit.</p></div>
    {story('majority', 'Majority stake sale')}
    <div class="grid-4">{four([('Partner Stewardship', 'A majority sale is a marriage. We identify buyers with a track record of stewarding legacy brands and retaining key management talent.'), ('Valuation Maximisation', 'A competitive-tension bidding process that compensates founders for platform value — not just historical earnings.'), ('Transition &amp; Governance', 'Structuring the post-transaction framework — rights, responsibilities and earn-outs — for a seamless leadership transition.'), ('Strategic Rollover', 'Advising on rollover equity so founders can retain a minority stake and take the “second bite of the apple” at exit.')])}</div>
  </div>
</section>

<section class="section-tight">
  <div class="container">
    <div class="card reveal" style="padding:54px 50px">
      <div class="split" style="gap:40px">
        <div><span class="eyebrow">Secondaries</span><h2 style="font-size:clamp(30px,3.4vw,44px)">Secondary transactions &amp; cap-table rationalisation</h2></div>
        <p class="lead">We help companies clean up their capitalisation table by facilitating secondary sales — allowing early angels and ESOP holders to exit to incoming institutional funds, without diluting primary share capital.</p>
      </div>
    </div>
  </div>
</section>

<section class="section">
  <div class="container">
    <div class="section-head center reveal"><span class="eyebrow center">How We Execute</span><h2>The deal execution lifecycle</h2><p>Our standard banking workflow for seamless execution.</p></div>
    <div class="grid-4">{four([('Preparation', 'Business valuation, crafting the equity story, and teaser / information memorandum preparation.'), ('Marketing', 'Roadshows with curated investors and management presentations to shortlisted funds.'), ('Due Diligence', 'Management of the virtual data room and coordination of legal and financial Q&amp;A.'), ('Closing', 'Negotiation of SSA / SHA and completion of conditions precedent through to funds transfer.')])}</div>
  </div>
</section>
''' + cta('Raising capital, or <span class="grad-text">planning an exit</span>?', "Tell us your goals — we'll map the investor universe and the structure that fits.", 'Discuss Your Transaction')
page('private-equity.html', 'Private Equity & M&A Advisory | ICON Capital · Amatya Advisors',
     'Minority growth capital, majority sales and buyouts, secondaries and cap-table rationalisation — with investors whose thesis fits your vision.', pe)

# ------------------------------------------------------------------ PRIVATE CREDIT
credit_products = [('tag-cyan', 'Runway Extension', 'Venture Debt', 'Specialised debt facilities for high-growth, VC-backed startups that complement equity rounds.', ['Extend cash runway between equity rounds to hit higher valuations', 'Non-dilutive capital, significantly cheaper than equity', 'Covenants based on recurring revenue and growth, not just assets']),
                   ('tag-violet', 'Scale-Up Capital', 'Mezzanine &amp; Growth', 'Hybrid instruments sitting between senior secured debt and equity for mature companies.', ['Acquisition financing without exhausting cash reserves', 'Subordinated debt with higher leverage tolerance for capex', 'Bridge-to-IPO facilities covering the quiet period']),
                   ('tag-magenta', 'Structured Credit', 'Special Situations', 'Bespoke solutions for complex scenarios where standard bank financing is unavailable.', ['Promoter financing — LAS or NCDs for equity infusion or creep-up', 'Asset-backed securitisation for fintechs and NBFCs', 'Recapitalisation — dividend recaps to unlock owner liquidity'])]
credit = f'''
<header class="hero hero-sub">
  {scene('credit')}
  <div class="container">
    <div class="hero-content">
      <div class="hero-badge reveal"><span class="dot"></span> 60–75 Day Execution Timeline</div>
      <h1 class="reveal d1">Private<br><span class="grad-text">Credit</span></h1>
      <p class="lead reveal d2">Fast, flexible, structured financing via CAT-II AIFs — grow without giving up equity.</p>
      <div class="btn-row reveal d3"><a href="contact.html" class="btn btn-primary">Explore Credit Options {A}</a></div>
    </div>
  </div>
</header>

<section class="section-tight">
  <div class="container">
    <div class="grid-3">
      <div class="card reveal"><div class="card-icon">{I['shieldok']}</div><h3>Non-Dilutive Capital</h3><p>Raise funds without giving up equity — promoter ownership stays intact while the business scales.</p></div>
      <div class="card reveal d1"><div class="card-icon">{I['repeat']}</div><h3>Flexible Repayment</h3><p>Moratoriums, bullet structures and covenant-lite terms tailored to your cash-flow profile.</p></div>
      <div class="card reveal d2"><div class="card-icon">{I['case']}</div><h3>Sector Agnostic</h3><p>Open to manufacturing, SaaS, infrastructure, fintech and more — the credit story matters, not the label.</p></div>
    </div>
    <div class="pills reveal" style="margin-top:30px;justify-content:center">{''.join(f'<span class="pill">{p}</span>' for p in ['Acquisition Financing', 'Bridge to IPO', 'Capex Expansion', 'Promoter Buyback', 'Working Capital'])}</div>
  </div>
</section>

<section class="section">
  <div class="container">
    <div class="section-head center reveal"><span class="eyebrow center">Strategic Credit</span><h2>Bespoke financing for<br>non-dilutive growth</h2><p>We help companies optimise their capital stack with flexible, non-bank credit — extending runway, funding acquisitions and unlocking working capital without eroding promoter ownership.</p></div>
    {story('stack', 'Where private credit sits')}
    <div class="grid-3">
      {''.join(f"""<div class="card tilt reveal d{i}"><span class="tag {tc}">{tg}</span><h3 style="margin-top:20px">{t}</h3><p>{d}</p><div class="points" style="grid-template-columns:1fr;margin-top:22px">{''.join(f'<div class="point"><span>{b}</span></div>' for b in bl)}</div></div>""" for i, (tc, tg, t, d, bl) in enumerate(credit_products))}
    </div>
  </div>
</section>

<section class="section bg-panel">
  <div class="container">
    <div class="section-head center reveal"><span class="eyebrow center">The Execution Process</span><h2>From credit story to closure<br>in 60–75 days</h2></div>
    <div class="grid-4">{four([('Credit Story', 'Crafting a credit memo that highlights cash-flow visibility, unit economics and repayment capacity.'), ('Lender Segmentation', 'Mapping the requirement to private credit funds, family offices or venture debt funds — whoever prices it best.'), ('Term Sheet', 'Negotiating price (spread vs IRR), tenor and covenant-lite structures with our network of credit funds and NBFCs.'), ('Placement &amp; Drawdown', 'Managing definitive agreements and ensuring conditions precedent are met for a timely drawdown.')])}</div>
  </div>
</section>
''' + cta('Need capital <span class="grad-text">without dilution</span>?', "Share your requirement — we'll structure the credit solution and bring the right lenders to the table.", 'Explore Credit Options')
page('private-credit.html', 'Private Credit — Venture Debt, Mezzanine & Special Situations | ICON Capital',
     'Non-dilutive, structured financing via CAT-II AIFs — venture debt, mezzanine and growth capital, special situations — closed in 60–75 days.', credit)

# ------------------------------------------------------------------ ICON CAPITAL
guard = [('Concentration Limits', 'No single company receives more than 15% of fund capital — diversification by design.'), ('Valuation Discipline', 'Entry at the ₹500–2,000 Cr sweet spot, 12–24 months from IPO — not seed, not post-listing.'), ('Financial Covenants', 'Revenue above ₹100 Cr, positive unit economics, Big-4 audited, board-approved IPO plan within 24 months.'), ('Exit Readiness', 'We invest only where a credible, time-bound exit plan exists — with a DRHP draft ready.')]
fund = f'''
<header class="hero hero-sub">
  {scene('funnel')}
  <div class="container">
    <div class="hero-content">
      <div class="hero-badge reveal"><span class="dot"></span> SEBI-Registered Alternative Investment Fund</div>
      <h1 class="reveal d1">ICON Capital<br><span class="grad-text">Trust</span></h1>
      <p class="lead reveal d2"><i>A professional gateway to private markets.</i> Enter high-growth companies early at competent valuations, hold through IPO readiness, exit via OFS or the public markets.</p>
      <div class="btn-row reveal d3"><a href="contact.html" class="btn btn-primary">Enquire as an Investor {A}</a></div>
    </div>
  </div>
</header>

<section class="stats">
  <div class="container">
    <div class="stat-band reveal">
      <div class="stat"><div class="num"><span class="r">₹</span><span data-count="100">100</span><small>Cr</small></div><span class="label">Fund corpus</span></div>
      <div class="stat"><div class="num">2024</div><span class="label">SEBI registered</span></div>
      <div class="stat"><div class="num">Pre-IPO</div><span class="label">&amp; late-stage focus</span></div>
      <div class="stat"><div class="num"><span class="r">₹</span><span data-count="500">500</span><small>Cr</small></div><span class="label">GIFT City AIF — 2026</span></div>
    </div>
  </div>
</section>

<section class="section">
  <div class="container">
    <div class="section-head center reveal"><span class="eyebrow center">Investment Thesis</span><h2>Target early. Hold for listing.<br>Exit with discipline.</h2></div>
    <div class="grid-3">
      <div class="card reveal"><div class="card-icon">{I['target']}</div><h3>Target High-Growth</h3><p>Entry at competent valuations early in the cycle, in companies with proven business models and audited financials.</p></div>
      <div class="card reveal d1"><div class="card-icon">{I['clock']}</div><h3>Hold for IPO</h3><p>Companies prepared for listing within 6–24 months — with Amatya's IPO advisory engine accelerating the journey.</p></div>
      <div class="card reveal d2"><div class="card-icon">{I['chart']}</div><h3>Strategic Exit</h3><p>Exits via OFS or the public markets, targeting multifold returns with a credible, time-bound liquidity plan.</p></div>
    </div>
  </div>
</section>

<section class="section bg-panel">
  <div class="container">
    <div class="section-head center reveal"><span class="eyebrow center">The Hidden Opportunity</span><h2>Pre-IPO: the sweet spot between<br>startup risk and public-market returns</h2></div>
    <div class="sweet">
      <div class="card phase-card reveal"><div class="emo">🌱</div><h3>Startup</h3><div class="sub">0–3 Years</div><ul><li>Proven business model <span class="no">✕</span></li><li>Audited financials <span class="no">✕</span></li><li>Clear path to exit <span class="no">✕</span></li></ul><div class="ret">Potential: 10–50x</div><div class="risk">Very high risk</div></div>
      <div class="card phase-card hot reveal d1"><span class="tag tag-violet badge">The Sweet Spot</span><div class="emo">🚀</div><h3>Pre-IPO</h3><div class="sub">7–10 Years · 18–36 Month Horizon</div><ul><li>Proven business model <span class="yes">✓</span></li><li>Audited financials <span class="yes">✓</span></li><li>Clear path to exit <span class="yes">✓</span></li></ul><div class="ret">Potential: 2–5x</div><div class="risk">Moderate risk · High liquidity</div></div>
      <div class="card phase-card reveal d2"><div class="emo">🏛️</div><h3>Public</h3><div class="sub">10+ Years</div><ul><li>Listed &amp; transparent <span class="yes">✓</span></li><li>High liquidity <span class="yes">✓</span></li><li>Priced-in growth <span class="yes">✓</span></li></ul><div class="ret">Potential: 1.2–2x</div><div class="risk">Low risk</div></div>
    </div>
  </div>
</section>

<section class="section">
  <div class="container">
    <div class="split">
      <div class="reveal">
        <span class="eyebrow">Sourcing Discipline</span>
        <h2>How we find<br>IPO-ready winners</h2>
        <p style="margin-top:18px">Scout → Validate → Co-Invest. We tail institutional rounds, adding advisory value and secured allocation.</p>
        <div class="roadmap" style="margin-top:30px;gap:12px">
          {''.join(f'<div class="point" style="padding:12px 0 12px 18px"><b style="font-size:26px">{n}</b><span style="color:var(--ink)">{t}</span><br><span>{d}</span></div>' for n, t, d in [('200+', 'Companies tracked', 'Pre-IPO stage, ₹50–200 Cr revenue, growth sectors — tech, healthcare, consumer.'), ('30–40', 'IPO readiness filter', 'Clean governance, an 18–24 month timeline, market timing and sentiment check.'), ('15–20', 'Institutional validation', 'Marquee lead investors have entered; institutional due diligence completed.'), ('8–10', 'Strategic co-investments', "We invest alongside the institutions — with ICON's IPO expertise added.")])}
        </div>
      </div>
      <div class="card reveal d1" style="padding:42px">
        <h3 style="font-size:28px">Our co-investment criteria</h3>
        <ul class="criteria">
          <li><i>1</i><div><b>Institutional lead investor</b>A marquee institution leading the round before we commit.</div></li>
          <li><i>2</i><div><b>Minimum round size</b>₹50 Cr+ institutional commitment in the round.</div></li>
          <li><i>3</i><div><b>IPO timeline</b>A clear path to listing within 18–24 months.</div></li>
        </ul>
        <div class="quote">“They're not just picking companies — they're deal-makers who only invest when big institutions lead. I'm getting the same deals as the large funds, but with ICON's IPO expertise added.”<cite>— AN ICON INVESTOR</cite></div>
      </div>
    </div>
  </div>
</section>

<section class="section bg-panel">
  <div class="container">
    <div class="section-head center reveal"><span class="eyebrow center">Capital Protection</span><h2>Four guardrails, an early-warning<br>system, and a downside playbook</h2></div>
    <div class="grid-4">{four(guard)}</div>
    <div class="card reveal" style="margin-top:26px;padding:40px">
      <h3 style="font-size:28px">Downside playbook</h3><p>What we do when things go wrong.</p>
      <div class="playbook">
        <div><span class="tag">IPO Delayed</span><p>Activate the secondary-market buyers list and explore strategic M&amp;A options.</p></div>
        <div><span class="tag tag-gold">Metrics Drop</span><p>Escalate concerns to lead investors and review the management action plan.</p></div>
        <div><span class="tag tag-cyan">Valuation Gap</span><p>Work with co-investors on alternate exit strategies or a partial secondary exit.</p></div>
      </div>
    </div>
  </div>
</section>
''' + cta("Invest in tomorrow's <span class=\"grad-text\">market leaders</span>", 'Speak to us about ICON Capital Trust, upcoming schemes and the GIFT City fund planned for 2026.', 'Enquire as an Investor')
page('icon-capital.html', 'ICON Capital Trust — SEBI-Registered AIF for Pre-IPO Investing | Amatya Advisors',
     'ICON Capital Trust invests in pre-IPO and late-stage companies 12–24 months from listing, alongside institutional lead investors, with clear guardrails and exit discipline.', fund)

# ------------------------------------------------------------------ ABOUT US
LI = 'https://www.linkedin.com/in/'
team = [('santosh-mehra.png', 'CA Santosh Mehra', 'Chief Executive Officer', 'Chartered Accountant with All India Rank 25 and over 12 years across reporting, finance, valuation and investments. Leads Amatya Advisors\' work with growth companies in Andhra Pradesh and Telangana on listings on the main board and the SME platforms of NSE and BSE, and manages ICON Capital Trust. Holds the NISM certification in fund management.', LI + 'santosh-mehra-kuchimanchi/'),
        ('praveen-m.jpg', 'CA Praveen M', 'Strategic Finance Advisor', 'Chartered accountant with more than 18 years in financial modelling, business consulting and strategic financial planning. Works with companies on virtual-CFO services and on aligning business processes with ERP for reporting, and mentors start-ups from concept to commercialisation.', LI + 'ca-praveen-munukutla-b3254b1b/'),
        ('hanuma-t.jpg', 'CA Hanuma T', 'Chartered &amp; Cost Accountant · Ex-Deloitte', 'Chartered Accountant and Cost Accountant, and a rank holder in both, with 15 years across audit, taxation, financial reporting and technology-enabled finance transformation. A former Deloitte professional who advises on corporate structuring, compliance and transaction support.', None),
        ('varun-jakkinapalli.jpg', 'CA Varun J', 'Chartered Accountant &amp; Investor', 'Chartered accountant of 14 years, tax lecturer and investor. His ventures include a D2C dairy company, medical diagnostics and garments.', LI + 'varunjakkinapalli/'),
        ('abhishikth.jpg', 'Abhishikth Sattaluri', 'Finance &amp; Operations', 'Started at a CA firm in M&amp;A and audits, then joined Amazon in 2020 as a FinOps analyst working on cost optimisation. Now works on public-equity portfolios, derivative strategies and start-up growth.', LI + 'asattaluri/'),
        ('qureshi-khaleel.jpg', 'Qureshi Mohammad Khaleel', 'Investment Professional', 'Investment professional focused on start-up ecosystems and equity fundraising, managing deal flow and connecting companies with VCs, PE firms and strategic partners. Founder and Chairman of Mechoron Infra.', LI + 'qureshimohammadkhaleel/'),
        ('sanjeev-chowdhary.jpg', 'Sanjeev Chowdary M', 'Entrepreneur &amp; Technologist', "Entrepreneur and technologist with 15 years of global experience across IT, mining, F&amp;B and retail. Holds a Master's in ICT from La Trobe University, Melbourne.", None),
        ('pavan-duvva.jpg', 'Pavan Kumar Duvva', 'Legal Counsel', 'Legal professional with more than 20 years in corporate advisory, litigation and dispute resolution. His practice spans FDI, M&amp;A, joint ventures, real estate and infrastructure.', None),
        ('raj-amruth.jpg', 'CA Raj Amruth', 'Chartered Accountant · Ex-KPMG', 'Chartered accountant and former venture founder. Led statutory audits of large enterprises at KPMG and now works on deal appraisal, IPO readiness, market sizing and financial due diligence for growth companies.', LI + 'amruth-raj-829aa1148/'),
        ('sriram-nagulapati.png', 'Sriram Nagulapati', 'Technology &amp; Engineering', 'Technology leader with more than 15 years across product design and development, project management and engineering management in AI, cloud, mobile and web applications. Builds teams and delivers complex products end to end.', LI + 'sriram-nagulapati-96835915/'),
        (None, 'Harshil V', 'Corporate Legal Expert', "Corporate lawyer and a graduate of Jindal Global Law School. Advises on transaction documentation, shareholder and share-subscription agreements, legal due diligence, corporate governance and securities-law compliance across the firm's fundraising and IPO mandates.", LI + 'harshil-velugubanti-247b18262/')]


def person(p, lead=False):
    img, n, r, d, li = p
    ph = f'<img src="assets/team/{img}" alt="{n}" loading="lazy">' if img else f'<div class="initials">{"".join(w[0] for w in n.split()[:2])}</div>'
    lk = f'<a class="li-link" href="{li}" target="_blank" rel="noopener">{I["linkedin"]} LinkedIn profile</a>' if li else ''
    return f'<div class="card person{" lead-person" if lead else ""} reveal"><div class="person-photo">{ph}</div><div class="person-body"><h3>{n}</h3><span class="role">{r}</span><p>{d}</p>{lk}</div></div>'


about = f'''
<header class="hero hero-sub hero-plain">
  <div class="container">
    <div class="hero-content">
      <div class="hero-badge reveal"><span class="dot"></span> Amatya Advisors · ICON Capital · Hyderabad</div>
      <h1 class="reveal d1">About<br><span class="grad-text">Us</span></h1>
      <p class="lead reveal d2">A capital markets advisory firm for growth companies across South India, with its own SEBI-registered fund for pre-IPO investing.</p>
    </div>
  </div>
</header>

<section class="section grid-bg">
  <div class="container">
    <div class="split">
      <div class="reveal">
        <span class="eyebrow">Our Firm</span>
        <h2 style="margin:18px 0 24px">Preparing companies for the public markets</h2>
        <p class="lead" style="margin-bottom:18px">Amatya Advisors works with promoters from the first readiness review to the listing ceremony, on the main boards and the SME platforms of NSE and BSE.</p>
        <p>We act as project manager for the company's finance, secretarial and legal work that an IPO, a private equity round or a private credit transaction depends on. Through ICON Capital Trust, a SEBI-registered alternative investment fund, we also invest in companies 12 to 24 months from listing, so our advice and our capital point the same way.</p>
      </div>
      <div class="firm-facts reveal d1">
        <div><b>₹2,065 Cr</b><span>Raised for clients so far</span></div>
        <div><b>4</b><span>IPOs listed</span></div>
        <div><b>₹4,950 Cr</b><span>Transactions mandated</span></div>
        <div><b>SEBI AIF</b><span>ICON Capital Trust</span></div>
      </div>
    </div>
  </div>
</section>

<section class="section-tight bg-panel">
  <div class="container">
    <div class="vmv">
      <div class="card reveal"><span class="k">Our Vision</span><h3>The first call for capital in South India</h3><p>To be the advisor growth companies in South India turn to when they plan to raise capital or list, and to stay with them through the listing and after it.</p></div>
      <div class="card reveal d1"><span class="k">Our Mission</span><h3>Prepared before the market sees them</h3><p>Get the numbers, structure, governance and documents right; bring the right capital at the right stage; and coordinate every intermediary through to listing day.</p></div>
      <div class="card reveal d2"><span class="k">Our Values</span><h3>Candid, aligned, confidential</h3><p>Candid advice, including when the answer is "not yet". Our fund invests alongside the companies we believe in. Every mandate stays confidential.</p></div>
    </div>
  </div>
</section>

<section class="section">
  <div class="container">
    <div class="section-head reveal"><span class="eyebrow">Our People</span><h2>Chartered accountants, lawyers, investors and technologists</h2><p>The team that runs ICON Capital and Amatya Advisors mandates.</p></div>
    <div class="team-grid">
      {person(team[0], True)}
      {''.join(person(p) for p in team[1:])}
    </div>
  </div>
</section>

<section class="section-tight">
  <div class="container">
    <div class="section-head reveal">
      <span class="eyebrow">In Motion</span>
      <h2>ICON Capital in <span class="grad-text">45 seconds</span></h2>
    </div>
    <div class="film reveal">
      <video preload="none" playsinline poster="assets/video/icon-capital-film.jpg"><source src="assets/video/icon-capital-film.mp4" type="video/mp4"></video>
      <button class="film-play" aria-label="Play the film"><span class="ring">{I['play']}</span></button>
    </div>
  </div>
</section>
''' + cta('Work with a team that has <span class="grad-text">done it before</span>', 'From the first institutional cheque to the listing bell, talk to the people who will run your transaction.', 'Meet the Team')
page('about.html', 'About Us — Amatya Advisors & ICON Capital | Hyderabad',
     'Amatya Advisors and ICON Capital: capital markets advisory for mainboard and SME IPOs, private equity and private credit, with a SEBI-registered fund. Meet the team.', about)
with open(os.path.join(OUT, 'team.html'), 'w') as f:
    f.write('<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"><title>About Us — ICON Capital</title><meta http-equiv="refresh" content="0; url=about.html"><link rel="canonical" href="about.html"></head><body><a href="about.html">About Us</a></body></html>\n')

# ------------------------------------------------------------------ MEDIA CENTER
media = f'''
<header class="hero hero-sub hero-plain">
  <div class="container">
    <div class="hero-content">
      <div class="hero-badge reveal"><span class="dot"></span> YouTube · Instagram · LinkedIn</div>
      <h1 class="reveal d1">Media<br><span class="grad-text">Center</span></h1>
      <p class="lead reveal d2">Videos from Capital Markets by ICON: IPOs, DRHPs and listed companies, read from the filings. Commentary and education only, not investment advice.</p>
      <div class="chan-row reveal d3">{''.join(f'<a class="chan" href="{h}" target="_blank" rel="noopener">{I[k]}{t.split(" on ")[1]}</a>' for h, k, t in SOC)}</div>
    </div>
  </div>
</header>

<section class="section">
  <div class="container">
    <div class="chips reveal" data-filter-for="vid-grid"><button class="on" data-filter="all">All videos</button><button data-filter="IPO">IPOs &amp; DRHPs</button><button data-filter="Markets">Listed companies &amp; markets</button></div>
    <div class="vgrid" id="vid-grid" data-feed="videos"></div>
  </div>
</section>

<section class="section-tight bg-panel">
  <div class="container">
    <div class="section-head reveal">
      <span class="eyebrow">Brand Film</span>
      <h2>ICON Capital in <span class="grad-text">45 seconds</span></h2>
    </div>
    <div class="film reveal">
      <video preload="none" playsinline poster="assets/video/icon-capital-film.jpg"><source src="assets/video/icon-capital-film.mp4" type="video/mp4"></video>
      <button class="film-play" aria-label="Play the film"><span class="ring">{I['play']}</span></button>
    </div>
  </div>
</section>
''' + cta('Want this analysis for <span class="grad-text">your company</span>?', 'We prepare the same kind of read, in depth and in confidence, for companies planning a listing.', 'Talk to Our Team')
page('media.html', 'Media Center — Capital Markets by ICON | ICON Capital · Amatya Advisors',
     'Videos from Capital Markets by ICON on IPOs, DRHPs and listed companies in India, read from the filings. Commentary and education only.', media, feeds=True)

# ------------------------------------------------------------------ INSIGHTS
insights = f'''
<header class="hero hero-sub hero-plain">
  <div class="container">
    <div class="hero-content">
      <div class="hero-badge reveal"><span class="dot"></span> Updated daily · from the ICON by Amatya LinkedIn page</div>
      <h1 class="reveal d1">Insights</h1>
      <p class="lead reveal d2">Our decks on IPOs, draft prospectuses and listed companies: the numbers the filings don't spell out, and the question each one leaves open.</p>
    </div>
  </div>
</header>

<section class="section">
  <div class="container">
    <div class="chips reveal" data-filter-for="ins-grid"><button class="on" data-filter="all">All</button><button data-filter="IPO">IPOs &amp; DRHPs</button><button data-filter="Markets">Listed companies &amp; markets</button><button data-filter="Deals">Deals</button></div>
    <div class="igrid" id="ins-grid" data-feed="insights"></div>
    <p class="feed-note" style="margin-top:34px">Each deck opens on LinkedIn. Commentary and education based on public filings; not investment advice.</p>
  </div>
</section>
''' + cta('Follow ICON by Amatya on <span class="grad-text">LinkedIn</span>', 'New decks go out on LinkedIn first, usually on weekday mornings.', 'Follow on LinkedIn', 'https://www.linkedin.com/company/iconbyamatya/')
page('insights.html', 'Insights — IPO and DRHP Analysis | ICON Capital · Amatya Advisors',
     'ICON Capital insights: decks on Indian IPOs, draft prospectuses and listed companies, published on LinkedIn and collected here daily.', insights, feeds=True)

# ------------------------------------------------------------------ CONTACT
contact = f'''
<header class="hero hero-sub hero-plain">
  <div class="container">
    <div class="hero-content">
      <div class="hero-badge reveal"><span class="dot"></span> Hyderabad · Serving South India</div>
      <h1 class="reveal d1">Let's<br><span class="grad-text">Talk</span></h1>
      <p class="lead reveal d2">Whether you're raising capital, planning a listing, or looking to invest — the conversation starts here.</p>
    </div>
  </div>
</header>

<section class="section-tight">
  <div class="container">
    <div class="contact-grid">
      <div class="contact-cards">
        <div class="card contact-card reveal"><div class="card-icon">{I['pin']}</div><div><h3>Office Address</h3><p>#4A – The Law Chambers, Silver Cloud,<br>Opp. KIMS Hospital, Raidurg,<br>Hyderabad, Telangana, India – 500089</p></div></div>
        <div class="card contact-card reveal d1"><div class="card-icon">{I['mail']}</div><div><h3>Email Us</h3><a href="mailto:santosh@iconventures.in">santosh@iconventures.in</a></div></div>
        <div class="card contact-card reveal d2"><div class="card-icon">{I['phone']}</div><div><h3>Call Us</h3><a href="tel:+919000066774">+91 90000 66774</a></div></div>
        <div class="card reveal d3"><h3>Follow Our Work</h3><p>Our IPO and listed-company analysis goes out on LinkedIn, YouTube and Instagram.</p><div class="chan-row" style="margin-top:20px">{''.join(f'<a class="chan" href="{h}" target="_blank" rel="noopener">{I[k]}{t.split(" on ")[1]}</a>' for h, k, t in SOC)}</div></div>
      </div>
      <form class="card form reveal d1" id="contact-form">
        <h2>Send a Message</h2>
        <p>We typically respond within one business day.</p>
        <div class="form-grid">
          <div class="field"><label for="f-name">Your Name</label><input id="f-name" name="name" required autocomplete="name"></div>
          <div class="field"><label for="f-company">Company</label><input id="f-company" name="company" autocomplete="organization"></div>
          <div class="field"><label for="f-email">Email</label><input id="f-email" name="email" type="email" required autocomplete="email"></div>
          <div class="field"><label for="f-phone">Phone</label><input id="f-phone" name="phone" type="tel" autocomplete="tel"></div>
          <div class="field full"><label for="f-interest">I'm interested in</label><select id="f-interest" name="interest">{''.join(f'<option>{o}</option>' for o in ['IPO Advisory Services', 'Private Equity / Growth Capital', 'Private Credit Solutions', 'Investing in Pre-IPO Funds (ICON Capital)', 'Other Enquiry'])}</select></div>
          <div class="field full"><label for="f-msg">Message</label><textarea id="f-msg" name="message"></textarea></div>
        </div>
        <button class="btn btn-primary" type="submit" style="margin-top:24px">Send Message {A}</button>
      </form>
    </div>
  </div>
</section>
'''
page('contact.html', 'Contact — ICON Capital · Amatya Advisors, Hyderabad',
     'Talk to ICON Capital and Amatya Advisors about IPO advisory, private equity, private credit or investing in ICON Capital Trust. Office at Raidurg, Hyderabad.', contact)
