ICON Capital · Amatya Advisors — website, Dec 2026 version
=========================================================

A complete static website: dark top section on every page, white body below it,
3D scenes drawn as fine line-work (like an engineering drawing, violet for the key item),
and three feeds that refresh every day.

Pages
  index.html            Home (3D market columns with a violet trend line, services, scroll-driven
                        IPO steps, fund box, Insights, Capital Markets by ICON videos,
                        IPO tracker, contact band)
  about.html            About Us (firm, vision / mission / values, the team with LinkedIn links)
  team.html             Old address; forwards to about.html
  ipo-advisory.html     IPO Advisory (mainboard and SME, 3D steps to the listing bell,
                        round table of the 7 intermediaries, the roadmap)
  private-equity.html   Private Equity & M&A (3D minority and majority stake-sale stories)
  private-credit.html   Private Credit (3D credit flow and capital stack)
  icon-capital.html     ICON Capital Trust (3D sourcing funnel 200+ → 8–10)
  media.html            Media Center (every video from the YouTube channel, plays in the page)
  insights.html         Insights (every deck posted on the ICON by Amatya LinkedIn page)
  contact.html          Contact

Daily feeds (see _tools/DAILY_UPDATE.md)
  data/insights.js      Decks from linkedin.com/company/iconbyamatya, with covers in assets/insights/
  data/videos.js        Videos from youtube.com/@capitalmarketsbyicon
  data/ipos.js          Open, upcoming and recently listed mainboard and SME issues (facts only)
  js/feeds.js           Draws the three feeds, the sliders, the filters and the video player

Other folders
  css/style.css         All styling (Goudy Old Style, brand violet / cyan / magenta)
  js/icon3d.js          All 3D scenes and page behaviour in one file (three.js bundled in).
                        Each page sets window.__ICON_LOOK = "line"; "glass" gives the
                        frosted-glass-and-metal finish (Variation A) from the same scenes.
  assets/               Logos, team photos, og-image.jpg (link preview image)
  assets/video/         Videos rendered from the 3D scenes: the 45-second brand film, looping
                        clips for the service cards, and stills/loops shown when a visitor's
                        browser can't run 3D
  _tools/               Helpers used by the daily update. Not published.
  _source/              Readable source of the 3D scenes and the page generator. Not published.

Hosting
  GitHub Pages, branch gh-pages of github.com/santoshmehra/ICON. Folders whose names start with
  an underscore are not published.

Rebuilding js/icon3d.js after editing _source (needs Node.js):
  npm install three@0.170.0 esbuild
  npx esbuild entry.js --bundle --format=iife --minify --loader:.json=json --outfile=../js/icon3d.js
