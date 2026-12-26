// قواعد كنز اليوم: كل يوم مكان غير، وكل حفرة يوصلها، والشبيه لونه غير. node tests/hunt.mjs
import assert from 'node:assert/strict';
import {Hunt,PLACES,TOWN,SHORE,RELICS,SHELF,relicOf,holes,push,rng,ISLE,REACH,DIG,GLINTS} from '../play/hunt.mjs';
import {DOORS} from '../play/seek.mjs';
const d=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
assert.equal(PLACES.length,21);PLACES.forEach((q,i)=>{assert(holes(q).length,'مكان ما ينحفر جنبه '+i);PLACES.forEach((o,j)=>assert(i===j||d(q,o)>2.9,`قراب ${i} ${j} ${d(q,o)}`))});
for(const o of DOORS)if(o.chest){for(const q of PLACES)assert(d(o,q)>1.9,'الصندوق فوق معلم');for(const z of DOORS)assert(z===o||d(o.pad,z.pad)>2.8,'دايرتين فوق بعض '+z.id);assert.deepEqual(push({x:o.pad.x,z:o.pad.z}),{x:o.pad.x,z:o.pad.z})}
assert.equal(new Set(RELICS).size,RELICS.length);assert.equal(RELICS.length%SHELF,0);assert.equal(relicOf(1),relicOf(1+RELICS.length));assert(TOWN.length>=15&&SHORE.length>=6);
// خريطة مربعات للي ينمشي، وأقصر درب عليها: كل الكنوز لازم توصل.
const C=.45,key=(x,z)=>x+','+z,okay=new Map,walk=(x,z)=>{const k=key(x,z);if(!okay.has(k)){const q={x:x*C,z:z*C};okay.set(k,d(push({...q},true),q)<.01)}return okay.get(k)};
function route(from,to){
 const s=[Math.round(from.x/C),Math.round(from.z/C)],e=[Math.round(to.x/C),Math.round(to.z/C)],was=new Map([[key(...s),null]]),q=[s];
 while(q.length){const [x,z]=q.shift();if(Math.hypot(x-e[0],z-e[1])*C<.7){const l=[];for(let k=key(x,z);k;k=was.get(k)){const [a,b]=k.split(',');l.unshift({x:a*C,z:b*C})}return l}
  for(const [i,j] of [[1,0],[-1,0],[0,1],[0,-1]]){const k=key(x+i,z+j);if(!was.has(k)&&Math.abs(x+i)<60&&z+j<110&&walk(x+i,z+j)){was.set(k,key(x,z));q.push([x+i,z+j])}}}
 return null
}
function go(h,to){const l=route(h.p,to);if(!l)return false;for(const q of [...l,to]){for(let k=0;k<20&&d(h.p,q)>.2;k++){const x=q.x-h.p.x,z=q.z-h.p.z,g=Math.hypot(x,z);h.step(1/30,{x:x/g*Math.min(1,g*4),z:z/g*Math.min(1,g*4)})}}return d(h.p,to)<1}
const seen=new Set;let hard=0;
for(let day=20800;day<21000;day++){
 const n=day%9,h=new Hunt({seed:day*7919,n}),same=new Hunt({seed:day*7919,n});assert.deepEqual(h.list,same.list);assert.deepEqual(new Hunt({seed:day*7919,n:0}).list.map(m=>m.i),h.list.map(m=>m.i),'نفس المكان لكل العيال');
 const [a,b,c]=h.list;assert(!a.isle&&!b.isle&&c.isle);assert(d(a,b)>8,'قطعتين قراب');assert.equal(h.glints.length,GLINTS);seen.add([a.i,a.k,a.h.x>a.x].join());
 for(const m of h.list){const twins=h.marks.filter(q=>q!==m&&q.k===m.k);assert(twins.every(q=>q.c!==m.c),'شبيه بنفس اللون');if(twins.length)hard++}
 assert.equal(h.marks.filter(q=>q.k===a.k).length-1+h.marks.filter(q=>q.k===b.k).length-1,Math.min(3,Math.floor(n/2)));
 for(const m of h.marks)assert(d(push({...m.h},true),m.h)<.02&&d(m.h,m)>1.5);
}
assert(seen.size>150,'الأماكن تتكرر '+seen.size);assert(hard>100);
// يلعب للنهاية: غلط، وببغاء، وقطعة، وجسر، وكنز.
for(let s=1;s<=40;s++){
 const h=new Hunt({seed:s*31,n:s%8}),log=[],on=(k,q)=>log.push(k);assert.equal(h.goal,h.list[0]);assert(!h.isle);
 if(s%2){for(let i=0;i<2;i++){assert(h.dig());assert(!h.dig(),'حفرة وحدة بكل مرة');for(let t=0;t<DIG+.1;t+=.05)h.step(.05,{x:0,z:0},on)}assert(log.filter(k=>k==='junk').length===2&&log.includes('bird'),log.join());assert.equal(h.miss,2)}
 for(let i=0;i<3;i++){const m=h.goal;assert(go(h,m.h),`ما وصل ${s} ${i} ${JSON.stringify([h.p,m])}`);assert(h.near&&h.heat===2);h.dig();for(let t=0;t<DIG+.1;t+=.05)h.step(.05,{x:0,z:0},on);assert.equal(h.got,i+1);assert.equal(h.isle,i>=1)}
 assert(log.includes('bridge')&&log.at(-1)==='win');for(let t=0;t<5;t+=.1)h.step(.1,{x:1,z:0},on);assert(h.over&&log.at(-1)==='over');assert.equal(h.stars,s%2?2:3);assert(h.score>=400);assert.equal(h.goal,null);assert.equal(h.heat,-1);assert.equal(h.dig(),false)
}
// الجسر مسكر: ما يطلع من المدينة.
{const h=new Hunt({seed:5});for(let t=0;t<9;t+=.03)h.step(.03,{x:-Math.sign(h.p.x),z:1});assert(h.p.z<18.7);h.isle=true;h.p={x:0,z:17,a:0,v:0};for(let t=0;t<9;t+=.03)h.step(.03,{x:0,z:1});assert(h.p.z>ISLE.z+3&&d(h.p,ISLE)<=ISLE.r+.01)}
// بدون حركة يجيه الببغاء. واللمعة تنأخذ مرة.
{const h=new Hunt({seed:9});for(let t=0;t<25;t+=.1)h.step(.1,{x:0,z:0});assert(h.bird);const g=h.glints[0],log=[];Object.assign(h.p,g);h.dig();for(let t=0;t<1.1;t+=.1)h.step(.1,{x:0,z:0},k=>log.push(k));assert.deepEqual(log,['glint']);assert.equal(h.miss,0);h.dig();for(let t=0;t<1.1;t+=.1)h.step(.1,{x:0,z:0},k=>log.push(k));assert.deepEqual(log,['glint','junk'])}
// مع الربع: نفس المعالم، وترتيب غير لكل واحد، والجسر مفتوح.
{const rand=k=>rng(777+k*101),l=[0,1,2,3].map(slot=>new Hunt({rand,slot,party:true}));for(const h of l){assert.deepEqual(h.marks,l[0].marks);assert(h.isle);assert.equal(h.list.length,21);assert.equal(new Set(h.list.map(m=>m.i)).size,21);assert.deepEqual(Hunt.read(h.pack()).got,0)}assert(new Set(l.map(h=>h.list.map(m=>m.i).join())).size===4);
 for(const bad of [null,[1,2],[1,2,3,4,5.5],'x',[1,2,3,4,5,6]])assert.equal(Hunt.read(bad),null)}
console.log('hunt: a new place every day, every hole reachable, twins, parrot, bridge, shared room OK');
