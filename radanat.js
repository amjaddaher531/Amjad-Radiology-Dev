(function(){
var MODS=[['xray','الأشعة السينية','X-ray'],['ct','التصوير المقطعي CT','CT'],['mri','الرنين المغناطيسي MRI','MRI'],['us','الإيكو والسونار','Ultrasound'],['fluoro','التنظير الشعاعي','Fluoroscopy'],['mammo','الماموغرافي','Mammography']];
var XV=[['ap','أمامية خلفية AP','AP'],['pa','خلفية أمامية PA','PA'],['lat','جانبية','Lateral'],['obl','مائلة','Oblique'],['oth','وضعيات خاصة','Special views']];
var VIEWS={xray:XV,fluoro:XV,ct:[['ax','محوري Axial','Axial'],['cor','إكليلي Coronal','Coronal'],['sag','سهمي Sagittal','Sagittal'],['3d','ثلاثي الأبعاد 3D','3D / VR']],mri:[['ax','محوري Axial','Axial'],['cor','إكليلي Coronal','Coronal'],['sag','سهمي Sagittal','Sagittal'],['oth','مستويات أخرى','Other']],us:[['lon','طولي Longitudinal','Longitudinal'],['trn','مستعرض Transverse','Transverse'],['dop','دوبلر Doppler','Doppler'],['oth','أخرى','Other']],mammo:[['cc','علوية سفلية CC','CC'],['mlo','مائلة جانبية MLO','MLO'],['ml','جانبية ML','ML'],['oth','وضعيات خاصة','Special views']]};
function vname(m,v){var a=(VIEWS[m]||[]).filter(function(x){return x[0]==v})[0];return a?b(a[1],a[2]):''}
var $=function(i){return document.getElementById(i)},lang=function(){return document.documentElement.lang};
var ORG=null,ITEMS=[],sys=null,org=null,mod='xray',vw='',EDIT=/[?&]edit=1/.test(location.search);
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
Promise.all([fetch('organs.json').then(function(r){return r.json()}),fetch('radanat.json').then(function(r){return r.json()})]).then(function(a){
 ORG=a[0].systems;ITEMS=a[1].items||[];var p=new URLSearchParams(location.search),o=p.get('organ'),m=p.get('mod');
 if(m)mod=m;vw=p.get('view')||'';ORG.forEach(function(s){s.organs.forEach(function(g){if(g.id==o){sys=s.id;org=g.id}})});
 if(!sys){sys=ORG[0].id;org=ORG[0].organs[0].id}draw()});
function cnt(o,m,v){return ITEMS.filter(function(x){return(!o||x.organ==o)&&(!m||x.mod==m)&&(!v||(x.view||'oth')==v)}).length}
function draw(){
 $('sys').innerHTML=ORG.map(function(s){var n=s.organs.reduce(function(t,g){return t+cnt(g.id)},0);return '<button data-s="'+s.id+'" class="'+(s.id==sys?'on':'')+(n?'':' z')+'">'+b(s.name[0],s.name[1])+'<small>'+n+'</small></button>'}).join('');
 var S=ORG.filter(function(s){return s.id==sys})[0];
 $('org').innerHTML=S.organs.map(function(g){var n=cnt(g.id);return '<button data-o="'+g.id+'" class="'+(g.id==org?'on':'')+(n?'':' z')+'">'+b(g.name[0],g.name[1])+'<small>'+n+'</small></button>'}).join('');
 $('mod').innerHTML=MODS.map(function(m){var n=cnt(org,m[0]);return '<button data-m="'+m[0]+'" class="'+(m[0]==mod?'on':'')+(n?'':' z')+'">'+b(m[1],m[2])+'<small>'+n+'</small></button>'}).join('');
 var VV=VIEWS[mod]||[];if(!VV.some(function(x){return x[0]==vw}))vw='';
 $('vws').innerHTML='<button data-v="" class="'+(vw==''?'on':'')+'">'+b('الكل','All')+'<small>'+cnt(org,mod)+'</small></button>'+VV.map(function(v){var n=cnt(org,mod,v[0]);return '<button data-v="'+v[0]+'" class="'+(v[0]==vw?'on':'')+(n?'':' z')+'">'+b(v[1],v[2])+'<small>'+n+'</small></button>'}).join('');
 var L=ITEMS.filter(function(x){return x.organ==org&&x.mod==mod&&(!vw||(x.view||'oth')==vw)});
 $('gal').innerHTML=L.length?'<div class="gal">'+L.map(function(x,i){return '<button class="th" data-i="'+ITEMS.indexOf(x)+'"><img loading="lazy" src="'+esc(x.src)+'" alt=""><div><small class="vb">'+vname(x.mod,x.view||'oth')+(x.seq?' · '+esc(x.seq):'')+'</small><br>'+b(esc(x.title[0]),esc(x.title[1]))+'</div></button>'}).join('')+'</div>':'<div class="empty">'+b('لا توجد صور لهذا العضو في هذه الوسيلة بعد. ستُضاف قريباً.','No images for this organ and modality yet. Coming soon.')+'</div>';
 if(EDIT){edit();if(window.__fillDL)window.__fillDL();var ev=$('ev');if(ev)ev.innerHTML=(VIEWS[mod]||[]).map(function(v){return '<option value="'+v[0]+'">'+v[1]+'</option>'}).join('')}}
$('sys').onclick=function(e){var t=e.target.closest('button');if(!t)return;sys=t.dataset.s;org=ORG.filter(function(s){return s.id==sys})[0].organs[0].id;draw()};
$('org').onclick=function(e){var t=e.target.closest('button');if(t){org=t.dataset.o;draw()}};
$('mod').onclick=function(e){var t=e.target.closest('button');if(t){mod=t.dataset.m;vw='';draw()}};
$('vws').onclick=function(e){var t=e.target.closest('button');if(t){vw=t.dataset.v;draw()}};
$('gal').onclick=function(e){var t=e.target.closest('.th');if(t)view(ITEMS[+t.dataset.i])};
// viewer
function view(x){
 var P=x.pins||[];$('vin').innerHTML='<div class="vbar"><button id="vc">✕</button><button id="vt">'+b('إخفاء الأسماء','Hide labels')+'</button></div><div class="im" id="im"><img src="'+esc(x.src)+'" alt="">'+P.map(function(p,i){return '<button class="pin" data-k="'+i+'" style="left:'+p.x*100+'%;top:'+p.y*100+'%">'+(i+1)+'</button>'}).join('')+'</div>'
 +'<div class="txt"><div class="vi" style="margin:10px 0 0"><b>'+vname(x.mod,x.view||'oth')+'</b>'+(x.seq?' · '+esc(x.seq):'')+'</div><div class="pl">'+P.map(function(p,i){return '<button data-k="'+i+'">'+(i+1)+' · '+esc(lang()=='ar'&&p.n[0]?p.n[0]:p.n[1])+'</button>'}).join('')+'</div><div class="vi" id="vi"></div>'
 +'<div class="cr">'+b('المصدر','Source')+': '+(x.url?'<a href="'+esc(x.url)+'" target="_blank" rel="noopener">':'')+esc(x.credit||'')+(x.url?'</a>':'')+' · '+esc(x.license||'')+'</div></div>';
 $('vw').classList.add('on');document.body.style.overflow='hidden';
 function pk(k){var p=P[k];if(!p)return;document.querySelectorAll('#vin .pin,#vin .pl button').forEach(function(e){e.classList.toggle('on',+e.dataset.k==k)});$('vi').innerHTML='<div class="ar">'+esc(p.n[0])+'</div><div class="en">'+esc(p.n[1])+'</div><div class="la">'+esc(p.n[2]||'')+'</div>'}
 $('vin').onclick=function(e){var t=e.target.closest('[data-k]');if(t)pk(+t.dataset.k)};
 $('vc').onclick=close;$('vt').onclick=function(){$('im').classList.toggle('hid')}}
function close(){$('vw').classList.remove('on');document.body.style.overflow=''}
addEventListener('keydown',function(e){if(e.key=='Escape')close()});$('vw').onclick=function(e){if(e.target==this)close()};
// edit mode: ?edit=1
function edit(){var E=$('ed');if(E.dataset.b)return;E.dataset.b=1;E.classList.add('on');var pins=[],url='';
 E.innerHTML='<h3>إضافة صورة (وضع التحرير)</h3><p class="note">اختر صورة من جهازك، اضغط عليها لوضع الدبابيس، اكتب الأسماء، ثم انسخ الـJSON وألصقه داخل items في radanat.json وارفع الصورة إلى مجلد radanat/.</p><input type="file" id="ef" accept="image/*"><div class="im" id="eim" style="margin-top:8px"></div><div id="ep"></div><select id="ev">'+(VIEWS[mod]||[]).map(function(v){return '<option value="'+v[0]+'">'+v[1]+'</option>'}).join('')+'</select><input id="eq" placeholder="التسلسل (MRI): T1 / T2 / FLAIR" dir="ltr"><input id="et1" placeholder="عنوان عربي"><input id="et2" placeholder="English title" dir="ltr"><input id="ec" placeholder="المصدر / المؤلف (Credit)" dir="ltr"><input id="el" placeholder="الرخصة (CC BY-SA 4.0 / CC0 / Public domain)" dir="ltr"><input id="eu" placeholder="رابط الصفحة الأصلية" dir="ltr"><button class="btn" id="eo">نسخ JSON</button><pre id="eout"></pre>';
 var fn='',NMAP={};
 Promise.all([fetch('names.json').then(function(r){return r.json()}),fetch('organ3d.json').then(function(r){return r.json()})]).then(function(a){var NAMES=a[0],SP=a[1].organs;window.__fillDL=function(){var sp=SP[org],H=[];NMAP={};Object.keys(NAMES).forEach(function(k){var v=NAMES[k],ok=true;if(sp){ok=false;if(sp.rx[v[4]]){var r=new RegExp(sp.rx[v[4]],'i');ok=r.test(k)||r.test(v[0])}}if(!ok||/\.g$/.test(k))return;var sd=v[3]=='L'?' [L]':v[3]=='R'?' [R]':'',key=v[0]+sd;if(NMAP[key])return;var ar=v[2]||'',en=v[0];if(v[3]=='L'){ar+=ar?' (يسار)':'';en+=' (left)'}if(v[3]=='R'){ar+=ar?' (يمين)':'';en+=' (right)'}NMAP[key]=[ar,en,v[1]||''];H.push('<option value="'+key.replace(/"/g,'&quot;')+'" label="'+(v[2]||'').replace(/"/g,'')+'">')});var dl=document.getElementById('dl');if(!dl){dl=document.createElement('datalist');dl.id='dl';document.body.appendChild(dl)}dl.innerHTML=H.join('')};window.__fillDL()});
 $('ef').onchange=function(){var f=this.files[0];if(!f)return;fn=f.name;pins=[];$('eim').innerHTML='<img src="'+URL.createObjectURL(f)+'" style="max-width:100%;max-height:70vh;border-radius:10px;cursor:crosshair">';rp()};
 $('eim').onclick=function(e){var im=e.target.closest('img');if(!im)return;var r=im.getBoundingClientRect();pins.push({x:+((e.clientX-r.left)/r.width).toFixed(3),y:+((e.clientY-r.top)/r.height).toFixed(3),n:['','','']});rp()};
 function rp(){var im=$('eim').querySelector('img');$('eim').querySelectorAll('.pin').forEach(function(p){p.remove()});pins.forEach(function(p,i){var d=document.createElement('div');d.className='pin';d.style.left=p.x*100+'%';d.style.top=p.y*100+'%';d.textContent=i+1;$('eim').appendChild(d)});
  $('ep').innerHTML=pins.map(function(p,i){return '<div class="prow"><b>'+(i+1)+'</b><input data-f="'+i+'" list="dl" placeholder="ابحث عن البنية…" dir="ltr"><input data-i="'+i+'" data-j="0" placeholder="عربي" value="'+esc(p.n[0])+'"><input data-i="'+i+'" data-j="1" placeholder="English" dir="ltr" value="'+esc(p.n[1])+'"><input data-i="'+i+'" data-j="2" placeholder="Latin" dir="ltr" value="'+esc(p.n[2])+'"></div>'}).join('')}
 $('ep').oninput=function(e){var t=e.target;if(t.dataset.f!=null){var h=NMAP[t.value];if(h){pins[+t.dataset.f].n=h.slice();var r=t.parentNode.querySelectorAll('input[data-j]');for(var k=0;k<3;k++)r[k].value=h[k]}return}pins[+t.dataset.i].n[+t.dataset.j]=t.value};
 $('eo').onclick=function(){var o={organ:org,mod:mod,view:$('ev').value,seq:$('eq').value||undefined,src:'radanat/'+fn,title:[$('et1').value,$('et2').value],credit:$('ec').value,license:$('el').value,url:$('eu').value,pins:pins},s=JSON.stringify(o,null,1);$('eout').textContent=s;try{navigator.clipboard.writeText(s)}catch(e){}}}
})();
