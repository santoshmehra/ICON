"""Merge new YouTube videos into the Media Center feed.

  python3 _tools/update_videos.py videos.json

videos.json is a list of {"id", "title", "date" (YYYY-MM-DD), "kind" ("short" or "video")},
for example read from the channel's RSS feed. Existing entries are kept; new ones are added;
titles of existing ones are refreshed. "cat" is IPO when the title is about an IPO, DRHP or
listing, otherwise Markets (pass "cat" yourself to override).
"""
import json, re, sys
import feedlib

new = json.load(open(sys.argv[1], encoding='utf-8'))
text = feedlib.read('videos')
arr = feedlib.get_array(text, 'videos')
by = {v['id']: v for v in arr}
added = 0
for v in new:
    vid = str(v['id']).strip()
    if not re.fullmatch(r'[A-Za-z0-9_-]{11}', vid):
        continue
    cat = v.get('cat') or ('IPO' if re.search(r'\b(IPO|DRHP|UDRHP|RHP|listing|lists|SME)\b', v['title'], re.I) else 'Markets')
    if vid in by:
        by[vid]['title'] = v['title'].strip()
    else:
        by[vid] = {'id': vid, 'date': v['date'][:10], 'title': v['title'].strip(), 'kind': v.get('kind', 'short'), 'cat': cat}
        added += 1
arr = sorted(by.values(), key=lambda x: x['date'], reverse=True)
text = feedlib.set_array(text, 'videos', arr)
text = feedlib.set_stamp(text, 'videosUpdated', feedlib.today())
feedlib.write('videos', text)
print('videos:', len(arr), 'total,', added, 'new')
