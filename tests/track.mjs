// حلبة السباق: الحلبات سالكة، والطفل يفوز كثير، واللي ما يحرك السيارة يوصل بعد. بدون متصفح.
import assert from 'node:assert/strict';
import {seeded} from '../play/arcade.mjs';
import {CIRCUITS,course,things,rollX,allGold,Race,ROAD,SIDE,points,GARAGE,packCar,openCar,FIN} from '../play/track.mjs';
const mid=a=>a.sort((x,y)=>x-y)[a.length>>1];
CIRCUITS.forEach((q,n)=>{
 const c=course(n),sharp=Math.max(...c.turn.map(Math.abs)),steep=Math.max(...c.dir.map(d=>Math.abs(d[1])));console.log(q.id,'length',c.L.toFixed(0),'tightest radius',(1/sharp).toFixed(1),'slope',steep.toFixed(2));
 assert(c.L>220&&c.L<420);assert(1/sharp>ROAD+SIDE+2.5,'لفة ضيقة '+q.id);assert(steep<.22);
 // ما يمر طريق بطريق إلا جسر عالي.
 for(let i=0;i<c.N;i+=2)for(let j=i+30;j<c.N-30+i;j+=2){const a=c.pts[i],b=c.pts[j%c.N];if(Math.min(Math.abs(i-j%c.N),c.N-Math.abs(i-j%c.N))<30)continue;if(Math.hypot(a[0]-b[0],a[2]-b[2])<2*(ROAD+SIDE)+.6)assert(Math.abs(a[1]-b[1])>4,'الطريق يقطع نفسه '+q.id+i+' '+j)}
 for(let i=0;i<20;i++){const t=things(n,seeded(i+1));assert(t.length>12);assert(t.every(o=>Math.abs(o.x)<ROAD&&o.s>=30&&o.s<c.L-3));assert(['star','pad','goo'].every(k=>t.some(o=>o.k===k))||n>2);assert((q.bag?[...new Set(q.bag)]:['star','pad','goo','ramp']).includes('star')&&t.every(o=>(q.bag||['star','pad','goo','ramp']).includes(o.k)));for(const o of t)for(let s=0;s<9;s+=.3)assert(Math.abs(rollX(o,s))<ROAD)}
 if(q.bag){const k=new Set;for(let i=0;i<20;i++)for(const o of things(n,seeded(i+1)))k.add(o.k);assert(q.bag.every(b=>k.has(b)),'ناقص '+q.id)}
});
const run=(n,seed,kind,skill)=>{
 const r=seeded(seed+900),g=new Race(n,seeded(seed),{skill}),lag={kid:.42,good:.16,still:9,mad:.25}[kind];let next=0,log=[];
 while(!g.over){assert(g.t<140,'خلص السباق '+kind);g.step(1/60,(k,q)=>{if(k==='done')log.push(q.i)});if((next-=1/60)>0||kind==='still')continue;next=lag*(.7+r()*.6);
  if(kind==='mad'){g.steer((r()*2-1)*7);continue}
  const at=g.me.s%g.c.L,q=g.items.find(q=>q.s>at+4&&q.s<at+(kind==='good'?22:15)),e=kind==='good'?.3:1.6,x=!q?0:q.k==='goo'?(q.x>0?q.x-3.2:q.x+3.2):q.x;g.steer(x-(kind==='good'?g.c.bend(g.me.s+5)*24:0)+(r()-.5)*2*e)}
 return g};
for(const [kind,skill,ok] of [['still',.88,p=>p.time<110],['mad',.88,p=>p.time<110],['kid',.88,p=>p.first>=11&&p.top2>=20],['kid',.94,p=>p.top2>=12],['kid',1,p=>p.first<16],['good',.94,p=>p.first>=15],['good',1,p=>p.top2>=14]]){
 const all=[];for(let i=0;i<24;i++)all.push(run(i%CIRCUITS.length,i*7+1,kind,skill));const time=mid(all.map(g=>g.me.fin)),first=all.filter(g=>g.place===1).length,top2=all.filter(g=>g.place<=2).length;
 console.log(kind,'robots',skill,'time',time.toFixed(0),'first',first+'/24','top two',top2+'/24','stars',mid(all.map(g=>g.me.all)));assert(ok({time,first,top2}),kind+skill)}
{const g=new Race(0,seeded(4),{bots:0,wait:0});let was=-1;while(!g.over){g.step(1/30);const s=g.score(20);assert(s>=was);was=s}assert.equal(was,FIN+400);assert(points(1,0)>points(2,20));}
for(let c=0;c<GARAGE.c.length;c++)for(let w=0;w<4;w++)for(let t=0;t<GARAGE.t.length;t++)assert.deepEqual(openCar(packCar({c,w,t})),{c,w,t});assert.deepEqual(openCar(99999),{c:10,w:3,t:7});
assert(allGold([1,1,1,1,1,1])&&!allGold([1,1,1,1,1,2])&&!allGold([1,1,1]));
// التزحلق ما يوقف السيارة، والفقاعة ترفعها فوق البركة، وكرة الحلاو تنطها وتهديها شوي.
const hit=(k,x=0)=>{const g=new Race(0,seeded(1),{bots:0,wait:0});g.items=[{k,s:20,x:0}];g.me.x=g.me.tx=x;const seen=[];let top=0,v=99;for(let i=0;i<260;i++){g.step(1/60,q=>seen.push(q));if(seen.includes(k)){top=Math.max(top,g.me.y);v=Math.min(v,g.me.v)}if(k==='ice'&&g.me.slip>.5)g.steer(3)}return{seen,top,v,x:g.me.x}};
{const a=hit('ice'),b=hit('bubble'),c=hit('roll');assert(a.seen.includes('ice')&&a.v>14&&a.top===0);assert(b.seen.includes('bubble')&&b.top>1.2&&b.top<2.4,b.top);assert(c.seen.includes('roll')&&c.top>.4&&c.v>6)}
console.log('Race track rules OK')
