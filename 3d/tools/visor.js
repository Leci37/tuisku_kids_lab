/* The viewer of a group of m3d models: the owner turns them, makes them wave and says «Vale» or «Cambiar».
   ``pagina.py`` puts it together; ``visor.sheet`` draws the contact sheet that ``ver.py`` saves. */
{
const K=window.m3d,T=THREE,$=i=>document.getElementById(i),quiet=matchMedia('(prefers-reduced-motion: reduce)').matches;
const LABEL={wave:'Saludar',smile:'Sonreír',hop:'Botar',wiggle:'Bailar',walk:'Andar',jump:'Saltar',celebrate:'Celebrar',eat:'Comer',sleep:'Dormir',dizzy:'Mareo',hit:'Recibir golpe',attack:'Atacar',defeated:'Caer vencido',turn:'Dar una vuelta',tap:'Tocar',appear:'Aparecer',vanish:'Desaparecer'},
MOOD={happy:'Contenta',celebrate:'Estrellas',eating:'Comiendo',asleep:'Dormida',tired:'Cansada',hungry:'Con hambre',dizzy:'Mareada',cuddle:'Mimos'},STAGE={cria:'Cría',joven:'Joven',adulta:'Adulta',legendaria:'Legendaria'};
const ids=PAGINA.ids.filter(i=>K.defs[i]),R=new T.WebGLRenderer({canvas:$('lienzo'),antialias:true,alpha:true,preserveDrawingBuffer:true});R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;
const scene=new T.Scene(),cam=new T.PerspectiveCamera(26,1,.1,80),floor=new T.Mesh(new T.CircleGeometry(4,48),new T.ShadowMaterial({opacity:.2}));K.lights(scene);floor.rotation.x=-Math.PI/2;floor.receiveShadow=true;scene.add(floor);
let m=null,fit=null,opt={stage:'',paint:'normal',eyes:PAGINA.eyes!==false},yaw=.45,vy=0,drag=null,seen=true,clock=0,last=0,dirty=true;
const today=(d,st)=>d.today&&PAGINA.svg[d.today.replace('{stage}',st)];
function box(o){const b=new T.Box3(),q=new T.Box3();o.updateMatrixWorld(true);o.traverse(c=>{if(!c.isMesh)return;let v=c;while(v){if(!v.visible)return;v=v.parent}c.geometry.computeBoundingBox();b.union(q.copy(c.geometry.boundingBox).applyMatrix4(c.matrixWorld))});const s=b.getSize(new T.Vector3()),c=b.getCenter(new T.Vector3());return{h:Math.max(s.y,...[b.max.x,-b.min.x,b.max.z,-b.min.z].map(v=>v*1.9),.2),y:c.y}}
function aim(f,a,up,asp,room=1.5){const h=f.h*room/Math.min(1,asp),d=h/2/Math.tan(13*Math.PI/180);cam.aspect=asp;cam.updateProjectionMatrix();cam.position.set(Math.sin(a)*Math.cos(up)*d,f.y+Math.sin(up)*d,Math.cos(a)*Math.cos(up)*d);cam.lookAt(0,f.y,0)}
function use(id,o){if(m)m.dispose();m=K.make(id,o);scene.add(m.root);fit=box(m.root);dirty=true;return m}
const btn=(k,v,t,on)=>`<button type="button" data-${k}="${v}" aria-pressed="${!!on}">${t}</button>`;
function show(id,play){const d=K.defs[id];if(d.stages&&!d.stages.includes(opt.stage))opt.stage=d.stages[0];use(id,opt);const mv=m.moves;
  $('movs').innerHTML='<b>'+(d.name||id)+'</b>'+mv.map(n=>btn('mov',n,(d.moves[n]&&d.moves[n].label)||LABEL[n]||n)).join('');$('caras').hidden=!m.moods.length;$('caras').innerHTML=m.moods.map(n=>btn('cara',n,MOOD[n]||n,n==='happy')).join('');
  $('etapa').hidden=!d.stages;$('etapa').innerHTML=(d.stages||[]).map(s=>`<option value="${s}"${s===opt.stage?' selected':''}>${STAGE[s]||s}</option>`).join('');$('arco').hidden=d.kind!=='pet';$('ojos').hidden=!['thing','icon'].includes(d.kind);
  const h=today(d,opt.stage);$('hoy').hidden=!h;if(h)$('hoy').firstElementChild.src=h;if(play&&mv.length)m.play(mv[0]);if(!quiet&&m.lively)m.lively()}
/* As many points as the screen shows, and twice as many on a computer that has one per point; never more than seven million. */
const crisp=e=>{const d=devicePixelRatio||1;return Math.min(d<1.5?d*2:Math.min(2.5,d),Math.sqrt(7e6/Math.max(1,e.clientWidth*e.clientHeight)))};
function size(){const e=$('escena');R.setPixelRatio(crisp(e));R.setSize(e.clientWidth,e.clientHeight,false);dirty=true}
function frame(ms){requestAnimationFrame(frame);const dt=Math.min(.05,(ms-last)/1000);last=ms;if(!seen||document.hidden||!m)return;if(!quiet||m.now)clock+=dt;else if(!dirty&&drag===null)return;dirty=false;if(drag===null){yaw+=vy;vy*=.9}else vy*=.6;m.tick(clock);draw()}
function draw(){const e=$('escena');aim(fit,yaw,.14,e.clientWidth/e.clientHeight,1.75);R.render(scene,cam)}
/* One picture of a model: ``s`` = {id, stage, paint, view, up, move, k, mood}. */
function shot(s,px){use(s.id,{stage:s.stage||(K.defs[s.id].stages||['adulta'])[0],paint:s.paint||'normal',eyes:!!s.eyes});if(s.mood)m.setMood(s.mood);m.tick(.4);if(s.move){m.play(s.move);m.tick(1);const q=(K.defs[s.id].moves[s.move]||K.MOVES[s.move]).dur;m.tick(1+q*s.k)}aim(fit,s.view||0,s.up===undefined?.12:s.up,1,s.move?1.75:1.25);R.setPixelRatio(1);R.setSize(px,px,false);R.render(scene,cam);return $('lienzo')}
async function sheet(rows,px,cols){const c=document.createElement('canvas');c.width=px*cols;c.height=(px+16)*rows.length;const x=c.getContext('2d');x.fillStyle='#dff3ff';x.fillRect(0,0,c.width,c.height);x.font='12px sans-serif';
  for(let j=0;j<rows.length;j++)for(let i=0;i<rows[j].length;i++){const s=rows[j][i],y=j*(px+16);x.fillStyle='#16263a';x.fillText(s.label||'',i*px+4,y+12);if(s.today){const u=today(K.defs[s.id],s.stage||(K.defs[s.id].stages||['adulta'])[0]);if(u){const im=new Image();im.src=u;await im.decode();const k=px*.92/Math.max(im.width,im.height);x.drawImage(im,i*px+(px-im.width*k)/2,y+16+(px-im.height*k)/2,im.width*k,im.height*k)}}else x.drawImage(shot(s,px),i*px,y+16)}size();show(ids[0]);return c.toDataURL('image/png')}
window.visor={sheet,shot,ids,stats:(id,stage)=>K.make(id,{stage:stage||(K.defs[id].stages||['adulta'])[0]}).stats()};
/* what the owner says */
const KEY='m3d-'+PAGINA.group,OWED=KEY+'-owed',DOC='decisiones/'+PAGINA.group;let st={votos:{},nota:''},db=null,ready=false,touched=false,timer=0,edits=0,owe={};
/* What was touched here and is not in the database yet (``owe``: the models, and the note) wins over what comes from there; for all the rest, the database wins. */
const all=()=>{const o={};for(const i in st.votos)o[i]=1;if(st.nota)o.nota=1;return o};
const join=got=>{const o={votos:{...got.votos},nota:owe.nota?st.nota:got.nota};for(const i in owe)if(i!=='nota'){if(st.votos[i])o.votos[i]=st.votos[i];else delete o.votos[i]}return o};
const clean=x=>{const o={votos:{},nota:''};for(const i of ids){const v=x?.votos?.[i];if(v==='vale'||v==='cambiar')o.votos[i]=v}if(typeof x?.nota==='string')o.nota=x.nota.slice(0,3000);return o};
const paint=()=>{document.querySelectorAll('.v button').forEach(b=>b.setAttribute('aria-pressed',st.votos[b.dataset.id]===b.dataset.v));if($('nota').value!==st.nota)$('nota').value=st.nota};
function save(what){touched=true;edits++;if(what)owe[what]=1;paint();try{localStorage.setItem(KEY,JSON.stringify(st));localStorage.setItem(OWED,JSON.stringify(owe))}catch(e){}if(!ready){$('estado').textContent=db===false?'Guardado sólo en este navegador':'Guardando…';return}$('estado').textContent='Guardando…';clearTimeout(timer);timer=setTimeout(async()=>{const mine=edits;try{await db.doc(DOC).set({...JSON.parse(JSON.stringify(st)),at:new Date().toISOString()});if(edits!==mine)return;owe={};try{localStorage.removeItem(OWED)}catch(e){}$('estado').textContent='Guardado'}catch(e){$('estado').textContent='Guardado sólo en este navegador'}},500)}
$('ojos').setAttribute('aria-pressed',opt.eyes);
$('todos').innerHTML=ids.map(i=>`<div class="c"><button type="button" data-id="${i}" data-ver="1"><img alt="" id="foto-${i}"><span>${K.defs[i].name||i}</span></button><div class="v"><button type="button" data-id="${i}" data-v="vale" aria-pressed="false">Vale</button><button type="button" data-id="${i}" data-v="cambiar" aria-pressed="false">Cambiar</button></div></div>`).join('');
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
  if(d.mov){m.play(d.mov);document.querySelectorAll('[data-mov]').forEach(q=>q.setAttribute('aria-pressed',q===b))}
  else if(d.cara){m.stop().setMood(d.cara);dirty=true;document.querySelectorAll('[data-cara]').forEach(q=>q.setAttribute('aria-pressed',q===b))}
  else if(d.ver){show(d.id,true);$('escena').scrollIntoView({behavior:quiet?'auto':'smooth'})}
  else if(d.v){if(st.votos[d.id]===d.v)delete st.votos[d.id];else st.votos[d.id]=d.v;save(d.id)}
  else if(b.id==='arco'){opt.paint=opt.paint==='normal'?'rainbow':'normal';b.setAttribute('aria-pressed',opt.paint!=='normal');show(m.id)}
  else if(b.id==='ojos'){opt.eyes=!opt.eyes;b.setAttribute('aria-pressed',opt.eyes);show(m.id)}
  else if(b.id==='linea'){const on=b.getAttribute('aria-pressed')!=='true';b.setAttribute('aria-pressed',on);K.setLine(on);dirty=true}});
