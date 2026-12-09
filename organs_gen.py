# -*- coding: utf-8 -*-
# يولّد organs.json (سجل الأعضاء) و organ-tags.json (وسم الوضعيات تلقائياً).
# أعد تشغيله بعد إضافة أي وضعية جديدة:  python3 organs_gen.py
import json, re, os
D = os.path.dirname(os.path.abspath(__file__))

# (id, [AR, EN], Latin, regex على نص الوضعية, [mesh regex للتشريح 3D], need)
SYS = [
 ("resp", ["الجهاز التنفسي", "Respiratory system"], [
  ("lungs", ["الرئتان", "Lungs"], "Pulmones", r"lung|diaphragm|chest|thorax|pleura|pulmon|bronch|hrct", [r"lobe of (left|right) lung", r"^Pleura$"], None),
  ("airway", ["القصبة الهوائية والحنجرة", "Trachea and larynx"], "Trachea et larynx", r"trachea|larynx|laryng|airway|soft tissue neck|thoracic inlet|foreign body lateral neck", [r"^Trachea$", r"cartilage$", r"Epiglottis"], None),
 ]),
 ("cardio", ["القلب والأوعية", "Cardiovascular system"], [
  ("heart", ["القلب", "Heart"], "Cor", r"heart|cardi|coronary|ventric|\batri|atrium|calcium score|ccta|echo|mitral|aortic valve|central line|central venous|picc", [r"ventricle$", r"atrium$", r"Ascending aorta"], None),
  ("aorta", ["الأبهر", "Aorta"], "Aorta", r"aort|evar", [r"aorta$", r"Aortic arch"], None),
  ("neck-vessels", ["شرايين الرقبة والدماغ", "Neck and cerebral vessels"], "Arteriae cervicis et cerebri", r"carotid|jugular|vertebral art|cta head|cta neck|ctv|circle of willis|cerebral art", [r"carotid artery", r"Vertebral artery", r"Internal jugular vein"], None),
  ("peripheral-vessels", ["الأوعية الطرفية", "Peripheral arteries and veins"], "Vasa peripherica", r"runoff|peripheral|femoral|popliteal|(?<!intra)(?<!central )venous|venograph|dvt|varic|arter|doppler|vein|vascular|vena cava|ivc|av fistula|dialysis fistula|arteriovenous fistula", [r"Femoral (artery|vein)", r"Popliteal (artery|vein)"], None),
 ]),
 ("digestive", ["الجهاز الهضمي", "Digestive system"], [
  ("salivary", ["الغدد اللعابية", "Salivary glands"], "Glandulae salivariae", r"parotid|salivary|submandibular|sialo", [r"Parotid gland", r"Submandibular gland", r"Sublingual gland"], None),
  ("esophagus", ["المريء", "Oesophagus"], "Oesophagus", r"esophag|oesophag|swallow|upper gi", [r"^Oesophagus$"], None),
  ("stomach", ["المعدة", "Stomach"], "Gaster", r"stomach|gastric|barium meal|upper gi|pylor", [r"^Stomach$"], None),
  ("small-bowel", ["الأمعاء الدقيقة", "Small intestine"], "Intestinum tenue", r"small bowel|enterograph|jejun|duoden|ileum|barium follow|intussusc|mesenteric", [r"^Duodenum$", r"^Jejunum$"], None),
  ("colon", ["القولون والمستقيم", "Colon and rectum"], "Colon et rectum", r"colon|rectum|rectal|sigmoid|appendix|appendic|barium enema|defecograph|fistulogram|sinogram", [r"colon$", r"Vermiform appendix"], None),
  ("liver", ["الكبد", "Liver"], "Hepar", r"liver|hepat", [r"^Liver$"], None),
  ("biliary", ["المرارة والقنوات الصفراوية", "Gallbladder and bile ducts"], "Vesica biliaris et ductus biliares", r"gallbladder|biliary|bile|cholecyst|cholangiogra|t.tube|ercp|mrcp|hida", [r"^Gallbladder$", r"^Bile duct$"], None),
  ("pancreas", ["البنكرياس", "Pancreas"], "Pancreas", r"pancrea", [r"^Pancreas$", r"Pancreatic duct"], None),
 ]),
 ("urinary", ["الجهاز البولي", "Urinary system"], [
  ("kidneys", ["الكليتان", "Kidneys"], "Renes", r"kidney|renal|nephro|urograph|pyelograph|ivu|\bkub\b", [r"^Kidney$", r"Renal pelvis"], None),
  ("ureters", ["الحالبان", "Ureters"], "Ureteres", r"ureter|urograph|ivu|\bkub\b|stone|rpg|retrograde pyelo", [r"^Ureter$"], None),
  ("bladder", ["المثانة", "Urinary bladder"], "Vesica urinaria", r"bladder|cysto|mcug|vesic|pelvic organs|urethrogram|\brug\b|urograph|ivu", [r"^Urinary bladder$", r"^Urethra$"], None),
 ]),
 ("repro", ["الجهاز التناسلي", "Reproductive system"], [
  ("male-genital", ["البروستات والجهاز التناسلي الذكري", "Prostate and male genitalia"], "Prostata et genitalia masculina", r"prostate|testis|testic|scrot|penile|penis|seminal", [r"^Prostate$", r"^Testis$", r"Seminal gland"], "male"),
  ("uterus", ["الرحم", "Uterus"], "Uterus", r"uter|hysterosalp|\bhsg\b|endometri|obstetric|fetal|foetal|pregnan|gynae|gynec|us ob|placent|amniotic|nuchal|crl", [], "female"),
  ("ovaries", ["المبيضان", "Ovaries"], "Ovaria", r"ovar|adnex|follicle", [], "female"),
  ("breast", ["الثدي", "Breast"], "Mamma", r"breast|mammo", [], "female"),
 ]),
 ("nervous", ["الجهاز العصبي والحواس", "Nervous system and senses"], [
  ("brain", ["الدماغ", "Brain"], "Encephalon", r"brain|neonatal cranial|cranial us|head ct|ct head|cerebr|stroke|perfusion|intracranial|neuro|pituitary|sella", [r"cerebell", r"gyrus", r"^Pineal gland$"], None),
  ("spinal-cord", ["النخاع الشوكي", "Spinal cord"], "Medulla spinalis", r"spinal cord|myelo|cord compression", [r"spinal cord"], None),
  ("eye", ["العين والحجاج", "Eye and orbit"], "Oculus et orbita", r"orbit|\beye|ocular|optic|globe", [r"eyeball", r"^Lens$"], None),
  ("ear", ["الأذن والعظم الصدغي", "Ear and temporal bone"], "Auris et os temporale", r"temporal bone|temp |law |schuller|stenvers|arcelin|mayer|\bear\b|mastoid|cochle|internal auditory|\biac\b", [r"^Cochlea$"], None),
  ("sinuses", ["الجيوب الأنفية والأنف", "Paranasal sinuses and nose"], "Sinus paranasales et nasus", r"sinus|nasal|nose|waters|caldwell", [r"Mucosa of nasal cavity", r"Anterior cells of ethmoid"], None),
 ]),
 ("endocrine", ["الغدد والجهاز اللمفي", "Endocrine and lymphatic"], [
  ("thyroid", ["الغدة الدرقية والجار درقية", "Thyroid and parathyroid"], "Glandula thyroidea et parathyroideae", r"thyroid|parathyroid|neck soft tissue|mri neck", [r"Thyroid gland", r"parathyroid gland"], None),
  ("adrenal", ["الغدة الكظرية", "Adrenal gland"], "Glandula suprarenalis", r"adrenal|suprarenal", [r"Suprarenal gland"], None),
  ("spleen-lymph", ["الطحال والعقد اللمفية", "Spleen and lymph nodes"], "Splen et nodi lymphoidei", r"spleen|splen|lymph node|nodes", [r"^Spleen$", r"thymus"], None),
 ]),
 ("msk", ["الجهاز العظمي والعضلي", "Musculoskeletal system"], [
  ("skull-face", ["الجمجمة والوجه", "Skull and facial bones"], "Cranium et ossa faciei", r"skull|cranium|facial|face|mandible|zygom|nasal bone|towne|submentovertex|occipitomental|orthopantomo|panorama|cephalo|dental|tooth|teeth", [r"^Mandible$", r"^Maxilla$", r"Frontal bone|Occipital bone|Parietal bone"], None),
  ("tmj", ["المفصل الفكي الصدغي", "Temporomandibular joint"], "Articulatio temporomandibularis", r"tmj|temporomandibular", [r"^Mandible$"], None),
  ("spine", ["العمود الفقري", "Spine"], "Columna vertebralis", r"spine|vertebr|lumbar|cervical|thoracic spine|sacr|coccyx|scolio|odontoid|dens|atlas|axis|myelo|discograph", [r"Vertebra", r"^Sacrum$", r"^Coccyx$"], None),
  ("ribs-sternum", ["الأضلاع والقص", "Ribs and sternum"], "Costae et sternum", r"\brib|sternum|sternal|sternoclav", [r"^Rib", r"sternum$"], None),
  ("shoulder", ["الكتف والترقوة", "Shoulder and clavicle"], "Articulatio humeri et clavicula", r"shoulder|\bac joint|zanca|clavic|scapula|acromio|glenohumeral|humerus", [r"^Clavicle$", r"^Scapula$", r"^Humerus$"], None),
  ("elbow", ["الكوع والساعد", "Elbow and forearm"], "Cubitus et antebrachium", r"elbow|forearm|radius|ulna|olecran", [r"^Radius$", r"^Ulna$"], None),
  ("wrist-hand", ["الرسغ واليد", "Wrist and hand"], "Carpus et manus", r"wrist|\bhand\b|finger|thumb|carpal|scaphoid|metacarp", [r"bone$", r"phalanx of .* of hand"], None),
  ("hip-pelvis", ["الحوض والورك والفخذ", "Pelvis, hip and femur"], "Pelvis, coxa et femur", r"pelvi|symphysis|flamingo|si joints|\bhip|acetab|sacroiliac|femur|femoral head|sacrum", [r"^Hip bone$", r"^Femur$"], None),
  ("knee", ["الركبة", "Knee"], "Genu", r"knee|baker|patell|tibia|fibula|tibial|cruciate|menisc", [r"^Patella$", r"^Tibia$", r"^Fibula$"], None),
  ("ankle-foot", ["الكاحل والقدم", "Ankle and foot"], "Talocrurale et pes", r"ankle|achilles|plantar|\bfoot\b|calcane|\btoe|tarsal|metatars|heel|talus", [r"^Calcaneus$", r"^Talus$"], None),
 ]),
]

