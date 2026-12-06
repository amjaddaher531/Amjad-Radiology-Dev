# يولّد organ3d.json: لكل عضو الطبقات وقواعد اختيار المجسمات (تُطابَق على أسماء names.json) لعزله في صفحة تشريح الأعضاء
import json,re
N=json.load(open('names.json'));O=json.load(open('organs.json'))
S={ # organ -> {layer: regex}
'lungs':{'viscera':r'lobe of (left|right) lung|bronchus|^Pleura'},
'airway':{'viscera':r'^Trachea|Epiglottis|Laryngopharynx|main bronchus','skeleton':r'thyroid cartilage|cricoid|arytenoid|tracheal cartilage|corniculate|cuneiform'},
'heart':{'vessels':r'ventric|atri(um|oventricular)|leaflet|papillary|coronary|cardiac vein|interventricular|Circumflex artery of heart|Ascending aorta|Aortic arch|pulmonary (trunk|artery)|Bifurcation of pulmonary|pulmonary vein|^Superior vena cava|vena cava \(thoracic'},
'aorta':{'vessels':r'aort(a|ic arch)|Brachiocephalic trunk|Celiac|Superior mesenteric artery|Inferior mesenteric artery|Renal artery|Common iliac artery'},
'neck-vessels':{'vessels':r'carotid|Vertebral artery|Basilar|jugular|Subclavian|Circle of Willis|cerebral artery'},
'peripheral-vessels':{'vessels':r'(Femoral|Popliteal|Anterior tibial|Posterior tibial|Fibular|Great saphenous|External iliac|Internal iliac) (artery|vein)|Dorsalis pedis|Deep artery of thigh'},
'salivary':{'viscera':r'parotid|submandibular|sublingual'},
'esophagus':{'viscera':r'^Oesophagus'},'stomach':{'viscera':r'^Stomach|Mucosa of stomach'},
'small-bowel':{'viscera':r'^Duodenum|^Jejunum'},'colon':{'viscera':r'colon$|Vermiform|Meso-appendix'},
'liver':{'viscera':r'segment of liver'},'biliary':{'viscera':r'Gallbladder|^Bile duct'},
'pancreas':{'viscera':r'^Pancreas|Pancreatic duct'},
'kidneys':{'viscera':r'^Kidney|Renal pelvis'},'ureters':{'viscera':r'^Ureter'},'bladder':{'viscera':r'Urinary bladder|^Urethra'},
'male-genital':{'viscera':r'penis|Prostate|Seminal|Testis|Epididymis|Ductus deferens|Ejaculatory'},
'brain':{'nerves':r'gyrus|nucleus|Corpus callosum|Hippocampus|Hypothalamus|Midbrain|^Pons|Medulla oblongata|Insula|ventricle|Putamen|Thalamus|cerebell|Pyramid of medulla|Lingula','viscera':r'hypophysis|Pineal'},
'spinal-cord':{'nerves':r'Spinal cord|Conus medullaris|Filum terminale|Cauda equina'},
'eye':{'nerves':r'eyeball|Cornea|^Iris|^Lens|^Retina|Sclera|Vitreous|Optic (nerve|chiasm|tract)'},
'ear':{'nerves':r'Cochlea$|Incus|Malleus|Stapes|Tympanic membrane|^Vestibule|Semicircular|Vestibulocochlear|Cochlear nerve|Vestibular nerve'},
'sinuses':{'skeleton':r'^Sinus of','viscera':r'Mucosa of nasal cavity'},
'ribs-sternum':{'skeleton':r'\brib\b|sternum|Xiphoid|Costal cartilage'},
'spine':{'skeleton':r'Vertebra|^Atlas|^Axis|^Sacrum$|^Coccyx$'},
'skull-face':{'skeleton':r'^(Mandible|Maxilla|Frontal bone|Occipital bone|Parietal bone|Temporal bone|Sphenoid bone|Ethmoid bone|Zygomatic bone|Nasal bone|Lacrimal bone|Palatine bone|Vomer|Inferior nasal concha bone)'},
'tmj':{'skeleton':r'^(Mandible|Temporal bone)'},
'shoulder':{'skeleton':r'^(Clavicle|Scapula|Humerus)$'},
'elbow':{'skeleton':r'^(Humerus|Radius|Ulna)$'},
'wrist-hand':{'skeleton':r'metacarpal bone|phalanx of .* of hand|^(Scaphoid|Lunate|Triquetrum|Pisiform|Trapezium|Trapezoid|Capitate|Hamate) bone$|^Radius$|^Ulna$'},
'hip-pelvis':{'skeleton':r'^(Hip bone|Femur|Sacrum|Coccyx)$'},
'knee':{'skeleton':r'^(Femur|Patella|Tibia|Fibula)$'},
'ankle-foot':{'skeleton':r'^(Tibia|Fibula|Calcaneus|Talus)$|Navicular|Cuboid|cuneiform|metatarsal bone|phalanx of .* of foot'},
'thyroid':{'viscera':r'Thyroid gland|parathyroid'},'adrenal':{'viscera':r'Suprarenal'},
}
out={};rep=[]
for s in O['systems']:
    for g in s['organs']:
        spec=S.get(g['id'])
        if not spec and s['id']=='msk': spec={'skeleton':'|'.join(g['meshes'])}
        if not spec and g['id']=='spleen-lymph': spec={'lymph':'|'.join(g['meshes'])}
        hit={}
        for ly,rx in (spec or {}).items():
            r=re.compile(rx,re.I);hit[ly]=sorted(k for k,v in N.items() if v[4]==ly and (r.search(k) or r.search(v[0])))
        n=sum(len(v) for v in hit.values())
        if n: out[g['id']]={'layers':[l for l in hit if hit[l]],'rx':{l:spec[l] for l in hit if hit[l]},'n':n}
        rep.append((g['id'],n,{l:len(v) for l,v in hit.items()}))
json.dump({'version':1,'organs':out},open('organ3d.json','w'),ensure_ascii=False,indent=0)
for r in rep:print(*r)
