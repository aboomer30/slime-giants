// قواعد الشبح: التسجيل ينقرا مثل ما هو، وصغير، والشبح ينط بنفس المكان. node tests/ghost.mjs
import assert from 'node:assert/strict';
import {Hops,Hopper,openHops,Laps,openLaps,Steps,openSteps,between,OK,MOST,HZ,fast,secs,won} from '../play/ghost.mjs';
import {Runner,seeded} from '../play/arcade.mjs';
import {Race} from '../play/track.mjs';
import {World,STAGES} from '../obby/world.mjs';
import {pilot} from './obby-pilot.mjs';
// النطة: طفل يلعب جولة كاملة، والشبح يمشي جنبه بنفس الارتفاع (بفرق بسيط) لين يوقف.
{
 const g=new Runner(seeded(77)),tape=new Hops(g.x);let shot=[],n=0;
 while(!g.over&&n++<60*150){const q=g.items.find(q=>!q.off&&['puddle','box','tall'].includes(q.t)&&q.x-g.x>0&&q.x-g.x<g.speed*.24);if(q&&g.ground&&g.jump())tape.add('j',g.x);g.step(1/60,k=>{if(k==='pad')tape.add('p',g.x)});shot.push([g.x,g.y])}
 const s=tape.end(g.x);assert(OK.test(s)&&s.length<MOST/2,'طول '+s.length);assert(openHops(s).length>20);
 const h=new Hopper(s,0);let off=0,worst=0;for(const [x,y] of shot){h.step(1/60,x);if(h.over)break;const d=Math.abs(h.y-y);if(d>26)off++;worst=Math.max(worst,d)}
 assert(off<shot.length*.02,`ارتفاعه يختلف ${off}/${shot.length} (${worst.toFixed(0)})`);assert(Math.abs(h.end-g.x)<=2);console.log('run:',Math.round(g.x/20)+'m',s.length,'chars')
}
assert.equal(openHops(''),null);assert.equal(openHops('jAA'),null,'بدون نهاية ما ينقبل');{const h=new Hopper('زز',5);h.step(1,6);assert(h.over)}
{const t=new Hops(3400);t.add('j',3500);t.add('j',30000);assert.deepEqual(openHops(t.end(30100),3400),[{k:'j',x:3500},{k:'j',x:30000},{k:'~',x:30100}])}
// الحلبة: كل السباق.
{
 const r=new Race(1,seeded(5),{bots:3}),t=new Laps(),real=[];for(let n=0;n<60*200&&!r.me.fin;n++){if(n%20===0)r.steer(Math.sin(n/90)*3);r.step(1/60);if(r.t>=0){t.put(r.t,r.me.s,r.me.x,r.me.y);real.push([r.t,r.me.s,r.me.x,r.me.y])}}
 assert(r.me.fin&&OK.test(t.s)&&t.s.length<1500,'طول '+t.s.length);const l=openLaps(t.s);for(const [a,s,x,y] of real){const g=between(l,a);if(a<(l.length-1)/HZ){assert(Math.abs(g[0]-s)<1.3&&Math.abs(g[1]-x)<1.6,`${a} ${g} ${s} ${x}`)}}console.log('track:',r.me.fin.toFixed(1)+'s',t.s.length,'chars')
}
// تحدي القفز: كل مرحلة، ومع طيحة ورجعة لنقطة الحفظ.
for(let i=0;i<STAGES.length;i++){
 const w=new World(i),p=pilot(w),t=new Steps(),real=[];let n=0;while(!w.won&&n++<60*240){const a=p(1/60);w.step(1/60,...a);w.events.length=0;t.put(w.clock,w.p.x,w.p.y,w.p.z);real.push([w.clock,w.p.x,w.p.y,w.p.z])}
 assert(w.won);assert(OK.test(t.s)&&t.s.length<MOST-20,STAGES[i].name+' '+t.s.length);const l=openSteps(t.s);let bad=0;for(const [a,x,y,z] of real){const g=between(l,a);if(Math.hypot(g[0]-x,g[2]-z)>1.6||Math.abs(g[1]-y)>2.4)bad++}assert(bad<real.length*.03,'بعيد عن الصج '+bad+'/'+real.length);console.log('obby',i+1,w.clock.toFixed(1)+'s',t.s.length,'chars')
}
{const t=new Steps();t.put(0,1,2,3);t.put(.25,1.5,2,3);t.put(.5,40,2,-60);t.put(.75,40,2,-60.5);const l=openSteps(t.s);assert.equal(l.length,4);assert.equal(l[2][3],1);assert.deepEqual(between(l,.4).map(v=>+v.toFixed(1)),[1.5,2,3],'ما يمشي بالهوا للحفظ');assert(Math.abs(between(l,9)[2]+60.5)<.1);assert.equal(between([],1),null);assert.deepEqual(openSteps('.AA'),[])}
{const t=new Steps();for(let n=0;n<9000;n++)t.put(n/4,n%7,0,n%11);assert(t.s.length<=MOST&&OK.test(t.s))}
assert.equal(secs(fast(32.5)),32.5);assert(won(fast(30),fast(31))&&!won(fast(31),fast(30))&&won(5,5));
console.log('ghost rules OK')