def blob(e):
    t=[e.get('id',''), (e.get('name') or ['',''])[1] if isinstance(e.get('name'),list) else str(e.get('name','')),
       (e.get('name') or ['',''])[0] if isinstance(e.get('name'),list) else '']
    return ' '.join(str(x) for x in t).lower().replace('-',' ')

def main():
    ex=json.load(open(os.path.join(D,'exams.json')))
    names=[l.strip() for l in open(os.path.join(D,'structure-names.txt'),encoding='utf-8') if l.strip()]
    reg={'version':1,'note':'سجل الأعضاء: يبني صفحة العضو من organ-tags.json. شغّل organs_gen.py بعد إضافة وضعيات.','systems':[]}
    rules=[]
    for sid,sn,organs in SYS:
        s={'id':sid,'name':sn,'organs':[]}
        for oid,on,lat,rx,meshes,need in organs:
            miss=[m for m in meshes if not any(re.search(m,n) for n in names)]
            o={'id':oid,'name':on,'latin':lat,'meshes':[m for m in meshes if m not in miss],'tags':{'fluoro':[],'anatomy':'soon','radanat':'soon'}}
            if need: o['need']=need
            if not meshes or (meshes and len(miss)==len(meshes)): o['model']='procedural-female' if need=='female' or oid=='breast' else 'no-mesh'
            s['organs'].append(o); rules.append((oid,re.compile(rx)))
        reg['systems'].append(s)
    tags={}; per={}
    for e in ex:
        b=blob(e); ids=[oid for oid,rx in rules if rx.search(b)]
        if ids: tags[e['id']]=ids
        for i in ids: per.setdefault(i,{}).setdefault(e['mod'],0); per[i][e['mod']]+=1
    json.dump(reg,open(os.path.join(D,'organs.json'),'w',encoding='utf-8'),ensure_ascii=False,indent=1)
    json.dump(tags,open(os.path.join(D,'organ-tags.json'),'w',encoding='utf-8'),ensure_ascii=False,separators=(',',':'))
    return ex,tags,per,reg

