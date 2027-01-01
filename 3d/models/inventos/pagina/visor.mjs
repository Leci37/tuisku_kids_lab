/* The viewer of the inventions, with the light and the lens of ``_2_vista.js``: the owner turns each piece, comes closer,
   plays its movements and says «Vale» or «Cambiar». ``montar.py`` puts the page together and ``mira.py`` takes its pictures.
   It is .mjs so that look.js, which loads every .js of models/, leaves it alone; the page runs it as a plain script. */
{
const K=window.m3d,T=THREE,W=K.taller,$=i=>document.getElementById(i),quiet=matchMedia('(prefers-reduced-motion: reduce)').matches;
const LABEL={wave:'Saludar',walk:'Andar',jump:'Saltar',celebrate:'Celebrar',sleep:'Dormir',dizzy:'Mareo',turn:'Dar una vuelta',tap:'Tocar',appear:'Aparecer',vanish:'Desaparecer'},
MOOD={happy:'Contenta',celebrate:'Estrellas',eating:'Comiendo',asleep:'Dormida',tired:'Cansada',hungry:'Con hambre',dizzy:'Mareada',cuddle:'Mimos'};
const ids=PAGINA.ids.filter(i=>K.defs[i]),R=new T.WebGLRenderer({canvas:$('lienzo'),antialias:false,alpha:false,preserveDrawingBuffer:true,powerPreference:'high-performance'});
const scene=new T.Scene(),cam=new T.PerspectiveCamera(26,1,.5,60),st=K.vista(R,scene,cam);
const DAY={sky:['#a9cdf5','#f4f8ff'],floor:'#e9eefb'};
let m=null,fit=null,stage='',yaw=.45,up=.14,near=1,vy=0,drag=null,seen=true,clock=0,last=0,dirty=true;
const today=(d,s)=>d.today&&PAGINA.svg[d.today.replace('{stage}',s)],first=d=>(d.stages||['adulta'])[0];
function box(o){const b=new T.Box3(),q=new T.Box3();o.updateMatrixWorld(true);o.traverse(c=>{if(!c.isMesh)return;let v=c;while(v){if(!v.visible)return;v=v.parent}if(!c.geometry.boundingBox)c.geometry.computeBoundingBox();b.union(q.copy(c.geometry.boundingBox).applyMatrix4(c.matrixWorld))});const s=b.getSize(new T.Vector3()),c=b.getCenter(new T.Vector3());return{h:s.y,r:Math.max(...[b.max.x,-b.min.x,b.max.z,-b.min.z]),y:c.y,s}}
/* The whole thing in view, whatever the shape of the window: seen from above, how deep it is also takes height. ``at``: a point to look at, to see something close. */
function aim(f,a,e,asp,room=1.35,at){const h=Math.max(f.h*room,at?0:(f.h*Math.cos(e)+f.r*2*Math.sin(Math.abs(e)))*1.1,f.r*2*room/asp),d=h/2/Math.tan(13*Math.PI/180)+f.r*.4,c=at||[0,f.y+(asp<.9?f.h*.04:0),0];cam.aspect=asp;cam.near=Math.max(.05,d-f.r*3-2);cam.far=d+f.r*4+8;cam.updateProjectionMatrix();cam.position.set(c[0]+Math.sin(a)*Math.cos(e)*d,c[1]+Math.sin(e)*d,c[2]+Math.cos(a)*Math.cos(e)*d);cam.lookAt(...c)}
function use(id,o){if(m)m.dispose();m=K.make(id,o);scene.add(m.root);fit=box(m.root);const d=K.defs[id],l={...DAY,...(d.look||{})};st.look({...l,size:Math.max(fit.h,fit.r*1.5)});dirty=true;return m}
const btn=(k,v,t,on)=>`<button type="button" data-${k}="${v}" aria-pressed="${!!on}">${t}</button>`;
function show(id,play){const d=K.defs[id],l=d.look||{};if(!d.stages||!d.stages.includes(stage))stage=first(d);use(id,{stage});const mv=m.moves;near=1;yaw=l.yaw===undefined?.45:l.yaw;up=l.up===undefined?.16:l.up;
  $('movs').style.visibility=$('caras').style.visibility='';$('nombre').textContent=d.name||id;$('escena').style.setProperty('--tx',l.night?'#fff':'');
  $('movs').innerHTML=mv.map(n=>btn('mov',n,(d.moves[n]&&d.moves[n].label)||LABEL[n]||n)).join('');const moods=d.kind==='scene'?[]:m.moods;$('caras').hidden=!moods.length;$('caras').innerHTML=moods.map(n=>btn('cara',n,MOOD[n]||n,n==='happy')).join('');
  $('etapa').hidden=!d.stages;$('etapa').innerHTML=(d.stages||[]).map(s=>`<option value="${s}"${s===stage?' selected':''}>${s}</option>`).join('');
  const h=today(d,stage);$('hoy').hidden=!h;if(h)$('hoy').firstElementChild.src=h;if(play&&mv.length&&!l.still)m.play(mv[0])}
/* A slow phone takes seconds to make a piece: its picture is there at once, and the piece takes its place. */
const FOTOS=PAGINA.fotos||{};let turn=0;
function wait(id){const p=FOTOS[id];$('nombre').textContent=K.defs[id].name||id;$('espera').style.backgroundImage=p?`url(${p})`:'';$('espera').hidden=false;$('hoy').hidden=true;$('movs').style.visibility=$('caras').style.visibility='hidden';mine(id)}
function see(id,then){const n=++turn;wait(id);setTimeout(()=>{if(n!==turn)return;show(id,true);requestAnimationFrame(()=>requestAnimationFrame(()=>{if(n===turn)$('espera').hidden=true;if(then)then()}))},60)}
/* A slow phone gets fewer points and no shadow in the corners, before it stutters. */
let slow=0,count=0,ratio=Math.min(devicePixelRatio||1,2);
function pace(ms){if(ms>200)return;slow+=ms;if(++count<40)return;const mean=slow/count;slow=count=0;if(mean>30&&st.level<4){st.level++;ratio=Math.max(.75,Math.min(ratio,[2,1.5,1.25,1,.75][st.level]))}}
function frame(ms){requestAnimationFrame(frame);const dt=ms-last;last=ms;if(!seen||document.hidden||!m)return;pace(dt);if(!quiet||m.now)clock+=Math.min(.05,dt/1000);else if(!dirty&&!drag)return;dirty=false;if(drag)vy*=.6;else{vy*=.92;yaw+=vy}m.tick(clock);const e=$('escena'),l=K.defs[m.id].look||{};aim(fit,yaw,up,e.clientWidth/e.clientHeight,(l.room||1.62)/near);st.render(e.clientWidth,e.clientHeight,ratio)}
/* One picture: ``s`` = {id, stage, view, up, room, at, move, k, mood, t}. */
function shot(s,w,h=w,px=1){use(s.id,{stage:s.stage||first(K.defs[s.id])});const l=K.defs[s.id].look||{};if(s.mood)m.setMood(s.mood);m.tick(s.t===undefined?.4:s.t);if(s.move){m.play(s.move);m.tick(1);const q=K.defs[s.id].moves[s.move]||K.MOVES[s.move];m.tick(1+q.dur*s.k)}aim(fit,s.view===undefined?(l.yaw===undefined?.45:l.yaw):s.view,s.up===undefined?(l.up===undefined?.16:l.up):s.up,w/h,s.room||(l.room||1.62)*.86,s.at);st.render(w,h,px);return $('lienzo')}
async function sheet(list,w,h,cols){const c=document.createElement('canvas'),rows=Math.ceil(list.length/cols);c.width=w*cols;c.height=(h+16)*rows;const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.font='12px sans-serif';for(let i=0;i<list.length;i++){const X=i%cols*w,Y=Math.floor(i/cols)*(h+16);x.fillStyle='#222';x.fillText(list[i].label||'',X+4,Y+12);x.drawImage(shot(list[i],w,h),X,Y+16)}dirty=true;show(ids[0]);return c.toDataURL('image/png')}
/* One picture of a film, for filma.py: the pieces that keep something from one picture to the next (a cable, what passes from one pose
   to another) need them in order, from ``n`` = 0. ``after``: the gesture where it comes from. */
function film(s,n,t,w,h){const l=K.defs[s.id].look||{},q=K.defs[s.id].moves[s.move];if(!n){use(s.id,{stage:s.stage||first(K.defs[s.id])});for(let i=0;i<60;i++)m.tick(i/30);if(s.after){m.play(s.after);for(let i=0;i<60;i++)m.tick(2+i/30*K.defs[s.id].moves[s.after].dur/1.5)}film.from=s.after?2+2*K.defs[s.id].moves[s.after].dur/1.5:2;if(s.way!==undefined)m.rig[s.way[0]]=s.way[1];m.play(s.move);m.tick(film.from);if(!s.after&&!s.flow)m.tick(film.from+q.dur/2)}m.tick(film.from+t);aim(fit,s.view===undefined?(l.yaw===undefined?.45:l.yaw):s.view,s.up===undefined?(l.up===undefined?.16:l.up):s.up,w/h,s.room||(l.room||1.62)*.86,s.at);st.render(w,h,2);return $('lienzo').toDataURL('image/jpeg',.96)}
window.visor={first:false,sheet,shot,film,ids,st,dur:(i,n)=>K.defs[i].moves[n].dur,stats:(id,s)=>{const t=performance.now(),q=K.make(id,{stage:s||first(K.defs[id])}),a=q.stats();q.dispose();return{...a,ms:Math.round(performance.now()-t)}}};
/* What the owner says. ``base``: what the database holds; ``owed``: only what was touched here and is not in it yet, and it
   stays in the browser until the database answers. What is seen is always the first with the second on top: so no mark is
   lost if the connection fails, and nothing that another device marked later is undone. */
const KEY='m3d-'+PAGINA.group,OWED=KEY+'-owed',DOC='decisiones/'+PAGINA.group;let say={votos:{},nota:''},base={votos:{},nota:''},owed={votos:{}},db=null,ready=false,timer=0;
const owes=()=>'nota' in owed||Object.keys(owed.votos).length>0;
const both=()=>{const o={votos:{...base.votos},nota:'nota' in owed?owed.nota:base.nota};for(const i in owed.votos)if(owed.votos[i])o.votos[i]=owed.votos[i];else delete o.votos[i];return o};
const keep=()=>{try{localStorage.setItem(KEY,JSON.stringify(say));if(owes())localStorage.setItem(OWED,JSON.stringify(owed));else localStorage.removeItem(OWED)}catch(e){}};
const clean=x=>{const o={votos:{},nota:''};for(const i of ids){const v=x?.votos?.[i];if(v==='vale'||v==='cambiar')o.votos[i]=v}if(typeof x?.nota==='string')o.nota=x.nota.slice(0,3000);return o};
/* The piece that is being looked at has its own buttons beside it: to mark each one, nobody goes down the whole list again. */
let big='';const mine=id=>{big=id;$('si').setAttribute('data-id',id);$('no').setAttribute('data-id',id);paint()};
const paint=()=>{$('que').hidden=say.votos[big]!=='cambiar';document.querySelectorAll('[data-v]').forEach(b=>b.setAttribute('aria-pressed',say.votos[b.dataset.id]===b.dataset.v));if($('nota').value!==say.nota&&document.activeElement!==$('nota'))$('nota').value=say.nota};
function save(){say=both();paint();keep();if(!ready){$('estado').textContent=db===false?'Guardado sólo en este navegador':'Guardando…';return}send()}
/* What is touched while the answer comes stays owed, and its own ``save`` sends it. */
function send(){$('estado').textContent='Guardando…';clearTimeout(timer);timer=setTimeout(async()=>{const sent={...owed,votos:{...owed.votos}},all=both();
  try{await db.doc(DOC).set({...JSON.parse(JSON.stringify(all)),at:new Date().toISOString()});base=all;for(const i in sent.votos)if(owed.votos[i]===sent.votos[i])delete owed.votos[i];if('nota' in sent&&owed.nota===sent.nota)delete owed.nota;keep();if(!owes())$('estado').textContent='Guardado. No hay que enviar nada.'}
  catch(e){$('estado').textContent='Guardado sólo en este navegador'}},500)}
$('todos').innerHTML=PAGINA.groups.map(([t,l])=>`<h3>${t}</h3><div class="g">`+l.filter(i=>K.defs[i]).map(i=>`<div class="c"><button type="button" data-id="${i}" data-ver="1"><img alt="" id="foto-${i}"><span>${K.defs[i].name||i}</span></button><div class="v"><button type="button" data-id="${i}" data-v="vale" aria-pressed="false">Vale</button><button type="button" data-id="${i}" data-v="cambiar" aria-pressed="false">Cambiar</button></div></div>`).join('')+'</div>').join('');
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
  if(d.mov){m.play(d.mov);document.querySelectorAll('[data-mov]').forEach(q=>q.setAttribute('aria-pressed',q===b))}
  else if(d.cara){m.stop().setMood(d.cara);dirty=true;document.querySelectorAll('[data-cara]').forEach(q=>q.setAttribute('aria-pressed',q===b))}
  else if(d.ver){see(d.id);$('escena').scrollIntoView()}
  else if(d.v){owed.votos[d.id]=say.votos[d.id]===d.v?null:d.v;save()}
  else if(b.id==='otra')see(ids[(ids.indexOf(big)+1)%ids.length]);
  else if(b.id==='que'){const n=$('nota'),t=(K.defs[big].name||big)+': ';if(!n.value.includes(t))n.value+=(n.value?'\n':'')+t;n.focus();n.setSelectionRange(n.value.length,n.value.length);n.scrollIntoView({block:'center'})}
  else if(b.id==='mas'){near=Math.min(4,near*1.35);dirty=true}else if(b.id==='menos'){near=Math.max(.8,near/1.35);dirty=true}});
