import * as THREE from 'three';
import {GLTFLoader} from './GLTFLoader.js';
import {OrbitControls} from './OrbitControls.js';
const $=i=>document.getElementById(i),lang=()=>document.documentElement.lang;
const stage=$('os'),cv=$('oc');let dirty=true;
const R=new THREE.WebGLRenderer({canvas:cv,antialias:true,alpha:true});R.setPixelRatio(Math.min(devicePixelRatio,innerWidth<800?1.5:2));
const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(35,1,.005,30),ctl=new OrbitControls(cam,cv);
ctl.enableDamping=true;ctl.dampingFactor=.08;ctl.screenSpacePanning=true;ctl.addEventListener('change',()=>{dirty=true});
scene.add(new THREE.HemisphereLight(0xcfe2ff,0x0a1a40,1.2));
const d1=new THREE.DirectionalLight(0xffffff,1.9);d1.position.set(1.5,2.5,3);scene.add(d1);const d2=new THREE.DirectionalLight(0x6aa8ff,1.4);d2.position.set(-2,1.5,-2.5);scene.add(d2);
function size(){const w=stage.clientWidth,h=stage.clientHeight;R.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();dirty=true}
addEventListener('resize',size);new ResizeObserver(size).observe(stage);size();
const LAY={skeleton:{c:0xe3ebf7,ar:'العظام',en:'Bones',mb:3.5},muscles:{c:0xb5524f,ar:'العضلات',en:'Muscles',mb:6.5},vessels:{c:0xe08a5a,ar:'الأوعية والقلب',en:'Vessels & heart',mb:4},nerves:{c:0xe6c76a,ar:'الأعصاب والدماغ',en:'Nerves & brain',mb:8.9},lymph:{c:0x4fd1b0,ar:'اللمفاوي',en:'Lymphatic',mb:1},viscera:{c:0xd98b7a,ar:'الأحشاء',en:'Organs',mb:5.4}};
const gold=new THREE.MeshStandardMaterial({color:0xffd36b,emissive:0xffa800,emissiveIntensity:.55,roughness:.4});
function mat(l,n){let c=LAY[l].c;if(l=='vessels'){n=n.toLowerCase();c=/vein|venous|sinus|vena/.test(n)?0x3f8cff:/arter|aort/.test(n)?0xff4d6d:/ventricle|atrium|papillary|leaflet|valve/.test(n)?0xc4524f:0xe08a5a}
 return new THREE.MeshStandardMaterial({color:c,roughness:.55,metalness:.05,side:THREE.DoubleSide})}
let NAMES={},ORG=[],SPEC={},sys=null,org=null,cur=[],sel=null,procG=null,ONAME={},OIDX={};const meshes={},groups={},loading={};const loader=new GLTFLoader();
function loadLayer(k){if(loading[k])return loading[k];return loading[k]=new Promise(res=>{const L=LAY[k];$('oload').style.display='block';$('oload').textContent='… '+(lang()=='ar'?L.ar:L.en)+' ('+L.mb+' MB)';
 loader.load(k+'.glb',g=>{const grp=new THREE.Group();meshes[k]=[];g.scene.traverse(o=>{if(o.isMesh){const nm=o.userData.name||o.name;o.userData.nm=nm;o.userData.layer=k;o.userData.base=mat(k,nm);o.material=o.userData.base;o.geometry.computeVertexNormals();o.visible=false;meshes[k].push(o)}});
  grp.add(g.scene);scene.add(grp);groups[k]=grp;$('oload').style.display='none';res()},e=>{if(e.total)$('oload').textContent=(lang()=='ar'?L.ar:L.en)+' '+Math.round(e.loaded/e.total*100)+'%'},()=>{$('oload').textContent='Load error';res()})})}
