// قواعد رمضان والعيد: النقصة والعيدية بلاعب شاطر وطفل عشوائي، والفوانيس. node tests/ramadan.mjs
import assert from 'node:assert/strict';
import {Ramadan,HOUSES,HALF,FAR,NEAR,WANT,TRAY,LAMPS,GIFTS,EIDS,STANDS,lampGift,ramOf,lampReady,playReady,eidReady} from '../play/ramadan.mjs';
const seeded=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296},dt=1/30;
// الفوانيس: وحدة باليوم، والثانية باللعب، وسنة يديدة تبدي من أول.
{const D=ramOf({y:1,n:900,d:-4,p:'x',e:9,ed:3},1);assert.deepEqual(D,{y:1,n:LAMPS,d:0,p:0,e:EIDS.length,ed:3});assert.deepEqual(ramOf(D,2),{y:2,n:0,d:0,p:0,e:0,ed:0});assert(!lampReady(D,5)&&!eidReady(D,9));const N=ramOf(null,2);assert(lampReady(N,5)&&playReady(N,5)&&eidReady(N,5));N.d=5;assert(!lampReady(N,5)&&lampReady(N,6)&&playReady(N,5));let c=0,g=0;for(let k=1;k<=LAMPS;k++){const p=lampGift(k);c+=p.c||0;g+=p.g||0}assert(c<=400&&g<=3,`season gold ${c} gems ${g}`);assert.equal(Object.values(GIFTS).filter(p=>p.w).length,3);assert(GIFTS[LAMPS].w)}
const go=(p,h)=>{if(!h)return{x:0,z:0};const dx=h.x-p.x,dz=h.z-p.z,d=Math.hypot(dx,dz)||1;return{x:dx/Math.max(d,.3),z:dz/Math.max(d,.3)}};
const good=g=>go(g.p,g.hint());
const kid=r=>{let a=0,t=0;return g=>{if((t-=dt)<0){t=.4+r();const h=g.hint();a=h&&r()<.6?Math.atan2(h.x-g.p.x,h.z-g.p.z):r()*6.3}return{x:Math.sin(a)*.85,z:Math.cos(a)*.85}}};
const run=(parts,seed,brain)=>{const g=new Ramadan({parts,own:seeded(seed+5)}),log={};while(!g.over){g.step(dt,brain(g),e=>log[e]=(log[e]||0)+1);const p=g.p;assert(Math.abs(p.x)<=HALF+.4&&p.z<=NEAR+1&&p.z>=FAR-1&&Number.isFinite(p.x+p.z),'out '+JSON.stringify(p));const w=g.wanting();assert(w.length<=WANT&&new Set(w.map(i=>g.house[i].want)).size===w.length,'two houses want the same');assert(g.tray.length<=TRAY&&new Set(g.tray).size===g.tray.length);if(g.cat)assert(Math.abs(g.cat.x)<=HALF&&g.cat.z>FAR&&g.cat.z<NEAR);assert(g.sweets.every(s=>Math.abs(s.x)<HALF&&s.z<NEAR&&s.z>FAR));assert(g.folk.length<=4)}assert(Math.abs(g.t-g.len)<.1);return{g,log}};
const avg=l=>Math.round(l.reduce((a,b)=>a+b)/l.length),out=[];
for(const [n,parts] of [['r',[['r',75]]],['e',[['e',75]]],['both',[['r',50],['e',50]]]]){
 const G=[],K=[],give=[];for(let s=1;s<=40;s++){const a=run(parts,s*97,good),b=run(parts,s*97,kid(seeded(s)));G.push(a.g.score);K.push(b.g.score);give.push(b.g.n.give);
  if(n!=='e'){assert(a.g.n.give>=8,'plates '+a.g.n.give);assert(a.log.boom===1)}if(n!=='r')assert(a.g.n.greet>=6&&a.log.sweet>15,JSON.stringify(a.g.n));assert.equal(a.log.part,parts.length)}
 assert(Math.min(...K)>=5,n+' a small child always gets something '+Math.min(...K));assert(avg(G)>avg(K)*1.2,n+' skill pays '+avg(G)+' '+avg(K));out.push(`${n}: شاطر ${avg(G)} (${Math.min(...G)}-${Math.max(...G)}) طفل ${avg(K)} (${Math.min(...K)}-${Math.max(...K)}) صحون الطفل ${avg(give)}`)
}
// القطو: ياخذ صحن، وإذا لحقه يرجع. واللي يوقف ما يعلق.
{const g=new Ramadan({own:seeded(4)}),log=[];g.step(dt,{},()=>{});g.tray=[1,2];g.n.give=2;g.catIn=0;for(let i=0;i<30*8&&!log.includes('snatch');i++)g.step(dt,{},e=>log.push(e));assert.equal(g.tray.length,1);assert.equal(g.cat.has,2);for(let i=0;i<30*9&&g.cat;i++)g.step(dt,go(g.p,g.cat),e=>log.push(e));assert(log.includes('catch'),log.join());assert.equal(g.tray.length,2)}
// صينية مليانة وما يبونها: يبدل أقدم صحن وما يعلق.
{const g=new Ramadan({own:seeded(2)});g.step(dt,{},()=>{});g.tray=[0,1,2];g.house.forEach(h=>h.want=-1);g.house[0].want=3;g.house[3].want=-1;let ok=0;for(let i=0;i<30*12&&!ok;i++)g.step(dt,good(g),(e,i)=>{if(e==='give')ok=1});assert(ok,'stuck with a full tray')}
// مع ربيعه: يعايدون بعض مرة، والاثنين ياخذون.
{const g=new Ramadan({parts:[['e',50]],own:seeded(3)});g.peers=[{slot:1,off:false,x:0,z:1.6}];const at=g.score;let h=0;for(let i=0;i<60;i++)g.step(dt,{},e=>h+=e==='hug');assert.equal(h,1);assert(g.score>at)}
{const g=new Ramadan({});g.tray=[3,0,2];const r=Ramadan.read(g.pack());assert.deepEqual(r.tray,[3,0,2]);g.tray=[];assert.deepEqual(Ramadan.read(g.pack()).tray,[])}
assert.equal(Ramadan.read([1,2,3]),null);assert.equal(Ramadan.read([1,2,NaN,0]),null);assert(Math.abs(Ramadan.read([99999,0,0,9e9]).x)<=HALF);assert.equal(HOUSES.length,8);assert(STANDS.every(s=>Math.abs(s.x)<3&&HOUSES.every(h=>Math.hypot(h.x*.9-s.x,h.z-s.z)>2.2)));
console.log('Ramadan OK |',out.join(' | '));