if __name__=='__main__':
    ex,tags,per,reg=main()
    print('exams',len(ex),'tagged',len(tags),'untagged',len(ex)-len(tags))
    for s in reg['systems']:
        print('\n##',s['name'][1])
        for o in s['organs']:
            print(' ',o['id'].ljust(20),per.get(o['id'],{}),o.get('model',''))


# ---- يبني عقدة «الأعضاء» في catalog.json من السجل والوسوم، ويضيف بلاطة «التنظير الشعاعي» (هيكل فقط)
MODN = {'xray': ['أشعة سينية', 'X-ray'], 'ct': ['تصوير طبقي', 'CT'], 'mri': ['رنين مغناطيسي', 'MRI'],
        'us': ['إيكو وسونار', 'Ultrasound'], 'dxa': ['كثافة عظمية', 'DEXA'], 'mammo': ['ماموغرافي', 'Mammography'],
        'dental': ['أسنان', 'Dental'], 'fluoro': ['تنظير شعاعي', 'Fluoroscopy']}
ORDER = ['xray', 'fluoro', 'mammo', 'ct', 'mri', 'us', 'dxa', 'dental']

def build_catalog():
    ex = {e['id']: e for e in json.load(open(os.path.join(D, 'exams.json')))}
    tags = json.load(open(os.path.join(D, 'organ-tags.json')))
    reg = json.load(open(os.path.join(D, 'organs.json')))
    cp = os.path.join(D, 'catalog.json'); cat = json.load(open(cp))
    kids = []
    for s in reg['systems']:
        okids = []
        for o in s['organs']:
            ids = [i for i, v in tags.items() if o['id'] in v and i in ex]
            def key(i):
                m = 'mammo' if i.startswith('mammo-') else ex[i]['mod']
                return (ORDER.index(m) if m in ORDER else 99, ex[i]['name'][1])
            ids.sort(key=key)
            leaves = []
            for i in ids:
                m = 'mammo' if i.startswith('mammo-') else ex[i]['mod']
                leaves.append({'p': 1, 'name': ex[i]['name'], 'id': 'org-%s-%s' % (o['id'], i), 'ex': i, 'd': MODN.get(m, [m, m])})
            node = {'name': o['name'], 'kids': leaves, 'id': 'org-' + o['id']}
            if not leaves: node['coming'] = True
            okids.append(node)
        kids.append({'name': s['name'], 'kids': okids, 'id': 'sys-' + s['id']})
    organs = {'name': ['الأعضاء', 'Organs'], 'kids': kids, 'id': 'organs',
              'd': ['اختر عضواً لترى أسماء وضعياته من كل الأجهزة، وبالضغط تفتح الوضعية في مكانها.', 'Pick an organ to see its views across all modalities; click one to open it in place.']}
    fluoro = {'name': ['التنظير الشعاعي', 'Fluoroscopy'], 'kids': [], 'coming': True, 'id': 'fluoroscopy',
              'plan': [['بلع الباريوم', 'Barium swallow'], ['وجبة الباريوم', 'Barium meal'], ['حقنة الباريوم', 'Barium enema'],
                       ['تصوير المسالك البولية (IVU)', 'IVU'], ['تصوير المثانة (MCUG)', 'MCUG'], ['ERCP', 'ERCP'],
                       ['تصوير الرحم بالصبغة (HSG)', 'HSG'], ['قثطرة القلب وتصوير الأوعية', 'Cardiac catheterisation and angiography'],
                       ['تصوير النخاع', 'Myelography']]}
    out = []; has_f = any(k['id'] == 'fluoroscopy' for k in cat['kids'])
    for k in cat['kids']:
        if k['id'] == 'organs':
            out.append(organs)
            if not has_f: out.append(fluoro)
        else: out.append(k)
    cat['kids'] = out
    json.dump(cat, open(cp, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    return sum(len(o['kids']) for s in kids for o in s['kids'])

if __name__ == '__main__':
    print('organ leaves:', build_catalog())
