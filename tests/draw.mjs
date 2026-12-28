// قواعد «ارسم وخمّن»: node tests/draw.mjs
import assert from 'node:assert/strict';
import {Draw,PICS,KINDS,ALIKE,FIND,FIRST,ARTIST,CHUNK,plan,strokes,pen,dot} from '../play/draw.mjs';
import {span,drawTurns,MOVES,NEWER} from '../plaza/games.mjs';
const seeded=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
// الصور: كلها موجودة، وأربع مختلفة كل دور، وبدون تكرار بالجولة.
assert.equal(new Set(PICS).size,PICS.length);for(const l of [...KINDS,...ALIKE]){assert(l.every(p=>p>=0));assert.equal(new Set(l).size,l.length)}assert(ALIKE.every(l=>l.length===4));
for(let s=0;s<400;s++)for(const n of [3,4]){const l=plan(seeded(s),n);assert.equal(l.length,n);assert(l.every(x=>x.length===4));assert.equal(new Set(l.flat()).size,n*4,'تكرار '+s);assert(ALIKE.some(a=>a.every(p=>l.at(-1).includes(p))),'الأخير متشابه')}
assert.deepEqual([2,3,4].map(drawTurns),[4,3,4]);assert.equal(span('draw',2),192);assert(CHUNK+5<=MOVES.draw);assert.equal(NEWER.draw,'drw');
// الخطوط: لون وحجم، ورجوع خطوة، ومسح.
assert.deepEqual(strokes([pen(3,1),dot(10,20),dot(30,40),pen(0,0),dot(1,2)]),[{c:3,s:1,p:[[10,20],[30,40]]},{c:0,s:0,p:[[1,2]]}]);assert.equal(strokes([pen(3,1),dot(1,1),pen(1,1),dot(2,2),80000]).length,1);assert.equal(strokes([pen(3,1),dot(1,1),80001]).length,0);assert(dot(255,255)<70000);
// أجهزة وهمية: رسايلهم تمر بالخدمة، ونقدر نضيّع بعضها.
function table(order,seed,len,{lose=0,play,gone}={}){
 const r=seeded(seed*7+1),dev=order.map(me=>({me,g:new Draw({order,me,rand:seeded(seed),len}),on:[],off:false,mv:{},score:0}));let t=0,bad=0;
 for(;t<len+3;t+=.05){
  for(const d of dev){if(d.off)continue;const g=d.g,peers=dev.filter(x=>x!==d).map(x=>({slot:x.me,off:x.off,d:d.mv[x.me]})),m=g.step(t,peers,(k,s)=>d.on.push([k,s,t,g.k]));
   if(m){assert(m.length<=MOVES.draw&&m.every(n=>Number.isInteger(n)&&Math.abs(n)<100000));d.last&&assert(t-d.last>=.15,'رسايل قريبة');d.last=t;for(const x of dev)if(x!==d&&!x.off&&r()>=lose)x.mv[d.me]=[...m]}
   play?.(d,t,dev)}
  gone?.(dev,t);if(dev.every(d=>d.off||d.g.phase==='done'))break
 }
 return{dev,t}
}
const scribble=(g,t)=>{if(g.mine&&g.phase==='draw'&&g.ops.length<300){if(!g.ops.length||g.ops.length%60===0)g.put(pen(g.ops.length/60%9|0,1));g.put(dot((t*90)%250,(t*57)%250),dot((t*91)%250,(t*37)%250))}};
// كلهم يعرفونها: يخلص بدري، والرسمة توصل كاملة، والنقاط صح.
for(const order of [[0,1],[0,2,3],[0,1,2,3]])for(const lose of [0,.25]){
 const n=order.length,len=span('draw',n),{dev,t}=table(order,5+n,len,{lose,play(d,t){const g=d.g;if(g.mine&&g.phase==='pick'&&t-g.t0>1)g.choose(d.me%4,t);scribble(g,t);if(!g.mine&&g.open&&g.ops.length>200)g.guess(g.set.indexOf(g.pick))}});
 assert(t<len*.8,'بدري '+t);for(const d of dev){assert.equal(d.g.phase,'done');assert.equal(d.g.book.filter(Boolean).length,drawTurns(n));assert.deepEqual(d.g.book.map(b=>[b.who,b.pic]),dev[0].g.book.map(b=>[b.who,b.pic]))}
 for(let k=0;k<drawTurns(n);k++){const full=dev.find(d=>d.me===dev[0].g.book[k].who).g.book[k].ops;for(const d of dev){const o=d.g.book[k].ops;assert.deepEqual(o,full.slice(0,o.length));assert(o.length>200);if(!lose)assert(full.length-o.length<60)}}
 const turns=drawTurns(n)/n,total=dev.reduce((a,d)=>a+d.g.score,0),find=drawTurns(n)*(n-1);assert(total>=find*(FIND[0]+(lose?0:ARTIST))&&total<=find*(FIND[0]+FIRST+ARTIST),n+' '+total);if(!lose)for(const d of dev)assert(d.g.score>=turns*(n-1)*ARTIST+(drawTurns(n)-turns)*FIND[0])
}
// ولا واحد يعرف ولا يرسم: يمشي بالوقت ويخلص قبل نهاية الجولة، وتنختار صورة بروحها.
{const len=span('draw',3),{dev,t}=table([0,1,2],9,len,{});assert(t<=len-.4&&t>len*.85,'وقت '+t);for(const d of dev){assert.equal(d.g.score,0);assert.equal(d.g.book.filter(b=>b?.pic>=0).length,3)}}
// الغلط ينقص، وما يخمّن قبل الرسم، ولا اللي يرسم.
{const {dev}=table([0,1],3,192,{play(d,t){const g=d.g;if(g.mine){if(g.phase==='pick'&&t-g.t0>.5)g.choose(2,t);scribble(g,t);assert.equal(g.guess(0),null)}else if(g.phase==='draw'){if(g.ops.length<10)assert.equal(g.guess(0),null);if(g.open){const w=g.set.findIndex((p,i)=>p!==g.pick&&!(g.no>>i&1)),left=[0,1,2,3].filter(i=>g.no>>i&1).length;if(left<2){assert.equal(g.guess(w).ok,false);assert.equal(g.guess(w),null)}else assert.equal(g.guess(g.set.indexOf(g.pick)).n,FIND[2]+FIRST)}}}});assert.deepEqual(dev.map(d=>d.g.score),[2*(FIND[2]+FIRST+ARTIST),2*(FIND[2]+FIRST+ARTIST)])}
// اللي يرسم طلع: الباقين يكملون بدون انتظار طويل.
{const {dev,t}=table([0,1,2],4,144,{play(d,t){const g=d.g;if(g.mine&&g.phase==='pick'&&t-g.t0>.5)g.choose(0,t);scribble(g,t);if(g.open)g.guess(g.set.indexOf(g.pick))},gone(dev,t){if(t>2.5){const w=dev.find(d=>d.me===dev[0].g.order[0]);w.off=true}}});const on=dev.filter(d=>!d.off);assert.equal(on.length,2);assert(on.every(d=>d.g.phase==='done'));assert(t<70,'انتظار '+t)}
// جهاز تأخر أو تعلق فترة: يلحق الدور اللي وصلوا له.
{let froze=null;const {dev}=table([0,1,2],12,144,{play(d,t){const g=d.g;if(g.mine&&g.phase==='pick'&&t-g.t0>.5)g.choose(1,t);scribble(g,t);if(g.open&&g.ops.length>40)g.guess(g.set.indexOf(g.pick))},gone(dev,t){const w=dev.find(d=>d.me===dev[0].g.order[2]);if(t>3&&t<11&&!froze){w.off=true}else if(t>=11&&!froze){w.off=false;froze=1}}});assert(dev.every(d=>d.g.phase==='done'));assert.equal(dev[0].g.book.filter(Boolean).length,3)}
console.log('draw: pictures, strokes, turns, lost messages, points, leaving and catching up OK');
