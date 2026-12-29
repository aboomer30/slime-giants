// جزيرتي: يبني الطفل بالمكعبات اللي يبيه، ويمشي داخله. نفس المكان لزيارة صاحبه وللبناء مع الربع.
// القواعد بـplay/isle.mjs، والنقشات والأشياء بـobby/blockart.mjs.
import {T,makeKit,makeView,makeStick} from './kit.mjs';
import {makePet} from './kid.mjs';
import {buildBlocks,propOf,propSet} from './blockart.mjs';
import * as Rules from '../play/isle.mjs';
import {KINDS,PLANS,G,H,GROW,NEED,OPEN,WIDE,EDITS,BACK,LONG,Isle,Walker,Ghost,Crew,Mail,parcels,palette,level,at,idx,turned,SLIME,LAMP,LANTERN,DTOP} from '../play/isle.mjs';
const PI=Math.PI,TAU=PI*2,clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),ar=n=>Number(n).toLocaleString('en'),wrap=a=>Math.atan2(Math.sin(a),Math.cos(a)),MID=G/2;
const GLOW=['#ffd23f','#5ef0bf','#ff9ecb','#8fe3ff'],PARTY=['#ffd23f','#ff9ecb','#5ef0bf','#8fe3ff','#ffffff'],NOTES=[523,587,659,698,784,880,988,1047],TINY=['#7be0a6','#ff9ecb','#8fe3ff','#ffd23f','#c9a2ff'],DOORS=['door0','door1'].map(at),MARK={flower:'🌸',tree:'🌳',palm:'🌴',fence:'🚧',slime:'🫠',flag:'🚩',lantern:'🏮',door0:'🚪',lamp:'💡',jump:'🦘',note:'🎵',water:'💧'};
const thumbs=new Map,SVG=(d,w=48)=>`<svg viewBox="0 0 ${w} 48" aria-hidden="true">${d}</svg>`,TURN='<path d="M38 24a14 14 0 1 1-5-11" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"/><path d="M38 4v13H25z" fill="#fff"/>',
 ICON={left:SVG(`<g transform="translate(48 0) scale(-1 1)">${TURN}</g>`),right:SVG(TURN),undo:SVG('<path d="M12 18h17a10 10 0 0 1 0 20H16" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"/><path d="M4 18 17 7v22z" fill="#fff"/>'),near:SVG('<circle cx="20" cy="20" r="13" fill="none" stroke="#fff" stroke-width="6"/><path d="M30 30 42 42" stroke="#fff" stroke-width="7" stroke-linecap="round"/>'),jump:SVG('<path d="M24 5 42 25H31V41H17V25H6Z" fill="#fff" stroke="#24103c" stroke-width="4" stroke-linejoin="round"/>'),roof:SVG('<path d="M6 25 24 8l18 17" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="5 9"/><path d="M12 27v15h24V27" fill="none" stroke="#fff" stroke-width="6" stroke-linejoin="round"/>'),
  plan:SVG('<path d="M5 8h38v32H5z" fill="#3fa2ff" stroke="#fff" stroke-width="4" stroke-linejoin="round"/><path d="M13 27 24 16l11 11M17 25v9h14v-9" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="5 6"/>'),wipe:SVG('<path d="M6 30 24 10q3-3 6 0l10 9q3 3 0 6L26 40H14Z" fill="#ff9ecb" stroke="#fff" stroke-width="4" stroke-linejoin="round"/><path d="M16 20 32 34" stroke="#fff" stroke-width="4"/><path d="M8 43h32" stroke="#fff" stroke-width="4" stroke-linecap="round"/>')};
