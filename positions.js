import * as THREE from 'three';
import {GLTFLoader} from './GLTFLoader.js';
import {OrbitControls} from './OrbitControls.js';
const V=(x,y,z)=>new THREE.Vector3(x,y,z);let dirty=true;window.__renders=0;
const stage=document.getElementById('stage'),cv=document.getElementById('cv'),lbBox=document.getElementById('lbs');
const R=new THREE.WebGLRenderer({canvas:cv,antialias:true,alpha:true});R.setPixelRatio(Math.min(devicePixelRatio,innerWidth<800?1.5:2));
const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(35,1,.02,40);cam.position.set(2.6,1.2,2.4);
const ctl=new OrbitControls(cam,cv);ctl.target.set(0,.9,0);ctl.enableDamping=true;ctl.dampingFactor=.08;ctl.minDistance=.3;ctl.maxDistance=8;ctl.update();
ctl.addEventListener('change',()=>{dirty=true});
scene.add(new THREE.HemisphereLight(0xcfe2ff,0x0a1a40,1.1));
const d1=new THREE.DirectionalLight(0xffffff,1.8);d1.position.set(2,3,3);scene.add(d1);
const d2=new THREE.DirectionalLight(0x6aa8ff,1.2);d2.position.set(-3,1.5,-2);scene.add(d2);
function size(){const w=stage.clientWidth,h=stage.clientHeight;R.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();dirty=true}addEventListener('resize',size);new ResizeObserver(size).observe(stage);size();
const grid=new THREE.GridHelper(5,50,0x2a4a8a,0x142850);grid.material.transparent=true;grid.material.opacity=.45;scene.add(grid);
const patient=new THREE.Group();scene.add(patient);const world=new THREE.Group();scene.add(world);
const lang=()=>document.documentElement.lang,bi=a=>lang()=='ar'?a[0]:a[1];
let NAMES={},EXAMS=[];
const mat={skin:new THREE.MeshStandardMaterial({color:0x6aa8ff,transparent:true,opacity:.045,roughness:.8,depthWrite:false,side:THREE.DoubleSide}),
 bone:new THREE.MeshStandardMaterial({color:0xe3ebf7,roughness:.55}),organ:new THREE.MeshStandardMaterial({color:0xd98b7a,roughness:.6}),
 ghost:new THREE.MeshStandardMaterial({color:0xaac4ee,transparent:true,opacity:.14,roughness:.8,depthWrite:false}),
 gold:new THREE.MeshStandardMaterial({color:0xffd36b,emissive:0xffa800,emissiveIntensity:.5,roughness:.4})};
const FILES={skin:'skin.glb',skeleton:'skeleton.glb',viscera:'viscera.glb',vessels:'vessels.glb'};const LM={};const meshes=[];const loader=new GLTFLoader();let sL=1;
const loadEl=document.getElementById('load');
function loadLayer(k){if(LM[k])return LM[k];loadEl.style.display='block';
 LM[k]=new Promise(res=>loader.load(FILES[k],g=>{g.scene.traverse(o=>{if(!o.isMesh)return;const nm=o.userData.name||o.name;o.userData.nm=nm;o.userData.layer=k;
   if(/\.g$/.test(nm)||/hair/i.test(nm)){o.visible=false;o.userData.skip=1}
   o.geometry.computeVertexNormals();o.geometry.computeBoundingBox();o.material=k=='skin'?mat.skin:k=='skeleton'?mat.bone:mat.organ;o.userData.base=o.material;meshes.push(o)});
  patient.add(g.scene);if(k=='skeleton'){let s=0,n=0;meshes.forEach(m=>{if(m.userData.layer=='skeleton'&&/\.l$/.test(m.userData.nm)){const c=m.geometry.boundingBox.getCenter(V(0,0,0));s+=c.x;n++}});sL=s>=0?1:-1}
  loadEl.style.display='none';dirty=true;res()},null,()=>{loadEl.textContent='Load error';res()}));return LM[k]}
const eng=n=>NAMES[n]?NAMES[n][0]:n.replace(/\.[a-z]$/,'');

// ---- female body features (used by exams with female:true)
let bSize='M';const BS={S:.8,M:1,L:1.25};let fem=null,femOn=false,skinH=null;
function femShape(on){if(femOn===on)return;const sm=meshes.filter(m=>m.userData.layer=='skin'&&!m.userData.skip);if(!sm.length)return;
 if(!skinH){const b=new THREE.Box3();sm.forEach(m=>b.union(m.geometry.boundingBox));skinH={y0:b.min.y,H:b.max.y-b.min.y}}
 sm.forEach(m=>{const g=m.geometry,p=g.attributes.position;if(!m.userData.p0)m.userData.p0=p.array.slice();const a=m.userData.p0;
  for(let i=0;i<p.count;i++){const x=a[i*3],y=a[i*3+1];let k=1;if(on){const t=(y-skinH.y0)/skinH.H,gh=Math.exp(-Math.pow((t-.52)/.06,2)),gw=Math.exp(-Math.pow((t-.62)/.05,2));k=1+.06*gh-.04*gw}
   p.array[i*3]=x*k;p.array[i*3+1]=y;p.array[i*3+2]=a[i*3+2]}
  p.needsUpdate=true;g.computeVertexNormals();g.computeBoundingBox()});femOn=on;dirty=true}
function femBreasts(ex){if(fem){patient.remove(fem);fem.traverse(o=>{if(o.geometry)o.geometry.dispose()});fem=null}
 if(!ex||(!ex.female&&!ex.mammo))return;const s=ex.female?(BS[bSize]||1):1,mam=!!ex.mammo,selSd=ex.limb?(limbSide=='L'?'l':'r'):null;fem=new THREE.Group();
 const bm=new THREE.MeshStandardMaterial({color:0xe8a89a,transparent:true,opacity:.5,roughness:.6,depthWrite:false}),bs=new THREE.MeshStandardMaterial({color:0xffc98a,emissive:0xff9a3c,emissiveIntensity:.35,transparent:true,opacity:.75,roughness:.5,depthWrite:false}),nm=new THREE.MeshStandardMaterial({color:0xc9606f,transparent:true,opacity:.9,roughness:.6,depthWrite:false});
 ['l','r'].forEach(sd=>{const mm=meshes.find(m=>m.userData.layer=='skin'&&new RegExp('^Mammary region\\.'+sd+'$').test(m.userData.nm));if(!mm)return;
  const bb=mm.geometry.boundingBox,c=bb.getCenter(V(0,0,0)),zs=bb.max.z,sel=mam&&(!ex.limb||sd==selSd);if(!ex.female&&!sel)return;
  const m=new THREE.Mesh(new THREE.SphereGeometry(1,40,28),sel?bs:bm);let nip;
  if(sel){const dB=beamDirBody(ex).normalize(),a=(ex.mammo.t||5)/200;let r=ex.female?Math.min(.09*s,Math.sqrt(.00026*s*s*s/a)):.045;let cx=c.x;if(!ex.limb){cx*=.75;r*=.8}
   m.quaternion.setFromUnitVectors(V(0,0,1),dB);m.scale.set(r,r,a);m.position.set(cx,c.y,c.z);
   const fr=V(0,0,1),nv=fr.clone().sub(dB.clone().multiplyScalar(fr.dot(dB)));if(nv.length()>.2){nv.normalize();nip=m.position.clone().add(nv.multiplyScalar(r*.96))}}
  else{m.scale.set(.058*s,.06*s,.075*s);m.position.set(c.x,c.y,zs-.02);nip=V(c.x,c.y,zs-.02+.075*s*.98)}
  fem.add(m);if(nip){const n=new THREE.Mesh(new THREE.SphereGeometry(.009,16,12),nm);n.position.copy(nip);fem.add(n)}});
 patient.add(fem);dirty=true}

