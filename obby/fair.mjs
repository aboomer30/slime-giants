// مدينة الملاهي: يمشي الطفل بالشارع، ويوقف بدايرة أي لعبة يمين ويسار ويدخلها. القواعد بـplay/fair.mjs، والمباني بـobby/fairland.mjs.
import {T,makeKit,makeView,makeStick} from './kit.mjs';
import {buildFair,SLIMES} from './fairland.mjs';
import {makePaws,rig,aim} from './park.mjs';
import * as Rules from '../play/fair.mjs';
import {Fair,Crowd,Bump,RIDES,SHOP,SPOTS,STAND,BUMP,DROP,DUCK,CANS,TOYS,CARD,HOP,MATS,ACTS,matAt,at,count} from '../play/fair.mjs';
const PI=Math.PI,TAU=PI*2,clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),ar=n=>Number(n).toLocaleString('en'),GLOW=['#ffd23f','#5ef0bf','#ff9ecb','#8fe3ff'],RAIN=['#ff5d73','#ff9f45','#ffe14d','#5fe08a','#58b8ff','#a678ff'],PARTY=['#ffd23f','#ff9ecb','#5ef0bf','#8fe3ff','#ffffff'];
// قطار جاهز للي ما بنى قطاره بعد، وللربع حسب الغرفة.
const RINGS=['a.b.j.c.g.h.','j.a.c.b.f.g.','b.a.i.c.h.j.'],LAST=SPOTS.length-1;
// زر كل لعبة، وصورة عدادها. اللي بدون زر تنلعب بلمس الأشياء نفسها.
const BTN={horse:'✋',ship:'⬆️',drop:'🔴',train:'🙌',bell:'🔨'},ICON={wheel:'🎈',horse:'💍',bump:'💥',ship:'⬆️',drop:'🙌',train:'⭐',duck:'⭐',cans:'🥫',bell:'🔔'},TAP=['wheel','duck','cans'];
// ألعاب المحل: اللي يطير بخيط، والتاج فوق الراس، والباقي بالإيد.
const FLY=['balloon','fan','star','rocket','dragon'];
const SONG=[523,659,784,659,523,659,587,698,880,698,587,698,494,587,784,587,494,587,523,659,784,1047,784,659];
export function openFair(host,ctx){
 ctx.fair.use(Rules);const P=ctx.party,A=ctx.fair,rnd=P?P.rand(3):Math.random,hour=new Date().getHours(),sky=P?['day','sunset','galaxy'][Math.floor(rnd()*3)]:ctx.sky||(hour>=18||hour<5?'galaxy':hour>=16?'sunset':'day'),night=sky==='galaxy';
 const own=P?null:A.ring(),ring=own?.code.slice(1)||RINGS[P?Math.floor(rnd()*3):0],kit=makeKit();
 const view=makeView(host,kit,{label:'مدينة الملاهي',sky,fog:night?[60,230]:[80,260],fov:[60,48,42],state:()=>game});if(!view)return{stop(){}};
 const {scene,cam,hud,box}=view,{mesh,lined,toon,flat,geo,small,ball,tube,slab}=kit,F=buildFair(kit,scene,{ring,theme:own?.theme||0,night}),{trip,line}=F.train,clock=()=>P?Math.max(0,P.time()):view.time;
 const game=new Fair({slot:P?P.slot+1:0,clock,trip:()=>({time:trip.time,stars:trip.stars})});game.world=F;
 const V=(x,y,z)=>new T.Vector3(x,y,z),B=new T.Vector3,Q=new T.Quaternion,Z=new T.Vector3;
 /* ---------- الناس ---------- */
 const cast=(slot,look)=>{const g=new T.Group,b=new T.Group;scene.add(g);g.add(b);const f=kit.kid(look,b),rg=mesh(geo('who',()=>new T.RingGeometry(.5,.66,30).rotateX(-PI/2)),flat(GLOW[slot],{transparent:true,opacity:.9,depthWrite:false}),g,0,.09,0),shade=kit.shadow(g,1.3);rg.renderOrder=1;const quad=geo('toyQ',()=>new T.PlaneGeometry(1,1)),toy=mesh(quad,flat('#ffffff'),scene,0,-50,0),em=mesh(quad,flat('#ffffff'),scene,0,-50,0),wire=mesh(geo('wire',()=>new T.CylinderGeometry(.012,.012,1,5)),flat('#ffffff'),scene,0,-50,0);
  const ham=new T.Group;g.add(ham);ham.position.set(0,.62,.2);lined(tube,toon('#b9753f'),ham,0,.6,0,.05,1.3,.05,.018);const hd=lined(tube,toon('#ff5d73'),ham,0,1.3,0,.24,.62,.24,.03);hd.rotation.x=PI/2;ham.visible=em.visible=false;return{g,b,f,rg,shade,sy:shade.position.y,toy,em,wire,ham,slot,x:0,z:0,a:0,v:0,y:0,vy:0,c:-1,flip:0,mk:0,mw:0,mt:0,up:0,car:null}};
 const me=cast(P?P.slot:0,ctx.look),pals=new Map,paws=makePaws(kit,F.train.cars[0].g,ctx.look),eye=rig();paws.g.visible=false;
 const cars=Array.from({length:BUMP.cars},(_,i)=>F.bump.car(i)),carOf=o=>o.car??=F.bump.car(BUMP.cars+(o===me?0:o.slot+1));let lone=new Bump({idle:true});
 // زوار سلايمات يتمشون بالشارع، وكم واحد معاه بالون.
 const crowd=new Crowd(ctx.reduce?4:8),folk=crowd.list.map((o,i)=>{const g=new T.Group,b=new T.Group;scene.add(g);g.add(b);kit.slime(b,...SLIMES[(i*3+1)%SLIMES.length],true);if(i%3===0){lined(ball,toon(RAIN[i%6]),b,.55,2.3,0,.36,.42,.36,.03);mesh(tube,flat('#ffffff'),b,.5,1.4,0,.014,1.5,.014)}kit.bake(b);return{g,b,o,sh:kit.shadow(g,1.2)}});
 const pic=e=>geo('toy'+e,()=>new T.MeshBasicMaterial({transparent:true,depthWrite:false,map:kit.paint('toyp'+e,160,160,c=>{c.font='122px sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillStyle='#24103c';c.fillText(e,80,90)})}));
 // بالونات الدولاب، وسهم يدل أول مرة، وصورة ترتفع.
 const bub=new T.Group;lined(ball,toon('#ffffff'),bub,0,0,0,.5,.58,.5,.04);mesh(kit.cone,toon('#ffffff'),bub,0,-.62,0,.12,.16,.12);const air=kit.herd(bub,14,scene);air.show(false);
 const arrow=new T.Group;scene.add(arrow);lined(kit.cone,toon('#ffe14d'),arrow,0,0,0,.6,1,.6,.06).rotation.x=PI;lined(tube,toon('#ffe14d'),arrow,0,.8,0,.24,.8,.24,.05);
 /* ---------- الشاشة ---------- */
 hud.classList.add('fr');hud.innerHTML=`<div class="frTop"><b class="frTix">🎟️ <u>0</u></b><b class="frTime" dir="ltr" hidden></b><span class="frCard"></span></div><div class="frGot" hidden><b></b><span><i></i><i></i><i></i></span></div><div class="v3Say" aria-live="polite"></div><div class="frBar" hidden dir="ltr"><i></i></div><div class="frTip" hidden>👆</div><button class="frOut" hidden aria-label="اطلع من اللعبة وارجع للمدينة"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19" stroke="#fff" stroke-width="4.6" stroke-linecap="round"/></svg></button><button class="pkEye" hidden aria-label="غيّر المنظر">🎥</button><button class="frFix" hidden aria-label="ابنِ قطارك">🔧🎢</button><button class="pkHands frAct" hidden aria-label="اضغط"></button><div class="frShop" hidden></div><div class="frDo"><button class="frMove" aria-label="حركات">💃</button><div class="frActs" hidden></div><button class="frJump" aria-label="نط"><svg viewBox="0 0 48 48" aria-hidden="true"><path d="M24 5L41 24H31V33H17V24H7Z" fill="#fff" stroke="#24103c" stroke-width="3.4" stroke-linejoin="round"/><path d="M11 42q13-8 26 0" fill="none" stroke="#24103c" stroke-width="4.6" stroke-linecap="round"/></svg></button></div>`;
 const $=q=>hud.querySelector(q),say=$('.v3Say'),act=$('.frAct'),tip=$('.frTip'),shop=$('.frShop'),walk=$('.frDo'),moves=$('.frActs'),jumpB=$('.frJump'),stick=makeStick(view),mine=ctx.fair.moves?.()||[];moves.innerHTML=ACTS.map((a,i)=>!a.key||mine.includes(a.key)?`<button data-do="${i}" aria-label="${a.id}">${a.e}</button>`:'').join('');
 let sayT=0,told={},gone=false,over=false,sent=-9,last='',shown='',sum=0,mode='',mix=1,joy=0,note=0,noteT=0,swing=-9,camP=null,camL=V(0,0,0),camU=V(0,1,0),yell=-1,eyeV=ctx.reduce?2:0,firstTap=false,sky2=3,holdN=0,ball0=V(0,0,0),lifted=null,hopped=false,quietT=0,togT=0,lift=0;
 const tell=(h,s=1.5)=>{say.innerHTML=h;say.classList.remove('on');void say.offsetWidth;say.classList.add('on');sayT=s},voice=(k,once=false)=>{if(once&&told[k])return;told[k]=1;ctx.say?.(k)},id=()=>game.ride?.id||'',busy=()=>P&&(P.time()<0||over);
 const board=()=>{const d=A.data(),n=RIDES.map((r,i)=>d.dm>>i&1?r.e:'').filter(Boolean);$('.frTix u').textContent=ar(P?sum:d.tk);$('.frCard').innerHTML=P?'':n.slice(-CARD).concat(Array(Math.max(0,CARD-n.length)).fill('')).map(e=>`<i class="${e?'on':''}">${e}</i>`).join('')+`<i class="gift${n.length>=CARD?' on':''}">🎁</i>`;F.pads.forEach((p,i)=>p.ok.visible=!P&&!!(d.dm>>i&1))};board();
 /* ---------- الدخول والطلوع ---------- */
 function enter(i){
  if(busy()||game.ride||game.shop)return;const r=SPOTS[i];game.enter(i);if(i===LAST){game.shop=true;stall();voice('fr-shop');ctx.sound('bell');return set('shop')}
  firstTap=false;yell=-1;lifted=null;voice('fr-'+r.id);ctx.sound('win');tell(r.e,1.1);set(r.id)
 }
 // تبديل المنظر: الأزرار اللي تطلع، والكاميرا تروح بنعومة.
 function set(m){
  mode=m;mix=0;const ride=!!game.ride;walk.hidden=!!m;moves.hidden=true;ctx.title?.(ride?RIDES[game.on].n:m?SHOP.n:'');hud.classList.toggle('ride',ride&&m!=='bump');hud.classList.toggle('in',!!m);F.wheel.back.visible=m!=='wheel';F.bump.board.visible=m!=='ship';$('.frOut').hidden=!m;$('.pkEye').hidden=m!=='train';act.hidden=!BTN[m];act.textContent=BTN[m]||'';act.className='pkHands frAct';$('.frGot').hidden=!ride;$('.frBar').hidden=m!=='bell';shop.hidden=m!=='shop';$('.frFix').hidden=true;air.show(m==='wheel');shown='';tip.hidden=true;F.cans.ball.visible=false;eye.mode=-1;paws.g.visible=false;if(!m)board()
 }
 function leave(){
  if(!game.ride&&!game.shop)return;const lost=game.ride&&game.ride.got>0&&game.ride.t>8?{i:game.on,id:game.ride.id,stars:1,got:game.ride.got}:null;game.leave();game.shop=false;ctx.sound('plop');set('');if(lost)prize({...lost,early:true})
 }
 // خلصت اللعبة: نجوم وتذاكر وختم، وإذا كمّل خمس ألعاب هدية اليوم.
 function prize(e){
  const w=A.bank(e.i,e.stars,!!P);sum+=w.n;if(P)P.score(sum);joy=1.8;board();ctx.sound('win');const p=game.p;view.burst(p.x,1.4,p.z,30,PARTY,{up:7,spread:5,life:1.1,size:.16});
  tell(`<span class="frWin">${'⭐'.repeat(e.stars)}</span><br><small>🎟️ +${ar(w.n)}${w.c?` <sg-coin></sg-coin> +${ar(w.c)}`:''}</small>`,2.1);if(!P&&!w.html)voice(e.stars===3?'fr-wow':'fr-good');
  if(w.html)setTimeout(()=>{if(gone)return;tell(`<span class="frWin">🎁</span><br><small>${w.html}</small>`,3.4);if(w.card||w.full)voice(w.full?'fr-all':'fr-card');ctx.sound('bell');joy=3;for(let i=0;i<2;i++)view.burst(game.p.x,2,game.p.z,38,PARTY,{up:10,spread:6,life:1.5,size:.2})},P?900:2100)
 }
 function stall(){
  const d=A.data();shop.innerHTML=`<b class="frTix">🎟️ <u>${ar(d.tk)}</u></b><div>${TOYS.map((t,i)=>{const own=d.toy>>i&1;return`<button data-toy="${i}" class="${own?'own':d.tk>=t.p?'can':'far'}${d.on===i+1?' on':''}" aria-label="${own?'عندك':ar(t.p)+' تذكرة'}"><i>${t.e}</i><small>${own?d.on===i+1?'✋':'✓':'🎟️ '+ar(t.p)}</small></button>`}).join('')}</div><button class="big frBye" aria-label="كمل اللعب">▶</button>`
 }
 const doAct=()=>{if(busy())return;const g=game.ride;if(!g||TAP.includes(g.id)||g.id==='bump')return;const ok=g.act(heard);if(ok){firstTap=true;tip.hidden=true}};
 // النط والحركات: السلايمات اللي حوله يقلدونه.
 const puff=(p,n=8)=>view.burst(p.x,.15,p.z,n,['#ffffff','#ffe9f4'],{up:2,spread:3.4,life:.5,size:.13});
 const hop=()=>{if(busy())return;const k=game.hop();if(!k)return;if(!hopped){hopped=true;jumpB.classList.remove('new')}joy=0;leapt(k)};
 const leapt=k=>{ctx.tone(k==='flip'?760:520);if(k==='flip'){me.flip=1e-3;ctx.sound('boing');view.burst(game.p.x,game.p.y+1,game.p.z,9,PARTY,{up:2,spread:3,life:.6,size:.12})}else puff(game.p,5);crowd.copy(game.p,{vy:5.2,flip:k==='flip'})};
 const does=i=>{if(busy()||!game.act(i))return;joy=0;const a=ACTS[i];ctx.tone(620+i*24);if(a.id==='hearts')rise(['#ff5d8f','#ff9ecb']);if(a.id==='party')view.burst(game.p.x,2,game.p.z,40,PARTY,{up:8,spread:6,life:1.4,size:.18});crowd.copy(game.p,{mk:i+1,t:a.t})};
 const rise=c=>view.burst(game.p.x,1.6,game.p.z,16,c,{up:5,spread:2.4,life:1.3,size:.2,g:3});
 jumpB.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();hop()});walk.addEventListener('pointerdown',e=>e.stopPropagation());
 // سهم الرجوع فوق: من داخل لعبة يرجعه للمدينة بس، ومن المدينة يطلع.
 const back=e=>{if(!mode||over)return;e.preventDefault();leave()};document.addEventListener('gameback',back);
 const click=e=>{const b=e.target.closest('button');if(!b)return;if(b===jumpB){if(!e.detail)hop();return}if(b.matches('.frMove')){moves.hidden=!moves.hidden;ctx.tone(560);if(!moves.hidden)voice('fr-moves',true);return}if(b.dataset.do)return does(+b.dataset.do);if(b.matches('.frOut,.frBye'))leave();else if(b.matches('.pkEye')){eyeV=(eyeV+1)%3;ctx.tone(520)}else if(b.matches('.frFix')){ctx.sound('plop');A.build()}else if(b.matches('.frAct')){if(!e.detail)doAct()}else if(b.dataset.toy){const i=+b.dataset.toy,d=A.data();if(d.toy>>i&1){A.wear(d.on===i+1?0:i+1);ctx.sound('plop')}else{const w=A.buy(i);if(!w){b.classList.remove('no');void b.offsetWidth;b.classList.add('no');ctx.tone(200);return voice('fr-few')}ctx.sound('win');joy=1.5;if(w.full){tell(`<span class="frWin">🎁</span><br><small>${w.html||''}</small>`,3);voice('fr-shelf')}}stall();board()}};
 act.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();doAct()});hud.addEventListener('click',click);shop.addEventListener('pointerdown',e=>e.stopPropagation());
 /* ---------- اللمس على الأشياء ---------- */
 const cab=()=>F.wheel.at(game.ride.cab,clock()),bubble=(b,k,o)=>{const c=cab();return o.set(c.x+b.x*(view.wide<.8?1:2),c.y-1.9+b.y+(k-.5)*4.4,c.z+b.z)},screen=(v,e)=>{B.copy(v).project(cam);const r=view.cv.getBoundingClientRect();return B.z>1?999:Math.hypot((B.x+1)/2*r.width-(e.clientX-r.left),(1-B.y)/2*r.height-(e.clientY-r.top))};
 const ray=new T.Raycaster,flatZ=new T.Plane(V(0,0,1),0),tap=e=>{
  if(e.target.closest('button,.frShop')||busy())return;const g=game.ride;if(!g)return;if(!TAP.includes(g.id))return doAct();const v=V(0,0,0);let j=-1,m=g.id==='duck'?95:80;
  if(g.id==='wheel')g.air.forEach((b,i)=>{const k=g.live(b);if(k<0)return;const d=screen(bubble(b,k,v),e);if(d<m){m=d;j=i}});
  if(g.id==='duck')g.ducks.forEach((d,i)=>{if(d.off>0)return;const s=g.spot(i),q=screen(v.set(F.duck.x+s.x,1.2,F.duck.z+s.z),e);if(q<m){m=q;j=i}});
  if(g.id==='cans'){const r=view.cv.getBoundingClientRect();ray.setFromCamera(new T.Vector2((e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2),cam);flatZ.constant=-F.cans.z;if(ray.ray.intersectPlane(flatZ,v))j=g.pop(v.x-F.cans.x,v.y-F.cans.y,heard)?1:-1;if(j>0)firstTap=true;return}
  if(j>=0&&g.pop(j,heard)){firstTap=true;tip.hidden=true}
 };box.addEventListener('pointerdown',tap);
 const key=e=>{if(e.key===' '||e.key==='Enter'&&e.target===document.body){const g=game.ride;if(!g){if(e.key===' '&&!e.repeat)hop()}else if(TAP.includes(g.id)&&!busy()){if(g.act(heard))firstTap=true}else doAct();if(e.key===' ')e.preventDefault()}else if(e.key==='Escape')leave()};addEventListener('keydown',key);
 /* ---------- اللي يصير ---------- */
 function heard(k,q){
  const g=game.ride;
  if(k==='go'){enter(q);return}
  if(k==='end'){const e=q;set('');prize(e);return}
  if(k==='hop'||k==='flip')return leapt(k);
  if(k==='down'){puff(game.p,6);ctx.tone(210);return}
  if(k==='boing'){F.mats[q.i].hit();ctx.sound('boing');ctx.tone(440+q.n*170);puff(MATS[q.i],8);return}
  if(k==='burst'){const m=MATS[q];view.burst(m.x,m.top,m.z,46,PARTY,{up:5,spread:7,life:1.3,size:.2});ctx.sound('win');ctx.sound('plop');tell('🎈💥',1);return}
  if(k==='pop'){const o=bubble(q,g.live({...q,hit:0}),B);view.burst(o.x,o.y,o.z,16,[q.gold?'#ffe14d':RAIN[q.c],'#ffffff'],{up:3,spread:3,size:.09});ctx.sound('plop');ctx.tone(q.gold?1180:760+g.got*22);if(q.gold)tell('+2',.6)}
  else if(k==='ring'){const o=F.horse.rings[q].getWorldPosition(B);view.burst(o.x,o.y,o.z,14,['#ffd23f','#ffffff'],{up:4,spread:3});ctx.sound('bell');swing=view.time}
  else if(k==='miss'){ctx.tone(230);if(g?.id==='horse')swing=view.time}
  else if(k==='bump'||k==='bumped'){view.burst(F.bump.x+q.x,1.3,F.bump.z+q.z,k==='bump'?14:6,k==='bump'?['#ffe14d','#ff5d73','#ffffff']:['#ffffff'],{up:4,spread:5});ctx.sound(k==='bump'?'boing':'squish');if(k==='bump'&&g.got%5===0)tell('💥 '+ar(g.got),.7)}
  else if(k==='push'){ctx.tone(380+q*45);ctx.sound('boing');if(q===9)voice('fr-loop',true)}
  else if(k==='loop'){ctx.sound('chase');tell('🙃',1.6)}
  else if(k==='top'){ctx.tone(880)}else if(k==='fall'){ctx.sound('chase')}
  else if(k==='hands'){ctx.tone(740);if(g.id==='drop'){tell('⭐'.repeat(q),.9);ctx.sound('bell')}}
  else if(k==='land'){ctx.sound('squish');view.burst(F.drop.x,.6,F.drop.z,24,['#ffffff','#ffe14d'],{up:4,spread:7,size:.2})}
  else if(k==='star'){const w=line.place(trip.from+trip.stars[q].s);B.set(...w.p.map((v,j)=>v+w.u[j]*3)).applyMatrix4(F.train.C.matrixWorld);view.burst(B.x,B.y,B.z,7,['#ffe14d','#ffffff'],{up:2,spread:3});ctx.tone(780+(g.got%8)*50)}
  else if(k==='duck'){lifted={i:q.i,v:q.v,t:0};ctx.sound('plop');tell('⭐'.repeat(q.v),.9);ctx.tone(500+q.v*110);const s=g.spot(q.i);view.burst(F.duck.x+s.x,1,F.duck.z+s.z,12,['#8fe3ff','#ffffff'],{up:4,spread:2});}
  else if(k==='throw'){ctx.sound('boing');ball0.set(F.cans.x+(g.ball.x>0?.9:-.9),1.3,F.cans.z+7)}
  else if(k==='crash'){ctx.sound('dig');ctx.tone(300+q.n*90);view.burst(F.cans.x+q.x,F.cans.y+q.y,F.cans.z+.3,10+q.n*4,['#ffe14d','#ffffff','#ff9ecb'],{up:4,spread:4});if(q.n>2)tell('💥 '+ar(q.n),.8)}
  else if(k==='set')ctx.sound('plop');
  else if(k==='swing')ctx.tone(300);else if(k==='hit'){ctx.sound('dig');view.burst(F.bell.x,.8,F.bell.z+.95,14,['#ffffff','#ffe14d'],{up:3,spread:4})}
  else if(k==='ding'){ctx.sound('bell');ctx.sound('win');tell('🔔',1);swing=view.time;view.burst(F.bell.x,7.6,F.bell.z,34,PARTY,{up:5,spread:6,life:1.1,size:.18})}else if(k==='low')ctx.tone(260+q*240)
 }
 /* ---------- كل خطوة ---------- */
 const peers=()=>P?P.peers().map(p=>{const d=Fair.read(p.mv?.d),o=pals.get(p.slot)||pals.set(p.slot,cast(p.slot,p.look)).get(p.slot);if(!o.seen){o.seen=1;o.x=(p.slot-1.5)*1.3;o.z=25.6;o.a=PI}o.s=d||o.s||{on:-1,x:o.x,z:o.z,a:PI,v:0,m:0,n:0,toy:0};o.off=p.off;const s=o.s;if(s.on<0){if(o.c>=0&&s.c>=0&&s.c!==o.c){o.vy=s.vy;o.y=Math.max(o.y,1e-3);if(s.flip)o.flip=1e-3;const i=matAt(o.x,o.z,.5);if(!s.flip&&s.vy>9.5&&i>=0)F.mats[i].hit()}if(s.c>=0)o.c=s.c}else{o.y=o.vy=0;o.c=-1}return o}):[];
 // سوّوا نفس الحركة أو نطوا مع بعض وهم قراب: قلوب للكل.
 const together=real=>{togT-=real;const p=game.p;if(mode||togT>0)return;for(const o of pals.values()){if(!o.s||o.off||o.s.on>=0||Math.hypot(o.x-p.x,o.z-p.z)>3.4)continue;if(p.mk&&o.s.mk===p.mk||p.y>.5&&o.y>.5){togT=2.6;const x=(o.x+p.x)/2,z=(o.z+p.z)/2;view.burst(x,2.2,z,34,['#ff5d8f','#ffd23f','#ff9ecb','#ffffff'],{up:6,spread:4,life:1.3,size:.2});ctx.sound('bell');tell('🤝',1);voice('fr-same',true);return}}};
 view.step=real=>{
  const list=peers();if((sayT-=real)<=0)say.classList.remove('on');joy=Math.max(0,joy-real);if(P&&P.time()<0)return;voice(P?'fr-pals':'fr-hi',true);
  const input=stick.read();if(!moves.hidden&&Math.hypot(input.x,input.z)>.3)moves.hidden=true;together(real);if(!mode&&!hopped&&(quietT+=real)>7&&!told['fr-jump']){jumpB.classList.add('new');voice('fr-jump',true)}if(P&&P.time()>=P.len){if(!over){over=true;P.score(sum);P.done()}return}
  game.friends=list;game.pals=mode==='bump'?list.filter(o=>!o.off&&o.s.on===at('bump')).map(o=>Object.assign(o.bm??={},{x:o.bx??0,z:o.bz??0})):[];
  if(!game.shop)for(let left=real;left>1e-4;left-=1/60)game.step(Math.min(left,1/60),input,heard);
  lone.step(Math.min(real,.05),null,null);
  const g=game.ride,p=game.p,m=mode;
  // صوت يعلى وهو ينطر بالدايرة.
  const h=Math.floor(game.hold/STAND*4);if(h!==holdN){if(h>holdN)ctx.tone(420+h*110);holdN=h}
  $('.frFix').hidden=!!m||!!P||!A.build||game.near!==at('train');
  if(g){
   const s=[g.id,g.got,g.stars].join();if(s!==shown){shown=s;$('.frGot b').textContent=`${ICON[g.id]} ${ar(g.id==='bell'?g.rings:g.got)}`;hud.querySelectorAll('.frGot i').forEach((x,i)=>x.className=g.got>0&&i<g.stars?'on':'')}
   let hot=false,label=BTN[m];
   if(m==='horse'){const q=g.next();hot=!!q&&q.w<.42&&q.w>-.2}else if(m==='ship')hot=g.hot;else if(m==='drop'){hot=g.phase==='top'||g.phase==='fall'&&g.hands<0;label=g.phase==='fall'||g.phase==='rest'?'🙌':'🔴'}else if(m==='train')hot=g.hot;else if(m==='bell')hot=g.hitT<0&&g.p>=.25&&Math.abs(g.needle)<.21;
   if(label&&act.textContent!==label)act.textContent=label;act.classList.toggle('hot',hot);act.classList.toggle('wait',m==='drop'&&g.phase==='up'||m==='ship'&&g.loop>0);if(m==='bell')$('.frBar i').style.left=(50+g.needle*47)+'%';
   if(m==='train'){const q=line.place(trip.s(clamp(g.t,0,trip.time)));if(q.j!==yell){yell=q.j;const k=q.j?ring[q.j-1]:'.';if(k==='h')ctx.sound('chase');if(k==='e')ctx.sound('plop')}if(g.t<0&&g.t>-1.95){const n=Math.ceil(-g.t/.66);if(n!==note){note=n;ctx.tone(440)}}}
   if(m==='horse'&&(noteT-=real)<=0){noteT=.21;ctx.tone(SONG[note++%SONG.length]);}
  }
  if(P){const w=game.pack(A.data().on),s=w.join(),now=P.time();if(now-sent>(s===last?1:.16)){P.move(w);sent=now;last=s}const l=Math.ceil(Math.max(0,P.len-now)),e=$('.frTime');if(e.dataset.l!==String(l)){e.dataset.l=l;e.hidden=false;e.textContent='⏱️ '+ar(l);e.classList.toggle('hurry',l<=10)}}
  // ألعاب نارية بالليل.
  if(night&&!ctx.reduce&&!m&&(sky2-=real)<=0){sky2=3+Math.random()*4;view.burst((Math.random()-.5)*30,17+Math.random()*7,-36,26,[RAIN[Math.floor(Math.random()*6)],'#ffffff'],{up:4,spread:9,life:1.5,size:.42,g:4})}
 };
 /* ---------- الرسم ---------- */
 // وقفة كل حركة: إيد، رجل، وجسم. k من صفر لين واحد عشان تدخل وتطلع بنعومة.
 const gest=(o,id,t,w,k)=>{
  const S=Math.sin,A=Math.abs,f=o.f,b=o.b,arm=(i,x,z,len=.7)=>{const a=f.arms[i],h=a.children[1],s=i?1:-1;a.userData.hy??=h.scale.y;a.rotation.x+=(x-a.rotation.x)*k;a.rotation.z+=(s*z-a.rotation.z)*k;a.scale.lerp(B.set(1+len*.45,1+len*1.75,1+len*.45),k);h.scale.y+=(a.userData.hy*(1-len*.47)-h.scale.y)*k},both=(x,z,len)=>{arm(0,x,z,len);arm(1,x,z,len)},legs=(x,z=0,swap=0)=>f.legs.forEach((l,i)=>{l.rotation.x+=(x*(swap&&i?-1:1)-l.rotation.x)*k;l.rotation.z+=((i?1:-1)*z-l.rotation.z)*k});
  let y=0,rx=0,ry=0,rz=0,hx=0,hz=0;
  if(id==='wave'){arm(1,0,2.35+S(t*11)*.4,1);arm(0,0,.3,0);rz=S(t*5.5)*.05;hz=.12}
  else if(id==='clap'){both(-1.5,-.18-A(S(t*8))*.5,.75);y=A(S(t*8))*.06}
  else if(id==='groove'){const q=S(t*6);arm(0,-.2,1.3+q*1.1,.8);arm(1,-.2,1.3-q*1.1,.8);y=A(S(t*6))*.16;ry=S(t*3)*.5;rz=q*.12;legs(.45*q,0,1)}
  else if(id==='sit'||id==='sleep'){y=-.2;legs(-1.45,.5);both(-.7,.35,.1);rz=S(t*1.3)*.03;if(id==='sleep'){hz=.38;hx=.22+S(t*1.6)*.05}}
  else if(id==='laugh'){both(-1.05,-.55,.35);rx=-.12+S(t*15)*.07;y=A(S(t*15))*.05;hx=-.18}
  else if(id==='cheer'){both(0,2.4+S(t*13)*.14,1);y=A(S(t*7))*.24}
  else if(id==='hearts'){both(0,2.86,1);rz=S(t*4)*.12;hz=S(t*4)*.12}
  else if(id==='dance'){const q=S(t*3.4),z=q>0?1:0;arm(z,0,2.5,1);arm(1-z,-.3,.9,.4);ry=S(t*3.4)*.8;rz=S(t*6.8)*.15;y=A(S(t*6.8))*.12;legs(.35*S(t*6.8),.12,1)}
  else if(id==='spin'){const q=Math.min(1,w/1.7);ry=(q*q*(3-2*q))*TAU*3;both(0,1.5,.6);y=S(q*PI)*.35}
  else if(id==='kafu'){arm(1,-1.55,.1,1);arm(0,0,.3,0);hx=A(S(t*5))*.2}
  else if(id==='party'){both(0,2.4+S(t*15)*.2,1);y=A(S(t*8))*.42;ry=S(t*4)*.7}
  else if(id==='float'){const q=S(Math.min(1,w/3.8)*PI);y=q*1.3+S(t*3)*.08;both(0,1.45+S(t*7)*.35,.7);rx=.3*q;legs(.5)}
  b.position.y+=y*k;b.rotation.set(rx*k,ry*k,rz*k);f.head.rotation.set(hx*k,0,hz*k)
 };
 // شقلبة حول نص الجسم.
 const tumble=(b,q,c)=>{const e=q*q*(3-2*q)*TAU;b.rotation.x=e;b.position.y+=c-c*Math.cos(e);b.position.z=-c*Math.sin(e)};
 const E=new T.Euler,sitAt=(o,m)=>{m.updateWorldMatrix(true,false);m.matrixWorld.decompose(o.g.position,o.g.quaternion,o.g.scale)};
 function pose(o,s,dt,t,mine){
  const r=s.on>=0?RIDES[s.on].id:'',f=o.f,g=mine?game.ride:null,k=mine?0:o.slot+1;o.g.visible=!o.off;o.toy.visible=o.wire.visible=false;if(o.car)o.car.c.visible=r==='bump'&&!o.off;o.ham.visible=r==='bell';if(o.off)return;
  o.b.position.set(0,0,0);o.b.rotation.set(0,0,0);f.head.rotation.set(0,0,0);if(r!=='horse')f.legs.forEach(l=>l.rotation.z=0);o.em.visible=false;if(r){o.flip=o.mk=o.mg=0;o.rg.position.y=.09;o.shade.position.y=o.sy;o.shade.scale.setScalar(1)}
  o.rg.visible=o.shade.visible=!r||['duck','cans','bell'].includes(r);let up=0,run=0;const legs=a=>f.legs.forEach(l=>l.rotation.x=a);
  if(!r){
   if(mine){o.x=s.x;o.z=s.z;o.a=s.a;o.v=s.v;o.y=s.y}else{const e=1-Math.exp(-dt*9),x=o.x,z=o.z;if(Math.hypot(s.x-x,s.z-z)>9){o.x=s.x;o.z=s.z}else{o.x+=(s.x-x)*e;o.z+=(s.z-z)*e}o.v+=(Math.hypot(o.x-x,o.z-z)/Math.max(dt,.004)-o.v)*Math.min(1,dt*10);o.a+=Math.atan2(Math.sin(s.a-o.a),Math.cos(s.a-o.a))*e;const i=matAt(o.x,o.z),fl=i<0?0:MATS[i].h;if(o.vy||o.y>fl){o.vy-=HOP.g*dt;o.y+=o.vy*dt;if(o.vy<0&&o.y<=fl){o.y=fl;o.vy=0}}else o.y=fl}
   run=Math.min(1,o.v/6);const air=o.y>.4||mine&&o.y>0,j=mine&&joy>0&&!air&&s.v<1.2&&!s.mk,mk=air?0:s.mk;up=j?1:air?.62:0;
   if(mk!==o.mk){if(mk){o.ml=mk;o.mw=0}o.mk=mk}o.mw+=dt;o.mg=(o.mg||0)+((mk?1:0)-(o.mg||0))*Math.min(1,dt*9);if(o.mg<.01&&!mk)o.mg=0;
   // بالحركة والفرحة يلف على الكاميرا عشان الكل يشوفه.
   const ya=mk||j?0:o.a;o.yaw=(o.yaw??o.a)+Math.atan2(Math.sin(ya-(o.yaw??o.a)),Math.cos(ya-(o.yaw??o.a)))*Math.min(1,dt*(mk||j||o.mg?10:30));
   const hy=Math.max(o.y,j?Math.abs(Math.sin(t*8))*.5*Math.min(1,joy*3):!air&&run>.1?Math.abs(Math.sin(t*11))*.09:0);o.g.position.set(o.x,hy,o.z);o.g.quaternion.setFromEuler(E.set(0,o.yaw,0));o.g.scale.setScalar(1);
   const gy=matAt(o.x,o.z)<0?0:.36;o.rg.position.y=.09+gy-hy;o.shade.position.y=o.sy+gy-hy;o.shade.scale.setScalar(Math.max(.45,1-hy*.13));
   if(o.flip&&(o.flip+=dt/.52)>=1)o.flip=0;if(o.flip&&!ctx.reduce)tumble(o.b,o.flip,.62);
   if(o.mg&&o.ml){const y=ACTS[o.ml-1],q=Math.min(1,o.mw*6)*Math.min(1,Math.max(0,(1.7-o.mw)*5));if(q>0){o.em.visible=true;o.em.material=pic(y.e);o.em.position.set(o.x-.62,hy+2.25+Math.sin(t*3)*.05,o.z+.2);o.em.scale.setScalar(.85*q);o.em.quaternion.copy(cam.quaternion)}}
   // اللعبة اللي بإيده.
   const y=s.toy?TOYS[s.toy-1]:null;if(y){const fly=FLY.includes(y.id),c=Math.cos(o.a),n=Math.sin(o.a),big=y.id==='king'?.62:fly?.95:.66,sd=y.id==='king'?0:.46;o.toy.visible=true;o.toy.material=pic(y.e);const px=o.x+c*sd+(fly?0:n*.25),pz=o.z-n*sd+(fly?0:c*.25),py=o.g.position.y+(y.id==='king'?1.72:fly?2.35+Math.sin(t*2+o.slot)*.1:.72);o.toy.position.set(px,py,pz);o.toy.scale.setScalar(big);o.toy.quaternion.copy(cam.quaternion);if(fly){o.wire.visible=true;o.wire.position.set(px,(py+.5)/2+.1,pz);o.wire.scale.set(1,py-.9,1)}}
  }
  else if(r==='wheel'){sitAt(o,F.wheel.seat(mine?g.cab:s.m,k%3));legs(-1.45);up=mine&&t-swing<.5?1:0}
  else if(r==='horse'){sitAt(o,F.horse.seat(mine?g.seat:s.m,0));f.legs.forEach((l,i)=>l.rotation.set(-.5,0,(i?1:-1)*.6));up=(mine?t-swing<.42:s.n)?1:0}
  else if(r==='bump'){const c=carOf(o);c.c.visible=true;const q=mine?g.me:s;if(mine){o.bx=q.x;o.bz=q.z;o.ba=q.a}else{const e=1-Math.exp(-dt*10);o.bx=(o.bx??q.x)+(q.x-(o.bx??q.x))*e;o.bz=(o.bz??q.z)+(q.z-(o.bz??q.z))*e;o.ba=(o.ba??q.a)+Math.atan2(Math.sin(q.a-(o.ba??q.a)),Math.cos(q.a-(o.ba??q.a)))*e}c.c.position.set(o.bx,.32,o.bz);c.c.rotation.y=o.ba;sitAt(o,c.seat);legs(-1.45);up=mine&&g.me.spin>.2?1:0}
  else if(r==='ship'){sitAt(o,F.ship.seat(k));legs(-1.45);up=mine?(t-swing<.3||Math.abs(g.phi)>.9||g.loop>0||g.t-g.pushT<.7?1:0):Math.abs(s.m)>90?1:0}
  else if(r==='drop'){sitAt(o,F.drop.seat(k));legs(-1.45);up=(mine?g.up:s.n)?1:0}
  else if(r==='train'){sitAt(o,F.train.seat(k));legs(-1.45);up=(mine?g.up:s.n)?1:0}
  else{const [x,z,a]=r==='duck'?[F.duck.x+(k%2?-1:1)*(1.7+(k>>1)*1.4),F.duck.z+3.7-(k>>1)*.6,PI-(k%2?-1:1)*.45]:r==='cans'?[F.cans.x+(k%2?1:-1)*(1.2+(k>>1)),F.cans.z+3.4,PI+(k%2?-1:1)*-.2]:[F.bell.x+.35,F.bell.z+2.25+k*.3,PI];o.g.position.set(x,r==='bell'?.05:0,z);o.g.quaternion.setFromEuler(E.set(0,a,0));o.g.scale.setScalar(1);legs(0);
   if(r==='bell'){const h=mine?g.hitT:s.m>0?.4:-1,w=h<0?0:h<.22?h/.22:h<.9?1:Math.max(0,1-(h-.9)*2);o.ham.rotation.x=-.75+w*2.05;f.arms.forEach(q=>{q.rotation.x=-1.9+w*.9})}}
  o.up+=(up-o.up)*Math.min(1,dt*14);if(o.up<.01&&up===0)o.up=0;f.tick(t,run);
  if(r!=='bell'){kit.cheer(f,o.up,t,r?-1.1:0);if(!r&&!o.up)kit.stride(f,t,run)}else f.arms.forEach(q=>q.scale.setScalar(1))
  if(!r&&o.y>.02)f.legs.forEach((l,i)=>l.rotation.x=o.flip?-1.5:i?.75:-.5);else if(!r&&o.up)legs(0);if(!r&&o.mg&&o.ml)gest(o,ACTS[o.ml-1].id,t,o.mw,o.mg)
 }
 // لوحة صغيرة واقفة بين الكاميرا واللعبة.
 const seen=b=>{const x=camL.x-camP.x,z=camL.z-camP.z,l=Math.hypot(x,z)||1,a=((b.x-camP.x)*x+(b.z-camP.z)*z)/l;return a>-1&&a<l&&Math.abs((b.x-camP.x)*z-(b.z-camP.z)*x)/l<2.4};
 const pos=V(0,0,0),look=V(0,0,0),upv=V(0,1,0),wv=V(0,0,0);
 view.draw=(dt,t)=>{
  const g=game.ride,p=game.p,m=mode,tall=view.wide<.8,ck=clock(),mates=[...pals.values()].filter(o=>o.s),on=k=>mates.find(o=>!o.off&&o.s.on===at(k));mix=Math.min(1,mix+dt/.8);view.zoom=0;
  F.tick(t);F.wheel.tick(t,ck);F.horse.tick(t,ck);
  // السفينة والبرج والقطار: مع اللي راكب، وإذا محد راكب يتحركون بروحهم.
  const sh=on('ship'),dr=on('drop'),tr=on('train');F.shipA=F.shipA||0;const phi=m==='ship'?g.phi:sh?sh.s.m/100:.34*Math.sin(t*1.5);F.shipA=m==='ship'&&mix===1?phi:F.shipA+(phi-F.shipA)*Math.min(1,dt*9);F.ship.set(F.shipA);
  const y=m==='drop'?g.y:dr?dr.s.m/100:DROP.low+(1-Math.cos(t*.45))*3.6;F.dropY=F.dropY??y;F.dropY=m==='drop'?y:F.dropY+(y-F.dropY)*Math.min(1,dt*9);F.drop.set(F.dropY);
  const idle=t%(trip.time+4),tt=m==='train'?clamp(g.t,0,trip.time):tr?tr.s.m/100:Math.min(idle,trip.time);F.train.now=m==='train'||!tr?tt:(F.train.now??tt)+(Math.abs(tt-(F.train.now??tt))>2?tt-(F.train.now??tt):(tt-(F.train.now??tt))*Math.min(1,dt*8)+dt*.6);F.train.set(trip.s(clamp(F.train.now,0,trip.time)));F.train.shine(t,m==='train'?g.stars0:null);
  F.train.cars.forEach((c,i)=>c.slime.visible=!(i===0&&m==='train')&&!mates.some(o=>!o.off&&o.s.on===at('train')&&o.slot+1===i));
  // سيارات التصادم.
  const bg=m==='bump'?g:lone;cars.forEach((c,i)=>{const q=bg.cars[i];c.c.position.set(q.x,.32,q.z);c.c.rotation.y=q.a});
  // البط والعلب والمطرقة.
  const dg=m==='duck'?g:null;if(lifted&&(lifted.t+=dt)>DUCK.lift)lifted=null;for(let i=0;i<DUCK.n;i++){const a=i/DUCK.n*TAU+t*.5,s=dg?dg.spot(i):{x:Math.cos(a)*(i%2?1.55:2.6),z:Math.sin(a)*(i%2?1.55:2.6)*.92,a:-a},u=lifted?.i===i?Math.sin(Math.min(1,lifted.t/DUCK.lift)*PI):0,d=dg?.ducks[i];F.duck.herd.put(i,s.x,.86+Math.sin(t*2.4+i)*.04+u*1.7,s.z,(d?.off>0&&!u?.0001:1)*(1+u*.5),s.a,0,u*Math.sin(t*18)*.2)}
  const cg=m==='cans'?g:null;for(let i=0;i<6;i++){const c=cg?cg.cans[i]:{x:(i<3?i-1:i<5?i-3.5:0)*CANS.w,y:((i<3?0:i<5?1:2)+.5)*CANS.h,off:0},f=c.off||0;F.cans.herd.put(i,c.x+(cg?cg.dx:0)+(c.vx||0)*f*2.2,F.cans.y+c.y-.02+f*2.4-f*f*7.5,F.cans.lz-f*1.1,f>1?.0001:1,0,-f*6,-(c.vx||0)*f*4)}
  if(cg?.ball){const q=cg.ball.t/CANS.fly;F.cans.ball.visible=true;wv.set(F.cans.x+cg.ball.x,F.cans.y+cg.ball.y,F.cans.z);F.cans.ball.position.lerpVectors(ball0,wv,q);F.cans.ball.position.y+=Math.sin(q*PI)*1.1;F.cans.ball.rotation.set(t*12,t*9,0)}else F.cans.ball.visible=false;
  const be=on('bell');F.bell.set(m==='bell'?g.puck:be?be.s.m/100:Math.max(0,Math.sin(t*1.1))*.35,t,m==='bell'&&t-swing<1.4?1-(t-swing)/1.4:0);
  // الدوارة: الحلقات اللي ما أخذها تبين وهو راكب.
  F.horse.rings.forEach((o,k)=>{o.visible=m!=='horse'||g.t-g.took[k]>4.2;const n=m==='horse'?g.next():null;o.scale.setScalar(n?.k===k?1.25+Math.sin(t*12)*.12:1)});
  // الناس.
  pose(me,m&&m!=='shop'?{on:game.on,toy:0}:{on:-1,...p,toy:A.data().on},dt,t,true);for(const o of pals.values())pose(o,o.s,dt,t,false);
  const inside=m==='train'&&eyeV===0&&mix>.6;if(inside)me.g.visible=false;paws.g.visible=inside;if(inside)paws.tick(g.up,t,dt);
  // الزوار: حركتهم بـCrowd، وهني بس نرسمهم.
  // اللي يصير بين الكاميرا والطفل يصغر ويختفي، عشان ما يغطي الشاشة.
  const front=(o,n)=>o.z>p.z+n;
  crowd.step(dt,m?null:p);for(const q of folk){const o=q.o,id=ACTS[o.mk-1]?.id||'',b=q.b,S=Math.sin;q.k=(q.k||0)+((id?1:0)-(q.k||0))*Math.min(1,dt*8);if(id)q.id=id;const k=q.k,z=q.id,low=z==='sit'||z==='sleep'?k*.24:0;
   q.f=(q.f??1)+((!m&&front(o,6.5)?0:1)-(q.f??1))*Math.min(1,dt*6);q.g.scale.setScalar(Math.max(.001,q.f));q.g.visible=q.f>.02;q.g.position.set(o.x,0,o.z);q.g.rotation.y=o.a;q.sh.scale.setScalar(Math.max(.5,1-o.y*.22));b.position.set(0,o.y+(z==='float'?k*(.8+S(t*3+o.i)*.1):0),0);b.scale.set(1+o.sq*.09+low*.4,1-o.sq*.15-low,1+o.sq*.09+low*.4);
   b.rotation.set(0,z==='spin'?k*t*7:['dance','groove','party'].includes(z)?k*S(t*4+o.i)*.6:0,k*(z==='wave'||z==='hearts'?S(t*6)*.16:z==='laugh'?S(t*13)*.07:['dance','groove'].includes(z)?S(t*6+o.i)*.14:0));if(o.flip&&!ctx.reduce)tumble(b,o.flip,.6)}
  F.mats.forEach((q,i)=>q.tick(dt,t,game.air[i],m||front(MATS[i],3)));
  // الدواير: تمتلي وهو ينطر، والقريبة تنبض.
  F.pads.forEach((q,i)=>{const k=game.near===i&&!m?Math.min(1,game.hold/STAND):0;q.fill.scale.setScalar(Math.max(.001,k));const s=1+(i%2?1:-1)*0+Math.sin(t*3+i)*.025;q.g.scale.set(s,1,s);q.b.rotation.z=Math.sin(t*1.7+i)*.07;q.b.position.y=3+Math.sin(t*2+i)*.06});
  // بالونات الدولاب.
  if(m==='wheel')g.air.forEach((b,i)=>{const k=g.live(b);if(k<0)return air.put(i,0,-60,0,0);bubble(b,k,wv);air.put(i,wv.x,wv.y,wv.z,Math.min(1,k*8,(1-k)*8)*(b.gold?.72:.58),0,0,Math.sin(t*2+i)*.12);if(!b.dyed){b.dyed=1;air.dye(i,b.gold?'#ffd23f':RAIN[b.c])}});
  // سهم أول مرة: فوق أول دايرة لين يدخل لعبة.
  const d0=A.data(),fresh=!P&&!d0.sm&&!m;arrow.visible=fresh;if(fresh){const q=SPOTS[game.near>=0?game.near:at('duck')].pad;arrow.position.set(q.x,2.6+Math.abs(Math.sin(t*3.4))*.7,q.z);arrow.rotation.y=t*2}
  // إصبع يعلّمه وين يضغط.
  if(g&&!firstTap&&g.t>1&&m!=='bump'&&!(m==='drop'&&g.phase==='up')){let q=null;if(m==='wheel'){const b=g.air.find(b=>{const k=g.live(b);return k>.25&&k<.85});if(b)q=bubble(b,g.live(b),wv)}else if(m==='duck'){const i=g.ducks.findIndex((_,i)=>g.spot(i).z>1.2),s=g.spot(Math.max(0,i));q=wv.set(F.duck.x+s.x,1.1,F.duck.z+s.z)}else if(m==='cans')q=wv.set(F.cans.x+g.dx,F.cans.y+.7,F.cans.z);if(q){B.copy(q).project(cam);tip.hidden=false;tip.style.left=(B.x+1)*50+'%';tip.style.top=(1-B.y)*50+'%'}else tip.hidden=true}else tip.hidden=true;
  /* الكاميرا */
  const k=tall?1:0;upv.set(0,1,0);let rate=5;
  if(!m||m==='shop'){const s=m==='shop'?1:0,u=moves.hidden?0:1,c=p.mk||u?1:0,w=joy>0&&!c?.8:0;lift+=(p.y-lift)*Math.min(1,dt*7);pos.set(p.x*(tall?.86:.7),(tall?8.4:6.9)-s*1.5-w-c*2.6+lift*.42,p.z+(tall?14:12.2)-s*3-w*2-c*4.4);look.set(p.x*(tall?.9:.8),2-s*.4-c*.5-u*(tall?1.3:.7)+lift*.6,p.z-(tall?6:5.4)+s*2+c*3.4+u*(tall?4.2:2.5))}
  else if(m==='wheel'){const c=cab();pos.set(c.x,c.y+.7,c.z-(tall?6.8:6));look.set(c.x*.9,c.y-3.3,c.z+8);rate=7}
  else if(m==='horse'){const a=g.a,q=RIDES[at('horse')];pos.set(q.x+Math.cos(a+.66)*(tall?10.4:9),5,q.z+Math.sin(a+.66)*(tall?10.4:9.4));look.set(q.x+Math.cos(a-.1)*4.6,2.1,q.z+Math.sin(a-.1)*4.6);rate=9}
  else if(m==='bump'){const b=g.me;pos.set(F.bump.x+b.x*.72,tall?13.4:9.6,F.bump.z+(tall?11:9.4)+b.z*.25);look.set(F.bump.x+b.x*.78,.4,F.bump.z+b.z*.45+.3);rate=6}
  else if(m==='ship'){const s=Math.sin(F.shipA),c=Math.cos(F.shipA),q=RIDES[at('ship')];pos.set(q.x+s*4+(tall?-.5:0),6.6,q.z+(tall?17.6:14));look.set(q.x+s*4.6,8.8-c*4.6,q.z);rate=9}
  else if(m==='drop'){const h=clamp((g.y-6)/5,0,1)*(g.phase==='up'||g.phase==='top'?1:0),q=F.drop;F.dh=(F.dh??0)+(h-(F.dh??0))*Math.min(1,dt*3.4);const e=F.dh;pos.set(q.x+2.2-e*9.2-Math.sin(e*PI)*1.4,g.y+2.2+e*.7,q.z+(tall?8.8:7.4)*(1-e)-e*.6);look.set(q.x+e*2,g.y+1.1-e*3,q.z+1.4+e*2.6);rate=g.phase==='fall'?14:7}
  else if(m==='duck'){pos.set(F.duck.x+.1,tall?12.2:8.2,F.duck.z+(tall?6.6:5.4));look.set(F.duck.x+.1,.6,F.duck.z+(tall?.8:.6));rate=6}
  else if(m==='cans'){pos.set(F.cans.x,3.3,F.cans.z+(tall?9.4:7.2));look.set(F.cans.x,2.2,F.cans.z);rate=6}
  else if(m==='bell'){const d=tall?1:.86;pos.set(F.bell.x+8.6*d,4.7,F.bell.z+9*d);look.set(F.bell.x+.2,tall?3.3:3.9,F.bell.z+.6);rate=6}
  else if(m==='train'){const c=F.train.cars[0];aim(eye,{mode:eyeV,line,head:F.train.head,seat:0,car:c.g,wide:view.wide,v:trip.v(clamp(g.t,0,trip.time)),t,dt});F.train.C.updateMatrixWorld();pos.copy(eye.pos).applyMatrix4(F.train.C.matrixWorld);look.copy(eye.look).applyMatrix4(F.train.C.matrixWorld);upv.copy(eye.up).transformDirection(F.train.C.matrixWorld);view.zoom=eye.zoom*mix;rate=mix<1?3+mix*mix*mix*50:1e4}
  const f=camP?1-Math.exp(-dt*(m==='train'?rate:Math.min(rate,2.5+mix*rate))):1;camP??=pos.clone();if(f===1)camL.copy(look);camP.lerp(pos,f);camL.lerp(look,f);camU.lerp(upv,f).normalize();cam.position.copy(camP);cam.up.copy(camU);cam.lookAt(camL);
  // المباني اللي بين الكاميرا والطفل تنبطح شوي.
  for(const b of F.blocks){const c=!m||m==='shop'?Math.abs(b.x-p.x)<b.r+.7&&b.z>p.z+.4&&b.z<camP.z+b.r:b.thin&&seen(b),s=c&&!b.low?.04:1;b.k=(b.k??1)+(s-(b.k??1))*Math.min(1,dt*9);b.g.scale.y=b.k;b.g.visible=(!(b.gate||b.thin)||b.k>.12)&&!(m==='bump'&&b.g===F.shop)}
 };
 // وين الطفل بالشاشة (للاختبار): صفر فوق، وواحد تحت.
 Object.assign(game,{crowd,me,seen:y=>.5-V(game.p.x,y,game.p.z).project(view.cam).y/2});view.go();
 return{game,view,enter,leave,act:doAct,sum:()=>sum,stop(){gone=true;ctx.title?.('');document.removeEventListener('gameback',back);removeEventListener('keydown',key);stick.stop();view.stop()}}
}
