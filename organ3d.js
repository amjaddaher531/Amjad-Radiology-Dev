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
let NAMES={},ORG=[],SPEC={},sys=null,org=null,cur=[],sel=null;const meshes={},groups={},loading={};const loader=new GLTFLoader();
function loadLayer(k){if(loading[k])return loading[k];return loading[k]=new Promise(res=>{const L=LAY[k];$('oload').style.display='block';$('oload').textContent='… '+(lang()=='ar'?L.ar:L.en)+' ('+L.mb+' MB)';
 loader.load(k+'.glb',g=>{const grp=new THREE.Group();meshes[k]=[];g.scene.traverse(o=>{if(o.isMesh){const nm=o.userData.name||o.name;o.userData.nm=nm;o.userData.layer=k;o.userData.base=mat(k,nm);o.material=o.userData.base;o.geometry.computeVertexNormals();o.visible=false;meshes[k].push(o)}});
  grp.add(g.scene);scene.add(grp);groups[k]=grp;$('oload').style.display='none';res()},e=>{if(e.total)$('oload').textContent=(lang()=='ar'?L.ar:L.en)+' '+Math.round(e.loaded/e.total*100)+'%'},()=>{$('oload').textContent='Load error';res()})})}
const nm2=n=>{const i=NAMES[n];return i?(lang()=='ar'&&i[2]?i[2]:i[0]):n};
Promise.all([fetch('organs.json').then(r=>r.json()),fetch('organ3d.json').then(r=>r.json()),fetch('names.json').then(r=>r.json())]).then(a=>{ORG=a[0].systems;SPEC=a[1].organs;NAMES=a[2];
 const o=new URLSearchParams(location.search).get('organ');ORG.forEach(s=>s.organs.forEach(g=>{if(g.id==o){sys=s.id;org=g.id}}));if(!sys){sys=ORG[0].id;org=ORG[0].organs[0].id}draw();show()});
function draw(){$('sys').innerHTML=ORG.map(s=>'<button data-s="'+s.id+'" class="'+(s.id==sys?'on':'')+'">'+b(s.name[0],s.name[1])+'</button>').join('');
 const S=ORG.find(s=>s.id==sys);$('org').innerHTML=S.organs.map(g=>'<button data-o="'+g.id+'" class="'+(g.id==org?'on':'')+(SPEC[g.id]?'':' z')+'">'+b(g.name[0],g.name[1])+'</button>').join('')}
$('sys').onclick=e=>{const t=e.target.closest('button');if(!t)return;sys=t.dataset.s;org=ORG.find(s=>s.id==sys).organs[0].id;draw();show()};
$('org').onclick=e=>{const t=e.target.closest('button');if(t){org=t.dataset.o;draw();show()}};
async function show(){const G=ORG.flatMap(s=>s.organs).find(g=>g.id==org),sp=SPEC[org];select(null);
 Object.values(meshes).forEach(l=>l.forEach(m=>m.visible=false));Object.values(groups).forEach(g=>g.visible=false);cur=[];dirty=true;
 $('oh').innerHTML='<div class="ar">'+G.name[0]+'</div><div class="en">'+G.name[1]+'</div><div class="la">'+(G.latin||'')+'</div>';
 $('og').innerHTML='<a href="radanat.html?organ='+org+'">'+b('التشريح الشعاعي','Radiographic anatomy')+'</a><a class="s" href="positions.html">'+b('الوضعيات','Positioning')+'</a>';
 $('ono').style.display=sp?'none':'block';if(!sp){$('ono').innerHTML=b('مجسم هذا العضو غير متوفر في النموذج الحالي','No 3D model for this organ in the current dataset');$('ol').innerHTML='';return}
 const my=org;for(const l of sp.layers)await loadLayer(l);if(my!=org)return;
 for(const l of sp.layers){const r=new RegExp(sp.rx[l],'i');groups[l].visible=true;meshes[l].forEach(m=>{const n=m.userData.nm,i=NAMES[n];if(!/\.g$/.test(n)&&(r.test(n)||(i&&r.test(i[0])))){m.visible=true;cur.push(m)}})}
 frame();list()}