// ---- procedural female pelvic organs (uterus, tubes, ovaries, vagina); male genital meshes hidden for female exams
const MALEG=/Prostate|Testis|Epididymis|Ductus deferens|Seminal gland|Ejaculatory|penis|Spermatic|Scrot/i;let femP=null;
function femPelvis(ex){if(femP){patient.remove(femP);femP.traverse(o=>{if(o.geometry)o.geometry.dispose()});femP=null}
 if(!ex||!ex.fpelvis)return;const b=structBox('^Urinary bladder$');if(!b)return;const k=skinH?skinH.H/1.7:1,c=b.getCenter(V(0,0,0));femP=new THREE.Group();
 const mU=new THREE.MeshStandardMaterial({color:0xe58fa0,transparent:true,opacity:.92,roughness:.55,depthWrite:false}),mO=new THREE.MeshStandardMaterial({color:0xf2c27a,transparent:true,opacity:.95,roughness:.5,depthWrite:false}),mT=new THREE.MeshStandardMaterial({color:0xd9768c,transparent:true,opacity:.95,roughness:.5,depthWrite:false});
 const L=.075*k,pr=[];for(let i=0;i<=14;i++){const t=i/14,r=(t<.18?.2+.5*t/.18*.6:(.5*(1-Math.pow((t-.18)/.82,1.4))+.06))*.026*k;pr.push(new THREE.Vector2(Math.max(r,.004*k),(t-.5)*L))}
 const u=new THREE.Mesh(new THREE.LatheGeometry(pr,28),mU);u.scale.set(1,1,.55);const ang=.6,uc=V(c.x,b.max.y+.012*k,c.z-.012*k);u.position.copy(uc);u.rotation.x=ang;femP.add(u);
 const up=V(0,1,0).applyAxisAngle(V(1,0,0),ang),top=uc.clone().add(up.clone().multiplyScalar(L/2)),cerv=uc.clone().sub(up.clone().multiplyScalar(L/2));
 const va=.5,vd=V(0,-Math.cos(va),-Math.sin(va)),vl=.09*k,vg=new THREE.Mesh(new THREE.CylinderGeometry(.011*k,.013*k,vl,20),mU);vg.position.copy(cerv.clone().add(vd.clone().multiplyScalar(vl/2)));vg.quaternion.setFromUnitVectors(V(0,-1,0),vd);vg.scale.set(1,1,.6);femP.add(vg);
 [-1,1].forEach(sd=>{const oc=V(c.x+sd*.05*k,uc.y+.006*k,c.z-.03*k),o=new THREE.Mesh(new THREE.SphereGeometry(1,24,18),mO);o.scale.set(.016*k,.011*k,.008*k);o.position.copy(oc);femP.add(o);
  const cu=new THREE.CatmullRomCurve3([top.clone().add(V(sd*.008*k,-.004*k,0)),top.clone().add(V(sd*.03*k,.012*k,-.004*k)),oc.clone().add(V(sd*.006*k,.016*k,.004*k)),oc.clone().add(V(0,.004*k,.012*k))]);femP.add(new THREE.Mesh(new THREE.TubeGeometry(cu,24,.0028*k,8,false),mT))});
 patient.add(femP);dirty=true}
function bodyMeshes(){return meshes.filter(m=>m.userData.layer!='skin'&&!m.userData.skip)}
// poses
function qFrom(h,f){const x=h.clone().cross(f).normalize(),m=new THREE.Matrix4().makeBasis(x,h,f);return new THREE.Quaternion().setFromRotationMatrix(m)}
function poseQ(p){const up=V(0,1,0);
 if(p=='erect')return qFrom(up,V(0,0,1));if(p=='supine')return qFrom(V(0,0,-1),V(0,1,0));if(p=='prone')return qFrom(V(0,0,-1),V(0,-1,0));
 if(p=='lat-L')return qFrom(V(0,0,-1),V(sL,0,0));return qFrom(V(0,0,-1),V(-sL,0,0))}
function structBox(rx,layer,sd,sk){const re=new RegExp(rx),b=new THREE.Box3();let n=0;meshes.forEach(m=>{if(!m.userData.skip&&(sk||m.userData.layer!='skin')&&re.test(eng(m.userData.nm))&&(!sd||sideOK(m.userData.nm,sd))){b.union(m.geometry.boundingBox);n++}});return n?b:null}
// equipment
let eq=null,eqMats=[],labels=[],t0=0,ctState=null,usState=null,flState=null;
function clearEq(){if(eq){world.remove(eq);eq.traverse(o=>{if(o.geometry)o.geometry.dispose()})}eq=null;eqMats=[];labels.forEach(l=>l.el.remove());labels=[];ctState=null;usState=null;flState=null}
function track(m,op){m.transparent=true;m.userData.op=op;m.opacity=0;eqMats.push(m);return m}
function addLabel(pos,txt,col){const el=document.createElement('div');el.className='lb';el.style.borderColor=col||'';el.innerHTML='<span data-l="ar">'+txt[0]+'</span><span data-l="en">'+txt[1]+'</span>';lbBox.appendChild(el);labels.push({el,pos})}
function orient(o,dir){o.quaternion.setFromUnitVectors(V(0,-1,0),dir)}
function cyl(a,b,r,m){const d=b.clone().sub(a),g=new THREE.CylinderGeometry(r,r,d.length(),10),o=new THREE.Mesh(g,m);o.position.copy(a.clone().add(b).multiplyScalar(.5));o.quaternion.setFromUnitVectors(V(0,1,0),d.clone().normalize());return o}
function table(g,tableTop,zc,len){const m=track(new THREE.MeshStandardMaterial({color:0x1b3a73,roughness:.6}),.4);
 const s=new THREE.Mesh(new THREE.BoxGeometry(.6,.05,len||2.2),m);s.position.set(0,tableTop-.025,zc);g.add(s);
 const p=new THREE.Mesh(new THREE.BoxGeometry(.3,tableTop-.05,.8),m);p.position.set(0,(tableTop-.05)/2,zc);g.add(p)}
let cur=null,anim=null,state=null;
async function showExam(ex){cur=ex;clearEq();document.getElementById('pick').classList.remove('on');
 for(const k of ex.layers)await loadLayer(k);await loadLayer('skin');femShape(!!ex.female);femBreasts(ex);femPelvis(ex);
 // focus materials
 const sd=ex.limb?limbSide:null;const res=ex.targets.map(t=>new RegExp(t));bodyMeshes().forEach(m=>{const hit=res.some(r=>r.test(eng(m.userData.nm)))&&(!sd||sideOK(m.userData.nm,sd));m.material=hit?mat.gold:(m.userData.layer=='skeleton'&&!hit&&ex.layers.length?mat.ghost:mat.ghost);m.userData.hit=hit});
 const ARMB=/^(Humerus|Radius|Ulna)$|carpal|^(Capitate|Hamate|Lunate|Pisiform|Scaphoid|Trapezium|Trapezoid|Triquetrum) bone$|phalanx of .* of hand/,ARMS=/arm$|elbow|forearm|wrist|cubital|bicipital|hand|^palm$|radial foveola|^nail plate$|^perionyx$|deltoid/i;
 meshes.forEach(m=>{if(m.userData.skip){m.visible=false;return}const nm=m.userData.nm.replace(/\.[a-z]$/,'');let v=m.userData.layer=='skin'||ex.layers.includes(m.userData.layer);
  if(v&&ex.female&&MALEG.test(eng(m.userData.nm)))v=false;
  if(v&&ex.hideArms){if(m.userData.layer=='skin'?ARMS.test(nm):ARMB.test(eng(m.userData.nm)))v=false}m.visible=v});
 // compute final pose
 const q=poseQ(ex.pose);const from={q:patient.quaternion.clone(),p:patient.position.clone()};
 patient.quaternion.copy(q);patient.position.set(0,0,0);patient.updateMatrixWorld(true);
 const sk=new THREE.Box3();meshes.filter(m=>m.userData.layer=='skin'&&!m.userData.skip&&m.visible).forEach(m=>sk.union(new THREE.Box3().setFromObject(m)));
 const cb=structBox(ex.cr.s,0,sd,ex.cr.skin)||structBox('Vertebra',0);const cl=cb.getCenter(V(0,0,0));if(ex.cr.at=='top')cl.y=cb.max.y+(ex.cr.dy||0);else if(ex.cr.at=='bottom')cl.y=cb.min.y+(ex.cr.dy||0);else cl.y+=(ex.cr.dy||0);if(!ex.limb&&!ex.keepX)cl.x=0;
 let pos=V(0,0,0);const crW0=cl.clone().applyQuaternion(q);
 const erect=ex.pose=='erect';let tableTop=0;if(!erect){tableTop=.9;pos.y=tableTop-sk.min.y}
 pos.x=(ex.keepX&&!ex.limb)?0:-crW0.x;pos.z=-crW0.z;const crW=crW0.clone().add(pos);
 state={q,pos,crW,tableTop,erect,sk:sk.clone().translate(pos),from};patient.quaternion.copy(from.q);patient.position.copy(from.p);
 anim={t0:performance.now(),dur:1100,from,to:{q,p:pos},done:false,ex};
}
function fly(crW,ex,q,erect){let dirB=beamDirBody(ex);const dirW=dirB.clone().applyQuaternion(q);
 let s=V(0,0,0).crossVectors(dirW,V(0,1,0));if(s.length()<.2)s=V(1,0,0);s.normalize();const dist=(ex.type=='ct'||ex.type=='mri')?2.3:(ex.pose=='erect'?3.2:2.5);
 let to=crW.clone().add(s.multiplyScalar(dist)).add(V(0,dist*.28,0));
 if(ex.mammo){const sg=ex.limb?(limbSide=='L'?1:-1):0,fr=V(0,0,1).applyQuaternion(q),lt=V(sL*sg,0,0).applyQuaternion(q);to=crW.clone().add(fr.multiplyScalar(.95)).add(lt.multiplyScalar(.45)).add(V(0,.5,0))}
 camAnim={t0:performance.now(),from:cam.position.clone(),ft:ctl.target.clone(),to:to,tt:crW.clone()}}