$('etapa').onchange=e=>{opt.stage=e.target.value;show(m.id,true)};$('nota').oninput=e=>{st.nota=e.target.value;save('nota')};
const cv=$('lienzo');cv.onpointerdown=e=>{drag=e.clientX;cv.setPointerCapture(e.pointerId)};cv.onpointermove=e=>{if(drag===null)return;vy=(drag-e.clientX)*.008;yaw+=vy;drag=e.clientX;dirty=true};cv.onpointerup=cv.onpointercancel=()=>drag=null;cv.onkeydown=e=>{if(/^Arrow(Left|Right)$/.test(e.key)){vy+=e.key==='ArrowLeft'?-.06:.06;dirty=true;e.preventDefault()}};
new ResizeObserver(size).observe($('escena'));new IntersectionObserver(e=>seen=e[0].isIntersecting).observe($('escena'));
/* what an earlier visit could not send is sent now */
try{st=clean(JSON.parse(localStorage.getItem(KEY)));const o=JSON.parse(localStorage.getItem(OWED));touched=!!o;owe=o===1?all():o||{}}catch(e){}paint();
/* the first model comes out at once; the pictures below are taken one by one, so that a slow phone never freezes */
function photo(i){const keep=m,was=fit,d=K.defs[i];if(keep)scene.remove(keep.root);m=null;$('foto-'+i).src=shot({id:i,stage:d.stages?d.stages[0]:'adulta',view:.4,eyes:opt.eyes},300).toDataURL('image/webp',.85);m.dispose();m=keep;fit=was;if(keep)scene.add(keep.root);size();if(keep)draw()}
const start=()=>{size();if(ids.length)show(ids[0],true);requestAnimationFrame(frame);window.visor.first=true;const left=ids.slice(),next=()=>{if(!left.length){window.visor.ready=true;return}if(drag===null)photo(left.shift());setTimeout(next,drag===null?40:250)};setTimeout(next,120)};
(document.fonts&&document.fonts.load?Promise.race([document.fonts.load('700 20px Ubuntu'),new Promise(r=>setTimeout(r,1500))]):Promise.resolve()).then(start,start);
(async()=>{try{db=window.claude?.use?await window.claude.use('db'):false}catch(e){db=false}if(!db){db=false;return}
  db.doc(DOC).onSnapshot(s=>{if(s.metadata?.fromCache&&!s.exists)return;const got=s.exists?clean(s.data()):null,first=!ready;if(first&&!s.metadata?.fromCache)ready=true;if(first&&touched){if(got)st=join(got);if(ready)save();return}if(first&&ready&&!got&&(st.nota||Object.keys(st.votos).length)){owe=all();save();return}if(got){st=join(got);paint()}},()=>{db=false;ready=false})})();
}
