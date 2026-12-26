// قواعد ملاهي السلايم: node tests/coaster.mjs
import assert from 'node:assert/strict';
import {KINDS,SLOTS,SIZE,PARKS,ROUND,ground,points,track,ride,wishes,happy,starsOf,openKinds,fresh,isRide,EMPTY,pack,read,together,NEED,SHAPE,BASE} from '../play/coaster.mjs';
const rng=n=>()=>{n=n+0x6D2B79F5|0;let t=Math.imul(n^n>>>15,1|n);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296},dist=(a,b)=>Math.hypot(...a.map((v,i)=>v-b[i]));
// الأرض ما تقطع نفسها، ولفاتها ناعمة.
for(let n=0;n<PARKS.length;n++){const g=ground(n);let far=1e9,bend=0;for(let a=0;a<ROUND;a+=2){bend=Math.max(bend,Math.abs(g(a).bend));for(let b=a+30;b<a+ROUND-30;b+=2){const p=g(a),q=g(b);far=Math.min(far,Math.hypot(p.x-q.x,p.z-q.z))}}assert(far>22,'قريبة '+n+' '+far);assert(bend<.06,'لفة حادة '+n+' '+bend)}
// كل قطعة تبدي وتنتهي بنفس مكان السكة العادية وباتجاهها.
for(const k of KINDS){for(let n=0;n<3;n++){const l=points(n,3,k,400),e=points(n,3,'.',400);for(const i of [0,400]){assert(dist(l[i].p,e[i].p)<1e-6,k);assert(dist(l[i].u,e[i].u)<.02,'راس '+k)}
 const d=(a,b)=>{const v=b.p.map((x,i)=>x-a.p[i]),z=Math.hypot(...v);return v.map(x=>x/z)};for(const [a,b] of [[0,1],[399,400]])assert(dist(d(l[a],l[b]),d(e[a],e[b]))<.13,`اتجاه ${k} ${dist(d(l[a],l[b]),d(e[a],e[b]))}`);assert(l.every(q=>q.p[1]>.3),'تحت الأرض '+k)}}
// أي ترتيب ينركب: السكة ناعمة، والراس عمودي، والرحلة تخلص، والنجوم على الطريق.
let lo=1e9,hi=0;const rings=[EMPTY.slice(1),...[...KINDS].map(k=>k.repeat(SLOTS)),'ah.b.f.ac.eg'],r=rng(7);for(let i=0;i<60;i++)rings.push(Array.from({length:SLOTS},()=>('.'+KINDS)[Math.floor(r()*11)]).join(''));
for(const [i,ring] of rings.entries()){
 const c=track(i%3,ring);let step=0,turn=0,flip=0;for(let j=0;j<c.N;j++){const a=c.at[j],b=c.at[(j+1)%c.N];step=Math.max(step,dist(a.p,b.p));turn=Math.max(turn,dist(a.d,b.d));flip=Math.max(flip,dist(a.u,b.u));assert(Math.abs(a.u.reduce((n,v,k)=>n+v*a.d[k],0))<1e-6)}
 assert(step<.6,ring+' '+step);assert(turn<.24,ring+' زاوية '+turn);assert(flip<.4,ring+' راس '+flip);
 const q=ride(c);lo=Math.min(lo,q.time);hi=Math.max(hi,q.time);assert.equal(q.stars.length,3*[...ring].filter(k=>k!=='.').length);assert(Math.abs(q.s(q.time)-q.from-c.L)<.1);for(let t=1.5;t<q.time-2.5;t+=.2)assert(q.v(t)>3.2,ring+' وقف '+t+' '+q.v(t));for(let k=1;k<q.stars.length;k++)assert(q.stars[k].at>=q.stars[k-1].at);const g=q.stars.slice(0,3);if(g.length)assert(g[2].at-g[0].at<.75,'النجوم متقاربة '+(g[2].at-g[0].at))
}
assert(lo>15&&hi<75,`${lo} ${hi}`);
// الزباين: طلبهم دايم من القطع المفتوحة ويكفيه المكان، واليديدة تنطلب.
for(let w=0;w<60;w++)for(let s=0;s<20;s++){const l=wishes(w,rng(w*100+s)),open=openKinds(w);assert.equal(l.length,3);const need={};for(const q of l){assert(q.length&&q.every(k=>open.includes(k)));for(const k of q)need[k]=Math.max(need[k]||0,q.filter(x=>x===k).length)}const all=Object.entries(need).map(([k,n])=>k.repeat(n)).join('');assert(all.length<=6);const ring=all.padEnd(SLOTS,'.');assert.equal(starsOf(ring,l),3);for(const k of KINDS)if(NEED[k]===w)assert(l[0].includes(k),'اليديدة '+k)}
assert.deepEqual(wishes(0,rng(1)),[['a'],['b'],['f']]);assert.equal(starsOf(EMPTY.slice(1),wishes(3,rng(2))),1);assert(happy('b..b........',['b','b'])&&!happy('b...........',['b','b']));
assert.deepEqual(fresh(1),['c']);assert.deepEqual(fresh(4),['p1']);assert.deepEqual(fresh(10),['t2']);assert.deepEqual(fresh(0),[]);assert(isRide(EMPTY)&&isRide('dah.b.f.ac.eg')&&!isRide('xah.b.f.ac.eg')&&!isRide('d'+'a'.repeat(13)));
// رسالة الغرفة، والقطار المشترك.
const m=pack({skip:4210,ready:true,hands:3,look:12,ring:'ah.b.f.ac.eg'});assert.equal(m.length,16);assert.deepEqual(read(m),{skip:4210,ready:true,hands:3,place:1,train:2,ring:[...'ah.b.f.ac.eg']});for(const bad of [null,[1],Array(16).fill('a'),Array(17).fill(1),Array(16).fill(1.5)])assert.equal(read(bad),null);
assert.equal(together([{ring:[...'aaaaaaaaaaaa']},{ring:[...'.b.b.b......']}]),'ababababaaaa'.replace(/^(.{6}).*/,'$1')+'aaaaaa');assert.equal(together([{ring:[...'............']},null]),'............');
console.log(`coaster: every order rides (${lo.toFixed(0)}-${hi.toFixed(0)} s), smooth joins, wishes, unlocks, shared train OK`);
