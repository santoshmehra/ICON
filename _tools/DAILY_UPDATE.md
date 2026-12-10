# Daily website update — iconventures.in (Dec 2026 site)

Runs once a day. It refreshes three feeds and publishes the site. It never posts, likes, comments,
messages or changes anything on LinkedIn, YouTube, Instagram or any other site: it only reads.

The site is static. Its feeds live in `data/*.js` and are rendered by `js/feeds.js`:

| Feed | File | Source | Helper |
|---|---|---|---|
| Insights (home page + insights.html) | `data/insights.js`, `assets/insights/<id>.jpg` | Document (PDF carousel) posts on the ICON by Amatya LinkedIn page, linkedin.com/company/iconbyamatya | `_tools/add_insight.py` |
| Media Center (home page + media.html) | `data/videos.js` | YouTube channel Capital Markets by ICON (@capitalmarketsbyicon, channel id UCHqSqqMymcu29BzTnKy_vCw) | `_tools/update_videos.py` |
| IPO tracker (home page) | `data/ipos.js` | Public issue pages of NSE and BSE (mainboard and SME), and offer documents | `_tools/update_ipos.py` |

## 1. Insights from LinkedIn

1. In Chrome (Claude in Chrome), open a new tab at `https://www.linkedin.com/company/iconbyamatya/posts/?feedView=all`
   and scroll until posts older than the newest entry in `data/insights.js` appear.
2. With JavaScript, list the posts: each post element carries `data-urn="urn:li:activity:<id>"`. Return only the id,
   whether the post has a document (PDF carousel) attached, and the first ~300 characters of the post text.
   Return plain fields only (no URLs with query strings, no cookies).
3. For every document post whose id is not yet in `data/insights.js`:
   - Open `https://www.linkedin.com/feed/update/urn:li:activity:<id>/`, scroll the document viewer into view, and get
     its bounding rectangle with JavaScript (repeat the scroll until the rectangle's top is stable, about 60 px).
   - Capture the document's first page with the computer tool's `zoom` action on that rectangle. The image is saved as
     the newest `mcp-claude-in-chrome-blob-*` file under `/tmp/claude-tool-results/`. Look at it: it must show the
     deck's cover page, with LinkedIn's dark title bar (about 46 px) at the top.
   - Title: a short headline in the style of the existing entries (company or topic, then the question or point).
     Excerpt: the hook line of the post, in its own words, one or two sentences.
     Category: `IPO` for IPOs, DRHPs and listings; `Markets` for listed companies and sectors; `Deals` for M&A, PE, funding.
   - Run `python3 _tools/add_insight.py --id <id> --title "..." --cat IPO --excerpt "..." --image <capture>`
     (the date is read from the id; `--crop-top 46` is the default).
4. If a cover cannot be captured, leave that post out and say so in the run summary.

## 2. Videos from YouTube

1. Open a new tab at `https://www.youtube.com/@capitalmarketsbyicon`. In that tab, with JavaScript, fetch
   `/feeds/videos.xml?channel_id=UCHqSqqMymcu29BzTnKy_vCw`, parse it with DOMParser, and return for each entry only
   `id` (yt:videoId), `title`, `date` (published, YYYY-MM-DD) and `kind` (`short` if the entry's link contains `/shorts/`,
   else `video`).
2. Save that list as JSON and run `python3 _tools/update_videos.py <file.json>`.

## 3. IPO tracker

1. Read the rendered public pages (no calls to the exchanges' internal APIs): NSE current and upcoming issues
   (nseindia.com → Market Data → Upcoming issues / Current issues, mainboard and SME/Emerge) and BSE public issues
   (bseindia.com → Public issues), plus the offer document or the exchange notice for each issue when a figure is missing.
2. Build the full list of issues that are open now, open in the next ~10 days, closed in the last few days, or listed in
   the last 7 days. Fields per issue are described at the top of `_tools/update_ipos.py`. Facts only: name, segment,
   exchange, dates, price band, issue size, listing date. No ratings, subscription views or recommendations.
3. Run `python3 _tools/update_ipos.py <file.json>`.

## 4. Check and publish

1. `python3 -m http.server` in the site folder and load `index.html`, `insights.html` and `media.html` in a headless
   browser: the feeds must render with no console errors. Look at a screenshot of the Insights section.
2. Commit and push to the `gh-pages` branch of santoshmehra/ICON (only `data/`, `assets/insights/` and anything the
   helpers wrote).
3. Copy the changed files into the "Dec 2026" folder on the Mac
   (…/Amatya/Website/Dec 2026/), keeping the same relative paths.
4. Summarise: new insights, new videos, IPO tracker changes, anything skipped and why.