let camAnim=null;
let limbSide='R';
function sideOK(nm,sd){if(/\.l$/.test(nm))return sd=='L';if(/\.r$/.test(nm))return sd=='R';return true}
function beamDirBody(ex){const l=V(sL,0,0),u=V(0,1,0),f=V(0,0,1),med=ex.limb&&limbSide=='L'?l.clone().negate():l.clone(),b=ex.beam;
 let v=b=='AP'?f.clone().negate():b=='PA'?f.clone():b=='R-L'?l.clone():b=='L-R'?l.clone().negate():b=='LM'?med.clone():b=='ML'?med.clone().negate():b=='SI'?u.clone().negate():u.clone();
 if(ex.rot){const a=ex.rot*Math.PI/180;v=v.multiplyScalar(Math.cos(a)).add(med.clone().multiplyScalar(Math.sin(a)))}
 if(ex.tiltF){const a=ex.tiltF*Math.PI/180;v=v.multiplyScalar(Math.cos(a)).add(f.clone().multiplyScalar(Math.sin(a)))}
 if(ex.tilt){const a=ex.tilt*Math.PI/180;v=v.multiplyScalar(Math.cos(a)).add(u.clone().multiplyScalar(Math.sin(a)))}
 return v.normalize()}
function build(ex){clearEq();eq=new THREE.Group();world.add(eq);const q=state.q,pos=state.pos,crW=state.crW;
 const dirW=beamDirBody(ex).applyQuaternion(q).normalize();const headW=V(0,1,0).applyQuaternion(q);
 table0(ex);
 if(ex.type=='ct'){buildCT(ex,q,pos,crW,headW);return}
 if(ex.type=='mri'){buildMRI(ex,q,pos,crW,headW);return}
 if(ex.type=='us'){buildUS(ex,q,pos,crW,headW);return}
 // entry/exit
 const rc=new THREE.Raycaster(crW.clone().sub(dirW.clone().multiplyScalar(2)),dirW,0,5);
 const hits=rc.intersectObjects(meshes.filter(m=>m.userData.layer=='skin'&&!m.userData.skip&&m.visible&&(!ex.limb||sideOK(m.userData.nm,limbSide))),false);let entry,exit,approx=false;
 if(ex.mammo){const hh=(ex.mammo.t||5)/200;entry=crW.clone().sub(dirW.clone().multiplyScalar(hh));exit=crW.clone().add(dirW.clone().multiplyScalar(hh))}else if(hits.length>=2){entry=hits[0].point.clone();exit=hits[hits.length-1].point.clone()}else{const bh=rc.intersectObjects(bodyMeshes().filter(m=>m.visible),false);if(bh.length>=2){entry=bh[0].point.clone().sub(dirW.clone().multiplyScalar(.04));exit=bh[bh.length-1].point.clone().add(dirW.clone().multiplyScalar(.04))}else{entry=crW.clone().sub(dirW.clone().multiplyScalar(.12));exit=crW.clone().add(dirW.clone().multiplyScalar(.12))}approx=true}
 const horiz=Math.abs(dirW.y)<.5;const D=exit.clone().add(dirW.clone().multiplyScalar(ex.mammo?.012:(horiz?.03:.065))),T=D.clone().sub(dirW.clone().multiplyScalar(ex.sid));
 state.entry=entry;state.exit=exit;state.D=D;state.T=T;state.approx=approx;
 {if(ex.mammo){const sg=ex.limb?(limbSide=='L'?1:-1):0;camAnim={t0:performance.now(),from:cam.position.clone(),ft:ctl.target.clone(),to:crW.clone().add(V(sL*sg*.4,.4,.8)),tt:crW.clone().add(V(0,-.02,0))}}else{const mid=ex.type=='dxa'?crW.clone():T.clone().lerp(D,.5);let s2=V(0,0,0).crossVectors(dirW,headW);if(s2.length()<.2)s2=V(1,0,0);s2.normalize();let cd;if(Math.abs(s2.y)>.7){if(s2.y<0)s2.negate();cd=s2.clone().add(dirW.clone().multiplyScalar(-.35)).add(headW.clone().multiplyScalar(.5)).normalize()}else{cd=s2.clone().add(V(0,.2,0)).normalize()}const dist=ex.dist||Math.max(2,(ex.sid+.3)*1.85);camAnim={t0:performance.now(),from:cam.position.clone(),ft:ctl.target.clone(),to:mid.clone().add(cd.multiplyScalar(dist)),tt:mid.clone()}}}
 let up=headW.clone().sub(dirW.clone().multiplyScalar(headW.dot(dirW)));if(up.length()<.1)up=V(1,0,0);up.normalize();const right=V(0,0,0).crossVectors(up,dirW).normalize();
 const [dw,dh,or]=ex.det;const w=or=='portrait'?dw:dh,h=or=='portrait'?dh:dw;
 // detector
 const dm=track(new THREE.MeshStandardMaterial({color:0x4c8dff,emissive:0x1c4bb5,emissiveIntensity:.6,roughness:.4,metalness:.2}),(ex.mammo?.5:.95));const det=new THREE.Mesh(new THREE.BoxGeometry(w,h,.014),dm);det.position.copy(D);det.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(right,up,dirW));eq.add(det);
 if(ex.mammo){const pd=new THREE.Mesh(new THREE.BoxGeometry((ex.mammo.spot?0.07:w),(ex.mammo.spot?0.07:h),.006),track(new THREE.MeshStandardMaterial({color:0x9ad0ff,roughness:.2,metalness:.1}),.5));pd.position.copy(entry.clone().sub(dirW.clone().multiplyScalar(.004)));pd.quaternion.copy(det.quaternion);eq.add(pd);addLabel(entry.clone().add(right.clone().multiplyScalar(w/2+.04)).sub(dirW.clone().multiplyScalar(.02)),['لوح الضغط'+(ex.mammo.spot?' (صغير)':''),'Compression paddle'+(ex.mammo.spot?' (spot)':'')],'#9ad0ff');addLabel(entry.clone().sub(right.clone().multiplyScalar(w/2+.04)).sub(dirW.clone().multiplyScalar(.02)),['سماكة الثدي المضغوط ≈ '+(ex.mammo.t||5)+' سم','Compressed thickness ≈ '+(ex.mammo.t||5)+' cm'],'#9ad0ff')}
 if(ex.dxa&&ex.dxa.area){const aw=ex.dxa.area[0],ah=ex.dxa.area[1];const sa=new THREE.Mesh(new THREE.BoxGeometry(aw,ah,.004),track(new THREE.MeshStandardMaterial({color:0xffd36b,emissive:0xffa800,emissiveIntensity:.4,roughness:.5}),.35));sa.position.copy(exit.clone().sub(dirW.clone().multiplyScalar(.01)));sa.quaternion.copy(det.quaternion);eq.add(sa);addLabel(sa.position.clone().add(right.clone().multiplyScalar(aw/2+.05)),['منطقة المسح '+Math.round(aw*100)+'×'+Math.round(ah*100)+' سم','Scan area '+Math.round(aw*100)+'×'+Math.round(ah*100)+' cm'],'#ffd36b')}
 if(horiz&&!ex.limb){const st=new THREE.Mesh(new THREE.BoxGeometry(w+.1,1.5,.05),track(new THREE.MeshStandardMaterial({color:0x1b3a73,roughness:.6}),.5));st.position.copy(D.clone().add(dirW.clone().multiplyScalar(.04)));st.position.y=.75+.0;st.quaternion.copy(det.quaternion);eq.add(st)}
 // tube
 const tg=new THREE.Group();tg.position.copy(T);tg.quaternion.setFromUnitVectors(V(0,-1,0),dirW);
 const tm=track(new THREE.MeshStandardMaterial({color:0x3a4f7a,roughness:.35,metalness:.55}),1);
 const hs=new THREE.Mesh(new THREE.CylinderGeometry(.075,.075,.24,28),tm);hs.position.y=.12;tg.add(hs);const col=new THREE.Mesh(new THREE.BoxGeometry(.2,.09,.2),tm);col.position.y=-.045;tg.add(col);eq.add(tg);
 // beam pyramid
 const hf=h/2,wf=w/2,c=[D.clone().add(right.clone().multiplyScalar(-wf)).add(up.clone().multiplyScalar(-hf)),D.clone().add(right.clone().multiplyScalar(wf)).add(up.clone().multiplyScalar(-hf)),D.clone().add(right.clone().multiplyScalar(wf)).add(up.clone().multiplyScalar(hf)),D.clone().add(right.clone().multiplyScalar(-wf)).add(up.clone().multiplyScalar(hf))];
 const pv=[];[[0,1],[1,2],[2,3],[3,0]].forEach(e=>{pv.push(...T.toArray(),...c[e[0]].toArray(),...c[e[1]].toArray())});
 const pg=new THREE.BufferGeometry();pg.setAttribute('position',new THREE.Float32BufferAttribute(pv,3));
 eq.add(new THREE.Mesh(pg,track(new THREE.MeshBasicMaterial({color:0x8fc4ff,side:THREE.DoubleSide,depthWrite:false,blending:THREE.AdditiveBlending}),.16)));
 const lv=[];c.forEach(p=>{lv.push(...T.toArray(),...p.toArray())});[[0,1],[1,2],[2,3],[3,0]].forEach(e=>lv.push(...c[e[0]].toArray(),...c[e[1]].toArray()));
 const lg=new THREE.BufferGeometry();lg.setAttribute('position',new THREE.Float32BufferAttribute(lv,3));eq.add(new THREE.LineSegments(lg,track(new THREE.LineBasicMaterial({color:0xbfdcff}),.55)));
 // central ray + arrow
 eq.add(cyl(T,D,.0035,track(new THREE.MeshBasicMaterial({color:0xffffff}),1)));
 const ar=new THREE.Mesh(new THREE.ConeGeometry(.02,.07,16),track(new THREE.MeshBasicMaterial({color:0xffffff}),1));ar.position.copy(T.clone().lerp(entry,.55));ar.quaternion.setFromUnitVectors(V(0,1,0),dirW);eq.add(ar);
 // markers
 [[entry,0x35e08a],[exit,0xff5a5a]].forEach(([p,col])=>{const r=new THREE.Mesh(new THREE.TorusGeometry(.035,.006,10,40),track(new THREE.MeshBasicMaterial({color:col}),1));r.position.copy(p);r.quaternion.setFromUnitVectors(V(0,0,1),dirW);eq.add(r);const s=new THREE.Mesh(new THREE.SphereGeometry(.011,12,12),track(new THREE.MeshBasicMaterial({color:col}),1));s.position.copy(p);eq.add(s)});
 const sidTxt=Math.round(ex.sid*100)+' cm';
 addLabel(T.clone().add(headW.clone().multiplyScalar(.04)),ex.type=='dxa'?['مصدر الأشعة (تحت الطاولة)','X-ray source (under the table)']:ex.type=='fluoro'?(dirW.y>.5?['أنبوب الأشعة (تحت الطاولة)','X-ray tube (under the table)']:dirW.y<-.5?['أنبوب الأشعة (فوق الطاولة)','X-ray tube (above the table)']:['أنبوب الأشعة (خلف المريض)','X-ray tube (behind the patient)']):['أنبوب الأشعة','X-ray tube']);
 addLabel(T.clone().lerp(entry,.55).add(up.clone().multiplyScalar(.09)),['الشعاع المركزي','Central ray']);
 addLabel(entry.clone().add(up.clone().multiplyScalar(.13)).sub(dirW.clone().multiplyScalar(.04)),['نقطة الدخول'+(approx?' (تقريبية)':''),'Entry point'+(approx?' (approx.)':'')],'#35e08a');addLabel(exit.clone().sub(up.clone().multiplyScalar(.13)).add(dirW.clone().multiplyScalar(.03)),['نقطة الخروج','Exit point'],'#ff5a5a');
 addLabel(D.clone().add(up.clone().multiplyScalar(h/2+.05)),ex.type=='dxa'?['كاشف الجهاز (الذراع فوق المريض)','Detector (arm above the patient)']:ex.type=='fluoro'?(dirW.y<-.5?['الكاسيت / الكاشف الرقمي (تحت المريض) '+Math.round(dw*100)+'×'+Math.round(dh*100)+' سم','Cassette / digital detector (under the patient) '+Math.round(dw*100)+'×'+Math.round(dh*100)+' cm']:['مضخّم الصورة / الكاشف المسطّح '+Math.round(dw*100)+'×'+Math.round(dh*100)+' سم','Image intensifier / flat-panel '+Math.round(dw*100)+'×'+Math.round(dh*100)+' cm']):['الكاسيت '+Math.round(dw*100)+'×'+Math.round(dh*100)+' سم','Detector '+Math.round(dw*100)+'×'+Math.round(dh*100)+' cm']);
 addLabel(T.clone().lerp(D,.38).add(up.clone().multiplyScalar(h/2*.6+.12)),['SID '+sidTxt,'SID '+sidTxt]);
 if(ex.type=='fluoro')buildFL(ex,right,h);
 fade=performance.now();fdone=false}