const V=(x,y,z)=>new THREE.Vector3(x,y,z),PAL=[0xff7a8a,0x5aa9ff,0xffc857,0x6ee7b7,0xc08bff,0xff9f5a,0x4fd1b0,0xf48fb1,0x9ad0ff,0xd4e157,0xb0bec5,0xffab91];
const PN={'p:body':['Body of uterus','Corpus uteri','جسم الرحم'],'p:cervix':['Cervix of uterus','Cervix uteri','عنق الرحم'],'p:vagina':['Vagina','Vagina','المهبل'],'p:ovary.l':['Ovary','Ovarium','المبيض','L'],'p:ovary.r':['Ovary','Ovarium','المبيض','R'],'p:tube.l':['Uterine tube','Tuba uterina','البوق (قناة فالوب)','L'],'p:tube.r':['Uterine tube','Tuba uterina','البوق (قناة فالوب)','R'],
'p:skin':['Skin of breast','Cutis mammae','جلد الثدي'],'p:nipple':['Nipple','Papilla mammaria','الحلمة'],'p:areola':['Areola','Areola mammae','الهالة'],'p:lobe':['Lobe of mammary gland','Lobus glandulae mammariae','فص الغدة الثديية'],'p:duct':['Lactiferous duct','Ductus lactiferus','القناة اللبنية'],'p:pec':['Pectoralis major muscle','Musculus pectoralis major','العضلة الصدرية الكبرى'],'p:node':['Axillary lymph node','Nodus lymphoideus axillaris','عقدة لمفية إبطية']};
function buildProc(){if(procG)return;procG=new THREE.Group();scene.add(procG);const M=(c,o,e)=>new THREE.MeshStandardMaterial({color:c,roughness:.55,transparent:o<1,opacity:o,depthWrite:o>=1,side:THREE.DoubleSide,emissive:e||0,emissiveIntensity:e?.3:0});
 const add=(g,m,nm,og,p)=>{const o=new THREE.Mesh(g,m);o.userData={nm,layer:'proc',org:og,base:m,nat:m,proc:1};if(p)o.position.copy(p);o.visible=false;procG.add(o);return o};
 const cyl=(a,b,r0,r1,m,nm,og)=>{const d=b.clone().sub(a),o=add(new THREE.CylinderGeometry(r0,r1,d.length(),12),m,nm,og);o.position.copy(a.clone().add(b).multiplyScalar(.5));o.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());return o};
 // female pelvic organs (patient faces +z, patient left = +x)
 const ang=.6,up=V(0,Math.cos(ang),Math.sin(ang)),uc=V(0,0,0);
 const pr=new THREE.SplineCurve([[.011,-.0275],[.0115,-.016],[.0145,-.004],[.019,.008],[.0225,.018],[.0205,.024],[.012,.0265],[.0,.0275]].map(p=>new THREE.Vector2(p[0],p[1]))).getPoints(32);
 const bd=add(new THREE.LatheGeometry(pr,28),M(0xe58fa0,.95),'p:body','uterus',uc.clone().add(up.clone().multiplyScalar(.0255)));bd.scale.set(1.1,1,.8);bd.rotation.x=ang;
 const cv=uc.clone().sub(up.clone().multiplyScalar(.027));cyl(uc.clone().sub(up.clone().multiplyScalar(.002)),cv,.012,.011,M(0xd9768c,1),'p:cervix','uterus');
 const vd=V(0,-Math.cos(.5),-Math.sin(.5));const vg=cyl(cv,cv.clone().add(vd.multiplyScalar(.09)),.011,.013,M(0xc9606f,.9),'p:vagina','uterus');vg.scale.set(1,1,.6);
 const top=uc.clone().add(up.clone().multiplyScalar(.045));
 [1,-1].forEach(sd=>{const k=sd>0?'l':'r',oc=V(sd*.055,top.y+.004,uc.z-.022),o=add(new THREE.SphereGeometry(1,24,18),M(0xf2c27a,1),'p:ovary.'+k,'ovaries',oc);o.scale.set(.016,.011,.008);
  const cu=new THREE.CatmullRomCurve3([top.clone().add(V(sd*.008,-.004,0)),top.clone().add(V(sd*.03,.012,-.004)),oc.clone().add(V(sd*.006,.016,.004)),oc.clone().add(V(0,.004,.012))]);add(new THREE.TubeGeometry(cu,24,.0028,8,false),M(0xd9768c,1),'p:tube.'+k,'ovaries')});
 // breast (stylised)
 const sk=add(new THREE.SphereGeometry(1,40,28),M(0xe8a89a,.2),'p:skin','breast',V(0,0,.0));sk.scale.set(.075,.072,.05);
 add(new THREE.SphereGeometry(1,28,20),M(0xffc98a,.5),'p:lobe','breast',V(0,0,0)).scale.set(.055,.053,.035);
 const nip=V(0,0,.0505);for(let i=0;i<14;i++){const a=i/14*Math.PI*2,c=Math.cos(a),s=Math.sin(a);cyl(V(c*.04,s*.04,.002),V(c*.012,s*.012,.044),.003,.011,M(0xffb36b,.9),'p:lobe','breast');cyl(nip,V(c*.026,s*.026,.026),.0016,.0016,M(0xfff1c9,1),'p:duct','breast')}
 add(new THREE.SphereGeometry(.008,16,12),M(0xc9606f,1),'p:nipple','breast',nip);const ar=add(new THREE.CylinderGeometry(.02,.02,.003,24),M(0xd98b7a,1),'p:areola','breast',V(0,0,.0495));ar.rotation.x=Math.PI/2;
 add(new THREE.BoxGeometry(.2,.17,.012),M(0xb5524f,1),'p:pec','breast',V(0,0,-.012));
 [[.095,.05],[.1,.025],[.105,.0],[.1,-.025],[.09,.07]].forEach(p=>add(new THREE.SphereGeometry(.007,12,10),M(0x4fd1b0,1),'p:node','breast',V(p[0],p[1],-.004)));
 Object.assign(NAMES,Object.fromEntries(Object.entries(PN).map(([k,v])=>[k,[v[0],v[1],v[2],v[3]||'','proc']])))}
