import json, sys, os
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
from add_dxa import PREP

SPECS = []

# ------------------------------------------------------------------ VFA lateral
SPECS.append(dict(
 id='dxa-vfa', name=["تقييم كسور الفقرات VFA (جانبي)", "Vertebral fracture assessment VFA (lateral)"],
 pose='lat-L', beam='L-R', dist=2.4, limb=False,
 bt=["من الجانب الأيسر إلى الأيمن (من تحت الطاولة نحو الكاشف)", "Left to right (from under the table up to the detector)"],
 cr={'s': r'^Vertebra T(11|12)$', 'at': 'center'}, targets=[r'^Vertebra (T([4-9]|1[0-2])|L[1-4])$'], area=[0.20, 0.42],
 ind=["كشف كسور الفقرات المضغوطة غير الملحوظة (الصامتة) بصورة جانبية للعمود الصدري والقطني بجرعة قليلة، لأن وجود كسر فقري يرفع خطر الكسور القادمة ويغيّر قرار العلاج.",
      "Detects unrecognised (silent) vertebral compression fractures with a low-dose lateral image of the thoracic and lumbar spine, since a vertebral fracture raises the risk of further fractures and changes treatment."],
 pos=["حسب الجهاز: إما أن يستلقي المريض على الجانب الأيسر مع انثناء الوركين والركبتين وتوضع وسادة تحت الرأس ووسادة رقيقة تحت الخصر ليبقى العمود الفقري مستقيماً وموازياً للطاولة، أو يبقى مستلقياً على ظهره في الأجهزة التي تدير الذراع (C-arm) لأخذ الصورة الجانبية. الذراعان مرفوعتان إلى الأمام بزاوية نحو 90° بعيداً عن الصدر والكتفين على استقامة واحدة دون دوران.",
      "Depending on the system: either the patient lies on the left side with hips and knees flexed, a pillow under the head and a thin pad under the waist so the spine stays straight and parallel to the table, or stays supine on systems that rotate the C-arm to take the lateral image. Arms raised forward about 90°, clear of the chest, with the shoulders aligned and no rotation."],
 crt=["يُسقَط الليزر على الخط الناصف للعمود عند T11–T12 تقريباً بحيث يغطي المسح من T4 إلى L4. يظهر الصدر والبطن في الصورة الجانبية ويُتحقق من تغطية المستويات كلها.",
      "The laser is placed on the spinal midline at about T11–T12 so the scan covers T4 to L4. The chest and abdomen appear in the lateral image and coverage of all levels is checked."],
 br=["تنفس هادئ منتظم والثبات التام أثناء المسح. يمكن حبس النفس القصير عند الإمكان لتقليل حركة الأضلاع والحجاب الحاجز.",
     "Quiet regular breathing and complete stillness during the scan. A short breath-hold, if possible, reduces rib and diaphragm motion."],
 inout=["يدخل الشعاع من الجانب الأيسر الملامس للطاولة ويخرج من الجانب الأيمن نحو الكاشف، فيمر بالصدر والبطن والعمود الفقري جانبياً.",
        "The beam enters the left side resting on the table and exits the right side toward the detector, crossing the chest, abdomen and spine in the lateral projection."],
 crit=[["تظهر الفقرات من T4 إلى L4، وتكون T7–L4 على الأقل مرئية بوضوح.", "The vertebrae from T4 to L4 are shown, with at least T7 to L4 clearly visible."],
       ["الصفائح الانتهائية للفقرات تبدو خطاً واحداً دون ازدواج، أي لا دوران للمريض.", "The vertebral endplates appear as single lines without doubling, meaning no patient rotation."],
       ["العمود الفقري مستقيم وموازٍ للطاولة ولا يميل للأعلى أو الأسفل.", "The spine is straight and parallel to the table, not tilted up or down."],
       ["لا تراكب للذراعين أو الأضلاع على الفقرات ولا حركة تنفسية.", "No overlap of arms or ribs over the vertebrae and no breathing blur."]],
 err=[["دوران المريض فتظهر الصفائح الانتهائية مزدوجة ويصعب تقدير ارتفاع الفقرة.", "Patient rotation, giving doubled endplates and making vertebral height hard to judge."],
      ["انحناء العمود الفقري نحو الطاولة أو بعيداً عنها لغياب الوسادة تحت الخصر.", "Spinal sagging toward or away from the table because there is no pad under the waist."],
      ["تراكب الكتفين والأذرع على الفقرات الصدرية العليا.", "The shoulders and arms overlapping the upper thoracic vertebrae."],
      ["حركة تنفسية أو حركة المريض تشوّش الحواف.", "Breathing or patient motion blurring the edges."]],
 tips=["الفقرات الصدرية العليا (T4–T6) صعبة التقييم بسبب الكتفين والأضلاع، فلا تُعد الصورة فاشلة إن ظهرت T7–L4 بوضوح. VFA لا يغني عن الأشعة التقليدية عند الشك بكسر.",
       "The upper thoracic vertebrae (T4–T6) are hard to assess because of the shoulders and ribs, so the image is not a failure if T7 to L4 are clear. VFA does not replace conventional radiographs when a fracture is suspected."],
 steps=[["اشرح للمريض الوضعية وأحضر الوسائد، ثم اطلب منه الاستلقاء على الجانب الأيسر (أو على الظهر حسب الجهاز).", "Explain the position and bring the pillows, then ask the patient to lie on the left side (or on the back, depending on the system)."],
        ["ثنِّ الوركين والركبتين وضع وسادة تحت الرأس وتحت الخصر ليستقيم العمود الفقري.", "Flex the hips and knees and place pads under the head and the waist to straighten the spine."],
        ["ارفع الذراعين للأمام نحو 90° وتأكد من تطابق الكتفين والحوض دون دوران.", "Raise both arms forward about 90° and confirm the shoulders and pelvis are aligned without rotation."],
        ["اضبط الليزر على T11–T12 وابدأ المسح ثم راجع الصورة لتغطية T4–L4.", "Set the laser at T11–T12, start the scan, then review the image for T4 to L4 coverage."]],
 report=[["يُقرأ كل مستوى من T4 إلى L4 بالطريقة شبه الكمية لجيننت: درجة 0 طبيعي، 1 خفيف (فقد ارتفاع ≈ 20–25%)، 2 متوسط (≈ 25–40%)، 3 شديد (> 40%).", "Each level from T4 to L4 is read with Genant’s semi-quantitative method: grade 0 normal, 1 mild (≈ 20–25% height loss), 2 moderate (≈ 25–40%), 3 severe (> 40%)."],
         ["يوصى به عند وجود عوامل خطر مثل: العمر 70 سنة فأكثر للنساء بعد اليأس و80 للرجال، أو نقص الطول التاريخي أكثر من 4 سم، أو علاج طويل بالكورتيزون، أو كسر فقري سابق غير مثبت.", "It is recommended with risk factors such as: age 70 or over for postmenopausal women and 80 for men, historical height loss over 4 cm, long-term glucocorticoid therapy, or a self-reported unconfirmed vertebral fracture."],
         ["تُؤكَّد النتائج المشكوك فيها بأشعة تقليدية جانبية أو بالرنين المغناطيسي قبل القرار العلاجي.", "Doubtful findings are confirmed with a conventional lateral radiograph or MRI before a treatment decision."]],
 exp={'kv': ["غالباً طاقة منخفضة أحادية لصورة جانبية، وتختلف حسب الجهاز", "Often a single low-energy beam for the lateral image; varies by scanner"],
      'mas': ["≈ 10 ثوانٍ إلى دقيقة حسب الجهاز", "≈ 10 seconds to a minute depending on the scanner"],
      'ex': ["≈ 3–70 µSv حسب الجهاز، أي أقل بكثير من أشعة العمود الجانبية التقليدية", "≈ 3–70 µSv depending on the scanner, much lower than a conventional lateral spine radiograph"],
      'grid': ["صورة جانبية كاملة للعمود (VFA) بحزمة مروحية", "A full lateral image of the spine (VFA) using a fan beam"]},
 prep=PREP + [["اخلع حمالة الصدر ذات الأسلاك والسلاسل لأنها تظهر في الصورة الجانبية.", "Remove underwired bras and chains because they show on the lateral image."]],
))

