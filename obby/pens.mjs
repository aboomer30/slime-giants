// ضربات الجزاء: الملعب المجسم واللمس والكاسات. القواعد بـplay/pens.mjs.
import {T,makeKit,makeView} from './kit.mjs';
import {Match,Cup,GLOVE,gloveOf,HALF,TOP,SPOT,R,EACH,AIM,RUN,FLY,TROPHIES,trophyOf,cupOf,roundOf,rivalOf,spotAt,starsOf} from '../play/pens.mjs';
import {RIVALS,MINE} from '../play/ball.mjs';
const PI=Math.PI,TAU=PI*2,clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),ar=n=>Number(n).toLocaleString('en'),two=f=>[-1,1].map(f),COLORS=['#ffd23f','#5ef0bf','#ff9ecb','#8fe3ff'];
// خمس كاسات، كل وحدة شكلها غير: برونز صغير، فضة بأذانين، ذهب بنجمة، جوهرة زرقا، وكاس قوس قزح بجناحات.
export function makeTrophy(kit,to,n){
 const {mesh,lined,toon,flat,tube,ball,small,cone,geo,star}=kit,g=new T.Group;to.add(g);const col=['#d98a4a','#dfe8f5','#ffc928','#5fd0ff','#ff8cc6'][n],m=toon(col,n>1?{emissive:['','','#7a4a00','#0a4a8a','#8a1f5a'][n]}:{}),gold=toon('#ffd23f',{emissive:'#7a4a00'}),base=toon(n>2?'#4b2a80':'#7a3f22'),spin=[];
 const bowl=geo('pBowl',()=>new T.LatheGeometry([[.0,0],[.34,.04],[.6,.3],[.7,.72],[.74,1.02],[.66,1.02],[.6,.72],[.48,.36],[0,.16]].map(p=>new T.Vector2(...p)),26)),ear=geo('pEar',()=>new T.TorusGeometry(.3,.075,8,20)),steps=[0,1,1,2,2][n];
 for(let i=0;i<=steps;i++)lined(tube,i%2?gold:base,g,0,.13+i*.24,0,.62-i*.13,.24,.62-i*.13,.035);const y=.13+steps*.24+.12;
 lined(tube,m,g,0,y+.2,0,.13,.42,.13,.03);lined(ball,n?gold:m,g,0,y+.32,0,.2,.13,.2,.03);const b=new T.Group;b.position.y=y+.42;g.add(b);b.scale.setScalar([.82,.95,1.05,1.12,1.22][n]);lined(bowl,m,b,0,0,0,1,1,1,.035);
 if(n)two(s=>{const e=lined(ear,n>2?gold:m,b,s*.78,.62,0,.9,1.15,1,.02);e.rotation.z=s*.15});
 if(n>=1)mesh(star,n===1?toon('#8fb4e8'):toon('#fff6c4',{emissive:'#8a6a10'}),b,0,.58,.66,.3,.3,.35);
 if(n===2){const s=lined(star,gold,b,0,1.5,0,.42,.42,.42,.04);spin.push(s);for(let i=0;i<8;i++){const a=i/8*TAU;mesh(small,flat('#fff'),b,Math.cos(a)*.72,.98,Math.sin(a)*.72,.07)}}
 if(n===3){const gem=lined(geo('gem',()=>new T.OctahedronGeometry(1,0)),toon('#bdf3ff',{emissive:'#1a78b8'}),b,0,1.55,0,.42,.62,.42,.05);spin.push(gem);for(let i=0;i<6;i++){const a=i/6*TAU,q=lined(geo('gem'),toon('#e8fbff'),b,Math.cos(a)*.78,1.08,Math.sin(a)*.78,.12,.24,.12,.04);q.rotation.z=-Math.cos(a)*.4}}
 if(n===4){['#ff5d73','#ff9f45','#ffe14d','#5fe08a','#58b8ff','#a678ff'].forEach((c,i)=>{const h=mesh(geo('pBand'+i,()=>new T.CylinderGeometry(.4+i*.066,.36+i*.066,.13,24,1,true)),toon(c,{side:T.DoubleSide}),b,0,.3+i*.13,0,1.12,1,1.12);h.renderOrder=1});two(s=>[0,1,2].forEach(i=>{const w=lined(ball,toon(['#ffffff','#ffe1f2','#d9f3ff'][i]),b,s*(1.12+i*.1),1-i*.3,-.1,.62-i*.12,.17,.1,.03);w.rotation.z=s*(.75-i*.3)}));lined(tube,gold,b,0,1.32,0,.42,.22,.42,.03);for(let i=0;i<6;i++){const a=i/6*TAU;lined(cone,gold,b,Math.cos(a)*.36,1.58,Math.sin(a)*.36,.13,.34,.13,.02);mesh(small,flat(['#ff5d73','#5ef0bf','#58b8ff'][i%3]),b,Math.cos(a)*.36,1.78,Math.sin(a)*.36,.07)}spin.push(lined(star,gold,b,0,2.2,0,.36,.36,.36,.04))}
 return{g,tick(t){for(const s of spin){s.rotation.y=t*1.8;s.position.y+=Math.sin(t*3)*.0015}}}
}
const shots=new Map;
// صور الكاسات للرف. اللي ما أخذه يبين ظله بس.
export function cupPics(list){
 const need=list.filter(k=>!shots.has(k+''));if(need.length){
  const kit=makeKit();let gl;try{gl=new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true})}catch{return[]}
  const scene=new T.Scene,sun=new T.DirectionalLight('#fff4dd',1.8),cam=new T.PerspectiveCamera(26,.8,.1,60);sun.position.set(3,8,8);scene.add(sun,new T.HemisphereLight('#ffffff','#b48bff',1.7));gl.setSize(240,300,false);cam.position.set(1.6,2.7,8.4);cam.lookAt(0,1.55,0);
  for(const k of need){const c=makeTrophy(kit,scene,k);c.g.scale.setScalar(k===4?.98:1.1);c.tick(.3);gl.render(scene,cam);shots.set(k+'',gl.domElement.toDataURL('image/png'));kit.drop(c.g)}
  kit.free();gl.dispose();gl.forceContextLoss()
 }return list.map(k=>shots.get(k+''))
}
// الملعب: يزيد فخامة مع كل دور: نهار، ثم غروب، ثم ليل وأنوار بالنهائي.
function buildGround(kit,to,r,cols){
 const {mesh,lined,toon,flat,slab,ball,small,tube,cone,many,geo,paint}=kit,move=[],back=new T.Group,front=new T.Group,night=r===2;to.add(back,front);
 mesh(new T.CircleGeometry(170,40).rotateX(-PI/2),toon(night?'#3f9f6a':'#74d98a'),to,0,-.06,0);
 const grass=paint('pen'+r,64,512,(c,w,h)=>{for(let i=0;i<10;i++){c.fillStyle=i%2?(night?'#3fae66':'#5fcf72'):(night?'#4cc077':'#74de85');c.fillRect(0,i*h/10,w,h/10+1)}});mesh(new T.PlaneGeometry(40,34).rotateX(-PI/2),new T.MeshToonMaterial({map:grass,gradientMap:kit.steps}),to,0,0,11);
 const line=flat('#ffffff',{polygonOffset:true,polygonOffsetFactor:-2}),bar=(x,z,w,d)=>mesh(geo('bar',()=>new T.PlaneGeometry(1,1).rotateX(-PI/2)),line,to,x,.012,z,w,1,d);bar(0,0,40,.12);bar(0,11.5,15,.12);two(s=>bar(s*7.5,5.75,.12,11.5));bar(0,3.6,7.4,.12);two(s=>bar(s*3.7,1.8,.12,3.6));mesh(geo('dot',()=>new T.CircleGeometry(.2,20).rotateX(-PI/2)),line,to,0,.013,SPOT);mesh(geo('arc',()=>new T.RingGeometry(3.1,3.22,40,1,PI*1.18,PI*.64).rotateX(-PI/2)),line,to,0,.012,9.2);
 // القول وشبكته.
 const net=new T.MeshBasicMaterial({map:paint('penNet',64,64,(c,w)=>{c.clearRect(0,0,w,w);c.strokeStyle='#fff';c.lineWidth=5;for(const v of [0,32,64]){c.beginPath();c.moveTo(v,0);c.lineTo(v,64);c.moveTo(0,v);c.lineTo(64,v);c.stroke()}}).clone(),transparent:true,opacity:.7,side:T.DoubleSide,depthWrite:false});net.map.repeat.set(9,4);net.map.needsUpdate=true;
 const post=toon('#ffffff'),gate=new T.Group,mesh2=new T.Group;to.add(gate);gate.add(mesh2);two(s=>lined(tube,post,gate,s*(HALF+.09),TOP/2+.05,0,.09,TOP+.1,.09,.03));const top=lined(tube,post,gate,0,TOP+.09,0,.09,HALF*2+.36,.09,.03);top.rotation.z=PI/2;
 const cloth=mesh(new T.PlaneGeometry(HALF*2,TOP,14,6),net,mesh2,0,TOP/2,-1.5),flatV=cloth.geometry.attributes.position.array.slice();two(s=>mesh(new T.PlaneGeometry(1.5,TOP).rotateY(PI/2),net,mesh2,s*HALF,TOP/2,-.75));mesh(new T.PlaneGeometry(HALF*2,1.5).rotateX(PI/2),net,mesh2,0,TOP,-.75);mesh2.children.forEach(o=>o.renderOrder=2);const hit={t:0,x:0,y:0};
 // مدرج ورا القول، ومدرج ورا اللي يشوت.
 const seats=(g,z,s,n)=>{for(let q=0;q<4;q++)lined(slab(26,1.7,1.1,.2,.1),toon(['#ff9ecb','#ffd98a','#b79bff','#8fe3ff'][q]),g,0,.35+q*1.05,z-s*q*1.6,1,1,1,.05);const l=[];for(let q=0;q<4;q++)for(let i=0;i<n;i++)l.push([(i-(n-1)/2)*(24/n)+(q%2)*.5,.95+q*1.05,z-s*q*1.6,(i*7+q*3)%4]);const cs=night?['#ffd23f','#5ef0bf','#ff9ecb','#8fe3ff']:['#ff9ecb','#ffd23f','#8fe3ff','#5ef0bf'];
  return [0,1,2,3].map(k=>{const o=l.filter(p=>p[3]===k),h=new T.Group;g.add(h);many(ball,toon(cs[k]),o.map(p=>[p[0],p[1]+.36,p[2],.48,.44,.48]),h);many(small,flat('#24103c'),o.flatMap(p=>[-1,1].map(e=>[p[0]+e*.16,p[1]+.46,p[2]+s*.43,.06,.09,.05])),h);return h})};
 const crowd=[...seats(back,-6.2,1,13),...seats(front,22,-1,13)];
 // لوحات ملونة، أعلام الفريقين، وأنوار.
 for(const [g,z,s] of [[back,-4.3,1],[front,19.6,-1]])for(let i=0;i<7;i++){lined(slab(3.5,.3,1,.12,.05),toon(['#ff5d73','#ffd23f','#5ef0bf','#58b8ff'][i%4]),g,(i-3)*3.7,1,z,1,1,1,.03);mesh(kit.star,flat('#ffffff'),g,(i-3)*3.7,.55,z+s*.2,.28,.28,.3)}
 for(const s of [-1,1])for(const [g,z] of [[back,-5],[front,20.5]]){lined(tube,toon('#fff7ee'),g,s*9.5,4,z,.14,8,.14,.03);const f=mesh(geo('pFlag',()=>new T.PlaneGeometry(2.6,1.6).translate(1.3,0,0)),flat(cols[s<0?0:1],{side:T.DoubleSide}),g,s*9.5,7,z);move.push(t=>f.rotation.y=(s>0?0:PI)+Math.sin(t*2.2+z)*.3)}
 for(const s of [-1,1])for(const [g,z] of [[back,-12],[front,28]]){lined(tube,toon('#c9c2e6'),g,s*13,6,z,.22,12,.22,.04);lined(slab(3.4,.5,1.8,.2,.1),toon('#4b3a78'),g,s*13,13.4,z,1,1,1,.05);const l=many(small,flat(night?'#fff6c4':'#ffffff',{fog:false}),[0,1,2,3,4,5].map(i=>[s*13+(i%3-1)*1,12.2+Math.floor(i/3)*.75,z+(z<0?.32:-.32),.32,.32,.12]),g);if(night){const h=mesh(ball,flat('#fff3b0',{transparent:true,opacity:.2,depthWrite:false,fog:false}),g,s*13,12.6,z,3.4,2.4,1);move.push(t=>h.scale.x=3.4+Math.sin(t*3+s)*.2)}}
 many(ball,toon(night?'#2f7f5a':'#4fbf6e'),Array.from({length:20},(_,i)=>{const s=i%2?1:-1;return[s*(24+i%3*4),0,-8+i*2.4,3.4+i%3,3+i%4*.7,3.4]}),to);
 if(!night)many(ball,flat('#ffffff',{fog:false}),Array.from({length:16},(_,i)=>[Math.sin(i*2.4)*(50+i%4*9),20+i%5*4,Math.cos(i*2.4)*(50+i%4*9),5+i%3*1.6,2.1,3]),to);
 if(r>0){for(const [g,z] of [[back,-5.2],[front,20.8]]){const cs=['#ff5d73','#ffd23f','#5ef0bf','#58b8ff','#ff9ecb'];many(small,flat('#ffffff'),[],g);for(let i=0;i<19;i++){const x=-9.500+i*1.055,y=7.9-Math.sin(i/18*PI)*1.3,f=mesh(cone,night?flat(cs[i%5]):toon(cs[i%5]),g,x,y,z,.3,.62,.08);f.rotation.x=PI}}}
 return{back,front,mesh2,hit,tick(t,dt,joy){crowd.forEach((g,i)=>g.position.y=Math.abs(Math.sin(t*(joy?9:3)+i*1.4))*(joy?.7:.12));for(const f of move)f(t);hit.t=Math.max(0,hit.t-dt);const a=cloth.geometry.attributes.position,k=hit.t>0?Math.sin(hit.t*13)*hit.t+hit.t*.6:0;if(k||hit.was){for(let i=0;i<a.count;i++){const d=Math.hypot(flatV[i*3]-hit.x,flatV[i*3+1]+TOP/2-hit.y);a.array[i*3+2]=flatV[i*3+2]-Math.exp(-d*d*.9)*k*.8}a.needsUpdate=true}hit.was=!!k}}
}
export function openPens(host,ctx){
 const P=ctx.party,cup=ctx.pens||{w:0,l:0},order=P?[P.slot,...P.peers().map(p=>p.slot)].sort((a,b)=>a-b):[0],kit=makeKit(),rand=P?P.rand:null,g=P?new Cup(rand,order,P.slot,P.len):new Match(ctx.rand||Math.random,{wins:cup.w,lost:cup.l}),round=P?0:roundOf(cup.w),rival=RIVALS[rivalOf(cup.w)];
 const view=makeView(host,kit,{label:'ضربات الجزاء',sky:P?'sunset':['day','sunset','galaxy'][round],fog:[50,150],fov:[52,40,26],state:()=>({g,at})});if(!view)return{stop(){}};
 // وين تطلع نقطة من الملعب على الشاشة (للفحص).
 const at=(x,y,z=0)=>{const v=new T.Vector3(x,y,z).project(cam),r=view.cv.getBoundingClientRect();return[r.left+(v.x+1)/2*r.width,r.top+(1-v.y)/2*r.height]};
 const {scene,cam,hud,box}=view,{mesh,lined,toon,flat,ball,small,tube}=kit,foeCol=P?'#ff9ecb':rival[1],ground=buildGround(kit,scene,P?1:round,[MINE,foeCol]);
 // اللاعبين: كل واحد بشخصيته، والآلي سلايم بلونه.
 const men=new Map,man=(key,make)=>{if(!men.has(key)){const o=new T.Group;scene.add(o);const f=make(o);kit.shadow(o,1.4);
  // قفازات كبيرة تبين وين يوصل.
  const hands=new T.Group;scene.add(hands);const c=toon('#ffffff'),r=toon(f.col);two(s=>{const h=new T.Group;h.position.x=s*.3;hands.add(h);lined(ball,c,h,0,0,0,.24,.27,.14,.03);for(let i=0;i<3;i++)lined(ball,c,h,(i-1)*.13,.25,0,.075,.13,.08,.02);lined(ball,c,h,-s*.22,.05,0,.12,.075,.08,.02);lined(tube,r,h,0,-.27,0,.17,.14,.13,.02);mesh(ball,r,h,0,0,.1,.12,.12,.06);h.rotation.z=-s*.16});men.set(key,{o,f,hands,joy:0})}return men.get(key)};
 const kidMan=(key,look,col)=>man(key,o=>{const f=kit.kid({...look,cloth:col,pat:'belt',trim:'',earc:'',belly:''},o);o.scale.setScalar(1.12);return{...f,col,kid:true}}),slimeMan=(key,col,kind)=>man(key,o=>{const f=kit.slime(o,col,kind);o.scale.setScalar(1.35);return{...f,col}});
 const lookOf=slot=>slot===P.slot?ctx.look:P.peers().find(p=>p.slot===slot)?.look,who=i=>P?g.all[i].human?kidMan('p'+i,lookOf(g.all[i].slot),COLORS[g.all[i].slot]):slimeMan('p'+i,'#b79bff','crown'):i?slimeMan('foe',rival[1],rival[2]):kidMan('me',ctx.look,MINE);
 const bg=new T.Group,bb=new T.Group;scene.add(bg);bg.add(bb);lined(ball,toon('#ffd23f'),bb,0,0,0,R,R,R,.03);for(const [x,y,z] of [[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,-1]])mesh(ball,toon('#ff8a3d'),bb,x*R*.8,y*R*.8,z*R*.8,.11);two(s=>{mesh(small,flat('#fff'),bb,s*.1,.05,.25,.075,.09,.05);mesh(small,flat('#24103c'),bb,s*.1,.05,.29,.04,.055,.03)});const shade=kit.shadow(scene,.9);
 // الدايرة اللي توريه وين بتروح، والنجمة.
 const ringM=flat('#ffe26a',{transparent:true,opacity:.95,depthWrite:false,depthTest:false,side:T.DoubleSide}),ring=new T.Group;scene.add(ring);mesh(new T.RingGeometry(.34,.46,34),ringM,ring,0,0,0).renderOrder=6;mesh(new T.CircleGeometry(.1,18),ringM,ring,0,0,0).renderOrder=6;for(let i=0;i<4;i++){const m=mesh(new T.PlaneGeometry(.09,.22),ringM,ring,Math.sin(i*PI/2)*.54,Math.cos(i*PI/2)*.54,0);m.rotation.z=-i*PI/2;m.renderOrder=6}
 const dots=Array.from({length:7},()=>{const m=mesh(small,flat('#ffe26a',{transparent:true,opacity:.75,depthWrite:false}),scene,0,-9,0,.07);m.renderOrder=5;return m}),star=lined(kit.star,toon('#ffd23f',{emissive:'#8a5a00'}),scene,0,-9,0,.34,.34,.34,.04);
 // دايرة حوالين قفازاته توريه لين وين يوصل.
 const net=mesh(new T.RingGeometry(.93,1,44),flat('#ffe26a',{transparent:true,opacity:.85,depthWrite:false,depthTest:false,side:T.DoubleSide}),scene,0,-9,0);net.renderOrder=6;
 const prize=makeTrophy(kit,scene,P?2:trophyOf(cupOf(cup.w)+1));prize.g.position.set(0,-20,0);
 hud.innerHTML=`<div class="pnTop" dir="ltr"><div class="pnRow" style="--c:${MINE}"><i class="pnWho"></i><span></span></div><div class="pnRow" style="--c:${foeCol}"><i class="pnWho"></i><span></span></div></div>${P?'<b class="pnStar">⭐ 0</b><i class="pnTime"></i>':`<b class="pnStep" dir="ltr">${[0,1,2].map(i=>`<i class="${i<round?'won':i===round?'now':''}">${i===2?'🏆':i<round?'✓':'●'}</i>`).join('')}</b>`}<div class="v3Say" aria-live="polite"></div><i class="pnHand">👆</i><div class="pnTable" hidden></div>`;
 const $=q=>hud.querySelector(q),say=$('.v3Say'),rows=[...hud.querySelectorAll('.pnRow')],hand=$('.pnHand'),table=$('.pnTable'),V=new T.Vector3,ray=new T.Raycaster,told={};let sayT=0,shown='',joy=0,shake=0,gone=false,over=false,sent=-9,last='',moved=0,shotsN=0,first=true,spin=0,lastLive=null,after=null,champ=null,sum=0,slot=null;
 const tell=(h,s=1.2)=>{say.innerHTML=h;say.classList.remove('on');void say.offsetWidth;say.classList.add('on');sayT=s},voice=(k,once)=>{if(once&&told[k])return;told[k]=1;ctx.say?.(k)};
 const face=(el,i)=>{if(!P){el.innerHTML=i?rival[0]:'<canvas width="120" height="120"></canvas>';if(!i)ctx.kid(el.firstChild.getContext('2d'),60,113,104,0,false);return}const q=g.all[i];el.innerHTML=q.human?'<canvas width="120" height="120"></canvas>':'🤖';if(q.human)P.face(el.firstChild.getContext('2d'),q.slot)};
 // ---- اللمس ---- على القول: الدايرة تروح لإصبعه. من تحت: يسحب من الكورة. يرفع إصبعه فتنشات.
 const plane=(e,z)=>{const r=view.cv.getBoundingClientRect();ray.setFromCamera({x:(e.clientX-r.left)/r.width*2-1,y:1-(e.clientY-r.top)/r.height*2},cam);const o=ray.ray,k=(z-o.origin.z)/o.direction.z;return{x:o.origin.x+o.direction.x*k,y:o.origin.y+o.direction.y*k}},unit=()=>{const r=view.cv.getBoundingClientRect(),d=cam.position.distanceTo(V.set(0,1,0));return 2*d*Math.tan(cam.fov*PI/360)/r.height};
 const mineNow=()=>P?g.now.mine:g.mine,aiming=()=>P?g.now.phase==='aim'&&g.now.mine&&g.lock!==g.now.k:g.mine&&g.phase==='aim';let F=null;
 const down=e=>{if(F)return;try{box.setPointerCapture(e.pointerId)}catch{}e.preventDefault();const p=plane(e,0),on=Math.abs(p.x)<HALF+.6&&p.y>-.25&&p.y<TOP+.7;const q=plane(e,-.7);F={id:e.pointerId,x:e.clientX,y:e.clientY,ax:g.aim.x,ay:g.aim.y,on,move:0,mine:mineNow(),up:q.y<.1?Math.max(.3,g.hand.y-q.y):.3};track(e)},
  track=e=>{if(F.mine!==mineNow())return;if(F.mine){if(!aiming())return;if(F.on){const p=plane(e,0);g.point(p.x,p.y+.12);F.move=9}else{const u=unit()*1.7,dx=e.clientX-F.x,dy=e.clientY-F.y;F.move=Math.max(F.move,Math.hypot(dx,dy));g.point(F.ax+dx*u,F.ay-dy*u)}}else{const p=plane(e,-.7);g.point(p.x,p.y+F.up);moved++}},
  move=e=>{if(F&&e.pointerId===F.id)track(e)},up=e=>{if(!F||e.pointerId!==F.id)return;const f=F;F=null;if(e.type==='pointerup'&&f.mine&&aiming()&&f.move>8)shoot()};
 const shoot=()=>{if(g.kick()){shotsN++;ctx.tone(620);if(P)tell('✓',.6)}};
 box.addEventListener('pointerdown',down);box.addEventListener('pointermove',move);box.addEventListener('pointerup',up);box.addEventListener('pointercancel',up);
 const keys={},key=e=>{if(/^Arrow/.test(e.key)){keys[e.key]=e.type==='keydown'?1:0;e.preventDefault()}else if(e.key===' '&&e.type==='keydown'&&!e.repeat){if(aiming())shoot();e.preventDefault()}};addEventListener('keydown',key);addEventListener('keyup',key);
 const ballAt=()=>{const l=P?g.live:g.shot;if(!l)return{x:0,y:R,z:SPOT};const n=P?g.now:null,fly=P?n.phase==='fly':g.phase==='fly',show=P?n.phase==='show':g.phase==='show';return fly?spotAt(l,P?n.u/FLY:g.u/g.time):show?spotAt(l,1):{x:0,y:R,z:SPOT}};
 const standing=()=>P?g.table().sort((a,b)=>b.stars-a.stars||a.i-b.i):[],board=(on)=>{table.hidden=!on;if(!on)return;const l=standing(),best=l[0].stars;table.innerHTML=l.map((q,i)=>`<div class="${q.i===g.i?'me':''}" style="--c:${q.human?COLORS[q.slot]:'#b79bff'}"><u>${best&&q.stars===best?'👑':''}</u><i></i><b>⭐ ${ar(q.stars)}</b></div>`).join('');[...table.querySelectorAll('i')].forEach((el,i)=>face(el,l[i].i))};
 const paintRows=()=>{const l=P?g.pips():g.pips,n=P?g.per/2:Math.max(EACH,l[0].length,l[1].length),a=P?g.i:0,b=P?g.all.indexOf(g.now.foe):1,s=JSON.stringify([l,n,b]);if(s===shown)return;const swap=slot!==b;shown=s;if(swap){slot=b;rows.forEach((r,i)=>face(r.querySelector('.pnWho'),i?b:a));if(P)rows[1].style.setProperty('--c',g.now.foe.human?COLORS[g.now.foe.slot]:'#b79bff')}
  rows.forEach((r,i)=>r.querySelector('span').innerHTML=Array.from({length:n},(_,k)=>{const v=l[i][k],o=P?v===1?'in':v===2?'no':'':v===undefined?'':v?'in':'no';return `<i class="${o}">${o==='in'?'⚽':o==='no'?'✕':''}</i>`}).join(''))};
 const heard=(k,a,b)=>{
  const m=P?g.now.mine:g.mine;
  if(k==='aim'){tell('⚽',.8);if(!P||!told.shoot){voice('pn-shoot',true);told.shoot=1}}
  else if(k==='guard'){tell('🧤',.9);voice('pn-keep',true)}
  else if(k==='kick'){ctx.sound('boing');shake=.18;view.burst(0,.3,SPOT,10,['#fff','#d9ffd9'],{up:2.5,spread:2.5})}
  else if(k==='goal'){const mine=a,l=P?g.live:g.shot;ground.hit.t=1;ground.hit.x=l.x;ground.hit.y=l.y;joy=mine?1.6:.7;shake=.3;ctx.sound(mine?'win':'bell');tell(mine?b?'⭐ قوووول! 🎉':'قوووول! 🎉':'😮',1.3);voice(mine?'bk-goal':'bk-oh',!mine);view.burst(l.x,l.y,-.6,mine?40:14,[mine?MINE:foeCol,'#ffd23f','#fff','#ff9ecb'],{up:5,spread:4,life:1.2,size:.15});if(b)ctx.tone(1040)}
  else if(k==='save'){const l=P?g.live:g.shot;ctx.sound('squish');shake=.22;view.burst(l.x,l.y,.5,20,['#fff','#8fe3ff','#ffd23f'],{up:3.5,spread:3.5});if(a)tell('🧤',1);else{joy=1.6;ctx.sound('win');tell('صدّيتها! 🧤',1.3);voice('pn-save',true)}after={x:(Math.random()*2-1)*3,z:3+Math.random()*2,t:0,l:{...l}}}
  else if(k==='post'||k==='out'){const l=P?g.live:g.shot;ctx.tone(k==='post'?300:200);tell(k==='post'?'🥅 دنغ!':a?'💨':'💨 👏',1.1);if(!a)joy=1;if(k==='post'){view.burst(l.x,l.y,.2,12,['#fff','#ffd23f'],{up:3});after={x:l.x*1.6,z:4,t:0,l:{...l}}}}
  else if(k==='more'){tell('⚽ +1',1.4);ctx.sound('bell')}
  else if(k==='tell'){board(true);ctx.sound('bell');tell('',.1);if(!a)voice('pn-cup0',true)}
  else if(k==='prize'){const l=standing();champ=l.filter(q=>q.stars===l[0].stars).map(q=>q.i);board(false);const me=champ.includes(g.i);joy=9;tell(me?'🏆 أخذت الكاس!':'🏆',2.6);voice(me?'pn-cup':'bk-go',true);ctx.sound('win')}
  else if(k==='end'){over=true;joy=a===1?9:0;const got=a===1&&round===2;champ=got?[0]:null;tell(got?'أخذت الكاس! 🏆':a===1?'فزت! 🎉':a===2?'تعادل! 🤝':'قرّبت! 💪',3);voice(got?'pn-cup':a===1?'bk-win':a===2?'bk-draw':'bk-lose');ctx.sound(a===1?'win':'bell');setTimeout(()=>{if(!gone)ctx.done({score:g.points,place:a,stars:starsOf(...g.score),goals:[...g.score],rival:rivalOf(cup.w),got})},got?4200:2500)}
 };
 view.step=real=>{
  const kx=(keys.ArrowRight||0)-(keys.ArrowLeft||0),ky=(keys.ArrowUp||0)-(keys.ArrowDown||0);if(kx||ky){if(mineNow()){if(aiming())g.point(g.aim.x+kx*real*3.6,g.aim.y+ky*real*2.6)}else{g.point(g.goal.x-kx*real*8,g.goal.y+ky*real*5);moved++}}
  if(P){
   for(const q of P.peers()){const raw=q.mv?.d,o=told['r'+q.slot]||={};let d=null;if(raw&&raw!==o.raw){o.raw=raw;d=Cup.read(raw,g.per)}g.hear(q.slot,d,q.off)}
   const t=P.time();if(t<-.2){paintRows();return}g.step(real,Math.max(0,t),heard);if(!table.hidden&&g.now.phase!=='tell')board(false);
   const s=g.stars;if(s!==sum){sum=s;$('.pnStar').textContent='⭐ '+ar(s);P.score(s,true)}
   const n=g.now;$('.pnTime').style.setProperty('--k',n.phase==='aim'?1-n.u/AIM:0);$('.pnTime').hidden=n.phase!=='aim';
   const now=P.time(),d=g.pack(),j=d.join(),hot=d[0]!==told.k0||d.slice(5).join()!==told.k5;if(now-sent>(j===last?1:hot?.125:.15)){P.move(d);sent=now;last=j;told.k0=d[0];told.k5=d.slice(5).join()}
   if(g.over&&!over){over=true;P.score(g.stars,true);setTimeout(()=>P.done(),900)}
  }else for(let left=real;left>1e-4&&!g.over;left-=1/60)g.step(Math.min(left,1/60),heard);
  paintRows()
 };
 view.draw=(dt,t)=>{
  const n=P?g.now:null,phase=P?n.phase:g.phase,m=mineNow(),wide=view.wide>1.2,show=phase==='show',fly=phase==='fly',run=phase==='run',s=P?n.s:g.mine?0:1,k=P?n.g:g.mine?1:0,shooter=who(s),keeper=who(k),prizeOn=P?phase==='prize':over&&champ,end=over&&!P;if((sayT-=dt)<=0)say.classList.remove('on');joy=Math.max(0,joy-dt);shake=Math.max(0,shake-dt);
  for(const q of men.values()){const on=q===shooter||q===keeper;q.o.visible=on&&!prizeOn;q.hands.visible=q===keeper&&!prizeOn;if(q.f.arms)q.f.arms.forEach(a=>a.rotation.set(0,0,0))}
  const res=P?g.done:show?g.result:'',goalIn=show&&res==='goal',happyS=show&&(goalIn),happyK=show&&res&&!goalIn;
  // الحارس يتبع القفازات ويميل وينط لها.
  if(!prizeOn){
   const h=g.hand,d=h.x,jump=clamp(h.y-1.1,0,1)*.55*(fly||show?1:.25);keeper.o.position.set(d*.72,happyK?Math.abs(Math.sin(t*9))*.4:jump,.1);keeper.o.rotation.set(0,0,fly||show?-d*.2:0);if(happyK)keeper.o.rotation.z=0;keeper.f.tick(t,phase==='aim'?.35:0,{happy:happyK});keeper.hands.position.set(d,h.y+(happyK?Math.abs(Math.sin(t*9))*.3:0),m?1.05:-.75);keeper.hands.scale.setScalar(m?1:1.5);{const w=!m||fly||show?.32:keeper.f.kid?.46:.86;keeper.hands.children.forEach((c,i)=>c.position.x+=((i?1:-1)*w-c.position.x)*Math.min(1,dt*14))}hud.classList.toggle('pnKeep',!m&&!end);net.visible=!m&&!show;net.position.set(d,h.y,-.7);net.scale.setScalar((P?GLOVE:gloveOf(g.s))+.12);keeper.hands.rotation.z=-d*.12*(fly||show?1:0);if(keeper.f.arms)keeper.f.arms.forEach((a,i)=>{a.rotation.x=-2.5;a.rotation.z=(i?-1:1)*.25-d*.12})
   // اللي يشوت يركض للكورة ويشوت.
   const w=P?RUN:g.mine?.42:1,u=run?clamp((P?n.u:g.u)/w,0,1):fly||show?1:0,lean=!P&&!g.mine&&run&&g.s<.62?Math.sign(g.shot.x)*.5:0;shooter.o.position.set((m&&wide?-1.35+u*.55:m?-.95+u*.4:-.5+u*.18)+lean*.4,happyS?Math.abs(Math.sin(t*9))*.6:0,SPOT+2-u*1.45);shooter.o.rotation.set(0,PI+lean*.9+(happyS?Math.sin(t*5)*.7+PI:0),0);shooter.f.tick(t+2,run?1:0,{happy:happyS});if(shooter.f.legs){kit.stride(shooter.f,t,run?1:0);if(fly&&(P?n.u:g.u)<.25)shooter.f.legs[1].rotation.x=-1.5}if(shooter.f.arms&&happyS)shooter.f.arms.forEach(a=>a.rotation.x=-2.8)
  }
  // الكورة.
  if((P?g.live:g.shot)!==lastLive){lastLive=P?g.live:g.shot;if(phase!=='show')after=null}if(phase==='aim'||phase==='ready'||phase==='tell')after=null;
  let b=ballAt();if(show&&after){after.t+=dt;const q=after.t,l=after.l;b={x:l.x+after.x*q*.9,y:Math.max(R,l.y+2.6*q-6*q*q),z:after.z*q}}else if(goalIn){const q=Math.min(1.2,P?n.u:g.u);b.z=-Math.min(1.15,q*5);b.y=Math.max(R,b.y-Math.max(0,q-.15)**2*7)}else if(show&&res==='out'){const q=P?n.u:g.u;b.z=-q*9;b.y+=q*1.4-q*q}
  bg.visible=!prizeOn;bg.position.set(b.x,b.y,b.z);if(fly||show&&after)bb.rotation.x-=dt*(m?16:-16);else if(!show)bb.rotation.set(0,m?0:PI,0);shade.position.set(b.x,.03,b.z);shade.scale.setScalar(.9/(1+b.y*.35));shade.visible=!prizeOn;
  // الدايرة والدرب.
  const aim=m&&(phase==='aim'||run);ring.visible=aim;if(aim){const r=P?g.lock===n.k?g.shot:g.ring:run?g.shot:g.ring;ring.position.set(r.x,r.y,.2);ring.rotation.z=t*1.4;ring.scale.setScalar(1+Math.sin(t*7)*.06);ringM.color.set(Math.abs(r.x)>HALF-.1||r.y>TOP-.1?'#ff5d73':'#ffe26a');dots.forEach((d,i)=>{const q=spotAt({...r,bend:0},(i+1)/8);d.position.set(q.x,q.y,q.z);d.visible=phase==='aim'})}else dots.forEach(d=>d.visible=false);
  const st=!P&&g.star&&g.mine&&!(show&&(g.lucky||g.u>.6))?g.star:null;star.visible=!!st;if(st){star.position.set(st.x,st.y+Math.sin(t*4)*.05,-.15);star.rotation.y=t*2.6}
  // الكاميرا: ورا الكورة يوم يشوت، وورا القول يوم يصد، وقدام الفايز بالنهاية.
  const tall=view.wide<.8,half=Math.atan(Math.tan(view.base*PI/360)*view.wide),fit=(HALF+.5)/Math.tan(half),land=innerHeight<500;let px,py,pz,lx,ly,lz;
  if(prizeOn){const d=tall?8.6:wide?12.4:8.4,A=Math.sin(t*.5)*.28;px=Math.sin(A)*d;py=2.9;pz=SPOT-1.5+Math.cos(A)*d;lx=0;ly=tall?2.7:2.35;lz=SPOT-1.5}
  else if(m||phase==='tell'){const z=wide?13.4:Math.max(SPOT+5,fit);px=0;py=tall?3.6:wide?1.95:3;pz=z;lx=0;lz=0;ly=wide?.35:py-z*Math.tan(Math.max(Math.atan((py-.75)/z),Math.atan(py/(z-SPOT))-view.base*PI/360*.82))}
  else{const z=wide?10.5:Math.max(7,fit*.88);px=0;py=.3*(z+SPOT)+.5;pz=-z;lx=0;ly=tall?1.9:wide?1.1:1.3;lz=wide?1.2:.6}
  ground.back.visible=m||prizeOn||phase==='tell';ground.front.visible=!ground.back.visible;ground.mesh2.visible=ground.back.visible;
  const jit=ctx.reduce?0:Math.sin(t*70)*shake*.22;cam.position.set(px+jit,py,pz);cam.lookAt(lx+jit,ly,lz);
  // حفلة الكاس: الفايز يرفعه.
  hud.classList.toggle('pnPrize',!!prizeOn);if(prizeOn&&champ){champ.forEach((i,q)=>{const w=who(i),x=(q-(champ.length-1)/2)*1.5;w.o.visible=true;w.o.position.set(x,Math.abs(Math.sin(t*5+q))*.35,SPOT-1.5);w.o.rotation.set(0,Math.sin(t*2+q)*.3,0);w.f.tick(t,0,{happy:true});if(w.f.arms)w.f.arms.forEach(a=>a.rotation.x=-2.9)});prize.g.position.set(0,2.25+Math.abs(Math.sin(t*5))*.35,SPOT-1.5);prize.g.scale.setScalar(.85);prize.g.rotation.y=t*1.3;prize.tick(t);if(Math.random()<dt*9&&!ctx.reduce)view.burst((Math.random()*2-1)*2.5,4.4,SPOT-1.5,5,['#ffd23f','#ff9ecb','#5ef0bf','#8fe3ff','#fff'],{up:1,spread:2,life:1.6,size:.12,g:3})}else prize.g.position.y=-20;
  ground.tick(t,dt,joy>0);
  // يد تعلّم أول مرة: يسحب للقول، وبعدها يحرك القفازات.
  const teach=(P?told.r0===undefined&&g.now.r===0&&g.now.j<2:cup.w<2&&g.n<4)&&!end?aiming()&&!shotsN&&!F?'shoot':!m&&moved<12&&(phase==='run'||phase==='ready'||phase==='aim')?'keep':'':'';if(hand.dataset.k!==teach){hand.dataset.k=teach;hand.className='pnHand '+teach}
 };
 view.go();
 return{game:g,view,stop(){gone=true;removeEventListener('keydown',key);removeEventListener('keyup',key);view.stop()}}
}