const nm2=n=>{const i=NAMES[n];return i?(lang()=='ar'&&i[2]?i[2]:i[0]):n};
const FN={uterus:['الرحم والمهبل','Uterus and vagina'],ovaries:['المبيضان والبوقان','Ovaries and uterine tubes']};
Promise.all([fetch('organs.json').then(r=>r.json()),fetch('organ3d.json').then(r=>r.json()),fetch('names.json').then(r=>r.json())]).then(a=>{ORG=[];a[0].systems.forEach(s=>{s.organs.forEach(g=>{if(FN[g.id])g.name=FN[g.id];ONAME[g.id]=g.name});if(s.id=='repro'){ORG.push({id:'repro-m',name:['الجهاز التناسلي الذكري','Male reproductive system'],organs:s.organs.filter(g=>g.id=='male-genital')},{id:'repro-f',name:['الجهاز التناسلي الأنثوي','Female reproductive system'],organs:s.organs.filter(g=>g.id!='male-genital')})}else ORG.push(s)});SPEC=a[1].organs;NAMES=a[2];['uterus','ovaries','breast'].forEach(i=>SPEC[i]={layers:[],rx:{},proc:1});
 const o=new URLSearchParams(location.search).get('organ');ORG.forEach(s=>s.organs.forEach(g=>{if(g.id==o){sys=s.id;org=g.id}}));if(!sys){sys=ORG[0].id;org='all'}draw();show()});
function draw(){$('sys').innerHTML=ORG.map(s=>'<button data-s="'+s.id+'" class="'+(s.id==sys?'on':'')+'">'+b(s.name[0],s.name[1])+'</button>').join('');
 const S=ORG.find(s=>s.id==sys);$('org').innerHTML=(S.organs.length>1?'<button data-o="all" class="'+(org=='all'?'on':'')+'">★ '+b('الجهاز كاملاً','Whole system')+'</button>':'')+S.organs.map(g=>'<button data-o="'+g.id+'" class="'+(g.id==org?'on':'')+(SPEC[g.id]?'':' z')+'">'+b(g.name[0],g.name[1])+'</button>').join('')}
