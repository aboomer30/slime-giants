// رمضان والعيد: الشارع بفوانيسه ومدفع الإفطار، والعيد الصبح. الرسم واللمس بس، والقواعد بـplay/ramadan.mjs.
import {T,makeKit,makeView,makeStick} from './kit.mjs';
import {makePet,hilalGeo} from './kid.mjs';
import {picOf} from './homeart.mjs';
import {buildStreet} from './freej.mjs';
import {Ramadan,HOUSES,STANDS,HALF,LIFE,KNOCK} from '../play/ramadan.mjs';
import {hud as topBar} from '../play/arcade.mjs';
const PI=Math.PI,TAU=PI*2,INK='#24103c',clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),two=f=>[-1,1].map(f),mix=(a,b,k)=>a+(b-a)*k;
const GLOW=['#ffd23f','#5ef0bf','#ff9ecb','#8fe3ff'],SWEET=['🍬','🍭','🍫','🥜','🍪','🧁'],PEOPLE=[['#ff8cc6','berry'],['#8fd14a','leaf'],['#58b8ff','fin'],['#ffd23f','bee'],['#a678ff','moon'],['#ff8a3c','flame'],['#5ef0bf','crown'],['#9fb0c4','robot']],LAMPC=['#ffb52e','#ff5d73','#5ef0bf','#58b8ff','#c77dff'],PARTYC=['#ffd23f','#ff5d9e','#5ef0bf','#8fe3ff','#b79bff'];
// غروب، وليل، وصباح العيد.
const MOOD=[{sky:['#4a2a9a','#ff8a7a','#ffd79a'],sun:1.35,fill:1.5,sc:'#ffd9b0',fc:'#ffe0ea',gc:'#8a4bb0'},{sky:['#0a1240','#23307f','#5a4fb4'],sun:.85,fill:1.25,sc:'#cfd6ff',fc:'#c3c6ff',gc:'#4b3a9c'},{sky:['#4aaaf5','#aee6ff','#fff0f6'],sun:1.55,fill:1.55,sc:'#fff4dd',fc:'#ffffff',gc:'#ffb4d8'}];
export const RIM=['#3fa9ff','#ff5d73','#ffb52e','#3fae5a'];
/* ---------- رسم الصحون والعيدية ---------- */
const disc=(c,x,y,a,b,q)=>{c.fillStyle=q;c.beginPath();c.ellipse(x,y,a,b,0,0,TAU);c.fill()};
// هريس، سمبوسة، لقيمات، تمر: كل صحن لون حافته غير.
export function dishArt(c,k,x=64,y=64,s=1){
 c.save();c.translate(x,y);c.scale(s,s);c.lineJoin='round';disc(c,0,20,50,20,INK);disc(c,0,18,46,17,RIM[k]);disc(c,0,16,37,12,'#fffaf0');c.strokeStyle=INK;
 if(k===0){c.lineWidth=5;c.fillStyle='#f0d9a8';c.beginPath();c.moveTo(-32,10);c.quadraticCurveTo(-26,-18,0,-20);c.quadraticCurveTo(26,-18,32,10);c.closePath();c.stroke();c.fill();disc(c,0,-6,13,6,'#ffc23f');for(const [a,b] of [[-14,4],[12,5],[2,6]])disc(c,a,b,3,2,'#b5703a')}
 if(k===1)for(const [a,b] of [[-20,8],[20,8],[0,-10]]){c.lineWidth=5;c.fillStyle='#e6a04a';c.beginPath();c.moveTo(a-19,b+11);c.lineTo(a+19,b+11);c.lineTo(a,b-19);c.closePath();c.stroke();c.fill();c.strokeStyle='#b8742a';c.lineWidth=2.5;c.beginPath();c.moveTo(a-12,b+6);c.lineTo(a+12,b+6);c.stroke();c.strokeStyle=INK}
 if(k===2)for(const [a,b] of [[-22,8],[0,11],[22,8],[-11,-6],[12,-6],[0,-20]]){disc(c,a,b,14,13,INK);disc(c,a,b,11.5,10.5,'#d98a2b');disc(c,a-3,b-4,4,3,'#ffd98a')}
 if(k===3)for(const [a,b,q] of [[-20,9,.4],[2,12,-.2],[22,8,.3],[-10,-3,-.4],[12,-4,.2],[0,-15,0]]){c.save();c.translate(a,b);c.rotate(q);disc(c,0,0,15,9.5,INK);disc(c,0,0,12.5,7,'#6b2f1a');disc(c,-3,-2.5,5,2,'#b5693f');c.restore()}
 c.restore()
}
export const giftArt=(c,x=64,y=64,s=1)=>{c.save();c.translate(x,y);c.scale(s,s);c.lineJoin='round';c.strokeStyle=INK;c.lineWidth=6;c.fillStyle='#ffd23f';c.beginPath();c.roundRect(-42,-26,84,56,9);c.stroke();c.fill();c.fillStyle='#ffe98f';c.beginPath();c.moveTo(-40,-24);c.lineTo(0,8);c.lineTo(40,-24);c.closePath();c.lineWidth=4;c.stroke();c.fill();disc(c,0,6,13,13,'#ff4f8b');c.fillStyle='#fff';c.beginPath();for(let i=0;i<10;i++){const a=i/10*TAU-PI/2,r=i%2?4:9;c.lineTo(Math.cos(a)*r,6+Math.sin(a)*r)}c.fill();c.restore()};
const art=(kit,n,f)=>kit.geo('rmA'+n,()=>new T.MeshBasicMaterial({transparent:true,depthWrite:false,map:kit.paint('rmT'+n,128,128,f)}));
const bubble=(kit,k)=>art(kit,'b'+k,c=>{c.fillStyle=INK;c.beginPath();c.arc(64,56,56,0,TAU);c.fill();c.beginPath();c.moveTo(44,100);c.lineTo(64,127);c.lineTo(84,100);c.fill();c.fillStyle='#fff';c.beginPath();c.arc(64,56,50,0,TAU);c.fill();c.beginPath();c.moveTo(50,98);c.lineTo(64,117);c.lineTo(78,98);c.fill();dishArt(c,k,64,54,.86)});
/* ---------- المجسمات ---------- */
export function dish3(kit,to,k){
 const {mesh,toon,lined}=kit,low=kit.low(),g=new T.Group;to.add(g);lined(low.tube,toon(RIM[k]),g,0,.05,0,.44,.1,.44,.03);mesh(low.tube,toon('#fffaf0'),g,0,.105,0,.34,.02,.34);
 if(k===0){mesh(low.ball,toon('#f0d9a8'),g,0,.12,0,.31,.2,.31);mesh(low.ball,toon('#ffc23f'),g,0,.27,0,.12,.07,.12)}
 if(k===1)for(const [x,z] of [[-.15,.1],[.15,.1],[0,-.14]]){const m=mesh(kit.geo('smb',()=>new T.ConeGeometry(1,1,3)),toon('#e6a04a'),g,x,.24,z,.2,.27,.17);m.rotation.y=x*3}
 if(k===2)[[-.17,.12,.1],[.17,.12,.1],[0,.12,-.17],[0,.28,0]].forEach(([x,y,z])=>mesh(low.ball,toon('#d98a2b'),g,x,y+.06,z,.14,.13,.14));
 if(k===3)[[-.18,.13,.05],[.16,.13,.12],[.04,.13,-.17],[0,.22,.03]].forEach(([x,y,z],i)=>{const m=mesh(low.ball,toon('#6b2f1a'),g,x,y+.02,z,.17,.09,.1);m.rotation.y=i*.9});
 return g
}
const lampGeo=kit=>kit.geo('rmLampG',()=>new T.CylinderGeometry(.72,1,1,6));
// فانوس رمضان: بدن ملون يضوي، وقبة وحلقة.
export function fanous(kit,to,c,s=1){
 const {mesh,toon,flat}=kit,low=kit.low(),g=new T.Group,gold=toon('#d9a02e');to.add(g);g.scale.setScalar(s);mesh(lampGeo(kit),gold,g,0,-.36,0,.34,.1,.34);const b=mesh(lampGeo(kit),flat(c),g,0,0,0,.31,.6,.31);b.rotation.x=PI;for(let i=0;i<6;i++){const a=(i+.5)/6*TAU,m=mesh(low.tube,gold,g,Math.sin(a)*.27,0,Math.cos(a)*.27,.022,.6,.022);m.rotation.x=-Math.cos(a)*.14;m.rotation.z=Math.sin(a)*.14}mesh(low.ball,gold,g,0,.31,0,.31,.2,.31);mesh(kit.geo('rmHoop',()=>new T.TorusGeometry(.09,.025,6,14)),gold,g,0,.57,0);return g
}
const moonGeo=kit=>kit.geo('rmMoonG',()=>hilalGeo(T).rotateZ(.35));
function dress(kit,G){
 const {mesh,lined,toon,flat,tube,ball}=kit,low=kit.low(),ram=new T.Group,eid=new T.Group,swing=[],rows=[];G.add(ram,eid);
 // حبال الفوانيس والأهلّة.
 [1,-6.5,-15.5,-24.5,-33].forEach((z,j)=>{const row=new T.Group;row.position.z=z;ram.add(row);rows.push(row);for(let i=1;i<6;i++){const u=i/6,x=mix(-6.2,6.2,u),y=5-Math.sin(u*PI)*.95,g=new T.Group;g.position.set(x,y,0);row.add(g);mesh(low.tube,toon('#6b4a2a'),g,0,-.14,0,.012,.28,.012);
  if(i%2){const f=fanous(kit,g,LAMPC[(i+j)%5],.92);f.position.y=-.78}else{const m=mesh(moonGeo(kit),flat('#ffe27a'),g,0,-.62,0,.34)}swing.push([g,x+z])}
  const l=[[],[],[],[],[]];for(let i=0;i<=16;i++){const u=i/16;l[i%5].push([mix(-6.2,6.2,u),5-Math.sin(u*PI)*.95-.18,z,.21,.44,.05])}l.forEach((q,i)=>{const o=kit.many(kit.geo('frjTri',()=>new T.ConeGeometry(1,1,4).rotateX(PI)),flat(PARTYC[i]),q,eid);o.frustumCulled=false})});
 // هلال كبير بالسما، وبوالين العيد عند البيوت.
 const moon=mesh(moonGeo(kit),flat('#fff0b0'),ram,11,25,-70,5.2);moon.rotation.z=.2;const halo=mesh(kit.geo('rmHalo',()=>new T.CircleGeometry(1,30)),flat('#ffe9a0',{transparent:true,opacity:.14,depthWrite:false}),ram,10.6,25,-71,8.6);halo.renderOrder=-1;
 HOUSES.forEach((h,i)=>{const s=Math.sign(h.x),g=new T.Group;g.position.set(h.x+s*.1,0,h.z+2.3);eid.add(g);for(let k=0;k<3;k++){const x=(k-1)*.42,y=2.5+(k%2)*.5;mesh(low.tube,flat('#fff'),g,x*.5,y/2,0,.012,y,.012).rotation.z=-x*.16;lined(ball,toon(PARTYC[(i+k)%5]),g,x,y+.2,0,.34,.42,.34,.03)}swing.push([g,i])});
 // مدفع الإفطار بآخر الشارع.
 const can=new T.Group;can.position.set(0,0,-37);G.add(can);lined(kit.slab(3.4,2.2,.5,.2,.08),toon('#c9a06a'),can,0,.5,0,1,1,1,.02);two(s=>{const w=lined(tube,toon('#7a4a2b'),can,s*.95,1.05,0,.72,.2,.72,.03);w.rotation.z=PI/2;const c=mesh(tube,toon('#ffd23f'),can,s*1.08,1.05,0,.2,.1,.2);c.rotation.z=PI/2});
 const gun=new T.Group;gun.position.set(0,1.35,0);gun.rotation.x=.75;can.add(gun);lined(tube,toon('#4a4f66'),gun,0,.75,0,.46,2.3,.46,.03);mesh(tube,toon('#d9a02e'),gun,0,1.8,0,.55,.2,.55);mesh(tube,toon('#d9a02e'),gun,0,.1,0,.53,.16,.53);mesh(tube,flat('#17131c'),gun,0,1.92,0,.33,.04,.33);const fuse=mesh(low.small,flat('#ffb02e'),gun,0,-.45,.2,.16);
 // الحبل اللي يوصل له الطفل يرتفع، عشان ما يغطي اللاعب والبيوت.
 return{ram,eid,can,gun,fuse,tick(t,dt,z){for(const [g,q] of swing)g.rotation.z=Math.sin(t*1.4+q)*.07;for(const r of rows){r.position.y+=((r.position.z>z?6.5:0)-r.position.y)*Math.min(1,dt*3.5);r.visible=r.position.y<6}}}
}
export function openRamadan(host,ctx){
 const P=ctx.party,mode=ctx.level|0,parts=P?[['r',Math.round(P.len/2)],['e',P.len-Math.round(P.len/2)]]:[[mode===2?'e':'r',75]],kit=makeKit(),top=topBar(host,ctx),slot=P?P.slot:0;
 const g=new Ramadan({parts,own:P?P.rand(20+slot):Math.random,x:P?(slot-1.5)*1.1:0});let wait=P?0:1.5,fin=-1;
 const game={g,hint:()=>g.hint(),get wait(){return wait},get fin(){return fin}},view=makeView(host,kit,{label:'رمضان والعيد',sky:'galaxy',fog:[50,130],fov:[58,48,44],state:()=>game});if(!view)return{stop(){}};
 const {scene,cam,hud}=view,{mesh,lined,toon,flat,geo,ball,small,cone,tube}=kit,V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),quad=geo('scQ',()=>new T.PlaneGeometry(1,1)),street=buildStreet(kit,scene),low=kit.low(),deco=dress(kit,scene);street.day.visible=false;
 const sky=scene.children.find(o=>o.renderOrder===-2).material.uniforms,sun=scene.children.find(o=>o.isDirectionalLight),fillL=scene.children.find(o=>o.isHemisphereLight),col=new T.Color,col2=new T.Color;let day=parts[0][0]==='e'?1:0,dusk=0;
 // الجو: من الغروب لليل، وبعده صباح العيد.
 const mood=(n,e)=>{const at=(o,f)=>o.set(f(MOOD[0])).lerp(col.set(f(MOOD[1])),n).lerp(col2.set(f(MOOD[2])),e),num=f=>mix(mix(f(MOOD[0]),f(MOOD[1]),n),f(MOOD[2]),e);['a','b','c'].forEach((k,i)=>at(sky[k].value,m=>m.sky[i]));scene.fog.color.copy(sky.c.value);at(sun.color,m=>m.sc);at(fillL.color,m=>m.fc);at(fillL.groundColor,m=>m.gc);sun.intensity=num(m=>m.sun);fillL.intensity=num(m=>m.fill);street.night.visible=e<.5;deco.ram.visible=e<.6;deco.eid.visible=e>.4};mood(0,day);
 /* ---------- الطاولات والبيوت ---------- */
 const tables=new T.Group;scene.add(tables);const plates=STANDS.map((s,i)=>{const o=new T.Group;o.position.set(s.x,0,s.z);tables.add(o);lined(low.tube,toon('#b5703a'),o,0,.3,0,.16,.6,.16,.02);lined(low.tube,toon(i%2?'#8a3f8f':'#2f8fb0'),o,0,.62,0,.62,.1,.62,.03);mesh(low.tube,toon('#fff6e0'),o,0,.675,0,.5,.02,.5);kit.shadow(o,1.5);const d=dish3(kit,o,s.k);d.position.y=.69;d.scale.setScalar(1.12);return d});
 const asks=HOUSES.map(h=>{const m=mesh(quad,bubble(kit,0),scene,h.x*.96,3.35,h.z+.3,1.9);m.renderOrder=4;m.visible=false;return m});
 const pool=Array.from({length:44},()=>{const m=mesh(quad,picOf(kit,'🍬'),scene,0,-9,0,.8);m.renderOrder=3;return m}),shades=Array.from({length:44},()=>kit.shadow(scene,.7)),coinM=art(kit,'coin',c=>{disc(c,64,64,48,48,INK);disc(c,64,64,42,42,'#f2a90a');disc(c,64,60,36,36,'#ffd23f');c.fillStyle='#fff6c4';c.beginPath();for(let i=0;i<10;i++){const a=i/10*TAU-PI/2,r=i%2?9:21;c.lineTo(64+Math.cos(a)*r,61+Math.sin(a)*r)}c.fill()}),noteM=art(kit,'gift',c=>giftArt(c));
 // القطو الحرامي: رفيق صغير بذيل.
 const cat=new T.Group;scene.add(cat);{const b=new T.Group;b.scale.setScalar(1.75);cat.add(b);makePet(T,kit,{pet:'#ff9f45',petk:'cat'},b);const t=mesh(low.pill||ball,toon('#e07f22'),b,0,.42,-.26,.05,.2,.05);t.rotation.x=-.5;two(s=>mesh(low.small,toon('#e07f22'),b,s*.13,.36,.12,.05,.02,.06));kit.shadow(cat,1.3)}const loot=mesh(quad,bubble(kit,0),cat,0,1.75,0,1);loot.renderOrder=5;cat.visible=false;
 // ناس العيد، والجد أكبر منهم وعليه غترة وبشت.
 const folk=Array.from({length:8},(_,i)=>{const o=new T.Group,b=new T.Group;scene.add(o);o.add(b);kit.slime(b,PEOPLE[i][0],PEOPLE[i][1],true);const e=mesh(quad,noteM,o,0,1.75,0,.95);e.renderOrder=3;kit.shadow(o,1.4);o.visible=false;return{o,b,e}}),elder=(()=>{const o=new T.Group,b=new T.Group;scene.add(o);o.add(b);kit.slime(b,'#ffe0b8','plain',true);b.scale.setScalar(1.5);const w=toon('#fffdf6');lined(low.ball,w,b,0,.74,-.06,.4,.24,.38,.02);mesh(low.ball,w,b,0,.5,-.3,.42,.42,.16);const h=mesh(new T.TorusGeometry(.33,.035,8,26).rotateX(PI/2),toon('#17131c'),b,0,.78,-.04);h.scale.z=.95;lined(low.ball,toon('#5a3a22'),b,0,.2,-.1,.6,.32,.5,.02);two(s=>mesh(low.pill||ball,toon('#ffd23f'),b,s*.3,.26,.38,.03,.2,.03));mesh(low.tube,toon('#8a5a34'),o,.95,.7,.35,.04,1.4,.04);const e=mesh(quad,noteM,o,0,2.4,0,1.4);e.renderOrder=3;kit.shadow(o,2.1);o.visible=false;return{o,b,e}})();
 const note=mesh(quad,noteM,scene,0,-9,0,1.25);note.renderOrder=4;const noteS=kit.shadow(scene,.9),balls=Array.from({length:3},()=>{const o=new T.Group;scene.add(o);const m=PARTYC.map(c=>{const m=lined(ball,toon(c),o,0,.62,0,.48,.56,.48,.035);return m});mesh(cone,toon('#fff'),o,0,.06,0,.08,.1,.08);kit.shadow(o,1);o.visible=false;return{o,m}});
 /* ---------- الشاشة ---------- */
 hud.classList.add('fr','hm','fb');hud.innerHTML='<div class="v3Say" aria-live="polite"></div><b class="fbTime" hidden></b>';
 const $=q=>hud.querySelector(q),say=$('.v3Say'),clock=$('.fbTime'),stick=makeStick(view);let sayT=0,told={},over=false,sent=-9,lastS='',cx=0,cz=0,idle=0,joy=0,shake=0,stopped=false,first=true,help=9,kick=0,fired=false,nope=[-1,0];
 const tell=(h,s=1.1)=>{say.innerHTML=h;say.classList.remove('on');void say.offsetWidth;say.classList.add('on');sayT=s},voice=(k,once)=>{if(once&&told[k])return;told[k]=1;ctx.say?.(k)};
 const floats=[],rise=(m0,x,y,z,s=.8)=>{const m=mesh(quad,typeof m0==='string'?picOf(kit,m0):m0,scene,x,y,z,s);m.renderOrder=5;floats.push({m,t:0,s,x,y,z})},boom=(x,y,z,n,c,o)=>view.burst(x,y,z,n,c,{up:6,spread:4,life:.9,size:.15,...o});
 // المدفع يطلق: دخان ونور، وكل البيوت تنور.
 const fire=()=>{if(fired)return;fired=true;ctx.sound('chase');ctx.tone(70);shake=.5;kick=1;boom(0,3.4,-39,40,['#fff','#ffd23f','#ff9f45'],{up:9,spread:7,size:.4,life:1.3});for(let i=0;i<5;i++)setTimeout(()=>{if(!stopped)boom(-5+i*2.5,9+i%2*2,-34,26,PARTYC,{up:3,spread:7,size:.22,life:1.2})},350+i*170);voice('rm-boom')};
 function on(k,a,b){
  const p=g.p;
  if(k==='part'){fired=false;if(a==='r'){voice('rm-r');tell('🌙',1.4)}else{voice('rm-e');tell('🎉',1.6);joy=1.2}}
  else if(k==='take'){ctx.sound('plop');ctx.tone(420+a*70);boom(p.x,1.5,p.z,6,[RIM[a],'#fff'],{up:3,spread:2})}
  else if(k==='knock')ctx.tone(260);
  else if(k==='wrong'){ctx.tone(180);nope=[a,.6]}
  else if(k==='give'){const h=HOUSES[a];ctx.sound(b.gift?'win':'bell');boom(h.x*.8,1.6,h.z,b.gift?40:20,['#ffd23f','#ff9ecb','#8fe3ff']);rise(b.gift?'🎁':'💛',h.x*.85,2.6,h.z,b.gift?1.4:1);if(b.gift){joy=.8;tell('🎁',1)}}
  else if(k==='sweet'){ctx.tone(560+g.n.sweet%8*55);boom(a.x,.7,a.z,4,['#fff','#ffd23f'],{up:3,spread:1.6})}
  else if(k==='cat'){ctx.tone(330);tell('🐈',1);voice('rm-cat',true)}
  else if(k==='snatch'){ctx.sound('catch');shake=.2;tell('🐈💨',1.2)}
  else if(k==='catch'){ctx.sound('win');joy=.8;boom(a.x,1,a.z,24,['#ff9f45','#ffd23f','#fff']);rise(bubble(kit,a.has),a.x,1.8,a.z,1.3)}
  else if(k==='gone')ctx.sound('plop');
  else if(k==='greet'){ctx.sound(a.big?'win':'bell');boom(a.x,1.6,a.z,a.big?44:20,PARTYC);rise('💛',a.x,2.2,a.z,a.big?1.5:1);if(a.big){joy=1;tell('👴🎁',1.2);voice('rm-elder',true)}}
  else if(k==='note'){ctx.tone(700);voice('rm-note',true)}
  else if(k==='fly'){ctx.sound('win');joy=.8;boom(a.x,1.2,a.z,30,['#ffd23f','#fff6c4','#ff4f8b']);rise(noteM,a.x,1.8,a.z,1.4)}
  else if(k==='pop'){ctx.sound('plop');boom(a.x,.8,a.z,16,[PARTYC[a.c],'#fff'])}
  else if(k==='hug'){ctx.sound('win');joy=1;boom((a.x+p.x)/2,1.8,(a.z+p.z)/2,36,PARTYC);rise('🤝',(a.x+p.x)/2,2.4,(a.z+p.z)/2,1.5)}
  else if(k==='boom'){if(P)fire()}
  else if(k==='end'){joy=9;if(P){ctx.sound('win');tell('🎉',2)}else fin=0}
 }
 /* ---------- الناس ---------- */
 const cast=(s,look,ring)=>{const o=new T.Group,b=new T.Group;scene.add(o);o.add(b);const f=kit.kid(look,b);if(ring){const r=mesh(geo('who',()=>new T.RingGeometry(.5,.66,30).rotateX(-PI/2)),flat(GLOW[s],{transparent:true,opacity:.9,depthWrite:false}),o,0,.05,0);r.renderOrder=1}kit.shadow(o,1.2);
  // الصحون فوق راسه.
  const load=new T.Group;load.position.set(0,1.62,0);b.add(load);const dish=[0,1,2,3].map(k=>{const d=dish3(kit,load,k);d.scale.setScalar(.95);d.visible=false;return d});
  const pet=new T.Group;if(!ring||s===slot){scene.add(pet);makePet(T,kit,look.pet?look:{...look,pet:'#4fe6d2'},pet);kit.shadow(pet,.8)}return{g:o,b,f,load,dish,pet,x:0,z:1.6,a:PI,v:0,px:-1,pz:2.4,pa:0}};
 const me=cast(slot,ctx.look,!!P),pals=new Map,arrow=lined(cone,flat('#ffd23f'),scene,0,-9,0,.32,.6,.32,.05);arrow.rotation.x=PI;
 const hear=()=>{g.peers=P.peers().map(p=>{const o=pals.get(p.slot)||pals.set(p.slot,cast(p.slot,p.look,true)).get(p.slot),d=p.mv&&Ramadan.read(p.mv.d);if(d)o.to=d;return{slot:p.slot,off:p.off,...(o.to||{x:(p.slot-1.5)*1.1,z:1.6,a:PI,tray:[]})}})};
 view.step=real=>{
  if((sayT-=real)<=0)say.classList.remove('on');joy=Math.max(0,joy-real);if(P)hear();if(P&&P.time()<0)return;if(wait>0){wait-=real;return}
  if(fin>=0){const was=fin;fin+=real;const r=parts[0][0]==='r';if(r&&was<.9&&fin>=.9)fire();if(!r&&was===0){ctx.sound('win');tell('🎉',2);for(let i=0;i<4;i++)setTimeout(()=>{if(!stopped)boom(g.p.x-3+i*2,4.5,g.p.z-3,30,PARTYC,{up:3,spread:6,size:.2})},i*220)}if(fin>(r?3:1.9)&&!over){over=true;ctx.done({score:g.score,won:true})}return}
  if(P&&P.time()>=P.len){if(!over){over=true;g.step(.001,{},on,P.len);P.score(g.score);P.done()}return}if(g.over)return;
  const r=game.auto?.(g)||stick.read();if(P)g.step(real,r,on,P.time());else for(let left=real;left>1e-4&&!g.over;left-=1/45)g.step(Math.min(left,1/45),r,on);
  idle=Math.hypot(r.x,r.z)>.1?0:idle+real;help-=real;nope[1]=Math.max(0,nope[1]-real);
  top.score(g.score);if(P){P.score(g.score);const d=g.pack(),now=P.time(),s=d.join();if(now-sent>(s===lastS?1:.16)){P.move(d);sent=now;lastS=s}}
  const left=Math.ceil(g.left()),k=g.now();if(!P||k==='r'){clock.hidden=false;const h=(k==='r'?'🌙 ':'⏱ ')+left;if(clock.textContent!==h)clock.textContent=h;clock.classList.toggle('hurry',left<=8)}else clock.hidden=true
 };
 function pose(q,s,dt,t,self){
  if(self){q.x=s.x;q.z=s.z;q.a=s.a;q.v=s.v}else{const e=1-Math.exp(-dt*9),lx=q.x,lz=q.z;q.x+=(s.x-lx)*e;q.z+=(s.z-lz)*e;q.v+=(Math.hypot(q.x-lx,q.z-lz)/Math.max(dt,.004)-q.v)*Math.min(1,dt*10);q.a+=Math.atan2(Math.sin(s.a-q.a),Math.cos(s.a-q.a))*e}
  const run=Math.min(1,q.v/4),tray=(self?g.tray:s.tray)||[],happy=self&&joy>0&&run<.2&&!tray.length;q.g.position.set(q.x,run>.1?Math.abs(Math.sin(t*11))*.07:happy?Math.abs(Math.sin(t*8))*.35:0,q.z);q.g.rotation.y=happy?0:q.a;
  q.dish.forEach((d,k)=>{const i=tray.indexOf(k);d.visible=i>=0;if(i>=0)d.position.y+=(i*.3-d.position.y)*Math.min(1,dt*14)});q.load.rotation.z=Math.sin(t*7)*.05*run;
  if(happy)kit.cheer(q.f,1,t,0);else{kit.cheer(q.f,0,0,0);kit.stride(q.f,t,run);if(tray.length)q.f.arms.forEach((a,i)=>{a.rotation.x=-2.9;a.rotation.z=(i?1:-1)*.12})}q.f.tick(t,run);
  if(q.pet.parent){const tx=q.x-Math.sin(q.a)*.7-.75*(q.x>0?1:-1),tz=q.z-Math.cos(q.a)*.7+.3,d=Math.hypot(tx-q.px,tz-q.pz),e=1-Math.exp(-dt*5);if(d>.1){q.pa=Math.atan2(tx-q.px,tz-q.pz);q.px+=(tx-q.px)*e;q.pz+=(tz-q.pz)*e}q.pet.position.set(q.px,d>.15?Math.abs(Math.sin(t*10))*.16:0,q.pz);q.pet.rotation.y=q.pa}
 }
 const face=(m,q)=>{if(q){m.quaternion.copy(q.getWorldQuaternion(new T.Quaternion)).invert().multiply(cam.quaternion)}else m.quaternion.copy(cam.quaternion)};
 const lead0=()=>P?-P.time():wait;
 view.draw=(dt,t)=>{
  const p=g.p,part=g.now(),R=part==='r';{const e=R?0:1,n=R?(fin>=0?1:g.part01()):1,b=1-Math.exp(-dt*1.8);if(first){dusk=n;mood(dusk,day=e)}else if(Math.abs(day-e)>.002||Math.abs(dusk-n)>.002){day+=(e-day)*b;dusk+=(n-dusk)*b;mood(dusk,day)}}deco.tick(t,dt,fin>=0&&R?-99:lead0()>0?9:p.z-3.2);street.strings.forEach(o=>o.visible=fin<.35);street.homes[0].pool.material.opacity=.25+.55*dusk;
  kick=Math.max(0,kick-dt*1.6);deco.gun.position.z=kick*.7;deco.fuse.scale.setScalar(fin>=0&&!fired?.16+Math.abs(Math.sin(t*20))*.22:.001);
  pose(me,p,dt,t,true);const seen=new Set;g.peers.forEach(s=>{const q=pals.get(s.slot);seen.add(s.slot);q.g.visible=!s.off;pose(q,s,dt,t,false)});for(const [s,q] of pals)if(!seen.has(s))q.g.visible=false;
  tables.visible=R;plates.forEach((d,i)=>{const s=g.stand[i];d.visible=!s;d.rotation.y=t*.6;d.position.y=.69+Math.abs(Math.sin(t*2.4+i))*.05});
  street.homes.forEach((q,i)=>{const h=g.house[i],ask=R&&h.want>=0&&fin<0,lit=h.lit||fired||!R;q.k+=((h.open>0?1:0)-q.k)*(1-Math.exp(-dt*9));q.door.rotation.y=-q.k*1.75;q.on.visible=lit;q.off.visible=!lit;q.lamp.scale.setScalar(lit?1.25:1);q.ring.visible=q.fill.visible=ask;q.pool.visible=lit&&day<.5;const have=ask&&g.tray.includes(h.want);if(ask){q.ring.scale.setScalar(1+Math.sin(t*5)*.06);q.fill.scale.setScalar(have&&g.knock.i===i?clamp(g.knock.t/KNOCK,.05,1):have?.6+Math.sin(t*6)*.12:.001)}
   const a=asks[i];a.visible=ask;if(ask){a.material=bubble(kit,h.want);a.position.y=3.35+Math.sin(t*2.6+i)*.08;{const m=Math.min(1,cam.position.distanceTo(a.position)/13.5);a.scale.setScalar((have?2.15+Math.sin(t*7)*.14:1.9)*m*m)}face(a);if(nope[0]===i&&nope[1]>0)a.position.x=HOUSES[i].x*.96+Math.sin(t*46)*.14;else a.position.x=HOUSES[i].x*.96}
   q.who.visible=q.k>.06&&R;if(q.who.visible){q.who.position.z=-.9+q.k*1.25;q.who.position.y=Math.abs(Math.sin(t*7))*.14*q.k;q.who.rotation.y=Math.sin(t*3)*.15}});
  for(let i=0;i<44;i++){const s=g.sweets[i],m=pool[i],h=shades[i];m.visible=h.visible=!!s&&s.t>0;if(!m.visible)continue;const u=clamp(s.t/.5,0,1),x=mix(s.x0*(s.coin?1:.98),s.x,u),z=mix(s.z0,s.z,u),end=s.t>LIFE-1.6?.55+Math.abs(Math.sin(t*9))*.45:1;m.material=s.coin?coinM:picOf(kit,SWEET[s.k]);m.position.set(x,.55+Math.sin(u*PI)*1.9+(u>=1?Math.abs(Math.sin(t*3+s.id))*.16:0),z);m.scale.setScalar((s.coin?.72:.86)*end);face(m);h.position.set(x,.03,z)}
  const c=g.cat;cat.visible=!!c;if(c){cat.position.set(c.x,Math.abs(Math.sin(t*13))*.24,c.z);cat.rotation.y=c.a;loot.visible=c.has>=0;if(loot.visible){loot.material=bubble(kit,c.has);face(loot,cat)}}
  for(const q of folk)q.o.visible=false;elder.o.visible=false;for(const f of g.folk){const q=f.big?elder:folk[f.who],hi=f.hi>0;q.o.visible=true;const up=hi?Math.abs(Math.sin(t*10))*.5:Math.abs(Math.sin(t*5+f.id))*.1;q.o.position.set(f.x,0,f.z);q.o.rotation.y=f.a;q.b.position.y=up;const z=hi&&f.hi<.35?f.hi/.35:Math.min(1,.2+f.t*2+(f.to?1:0));q.o.scale.setScalar(Math.max(.02,z));q.e.visible=!hi;if(!hi){q.e.position.y=(f.big?2.5:1.75)+Math.sin(t*4+f.id)*.08;face(q.e,q.o)}}
  const w=g.note;note.visible=noteS.visible=!!w;if(w){note.position.set(w.x,1.15+Math.sin(t*5)*.25,w.z);face(note);note.rotateZ(Math.sin(t*6)*.3);noteS.position.set(w.x,.03,w.z)}
  balls.forEach((q,i)=>{const b=g.balls[i];q.o.visible=!!b&&!R;if(b){q.o.position.set(b.x+Math.sin(t*.8+b.id)*.15,Math.abs(Math.sin(t*2+b.id))*.12,b.z);q.o.scale.setScalar(Math.min(1,.05+b.t*2));q.m.forEach((m,k)=>m.visible=k===b.c)}});
  const h=!g.over&&(help>0||idle>4)?g.hint():null;arrow.visible=!!h&&h.k!=='coin';if(arrow.visible){arrow.position.set(h.x,(h.k==='door'?1.9:h.k==='folk'?3:h.k==='dish'?1.9:2.6)+Math.sin(t*5)*.18,h.z);arrow.rotation.y=t*2}
  for(let i=floats.length-1;i>=0;i--){const f=floats[i];f.t+=dt;f.m.position.set(f.x,f.y+f.t*1.4,f.z);f.m.scale.setScalar(f.s*Math.min(1,f.t*7)*Math.min(1,(1.2-f.t)*4));face(f.m);if(f.t>1.18){f.m.removeFromParent();floats.splice(i,1)}}
  // الكاميرا تبدا من الهلال وتنزل للطفل، وبالنهاية تروح للمدفع.
  const tall=view.wide<.8,up=tall?9.6:view.wide<1.2?9:7.4,back=tall?8:view.wide<1.2?8:7.6,ahead=tall?2.7:2.6,k=first?1:1-Math.exp(-dt*5);first=false;cx+=(p.x*(tall?.62:.42)-cx)*k;cz+=(p.z-cz)*k;shake=Math.max(0,shake-dt);const j=ctx.reduce?0:shake*.4,lead=P?-P.time():wait,i=ctx.reduce?0:clamp(lead/1.2,0,1),e=i*i*(3-2*i),q=clamp(fin/.8,0,1)*(parts[0][0]==='r'?1:0),f=q*q*(3-2*q);
  cam.position.set(mix(mix(cx+Math.sin(t*60)*j,0,e),Math.sin(t*60)*j,f),mix(mix(up,5.2,e),4.4,f),mix(cz+back+e*2,-26+(tall?2.5:0),f));cam.lookAt(mix(mix(cx,3,e),0,f),mix(mix(0,11,e),4,f),mix(mix(cz-ahead,-50,e),-37,f));cam.updateMatrixWorld()
 };
 view.go();
 return{game,view,boost(){help=6},stop(){stopped=true;stick.stop();view.stop()}}
}