# ----------------------------------------------------------- Full-length femur (AFF)
SPECS.append(dict(
 id='dxa-aff-femur', name=["كامل عظم الفخذ (كسور غير نمطية)", "Full-length femur (atypical femoral fractures)"],
 limb=False, cr={'s': r'^Femur$', 'at': 'center'}, targets=[r'^Femur$'], area=[0.32, 0.50],
 ind=["البحث عن علامات الكسر الفخذي غير النمطي (AFF) لدى من يتناولون البيسفوسفونات أو الدينوسوماب منذ سنوات ولديهم ألم في الفخذ أو الأربية، ولمراقبة الفخذ الآخر عند ظهور كسر.",
      "Looks for signs of an atypical femoral fracture (AFF) in patients on bisphosphonates or denosumab for years who have thigh or groin pain, and to monitor the other femur when one fracture is found."],
 pos=["المريض مستلقٍ على ظهره في منتصف الطاولة والساقان ممدودتان. تُدار القدمان للداخل نحو 15–25° وتُثبَّتان بجهاز التثبيت ليصير الفخذان بوضعين متناظرين وعظما الرضفة متجهين للأعلى. يكون الحوض مستوياً دون دوران والساقان على جانبي الخط الناصف. يُمسح الفخذان من الورك حتى الركبة معاً أو كلٌّ على حدة بحسب الجهاز.",
      "Patient supine in the centre of the table with the legs extended. Both feet are rotated inward about 15–25° and secured so the femurs lie symmetrically with the patellae pointing up. The pelvis is level without rotation and the legs on either side of the midline. Both femurs from hip to knee are scanned together, or one at a time, depending on the system."],
 crt=["يُسقَط الليزر على الخط الناصف عند منتصف الفخذ تقريباً (نحو 20 سم أسفل المدور الكبير). يغطي المسح الفخذ كاملاً من رأس الفخذ حتى الركبة.",
      "The laser is placed on the midline at about the middle of the femur (about 20 cm below the greater trochanter). The scan covers the whole femur from the femoral head to the knee."],
 br=["تنفس هادئ طبيعي والثبات التام لأن زمن المسح أطول من مسح الورك.", "Quiet normal breathing and complete stillness, since the scan time is longer than for a hip scan."],
 inout=["يدخل الشعاع من الإليتين والفخذين الخلفيين الملامسين للطاولة ويخرج من جلد الفخذين الأماميين نحو الكاشف، فيمر بالعظم الفخذي على طوله.",
        "The beam enters through the buttocks and posterior thighs resting on the table and exits the anterior thigh skin toward the detector, crossing the femur along its length."],
 crit=[["يظهر عظم الفخذ كاملاً من رأسه حتى الجزء الأسفل فوق اللقمتين على الجانبين.", "The whole femur is shown from the head down to above the condyles on both sides."],
       ["الفخذان متناظران وبالتدوير الداخلي نفسه والرضفتان متجهتان للأعلى.", "The femurs are symmetrical with the same internal rotation and the patellae pointing up."],
       ["الحافة الوحشية للقشرة (Lateral cortex) ظاهرة بوضوح على طول الجذع.", "The lateral cortex is clearly visible along the whole shaft."],
       ["الصورة حادة دون حركة وبدقة كافية لرؤية سماكة القشرة.", "The image is sharp without motion and with enough resolution to see cortical thickness."]],
 err=[["تغطية غير كاملة تفقد الجزء السفلي من الفخذ أو المدور الصغير.", "Incomplete coverage missing the lower femur or the lesser trochanter."],
      ["دوران الفخذين فتتغير صورة القشرة الوحشية ويصعب تقييمها.", "Femoral rotation altering the appearance of the lateral cortex and making it hard to assess."],
      ["حركة المريض أثناء المسح الطويل.", "Patient movement during the long scan."],
      ["الاعتماد على الفحص وحده بدل التأكد بالأشعة التقليدية أو الرنين عند الشك.", "Relying on this scan alone instead of confirming with conventional radiography or MRI when suspicious."]],
 tips=["عند ظهور علامات مشبوهة أبلغ الطبيب فوراً لتأكيدها بأشعة سينية للفخذ كاملاً أو الرنين المغناطيسي أو مسح العظام. فحص الفخذين معاً يسهّل مقارنة الجانبين.",
       "If suspicious signs appear, inform the physician at once so they can be confirmed with a full-length femur radiograph, MRI or a bone scan. Scanning both femurs together makes side comparison easier."],
 steps=[["اسأل المريض عن مدة العلاج الدوائي وعن أي ألم في الفخذ أو الأربية وسجّله.", "Ask the patient about the duration of drug treatment and any thigh or groin pain, and record it."],
        ["ضع المريض مستلقياً في منتصف الطاولة ودوّر القدمين للداخل نحو 15–25° وثبّتهما.", "Place the patient supine in the centre of the table, rotate both feet inward about 15–25° and secure them."],
        ["تأكد من تساوي الحوض ومن اتجاه الرضفتين للأعلى، ثم اضبط الليزر عند منتصف الفخذ.", "Check the pelvis is level and the patellae point up, then set the laser at mid-femur."],
        ["ابدأ المسح ثم تحقق من ظهور الفخذ كاملاً والقشرة الوحشية دون حركة.", "Start the scan and check the whole femur and lateral cortex are shown without motion."]],
 report=[["العلامات المطلوبة: سماكة قشرية موضعية أو منقار (Beaking) في القشرة الوحشية، وخط شفاف مستعرض يمتد من القشرة الوحشية.", "Features to look for: focal lateral cortical thickening or beaking and a transverse radiolucent line starting at the lateral cortex."],
         ["تقع هذه الكسور بين أسفل المدور الصغير وأعلى المنطقة فوق اللقمتين، وتحدث بإصابة بسيطة أو دونها.", "These fractures lie between just below the lesser trochanter and just above the supracondylar flare and occur with minimal or no trauma."],
         ["تصنيف الكسر (كامل أو غير كامل) وتأكيده يتم بالأشعة التقليدية أو الرنين، ولا يُكتفى بنتيجة الجهاز.", "Classification as complete or incomplete and confirmation are done by conventional radiography or MRI, not by the scanner result alone."]],
 exp={'mas': ["≈ 1–4 دقائق للفخذين معاً (يختلف حسب الجهاز)", "≈ 1–4 minutes for both femurs (varies with scanner)"],
      'ex': ["≈ 5–20 µSv حسب الجهاز، أقل بكثير من أشعة الفخذ التقليدية", "≈ 5–20 µSv depending on the scanner, far lower than a conventional femur radiograph"],
      'grid': ["مسح عالي الدقة للفخذ كاملاً لتقييم سماكة القشرة", "High-resolution scan of the whole femur to assess cortical thickness"]},
 prep=PREP + [["سجّل نوع الدواء ومدته (بيسفوسفونات أو دينوسوماب) وأي ألم في الفخذ أو الأربية.", "Record the drug and duration (bisphosphonate or denosumab) and any thigh or groin pain."]],
))

json.dump(SPECS, open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'fracture.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print(len(SPECS), 'specs written')
