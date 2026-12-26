// كورة السلايم: الملعب المجسم واللمس. القواعد بـplay/ball.mjs. كل واحد يشوف القول اللي يهجم عليه فوق.
import {T,makeKit,makeView} from './kit.mjs';
import {Ball,W,L,MOUTH,TOP,R,RIVALS,MINE,THEIRS,rivalOf,skillOf,starsOf} from '../play/ball.mjs';
const PI=Math.PI,TAU=PI*2,clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),ar=n=>Number(n).toLocaleString('en'),two=f=>[-1,1].map(f);
export const SHOE='<svg viewBox="0 0 64 64" aria-hidden="true"><g stroke="#241038" stroke-width="3.500" stroke-linejoin="round"><path d="M6 14 22 12Q26 26 40 30 54 33 55 42V48H8Q3 30 6 14Z" fill="#ff5d73"/><path d="M8 48H55V54H8Z" fill="#fff"/><path d="M25 25 31 20M31 29 37 24" fill="none" stroke="#fff"/></g><circle cx="53" cy="20" r="9" fill="#ffd23f" stroke="#241038" stroke-width="3.500"/><circle cx="50" cy="19" r="1.600" fill="#241038"/><circle cx="56" cy="19" r="1.600" fill="#241038"/></svg>',
 DASH='<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M5 22H22M2 33H20M7 44H24" stroke="#fff" stroke-width="5" stroke-linecap="round"/><path d="M28 14 50 33 28 52V41H22V25H28Z" fill="#ffd23f" stroke="#241038" stroke-width="3.500" stroke-linejoin="round"/></svg>';
