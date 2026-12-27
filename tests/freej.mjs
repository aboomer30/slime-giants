// قواعد فريج فبراير: القرقيعان والمسيرة، بلاعب شاطر وطفل عشوائي، والكيس. node tests/freej.mjs
import assert from 'node:assert/strict';
import {Freej,HOUSES,HALF,FAR,NEAR,LIT,BAG,bagOf,bagHot,REACH} from '../play/freej.mjs';
const seeded=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296},dt=1/30;
assert(BAG.every(([n],i)=>!i||n>BAG[i-1][0]));assert.deepEqual(bagOf({y:2026,n:900,k:4},2027),{y:2027,n:0,k:0});assert.deepEqual(bagOf({y:2027,n:-5,k:99},2027),{y:2027,n:0,k:BAG.length});assert(bagHot({n:40,k:0})&&!bagHot({n:39,k:0})&&!bagHot({n:99999,k:BAG.length}));
const good=g=>{const h=g.hint(),p=g.p;if(!h)return{x:0,z:0};const dx=h.x-p.x,dz=h.z-p.z,d=Math.hypot(dx,dz)||1;if(g.now()==='q')return{x:dx/Math.max(d,.3),z:dz/Math.max(d,.3)};return{x:Math.sign(p.x||1)*(Math.abs(p.x)<3.9?1:0),z:d>4?dz/d:0,act:d<REACH-.5}};
const kid=r=>{let a=0,t=0,act=false;return g=>{if((t-=dt)<0){t=.4+r();const h=g.hint();a=h&&r()<.55?Math.atan2(h.x-g.p.x,h.z-g.p.z):r()*6.3;act=r()<.6}return{x:Math.sin(a)*.85,z:Math.cos(a)*.85,act}}};
const run=(parts,seed,brain)=>{const g=new Freej({parts,rng:seeded(seed),own:seeded(seed+5)}),log={};while(!g.over){g.step(dt,brain(g),(e)=>log[e]=(log[e]||0)+1);const p=g.p;assert(Math.abs(p.x)<=HALF&&p.z<=NEAR+3&&p.z>=FAR-3&&Number.isFinite(p.x+p.z),'out '+JSON.stringify(p));assert(g.lit.length<=LIT&&new Set(g.lit).size===g.lit.length);assert(g.water>=0&&g.water<=1);assert(g.sweets.every(s=>Math.abs(s.x)<HALF&&s.z<NEAR&&s.z>FAR))}assert(Math.abs(g.t-g.len)<.1);return{g,log}};
const avg=l=>Math.round(l.reduce((a,b)=>a+b)/l.length),out=[];
for(const [n,parts] of [['q',[['q',75]]],['w',[['w',75]]],['both',[['q',50],['w',50]]]]){
 const G=[],K=[],soak=[];for(let s=1;s<=40;s++){const a=run(parts,s*97,good),b=run(parts,s*97,kid(seeded(s)));G.push(a.g.score);K.push(b.g.score);soak.push(b.g.n.soak);if(n!=='w'){assert(a.g.n.door>=6,'doors '+a.g.n.door);assert(a.log.gold&&a.log.sweet>20)}if(n!=='q')assert(a.g.n.soak>=6&&a.g.n.pop>=1,JSON.stringify(a.g.n));assert.equal(a.log.part,parts.length)}
 assert(Math.min(...K)>=5,n+' a small child always gets something '+Math.min(...K));assert(avg(G)>avg(K)*1.25,n+' skill pays '+avg(G)+' '+avg(K));out.push(`${n}: شاطر ${avg(G)} (${Math.min(...G)}-${Math.max(...G)}) طفل ${avg(K)} (${Math.min(...K)}-${Math.max(...K)})`)
}
// نفس السيارات عند الكل، وبنفس الوقت بنفس المكان.
{const a=new Freej({parts:[['q',50],['w',50]],rng:seeded(9),own:seeded(1)}),b=new Freej({parts:[['q',50],['w',50]],rng:seeded(9),own:seeded(2)});assert.deepEqual(a.cars,b.cars);a.step(.1,{},()=>{},70);b.step(.5,{},()=>{},70);assert.equal(a.carZ(a.cars[8]),b.carZ(b.cars[8]));assert.deepEqual(a.balls,b.balls)}
assert.equal(Freej.read([1,2,3]),null);assert.equal(Freej.read([1,2,NaN,0]),null);assert(Math.abs(Freej.read([99999,0,0,1]).x)<=HALF);assert.equal(HOUSES.length,8);
console.log('Freej OK |',out.join(' | '));
