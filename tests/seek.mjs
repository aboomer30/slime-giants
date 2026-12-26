// غميضة بالمدينة: الأماكن كلها توصلها، والدور يمشي على الكل، والنتيجة نفسها عند كل الأجهزة حتى مع تأخير النت. بدون متصفح.
import assert from 'node:assert/strict';
import {seeded} from '../play/arcade.mjs';
import {SPOTS,Hide,push,starts,DOORS,EDGE,REACH,GRAB} from '../play/seek.mjs';
const d=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
SPOTS.forEach((s,i)=>{const p=push({x:s.x,z:s.z},i);assert(d(p,s)<.01,'مكان داخل جدار '+i+JSON.stringify([s,p]));for(const [j,q] of SPOTS.entries())assert(i===j||d(s,q)>2.9,'قراب من بعض '+i+' '+j);for(const o of DOORS)/* الغميضة ما فيها دواير، فالصندوق نفسه هو اللي ما نلصق فيه */assert(o.chest?d(s,o)>2.2:d(s,o.pad)>2.1,'فوق باب '+i+' '+o.id);assert(Math.hypot(s.x,s.z)<EDGE)});
assert.equal(new Set(SPOTS.map(s=>s.k)).size,5);
// خريطة المشي: كل الأماكن موصولة ببعض.
{const k=.5,seen=new Set,id=(x,z)=>x+','+z,q=[[0,8]];while(q.length){const [x,z]=q.pop();if(seen.has(id(x,z)))continue;const p=push({x:x*k,z:z*k});if(d(p,{x:x*k,z:z*k})>.02)continue;seen.add(id(x,z));q.push([x+1,z],[x-1,z],[x,z+1],[x,z-1])}
 SPOTS.forEach((s,i)=>{const n=[...seen].filter(c=>{const [x,z]=c.split(',').map(v=>v*k);return Math.hypot(x-s.x,z-s.z)<REACH});assert(n.length>1,'ما يوصل '+i)});for(const p of starts(4))assert(d(push({...p}),p)<.01)}
// لعب كامل: كل جهاز له نسخته، والرسايل توصل متأخرة ١٥٠ مللي.
function match(n,seed,{len=45,kid=1,drop=-1}={}){
 const slots=[0,1,2,3].slice(0,n),rand=k=>seeded((seed+Math.imul(k,7919))>>>0),g=slots.map(s=>new Hide(seed,rand,slots,s,len)),r=seeded(seed+5),mind=slots.map(()=>({})),mail=[],box=slots.map(()=>new Map),stat={found:0,caught:0,slime:0,rounds:slots.map(()=>[]),sent:0};let t=0;const DT=1/30,off=s=>s===drop&&t>30;
 while(g.some((x,s)=>!x.over&&!off(s))){assert(t<len*n+3,'ما خلصت');t+=DT;
  while(mail.length&&mail[0].at<=t){const m=mail.shift();for(const s of slots)if(s!==m.s)box[s].set(m.s,m.d)}
  for(const s of slots){if(off(s))continue;const x=g[s],m=mind[s],p=x.p;
   const peers=[...box[s]].map(([slot,d])=>({slot,...Hide.read(d),off:off(slot)}));let input={x:0,z:0};
   if(!x.over){
    if(x.state===3){if(x.seeking){m.seen??=new Set;if(m.round!==x.round){m.round=x.round;m.seen=new Set}const hot=peers.filter(q=>q.state===0&&!(x.caught>>q.slot&1)&&d(q,p)<6)[0];let at=hot;if(!at){const l=SPOTS.map((q,i)=>i).filter(i=>!m.seen.has(i));if(!l.length)m.seen.clear();l.sort((a,b)=>d(SPOTS[a],p)-d(SPOTS[b],p));m.go=m.go!==undefined&&!m.seen.has(m.go)?m.go:l[Math.floor(r()*Math.min(3,l.length))];at=SPOTS[m.go]}if(at)input=way(p,at,r);if(at&&!hot&&d(at,p)<REACH+.05){m.seen.add(m.go);m.go=undefined}}}
    else if(x.state===0){if(m.r!==x.round){m.r=x.round;m.at=Math.floor(r()*SPOTS.length)}input=way(p,SPOTS[m.at],r);if(d(p,SPOTS[m.at])<REACH+.1&&x.t>2)m.at=Math.floor(r()*SPOTS.length)}
    const k=kid*.9;input.x*=k;input.z*=k
   }
   x.step(DT,input,peers,(k,q)=>{if(k==='round')stat.rounds[s].push([q,+t.toFixed(2)]);if(k==='found')stat.found++;if(k==='caught')stat.caught++;if(k==='slime')stat.slime++});
   if(t-(m.sent||0)>.16){m.sent=t;stat.sent++;const d=x.pack();assert(d.length===7&&d.every(n=>Number.isInteger(n)&&Math.abs(n)<100000));mail.push({at:t+.15,s,d})}
   assert(d(push({...x.p},x.state===1?x.spot:-1),x.p)<.3||x.over,'داخل جدار')
  }}
 return{g,stat,t}}
// يلف حوالين العائق شوي بدل ما يوقف.
function way(p,at,r){const a=Math.atan2(at.x-p.x,at.z-p.z),q=push({x:p.x+Math.sin(a)*1.2,z:p.z+Math.cos(a)*1.2},SPOTS.findIndex(s=>s===at||s.x===at.x)),blocked=Math.hypot(q.x-p.x-Math.sin(a)*1.2,q.z-p.z-Math.cos(a)*1.2)>.25&&d(p,at)>2,b=a+(blocked?1.1:0);return{x:Math.sin(b),z:Math.cos(b)}}
for(const n of [2,3,4]){
 let found=0,hidden=0,early=0,slime=0;const pts=[];for(let i=0;i<12;i++){const {g,stat,t}=match(n,i*31+7);found+=stat.found;hidden+=n*(n-1);slime+=stat.slime;early+=t<45*n-3?1:0;pts.push(...g.map(x=>x.score));
  // كل واحد دار دوره، والجولات تبدا مع بعض عند الكل.
  assert.equal(stat.found,stat.caught,'الاثنين متفقين');assert.equal(new Set(g[0].order).size,n);for(let k=0;k<n;k++){const a=stat.rounds.map(l=>l[k]);assert(a.every(q=>q[0]===k+1));assert(Math.max(...a.map(q=>q[1]))-Math.min(...a.map(q=>q[1]))<.45,'فرق الجولات '+JSON.stringify(a))}}
 pts.sort((a,b)=>a-b);console.log(n,'players: found',found+'/'+hidden,'slimes',slime,'ended early',early+'/12','points',pts[0],pts[pts.length>>1],pts.at(-1));assert(found>hidden*.3&&found<hidden*.97)}
{const {g,t}=match(3,99,{drop:1});assert(t<=45*3+1&&g[0].over&&g[2].over);console.log('One player leaves, the others finish OK')}
{const {t,stat}=match(2,5,{len:7.5});assert(t<16);console.log('Short rounds OK, messages per second',(stat.sent/2/t).toFixed(1))}
console.log('City hide and seek rules OK')