function frame(){const bx=new THREE.Box3();cur.forEach(m=>bx.expandByObject(m));if(bx.isEmpty())return;const c=bx.getCenter(new THREE.Vector3()),s=bx.getSize(new THREE.Vector3()),r=Math.max(s.x,s.y,s.z)*.5,d=r/Math.tan(cam.fov*Math.PI/360)*1.35/Math.min(1,cam.aspect);
 ctl.minDistance=d*.15;ctl.maxDistance=d*4;ctl.target.copy(c);cam.position.set(c.x,c.y,c.z+d);cam.near=d*.01;cam.far=d*20;cam.updateProjectionMatrix();ctl.update();dirty=true}
function list(v){v=(v||'').toLowerCase();const seen=new Set(),H=[];cur.forEach((m,k)=>{const i=NAMES[m.userData.nm],lbl=nm2(m.userData.nm)+(i&&i[3]?' ('+i[3]+')':'');if(v&&!(lbl+' '+(i?i[0]+i[1]:'')).toLowerCase().includes(v))return;H.push([k,lbl])});
 $('ol').innerHTML=H.slice(0,200).map(h=>'<div data-k="'+h[0]+'">'+h[1].replace(/</g,'&lt;')+'</div>').join('')}
$('oq').oninput=e=>list(e.target.value);$('ol').onclick=e=>{const t=e.target.closest('div');if(t)select(cur[+t.dataset.k])};
function select(o){dirty=true;if(sel)sel.material=sel.userData.base;sel=o;document.querySelectorAll('#ol div').forEach(d=>d.classList.toggle('on',o&&cur[+d.dataset.k]==o));if(!o)return;o.material=gold;
 const i=NAMES[o.userData.nm]||[o.userData.nm,'','','',''];const G=ORG.flatMap(s=>s.organs).find(g=>g.id==org);
 $('oh').innerHTML='<div class="ar">'+(i[2]||'')+'</div><div class="en">'+i[0]+'</div><div class="la">'+i[1]+'</div><div class="meta" style="font-size:12px;color:var(--mute);margin-top:4px">'+(i[3]=='L'?b('يسار','Left')+' · ':i[3]=='R'?b('يمين','Right')+' · ':'')+b(G.name[0],G.name[1])+(i[2]?'':' · '+b('الاسم العربي قيد الإضافة','Arabic name pending'))+'</div>'}
const ray=new THREE.Raycaster(),mp=new THREE.Vector2();
function pick(ev){const r=cv.getBoundingClientRect();mp.set((ev.clientX-r.left)/r.width*2-1,-((ev.clientY-r.top)/r.height)*2+1);ray.setFromCamera(mp,cam);const h=ray.intersectObjects(cur,false);return h.length?h[0].object:null}
let down=null;cv.addEventListener('pointerdown',e=>{down=[e.clientX,e.clientY]});cv.addEventListener('pointerup',e=>{if(down&&Math.hypot(e.clientX-down[0],e.clientY-down[1])<6)select(pick(e));down=null});
const tip=$('otip');let lt=0;cv.addEventListener('pointermove',e=>{if(e.pointerType!='mouse'||e.buttons)return;const t=performance.now();if(t-lt<70)return;lt=t;const o=pick(e);if(o){tip.style.display='block';tip.textContent=nm2(o.userData.nm);const r=stage.getBoundingClientRect();tip.style.left=(e.clientX-r.left+14)+'px';tip.style.top=(e.clientY-r.top+14)+'px'}else tip.style.display='none'});cv.addEventListener('pointerleave',()=>tip.style.display='none');
(function f(){requestAnimationFrame(f);const mv=ctl.update();if(mv||dirty){R.render(scene,cam);dirty=false}})();
const lk=$('olock');function setLock(on){ctl.enabled=!on;cv.style.touchAction=on?'pan-y':'none';lk.classList.toggle('open',!on);lk.innerHTML=on?b('حرّك المجسم','Move the model'):b('تمرير الصفحة','Scroll the page');dirty=true}
if(matchMedia('(pointer:coarse)').matches){setLock(true);lk.onclick=()=>setLock(ctl.enabled)}
window.__o3={get cur(){return cur},select,show};
