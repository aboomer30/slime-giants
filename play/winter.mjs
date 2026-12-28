// موسم الشتاء: حرب الثلج (يلم كور الثلج ويرمي على سلايمات الثلج) والكشتة (يسوق الشاص، يبني المخيم، يسهر على النار، والصبح يلقط الفقع). القواعد بدون شاشة، وtests/winter.mjs يلعبها.
export const HALF=6.4,NEAR=4.4,FAR=-19,SPEED=4.7;
// أجزاء الكشتة بروحه ومع الربع. اللي يخلص بناء المخيم بدري يروح لليل على طول.
export const TRIP=[['d',20],['c',42],['n',24],['f',46]],TOGETHER=[['s',38],['d',16],['c',28],['n',18],['f',40]];
/* ---------- حرب الثلج ---------- */
export const MAXB=5,RANGE=7.2,HEAP=6,PILES=[[-4.6,0],[4.6,-1.5],[0,-6],[-4.8,-10],[4.8,-11.5],[0,-16]].map(([x,z])=>({x,z})),LOAD=.16,COOL=.42;
// أماكن يطلعون منها: ورا كل واحد كوم ثلج يتخبى فيه.
export const HOLES=[[-2.6,-3.2],[2.7,-4],[-5.2,-5.4],[5.3,-6.4],[-2.4,-8.8],[2.6,-9.2],[-5.4,-14],[5.4,-15],[-2.2,-13],[2.4,-13.6],[-3,-17.6],[3.2,-17.8]].map(([x,z])=>({x,z}));
export const FOES=4,SMALL=2,BIG=8,PENG=8,FLAKE=1,PAL=2,STUN=.8;
/* ---------- الطريق: الشاص فوق الطعوس ---------- */
export const ROAD=4.4,DRIVE=13,STEER=7.5,GOODS=['wood','coal','food','water'],THING=2,STUCK=1;
// ارتفاع الطعس بأي مسافة، والشاص والأغراض يمشون عليه.
export const dune=d=>1.25*Math.max(0,Math.sin(d/8.5))**2+.5*Math.max(0,Math.sin(d/21+1))**2;
/* ---------- المخيم ---------- */
export const FIRE={x:0,z:-1.4},CAMPT={x:-2.5,z:-6.3},TRUCK={x:3.7,z:-4.9},LOADS=['tent','tent','tent','rug','wood','coal','pot','seat','lamp','wood'],PLACE={tent:CAMPT,lamp:CAMPT,rug:{x:0,z:1.2},seat:{x:0,z:1.2},wood:FIRE,coal:FIRE,pot:FIRE},CARRY=4,BUILT=10,TWIG=1;
/* ---------- السهرة ---------- */
export const GRILL=[[-1.45,-.95],[1.45,-.95],[-1.2,-2.4],[1.2,-2.4]].map(([x,z])=>({x,z})),FOOD=['kebab','marsh','corn','wing'],YUM=5,READY=3.4,STARP=6;
/* ---------- الفقع ---------- */
export const BAG=6,TENT={x:0,z:3.1},WORTH=[3,7,15],DIG=[.42,.85,.6],LIVE=8,FULL=5,SCARE=4,TEA=5;
/* ---------- رجل الثلج ومخيمه: قطعة كل يوم وقطعة إذا لعب ---------- */
export const STEPS=24,GIFTS={3:{c:30},6:{w:'a:marsh'},10:{g:2},14:{w:'h:pompom'},19:{c:80},24:{w:'a:snowpal'}},stepGift=k=>GIFTS[k]||{c:10};
export const winOf=(a,year)=>{a=a&&typeof a==='object'&&a.y===year?a:{};const i=(v,m)=>Math.max(0,Math.min(m,v|0));return{y:year,n:i(a.n,STEPS),d:i(a.d,1e6),p:i(a.p,1e6)}};
export const dayReady=(D,day)=>D.n<STEPS&&D.d!==day,playReady=(D,day)=>D.n<STEPS&&D.p!==day;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),far=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
export class Winter{
 // parts: [['s',ثواني],['d',…],['c',…],['n',…],['f',…]]. own: أغراض وفقع كل لاعب.
 constructor({parts=[['s',75]],own=Math.random,x=0}={}){
  this.parts=parts;this.len=parts.reduce((a,p)=>a+p[1],0);this.own=own;this.t=0;this.score=0;this.p={x,z:2,a:Math.PI,v:0};this.part='';this.over=false;this.peers=[];this.sid=0;
  this.balls=0;this.loadT=0;this.cool=0;this.shots=[];this.foes=[];this.foeIn=0;this.made=0;this.stun=0;this.safe=0;this.bits=[];this.peng=null;this.pengIn=11;this.palHit={};this.seen={};this.throws=0;this.aim=0;this.heap=PILES.map(()=>HEAP);
  this.d=0;this.stuck=0;this.road=[];this.roadAt=16;this.roadN=0;this.load=[];this.done=0;this.took=0;this.carry='';this.ready=false;this.skip=0;this.twigs=[];this.grill=GRILL.map((_,i)=>this.cook(i,.8+i*.8));this.fall=null;this.fallIn=3;
  this.cloud={x:0,z:-7,to:null};this.spots=[];this.spotIn=0;this.grown=0;this.bag=[];this.dig=-1;this.jar=null;this.jarIn=12;this.teas={};
  this.n={thing:0,stuck:0,carry:0,yum:0,star:0,twig:0,hit:0,big:0,peng:0,flake:0,pal:0,dig:0,gold:0,trip:0,scare:0,tea:0,ouch:0}
 }
 now(t=this.t){let a=0;for(const p of this.parts){if(t<a+p[1])return p[0];a+=p[1]}return this.parts.at(-1)[0]}
 left(){let a=0;for(const p of this.parts){a+=p[1];if(this.t<a)return a-this.t}return 0}
 part01(){let a=0;for(const p of this.parts){if(this.t<a+p[1])return(this.t-a)/p[1];a+=p[1]}return 1}
 step(dt,input={},on=()=>{},at=null){
  if(this.over)return;this.t=at??this.t+dt;const p=this.p,part=this.now();
  if(part!==this.part){
   if(this.part==='f')this.bag=[];if(this.part==='c'&&!this.ready)this.finish(on);this.part=part;this.balls=part==='s'?3:0;this.shots=[];this.foes=[];this.foeIn=.4;this.bits=[];this.peng=null;this.stun=0;this.spots=[];this.spotIn=0;this.jar=null;this.carry='';this.twigs=[];this.fall=null;
   if(part==='d')p.x=clamp(p.x,-2,2);else{p.x=clamp(p.x,-2.6,2.6);p.z=part==='f'?1.2:part==='s'?2:1.4;p.a=Math.PI}
   if(part==='c')for(let i=0;i<9;i++)this.twigs.push({id:this.sid++,x:(this.own()*2-1)*(HALF-1),z:-8.5+this.own()*11,t:0});if(part==='n')this.grill=GRILL.map((_,i)=>this.cook(i,.8+i*.8));
   if(part==='f')for(let i=0;i<4;i++)this.sprout();on('part',part)}
  if(this.t>=this.len){if(part==='c'&&!this.ready)this.finish(on);this.over=true;on('end');return}
  if(part==='d')return this.drive(dt,input,on);
  this.stun=Math.max(0,this.stun-dt);this.safe=Math.max(0,this.safe-dt);
  const l=Math.hypot(input.x||0,input.z||0),k=(l>1?1/l:1)*(this.stun>0?.12:this.carry?.82:1),vx=(input.x||0)*k*SPEED,vz=(input.z||0)*k*SPEED;p.x=clamp(p.x+vx*dt,-HALF,HALF);p.z=clamp(p.z+vz*dt,part==='c'||part==='n'?-9:FAR,NEAR);p.v=Math.hypot(vx,vz);if(l>.08)p.a=Math.atan2(vx,vz);
  if(part==='s')this.snow(dt,on);else if(part==='c')this.camp(dt,on,at);else if(part==='n')this.night(dt,on);else this.sand(dt,on);
  // مع ربيعه عند النار: استكانة شاي للاثنين، مرة كل ١٢ ثانية.
  if(part==='n'||part==='f'){const h=part==='n'?FIRE:TENT;for(const q of this.peers)if(!q.off&&q.part===part&&far(q,p)<1.7&&far(p,h)<3.6&&this.t-(this.teas[q.slot]??-99)>12){this.teas[q.slot]=this.t;this.score+=TEA;this.n.tea++;on('tea',q)}}
 }
 // الشاص يمشي بروحه، والطفل يلف يمين ويسار. الرمل الناعم يغرّز، والجمل يوقفه شوي.
 drive(dt,input,on){
  const p=this.p,r=this.own,x=clamp(input.x||0,-1,1);this.stuck=Math.max(0,this.stuck-dt);p.v=this.stuck>0?0:Math.min(DRIVE,p.v+16*dt);if(p.v>2)p.x=clamp(p.x+x*STEER*dt,-ROAD,ROAD);p.a+=((this.stuck>0?0:-x*.42)-p.a)*Math.min(1,dt*9);if(Math.abs(p.a)>2)p.a=0;this.d+=p.v*dt;
  while(this.roadAt<this.d+75){const n=++this.roadN,bad=n%6===0;this.road.push({id:this.sid++,k:bad?(n%12?'sand':'camel'):GOODS[Math.floor(r()*4)],bad,x:(r()*2-1)*(ROAD-.9),d:this.roadAt,t:0});if(bad)this.road.push({id:this.sid++,k:GOODS[n%4],x:this.road.at(-1).x>0?-2.6:2.6,d:this.roadAt+1,t:0});this.roadAt+=bad?8:6}
  for(let i=this.road.length-1;i>=0;i--){const o=this.road[i];if(o.k==='camel')o.x=clamp(o.x+Math.sin(o.id)*.5*dt,-ROAD,ROAD);const a=Math.abs(o.d-this.d),b=Math.abs(o.x-p.x);if(o.d<this.d-9){this.road.splice(i,1);continue}if(o.hit)continue;
   if(o.bad){if(a<1.7&&b<(o.k==='sand'?1.5:1.25)){o.hit=1;this.stuck=STUCK;p.v=0;this.n.stuck++;on('stuck',o)}}
   else if(a<1.6&&b<1.45){this.road.splice(i,1);this.score+=THING;this.n.thing++;this.load.push(o.k);if(this.load.length>12)this.load.shift();on('thing',o)}}
 }
 total(){return Math.min(LOADS.length,this.done+this.peers.reduce((a,q)=>a+(q.part==='c'?q.has&15:0),0))}
 finish(on){this.ready=true;on('built',this.t<this.len)}
 // ياخذ من الشاص غرض غرض ويوديه مكانه، والربع يبنون نفس المخيم.
 camp(dt,on,at){
  const p=this.p,m=this.total();for(const [q,d] of [[TRUCK,1.55],[FIRE,.8],...(m>0?[[CAMPT,1.45]]:[])]){const k=far(q,p);if(k<d){p.x=q.x+(p.x-q.x)/(k||1)*d;p.z=q.z+(p.z-q.z)/(k||1)*d}}
  for(let i=this.twigs.length-1;i>=0;i--)if(far(this.twigs[i],p)<1){on('twig',this.twigs[i]);this.twigs.splice(i,1);this.score+=TWIG;this.n.twig++}
  if(m>=LOADS.length){this.carry='';if(!this.ready){this.score+=BUILT;this.finish(on);this.skip=2.2}else if(at==null&&(this.skip-=dt)<=0)this.t+=Math.max(0,this.left()-.001);return}
  if(!this.carry){if(far(p,TRUCK)<1.95){this.carry=LOADS[m];this.took++;on('take',this.carry)}}
  else if(far(p,PLACE[this.carry])<(PLACE[this.carry]===CAMPT?1.85:1.35)){const k=this.carry;this.carry='';this.done++;this.score+=CARRY;this.n.carry++;on('put',k,m)}
 }
 cook(i,wait=0){return{k:FOOD[(this.sid++)%4],t:-wait,at:2+this.own()*2.2}}
 // السهرة: الشوي ياخذه إذا صار ذهبي، والنجمة اللي تطيح يلقطها.
 night(dt,on){
  const p=this.p;for(const [q,d] of [[TRUCK,1.55],[FIRE,.8],[CAMPT,1.45]]){const k=far(q,p);if(k<d){p.x=q.x+(p.x-q.x)/(k||1)*d;p.z=q.z+(p.z-q.z)/(k||1)*d}}
  this.grill.forEach((g,i)=>{const was=g.t;g.t+=dt;if(was<g.at&&g.t>=g.at)on('ready',i);if(g.t>g.at+READY+1.1){this.grill[i]=this.cook(i,.3);return}if(was<g.at+READY&&g.t>=g.at+READY)on('burnt',i);if(g.t>=g.at&&g.t<g.at+READY&&far(GRILL[i],p)<1.05){this.grill[i]=this.cook(i,.7);this.score+=YUM;this.n.yum++;on('yum',g.k,i)}});
  const s=this.fall;if(!s){if((this.fallIn-=dt)<=0){this.fallIn=3.6;let q;do q={x:(this.own()*2-1)*(HALF-1.6),z:-7.4+this.own()*10};while(far(q,FIRE)<2.6||far(q,CAMPT)<2.2||far(q,TRUCK)<2.2);this.fall={...q,t:-.7};on('fall',this.fall)}}
  else{s.t+=dt;if(s.t>0&&far(s,p)<1.1){this.fall=null;this.score+=STARP;this.n.star++;on('star',s)}else if(s.t>7)this.fall=null}
 }
 snow(dt,on){
  const p=this.p,r=this.own,g=this.part01();
  // يلم الكور وهو واقف عند الكوم.
  const at=PILES.findIndex(q=>far(q,p)<1.45);this.heap.forEach((h,i)=>{if(i!==at)this.heap[i]=Math.min(HEAP,h+dt*.7)});if(at>=0&&this.balls<MAXB&&this.heap[at]>=1){if((this.loadT+=dt)>LOAD){this.loadT=0;this.balls++;this.heap[at]--;on('load',this.balls)}}else this.loadT=0;
  // سلايمات الثلج: تطلع من ورا كومها، تطالع، ترمي، وتتخبى. كل خامس وحدة رجل ثلج كبير.
  if(this.foes.length<FOES&&(this.foeIn-=dt)<=0){this.foeIn=.55;const free=HOLES.map((_,i)=>i).filter(i=>!this.foes.some(f=>f.i===i)&&Math.abs(HOLES[i].z-p.z)<13&&far(HOLES[i],p)>2.2);
   if(free.length){const near=free.sort((a,b)=>far(HOLES[a],p)-far(HOLES[b],p)).slice(0,5),i=near[Math.floor(r()*near.length)],big=++this.made%5===0;this.foes.push({id:this.sid++,i,x:HOLES[i].x,z:HOLES[i].z,big,hp:big?3:1,t:0,up:0,aim:1.9+r()*1.4,hurt:0,who:this.made%4});on('foe',big)}}
  for(let i=this.foes.length-1;i>=0;i--){const f=this.foes[i];f.t+=dt;f.hurt=Math.max(0,f.hurt-dt);f.up=Math.min(1,f.up+dt*3.2);
   if((f.aim-=dt)<=0){f.aim=(f.big?2.1:2.9)-g*.6+r()*.9;if(far(f,p)<9&&this.stun<=0){const T=1.05,d=far(f,p);this.shots.push({id:this.sid++,foe:true,big:f.big,x0:f.x,z0:f.z,x1:p.x+(r()*2-1)*.35,z1:p.z+(r()*2-1)*.35,t:0,T:T+d*.035});on('throw',f)}}
   if(f.t>(f.big?20:11)&&f.hurt<=0){this.foes.splice(i,1);this.foeIn=Math.max(this.foeIn,.4)}}
  // يرمي بروحه على أقرب واحد، وبعده على ربيعه.
  this.cool-=dt;if(this.balls>0&&this.cool<=0&&this.stun<=0&&this.t>.5){
   const busy=id=>this.shots.reduce((a,s)=>a+(!s.foe&&s.to===id),0),c=[...this.foes.filter(f=>f.up>.7&&busy(f.id)<f.hp).map(f=>({k:'f',o:f,d:far(f,p)})),...(this.peng&&!busy('p')?[{k:'p',o:this.peng,d:far(this.peng,p)-1}]:[]),...this.peers.filter(q=>!q.off&&this.t-(this.palHit[q.slot]??-9)>5).map(q=>({k:'q',o:q,d:far(q,p)+2.5}))].filter(c=>c.d<RANGE+(c.k==='q'?-1.5:0)).sort((a,b)=>a.d-b.d)[0];
   if(c){this.cool=COOL;this.balls--;this.throws=(this.throws+1)%60;this.aim=c.k==='q'?c.o.slot+1:0;if(c.k==='q')this.palHit[c.o.slot]=this.t;p.a=Math.atan2(c.o.x-p.x,c.o.z-p.z);this.shots.push({id:this.sid++,foe:false,to:c.k==='p'?'p':c.k==='q'?'q'+c.o.slot:c.o.id,x0:p.x,z0:p.z,x1:c.o.x,z1:c.o.z,t:0,T:.24+c.d*.035});on('shoot',c.o)}}
  for(let i=this.shots.length-1;i>=0;i--){const s=this.shots[i];s.t+=dt;
   if(!s.foe){const f=s.to==='p'?this.peng:typeof s.to==='string'?this.peers.find(q=>'q'+q.slot===s.to):this.foes.find(f=>f.id===s.to);if(f){s.x1=f.x;s.z1=f.z}}
   if(s.t<s.T)continue;this.shots.splice(i,1);
   if(s.foe){const hit=Math.hypot(s.x1-p.x,s.z1-p.z)<.85&&this.safe<=0;on('splat',s.x1,s.z1,hit);if(hit){this.stun=STUN;this.safe=2.2;this.n.ouch++;on('ouch')}continue}
   on('splat',s.x1,s.z1,false);
   if(s.to==='p'){if(this.peng)this.catchPeng(on);continue}
   if(typeof s.to==='string'){this.score+=PAL;this.n.pal++;on('pal',s.x1,s.z1);continue}
   const j=this.foes.findIndex(f=>f.id===s.to),f=this.foes[j];if(!f)continue;f.hurt=.35;if(--f.hp>0){this.score++;on('hurt',f);continue}
   this.foes.splice(j,1);this.foeIn=Math.max(this.foeIn,.35);this.score+=f.big?BIG:SMALL;this.n.hit++;if(f.big)this.n.big++;for(let k=0;k<(f.big?6:2);k++)this.bits.push({id:this.sid++,x0:f.x,z0:f.z,x:clamp(f.x+(p.x-f.x)*.45+(r()*2-1)*1.5,-HALF+.3,HALF-.3),z:clamp(f.z+(p.z-f.z)*.45+(r()*2-1)*1.5,FAR+.3,NEAR-.3),t:-k*.05});on('down',f)}
  for(let i=this.bits.length-1;i>=0;i--){const s=this.bits[i];s.t+=dt;if(s.t>.4&&far(s,p)<1.05){this.bits.splice(i,1);this.score+=FLAKE;this.n.flake++;on('flake',s)}else if(s.t>8)this.bits.splice(i,1)}
  // البطريق الذهبي يتزحلق من جنب لجنب.
  const w=this.peng;if(!w){if((this.pengIn-=dt)<=0){const s=r()<.5?-1:1;this.peng={x:-s*(HALF+1.5),z:clamp(p.z-2.5-r()*2.5,FAR+1,NEAR-3),s,t:0};on('peng')}}else{w.t+=dt;w.x+=w.s*2.5*dt;w.z+=Math.sin(w.t*2)*.8*dt;if(far(w,p)<1.15)this.catchPeng(on);else if(Math.abs(w.x)>HALF+1.8){this.peng=null;this.pengIn=9}}
  // ربيعه رمى عليه: يصير كورة ثلج شوي ويضحكون.
  for(const q of this.peers){const s=this.seen[q.slot];if(s!=null&&q.shot!=null&&s!==q.shot&&q.at===(this.slot??0)+1&&!q.off&&this.safe<=0){this.stun=STUN*.7;this.safe=2.2;on('friendly',q)}if(q.shot!=null)this.seen[q.slot]=q.shot}
 }
 catchPeng(on){const w=this.peng;this.peng=null;this.pengIn=14;this.score+=PENG;this.n.peng++;on('gold',w)}
 // الفقع يطلع تحت الغيمة: صغير، وكبير كل رابع، وذهبي كل تاسع.
 sprout(on=()=>{}){
  const r=this.own,c=this.cloud;for(let k=0;k<12;k++){const a=r()*6.283,d=.4+r()*2.6,x=clamp(c.x+Math.cos(a)*d,-HALF+.5,HALF-.5),z=clamp(c.z+Math.sin(a)*d*1.2,FAR+.6,NEAR-4.2);if(this.spots.some(s=>far(s,{x,z})<1.5)||far({x,z},TENT)<3.2)continue;const n=++this.grown,s={id:this.sid++,x,z,k:n%9===0?2:n%4===0?1:0,t:0,dug:0};this.spots.push(s);on('sprout',s);return s}return null
 }
 sand(dt,on){
  const p=this.p,r=this.own,c=this.cloud;
  if(!c.to||Math.hypot(c.to.x-c.x,c.to.z-c.z)<.4){let to;do to={x:(r()*2-1)*(HALF-1.4),z:FAR+2.5+r()*(NEAR-4.5-FAR-2.5)};while(Math.hypot(to.x-c.x,to.z-c.z)<4);c.to=to}
  {const dx=c.to.x-c.x,dz=c.to.z-c.z,d=Math.hypot(dx,dz)||1;c.x+=dx/d*1.35*dt;c.z+=dz/d*1.35*dt}
  if(this.spots.length<LIVE&&(this.spotIn-=dt)<=0){this.spotIn=1.05;this.sprout(on)}
  let on1=-1;for(let i=this.spots.length-1;i>=0;i--){const s=this.spots[i];s.t+=dt;if(s.t>17&&!s.dug){this.spots.splice(i,1);continue}}
  if(this.bag.length<BAG){let b=1.05;this.spots.forEach((s,i)=>{const d=far(s,p);if(s.t>.5&&d<b){b=d;on1=i}})}
  const S=on1>=0?this.spots[on1]:null;if((S?.id??-1)!==this.dig){this.dig=S?.id??-1;if(S)on('digging',S)}
  if(S&&(S.dug+=dt/DIG[S.k])>=1){this.spots.splice(on1,1);this.dig=-1;this.bag.push(S.k);this.n.dig++;if(S.k===2)this.n.gold++;on('dug',S);if(this.bag.length===BAG)on('full')}
  // الخيمة: يفضي سلته، والسلة المليانة لها زيادة.
  if(this.bag.length&&far(p,TENT)<1.75){const b=this.bag,full=b.length>=BAG,sum=b.reduce((a,k)=>a+WORTH[k],0)+(full?FULL:0);this.bag=[];this.score+=sum;this.n.trip++;on('home',b,full,sum)}
  // الجربوع: يروح لأحلى فقعة وياكلها، وإذا لحقه يفلتها ذهبية.
  const j=this.jar;if(!j){if((this.jarIn-=dt)<=0&&this.spots.some(s=>s.t>1)){const s=[...this.spots].filter(s=>s.t>1).sort((a,b)=>b.k-a.k||far(a,p)-far(b,p))[0],x=s.x>0?HALF+.6:-HALF-.6;this.jar={x,z:clamp(s.z+(r()*2-1)*2,FAR,NEAR-4),a:0,to:s.id,eat:0,run:0,t:0};on('jar',this.jar)}}
  else{j.t+=dt;const s=this.spots.find(s=>s.id===j.to);if(!j.run&&(!s||j.t>12))j.run=1;
   if(far(j,p)<1.15&&j.run!==2&&j.eat>=0){if(j.run===0){this.score+=SCARE;this.n.scare++;const x=clamp(j.x,-HALF+.4,HALF-.4);this.spots.push({id:this.sid++,x,z:j.z,k:2,t:1,dug:0});on('scare',j)}j.run=2}
   if(!j.run){const dx=s.x-j.x,dz=s.z-j.z,d=Math.hypot(dx,dz)||1;j.a=Math.atan2(dx,dz);if(d>.5){j.x+=dx/d*2.5*dt;j.z+=dz/d*2.5*dt}else if((j.eat+=dt)>2.6){this.spots.splice(this.spots.indexOf(s),1);j.run=1;on('ate',j)}}
   else{const o=j.x>=0?1:-1;j.a=o*Math.PI/2;j.x+=o*4.8*dt;if(Math.abs(j.x)>HALF+2.5){this.jar=null;this.jarIn=j.run===2?13:10}}}
 }
 // أقرب شي زين يروح له: للسهم وللاعب الآلي.
 hint(){
  const p=this.p,near=l=>l.map(q=>({...q,d:Math.hypot(q.x-p.x,q.z-p.z)})).sort((a,b)=>a.d-b.d)[0];
  const k=this.now();
  if(k==='d'){const bad=x=>this.road.some(o=>o.bad&&!o.hit&&o.d>this.d-2&&o.d<this.d+16&&Math.abs(o.x-x)<1.9),o=this.road.filter(o=>!o.bad&&o.d>this.d+2&&!bad(o.x)).sort((a,b)=>a.d-b.d)[0];if(o&&!bad(p.x))return{x:o.x,z:p.z,k:'road',d:o.d};const x=[p.x,p.x-2.2,p.x+2.2,p.x-3.6,p.x+3.6].find(x=>Math.abs(x)<=ROAD&&!bad(x));return{x:x??o?.x??0,z:p.z,k:'road'}}
  if(k==='c'){if(this.ready)return null;if(this.carry)return{...PLACE[this.carry],k:'put'};return{...TRUCK,k:'truck'}}
  if(k==='n'){const g=near(this.grill.map((g,i)=>({...GRILL[i],k:'yum',on:g.t>=g.at&&g.t<g.at+READY-.4})).filter(g=>g.on));if(g)return g;const s=this.fall;return s&&s.t>-.3?{x:s.x,z:s.z,k:'star'}:null}
  if(k==='s'){
   const w=this.peng&&near([{x:this.peng.x,z:this.peng.z,k:'peng'}]);if(w&&w.d<3.5)return w;if(this.balls<=(this.fill?MAXB-1:0)){const q=near(PILES.map((q,i)=>({...q,k:'pile',n:this.heap[i]})).filter(q=>q.n>=2));if(q){this.fill=true;return q}}this.fill=false;const s=near(this.bits.filter(s=>s.t>.2).map(s=>({x:s.x,z:s.z,k:'flake'})));if(s&&s.d<3)return s;const f=near(this.foes.map(f=>({x:f.x,z:f.z,k:'foe'})));return f&&f.d>RANGE-1.5?f:s||(f?{...f,near:1}:null)
  }
  const j=this.jar;if(j&&!j.run&&far(j,p)<5)return{x:j.x,z:j.z,k:'jar'};const s=near(this.spots.filter(s=>s.t>.3).map(s=>({x:s.x,z:s.z,k:'spot',q:s.k})));
  return this.bag.length>=BAG||this.bag.length&&(!s||this.left()<8||s.d>9)?{...TENT,k:'tent'}:s||null
 }
 pack(){const p=this.p,k=this.now(),r=Math.round;return[r(p.x*100),r((k==='d'?this.d:p.z)*100),r(p.a*100),'sdcnf'.indexOf(k),k==='s'?this.balls+8*this.throws+512*this.aim+4096*(this.stun>0?1:0):k==='c'?this.done+16*(LOADS.indexOf(this.carry)+1):k==='d'?this.load.length:k==='n'?this.n.yum%99:this.bag.length]}
 static read(d){if(!Array.isArray(d)||d.length!==5||!d.every(Number.isFinite))return null;const v=clamp(d[4]|0,0,8191),part='sdcnf'[d[3]]||'s';return{part,x:clamp(d[0]/100,-HALF,HALF),z:part==='d'?1.4:clamp(d[1]/100,FAR,NEAR),d:part==='d'?clamp(d[1]/100,0,900):0,a:d[2]/100,has:part==='s'?v%8:part==='c'?v&15:Math.min(v,99),carry:part==='c'&&LOADS[(v>>4)-1]||'',shot:part==='s'?(v>>3)%64:null,at:part==='s'?(v>>9)%8:0,stun:part==='s'&&v>=4096}}
}
/* ---------- صورة المخيم: كل قطعة تزيده ---------- */
const INK='#241038',ST=`stroke="${INK}" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"`;
const PARTS=[
 `<circle cx="100" cy="126" r="25" fill="#fff" ${ST}/><path d="M80 136q18 14 38 2" stroke="#cfe6fb" stroke-width="4" fill="none" stroke-linecap="round"/>`,
 `<circle cx="100" cy="92" r="19" fill="#fff" ${ST}/><path d="M85 98q14 11 29 2" stroke="#cfe6fb" stroke-width="3.500" fill="none" stroke-linecap="round"/>`,
 `<circle cx="100" cy="63" r="16" fill="#fff" ${ST}/>`,
 `<g fill="${INK}"><ellipse cx="94" cy="60" rx="2.300" ry="3"/><ellipse cx="106" cy="60" rx="2.300" ry="3"/></g><g fill="#ff9ab5"><circle cx="89" cy="67" r="2.500"/><circle cx="111" cy="67" r="2.500"/></g>`,
 `<path d="M99 63L114 67L99 69Z" fill="#ff8a2e" ${ST} stroke-width="1.600"/>`,
 `<path d="M93 71q7 6 13 0" fill="none" ${ST}/>`,
 `<g fill="#ff4f8b" stroke="${INK}" stroke-width="1.500"><circle cx="100" cy="85" r="2.600"/><circle cx="100" cy="93" r="2.600"/><circle cx="100" cy="101" r="2.600"/></g>`,
 `<path d="M117 88L134 74M128 79L136 82M128 79L128 71" fill="none" stroke="#6b3d20" stroke-width="4" stroke-linecap="round"/>`,
 `<path d="M83 88L66 78M72 81.500L64 86M72 81.500L70 73" fill="none" stroke="#6b3d20" stroke-width="4" stroke-linecap="round"/>`,
 `<path d="M86 74Q100 84 115 74L116 81Q100 91 85 81Z" fill="#ff4f6d" ${ST}/><path d="M108 82L116 81L118 99L109 100Z" fill="#ff4f6d" ${ST}/><path d="M110 95L117.500 94" stroke="#fff" stroke-width="2.500"/>`,
 `<g fill="#58b8ff" ${ST} stroke-width="2"><circle cx="135" cy="74" r="5"/><circle cx="65" cy="78" r="5"/></g>`,
 `<path d="M83 57Q84 42 100 42Q116 42 117 57Q121 66 122 76L113 70Q113 57 100 53Q87 57 87 70L78 76Q79 66 83 57Z" fill="#fff" ${ST}/><path d="M86 50l5 4M94 46l4 5M103 46l4 4M111 50l3 5M82 63l4 4M116 62l3 5" stroke="#d8283c" stroke-width="2.500" stroke-linecap="round"/><path d="M84 54Q100 44 116 54" fill="none" stroke="#17131c" stroke-width="4" stroke-linecap="round"/>`,
 `<path d="M139 58V148" stroke="#8a5a34" stroke-width="3.500" stroke-linecap="round"/><path d="M140 58L160 64L140 71Z" fill="#ffd23f" ${ST} stroke-width="1.800"/>`,
 `<circle cx="152" cy="138" r="13" fill="#fff" ${ST}/><circle cx="152" cy="118" r="10" fill="#fff" ${ST}/>`,
 `<g fill="${INK}"><circle cx="148.500" cy="116" r="1.600"/><circle cx="155.500" cy="116" r="1.600"/></g><path d="M152 118L161 120.500L152 122Z" fill="#ff8a2e" stroke="${INK}" stroke-width="1.200"/><g fill="#ff4f8b"><circle cx="152" cy="134" r="1.800"/><circle cx="152" cy="141" r="1.800"/></g>`,
 `<path d="M142 114Q143 105 152 105Q161 105 162 114Z" fill="#5ef0bf" ${ST}/><circle cx="152" cy="104" r="4" fill="#fff" ${ST} stroke-width="1.800"/>`,
 `<g stroke="#7a4a2b" stroke-width="6" stroke-linecap="round"><path d="M190 146L216 138M190 138L216 146"/></g>`,
 `<g class="wnFire"><path d="M203 104Q219 120 213 134Q208 142 203 141Q194 142 192 132Q192 124 198 120Q197 128 201 128Q206 120 203 104Z" fill="#ff7a2e" ${ST}/><path d="M203 121Q210 129 207 135Q203 139 199 135Q198 129 203 121Z" fill="#ffd84a"/></g>`,
 `<path d="M222 132H238L236 146H224Z" fill="#c9d3e6" ${ST}/><path d="M224 132Q230 122 236 132M238 136L246 131M223 134Q215 136 222 143" fill="none" ${ST}/><path d="M229 119q-3-4 0-7M234 118q3-4 0-7" stroke="#ffffffc0" stroke-width="2.500" fill="none" stroke-linecap="round"/>`,
 `<path d="M6 146L10 108L38 82L66 108L70 146Z" fill="#fff3dc" ${ST}/><path d="M28 146L38 114L48 146Z" fill="#ffc96a" ${ST}/>`,
 `<path d="M9 116L10.500 105H65.500L67 116Z" fill="#b3262e" ${ST} stroke-width="1.800"/><path d="M15 110.500l4-4 4 4-4 4zM27 110.500l4-4 4 4-4 4zM41 110.500l4-4 4 4-4 4zM53 110.500l4-4 4 4-4 4z" fill="#fff3dc"/>`,
 `<path d="M4 34Q70 62 128 36Q190 60 256 30" fill="none" stroke="#ffffff90" stroke-width="2"/><g stroke="${INK}" stroke-width="1.500"><circle cx="26" cy="43" r="5" fill="#ffd23f"/><circle cx="56" cy="49" r="5" fill="#ff5d9e"/><circle cx="88" cy="47" r="5" fill="#5ef0bf"/><circle cx="154" cy="46" r="5" fill="#8fe3ff"/><circle cx="188" cy="49" r="5" fill="#ffd23f"/><circle cx="222" cy="43" r="5" fill="#ff5d9e"/></g>`,
 `<g transform="translate(196 70)"><path d="M-17 40V20Q-17 0 0 0Q17 0 17 20V40Z" transform="scale(.62)" fill="#34508a" ${ST}/><path d="M-9 22Q-9 9 0 9Q9 9 9 22Z" fill="#fff"/><g fill="${INK}"><circle cx="-3" cy="9" r="1.500"/><circle cx="4" cy="9" r="1.500"/></g><path d="M-2 11.500H3.500L.7 15.500Z" fill="#ffb52e"/><path d="M-6 25h5M2 25h5" stroke="#ffb52e" stroke-width="3.500" stroke-linecap="round"/></g>`,
 `<path d="M100 14L105.500 26L118.500 27.500L109 36.500L111.500 49.500L100 43L88.500 49.500L91 36.500L81.500 27.500L94.500 26Z" fill="#ffd23f" ${ST}/><g fill="#ffd23f"><path d="M22 14l2 5 5 2-5 2-2 5-2-5-5-2 5-2zM236 58l1.800 4 4 1.800-4 1.800-1.800 4-1.800-4-4-1.800 4-1.800z"/></g>`
];
// مكان كل قطعة، عشان يلمع اللي توه انضاف.
const SPOT=[[100,126],[100,92],[100,63],[100,60],[106,66],[100,72],[100,93],[128,80],[70,80],[100,80],[135,74],[100,50],[148,66],[152,128],[152,118],[152,108],[203,142],[203,124],[230,136],[38,116],[38,110],[128,44],[196,84],[100,32]];
// اللي ما وصل للحين يبين خيال خفيف، عشان يشوف شنو باقي له.
export function campScene(n,fresh=0){
 const flakes=Array.from({length:26},(_,i)=>`<circle cx="${(i*97+13)%260}" cy="${(i*53+9)%120}" r="${1+i%3*.5}" fill="#fff" opacity="${.35+i%3*.2}"/>`).join(''),s=fresh&&SPOT[fresh-1];
 return `<svg class="wnScene" viewBox="0 0 260 160" role="img" aria-label="مخيم الثلج ${n} من ${STEPS}"><defs><linearGradient id="wnSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1b2a6b"/><stop offset="1" stop-color="#7fb4f0"/></linearGradient></defs><rect width="260" height="160" rx="18" fill="url(#wnSky)"/><circle cx="232" cy="24" r="12" fill="#fff6d8"/>${flakes}<path d="M0 124Q50 104 110 120T260 112V142Q260 160 242 160H18Q0 160 0 142Z" fill="#dcefff"/><path d="M0 140Q70 126 140 138T260 134V142Q260 160 242 160H18Q0 160 0 142Z" fill="#fff"/>${n<STEPS?`<g opacity=".2">${PARTS.map((p,i)=>i<n?'':p.replaceAll('class="wnFire"','')).join('')}</g>`:''}${n>16?PARTS[16]:''}${PARTS.map((p,i)=>i<n&&i!==16?`<g${i===fresh-1?' class="wnNew"':''}>${p}</g>`:'').join('')}${s?`<g class="wnPop" transform="translate(${s[0]} ${s[1]})">${[0,1,2,3,4,5].map(k=>`<path d="M0 -20V-28" stroke="#ffd23f" stroke-width="4" stroke-linecap="round" transform="rotate(${k*60})"/>`).join('')}</g>`:''}</svg>`
}
