// قواعد بيت الأسرار: الرفيق الآلي يلعب كل المراحل بروحه، وفرق من ٢ و٣ و٤ مع بعض، ويجرّب الغلط. node tests/secret.mjs
import assert from 'node:assert/strict';
import {Secret,MAP,KIND,D,W,BODY,ROOMS,PTS,makeRoom,bits,share} from '../play/secret.mjs';
import {brain,think} from './secret-bot.mjs';
const seeded=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296},dt=1/30;
assert.equal(MAP.length,30);for(const l of MAP)for(const s of l)assert(KIND[s[0]]&&/^[a-z][1-5][dm]?$/.test(s),s);
for(let n=1;n<9;n++)assert.equal(Array.from({length:n},(_,j)=>share(j,n)).reduce((a,b)=>a+b),PTS);
let runs=0,slow=[0,''],times=[];
for(let l=1;l<=30;l++)for(let k=0;k<14;k++){
 const seed=l*7919+k*131,g=new Secret({list:MAP[l-1],rng:i=>seeded(seed*31+i*977)}),m=brain(),log=[];m.on=(e,x)=>log.push(e);
 while(!g.over&&g.t<240)g.step(dt,think(g,m),m.on);assert(g.over,`stage ${l} try ${k} room ${g.at} ${MAP[l-1][g.at]} ${JSON.stringify(g.hint())} ${JSON.stringify(g.p)}`);
 assert.equal(g.bad,0,`stage ${l} try ${k}: ${g.bad}`);assert.equal(log.filter(e=>e==='solve').length,MAP[l-1].length);assert.equal(g.score,MAP[l-1].length);runs++;if(g.t>slow[0])slow=[g.t,l];if(!k)times.push(Math.round(g.t))
}
// كل شي بمكانه: ما فيه شي فوق شي، ولا برا الغرفة، ولا يسكر الباب.
for(const s of [...new Set(MAP.flat())])for(let k=0;k<40;k++){
 const o=makeRoom(s,seeded(k*71+s.charCodeAt(0)*13+s.charCodeAt(1))),l=[...(o.things||[]),...(o.plates||[]),...(o.levers||[]),...(o.pillars||[]),...(o.goals||[]),...(o.items||[]),...(o.pads||[])];assert(o.n>0&&o.n<9);
 l.forEach((a,i)=>{assert(Math.abs(a.x)<W/2-.4&&a.v>.7&&a.v<D-.7,s+' outside');l.forEach((b,j)=>{if(j>i)assert(Math.hypot(a.x-b.x,a.v-b.v)>1.2,`${s} ${i} on ${j} ${JSON.stringify([a,b])}`)})});
 if(o.k==='count')for(const q of o.asks){assert.equal(o.toys.filter(t=>t.k===q.k).length,q.n);assert.equal(new Set(q.opts).size,3);assert(q.opts.includes(q.n)&&q.opts.every(n=>n>0&&n<11))}
 if(o.k==='key'){assert.equal(o.things.filter(t=>t.key>=0).length,o.n);assert.equal(new Set(o.things.map(t=>t.k+'.'+t.c)).size,o.things.length,s+' twins')}
 if(o.k==='pics')assert(o.pillars.every(p=>p.now!==p.want));
 if(o.k==='path')o.way.forEach(([c,q],i)=>{if(i){const [a,b]=o.way[i-1];assert.equal(Math.abs(a-c)+Math.abs(b-q),1)}});
 if(o.k==='shade'||o.k==='sort')assert.equal(new Set(o.items.map(t=>t.id)).size,o.items.length)
}
// طفل يلعب عشوائي: يغلط ويطيح، وما ينحبس، وبعدها الرفيق الآلي يكمل من مكانه.
let bad=0;for(let l=1;l<=30;l++)for(let k=0;k<4;k++){
 const r=seeded(l*37+k),g=new Secret({list:MAP[l-1],rng:i=>seeded(l*501+k*17+i)}),on=()=>{};let a=0,turn=0;
 while(!g.over&&g.t<50){if((turn-=dt)<0){a=r()*6.3;turn=.3+r()*1.2;if(r()<.5)g.act(on);if(r()<.2)g.send(on)}g.step(dt,{x:Math.sin(a),z:Math.cos(a)-.25},on);const p=g.p;assert(Math.abs(p.x)<=W/2-BODY+.01&&p.z<=0&&p.z>=-(g.at+1)*D-.01,'escaped '+JSON.stringify(p))}
 bad+=g.bad;const m=brain();m.on=on;if(g.crate?.held)g.act(on);while(!g.over&&g.t<330)g.step(dt,think(g,m),on);assert(g.over,`stuck after a child: stage ${l} room ${MAP[l-1][g.at]} ${JSON.stringify(g.hint())} ${JSON.stringify([g.p,g.pet,g.crate,g.carry])}`)
}
assert(bad>60,'mistakes counted '+bad);
// الربع: رسايل كل ٠٫١٦ ثانية وتوصل متأخرة. خمس غرف قبل الوقت، ونفس التقدم عند الكل.
const team=[];for(const n of [2,3,4])for(let k=0;k<8;k++){
 const order=Array.from({length:n},(_,i)=>i),gs=order.map(slot=>new Secret({rng:i=>seeded(k*911+n*77+i*313),party:{slot,order}})),ms=gs.map(()=>Object.assign(brain(),{on(){}})),box=[];let t=0,sent=0;
 while(t<150&&gs.reduce((s,g)=>s+g.score,0)<ROOMS*PTS){
  t+=dt;if((sent+=dt)>.16){sent=0;gs.forEach((g,i)=>box.push([t+.12,i,JSON.parse(JSON.stringify(g.pack()))]))}
  while(box.length&&box[0][0]<=t){const [,i,d]=box.shift(),q=Secret.read(d);assert(q);gs.forEach((g,j)=>{if(j!==i){const o=g.peers.find(p=>p.slot===i);if(o)Object.assign(o,q);else g.peers.push({slot:i,off:false,...q});g.claim(i,...q.own);g.merge(q.at,q.mask,()=>{})}})}
  gs.forEach((g,i)=>g.step(dt,think(g,ms[i]),ms[i].on))
 }
 const sum=gs.reduce((s,g)=>s+g.score,0);assert(sum>=ROOMS*PTS,`team ${n} try ${k}: ${sum} at ${gs.map(g=>g.at+'/'+g.mask)}`);assert(Math.min(...gs.map(g=>g.at))>=ROOMS-1);assert(gs.every(g=>g.score>0||n>2),'everyone helps');team.push(Math.round(t))
}
// انقطعوا ربعه: الرفيق يساعده بغرفة الزر.
// صاحبه خلّص الغرفة وهو واقف يحط شي: ما يبقى معلق على مكان من الغرفة القديمة.
{let hit=0;for(let k=0;k<60&&hit<5;k++){const g=new Secret({rng:i=>seeded(k*31+i),party:{slot:0,order:[0,1]}});while(g.now.k!=='sort'&&g.now.k!=='shade'&&g.at<7)g.merge(g.at+1,0,()=>{});const o=g.now;if(!o.goals)continue;hit++;const i=o.items.findIndex(t=>t.to>=0),q=o.goals[o.items[i].to];g.peers=[{slot:1,off:false,x:0,z:0,at:g.at,mask:0,carry:-1}];g.carry=i;g.p.x=q.x;g.p.z=g.z(q.v);g.step(dt,{x:0,z:0});assert.equal(g.dw.id[0],'g');g.merge(g.at+1,0,()=>{});assert.equal(g.dw.id,'','stuck on the old room');g.step(dt,{x:0,z:0});assert.equal(g.dw.id,'')}assert(hit>=5,'sort rooms '+hit)}
{const g=new Secret({rng:i=>seeded(5+i),party:{slot:0,order:[0,1]}}),m=brain();m.on=()=>{};g.peers=[{slot:1,off:true,x:0,z:0,at:0,mask:0,carry:-1}];while(g.at<4&&g.t<150)g.step(dt,think(g,m),m.on);assert(g.at>=4,'alone in a team '+g.at)}
assert.equal(Secret.read([0,0,0,99,0,0,0,0,0]),null);assert.equal(Secret.read([1,2]),null);
console.log('Secret house OK:',runs,'stage runs; bot seconds',times.join(' '),'slowest',slow.map(v=>Math.round(v)).join(' at stage '),'| mistakes in random play',bad,'| team seconds',team.join(' '));