function table0(ex){if(!state.erect){const c=state.sk.getCenter(V(0,0,0));table(eq,state.tableTop,c.z,Math.max(2.1,state.sk.getSize(V(0,0,0)).z+.5))}}
function buildFL(ex,right,h){const q=state.q,pos=state.pos,fl=ex.fl||{};if(fl.none)return;const seq=fl.seq||[fl.rx||(ex.targets&&ex.targets[0])],P=[];
 seq.forEach(it=>{const rx=typeof it=='string'?it:it.rx,bx=structBox(rx,null,typeof it=='string'?null:it.sd,true);if(bx)P.push([bx.getCenter(V(0,0,0)),bx])});if(!P.length)return;
 let pts=P.length==1?[V(P[0][0].x,P[0][1].max.y,P[0][0].z),V(P[0][0].x,P[0][1].min.y,P[0][0].z)]:P.map(p=>p[0]);pts=pts.map(p=>p.clone().applyQuaternion(q).add(pos));if(fl.rev)pts.reverse();
 const bol=[];for(let i=0;i<5;i++){const m=new THREE.Mesh(new THREE.SphereGeometry(.014-.002*i,14,12),track(new THREE.MeshBasicMaterial({color:0xffe066}),1-.18*i));eq.add(m);bol.push(m)}
 const seg=[];let L=0;for(let i=0;i<pts.length-1;i++){const d=pts[i].distanceTo(pts[i+1]);seg.push(d);L+=d}flState={pts,bol,seg,L,dur:fl.dur||5200};
 addLabel(pts[0].clone().add(right.clone().multiplyScalar(.1)),['مادة التباين تتحرك داخل العضو (توضيحي)','Contrast moving through the organ (illustrative)'],'#ffe066')}
function updFL(t){const s=flState;if(!s)return;const n=s.pts.length-1;s.bol.forEach((m,k)=>{let u=((((t/s.dur)-k*.012)%1)+1)%1*s.L,i=0;while(i<n-1&&u>s.seg[i]){u-=s.seg[i];i++}m.position.lerpVectors(s.pts[i],s.pts[i+1],Math.min(1,u/(s.seg[i]||1)))})}
function buildCT(ex,q,pos,crW,headW){const bot=structBox(ex.range[0],0),top=structBox(ex.range[1],0);let yb=bot?bot.min.y-.01:1.45,yt=top?top.max.y+.01:1.75;if(ex.rangeCm){yb=crW.y-ex.rangeCm[0]/100;yt=crW.y+ex.rangeCm[1]/100}
 const c0=V(0,0,crW.clone().sub(pos).applyQuaternion(q.clone().invert()).z);
 const uA=V(0,0,0).crossVectors(headW,V(0,1,0));if(uA.length()<.1)uA.set(1,0,0);uA.normalize();const vA=V(0,0,0).crossVectors(headW,uA).normalize();
 const gm=track(new THREE.MeshStandardMaterial({color:0x2a4a8a,roughness:.35,metalness:.5}),.5);
 const gantry=new THREE.Mesh(new THREE.TorusGeometry(.38,.07,20,72),gm);gantry.quaternion.setFromUnitVectors(V(0,0,1),headW);eq.add(gantry);
 const disc=new THREE.Mesh(new THREE.CircleGeometry(.22,48),track(new THREE.MeshBasicMaterial({color:0xbfe0ff,side:THREE.DoubleSide,depthWrite:false,blending:THREE.AdditiveBlending}),.22));disc.quaternion.copy(gantry.quaternion);eq.add(disc);
 const fg=new THREE.BufferGeometry();fg.setAttribute('position',new THREE.Float32BufferAttribute(new Array(9).fill(0),3));const fan=new THREE.Mesh(fg,track(new THREE.MeshBasicMaterial({color:0x8fc4ff,side:THREE.DoubleSide,depthWrite:false,blending:THREE.AdditiveBlending}),.35));fan.frustumCulled=false;eq.add(fan);
 const mk=y=>{const w=V(c0.x,y,c0.z).applyQuaternion(q).add(pos);const r=new THREE.Mesh(new THREE.TorusGeometry(.2,.004,8,48),track(new THREE.MeshBasicMaterial({color:0xffd36b}),.9));r.position.copy(w);r.quaternion.copy(gantry.quaternion);eq.add(r);return w};
 const wb=mk(yb),wt=mk(yt);
 ctState={gantry,disc,fan,yb,yt,c0,q,pos,uA,vA,headW,lab:null};
 addLabel(wb.clone().sub(uA.clone().multiplyScalar(.26)),['بداية المسح (قاعدة الجمجمة)','Scan start (skull base)'],'#ffd36b');addLabel(wt.clone().add(uA.clone().multiplyScalar(.26)),['نهاية المسح (قمة الرأس)','Scan end (vertex)'],'#ffd36b');
 ctState.lab=wb.clone();addLabel(wb.clone().add(vA.clone().multiplyScalar(.5)),['الجهاز (Gantry): يدور 360°','Gantry: rotates 360°']);ctState.gl=labels[labels.length-1];
 state.entry=null;state.exit=null;fade=performance.now();fdone=false;camAnim={t0:performance.now(),from:cam.position.clone(),ft:ctl.target.clone(),to:crW.clone().add(V(1.5,.65,-1.7)),tt:crW.clone()}}
