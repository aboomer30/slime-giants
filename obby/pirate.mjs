// كنز اليوم بالمدينة المجسمة: صورة مكان، يدوّره ويحفر، وبعدها الجسر وجزيرة القراصنة. القواعد بـplay/hunt.mjs والمعالم بـmarks.mjs.
import {T,makeKit,makeView,makeStick} from './kit.mjs';
import {dressTown} from './hide.mjs';
import {buildChest} from './city.mjs';
import {makeMark} from './marks.mjs';
import {Hunt,ISLE,DIG,SHOT,PALMS} from '../play/hunt.mjs';
const PI=Math.PI,TAU=PI*2,clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),ar=n=>Number(n).toLocaleString('en'),two=f=>[-1,1].map(f),GLOW=['#ffd23f','#5ef0bf','#ff9ecb','#8fe3ff'];
// جزيرة الرمل وسفينة القراصنة والجسر اللي يطلع من البحر.
function buildIsle(kit,to){
 const {mesh,lined,toon,flat,slab,puck,ball,small,cone,tube,geo}=kit,o=new T.Group;to.add(o);
 lined(puck(ISLE.r+1.1,2.6,.6),toon('#ffe0a0'),o,ISLE.x,0,ISLE.z,1,1,1,.014);const wet=mesh(new T.RingGeometry(ISLE.r+1,ISLE.r+2.2,48).rotateX(-PI/2),flat('#ffffff',{transparent:true,opacity:.5,depthWrite:false}),o,ISLE.x,-2.9,ISLE.z);
 for(let i=0;i<16;i++){const a=i*2.4,r=1.4+i*.42;mesh(geo('dune',()=>new T.CircleGeometry(1,20).rotateX(-PI/2)),flat('#f3cc82'),o,ISLE.x+Math.sin(a)*r,.02,ISLE.z+Math.cos(a)*r,.5+(i%3)*.25,1,.22)}
 const ship=new T.Group;ship.position.set(-1.5,-2.6,ISLE.z+14.2);ship.scale.setScalar(1.25);o.add(ship);
 lined(slab(9,3.2,2,1.4,.3),toon('#9a5a34'),ship,0,2.1,0,1,1,1,.025);lined(slab(2.4,3,1.3,.5,.12),toon('#b9753f'),ship,3.2,3.3,0,1,1,1,.04);mesh(slab(8.6,3.34,.3,1.3,.06),toon('#ffd23f'),ship,0,1.5,0);mesh(slab(8,2.6,.1,1.2,.03),toon('#e0ad6b'),ship,-.2,2.14,0);
 for(let i=0;i<4;i++){const q=lined(tube,toon('#3a3350'),ship,-2.6+i*1.4,1.1,-1.75,.24,.4,.24,.03);q.rotation.x=PI/2}
 const sail=geo('shipSail',()=>{const g=new T.PlaneGeometry(1,1,10,1),p=g.attributes.position;for(let i=0;i<p.count;i++)p.setZ(i,-Math.cos(p.getX(i)*PI)*.22);g.computeVertexNormals();return g}),flag=geo('shipFlag',()=>new T.MeshToonMaterial({side:T.DoubleSide,gradientMap:kit.steps,map:kit.paint('jolly',256,256,c=>{c.fillStyle='#fff7ea';c.fillRect(0,0,256,256);c.fillStyle='#ff5d73';for(let i=0;i<4;i++)c.fillRect(0,i*64,256,20);c.fillStyle='#2a1440';c.beginPath();c.ellipse(128,122,66,58,0,0,TAU);c.fill();c.fillStyle='#5ef0bf';c.beginPath();c.ellipse(128,122,56,49,0,0,TAU);c.fill();c.fillStyle='#2a1440';c.beginPath();c.ellipse(105,116,12,15,0,0,TAU);c.ellipse(150,116,20,14,0,0,TAU);c.fill();c.fillRect(66,96,124,7);c.lineWidth=7;c.strokeStyle='#2a1440';c.beginPath();c.arc(128,132,20,.3,PI-.3);c.stroke()})}));
 for(const [x,h,w] of [[-1.9,5.6,3],[1.2,6.6,3.6]]){lined(tube,toon('#7a4a2b'),ship,x,2+h/2,0,.13,h,.13,.03);mesh(sail,flag,ship,x,2+h*.52,-.25,w,h*.52,1).rotation.y=PI;mesh(tube,toon('#7a4a2b'),ship,x,2+h*.79,-.05,.06,w*1.05,.06).rotation.z=PI/2}
 const pen=mesh(geo('shipPen',()=>new T.ShapeGeometry(new T.Shape([[0,0],[1.5,.4],[0,.8]].map(([x,y])=>new T.Vector2(x,y))))),flat('#ff3f5e',{side:T.DoubleSide}),ship,1.2,7.8,0);
 // نخل الجزيرة على الأطراف.
 for(const t of PALMS){const q=makeMark(kit,o,'palm',0);q.g.position.set(t.x,-.1,t.z);q.g.scale.setScalar(t.s);q.g.rotation.y=t.x}
 const N=9,planks=Array.from({length:N},(_,i)=>{const p=new T.Group;o.add(p);p.position.set(0,-9,18.9+i*.86);lined(slab(2.5,.72,.2,.08,.05),toon(i%2?'#c98a4f':'#dba063'),p,0,.06,0,1,1,1,.03);if(i%2===0)two(s=>{lined(tube,toon('#8a5a34'),p,s*1.22,.38,0,.1,.84,.1,.02);mesh(small,toon('#ffd23f'),p,s*1.22,.84,0,.14)});return p});
 return{up:0,tick(t,dt,open){
  this.up=clamp(this.up+(open?dt*.8:-dt),0,1.6);planks.forEach((p,i)=>{const k=clamp(this.up*N/1.1-i*.9,0,1),e=1-Math.pow(1-k,3);p.visible=k>0;p.position.y=-3.4+e*3.4+Math.sin(k*PI)*.5+(k===1?Math.sin(t*2+i)*.02:0)});
  ship.position.y=-2.6+Math.sin(t*1.1)*.14;ship.rotation.z=Math.sin(t*.9)*.025;pen.rotation.y=Math.sin(t*4)*.3;wet.scale.setScalar(1+Math.sin(t*1.4)*.015)
 }}
}
// الببغاء: يطير حوالين الطفل، وإذا تاه يطير قدامه للكنز.
function makeBird(kit,to){
 const {lined,mesh,toon,flat,ball,small,cone}=kit,g=new T.Group;to.add(g);lined(ball,toon('#3fce6a'),g,0,0,0,.2,.24,.26,.02);lined(ball,toon('#ff4f5e'),g,0,.24,.12,.17,.16,.17,.02);const b=mesh(cone,toon('#ffc83d'),g,0,.21,.32,.07,.16,.08);b.rotation.x=PI/2+.4;two(s=>{mesh(small,flat('#fff'),g,s*.1,.29,.23,.05);mesh(small,flat('#24103c'),g,s*.11,.29,.27,.028)});
 const tail=mesh(cone,toon('#3f8bff'),g,0,-.05,-.4,.1,.46,.05);tail.rotation.x=-PI/2-.3;const wings=two(s=>{const w=new T.Group;w.position.set(s*.16,.06,0);g.add(w);lined(ball,toon('#3f8bff'),w,s*.24,0,-.03,.26,.04,.15,.02);return w});
 return{g,tick(t){wings.forEach((w,i)=>w.rotation.z=(i?1:-1)*(.2+Math.sin(t*16)*.7))}}
}
export function openHunt(host,ctx){
 const P=ctx.party,A=ctx.hunt||{seed:1,n:0},kit=makeKit(),game=new Hunt(P?{rand:P.rand,slot:P.slot,party:true}:{seed:A.seed,n:A.n}),view=makeView(host,kit,{label:'كنز اليوم',sky:'day',fog:[38,105],fov:[56,46,40],state:()=>game});if(!view)return{stop(){}};
 const {scene,cam,hud,box}=view,{mesh,lined,toon,flat,ball,small,tube,slab,geo}=kit,{city,idol}=dressTown(kit,scene,'hunt'),isle=buildIsle(kit,scene);
 const marks=game.marks.map(m=>{const o=makeMark(kit,scene,m.k,m.c);o.g.position.set(m.x,0,m.z);kit.shadow(o.g,2.5);return o});
 // علامة ✕ تطلع بالصورة بس.
 const cross=new T.Group;scene.add(cross);two(s=>{const q=mesh(slab(1.5,.36,.1,.12,.04),flat('#ff2f4f'),cross,0,.12,0),w=mesh(slab(1.66,.52,.08,.16,.03),flat('#ffffff'),cross,0,.09,0);q.rotation.y=w.rotation.y=s*PI/4});cross.visible=false;
 const sparkle=game.glints.map(q=>{const o=mesh(kit.star,flat('#fff3a8'),scene,q.x,.12,q.z,.3,.3,.3);o.rotation.x=-PI/2;return o});
 const pits=Array.from({length:8},()=>{const g=new T.Group;scene.add(g);g.visible=false;mesh(geo('pit',()=>new T.CircleGeometry(.62,24).rotateX(-PI/2)),flat('#5a3420'),g,0,.045,0);const r=mesh(geo('heap',()=>new T.TorusGeometry(.66,.17,8,22).rotateX(PI/2)),toon('#a9764a'),g,0,.05,0);r.scale.y=.7;return g});let pit=0;
 const chest=new T.Group;scene.add(chest);chest.visible=false;const lid=buildChest(kit,chest),beam=mesh(geo('beam',()=>new T.CylinderGeometry(1.05,.6,2.6,22,1,true)),new T.MeshBasicMaterial({color:'#ffe98a',transparent:true,opacity:.34,side:T.DoubleSide,depthWrite:false}),chest,0,2,-.1);beam.renderOrder=2;
 // صورة ترتفع من الحفرة: قطعة خريطة، أو الكنز، أو شي يضحّك.
 const sign=e=>geo('em'+e,()=>new T.MeshBasicMaterial({transparent:true,depthWrite:false,map:kit.paint('emo'+e,160,160,c=>{c.font='118px sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillStyle='#24103c';c.fillText(e,80,88)})})),pop=mesh(geo('popQ',()=>new T.PlaneGeometry(1,1)),sign('🗺️'),scene,0,-9,0);pop.renderOrder=5;const P0={t:9,x:0,z:0,big:1,len:1.6};
 const show=(e,x,z,big=1.5,len=1.6)=>{pop.material=sign(e);Object.assign(P0,{t:0,x,z,big,len})};
 const cast=(slot,look)=>{const g=new T.Group;scene.add(g);const f=kit.kid(look,g),ring=mesh(geo('who',()=>new T.RingGeometry(.5,.66,30).rotateX(-PI/2)),flat(GLOW[slot],{transparent:true,opacity:.9,depthWrite:false}),g,0,.05,0);ring.renderOrder=1;kit.shadow(g,1.3);
  const tool=new T.Group;g.add(tool);tool.position.set(.42,.75,.2);lined(tube,toon('#b9753f'),tool,0,.1,0,.04,1,.04,.015);lined(slab(.34,.09,.4,.1,.03),toon('#b8c4dc'),tool,0,-.36,0,1,1,1,.02);mesh(tube,toon('#ff5d73'),tool,0,.6,0,.05,.26,.05).rotation.z=PI/2;return{g,f,tool,slot,x:0,z:0,a:0,v:0,dig:0,got:0}};
 const mine=cast(P?P.slot:0,ctx.look),pals=new Map,bird=makeBird(kit,scene),B=new T.Vector3(1,3,9);
 hud.innerHTML=`<div class="hnTop"><b class="hnTime" dir="ltr" hidden></b><span class="hnBag"></span></div><div class="hkHeat"></div><div class="v3Say" aria-live="polite"></div><button class="hnPic" aria-label="صورة المكان"><img alt=""><i>✕</i></button><button class="pkHands hnDig" aria-label="احفر">⛏️</button>`;
 const $=q=>hud.querySelector(q),say=$('.v3Say'),pic=$('.hnPic'),digB=$('.hnDig'),stick=makeStick(view),photo=new T.PerspectiveCamera(40,1,.1,200),easy=P||A.n<4;
 let sayT=0,told={},cold=-2,shown='',from=0,sent=-9,last='',over=false,cx=game.p.x,cz=game.p.z,first=true,snapAt=.35,bigT=0,hits=0,winT=0,gone=false;
 const tell=(h,s=1.2)=>{say.innerHTML=h;say.classList.remove('on');void say.offsetWidth;say.classList.add('on');sayT=s},voice=(k,once=false)=>{if(once&&told[k])return;told[k]=1;ctx.say?.(k)};
 const large=on=>{pic.classList.toggle('big',on);bigT=on?3.2:0};pic.addEventListener('click',()=>{large(!pic.classList.contains('big'));ctx.tone(560)});
 const dig=()=>{if(over||P&&P.time()<0||!game.dig())return;hits=0;large(false);ctx.sound('dig')};digB.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();dig()});digB.addEventListener('click',e=>{if(!e.detail)dig()});const key=e=>{if(e.key===' '){dig();e.preventDefault()}};addEventListener('keydown',key);
 // صورة المكان: الكاميرا قدام المعلم، والبيوت اللي بالنص تنبسط.
 function shoot(){
  const m=game.goal;if(!m)return;const hide=[mine.g,bird.g,pop,...sparkle,...pits,...[...pals.values()].map(o=>o.g)],was=hide.map(o=>o.visible);hide.forEach(o=>o.visible=false);cross.visible=true;cross.position.set(m.h.x,0,m.h.z);
  const a=cam.aspect,w=Math.tan(.36);photo.aspect=a;photo.fov=2*Math.atan(a<1?w/a:w)*180/PI;const qx=m.x+(m.h.x-m.x)*.4,qz=m.z+(m.h.z-m.z)*.3;photo.position.set(qx+Math.sin(m.a)*SHOT,4.3,qz+Math.cos(m.a)*SHOT);photo.lookAt(qx,1.05,qz);photo.updateProjectionMatrix();city.tick(view.time,9,{x:m.x,z:m.z},photo.position);
  try{$('.hnPic img').src=view.snap(260,260,photo)}catch{}cross.visible=false;hide.forEach((o,i)=>o.visible=was[i]);city.tick(view.time,9,game.p,cam.position);large(true);voice('hn-look',true)
 }
 const hole=(x,z)=>{const g=pits[pit++%pits.length];g.position.set(x,0,z);g.visible=true;g.scale.setScalar(1)};
 const heard=(k,q)=>{
  const p=game.p,at=game.near?q?.h||p:p;
  if(k==='piece'){hole(q.h.x,q.h.z);show('🗺️',q.h.x,q.h.z,1.6);ctx.sound('win');view.burst(q.h.x,.8,q.h.z,30,['#ffd23f','#fff','#5ef0bf'],{up:6,spread:4,life:.9});tell(P?'+1 🗺️':'🗺️ '+ar(game.got),1.3);voice('hn-piece',!!P);pic.classList.remove('big');snapAt=game.isle&&!P?3.4:1.5}
  else if(k==='bridge'){setTimeout(()=>{if(gone)return;tell('🏴‍☠️',1.6);voice('hn-bridge');ctx.sound('boing')},1500)}
  else if(k==='win'){hole(q.h.x,q.h.z);chest.visible=true;chest.position.set(q.h.x,-1.2,q.h.z);winT=.001;ctx.sound('win');voice('hn-win');pic.classList.remove('big')}
  else if(k==='glint'){hole(p.x,p.z);show('⭐',p.x,p.z,1.1,1.1);ctx.sound('bell');tell('⭐ +20',.9)}
  else if(k==='junk'){hole(p.x+Math.sin(p.a)*.8,p.z+Math.cos(p.a)*.8);show(q,p.x+Math.sin(p.a)*.8,p.z+Math.cos(p.a)*.8,1.2,1.3);ctx.sound('squish');voice('hn-junk',game.miss>2)}
  else if(k==='bird'){voice('hn-bird');ctx.tone(980);tell('🦜',1.2)}
 };
 const peers=()=>P?P.peers().map(p=>{const d=Hunt.read(p.mv?.d),o=pals.get(p.slot)||pals.set(p.slot,cast(p.slot,p.look)).get(p.slot);if(!o.seen){o.seen=1;o.x=Math.sin(p.slot/4*TAU+.5)*3.6;o.z=Math.cos(p.slot/4*TAU+.5)*3.6}o.to=d||o.to||{x:o.x,z:o.z,a:0,dig:false,got:0};o.off=p.off;return o}):[];
 view.step=real=>{
  peers();if((sayT-=real)<=0)say.classList.remove('on');if(P&&P.time()<0)return;if(P)voice('hn-pals',true);
  if(snapAt>0&&(snapAt-=real)<=0){snapAt=0;shoot()}const input=stick.read(),go=Math.hypot(input.x,input.z);if(bigT>0&&(bigT-=real*(go>.3?3:1))<=0)large(false);
  const was=game.digT;for(let left=real;left>1e-4;left-=1/45)game.step(Math.min(left,1/45),input,heard);
  if(game.digT>0||was>0){const h=Math.floor((DIG-game.digT)/DIG*3);if(h>hits&&h<3){hits=h;ctx.sound('dig');view.burst(game.p.x+Math.sin(game.p.a)*.7,.3,game.p.z+Math.cos(game.p.a)*.7,8,['#a9764a','#7a4a2b','#e8c07a'],{up:4.5,spread:2.4,size:.16})}}
  if(P&&game.got!==from){from=game.got;P.score(from)}
  if(P){const d=game.pack(),s=d.join(),now=P.time();if(now-sent>(s===last?1:.16)){P.move(d);sent=now;last=s}}
  if(game.over&&!over){over=true;if(P)P.done();else ctx.done({score:game.score,stars:game.stars,miss:game.miss,glints:game.shine||0})}
  const heat=game.end>0||over?-1:game.heat;if(heat!==cold){if(heat===2&&cold!==2){ctx.tone(620);voice('hn-hot',true)}cold=heat;$('.hkHeat').textContent=['🥶','😊','🔥'][heat]||'';box.classList.toggle('hot',heat===2)}
  digB.classList.toggle('hot',(easy||game.bird)&&game.near&&!game.digT);digB.classList.toggle('up',game.digT>0);digB.hidden=game.end>0||over;pic.hidden=!game.goal;
  const s=P?[game.got,Math.ceil(Math.max(0,P.len-P.time()))].join():String(game.got);if(s!==shown){shown=s;$('.hnBag').innerHTML=P?`🗺️ <b>${ar(game.got)}</b>`:[0,1,2].map(i=>`<i class="${i<game.got?'on':''}">${i===2?'💰':'🗺️'}</i>`).join('');if(P){const e=$('.hnTime');e.hidden=false;e.textContent='⏱️ '+ar(Math.ceil(Math.max(0,P.len-P.time())))}}
 };
 const cv=new T.Vector3;
 view.draw=(dt,t)=>{
  const g=game,p=g.p;idol.scale.set(1+Math.sin(t*3)*.05,.85-Math.sin(t*3)*.05,.95);marks.forEach((m,i)=>{m.tick(t+i);const q=g.marks[i],near=Math.hypot(q.x-p.x,q.z-p.z)<2.4;m.g.scale.y=1+(near?Math.sin(t*9)*.03:0)});isle.tick(t,dt,g.isle);
  const put=(o,x,z,a,v,digging)=>{o.g.visible=!o.off;o.g.position.set(x,v>.5?Math.abs(Math.sin(t*11))*.09:0,z);o.g.rotation.y=a;const run=Math.min(1,v/5);o.f.tick(t,run);kit.stride(o.f,t,run);o.dig+=((digging?1:0)-o.dig)*Math.min(1,dt*12);const h=o.dig>.05?Math.sin(t*TAU*3/DIG):0;o.tool.rotation.x=o.dig*(.5+h*.75);o.tool.position.set(.42-o.dig*.42,.75+o.dig*(h*.16),.2+o.dig*.42);if(o.dig>.3)o.f.arms.forEach(q=>q.rotation.x=-1.1-h*.6)};
  // لقى الكنز: يبعد عن الصندوق شوي ويناقز من الفرحة.
  if(winT){const m=g.list[2],s=m.h.x<m.x-.5?-1:1,k=Math.min(1,winT*2.4),x=m.h.x+s*1.75,z=m.h.z+.95;put(mine,p.x+(x-p.x)*k,p.z+(z-p.z)*k,k<1?Math.atan2(x-p.x,z-p.z):-s*.5,0,false);if(k===1){mine.g.position.y=Math.abs(Math.sin(winT*6.5))*.75;mine.f.arms.forEach(q=>q.rotation.x=-2.7);mine.tool.visible=false}}
  else put(mine,p.x,p.z,p.a,p.v,g.digT>0);
  for(const o of pals.values()){if(!o.to)continue;const k=1-Math.exp(-dt*9),x=o.x,z=o.z;if(Math.hypot(o.to.x-o.x,o.to.z-o.z)>9){o.x=o.to.x;o.z=o.to.z}else{o.x+=(o.to.x-o.x)*k;o.z+=(o.to.z-o.z)*k}o.v+=(Math.hypot(o.x-x,o.z-z)/Math.max(dt,.004)-o.v)*Math.min(1,dt*10);o.a+=Math.atan2(Math.sin(o.to.a-o.a),Math.cos(o.to.a-o.a))*k;put(o,o.x,o.z,o.a,o.v,o.to.dig)}
  sparkle.forEach((o,i)=>{const q=g.glints[i];o.visible=!q.got;if(o.visible){const k=.16+Math.max(0,Math.sin(t*2.4+i*1.7))*.2;o.scale.set(k,k,k);o.rotation.z=t+i}});
  // الببغاء.
  const m=g.goal,d=m?Math.hypot(m.h.x-p.x,m.h.z-p.z)||1:1,k=g.bird&&m?Math.min(3.1,d)/d:0,a=t*.9,bx=k?p.x+(m.h.x-p.x)*k:p.x+Math.sin(a)*1.5,bz=k?p.z+(m.h.z-p.z)*k:p.z+Math.cos(a)*1.5,by=(k?1.9:2.5)+Math.sin(t*4)*.18,ox=B.x,oz=B.z;B.lerp(cv.set(bx,by,bz),1-Math.exp(-dt*4));bird.g.position.copy(B);const mx=B.x-ox,mz=B.z-oz;if(k)bird.g.rotation.y=Math.atan2(m.h.x-p.x,m.h.z-p.z);else if(Math.hypot(mx,mz)>.002)bird.g.rotation.y=Math.atan2(mx,mz);bird.g.scale.setScalar(k?1.5:1.1);bird.tick(t);
  // صورة ترتفع.
  P0.t+=dt;pop.visible=P0.t<P0.len;if(pop.visible){const q=P0.t/P0.len,s=P0.big*Math.min(1,P0.t*3.4)*(q>.85?(1-q)/.15:1)+.001;pop.position.set(P0.x,.7+Math.sin(Math.min(1,P0.t)*PI/2)*(winT?1.7:1.6),P0.z+(winT?.5:0));pop.scale.set(s,s,s);pop.quaternion.copy(cam.quaternion)}
  // الكنز: يطلع الصندوق، ينفتح، وتطير النجوم.
  if(winT){winT+=dt;chest.position.y=-1.2+Math.min(1,winT*1.6)*1.25;const o=clamp((winT-.9)*2,0,1);lid.rotation.x=-o*1.9;beam.visible=o>0;beam.material.opacity=.3*o*(.8+Math.sin(t*6)*.2);beam.rotation.y=t;if(o>0&&!told.pop){told.pop=1;show(A.relic||'💰',chest.position.x,chest.position.z,2.3,60);ctx.sound('bell');for(let i=0;i<2;i++)view.burst(chest.position.x,1.4,chest.position.z,38,['#ffd23f','#ff9ecb','#5ef0bf','#fff'],{up:9,spread:5,life:1.5,size:.18})}}
  const tall=view.wide<.8,win=winT?Math.min(1,winT):0,H=(tall?13:10.8)-win*5.5,D=(tall?10.5:10)-win*3,f=first?1:1-Math.exp(-dt*5);first=false;const lx=winT?chest.position.x:p.x,lz=winT?chest.position.z:p.z;cx+=(lx-cx)*f;cz+=(lz-cz)*f;cam.position.set(cx,H,cz+D);cam.lookAt(cx,.6+win*.9,cz-(tall?-.8:.4)*(1-win));city.tick(t,dt,p,cam.position)
 };
 view.go();
 return{game,view,dig,shoot,stop(){gone=true;removeEventListener('keydown',key);stick.stop();view.stop()}}
}
