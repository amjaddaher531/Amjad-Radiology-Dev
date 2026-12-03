#!/usr/bin/env python3
"""Add Bone Densitometry (DXA/DEXA) positions from short specs.

Usage (run from the repo root):
  python3 tools/add_dxa.py tools/specs/my-spec.json [more.json ...]   # add or replace exams
  python3 tools/add_dxa.py --template                                   # rewrite dxa-template.json

A spec only needs the content fields (see tools/dxa-spec-template.json). Everything else
(pose, beam, SID, exposure/scan defaults, preparation list, standard steps) comes from the
defaults below. The catalog leaf with the same id gets its "ex" link so the page stops
showing "قيد الإضافة".
"""
import json, re, sys, os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
J = lambda f: os.path.join(ROOT, f)
load = lambda f: json.load(open(J(f), encoding='utf-8'))
def save(f, d): json.dump(d, open(J(f), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)

REGION = ["الكثافة العظمية", "Bone densitometry"]
DEFAULT = dict(mod='dxa', type='dxa', pose='supine', beam='PA', tilt=0, sid=0.75,
               det=[0.2, 0.3, 'portrait'], dist=2.2, layers=['skeleton'], limb=False)
BT = ["من الخلف إلى الأمام (من تحت الطاولة نحو الكاشف)", "Posterior to anterior (from under the table up to the detector)"]
EXP = dict(
    kv=["حسب الشركة: تبديل ≈ 100/140 kVp أو ≈ 76 kVp مع مرشّح K-edge", "Vendor dependent: ≈ 100/140 kVp switching or ≈ 76 kVp with a K-edge filter"],
    mas=["≈ 10–60 ث للعمود والورك (يختلف حسب الجهاز ووضع المسح)", "≈ 10–60 s for spine and hip (varies with scanner and mode)"],
    ex=["≈ 1–40 µSv حسب الجهاز ووضع المسح، أي أقل من بضعة أيام من الإشعاع الطبيعي", "≈ 1–40 µSv depending on scanner and mode, i.e. less than a few days of natural background"],
    grid=["مسح خطي بحزمة مروحية (fan-beam) أو قلمية (pencil-beam) حسب الجهاز", "Fan-beam or pencil-beam scanning depending on the scanner"],
    aec=["معايرة يومية بالفانتوم قبل المرضى، ثم تحليل ROI وحساب T-score وZ-score", "Daily phantom calibration before patients, then ROI analysis with T-score and Z-score"])
PREP = [
    ["لا مكمّلات كالسيوم قبل الفحص بـ 24 ساعة على الأقل.", "No calcium supplements for at least 24 hours."],
    ["تأجيل الفحص 7–14 يوماً بعد الباريوم أو الصبغة الفموية أو صبغة الـCT أو الطب النووي.", "Postpone for 7–14 days after barium, oral contrast, CT contrast or a nuclear medicine study."],
    ["ملابس خفيفة بلا معادن (أزرار، سحابات، أحزمة) وإزالة أي جسم معدني في منطقة المسح.", "Light clothing without metal (buttons, zips, belts) and remove any metal object in the scan area."],
    ["الحمل: لا يُجرى الفحص عند وجوده أو الاشتباه به إلا بقرار الطبيب.", "Pregnancy: do not scan if present or suspected unless the physician decides otherwise."]]
S_START = [
    ["تأكد من نجاح معايرة الفانتوم اليومية قبل أول مريض، ومن هوية المريض والطلب والفحوص السابقة.", "Confirm the daily phantom calibration passed before the first patient, and check ID, request and previous scans."],
    ["قِس الطول والوزن بدقة وسجّل العمر والجنس في الجهاز، ثم راجع قائمة التحضير.", "Measure height and weight accurately, enter age and sex in the system, then review the preparation list."]]
S_END = [["حلّل ROI وتحقق من الفقرات أو المناطق المستبعدة، وأعد المسح عند خطأ التمركز، ثم احفظ الصور.", "Analyse the ROI, check excluded vertebrae or regions, repeat the scan if positioning was wrong, then save the images."]]

NEED = ['id', 'name', 'ind', 'pos', 'crt', 'br', 'crit', 'err', 'tips', 'inout', 'steps', 'cr', 'area']
PAIR = lambda x: isinstance(x, list) and len(x) == 2 and all(isinstance(t, str) and t.strip() for t in x)
LIST = lambda x: isinstance(x, list) and x and all(PAIR(t) for t in x)


def build(sp):
    miss = [k for k in NEED if k not in sp]
    assert not miss, f"{sp.get('id')}: missing {miss}"
    e = dict(DEFAULT)
    e.update(id=sp['id'], name=sp['name'], region=REGION, limb=sp.get('limb', False))
    for k in ('pose', 'beam', 'sid', 'dist', 'layers', 'hideArms', 'rot', 'tilt'):
        if k in sp: e[k] = sp[k]
    e['cr'] = sp['cr'] if isinstance(sp['cr'], dict) else {'s': sp['cr'], 'at': 'center'}
    e['targets'] = sp.get('targets', [e['cr']['s']])
    e['dxa'] = {'area': sp['area']}
    e['bt'] = sp.get('bt', BT)
    for k in ('ind', 'pos', 'crt', 'br', 'tips', 'inout'): e[k] = sp[k]
    e['prep'] = sp.get('prep', PREP)
    if 'report' in sp: e['report'] = sp['report']
    e['crit'], e['err'] = sp['crit'], sp['err']
    exp = dict(EXP); exp.update(sp.get('exp', {})); e['exp'] = exp
    e['steps'] = S_START + sp['steps'] + S_END
    return e


def check(e, names):
    bad = []
    for k in ('name', 'region', 'ind', 'pos', 'crt', 'br', 'tips', 'inout', 'bt'):
        if not PAIR(e[k]): bad.append(k)
    for k in ('crit', 'err', 'steps', 'prep'):
        if not LIST(e[k]): bad.append(k)
    for k in ('kv', 'mas', 'ex', 'grid', 'aec'):
        if not PAIR(e['exp'][k]): bad.append('exp.' + k)
    if 'report' in e and not LIST(e['report']): bad.append('report')
    for rx in [e['cr']['s']] + e['targets']:
        if not any(re.search(rx, n) for n in names): bad.append('regex:' + rx)
    return bad


def leaf_of(node, id):
    for k in node.get('kids', []):
        if k.get('p') and k.get('id') == id: return k
        r = leaf_of(k, id)
        if r: return r


def main(argv):
    names = open(J('structure-names.txt'), encoding='utf-8').read().split('\n')
    if argv and argv[0] == '--template':
        sp = json.load(open(J('tools/dxa-spec-template.json'), encoding='utf-8'))
        save('dxa-template.json', build(sp)); print('wrote dxa-template.json'); return
    exams, cat = load('exams.json'), load('catalog.json')
    node = [k for k in cat['kids'] if k['id'] == 'bone-densitometry-dexa'][0]
    for f in argv:
        specs = json.load(open(f, encoding='utf-8'))
        for sp in (specs if isinstance(specs, list) else [specs]):
            e = build(sp); bad = check(e, names)
            assert not bad, f"{e['id']}: {bad}"
            exams = [x for x in exams if x['id'] != e['id']] + [e]
            lf = leaf_of(node, sp.get('leaf', e['id']))
            assert lf, f"no catalog leaf '{sp.get('leaf', e['id'])}'"
            lf['ex'] = e['id']; print('added', e['id'])
    save('exams.json', exams); save('catalog.json', cat)


if __name__ == '__main__':
    main(sys.argv[1:])