// سلايم لاعب: لون فريقه، وفوق راسه علامة الفريق.
function slimeKid(kit,to,col,kind){
 const {mesh,lined,toon,flat,ball,small,cone,tube,pill}=kit,g=new T.Group,b=new T.Group,m=toon(col),gold=toon('#ffd23f'),green=toon('#3fae5a'),white=toon('#fffaf2');to.add(g);g.add(b);b.position.y=.58;
 lined(ball,m,b,0,0,0,.56,.5,.5,.035);mesh(ball,toon('#ffffff',{transparent:true,opacity:.5}),b,-.2,.24,.3,.1,.07,.05);
 two(s=>{mesh(small,flat('#fff'),b,s*.19,.08,.41,.13,.16,.1);mesh(small,flat('#24103c'),b,s*.19,.08,.49,.07,.1,.05);mesh(small,toon('#ff9ab5'),b,s*.35,-.08,.36,.07,.045,.04)});const s=mesh(new T.TorusGeometry(.08,.02,6,14,PI),flat('#24103c'),b,0,-.08,.47);s.rotation.z=PI;
 const feet=two(s=>lined(ball,toon('#5a2c86'),g,s*.24,.12,.06,.17,.12,.24,.02)),top=new T.Group;b.add(top);top.position.y=.46;
 if(kind==='leaf')two(s=>{const l=lined(ball,green,top,s*.16,.16,0,.2,.07,.11,.02);l.rotation.z=s*.6});
 else if(kind==='bee'){two(s=>{const a=mesh(tube,flat('#24103c'),top,s*.14,.14,0,.02,.3,.02);a.rotation.z=-s*.4;mesh(small,flat('#24103c'),top,s*.21,.3,0,.07)});for(const y of [-.36,-.62])mesh(tube,flat('#24103c'),top,0,y,-.02,.545-(y<-.5?.02:0),.1,.49)}
 else if(kind==='fin'){const f=lined(cone,toon('#1f8fd0'),top,0,.14,-.08,.08,.5,.3,.02);f.rotation.x=-.3;two(s=>{const x=lined(cone,toon('#1f8fd0'),b,s*.6,0,-.05,.2,.32,.07,.02);x.rotation.z=-s*1.5})}
 else if(kind==='berry'){for(let i=0;i<5;i++){const a=i/5*TAU,l=mesh(cone,green,top,Math.cos(a)*.16,.05,Math.sin(a)*.16,.1,.3,.05);l.rotation.z=-Math.cos(a)*1.1;l.rotation.x=Math.sin(a)*1.1}for(let i=0;i<9;i++)mesh(small,gold,b,Math.sin(i*2.4)*.46,Math.cos(i*1.7)*.26,Math.abs(Math.cos(i*2.4))*.36+.06,.028,.045,.028)}
 else if(kind==='cactus'){two(s=>{lined(pill,m,b,s*.62,.12,0,.1,.16,.1,.02)});const f=mesh(ball,toon('#ff7fbe'),top,0,.1,0,.15,.1,.15);mesh(small,gold,f,0,.8,0,.4);for(let i=0;i<10;i++){const q=mesh(cone,white,b,Math.sin(i*2.4)*.5,Math.cos(i*1.9)*.3,Math.cos(i*2.4)*.44,.02,.12,.02);q.lookAt(9*Math.sin(i*2.4),1,9*Math.cos(i*2.4))}}
 else if(kind==='ice')for(const [x,h] of [[-.2,.34],[0,.56],[.2,.34]]){const q=lined(cone,toon('#e8fbff'),top,x,h/2-.04,0,.12,h,.12,.02);q.rotation.z=-x}
 else if(kind==='moon'){const q=mesh(new T.TorusGeometry(.2,.07,8,18,PI*1.25),toon('#fff3a8'),top,0,.26,0);q.rotation.z=1.9;top.userData.spin=1}
 else if(kind==='flame')for(const [x,h,c] of [[-.16,.4,'#ff5d3a'],[.16,.4,'#ff5d3a'],[0,.62,'#ffb52e']])lined(cone,toon(c),top,x,h/2-.06,0,.15,h,.13,.02);
 else if(kind==='robot'){mesh(tube,toon('#5a6a86'),top,0,.14,0,.03,.26,.03);mesh(small,toon('#ff5d73',{emissive:'#a01030'}),top,0,.3,0,.1);two(s=>{const e=lined(tube,toon('#5a6a86'),b,s*.56,.05,0,.14,.12,.14,.02);e.rotation.z=PI/2})}
 else if(kind==='crown'){lined(tube,gold,top,0,.06,0,.25,.14,.25,.02);for(let i=0;i<5;i++){const a=i/5*TAU;mesh(cone,gold,top,Math.cos(a)*.2,.24,Math.sin(a)*.2,.08,.24,.08)}}
 else{lined(ball,toon('#fff'),top,0,.02,0,.34,.12,.34,.02);lined(ball,m,top,0,.16,0,.1)}
 return{g,tick(t,run,o={}){const j=o.happy?Math.abs(Math.sin(t*9))*.5:run*Math.abs(Math.sin(t*10))*.16;b.position.y=.58+j;b.scale.set(1-j*.12,1+Math.sin(t*(run?20:3))*(run?.05:.03),1);b.rotation.x=run*.14;feet.forEach((f,i)=>{f.position.z=.06+Math.sin(t*14+i*PI)*.24*run;f.position.y=.12+Math.max(0,Math.cos(t*14+i*PI))*.12*run+(o.happy?j*.6:0)});if(top.userData.spin)top.rotation.y=t*1.5}}
}
// الملعب: عشب بخطوط، حواجز ملونة، قولين بشبك، ومدرج سلايمات يفرحون.
function buildPitch(kit,to,cols){
 const {mesh,lined,toon,flat,slab,puck,ball,small,tube,many,geo,paint}=kit,X=W+.35,Z=L+.35,move=[];
 mesh(new T.CircleGeometry(190,40).rotateX(-PI/2),toon('#7ed98f'),to,0,-1.05,0);
 const grass=paint('pitch',512,768,(c,w,h)=>{
  const x=v=>(v/X+1)/2*w,y=v=>(v/Z+1)/2*h,s=w/X/2;for(let i=0;i<12;i++){c.fillStyle=i%2?'#5fcf72':'#74de85';c.fillRect(0,i*h/12,w,h/12+1)}
  c.strokeStyle='#ffffffe0';c.lineWidth=.16*s;c.strokeRect(x(-W),y(-L),x(W)-x(-W),y(L)-y(-L));c.beginPath();c.moveTo(x(-W),y(0));c.lineTo(x(W),y(0));c.stroke();c.beginPath();c.arc(x(0),y(0),2.3*s,0,TAU);c.stroke();c.fillStyle='#fff';c.beginPath();c.arc(x(0),y(0),.22*s,0,TAU);c.fill();
  for(const q of [-1,1]){c.strokeRect(x(-4),q<0?y(-L):y(L-3),x(4)-x(-4),y(3)-y(0));c.beginPath();c.arc(x(0),y(q*(L-3)),1.4*s,q<0?0:PI,q<0?PI:TAU);c.stroke()}
 });
 mesh(slab(X*2+1.6,Z*2+1.6,1,1.2,.2),toon('#8d5bd6'),to,0,-.02,0);const g=mesh(geo('grass',()=>new T.PlaneGeometry(X*2,Z*2).rotateX(-PI/2)),new T.MeshToonMaterial({map:grass,gradientMap:kit.steps}),to,0,.02,0);g.receiveShadow=false;
 // حواجز.
 const pad=['#ff8cc6','#ffd23f','#8fe3ff','#b79bff'],bar=(x,z,w,d,i)=>lined(slab(w,d,.8,.12,.08),toon(pad[i%4]),to,x,.8,z,1,1,1,.03);
 for(const s of [-1,1]){for(let i=0;i<6;i++)bar(s*(X+.2),-Z+(i+.5)*Z/3,.38,Z/3-.06,i+(s>0?2:0));const w=X-MOUTH-.1;for(const q of [-1,1])for(let i=0;i<2;i++)bar(q*(MOUTH+.1+w*(i+.5)/2),s*(Z+.2),w/2-.06,.38,i+(q>0?1:0)+(s>0?2:0))}
 // قول: العمدان بلون الفريق اللي يدافع عنه.
 const net=new T.MeshBasicMaterial({map:paint('net',64,64,(c,w)=>{c.clearRect(0,0,w,w);c.strokeStyle='#fff';c.lineWidth=5;for(const v of [0,32,64]){c.beginPath();c.moveTo(v,0);c.lineTo(v,64);c.moveTo(0,v);c.lineTo(64,v);c.stroke()}}).clone(),transparent:true,opacity:.75,side:T.DoubleSide,depthWrite:false});net.map.repeat.set(9,4);net.map.needsUpdate=true;
 const nets=[-1,1].map((s,i)=>{const n=new T.Group,m=toon(cols[i]);n.position.set(0,0,s*(Z-.1));to.add(n);two(q=>lined(tube,m,n,q*MOUTH,TOP/2,0,.13,TOP,.13,.03));const t=lined(tube,m,n,0,TOP,0,.13,MOUTH*2+.26,.13,.03);t.rotation.z=PI/2;
  const back=mesh(geo('netB',()=>new T.PlaneGeometry(MOUTH*2,TOP)),net,n,0,TOP/2,s*1.5);const roof=mesh(geo('netR',()=>new T.PlaneGeometry(MOUTH*2,1.5).rotateX(PI/2)),net,n,0,TOP,s*.75);const side=two(q=>{const p=mesh(geo('netS',()=>new T.PlaneGeometry(1.5,TOP).rotateY(PI/2)),net,n,q*MOUTH,TOP/2,s*.75);return p});mesh(slab(MOUTH*2+.4,1.9,.3,.1,.04),toon('#74de85'),n,0,0,s*.9);for(const p of [back,roof,...side])p.renderOrder=2;return{n,back,hit:0}});
 // المدرج: ثلاث درجات من كل جهة، والسلايمات تنط.
 const rows=[];for(const s of [-1,1])for(let r=0;r<3;r++){lined(slab(1.7,Z*2-1,1,.2,.1),toon(['#ff9ecb','#ffd98a','#b79bff'][r]),to,s*(X+2.2+r*1.6),.2+r*.95,0,1,1,1,.05);for(let i=0;i<11;i++)rows.push({x:s*(X+2.2+r*1.6),y:.25+r*.95,z:-Z+1.6+i*(Z*2-3.2)/10,k:i*7+r*3+(s>0?5:0),s})}
 for(let i=0;i<10;i++)rows.push({x:(i-4.500)*1.7,y:-.1,z:-Z-3.6-(i%2)*1.2,k:i*5,s:0},{x:(i-4.500)*1.7,y:-.1,z:Z+3.6+(i%2)*1.2,k:i*5+2,s:2});
 const crowd=[0,1,2,3].map(k=>{const l=rows.filter((_,i)=>i%4===k),g=new T.Group;to.add(g);many(ball,toon(['#ff9ecb','#ffd23f','#8fe3ff','#5ef0bf'][k]),l.map(p=>[p.x,p.y+.42,p.z,.5,.46,.5]),g);
  many(small,flat('#24103c'),l.flatMap(p=>[-1,1].map(q=>p.s===0?[p.x+q*.17,p.y+.52,p.z+.45,.06,.09,.05]:p.s===2?[p.x+q*.17,p.y+.52,p.z-.45,.06,.09,.05]:[p.x-p.s*.45,p.y+.52,p.z+q*.17,.05,.09,.06])),g);return g});
 // أنوار وأعلام وغيوم.
 for(const x of [-1,1])for(const z of [-1,1]){lined(tube,toon('#fff7ee'),to,x*(X+1.1),2.2,z*(Z+1.1),.12,4.4,.12,.03);const f=mesh(geo('flag',()=>new T.PlaneGeometry(1.5,.9).translate(.75,0,0)),new T.MeshBasicMaterial({color:z<0?cols[0]:cols[1],side:T.DoubleSide}),to,x*(X+1.1),3.9,z*(Z+1.1));move.push(t=>f.rotation.y=(x>0?0:PI)+Math.sin(t*2.4+x+z)*.35)}
 many(ball,flat('#ffffff',{fog:false}),Array.from({length:18},(_,i)=>[Math.sin(i*2.4)*(46+i%4*9),13+i%5*3,Math.cos(i*2.4)*(46+i%4*9),5+i%3*1.6,2.1,3]),to);
 many(ball,toon('#4fbf6e'),Array.from({length:26},(_,i)=>{const a=i/26*TAU;return[Math.sin(a)*(30+i%3*5),0,Math.cos(a)*(34+i%3*5),3.4+i%3,3+i%4*.7,3.4]}),to);
 return{nets,tick(t,dt,joy){crowd.forEach((g,i)=>g.position.y=Math.abs(Math.sin(t*(joy?9:3.2)+i*1.4))*(joy?.75:.13));for(const f of move)f(t);nets.forEach((n,i)=>{n.hit=Math.max(0,n.hit-dt);n.back.position.z=(i?1:-1)*(1.5+Math.sin(n.hit*16)*n.hit*.35)})}}
}
export function openBall(host,ctx){
 const P=ctx.party,cup=ctx.cup||{w:0,l:0},n=rivalOf(cup.w),order=P?[P.slot,...P.peers().map(p=>p.slot)].sort((a,b)=>a-b):[0],me=P?P.slot:0,rand=P?P.rand:(q=>{const r=ctx.seed??Math.random();let a=(r*1e9+q*7919)>>>0;return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}});
 const kit=makeKit(),game=new Ball(rand,order,me,P?{len:P.len,skill:.42}:{solo:true,skill:skillOf(cup.w,cup.l)}),team=game.team,flip=team?-1:1,foe=P?THEIRS:RIVALS[n][1],cols=team?[MINE,foe]:[foe,MINE];
 const view=makeView(host,kit,{label:'كورة السلايم',sky:'day',fog:[60,150],fov:[52,44,40],state:()=>game});if(!view)return{stop(){}};
 const {scene,cam,hud,box}=view,{mesh,lined,toon,flat,ball,small}=kit,pitch=buildPitch(kit,scene,cols);
 // اللاعبين: الأطفال بشخصياتهم ولبس لون الفريق، والباقي سلايمات.
 const ring=kit.geo('who',()=>new T.RingGeometry(.56,.74,30).rotateX(-PI/2)),men=game.all.map(q=>{
  const mine=q.team===team,col=mine?MINE:foe,g=new T.Group;scene.add(g);const look=q.slot===me?ctx.look:P?.peers().find(p=>p.slot===q.slot)?.look,f=q.human?kit.kid({...look,cloth:col,hood:look?.hood,pat:'belt',trim:'',earc:'',belly:''},g):slimeKid(kit,g,col,mine||P?'':RIVALS[n][2]);
  if(q.human)g.scale.setScalar(1.08);const o=mesh(ring,flat(q===game.p?'#ffe26a':col,{transparent:true,opacity:.9,depthWrite:false}),g,0,.05,0);o.renderOrder=1;kit.shadow(g,1.4);const sup=mesh(kit.star,toon('#ffd23f',{emissive:'#8a5a00'}),g,0,2.3,0,.26);sup.visible=false;return{q,g,f,sup,joy:0}});
 const arrow=mesh(kit.cone,flat('#ffe26a'),scene,0,3,0,.24,.46,.24);arrow.rotation.x=PI;
 const bg=new T.Group,bb=new T.Group;scene.add(bg);bg.add(bb);lined(ball,toon('#ffd23f'),bb,0,0,0,R,R,R,.045);for(const [x,y,z] of [[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,-1]])mesh(ball,toon('#ff8a3d'),bb,x*R*.8,y*R*.8,z*R*.8,.2);two(s=>{mesh(small,flat('#fff'),bb,s*.18,.1,.46,.13,.16,.09);mesh(small,flat('#24103c'),bb,s*.18,.1,.53,.07,.1,.05)});const bs=kit.shadow(scene,1.5),glow=mesh(ball,flat('#ffef9a',{transparent:true,opacity:.4,depthWrite:false}),bg,0,0,0,R*1.35);
 const star=lined(kit.star,toon('#ffd23f',{emissive:'#8a5a00'}),scene,0,-9,0,.6,.6,.6,.05);
 hud.innerHTML=`<div class="bkTop" dir="ltr"><b class="bkA" style="--c:${MINE}">0</b><span class="bkTime"></span><b class="bkB" style="--c:${foe}">0</b></div><div class="v3Say" aria-live="polite"></div><i class="bkAt">⚽</i><div class="hkStick"><b></b></div><button class="bkKick" aria-label="شوت">${SHOE}</button><i class="bkHand">👆</i>`;
 const $=q=>hud.querySelector(q),say=$('.v3Say'),stick=$('.hkStick'),knob=$('.hkStick b'),btn=$('.bkKick'),at=$('.bkAt'),hand=$('.bkHand'),J={id:null,x:0,y:0,dx:0,dy:0},keys={},V=new T.Vector3;let sayT=0,shown='',sent=-9,last='',from=0,count=9,kick=false,moved=0,shots=0,over=false,cx=0,cz=0,first=true,joy=0,shake=0,told={},steps=0;
 const tell=(h,s=1.2)=>{say.innerHTML=h;say.classList.remove('on');void say.offsetWidth;say.classList.add('on');sayT=s},voice=(k,once)=>{if(once&&told[k])return;told[k]=1;ctx.say?.(k)};
 // إصبع يمشي، وإصبع ثاني يشوت.
 const down=e=>{if(e.target.closest('.bkKick')||J.id!==null)return;J.id=e.pointerId;try{box.setPointerCapture(J.id)}catch{}e.preventDefault();const r=box.getBoundingClientRect();J.x=e.clientX;J.y=e.clientY;stick.style.cssText=`display:block;left:${e.clientX-r.left}px;top:${e.clientY-r.top}px`;knob.style.transform=''},
  move=e=>{if(e.pointerId!==J.id)return;const a=e.clientX-J.x,b=e.clientY-J.y,d=Math.hypot(a,b)||1,k=Math.min(1,d/42);J.dx=a/d*k;J.dy=b/d*k;moved+=k;knob.style.transform=`translate(${J.dx*40}px,${J.dy*40}px)`},up=e=>{if(e.pointerId!==J.id)return;J.id=null;J.dx=J.dy=0;stick.style.display='none'};
 box.addEventListener('pointerdown',down);box.addEventListener('pointermove',move);box.addEventListener('pointerup',up);box.addEventListener('pointercancel',up);
 const shoot=e=>{e.preventDefault();e.stopPropagation();kick=true;btn.classList.remove('hit');void btn.offsetWidth;btn.classList.add('hit')};btn.addEventListener('pointerdown',shoot);
 const key=e=>{if(/^Arrow/.test(e.key)){keys[e.key]=e.type==='keydown'?1:0;moved+=9;e.preventDefault()}else if(e.key===' '&&e.type==='keydown'&&!e.repeat){kick=true;e.preventDefault()}};addEventListener('keydown',key);addEventListener('keyup',key);
 const who=i=>men[i],heard=(k,q)=>{
  const b=game.b;
  if(k==='touch'){ctx.sound('squish');if(q===game.p.i)btn.classList.add('mine')}
  else if(k==='kick'||k==='super'){ctx.tone(q===game.p.i?520:360);if(q===game.p.i)shots++;view.burst(b.x,.4,b.z,k==='super'?26:8,k==='super'?['#ffd23f','#ff8a3d','#fff']:['#fff','#d9ffd9'],{up:3,spread:3});if(k==='super'){ctx.sound('bell');tell('🔥',.8)}}
  else if(k==='dash')view.burst(game.p.x,.2,game.p.z,6,['#fff'],{up:1.6,spread:2,size:.12});
  else if(k==='wall'||k==='bounce'){if(k==='wall')ctx.tone(240)}
  else if(k==='save'){ctx.sound('mix');view.burst(b.x,.8,b.z,14,['#fff','#8fe3ff']);const m=game.all[q].team===team;tell(m?'🧤 👏':'🧤',.8)}
  else if(k==='star'){ctx.sound('win');view.burst(q.x,.9,q.z,24,['#ffd23f','#fff'],{up:5,spread:4});tell('🔥⚽',1);voice('bk-super',true)}
  else if(k==='goal'){
   const m=q===team;joy=2.4;shake=.4;ctx.sound(m?'win':'bell');tell(m?'قوووول! 🎉':'😮',1.8);voice(m?'bk-goal':'bk-oh');const z=(q?1:-1)*(L-.4);view.burst(0,1.6,z,46,[m?MINE:foe,'#ffd23f','#fff','#ff9ecb'],{up:7,spread:6,life:1.3,size:.16});pitch.nets[q?1:0].hit=1;for(const o of men)o.joy=game.all[o.q.i].team===q?2.2:0
  }
  else if(k==='again'){first=false;tell('⚽',.7);ctx.tone(880)}
  else if(k==='end')ctx.sound('bell')
 };
 const peers=()=>P?P.peers().map(p=>{const raw=p.mv?.d,o=told['p'+p.slot]||={slot:p.slot};if(raw&&raw!==o.raw){o.raw=raw;const d=Ball.read(raw);if(d){d.raw=raw;o.d=d}}return{slot:p.slot,off:p.off,d:o.d,seen:o.seen}}):[];
 const result=()=>{const [a,b]=team?[game.score[1],game.score[0]]:game.score;return{a,b}};
 view.step=real=>{
  if(P){game.t=P.time();if(game.t>=0&&!told.on){told.on=1;voice('bk-go')}}
  else{const c=Math.ceil(-game.t);if(game.t<0&&c!==count){count=c;if(c===3)voice('bk-go');if(c<=3){tell(ar(c),.8);ctx.tone(440)}}else if(game.t>=0&&count>0){count=0;tell('⚽ يلا!',.8);ctx.tone(880)}}
  const list=peers(),x=J.dx+(keys.ArrowRight||0)-(keys.ArrowLeft||0),z=J.dy+(keys.ArrowDown||0)-(keys.ArrowUp||0),l=Math.max(1,Math.hypot(x,z)),input={x:x/l*flip,z:z/l*flip,kick};
  for(let left=real;left>1e-4;left-=1/60){game.step(Math.min(left,1/60),input,list,heard);input.kick=false;steps++}kick=false;for(const q of list)if(q.d)told['p'+q.slot].seen=q.d.raw;
  const {a,b}=result();if(P&&a!==from){from=a;P.score(a,true)}
  // مكاني والكورة: ٧ مرات بالثانية، وأول ما أشوت على طول.
  if(P&&(game.t>-.5)){const now=P.time(),d=game.pack(),s=d.join(),hot=game.key!==told.key;if(now-sent>(s===last?1:hot?.125:.145)){P.move(d);sent=now;last=s;told.key=game.key}}
  if(game.over&&!over){over=true;btn.hidden=true;if(P){setTimeout(()=>{P.score(result().a,true);P.done()},700)}else{const w=a>b,d=a===b;joy=9;for(const o of men)o.joy=o.q.team===team&&!w&&!d?0:o.q.team!==team&&w?0:9;tell(w?'فزت! 🏆':d?'تعادل! 🤝':'قرّبت! 💪',3);voice(w?'bk-win':d?'bk-draw':'bk-lose');ctx.sound(w?'win':'bell');setTimeout(()=>{if(!gone)ctx.done({score:a*100+(w?400:d?150:0),place:w?1:d?2:3,stars:starsOf(a,b),goals:[a,b],rival:n})},2600)}}
  const s=[a,b,Math.ceil(Math.max(0,game.len-(P?1.5:0)-Math.max(0,game.t)))].join('|');if(s!==shown){shown=s;$('.bkA').textContent=ar(a);$('.bkB').textContent=ar(b);const q=+s.split('|')[2];$('.bkTime').textContent=ar(q);hud.classList.toggle('hurry',q<=10)}
 };
 let gone=false;
 view.draw=(dt,t)=>{
  const g=game,p=g.p,b=g.b,have=g.h===p.i;if((sayT-=dt)<=0)say.classList.remove('on');joy=Math.max(0,joy-dt);shake=Math.max(0,shake-dt);
  for(const o of men){const q=o.q,run=Math.min(1,q.v/4.5);o.joy=Math.max(0,o.joy-dt);o.g.position.set(q.x,q.human?o.joy?Math.abs(Math.sin(t*8+q.i))*.55:run>.1?Math.abs(Math.sin(t*11+q.i))*.09:0:0,q.z);o.g.rotation.y=o.joy?q.a+Math.sin(t*6)*.6:q.a;o.f.tick(t+q.i,run,{happy:o.joy>0});if(o.f.arms&&o.joy)o.f.arms.forEach(a=>a.rotation.x=-2.7);o.g.rotation.x=q.dash>0?.35:0;o.sup.visible=q.sup;o.sup.rotation.y=t*4}
  // الكورة تتدحرج وعيونها تبين.
  const off=g.off||{x:0,y:0,z:0},bx=b.x+off.x,bz=b.z+off.z,by=Math.max(0,b.y+off.y),v=Math.hypot(b.vx,b.vz);bg.position.set(bx,by+R,bz);if(v>.4){const a=v*dt/R;bb.rotateOnWorldAxis(V.set(b.vz/v,0,-b.vx/v),Math.min(a,.6))}const sq=b.vy===0&&v<1?Math.sin(t*4)*.04:clamp(Math.abs(b.vy)*.02,0,.16);bg.scale.set(1-sq*.6,1+sq,1-sq*.6);bs.position.set(bx,.04,bz);bs.scale.setScalar(1.5/(1+by*.3));glow.visible=b.fire>0;if(b.fire>0&&Math.random()<.7)view.burst(bx,by+R,bz,2,['#ff8a3d','#ffd23f'],{up:1,spread:1,life:.4});
  const s=g.star;star.visible=!!s&&!g.over;if(s){star.position.set(s.x,.95+Math.sin(t*4)*.15,s.z);star.rotation.y=t*2.6}
  arrow.position.set(p.x,(p.sup?2.9:2.35)+Math.sin(t*5)*.14,p.z);arrow.visible=!g.over&&!g.cheer;pitch.tick(t,dt,joy>0);btn.classList.toggle('mine',have);if(btn.dataset.k!==String(have)){btn.dataset.k=have;btn.innerHTML=have?SHOE:DASH;if(have&&!P)voice('bk-kick',true)}
  // يد تعلّم: أول مرة يمشي، وأول مرة الكورة معاه يشوت.
  const teach=!P&&!g.over&&!g.cheer&&cup.w<2&&(g.t<0||g.t>.6)?moved<25&&g.t>=0?'go':have&&!shots?'kick':'':'';if(hand.dataset.k!==teach){hand.dataset.k=teach;hand.className='bkHand '+teach}
  // الكاميرا ورا اللاعب شوي، وتشوف الكورة والقول.
  const tall=view.wide<.8,H=tall?11.5:view.wide<1.2?10.5:8.4,D=tall?10.8:10,k=first?1:1-Math.exp(-dt*4.5);first=false;const tx=clamp(p.x*.62+bx*.38,-W+(tall?3.4:6),W-(tall?3.4:6)),tz=clamp(p.z*.6+bz*.4,-L+3.500,L-2.500)-flip*(tall?1.9:1.6);cx+=(tx-cx)*k;cz+=(tz-cz)*k;const jit=ctx.reduce?0:Math.sin(t*70)*shake*.25;
  cam.position.set(cx+jit,H,cz+flip*D);cam.lookAt(cx,.4,cz);
  V.set(bx,by+R,bz).project(cam);const out=Math.abs(V.x)>.94||Math.abs(V.y)>.92;at.classList.toggle('on',out&&!g.over);if(out){at.style.left=(clamp(V.x,-.86,.86)+1)*50+'%';at.style.top=(1-clamp(V.y,-.8,.74))*50+'%'}
 };
 view.go();
 return{game,view,stop(){gone=true;removeEventListener('keydown',key);removeEventListener('keyup',key);view.stop()}}
}