function buildMRI(ex,q,pos,crW,headW){const bot=structBox(ex.range[0],0),top=structBox(ex.range[1],0);let yb=bot?bot.min.y-.01:1.45,yt=top?top.max.y+.01:1.75;if(ex.rangeCm){yb=crW.y-ex.rangeCm[0]/100;yt=crW.y+ex.rangeCm[1]/100}
 const c0=V(0,0,crW.clone().sub(pos).applyQuaternion(q.clone().invert()).z);const W=y=>V(c0.x,y,c0.z).applyQuaternion(q).add(pos);
 const uA=V(0,0,0).crossVectors(headW,V(0,1,0));if(uA.length()<.1)uA.set(1,0,0);uA.normalize();
 const mid=W((yb+yt)/2),br=ex.boreR||.5,cr=ex.coilR||.2;
 const bore=new THREE.Mesh(new THREE.CylinderGeometry(br,br,1.3,48,1,true),track(new THREE.MeshStandardMaterial({color:0x2a4a8a,roughness:.4,metalness:.4,side:THREE.DoubleSide}),.2));bore.position.copy(mid);bore.quaternion.setFromUnitVectors(V(0,1,0),headW);eq.add(bore);
 [-.65,.65].forEach(s=>{const r=new THREE.Mesh(new THREE.TorusGeometry(br+.02,.035,12,56),track(new THREE.MeshStandardMaterial({color:0x2a4a8a,roughness:.35,metalness:.5}),.6));r.position.copy(mid.clone().add(headW.clone().multiplyScalar(s)));r.quaternion.setFromUnitVectors(V(0,0,1),headW);eq.add(r)});
 const coil=new THREE.Mesh(new THREE.CylinderGeometry(cr,cr,yt-yb+.04,36,1,true),track(new THREE.MeshBasicMaterial({color:0xff9d3c,side:THREE.DoubleSide,depthWrite:false}),.28));coil.position.copy(mid);coil.quaternion.setFromUnitVectors(V(0,1,0),headW);eq.add(coil);
 [yb,yt].forEach(y=>{const r=new THREE.Mesh(new THREE.TorusGeometry(cr+.01,.004,8,48),track(new THREE.MeshBasicMaterial({color:0xffd36b}),.9));r.position.copy(W(y));r.quaternion.setFromUnitVectors(V(0,0,1),headW);eq.add(r)});
 const ob=uA.clone().multiplyScalar(br+.1),a=mid.clone().sub(headW.clone().multiplyScalar(.55)).add(ob),e2=mid.clone().add(headW.clone().multiplyScalar(.55)).add(ob),am=track(new THREE.MeshBasicMaterial({color:0x6fe0ff}),.95);
 eq.add(cyl(a,e2,.006,am));const cone=new THREE.Mesh(new THREE.ConeGeometry(.025,.08,16),am);cone.position.copy(e2);cone.quaternion.setFromUnitVectors(V(0,1,0),headW);eq.add(cone);
 addLabel(e2.clone().add(V(0,.06,0)),['المجال المغناطيسي B0 (على طول الفتحة)','Static field B0 (along the bore)'],'#6fe0ff');
 addLabel(mid.clone().add(uA.clone().multiplyScalar(-cr-.14)).add(V(0,.1,0)),['الملف (Coil)','Coil'],'#ff9d3c');
 addLabel(W(yb).sub(uA.clone().multiplyScalar(cr+.2)),['بداية التغطية','Coverage start'],'#ffd36b');addLabel(W(yt).add(uA.clone().multiplyScalar(cr+.2)),['نهاية التغطية','Coverage end'],'#ffd36b');
 addLabel(mid.clone().add(headW.clone().multiplyScalar(.65)).add(uA.clone().multiplyScalar(-br-.05)),['فتحة المغناطيس (Bore)','Magnet bore']);
 state.entry=null;state.exit=null;fade=performance.now();fdone=false;camAnim={t0:performance.now(),from:cam.position.clone(),ft:ctl.target.clone(),to:mid.clone().add(V(1.5,.65,-1.7)),tt:mid.clone()}}
let fade=0,fdone=true;
function buildUS(ex,q,pos,crW,headW){
 const u=ex.us||{},TY={convex:{w:6,ang:60,R:6,ar:'محدّب',en:'Convex'},linear:{w:4.5,ang:0,R:0,ar:'خطي',en:'Linear'},phased:{w:2,ang:90,R:0,ar:'قطاعي (Phased)',en:'Phased-array'},endo:{w:1.5,ang:120,R:0,ar:'داخلي (Endocavity)',en:'Endocavity'}};
 const cfg=Object.assign({},TY[u.type||'convex'],u),dep=(cfg.depth||12)/100,R=(cfg.R||0)/100,half=cfg.ang*Math.PI/360,N=28;
 const dirW=beamDirBody(ex).applyQuaternion(q).normalize();
 const rc=new THREE.Raycaster(crW.clone().sub(dirW.clone().multiplyScalar(2)),dirW,0,5);
 const hits=rc.intersectObjects(meshes.filter(m=>m.userData.layer=='skin'&&!m.userData.skip&&m.visible&&(!ex.limb||sideOK(m.userData.nm,limbSide))),false);
 let entry,approx=false;if(hits.length)entry=hits[0].point.clone();else{entry=crW.clone().sub(dirW.clone().multiplyScalar(.12));approx=true}
 const Lw=V(sL,0,0).applyQuaternion(q),Uw=V(0,1,0).applyQuaternion(q),Fw=V(0,0,1).applyQuaternion(q);
 const cands=(u.plane=='sagittal'||u.plane=='coronal')?[[Uw,'U'],[Lw,'L'],[Fw,'F']]:[[Lw,'L'],[Fw,'F'],[Uw,'U']];
 let a=null,an='L';for(const [c,nm] of cands){if(Math.abs(c.dot(dirW))<.8){a=c.clone().sub(dirW.clone().multiplyScalar(c.dot(dirW))).normalize();an=nm;break}}
 if(!a){a=V(1,0,0);an='L'}
 if(cfg.roll)a.applyAxisAngle(dirW,cfg.roll*Math.PI/180);
 const nrm=V(0,0,0).crossVectors(a,dirW).normalize();
 // scan fan: convex/phased = sector, linear = rectangle
 const r0=half>0?R:0,r1=r0+dep,apex=entry.clone().sub(dirW.clone().multiplyScalar(half>0?R:0));
 const pt=(f,r)=>half>0?apex.clone().add(dirW.clone().multiplyScalar(Math.cos(-half+2*half*f)*r)).add(a.clone().multiplyScalar(Math.sin(-half+2*half*f)*r)):entry.clone().add(a.clone().multiplyScalar((f-.5)*cfg.w/100)).add(dirW.clone().multiplyScalar(r));
 const tv=[];for(let i=0;i<N;i++){const f0=i/N,f1=(i+1)/N,I0=pt(f0,r0),O0=pt(f0,r1),I1=pt(f1,r0),O1=pt(f1,r1);tv.push(...I0.toArray(),...O0.toArray(),...I1.toArray(),...I1.toArray(),...O0.toArray(),...O1.toArray())}
 const fg=new THREE.BufferGeometry();fg.setAttribute('position',new THREE.Float32BufferAttribute(tv,3));
 eq.add(new THREE.Mesh(fg,track(new THREE.MeshBasicMaterial({color:0x7fe0ff,side:THREE.DoubleSide,depthWrite:false,blending:THREE.AdditiveBlending}),.2)));
 const op=[];for(let i=0;i<=N;i++)op.push(pt(i/N,r0));for(let i=N;i>=0;i--)op.push(pt(i/N,r1));
 eq.add(new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(op),track(new THREE.LineBasicMaterial({color:0xbfeaff}),.8)));
 // moving scan line
 const sg=new THREE.BufferGeometry();sg.setAttribute('position',new THREE.Float32BufferAttribute(new Array(6).fill(0),3));
 const sl=new THREE.Line(sg,track(new THREE.LineBasicMaterial({color:0xffffff}),.95));sl.frustumCulled=false;eq.add(sl);
 usState={pt,r0,r1,pa:sg.attributes.position};
 // central line and depth ticks (every 2 cm)
 const e2=entry.clone().add(dirW.clone().multiplyScalar(dep));
 eq.add(cyl(entry,e2,.0018,track(new THREE.MeshBasicMaterial({color:0xffffff}),.5)));
 for(let c=2;c<=cfg.depth;c+=2){const s=new THREE.Mesh(new THREE.SphereGeometry(.004,8,8),track(new THREE.MeshBasicMaterial({color:0xffffff}),.9));s.position.copy(entry.clone().add(dirW.clone().multiplyScalar(c/100)));eq.add(s)}
 // probe
 const g=new THREE.Group(),pw=cfg.w/100+.008,pth=cfg.type=='linear'?.02:cfg.type=='phased'?.018:.03;
 const pm=track(new THREE.MeshStandardMaterial({color:0x3a4f7a,roughness:.4,metalness:.4}),1),fm=track(new THREE.MeshStandardMaterial({color:0xcfe7ff,roughness:.3}),1);
 const part=(w,h,d,y,m)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.y=y;g.add(o)};
 part(pw,.006,pth,.003,fm);part(pw,.05,pth,.031,pm);part(pw*.7,.07,pth*.8,.091,pm);
 const cb=new THREE.Mesh(new THREE.CylinderGeometry(.006,.006,.25,10),pm);cb.position.y=.25;g.add(cb);
 const gel=new THREE.Mesh(new THREE.SphereGeometry(Math.max(pw,pth)/2+.012,14,10),track(new THREE.MeshBasicMaterial({color:0x9fe7ff}),.35));gel.scale.set(1,.25,1);g.add(gel);
 const mkS=an=='L'?-1:1,mk=new THREE.Mesh(new THREE.SphereGeometry(.007,10,10),track(new THREE.MeshBasicMaterial({color:0xff9d3c}),1));mk.position.set(mkS*pw/2,.05,pth/2);g.add(mk);
 const upP=dirW.clone().negate();g.quaternion.setFromUnitVectors(V(0,1,0),upP);
 const xc=V(1,0,0).applyQuaternion(g.quaternion),ang=Math.atan2(V(0,0,0).crossVectors(xc,a).dot(upP),xc.dot(a));
 g.quaternion.premultiply(new THREE.Quaternion().setFromAxisAngle(upP,ang));g.position.copy(entry);eq.add(g);g.updateMatrixWorld(true);
 const mkW=V(0,0,0);mk.getWorldPosition(mkW);
 const ring=new THREE.Mesh(new THREE.TorusGeometry(.03,.005,10,40),track(new THREE.MeshBasicMaterial({color:0x35e08a}),1));ring.position.copy(entry);ring.quaternion.setFromUnitVectors(V(0,0,1),dirW);eq.add(ring);
 // labels
 addLabel(entry.clone().sub(dirW.clone().multiplyScalar(.2)),['المسبار '+cfg.ar,cfg.en+' probe']);
 addLabel(entry.clone().add(a.clone().multiplyScalar(.1)).sub(dirW.clone().multiplyScalar(.02)),['نقطة وضع المسبار'+(approx?' (تقريبية)':''),'Probe position'+(approx?' (approx.)':'')],'#35e08a');
 addLabel(pt(1,r0+dep*.55).add(a.clone().multiplyScalar(.04)),['مستوى المسح (حزمة الصوت)','Scan plane (sound beam)'],'#7fe0ff');
 addLabel(e2.clone().add(dirW.clone().multiplyScalar(.03)),['العمق '+cfg.depth+' سم','Depth '+cfg.depth+' cm']);
 addLabel(mkW.clone().add(upP.clone().multiplyScalar(.03)),['مؤشر المسبار','Probe marker'],'#ff9d3c');
 const mid=entry.clone().add(dirW.clone().multiplyScalar(dep*.5));let cn=nrm.clone();if(cn.dot(V(.7,.3,.65))<0)cn.negate();
 state.entry=entry;state.exit=null;fade=performance.now();fdone=false;
 camAnim={t0:performance.now(),from:cam.position.clone(),ft:ctl.target.clone(),to:mid.clone().add(cn.multiplyScalar(1.25)).add(V(0,.3,0)),tt:mid.clone()}}
