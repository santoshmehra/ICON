"""Shared helpers for the daily website update: read and write the data/*.js feed files."""
import json, os, re, datetime

SITE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
IST = datetime.timezone(datetime.timedelta(hours=5, minutes=30))


def today():
    return datetime.datetime.now(IST).date().isoformat()


def read(name):
    """Return the text of data/<name>.js."""
    with open(os.path.join(SITE, 'data', name + '.js'), encoding='utf-8') as f:
        return f.read()


def get_array(text, key):
    m = re.search(r'ICON_DATA\.' + key + r' = (\[.*?\n\]);', text, re.S)
    if not m:
        raise SystemExit('could not find ICON_DATA.%s' % key)
    return json.loads(m.group(1))


def set_array(text, key, arr):
    body = json.dumps(arr, ensure_ascii=False, indent=1)
    return re.sub(r'ICON_DATA\.' + key + r' = \[.*?\n\];', lambda _: 'ICON_DATA.%s = %s;' % (key, body), text, count=1, flags=re.S)


def set_stamp(text, key, value):
    return re.sub(r'ICON_DATA\.' + key + r' = "[^"]*";', 'ICON_DATA.%s = "%s";' % (key, value), text, count=1)


def write(name, text):
    p = os.path.join(SITE, 'data', name + '.js')
    tmp = p + '.tmp'
    with open(tmp, 'w', encoding='utf-8') as f:
        f.write(text)
    os.replace(tmp, p)
