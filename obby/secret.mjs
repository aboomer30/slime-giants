// بيت الأسرار: غرف مقفولة وألغاز بالصور. الرسم واللمس بس، والقواعد بـplay/secret.mjs.
import {T,makeKit,makeView,makeStick} from './kit.mjs';
import {makePet} from './kid.mjs';
import {WALLART,FLOORART,picOf} from './homeart.mjs';
import {Secret,MAP,W,D,GAP,HOLD,SURE,PTS,SHADES} from '../play/secret.mjs';
import {hud as topBar,seeded} from '../play/arcade.mjs';
import {stars as starsAt} from '../play/stages.mjs';
import {word,rr,dot} from '../play/art.mjs';
const PI=Math.PI,TAU=PI*2,H=3.1,DH=2.25,INK='#24103c',clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),two=f=>[-1,1].map(f),mix=(a,b,k)=>a+(b-a)*k;
const COL=['#ff5d73','#3fa9ff','#ffd23f','#5fe08a','#a678ff','#ff9f45'],GLOW=['#ffd23f','#5ef0bf','#ff9ecb','#8fe3ff'],PARTY=['#ffd23f','#ff9ecb','#5ef0bf','#8fe3ff','#ffffff'],NOTES=[523,587,659,698,784,880],SILLY=['🐭','🧦','🍌','🦆','🪶','🥕','🐌','💨'];
// [الجدار، الأرض، لون الإطار]: كل خمس مراحل بيت بشكل ثاني.
const LOOKS=[[0,2,'#ff7fbe'],[4,1,'#ff9f45'],[5,0,'#2fb98a'],[1,3,'#3f9ff0'],[3,3,'#7b6bff'],[3,0,'#ffb52e']],PRIZE=['🧸','🍭','📚','🦋','🚀','👑'];
const SAY={key:'sc-key',hold:'sc-hold',pics:'sc-pics',tune:'sc-tune',path:'sc-path',sort:'sc-sort',shade:'sc-shade',count:'sc-count'};
/* ---------- الأشياء اللي ينخش تحتها المفتاح ---------- */
function thing(kit,k,c,to){
 const {lined,mesh,toon,flat,slab,puck,ball,small,tube,cone}=kit,g=new T.Group,lid=new T.Group,m=toon(COL[c]),pale=toon('#fff3dc');to.add(g);
 if(k===0){lined(slab(1,1,.8,.08,.05),m,g,0,.8,0);two(s=>mesh(slab(.14,1.04,.7,.03,.01),pale,g,s*.3,.75,0));g.add(lid);lined(slab(1.08,1.08,.16,.08,.05),m,lid,0,.96,0)}
 if(k===1){lined(tube,m,g,0,.48,0,.5,.96,.5);for(const y of [.22,.74])mesh(tube,toon('#5a6a86'),g,0,y,0,.53,.1,.53);g.add(lid);lined(puck(.54,.14),pale,lid,0,1.08,0)}
 if(k===2){lined(ball,m,g,0,.5,0,.56,.52,.56);mesh(tube,pale,g,0,.98,0,.36,.14,.36);g.add(lid);lined(puck(.42,.16),pale,lid,0,1.18,0);lined(ball,m,lid,0,1.26,0,.12)}
 if(k===3){lined(tube,toon('#b9753f'),g,0,.26,0,.42,.52,.42);g.add(lid);for(const [x,y,z,r] of [[-.24,.8,0,.32],[.24,.8,.05,.32],[0,1.02,-.05,.36],[0,.8,.24,.3]])lined(ball,toon('#4fce7a'),lid,x,y,z,r,r,r);for(let i=0;i<7;i++){const a=i/7*TAU;mesh(small,flat(COL[c]),lid,Math.cos(a)*.42,.86+(i%3)*.17,Math.sin(a)*.4,.11)}}
 if(k===4){lined(slab(.94,.94,.72,.08,.05),m,g,0,.72,0);mesh(slab(.2,.98,.7,.03,.01),pale,g,0,.7,0);g.add(lid);lined(slab(1.02,1.02,.18,.08,.05),m,lid,0,.88,0);mesh(slab(.2,1.05,.2,.03,.01),pale,lid,0,.9,0);two(s=>{const r=lined(ball,pale,lid,s*.2,1.02,0,.2,.13,.12,.02);r.rotation.z=s*.5})}
 if(k===5){const e=toon('#ff9ecb');lined(puck(.5,.2),e,g,0,.2,0);two(s=>lined(tube,pale,g,s*.3,.36,.2,.05,.4,.05,.02));g.add(lid);lined(ball,m,lid,0,.72,0,.46,.54,.46);for(let i=0;i<6;i++){const a=i/6*TAU;mesh(small,pale,lid,Math.cos(a)*.4,.6+(i%2)*.3,Math.sin(a)*.4,.1)}}
 if(k===6){g.add(lid);mesh(cone,kit.ink,lid,0,.68,0,.72,1.44,.72);mesh(cone,m,lid,0,.68,0,.67,1.36,.67);mesh(ball,flat(INK),lid,0,.3,.45,.2,.3,.16);lined(ball,pale,lid,0,1.42,0,.11);for(let i=0;i<5;i++)mesh(small,pale,lid,Math.cos(i*1.26+.6)*.43,.5,Math.sin(i*1.26+.6)*.43,.09)}
 if(k===7){lined(slab(1.06,.74,.5,.07,.04),m,g,0,.5,0);mesh(slab(1.1,.16,.5,.03,.01),pale,g,0,.48,.24);g.add(lid);const l=lined(tube,m,lid,0,.5,0,.37,1.04,.37);l.rotation.z=PI/2;mesh(kit.star,toon('#ffd23f'),g,0,.42,.42,.16)}
 kit.shadow(g,1.5);return{g,lid}
}
/* ---------- اللي ينعد ---------- */
function toy(kit,k,to){
 const {lined,mesh,toon,flat,ball,small,tube,cone}=kit,g=new T.Group;to.add(g);
 if(k<3){const c=['#ff5d73','#3fa9ff','#5fe08a'][k];lined(ball,toon(c),g,0,.27,0,.34,.29,.32,.03);two(s=>{mesh(small,flat('#fff'),g,s*.12,.34,.25,.08,.1,.05);mesh(small,flat(INK),g,s*.12,.34,.295,.04,.06,.03)})}
 if(k===3)lined(kit.star,toon('#ffd23f'),g,0,.4,0,.34,.34,.34,.04).rotation.x=-.35;
 if(k===4){lined(tube,toon('#fff3dc'),g,0,.17,0,.13,.34,.13,.03);lined(ball,toon('#a678ff'),g,0,.42,0,.34,.24,.34,.03);for(let i=0;i<5;i++)mesh(small,flat('#fff'),g,Math.cos(i*1.26)*.21,.55,Math.sin(i*1.26)*.21,.065)}
 if(k===5){const q=lined(cone,toon('#ff9f45'),g,0,.3,0,.18,.6,.18,.03);q.rotation.x=PI;two(s=>mesh(small,toon('#3fae5a'),g,s*.09,.7,0,.08,.17,.06))}
 kit.shadow(g,.8);return g
}
const goldKey=(kit,to)=>{const g=new T.Group,m=kit.toon('#ffd23f',{emissive:'#7a5200'});to.add(g);kit.lined(kit.geo('keyR',()=>new T.TorusGeometry(.2,.075,8,20)),m,g,0,.3,0,1,1,1,.12);kit.lined(kit.tube,m,g,0,-.1,0,.065,.5,.065,.02);for(const y of [-.2,-.32])kit.lined(kit.slab(.2,.1,.09,.02,.01),m,g,.12,y,0,1,1,1,.02);return g};