function updUS(t){const s=usState;if(!s)return;const f=(Math.sin(t/600)+1)/2,A=s.pt(f,s.r0),B=s.pt(f,s.r1);s.pa.setXYZ(0,A.x,A.y,A.z);s.pa.setXYZ(1,B.x,B.y,B.z);s.pa.needsUpdate=true}

function updCT(t){const s=ctState;if(!s)return;const p=(Math.sin(t/2600)+1)/2,y=s.yb+(s.yt-s.yb)*p;const c=V(s.c0.x,y,s.c0.z).applyQuaternion(s.q).add(s.pos);
 s.gantry.position.copy(c);s.disc.position.copy(c);const a=t/450,pt=(an,r)=>c.clone().add(s.uA.clone().multiplyScalar(Math.cos(an)*r)).add(s.vA.clone().multiplyScalar(Math.sin(an)*r));
 const S=pt(a,.34),P1=pt(a+Math.PI-.3,.34),P2=pt(a+Math.PI+.3,.34),pa=s.fan.geometry.attributes.position;pa.setXYZ(0,S.x,S.y,S.z);pa.setXYZ(1,P1.x,P1.y,P1.z);pa.setXYZ(2,P2.x,P2.y,P2.z);pa.needsUpdate=true;
 if(s.gl)s.gl.pos=c.clone().add(s.vA.clone().multiplyScalar(.55))}
// interaction
const ray=new THREE.Raycaster(),mp=new THREE.Vector2();let down=null;
function pickAt(ev){const r=cv.getBoundingClientRect();mp.set((ev.clientX-r.left)/r.width*2-1,-((ev.clientY-r.top)/r.height)*2+1);ray.setFromCamera(mp,cam);const h=ray.intersectObjects(bodyMeshes().filter(m=>m.visible),false);return h.length?h[0].object:null}
cv.addEventListener('pointerdown',e=>{down=[e.clientX,e.clientY]});
cv.addEventListener('pointerup',e=>{if(down&&Math.hypot(e.clientX-down[0],e.clientY-down[1])<6){const o=pickAt(e);if(o)onPick(o)}down=null});
function onPick(o){const en=eng(o.userData.nm),la=NAMES[o.userData.nm]?NAMES[o.userData.nm][1]:'',ar=NAMES[o.userData.nm]?NAMES[o.userData.nm][2]:'';
 const hits=EXAMS.filter(x=>x.targets.some(t=>new RegExp(t).test(en)));const box=document.getElementById('pick');
 let h='<b>'+(lang()=='ar'&&ar?ar:en)+'</b>'+(la?' <i>'+la+'</i>':'')+'<div class="pl">';
 h+=hits.length?hits.map(x=>'<button data-id="'+x.id+'">'+bi(x.name)+'</button>').join(''):'<span>'+bi(['لا توجد فحوصات مضافة لهذه البنية بعد.','No exams added for this structure yet.'])+'</span>';
 box.innerHTML=h+'</div>';box.classList.add('on');box.querySelectorAll('button').forEach(b=>b.onclick=()=>chooseExam(b.dataset.id))}
// UI
let CAT=null,path=[],IDX=[];
const FOCUS={head:[[0,1.58,.02],.95],neck:[[0,1.45,.02],.9],chest:[[0,1.3,0],1.4],'upper-limb':[[.4,1.1,0],1.9],'lower-limb':[[.1,.5,0],2.4],abdomen:[[0,1.02,0],1.5],pelvis:[[0,.85,0],1.5],spine:[[0,1.1,-.05],2.3]};
const nd=p=>{let n=CAT;for(const id of p){const k=(n.kids||[]).find(x=>x.id==id);if(!k)break;n=k}return n};
const leaves=n=>n.p?[n]:(n.kids||[]).flatMap(leaves);
const stat=n=>{const L=leaves(n);return [L.length,new Set(L.filter(x=>x.ex).map(x=>x.ex)).size]};
function indexCat(n,pa){(n.kids||[]).forEach(k=>{IDX.push({k,path:pa,t:(k.name[0]+' '+k.name[1]).toLowerCase()});if(!k.p)indexCat(k,pa.concat(k.id))})}
function showRegion(id){const f=FOCUS[id];if(!f)return;if(cur)resetScene();const t=V(...f[0]),d=V(.35,.18,1).normalize().multiplyScalar(f[1]);camAnim={t0:performance.now(),from:cam.position.clone(),ft:ctl.target.clone(),to:t.clone().add(d),tt:t};dirty=true}
function showInfo(k){document.getElementById('detail').innerHTML='<h4>'+b(k.name[0],k.name[1])+'</h4><div class="draft">'+b('قيد الإضافة','Coming soon')+'</div>'+(k.d?'<div class="sec"><p>'+b(k.d[0],k.d[1])+'</p></div>':'')+'<p class="note">'+b('الشرح الكامل والمحاكاة ثلاثية الأبعاد لهذه الوضعية قيد الإضافة.','The full explanation and 3D simulation for this view are being added.')+'</p>'}
function goProj(k){if(k.ex)chooseExam(k.ex);else showInfo(k)}
function renderList(){if(!CAT)return;const n=nd(path);
 const cr=['<button data-c="0">'+b('الأجهزة','Modalities')+'</button>'];path.forEach((id,i)=>{cr.push('<button data-c="'+(i+1)+'">'+b(nd(path.slice(0,i+1)).name[0],nd(path.slice(0,i+1)).name[1])+'</button>')});
 document.getElementById('crumbs').innerHTML=cr.join(' / ');document.querySelectorAll('#crumbs button').forEach(bt=>bt.onclick=()=>{path=path.slice(0,+bt.dataset.c);renderList()});
 document.getElementById('prog').innerHTML=CAT.kids.filter(x=>!x.coming&&stat(x)[0]).map(m=>b(m.name[0]+': '+stat(m)[0]+' وضعية',m.name[1]+': '+stat(m)[0]+' views')).join(' · ');
 const L=document.getElementById('navlist');let h='';const kids=n.kids||[];
 if(kids.length&&kids.every(k=>k.p)){h=kids.map((k,i)=>'<button class="ex'+(cur&&k.ex==cur.id?' on':'')+'" data-a="p" data-i="'+i+'"><small>'+(k.ex?'':b('قيد الإضافة','Coming'))+'</small>'+b(k.name[0],k.name[1])+(k.d?'<em>'+b(k.d[0],k.d[1])+'</em>':'')+'</button>').join('')}
 else{h=kids.map((k,i)=>{const s=stat(k);return '<button class="ex" data-a="g" data-i="'+i+'"><small>'+(k.coming?b('قريباً','Coming soon'):(s[0]?s[0]+' '+bi(['وضعيات','views']):''))+'</small>'+b(k.name[0],k.name[1])+(k.d&&!path.length?'<em>'+b(k.d[0],k.d[1])+'</em>':'')+'</button>'}).join('')}
 if(n.coming){h+='<p class="note" style="margin-top:12px">'+b('هذا الجهاز قيد التجهيز. نبدأ بالأشعة السينية العادية ثم نضيف الباقي.','This modality is being prepared. We start with plain X-ray, then add the rest.')+'</p>';if(n.plan)h+='<ul class="plan">'+n.plan.map(x=>'<li>'+b(x[0],x[1])+'</li>').join('')+'</ul>'}
 L.innerHTML=h;L.querySelectorAll('button').forEach(bt=>bt.onclick=()=>{const k=kids[+bt.dataset.i];if(bt.dataset.a=='p'){goProj(k)}else{path=path.concat(k.id);renderList();if(path.length==2&&(path[0]=='x-ray'||path[0]=='ultrasound-echo'))showRegion(path[1])}})}
