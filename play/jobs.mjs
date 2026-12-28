// مدينة المهن: القواعد بدون رسم. إطفائي ودكتور وشرطي، كل دوام ثلاث بلاغات. ما في خسارة.
import {CITY,DOORS} from '../obby/city.mjs';
import {SPOTS} from './seek.mjs';
const TAU=Math.PI*2,clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),turn=(a,b)=>Math.atan2(Math.sin(b-a),Math.cos(b-a));
export const JOBS=[['fire','🚒','🔥','إطفائي'],['care','🚑','🤒','دكتور'],['find','🚓','🔎','شرطي']];
// سيارة كل مهنة تكبر خمس مرات، وشكلها يتغير: من أي دوام.
export const RANKS=[0,2,5,9,14],rankOf=n=>RANKS.filter(r=>n>=r).length-1;
export const HOMES=DOORS.slice(0,7).map(d=>({x:d.x,z:d.z,a:d.a,px:d.pad.x,pz:d.pad.z}));
export const BODY=.85,SPEED=8.8,EDGE=18.2,NEAR=2.1,CALLS=3,PAY=20;
// أماكن النار على البيت: يمين ويسار وفوق.
export const FLAMES=[[-1.75,2.1,2.5],[1.75,2.1,2.5],[0,4.25,1.9],[-1.9,4,1.2],[1.9,4,1.2],[0,1.1,2.5],[-2.45,.7,2.4],[2.45,.7,2.4],[0,2.75,2.95]];
export const ILLS=[['🥵','🧊'],['🤕','🩹'],['🥶','🧣'],['🤧','🧻'],['😢','🧸'],['😷','🍯'],['😴','🛏️'],['🤢','🍵']];
export const FOLK=[['#ff8cc6','berry'],['#8fd14a','leaf'],['#58b8ff','fin'],['#ffd23f','bee'],['#a678ff','moon'],['#5ef0bf','crown'],['#ff8a3c','flame'],['#bfe9ff','ice'],['#4fc870','cactus'],['#9fb0c4','robot']];
const mix=(l,r)=>{const a=[...l];for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
// بلاغ واحد. n رقم الدوام: كل ما زاد صار أصعب شوي.
export function makeCall(k,n,home,r){
 if(k===0){const all=mix(FLAMES.map((_,i)=>i),r).slice(0,Math.min(9,3+Math.floor(n/2)));return{k,home,flames:all.map(i=>({i,h:1})),hold:.5+Math.min(.4,n*.025),back:n>=4?Math.min(.12,.03+n*.005):0,par:15+all.length*1.8}}
 if(k===1){const ppl=1+(n>=3?1:0)+(n>=9?1:0),tools=n<2?3:n<6?4:6,ills=mix(ILLS.map((_,i)=>i),r).slice(0,ppl);return{k,home,sick:ills.map(ill=>({ill,beats:0,ok:false,tools:mix([ill,...mix(ILLS.map((_,i)=>i).filter(i=>i!==ill),r).slice(0,tools-1)],r),who:Math.floor(r()*FOLK.length)})),par:14+ppl*8}}
 const crowd=Math.min(9,3+Math.floor(n/2)),far=mix(SPOTS.map((_,i)=>i).filter(i=>Math.hypot(SPOTS[i].x-HOMES[home].px,SPOTS[i].z-HOMES[home].pz)>6),r).slice(0,crowd),me=Math.floor(r()*FOLK.length),[c,kind]=FOLK[me],rest=mix(FOLK.filter((_,i)=>i!==me),r);
 // بعدين يطلع ربع بنفس اللون بس شكل راسهم غير.
 const kids=far.map((s,i)=>i?{s,c:n>=4&&i<=2?c:rest[i-1][0],kind:rest[i-1][1]}:{s,c,kind});return{k,home,c,kind,kids,lost:0,got:false,par:24+crowd*1.5}
}
// يطلع السيارة من البيوت والشجر والنافورة.
export function clear(p,r=BODY){
 for(let k=0;k<3;k++){
  const l=Math.hypot(p.x,p.z);if(l>EDGE){p.x*=EDGE/l;p.z*=EDGE/l}const d=Math.hypot(p.x,p.z),m=2.3+r;if(d<m){const a=d>1e-4?Math.atan2(p.z,p.x):1;p.x=Math.cos(a)*m;p.z=Math.sin(a)*m}
  for(const s of CITY.solids){if(s.prop||s.season)continue;const dx=p.x-s.x,dz=p.z-s.z;if(s.w<=1){const q=Math.hypot(dx,dz),m=.45+r;if(q<m&&q>1e-4){p.x=s.x+dx/q*m;p.z=s.z+dz/q*m}continue}const c=Math.cos(s.a),n=Math.sin(s.a),u=dx*c-dz*n,v=dx*n+dz*c,ax=s.w/2+r-Math.abs(u),az=s.d/2+r-Math.abs(v);if(ax<=0||az<=0)continue;if(ax<az){const e=(Math.sign(u)||1)*ax;p.x+=e*c;p.z-=e*n}else{const e=(Math.sign(v)||1)*az;p.x+=e*n;p.z+=e*c}}
 }
 return p
}
export const START=[[0,8],[-3,7],[3,7],[0,5]];
export class Jobs{
 // بروحه: job ودوام رقم n. مع الربع: كل أنواع البلاغات، وهم فريق.
 constructor({job=0,n=0,rand,crew=0,slot=0}){
  this.rand=rand;this.crew=crew;this.job=crew?slot%3:job;this.n=n;const homes=mix(HOMES.map((_,i)=>i),rand),kinds=mix([0,1,2],rand);
  this.calls=Array.from({length:crew?28:CALLS},(_,i)=>makeCall(crew?kinds[i%3]:job,crew?Math.floor(i/3):n,homes[i%7],rand));
  const [x,z]=START[slot]||START[0];this.p={x,z,a:Math.PI,v:0,vx:0,vz:0};this.t=0;this.i=-1;this.state='drive';this.wait=0;this.done=new Set;this.did=new Set;this.score=0;this.over=false;this.t0=0;this.taps=0;if(!crew)this.i=0
 }
 get call(){return this.calls[this.i]||null}
 // البلاغات المفتوحة الحين: بيت واحد لكل بلاغ، وواحد زيادة عن عددهم.
 open(){if(!this.crew)return this.over||!this.call?[]:[this.i];const l=[],used=new Set;for(let i=0;i<this.calls.length&&l.length<this.crew+1;i++){if(this.done.has(i)||used.has(this.calls[i].home))continue;l.push(i);used.add(this.calls[i].home)}return l}
 // وين يروح الحين.
 get goal(){const c=this.call;if(!c)return null;if(this.state==='seek')return null;const h=HOMES[c.home];return{x:h.px,z:h.pz}}
 step(dt,input,on=()=>{}){
  if(this.over)return;this.t+=dt;const p=this.p,free=this.state==='drive'||this.state==='seek'||this.state==='home';
  const ix=free?input.x:0,iz=free?input.z:0,k=1-Math.exp(-dt*(ix||iz?5:7));p.vx+=(ix*SPEED-p.vx)*k;p.vz+=(iz*SPEED-p.vz)*k;p.x+=p.vx*dt;p.z+=p.vz*dt;const x=p.x,z=p.z;clear(p);if(Math.hypot(p.x-x,p.z-z)>.02){p.vx*=.86;p.vz*=.86}p.v=Math.hypot(p.vx,p.vz);if(p.v>.6)p.a+=turn(p.a,Math.atan2(p.vx,p.vz))*(1-Math.exp(-dt*9));
  if(this.state==='cheer'){if((this.wait-=dt)<=0)this.next(on);return}
  if(this.crew&&this.i>=0&&this.done.has(this.i)&&this.state!=='drive'){this.state='drive';this.i=-1;on('helped');return}
  if(this.state==='drive'){
   for(const i of this.open()){const h=HOMES[this.calls[i].home];if(Math.hypot(p.x-h.px,p.z-h.pz)<NEAR){this.i=i;const c=this.calls[i];this.job=c.k;this.state='act';if(this.crew)this.t0=this.t;p.vx=p.vz=0;if(c.k===2)this.wait=2.6;on('arrive',c);break}}
  }else if(this.state==='act'){
   const c=this.call;if(c.k===0){for(const f of c.flames)if(f.h>0&&f.i!==this.wet)f.h=Math.min(1,f.h+(f.h<1?c.back:0)*dt)}
   if(c.k===2&&(this.wait-=dt)<=0){this.state='seek';on('look',c)}
  }else if(this.state==='seek'){
   const c=this.call,o=SPOTS[c.kids[c.lost].s];if(Math.hypot(p.x-o.x,p.z-o.z)<NEAR){c.got=true;this.state='home';on('found',c)}
   else c.kids.forEach((q,i)=>{const near=Math.hypot(p.x-SPOTS[q.s].x,p.z-SPOTS[q.s].z)<NEAR;if(near&&!q.near&&i!==c.lost)on('not',i);q.near=near})
  }else if(this.state==='home'){const h=HOMES[this.call.home];if(Math.hypot(p.x-h.px,p.z-h.pz)<NEAR)this.finish(on)}
 }
 // الماي على لهب: ينطفي بعد شوي. ترجع صح إذا انطفى الحين.
 spray(i,dt,on=()=>{}){
  const c=this.call;this.wet=i;if(this.state!=='act'||c?.k!==0)return false;const f=c.flames.find(f=>f.i===i&&f.h>0);if(!f)return false;f.h-=dt/c.hold;if(f.h>0)return false;f.h=0;on('out',i);if(c.flames.every(f=>f.h<=0))this.finish(on);return true
 }
 get sick(){return this.state==='act'&&this.call?.k===1?this.call.sick.find(s=>!s.ok):null}
 listen(on=()=>{}){const s=this.sick;if(!s||s.beats>=3)return false;s.beats++;on('beat',s.beats);if(s.beats===3)on('ill',s);return true}
 give(i,on=()=>{}){const s=this.sick;if(!s||s.beats<3||!s.tools.includes(i))return null;if(i!==s.ill){this.taps++;on('no',i);return false}s.ok=true;on('well',s);if(!this.sick)this.finish(on,1.4);return true}
 finish(on,more=0){
  const c=this.call,t=this.t-this.t0;this.state='cheer';this.wait=2+more;this.done.add(this.i);this.did.add(this.i);c.pts=this.crew?PAY:Math.round(clamp(100-Math.max(0,t-c.par*1.5)*1.2-this.taps*6,50,100));this.score+=c.pts;this.taps=0;on('done',c)
 }
 next(on){this.t0=this.t;this.state='drive';if(this.crew){this.i=-1;return on('free')}if(this.i>=this.calls.length-1){this.over=true;return on('over')}this.i++;on('call',this.call)}
 // [المكان، الاتجاه، المهنة والبلاغ، اللي خلصتهم]
 pack(){const p=this.p,bits=(a,b)=>[...this.did].filter(i=>i>=a&&i<b).reduce((n,i)=>n|1<<i-a,0);return[Math.round(p.x*100),Math.round(p.z*100),Math.round(turn(0,p.a)*100),this.job*100+(this.state==='drive'?0:this.i+1),bits(0,14),bits(14,28),this.state==='home'?1:0]}
 static read(d){if(!Array.isArray(d)||d.length!==7||!d.every(Number.isInteger))return null;const l=[];for(let i=0;i<14;i++){if(d[4]>>i&1)l.push(i);if(d[5]>>i&1)l.push(i+14)}return{x:clamp(d[0]/100,-20,20),z:clamp(d[1]/100,-20,20),a:d[2]/100,job:clamp(Math.floor(d[3]/100),0,2),i:d[3]%100-1,did:l,kid:!!d[6]}}
 // اللي خلصه ربعي ينشال من عندي.
 merge(list,on=()=>{}){for(const i of list)if(i<this.calls.length&&!this.done.has(i)){this.done.add(i);on('gone',i)}}
}
// اللي ينحفظ: كم دوام خلص بكل مهنة.
export const clean=a=>{const n=Array.isArray(a?.j)?a.j:[];return{j:[0,1,2].map(i=>Math.max(0,Math.min(99999,Math.floor(+n[i]||0))))}};
