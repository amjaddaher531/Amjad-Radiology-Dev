#!/usr/bin/env python3
"""إضافة فحوص التنظير الشعاعي من مواصفات مختصرة (specs/*.json).
  python3 add_fluoro.py --catalog            # يبني هيكل بلاطة التنظير (مجموعات وفحوص قيد الإضافة) إن كان فارغاً
  python3 add_fluoro.py specs/x.json [...]    # يضيف أو يستبدل فحصاً ويربط ورقته في الكتالوج
  python3 add_fluoro.py --template            # يكتب fluoro-template.json
بعد الإضافة شغّل: python3 -c "import organs_gen as g; g.main(); g.build_catalog()"  لتحديث وسوم الأعضاء."""
import json, os, sys
R = os.path.dirname(os.path.abspath(__file__)); J = lambda f: os.path.join(R, f)
load = lambda f: json.load(open(J(f), encoding='utf-8'))
def save(f, d): json.dump(d, open(J(f), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
REGION = ['التنظير الشعاعي', 'Fluoroscopy']
DEF = dict(mod='fluoro', type='fluoro', pose='erect', beam='PA', tilt=0, sid=1.0, det=[0.3, 0.4, 'portrait'], dist=2.2, layers=['skeleton', 'viscera'], limb=False)
EXP = dict(kv=['70–120 kVp (يضبطه الجهاز تلقائياً حسب سماكة المريض)', '70–120 kVp (set automatically by patient thickness)'],
           mas=['فلورسكوبي نبضي 1–5 mA، ومعدل 3–15 نبضة/ث (أقل ما يمكن)', 'Pulsed fluoroscopy 1–5 mA, 3–15 pulses/s (as low as possible)'],
           ex=['زمن الفلورسكوبي وDAP يُسجَّلان لكل مريض. الجرعة الفعالة تقريبية وتختلف حسب الفحص والجهاز', 'Fluoroscopy time and DAP are recorded for every patient. Effective dose is approximate and varies by study and system'],
           grid=['شبكة مضادة للتشتت للبالغين، وتُزال عند الأطفال الصغار', 'Anti-scatter grid for adults, removed for small children'],
           aec=['التحكم التلقائي بالسطوع (ABC) مع تثبيت آخر صورة (LIH) وتحديد الحقل بالمحدِّد', 'Automatic brightness control (ABC), last-image hold (LIH) and tight collimation'])
S0 = [['تحقق من الطلب وهوية المريض، واسأل النساء في سن الإنجاب عن الحمل وآخر دورة.', 'Verify the request and patient ID, and ask women of childbearing age about pregnancy and last period.'],
      ['اسأل عن الحساسية (الصبغة واللاتكس والأدوية) وعن الصيام والجراحات والفحوص السابقة، واحصل على الموافقة حسب سياسة المركز.', 'Ask about allergies (contrast, latex, drugs), fasting, surgery and previous studies, and obtain consent per local policy.'],
      ['جهّز الغرفة: مادة التباين والأكواب أو القسطرة والشاش والمناديل والعلامات (R/L) وكل ما يلزم الفحص.', 'Prepare the room: contrast, cups or catheter, gauze, tissues, R/L markers and everything the study needs.'],
      ['ارتدِ مئزر الرصاص وواقي الدرقية وجهاز قياس الجرعة، وأعطِ المريض واقياً حيث يمكن.', 'Wear a lead apron, thyroid shield and dosimeter, and shield the patient where possible.']]
S1 = [['سجّل زمن الفلورسكوبي وDAP وكمية الصبغة في سجل الفحص مع اسم الأخصائي والمشغّل.', 'Record fluoroscopy time, DAP and contrast volume in the study log with the radiologist and operator names.'],
      ['أعطِ المريض تعليمات ما بعد الفحص، وراقبه عند الحاجة قبل المغادرة.', 'Give post-procedure instructions and observe the patient before discharge when needed.'],
      ['نظّف الطاولة وتخلّص من الصبغة والمستهلكات وفق قواعد الجهة.', 'Clean the table and dispose of contrast and consumables per local rules.']]
NEED = ['id', 'name', 'ind', 'pos', 'crt', 'br', 'crit', 'err', 'tips', 'inout', 'steps', 'cr', 'prep', 'contrast', 'phases', 'risks', 'fl']
PAIR = lambda x: isinstance(x, list) and len(x) == 2 and all(isinstance(t, str) and t.strip() for t in x)
LIST = lambda x: isinstance(x, list) and x and all(PAIR(t) for t in x)
def build(sp):
    miss = [k for k in NEED if k not in sp]; assert not miss, '%s: missing %s' % (sp.get('id'), miss)
    for k in ('ind', 'pos', 'crt', 'br', 'tips', 'inout', 'name'): assert PAIR(sp[k]), '%s: %s must be [ar, en]' % (sp['id'], k)
    for k in ('crit', 'err', 'steps', 'prep', 'contrast', 'phases', 'risks'): assert LIST(sp[k]), '%s: %s must be a list of [ar, en]' % (sp['id'], k)
    e = dict(DEF); e.update(id=sp['id'], name=sp['name'], region=REGION)
    for k in ('pose', 'beam', 'rot', 'tilt', 'sid', 'det', 'dist', 'layers', 'hideArms', 'bt', 'female', 'limb'):
        if k in sp: e[k] = sp[k]
    e['cr'] = sp['cr'] if isinstance(sp['cr'], dict) else {'s': sp['cr'], 'at': 'center'}
    e['targets'] = sp.get('targets', [e['cr']['s']])
    for k in ('ind', 'pos', 'crt', 'br', 'tips', 'inout', 'prep', 'contrast', 'phases', 'risks', 'crit', 'err', 'fl'): e[k] = sp[k]
    x = dict(EXP); x.update(sp.get('exp', {})); e['exp'] = x
    e['steps'] = S0 + sp['steps'] + S1
    return e
GROUPS = [('fl-gi', 'الجهاز الهضمي', 'Gastrointestinal', [
    ('fl-barium-swallow', 'بلع الباريوم (المريء)', 'Barium swallow (oesophagram)', None), ('gi-vfss', 'تصوير البلع الديناميكي (VFSS)', 'Videofluoroscopic swallow (VFSS)', 'gi-vfss'),
    ('fl-barium-meal', 'وجبة الباريوم (المعدة والإثني عشر)', 'Upper GI series (barium meal)', None), ('fl-sbft', 'متابعة الأمعاء الدقيقة', 'Small bowel follow-through', None),
    ('fl-enteroclysis', 'تصوير الأمعاء الدقيقة بالأنبوب', 'Enteroclysis (small bowel enema)', None), ('fl-barium-enema', 'حقنة الباريوم الشرجية', 'Barium enema', None),
    ('fl-defecography', 'تصوير التبرز', 'Defecography', None)]),
  ('fl-gu', 'البولي والتناسلي', 'Urinary and genital', [
    ('fl-ivu', 'تصوير المسالك البولية بالصبغة (IVU)', 'Intravenous urography (IVU)', None), ('fl-mcug', 'تصوير المثانة أثناء التبول (MCUG)', 'Micturating cystourethrogram (MCUG)', None),
    ('fl-rug', 'تصوير الإحليل الراجع', 'Retrograde urethrogram', None), ('fl-rpg', 'تصوير الحويضة الراجع', 'Retrograde pyelography', None),
    ('fl-hsg', 'تصوير الرحم والبوقين بالصبغة (HSG)', 'Hysterosalpingography (HSG)', None)]),
  ('fl-hb', 'الكبد والمرارة والبنكرياس', 'Hepatobiliary and pancreas', [
    ('fl-ercp', 'تصوير القنوات الصفراوية والبنكرياسية بالمنظار (ERCP)', 'ERCP', None), ('fl-ttube', 'تصوير القناة الصفراوية عبر أنبوب T', 'T-tube cholangiogram', None),
    ('fl-ptc', 'تصوير القنوات الصفراوية عبر الجلد (PTC)', 'Percutaneous transhepatic cholangiography (PTC)', None)]),
  ('fl-cv', 'القلب والأوعية', 'Cardiovascular', [
    ('fl-coronary', 'قسطرة القلب وتصوير الشرايين التاجية', 'Cardiac catheterisation and coronary angiography', None), ('fl-peripheral', 'تصوير شرايين الأطراف', 'Peripheral angiography', None),
    ('fl-venography', 'تصوير الأوردة بالصبغة', 'Venography', None), ('fl-lines', 'توجيه القثاطر والخطوط المركزية', 'Central line and catheter guidance', None)]),
  ('fl-sj', 'العمود الفقري والمفاصل', 'Spine and joints', [
    ('fl-myelo', 'تصوير النخاع الشوكي (Myelography)', 'Myelography', None), ('fl-arthro', 'تصوير المفاصل بالصبغة', 'Arthrography', None), ('fl-disco', 'تصوير القرص بالصبغة', 'Discography', None)]),
  ('fl-ot', 'فحوص أخرى', 'Other studies', [
    ('fl-sialo', 'تصوير الغدد اللعابية', 'Sialography', None), ('fl-fistula', 'تصوير النواسير والجيوب', 'Fistulogram and sinogram', None), ('sp-c-arm', 'أساسيات التنظير الجراحي (C-arm)', 'C-arm fluoroscopy basics', 'sp-c-arm')])]
def node(cat): return [k for k in cat['kids'] if k['id'] == 'fluoroscopy'][0]
def mk_catalog():
    cat = load('catalog.json'); n = node(cat)
    if n.get('kids'): print('catalog node already has groups; kept'); return
    n['kids'] = [{'name': [a, e], 'id': gid, 'kids': [dict(p=1, name=[la, le], id=i, **({'ex': ex} if ex else {})) for i, la, le, ex in L]} for gid, a, e, L in GROUPS]
    n.pop('coming', None); n.pop('plan', None)
    n['d'] = ['فحوص الأشعة الحيّة (فلورسكوبي): الجهاز الهضمي والبولي والتناسلي والصفراوي والأوعية والمفاصل، مع مسار الصبغة المتحرك في المحاكاة.', 'Live X-ray (fluoroscopy): GI, urinary and genital, biliary, vascular and joint studies, with a moving contrast path in the 3D simulation.']
    save('catalog.json', cat); print('catalog groups:', len(n['kids']))
def link(cat, e):
    for g in node(cat)['kids']:
        for l in g['kids']:
            if l['id'] == e['id']: l['ex'] = e['id']; return True
    return False
if __name__ == '__main__':
    a = sys.argv[1:]
    if '--template' in a:
        t = {k: ['…ar…', '…en…'] for k in ('name', 'ind', 'pos', 'crt', 'br', 'tips', 'inout')}
        t.update(id='fl-xxx', cr='^Oesophagus$', pose='erect', beam='PA', rot=0, layers=['skeleton', 'viscera'], targets=['^Oesophagus$'], fl={'seq': ['^Oesophagus$']})
        for k in ('crit', 'err', 'steps', 'prep', 'contrast', 'phases', 'risks'): t[k] = [['…ar…', '…en…']]
        save('fluoro-template.json', t); print('template written')
    elif '--catalog' in a: mk_catalog()
    else:
        ex = load('exams.json'); cat = load('catalog.json')
        for f in a:
            e = build(json.load(open(f, encoding='utf-8'))); ex = [x for x in ex if x['id'] != e['id']] + [e]
            print(('linked ' if link(cat, e) else 'NOT linked (no leaf) ') + e['id'])
        save('exams.json', ex); save('catalog.json', cat)