export function openIsle(host,ctx){
 const D=ctx.isle,P=ctx.party,kit=makeKit(),order=P?[P.slot,...P.peers().map(p=>p.slot)].sort((a,b)=>a-b):[0],mine=!P&&D.mode==='mine',owner=P?P.slot===order[0]:mine,may=!!P||mine;D.use?.(Rules);
 const view=makeView(host,kit,{label:mine?'جزيرتي':'جزيرة صاحبي',sky:'day',fog:[60,190],fov:[60,50,44],state:()=>game});if(!view)return{stop(){}};
 const {scene,cam,hud,box,cv}=view,{mesh,lined,toon,flat,geo,small,ball,tube,cone,puck,slab}=kit,V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
 const data=D.data();let I=new Isle(P&&!owner?'':data.c,P&&!owner?0:data.g),crew=P?new Crew(I,{slot:P.slot,owner}):null,walk=new Walker(I);if(P)walk.x=MID+(order.indexOf(P.slot)-(order.length-1)/2)*1.1;const mail=P&&!owner?new Mail:null,base=P&&owner?parcels(I):[];if(P)crew.begin(order[0]);let ready=!mail;
 const game={get isle(){return I},get p(){return walk},get data(){return data},get ready(){return ready},get crew(){return crew},mine,may,mode:'',tool:'put',sel:at('wood'),ghost:null,night:false,cut:H,yaw:0,zoom:1};
 /* ---------- المكان ---------- */
 const world=new T.Group;world.position.set(-MID,0,-MID);scene.add(world);let land=null,blocks=null,dirty=true;const quad=geo('isQ',()=>new T.PlaneGeometry(1,1)),lights=scene.children.filter(o=>o.isLight).map(o=>[o,o.intensity]),dome=scene.children.find(o=>o.renderOrder===-2),dawn=Object.fromEntries(['a','b','c'].map(k=>[k,dome.material.uniforms[k].value.clone()])),dusk={a:new T.Color('#0b0730'),b:new T.Color('#1f1660'),c:new T.Color('#4a3796')},fogDay=scene.fog.color.clone(),fogNight=new T.Color('#3a2b7a');let dim=0;
 const sea=mesh(geo('isSea',()=>new T.CircleGeometry(230,48).rotateX(-PI/2)),toon('#3fb4ee'),scene,0,-1.5,0),foam=[];
 // الأرض تكبر، ومعاها يتغير اللي حولها: نخل، وقارب، ومنارة، وقوس قزح.
 function ground(){
  if(land)kit.drop(land);foam.length=0;const s=I.size,g=land=new T.Group,z=I.grow;scene.add(g);
  const still=new T.Group;g.add(still);mesh(slab(s+7,s+7,1.6,4.4,.5),toon('#f7dc9e'),still,0,-.06,0);mesh(slab(s+3.4,s+3.4,1.2,2.4,.3),toon('#fbe7b6'),still,0,-.02,0);
  const palm=(x,q,k=1)=>{const p=propOf(kit,'palm');p.position.set(x,-.05,q);p.scale.setScalar(1.25*k);p.rotation.y=x*2+q;still.add(p)},e=s/2+2.1;palm(-e,-e);palm(e,-e+1.5,.85);if(z>0){palm(e,e,.9);palm(-e-.3,2,.8)}if(z>1){palm(-e,e,1.05);palm(2,-e-.5,.95)}
  for(const [x,q,r] of [[-e+3,-e-.2,.5],[e-.2,-3,.42],[-e-.2,-4,.36]])lined(ball,toon('#b9bfd2'),still,x,.1,q,r*1.3,r,r,.03);
  // قارب صغير، ورصيف من ثاني حجم.
  const b=new T.Group;b.position.set(e+3.4,-1.3,4);lined(ball,toon('#d9604a'),b,0,.3,0,1,.5,1.9,.04);mesh(slab(1.5,3,.1,.7,.03),toon('#f4c98a'),b,0,.72,0);lined(tube,toon('#a5623a'),b,0,1.5,0,.07,2,.07,.02);const sail=mesh(geo('isSail',()=>{const h=new T.Shape();h.moveTo(0,0);h.lineTo(1.3,0);h.lineTo(0,1.7);return new T.ExtrudeGeometry(h,{depth:.05,bevelEnabled:false}).rotateY(PI/2)}),toon('#fffaf2'),b,0,.95,-.1);sail.scale.z=-1;g.add(b);g.userData.boat=b;
  if(z>0)for(let i=0;i<4;i++)lined(slab(1.7,.8,.18,.1,.04),toon(i%2?'#d9944e':'#c98444'),still,e+1+i*.05,.12-i*.02,4.4-i*.86+1,1,1,1,.02);
  if(z>1){const t=new T.Group;t.position.set(-e-7,-1.5,-e-5);still.add(t);lined(puck(3,1.6,.4),toon('#b9bfd2'),t,0,1.4,0);for(let i=0;i<4;i++)lined(tube,toon(i%2?'#fffaf2':'#ff4f62'),t,0,2.3+i*1.7,0,1.25-i*.13,1.75,1.25-i*.13,.04);lined(tube,flat('#ffe27a'),t,0,9.1,0,.72,1,.72,.03);lined(cone,toon('#ff4f62'),t,0,10,0,1.1,1,1.1,.04)}
  if(z>2){const r=new T.Group;r.position.set(4,-6,-58);['#ff5d73','#ff9f45','#ffe14d','#5fe08a','#58b8ff','#a678ff'].forEach((c,i)=>mesh(geo('isBow'+i,()=>new T.TorusGeometry(34-i*1.5,.78,6,48,PI)),flat(c,{fog:false}),r));g.add(r)}
  kit.bake(still);
  for(let i=0;i<3;i++){const m=mesh(geo('isFoam'+s,()=>{const w=s+8.4,h=new T.Shape,k=new T.Path,put=(o,q,r)=>{o.moveTo(-q+r,-q);o.lineTo(q-r,-q);o.quadraticCurveTo(q,-q,q,-q+r);o.lineTo(q,q-r);o.quadraticCurveTo(q,q,q-r,q);o.lineTo(-q+r,q);o.quadraticCurveTo(-q,q,-q,q-r);o.lineTo(-q,-q+r);o.quadraticCurveTo(-q,-q,-q+r,-q)};put(h,w/2,5);put(k,w/2-.5,4.8);h.holes.push(k);return new T.ShapeGeometry(h,8).rotateX(-PI/2)}),new T.MeshBasicMaterial({color:'#e8fbff',transparent:true,opacity:.6,depthWrite:false}),g,0,-1.42,0);foam.push(m)}
  // أرض البناء: عشب بمربعات.
  const lawn=mesh(geo('isLawn',()=>new T.PlaneGeometry(1,1).rotateX(-PI/2)),geo('isLawnM'+s,()=>{const t=kit.paint('isLawnT'+s,128,128,c=>{for(let i=0;i<4;i++){c.fillStyle=(i%2)^(i>>1)?'#79dc72':'#6bd066';c.fillRect(i%2*64,(i>>1)*64,64,64)}}).clone();t.repeat.set(s/2,s/2);t.needsUpdate=true;return new T.MeshToonMaterial({map:t,gradientMap:kit.steps})}),g,0,.005,0,s,1,s);lawn.renderOrder=-1
 }
 /* ---------- المكعبات والأشياء ---------- */
 const sets=Object.fromEntries(['flower','tree','palm','fence','slime','flag','lantern','door'].map(k=>[k,propSet(kit,world,k)])),spots={},swing=new Map;
 const halo=new T.InstancedMesh(quad,new T.MeshBasicMaterial({map:kit.paint('isHalo',64,64,c=>{const g=c.createRadialGradient(32,32,2,32,32,32);g.addColorStop(0,'#ffe9a0');g.addColorStop(.35,'#ffc85a88');g.addColorStop(1,'#ffb52e00');c.fillStyle=g;c.fillRect(0,0,64,64)}),transparent:true,depthWrite:false,blending:T.AdditiveBlending}),60);halo.frustumCulled=false;halo.renderOrder=5;halo.count=0;world.add(halo);
 function remake(){
  dirty=false;if(blocks){blocks.removeFromParent();blocks.children.forEach(m=>m.geometry.dispose())}blocks=buildBlocks(kit,I,{cut:game.cut,night:game.night});world.add(blocks);
  for(const k in sets)spots[k]=[];spots.halo=[];const b=I.b,top=Math.min(H,game.cut)*G*G;
  for(let i=0;i<top;i++){const k=b[i];if(!k)continue;const x=i%G+.5,z=Math.floor(i/G)%G+.5,y=Math.floor(i/G/G),q=KINDS[k];if(k===LAMP||k===LANTERN)spots.halo.push([x,y+.5,z]);if(q.shape==='d')spots.door.push([x,y,z,q.turn,i]);else if(q.shape==='p')spots[q.id].push([x,y,z,0,i])}
  for(const k in sets){const l=spots[k],h=sets[k].fit(l.length);if(k==='door'||k==='slime'||!h)continue;l.forEach(([x,y,z,,i],n)=>{const a=k==='fence'?turnOf(x,y,z):(i*2.4)%TAU,s=k==='tree'||k==='palm'?.92+(i*7%5)*.04:1;h.put(n,x,y,z,s,a)})}
  spots.slime.forEach((s,n)=>sets.slime.herd.dye(n,(data.slimes||TINY)[n%(data.slimes?.length||5)]||TINY[n%5]))
 }
 // السور يلحق جيرانه: على طول x أو z.
 const turnOf=(x,y,z)=>{const F=at('fence'),X=Math.floor(x),Z=Math.floor(z),on=(a,c)=>{const k=I.get(a,y,c);return k===F||KINDS[k].shape==='c'};return on(X,Z-1)||on(X,Z+1)?on(X-1,Z)||on(X+1,Z)?0:PI/2:0};
 const drop=[],popM=new T.InstancedMesh(geo('isPop',()=>new T.BoxGeometry(1,1,1)),new T.MeshBasicMaterial({transparent:true,opacity:.75,depthWrite:false}),40),Mx=new T.Matrix4,Q0=new T.Quaternion,A=V(),B=V(),C=new T.Color;popM.frustumCulled=false;popM.count=0;popM.renderOrder=4;world.add(popM);
 const pop=(i,k)=>{if(drop.length<40)drop.push({x:i%G+.5,y:Math.floor(i/G/G)+.5,z:Math.floor(i/G)%G+.5,c:KINDS[k].c||'#ffffff',t:0})};
 /* ---------- الناس ---------- */
 const cast=(slot,look,ring=P)=>{const g=new T.Group,b=new T.Group;world.add(g);g.add(b);const f=kit.kid(look,b);if(ring){const r=mesh(geo('who',()=>new T.RingGeometry(.42,.56,30).rotateX(-PI/2)),flat(GLOW[slot],{transparent:true,opacity:.9,depthWrite:false}),g,0,.06,0);r.renderOrder=1}const shade=kit.shadow(world,1),pet=new T.Group;world.add(pet);if(look.pet)makePet(T,kit,look,pet);return{g,b,f,shade,pet,slot,x:MID,y:0,z:MID,a:PI,v:0,up:0,flip:0,px:0,pz:0,py:0,first:true}};
 const me=cast(P?P.slot:0,ctx.look),pals=new Map,friend=!P&&!mine?cast(1,D.look,false):null,gift=friend&&!D.took()?present():null;
 function present(){const g=new T.Group;world.add(g);lined(slab(.8,.8,.7,.1),toon('#ff5d8f'),g,0,.7,0);lined(slab(.88,.88,.2,.1,.06),toon('#ffd23f'),g,0,.86,0);mesh(slab(.18,.84,.72,.03,.01),toon('#ffd23f'),g,0,.71,0);for(const s of [-1,1]){const r=lined(ball,toon('#5ef0bf'),g,s*.17,1,0,.19,.12,.1,.02);r.rotation.z=s*.5}return g}
 // مكان فاضي على الأرض قريب من نقطة.
 const clear=(x,z)=>{let best=[x,z],far=1e9;for(let a=I.off;a<G-I.off;a++)for(let c=I.off;c<G-I.off;c++){const d=(a+.5-x)**2+(c+.5-z)**2;if(d<far&&![-1,0,1].some(i=>[-1,0,1].some(j=>I.solid(a+i,0,c+j)||I.get(a+i,0,c+j)))){far=d;best=[a+.5,c+.5]}}return best};
 // اللي باقي من الخطة: مكعبات شفافة، والقطعة الجاية تنبض.
 const ghosts=new Map,gGeo=geo('isGhost',()=>new T.BoxGeometry(.94,.94,.94));
 const shade=(key,l,next)=>{let g=ghosts.get(key);if(!g){const a=new T.InstancedMesh(gGeo,new T.MeshBasicMaterial({transparent:true,opacity:.42,depthWrite:false}),300),z=new T.InstancedMesh(gGeo,new T.MeshBasicMaterial({transparent:true,colorWrite:false}),300),n=new T.InstancedMesh(gGeo,new T.MeshBasicMaterial({transparent:true,opacity:.8}),24);z.instanceMatrix=a.instanceMatrix;for(const m of [n,z,a])m.frustumCulled=false;n.renderOrder=2;z.renderOrder=3;a.renderOrder=4;world.add(n,z,a);ghosts.set(key,g={a,n,z})}
  let i=0,j=0;const hot=new Set(next.map(c=>c[0]));for(const [c,k] of l){if(KINDS[k].shape==='t')continue;Mx.compose(A.set(c%G+.5,Math.floor(c/G/G)+.5,Math.floor(c/G)%G+.5),Q0,B.set(1,1,1));C.set(KINDS[k].c||'#ffffff');if(hot.has(c)&&j<24){g.n.setMatrixAt(j,Mx);g.n.setColorAt(j++,C)}else if(i<300){g.a.setMatrixAt(i,Mx);g.a.setColorAt(i++,C)}}
  g.a.count=g.z.count=i;g.n.count=j;for(const m of [g.a,g.n]){m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true}g.set=new Set(l.map(c=>c[0]))};
 const hush=key=>{const g=ghosts.get(key);if(g){g.a.count=g.z.count=g.n.count=0;g.set=null}};
 const floats=[],rise=(e,x,y,z,s=.6)=>{const m=mesh(quad,geo('isE'+e,()=>new T.MeshBasicMaterial({map:kit.paint('isE'+e,96,96,c=>{c.font='72px sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(e,48,52)}),transparent:true,depthWrite:false})),world,x,y,z,s);m.renderOrder=6;floats.push({m,t:0,s,x,y,z})};
 /* ---------- الشاشة ---------- */
 hud.classList.add('fr','hm','is');hud.innerHTML=`<div class="frTop">${P?'<b class="frTime" dir="ltr"></b>':''}</div>${mine?'<div class="isUp" hidden><b></b><i><u></u></i><span></span></div>':''}<div class="v3Say" aria-live="polite"></div>${friend?'<b class="hmWho"></b>':''}
 <button class="isMoon" data-is="night" aria-label="ليل أو نهار">🌙</button>${may?`<button class="hmFix isGo" data-is="build" aria-label="ابنِ">🧱</button>`:''}
 <div class="isSide" hidden><button data-is="left" aria-label="لف يسار">${ICON.left}</button><button data-is="right" aria-label="لف يمين">${ICON.right}</button><button data-is="near" aria-label="قرّب أو بعّد">${ICON.near}</button><button data-is="cut" aria-label="بيّن السقف" hidden>${ICON.roof}</button></div>
 <div class="isBar" hidden><div class="isTools"><button data-is="walk" class="ok" aria-label="امشِ بجزيرتك">🚶</button><button data-is="wipe" aria-label="امسح" aria-pressed="false">${ICON.wipe}</button><button data-is="undo" aria-label="رجّع خطوة">${ICON.undo}</button><button data-is="plans" aria-label="خطط جاهزة">${ICON.plan}</button>${mine?'<button data-is="grow" aria-label="كبّر الجزيرة">⬆️</button>':''}</div><div class="isPal"></div></div>
 <div class="hmPick isPlans" hidden></div><div class="frDo"><button class="frJump" aria-label="نط">${ICON.jump}</button></div>`;
 const $=q=>hud.querySelector(q),say=$('.v3Say'),bar=$('.isBar'),pal=$('.isPal'),side=$('.isSide'),up=$('.isUp'),sheet=$('.isPlans'),go=$('.isGo'),doBox=$('.frDo'),jumpB=$('.frJump'),stick=makeStick(view);if(friend)$('.hmWho').textContent=D.name||'';
 let sayT=0,told={},gone=false,over=false,placed=0,undo=[],stroke=null,camP=null,camL=V(),focus=V(MID,0,MID),pitch=.62,showTop=false,inside=0,yawTo=0,sent=-9,part=0,joy=0,shotQ=[],hint=0,saveT=0,built=0,seenGift=false,last='';
 const tell=(h,s=1.4)=>{say.innerHTML=h;say.classList.remove('on');void say.offsetWidth;say.classList.add('on');sayT=s},voice=(k,once=false)=>{if(once&&told[k])return;told[k]=1;ctx.say?.(k)},busy=()=>gone||over||!ready||P&&P.time()<0;
 const store=(now=false)=>{if(!mine&&!P)return;saveT=now?0:1.2;if(!now)return;const own=mine||owner;if(own){data.c=I.pack();data.g=I.grow}D.keep(data,own)};
 /* ---------- التغيير ---------- */
 // كل تغيير يمر من هني: ينحط، وينحفظ للرجوع خطوة، وينرسل للربع.
 function change(l,{quiet=false,back=false}={}){
  if(P){l=l.filter(([i])=>crew.may(i,P.slot));if(!l.length)return 0}
  const was=l.map(([i])=>[i,I.b[i]]);let n=0;if(P)n=crew.mine(l,P.time());else for(const [i,k] of l)if(I.set(i,k)!==k)n++;
  if(!back){if(stroke)stroke.push(...was);else undo.push(was);if(undo.length>40)undo.shift()}
  const add=l.filter(([,k])=>k&&k!==DTOP);for(const [i,k] of add)pop(i,k);if(!quiet&&l.length){const [i,k]=add[0]||l[0],x=i%G+.5-MID,y=Math.floor(i/G/G)+.5,z=Math.floor(i/G)%G+.5-MID;if(add.length){ctx.sound('plop');ctx.tone(330+y*46);view.burst(x,y,z,5,[KINDS[k].c,'#ffffff'],{up:2.4,spread:2.2,life:.45,size:.1})}else{ctx.tone(240);view.burst(x,y,z,8,['#ffffff',KINDS[was[0][1]].c||'#ffffff'],{up:3,spread:2.6,life:.5,size:.12})}}
  if(!back&&add.length)count(add.length);dirty=true;walk.free();store();return n
 }
 // كل ما بنى أكثر انفتحت مكعبات يديدة.
 function count(n){
  const a=level(data.n);data.n+=n;placed+=n;if(P)P.score(placed);
  const b=level(data.n);if(b>a){const got=OPEN.slice(a+1,b+1).flat(),c=D.level?.(b)||0;for(const id of got)queue(id);tell(`🎉<br><small class="isNew">${got.map(id=>`<img alt="" data-shot="${id}" src="${thumbs.get(id)||BLANK}">`).join('')}</small>${c?`<br><small><sg-coin></sg-coin> <bdi dir="ltr">+${ar(c)}</bdi></small>`:''}`,3);voice('is-new');ctx.sound('win');joy=1.4;list()}progress()
 }
 const progress=()=>{if(!up)return;const l=level(data.n),q=NEED[l+1];up.hidden=game.mode!=='build'||!q;if(!q)return;up.querySelector('b').textContent=`🧱 ${ar(data.n)}/${ar(q)}`;up.querySelector('u').style.width=clamp((data.n-NEED[l])/(q-NEED[l]),.03,1)*100+'%';const s=up.querySelector('span');if(s.dataset.l!==String(l)){s.dataset.l=l;s.innerHTML=OPEN[l+1].map(id=>`<img alt="" data-shot="${id}" src="${thumbs.get(id)||BLANK}">`).join('');OPEN[l+1].forEach(queue)}};
 const back1=()=>{const l=undo.pop();if(!l){ctx.tone(180);return}change(l.reverse(),{back:true});ctx.sound('plop');plan()};
 /* ---------- الصور ---------- */
 const BLANK='data:image/gif;base64,R0lGODlhAQABAAAAACw=',thumbCam=new T.PerspectiveCamera(28,1,.1,80),thumbScene=new T.Scene;thumbScene.add(new T.HemisphereLight('#ffffff','#b48bff',1.6));{const s=new T.DirectionalLight('#fff4dd',1.6);s.position.set(4,9,8);thumbScene.add(s)}
 function queue(id){if(!thumbs.has(id)&&!shotQ.includes(id))shotQ.push(id)}
 function shoot(){
  const id=shotQ.shift();if(id===undefined)return;if(!thumbs.has(id)){
   const g=new T.Group,J=new Isle,plan=id[0]==='#'?PLANS[+id.slice(1)]:null,K=KINDS[at(id)],own=[];if(plan)for(const [x,y,z,k] of plan.cells)J.set(idx(x,y,z),k);else if(K.shape!=='p'&&K.shape!=='d')J.set(idx(0,0,0),at(id));
   if(J.n){const m=buildBlocks(kit,J,{floor:false});own.push(...m.children);g.add(m)}
   const prop=(q,x,y,z,a=0)=>{const o=propOf(kit,q);if(q==='slime')o.traverse(m=>{if(m.isMesh&&m.material===toon('#ffffff'))m.material=toon('#5ef0bf')});o.position.set(x,y,z);o.rotation.y=a;g.add(o)};if(plan)for(const [x,y,z,k] of plan.cells){const q=KINDS[k];if(q.shape==='d')prop('door',q.turn?x+.5:x+.04,y,q.turn?z+.96:z+.5,q.turn?PI/2:0);else if(q.shape==='p')prop(q.id,x+.5,y,z+.5)}else if(K.shape==='d')prop('door',0,0,0);else if(K.shape==='p')prop(K.id,0,0,0);
   thumbScene.add(g);const bx=new T.Box3().setFromObject(g),c=bx.getCenter(V()),r=bx.getSize(V()).length()/2*(plan?.86:.94);thumbCam.position.set(c.x+r*(plan?1.9:2.2),c.y+r*(plan?1.5:2),c.z+r*3.6);thumbCam.lookAt(c);
   const n=Math.min(cv.width,cv.height,264),px=view.gl.getPixelRatio();thumbScene.background=new T.Color(plan?'#bfe9ff':'#5a3a92');view.gl.setViewport(0,0,n/px,n/px);view.gl.render(thumbScene,thumbCam);const o=document.createElement('canvas');o.width=o.height=132;o.getContext('2d').drawImage(cv,0,cv.height-n,n,n,0,0,132,132);thumbs.set(id,o.toDataURL('image/webp',.8));view.gl.setViewport(0,0,cv.width/px,cv.height/px);own.forEach(m=>m.geometry.dispose());kit.drop(g)
  }
  hud.querySelectorAll(`[data-shot="${CSS.escape(id)}"]`).forEach(i=>{i.src=thumbs.get(id)})
 }
 const img=id=>{queue(id);return`<img alt="" data-shot="${id}" src="${thumbs.get(id)||BLANK}">`};
 function list(){if(!may)return;const x=pal.scrollLeft;pal.innerHTML=palette(data.n).map(id=>`<button data-kind="${id}" aria-label="مكعب" aria-pressed="${game.tool==='put'&&at(id)===game.sel}">${img(id)}${MARK[id]&&['jump','note'].includes(id)?`<i>${MARK[id]}</i>`:''}</button>`).join('');pal.scrollLeft=x;$('[data-is=wipe]').setAttribute('aria-pressed',game.tool==='wipe')}
 /* ---------- الخطط ---------- */
 const open=()=>3+PLANS.filter((_,i)=>data.p>>i&1).length;
 function plans(on=sheet.hidden){
  sheet.hidden=!on;bar.hidden=on||game.mode!=='build';side.hidden=bar.hidden;if(!on)return;const today=mine&&!data.day?D.idea?.(open()):-1;
  sheet.innerHTML=`<b class="hmBig">${ICON.plan}</b><div>${PLANS.map((p,i)=>{const no=i>=open()&&!P;return`<button data-plan="${i}" class="${no?'lock':''}" aria-label="خطة ${ar(i+1)}">${img('#'+i)}${no?'<i>🔒</i>':data.p>>i&1?'<i>⭐</i>':i===today?'<i>🎁</i>':''}</button>`}).join('')}${game.ghost?'<button data-plan="-1" aria-label="شيل الخطة">✕</button>':''}</div>`;voice('is-plan',true)
 }
 function choose(i){
  if(i<0){game.ghost=null;hush('me');return plans(false)}if(i>=open()&&!P){voice('is-lock');ctx.tone(180);return}
  const r=((Math.round(yawTo/(PI/2))%4)+4)%4,g=Ghost.find(I,i,focus.x,focus.z,r)||[1,2,3].map(k=>Ghost.find(I,i,MID,MID,(r+k)%4)).find(Boolean);
  if(!g){voice('is-room');tell('🏝️⬆️',1.6);ctx.tone(180);return}
  game.ghost=g;game.tool='put';plans(false);list();plan();frame(g);voice('is-fill');ctx.sound('bell')
 }
 // الخطة كلها تبين بالشاشة، والطفل يوقف برّاها.
 function frame(g){focus.set(g.x+g.w/2,PLANS[g.n].h*.3,g.z+g.d/2);game.zoom=clamp(Math.max(g.w,g.d,PLANS[g.n].h)/(view.wide<.8?5.6:8),1,2.1);
  if(walk.x>g.x-.5&&walk.x<g.x+g.w+.5&&walk.z>g.z-.5&&walk.z<g.z+g.d+.5)for(const [x,z] of [[g.x+g.w/2,g.z+g.d+1],[g.x+g.w+1,g.z+g.d/2],[g.x-1,g.z+g.d/2],[g.x+g.w/2,g.z-1]])if(I.mine(Math.floor(x),0,Math.floor(z))&&!I.bump(x,0,z)){Object.assign(walk,{x,z,y:0,vy:0});break}}
 // يرسم الباقي، ولما تكمل يفرح.
 function plan(){
  const g=game.ghost;if(!g)return;const l=g.left;if(l.length)return shade('me',l,g.next());
  hush('me');game.ghost=null;const n=g.n,first=!(data.p>>n&1);joy=2;ctx.sound('win');voice('is-done');for(let i=0;i<3;i++)view.burst(g.x+g.w/2-MID+(i-1)*2,PLANS[n].h+.6,g.z+g.d/2-MID,16,PARTY,{up:7,spread:5,life:1.2,size:.16});
  const got=!P&&D.done?D.done(n,first,D.idea?.(open())===n):0;data.p|=1<<n;tell(`🎉${got?`<br><small><sg-coin></sg-coin> <bdi dir="ltr">+${ar(got)}</bdi></small>`:''}`,2.2);store(true)
 }
 const fill=g=>{const l=g.next();stroke=[];const n=change(l);if(stroke.length)undo.push(stroke);stroke=null;return n};
 /* ---------- البناء بالإصبع ---------- */
 const ray=new T.Raycaster,ND=new T.Vector2;
 const cast2=(x,y)=>{const r=cv.getBoundingClientRect();ND.set((x-r.left)/r.width*2-1,1-(y-r.top)/r.height*2);ray.setFromCamera(ND,cam);const o=ray.ray.origin,d=ray.ray.direction;return[o.x+MID,o.y,o.z+MID,d.x,d.y,d.z]};
 const hitAt=(x,y)=>{const also=new Set;for(const [,g] of ghosts)if(g.set)for(const i of g.set)also.add(i);return I.ray(...cast2(x,y),{cut:game.cut,also:also.size?also:null})};
 let act=null;const pts=new Map;
 // أول ضغطة تحدد: خطة، أو حط، أو امسح، وعلى أي سطح. والسحب يكمل على نفس السطح.
 function start(x,y){
  act=null;const h=hitAt(x,y);if(!h||busy())return;const g=game.ghost;
  if(h.also&&game.tool==='put'){for(const q of [game.ghost,...[...pals.values()].map(o=>o.ghost)])if(q&&q.left.some(c=>c[0]===idx(h.x,h.y,h.z))){fill(q);plan();act={kind:'fill'};return}}
  if(g&&g.fresh&&h.ground&&game.tool==='put'){const nx=Math.round(h.x-g.w/2),nz=Math.round(h.z-g.d/2),q=Ghost.find(I,g.n,nx+g.w/2,nz+g.d/2,g.r);if(q){game.ghost=q;plan();ctx.tone(420);frame(q)}act={kind:'move'};return}
  stroke=[];const wipe=game.tool==='wipe';if(wipe&&h.ground){stroke=null;return}const c=wipe?[h.x,h.y,h.z]:[h.x+h.n[0],h.y+h.n[1],h.z+h.n[2]],ax=h.n[0]?0:h.n[1]?1:2;act={kind:wipe?'wipe':'put',ax,c,side:h.n[ax],h,done:new Set};if(!lay(...c)&&!wipe)no(c)
 }
 const look=h=>{const k=.45;focus.x+=(clamp(h.x+.5,I.off+2,G-I.off-2)-focus.x)*k;focus.z+=(clamp(h.z+.5,I.off+2,G-I.off-2)-focus.z)*k;focus.y+=(clamp(h.y,0,H-3)*.8-focus.y)*k};
 const no=c=>{ctx.tone(160);if(I.n>=Rules.MAX||I.pack().length>LONG-40){voice('is-full',true);tell('🧱✋',1)}else if(!I.mine(...c)&&c[1]<H&&mine&&I.grow<3)$('[data-is=grow]')?.classList.add('hot')};
 function lay(x,y,z){
  const key=x+','+y+','+z;if(act.done.has(key))return true;act.done.add(key);if(act.kind==='wipe'){const l=I.wipe(x,y,z);if(!l||P&&!l.some(([i])=>crew.may(i,P.slot))){ctx.tone(160);return false}change(l);if(game.ghost)plan();return true}
  if(game.sel===SLIME&&(spots.slime?.length||0)>=8){tell('🫠✋',.9);return false}if(I.n%50===0&&I.pack().length>LONG-60)return false;
  const l=I.put(x,y,z,game.sel,yawTo);if(!l)return false;change(l);if(game.ghost)plan();return true
 }
 function drag(x,y){
  if(!act||!stroke||busy())return;const [ox,oy,oz,dx,dy,dz]=cast2(x,y),o=[ox,oy,oz],d=[dx,dy,dz],a=act.ax;
  const face=act.kind==='wipe'?act.c[a]+(act.side>0?1:0):act.c[a]+(act.side>0?0:1),t=(face-o[a])/(d[a]||1e-9);if(t<0||t>120)return;const p=[0,1,2].map(i=>i===a?act.c[a]:Math.floor(o[i]+d[i]*t));if(p[1]<0||p[1]>=H)return;
  if(act.kind==='wipe'){if(I.get(...p))lay(...p)}else if(!I.get(...p)&&I.mine(...p)&&lay(...p))act.last={x:p[0],y:p[1],z:p[2]}
 }
 const finish=()=>{if(stroke){if(stroke.length)undo.push(stroke);stroke=null}if(act?.h&&!game.ghost)look(act.last||act.h);act=null};
 const down=e=>{if(game.mode!=='build'||!sheet.hidden||e.target.closest('button,.isBar'))return;pts.set(e.pointerId,{x:e.clientX,y:e.clientY,x0:e.clientX,y0:e.clientY,t:performance.now()});try{box.setPointerCapture(e.pointerId)}catch{}if(pts.size===2){finish();const [a,b]=[...pts.values()];pts.two={d:Math.hypot(a.x-b.x,a.y-b.y),zoom:game.zoom,a:Math.atan2(b.y-a.y,b.x-a.x),yaw:yawTo,mx:(a.x+b.x)/2,my:(a.y+b.y)/2}}};
 const move=e=>{
  const p=pts.get(e.pointerId);if(!p)return;const ox=p.x,oy=p.y;p.x=e.clientX;p.y=e.clientY;
  if(pts.two){if(pts.size<2)return;const [a,b]=[...pts.values()],w=pts.two,mx=(a.x+b.x)/2,my=(a.y+b.y)/2,k=dist()/box.clientHeight*1.2,dx=(mx-w.mx)*k,dz=(my-w.my)*k;w.mx=mx;w.my=my;game.zoom=clamp(w.zoom*w.d/Math.max(30,Math.hypot(a.x-b.x,a.y-b.y)),.5,2.4);yawTo=w.yaw+wrap(Math.atan2(b.y-a.y,b.x-a.x)-w.a);const s=Math.sin(game.yaw),c=Math.cos(game.yaw);focus.x=clamp(focus.x-dx*c-dz*s,I.off,G-I.off);focus.z=clamp(focus.z+dx*s-dz*c,I.off,G-I.off);return}
  if(!p.on){if(Math.hypot(p.x-p.x0,p.y-p.y0)<9)return;p.on=true;start(p.x0,p.y0)}
  const n=Math.max(1,Math.ceil(Math.hypot(p.x-ox,p.y-oy)/9));for(let i=1;i<=n;i++)drag(ox+(p.x-ox)*i/n,oy+(p.y-oy)*i/n)
 };
 const lift=e=>{const p=pts.get(e.pointerId);if(!p)return;pts.delete(e.pointerId);if(!pts.two&&!p.on&&e.type==='pointerup')start(p.x,p.y);finish();if(!pts.size)pts.two=null;hint=0};
 box.addEventListener('pointerdown',down);box.addEventListener('pointermove',move);box.addEventListener('pointerup',lift);box.addEventListener('pointercancel',lift);
 /* ---------- الوضعين: يبني أو يمشي ---------- */
 const dist=()=>(view.wide<.8?17:15)*game.zoom;
 function build(on){
  if(!may||(game.mode==='build')===on)return;game.mode=on?'build':'';box.classList.toggle('building',on);bar.hidden=side.hidden=!on;doBox.hidden=on;if(go)go.hidden=on;sheet.hidden=true;pts.clear();pts.two=null;ctx.title?.('');
  if(on){yawTo=Math.round(game.yaw/(PI/4))*PI/4;focus.set(clamp(walk.x-Math.sin(yawTo)*3,I.off+2,G-I.off-2),Math.min(H-4,walk.y),clamp(walk.z-Math.cos(yawTo)*3,I.off+2,G-I.off-2));showTop=false;list();voice(mine&&!data.n?'is-hi':'is-build',true);hint=data.n?0:1}else{game.tool='put';store(true);voice('is-walk',true)}progress()
 }
 function press(k,b){
  if(k==='build')return build(true);if(k==='walk')return build(false);if(k==='undo')return back1();if(k==='plans')return plans();
  if(k==='wipe'){game.tool=game.tool==='wipe'?'put':'wipe';list();if(game.tool==='wipe')voice('is-wipe',true);return ctx.tone(300)}
  if(k==='left'||k==='right'){const r=game.ghost?.fresh&&game.ghost;yawTo+=(k==='left'?-1:1)*PI/4;void r;return ctx.tone(420)}
  if(k==='near'){game.zoom=game.zoom<.8?1:game.zoom<1.3?1.7:.62;return ctx.tone(500)}
  if(k==='night'){game.night=!game.night;b.textContent=game.night?'☀️':'🌙';dirty=true;data.s=+game.night;ctx.sound('bell');return store()}
  if(k==='cut'){showTop=!showTop;return ctx.tone(360)}
  if(k==='grow')return wider()
 }
 // تكبير الجزيرة بالذهب: نفس الزر مرتين، الأولى تبين السعر.
 function wider(){
  $('[data-is=grow]').classList.remove('hot');const c=GROW[I.grow];if(!c)return;const rich=D.coins()>=c;sheet.hidden=false;bar.hidden=side.hidden=true;
  sheet.innerHTML=`<div class="hmGrow"><i>🏝️</i><b>➜</b><i class="big">🏝️<em>⬆️</em></i><button class="big${rich?'':' far'}" data-is="paygrow"><sg-coin></sg-coin> ${ar(c)}</button><button class="big ghost" data-is="nogrow" aria-label="رجوع">↩️</button></div>`;voice('is-grow')
 }
 function grow(){const c=GROW[I.grow];if(!c)return;if(D.coins()<c){voice('hm-few');ctx.tone(180);return}if(!D.buy(c))return;I.grow++;ground();dirty=true;sheet.hidden=true;bar.hidden=side.hidden=false;if(I.grow>2)$('[data-is=grow]').hidden=true;store(true);ctx.sound('win');tell('🏝️⬆️',1.8);focus.set(MID,0,MID);game.zoom=2.4;view.burst(0,2,0,50,PARTY,{up:8,spread:9,life:1.4,size:.2})}
 const tapped=e=>{
  const b=e.target.closest('button');if(!b||gone)return;const p=b.dataset;if(p.kind){game.sel=at(p.kind);game.tool='put';list();ctx.tone(520);return}
  if(p.plan!==undefined){if(busy())return;return choose(+p.plan)}if(p.is==='paygrow')return grow();if(p.is==='nogrow'){sheet.hidden=true;bar.hidden=side.hidden=false;return}if(p.is)press(p.is,b)
 };hud.addEventListener('click',tapped);
 const hop=()=>{if(busy()||game.mode)return;const h=walk.jump();if(h){ctx.sound('boing');if(h==='flip')me.flip=.01}};jumpB.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();hop()});
 const key=e=>{if(e.key===' '&&!e.repeat){e.preventDefault();hop()}else if(e.key==='Escape')back(e)};addEventListener('keydown',key);
 // سهم الرجوع: من الخطط للبناء، ومن البناء للمشي، ومن المشي يطلع.
 const back=e=>{if(gone||over)return;if(!sheet.hidden){sheet.hidden=true;bar.hidden=side.hidden=false}else if(game.mode==='build')build(false);else return;e.preventDefault()};document.addEventListener('gameback',back);
 /* ---------- الربع ---------- */
 function hear(){for(const p of P.peers()){
  const o=pals.get(p.slot)||pals.set(p.slot,cast(p.slot,p.look)).get(p.slot),d=p.mv?.d;o.off=p.off;if(!o.s)o.s={x:MID+(order.indexOf(p.slot)-(order.length-1)/2)*1.1,y:0,z:G/2+I.size/2-1,a:PI,build:0};if(!Array.isArray(d)||d.length<9||d===o.last)continue;o.last=d;
  o.s={x:clamp(d[0]/50,-3,G+3),z:clamp(d[1]/50,-3,G+3),y:clamp(d[2]/50,0,H+9),a:d[3]/100,build:d[4]};
  if(mail&&!ready&&p.slot===order[0]){const n=d[8],q=d.slice(9+n*2);if(q.length>2){const got=mail.add(q);if(got)welcome(got)}}if(!ready)continue;
  if(d[8]&&crew.hear(d.slice(9,9+d[8]*2),p.slot)){dirty=true;walk.free();if(game.ghost)plan();store();if(view.time-(o.pop||0)>.3){o.pop=view.time;ctx.tone(300)}}
  // خطة صاحبي تبين عندي، وأقدر أساعده فيها.
  const [n,a]=[d[5]-1,d[6]];if(n<0||!PLANS[n]){if(o.ghost){o.ghost=null;hush(p.slot)}}else{const key=n+'.'+a+'.'+d[7];if(o.plan!==key){o.plan=key;o.ghost=new Ghost(I,n,a%G,Math.floor(a/G)%G,d[7])}const l=o.ghost?.left||[];l.length?shade(p.slot,l,o.ghost.next()):hush(p.slot)}
 }}
 function welcome(J){I=J;crew=new Crew(I,{slot:P.slot});crew.begin(order[0]);const p=walk;walk=new Walker(I,p.x,G/2+I.size/2-1);ready=true;ground();dirty=true}
 const post=()=>{const now=P.time(),n=P.len;if(now-sent<.16)return;const g=game.ghost,p=walk,w=[Math.round(p.x*50),Math.round(p.z*50),Math.round(p.y*50),((Math.round(p.a*100)%629)+629)%629,game.mode?1:0,g?g.n+1:0,g?g.z*G+g.x:0,g?g.r:0,...crew.pack()];if(owner&&now<n-3&&base.length&&(now<25||part%3===0))w.push(...base[Math.floor(now<25?part:part/3)%base.length]);const s=w.slice(0,8).join();if(s===last&&!crew.log.length&&!owner&&now-sent<1)return;last=s;part++;sent=now;P.move(w)};
 /* ---------- كل خطوة ---------- */
 view.step=real=>{
  if((sayT-=real)<=0)say.classList.remove('on');joy=Math.max(0,joy-real);if(P)hear();if(saveT>0&&(saveT-=real)<=0)store(true);
  if(P&&P.time()<0)return;if(P&&P.time()>=P.len){if(!over){over=true;finish();build(false);store(true);P.score(placed);P.done()}return}
  // جزيرة صاحب الغرفة ما وصلت: جزيرة فاضية للكل.
  if(mail&&!ready&&P.time()>14)welcome(new Isle);if(!ready)return;
  voice(P?'is-pals':mine?'is-hey':'is-visit',true);
  if(!game.mode){
   const q=stick.read(),s=Math.sin(game.yaw),c=Math.cos(game.yaw),mx=q.x*c+q.z*s,mz=-q.x*s+q.z*c,n=Math.max(1,Math.ceil(real*50));for(let i=0;i<n;i++)walk.step(real/n,mx,mz,heardStep);
   const go=Math.hypot(q.x,q.z);if(go>.2)yawTo=game.yaw+=Math.sin(wrap(walk.a+PI-game.yaw))*1.5*real*go
  }else walk.step(Math.min(real,.05),0,0,heardStep);
  // داخل بيت: السقف يختفي لين يطلع.
  const under=I.roof(walk.x,Math.floor(walk.y+.01),walk.z);if(walk.ground||!under)inside=under?.35:Math.max(0,inside-real);side.querySelector('[data-is=cut]').hidden=!inside;const cut=inside&&!(game.mode&&showTop)?(walk.ground&&under?Math.floor(walk.y+.4)+2:game.cut===H?H:game.cut):H;if(cut!==game.cut){game.cut=cut;dirty=true}
  if(gift?.visible&&!seenGift&&Math.hypot(walk.x-gift.position.x,walk.z-gift.position.z)<1.3){seenGift=true;const n=D.gift(),p=gift.position;view.burst(p.x-MID,1.4,p.z-MID,40,PARTY,{up:7,spread:5,life:1.2,size:.16});ctx.sound('win');joy=2;gift.visible=false;tell(n?`<span class="frWin">🎁</span><br><small><sg-coin></sg-coin> <bdi dir="ltr">+${ar(n)}</bdi></small>`:'💖',2);if(n)voice('hm-gift')}
  if(P){post();const l=Math.ceil(Math.max(0,P.len-P.time())),t=$('.frTime');if(t.dataset.l!==String(l)){t.dataset.l=l;t.textContent='⏱️ '+ar(l);t.classList.toggle('hurry',l<=10)}}
 };
 const heardStep=(e,i)=>{if(e==='pad'){ctx.sound('boing');ctx.tone(700);me.flip=.01;view.burst(walk.x-MID,walk.y+.1,walk.z-MID,10,['#5ef0bf','#ffffff'],{up:3,spread:3,life:.5})}else if(e==='note'){ctx.rest?.(3);const n=i%G+(Math.floor(i/G)%G)*2+Math.floor(i/G/G);ctx.tone(NOTES[n%8]);rise('🎵',walk.x,walk.y+1.7,walk.z,.4)}else if(e==='slime'){ctx.sound('squish');rise('💖',walk.x,walk.y+1.6,walk.z,.4);joy=.6}else if(e==='land'){ctx.sound('squish');view.burst(walk.x-MID,walk.y+.1,walk.z-MID,8,['#ffffff','#f3e6c8'],{up:2,spread:3,life:.4})}};
 /* ---------- الرسم ---------- */
 const pos=V(),aim=V();
 function pose(o,s,dt,t,self){
  o.g.visible=o.shade.visible=!!s&&!o.off;o.pet.visible=o.g.visible;if(!o.g.visible)return;const f=o.f;
  if(self||o.first){o.first=false;Object.assign(o,{x:s.x,y:s.y,z:s.z,a:s.a,v:s.v||0});if(!o.px){o.px=s.x+.8;o.pz=s.z}}else{const e=1-Math.exp(-dt*9),x=o.x,z=o.z;o.x+=(s.x-x)*e;o.z+=(s.z-z)*e;o.y+=(s.y-o.y)*Math.min(1,e*1.4);o.a+=wrap(s.a-o.a)*e;o.v+=(Math.hypot(o.x-x,o.z-z)/Math.max(dt,.004)-o.v)*Math.min(1,dt*10)}
  const run=Math.min(1,o.v/4.2),low=I.floor(o.x,o.y+.1,o.z),fly=o.y-low>.14,yay=joy>0&&self?1:0;o.b.position.set(0,run>.1&&!fly?Math.abs(Math.sin(t*11))*.06:yay?Math.abs(Math.sin(t*8))*.2:0,0);o.b.rotation.set(0,0,0);
  if(o.flip&&(o.flip+=dt/.5)>=1)o.flip=0;if(o.flip&&!ctx.reduce){o.b.rotation.x=o.flip*TAU;o.b.position.set(0,.62,0).add(A.set(0,-.62,0).applyEuler(o.b.rotation))}
  o.g.position.set(o.x,o.y,o.z);o.g.rotation.y=o.a;o.shade.position.set(o.x,low+.04,o.z);o.shade.scale.setScalar(clamp(1-(o.y-low)*.14,.35,1));
  const want=yay||s.build?1:0;o.up+=(want-o.up)*Math.min(1,dt*10);if(o.up<.01&&!want)o.up=0;kit.cheer(f,o.up*(s.build&&!yay?.6:1),t,0);if(!o.up)kit.stride(f,t,run);if(fly)f.legs.forEach((l,i)=>l.rotation.x=(i?1:-1)*.4-.2);f.tick(t,run);for(const e of f.eyes||[])e.scale.y=(e.userData.tall||.05)*(t%3.7<.12?.1:1);
  // الرفيق ورا صاحبه.
  const tx=o.x-Math.sin(o.a)*.85+Math.cos(o.a)*.3,tz=o.z-Math.cos(o.a)*.85-Math.sin(o.a)*.3,dx=tx-o.px,dz=tz-o.pz,far=Math.hypot(dx,dz);if(far>6){o.px=tx;o.pz=tz}else if(far>.16){const e=1-Math.exp(-dt*5);o.px+=dx*e;o.pz+=dz*e;o.pa=Math.atan2(dx,dz)}const py=I.floor(o.px,o.y+1.1,o.pz,.12);o.py+=(py-o.py)*Math.min(1,dt*9);o.pet.position.set(o.px,o.py+(far>.18?Math.abs(Math.sin(t*10))*.16:Math.abs(Math.sin(t*2.6))*.05),o.pz);o.pet.rotation.y=o.pa||0
 }
 // الكاميرا ورا الطفل، وإذا في جدار بينهم ترتفع، وإذا ما نفع تقرب.
 let tilt=.62,reach=8,seeT=0,wantT=.62,wantR=8;
 function sight(dt){
  if((seeT-=dt)<=0){seeT=.1;const D0=view.wide<.8?9.2:8.2,hx=walk.x,hy=walk.y+1.15,hz=walk.z;let best=[1.3,2.6];wantT=0;for(const a of inside?[1,1.2,1.36]:[.5,.72,.95,1.18,1.36]){const dx=Math.sin(game.yaw)*Math.cos(a),dy=Math.sin(a),dz=Math.cos(game.yaw)*Math.cos(a),h=I.ray(hx,hy,hz,dx,dy,dz,{cut:game.cut,far:D0+.6}),t=h&&!h.ground&&KINDS[h.k].solid&&!KINDS[h.k].tall&&KINDS[h.k].shape!=='g'?h.t-.5:D0;if(t>=D0){wantT=a;wantR=D0;break}if(t>best[1])best=[a,t]}if(!wantT){wantT=best[0];wantR=Math.max(2.4,best[1])}}
  tilt+=(wantT-tilt)*Math.min(1,dt*4);reach+=(wantR-reach)*Math.min(1,dt*(wantR<reach?9:3))
 }
 let offKey='';const shift=()=>{const w=box.clientWidth,h=box.clientHeight,b=game.mode==='build',side2=view.wide>1.2,k=[w,h,b,side2].join();if(k===offKey)return;offKey=k;if(b)cam.setViewOffset(w,h,side2?w*.13:0,side2?0:h*.13,w,h);else cam.clearViewOffset();cam.updateProjectionMatrix()};
 view.draw=(dt,t)=>{
  if(!land)ground();if(dirty)remake();shift();shoot();
  game.yaw+=game.mode?wrap(yawTo-game.yaw)*Math.min(1,dt*9):0;
  pose(me,{x:walk.x,y:walk.y,z:walk.z,a:walk.a,v:walk.v,build:0},dt,t,true);for(const o of pals.values())pose(o,o.s,dt,t,false);
  if(friend){const [hx,hz]=friend.home??=clear(walk.x-1.7,walk.z-2.6);pose(friend,{x:hx,y:0,z:hz,a:Math.atan2(walk.x-hx,walk.z-hz),v:0},dt,t,false);if(t<6||t%7<1.6)kit.cheer(friend.f,1,t);if(gift?.visible){if(!gift.userData.at){gift.userData.at=1;const [a,b]=clear(walk.x+1.8,walk.z-2.4);gift.position.set(a,0,b)}gift.position.y=Math.abs(Math.sin(t*3))*.12;gift.rotation.y=Math.sin(t*1.5)*.2}}
  // أبواب تنفتح لليّ قريب، وسلايمات تنط، ومكعبات تنزل بمكانها.
  const near=[walk,...[...pals.values()].filter(o=>!o.off)];spots.door.forEach(([x,y,z,r,i],n)=>{const on=near.some(p=>Math.abs(p.y-y)<1.6&&Math.hypot(p.x-x,p.z-z)<1.35);let a=swing.get(i)||0;a+=((on?1.45:0)-a)*Math.min(1,dt*9);swing.set(i,a);sets.door.herd.put(n,r?x:x-.46,y,r?z+.46:z,1,(r?PI/2:0)-a)});
  spots.slime.forEach(([x,y,z,,i],n)=>{const h=Math.abs(Math.sin(t*3.4+i)),a=Math.sin(t*.7+i)*.24,b=Math.cos(t*.6+i*2)*.24;sets.slime.herd.put(n,x+a,y+h*.24,z+b,.92+(1-h)*.08,Math.sin(t*.8+i)*1.2)});
  for(let i=drop.length;i--;)if((drop[i].t+=dt/.22)>=1)drop.splice(i,1);popM.count=drop.length;drop.forEach((d,i)=>{const s=1.02+(1-d.t)*.4;popM.setMatrixAt(i,Mx.compose(A.set(d.x,d.y+(1-d.t)*.5,d.z),Q0,B.set(s,s,s)));popM.setColorAt(i,C.set(d.c))});if(drop.length){popM.instanceMatrix.needsUpdate=true;if(popM.instanceColor)popM.instanceColor.needsUpdate=true}
  for(const g of ghosts.values())g.n.material.opacity=.5+Math.sin(t*5)*.3;
  for(let i=floats.length;i--;){const f=floats[i];f.t+=dt;if(f.t>1.3){f.m.removeFromParent();floats.splice(i,1);continue}f.m.position.set(f.x,f.y+f.t*.9,f.z);f.m.scale.setScalar(f.s*Math.min(1,f.t*6,(1.3-f.t)*4));f.m.quaternion.copy(cam.quaternion)}
  foam.forEach((m,i)=>{const k=(t*.22+i/3)%1;m.scale.setScalar(1+k*.13);m.material.opacity=.7*(1-k)*Math.min(1,k*6)});if(land.userData.boat){land.userData.boat.position.y=-1.3+Math.sin(t*1.3)*.12;land.userData.boat.rotation.z=Math.sin(t*1.1)*.06}
  dim+=((game.night?1:0)-dim)*Math.min(1,dt*3);for(const [o,k] of lights)o.intensity=k*(1-dim*.62);for(const k of 'abc')dome.material.uniforms[k].value.copy(C.copy(dawn[k]).lerp(dusk[k],dim));scene.fog.color.copy(fogDay).lerp(fogNight,dim);
  halo.visible=dim>.05;if(halo.visible){const l=spots.halo;halo.count=Math.min(60,l.length);for(let i=0;i<halo.count;i++)halo.setMatrixAt(i,Mx.compose(A.set(...l[i]),cam.quaternion,B.set(2.6,2.6,2.6)));halo.instanceMatrix.needsUpdate=true;halo.material.opacity=dim*.8}
  /* الكاميرا */
  if(game.mode){const d=dist(),a=game.cut<H?1.12:.8;pos.set(focus.x-MID+Math.sin(game.yaw)*Math.cos(a)*d,focus.y+Math.sin(a)*d,focus.z-MID+Math.cos(game.yaw)*Math.cos(a)*d);aim.set(focus.x-MID,focus.y+.4,focus.z-MID)}
  else{sight(dt);const x=me.x-MID,z=me.z-MID;pos.set(x+Math.sin(game.yaw)*Math.cos(tilt)*reach,me.y+1.15+Math.sin(tilt)*reach,z+Math.cos(game.yaw)*Math.cos(tilt)*reach);aim.set(x,me.y+1,z)}
  const f=camP?1-Math.exp(-dt*(game.mode?6:9)):1;camP??=pos.clone();if(f===1)camL.copy(aim);camP.lerp(pos,f);camL.lerp(aim,f);cam.position.copy(camP);cam.lookAt(camL);
  if(hint&&game.mode&&view.time>1&&!hintE){hintE=document.createElement('b');hintE.className='isHand';hintE.textContent='👆';hud.append(hintE)}if(hintE){const g=game.ghost?.next()[0]?.[0];hintE.hidden=!sheet.hidden;if(g!==undefined){A.set(g%G+.5-MID,Math.floor(g/G/G)+.5,Math.floor(g/G)%G+.5-MID).project(cam);hintE.style.cssText=`left:${(A.x+1)*50}%;top:${(1-A.y)*50}%`}if(!hint||!game.mode){hintE.remove();hintE=null;hint=0}}
 };let hintE=null;
 // للاختبار: مكان خانة بالشاشة، ومكعب باسمه، وخطة، والوضع.
 Object.assign(game,{build,press,choose,at,point(x,y,z){A.set(x-MID,y,z-MID).project(cam);const r=cv.getBoundingClientRect();return[r.left+(A.x+1)/2*r.width,r.top+(1-A.y)/2*r.height]},hit:hitAt,shots:()=>thumbs.size,waiting:()=>shotQ.length,placed:()=>placed,others:()=>[...pals.values()].map(o=>o.s),ghosts:()=>[...pals.values()].map(o=>o.ghost?.left.length),id:k=>KINDS[k].id,kinds:n=>[...I.b].filter(k=>k===at(n)).length,set(l){for(const [x,y,z,k] of l)I.set(idx(x,y,z),at(k));dirty=true;walk.free()},faces:()=>blocks?.userData.faces,gift:()=>gift?.position,undos:()=>undo.length,sky:n=>{if(game.night!==n)press('night',$('[data-is=night]'))},calm:()=>Math.abs(wrap(yawTo-game.yaw))<.01});
 if(data.s&&!P){game.night=true;$('[data-is=night]').textContent='☀️'}if(I.grow>2&&$('[data-is=grow]'))$('[data-is=grow]').hidden=true;
 list();progress();view.go();if(mine&&!I.n)build(true);
 return{game,view,stop(){gone=true;store(true);ctx.title?.('');document.removeEventListener('gameback',back);removeEventListener('keydown',key);stick.stop();for(const [,g] of ghosts){g.a.dispose();g.z.dispose();g.n.dispose()}view.stop()}}
}
