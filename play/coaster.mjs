// ملاهي السلايم: قواعد قطار الموت بدون رسم. الأرض فيها ١٢ مكان حول المحطة، وكل مكان فيه قطعة، فالسكة دايم مسكّرة وأي ترتيب ينركب.
const TAU=Math.PI*2,PI=Math.PI,clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),soft=t=>{t=clamp(t,0,1);return t*t*(3-2*t)};
// a تلة، b دورة، c لولب، d مطبات، e نفق، f ماي، g نطة، h صاروخ، i عملاق، j قوس قزح. النقطة سكة عادية.
export const KINDS='abcdefghij',SLOTS=12,SIZE=30,BASE=3.2;
export const TRAINS='sdr',CODE=/^[sdr][a-j.]{12}$/,EMPTY='s'+'.'.repeat(SLOTS),isRide=c=>typeof c==='string'&&CODE.test(c);
// كل قروب زباين يفرح يفتح شي يديد: القطع، والأماكن، والقطارات.
export const NEED={c:1,g:2,i:3,j:5},PLACE=[0,4,8],TRAIN=[0,6,10],GIFT=5;
export const openKinds=w=>[...KINDS].filter(k=>w>=(NEED[k]||0));
export const fresh=w=>[...KINDS].filter(k=>NEED[k]===w).concat(PLACE.map((n,i)=>n&&n===w?'p'+i:''),TRAIN.map((n,i)=>n&&n===w?'t'+i:'')).filter(Boolean);
export const PARKS=[
 {id:'candy',e:'🍭',sky:'day',at:a=>{const r=1+.13*Math.sin(2*a+.6)+.05*Math.sin(3*a);return[r*Math.cos(a)*1.08,r*Math.sin(a)]}},
 {id:'desert',e:'🏕️',sky:'sunset',at:a=>{const r=1+.13*Math.cos(3*a);return[r*Math.cos(a),r*Math.sin(a)]}},
 {id:'space',e:'🪐',sky:'galaxy',at:a=>{const r=1+.075*Math.cos(4*a+.4);return[r*Math.cos(a)*1.12,r*Math.sin(a)*.94]}}];
