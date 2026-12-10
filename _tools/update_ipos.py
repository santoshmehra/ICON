"""Replace the IPO tracker with a fresh list.

  python3 _tools/update_ipos.py ipos.json

ipos.json is a list of issues, each:
  {"name": "Mehta Hitech Industries", "seg": "Mainboard" | "SME", "exch": "NSE · BSE" | "NSE Emerge" | "BSE SME",
   "open": "YYYY-MM-DD", "close": "YYYY-MM-DD", "band": "₹225–240", "size": "₹153.50 cr" | "To be announced",
   "listed": "YYYY-MM-DD"   (only once the shares have listed; band then holds the issue price, e.g. "₹657 (issue price)")}

Facts only, from exchange notices and offer documents: no ratings, subscription calls or views.
Issues that closed more than 7 days ago and have not listed, and listings older than 7 days, are dropped.
"""
import datetime, json, re, sys
import feedlib

arr = json.load(open(sys.argv[1], encoding='utf-8'))
today = datetime.date.fromisoformat(feedlib.today())
keep = []
for x in arr:
    for k in ('name', 'seg', 'exch', 'open', 'close', 'band'):
        if not x.get(k):
            raise SystemExit('missing %s in %r' % (k, x))
    if x['seg'] not in ('Mainboard', 'SME'):
        raise SystemExit('seg must be Mainboard or SME: %r' % x)
    for k in ('open', 'close', 'listed'):
        if x.get(k) and not re.fullmatch(r'\d{4}-\d{2}-\d{2}', x[k]):
            raise SystemExit('bad date %s in %r' % (k, x))
    x.setdefault('size', 'To be announced')
    last = datetime.date.fromisoformat(x.get('listed') or x['close'])
    if (today - last).days > 7:
        continue
    keep.append(x)
keep.sort(key=lambda x: (1 if x.get('listed') else 0, x['open'], x['name']))
listed = sorted([x for x in keep if x.get('listed')], key=lambda x: x['listed'], reverse=True)
keep = [x for x in keep if not x.get('listed')] + listed
text = feedlib.read('ipos')
text = feedlib.set_array(text, 'ipos', keep)
text = feedlib.set_stamp(text, 'iposUpdated', feedlib.today())
feedlib.write('ipos', text)
print('ipos:', len(keep), 'issues')