$('sys').onclick=e=>{const t=e.target.closest('button');if(!t)return;sys=t.dataset.s;{const S=ORG.find(s=>s.id==sys);org=S.organs.length>1?'all':S.organs[0].id}draw();show()};
$('org').onclick=e=>{const t=e.target.closest('button');if(t){org=t.dataset.o;draw();show()}};
async function show(){const S=ORG.find(x=>x.id==sys),whole=org=='all',ids=whole?S.organs.map(g=>g.id).filter(i=>i!='breast'):[org],sps=ids.filter(i=>SPEC[i]);select(null);
 Object.values(meshes).forEach(l=>l.forEach(m=>m.visible=false));Object.values(groups).forEach(g=>g.visible=false);if(procG)procG.children.forEach(m=>m.visible=false);cur=[];dirty=true;$('olg').innerHTML='';
 const nmv=whole?S.name:ONAME[org],G=ORG.flatMap(x=>x.organs).find(g=>g.id==org);
 $('oh').innerHTML='<div class="ar">'+nmv[0]+'</div><div class="en">'+nmv[1]+'</div><div class="la">'+(G&&G.latin||'')+'</div>';
 $('og').innerHTML='<a href="radanat.html?organ='+(whole?ids[0]:org)+'">'+b('التشريح الشعاعي','Radiographic anatomy')+'</a><a class="s" href="positions.html">'+b('الوضعيات','Positioning')+'</a>';
 $('ono').style.display=sps.length?'none':'block';if(!sps.length){$('ono').innerHTML=b('مجسم هذا العضو غير متوفر في النموذج الحالي','No 3D model for this organ in the current dataset');$('ol').innerHTML='';return}
 const my=org+sys,LS=[...new Set(sps.flatMap(i=>SPEC[i].layers))];for(const l of LS)await loadLayer(l);if(my!=org+sys)return;
 if(sps.some(i=>SPEC[i].proc)){buildProc();procG.children.forEach(m=>{if(sps.includes(m.userData.org)){m.visible=true;m.userData.oid=m.userData.org;cur.push(m)}})}
 for(const l of LS){groups[l].visible=true;const RX=sps.filter(i=>SPEC[i].rx[l]).map(i=>[i,new RegExp(SPEC[i].rx[l],'i')]);
  meshes[l].forEach(m=>{const n=m.userData.nm,i=NAMES[n];if(/\.g$/.test(n))return;const h=RX.find(r=>r[1].test(n)||(i&&r[1].test(i[0])));if(h){m.visible=true;m.userData.oid=h[0];cur.push(m)}})}
 cur.forEach(m=>{const k=sps.indexOf(m.userData.oid);m.userData.nat=m.userData.nat||m.userData.base;if(whole){m.userData.tint=m.userData.tint||{};m.userData.base=m.userData.tint[k]=m.userData.tint[k]||new THREE.MeshStandardMaterial({color:PAL[k%PAL.length],roughness:.55,side:THREE.DoubleSide,transparent:!!m.userData.proc&&m.userData.nm=='p:skin',opacity:m.userData.nm=='p:skin'?.25:1})}else m.userData.base=m.userData.nat;m.material=m.userData.base});
 if(whole)$('olg').innerHTML=sps.map((i,k)=>'<button class="on" data-i="'+i+'"><i style="background:#'+PAL[k%PAL.length].toString(16).padStart(6,'0')+'"></i>'+b(ONAME[i][0],ONAME[i][1])+'</button>').join('');
 frame();list()}
