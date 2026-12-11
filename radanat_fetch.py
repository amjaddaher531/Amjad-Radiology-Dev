#!/usr/bin/env python3
"""جلب صور التشريح الشعاعي من Wikimedia Commons مع المؤلف والرخصة، وإضافتها إلى radanat.json.

  python3 radanat_fetch.py search "chest radiograph PA" [--limit 20]
  python3 radanat_fetch.py add "File:Example.jpg" --organ lungs --mod xray --view pa \
          --title-ar "صدر PA طبيعي" --title-en "Normal chest PA"

يقبل فقط: CC0 والملك العام (PD) وCC BY وCC BY-SA. يرفض NC وND وأي رخصة غير معروفة.
بعد الإضافة افتح radanat.html?edit=1 لوضع الدبابيس. ثم ارفع radanat.json ومجلد radanat/ إلى GitHub."""
import argparse, html, json, os, re, sys, urllib.parse, urllib.request
API = 'https://commons.wikimedia.org/w/api.php'
UA = 'AmjadRadiologyImporter/1.0 (educational site; https://amjaddaher531.github.io/Amjad-Radiology/)'
ROOT = os.path.dirname(os.path.abspath(__file__))
MODS = ('xray', 'ct', 'mri', 'us', 'fluoro', 'mammo')
VIEWS = {'xray': 'ap pa lat obl oth', 'fluoro': 'ap pa lat obl oth', 'ct': 'ax cor sag 3d', 'mri': 'ax cor sag oth',
         'us': 'lon trn dop oth', 'mammo': 'cc mlo ml oth'}

def api(params):
    q = urllib.parse.urlencode(dict(params, format='json', formatversion='2'))
    req = urllib.request.Request(API + '?' + q, headers={'User-Agent': UA})
    return json.load(urllib.request.urlopen(req, timeout=30))

def download(url, path):
    req = urllib.request.Request(url, headers={'User-Agent': UA})
    with urllib.request.urlopen(req, timeout=60) as r, open(path, 'wb') as f:
        f.write(r.read())

def clean(s):
    s = html.unescape(re.sub(r'<[^>]+>', ' ', s or ''))
    return re.sub(r'\s+', ' ', s).strip()

def license_ok(lic):
    l = (lic or '').strip().lower()
    if not l or re.search(r'\bnc\b|\bnd\b|non-?commercial|no ?deriv|fair use|all rights reserved', l): return False
    return l.startswith('cc0') or 'public domain' in l or l.startswith('pd') or bool(re.match(r'cc[- ]by(-sa)?[- ]\d', l))

def meta(page):
    ii = (page.get('imageinfo') or [{}])[0]; m = ii.get('extmetadata') or {}
    g = lambda k: clean((m.get(k) or {}).get('value', ''))
    return dict(title=page.get('title', ''), url=ii.get('url', ''), thumb=ii.get('thumburl') or ii.get('url', ''), desc=ii.get('descriptionurl', ''),
                mime=ii.get('mime', ''), w=ii.get('width', 0), h=ii.get('height', 0), license=g('LicenseShortName'), author=g('Artist') or g('Credit'),
                text=g('ImageDescription'))

BASE = dict(action='query', prop='imageinfo', iiprop='url|size|mime|extmetadata',
            iiextmetadatafilter='LicenseShortName|Artist|Credit|ImageDescription')

def search(q, limit=20):
    d = api(dict(BASE, generator='search', gsrnamespace=6, gsrsearch=q + ' filetype:bitmap', gsrlimit=limit, iiurlwidth=300))
    return [meta(p) for p in sorted((d.get('query') or {}).get('pages', []), key=lambda p: p.get('index', 0))]

def info(title, width=1200):
    d = api(dict(BASE, titles=title, iiurlwidth=width))
    pages = (d.get('query') or {}).get('pages', [])
    if not pages or 'missing' in pages[0] or not pages[0].get('imageinfo'): raise SystemExit('الملف غير موجود: ' + title)
    return meta(pages[0])

def slug_name(organ, mod, view, ext):
    os.makedirs(os.path.join(ROOT, 'radanat'), exist_ok=True); n = 1
    while os.path.exists(os.path.join(ROOT, 'radanat', '%s-%s-%s-%d.%s' % (organ, mod, view, n, ext))): n += 1
    return 'radanat/%s-%s-%s-%d.%s' % (organ, mod, view, n, ext)

def add(title, organ, mod, view, title_ar, title_en, width=1200):
    organs = {g['id'] for s in json.load(open(os.path.join(ROOT, 'organs.json'), encoding='utf-8'))['systems'] for g in s['organs']}
    if organ not in organs: raise SystemExit('عضو غير معروف: %s' % organ)
    if mod not in MODS: raise SystemExit('وسيلة غير صحيحة، اختر من: ' + ' '.join(MODS))
    if view not in VIEWS[mod].split(): raise SystemExit('وضعية غير صحيحة لـ %s، اختر من: %s' % (mod, VIEWS[mod]))
    m = info(title, width)
    if not license_ok(m['license']): raise SystemExit('رخصة غير مسموحة أو غير معروفة (%r). لن تُضاف الصورة.' % m['license'])
    if m['mime'] not in ('image/jpeg', 'image/png', 'image/webp'): raise SystemExit('نوع ملف غير مدعوم: ' + m['mime'])
    ext = {'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp'}[m['mime']]
    src = slug_name(organ, mod, view, ext); download(m['thumb'], os.path.join(ROOT, src))
    fn = os.path.join(ROOT, 'radanat.json'); data = json.load(open(fn, encoding='utf-8'))
    author = m['author'] or 'Unknown author'
    data['items'].append(dict(organ=organ, mod=mod, view=view, src=src, title=[title_ar or m['text'][:60] or title, title_en or m['text'][:80] or title],
                              credit=author + ' via Wikimedia Commons', license=m['license'], url=m['desc'], pins=[]))
    json.dump(data, open(fn, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    print('تمت الإضافة:', src, '|', m['license'], '|', author)
    if not m['author']: print('تنبيه: لم يُعثر على اسم المؤلف، راجع صفحة الملف وأضفه يدوياً في radanat.json')
    print('الخطوة التالية: افتح radanat.html?organ=%s&mod=%s&edit=1 لوضع الدبابيس' % (organ, mod))

def main(argv=None):
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter); sp = p.add_subparsers(dest='cmd', required=True)
    s = sp.add_parser('search'); s.add_argument('query'); s.add_argument('--limit', type=int, default=20)
    a = sp.add_parser('add'); a.add_argument('title'); a.add_argument('--organ', required=True); a.add_argument('--mod', required=True)
    a.add_argument('--view', required=True); a.add_argument('--title-ar', default=''); a.add_argument('--title-en', default=''); a.add_argument('--width', type=int, default=1200)
    x = p.parse_args(argv)
    if x.cmd == 'search':
        for m in search(x.query, x.limit):
            print(('✔' if license_ok(m['license']) else '✘'), m['title'], '|', m['license'] or '?', '|', '%dx%d' % (m['w'], m['h']), '|', (m['author'] or '?')[:40])
        print('\nاختر ملفاً بعلامة ✔ ثم استعمل: python3 radanat_fetch.py add "File:..." --organ ... --mod ... --view ...')
    else: add(x.title, x.organ, x.mod, x.view, x.title_ar, x.title_en, x.width)
if __name__ == '__main__': main()