const qs=document.getElementById('qs'),sr2=document.getElementById('sres2');
qs.oninput=()=>{const v=qs.value.trim().toLowerCase();sr2.innerHTML='';if(v.length<2)return;const R=IDX.filter(x=>x.t.includes(v)).slice(0,14);
 sr2.innerHTML=R.map((x,i)=>'<button data-i="'+i+'">'+b(x.k.name[0],x.k.name[1])+'<small>'+(x.path.length?x.path.map(id=>{const nn=nd(x.path.slice(0,x.path.indexOf(id)+1));return bi(nn.name)}).join(' › '):'')+'</small></button>').join('');
 sr2.querySelectorAll('button').forEach(bt=>bt.onclick=()=>{const x=R[+bt.dataset.i];qs.value='';sr2.innerHTML='';if(x.k.p){path=x.path;renderList();goProj(x.k)}else{path=x.path.concat(x.k.id);renderList();if(path.length==2&&(path[0]=='x-ray'||path[0]=='ultrasound-echo'))showRegion(path[1])}})};
const BM2={SI:['من الأعلى إلى الأسفل (عمودي)','Superior to inferior (vertical)'],IS:['من الأسفل إلى الأعلى','Inferior to superior'],LM:['من الجهة الوحشية إلى الإنسية','Lateral to medial'],ML:['من الجهة الإنسية إلى الوحشية','Medial to lateral']};
function beamTxt(ex){if(ex.bt)return ex.bt;const base=BM[ex.beam]||BM2[ex.beam]||[ex.beam,ex.beam];let ar=base[0],en=base[1];
 if(ex.rot){ar+=' · زاوية جانبية '+Math.abs(ex.rot)+'°';en+=' · '+Math.abs(ex.rot)+'° side angle'}
 if(ex.tilt){ar+=' · زاوية '+Math.abs(ex.tilt)+'° '+(ex.tilt<0?'ذيلياً':'رأسياً');en+=' · '+Math.abs(ex.tilt)+'° '+(ex.tilt<0?'caudal':'cephalad')}
 if(ex.tiltF){ar+=' · ميل '+Math.abs(ex.tiltF)+'° '+(ex.tiltF<0?'نحو الخلف':'نحو الأمام');en+=' · '+Math.abs(ex.tiltF)+'° '+(ex.tiltF<0?'posterior':'anterior')+' tilt'}
 return [ar,en]}
const BM={AP:['من الأمام إلى الخلف (AP)','Anterior to posterior (AP)'],PA:['من الخلف إلى الأمام (PA)','Posterior to anterior (PA)'],'R-L':['من اليمين إلى اليسار (جانبي)','Right to left (lateral)'],'L-R':['من اليسار إلى اليمين (جانبي)','Left to right (lateral)']};
const PS={erect:['واقف','Erect'],supine:['مستلقٍ على الظهر','Supine'],prone:['مستلقٍ على البطن','Prone'],'lat-L':['على الجانب الأيسر','Left lateral decubitus'],'lat-R':['على الجانب الأيمن','Right lateral decubitus']};
function dxSec(ex){const e=ex.exp;return sec(['معايير المسح (إرشادية)','Scan parameters (indicative)'],'<table class="kv"><tr><th>'+b('طاقة الأشعة','X-ray energy')+'</th><td>'+b(e.kv[0],e.kv[1])+'</td></tr><tr><th>'+b('زمن المسح','Scan time')+'</th><td>'+b(e.mas[0],e.mas[1])+'</td></tr><tr><th>'+b('الجرعة الفعالة','Effective dose')+'</th><td>'+b(e.ex[0],e.ex[1])+'</td></tr><tr><th>'+b('وضع المسح','Scan mode')+'</th><td>'+b(e.grid[0],e.grid[1])+'</td></tr><tr><th>'+b('المعايرة','Calibration')+'</th><td>'+b(e.aec[0],e.aec[1])+'</td></tr></table><p>'+b('القيم تقريبية وتختلف حسب الجهاز والشركة المصنّعة. اتبع بروتوكول قسمك ومعايير ISCD.','Values are approximate and vary with the scanner and vendor. Follow your department protocol and ISCD standards.')+'</p>')}
function sec(t,body){return '<div class="sec"><h5>'+b(t[0],t[1])+'</h5>'+body+'</div>'}
function ul(a){return '<ul>'+a.map(x=>'<li>'+b(x[0],x[1])+'</li>').join('')+'</ul>'}
function renderDetail(ex){const d=document.getElementById('detail');const ct=ex.type=='ct',mr=ex.type=='mri',us=ex.type=='us',dx=ex.type=='dxa';
 const rows=us?[[['الوضعية','Position'],PS[ex.pose]],[['المسبار','Probe'],ex.exp.probe],[['التردد','Frequency'],ex.exp.mhz],[['العمق','Depth'],ex.exp.depth],[['التحضير','Preparation'],ex.prep]]:mr?[[['الوضعية','Position'],PS[ex.pose]],[['المبدأ','Principle'],['مجال مغناطيسي + موجات راديو (دون إشعاع)','Magnetic field + radio waves (no radiation)']],[['زمن الفحص','Scan time'],ex.exp.grid],[['الملف','Coil'],ex.exp.mas]]:[[['الوضعية','Position'],PS[ex.pose]],[['اتجاه الشعاع','Beam'],ct?['دوّار 360°','Rotating 360°']:beamTxt(ex)],[['المسافة SID','SID'],ct?['حسب الجهاز','Per scanner']:[Math.round(ex.sid*100)+' سم',Math.round(ex.sid*100)+' cm']],[['الكاسيت','Detector'],ct?['—','—']:[Math.round(ex.det[0]*100)+'×'+Math.round(ex.det[1]*100)+' سم',Math.round(ex.det[0]*100)+'×'+Math.round(ex.det[1]*100)+' cm']]];
 if(dx){rows.length=0;rows.push([['الوضعية','Position'],PS[ex.pose]],[['اتجاه الشعاع','Beam'],beamTxt(ex)],[['منطقة المسح','Scan area'],ex.dxa&&ex.dxa.area?[Math.round(ex.dxa.area[0]*100)+'×'+Math.round(ex.dxa.area[1]*100)+' سم',Math.round(ex.dxa.area[0]*100)+'×'+Math.round(ex.dxa.area[1]*100)+' cm']:['—','—']],[['زمن المسح','Scan time'],ex.exp.mas],[['الجرعة الفعالة','Effective dose'],ex.exp.ex])}
 if(ex.exp&&ex.exp.arm)rows.push([['زاوية الذراع (C-arm)','C-arm angle'],ex.exp.arm]);if(ex.exp&&ex.exp.comp)rows.push([['الضغط','Compression'],ex.exp.comp]);if(ex.exp&&ex.exp.tf)rows.push([['الهدف / الفلتر','Target / filter'],ex.exp.tf]);
 d.innerHTML=(ex.female?'<div class="sidesw bsw"><span>'+b('حجم الثدي','Breast size')+':</span>'+['S','M','L'].map(k=>'<button data-b="'+k+'" class="'+(bSize==k?'on':'')+'">'+b({S:'صغير',M:'متوسط',L:'كبير'}[k],{S:'Small',M:'Medium',L:'Large'}[k])+'</button>').join('')+'</div>':'')+(ex.limb?'<div class="sidesw"><span>'+b('الجهة','Side')+':</span><button data-s="R" class="'+(limbSide=='R'?'on':'')+'">'+b('يمين','Right')+'</button><button data-s="L" class="'+(limbSide=='L'?'on':'')+'">'+b('يسار','Left')+'</button></div>':'')+'<h4>'+b(ex.name[0],ex.name[1])+'</h4><table class="kv">'+rows.map(r=>'<tr><th>'+b(r[0][0],r[0][1])+'</th><td>'+b(r[1][0],r[1][1])+'</td></tr>').join('')+'</table>'
 +sec(['خطوات التصوير','Imaging steps'],'<ol>'+ex.steps.map(x=>'<li>'+b(x[0],x[1])+'</li>').join('')+'</ol>')+sec(us?['النافذة الصوتية ومسار الحزمة','Acoustic window and beam path']:mr?['المجال والتعرض','Field and exposure']:['مسار الشعاع: الدخول والخروج','Beam path: entry and exit'],'<p>'+b(ex.inout[0],ex.inout[1])+'</p>')
 +(us?sec(['إعدادات الجهاز (إرشادية)','Machine settings (indicative)'],'<table class="kv"><tr><th>'+b('البرنامج المسبق','Preset')+'</th><td>'+b(ex.exp.preset[0],ex.exp.preset[1])+'</td></tr><tr><th>'+b('الدوبلر','Doppler')+'</th><td>'+b(ex.exp.doppler[0],ex.exp.doppler[1])+'</td></tr></table><p>'+b('القيم تقريبية وتختلف حسب الجهاز والمسبار وحجم المريض. اتبع بروتوكول قسمك.','Values are approximate and vary with the machine, probe and patient size. Follow your department protocol.')+'</p>'):mr?sec(['معايير البروتوكول (إرشادية)','Protocol parameters (indicative)'],'<table class="kv"><tr><th>'+b('شدة المجال','Field strength')+'</th><td>'+b(ex.exp.kv[0],ex.exp.kv[1])+'</td></tr><tr><th>'+b('التسلسلات','Sequences')+'</th><td>'+b(ex.exp.ex[0],ex.exp.ex[1])+'</td></tr><tr><th>'+b('الصبغة','Contrast')+'</th><td>'+b(ex.exp.aec[0],ex.exp.aec[1])+'</td></tr></table><p>'+b('القيم تقريبية وتختلف حسب الجهاز والشركة المصنّعة. اتبع بروتوكول قسمك.','Values are approximate and vary with scanner and vendor. Follow your department protocol.')+'</p>'):(dx?dxSec(ex):sec(['معايير التعريض (إرشادية)','Exposure factors (indicative)'],'<table class="kv"><tr><th>kVp</th><td>'+b(ex.exp.kv[0],ex.exp.kv[1])+'</td></tr><tr><th>mAs / mA</th><td>'+b(ex.exp.mas[0],ex.exp.mas[1])+'</td></tr><tr><th>'+b('مثال','Example')+'</th><td>'+b(ex.exp.ex[0],ex.exp.ex[1])+'</td></tr><tr><th>'+b('الشبكة / AEC','Grid / AEC')+'</th><td>'+b(ex.exp.grid[0]+' · '+ex.exp.aec[0],ex.exp.grid[1]+' · '+ex.exp.aec[1])+'</td></tr></table><p>'+b('القيم تقريبية وتختلف حسب الجهاز والمريض وحجمه. اتبع بروتوكول قسمك ومستويات الجرعة المرجعية المحلية.','Values are approximate and vary with the equipment and patient size. Follow your department protocol and local reference dose levels.')+'</p>'))
 )+((dx||ex.type=='fluoro')&&ex.prep?sec(['التحضير قبل الفحص','Preparation'],ul(ex.prep)):'')+(ex.contrast?sec(['مادة التباين','Contrast agent'],ul(ex.contrast)):'')+(ex.phases?sec(['مراحل الفحص والصور المطلوبة','Examination phases and required images'],ul(ex.phases)):'')+(ex.risks?sec(['المحاذير والمضاعفات','Contraindications and complications'],ul(ex.risks)):'')
 +sec(['الاستطباب','Indications'],'<p>'+b(ex.ind[0],ex.ind[1])+'</p>')+sec(['وضعية المريض','Patient position'],'<p>'+b(ex.pos[0],ex.pos[1])+'</p>')+sec(us?['وضع المسبار وطريقة المسح','Probe placement and technique']:mr?['التمركز','Centring']:['الشعاع المركزي','Central ray'],'<p>'+b(ex.crt[0],ex.crt[1])+'</p>')+sec(['التنفس','Breathing'],'<p>'+b(ex.br[0],ex.br[1])+'</p>')
 +(us&&ex.norm?sec(['المظهر الطبيعي والقياسات','Normal appearance and measurements'],ul(ex.norm)):'')+sec(us?['معايير الصورة الجيدة','Good image criteria']:['معايير قبول الصورة','Image acceptance criteria'],ul(ex.crit))+sec(us?['الأخطاء والمظاهر الكاذبة (Artifacts)','Common errors and artifacts']:['الأخطاء الشائعة','Common errors'],ul(ex.err))+(ex.report?sec(['التحليل والتقرير','Analysis and reporting'],ul(ex.report)):'')+sec(['نصائح','Tips'],'<p>'+b(ex.tips[0],ex.tips[1])+(ex.hideArms?' '+b('(الذراعان مخفيتان لوضوح المسار، وعادةً ترفعان عن مجال الشعاع.)','(Arms are hidden for clarity; they are normally raised out of the beam.)'):'')+'</p>')}
