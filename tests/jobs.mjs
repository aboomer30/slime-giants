// قواعد «مدينة المهن»: node tests/jobs.mjs
import assert from 'node:assert/strict';
import {Jobs,HOMES,FLAMES,ILLS,FOLK,RANKS,rankOf,makeCall,clear,NEAR,BODY,SPEED,PAY,CALLS,clean} from '../play/jobs.mjs';
import {SPOTS} from '../play/seek.mjs';
import {goal,isTeam,MOVES,NEWER,TIMED} from '../plaza/games.mjs';
const seeded=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
assert.equal(HOMES.length,7);assert.deepEqual([0,1,2,5,14,99].map(rankOf),[0,0,1,2,4,4]);assert.equal(RANKS.length,5);
// السيارة توصل قدام كل بيت ويم كل مكان.
for(const h of HOMES){const p=clear({x:h.px,z:h.pz});assert(Math.hypot(p.x-h.px,p.z-h.pz)<NEAR-.4,'بيت')}for(const s of SPOTS){const p=clear({x:s.x,z:s.z});assert(Math.hypot(p.x-s.x,p.z-s.z)<NEAR-.3,'مكان '+[s.x,s.z,Math.hypot(p.x-s.x,p.z-s.z)])}
// البلاغات تصعب شوي شوي، والجواب موجود دايماً.
for(let s=0;s<200;s++)for(const n of [0,2,4,8,20]){const r=seeded(s*31+n),f=makeCall(0,n,s%7,r),c=makeCall(1,n,s%7,r),d=makeCall(2,n,s%7,r);
 assert.equal(new Set(f.flames.map(q=>q.i)).size,f.flames.length);assert(f.flames.length>=3&&f.flames.length<=FLAMES.length);
 for(const p of c.sick){assert(p.tools.includes(p.ill));assert.equal(new Set(p.tools).size,p.tools.length);assert(p.ill<ILLS.length)}assert.equal(new Set(c.sick.map(p=>p.ill)).size,c.sick.length);
 assert.equal(d.kids.filter(k=>k.kind===d.kind).length,1,'الضايع واحد بس');assert.equal(new Set(d.kids.map(k=>k.s)).size,d.kids.length);assert(Math.hypot(SPOTS[d.kids[0].s].x-HOMES[d.home].px,SPOTS[d.kids[0].s].z-HOMES[d.home].pz)>6)}