export const ROUND=(SLOTS+1)*SIZE;
// خط الأرض: دايرة ملتوية ما تقطع نفسها، ونقاطها على مسافات متساوية.
const made=[];
export function ground(n){
 if(made[n])return made[n];const {at}=PARKS[n],K=4000,raw=Array.from({length:K+1},(_,i)=>at(i/K*TAU)),len=[0];for(let i=1;i<=K;i++)len[i]=len[i-1]+Math.hypot(raw[i][0]-raw[i-1][0],raw[i][1]-raw[i-1][1]);
 const z=ROUND/len[K],N=ROUND*4,pts=[];for(let i=0,j=0;i<N;i++){const d=i/N*len[K];while(len[j+1]<d)j++;const f=(d-len[j])/(len[j+1]-len[j]);pts.push([0,1].map(q=>(raw[j][q]+(raw[j+1][q]-raw[j][q])*f)*z))}
 const dir=pts.map((_,i)=>{const a=pts[(i+N-2)%N],b=pts[(i+2)%N],x=b[0]-a[0],y=b[1]-a[1],l=Math.hypot(x,y);return[x/l,y/l]}),bend=dir.map((_,i)=>{const a=dir[(i+N-6)%N],b=dir[(i+6)%N];return(a[0]*b[1]-a[1]*b[0])/3});
 return made[n]=s=>{const q=((s%ROUND)+ROUND)%ROUND*4,i=Math.floor(q)%N,f=q-Math.floor(q),j=(i+1)%N,m=(l,k)=>l[i][k]+(l[j][k]-l[i][k])*f;return{x:m(pts,0),z:m(pts,1),dx:m(dir,0),dz:m(dir,1),bend:bend[i]+(bend[j]-bend[i])*f}}
}
// شكل كل قطعة: [قدام، فوق، جنب] واتجاه الراس [قدام، فوق، جنب].
const hump=(t,h)=>h*(1-Math.cos(TAU*t))/2,LOOP=7,SCREW=2.7;
export const SHAPE={
 '.':t=>[t*SIZE,0,0,0,1,0],
 a:t=>[t*SIZE,hump(t,16),0,0,1,0],
 b:t=>{const A=.24,B=.76,M=SIZE/2;if(t<A)return[t/A*M,0,-1.25*soft(t/A),0,1,0];if(t>B)return[M+(t-B)/(1-B)*M,0,1.25*(1-soft((t-B)/(1-B))),0,1,0];const q=(t-A)/(B-A),a=q*TAU;return[M+LOOP*Math.sin(a),LOOP*(1-Math.cos(a)),-1.25+2.5*q,-Math.sin(a),Math.cos(a),0]},
 c:t=>{const q=soft((t-.08)/.84),a=q*TAU;return[t*SIZE,SCREW*(1-Math.cos(a)),SCREW*Math.sin(a),0,Math.cos(a),-Math.sin(a)]},
 d:t=>[t*SIZE,2.1*Math.sin(3*PI*t)**2,0,0,1,0],
 e:t=>[t*SIZE,-.8*Math.sin(PI*t)**2,1.6*Math.sin(TAU*t)*Math.sin(PI*t),0,1,0],
 f:t=>[t*SIZE,t<.5?hump(t*2,3.6):-2.7*Math.sin(PI*(t*2-1))**2,0,0,1,0],
 g:t=>[t*SIZE,hump(t,6.5),0,0,1,0],
 h:t=>[t*SIZE,0,0,0,1,0],
 i:t=>[t*SIZE,2.2*Math.sin(PI*t)**2,-1.8*Math.sin(PI*t)**2,0,1,0],
 j:t=>[t*SIZE,hump(t,10),0,0,1,0]
};
export const GAP=[.4,.6];
// مكان النجوم: ثلاث فوق كل قطعة، بالمكان اللي يخوف.
const STAR={a:.64,b:.5,c:.5,d:.5,e:.5,f:.75,g:.5,h:.55,i:.5,j:.5};
const norm=v=>{const l=Math.hypot(...v)||1;return v.map(x=>x/l)},dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
// نقاط قطعة وحدة بالعالم: مكان واتجاه راس. slot صفر المحطة.
export function points(n,slot,kind,K=48){
 const base=ground(n),f=SHAPE[kind]||SHAPE['.'],still='bc'.includes(kind);
 return Array.from({length:K+1},(_,i)=>{const t=i/K,[a,h,w,uf,uh,uw]=f(t),b=base(slot*SIZE+a),lean=clamp(b.bend*7,-.34,.34)*(still?1-soft(t*6)*soft((1-t)*6):1),sw=uw+lean;return{p:[b.x-b.dz*w,BASE+h,b.z+b.dx*w],u:[b.dx*uf-b.dz*sw,uh,b.dz*uf+b.dx*sw],t}})
}
// السكة كاملة: نقطة كل نص متر، ومعاها الاتجاه والراس والقطعة.
export function track(n,ring){
 const raw=[];for(let j=0;j<=SLOTS;j++){const l=points(n,j,j?ring[j-1]:'.',j&&ring[j-1]!=='.'?160:60);l.pop();raw.push(...l.map(q=>({...q,j})))}
 const M=raw.length,len=[0];for(let i=1;i<=M;i++)len[i]=len[i-1]+Math.hypot(...raw[i%M].p.map((v,k)=>v-raw[i-1].p[k]));
 const L=len[M],N=Math.round(L*2),at=[];for(let i=0,j=0;i<N;i++){const d=i*L/N;while(len[j+1]<d)j++;const f=(d-len[j])/(len[j+1]-len[j]),a=raw[j],b=raw[(j+1)%M];at.push({p:a.p.map((v,k)=>v+(b.p[k]-v)*f),u:a.u.map((v,k)=>v+(b.u[k]-v)*f),j:a.j,t:a.t+((b.j===a.j?b.t:1)-a.t)*f})}
 at.forEach((q,i)=>{q.d=norm(at[(i+1)%N].p.map((v,k)=>v-at[(i+N-1)%N].p[k]))});at.forEach(q=>{const k=dot(q.u,q.d);q.u=norm(q.u.map((v,i)=>v-q.d[i]*k))});
 const where=(j,t)=>{let b=0,g=9;for(let i=0;i<N;i++)if(at[i].j===j&&Math.abs(at[i].t-t)<g){g=Math.abs(at[i].t-t);b=i}return b*L/N};
 return{n,ring,L,N,at,where,place(s){const q=((s%L)+L)%L/L*N,i=Math.floor(q)%N,f=q-Math.floor(q),a=at[i],b=at[(i+1)%N],m=k=>a[k].map((v,z)=>v+(b[k][z]-v)*f);return{p:m('p'),d:norm(m('d')),u:norm(m('u')),j:a.j,t:a.t}}}
}
// الرحلة: وين القطار بكل لحظة. محسوبة قبل، فكل الأجهزة تشوف نفس الشي.
export const TICK=1/30;
export function ride(c){
 const from=c.where(0,.5),S=[0],V=[0];let s=0,v=0;
 for(let i=0;i<30*150&&s<c.L-.02;i++){
  const q=c.at[Math.floor(((from+s)%c.L)/c.L*c.N)%c.N],k=q.j?c.ring[q.j-1]:'.',left=c.L-s;
  v+=(-9.8*.8*q.d[1]+(14-v)*.3)*TICK;
  if(k==='a'&&q.t<.45)v+=(8-v)*Math.min(1,TICK*5);if(k==='h')v+=(31-v)*Math.min(1,TICK*3.2);
  const low=k==='b'?14:k==='g'?13:k==='a'?7:9.5;if(s>14&&v<low)v+=(low-v)*Math.min(1,TICK*9);if(s<14)v=Math.min(v+TICK*3,4+s*.7);
  v=Math.min(v,32,left>.5?Math.sqrt(2*9*left)+.8:1.2);s=Math.min(c.L,s+Math.max(.5,v)*TICK);S.push(s);V.push(v)
 }
 const time=(S.length-1)*TICK,see=(l,t)=>{const q=clamp(t/TICK,0,S.length-1),i=Math.floor(q);return i+1<S.length?l[i]+(l[i+1]-l[i])*(q-i):l[i]};
 const stars=[];for(let j=1;j<=SLOTS;j++){const k=c.ring[j-1];if(!STAR[k])continue;const m=((c.where(j,STAR[k])-from)%c.L+c.L)%c.L;for(const o of [-1.7,0,1.7])stars.push({s:m+o,j})}
 for(const q of stars){let i=0;while(i<S.length-1&&S[i]<q.s)i++;q.at=i*TICK}
 return{from,time,stars,s:t=>from+see(S,t),v:t=>see(V,t)}
}
// الزباين: ثلاث سلايمات، كل واحد يبي قطعة أو ثنتين. القطعة اليديدة أول واحد يطلبها.
export function wishes(w,rand){
 const open=openKinds(w),out=[],pool=[];const next=()=>{if(!pool.length){pool.push(...open);for(let i=pool.length-1;i>0;i--){const j=Math.floor(rand()*(i+1));[pool[i],pool[j]]=[pool[j],pool[i]]}}return pool.pop()};
 const news=open.filter(k=>NEED[k]===w);for(let i=0;i<3;i++){const a=w===0?'abf'[i]:i===0&&news.length?news[0]:next(),two=w>=6||w>=2&&i===2;out.push(two?[a,w>=8&&i===1?a:next()].sort():[a])}return out
}
const count=(l,k)=>[...l].filter(x=>x===k).length;
export const happy=(ring,wish)=>wish.every(k=>count(ring,k)>=count(wish,k));
export const starsOf=(ring,list)=>Math.max(1,list.filter(w=>happy(ring,w)).length);
export const points10=(got,n)=>got*10+n*50;
// مع الربع: كل واحد له أماكن، واللي ما لمسه يبقى من قطار صاحب الغرفة.
export const HANDS=1.6,BUILD=45,READY=2.4;
export const mineAt=(i,k,n)=>i%n===k;
export const pack=q=>[q.skip||0,q.ready?1:0,q.hands|0,q.look|0,...Array.from({length:SLOTS},(_,i)=>'.'+KINDS).map((l,i)=>Math.max(0,l.indexOf(q.ring[i])))];
export function read(d){
 if(!Array.isArray(d)||d.length!==4+SLOTS||!d.every(Number.isInteger))return null;
 return{skip:Math.max(0,d[0]),ready:d[1]===1,hands:Math.max(0,d[2]),place:clamp(Math.floor(d[3]/10),0,2),train:clamp(d[3]%10,0,2),ring:d.slice(4).map(n=>('.'+KINDS)[n]||'.')}
}
// list بترتيب الأماكن، وأولهم قطاره الأساس.
export const together=list=>Array.from({length:SLOTS},(_,i)=>{const k=list[i%list.length]?.ring[i];return k&&k!=='.'?k:list[0]?.ring[i]||'.'}).join('');
