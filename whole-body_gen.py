import json, sys, os
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
from add_dxa import PREP

SPECS = [dict(
 id='dxa-whole-body', name=["الجسم كله وتركيب الجسم", "Whole body and body composition"],
 limb=False, dist=3.4, cr={'s': r'^Femur$', 'at': 'top', 'dy': 0.0}, targets=[], area=[0.60, 1.90],
 ind=["قياس كثافة العظم في الهيكل كله مع تحليل تركيب الجسم: كتلة الدهون والكتلة الخالية من الدهون ونسبة الدهون وتوزيعها. يُستعمل لتقييم السمنة وقلة العضلات (Sarcopenia) وسوء التغذية، ولمتابعة العلاج والتدريب، ولدى الأطفال بصيغة الجسم دون الرأس (TBLH).",
      "Measures bone density of the whole skeleton together with body composition: fat mass, lean mass, fat percentage and their distribution. Used to assess obesity, low muscle mass (sarcopenia) and malnutrition, to follow treatment and training, and in children as total body less head (TBLH)."],
 pos=["المريض مستلقٍ على ظهره في منتصف الطاولة وجسمه مستقيم على امتداد الخط الناصف، وأعلى الرأس قريب من حافة منطقة المسح (نحو 3 سم). الذراعان إلى الجانبين وراحتا اليدين للأسفل مع فراغ نحو 2–3 سم بينهما وبين الجذع والفخذين دون ملامسة، والأصابع ممدودة. الساقان مستقيمتان ومتناظرتان، والقدمان مدارتان للداخل نحو 15–45° ومثبتتان بحزام عند الكاحلين. يُستعمل فاصل إسفنجي بين الذراعين والجذع إن لزم.",
      "Patient supine in the centre of the table with the body straight along the midline and the top of the head close to the edge of the scan field (about 3 cm). Arms at the sides with palms down and a gap of about 2–3 cm between them and the trunk and thighs, not touching, fingers extended. Legs straight and symmetrical, feet rotated inward about 15–45° and held with a strap at the ankles. A foam spacer is used between the arms and trunk if needed."],
 crt=["يبدأ المسح من أعلى الرأس وينتهي بأطراف القدمين، وتتحرك ذراع الماسح على طول الطاولة. يُحدَّد المركز على الخط الناصف عند منتصف الجسم تقريباً، ويجب أن يقع الجسم كله داخل المجال عرضاً وطولاً.",
      "The scan starts at the top of the head and ends at the toes while the scanner arm moves along the table. The centre is on the midline at about mid-body, and the whole body must lie inside the field in width and length."],
 br=["تنفس هادئ طبيعي والثبات التام طوال المسح لأن زمنه أطول (دقائق). لا يتكلم المريض ولا يحرك يديه أو قدميه.",
     "Quiet normal breathing and complete stillness throughout, since the scan takes minutes. The patient must not talk or move the hands or feet."],
 inout=["يدخل الشعاع من الظهر والأطراف الملامسة للطاولة ويخرج من السطح الأمامي نحو الكاشف، ويمسح المصدر والكاشف الجسم من الرأس إلى القدمين.",
        "The beam enters through the back and limbs resting on the table and exits the anterior surface toward the detector, with source and detector scanning the body from head to toe."],
 crit=[["الجسم كله داخل المجال من أعلى الرأس حتى أطراف القدمين واليدين.", "The whole body lies inside the field from the top of the head to the toes and hands."],
       ["الجسم مستقيم ومتناظر، والذراعان منفصلتان عن الجذع والفخذين دون ملامسة.", "The body is straight and symmetrical with the arms separated from the trunk and thighs without touching."],
       ["القدمان مدارتان ومثبتتان والرأس غير مائل.", "The feet are rotated and secured and the head is not tilted."],
       ["لا أجسام معدنية أو طيات ملابس أو إكسسوارات في المجال، ولا حركة.", "No metal, clothing folds or accessories in the field, and no motion."]],
 err=[["ملامسة الذراعين للجذع فتتداخل مناطق التحليل ويضطرب حساب الذراعين والجذع.", "Arms touching the trunk, so the analysis regions overlap and arm and trunk values are disturbed."],
      ["الجسم مائل أو غير متناظر أو خارج الخط الناصف.", "A tilted or asymmetrical body, or off the midline."],
      ["جزء من الرأس أو القدمين خارج المجال أو الجسم أعرض من منطقة المسح.", "Part of the head or feet outside the field, or a body wider than the scan area."],
      ["اختلاف حالة الترطيب أو الأكل أو التمرين بين فحصين فيتغير قياس الكتلة الخالية من الدهون.", "A different hydration, eating or exercise state between scans, which changes the lean mass reading."]],
 tips=["للمتابعة أعد المسح بالجهاز نفسه وبالوضعية نفسها وبالحالة نفسها (صيام قصير، دون تمرين شاق قبله بـ 12–24 ساعة، ترطيب مماثل). إن زاد عرض المريض عن منطقة المسح اتبع طريقة الشركة، مثل مسح نصف الجسم، وراجع حدّ وزن الطاولة.",
       "For follow-up repeat on the same scanner, in the same position and the same state (short fast, no strenuous exercise for 12–24 hours before, similar hydration). If the patient is wider than the scan area follow the manufacturer’s method, such as a half-body scan, and check the table weight limit."],
 steps=[["قِس الطول والوزن بدقة وسجّل العمر والجنس، واطلب خلع المعادن والإكسسوارات وارتداء ثوب خفيف.", "Measure height and weight accurately, enter age and sex, and ask the patient to remove metal and accessories and wear a light gown."],
        ["ضع المريض في منتصف الطاولة وأعلى رأسه عند بداية المجال، وعدّل الجسم على الخط الناصف.", "Place the patient in the centre of the table with the head at the start of the field and align the body on the midline."],
        ["أبعد الذراعين عن الجذع بنحو 2–3 سم ودوّر القدمين للداخل وثبّتهما بحزام عند الكاحلين.", "Separate the arms from the trunk by about 2–3 cm, rotate the feet inward and strap the ankles."],
        ["ابدأ المسح وراقب المريض، ثم راجع الصورة لتغطية الجسم كاملاً قبل التحليل.", "Start the scan and watch the patient, then review the image for whole-body coverage before analysis."]],
 report=[["العظام: كثافة وكتلة العظم للجسم كله (TBMD, TBMC) ولدى الأطفال TBLH. لا يُشخَّص نقص كثافة البالغين بالجسم كله، بل بالعمود والورك والساعد.", "Bone: total body bone density and content (TBMD, TBMC), and TBLH in children. Adult osteoporosis is not diagnosed from the whole body but from the spine, hip or forearm."],
         ["تركيب الجسم: كتلة الدهون ونسبة الدهون والكتلة الخالية من الدهون، مع توزيع إقليمي للذراعين والساقين والجذع ونسبة Android/Gynoid.", "Body composition: fat mass, fat percentage and lean mass, with regional values for the arms, legs and trunk and the android/gynoid ratio."],
         ["الدهن الحشوي (VAT) تقدير تتيحه بعض الأجهزة فقط، وتختلف طرق حسابه بين الشركات.", "Visceral fat (VAT) is an estimate offered only by some scanners and its calculation differs between manufacturers."],
         ["لتقييم قلة العضلات تُحسب الكتلة الخالية من الدهون للأطراف (ALM) وتُقسم على مربع الطول (ALMI)، وغالباً أقل من 7.0 كغ/م² للرجال و5.5 للنساء حسب تعريف EWGSOP2، وراجع مرجع مركزك.", "For low muscle mass the appendicular lean mass (ALM) is divided by height squared (ALMI), commonly below 7.0 kg/m² in men and 5.5 in women under the EWGSOP2 definition; check your centre’s reference."]],
 exp={'mas': ["≈ 3–13 دقيقة حسب الجهاز ووضع المسح", "≈ 3–13 minutes depending on the scanner and scan mode"],
      'ex': ["≈ 2–10 µSv حسب الجهاز، جرعة ضئيلة", "≈ 2–10 µSv depending on the scanner, a very small dose"],
      'grid': ["مسح مروحي للجسم كله من الرأس إلى القدمين، بنموذج ثلاثي المكونات: عظم ودهون وكتلة خالية من الدهون", "A fan-beam scan of the whole body from head to toe using a three-compartment model: bone, fat and lean mass"]},
 prep=PREP + [["للمتابعة: الحالة نفسها في كل مرة، صيام قصير ودون تمرين شاق قبل 12–24 ساعة وترطيب طبيعي.", "For follow-up: the same state each time, a short fast, no strenuous exercise for 12–24 hours and normal hydration."]],
)]
json.dump(SPECS, open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'whole-body.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print(len(SPECS), 'spec written')