$('olg').onclick=e=>{const t=e.target.closest('button');if(!t)return;t.classList.toggle('on');const v=t.classList.contains('on');cur.forEach(m=>{if(m.userData.oid==t.dataset.i)m.visible=v});dirty=true};
function frame(){const bx=new THREE.Box3();cur.forEach(m=>bx.expandByObject(m));if(bx.isEmpty())return;const c=bx.getCenter(new THREE.Vector3()),s=bx.getSize(new THREE.Vector3()),r=Math.max(s.x,s.y,s.z)*.5,d=r/Math.tan(cam.fov*Math.PI/360)*1.35/Math.min(1,cam.aspect);
 ctl.minDistance=d*.15;ctl.maxDistance=d*4;ctl.target.copy(c);cam.position.set(c.x,c.y,c.z+d);cam.near=d*.01;cam.far=d*20;cam.updateProjectionMatrix();ctl.update();dirty=true}
function list(v){v=(v||'').toLowerCase();const seen=new Set(),H=[];cur.forEach((m,k)=>{const i=NAMES[m.userData.nm],lbl=nm2(m.userData.nm)+(i&&i[3]?' ('+i[3]+')':'');if(v&&!(lbl+' '+(i?i[0]+i[1]:'')).toLowerCase().includes(v))return;H.push([k,lbl])});
 $('ol').innerHTML=H.slice(0,200).map(h=>'<div data-k="'+h[0]+'">'+h[1].replace(/</g,'&lt;')+'</div>').join('')}
$('oq').oninput=e=>list(e.target.value);$('ol').onclick=e=>{const t=e.target.closest('div');if(t)select(cur[+t.dataset.k])};
function select(o){dirty=true;if(sel)sel.material=sel.userData.base;sel=o;document.querySelectorAll('#ol div').forEach(d=>d.classList.toggle('on',o&&cur[+d.dataset.k]==o));if(!o)return;o.material=gold;
 const i=NAMES[o.userData.nm]||[o.userData.nm,'','','',''];const GN=ONAME[o.userData.oid]||['',''];
 $('oh').innerHTML='<div class="ar">'+(i[2]||'')+'</div><div class="en">'+i[0]+'</div><div class="la">'+i[1]+'</div><div class="meta" style="font-size:12px;color:var(--mute);margin-top:4px">'+(i[3]=='L'?b('يسار','Left')+' · ':i[3]=='R'?b('يمين','Right')+' · ':'')+b(GN[0],GN[1])+(i[2]?'':' · '+b('الاسم العربي قيد الإضافة','Arabic name pending'))+'</div>'}
const ray=new THREE.Raycaster(),mp=new THREE.Vector2();
function pick(ev){const r=cv.getBoundingClientRect();mp.set((ev.clientX-r.left)/r.width*2-1,-((ev.clientY-r.top)/r.height)*2+1);ray.setFromCamera(mp,cam);const h=ray.intersectObjects(cur.filter(m=>m.visible),false);return h.length?h[0].object:null}
let down=null;cv.addEventListener('pointerdown',e=>{down=[e.clientX,e.clientY]});cv.addEventListener('pointerup',e=>{if(down&&Math.hypot(e.clientX-down[0],e.clientY-down[1])<6)select(pick(e));down=null});
const tip=$('otip');let lt=0;cv.addEventListener('pointermove',e=>{if(e.pointerType!='mouse'||e.buttons)return;const t=performance.now();if(t-lt<70)return;lt=t;const o=pick(e);if(o){tip.style.display='block';tip.textContent=nm2(o.userData.nm);const r=stage.getBoundingClientRect();tip.style.left=(e.clientX-r.left+14)+'px';tip.style.top=(e.clientY-r.top+14)+'px'}else tip.style.display='none'});cv.addEventListener('pointerleave',()=>tip.style.display='none');
(function f(){requestAnimationFrame(f);const mv=ctl.update();if(mv||dirty){R.render(scene,cam);dirty=false}})();
const lk=$('olock');function setLock(on){ctl.enabled=!on;cv.style.touchAction=on?'pan-y':'none';lk.classList.toggle('open',!on);lk.innerHTML=on?b('حرّك المجسم','Move the model'):b('تمرير الصفحة','Scroll the page');dirty=true}
if(matchMedia('(pointer:coarse)').matches){setLock(true);lk.onclick=()=>setLock(ctl.enabled)}
window.__o3={get cur(){return cur},select,show};