export function openSecret(host,ctx){
 const Q=ctx.goal,P=ctx.party,kit=makeKit(),order=P?[P.slot,...P.peers().map(p=>p.slot)].sort((a,b)=>a-b):[0],top=topBar(host,ctx),list=P?null:MAP[(Q?Q.l:ctx.level||1)-1],salt=P?0:Math.floor(Math.random()*1e6),g=new Secret({list,rng:P?i=>P.rand(i+1):i=>seeded((salt+i*7919)>>>0),party:P?{slot:P.slot,order}:null}),style=P?Math.floor(P.rand(0)()*6):Math.floor(((Q?.l||1)-1)/5);
 const latin=!!ctx.latin,ar=n=>latin?String(n):String(n).replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]);
 const game={g,get rooms(){return rooms.size},get card(){return card.className},peek:0,hint:()=>g.hint(),route:(a,b)=>g.route(a,b),dark:()=>dim};
 const view=makeView(host,kit,{label:'بيت الأسرار',sky:'galaxy',fog:[46,120],fov:[58,46,42],state:()=>game});if(!view)return{stop(){}};
 const {scene,cam,hud,box}=view;{const u=scene.children.find(o=>o.renderOrder===-2)?.material.uniforms;if(u)for(const [k,c] of [['a','#0d0833'],['b','#24135c'],['c','#33207a']])u[k].value.set(c);scene.fog.color.set('#33207a')}
 const {mesh,lined,toon,flat,geo,ball,small,tube,slab,puck,paint}=kit,V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),quad=geo('scQ',()=>new T.PlaneGeometry(1,1)),floorQ=geo('scF',()=>new T.PlaneGeometry(1,1).rotateX(-PI/2));
 const [wi,fi,trimC]=LOOKS[style],trim=toon(trimC),white=toon('#fffaf2'),tex=(k,i)=>geo('scM'+k+i,()=>new T.MeshToonMaterial({gradientMap:kit.steps,map:paint('sc'+k+i,128,128,(k==='w'?WALLART:FLOORART)[i])})),wall=tex('w',wi),floor=tex('f',fi),water=tex('f',5);
 const face=(to,w,h,m,x,y,z,ry=0,rx=0)=>{const q=new T.PlaneGeometry(w,h),u=q.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*w/2,u.getY(i)*h/2);const o=mesh(q,m,to,x,y,z);o.rotation.set(rx,ry,0,'YXZ');return o},brick=(to,w,h,d,m,x,y,z,l=.03)=>lined(slab(w,d,h,.05,.03),m,to,x,y+h,z,1,1,1,l);
 const label=(k,f)=>geo('scL'+k,()=>new T.MeshBasicMaterial({transparent:true,depthWrite:false,map:paint('scL'+k,128,128,c=>f(c))})),digit=n=>label('n'+ar(n),c=>word(c,ar(n),64,70,n>9?78:96,INK)),shade=e=>label('s'+e,c=>{c.font='98px sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(e,64,72);c.globalCompositeOperation='source-in';c.fillStyle='#2b1650';c.fillRect(0,0,128,128)});
 /* ---------- صورة مجسم بمربع: للوحة ---------- */
 const shots=new Map,small3=new T.Scene,eye=new T.PerspectiveCamera(30,1,.1,60);small3.add(new T.HemisphereLight('#ffffff','#b48bff',1.6));{const s=new T.DirectionalLight('#fff4dd',1.6);s.position.set(4,9,8);small3.add(s)}
 function shot(key,make){
  if(shots.has(key))return shots.get(key);const o=new T.Group;make(o);small3.add(o);small3.background=new T.Color('#fff3dc');o.traverse(q=>{if(q.material?.map===kit.blob)q.visible=false});const b=new T.Box3().setFromObject(o),c=b.getCenter(V()),r=b.getSize(V()).length()/2;eye.position.set(c.x+r*1.1,c.y+r*1.5,c.z+r*3.4);eye.lookAt(c);
  const cv=view.cv,n=Math.min(cv.width,cv.height,220),px=view.gl.getPixelRatio(),out=document.createElement('canvas');out.width=out.height=110;view.gl.setViewport(0,0,n/px,n/px);view.gl.render(small3,eye);out.getContext('2d').drawImage(cv,0,cv.height-n,n,n,0,0,110,110);view.gl.setViewport(0,0,cv.width/px,cv.height/px);kit.drop(o);shots.set(key,out);return out
 }
 /* ---------- الشاشة ---------- */
 hud.classList.add('fr','hm','sc');hud.innerHTML='<div class="scDark"></div><div class="v3Say" aria-live="polite"></div><button class="scCard" aria-label="اسمع اللغز"><canvas width="380" height="190"></canvas></button><button class="scPet" hidden aria-label="رفيقي يوقف على الزر">🐾</button><div class="frDo"><button class="hmDo" hidden aria-label="افتح"></button></div>';
 const $=q=>hud.querySelector(q),say=$('.v3Say'),card=$('.scCard'),art=card.firstChild,doB=$('.hmDo'),petB=$('.scPet'),night=$('.scDark'),stick=makeStick(view);
 let sayT=0,told={},bigT=0,drawn='',dim=0,over=false,sent=-9,last='',first=true,cx=0,cz=0,helpT=0,shakeT=0,joy=0,flash=null,opened=false,timer=0;
 const tell=(h,s=1.2)=>{say.innerHTML=h;say.classList.remove('on');void say.offsetWidth;say.classList.add('on');sayT=s},voice=(k,once)=>{if(once&&told[k])return;told[k]=1;ctx.say?.(k)};
 const floats=[],rise=(e,x,y,z,s=.7)=>{const m=mesh(quad,picOf(kit,e),scene,x,y,z,s);m.renderOrder=4;floats.push({m,t:0,s,x,y,z})},boom=(x,y,z,n=24,c=PARTY)=>view.burst(x,y,z,n,c,{up:6,spread:4,life:1,size:.15});
 const line=o=>o.k==='hold'?P&&!g.solo?'sc-pals':o.crate?'sc-two':SAY.hold:o.k==='key'&&o.clue?'sc-look':o.memo&&o.k==='tune'?'sc-see':SAY[o.k];
 const show=o=>{game.peek=o.memo?o.k==='tune'?0:3.6:1.9;bigT=game.peek;if(o.memo&&o.k==='tune')replay(.7);drawn=''};
 // اللوحة: وش المطلوب، بالصورة.
 function clue(o){
  const c=art.getContext('2d'),w=380,h=190,hide=o?.memo&&game.peek<=0,key=o?[g.at,g.mask,hide,o.k==='pics'?'':g.asked].join():'end';if(key===drawn)return;drawn=key;
  c.fillStyle=INK;c.fillRect(0,0,w,h);c.fillStyle='#fff9ec';rr(c,7,7,w-14,h-14,26);c.fill();const pic=(e,x,y,z)=>word(c,e,x,y+z*.05,z),arrow=(x,y,z=26)=>{c.fillStyle='#a678ff';c.beginPath();c.moveTo(x-z,y);c.lineTo(x+z*.4,y-z);c.lineTo(x+z*.4,y+z);c.fill()},tick=(x,y,z=22)=>{c.fillStyle='#1fae68';dot(c,x,y,z);c.strokeStyle='#fff';c.lineWidth=z*.28;c.lineCap='round';c.beginPath();c.moveTo(x-z*.45,y);c.lineTo(x-z*.1,y+z*.38);c.lineTo(x+z*.5,y-z*.35);c.stroke()};
  if(!o)pic('🎁',w/2,h/2,120);
  else if(hide)pic('👀',w/2,h/2,110);
  else if(o.k==='key'){
   if(!o.clue){pic('🔍',w*.7,h/2,96);pic('🔑',w*.3,h/2,96)}
   else{const l=o.things.filter(q=>q.key>=0).sort((a,b)=>a.key-b.key),z=Math.min(132,(w-120)/l.length);pic('🔑',w-54,h/2,66);l.forEach((q,i)=>{const x=w-100-z*(i+.5)-8;c.globalAlpha=g.has(q.key)?.35:1;c.drawImage(shot('k'+q.k+q.c,to=>thing(kit,q.k,q.c,to)),x-z/2,h/2-z/2,z,z);c.globalAlpha=1;if(g.has(q.key))tick(x,h/2)})}
  }
  else if(o.k==='hold'){
   const j=g.asked,G=o.gates[j],need=g.need(G),who=P&&!g.solo?['🧍','🧍']:['🐾','📦'];for(let i=0;i<need;i++){const x=w-(need>1?52+i*88:78),z=need>1?40:52;c.fillStyle='#24103c40';dot(c,x,h/2+8,z,z);c.fillStyle=COL[G.c];dot(c,x,h/2,z,z);pic(who[i],x,h/2-2,z*1.15)}
   arrow(w*.47,h/2,24);c.fillStyle=COL[G.c];for(let i=0;i<4;i++){rr(c,28+i*26,h/2-46+(i%2)*4,15,92,7);c.fill()}rr(c,20,h/2-16,112,13,6);c.fill();pic('⬇️',76,h/2+4,46)
  }
  else if(o.k==='pics'){const n=o.pillars.length,z=Math.min(92,(w-36)/n);o.pillars.forEach((q,i)=>{const x=w/2+(i-(n-1)/2)*z;c.fillStyle='#d9c8ff';rr(c,x-z/2+4,h/2-z/2+4,z-8,z-8,14);c.fill();pic(o.faces[q.want],x,h/2,z*.68)})}
  else if(o.k==='tune'){const n=o.seq.length,z=Math.min(78,(w-30)/n);o.seq.forEach((q,i)=>{const x=w-15-(w-30-n*z)/2-z*(i+.5),done=i<g.asked,now=i===g.asked;c.globalAlpha=done?.35:1;if(now){c.fillStyle=INK;dot(c,x,h/2,z*.5,z*.5)}c.fillStyle=COL[o.pads[q].c];dot(c,x,h/2,z*.43,z*.43);word(c,ar(i+1),x,h/2+z*.04,z*.5,INK);c.globalAlpha=1})}
  else if(o.k==='path'){const G=o.g,z=Math.min((h-34)/G.rows,46),x0=w/2-G.cols*z/2,y0=h/2+G.rows*z/2;for(let q=0;q<G.rows;q++)for(let k=0;k<G.cols;k++){const ok=o.safe.has(k+q*G.cols);c.fillStyle=ok?'#36d67f':'#8ed8f5';rr(c,x0+k*z+1.5,y0-(q+1)*z+1.5,z-3,z-3,7);c.fill()}pic('🐾',x0+(o.way[0][0]+.5)*z,y0-z/2,z*.66);pic('⭐',x0+(o.way.at(-1)[0]+.5)*z,y0-(G.rows-.5)*z,z*.7)}
  else if(o.k==='sort'||o.k==='shade'){const n=o.goals.length,z=Math.min(88,(w-30)/n);o.goals.forEach((q,i)=>{const x=w/2+(i-(n-1)/2)*z,on=g.has(i);if(o.shade){c.drawImage(shade(SHADES[q.id]).map.image,x-z*.38,h*.68-z*.38,z*.76,z*.76);pic(SHADES[q.id],x,h*.27,z*.62)}else{c.fillStyle=COL[q.id];c.beginPath();c.ellipse(x,h*.66,z*.4,z*.3,0,0,PI);c.fill();rr(c,x-z*.44,h*.64-5,z*.88,11,5);c.fill();dot(c,x,h*.27,z*.24,z*.24)}if(on)tick(x,h*.68,z*.26);else{c.fillStyle='#a678ff';c.beginPath();c.moveTo(x-8,h*.44);c.lineTo(x+8,h*.44);c.lineTo(x,h*.52);c.fill()}})}
  else if(o.k==='count'){const q=o.asks[g.asked];c.drawImage(shot('t'+q.k,to=>toy(kit,q.k,to)),w*.53,h/2-68,136,136);word(c,'×',w*.45,h/2+4,60,'#6a35c9');c.fillStyle='#efe6ff';rr(c,w*.1,h/2-52,104,104,20);c.fill();word(c,latin?'?':'؟',w*.1+52,h/2+6,78,'#a678ff')}
 }
 card.onclick=e=>{e.stopPropagation();const o=g.now;if(!o||g.over)return;show(o);voice(line(o));ctx.sound('tick')};
 // يعيد الترتيب: كل لون ينور ويدق.
 const replay=(wait=.2)=>{const o=g.now;if(o?.k==='tune')flash={o,t:-wait,n:-1}};
 /* ---------- الغرف ---------- */
 const rooms=new Map,sway=[];
 const FIT={
  key(o,R){
   const l=o.things.map((q,i)=>{const a=thing(kit,q.k,q.c,R);a.g.position.set(q.x,0,-q.v);a.g.rotation.y=Math.abs(q.x)>3?-Math.sign(q.x)*.45:0;return{...a,q,i,open:0,shake:0,t:9}}),keys=l.filter(a=>a.q.key>=0).map(a=>{const k=goldKey(kit,R);k.visible=false;return{a,k,t:0}});
   return{things:l,tick(dt,t,live){
    for(const a of l){const on=o.open.has(a.i)||a.q.key>=0&&g.has(a.q.key,o.i);a.open+=((on?1:0)-a.open)*(1-Math.exp(-dt*11));a.shake=Math.max(0,a.shake-dt);a.lid.position.y=a.open*.55;a.lid.rotation.z=a.open*.95;a.lid.position.x=-a.open*.35;const hint=live&&!on&&a.q.key>=0&&(o.lv<2||helpT>0)&&t%2.6<.6;a.g.rotation.z=hint?Math.sin(t*36)*.07:a.shake?Math.sin(t*40)*a.shake*.2:0}
    for(const q of keys){const on=g.has(q.a.q.key,o.i);q.k.visible=on&&q.t<1.5;if(!on)continue;q.t+=dt;const k=clamp((q.t-.55)/.8,0,1),e=k*k*(3-2*k),x=q.a.q.x,z=-q.a.q.v;q.k.position.set(mix(x,0,e),mix(1+Math.min(1,q.t*3)*.8,2,e)+Math.sin(e*PI)*.9,mix(z,-D+.4,e));q.k.rotation.y=q.t*6*(1-e)}
   }}
  },
  hold(o,R){
   const gates=o.gates.map((G,i)=>{const m=toon(COL[G.c]),f=new T.Group;f.position.z=-G.v;R.add(f);two(s=>{const w=W/2-GAP/2;brick(f,w,.95,.24,trim,s*(W/2+GAP/2)/2,0,0);for(let k=0;k<3;k++)lined(ball,m,f,s*(GAP/2+.25+k*1.4),1.05,0,.16)});const bars=new T.Group;f.add(bars);for(let k=0;k<5;k++)lined(kit.pill,m,bars,(k-2)*.36,.62,0,.11,.42,.11,.025);for(const y of [.4,.92])mesh(slab(GAP,.09,.12,.03,.01),m,bars,0,y,0);return{bars,k:0}});
   const plates=o.plates.map(q=>{const s=new T.Group;s.position.set(q.x,0,-q.v);R.add(s);lined(puck(.74,.12),toon('#5a4a80'),s,0,.12,0);const b=lined(puck(.6,.2),toon(COL[q.c]),s,0,.28,0);const e=mesh(floorQ,picOf(kit,'🐾'),b,0,.012,0,.72);e.renderOrder=1;return{b,k:0}});
   const stars=o.levers.map(q=>{const s=new T.Group;s.position.set(q.x,0,-q.v);R.add(s);lined(puck(.8,.1),toon('#5a4a80'),s,0,.1,0);const b=lined(puck(.66,.16),toon('#5ef0bf'),s,0,.24,0),e=lined(kit.star,toon('#ffd23f',{emissive:'#a06a00'}),s,0,1.05,0,.42,.42,.42,.06);return{b,e,s}});
   const box=o.crate?new T.Group:null;if(box){scene.add(box);lined(slab(.86,.86,.8,.1,.06),toon('#d79a5c'),box,0,.8,0);for(const s of [-1,1])mesh(slab(.12,.9,.76,.02,.01),toon('#8a4b22'),box,s*.27,.78,0);mesh(kit.star,toon('#ffd23f'),box,0,.42,.44,.2)}
   return{box,plates,tick(dt,t,live){
    gates.forEach((q,i)=>{const on=g.opened(i,o.i);q.k+=((on?1:0)-q.k)*(1-Math.exp(-dt*9));q.bars.position.y=-q.k*1.22;q.bars.visible=q.k<.97});
    plates.forEach((q,i)=>{const on=live&&g.on(o.plates[i],o.i);if(live&&on!==!!q.on){q.on=on;ctx.tone(on?o.plates[i].g<0?170:620:380);if(on&&o.plates[i].g<0)tell('🤔',.7)}q.k+=((on?1:0)-q.k)*(1-Math.exp(-dt*16));q.b.position.y=.28-q.k*.13});
    stars.forEach((q,i)=>{const on=g.has(i,o.i);q.e.visible=!on;q.e.rotation.y=t*2.4;q.e.position.y=.95+Math.sin(t*3+i)*.1;q.b.position.y=on?.12:.24});
    if(box){const c=g.crate;box.visible=live&&!!c;if(live&&c){if(c.held){box.position.set(me.g.position.x,1.72,me.g.position.z);box.rotation.y=g.p.a}else{const y=box.position.y;box.position.set(c.x,Math.max(c.on>=0?.26:0,y-dt*7),c.z);box.rotation.y=0}}else if(!live&&o.i<g.at)box.visible=false}
   },drop(){if(box)kit.drop(box)}}
  },
  pics(o,R){
   const l=o.pillars.map(q=>{const s=new T.Group;s.position.set(q.x,0,-q.v);R.add(s);lined(slab(.92,.92,.5,.08,.05),trim,s,0,.5,0);const cube=new T.Group;cube.position.y=1.02;s.add(cube);lined(slab(.98,.98,.98,.14,.08),toon('#fff3dc'),cube,0,.49,0);const f=new T.Group;cube.add(f);const a=mesh(quad,picOf(kit,o.faces[q.now]),f,0,0,.505,.78),b=mesh(floorQ,picOf(kit,o.faces[q.now]),f,0,.505,0,.78);const ring=mesh(geo('scOk',()=>new T.TorusGeometry(.62,.07,8,28).rotateX(PI/2)),toon('#36d67f',{emissive:'#0a6a3a'}),s,0,.06,0);kit.shadow(s,1.6);return{cube,a,b,ring,t:9,was:q.now}});
   return{l,tick(dt,t){l.forEach((q,i)=>{const p=o.pillars[i],ok=g.has(i,o.i);if(ok)p.now=p.want;if(q.was!==p.now){q.was=p.now;q.t=0}q.t+=dt;const k=Math.min(1,q.t/.28);q.cube.rotation.x=(1-k)*-PI/2;q.cube.position.y=1.02+Math.sin(k*PI)*.2;q.a.material=q.b.material=picOf(kit,o.faces[p.now]);q.ring.visible=ok})}}
  },
  tune(o,R){
   const l=o.pads.map(q=>{const s=new T.Group;s.position.set(q.x,0,-q.v);R.add(s);lined(puck(.98,.12),toon('#5a4a80'),s,0,.1,0);const b=lined(puck(.84,.18),toon(COL[q.c]),s,0,.24,0),h=mesh(geo('scHalo',()=>new T.RingGeometry(.88,1.25,36).rotateX(-PI/2)),flat('#ffffff',{transparent:true,opacity:.85,depthWrite:false}),s,0,.27,0);h.visible=false;h.renderOrder=1;return{b,h,k:0,lit:0,no:0,s,x:q.x}});
   return{pads:l,tick(dt,t,live){l.forEach((q,i)=>{const on=live&&g.dw.id==='t'+i;q.lit=Math.max(0,q.lit-dt);q.no=Math.max(0,q.no-dt);q.k+=((on||q.lit>0?1:0)-q.k)*(1-Math.exp(-dt*18));q.b.position.y=.24-q.k*.1+(q.lit>0?.24:0);q.h.visible=q.lit>0;q.s.position.x=q.x+(q.no>0?Math.sin(q.no*50)*.12:0)})}}
  },
  path(o,R){
   const G=o.g,l=[];mesh(floorQ,water,R,0,-1.25,-(G.v0+G.rows*G.h/2),W,1,G.rows*G.h+.1);for(let q=0;q<G.rows;q++)for(let c=0;c<G.cols;c++){const id=c+q*G.cols,m=lined(slab(G.w-.14,G.h-.14,.34,.16,.07),toon((c+q)%2?'#fff3dc':'#ffe0a8'),R,G.x0+(c+.5)*G.w,0,-(G.v0+(q+.5)*G.h),1,1,1,.03);l.push({m,id,ok:o.safe.has(id),y:0,to:0,sunk:false})}
   return{tiles:l,tick(dt,t){const done=g.has(0,o.i);for(const q of l){const lit=o.lit.has(q.id)||done;q.to=done?0:q.sunk?-1:0;q.y+=(q.to-q.y)*(1-Math.exp(-dt*7));q.m.position.y=q.y+(q.sunk&&!done?Math.sin(t*2+q.id)*.03:0);const c=lit?toon('#5fe08a'):q.sunk?toon('#c58bd8'):q.m.userData.c??=q.m.material;if(q.m.material!==c)q.m.material=c}}}
  },
  sort(o,R){
   const goals=o.goals.map(q=>{const s=new T.Group;s.position.set(q.x,0,-q.v);R.add(s);if(o.shade){lined(puck(.7,.24),trim,s,0,.24,0);const b=lined(slab(1.24,.12,1.24,.05,.03),toon('#fff3dc'),s,0,1.6,-.1);b.rotation.x=-.32;const e=mesh(quad,shade(SHADES[q.id]),s,0,1.06,.22,1.02);e.rotation.x=-.32;return{s,e}}const m=toon(COL[q.id]);lined(puck(.5,.2),m,s,0,.2,0);lined(geo('scBowl',()=>new T.SphereGeometry(.78,24,10,0,TAU,PI/2,PI/2)),m,s,0,.92,0,1,.92,1,.04).material=m;mesh(geo('scRim',()=>new T.TorusGeometry(.78,.09,8,30).rotateX(PI/2)),m,s,0,.92,0);mesh(geo('scIn',()=>new T.CircleGeometry(.74,26).rotateX(-PI/2)),toon('#fff9ec'),s,0,.74,0);return{s}});
   const items=o.items.map(q=>{const s=new T.Group;scene.add(s);if(o.shade){const m=mesh(quad,picOf(kit,SHADES[q.id]),s,0,.62,0,1.02);m.renderOrder=2;kit.shadow(s,.9);return{s,m,k:0}}const m=lined(ball,toon(COL[q.id]),s,0,.4,0,.42,.38,.4,.035);two(e=>{mesh(small,flat('#fff'),s,e*.15,.48,.34,.1,.12,.06);mesh(small,flat(INK),s,e*.15,.48,.395,.05,.07,.03)});kit.shadow(s,1);return{s,m,k:0}});
   return{items,goals,tick(dt,t,live){
    items.forEach((q,i)=>{const it=o.items[i],on=it.to>=0&&g.has(it.to,o.i),mine=live&&g.carry===i,pal=live&&!mine&&g.peers.find(p=>!p.off&&p.at===g.at&&p.carry===i),h=mine?me:pal?pals.get(pal.slot):null;q.k+=((on?1:0)-q.k)*(1-Math.exp(-dt*8));
     if(on){const a=o.goals[it.to];q.s.position.set(a.x,o.shade?.62:.62+Math.sin(t*3+i)*.03,-o.i*D-a.v+(o.shade?.4:0));if(o.shade)goals[it.to].e.visible=false}
     else if(h)q.s.position.set(h.g.position.x,1.72+Math.sin(t*6)*.05,h.g.position.z);else q.s.position.set(it.x,Math.abs(Math.sin(t*2.4+i*1.3))*.14,-o.i*D-it.v);
     if(o.shade)q.m.quaternion.copy(cam.quaternion);else q.s.rotation.y=Math.sin(t*1.6+i)*.3;q.s.children.at(-1).visible=!h&&!on});
    goals.forEach((q,i)=>{const hot=live&&g.carry>=0&&!g.has(i);q.s.scale.setScalar(1+(hot?Math.sin(t*6+i)*.03:0))})
   },drop(){for(const q of items)kit.drop(q.s)}}
  },
  shade(o,R){return FIT.sort(o,R)},
  count(o,R){
   const toys=o.toys.map((q,i)=>{const s=toy(kit,q.k,R);s.position.set(q.x,0,-q.v);s.rotation.y=(q.s-.5)*.7;return{s,q,i}}),pads=o.pads.map(q=>{const s=new T.Group;s.position.set(q.x,0,-q.v);R.add(s);lined(puck(1.02,.12),toon('#5a4a80'),s,0,.1,0);const b=lined(puck(.88,.2),white,s,0,.26,0),e=mesh(floorQ,digit(1),b,0,.015,0,1.35);e.renderOrder=1;return{s,b,e,k:0,no:0,x:q.x}});
   return{pads,tick(dt,t,live){const j=o.i<g.at?o.n-1:g.asked,q=o.asks[j];toys.forEach(a=>{a.s.position.y=Math.abs(Math.sin(t*2.2+a.i*1.7))*.1;const hot=live&&helpT>0&&a.q.k===q.k;a.s.scale.setScalar(hot?1.15+Math.sin(t*8)*.12:1)});pads.forEach((a,i)=>{a.e.material=digit(q.opts[i]);a.no=Math.max(0,a.no-dt);a.k+=((live&&g.dw.id==='c'+i?1:0)-a.k)*(1-Math.exp(-dt*16));a.b.position.y=.26-a.k*.12;a.s.position.x=a.x+(a.no>0?Math.sin(a.no*50)*.12:0)})}}
  }
 };
 // الجدار اللي قدام: باب ومصابيح ولوحة. إذا عدّاه ينزل عشان ما يغطي عليه.
 function front(R,z,n){
  const f=new T.Group;f.position.z=z;R.add(f);const w=W/2-GAP/2;two(s=>{brick(f,w+.1,H,.36,trim,s*(W/2+GAP/2)/2,0,0);face(f,w,H-.1,wall,s*(W/2+GAP/2)/2,H/2,.2)});brick(f,GAP+.3,H-DH+.14,.44,trim,0,DH,0);
  const door=new T.Group;f.add(door);lined(slab(GAP,.2,DH,.05,.04),toon('#b9753f'),door,0,DH,0);two(s=>mesh(slab(.62,.24,1.5,.06,.02),toon('#d79a5c'),door,s*.44,1.86,0));lined(ball,toon('#ffd23f'),door,0,1,.14,.24,.24,.1,.03);mesh(ball,flat(INK),door,0,1.05,.24,.08,.08,.03);mesh(slab(.07,.03,.16,.02,.01),flat(INK),door,0,1.02,.24);
  const off=toon('#5a4a80'),on=toon('#5ef0bf',{emissive:'#0f8f5f'}),lamps=Array.from({length:n},(_,i)=>lined(ball,off,f,(i-(n-1)/2)*Math.min(.42,1.9/n),DH+.42,.3,.15,.15,.12,.03));
  return{f,door,lamps,off,on,open:0,low:0}
 }
 function build(i){
  const o=g.room(i),R=new T.Group;R.position.z=-i*D;scene.add(R);const path=o?.k==='path'?o.g:null,L=D;
  if(path){const e=path.v0,v=path.v0+path.rows*path.h;for(const [a,b] of [[0,e],[v,L]]){face(R,W,b-a,floor,0,.005,-(a+b)/2,0,-PI/2);brick(R,W,1.4,b-a,trim,0,-1.42,-(a+b)/2)}}else{face(R,W,L,floor,0,.005,-L/2,0,-PI/2);brick(R,W+.5,.4,L,trim,0,-.42,-L/2)}
  two(s=>{face(R,L,H,wall,s*(W/2-.01),H/2,-L/2,-s*PI/2);brick(R,.3,H+.05,L+.1,trim,s*(W/2+.16),0,-L/2)});
  if(!i)brick(R,W+.6,.5,.3,trim,0,0,.16);
  if(!o){const a=chest(R);return{R,o,...a}}
  const w=front(R,-L,o.n),part=FIT[o.k](o,R);return{R,o,w,part,tick(dt,t){
   const live=o.i===g.at,past=g.p.z<-(o.i+1)*D-.1;w.open+=((live?0:1)-w.open)*(1-Math.exp(-dt*6));w.door.position.y=-w.open*(DH+.1);w.door.visible=w.open<.97;w.low+=((past?1:0)-w.low)*(1-Math.exp(-dt*7));w.f.scale.y=1-w.low*.9;w.lamps.forEach((m,k)=>{m.material=g.has(k,o.i)?w.on:w.off;m.visible=w.low<.5});part.tick(dt,t,live)
  },drop(){part.drop?.();kit.drop(R)}}
 }
 function chest(R){
  const s=new T.Group,lid=new T.Group,gold=toon('#ffd23f',{emissive:'#6a4200'}),m=toon('#ff5d8f');s.position.z=-5.6;R.add(s);face(R,W,H,wall,0,H/2,-D+.05);brick(R,W+.6,H+.05,.3,trim,0,0,-D-.14);
  lined(slab(1.7,1.1,.85,.1,.06),m,s,0,.85,0);two(q=>mesh(slab(.2,1.16,.82,.03,.01),gold,s,q*.55,.84,0));s.add(lid);lid.position.set(0,.85,-.55);const l=lined(tube,m,lid,0,0,.55,.55,1.66,.55);l.rotation.z=PI/2;two(q=>{const r=mesh(tube,gold,lid,q*.55,0,.55,.58,.2,.58);r.rotation.z=PI/2});mesh(kit.star,gold,s,0,.62,.6,.24);
  for(let i=0;i<26;i++){const a=i*2.4,r=1.35+(i%5)*.34;mesh(puck(.2,.08,.03),gold,R,Math.cos(a)*r*1.3,.08+(i%3)*.05,-5.4+Math.sin(a)*r*.8)}for(const [x,z] of [[-3.4,-3],[3.4,-3],[-3.4,-7.6],[3.4,-7.6]]){lined(tube,white,R,x,.6,z,.2,1.2,.2);lined(kit.star,gold,R,x,1.6,z,.4,.4,.4,.05)}
  const prize=mesh(quad,picOf(kit,PRIZE[style]),scene,0,-50,0,1.6);prize.renderOrder=5;let k=0;
  return{tick(dt,t){k+=((g.over?1:0)-k)*(1-Math.exp(-dt*6));lid.rotation.x=-k*1.9;s.position.y=g.over?0:Math.max(0,Math.sin(t*5))*.06;prize.visible=k>.1;prize.position.set(0,1+k*1.9+Math.sin(t*3)*.08,R.position.z-5.5);prize.quaternion.copy(cam.quaternion)},drop(){prize.removeFromParent();kit.drop(R)}}
 }
 /* ---------- الناس ---------- */
 const cast=(slot,look,ring)=>{const q=new T.Group,b=new T.Group;scene.add(q);q.add(b);const f=kit.kid(look,b);if(ring){const r=mesh(geo('who',()=>new T.RingGeometry(.5,.66,30).rotateX(-PI/2)),flat(GLOW[slot],{transparent:true,opacity:.9,depthWrite:false}),q,0,.05,0);r.renderOrder=1}kit.shadow(q,1.2);const pet=new T.Group;scene.add(pet);const has=look.pet&&!ring;makePet(T,kit,has?look:{...look,pet:look.pet||'#4fe6d2'},pet);kit.shadow(pet,.8);pet.visible=!ring||slot===(P?.slot??0);return{g:q,b,f,pet,slot,x:0,z:0,a:PI,v:0,up:0}};
 const me=cast(P?P.slot:0,ctx.look,!!P),pals=new Map,arrow=lined(kit.cone,flat('#ffd23f'),scene,0,-9,0,.3,.55,.3,.05),halo=mesh(geo('scHi',()=>new T.RingGeometry(.86,1.06,36).rotateX(-PI/2)),flat('#5ef0bf',{transparent:true,opacity:.9,depthWrite:false}),scene,0,-9,0),fill=mesh(geo('scFi',()=>new T.CircleGeometry(1,30).rotateX(-PI/2)),flat('#36d67f',{transparent:true,opacity:.55,depthWrite:false}),scene,0,-9,0);arrow.rotation.x=PI;halo.renderOrder=fill.renderOrder=2;
 function hear(){
  g.peers=P.peers().map(p=>{const d=p.mv&&Secret.read(p.mv.d),o=pals.get(p.slot)||pals.set(p.slot,cast(p.slot,p.look,true)).get(p.slot),i=order.indexOf(p.slot);if(!o.seen){o.seen=1;o.x=(i-(order.length-1)/2)*.95;o.z=-1}if(d){o.to=d;g.claim(p.slot,...d.own);g.merge(d.at,d.mask,on)}return{slot:p.slot,off:p.off,...(o.to||{x:o.x,z:o.z,a:PI,at:0,mask:0,carry:-1,fall:false})}})
 }
 /* ---------- شنو صار ---------- */
 const at=(q,o=g.now)=>[q.x,-g.at*D-q.v];
 function on(k,q,was){
  const o=g.now,p=g.p,R=rooms.get(g.at)?.part;
  if(k==='room'){if(o){show(o);voice(line(o),true)}else voice('sc-gold',true)}
  else if(k==='empty'){const t=o.things[q];rise(SILLY[(q*3+o.i)%8],t.x,1.2,-g.at*D-t.v);ctx.sound('plop');R.things[q].shake=.4;if(!o.clue)joy=0}
  else if(k==='key'){const t=o.things[q];ctx.sound('bell');tell('🔑',.9);boom(t.x,1.2,-g.at*D-t.v,18,['#ffd23f','#fff'])}
  else if(k==='turn')ctx.tone(480);
  else if(k==='pic'){const t=o.pillars[q];ctx.tone(880);boom(t.x,1.8,-g.at*D-t.v,12,['#5ef0bf','#fff'])}
  else if(k==='pad'){R.pads[q].lit=.25;ctx.tone(NOTES[q]);boom(...[at(o.pads[q])].map(([x,z])=>[x,.5,z])[0],10,[COL[o.pads[q].c],'#fff'])}
  else if(k==='right'){ctx.sound('bell');const [x,z]=at(o.pads[q]);boom(x,.6,z,18,['#36d67f','#fff']);rise('✅',x,1.2,z)}
  else if(k==='wrong'){if(q!=='fall'){ctx.tone(160);if(q!=='empty'){shakeT=.35;const i=parseInt(String(q).slice(1),10);if(R?.pads)R.pads[i].no=.4;tell('🙈',.6);if(o.k==='tune'&&o.memo)replay(.7)}}if(g.miss>=3)helpT=6}
  else if(k==='again'){drawn='';ctx.tone(220)}
  else if(k==='fall'){ctx.sound('squish');const t=R.tiles.find(t=>q&&t.id===q.c+q.q*o.g.cols&&q.c>=0&&q.c<o.g.cols&&!t.ok);if(t)t.sunk=true;setTimeout(()=>{if(!stopped)view.burst(p.x,-.6,p.z,22,['#8ed8f5','#fff'],{up:6,spread:3,life:.8})},180);tell('💦',.8)}
  else if(k==='tile')ctx.tone(520+(g.now.lit.size%8)*45);
  else if(k==='take')ctx.sound('plop');
  else if(k==='put')ctx.tone(330);
  else if(k==='placed'){const [x,z]=at(o.goals[q]);ctx.sound('bell');boom(x,1,z,18)}
  else if(k==='lever'){const [x,z]=at(o.levers[q]);ctx.sound('bell');boom(x,.9,z,22,['#ffd23f','#fff'])}
  else if(k==='sent'){ctx.sound('boing');joy=0}
  else if(k==='back')ctx.tone(420);
  else if(k==='mate')ctx.tone(700);
  else if(k==='solve'){ctx.sound('win');joy=1.1;helpT=0;flash=null;boom(0,2.4,-(q+1)*D+.6,34);tell('🎉',.9);drawn='';bigT=0;game.peek=0;if(P?false:g.at===g.end)voice('sc-gold',true)}
  else if(k==='chest'){joy=9;ctx.sound('win');boom(0,1.6,-g.at*D-5.4,60);tell('🎁',1.2);timer=setInterval(()=>boom((Math.random()-.5)*5,2.4,-g.at*D-5,18),420);setTimeout(()=>{if(!stopped)ctx.done({score:g.score,won:true,stars:Q?starsAt(Q,{bad:g.bad}):3})},1900)}
 }
 let stopped=false;
 const ICON={open:'✋',turn:'🔄',lift:'📦',put:'⬇️',drop:'⬇️'};
 doB.onpointerdown=e=>{e.preventDefault();e.stopPropagation();if(!over)g.act(on)};petB.onpointerdown=e=>{e.preventDefault();e.stopPropagation();if(!over)g.send(on)};
 const key=e=>{if(e.key===' '||e.key==='Enter'){if(e.repeat)return;e.preventDefault();g.near()?g.act(on):g.send(on)}};addEventListener('keydown',key);
 view.step=real=>{
  if((sayT-=real)<=0)say.classList.remove('on');joy=Math.max(0,joy-real);helpT=Math.max(0,helpT-real);if(P)hear();if(P&&P.time()<0)return;
  if(P&&P.time()>=P.len){if(!over){over=true;P.score(g.score);P.done()}return}
  const input=game.auto?.(g,on)||stick.read();for(let left=real;left>1e-4;left-=1/45)g.step(Math.min(left,1/45),input,on);
  const o=g.now,n=over||g.over?null:g.near(),e=n?ICON[n.do]:'';if(doB.dataset.e!==e){doB.dataset.e=e;doB.textContent=e;doB.hidden=!e}const pet=!!g.helper&&g.where==='in'&&!over;if(petB.hidden===pet)petB.hidden=!pet;petB.classList.toggle('out',g.pet.on>=0);
  // الزر ينط إذا هو واقف على زر لونه صح ورفيقه فاضي.
  petB.classList.toggle('go',pet&&g.pet.on<0&&o.plates.some(q=>q.g===g.asked&&Math.hypot(q.x-g.p.x,-g.at*D-q.v-g.p.z)<1.1));
  if(g.idle>12&&o)helpT=Math.max(helpT,.2);
  if(bigT>0)bigT-=real;if(game.peek>0)game.peek-=real;card.classList.toggle('big',bigT>0);card.hidden=!o||g.where!=='in';if(o)clue(o);
  if(flash){const f=flash;f.t+=real;const i=Math.floor(f.t/.62);if(f.o!==g.now||i>=f.o.seq.length)flash=null;else if(f.t>=0&&i!==f.n){f.n=i;const q=f.o.seq[i],R=rooms.get(g.at)?.part;if(R){R.pads[q].lit=.46;ctx.tone(NOTES[q])}}}
  if(P){P.score(g.score);const T0=P.team?.();if(T0){top.score(T0.done);top.mid(`<span class="ckLine">🚪 ${ar(Math.min(g.at,Math.round(T0.hp/PTS)))}/${ar(Math.round(T0.hp/PTS))}</span>`)}const d=g.pack(),now=P.time(),s=d.join();if(now-sent>(s===last?1:.16)){P.move(d);sent=now;last=s}}
  else top.goal(Math.min(g.at,g.end),g.end,Q?starsAt(Q,{bad:g.bad}):3)
 };
 /* ---------- الرسم ---------- */
 function pose(q,s,dt,t,self){
  if(self){q.x=s.x;q.z=s.z;q.a=s.a;q.v=s.v}else{const e=1-Math.exp(-dt*9),lx=q.x,lz=q.z;if(Math.hypot(s.x-lx,s.z-lz)>8){q.x=s.x;q.z=s.z}else{q.x+=(s.x-lx)*e;q.z+=(s.z-lz)*e}q.v+=(Math.hypot(q.x-lx,q.z-lz)/Math.max(dt,.004)-q.v)*Math.min(1,dt*10);q.a+=Math.atan2(Math.sin(s.a-q.a),Math.cos(s.a-q.a))*e}
  const run=Math.min(1,q.v/4),fall=self?s.fall>0:s.fall,held=self?g.carry>=0||g.crate?.held:s.carry>=0,happy=self&&joy>0&&run<.2;let y=run>.1?Math.abs(Math.sin(t*11))*.07:happy?Math.abs(Math.sin(t*8))*.35:0;if(fall)y=self?s.y:-1.6;
  q.g.position.set(q.x,y,q.z);q.g.rotation.y=happy?0:q.a;q.b.rotation.z=fall?Math.sin(t*16)*.4:0;q.up+=((held||happy||fall?1:0)-q.up)*Math.min(1,dt*12);if(q.up<.01)q.up=0;kit.cheer(q.f,q.up,held?0:t,0);if(!q.up)kit.stride(q.f,t,run);else q.f.legs.forEach((l,i)=>l.rotation.x=Math.sin(t*13+i*PI)*run*.95);q.f.tick(t,run)
 }
 view.draw=(dt,t)=>{
  // نبني الغرفة اللي هو فيها واللي انفتحت، ونشيل البعيد ورا.
  const lo=Math.max(0,Math.min(Math.floor(-g.p.z/D),g.at)-1),hi=Math.min(g.at,g.end);for(let i=lo;i<=hi;i++)if(!rooms.has(i)){rooms.set(i,build(i));drawn=''}for(const [i,r] of rooms)if(i<lo){r.drop();rooms.delete(i)}
  const p=g.p,o=g.now;pose(me,p,dt,t,true);const seen=new Set;for(const s of g.peers){const q=pals.get(s.slot);seen.add(s.slot);q.g.visible=!s.off;pose(q,s,dt,t,false)}for(const [s,q] of pals)if(!seen.has(s))q.g.visible=false;
  const c=g.pet,run=Math.min(1,(c.v||0)/3);me.pet.visible=!p.fall;me.pet.position.set(c.x,(c.on>=0&&run<.05?.14:0)+(run>.05?Math.abs(Math.sin(t*10))*.18:Math.abs(Math.sin(t*2.6))*.05),c.z);if(run>.05)me.pet.rotation.y=c.a||0;else me.pet.rotation.y*=1-Math.min(1,dt*4);me.pet.scale.setScalar(c.on>=0?1.25:1);
  for(const r of rooms.values())r.tick(dt,t);
  // السهم: بأول المراحل، وإذا طوّل أو غلط واجد.
  const h=!g.over&&(helpT>0||!P&&(Q?.l||1)<3||g.now===null)&&!p.fall?g.hint():null;arrow.visible=!!h;if(h){const x=h.r>8?p.x:h.x,z=h.r>8?p.z:h.z;arrow.position.set(x,(o?.k==='path'?1.2:2.35)+Math.sin(t*5)*.16,z);arrow.rotation.y=t*2}petB.classList.toggle('tap',h?.act==='pet'&&Math.hypot(h.x-p.x,h.z-p.z)<h.r+.5);
  const n=!over&&!g.over?g.near():null;halo.visible=!!n&&(n.do==='open'||n.do==='turn'||n.do==='lift');if(halo.visible){halo.position.set(n.x,.06,n.z);halo.scale.setScalar(1+Math.sin(t*6)*.05)}
  const w=g.dw,pad=w.id&&!w.done&&o?w.id[0]==='g'?o.goals?.[parseInt(w.id.slice(1),10)]:o.pads?.[+w.id.slice(1)]:null;fill.visible=!!pad;if(pad)fill.position.set(pad.x,.32,-g.at*D-pad.v),fill.scale.setScalar(Math.min(1,w.t/(g.fits(o,w.id)?HOLD:SURE))*.92+.02);
  for(let i=floats.length-1;i>=0;i--){const f=floats[i];f.t+=dt;f.m.position.set(f.x,f.y+f.t*1.3,f.z);f.m.scale.setScalar(f.s*Math.min(1,f.t*7)*Math.min(1,(1.3-f.t)*4));f.m.quaternion.copy(cam.quaternion);if(f.t>1.28){f.m.removeFromParent();floats.splice(i,1)}}
  const tall=view.wide<.8,mid=view.wide<1.2,up=tall?11.6:mid?11:9.4,back=tall?7.4:mid?7.6:8,k=first?1:1-Math.exp(-dt*4.5);first=false;const tz=Math.min(-1.4,p.z),ahead=tall?2.6:2.1;cx+=(p.x*(tall?.62:.4)-cx)*k;cz+=(tz-cz)*k;shakeT=Math.max(0,shakeT-dt);const j=ctx.reduce?0:shakeT*.35;cam.position.set(cx+Math.sin(t*60)*j,up,cz+back);cam.lookAt(cx,0,cz-ahead);cam.updateMatrixWorld();
  dim+=((o?.dark&&g.where==='in'&&!g.over?1:0)-dim)*(1-Math.exp(-dt*4));if(dim>.01){const v=V(p.x,.8,p.z).project(cam);night.style.setProperty('--x',(v.x+1)*50+'%');night.style.setProperty('--y',(1-v.y)*50+'%')}night.style.opacity=dim.toFixed(2)
 };
 {const l=[];for(let i=0;i<90;i++){const a=i*2.4,q=9+(i*.618%1)*26;l.push([Math.cos(a)*q,-7-(i%5)*1.4,-(i*.382%1)*70+Math.sin(a)*8,.07+(i%4)*.035])}const o=kit.many(small,flat('#ffe9a8'),l,scene);o.frustumCulled=false}
 view.go();
 return{game,view,boost(){helpT=7},stop(){stopped=true;clearInterval(timer);removeEventListener('keydown',key);stick.stop();view.stop()}}
}
