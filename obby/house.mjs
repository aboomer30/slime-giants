// بيتي المجسم: يمشي الطفل داخل بيته، يلعب بأثاثه، يرتبه بإصبعه، ويعرض سلايماته. نفس المكان لزيارة صاحبه وللعب مع الربع.
// القواعد بـplay/home.mjs، والرسم بـobby/homeart.mjs.
import {T,makeKit,makeView,makeStick} from './kit.mjs';
import {makePet} from './kid.mjs';
import {buildRoom,buildItem,picOf,HIGH} from './homeart.mjs';
import * as Rules from '../play/home.mjs';
import {ITEMS,WALLS,FLOORS,GROW,CELL,STAND,SKY,TOUCH,PAY,Room,House,Hunt,Mail,parcels,fromOld,at} from '../play/home.mjs';
const PI=Math.PI,TAU=PI*2,clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),ar=n=>Number(n).toLocaleString('en'),GLOW=['#ffd23f','#5ef0bf','#ff9ecb','#8fe3ff'],RAIN=['#ff5d73','#ff9f45','#ffe14d','#5fe08a','#58b8ff','#a678ff'],PARTY=['#ffd23f','#ff9ecb','#5ef0bf','#8fe3ff','#ffffff'];
export const FACE={rug:'🌹',sofa:'🛋️',tree:'🍋',moon:'🌙',sky:'⭐',fish:'🐠',bed:'🛏️',stand:'🫙',plant:'🌸',tv:'📺',piano:'🎹',drums:'🥁',tramp:'🦘',slide:'🛝',swing:'🎠',pool:'🔴',teddy:'🧸',disco:'💃',kennel:'🐾',train:'🚂',cake:'🎂',fridge:'🧃',bath:'🛁',tent:'⛺',scope:'🔭',lava:'🔮',horse:'🦄',rocket:'🚀',throne:'👑',choco:'🍫'};
// اللي ينتهي بروحه بعد وقته، والباقي يقعد لين يمشي.
const NOTES=[523,587,659,698,784,880,988,1047],DRUM=[110,196,262,740],BEAT=[1,0,3,0,2,0,3,1],TINY=['#7be0a6','#ff9ecb','#8fe3ff','#ffd23f'],HOPS={sit:.42,lie:.5};
// لون السلايم بثلاث خانات بس، عشان ينرسل للربع.
const thin=c=>{const n=parseInt(String(c||'').slice(1),16);return Number.isFinite(n)?(n>>20&15)<<8|(n>>12&15)<<4|n>>4&15:0},thick=n=>'#'+[n>>8&15,n>>4&15,n&15].map(v=>v.toString(16).repeat(2)).join('');
const thumbs=new Map;
export function openHouse(host,ctx){
 const H=ctx.house,P=ctx.party,kit=makeKit(),order=P?[P.slot,...P.peers().map(p=>p.slot)].sort((a,b)=>a-b):[0],mine=!P&&H.mode==='mine',owner=P?P.slot===order[0]:mine,hour=new Date().getHours(),sky=P?'day':ctx.sky||(hour>=18||hour<5?'galaxy':hour>=16?'sunset':'day');H.use?.(Rules);
 const view=makeView(host,kit,{label:mine?'بيتي':'بيت صاحبي',sky,fog:[60,220],fov:[58,46,40],state:()=>game});if(!view)return{stop(){}};
 const {scene,cam,hud,box}=view,{mesh,lined,toon,flat,geo,small,ball,tube}=kit,V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),E=new T.Euler(0,0,0,'YXZ');
 let data=H.data(),room=new Room(data),house=new House(room,{slot:P?P.slot:0,order});const mail=P&&!owner?new Mail:null,parts=P&&owner?parcels(room,data.s.map(s=>thin(s?.c))):[];let ready=!mail,tints=[];
 const game={get house(){return house},get room(){return room},get p(){return house.p},get on(){return house.on},get data(){return data},get ready(){return ready},mine,mode:'',sel:null,trial:null,lit:0};
 /* ---------- المكان ---------- */
 const quad=geo('hoQ',()=>new T.PlaneGeometry(1,1)),world=new T.Group;scene.add(world);let shell=null,stars=null;const pieces=new Map,lights=scene.children.filter(o=>o.isLight).map(o=>[o,o.intensity]),dome=scene.children.find(o=>o.renderOrder===-2),dawn=dome&&Object.fromEntries(['a','b','c'].map(k=>[k,dome.material.uniforms[k].value.clone()])),dusk={a:new T.Color('#0b0730'),b:new T.Color('#1c1258'),c:new T.Color('#3b2a86')};let dim=0;
 const paintStand=(o,s)=>{
  const m=o.api.pic,old=m.material.map;if(old){old.dispose();m.material.map=null}const tint=typeof s==='string'?s:null;m.visible=!!s;o.api.plus.visible=!s&&mine;if(!s)return;
  const c=document.createElement('canvas');c.width=216;c.height=180;const x=c.getContext('2d');if(tint)blobby(x,tint);else H.paint(x,s,108,s.h?118:104,s.h?66:76,1);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;m.material.map=t;m.material.needsUpdate=true
 };
 const stands=()=>room.list.filter(q=>q.k===STAND),shown=i=>P?tints[i]||'':data.s[i]||null;
 function fresh(){stands().forEach((q,i)=>{const o=pieces.get(q);if(o)paintStand(o,shown(i))})}
 const place=(q,o=pieces.get(q))=>{if(!o||ITEMS[q.k].kind==='k')return;const m=room.mid(q);o.o.position.set(m.x,0,m.z);o.o.rotation.y=m.a};
 function add(q){
  const I=ITEMS[q.k];if(I.kind==='k'){pieces.set(q,{q,o:hang(),api:{},st:{hit:9}});return}
  const o={...buildItem(kit,q.k),q};o.st={q,hit:9,lit:false,used:false,useT:0,keyT:[]};if(!['r'].includes(I.kind)&&I.id!=='fish')kit.shadow(o.o,Math.max(I.w,I.d)*CELL*1.05);world.add(o.o);pieces.set(q,o);place(q,o)
 }
 const strip=o=>{if(o.api.pic){o.api.pic.material.map?.dispose();o.api.pic.material.dispose()}kit.drop(o.o)};
 // نجوم معلقة بالسقف: كل ما كبر البيت كثرت.
 function hang(){const g=new T.Group,W=room.W*CELL,D=room.D*CELL,n=12+room.zone*3;world.add(g);for(let i=0;i<n;i++){const x=-W/2+.7+(i*.618%1)*(W-1.4),z=-D/2+.5+(i*.382%1)*D*.55,y=2.4+(i%3)*.32;mesh(tube,flat('#ffffff',{transparent:true,opacity:.4}),g,x,(y+HIGH+.6)/2,z,.008,HIGH+.6-y,.008);mesh(kit.star,flat(['#ffe99a','#ffd23f','#fff6c4'][i%3]),g,x,y,z,.13+(i%2)*.05).userData.i=i}g.userData.sky=1;return g}
 function build(){
  if(shell){for(const o of pieces.values())strip(o);pieces.clear();shell.wm.dispose();shell.fm.dispose();kit.drop(shell.g)}
  shell=buildRoom(kit,room);world.add(shell.g);for(const q of room.list)add(q);fresh();house.use(room);slimes()
 }
 /* ---------- السلايمات الصغار المتخبية ---------- */
 let hunt=null;const tinyG=new T.Group;lined(ball,toon('#ffffff'),tinyG,0,.24,0,.3,.26,.28,.03);for(const s of [-1,1]){mesh(small,flat('#24103c'),tinyG,s*.1,.29,.26,.045,.065,.03);mesh(small,flat('#24103c'),tinyG,s*.09,.03,.1,.07,.03,.1)}
 // الوجه يبقى غامق: الجسم بس ياخذ اللون.
 const tiny=Array.from({length:4},()=>{const g=new T.Group;scene.add(g);const b=lined(ball,new T.MeshToonMaterial({gradientMap:kit.steps}),g,0,.26,0,.32,.27,.3,.03);for(const s of [-1,1]){mesh(small,flat('#ffffff'),g,s*.11,.32,.24,.075,.095,.05);mesh(small,flat('#24103c'),g,s*.11,.32,.285,.04,.06,.03)}kit.shadow(g,.7);g.visible=false;return{g,b}});
 function slimes(){if(P?!ready:!mine)return hunt=null;const gone=hunt?.gone;hunt=new Hunt(house,P?P.rand(5):seeded(data.day*97+5));if(P){if(gone)hunt.gone=gone}else for(let i=0;i<3;i++)if(data.hs>>i&1)hunt.gone.add(i)}
 const outs=()=>!hunt||game.mode?[]:P?hunt.out:hunt.out.filter(i=>i<3);
 /* ---------- الناس ---------- */
 const cast=(slot,look,ring=P)=>{const g=new T.Group,b=new T.Group;scene.add(g);g.add(b);const f=kit.kid(look,b);if(ring){const r=mesh(geo('who',()=>new T.RingGeometry(.5,.66,30).rotateX(-PI/2)),flat(GLOW[slot],{transparent:true,opacity:.9,depthWrite:false}),g,0,.09,0);r.renderOrder=1}const shade=kit.shadow(scene,1.2),em=mesh(quad,flat('#ffffff'),scene,0,-50,0);em.visible=false;const pet=new T.Group;scene.add(pet);if(look.pet)makePet(T,kit,look,pet);return{g,b,f,shade,em,pet,slot,x:0,z:0,a:0,y:0,v:0,up:0,flip:0,from:null,fromT:9,px:0,pz:0}};
 const me=cast(P?P.slot:0,ctx.look),pals=new Map,friend=!P&&!mine?cast(1,H.look,false):null;me.px=house.p.x+.8;me.pz=house.p.z;
 if(friend){friend.x=0;friend.z=0}
 const box1=friend&&!H.took()?present():null;
 function present(){const g=new T.Group;scene.add(g);lined(kit.slab(.8,.8,.7,.1),toon('#ff5d8f'),g,0,.7,0);lined(kit.slab(.88,.88,.2,.1,.06),toon('#ffd23f'),g,0,.86,0);mesh(kit.slab(.18,.84,.72,.03,.01),toon('#ffd23f'),g,0,.71,0);for(const s of [-1,1]){const r=lined(ball,toon('#5ef0bf'),g,s*.17,1,0,.19,.12,.1,.02);r.rotation.z=s*.5}return g}
 const box2=()=>{const [x,z]=house.clear(1.7,room.D*CELL/2-2.2);return{x,z}};
 // علامة اللي مختاره، وصورة ترتفع.
 const frame=mesh(geo('hoF',()=>new T.BoxGeometry(1,1,1).translate(0,.5,0)),new T.MeshBasicMaterial({color:'#5ef0bf',transparent:true,opacity:.42,depthWrite:false}),scene);frame.visible=false;frame.renderOrder=2;
 const floats=[];const rise=(e,x,y,z,s=.6)=>{const m=mesh(quad,picOf(kit,e),scene,x,y,z,s);m.renderOrder=4;floats.push({m,t:0,s,x,y,z})};
 const falls=[0,1,2].map(()=>{const m=mesh(kit.star,flat('#fff6c4'),scene,0,-60,0,.26);m.visible=false;return{m,t:9}});
 /* ---------- الشاشة ---------- */
 hud.classList.add('fr','hm');hud.innerHTML=`<div class="frTop"><b class="hmHunt" hidden></b><b class="frTime" dir="ltr" hidden></b></div><div class="v3Say" aria-live="polite"></div>${friend?`<b class="hmWho"></b>`:''}<div class="hmKeys" hidden></div><div class="hmBar" hidden><button data-hm="turn" aria-label="لفّها"><svg viewBox="0 0 48 48" aria-hidden="true"><path d="M38 24a14 14 0 1 1-5-11" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"/><path d="M38 4v13H25z" fill="#fff"/></svg></button><button data-hm="away" aria-label="شيلها">📦</button><button data-hm="pay" class="pay" hidden></button></div><div class="hmPanel" hidden></div><div class="hmPick" hidden></div>${mine?'<button class="hmFix" aria-label="رتّب بيتك" data-hm="fix">🪑</button>':''}<div class="frDo"><button class="hmDo" hidden aria-label="العب فيه"></button><button class="frJump" aria-label="نط"><svg viewBox="0 0 48 48" aria-hidden="true"><path d="M24 5L41 24H31V33H17V24H7Z" fill="#fff" stroke="#24103c" stroke-width="3.4" stroke-linejoin="round"/><path d="M11 42q13-8 26 0" fill="none" stroke="#24103c" stroke-width="4.6" stroke-linecap="round"/></svg></button></div>`;
 const $=q=>hud.querySelector(q),say=$('.v3Say'),doB=$('.hmDo'),jumpB=$('.frJump'),walk=$('.frDo'),panel=$('.hmPanel'),bar=$('.hmBar'),keys=$('.hmKeys'),pick=$('.hmPick'),fix=$('.hmFix'),stick=makeStick(view);if(friend)$('.hmWho').textContent=H.name||'';
 let sayT=0,told={},gone=false,over=false,sent=-9,last='',part=0,tab='sit',near=null,graceT=0,loopT=0,beat=0,joy=0,camP=null,camL=V(),panX=0,panZ=0,yawn=0,crown=0,lift=0,wait=0,seenGift=false,zz=0;
 const tell=(h,s=1.4)=>{say.innerHTML=h;say.classList.remove('on');void say.offsetWidth;say.classList.add('on');sayT=s},voice=(k,once=false)=>{if(once&&told[k])return;told[k]=1;ctx.say?.(k)},spot=q=>room.mid(q),busy=()=>P&&(P.time()<0||over||!ready);
 const huntUI=()=>{const e=$('.hmHunt');if(P)e.innerHTML='🫠 '+ar(hunt?.mine||0),e.hidden=false;else if(mine){const n=[0,1,2].filter(i=>data.hs>>i&1).length;e.hidden=n>2||!!game.mode;e.innerHTML=[0,1,2].map(i=>`<i class="${i<n?'on':''}"></i>`).join('')}};
 /* ---------- اللعب بالأثاث ---------- */
 const party=(x,y,z,n=30)=>view.burst(x,y,z,n,PARTY,{up:7,spread:5,life:1.2,size:.16});
 function use(q){
  if(!q||busy()||game.mode)return;const I=ITEMS[q.k],o=pieces.get(q),m=spot(q),u=I.use,st=o.st;if(!u||house.on)return;joy=0;
  const pop=(n=12,c=o.api.bits||PARTY)=>view.burst(m.x,o.api.top||1.2,m.z,n,c,{up:4,spread:2.6,life:.9});
  if(u==='light'){st.lit=!st.lit;ctx.sound('plop');ctx.tone(st.lit?880:440);if(st.lit)pop(8,['#ffe99a','#ffffff']);return}
  if(u==='tv'){st.lit=!st.lit;ctx.sound('plop');ctx.tone(st.lit?660:330);if(st.lit){tell('📺',.7);voice('hm-tv',true)}return}
  if(u==='shake'){st.hit=0;ctx.sound('squish');pop(12);return}
  if(u==='feed'){st.hit=0;ctx.sound('plop');pop(10);for(let i=0;i<3;i++)rise('🫧',m.x+(i-1)*.5,1.7,m.z,.36);return}
  if(u==='slime'){const i=stands().indexOf(q);if(mine)return choose(i);st.hit=0;ctx.sound('squish');rise('💖',m.x,2,m.z);return}
  if(u==='nap'){st.lit=!st.lit;ctx.sound('plop');me.nap=st.lit?q:null;rise(st.lit?'💤':'💖',m.x,1.8,m.z);return}
  // يروح لمكانه بنطة، وبعدها يبدا.
  me.from={x:me.g.position.x,y:me.g.position.y,z:me.g.position.z};me.fromT=0;house.enter(q);st.used=true;st.useT=0;graceT=.45;loopT=0;ctx.sound('boing');stood(false);
  if(u==='keys'||u==='pads')keyboard(u);
  if(u==='sleep'){voice('hm-night',true);zz=0}else if(u==='balls')view.burst(m.x,.9,m.z,26,RAIN,{up:5,spread:3.4,life:.9,size:.2});else if(u==='bath')ctx.sound('squish');else if(u==='fly')voice('hm-fly',true);else if(u==='hide'){tell('🙈',.8);ctx.sound('plop')}
  if(I.id==='sofa'){const tv=room.list.find(x=>ITEMS[x.k].id==='tv');if(tv)pieces.get(tv).st.lit=true}
  if(I.id==='throne'){ctx.sound('win');party(m.x,2.4,m.z);tell('👑',.9)}
 }
 const stood=v=>{keys.hidden=v||keys.hidden;if(v)keys.hidden=true};
 function off(hop=true){
  const o=house.on;if(!o)return;const st=pieces.get(o.q)?.st;if(st){st.used=false;if(o.use==='dance')st.lit=false}
  house.leave();const p=house.p;p.a=0;keys.hidden=true;me.from={x:me.g.position.x,y:Math.min(3,me.g.position.y),z:me.g.position.z};me.fromT=0;me.flip=0;if(hop)ctx.tone(480);
  if(o.use==='sleep'){tell('☀️',.9);ctx.sound('bell');for(let i=0;i<3;i++)rise('💖',p.x+(i-1)*.5,1.6,p.z,.5)}
 }
 function keyboard(u){
  keys.hidden=false;keys.className='hmKeys '+u;keys.innerHTML=(u==='keys'?NOTES.map((n,i)=>[RAIN.concat('#ff9ecb','#ffffff')[i],'']):[['#ff4f6d','🔴'],['#58b8ff','🔵'],['#5fe08a','🟢'],['#ffd23f','⭐']]).map(([c,e],i)=>`<button data-key="${i}" style="--c:${c}" aria-label="${ar(i+1)}">${e}</button>`).join('')
 }
 const strike=i=>{const o=house.on;if(!o)return;const st=pieces.get(o.q).st,m=spot(o.q);st.keyT[i]=view.time;if(o.use==='keys'){ctx.rest?.(3);ctx.tone(NOTES[i]);if((o.n=(o.n||0)+1)%3===0)rise('🎵',m.x+(i-3.5)*.25,1.6,m.z,.42)}else{ctx.tone(DRUM[i]);ctx.sound(i===3?'bell':'tick');view.burst(m.x+[0,-.6,.6,1][i],1.5,m.z,6,['#ffd23f','#ffffff'],{up:3,spread:1.6,life:.5})}me.up=1;me.hit=.18};
 const during=(real)=>{
  const o=house.on;if(!o)return;const api=pieces.get(o.q).api,st=pieces.get(o.q).st,m=spot(o.q),t=o.t,was=t-real,each=(s,at=0)=>Math.floor((t-at)/s)>Math.floor((was-at)/s),g=me.g.position;st.useT=t;
  if(o.use==='bounce'&&each(1/1.05)&&t>.3){ctx.sound('boing');if(Math.floor(t*1.05)%3===2)tell('🤸',.6);view.burst(m.x,.6,m.z,6,PARTY,{up:2,spread:3,life:.5})}
  if(o.use==='sleep'&&each(1.3))rise('💤',g.x+.3,1.7,g.z-1,.5);
  if(o.use==='hug'&&each(.7))rise(['💖','💗','💕'][Math.floor(t/.7)%3],g.x+.4,1.7,g.z,.5);
  if(o.use==='balls'&&each(.9)){view.burst(g.x,.8,g.z,8,RAIN,{up:4,spread:2.4,life:.7,size:.17});ctx.sound('plop')}
  if(o.use==='bath'&&each(.6))rise('🫧',m.x+(Math.random()-.5)*2,1.2,m.z,.34+Math.random()*.2);
  if(o.use==='swing'&&each(PI/1.15))ctx.tone(420+Math.floor(t)%4*40);
  if(o.use==='rock'&&each(PI/3.4))ctx.tone(500+Math.floor(t*2)%3*60);
  if(o.use==='ride'&&each(1.2)){rise('💨',g.x,1.3,g.z,.36);ctx.tone(330)}
  if(o.use==='dance'){st.lit=true;ctx.rest?.(1);while(loopT<t){const b=BEAT[beat%8];if(b)ctx.tone(DRUM[b]);ctx.tone([392,523,659,523,440,587,698,587][beat%8]);beat++;loopT+=.24}if(each(1.5))rise(['🎵','🎶','✨'][Math.floor(t/1.5)%3],g.x+.6,2,g.z,.5)}
  if(['snack','treat'].includes(o.use)&&each(.55,.3))rise((o.use==='treat'?['🍓','🍫','🍡']:['🧃','🍎','🍦','🍪'])[Math.floor(t/.55)%(o.use==='treat'?3:4)],g.x+.25,1.5,g.z+.3,.5),ctx.sound('plop');
  if(o.use==='cake'&&each(9,.5)){st.hit=0;party(m.x,2.4,m.z,44);ctx.sound('win');tell('🎉',1.1)}
  if(o.use==='slide'&&t>1.35&&was<=1.35)ctx.sound('chase');
  if(o.use==='slide'&&t>2.3&&was<=2.3){view.burst(g.x,.3,g.z,12,['#ffffff','#ffe14d'],{up:3,spread:3});ctx.sound('squish')}
  if(o.use==='fly'){if(t<1.8&&each(.6)){tell(ar(3-Math.floor(t/.6)),.5);ctx.tone(520)}if(t>1.8&&was<=1.8){ctx.sound('chase');view.burst(m.x,.4,m.z,40,['#ffffff','#ffd9b0','#ffb52e'],{up:2,spread:8,life:1.4,size:.4,g:1})}if(t>4.4&&was<=4.4){tell('🌟',1);ctx.sound('bell');party(m.x,api.rise(4.4)+1,m.z,30)}if(t>7&&was<=7){ctx.sound('squish');view.burst(m.x,.4,m.z,30,['#ffffff'],{up:2,spread:7,life:1,size:.3,g:2})}}
  if(o.use==='scope'&&each(.9)){const f=falls.find(f=>f.t>1.2);if(f){f.t=0;f.x=m.x-5+Math.random()*4;f.y=7+Math.random()*3;f.m.visible=true;ctx.tone(1000+Math.random()*300)}}
  if(api.time&&t>api.time)off(false)
 };
 /* ---------- السلايمات المعروضة ---------- */
 let pickAt=0;
 function choose(i){const l=H.slimes().slice(0,30);if(!l.length){voice('hm-none');tell('🫙',1);return}pickAt=i;game.mode='pick';walk.hidden=true;if(fix)fix.hidden=true;pick.hidden=false;pick.innerHTML=`<b class="hmBig">🫙</b><div>${data.s[i]?'<button data-pick="-1" aria-label="شيل السلايم">📦</button>':''}${l.map((s,j)=>`<button data-pick="${j}" aria-label="سلايم ${ar(j+1)}"><canvas width="150" height="126"></canvas></button>`).join('')}</div>`;pick.querySelectorAll('canvas').forEach((c,j)=>H.paint(c.getContext('2d'),l[j],75,l[j].h?82:72,l[j].h?46:52,1));voice('hm-slime',true);huntUI()}
 const unpick=()=>{game.mode='';pick.hidden=true;walk.hidden=false;if(fix)fix.hidden=false;huntUI()};
 function picked(j){const q=stands()[pickAt],s=j<0?null:H.slimes()[j];while(data.s.length<pickAt)data.s.push(null);data.s[pickAt]=s?H.lite(s):null;keep();unpick();fresh();const m=spot(q),o=pieces.get(q);if(s){o.st.hit=0;ctx.sound('win');view.burst(m.x,1.4,m.z,22,PARTY,{up:5,spread:3,life:1});rise('💖',m.x,2.1,m.z)}else ctx.sound('plop')}
 /* ---------- الترتيب ---------- */
 const keep=()=>{const l=room.list;if(game.trial){room.list=l.filter(q=>q!==game.trial.q)}data.r=room.pack();data.f=game.trial?.f??room.floor;data.w=game.trial?.w??room.wall;if(game.trial?.style)data[game.trial.kind]=game.trial.was;room.list=l;H.keep(data)};
 const thumbCam=new T.PerspectiveCamera(30,1,.1,60),thumbScene=new T.Scene,queue=[];thumbScene.add(new T.HemisphereLight('#ffffff','#b48bff',1.6));{const s=new T.DirectionalLight('#fff4dd',1.6);s.position.set(4,9,8);thumbScene.add(s)}thumbScene.background=new T.Color('#5a3a92');
 function shoot(){
  const k=queue.shift();if(k===undefined)return;if(!thumbs.has(k)){
   const b=ITEMS[k].kind==='k'?null:buildItem(kit,k),g=b?b.o:new T.Group;if(!b)for(let i=0;i<5;i++)mesh(kit.star,flat('#ffe14d'),g,(i-2)*.6,1+Math.abs(i-2)*.35,0,.3+(i===2?.16:0));
   if(b){b.api.tick?.(1,{q:{x:0},hit:9,lit:true,used:false,useT:0},cam.quaternion,0);if(b.api.pic){b.api.pic.visible=false;b.api.plus.visible=true}}
   thumbScene.add(g);const bx=new T.Box3().setFromObject(g),c=bx.getCenter(V()),r=bx.getSize(V()).length()/2;thumbCam.position.set(c.x+r*1.5,c.y+r*1.7,c.z+r*3.1);thumbCam.lookAt(c);thumbCam.updateProjectionMatrix();
   const old=view.gl.getRenderTarget(),cv=view.cv,n=Math.min(cv.width,cv.height,264),px=view.gl.getPixelRatio();view.gl.setViewport(0,0,n/px,n/px);view.gl.render(thumbScene,thumbCam);const o=document.createElement('canvas');o.width=o.height=132;o.getContext('2d').drawImage(cv,0,cv.height-n,n,n,0,0,132,132);thumbs.set(k,o.toDataURL('image/webp',.8));view.gl.setRenderTarget(old);view.gl.setViewport(0,0,cv.width/px,cv.height/px);if(b?.api.pic)b.api.pic.material.dispose();kit.drop(g)
  }
  panel.querySelectorAll(`[data-item="${k}"] img`).forEach(i=>{i.src=thumbs.get(k)})
 }
 const price=I=>I.g?`💎 ${ar(I.g)}`:`<sg-coin></sg-coin> ${ar(I.c)}`,poor=I=>I.g?H.gems()<I.g:H.coins()<I.c,own=k=>ITEMS[k].gift||data.o.includes(ITEMS[k].id);
 const TABS=[['sit','🪑'],['paint','🎨'],['grow','⬆️']];
 function sheet(){
  const tabs=`<div class="hmTabs">${TABS.filter(([k])=>k!=='grow'||room.zone<3).map(([k,e])=>`<button data-tab="${k}" class="${k===tab?'on':''}" aria-label="${{sit:'أثاث',paint:'ألوان البيت',grow:'كبّر البيت'}[k]}">${e}</button>`).join('')}<button class="ok" data-hm="done" aria-label="خلصت">✓</button></div>`;
  let body='';if(tab==='sit'){const l=ITEMS.map((I,k)=>({I,k,o:own(k),n:room.list.filter(q=>q.k===k&&q!==game.trial?.q).length})).filter(x=>x.o||!x.I.gift);l.sort((a,b)=>b.o-a.o||(a.I.g?1e4+a.I.g:a.I.c)-(b.I.g?1e4+b.I.g:b.I.c));
   body=`<div class="hmGrid">${l.map(({I,k,o,n})=>{const full=o&&n>=(k===STAND?room.stands:1);return`<button data-item="${k}" class="${o?full?'in':'own':poor(I)?'far':'can'}" aria-label="${I.n}"><img alt="" src="${thumbs.get(k)||'data:image/gif;base64,R0lGODlhAQABAAAAACw='}"><small>${o?full?'✓':'➕':price(I)}</small></button>`}).join('')}</div>`;
   for(const x of l)if(!thumbs.has(x.k)&&!queue.includes(x.k))queue.push(x.k)}
  else if(tab==='paint')body=`<div class="hmSkin">${[['w',WALLS,room.wall],['f',FLOORS,room.floor]].map(([kind,list,on])=>`<div>${list.map(([n,c],i)=>{const has=!c||data.o.includes(kind+i);return`<button data-skin="${kind}${i}" class="${i===on?'on':''}${has?'':H.coins()<c?' far':' can'}" aria-label="${n}"><canvas width="128" height="128"></canvas>${has?'':`<small><sg-coin></sg-coin> ${ar(c)}</small>`}</button>`}).join('')}</div>`).join('')}</div>`;
  else body=`<div class="hmGrow"><i>🏠</i><b>➜</b><i class="big">🏠<em>${['','🌙','🌳','🏰'][room.zone+1]}</em></i><button data-hm="grow" class="big${H.coins()<GROW[room.zone]?' far':''}" aria-label="كبّر بيتك">⬆️ <sg-coin></sg-coin> ${ar(GROW[room.zone])}</button></div>`;
  const y=panel.querySelector('.hmGrid')?.scrollTop||0;panel.innerHTML=tabs+body;const g=panel.querySelector('.hmGrid');if(g)g.scrollTop=y;
  if(tab==='paint')import('./homeart.mjs').then(m=>panel.querySelectorAll('[data-skin] canvas').forEach(c=>{const k=c.parentNode.dataset.skin;(k[0]==='w'?m.WALLART:m.FLOORART)[+k.slice(1)](c.getContext('2d'))}))
 }
 function arrange(on){
  if(on){if(house.on)off(false);game.mode='fix';tab='sit';panX=house.p.x;panZ=0;panel.hidden=false;walk.hidden=true;fix.hidden=true;sheet();voice('hm-fix',true)}
  else{drop();select(null);game.mode='';panel.hidden=true;walk.hidden=false;fix.hidden=false;house.use(room);slimes();fresh()}
  hud.classList.toggle('fixing',on);ctx.title?.(on?'رتّب بيتك':'');huntUI()
 }
 function select(q){game.sel=q;const t=game.trial;bar.hidden=!q&&!t;const pay=bar.querySelector('.pay'),one=q&&ITEMS[q.k].kind!=='k';bar.querySelector('[data-hm=turn]').hidden=!one;bar.querySelector('[data-hm=away]').hidden=!q&&!t;pay.hidden=!t;if(t){const I=t.I||{c:t.c};pay.innerHTML='✓ '+price(I);pay.classList.toggle('far',poor(I))}}
 // تجربة قبل الشراء: إذا ما اشترى ترجع مثل ما كانت.
 function drop(){const t=game.trial;if(!t)return;game.trial=null;if(t.q){room.away(t.q);const o=pieces.get(t.q);pieces.delete(t.q);if(o)strip(o)}else{room[t.kind==='w'?'wall':'floor']=t.was;build()}}
 function put(k){
  const I=ITEMS[k],o=own(k);drop();select(null);
  if(o&&!room.can(k)){const q=[...room.list].reverse().find(q=>q.k===k);if(I.kind==='k'){room.away(q);const x=pieces.get(q);pieces.delete(q);strip(x);ctx.sound('plop');keep();return sheet()}if(q){select(q);const m=spot(q);panX=m.x;panZ=m.z;ctx.tone(620);return}voice('hm-full');return tell('📦',1)}
  const q=room.put(k,room.cx(panX),room.cz(panZ));if(!q){voice('hm-full');ctx.tone(200);return tell('📦',1)}
  add(q);const m=spot(q);if(I.kind!=='k'){panX=m.x;panZ=m.z}ctx.sound('plop');view.burst(m.x,.6,m.z,14,PARTY,{up:4,spread:3});if(!o)game.trial={q,I};select(q);if(o)keep();fresh();sheet()
 }
 function skin(code){
  const kind=code[0],i=+code.slice(1),c=(kind==='w'?WALLS:FLOORS)[i][1],has=!c||data.o.includes(code);drop();select(null);const key=kind==='w'?'wall':'floor',was=room[key];if(was===i)return sheet();room[key]=i;build();ctx.sound('plop');
  if(has)keep();else{game.trial={kind,was,c,code};select(null)}sheet()
 }
 function pay(){
  const t=game.trial;if(!t)return;const I=t.I||{c:t.c,id:t.code};if(!H.buy(I.id,I.c||0,I.g||0)){const b=bar.querySelector('.pay');b.classList.remove('no');void b.offsetWidth;b.classList.add('no');ctx.tone(200);voice(I.g?'hm-gem':'hm-few');return}
  data.o.push(I.id);game.trial=null;keep();ctx.sound('win');const m=t.q?spot(t.q):{x:panX,z:0};party(m.x,1.6,m.z,40);tell('🎉',1);select(t.q&&ITEMS[t.q.k].kind!=='k'?t.q:null);sheet()
 }
 function grow(){
  drop();select(null);const c=GROW[room.zone];if(!H.buy('',c,0)){ctx.tone(200);return voice('hm-few')}
  data.z=room.zone+1;data.r=room.pack();room=new Room(data);house=new House(room);build();keep();ctx.sound('win');ctx.sound('bell');voice('hm-grow');tell('🏠⬆️',2);for(let i=0;i<3;i++)setTimeout(()=>{if(!gone)party((i-1)*room.W*CELL/3,2.4,0,26)},i*260);tab='sit';wait=2.6;panX=room.G?room.W*CELL/4:0;panZ=0;panel.hidden=true;setTimeout(()=>{if(gone||game.mode!=='fix')return;panel.hidden=false;sheet()},2400)
 }
 /* ---------- اللمس ---------- */
 const ray=new T.Raycaster,level=new T.Plane(V(0,1,0),0),B=V(),aim=e=>{const r=view.cv.getBoundingClientRect();ray.setFromCamera(new T.Vector2((e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2),cam);return ray},ground=e=>aim(e).ray.intersectPlane(level,B)?{x:B.x,z:B.z}:null;
 function under(e){aim(e);let best=null,far=1e9;for(const [q,o] of pieces){if(ITEMS[q.k].kind==='k')continue;const h=ray.intersectObject(o.o,true).find(h=>h.object.visible&&h.object.geometry!==geo('shade'));if(h&&h.distance+(ITEMS[q.k].kind==='r'?.8:0)<far){far=h.distance;best=q}}return best}
 let drag=null,press=null;
 const down=e=>{
  if(e.target.closest('button,.hmPanel,.hmPick'))return;
  if(game.mode==='pick')return unpick();if(game.mode!=='fix'){press={x:e.clientX,y:e.clientY,t:view.time,id:e.pointerId};return}
  e.stopImmediatePropagation();try{box.setPointerCapture(e.pointerId)}catch{}const g=ground(e),q=under(e);if(!g)return;
  if(q){if(game.trial&&q!==game.trial.q){drop();sheet()}select(q);const f=room.foot(q);drag={id:e.pointerId,q,dx:room.cx(g.x)-f.x,dz:room.cz(g.z)-f.z,x:q.x,z:q.z,ok:true};ctx.tone(620)}else drag={id:e.pointerId,pan:true,x:e.clientX,y:e.clientY,px:panX,pz:panZ}
 },move=e=>{
  if(!drag||e.pointerId!==drag.id)return;if(drag.pan){const k=.016*(view.wide<.8?1:1.15);panX=clamp(drag.px-(e.clientX-drag.x)*k,-room.W*CELL/2,room.mx(room.all));panZ=clamp(drag.pz-(e.clientY-drag.y)*k,-room.D*CELL/2,room.D*CELL/2);drag.far=Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>8;return}
  if(e.type)drag.at=[e.clientX,e.clientY];const g=ground(e);if(!g)return;const x=Math.round(room.cx(g.x)-drag.dx),z=Math.round(room.cz(g.z)-drag.dz);if(x===drag.x&&z===drag.z)return;drag.x=x;drag.z=z;drag.ok=room.move(drag.q,x,z);if(drag.ok)ctx.tone(500+(x+z)%5*30)
 },up=e=>{
  if(press&&e.pointerId===press.id){const p=press;press=null;if(view.time-p.t<.35&&Math.hypot(e.clientX-p.x,e.clientY-p.y)<14)touch(e)}
  if(!drag||e.pointerId!==drag.id)return;const d=drag;drag=null;if(d.pan){if(!d.far&&!game.trial)select(null);return}place(d.q);if(!game.trial||d.q!==game.trial.q)keep();ctx.sound('plop')
 };
 // إذا وصل بالقطعة لطرف الشاشة تمشي الكاميرا معاه.
 function edge(dt){
  if(!drag?.at)return;const r=view.cv.getBoundingClientRect(),up=view.wide<.8,w=up?r.width:r.width*.56,h=up?r.height*.56:r.height,x=drag.at[0]-r.left,y=drag.at[1]-r.top,ax=x<48?-1:x>w-48?1:0,az=y<48?-1:y>h-40?1:0;if(!ax&&!az)return;
  panX=clamp(panX+ax*dt*4,-room.W*CELL/2,room.mx(room.all));panZ=clamp(panZ+az*dt*4,-room.D*CELL/2,room.D*CELL/2);move({pointerId:drag.id,clientX:drag.at[0],clientY:drag.at[1]})
 }
 // ضغطة على قطعة وهو يمشي: يروح لها على طول.
 function touch(e){if(busy())return;if(house.on){if(!['keys','pads'].includes(house.on.use)&&house.on.use!=='fly')off();return}const q=under(e);if(q&&ITEMS[q.k].use)use(q)}
 box.addEventListener('pointerdown',down,true);box.addEventListener('pointermove',move);box.addEventListener('pointerup',up);box.addEventListener('pointercancel',()=>{if(drag?.q)place(drag.q);drag=press=null});
 const hop=()=>{if(busy()||game.mode)return;if(house.on)return house.on.use==='fly'?0:off();const k=house.hop();if(!k)return;ctx.tone(k==='flip'?760:520);if(k==='flip'){me.flip=1e-3;ctx.sound('boing')}view.burst(house.p.x,house.p.y+.1,house.p.z,6,PARTY,{up:2,spread:3,life:.5})};
 jumpB.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();hop()});doB.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();if(near)use(near)});keys.addEventListener('pointerdown',e=>{const b=e.target.closest('[data-key]');e.stopPropagation();if(b){e.preventDefault();strike(+b.dataset.key);b.classList.remove('hit');void b.offsetWidth;b.classList.add('hit')}});walk.addEventListener('pointerdown',e=>e.stopPropagation());
 hud.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;const a=b.dataset;
  if(b===jumpB){if(!e.detail)hop()}else if(b===doB){if(!e.detail&&near)use(near)}else if(a.key){if(!e.detail)strike(+a.key)}
  else if(a.pick!==undefined)picked(+a.pick);else if(a.tab){tab=a.tab;drop();select(null);sheet();ctx.tone(560);if(tab==='grow')voice('hm-big',true)}else if(a.item!==undefined)put(+a.item);else if(a.skin)skin(a.skin);
  else if(a.hm==='fix')arrange(true);else if(a.hm==='done')arrange(false);else if(a.hm==='grow')grow();else if(a.hm==='pay')pay();
  else if(a.hm==='turn'){if(game.sel&&room.turn(game.sel)){place(game.sel);ctx.tone(700);if(game.sel!==game.trial?.q)keep()}else ctx.tone(200)}
  else if(a.hm==='away'){const q=game.sel;if(game.trial){drop();select(null)}else if(q){const i=q.k===STAND?stands().indexOf(q):-1;room.away(q);const o=pieces.get(q);pieces.delete(q);strip(o);if(i>=0)data.s.splice(i,1);select(null);keep();fresh()}ctx.sound('plop');sheet()}
 });
 const key=e=>{if(e.key===' '&&!e.repeat){e.preventDefault();hop()}else if(e.key==='Enter'&&e.target===document.body&&near)use(near);else if(e.key==='Escape')back(e)};addEventListener('keydown',key);
 // سهم الرجوع: من الترتيب أو الاختيار أو اللعبة يرجع يمشي، ومن المشي يطلع.
 const back=e=>{if(gone||over)return;if(game.mode==='pick')unpick();else if(game.mode==='fix')arrange(false);else if(house.on&&!P)off();else return;e.preventDefault()};document.addEventListener('gameback',back);
 /* ---------- كل خطوة ---------- */
 function hear(){for(const p of P.peers()){
  const d=House.read(p.mv?.d),o=pals.get(p.slot)||pals.set(p.slot,cast(p.slot,p.look)).get(p.slot);if(!o.seen){o.seen=1;const i=order.indexOf(p.slot);o.x=(i-(order.length-1)/2)*.9;o.z=room.D*CELL/2-.7;o.a=PI}o.s=d||o.s;o.off=p.off;
  if(d&&mail&&!ready&&d.part.length&&p.slot===order[0]){const got=mail.add(d.part);if(got)welcome(got.room,got.tints)}
  if(d&&hunt)hunt.hear(d.got)
 }}
 function welcome(R,c){room=R;const keepP=house.p;house=new House(room,{slot:P.slot,order});house.p.x=keepP.x;house.p.z=Math.min(keepP.z,room.D*CELL/2-.4);house.free();tints=c.map(n=>n?thick(n):'');ready=true;build();huntUI()}
 if(P&&owner)tints=data.s.map(s=>s?thick(thin(s.c)):'');
 const catches=()=>{
  if(!hunt)return;const i=P?hunt.touch(house.p):(()=>{for(const i of outs()){const[x,z]=hunt.spots[i];if(house.p.y<1&&Math.hypot(house.p.x-x,house.p.z-z)<TOUCH){hunt.gone.add(i);return i}}return-1})();if(i<0)return;
  const[x,z]=hunt.spots[i];view.burst(x,.6,z,18,[TINY[i%4],'#ffffff'],{up:5,spread:3,life:.8});ctx.sound('squish');ctx.tone(760);joy=.9;
  if(P){P.score(hunt.mine*PAY);tell('+1',.5)}else{data.hs|=1<<i;H.found(i);const all=(data.hs&7)===7;tell(`<small><sg-coin></sg-coin> +${ar(5)}</small>`,1.1);if(all){voice('hm-all');party(x,1.6,z,40);ctx.sound('win')}}huntUI()
 };
 view.step=real=>{
  if((sayT-=real)<=0)say.classList.remove('on');joy=Math.max(0,joy-real);graceT-=real;if(P)hear();
  if(P&&P.time()<0)return;if(P&&P.time()>=P.len){if(!over){over=true;P.score((hunt?.mine||0)*PAY);P.done()}return}
  // بيت صاحب الغرفة ما وصل (طلع مثلاً): بيت جاهز للكل.
  if(mail&&!ready&&P.time()>6)welcome(fromOld({zone:1,decor:63}),[]);
  if(!ready)return;voice(P?'hm-pals':mine?'hm-hi':'hm-visit',true);
  if(!game.mode){const input=stick.read(),go=Math.hypot(input.x,input.z);if(house.on&&go>.45&&graceT<0&&house.on.use!=='fly')off();for(let left=real;left>1e-4;left-=1/45)house.step(Math.min(left,1/45),input);during(real);if(!house.on)catches()}
  near=game.mode||house.on?null:house.near();const e=near?FACE[ITEMS[near.k].id]:'';if(doB.dataset.e!==e){doB.dataset.e=e;doB.textContent=e;doB.hidden=!e}
  if(box1&&!seenGift&&box1.visible&&Math.hypot(house.p.x-box1.position.x,house.p.z-box1.position.z)<1.35){seenGift=true;const n=H.gift(),p=box1.position;party(p.x,1.4,p.z,44);ctx.sound('win');joy=2;box1.visible=false;if(n){tell(`<span class="frWin">🎁</span><br><small><sg-coin></sg-coin> +${ar(n)}</small>`,2.2);voice('hm-gift')}else tell('💖',1.4)}
  if(P){const got=hunt?.code()||0,w=house.pack(0,got,owner&&P.time()<20?parts[part%parts.length]:[]),s=w.slice(0,6).join(),now=P.time();if(now-sent>(s===last&&(!owner||now>8)?1:.16)){P.move(w);part++;sent=now;last=s}const l=Math.ceil(Math.max(0,P.len-now)),t=$('.frTime');if(t.dataset.l!==String(l)){t.dataset.l=l;t.hidden=false;t.textContent='⏱️ '+ar(l);t.classList.toggle('hurry',l<=10)}}
 };
 /* ---------- الرسم ---------- */
 const legs=(f,a,o=0)=>f.legs.forEach((l,i)=>l.rotation.set(a,0,(i?1:-1)*o)),arms=(f,x,z=.2)=>f.arms.forEach((l,i)=>{l.rotation.set(x,0,(i?1:-1)*z);l.scale.setScalar(1)});
 function pose(o,s,dt,t,self){
  o.b.position.set(0,0,0);o.b.rotation.set(0,0,0);o.em.visible=false;o.g.visible=!!s&&!o.off;o.shade.visible=o.g.visible;if(!s||o.off){o.pet.visible=false;return}
  const f=o.f,q=s.on>=0?room.list[s.on]:null,I=q&&ITEMS[q.k],it=q&&pieces.get(q),seat=it?.api.seat?.(self?0:order.indexOf(o.slot),s.t);let run=0,up=joy>0&&self?1:0,hide=false,x,y,z,a,rx=0;
  if(seat){
   const m=spot(q),c=Math.cos(m.a),n=Math.sin(m.a);if(!self&&it.st&&!house.on)Object.assign(it.st,{used:true,useT:s.t,by:t});
   x=m.x+seat.x*c+seat.z*n;z=m.z-seat.x*n+seat.z*c;y=seat.y;a=m.a+(seat.a||0);rx=seat.rx||0;const k=seat.pose;hide=k==='cab'||k==='hide';up=seat.up||0;
   if(k==='sit'||k==='ride'){legs(f,seat.legs??-1.45,k==='ride'?.45:0);arms(f,seat.arms??-.5);if(self&&me.hit>0){f.arms.forEach((l,i)=>l.rotation.x=(seat.arms||-1)+Math.sin(t*30+i*PI)*.4)}}
   else if(k==='lie'){rx=-PI/2;legs(f,0);arms(f,0,.15);wink(f,.12)}
   else if(k==='jump'){legs(f,y>1?-.7:.1);up=1;if(seat.flip&&!ctx.reduce){o.b.position.y=.6;o.b.rotation.x=seat.flip*TAU;const v=V(0,-.6,0).applyEuler(o.b.rotation);o.b.position.add(v)}}
   else if(k==='climb'){f.legs.forEach((l,i)=>l.rotation.x=Math.sin(t*13+i*PI)*.8);f.arms.forEach((l,i)=>{l.rotation.x=-2.2+Math.sin(t*13+i*PI)*.5;l.scale.setScalar(1)});a+=PI}
   else if(k==='swim'){legs(f,-.8+Math.sin(t*8)*.4);up=.8}
   else if(k==='dance'){const w=Math.sin(t*6.5);o.b.rotation.z=w*.14;o.b.position.y=Math.abs(w)*.16;f.legs.forEach((l,i)=>l.rotation.set(0,0,(i?1:-1)*(.12+Math.max(0,(i?1:-1)*w)*.5)));f.arms.forEach((l,i)=>{l.rotation.set(-1.4+Math.sin(t*6.5+i*PI)*1.1,0,(i?1:-1)*.5);l.scale.setScalar(1)})}
   else if(k==='hug'){legs(f,0);arms(f,-1.45,.35);o.b.rotation.z=Math.sin(t*3.5)*.08}
   else if(k==='eat'){legs(f,0);const w=Math.max(0,Math.sin(t*5.6));f.arms.forEach((l,i)=>{l.rotation.set(i?-1.1-w*1.1:0,0,i?-.25:-.2);l.scale.setScalar(1)});f.head&&(f.head.rotation.x=-w*.12)}
   else if(k==='peek'){legs(f,0);arms(f,-1.3,.1);rx=.12}
   else legs(f,0);
   if(seat.crown){o.em.visible=true;o.em.material=picOf(kit,'👑');o.em.position.set(x,y+1.62,z+.05);o.em.scale.setScalar(.6);o.em.quaternion.copy(cam.quaternion);o.em.renderOrder=3}
  }else{
   if(self){o.x=s.x;o.z=s.z;o.a=s.a;o.v=s.v;o.y=s.y}else{const e=1-Math.exp(-dt*9),lx=o.x,lz=o.z;o.x+=(s.x-lx)*e;o.z+=(s.z-lz)*e;o.v+=(Math.hypot(o.x-lx,o.z-lz)/Math.max(dt,.004)-o.v)*Math.min(1,dt*10);o.a+=Math.atan2(Math.sin(s.a-o.a),Math.cos(s.a-o.a))*e;o.y+=(s.y-o.y)*e}
   x=o.x;y=o.y;z=o.z;a=o.a;run=Math.min(1,o.v/4.2);if(self&&joy>0&&run<.2){a=0;y+=Math.abs(Math.sin(t*8))*.4*Math.min(1,joy*3)}else if(!y&&run>.1)y=Math.abs(Math.sin(t*11))*.07;
   if(o.flip&&(o.flip+=dt/.5)>=1)o.flip=0;if(o.flip&&!ctx.reduce){o.b.rotation.x=o.flip*TAU;o.b.position.set(0,.62,0).add(V(0,-.62,0).applyEuler(o.b.rotation))}
  }
  if(!seat||seat.pose!=='lie')wink(f,t%3.7<.12?.1:1);if(f.head&&seat?.pose!=='eat')f.head.rotation.x=0;
  o.g.position.set(x,y,z);o.fromT+=dt;const h=o.fromT/.36;if(o.from&&h<1){const e=h*h*(3-2*h);o.g.position.set(o.from.x+(x-o.from.x)*e,o.from.y+(y-o.from.y)*e+Math.sin(h*PI)*.9,o.from.z+(z-o.from.z)*e);hide=false}else o.from=null;
  o.g.quaternion.setFromEuler(E.set(rx,a,0));o.b.visible=!hide;o.shade.visible=!hide&&seat?.pose!=='lie';o.shade.position.set(o.g.position.x,.05,o.g.position.z);o.shade.scale.setScalar(Math.max(.4,1.2-o.g.position.y*.18));
  if(!seat||up){o.up+=(up-o.up)*Math.min(1,dt*12);if(o.up<.01&&!up)o.up=0;kit.cheer(f,o.up,t,0);if(!seat&&!o.up)kit.stride(f,t,run)}else o.up=0;if(!seat&&y>.12)legs(f,-.5,.15);f.tick(t,run);if(self&&me.hit>0)me.hit-=dt;
  // الرفيق يمشي ورا صاحبه، وينام ببيته.
  const nap=self&&o.nap&&room.list.includes(o.nap)?spot(o.nap):null,gx=o.g.position.x,gz=o.g.position.z;let tx=gx-Math.sin(a)*.9+Math.cos(a)*.35,tz=gz-Math.cos(a)*.9-Math.sin(a)*.35;if(nap){tx=nap.x+Math.sin(nap.a)*1.05;tz=nap.z+Math.cos(nap.a)*1.05}else if(seat){const m=spot(q);tx=m.x+Math.sin(m.a)*(m.w+m.d)/3.2;tz=m.z+Math.cos(m.a)*(m.w+m.d)/3.2}
  const dx=tx-o.px,dz=tz-o.pz,far=Math.hypot(dx,dz);if(far>7){o.px=tx;o.pz=tz}else if(far>.18){const e=1-Math.exp(-dt*5);o.px+=dx*e;o.pz+=dz*e;o.pa=Math.atan2(dx,dz)}else o.pa=(o.pa||0)*(1-Math.min(1,dt*4));o.pet.visible=true;o.pet.position.set(o.px,far>.18?Math.abs(Math.sin(t*10))*.16:Math.abs(Math.sin(t*2.6))*.05,o.pz);o.pet.rotation.y=o.pa||0;o.pet.scale.set(1,nap?.72:1,1);if(nap&&Math.floor(t/1.5)!==o.zt){o.zt=Math.floor(t/1.5);rise('💤',o.px+.2,.9,o.pz,.36)}
 }
 const pos=V(),look=V(),C=new T.Color;
 view.draw=(dt,t)=>{
  if(!shell)return;shell.tick(t);const p=house.p,on=house.on,tall=view.wide<.8,m=game.mode;if(m==='fix'){shoot();edge(dt)}
  for(const [q,o] of pieces){const st=o.st;st.hit+=dt;if(P&&st.by&&t-st.by>.3&&on?.q!==q){st.by=0;st.used=false}if(o.o.userData.sky){for(const s of o.o.children)if(s.userData.i!==undefined){s.rotation.z=Math.sin(t*1.2+s.userData.i)*.3;const k=.13+(s.userData.i%2)*.05;s.scale.setScalar(k*(1+Math.sin(t*3+s.userData.i*2)*.16))}continue}o.api.tick?.(t,st,cam.quaternion,dt)}
  pose(me,{x:p.x,z:p.z,a:p.a,y:p.y,v:p.v,on:on?room.list.indexOf(on.q):-1,t:on?on.t:0},dt,t,true);for(const o of pals.values())pose(o,o.s,dt,t,false);
  if(friend){const d=Math.hypot(p.x-friend.x,p.z-friend.z),[hx,hz]=friend.home??=house.clear(-1.6,.4);friend.x=hx;friend.z=hz;pose(friend,{x:hx,z:hz,a:Math.atan2(p.x-hx,p.z-hz),y:0,v:0,on:-1,t:0},dt,t,false);friend.up=0;if(t<6||t%7<1.6||d<1.8)kit.cheer(friend.f,1,t);if(box1?.visible){if(!box1.userData.at){const b=box2();box1.userData.at=1;box1.position.set(b.x,0,b.z)}box1.position.y=Math.abs(Math.sin(t*3))*.12;box1.rotation.y=Math.sin(t*1.5)*.2}}
  // السلايمات الصغار: تنط مكانها، وتخاف شوي إذا قرب.
  const l=outs();tiny.forEach((s,k)=>{const i=l[k];s.g.visible=i!==undefined&&ready;if(!s.g.visible)return;const[x,z]=hunt.spots[i],h=Math.abs(Math.sin(t*4+i));s.b.material.color.set(TINY[i%4]);s.g.position.set(x,h*.22,z);s.g.scale.set(1+(1-h)*.1,1-(1-h)*.14,1+(1-h)*.1);s.g.rotation.y=Math.sin(t*1.4+i)*.6});
  for(let i=floats.length;i--;){const f=floats[i];f.t+=dt;if(f.t>1.4){f.m.removeFromParent();floats.splice(i,1);continue}f.m.position.set(f.x+Math.sin(f.t*4)*.12,f.y+f.t*.9,f.z);f.m.scale.setScalar(f.s*Math.min(1,f.t*6,(1.4-f.t)*4));f.m.quaternion.copy(cam.quaternion)}
  for(const f of falls){f.t+=dt;f.m.visible=f.t<1.2;if(f.m.visible){f.m.position.set(f.x+f.t*7,f.y-f.t*3.2,-room.D*CELL/2-6);f.m.rotation.z=f.t*6}}
  // الليل للنوم والمنظار والصاروخ.
  const night=on&&['sleep','scope'].includes(on.use)?1:on?.use==='fly'?clamp((me.g.position.y-4)/12,0,1):0;dim+=(night-dim)*Math.min(1,dt*2.2);game.lit=dim;for(const [o,k] of lights)o.intensity=k*(1-dim*.58);if(dawn)for(const k of 'abc')dome.material.uniforms[k].value.copy(C.copy(dawn[k]).lerp(dusk[k],dim));
  // علامة القطعة المختارة.
  const s=game.sel;frame.visible=m==='fix'&&!!s&&ITEMS[s.k].kind!=='k';if(frame.visible){const f=room.foot(drag?.q===s&&!drag.ok?{...s,x:drag.x,z:drag.z}:s),bad=drag?.q===s&&!drag.ok,o=pieces.get(s);frame.position.set(room.mx(f.x+f.w/2),.06,room.mz(f.z+f.d/2));frame.scale.set(f.w*CELL,.16,f.d*CELL);frame.material.color.set(bad?'#ff3f5f':'#5ef0bf');if(o&&drag?.q===s){o.o.position.x+=(frame.position.x-o.o.position.x)*Math.min(1,dt*18);o.o.position.z+=(frame.position.z-o.o.position.z)*Math.min(1,dt*18);o.o.position.y=.25}else if(o)o.o.position.y=0}
  /* الكاميرا */
  if(wait>0){wait-=dt;pos.set(panX,tall?15:10,room.D*CELL/2+(tall?17:12));look.set(panX,1,-1)}
  else if(m==='fix'){const h=tall?14.4:9.4;pos.set(panX+(tall?0:1.4),h,panZ+(tall?11.2:8.6));look.set(panX+(tall?0:1.4),0,panZ+(tall?3.1:.6))}
  else{const g=me.g.position,fly=on?.use==='fly',use=on&&!fly?1:0;lift+=((fly?g.y:Math.min(1.2,g.y*.4))-lift)*Math.min(1,dt*7);const w=room.W*CELL/2,x=clamp(g.x,-w+(tall?1.4:3.2),(room.G?room.mx(room.all):w)-(tall?1.4:3.2)),k=use?1:0;const gz=Math.min(g.z,room.D*CELL/2-1);pos.set(x,(tall?9.6:6.6)-k*(tall?3.1:1.7)+lift,gz+(tall?8.6:8.4)-k*(tall?1.7:2));look.set(x,.6-k*(tall?.1:.1)+lift*(fly?1:.6),gz-(tall?.7:1.5)+k*(tall?1.1:1));if(on?.use==='scope'){look.y+=2.6;pos.y-=1.2}}
  const f=camP?1-Math.exp(-dt*(on?.use==='fly'?9:4.6)):1;camP??=pos.clone();if(f===1)camL.copy(look);camP.lerp(pos,f);camL.lerp(look,f);cam.position.copy(camP);cam.lookAt(camL)
 };
 // للاختبار: يعرف القطعة باسمها، ومكانها بالشاشة، ويعبي البيت بقطع معينة.
 Object.assign(game,{name:q=>ITEMS[q.k].id,items:ITEMS.map(q=>q.id),play:use,hidden:i=>hunt?.spots[i],box:()=>box1?.visible?box1.position:null,shots:()=>thumbs.size,out:()=>outs(),mine:()=>hunt?.mine||0,gone:()=>hunt?.gone.size||0,others:()=>[...pals.values()].map(o=>o.s),pan:()=>[panX,panZ],point(q){const m=room.mid(q);B.set(m.x,.3,m.z).project(cam);return[(B.x+1)/2,(1-B.y)/2]},fill(l){off(false);room.list=[];for(const id of l)room.put(at(id));build()}});
 build();huntUI();view.go();
 return{game,view,use,arrange,put,near:()=>near,off,stop(){gone=true;if(game.trial){drop()}ctx.title?.('');document.removeEventListener('gameback',back);removeEventListener('keydown',key);stick.stop();for(const o of pieces.values())if(o.api.pic){o.api.pic.material.map?.dispose()}view.stop()}}
}
const wink=(f,k)=>{for(const e of f.eyes||[])e.scale.y=(e.userData.tall||.05)*k};
// سلايم بلون واحد: للربع اللي ما وصلنا منهم إلا اللون.
const blobby=(c,col)=>{c.fillStyle='#241038';c.beginPath();c.ellipse(108,108,74,58,0,0,TAU);c.fill();c.fillStyle=col;c.beginPath();c.ellipse(108,106,68,52,0,0,TAU);c.fill();c.fillStyle='#ffffffa0';c.beginPath();c.ellipse(80,80,18,9,-.4,0,TAU);c.fill();for(const s of [-1,1]){c.fillStyle='#fff';c.beginPath();c.ellipse(108+s*22,106,13,16,0,0,TAU);c.fill();c.fillStyle='#24103c';c.beginPath();c.ellipse(108+s*22,108,7,10,0,0,TAU);c.fill()}c.strokeStyle='#24103c';c.lineWidth=5;c.beginPath();c.arc(108,122,12,.2,PI-.2);c.stroke()};
const seeded=s=>()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
