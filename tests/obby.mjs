import assert from 'node:assert/strict';
import {World,STAGES,DT} from '../obby/world.mjs';import {pilot} from './obby-pilot.mjs';
const seeded=n=>()=>((n=Math.imul(n^n>>>15,1|n)+0x6D2B79F5|0)>>>0)/4294967296;
function run(stage,o={},limit=150){const w=new World(stage),go=pilot(w,o),seen=new Set();let used=0;while(!w.won&&w.clock<limit){const before=w.p.boost;w.step(DT,...go(DT));if(before&&!w.p.boost)used++;seen.add(w.node);w.events.length=0}return{won:w.won,time:+w.clock.toFixed(1),falls:w.falls,coins:w.got+'/'+w.coins.length,used,node:w.node,seen:seen.size}}
STAGES.forEach((s,i)=>{const r=run(i);console.log(s.name,JSON.stringify(r));assert(r.won,s.name+' has no way through');assert.equal(r.seen,s.path.length);assert(r.falls<=2,'the plain route falls '+r.falls)});
// أول مرحلتين لازم تخلص بدون نطة السلايم الثانية.
for(const i of [0,1,3,4]){const r=run(i,{boost:false});console.log('single jump only',STAGES[i].name,JSON.stringify(r));assert(r.won)}
assert(!run(2,{boost:false},60).won,'stage 3 should need the slime jump');
// توقيت غير دقيق: لازم الكل يوصل.
STAGES.forEach((s,i)=>{let falls=0,time=0;for(let k=1;k<=40;k++){const r=run(i,{slip:.35,rand:seeded(k*7919)},400);assert(r.won,s.name+' run '+k+' stuck at '+r.node);falls+=r.falls;time+=r.time}console.log('40 late players',s.name,'falls each',(falls/40).toFixed(2),'seconds each',(time/40).toFixed(0))});
// الواقف مكانه ما يطيح ولا يفوز.
for(let i=0;i<STAGES.length;i++){const w=new World(i);for(let k=0;k<600;k++)w.step(DT,0,0,false);assert(!w.falls&&!w.won&&w.p.ground===0)}
console.log('obby rules OK');
