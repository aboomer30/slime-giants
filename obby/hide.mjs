// غميضة بالمدينة المجسمة: الرسم واللمس. القواعد بـplay/seek.mjs. نفس مدينة السلايم وبيبانها.
import {T,makeKit,makeView} from './kit.mjs';
import {buildCity} from './city.mjs';
import {Hide,SPOTS,starts} from '../play/seek.mjs';
const PI=Math.PI,TAU=PI*2,clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),ar=n=>Number(n).toLocaleString('en'),two=f=>[-1,1].map(f),GLOW=['#ffd23f','#5ef0bf','#ff9ecb','#8fe3ff'];
function makeSpot(kit,to,s,i){
 const {mesh,lined,toon,flat,slab,puck,ball,small,tube,cone,geo,stripes,steps}=kit,g=new T.Group,lid=new T.Group;g.position.set(s.x,0,s.z);g.rotation.y=Math.atan2(-s.x,-s.z)+(i%3-1)*.3;to.add(g);kit.shadow(g,2);
 if(s.k==='barrel'){lined(tube,toon('#b9753f'),g,0,.55,0,.56,1.1,.56,.04);for(const y of [.24,.86])mesh(tube,toon('#5a6a86'),g,0,y,0,.59,.1,.59);g.add(lid);lined(puck(.6,.16),toon('#d79a5c'),lid,0,1.2,0,1,1,1,.04)}
 if(s.k==='box'){lined(slab(1.2,1.2,1,.12,.06),toon('#ffb35c'),g,0,1,0,1,1,1,.035);two(q=>{const m=mesh(slab(1.24,.16,.12,.04,.02),toon('#e08a34'),g,0,.55,q*.6);m.rotation.set(PI/2,0,0)});mesh(kit.star,toon('#fff3dc'),g,0,.5,.61,.26,.26,.2);g.add(lid);lined(slab(1.3,1.3,.16,.12,.05),toon('#ffd08a'),lid,0,1.18,0,1,1,1,.035)}
 if(s.k==='bush'){for(const [x,y,z,r] of [[-.42,.4,0,.46],[.42,.4,.1,.46],[0,.42,-.3,.5],[0,.36,.36,.42]])lined(ball,toon('#4fce7a'),g,x,y,z,r,r,r,.04);g.add(lid);lined(ball,toon('#69e091'),lid,0,.86,0,.5,.46,.5,.04);for(let k=0;k<5;k++)mesh(small,flat(['#ff9ecb','#ffd23f'][k%2]),lid,Math.cos(k*1.26)*.42,.95+(k%2)*.12,Math.sin(k*1.26)*.42,.08)}
 if(s.k==='jar'){lined(ball,toon('#ff8cc6'),g,0,.52,0,.62,.56,.62,.04);mesh(tube,toon('#ffb0da'),g,0,1,0,.42,.16,.42);g.add(lid);lined(puck(.5,.2),toon('#ffd23f'),lid,0,1.24,0,1,1,1,.04);lined(ball,toon('#ff5d73'),lid,0,1.32,0,.13)}
 if(s.k==='tent'){const m=geo('tentMat2',()=>{const x=stripes.clone();x.repeat.set(5,1);x.needsUpdate=true;return new T.MeshToonMaterial({map:x,gradientMap:steps})});g.add(lid);mesh(cone,kit.ink,lid,0,.72,0,.9,1.55,.9);mesh(cone,m,lid,0,.72,0,.84,1.45,.84);lined(ball,toon('#ffd23f'),lid,0,1.5,0,.12);mesh(ball,flat('#3a1468'),lid,0,.3,.56,.26,.34,.2)}
 // عيون تطل من المكان.
 const eyes=new T.Group;eyes.position.set(0,.78,.66);g.add(eyes);two(q=>{mesh(small,flat('#fff'),eyes,q*.18,0,0,.17,.2,.1);mesh(small,flat('#24103c'),eyes,q*.18,0,.08,.08,.1,.05)});eyes.visible=false;
 const ring=mesh(geo('spotRing',()=>new T.RingGeometry(.98,1.2,36).rotateX(-PI/2)),flat('#5ef0bf',{transparent:true,opacity:.85,depthWrite:false}),to,s.x,.05,s.z);ring.renderOrder=1;return{g,lid,eyes,ring,open:0,shake:0}
}
export function openHide(host,ctx){
 const P=ctx.party;if(!P?.peers){host.innerHTML='<p class="v3No">👫</p>';return{stop(){}}}
 const kit=makeKit(),order=[P.slot,...P.peers().map(p=>p.slot)].sort((a,b)=>a-b),game=new Hide(P.seed,P.rand,order,P.slot,P.len/order.length),view=makeView(host,kit,{label:'غميضة بالمدينة',sky:'day',fog:[34,95],fov:[56,46,40],state:()=>game});if(!view)return{stop(){}};
 const {scene,cam,hud,box}=view,{mesh,lined,toon,flat,ball,small,puck}=kit;
 kit.quiet=true;// بدون دواير البيبان: هني ما تنفتح ألعاب
 kit.giant=(kind,to,k)=>{const g=new T.Group;to.add(g);g.scale.setScalar(k);lined(ball,toon('#99ce61'),g,0,4.6,0,3,3,2.6,.09);two(s=>{mesh(ball,flat('#fff9ee'),g,s*1.1,5.2,2.2,.8,.9,.5);mesh(ball,flat('#241038'),g,s*1.1,5.2,2.6,.36,.44,.2);lined(kit.cone,toon('#ffd98a'),g,s*1.6,7.4,0,.5,1.5,.5,.05).rotation.z=-s*.35});mesh(ball,flat('#241038'),g,0,3.6,2.5,.6,.34,.2);return g};
 mesh(new T.CircleGeometry(200,40).rotateX(-PI/2),toon('#5cc8ea'),scene,0,-3,0);lined(puck(19.7,2.6,.5),toon('#6fd39a'),scene,0,0,0,1,1,1,.12);const city=buildCity(T,kit,scene);
 lined(puck(2.3,.7,.2),toon('#b79bff'),scene,0,.7,0,1,1,1,.05);mesh(puck(1.9,.2),toon('#5ef0bf'),scene,0,.78,0);const idol=lined(ball,toon('#5ef0bf'),scene,0,1.6,0,1,.85,.95,.05);two(s=>mesh(small,flat('#24103c'),idol,s*.36,.2,.9,.12,.18,.08));
 const spots=SPOTS.map((s,i)=>makeSpot(kit,scene,s,i)),stars=Array.from({length:8},()=>lined(kit.star,toon('#ffd23f',{emissive:'#8a5a00'}),scene,0,-9,0,.42,.42,.42,.05)),pops=['#ff9ecb','#ffd23f','#8fe3ff'].map(c=>{const g=new T.Group;scene.add(g);lined(ball,toon(c),g,0,.3,0,.4,.32,.38,.03);two(s=>mesh(small,flat('#24103c'),g,s*.14,.36,.34,.05,.07,.03));g.visible=false;return{g,t:9,i:0}});
 const cast=(slot,look)=>{const g=new T.Group;scene.add(g);const f=kit.kid(look,g),ring=mesh(kit.geo('who',()=>new T.RingGeometry(.5,.66,30).rotateX(-PI/2)),flat(GLOW[slot],{transparent:true,opacity:.9,depthWrite:false}),g,0,.05,0);ring.renderOrder=1;kit.shadow(g,1.3);
  const lens=new T.Group;g.add(lens);lens.position.set(0,2.05,0);const o=mesh(kit.geo('lens',()=>new T.TorusGeometry(.26,.08,8,24)),toon('#ffd23f'),lens,0,0,0),h=mesh(kit.tube,toon('#ff5d73'),lens,.3,-.32,0,.07,.36,.07);h.rotation.z=.78;mesh(ball,flat('#bff3ff',{transparent:true,opacity:.7}),lens,0,0,0,.24,.24,.04);o.renderOrder=2;return{g,f,lens,slot,x:0,z:0,a:0,v:0}};
 const mine=cast(P.slot,ctx.look),pals=new Map,arrow=mesh(kit.cone,flat('#ffe26a'),scene,0,3,0,.24,.44,.24);arrow.rotation.x=PI;
 hud.innerHTML='<div class="v3Top"><b class="hkTime" dir="ltr"></b><b class="hkRole"></b><span class="hkWho"></span></div><div class="hkHeat"></div><div class="v3Say" aria-live="polite"></div><div class="hkShut"><i>🙈</i><b></b></div><div class="hkStick"><b></b></div>';
 const $=q=>hud.querySelector(q),say=$('.v3Say'),stick=$('.hkStick'),knob=$('.hkStick b'),J={id:null,x:0,y:0,dx:0,dy:0},keys={};let sayT=0,shown='',cold='',sent=-9,last='',from=0,told={},over=false,cx=0,cz=0,first=true;
 const tell=(h,s=1.2)=>{say.innerHTML=h;say.classList.remove('on');void say.offsetWidth;say.classList.add('on');sayT=s},voice=k=>{ctx.say?.(k)};
 const down=e=>{if(J.id!==null)return;J.id=e.pointerId;try{box.setPointerCapture(J.id)}catch{}e.preventDefault();const r=box.getBoundingClientRect();J.x=e.clientX;J.y=e.clientY;stick.style.cssText=`display:block;left:${e.clientX-r.left}px;top:${e.clientY-r.top}px`;knob.style.transform=''},
  move=e=>{if(e.pointerId!==J.id)return;const a=e.clientX-J.x,b=e.clientY-J.y,d=Math.hypot(a,b)||1,k=Math.min(1,d/46);J.dx=a/d*k;J.dy=b/d*k;knob.style.transform=`translate(${J.dx*42}px,${J.dy*42}px)`},up=e=>{if(e.pointerId!==J.id)return;J.id=null;J.dx=J.dy=0;stick.style.display='none'};
 box.addEventListener('pointerdown',down);box.addEventListener('pointermove',move);box.addEventListener('pointerup',up);box.addEventListener('pointercancel',up);
 const key=e=>{if(/^Arrow/.test(e.key)){keys[e.key]=e.type==='keydown'?1:0;e.preventDefault()}};addEventListener('keydown',key);addEventListener('keyup',key);
 const role=()=>{if(game.over)return;for(const s of spots)s.shake=0;tell(game.state===3?'👀 دورك تدوّر!':'🙈 تخبّى!',1.8);voice(game.state===3?'sk-seek':'sk-hide');ctx.sound('bell');first=true};
 const peers=()=>P.peers().map(p=>{const d=p.mv&&Hide.read(p.mv.d),at=starts(order.length)[game.order.indexOf(p.slot)]||{x:0,z:0},o=pals.get(p.slot)||pals.set(p.slot,cast(p.slot,p.look)).get(p.slot);if(!o.seen){o.x=at.x;o.z=at.z;o.seen=1}o.to=d&&d.round===game.round?d:{x:at.x,z:at.z,a:Math.atan2(at.x,at.z),state:p.slot===game.seeker?3:0,spot:-1,round:d?d.round:-1,t:d?d.t:0,mask:0,caught:0};return{slot:p.slot,off:p.off,...o.to,x:o.x,z:o.z}});
 const puff=(i,c=['#fff7ea'],n=14)=>view.burst(SPOTS[i].x,.8,SPOTS[i].z,n,c,{up:4,spread:3.2,size:.14});
 const heard=(k,q)=>{
  const p=game.p;
  if(k==='round')role();
  else if(k==='seek'){if(game.state===3){tell('يلا دوّرهم! 🔍',1.4);voice('sk-go')}else tell('🤫',1);ctx.tone(880)}
  else if(k==='in'){spots[q].shake=.5;puff(q,['#fff7ea'],8);ctx.sound('squish')}else if(k==='out')ctx.tone(620);
  else if(k==='empty'){puff(q);ctx.tone(260)}
  else if(k==='slime'){puff(q,['#5ef0bf','#ffd23f']);ctx.sound('bell');tell('+3',.7)}
  else if(k==='found'){const o=pals.get(q);ctx.sound('win');tell('لقيته! 🎉',1.3);if(o)view.burst(o.x,1.4,o.z,34,[GLOW[q],'#fff','#ffd23f'],{up:6,spread:5,life:1})}
  else if(k==='caught'){ctx.sound('mix');tell('😮 لقاك!',1.6);voice('sk-found');view.burst(p.x,1.4,p.z,24,['#ff9ecb','#fff'],{up:5,spread:4,life:.9})}
  else if(k==='star'){ctx.tone(760);const s=game.stars[q];view.burst(s.x,.9,s.z,10,['#ffd23f','#fff']);tell('⭐ +2',.6)}
 };
 view.step=real=>{
  if(P.time()<0){peers();return paint([])}
  if(!told.on){told.on=1;role()}
  const list=peers(),x=J.dx+(keys.ArrowRight||0)-(keys.ArrowLeft||0),z=J.dy+(keys.ArrowDown||0)-(keys.ArrowUp||0),l=Math.max(1,Math.hypot(x,z)),input={x:x/l,z:z/l};
  for(let left=real;left>1e-4;left-=1/45)game.step(Math.min(left,1/45),input,list,heard);
  if(game.score!==from){from=game.score;P.score(from)}
  // المكان ينرسل إذا تغير، وإلا مرة بالثانية.
  const d=game.pack(),now=P.time(),s=[...d.slice(0,4),d[4]/1000|0,d[5],d[6]].join();if(now-sent>(s===last?1:.16)){P.move(d);sent=now;last=s}
  if(game.over&&!over){over=true;P.score(game.score);P.done()}
  paint(list)
 };
 function paint(list){
  const g=game,seek=g.state===3,h=seek&&g.seeking&&!g.over?g.heat(list):null,c=h===null?'':h<4.5?'🔥':h<10?'😊':'🥶',shut=seek&&!g.seeking&&!g.over&&P.time()>=0;
  const who=g.order.filter(s=>s!==g.seeker).map(s=>{const q=s===P.slot?g:list.find(p=>p.slot===s),got=s===P.slot?g.state===2:seek?g.caught>>s&1:(list.find(p=>p.slot===g.seeker)?.caught||0)>>s&1;return`<i style="--c:${GLOW[s]}" class="${got?'got':''}">${got?'😮':q?'🙈':'·'}</i>`}).join(''),s=[Math.ceil(g.left),g.seeking,g.state,who,shut].join('|');
  if(s!==shown){shown=s;$('.hkTime').textContent='⏱️ '+ar(Math.ceil(g.left));$('.hkRole').textContent=seek?'🔍':g.state===2?'😮':g.state===1?'🙈':g.seeking?'🏃':'🙈';$('.hkWho').innerHTML=who;const v=$('.hkShut');v.classList.toggle('on',shut);v.lastChild.textContent=ar(Math.ceil(g.left))}
  if(c!==cold){cold=c;$('.hkHeat').textContent=c;box.classList.toggle('hot',c==='🔥');if(c==='🔥')ctx.tone(540)}
 }
 view.draw=(dt,t)=>{
  const g=game,p=g.p,seek=g.state===3,boss=seek?null:pals.get(g.seeker),mask=seek?g.mask:boss?.to?.mask||0;if((sayT-=dt)<=0)say.classList.remove('on');
  idol.scale.set(1+Math.sin(t*3)*.05,.85-Math.sin(t*3)*.05,.95);
  const put=(o,x,z,a,v,show)=>{o.g.visible=show;o.g.position.set(x,v>.5?Math.abs(Math.sin(t*11))*.09:0,z);o.g.rotation.y=a;o.f.tick(t,Math.min(1,v/5));kit.stride(o.f,t,Math.min(1,v/5));o.lens.visible=o.slot===g.seeker;o.lens.rotation.y=t*2};
  put(mine,p.x,p.z,p.a,p.v,g.state!==1);
  for(const o of pals.values()){if(!o.to)continue;const k=1-Math.exp(-dt*9),x=o.x,z=o.z;if(Math.hypot(o.to.x-o.x,o.to.z-o.z)>9){o.x=o.to.x;o.z=o.to.z}else{o.x+=(o.to.x-o.x)*k;o.z+=(o.to.z-o.z)*k}o.v+=(Math.hypot(o.x-x,o.z-z)/Math.max(dt,.004)-o.v)*Math.min(1,dt*10);o.a+=Math.atan2(Math.sin(o.to.a-o.a),Math.cos(o.to.a-o.a))*k;put(o,o.x,o.z,o.a,o.v,o.to.state!==1&&P.peers().some(q=>q.slot===o.slot))}
  // المكان اللي داخله أحد يهتز ويطل كل شوي.
  const inside=new Map;if(g.state===1)inside.set(g.spot,P.slot);for(const o of pals.values())if(o.to?.state===1&&o.to.spot>=0)inside.set(o.to.spot,o.slot);
  let near=-1,best=99;spots.forEach((s,i)=>{const q=Math.hypot(SPOTS[i].x-p.x,SPOTS[i].z-p.z);if(q<best&&!(mask>>i&1)&&!inside.has(i)){best=q;near=i}});
  spots.forEach((s,i)=>{
   const on=mask>>i&1,who=inside.get(i),slime=g.slimes?.includes(i)&&!on,beat=(t*1000+i*1900)%(who!==undefined?6000:9500)/1000,peek=(who!==undefined||slime&&g.seeking)&&beat<.9;s.open+=((on?1:0)-s.open)*(1-Math.exp(-dt*12));s.shake=Math.max(0,s.shake-dt);
   s.lid.position.y=s.open*.9;s.lid.rotation.z=s.open*.9;s.g.rotation.z=peek?Math.sin(t*34)*.07:s.shake?Math.sin(t*40)*s.shake*.2:0;s.g.scale.y=1+Math.sin(Math.min(1,s.open)*PI)*.12;s.eyes.visible=!on&&(who!==undefined&&!seek||peek);
   s.ring.visible=!seek&&g.state===0||seek&&g.seeking&&!on;if(s.ring.visible)s.ring.scale.setScalar(1+Math.sin(t*4+i)*.06);
   if(on&&!s.was&&g.slimes?.includes(i)){const o=pops[g.slimes.indexOf(i)];if(o.i!==g.round*100+i){o.i=g.round*100+i;o.t=0;o.g.position.set(SPOTS[i].x,0,SPOTS[i].z)}}s.was=on
  });
  for(const o of pops){o.t+=dt;o.g.visible=o.t<1.8;if(o.g.visible){o.g.position.y=.6+Math.abs(Math.sin(o.t*4.5))*1.3;o.g.rotation.y=o.t*5}}
  stars.forEach((m,i)=>{const s=g.stars?.[i];m.visible=!!s&&!s.got&&g.state!==3&&g.state!==2&&!g.over;if(m.visible){m.position.set(s.x,.8+Math.sin(t*3+i)*.12,s.z);m.rotation.y=t*2+i}});
  // سهم فوق راسي، أو فوق المكان اللي أدخله.
  const point=g.state===0&&!g.seeking&&best>1.6&&near>=0;arrow.visible=!g.over;arrow.position.set(point?SPOTS[near].x:p.x,(point||g.state===1?2.3:2.05)+(g.state===3?.6:0)+Math.sin(t*5)*.14,point?SPOTS[near].z:p.z);
  const tall=view.wide<.8,H=tall?12.5:10.5,D=tall?10.5:10,k=first?1:1-Math.exp(-dt*5);first=false;cx+=(p.x-cx)*k;cz+=(p.z-cz)*k;cam.position.set(cx,H,cz+D);cam.lookAt(cx,.6,cz-(tall?-.8:.4));city.tick(t,dt,p,cam.position)
 };
 view.go();
 return{game,view,stop(){removeEventListener('keydown',key);removeEventListener('keyup',key);view.stop()}}
}
