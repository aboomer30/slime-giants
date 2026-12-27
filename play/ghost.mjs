// شبح الجولة: تسجيل خفيف لحركة الطفل، يندز لصاحبه، ويركض جنبه وهو يلعب. قواعد بس، بدون شاشة ولا شبكة.
export const GAMES=['run','track','obby'],MOST=6000,OK=/^[\w.~-]{0,6000}$/;
const A='0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz_-',at=n=>A[Math.max(0,Math.min(63,Math.round(n)))],of=c=>A.indexOf(c),two=n=>{const v=Math.max(0,Math.min(4095,Math.round(n)));return A[v>>6]+A[v&63]},un=(s,i)=>of(s[i])*64+of(s[i+1]);
export const HZ=4;
// ---------- النطة: وين نط بس. السرعة نفسها عند الكل، فالشبح ينط بنفس المكان. ----------
export class Hops{
 constructor(x0=0){this.x0=x0;this.last=x0;this.s=''}
 add(kind,x){const d=(x-this.last)/2;if(this.s.length>MOST-20)return;let n=Math.max(0,Math.round(d));while(n>4095){this.s+='.--';n-=4095;this.last+=8190}this.s+=kind+two(n);this.last+=n*2}
 end(x){const s=this.s;this.add('~',x);const r=this.s;this.s=s;return r}
}
// j نطة، p نطاطة، . مسافة بس، ~ وين وقف.
export function openHops(s,x0=0){const out=[];let x=x0;for(let i=0;i+2<s.length;i+=3){x+=un(s,i+1)*2;if(s[i]!=='.')out.push({k:s[i],x})}return out.length&&out.at(-1).k==='~'?out:null}
export class Hopper{
 // x: مكانه الحين، لأن اللعبة تمشي بالطفل والشبح نفس السرعة.
 constructor(s,x0){this.e=openHops(s,x0)||[{k:'~',x:x0}];this.x=x0;this.i=0;this.y=0;this.v=0;this.jumps=0;this.end=this.e.at(-1).x;this.over=false}
 step(dt,x){
  if(this.over)return;this.x=x;
  while(this.e[this.i]?.x<=this.x){const k=this.e[this.i++].k;if(k==='~'){this.over=true;this.x=this.end;this.y=0;return}if(k==='p'){this.v=-830;this.jumps=1}else{this.v=this.jumps?-560:-640;this.jumps++}}
  this.v+=1750*dt;this.y=Math.min(0,this.y+this.v*dt);if(this.y>=0&&this.v>0){this.v=0;this.jumps=0}
 }
}
// ---------- الحلبة وتحدي القفز: مكانه كل ربع ثانية. ----------
// الحلبة: كم مشى، وعرضه، وارتفاعه.
export class Laps{
 constructor(){this.s='';this.n=0;this.at=0}
 put(t,s,x,y){if(t<this.n/HZ||this.s.length>MOST-6)return;this.n++;const d=Math.max(0,Math.min(63,Math.round((s-this.at)/.2)));this.at+=d*.2;this.s+=A[d]+at((x+7)/.23)+at(y/.12)}
}
export function openLaps(q){const out=[];let s=0;for(let i=0;i+2<q.length;i+=3){s+=of(q[i])*.2;out.push([s,of(q[i+1])*.23-7,of(q[i+2])*.12])}return out}
// القفز: فرق المكان عن اللي قبله، وإذا رجع لنقطة الحفظ مكانه كامل.
const U=.08,FAR=2048;
export class Steps{
 constructor(){this.s='';this.n=0;this.p=null}
 put(t,x,y,z){
  if(t<this.n/HZ||this.s.length>MOST-12)return;this.n++;const v=[x,y,z].map(k=>Math.round(k/U)),d=this.p&&v.map((k,i)=>k-this.p[i]+32);
  this.s+=d&&d.every(k=>k>=0&&k<64)?d.map(k=>A[k]).join(''):'.'+v.map(k=>two(k+FAR)).join('');this.p=v
 }
}
export function openSteps(q){const out=[];let p=[0,0,0];for(let i=0;i<q.length;){if(q[i]==='.'){if(i+6>=q.length)break;p=[1,3,5].map(k=>un(q,i+k)-FAR);i+=7;out.push([...p.map(k=>k*U),1])}else{if(i+2>=q.length)break;p=p.map((k,j)=>k+of(q[i+j])-32);i+=3;out.push([...p.map(k=>k*U),0])}}return out}
// بين كل صورتين حركة ناعمة. القفزة لنقطة الحفظ ما تنمشي بالهوا.
export function between(list,t){const n=list.length;if(!n)return null;const f=Math.max(0,Math.min(n-1,t*HZ)),i=Math.floor(f),a=list[i],b=list[Math.min(n-1,i+1)],k=f-i;return b[3]===1&&i+1<n&&i>0&&Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2])>5?a.slice(0,3):[0,1,2].map(j=>a[j]+(b[j]-a[j])*k)}
// الأسرع رقمه أكبر، عشان كل الألعاب «الأكثر يفوز».
export const TOP=1e5,fast=t=>Math.max(1,TOP-Math.round(t*100)),secs=n=>(TOP-n)/100;
export const won=(mine,his)=>mine>=his;
