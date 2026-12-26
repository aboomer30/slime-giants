// قواعد كورة السلايم: توزيع الفرق، القول، طفل صغير يقدر يفوز، والربع كلهم يشوفون نفس النتيجة مع تأخير. node tests/ball.mjs
import assert from 'node:assert/strict';import * as B from '../play/ball.mjs';import {TIMED,MOVES,NEWER} from '../plaza/games.mjs';
const seeded=s=>()=>{s=(s+0x6d2b79f5)>>>0;let t=Math.imul(s^s>>>15,s|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296},rand=s=>n=>seeded((s*1009+Math.imul(n,7919))>>>0);
assert.deepEqual([TIMED.ball,MOVES.ball,NEWER.ball],[90,16,'bal']);
// فريقين دايمًا ٢ ضد ٢، والحارس بوت بس، والربع ينخلطون كل جولة.
for(const order of [[0],[0,1],[0,2,3],[0,1,2,3]]){const mix=new Set;for(let s=0;s<40;s++){const l=B.seats(order,seeded(s+1));assert.equal(l.length,4);for(const t of [0,1]){const q=l.filter(x=>x.team===t);assert.equal(q.length,2);assert(q.some(x=>!x.keeper)&&q.filter(x=>x.keeper).every(x=>!x.human))}assert.equal(l.filter(x=>x.human).length,order.length);if(order.length===2)assert.notEqual(l.find(x=>x.slot===0).team,l.find(x=>x.slot===1).team);mix.add(l.filter(x=>x.human).map(x=>x.slot+':'+x.team).join())}assert(mix.size>=Math.min(2,order.length),order.join())}
// طفل يلعب بروحه: يلحق الكورة، ويشوت صوب القول مرة كل شوي. صغير: يتأخر ويمشي أبطأ.
function kid(g,o){o.t=(o.t||0)-1/60;if(o.t<=0){o.t=o.late;const b=g.b,p=g.p,s=g.team?-1:1;if(g.h===p.i){const dx=-p.x*.5,dz=B.goalZ(g.team)-p.z,l=Math.hypot(dx,dz)||1;o.x=dx/l*o.pace;o.z=dz/l*o.pace;o.kick=Math.abs(dz)<o.far}else if(g.h>=0&&g.all[g.h].team===g.team){o.x=0;o.z=-s*.6;o.kick=false}else{const dx=b.x-p.x,dz=b.z-p.z,l=Math.hypot(dx,dz)||1;o.x=dx/l*o.pace;o.z=dz/l*o.pace;o.kick=false}}const k=o.kick;o.kick=false;return{x:o.x||0,z:o.z||0,kick:k}}
const small={late:.42,pace:.8,far:6},good={late:.14,pace:1,far:8.5};
function match(seed,wins,o,lost=0){const g=new B.Ball(rand(seed),[0],0,{solo:true,skill:B.skillOf(wins,lost)}),me={...o},ev={};let n=0;while(!g.over&&n++<7000){g.step(1/60,kid(g,me),[],k=>ev[k]=(ev[k]||0)+1);const b=g.b;assert([b.x,b.y,b.z,g.p.x,g.p.z].every(Number.isFinite)&&Math.abs(b.x)<=B.W&&Math.abs(b.z)<=B.L+1.01&&b.y<9)}assert(g.over);return{s:g.team?[g.score[1],g.score[0]]:g.score,ev}}
const rate=(wins,o,N=24)=>{let w=0,d=0,mine=0,all=0;for(let s=1;s<=N;s++){const {s:[a,b],ev}=match(s*31+wins,wins,o);w+=a>b;d+=a===b;mine+=a;all+=a+b;assert.equal(ev.end,1);assert.equal(ev.goal||0,a+b)}return{win:w/N,draw:d/N,mine:mine/N,all:all/N}};
const T={};for(const [n,o] of Object.entries({small,good}))for(const w of [0,3,6,9])T[n+w]=rate(w,o);console.log(Object.entries(T).map(([k,v])=>`${k}: win ${v.win.toFixed(2)} draw ${v.draw.toFixed(2)} mine ${v.mine.toFixed(1)} all ${v.all.toFixed(1)}`).join('\n'));
assert(T.small0.win>=.6,'أول فريق سهل');assert(T.small9.win<T.small0.win,'يصعب');assert(T.good9.win>=.6,'الشاطر يفوز على الأخير');assert(T.small0.mine>=1.2);
// الصغير يخلص الكاس كله: كل خسارة تسهّل نفس الفريق.
{let most=0,sum=0;for(let run=0;run<4;run++)for(let w=0;w<10;w++){let lost=0;for(;;lost++){assert(lost<12,'عالق عند '+w);const {s:[a,b]}=match(run*977+w*41+lost*7+3,w,small,lost);if(a>b)break}most=Math.max(most,lost);sum+=lost}console.log('small child: cup of 10 done, extra tries per team',(sum/40).toFixed(1),'most',most)}
// ثلاث وأربع أجهزة مع تأخير ٦٠–٢٥٠ مللي: نفس القول عند الكل، والكورة ما تنسخ.
for(const n of [2,3,4])for(let seed=1;seed<=6;seed++){
 const order=[0,1,2,3].slice(0,n),gs=order.map(m=>new B.Ball(rand(seed*13+n),order,m,{len:60})),wire=[],box=order.map(()=>({})),noise=seeded(seed+n),me=order.map(()=>({...(noise()>.5?small:good)}));let gone=-1,far=0,ticks=0,goals=order.map(()=>0);
 for(let f=0;f<60*60;f++){
  const t=f/60;if(n>2&&seed%3===0&&f===1800)gone=n-1;
  while(wire.length&&wire[0].at<=t){const m=wire.shift();box[m.to][m.from]={slot:m.from,off:false,d:Object.assign(B.Ball.read(m.d),{raw:m.d})}}
  gs.forEach((g,i)=>{if(i===gone)return;g.t=t;const peers=order.filter(j=>j!==i).map(j=>box[i][j]?{...box[i][j],off:j===gone,seen:g['s'+j]}:{slot:j,off:j===gone});g.step(1/60,kid(g,me[i]),peers,k=>{if(k==='goal')goals[i]++});for(const q of peers)if(q.d)g['s'+q.slot]=q.d.raw;
   if(f%10===i)for(const j of order)if(j!==i){const d=g.pack();assert(d.length<=MOVES.ball&&d.every(v=>Number.isInteger(v)&&Math.abs(v)<1e5),JSON.stringify(d));wire.push({at:t+.06+noise()*.19,to:j,from:i,d});wire.sort((a,b)=>a.at-b.at)}});
  const on=gs.filter((_,i)=>i!==gone);ticks++;if(on.some(g=>Math.hypot(g.b.x-on[0].b.x,g.b.z-on[0].b.z)>6)&&on.every(g=>!g.cheer))far++
 }
 const on=gs.filter((_,i)=>i!==gone);assert(on.every(g=>g.over));assert(on.every(g=>g.score.join()===on[0].score.join()),`${n}/${seed} ${on.map(g=>g.score.join('-'))}`);assert(on.every(g=>g.total>0),'ما فيه أقوال');assert(far/ticks<.13,`الكورة بمكانين ${far/ticks}`)
}
console.log('ball: teams, goals, cup of ten rivals, same score on every device with delay OK')
