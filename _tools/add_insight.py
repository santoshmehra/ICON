"""Add (or update) one LinkedIn document post on the Insights feed.

  python3 _tools/add_insight.py --id 7536241767973707776 \
      --title "OYO's IPO has a discount code. Cheap, or just cheaper?" --cat IPO \
      --excerpt "First line or two of the post." --image /path/to/cover-capture.png [--crop-top 46]

--id is the number in the post's urn:li:activity:<id>.
--cat is IPO (IPOs, DRHPs, listings), Markets (listed companies, sectors) or Deals (M&A, PE, funding).
--image is a capture of the document's first page; --crop-top trims LinkedIn's title bar from the top.
"""
import argparse, os
from PIL import Image
import feedlib

ap = argparse.ArgumentParser()
ap.add_argument('--id', required=True)
ap.add_argument('--date', help='YYYY-MM-DD; defaults to the date encoded in the activity id (IST)')
ap.add_argument('--title', required=True)
ap.add_argument('--cat', required=True, choices=['IPO', 'Markets', 'Deals'])
ap.add_argument('--excerpt', required=True)
ap.add_argument('--image')
ap.add_argument('--crop-top', type=int, default=46)
a = ap.parse_args()
if not a.id.isdigit():
    raise SystemExit('--id must be the numeric activity id')
if not a.date:
    import datetime
    a.date = datetime.datetime.fromtimestamp((int(a.id) >> 22) / 1000, feedlib.IST).date().isoformat()

cover = 'assets/insights/%s.jpg' % a.id
out = os.path.join(feedlib.SITE, cover)
if a.image:
    im = Image.open(a.image).convert('RGB')
    if a.crop_top:
        im = im.crop((0, a.crop_top, im.width, im.height))
    if im.width != 540:
        im = im.resize((540, round(im.height * 540 / im.width)), Image.LANCZOS)
    im.save(out, quality=86, optimize=True)
elif not os.path.exists(out):
    raise SystemExit('no cover image yet for this post: pass --image')

text = feedlib.read('insights')
arr = [x for x in feedlib.get_array(text, 'insights') if x['id'] != a.id]
arr.append({'id': a.id, 'date': a.date, 'title': a.title.strip(), 'cat': a.cat, 'excerpt': a.excerpt.strip(),
            'cover': cover, 'url': 'https://www.linkedin.com/feed/update/urn:li:activity:%s/' % a.id})
arr.sort(key=lambda x: (x['date'], x['id']), reverse=True)
text = feedlib.set_array(text, 'insights', arr)
text = feedlib.set_stamp(text, 'insightsUpdated', feedlib.today())
feedlib.write('insights', text)
print('insights:', len(arr), 'posts; newest', arr[0]['date'], arr[0]['title'])