document.getElementById('detail').addEventListener('click',e=>{const bb=e.target.closest('.bsw button');if(bb&&cur){bSize=bb.dataset.b;chooseExam(cur.id);return}const bt=e.target.closest('.sidesw:not(.bsw) button');if(bt&&cur&&cur.limb){limbSide=bt.dataset.s;chooseExam(cur.id)}});
async function chooseExam(id){const ex=EXAMS.find(x=>x.id==id);if(!ex)return;cur=ex;renderList();renderDetail(ex);await showExam(ex)}
function resetScene(){clearEq();cur=null;femShape(false);femBreasts(null);femPelvis(null);meshes.forEach(m=>{if(!m.userData.skip)m.visible=true});renderList();document.getElementById('detail').innerHTML='';bodyMeshes().forEach(m=>{m.material=m.userData.base;m.visible=true});anim={t0:performance.now(),dur:900,from:{q:patient.quaternion.clone(),p:patient.position.clone()},to:{q:new THREE.Quaternion(),p:V(0,0,0)},done:false,ex:null};camAnim={t0:performance.now(),from:cam.position.clone(),ft:ctl.target.clone(),to:V(2.6,1.2,2.4),tt:V(0,.9,0)}}
document.getElementById('reset').onclick=resetScene;
// loop
const ease=k=>k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2;
function frame(t){requestAnimationFrame(frame);
 if(anim&&!anim.done){dirty=true;const k=Math.min(1,(t-anim.t0)/anim.dur),e=ease(k);patient.quaternion.slerpQuaternions(anim.from.q,anim.to.q,e);patient.position.lerpVectors(anim.from.p,anim.to.p,e);if(k>=1){anim.done=true;patient.quaternion.copy(anim.to.q);patient.position.copy(anim.to.p);patient.updateMatrixWorld(true);if(anim.ex)build(anim.ex)}}
 if(camAnim){dirty=true;const k=Math.min(1,(t-camAnim.t0)/1300),e=ease(k);cam.position.lerpVectors(camAnim.from,camAnim.to,e);ctl.target.lerpVectors(camAnim.ft,camAnim.tt,e);if(k>=1)camAnim=null}
 let fd=false;if(eqMats.length&&!fdone){const f=Math.min(1,(t-fade)/600);eqMats.forEach(m=>m.opacity=m.userData.op*f);fd=true;if(f>=1)fdone=true}
 updCT(t);updUS(t);updFL(t);const mv=ctl.update(),cont=mv||dirty||ctState||usState||flState||camAnim||(anim&&!anim.done)||fd;if(!cont)return;dirty=false;window.__renders++;R.render(scene,cam);
 const w=stage.clientWidth,h=stage.clientHeight;labels.forEach(l=>{const p=l.pos.clone().project(cam);const vis=p.z<1&&Math.abs(p.x)<1.1&&Math.abs(p.y)<1.1;l.el.style.display=vis?'block':'none';l.el.style.left=((p.x+1)/2*w)+'px';l.el.style.top=((1-p.y)/2*h)+'px'})}
requestAnimationFrame(frame);
Promise.all([fetch('names.json').then(r=>r.json()),fetch('exams.json?v=17').then(r=>r.json()),fetch('catalog.json?v=17').then(r=>r.json())]).then(([n,e,c])=>{NAMES=n;EXAMS=e;CAT=c;IDX=[];indexCat(CAT,[]);renderList();loadLayer('skeleton').then(()=>loadLayer('skin'))});
new MutationObserver(()=>{renderList()}).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});

const touchy=matchMedia('(pointer:coarse)').matches,lk=document.getElementById('lock');
function setLock(on){ctl.enabled=!on;cv.style.touchAction=on?'pan-y':'none';if(lk){lk.classList.toggle('open',!on);lk.innerHTML=on?'<span data-l="ar">حرّك الجسم</span><span data-l="en">Move the body</span>':'<span data-l="ar">تمرير الصفحة</span><span data-l="en">Scroll the page</span>'}dirty=true}
if(touchy){setLock(true);lk.onclick=()=>setLock(!ctl.enabled?false:true)}

window.__pos={chooseExam,state:()=>state,meshes,scene,cam,labels:()=>labels,EXAMS:()=>EXAMS};
