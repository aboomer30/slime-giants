// فريج فبراير: الشارع والبيوت والسيارات والماي. الرسم واللمس بس، والقواعد بـplay/freej.mjs.
import {T,makeKit,makeView,makeStick} from './kit.mjs';
import {makePet} from './kid.mjs';
import {picOf} from './homeart.mjs';
import {Freej,HOUSES,HALF,NEAR,FAR,KNOCK,LIFE,LANE} from '../play/freej.mjs';
import {hud as topBar} from '../play/arcade.mjs';
const PI=Math.PI,TAU=PI*2,INK='#24103c',clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),two=f=>[-1,1].map(f),mix=(a,b,k)=>a+(b-a)*k;
export const FLAGC=['#0a8f4d','#ffffff','#d8202f','#17131c'];
const GLOW=['#ffd23f','#5ef0bf','#ff9ecb','#8fe3ff'],SWEET=['🍬','🍭','🍫','🥜','🍪','🧁'],PEOPLE=[['#ff8cc6','berry'],['#8fd14a','leaf'],['#58b8ff','fin'],['#ffd23f','bee'],['#a678ff','moon'],['#ff8a3c','flame'],['#5ef0bf','crown'],['#9fb0c4','robot']],PAINT=['#ff5d73','#3fa9ff','#ffd23f','#5fe08a','#a678ff','#ff9f45'];
const MOOD={q:{sky:['#0c0a38','#2c1c78','#6b3fae'],sun:1.05,fill:1.5,sc:'#cfcaff',fc:'#bfb4ff',gc:'#5a349c'},w:{sky:['#3f9bf0','#9fdcff','#fff1d6'],sun:1.55,fill:1.5,sc:'#fff4dd',fc:'#ffffff',gc:'#b48bff'}};
// علم الكويت: أخضر فوق، أبيض، أحمر، والأسود جهة السارية.
export const flagArt=(c,w,h)=>{[0,1,2].forEach(i=>{c.fillStyle=FLAGC[i];c.fillRect(0,h*i/3,w,h/3+1)});c.fillStyle=FLAGC[3];c.beginPath();c.moveTo(0,0);c.lineTo(w/4,h/3);c.lineTo(w/4,h*2/3);c.lineTo(0,h);c.closePath();c.fill()};
/* ---------- الشارع ---------- */
export function buildStreet(kit,to){
 const {mesh,lined,toon,flat,slab,puck,ball,small,tube,cone,geo,paint}=kit,low=kit.low(),G=new T.Group,homes=[],strings=[],moving=[],night=new T.Group,day=new T.Group;to.add(G,night,day);
 const flagM=geo('kwFlagM',()=>new T.MeshBasicMaterial({map:paint('kwFlag',240,120,flagArt),side:T.DoubleSide})),flagG=geo('kwFlagG',()=>new T.PlaneGeometry(1.6,.8,6,1).translate(.8,0,0));
 // علم على سارية ويرفرف.
 const flag=(p,x,y,z,s=1,pole=1)=>{const g=new T.Group;g.position.set(x,y,z);g.scale.setScalar(s);p.add(g);if(pole)mesh(low.tube,toon('#f2ead8'),g,0,-.5*pole+.45,0,.04,pole+.1,.04);const f=mesh(flagG,flagM,g,0,0,0);moving.push(t=>{f.rotation.y=Math.sin(t*2.6+x+z)*.32;f.rotation.z=Math.sin(t*2+z)*.04});return g};
 const L=NEAR-FAR+30,mid=(NEAR+FAR)/2-3,road=geo('frjRoad',()=>new T.MeshToonMaterial({gradientMap:kit.steps,map:paint('frjRoadT',256,256,c=>{c.fillStyle='#e9d3a4';c.fillRect(0,0,256,256);c.strokeStyle='#d9bd85';c.lineWidth=5;for(let y=0;y<4;y++)for(let x=0;x<3;x++)c.strokeRect(x*128-(y%2)*64+4,y*64+4,120,56);for(let i=0;i<70;i++){c.fillStyle=i%2?'#f6e6c2':'#d3b67c';c.fillRect(i*97%256,i*61%256,5,4)}})}));
 const rg=new T.PlaneGeometry(HALF*2+1.4,L);{const u=rg.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*3,u.getY(i)*L/4)}const r=mesh(rg,road,G,0,0,mid);r.rotation.x=-PI/2;const sand=mesh(new T.PlaneGeometry(150,170),toon('#dcbc80'),G,0,-.06,-30);sand.rotation.x=-PI/2;
 // بيوت الفريج: طين وخشب ومرازيم، وكل بيت لون.
 const WALL=['#f3dfb6','#ecc793','#f7e8cd','#e5b98a'],WOOD=['#2f8fb0','#3aa676','#b5653a','#8a56b8'];
 HOUSES.forEach((h,i)=>{
  const s=Math.sign(h.x),g=new T.Group,b=new T.Group;g.position.set(s*(HALF+1),0,h.z);g.rotation.y=Math.atan2(-s*.84,.54);G.add(g);g.add(b);const w=toon(WALL[i%4]),k=toon(WOOD[(i*3+1)%4]),tall=3.1+(i%3)*.45,dark=toon('#7a4a2b');
  lined(slab(4.6,3.8,tall,.12,.08),w,b,0,tall,-2.02,1,1,1,.02);for(let q=0;q<5;q++)mesh(slab(.55,.5,.34,.06,.05),w,b,-2+q,tall+.3,-.35);for(let q=0;q<6;q++){const m=mesh(low.tube,dark,b,-1.9+q*.76,tall-.42,.02,.075,.42,.075);m.rotation.x=PI/2}
  mesh(slab(1.5,.2,2.35,.1,.05),toon('#fff6e0'),b,0,2.35,-.1);mesh(slab(1.12,.1,2.06,.06,.03),flat('#3a1d10'),b,0,2.06,-.02);
  two(q=>{mesh(slab(.86,.16,.96,.08,.04),toon('#fff6e0'),b,q*1.55,2,-.12);mesh(slab(.68,.2,.78,.05,.03),k,b,q*1.55,1.91,-.12);for(let z=-1;z<2;z+=2)mesh(slab(.05,.06,.76,.02,.01),toon('#fff6e0'),b,q*1.55+z*.15,1.9,.02)});kit.bake(b);
  const door=new T.Group;door.position.set(-.53,0,.03);g.add(door);const leaf=new T.Group;door.add(leaf);lined(slab(1.04,.14,2,.05,.03),k,leaf,.53,2,0,1,1,1,.03);for(const y of [.55,1.25])for(const x of [.3,.76])mesh(slab(.32,.05,.5,.04,.02),toon('#fff6e0'),leaf,x,y+.25,.09);mesh(small,toon('#ffd23f'),leaf,.9,1,.12,.08);kit.bake(leaf);
  // الفانوس ينور إذا البيت ينتظر طقة الباب.
  const lamp=new T.Group;lamp.position.set(1.02,2.15,.3);g.add(lamp);mesh(low.cone,dark,lamp,0,.26,0,.2,.18,.2);mesh(low.tube,dark,lamp,0,-.22,0,.17,.06,.17);const on=mesh(low.tube,flat('#ffe58a'),lamp,0,0,0,.14,.38,.14),off=mesh(low.tube,toon('#6b5a86'),lamp,0,0,0,.14,.38,.14);
  const ring=mesh(geo('frjRing',()=>new T.RingGeometry(.86,1.14,36).rotateX(-PI/2)),flat('#ffd23f',{transparent:true,opacity:.95,depthWrite:false}),G,h.x*.9,.04,h.z),fill=mesh(geo('frjFill',()=>new T.CircleGeometry(.84,30).rotateX(-PI/2)),flat('#ffe58a',{transparent:true,opacity:.5,depthWrite:false}),G,h.x*.9,.035,h.z);
  // بالليل: الشبابيك منورة، والباب اللي ينتظر نوره على الأرض.
  const gn=new T.Group;gn.position.copy(g.position);gn.rotation.copy(g.rotation);night.add(gn);two(q=>{for(let z=-1;z<2;z+=2)mesh(slab(.27,.03,.72,.02,.01),flat('#ffd98a'),gn,q*1.55+z*.17,1.87,.035)});
  const pool=mesh(geo('frjPool',()=>new T.CircleGeometry(1,30).rotateX(-PI/2)),geo('frjPoolM',()=>new T.MeshBasicMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,map:paint('frjPoolT',128,128,c=>{const q=c.createRadialGradient(64,64,4,64,64,62);q.addColorStop(0,'rgba(255,205,110,.8)');q.addColorStop(1,'rgba(255,170,80,0)');c.fillStyle=q;c.fillRect(0,0,128,128)})})),night,h.x*.96,.03,h.z,3.4,1,3.4);
  const who=new T.Group;who.position.set(0,0,-.75);g.add(who);const [c,kd]=PEOPLE[i];kit.slime(who,c,kd,true);who.scale.setScalar(1.05);who.visible=false;
  flag(day,h.x+s*2.2,tall+1.7,h.z-1.4,1.35,1.6);homes.push({g,door,lamp,on,off,ring,fill,pool,who,k:0,s})
 });
 // حبال الفوانيس بالليل، وأعلام صغيرة بالنهار.
 for(const z of [1,-6.5,-15.5,-24.5,-33]){
  const lit=[[],[],[]],tri=[[],[],[],[]];for(let i=0;i<=16;i++){const u=i/16,x=mix(-6.2,6.2,u),y=5-Math.sin(u*PI)*.95;lit[i%3].push([x,y,z,.13]);tri[i%4].push([x,y-.16,z,.2,.42,.05])}
  lit.forEach((l,i)=>strings.push(kit.many(low.small,flat(['#ffd23f','#ff9ecb','#8ff0ff'][i]),l,night)));tri.forEach((l,i)=>{const o=kit.many(geo('frjTri',()=>new T.ConeGeometry(1,1,4).rotateX(PI)),flat(FLAGC[i]),l,day);o.frustumCulled=false});
 }
 // الأبراج بآخر الشارع.
 const TW=new T.Group;TW.position.set(0,0,-58);G.add(TW);const wt=toon('#f4f7fb'),bl=toon('#2aa6c9');for(const [x,h,balls] of [[-7,25,[[.52,3],[.78,1.7]]],[1.5,20,[[.55,2.6]]],[8,16,[]]]){mesh(cone,wt,TW,x,h/2,0,.95,h,.95);for(const [k,r] of balls){mesh(ball,bl,TW,x,h*k,0,r);for(let q=0;q<14;q++){const a=q/14*TAU;mesh(low.small,toon(q%2?'#7fe0ee':'#c9f7ff'),TW,x+Math.cos(a)*r*.97,h*k+Math.sin(q*2.4)*r*.2,Math.sin(a)*r*.97,.26)}}}kit.bake(TW);
 for(const [x,z,q] of [[-9,-44,1.2],[9.5,-46,1],[-11.5,-38,.9],[12,-37,1.1],[-13,-4,1],[13.5,-7.5,1.15],[-14,-15,1.2],[13,-19,.95],[-13.5,-26,1],[14,-29,1.1],[-12.5,3,.9],[13,2.5,1]]){const p=new T.Group;p.position.set(x,0,z);p.scale.setScalar(q);G.add(p);lined(low.tube,toon('#a9743f'),p,0,1.9,0,.24,3.8,.24);for(let i=0;i<7;i++){const a=i/7*TAU,l=mesh(low.ball,toon('#3fae5a'),p,Math.cos(a)*1.05,3.75,Math.sin(a)*1.05,1.15,.13,.34);l.rotation.set(0,-a,-.4)}kit.bake(p)}
 return{homes,night,day,flag,moving,strings}
}
/* ---------- سيارة المسيرة ---------- */
function makeRide(kit,street,to,i){
 const {mesh,lined,toon,flat,slab,small}=kit,low=kit.low(),g=new T.Group,b=new T.Group,big=i%6===4,z=big?1.3:1,m=toon(big?'#ffffff':PAINT[i%6]);to.add(g);g.add(b);b.scale.setScalar(z);
 lined(slab(1.7,3.1,.72,.35,.14),m,b,0,.98,0,1,1,1,.03);lined(slab(1.5,1.1,.5,.2,.1),m,b,0,1.34,-.95,1,1,1,.025);mesh(slab(1.3,1.3,.12,.2,.05),toon('#3a2458'),b,0,1.02,.4);two(x=>{for(const q of [-1,1]){const w=mesh(low.tube,flat(INK),b,x*.84,.38,q*.98,.38,.26,.38);w.rotation.z=PI/2;const c=mesh(low.tube,toon('#dfe6f2'),b,x*.98,.38,q*.98,.18,.06,.18);c.rotation.z=PI/2}mesh(low.small,flat('#fff6b0'),b,x*.55,.72,1.56,.17,.14,.08)});
  // شريط بألوان العلم على الجنب.
 two(x=>FLAGC.slice(0,3).forEach((c,k)=>mesh(slab(.04,2.5,.12,.02,.01),flat(c),b,x*.87,.82-k*.12,0)));kit.bake(b);
 const who=new T.Group;who.position.set(0,.92*z,.4*z);g.add(who);const [c,kd]=PEOPLE[(i*3+2)%8];kit.slime(who,c,kd,true);who.scale.setScalar(big?1.75:1.12);two(x=>street.flag(g,x*.66*z,2.1*z,-1.35*z,.85*z,1.5));kit.shadow(g,big?4.4:3.5);g.visible=false;
 // كم انرش للحين.
 const bar=new T.Group;bar.position.y=big?4.3:2.9;g.add(bar);const Q=kit.geo('scQ',()=>new T.PlaneGeometry(1,1));mesh(Q,flat('#24103c',{depthTest:false,transparent:true}),bar,0,0,0,1.7,.34,1).renderOrder=6;const f=mesh(Q,flat('#4fd8ff',{depthTest:false,transparent:true}),bar,0,0,.01,1.56,.22,1);f.renderOrder=7;bar.visible=false;return{g,who,bar,f,big}
}
export function openFreej(host,ctx){
 const P=ctx.party,mode=ctx.level|0,parts=P?[['q',Math.round(P.len/2)],['w',P.len-Math.round(P.len/2)]]:[[mode===2?'w':'q',75]],kit=makeKit(),top=topBar(host,ctx),slot=P?P.slot:0;
 const g=new Freej({parts,rng:P?P.rand(3):ctx.rand,own:P?P.rand(20+slot):Math.random,x:P?(slot-1.5)*1.1:0});let wait=P?0:1.5;
 const game={g,hint:()=>g.hint(),get wait(){return wait}},view=makeView(host,kit,{label:'فريج فبراير',sky:'galaxy',fog:[50,130],fov:[58,48,44],state:()=>game});if(!view)return{stop(){}};
 const {scene,cam,hud}=view,{mesh,lined,toon,flat,geo,ball,small,slab}=kit,V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),quad=geo('scQ',()=>new T.PlaneGeometry(1,1)),street=buildStreet(kit,scene),low=kit.low();
 const sky=scene.children.find(o=>o.renderOrder===-2).material.uniforms,sun=scene.children.find(o=>o.isDirectionalLight),fillL=scene.children.find(o=>o.isHemisphereLight),col=new T.Color;let day=parts[0][0]==='w'?1:0;
 const mood=k=>{['a','b','c'].forEach((n,i)=>sky[n].value.set(MOOD.q.sky[i]).lerp(col.set(MOOD.w.sky[i]),k));scene.fog.color.copy(sky.c.value);for(const [o,n] of [[sun.color,'sc'],[fillL.color,'fc'],[fillL.groundColor,'gc']])o.set(MOOD.q[n]).lerp(col.set(MOOD.w[n]),k);sun.intensity=mix(MOOD.q.sun,MOOD.w.sun,k);fillL.intensity=mix(MOOD.q.fill,MOOD.w.fill,k);street.night.visible=k<.6;street.day.visible=k>.35};mood(day);
 const cars=g.cars.length?Array.from({length:12},(_,i)=>makeRide(kit,street,scene,i)):[],balls=g.cars.length?Array.from({length:4},(_,i)=>{const o=new T.Group;scene.add(o);lined(ball,toon(FLAGC[i]),o,0,0,0,.62,.74,.62,.04);mesh(kit.tube,flat('#fff'),o,0,-1.1,0,.015,.9,.015);const p=mesh(quad,picOf(kit,'🎁'),o,0,-1.7,0,.8);p.renderOrder=2;o.visible=false;return{o,p}}):[];
 const pool=Array.from({length:44},()=>{const m=mesh(quad,picOf(kit,'🍬'),scene,0,-9,0,.8);m.renderOrder=3;return m}),shades=Array.from({length:44},()=>kit.shadow(scene,.7));
 const thief=new T.Group;scene.add(thief);kit.slime(thief,'#5ef0bf','moon',true);const sack=mesh(quad,picOf(kit,'🎒'),thief,0,1.15,-.25,.9);sack.renderOrder=3;kit.shadow(thief,1.2);thief.visible=false;
 /* ---------- الشاشة ---------- */
 hud.classList.add('fr','hm','fb');hud.innerHTML='<div class="fbWet"></div><div class="v3Say" aria-live="polite"></div><b class="fbTime" hidden></b><div class="frDo"><button class="hmDo fbGun" hidden aria-label="رش الماي">💦</button></div>';
 const $=q=>hud.querySelector(q),say=$('.v3Say'),gun=$('.fbGun'),wetB=$('.fbWet'),clock=$('.fbTime'),stick=makeStick(view);let hold=false,sayT=0,told={},over=false,sent=-9,lastS='',cx=0,cz=0,wetT=0,idle=0,joy=0,shake=0,stopped=false,first=true,help=9;
 const tell=(h,s=1.1)=>{say.innerHTML=h;say.classList.remove('on');void say.offsetWidth;say.classList.add('on');sayT=s},voice=(k,once)=>{if(once&&told[k])return;told[k]=1;ctx.say?.(k)};
 const press=v=>e=>{e.preventDefault();e.stopPropagation();hold=v;if(v)try{gun.setPointerCapture(e.pointerId)}catch{}};gun.onpointerdown=press(true);gun.onpointerup=gun.onpointercancel=gun.onlostpointercapture=press(false);const key=e=>{if(e.key===' '){hold=e.type==='keydown';e.preventDefault()}};addEventListener('keydown',key);addEventListener('keyup',key);
 const floats=[],rise=(e,x,y,z,s=.8)=>{const m=mesh(quad,picOf(kit,e),scene,x,y,z,s);m.renderOrder=5;floats.push({m,t:0,s,x,y,z})},boom=(x,y,z,n,c,o)=>view.burst(x,y,z,n,c,{up:6,spread:4,life:.9,size:.15,...o});
 function on(k,a,b){
  const p=g.p;
  if(k==='part'){if(a==='q'){voice('fb-q');tell('🏮',1.4)}else{voice('fb-w');tell('<i class="kwf"></i>',1.6);joy=1.2}}
  else if(k==='knock')ctx.tone(260);
  else if(k==='open'){const h=HOUSES[a];ctx.sound(b===1?'win':'bell');boom(h.x*.8,1.4,h.z,b===1?40:16,['#ffd23f','#ff9ecb','#8fe3ff']);if(b===1){tell('🍬🍭🍬',1.2);voice('fb-rain',true)}if(b===2){tell('🏃💨',1.1);voice('fb-run',true)}if(b===3){tell('🌟',1);voice('fb-gold',true)}}
  else if(k==='sweet'){ctx.tone(560+g.n.sweet%8*55);boom(a.x,.7,a.z,4,['#fff','#ffd23f'],{up:3,spread:1.6})}
  else if(k==='gold'){ctx.sound('win');boom(a.x,1,a.z,26,['#ffd23f','#fff6c4']);rise('🌟',a.x,1.4,a.z,1.1)}
  else if(k==='catch'){ctx.sound('win');joy=1;boom(a.x,1,a.z,30,['#5ef0bf','#ffd23f','#fff']);rise('🎒',a.x,1.6,a.z,1.2)}
  else if(k==='gone')ctx.sound('plop');
  else if(k==='on')ctx.sound('squish');
  else if(k==='hit')boom(b.x,b.k==='car'?1.7:3,b.z,3,['#8fe3ff','#fff'],{up:3,spread:2,size:.12});
  else if(k==='pop'){ctx.sound('plop');boom(b.x,3,b.z,22,FLAGC.slice(0,3));rise('🎁',b.x,2.6,b.z,1)}
  else if(k==='soak'){ctx.sound(a.big?'win':'bell');boom(b.x,2,b.z,a.big?44:26,FLAGC.slice(0,3));rise(a.big?'👑':'🎉',b.x,3,b.z,1.3);if(a.big)joy=1}
  else if(k==='honk'){ctx.tone(196);shake=.25}
  else if(k==='end'){ctx.sound('win');joy=9;tell('🎉',2);boom(p.x,2.2,p.z,60,FLAGC.slice(0,3).concat('#ffd23f'));if(!P)setTimeout(()=>{if(!stopped)ctx.done({score:g.score,won:true,sweets:g.score})},1700)}
 }
 /* ---------- الناس والماي ---------- */
 const jets=Array.from({length:P?4:1},()=>{const m=new T.InstancedMesh(low.small,flat('#7fe0ff'),18);m.frustumCulled=false;m.visible=false;scene.add(m);return m}),MM=new T.Matrix4,QQ=new T.Quaternion,A=V(),B=V(),S3=V();
 const cast=(s,look,ring)=>{const o=new T.Group,b=new T.Group;scene.add(o);o.add(b);const f=kit.kid(look,b);if(ring){const r=mesh(geo('who',()=>new T.RingGeometry(.5,.66,30).rotateX(-PI/2)),flat(GLOW[s],{transparent:true,opacity:.9,depthWrite:false}),o,0,.05,0);r.renderOrder=1}kit.shadow(o,1.2);
  // كيس الحلاو على جنبه، ومسدس الماي بإيده.
  const bag=new T.Group;bag.position.set(-.4,.42,.1);b.add(bag);lined(ball,toon('#8e2f8a'),bag,0,0,0,.2,.24,.17,.025);mesh(kit.tube,toon('#ffd23f'),bag,0,.17,0,.13,.07,.13);const gunG=new T.Group;gunG.position.set(.36,.62,.3);b.add(gunG);lined(slab(.16,.6,.2,.05,.03),toon('#ff7a3d'),gunG,0,.1,.1,1,1,1,.02);mesh(ball,toon('#4fd8ff'),gunG,0,.2,-.02,.13);
  const pet=new T.Group;if(!ring||s===slot){scene.add(pet);makePet(T,kit,look.pet?look:{...look,pet:'#4fe6d2'},pet);kit.shadow(pet,.8)}return{g:o,b,f,bag,gunG,pet,x:0,z:1.6,a:PI,v:0,px:-1,pz:2.4,pa:0,seen:0}};
 const me=cast(slot,ctx.look,!!P),pals=new Map,arrow=lined(kit.cone,flat('#ffd23f'),scene,0,-9,0,.32,.6,.32,.05);arrow.rotation.x=PI;
 const hear=()=>{g.peers=P.peers().map(p=>{const o=pals.get(p.slot)||pals.set(p.slot,cast(p.slot,p.look,true)).get(p.slot),d=p.mv&&Freej.read(p.mv.d);if(d)o.to=d;return{slot:p.slot,off:p.off,...(o.to||{x:(p.slot-1.5)*1.1,z:1.6,a:PI,spray:false})}})};
 function jet(m,q,spray,target,t){m.visible=!!spray;if(!spray)return;A.set(q.x+Math.sin(q.a+.5)*.5,.95,q.z+Math.cos(q.a+.5)*.5);if(target)B.set(...target);else B.set(q.x+Math.sin(q.a)*5.4,.05,q.z+Math.cos(q.a)*5.4);const up=target?.5:1.1;for(let i=0;i<18;i++){const u=(i/18+t*2.6)%1,s=.07+u*.09;S3.lerpVectors(A,B,u);S3.y+=Math.sin(u*PI)*up;m.setMatrixAt(i,MM.compose(S3,QQ,V(s,s,s)))}m.instanceMatrix.needsUpdate=true}
 view.step=real=>{
  if((sayT-=real)<=0)say.classList.remove('on');joy=Math.max(0,joy-real);wetT=Math.max(0,wetT-real);if(P)hear();if(P&&P.time()<0)return;if(wait>0){wait-=real;return}
  if(P&&P.time()>=P.len){if(!over){over=true;g.step(.001,{},on,P.len);P.score(g.score);P.done()}return}if(g.over)return;
  const r=game.auto?.(g)||{...stick.read(),act:hold},k=g.now();if(P)g.step(real,r,on,P.time());else for(let left=real;left>1e-4&&!g.over;left-=1/45)g.step(Math.min(left,1/45),r,on);
  idle=Math.hypot(r.x,r.z)>.1||r.act?0:idle+real;help-=real;if(gun.hidden!==(k!=='w'))gun.hidden=k!=='w';gun.style.setProperty('--w',Math.round(g.water*100)+'%');gun.classList.toggle('dry',g.dry);gun.classList.toggle('go',k==='w'&&g.n.soak<1&&!g.spray&&g.targets().some(q=>Math.hypot(q.x-g.p.x,q.z-g.p.z)<6));
  // ربيعه يرشه: قطرات على الشاشة وما ينقص شي.
  for(const q of g.peers)if(q.spray&&!q.off){const dx=g.p.x-q.x,dz=g.p.z-q.z,d=Math.hypot(dx,dz);if(d<5&&d>.3&&Math.cos(q.a-Math.atan2(dx,dz))>.93){if(!wetT){ctx.sound('squish');rise('💦',g.p.x,1.7,g.p.z,1)}wetT=1.2}}wetB.classList.toggle('on',wetT>0);
  top.score(g.score);if(P){P.score(g.score);const d=g.pack(),now=P.time(),s=d.join();if(now-sent>(s===lastS?1:.16)){P.move(d);sent=now;lastS=s}}
  const left=Math.ceil(g.left());if(!P||g.now()==='q'){clock.hidden=false;const h=(P?'<i class="kwf"></i> ':'⏱ ')+left;if(clock.innerHTML!==h)clock.innerHTML=h;clock.classList.toggle('hurry',left<=8&&!P)}else clock.hidden=true
 };
 function pose(q,s,dt,t,self){
  if(self){q.x=s.x;q.z=s.z;q.a=s.a;q.v=s.v}else{const e=1-Math.exp(-dt*9),lx=q.x,lz=q.z;q.x+=(s.x-lx)*e;q.z+=(s.z-lz)*e;q.v+=(Math.hypot(q.x-lx,q.z-lz)/Math.max(dt,.004)-q.v)*Math.min(1,dt*10);q.a+=Math.atan2(Math.sin(s.a-q.a),Math.cos(s.a-q.a))*e}
  const run=Math.min(1,q.v/4),happy=self&&joy>0&&run<.2,w=g.now()==='w',spray=self?g.spray:s.spray;q.g.position.set(q.x,run>.1?Math.abs(Math.sin(t*11))*.07:happy?Math.abs(Math.sin(t*8))*.35:0,q.z);q.g.rotation.y=happy?0:q.a;q.b.rotation.z=self&&wetT>.8?Math.sin(t*30)*.15:0;q.bag.visible=!w;q.gunG.visible=w;const n=self?Math.min(1,g.n.sweet/50):.3;q.bag.scale.setScalar(.9+n*.8);
  if(happy)kit.cheer(q.f,1,t,0);else{kit.cheer(q.f,0,0,0);kit.stride(q.f,t,run);if(spray)q.f.arms.forEach(a=>a.rotation.x=-1.25)}q.f.tick(t,run);
  if(q.pet.parent){const tx=q.x-Math.sin(q.a)*.7-.75*(q.x>0?1:-1),tz=q.z-Math.cos(q.a)*.7+.3,d=Math.hypot(tx-q.px,tz-q.pz),e=1-Math.exp(-dt*5);if(d>.1){q.pa=Math.atan2(tx-q.px,tz-q.pz);q.px+=(tx-q.px)*e;q.pz+=(tz-q.pz)*e}q.pet.position.set(q.px,d>.15?Math.abs(Math.sin(t*10))*.16:0,q.pz);q.pet.rotation.y=q.pa}
 }
 view.draw=(dt,t)=>{
  const p=g.p,part=g.now(),want=part==='w'?1:0;if(Math.abs(day-want)>.002){day+=(want-day)*(1-Math.exp(-dt*1.8));mood(day)}for(const f of street.moving)f(t);
  pose(me,p,dt,t,true);const seen=new Set;g.peers.forEach(s=>{const q=pals.get(s.slot);seen.add(s.slot);q.g.visible=!s.off;pose(q,s,dt,t,false)});for(const [s,q] of pals)if(!seen.has(s))q.g.visible=false;
  // الماي: لي على هدفي، ولربعي قدامهم.
  const aim=g.aim&&g.targets().find(q=>q.o===g.aim.o);jet(jets[0],me,g.spray,aim&&[aim.x,aim.k==='car'?1.7:2+g.ballUp(aim.o)*3,aim.z],t);g.peers.forEach((s,i)=>jets[i+1]&&jet(jets[i+1],pals.get(s.slot),s.spray&&!s.off&&part==='w',null,t));
  street.homes.forEach((q,i)=>{const on=g.lit.includes(i),h=g.house[i];q.k+=((h.open>0?1:0)-q.k)*(1-Math.exp(-dt*9));q.door.rotation.y=-q.k*1.75;q.on.visible=on||part==='w';q.off.visible=!q.on.visible;q.lamp.scale.setScalar(on?1.15+Math.sin(t*6)*.14:1);q.ring.visible=on;q.fill.visible=q.pool.visible=on;if(on){q.ring.scale.setScalar(1+Math.sin(t*5)*.06);q.fill.scale.setScalar(g.knock.i===i?clamp(g.knock.t/KNOCK,.05,1):.4+Math.sin(t*5)*.08)}q.who.visible=q.k>.06;if(q.who.visible){q.who.position.z=-.9+q.k*1.25;q.who.position.y=Math.abs(Math.sin(t*7))*.14*q.k;q.who.rotation.y=Math.sin(t*3)*.15}if(on&&g.knock.i===i)q.door.rotation.y=Math.sin(t*50)*.03});
  // الحلاو.
  for(let i=0;i<44;i++){const s=g.sweets[i],m=pool[i],h=shades[i];m.visible=h.visible=!!s&&s.t>0;if(!m.visible)continue;const u=clamp(s.t/.5,0,1),x=mix(s.x0*.98,s.x,u),z=mix(s.z0,s.z,u),end=s.t>LIFE-1.6?.55+Math.abs(Math.sin(t*9))*.45:1;m.material=picOf(kit,s.gold?'🌟':SWEET[s.k]);m.position.set(x,.55+Math.sin(u*PI)*1.9+(u>=1?Math.abs(Math.sin(t*3+s.id))*.16:0),z);m.scale.setScalar((s.gold?1.25:.86)*end);m.quaternion.copy(cam.quaternion);h.position.set(x,.03,z)}
  const r=g.runner;thief.visible=!!r;if(r){thief.position.set(r.x,Math.abs(Math.sin(t*12))*.3,r.z);thief.rotation.y=r.a;sack.quaternion.copy(thief.quaternion).invert().multiply(cam.quaternion)}
  for(const q of cars)q.g.visible=false;for(const c of g.cars)if(g.live(c)){const q=cars[c.i%12],z=g.carZ(c);q.g.visible=true;q.g.position.set(c.lane*LANE,Math.abs(Math.sin(t*9+c.i))*.03,z);q.g.rotation.y=c.lane<0?0:PI;const hop=c.done?Math.abs(Math.sin(t*9))*.5:Math.abs(Math.sin(t*4+c.i))*.08;q.who.position.y=.92*(q.big?1.3:1)+hop;q.who.rotation.y=c.done?t*7:0;q.bar.visible=c.wet>0&&!c.done;if(q.bar.visible){q.bar.quaternion.copy(q.g.quaternion).invert().multiply(cam.quaternion);q.f.scale.x=1.56*clamp(c.wet,.02,1);q.f.position.x=-(1-clamp(c.wet,0,1))*.78}}
  for(const q of balls)q.o.visible=false;for(const b of g.balls){const k=g.ballUp(b);if(k<0)continue;const q=balls[b.i%4];q.o.visible=true;q.o.position.set(b.x+Math.sin(t+b.i)*.2,2+k*3,b.z);q.o.scale.setScalar(Math.min(1,k*8,(1-k)*10));q.p.quaternion.copy(cam.quaternion)}
  const h=!g.over&&(help>0||idle>5)?g.hint():null;arrow.visible=!!h&&h.k!=='sweet';if(arrow.visible){arrow.position.set(h.x,(h.k==='car'?3.4:h.k==='ball'?4.4:2.5)+Math.sin(t*5)*.18,h.z);arrow.rotation.y=t*2}
  for(let i=floats.length-1;i>=0;i--){const f=floats[i];f.t+=dt;f.m.position.set(f.x,f.y+f.t*1.4,f.z);f.m.scale.setScalar(f.s*Math.min(1,f.t*7)*Math.min(1,(1.2-f.t)*4));f.m.quaternion.copy(cam.quaternion);if(f.t>1.18){f.m.removeFromParent();floats.splice(i,1)}}
  // الكاميرا تبدا من الأبراج وتنزل للطفل.
  const tall=view.wide<.8,up=tall?9.6:view.wide<1.2?9:7.4,back=tall?8:view.wide<1.2?8:7.6,ahead=tall?2.7:2.6,k=first?1:1-Math.exp(-dt*5);first=false;cx+=(p.x*(tall?.62:.42)-cx)*k;cz+=(p.z-cz)*k;shake=Math.max(0,shake-dt);const j=ctx.reduce?0:shake*.4,lead=P?-P.time():wait,i=ctx.reduce?0:clamp(lead/1.2,0,1),e=i*i*(3-2*i);
  cam.position.set(mix(cx+Math.sin(t*60)*j,0,e),mix(up,6.5,e),cz+back+e*2);cam.lookAt(mix(cx,0,e),mix(0,8,e),mix(cz-ahead,-50,e));cam.updateMatrixWorld()
 };
 view.go();
 return{game,view,boost(){help=6},stop(){stopped=true;removeEventListener('keydown',key);removeEventListener('keyup',key);stick.stop();view.stop()}}
}
