// كنز اليوم: قواعد بدون رسم. صورة مكان بالمدينة، يدوّره ويحفر جنبه. قطعتين خريطة بالمدينة، وبعدها الجسر والكنز بجزيرة القراصنة.
import {SPOTS,BODY,EDGE,solid,out,trunks} from './seek.mjs';
const TAU=Math.PI*2;
export const ISLE={x:0,z:34,r:8.4},WAY={w:.95,a:17.6,b:26.6},SPEED=6.4,REACH=1.75,FIRM=.95,DIG=.95,WARM=9,HOT=3.8;
// المعالم: كل يوم ينتشرون بأماكن غير. لكل واحد لونين.
export const TOWN=['duck','mushroom','snowman','cactus','icecream','gift','berry','rocket','donut','dallah','lantern','umbrella','clock','cake','lollipop','windmill','robot','ball','melon'];
export const SHORE=['wheel','anchor','cannon','barrels','palm','skull','crab','scope','pearl','boat'];
const CITY=SPOTS.filter((_,i)=>i!==14).map(({x,z})=>({x,z})),SAND=[58,112,158,202,248,302].map(d=>{const a=Math.PI+d/360*TAU;return{x:ISLE.x+Math.sin(a)*5.3,z:ISLE.z+Math.cos(a)*5.3,isle:true}});
export const PLACES=[...CITY,...SAND];
// أغراض تطلع إذا حفر بمكان غلط. تضحّك وما تخصم شي.
export const JUNK=['🥾','🦴','🐛','🧦','🥫','🐌'];
// كنوز الأيام بالترتيب: كل ٧ رف كامل.
export const RELICS=['👑','🧭','🐚','🏆','🔔','💍','🦜','🗝️','🔭','🏺','🐢','🎺','💎','⚓','🐙','🕰️','🦄','🎻','🌟','🗿','🐬','📿','🐉','🥇','🦋','🧞','🌈','🚀'];
export const SHELF=7,GLINTS=5,relicOf=n=>RELICS[(n-1)%RELICS.length];
export const rng=s=>()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const mix=(l,r)=>{l=[...l];for(let i=l.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[l[i],l[j]]=[l[j],l[i]]}return l},gap=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
// يبقى فوق الأرض: المدينة، والجسر والجزيرة إذا انفتحوا.
export function push(p,isle=false){
 for(let k=0;k<4;k++){
  solid(p);for(const q of PLACES)out(p,q.x,q.z,FIRM+BODY);
  const disc=(x,z,r)=>{const dx=p.x-x,dz=p.z-z,l=Math.hypot(dx,dz);return l<=r?[0]:[l-r,x+dx/l*r,z+dz/l*r]},list=[disc(0,0,EDGE)];
  if(isle){const x=Math.max(-WAY.w,Math.min(WAY.w,p.x)),z=Math.max(WAY.a,Math.min(WAY.b,p.z));list.push(disc(ISLE.x,ISLE.z,ISLE.r),[Math.hypot(p.x-x,p.z-z),x,z])}
  const best=list.sort((a,b)=>a[0]-b[0])[0];if(best[0]>0){p.x=best[1];p.z=best[2]}
 }return p
}
// مكان الحفرة: يمين أو يسار أو قدام المعلم، والمكان لازم يوصله.
const SIDES=[[-1.8,.35],[1.8,.35],[0,1.85]];
export const holes=q=>SIDES.map(([x,z])=>({x:q.x+x,z:q.z+z})).filter(h=>gap(push({...h},true),h)<.02);
// زاوية الصورة: أقرب زاوية لنظرة اللعب ما فيها شجرة ولا معلم ثاني قدام المكان.
export const SHOT=7.6,PALMS=[[-7.6,3.2,1.25],[7.7,2.6,1.35],[-6.4,-5.6,1.1]].map(([x,z,s])=>({x:ISLE.x+x,z:ISLE.z+z,s}));
export function angle(m){
 const c={x:(m.x+m.h.x)/2,z:(m.z+m.h.z)/2},block=[...trunks.map(t=>({...t,r:2.9})),...PALMS.map(t=>({...t,r:2.6})),...PLACES.filter(q=>gap(q,m)>.1).map(q=>({...q,r:1.5})),{x:0,z:0,r:2.6}];let best=0,most=-9;
 for(const a of [0,.25,-.25,.5,-.5,.75,-.75,1,-1]){
  let free=9;for(const b of block){const dx=Math.sin(a),dz=Math.cos(a),t=Math.max(0,Math.min(SHOT+1,(b.x-c.x)*dx+(b.z-c.z)*dz));if(t>.6)free=Math.min(free,Math.hypot(b.x-c.x-dx*t,b.z-c.z-dz*t)-b.r)}
  if(free>=0)return a;if(free>most){most=free;best=a}
 }return best
}
export class Hunt{
 // solo: seed اليوم، وn كم كنز لقى قبل (يزيد الأشباه). party: كل واحد له ترتيبه من نفس المعالم.
 constructor({seed,n=0,rand=null,slot=0,party=false}){
  const r=rand?rand(1):rng(seed),kinds=mix(TOWN,r),shore=mix(SHORE,r);this.party=party;this.n=n;
  this.marks=PLACES.map((q,i)=>({...q,i,k:q.isle?shore[i-CITY.length]:kinds[i],c:r()<.5?0:1}));
  for(const m of this.marks){const l=holes(m);m.h=l[Math.floor(r()*l.length)];m.a=angle(m)}
  const own=rand?rand(20+slot):r,town=mix(this.marks.filter(m=>!m.isle),own),sand=mix(this.marks.filter(m=>m.isle),own);
  if(party){this.list=[];const bag=mix(this.marks,own);while(bag.length){const last=this.list.at(-1)||{x:0,z:0},i=Math.max(0,bag.findIndex(m=>gap(m,last)>8));this.list.push(bag.splice(i,1)[0])}}
  else{const a=town.find(m=>gap(m,{x:0,z:0})>6),b=town.filter(m=>m!==a).sort((x,y)=>(gap(y,a)>13)-(gap(x,a)>13))[0];this.list=[a,b,sand[0]];
   // كل ما كبر، يطلع شبيه لونه ثاني: لازم يشوف الصورة زين.
   const free=town.filter(m=>m!==a&&m!==b&&gap(m,a)>7&&gap(m,b)>7),twins=Math.min(3,Math.floor(n/2));for(let i=0;i<twins;i++){const t=[a,b,a][i],m=free[i];if(m){m.k=t.k;m.c=1-t.c}}}
  this.isle=party;this.step1=0;this.got=0;this.miss=0;this.lost=0;this.quiet=0;this.bird=false;this.over=false;this.t=0;this.digT=0;this.digs=0;this.end=0;
  this.p=party?{x:Math.sin(slot/4*TAU+.5)*3.6,z:Math.cos(slot/4*TAU+.5)*3.6,a:0,v:0}:{x:0,z:9,a:Math.PI,v:0};
  // لمعات بالأرض: نجوم زيادة للي يستكشف.
  this.glints=[];const g=rand?rand(3):r;for(let i=0;i<500&&this.glints.length<GLINTS;i++){const a=g()*TAU,l=4+g()*13.5,q={x:Math.sin(a)*l,z:Math.cos(a)*l};if(gap(push({...q}),q)<.02&&this.marks.every(m=>gap(m,q)>2.6&&gap(m.h,q)>2.4)&&this.glints.every(o=>gap(o,q)>5)&&gap(q,{x:0,z:9})>3)this.glints.push(q)}
 }
 get goal(){return this.over?null:this.list[this.step1]||null}
 get away(){const m=this.goal;return m?gap(this.p,m.h):99}
 // 🥶 😊 🔥
 get heat(){const d=this.away;return!this.goal?-1:d<HOT?2:d<WARM?1:0}
 get near(){return this.away<REACH}
 step(dt,input,on=()=>{}){
  if(this.over)return;this.t+=dt;const p=this.p,go=Math.min(1,Math.hypot(input.x,input.z));p.v=0;
  if(this.end>0){this.end-=dt;if(this.end<=0){this.over=true;on('over')}return}
  if(this.digT>0){this.digT-=dt;if(this.digT<=0){this.digT=0;this.open(on)}return}
  if(go>.12){const v=SPEED*go;p.x+=input.x/Math.max(1,go)*v*dt;p.z+=input.z/Math.max(1,go)*v*dt;p.v=v;const a=Math.atan2(input.x,input.z),d=Math.atan2(Math.sin(a-p.a),Math.cos(a-p.a));p.a+=d*(1-Math.exp(-dt*14));push(p,this.isle)}
  // تاه: الببغاء يدلّه بعد حفرتين غلط، أو بعد وقت بدون ما يلقى.
  this.quiet+=dt;if(!this.bird&&this.goal&&(this.lost>=2||this.quiet>(this.party?16:24))){this.bird=true;on('bird')}
 }
 dig(){if(this.over||this.end>0||this.digT>0||!this.goal)return false;this.digT=DIG;this.digs++;return true}
 open(on){
  const p=this.p,m=this.goal;
  if(this.near){this.got++;this.step1++;this.quiet=this.lost=0;this.bird=false;on(!this.party&&this.step1===3?'win':'piece',m);if(!this.party&&this.step1===2){this.isle=true;on('bridge')}if(!this.party&&this.step1===3)this.end=4.6;return}
  const g=this.glints.find(q=>!q.got&&gap(q,p)<1.5);if(g){g.got=1;this.shine=(this.shine||0)+1;return on('glint',g)}
  this.miss++;this.lost++;on('junk',JUNK[(this.miss*5+(this.marks[0].c||0)*2)%JUNK.length])
 }
 get stars(){return this.miss<=1?3:this.miss<=4?2:1}
 get score(){return this.got*100+(this.shine||0)*20+(this.over&&!this.party?100:0)}
 pack(){const p=this.p;return[Math.round(p.x*100),Math.round(p.z*100),Math.round(p.a*100),this.digT>0?1:0,this.got]}
 static read(d){return Array.isArray(d)&&d.length===5&&d.every(Number.isInteger)?{x:d[0]/100,z:d[1]/100,a:d[2]/100,dig:d[3]===1,got:Math.max(0,d[4])}:null}
}
