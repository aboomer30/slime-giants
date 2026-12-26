// قواعد «وين الاختلاف؟»: كل مرحلة فيها عددها بالضبط، وكل اختلاف ينشاف وينضغط، وما يتداخل مع غيره.
import assert from 'node:assert/strict';
import {makeDiff,howMany,hit,reach,zoom,ITEMS,SCENES,LEVELS} from '../play/diff.mjs';
import {seeded} from '../play/arcade.mjs';
const make=(l,k=0)=>makeDiff(l,seeded(l*7919+13+k)),same=(x,y)=>JSON.stringify(x)===JSON.stringify(y),SIZES=[[348,197],[348,298],[307,218],[307,318]];
for(const s of SCENES)for(const [names,u,v] of s.slots){assert(names.split('|').every(k=>ITEMS[k]),names);assert(u>.08&&u<.92&&v>.12&&v<.88)}
const kinds={},looks=new Set();
for(let k=0;k<40;k++)for(let l=1;l<=LEVELS+20;l++){
 const m=make(l,k*1e5),n=howMany(l);assert.equal(m.diffs.length,n,`${l}/${k}`);assert(same(m,make(l,k*1e5)),'نفس المرحلة عند الكل');
 // بين الصورتين هالاختلافات بس، لا زيادة ولا ناقص.
 assert.deepEqual(m.a.flatMap((x,i)=>same(x,m.b[i])?[]:[i]).sort((a,b)=>a-b),m.diffs.map(d=>d.i).sort((a,b)=>a-b));
 for(const d of m.diffs){if(!k&&l<=LEVELS)kinds[d.kind]=(kinds[d.kind]||0)+1;if(l<4)assert(['gone','swap'].includes(d.kind),'أول المراحل واضحة')}
 for(const [w,h] of SIZES){
  const none=new Set();m.diffs.forEach((d,i)=>{assert.equal(hit(m,none,d.u*w,d.v*h,w,h),i);m.diffs.forEach((e,j)=>{if(j>i)assert(Math.hypot((d.u-e.u)*w,(d.v-e.v)*h)>38*zoom(w,h),`${l} متقاربين`)})});
  assert.equal(hit(m,new Set([0]),m.diffs[0].u*w,m.diffs[0].v*h,w,h)===0,false);assert.equal(hit(m,none,-200,-200,w,h),-1);assert(reach(w,h)>=28)
 }
 if(!k)looks.add(JSON.stringify([m.a,m.b]))
}
assert.equal(looks.size,LEVELS+20);assert.deepEqual([1,3,4,10,11,20,21,30].map(howMany),[3,3,4,4,5,5,6,6]);
for(const k of ['gone','swap','col','size','flip','part'])assert(kinds[k]>5,k+' '+kinds[k]);
console.log('Spot the difference: every level solvable, exact differences, no overlaps, same for everyone',kinds);