$('etapa').onchange=e=>{stage=e.target.value;show(m.id,true)};$('nota').oninput=e=>{owed.nota=e.target.value.slice(0,3000);save()};
const cv=$('lienzo');cv.onpointerdown=e=>{drag=[e.clientX,e.clientY];cv.setPointerCapture(e.pointerId)};cv.onpointermove=e=>{if(!drag)return;vy=(drag[0]-e.clientX)*.007;yaw+=vy;if(e.pointerType==='mouse')up=Math.max(-.12,Math.min(1.2,up+(e.clientY-drag[1])*.005));drag=[e.clientX,e.clientY];dirty=true};cv.onpointerup=cv.onpointercancel=()=>{drag=null};
cv.onkeydown=e=>{if(/^Arrow(Left|Right)$/.test(e.key)){vy+=e.key==='ArrowLeft'?-.06:.06;dirty=true;e.preventDefault()}else if(e.key==='+')$('mas').click();else if(e.key==='-')$('menos').click()};cv.addEventListener('wheel',e=>{if(!e.ctrlKey)return;e.preventDefault();near=Math.max(.8,Math.min(4,near*Math.exp(-e.deltaY*.01)));dirty=true},{passive:false});
new ResizeObserver(()=>{dirty=true}).observe($('escena'));new IntersectionObserver(e=>seen=e[0].isIntersecting).observe($('escena'));
/* ``old``: marks of the page of before, which did not say what was owed; they are only sent if the database holds nothing. */
let old=null;try{const was=JSON.parse(localStorage.getItem(KEY)),o=JSON.parse(localStorage.getItem(OWED));if(o&&o.votos){for(const i of ids){const v=o.votos[i];if(v===null||v==='vale'||v==='cambiar')owed.votos[i]=v}if(typeof o.nota==='string')owed.nota=o.nota}if(was){base=clean(was);if(!o)old=base}say=both()}catch(e){}paint();
/* A small picture that did not come in the page: the big piece steps aside for a moment and comes back as it was, without making it again. */
function photo(i){const k=[m,fit,stage,yaw,up,near];if(m)scene.remove(m.root);m=null;$('foto-'+i).src=shot({id:i},360).toDataURL('image/webp',.84);m.dispose();[m,fit,stage,yaw,up,near]=k;if(m){scene.add(m.root);st.look({...DAY,...(K.defs[m.id].look||{}),size:Math.max(fit.h,fit.r*1.5)})}dirty=true}
/* The first piece at once; the small pictures that are missing, one by one, so that the page answers from the beginning. */
const start=()=>{if(!ids.length)return;if(PAGINA.still){show(ids[0]);window.visor.ready=true;return}const left=ids.filter(i=>!FOTOS[i]);
  see(ids[0],()=>{window.visor.first=true;(function one(){const i=left.shift();if(!i){window.visor.ready=true;return}photo(i);setTimeout(one,30)})()});requestAnimationFrame(frame)};
for(const i of ids)if(FOTOS[i])$('foto-'+i).src=FOTOS[i];if(ids.length&&!PAGINA.still)wait(ids[0]);
(document.fonts&&document.fonts.load?Promise.race([Promise.all([document.fonts.load('700 20px Ubuntu'),document.fonts.load('500 20px Ubuntu')]),new Promise(r=>setTimeout(r,1500))]):Promise.resolve()).then(start,start);
(async()=>{try{db=window.claude?.use?await window.claude.use('db'):false}catch(e){db=false}if(!db){db=false;return}
  db.doc(DOC).onSnapshot(s=>{if(s.metadata?.fromCache)return;const first=!ready;ready=true;if(s.exists)base=clean(s.data());else if(first&&old&&!owes()){Object.assign(owed.votos,old.votos);if(old.nota)owed.nota=old.nota}
    say=both();paint();keep();if(first&&owes())send()},()=>{db=false;ready=false;if(owes())$('estado').textContent='Guardado sólo en este navegador'})})();
}