assert(makeCall(0,8,0,seeded(1)).flames.length>makeCall(0,0,0,seeded(1)).flames.length);assert(makeCall(1,9,0,seeded(1)).sick.length===3);assert(makeCall(2,6,0,seeded(1)).kids.length===6);
// لاعب آلي: يرجع للشارع الدائري، ويلف لين يصير قدام المكان، وبعدها يدخل له.
const drive=(g,t)=>{const p=g.p,r=Math.hypot(p.x,p.z),d=Math.atan2(Math.sin(Math.atan2(t.x,t.z)-Math.atan2(p.x,p.z)),Math.cos(Math.atan2(t.x,t.z)-Math.atan2(p.x,p.z)));let x=t.x-p.x,z=t.z-p.z;if(Math.hypot(x,z)>4.5&&Math.abs(d)>.25){const out=r>9.5?-1.6:(7.5-r)*.4,s=r>11?0:Math.sign(d);x=p.x/r*out+p.z/r*s;z=p.z/r*out-p.x/r*s}const m=Math.hypot(x,z)||1;return{x:x/m,z:z/m}};
function auto(g,secs,each,peers=()=>{},stop=()=>false){
 let t=0;const log=[];for(;t<secs&&!g.over&&!stop();t+=1/30){peers(g,t);let go={x:0,z:0};const on=(k,v)=>log.push(k);
  if(g.state==='drive'){const o=g.open();if(o.length){const i=g.crew?o.map(i=>[Math.hypot(HOMES[g.calls[i].home].px-g.p.x,HOMES[g.calls[i].home].pz-g.p.z),i]).sort((a,b)=>a[0]-b[0])[0][1]:o[0],h=HOMES[g.calls[i].home];go=drive(g,{x:h.px,z:h.pz})}}
  else if(g.state==='seek')go=drive(g,SPOTS[g.call.kids[0].s]);else if(g.state==='home')go=drive(g,g.goal);
  else if(g.state==='act'){const c=g.call;if(c.k===0){const f=c.flames.find(f=>f.h>0);if(f)g.spray(f.i,1/30,on)}else if(c.k===1&&Math.random()<.1){const s=g.sick;if(s)s.beats<3?g.listen(on):g.give(s.ill,on)}}
  g.step(1/30,go,on);each?.(g,t)}
 return{t,log}
}
for(const job of [0,1,2])for(const n of [0,5,15])for(let s=0;s<6;s++){const g=new Jobs({job,n,rand:seeded(s*7+n+job)}),{t,log}=auto(g,240);assert(g.over,job+' ما خلص '+g.state+' '+JSON.stringify(g.p));assert.equal(log.filter(k=>k==='done').length,CALLS);assert(g.score>=250&&g.score<=300,'نقاط '+[job,n,g.score,t]);assert(t<170,'طول '+t)}
// الغلط ينقص بس ما يوقف، والبطيء ياخذ نصها على الأقل.
{const g=new Jobs({job:1,n:0,rand:seeded(4)});g.p.x=HOMES[g.call.home].px;g.p.z=HOMES[g.call.home].pz;g.step(.03,{x:0,z:0});assert.equal(g.state,'act');const s=g.sick,bad=s.tools.find(i=>i!==s.ill);assert.equal(g.give(bad),null,'قبل ما يسمع قلبه');for(let i=0;i<3;i++)assert(g.listen());assert(!g.listen());assert.equal(g.give(bad),false);assert.equal(g.give(s.ill),true);assert.equal(g.call.pts,94)}
{const g=new Jobs({job:0,n:0,rand:seeded(4)});g.t=500;g.p.x=HOMES[g.call.home].px;g.p.z=HOMES[g.call.home].pz;g.step(.03,{x:0,z:0});for(const f of g.call.flames)for(let i=0;i<40;i++)g.spray(f.i,.05);assert.equal(g.call.pts,50)}
// مع الربع: نفس البلاغات عند الكل، واللي يخلصه واحد ينشال، والهدف يوصلون له بالوقت.
assert(isTeam('jobs'));assert.equal(NEWER.jobs,'job');for(const n of [2,3,4]){
 const all=Array.from({length:n},(_,slot)=>new Jobs({rand:seeded(77),crew:n,slot}));assert(all.every(g=>JSON.stringify(g.calls)===JSON.stringify(all[0].calls)));let t=0;const need=goal('jobs',n,TIMED.jobs);
 for(;t<TIMED.jobs&&all.reduce((a,g)=>a+g.score,0)<need;t+=1/30)for(const g of all){for(const q of all)if(q!==g){const d=q.pack();assert(d.length<=MOVES.jobs&&d.every(v=>Number.isInteger(v)&&Math.abs(v)<1e5));g.merge(Jobs.read(d).did)}auto(g,1/60)}
 const sum=all.reduce((a,g)=>a+g.score,0);assert(sum>=need,n+' '+sum+' '+need);assert(t<TIMED.jobs*.75,'وقت الفريق '+n+' '+t);assert(all.every(g=>new Set(g.open().map(i=>g.calls[i].home)).size===g.open().length));assert.equal(sum%PAY,0)}
assert.deepEqual(clean({j:[1,'x',3.7]}).j,[1,0,3]);assert.deepEqual(clean(null).j,[0,0,0]);assert.equal(Jobs.read([1,2]),null);
console.log('jobs: calls, driving, fire, doctor, lost child, points and team play OK');
