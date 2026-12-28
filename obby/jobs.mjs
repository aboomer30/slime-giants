// مدينة المهن: الرسم واللمس. القواعد بـplay/jobs.mjs. نفس مدينة السلايم، والطفل يسوق سيارة الإطفاء أو الإسعاف أو الشرطة.
import {T,makeKit,makeView,makeStick} from './kit.mjs';
import {dressTown} from './hide.mjs';
import {picOf} from './homeart.mjs';
import {Jobs,JOBS,HOMES,FLAMES,ILLS,FOLK,rankOf} from '../play/jobs.mjs';
import {SPOTS} from '../play/seek.mjs';
const PI=Math.PI,TAU=PI*2,two=f=>[-1,1].map(f),clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),GLOW=['#ffd23f','#5ef0bf','#ff9ecb','#8fe3ff'],turn=(a,b)=>Math.atan2(Math.sin(b-a),Math.cos(b-a));
const PAINT=[['#ff3b4f','#fff1d6'],['#ffffff','#ff5d9a'],['#2f7bff','#ffffff']];
const heart=kit=>kit.geo('heart',()=>{const s=new T.Shape();s.moveTo(0,-.9);s.bezierCurveTo(-1.5,.1,-.9,1.1,0,.45);s.bezierCurveTo(.9,1.1,1.5,.1,0,-.9);return new T.ExtrudeGeometry(s,{depth:.2,bevelThickness:.08,bevelSize:.08,bevelSegments:2}).translate(0,0,-.1)});
// لهب كرتوني بثلاث ألسنة، عرضه وطوله واحد.
const blaze=kit=>kit.geo('blaze',()=>{const s=new T.Shape();s.moveTo(0,0);s.bezierCurveTo(-.34,0,-.52,.16,-.5,.38);s.bezierCurveTo(-.49,.52,-.42,.58,-.4,.72);s.bezierCurveTo(-.3,.66,-.24,.58,-.22,.5);s.bezierCurveTo(-.16,.72,-.06,.84,.06,1);s.bezierCurveTo(.08,.84,.2,.74,.24,.56);s.bezierCurveTo(.3,.6,.34,.68,.35,.78);s.bezierCurveTo(.46,.64,.52,.52,.5,.36);s.bezierCurveTo(.48,.14,.32,0,0,0);return new T.ShapeGeometry(s,8)});
// السيارة: k المهنة، rank شكلها من صفر لين ٤. كل رتبة تزيد قطع يديدة.
export function makeCar(kit,to,k,rank,look,scale=1){
 const {mesh,lined,toon,flat,slab,puck,ball,small,tube,cone,star}=kit,g=new T.Group,b=new T.Group,[c,c2]=PAINT[k],body=toon(c),trim=toon(c2),gold=toon('#ffd23f',{emissive:'#6a4300'}),big=[.86,.95,1.06,1.12,1.2][rank],wr=rank>=3?.46:.38;to.add(g);g.add(b);g.scale.setScalar(big*scale);kit.shadow(g,3.2);
 const wheels=two(s=>two(z=>{const w=new T.Group;b.add(w);w.position.set(s*.86,wr,z*1.02);const m=lined(tube,toon('#3a2a55'),w,0,0,0,wr,.3,wr);m.rotation.z=PI/2;mesh(small,rank>=3?gold:flat('#fff7ea'),w,s*.17,0,0,.1,wr*.52,wr*.52);return w})).flat();
 lined(slab(1.8,3.3,.78,.42,.16),body,b,0,1.16,0,1,1,1,.03);mesh(slab(1.86,2.7,.18,.3,.06),trim,b,0,.86,0);mesh(slab(1.2,.95,.1,.2,.04),flat('#4a2f70'),b,0,1.18,.12);
 lined(slab(1.7,.3,.26,.1,.08),rank>=3?gold:toon('#d9d3ea'),b,0,.66,1.66,1,1,1,.03);two(s=>mesh(small,flat('#fff6b8'),b,s*.58,.92,1.6,.2,.2,.1));two(s=>mesh(small,flat('#ff5d73'),b,s*.62,.92,-1.64,.16,.14,.07));
 const glass=mesh(slab(1.42,.1,.62,.05,.04),flat('#c9f4ff',{transparent:true,opacity:.55,depthWrite:false}),b,0,1.74,.86);glass.rotation.x=-.24;
 // قوس فوقه الأضواء.
 two(s=>lined(tube,rank>=3?gold:trim,b,s*.74,1.75,-.5,.07,1.25,.07,.02));lined(slab(1.7,.34,.16,.1,.05),rank>=3?gold:trim,b,0,2.48,-.5,1,1,1,.02);const lamps=two(s=>mesh(kit.pill,flat(s<0?'#ff3b4f':'#38a6ff'),b,s*.42,2.58,-.5,.15,.12,.15));if(rank>=1)two(s=>lamps.push(mesh(small,flat('#fff3a8'),b,s*.12,2.58,-.5,.1)));
 const rear=new T.Group;b.add(rear);rear.position.set(0,1.16,-1.05);
 if(k===0){
  lined(slab(1.5,1,.34,.16,.08),trim,rear,0,.34,0,1,1,1,.025);const l=new T.Group;rear.add(l);l.position.set(0,.5,-.5);l.rotation.x=-1.12;const h=rank>=2?3.1:2.3;two(s=>{const q=mesh(tube,toon('#ffd98a'),l,s*.27,h/2,0,.055,h,.055);return q});for(let i=1;i<h/.36;i++){const r=mesh(tube,toon('#ffb52e'),l,0,i*.36,0,.04,.54,.04);r.rotation.z=PI/2}if(rank>=2)lined(slab(.8,.5,.34,.1,.06),body,l,0,h+.2,.1,1,1,1,.025);
  const reel=lined(tube,toon('#ffb52e'),rear,.62,.5,.1,.26,.2,.26,.02);reel.rotation.z=PI/2;const noz=lined(cone,toon('#c9c3dd'),b,-.55,1.5,1.35,.13,.5,.13,.02);noz.rotation.x=PI/2
 }else if(k===1){
  lined(slab(1.6,1.15,1.05,.2,.1),toon('#ffffff'),rear,0,1.02,0,1,1,1,.028);two(s=>{const q=mesh(heart(kit),toon('#ff3f7f'),rear,s*.82,.52,0,.32,.32,.4);q.rotation.y=PI/2});mesh(heart(kit),toon('#ff3f7f'),rear,0,.52,-.6,.32,.32,.4);mesh(heart(kit),toon('#ff3f7f'),b,0,1.18,1.36,.3,.3,.3).rotation.x=-PI/2;
  if(rank>=2)two(s=>{const q=lined(heart(kit),toon(s<0?'#ffd23f':'#ff7fbe'),rear,s*.45,1.75,0,.36,.36,.5,.03);mesh(tube,toon('#fff'),rear,s*.45,1.25,0,.02,.5,.02);q.userData.fly=s;lamps.push(q)})
 }else{
  lined(slab(1.5,1,.3,.2,.08),trim,rear,0,.28,0,1,1,1,.025);two(s=>{const q=lined(star,gold,b,s*.95,.98,.1,.3,.3,.3,.03);q.rotation.y=s*PI/2});mesh(star,gold,b,0,1.2,1.3,.3,.3,.3).rotation.x=-PI/2;mesh(tube,toon('#d9d3ea'),rear,.62,.9,-.25,.025,1.3,.025);mesh(small,toon('#ff5d73'),rear,.62,1.58,-.25,.09);
  if(rank>=2){const q=lined(cone,toon('#ffb52e'),rear,-.1,.72,.02,.36,.7,.36,.03);q.rotation.x=-PI/2;lined(slab(1.9,.4,.12,.1,.04),body,rear,0,.72,-.48,1,1,1,.025);two(s=>mesh(tube,trim,rear,s*.7,.45,-.48,.05,.45,.05))}
 }
 // ١: خط عريض ملون وعلمين. ٢: أكبر، وعدة المهنة. ٣: عجلات وحديد ذهب وخط ثاني. ٤: تاج وجناحات ونور تحتها.
 if(rank>=1){const band=toon(k===1?'#5ef0bf':'#ffd23f');mesh(slab(1.9,2.9,.2,.3,.06),band,b,0,1.08,0);const flags=['#ffd23f','#5ef0bf'].map((c,i)=>{const s=i?1:-1,g=new T.Group;b.add(g);g.position.set(s*.8,1.1,-1.5);mesh(tube,toon('#fff7ea'),g,0,.75,0,.035,1.5,.035);const f=mesh(kit.geo('flagT',()=>{const q=new T.Shape();q.moveTo(0,0);q.lineTo(.8,-.24);q.lineTo(0,-.5);return new T.ExtrudeGeometry(q,{depth:.05,bevelEnabled:false})}),toon(c),g,0,1.5,0);f.rotation.y=s<0?PI:0;f.userData.flag=1;lamps.push(f);return f})}
 if(rank>=3){two(s=>{const q=lined(tube,gold,b,s*.62,.62,-1.8,.17,.6,.17,.02);q.rotation.x=PI/2});mesh(slab(1.92,2.2,.12,.3,.05),toon('#ff7fbe'),b,0,.98,0);two(s=>{const q=lined(star,gold,b,s*1,1.02,-.2,.34,.34,.34,.03);q.rotation.y=s*PI/2});lined(slab(.62,.9,.12,.12,.05),gold,b,0,1.26,1.12,1,1,1,.02)}
 if(rank>=4){const w=new T.Group;b.add(w);w.position.set(0,2.5,-.5);w.scale.setScalar(1.25);const glow=mesh(kit.geo('under',()=>new T.RingGeometry(1.1,1.95,36).rotateX(-PI/2)),flat('#ffe26a',{transparent:true,opacity:.5,depthWrite:false}),g,0,.06,0,1,1,1.15);glow.renderOrder=1;lined(tube,gold,w,0,.08,0,.34,.18,.34,.025);for(let i=0;i<5;i++)mesh(cone,gold,w,Math.cos(i*1.257)*.27,.32,Math.sin(i*1.257)*.27,.1,.32,.1);mesh(small,toon('#ff5d9a'),w,0,.2,0,.16);two(s=>{for(let i=0;i<3;i++){const q=lined(ball,toon(['#ff7fbe','#ffd23f','#5ef0bf'][i]),b,s*(1.08+i*.24),1.35+i*.26,-.35-i*.16,.34-i*.05,.13,.42-i*.06,.025);q.rotation.z=s*.55}})}
 // السايق نفس شكل الطفل، وعلى راسه قبعة المهنة.
 const seat=new T.Group;b.add(seat);seat.position.set(0,.72,.02);seat.scale.setScalar(.78);const f=kit.kid({...look,hat:'',acc:''},seat),hat=new T.Group;(f.head||seat).add(hat);if(!f.head)hat.position.y=1.72;f.legs.forEach(l=>l.rotation.x=-1.35);f.arms.forEach((a,i)=>{a.rotation.x=-1.15;a.rotation.z=(i?1:-1)*-.1});
 if(k===0){lined(ball,toon('#ff3b4f'),hat,0,.02,-.02,.5,.3,.5,.03);mesh(puck(.62,.07,.03),toon('#ff3b4f'),hat,0,.02,.03);mesh(star,gold,hat,0,.14,.46,.15,.15,.15)}
 else if(k===1){const r=mesh(kit.geo('band',()=>new T.TorusGeometry(.47,.06,8,24)),toon('#ffffff'),hat,0,-.12,0);r.rotation.x=PI/2;lined(tube,toon('#c9f4ff'),hat,0,-.02,.5,.17,.05,.17,.02).rotation.x=PI/2}
 else{lined(puck(.52,.24,.08),toon('#2f5fe0'),hat,0,.24,0,1,1,1,.025);mesh(tube,flat('#24103c'),hat,0,.02,0,.45,.12,.45);const v=mesh(puck(.34,.05,.02),toon('#24103c'),hat,0,-.01,.36);v.rotation.x=.18;mesh(star,gold,hat,0,.14,.5,.15,.15,.15)}
 return{g,b,f,k,rank,lamps,wheels,tick(t,v,on){b.position.y=v>1?Math.abs(Math.sin(t*13))*.03:0;b.rotation.z=v>1?Math.sin(t*9)*.012:0;for(const w of wheels)w.rotation.x=t*v*1.4;lamps.forEach((l,i)=>{if(l.userData.fly)return l.rotation.y=Math.sin(t*2+i)*.6;if(l.userData.flag)return l.scale.y=1+Math.sin(t*9+i)*.12;const q=on?(Math.floor(t*6)+i)%2?1.55:.8:1;l.scale.set(.15*q,.12*q,.15*q)})}}
}
export function openJobs(host,ctx){
 const P=ctx.party,order=P?[P.slot,...P.peers().map(p=>p.slot)].sort((a,b)=>a-b):[0],D=ctx.jobs||{job:0,j:[0,0,0]},game=new Jobs(P?{rand:P.rand(0),crew:order.length,slot:order.indexOf(P.slot)}:{job:D.job,n:D.j[D.job],rand:Math.random}),kit=makeKit();
 const hook={g:game},view=makeView(host,kit,{label:'مدينة المهن',sky:'day',fog:[36,100],fov:[56,46,40],state:()=>hook});if(!view)return{stop(){}};
 const {scene,cam,hud,box}=view,{mesh,lined,toon,flat,ball,small,puck,tube,cone,slab}=kit,{city,idol}=dressTown(kit,scene,'jobs'),rank=k=>P?Math.max(1,rankOf(D.j[k])):rankOf(D.j[k]);
 hud.innerHTML='<div class="jbTop"></div><div class="jbCard" hidden><img alt=""><i>🔎</i></div><div class="jbBub" hidden></div><i class="jbHand" hidden>👆</i><div class="jbTray" hidden></div><div class="v3Say" aria-live="polite"></div>';const stick=makeStick(view),$=q=>hud.querySelector(q),say=$('.v3Say'),tray=$('.jbTray'),bub=$('.jbBub'),hand=$('.jbHand'),card=$('.jbCard');
 let sayT=0,over=false,first=true,aim=null,aimT=0,idle=0,sent=-9,last='',from=0,siren=0,top='',actT=0,seekT=0,shiftX=0,pats=null,mum=null,kids=[],rider=null,told={};const at=new T.Vector3(0,.6,8),eye=new T.Vector3(0,13,18),A=new T.Vector3,E=new T.Vector3,V=new T.Vector3,O=new T.Object3D;
 const tell=(h,s=1.2)=>{say.innerHTML=h;say.classList.remove('on');void say.offsetWidth;say.classList.add('on');sayT=s},voice=k=>ctx.say?.(k);
 // اللاعبين: كل واحد وسيارته، وتتبدل على حسب البلاغ.
 const cast=(slot,look)=>{const g=new T.Group,ring=mesh(kit.geo('who',()=>new T.RingGeometry(1.75,2,36).rotateX(-PI/2)),flat(GLOW[slot%4],{transparent:true,opacity:.85,depthWrite:false}),g,0,.04,0);scene.add(g);ring.visible=!!P;return{g,slot,look,car:null,x:0,z:0,a:PI,v:0,kid:null}};
 const dress=(o,k,r)=>{if(o.car?.k===k)return;if(o.car){kit.drop(o.car.g);view.burst(o.x,1.2,o.z,18,['#fff',PAINT[k][0]],{up:4,spread:3})}o.car=makeCar(kit,o.g,k,r,o.look)};
 const me=cast(P?P.slot:0,ctx.look),pals=new Map;me.x=game.p.x;me.z=game.p.z;dress(me,game.job,rank(game.job));
 // عمود نور على كل بلاغ.
 const beams=Array.from({length:P?5:1},()=>{const g=new T.Group;scene.add(g);const m=flat('#ffe26a',{transparent:true,opacity:.28,depthWrite:false}),c=mesh(kit.geo('beam',()=>new T.CylinderGeometry(1.5,1.7,7,28,1,true)),m,g,0,3.5,0);c.renderOrder=2;const ring=mesh(kit.geo('beamRing',()=>new T.RingGeometry(1.35,1.75,36).rotateX(-PI/2)),flat('#ffd23f'),g,0,.05,0),board=new T.Group;g.add(board);const back=mesh(kit.geo('disc',()=>new T.CircleGeometry(1,30)),flat('#fffdf6'),board,0,0,0,1.05),rim=mesh(kit.geo('disc'),flat('#241038'),board,0,0,-.02,1.17),pics=JOBS.map(j=>mesh(kit.geo('jbPic',()=>new T.PlaneGeometry(1.5,1.5)),picOf(kit,j[2]),board,0,0,.03));return{g,ring,board,pics}});
 const dots=Array.from({length:8},()=>mesh(kit.geo('dotG',()=>new T.CircleGeometry(.24,18).rotateX(-PI/2)),flat('#ffffff',{transparent:true,opacity:.85,depthWrite:false}),scene,0,-9,0));
 // النار بثلاث طبقات، والماي قطرات.
 const FN=P?36:9,fire=['#241038','#ff4a2b','#ffab2e','#fff3a0'].map((c,i)=>{const o=new T.InstancedMesh(blaze(kit),flat(c,{side:T.DoubleSide}),FN);o.frustumCulled=false;scene.add(o);return o}),FQ=new T.Quaternion,FZ=new T.Vector3,WN=34,wet=new T.InstancedMesh(small,flat('#7fdcff'),WN);wet.frustumCulled=false;scene.add(wet);
 const axes=h=>({x:[Math.cos(h.a),-Math.sin(h.a)],z:[Math.sin(h.a),Math.cos(h.a)]}),spotOf=(h,[x,y,z])=>{const q=axes(h);return[h.x+q.x[0]*x+q.z[0]*z,y,h.z+q.x[1]*x+q.z[1]*z]};
 const bed=new T.Group;scene.add(bed);lined(slab(1.9,2.3,.4,.3,.12),toon('#ffffff'),bed,0,.72,0,1,1,1,.03);mesh(slab(1.7,1.2,.12,.25,.05),toon('#8fe3ff'),bed,0,.82,.45);lined(slab(1.3,.6,.24,.2,.1),toon('#ffd6ea'),bed,0,.98,-.72,1,1,1,.025);two(s=>two(z=>mesh(small,toon('#5a6a86'),bed,s*.75,.18,z*.9,.17)));bed.visible=false;
 const slime=(i,x,z,a,s=1,low)=>{const [c,k]=typeof i==='number'?FOLK[i]:i,g=new T.Group;scene.add(g);g.position.set(x,0,z);g.rotation.y=a;g.scale.setScalar(s);const f=kit.slime(g,c,k,low);kit.shadow(g,1.3);return{g,f,shake:0,happy:0}};
 const off=o=>{if(o)kit.drop(o.g)},home=()=>HOMES[game.call.home],inward=h=>{const l=Math.hypot(h.x,h.z);return[-h.x/l,-h.z/l]};
 const sick=()=>{off(pats);const s=game.sick;if(!s)return;const h=home(),u=inward(h);pats=slime(s.who,h.px,h.pz,Math.atan2(u[0],u[1]),1.25);pats.g.position.y=.82;tray.hidden=true;bub.hidden=true;hand.hidden=false;voice('jb-heart')};
 const photo=c=>{const o=slime([c.c,c.kind],0,60,.25);o.g.position.set(0,60,0);o.f.tick(0,0);const q=new T.PerspectiveCamera(30,view.wide,.1,60);q.zoom=Math.min(1,view.wide);q.updateProjectionMatrix();q.position.set(0,61,3.7);q.lookAt(0,60.72,0);q.updateMatrixWorld();const wall=mesh(new T.CircleGeometry(4,20),flat('#bff0ff'),scene,0,60.7,-2);card.querySelector('img').src=view.snap(200,200,q);wall.removeFromParent();wall.geometry.dispose();off(o)};
 const tidy=()=>{off(pats);off(mum);off(rider);kids.forEach(off);pats=mum=rider=null;kids=[];bed.visible=false;tray.hidden=bub.hidden=hand.hidden=card.hidden=true;aim=null};
 const heard=(k,v)=>{
  const p=game.p;idle=0;
  if(k==='call'){tidy();siren=4;voice('jb-'+JOBS[v.k][0])}
  else if(k==='arrive'){
   dress(me,v.k,rank(v.k));const h=home(),u=inward(h);actT=0;ctx.sound('bell');aim=null;
   if(v.k===0){hand.hidden=false;voice('jb-water')}
   if(v.k===1){bed.position.set(h.px,0,h.pz);bed.rotation.y=Math.atan2(u[0],u[1]);bed.visible=true;sick()}
   if(v.k===2){mum=slime([v.c,v.kind],h.px,h.pz,Math.atan2(u[0],u[1]),1.35);photo(v);card.hidden=false;card.classList.add('big');voice('jb-look')}
  }
  else if(k==='look'){card.classList.remove('big');seekT=0;kids=v.kids.map((q,i)=>slime([q.c,q.kind],SPOTS[q.s].x,SPOTS[q.s].z,Math.atan2(-SPOTS[q.s].x,-SPOTS[q.s].z),.85,true));tell('🔎',1)}
  else if(k==='not'){const o=kids[v];if(o)o.shake=.7;ctx.tone(300);tell('🙅',.8)}
  else if(k==='found'){const o=kids[v.lost];kids[v.lost]=null;off(o);rider=slime([v.c,v.kind],p.x,p.z,0,.7,true);ctx.sound('win');view.burst(p.x,1.5,p.z,26,[v.c,'#fff','#ffd23f'],{up:6,spread:4,life:1});tell('💚',1.2);voice('jb-home');card.hidden=true}
  else if(k==='out'){const [x,y,z]=spotOf(home(),FLAMES[v]);view.burst(x,y+.3,z,16,['#ffffff','#d9d3ea','#bfeaff'],{up:3,spread:2,g:-1,life:.9,size:.2});ctx.sound('squish');ctx.tone(620)}
  else if(k==='beat'){ctx.tone(150);setTimeout(()=>ctx.tone(110),120);if(pats)pats.shake=.3;bub.hidden=false;bub.innerHTML='💓'.repeat(v)}
  else if(k==='ill'){hand.hidden=true;bub.innerHTML=ILLS[v.ill][0];bub.classList.add('ill');tray.hidden=false;tray.innerHTML=v.tools.map(i=>`<button data-give="${i}">${ILLS[i][1]}</button>`).join('');voice('jb-give')}
  else if(k==='no'){if(pats)pats.shake=.8;ctx.tone(170)}
  else if(k==='well'){tray.hidden=true;bub.innerHTML='😊';bub.classList.remove('ill');if(pats){pats.happy=1.5;view.burst(pats.g.position.x,2,pats.g.position.z,26,['#ff7fbe','#ffd23f','#5ef0bf'],{up:5,spread:3,life:.9})}ctx.sound('win');if(game.sick)setTimeout(()=>{if(!over&&game.sick)sick()},1300)}
  else if(k==='done'){
   hand.hidden=card.hidden=true;ctx.sound('win');tell(P?'+20 💪':'👏',1.5);voice('jb-thanks');const h=HOMES[v.home],u=inward(h);if(v.k===0){mum=slime(v.home,h.px-u[0]*1.2,h.pz-u[1]*1.2,Math.atan2(u[0],u[1]),1.1);mum.happy=3}if(mum)mum.happy=3;if(rider){const q=rider;rider=null;q.happy=3;q.g.position.set(h.px+u[1]*1.3,0,h.pz-u[0]*1.3);q.g.rotation.y=Math.atan2(u[0],u[1]);kids.push(q)}
   view.burst(h.px,2.4,h.pz,40,['#ff7fbe','#ffd23f','#5ef0bf','#8fe3ff'],{up:7,spread:5,life:1.1})
  }
  else if(k==='free'||k==='helped'){tidy();if(k==='helped'){tell('🤝',1);ctx.sound('plop')}}
  else if(k==='over'&&!over){over=true;setTimeout(()=>ctx.done({score:game.score,job:game.job}),600)}
 };
 // إصبع الطفل: يرش الماي، أو يضغط على المريض.
 const point=e=>{const r=box.getBoundingClientRect();aim=[(e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2]},busy=()=>game.state==='act';let grab=null;
 const down=e=>{if(!busy()||e.target.closest('button'))return;if(game.call.k===0)point(e);else if(game.call.k===1&&game.sick?.beats<3){game.listen(heard)}},move=e=>{if(aim&&busy()&&game.call.k===0&&(e.buttons||e.pointerType==='touch'))point(e);if(grab)grab.style.transform=`translate(${e.clientX-grab.x0}px,${e.clientY-grab.y0}px)`},up=()=>{aim=null;if(grab){const b=grab;grab=null;b.style.transform='';b.classList.remove('held');give(b)}};
 const give=b=>{idle=0;if(game.give(+b.dataset.give,heard)===false){b.classList.remove('shake');void b.offsetWidth;b.classList.add('shake');b.disabled=true}};
 tray.addEventListener('pointerdown',e=>{const b=e.target.closest('button');if(!b||b.disabled||grab)return;e.preventDefault();grab=b;b.x0=e.clientX;b.y0=e.clientY;b.classList.add('held');ctx.sound('plop')});tray.addEventListener('click',e=>{const b=e.target.closest('button');if(b&&!e.detail)give(b)});
 box.addEventListener('pointerdown',down);addEventListener('pointermove',move);addEventListener('pointerup',up);addEventListener('pointercancel',up);
 const key=e=>{if(e.key===' '&&busy()){e.preventDefault();if(game.call.k===0){const f=game.call.flames.find(f=>f.h>0);if(f)game.spray(f.i,.12,heard)}else if(game.call.k===1)game.listen(heard)}};addEventListener('keydown',key);
 // وين يرش: على واجهة البيت، ويلزق بأقرب نار.
 const hitAt=()=>{if(!aim||!busy()||game.call.k!==0)return null;const h=home(),q=axes(h);V.set(aim[0],aim[1],.5).unproject(cam).sub(cam.position).normalize();const nx=q.z[0],nz=q.z[1],d=((h.x+nx*2.1-cam.position.x)*nx+(h.z+nz*2.1-cam.position.z)*nz)/(V.x*nx+V.z*nz);if(!(d>0))return null;const wx=cam.position.x+V.x*d,wy=cam.position.y+V.y*d,wz=cam.position.z+V.z*d,x=(wx-h.x)*q.x[0]+(wz-h.z)*q.x[1];let best=null,m=1.45;for(const f of game.call.flames)if(f.h>0){const l=Math.hypot(FLAMES[f.i][0]-x,FLAMES[f.i][1]+.35-wy);if(l<m){m=l;best=f.i}}return{i:best,at:best===null?[wx,wy,wz]:spotOf(h,FLAMES[best])}};
 const screen=(x,y,z)=>{V.set(x,y,z).project(cam);return[(V.x+1)/2,(1-V.y)/2]};let water=null;
 view.step=real=>{
  if(P){for(const p of P.peers()){const d=p.mv&&Jobs.read(p.mv.d);let o=pals.get(p.slot);if(!o){o=cast(p.slot,p.look);pals.set(p.slot,o);const [x,z]=[[0,8],[-3,7],[3,7],[0,5]][order.indexOf(p.slot)]||[0,8];o.x=x;o.z=z;dress(o,order.indexOf(p.slot)%3,1)}o.on=!p.off;if(d){o.to=d;game.merge(d.did,(k,i)=>{if(P.time()>1){ctx.tone(700)}})}}if(P.time()<0)return}
  if(!told.on){told.on=1;if(P){tell('💪',1.2);voice('jb-team');siren=4}else heard('call',game.call)}
  idle+=real;const input=stick.read();if(input.x||input.z)idle=0;
  water=hitAt();for(let left=real;left>1e-4;left-=1/45){const d=Math.min(left,1/45);if(water&&water.i!==null){hand.hidden=true;idle=0;game.spray(water.i,d,heard);if(game.state!=='act')water=null}else if(busy())game.wet=null;game.step(d,input,heard)}
  if(water){aimT+=real;if(aimT>.13){aimT=0;ctx.tone(250+Math.random()*120)}}if(siren>0&&(siren-real*2.4|0)!==(siren|0))ctx.tone((siren|0)%2?780:590);siren=Math.max(0,siren-real*2.4);actT+=real;if(game.state==='seek')seekT+=real;
  if(idle>7&&!over){idle=0;const c=game.call;if(busy()&&c.k<2){hand.hidden=c.k===1&&game.sick?.beats>=3;voice(c.k===0?'jb-water':game.sick?.beats>=3?'jb-give':'jb-heart')}else if(!P&&c&&game.state==='drive')voice('jb-'+JOBS[c.k][0])}
  if(!P)return;if(game.score!==from){from=game.score;P.score(from)}
  const d=game.pack(),now=P.time(),s=[...d.slice(0,2),d[2]/10|0,...d.slice(3)].join();if(now-sent>(s===last?1:.17)){P.move(d);sent=now;last=s}
 };
 view.draw=(dt,t)=>{
  const g=game,p=g.p,c=g.call,act=g.state==='act'||g.state==='cheer'&&c;if((sayT-=dt)<=0)say.classList.remove('on');box.classList.toggle('jbAct',g.state==='act');idol.scale.set(1+Math.sin(t*3)*.05,.85-Math.sin(t*3)*.05,.95);
  const want=act?view.wide<.8?c.k?2.2:1.35:c.k?2.7:2.3:0;shiftX+=(want-shiftX)*(1-Math.exp(-dt*6));let mx=p.x,mz=p.z,ma=p.a;
  if(act||shiftX>.05){const h=c?HOMES[c.home]:null;if(h){const q=axes(h),k=clamp(shiftX/(view.wide<.8?1.3:2.2),0,1);const u=inward(h),b=c.k?0:view.wide<.8?2.6:1.7;mx+=(h.px+q.x[0]*-shiftX+u[0]*b-p.x)*k;mz+=(h.pz+q.x[1]*-shiftX+u[1]*b-p.z)*k;ma=p.a+turn(p.a,h.a+PI+.35)*k}}
  const put=(o,x,z,a,v,on)=>{o.g.position.set(x,0,z);o.g.rotation.y=a;o.x=x;o.z=z;o.car.tick(t,v,on)};put(me,mx,mz,ma,p.v,g.state!=='seek'||P);
  if(rider){rider.g.position.set(mx,2.62*me.car.g.scale.x,mz);rider.g.rotation.y=ma;rider.f.tick(t,0,{happy:1})}
  for(const o of pals.values()){o.g.visible=!!o.on;if(!o.to)continue;const k=1-Math.exp(-dt*8),x=o.x,z=o.z;if(Math.hypot(o.to.x-x,o.to.z-z)>9){o.x=o.to.x;o.z=o.to.z}else{o.x+=(o.to.x-x)*k;o.z+=(o.to.z-z)*k}o.v+=(Math.hypot(o.x-x,o.z-z)/Math.max(dt,.004)-o.v)*Math.min(1,dt*8);o.a+=turn(o.a,o.to.a)*k;dress(o,o.to.job,1);put(o,o.x,o.z,o.a,o.v,true);
   const q=o.to.kid&&g.calls[o.to.i];if(q&&!o.kid)o.kid=slime([q.c,q.kind],o.x,o.z,0,.7,true);if(!q&&o.kid){off(o.kid);o.kid=null}if(o.kid){o.kid.g.position.set(o.x,2.62*o.car.g.scale.x,o.z);o.kid.g.rotation.y=o.a;o.kid.f.tick(t,0,{happy:1})}}
  // البلاغات والدرب لها.
  const open=g.open(),show=act?[]:g.state==='home'?[g.i]:g.state==='seek'?[]:open;beams.forEach((b,i)=>{const n=show[i];b.g.visible=n!==undefined;if(!b.g.visible)return;const q=g.calls[n],h=HOMES[q.home];b.g.position.set(h.px,0,h.pz);b.ring.scale.setScalar(1+Math.sin(t*4)*.08);b.board.position.y=4.3+Math.sin(t*3+i)*.18;b.board.quaternion.copy(cam.quaternion);b.pics.forEach((m,k)=>m.visible=k===q.k)});
  let to=g.goal;if(!to&&g.state==='seek'&&seekT>22)to=SPOTS[c.kids[c.lost].s];if(!to&&P&&g.state==='drive'){const l=open.map(i=>HOMES[g.calls[i].home]).map(h=>[Math.hypot(h.px-p.x,h.pz-p.z),{x:h.px,z:h.pz}]).sort((a,b)=>a[0]-b[0])[0];to=l?.[1]}
  const gx=to?to.x-p.x:0,gz=to?to.z-p.z:0,gl=Math.hypot(gx,gz)||1;dots.forEach((d,i)=>{const s=2.3+((i+t*2.2)%8)*.85;d.visible=!!to&&!act&&s<gl-1.6;if(d.visible)d.position.set(p.x+gx/gl*s,.06,p.z+gz/gl*s)});
  // النار: بيت البلاغ الحالي، وبيوت باقي البلاغات المفتوحة.
  cam.getWorldDirection(FZ).negate();FQ.setFromRotationMatrix(O.matrix.lookAt(FZ,V.set(0,0,0),cam.up));let n=0;for(const i of new Set([...open,...act&&c.k===0?[g.i]:[]])){const q=g.calls[i];if(q.k!==0)continue;for(const f of q.flames){if(f.h<=0||n>=FN)continue;const [x,y,z]=spotOf(HOMES[q.home],FLAMES[f.i]),s=.45+f.h*.75;fire.forEach((m,k)=>{const w=[1.14,1,.68,.38][k]*s,hh=[1.1,1,.7,.42][k]*s*(1+Math.sin(t*(9+k)+f.i*2)*.09);O.position.set(x,y-.62*s-(k?0:.05*s),z).addScaledVector(FZ,k*.05);O.quaternion.copy(FQ);O.rotateZ(Math.sin(t*5+f.i+k*.4)*.09);O.scale.set((Math.sin(t*7+f.i*3+k)>0?1:-1)*w*1.05,hh*1.75,1);O.updateMatrix();m.setMatrixAt(n,O.matrix)});n++}}
  O.rotation.set(0,0,0);O.scale.setScalar(.0001);O.position.set(0,-50,0);O.updateMatrix();for(const m of fire){for(let i=n;i<FN;i++)m.setMatrixAt(i,O.matrix);m.instanceMatrix.needsUpdate=true}
  const on=water&&g.state==='act';if(on){const s=me.car.g.scale.x,ca=Math.cos(ma),sa=Math.sin(ma),x0=mx+(-.55*ca+1.7*sa)*s,z0=mz+(.55*sa+1.7*ca)*s;water.from=[x0,1.55*s,z0]}
  for(let i=0;i<WN;i++){if(on){const k=(i/WN+t*2.1)%1,[a,b,d]=water.from,[x,y,z]=water.at,r=.1+k*.11;O.position.set(a+(x-a)*k+Math.sin(i*7+t*9)*.09*k,b+(y+.2-b)*k+Math.sin(k*PI)*.9,d+(z-d)*k+Math.cos(i*5+t*8)*.09*k);O.scale.setScalar(r)}else{O.position.set(0,-50,0);O.scale.setScalar(.0001)}O.rotation.set(0,0,0);O.updateMatrix();wet.setMatrixAt(i,O.matrix)}wet.instanceMatrix.needsUpdate=true;
  const live=(o,i=0,run=0)=>{if(!o)return;o.shake=Math.max(0,o.shake-dt);o.happy=Math.max(0,o.happy-dt);o.f.tick(t+i,run,{happy:o.happy>0});o.g.rotation.z=o.shake?Math.sin(t*36)*o.shake*.22:0};live(pats);live(mum,1);kids.forEach((o,i)=>live(o,i*1.7,.35));
  if(pats&&g.sick&&pats.happy<=0)pats.g.rotation.z+=Math.sin(t*2.2)*.05;
  // الكاميرا: من فوق وهو يسوق، وقريبة وهو يشتغل.
  const tall=view.wide<.8;if(act){const h=HOMES[c.home],u=inward(h);if(c.k===0){const d=tall?13.4:10.4;E.set(h.x+u[0]*(1.9+d),tall?6.6:5.6,h.z+u[1]*(1.9+d));A.set(h.x+u[0]*1.9,tall?1.7:2,h.z+u[1]*1.9)}else{const d=tall?7.6:7.4,k=c.k===1&&!tray.hidden?-.45:0;E.set(h.px+u[0]*d,3.1,h.pz+u[1]*d);A.set(h.px,1.35+k,h.pz)}}
  else{E.set(p.x,tall?14.5:12,p.z+(tall?12:11));A.set(p.x+p.vx*.12,.6,p.z-(tall?-.6:.5))}
  const k=first?1:1-Math.exp(-dt*(act?4:6));first=false;eye.lerp(E,k);at.lerp(A,k);cam.position.copy(eye);cam.lookAt(at);cam.updateMatrixWorld();city.tick(t,dt,act?{x:cam.position.x*2,z:cam.position.z*2}:p,cam.position);
  // مكان الفقاعة والإصبع على الشاشة.
  if(!bub.hidden&&pats){const [x,y]=screen(pats.g.position.x,3,pats.g.position.z);bub.style.left=clamp(x,.2,.8)*100+'%';bub.style.top=clamp(y,.12,.6)*100+'%'}
  if(!hand.hidden){let q=null;if(c?.k===0){const f=c.flames.find(f=>f.h>0);if(f)q=spotOf(HOMES[c.home],FLAMES[f.i])}else if(pats)q=[pats.g.position.x,1.6,pats.g.position.z];if(q){const [x,y]=screen(...q);hand.style.left=x*100+'%';hand.style.top=y*100+'%'}}
  const s=P?open.map(i=>JOBS[g.calls[i].k][2]).join(''):g.calls.map((q,i)=>g.done.has(i)?'✅':i===g.i?'!'+JOBS[q.k][2]:JOBS[q.k][2]).join('|');if(s!==top){top=s;$('.jbTop').innerHTML=P?'':g.calls.map((q,i)=>`<i class="${g.done.has(i)?'got':i===g.i?'now':''}">${g.done.has(i)?'✅':JOBS[q.k][2]}</i>`).join('')}
 };
 // للاختبار: مكان النار والمريض على الشاشة.
 Object.assign(hook,{flame(i){const r=box.getBoundingClientRect(),[x,y]=screen(...spotOf(home(),FLAMES[i]));return[r.left+x*r.width,r.top+y*r.height]},go(x,z){Object.assign(game.p,{x,z,vx:0,vz:0})},home,spots:SPOTS,pads:()=>HOMES,pals:()=>[...pals.values()].map(o=>({slot:o.slot,k:o.car?.k,i:o.to?.i??-1,x:o.x,z:o.z})),still:()=>eye.distanceTo(E)<.25&&at.distanceTo(A)<.2,car:()=>me.car});
 view.go();
 return{game,view,stop(){stick.stop();removeEventListener('pointermove',move);removeEventListener('pointerup',up);removeEventListener('pointercancel',up);removeEventListener('keydown',key);view.stop()}}
}
// صور السيارات لصفحة الاختيار ونهاية الدوام: كل وحدة بشكلها الحالي. تنرسم مرة وتنحفظ لين يتغير شكل الطفل.
const shots=new Map;
export function carPics(list,look){
 const key=([k,r])=>[k,r,JSON.stringify(look)].join(),need=list.filter(q=>!shots.has(key(q)));
 if(need.length){
  const kit=makeKit();let gl;try{gl=new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true})}catch{return[]}
  const scene=new T.Scene,sun=new T.DirectionalLight('#fff4dd',1.7),cam=new T.PerspectiveCamera(28.5,1.25,.1,60);sun.position.set(4,9,7);scene.add(sun,new T.HemisphereLight('#ffffff','#b48bff',1.6));gl.setSize(400,320,false);cam.position.set(4.6,3.6,8.2);cam.lookAt(0,1.5,0);
  for(const q of need){const c=makeCar(kit,scene,q[0],q[1],look);c.g.rotation.y=.12;cam.fov=[24,25,27,27.5,28.5][q[1]];cam.updateProjectionMatrix();c.tick(.4,0,true);gl.render(scene,cam);shots.set(key(q),gl.domElement.toDataURL('image/png'));kit.drop(c.g)}
  kit.free();gl.dispose();gl.forceContextLoss()
 }
 return list.map(q=>shots.get(key(q)))
}
