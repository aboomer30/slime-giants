// حركة صاحبك على شبكة ضعيفة: لاعب آلي يرسل، والرسايل تتأخر وتضيع، ونقيس نعومة اللي يبين عندك.
import assert from 'node:assert/strict';import {World,at,DT} from '../obby/world.mjs';import {Track,pack,digits,makeLink} from '../obby/friends.mjs';import {pilot} from './obby-pilot.mjs';
let seed=7;const rand=()=>((seed=Math.imul(seed^seed>>>15,1|seed)+0x6D2B79F5|0)>>>0)/4294967296;
for(const [stage,name,delay,shake,lose] of [[0,'home wifi',30,20,0],[1,'moving platforms',60,60,0],[1,'weak phone signal',150,160,.08],[2,'giant path',90,80,.03]]){
 const w=new World(stage),mine=new World(stage),go=pilot(w,{slip:.1,rand}),track=new Track(),wire=[],was=[];w.t=mine.t=10;let sent=-1,last='',prev=null,jump=0,off=0,ride=0,n=0,now=0;
 while(!w.won&&now<90000){
  const m=go(DT);w.step(DT,...m);w.events.length=0;now+=DT*1000;mine.t=w.t-.05;was.push([w.p.x,w.p.y,w.p.z,!!w.p.dead]);
  if(now-sent>=125){const d=pack(w),k=d.slice(1).join();if(k!==last||now-sent>2500){sent=now;last=k;if(rand()>=lose)wire.push([Math.max(wire.at(-1)?.[0]||0,now+delay+rand()*shake),d])}}
  while(wire.length&&wire[0][0]<=now)track.add(wire.shift()[1],now);
  const s=track.get(mine,now);if(!s)continue;n++;
  // اللي يبين عندي لازم يكون قريب من مكانه بآخر نص ثانية، وبدون قفزات بين إطار وإطار.
  const near=Math.min(...was.slice(-48).map(p=>Math.hypot(p[0]-s.x,p[1]-s.y,p[2]-s.z)));off=Math.max(off,near);if(prev&&!s.dead&&!prev.dead)jump=Math.max(jump,Math.hypot(s.x-prev.x,s.z-prev.z));prev=s;
  const o=mine.path[s.node];if(!s.air&&o?.move){const q=at(o,mine.t);ride=Math.max(ride,Math.abs(s.y-q.y))}
 }
 assert(w.won,name);assert(off<.95,name+' off '+off);assert(jump<(lose?1.3:.45),name+' jump '+jump);assert(ride<.35,name+' ride '+ride);console.log(name,'furthest',off.toFixed(2),'m, biggest step',jump.toFixed(2),'m');
}
// الوقت المشترك ياخذ اللاعب مع المنصة المتحركة.
{const w=new World(1),o=w.path[1];Object.assign(w.p,{ground:1,x:at(o,w.t).x,y:0,z:o.z});w.sync(1.3);assert(Math.abs(w.p.x-at(o,1.3).x)<1e-9)}
assert.equal(digits('٤٧٨ ٥٢٥'),'478525');assert.equal(digits('۴۷۸-525 9'),'478525');
// انقطع الاتصال: يرجع بروحه لنفس المكان، وإذا ما رجع يبلغنا.
{globalThis.performance??={now:()=>Date.now()};const made=[];class Fake{constructor(){this.readyState=1;this.out=[];made.push(this);queueMicrotask(()=>this.onmessage?.({data:'{"t":"hi"}'}))}send(m){this.out.push(JSON.parse(m))}close(){this.readyState=3}}
 const got=[],link=makeLink({url:'x',hello:async()=>({device:'d'}),heard:d=>got.push(d),Socket:Fake}),wait=n=>new Promise(r=>setTimeout(r,n));link.enter('enter',{code:'123456'});link.enter('open',{});await wait(20);assert.equal(made.length,1);assert.deepEqual(made[0].out,[{t:'enter',device:'d',code:'123456'}]);
 made[0].onmessage({data:JSON.stringify({t:'room',sid:'s1'})});made[0].onclose();assert.equal(got.at(-1).t,'lost');await wait(500);assert.equal(made.length,2);assert.deepEqual(made[1].out,[{t:'resume',sid:'s1'}]);made[1].onmessage({data:JSON.stringify({t:'room',sid:'s2'})});link.leave();assert.deepEqual(made[1].out.at(-1),{t:'bye'});await wait(500);assert.equal(made.length,2);
 link.enter('enter',{code:'000000'});await wait(20);made[2].onmessage({data:'{"t":"error","reason":"missing"}'});assert.deepEqual(got.at(-1),{t:'error',reason:'missing'});link.close()}
console.log('shared clock, typed numbers and reconnect OK');
