// حلبة السباق: شكل الحلبات وقواعد السيارات، بدون رسم. السيارة تمشي على مسار (s بالطول، x بالعرض) عشان الطفل ما يضيع ولا يعكس.
import {FIN} from '../plaza/games.mjs';
const TAU=Math.PI*2,clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export const ROAD=4.4,SIDE=2.2,LAPS=3,PACE=17.5;
export {FIN} from '../plaza/games.mjs';
// كل حلبة: دايرة ملتوية، مرة بالمدينة، ومرة بالبر وفيها جسر، ومرة بالفضاء.
export const CIRCUITS=[
 {id:'city',name:'حلبة المدينة',sky:'day',at:a=>{const r=43.3+7.9*Math.sin(2*a+2.5)+7.6*Math.sin(3*a+4)+2.4*Math.sin(5*a+4.3);return[r*Math.cos(a)*1.15,1.2+1.2*Math.sin(2*a),r*Math.sin(a)*.95]}},
 {id:'desert',name:'حلبة البر',sky:'sunset',at:a=>[56*Math.sin(a),3.1*(1-Math.cos(a)),34*Math.sin(2*a)]},
 {id:'space',name:'حلبة الفضاء',sky:'galaxy',at:a=>{const r=41+9*Math.sin(3*a);return[r*Math.cos(a)*1.12,2+1.6*Math.sin(2*a),r*Math.sin(a)]}},
 // الثلج: يطلع جبل وينزل، وفيه برك ثلج تزحلق.
 {id:'snow',name:'حلبة الثلج',sky:'snow',bag:['star','star','star','pad','pad','goo','ice','ice','ice','ramp'],at:a=>{const r=45+10*Math.sin(2*a+1)+5*Math.sin(4*a+1.5);return[r*Math.cos(a)*1.08,5*(1+Math.sin(a+.4)),r*Math.sin(a)*.98]}},
 // البحر: جسر فوق الموج، والفقاعة تطيّر السيارة.
 {id:'sea',name:'حلبة البحر',sky:'sea',bag:['star','star','star','pad','pad','goo','goo','bubble','bubble','ramp'],at:a=>{const r=46+10*Math.sin(2*a+.6)+4*Math.sin(5*a+2);return[r*Math.cos(a)*1.12,1.9+1.7*Math.sin(4*a),r*Math.sin(a)*.9]}},
 // الحلاو: لفات أكثر، وكرات حلاو تتدحرج بعرض الطريق.
 {id:'candy',name:'حلبة الحلاو',sky:'candy',bag:['star','star','star','pad','pad','goo','roll','roll','roll','ramp'],at:a=>{const r=43+6*Math.sin(5*a)+3*Math.sin(a);return[r*Math.cos(a)*1.05,1.4+1.4*Math.sin(2*a+1),r*Math.sin(a)]}}];
const BAG=['star','star','star','pad','pad','goo','goo','goo','ramp'];
// كرة الحلاو ما توقف: مكانها من وقت السباق، فهو نفسه عند كل الربع.
export const rollX=(q,t)=>q.k==='roll'?q.x*.35+2.9*Math.sin(t*1.35+q.s):q.x;
const made=new Map;
// نقاط على مسافات متساوية، ومع كل نقطة اتجاهها ولفتها.
export function course(n){
 if(made.has(n))return made.get(n);
 const {at}=CIRCUITS[n],K=2400,raw=Array.from({length:K+1},(_,i)=>at(i/K*TAU)),len=[0];for(let i=1;i<=K;i++)len[i]=len[i-1]+Math.hypot(...raw[i].map((v,j)=>v-raw[i-1][j]));
 const L=len[K],N=Math.round(L),pts=[];for(let i=0,j=0;i<N;i++){const d=i*L/N;while(len[j+1]<d)j++;const f=(d-len[j])/(len[j+1]-len[j]);pts.push(raw[j].map((v,q)=>v+(raw[j+1][q]-v)*f))}
 const dir=pts.map((p,i)=>{const a=pts[(i+N-1)%N],b=pts[(i+1)%N],x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2],l=Math.hypot(x,y,z);return[x/l,y/l,z/l]}),ang=dir.map(d=>Math.atan2(d[0],d[2]));
 const turn=ang.map((a,i)=>{let d=ang[(i+2)%N]-ang[(i+N-2)%N];d=Math.atan2(Math.sin(d),Math.cos(d));return d/(4*L/N)});
 const mix=(l,s)=>{const q=((s%L)+L)%L/L*N,i=Math.floor(q)%N,f=q-Math.floor(q),a=l[i],b=l[(i+1)%N];return Array.isArray(a)?a.map((v,j)=>v+(b[j]-v)*f):a+(b-a)*f};
 const c={L,N,pts,dir,turn,bend:s=>mix(turn,s),dirAt:s=>mix(dir,s),
  // مكان بالعالم: يمين السايق هو x الموجب.
  place(s,x=0,y=0){const p=mix(pts,s),d=mix(dir,s),l=Math.hypot(d[0],d[2]);return{x:p[0]-d[2]/l*x,y:p[1]+y,z:p[2]+d[0]/l*x,a:Math.atan2(d[0],d[2]),up:-Math.asin(clamp(d[1],-1,1))}}};
 made.set(n,c);return c
}
// أغراض الطريق: نجوم، دواسات سرعة، برك سلايم، ونطاطات. نفسها عند كل المتسابقين.
export function things(n,rand){
 const {L,bend}=course(n),out=[];let s=30,bag=[];
 while(s<L-16){
  if(!bag.length){bag=[...(CIRCUITS[n].bag||BAG)];for(let i=bag.length-1;i;i--){const j=Math.floor(rand()*(i+1));[bag[i],bag[j]]=[bag[j],bag[i]]}}
  let k=bag.pop();if(k==='ramp'&&Math.abs(bend(s))>.03)k='pad';
  const x=(rand()*2-1)*(ROAD-1.5);
  if(k==='star'){const to=(rand()*2-1)*(ROAD-1.3);for(let i=0;i<4;i++)out.push({k,s:s+i*2.6,x:x+(to-x)*i/3});s+=10.4}
  else if(k==='goo'){out.push({k,s,x});if(rand()<.35)out.push({k,s:s+.6,x:x>0?x-4.4:x+4.4})}
  else out.push({k,s,x:k==='ramp'?x*.6:x});
  s+=9+rand()*6
 }
 return out
}
export class Kart{
 constructor(i,s,x){Object.assign(this,{i,s,x,tx:x,v:0,boost:0,slow:0,slip:0,slide:0,float:0,y:0,vy:0,stars:0,all:0,fin:0,roll:0,skid:0,off:false,took:new Set})}
 get lap(){return this.laps||0}
}
export class Race{
 constructor(n=0,rand=Math.random,{bots=3,skill=.94,laps=LAPS,wait=3.4}={}){
  this.n=n;this.c=course(n);this.rand=rand;this.laps=laps;this.goal=this.c.L*laps;this.items=things(n,rand);this.t=-wait;this.over=false;this.place=0;this.left=0;
  // الطفل يبدأ من ورا على اليسار شوي، والروبوتات قدامه.
  this.me=new Kart(0,0,-1.7);this.bots=Array.from({length:bots},(_,i)=>Object.assign(new Kart(i+1,3.4+i*1.7,[1.7,-1.7,1.7][i%3]),{skill:skill*[1.02,.985,.95][i%3],aim:0,next:0}));
  this.others=[]
 }
 get cars(){return[this.me,...this.bots]}
 steer(x){this.me.tx=clamp(x,-ROAD-SIDE,ROAD+SIDE)}
 rank(){const m=this.me;return this.place||1+[...this.bots,...this.others].filter(b=>b.fin?!m.fin||b.fin<m.fin:b.s>m.s).length}
 drive(k,dt,pace,on){
  const c=this.c,off=Math.abs(k.x)>ROAD,V=PACE*pace*(k.boost>0?1.5:1)*(k.slow>0?.42:1)*(off&&k.y<=0?.66:1);
  k.off=off;k.v+=(V-k.v)*(1-Math.exp(-dt*(V>k.v?2.1:3.4)));k.boost=Math.max(0,k.boost-dt);k.slow=Math.max(0,k.slow-dt);
  const want=clamp((k.tx-k.x)*6.5,-11,11)*Math.min(1,k.v/7),push=k.v*k.v*c.bend(k.s)*.115,old=k.x,hold=k.slip>0&&k.y<=0;if(!hold)k.slide=want;k.slip=Math.max(0,k.slip-dt);k.x=clamp(k.x+(hold?k.slide*.55+want*.22+push*1.5:want+push)*dt,-ROAD-SIDE+.6,ROAD+SIDE-.6);
  k.roll+=((k.x-old)/dt*.05-k.roll)*(1-Math.exp(-dt*9));k.skid=Math.abs(push)>2.6?1:0;
  if(k.y>0||k.vy>0){k.vy-=(k.float>0?5.5:20)*dt;k.float=Math.max(0,k.float-dt);k.y+=k.vy*dt;if(k.y<=0){k.y=k.vy=0;on('land',k)}}
  const s0=k.s;k.s+=k.v*dt;const L=c.L,lap=Math.floor(k.s/L);
  for(let i=0;i<this.items.length;i++){
   const q=this.items[i],a=lap*L+q.s;if(s0-1>a||k.s+1<a)continue;const id=lap*1000+i;if(k.took.has(id)||Math.abs(rollX(q,this.t)-k.x)>(q.k==='star'?1.25:q.k==='goo'?1.35:q.k==='roll'?1.5:1.75)||q.k!=='star'&&k.y>(q.k==='roll'?1.1:.35))continue;k.took.add(id);
   if(q.k==='star'){k.all++;if(++k.stars>=8){k.stars=0;k.boost=Math.max(k.boost,1.9);on('turbo',k,q)}else on('star',k,q)}
   else if(q.k==='pad'){k.boost=Math.max(k.boost,1.15);on('pad',k,q)}
   else if(q.k==='ramp'){k.vy=7.4;k.y=.01;k.boost=Math.max(k.boost,.7);on('ramp',k,q)}
   else if(q.k==='ice'){k.slip=1;on('ice',k,q)}
   else if(q.k==='bubble'){k.vy=4.3;k.y=.01;k.float=1.6;k.boost=Math.max(k.boost,.8);on('bubble',k,q)}
   else if(q.k==='roll'){k.vy=5;k.y=.01;if(k.boost<=0)k.slow=.55;on('roll',k,q)}
   else if(k.boost<=0){k.slow=.85;on('goo',k,q)}
  }
  if(Math.floor(k.s/L)>Math.floor(s0/L)&&k.s<this.goal)on('lap',k);
  if(k.s>=this.goal&&!k.fin){k.fin=this.t;on('done',k)}
 }
 step(dt,on=()=>{}){
  if(this.over)return;const was=Math.ceil(-this.t);this.t+=dt;if(this.t<0){const n=Math.ceil(-this.t);if(n!==was&&n<=3)on('count',n);return}
  if(was>0)on('go');
  this.drive(this.me,dt,1,on);
  for(const b of this.bots){
   if((b.next-=dt)<=0){
    // الروبوت يطالع قدامه: ياخذ النجوم والسرعة، ويبتعد عن البرك إلا مرات.
    b.next=.35+this.rand()*.3;const L=this.c.L,at=b.s%L,q=this.items.find(q=>q.s>at+3&&q.s<at+17);const x=q&&rollX(q,this.t+.5);b.aim=!q?b.aim*.6+(this.rand()-.5)*2.4:['goo','ice','roll'].includes(q.k)?(this.rand()<.22?x:x>0?x-3:x+3):x+(this.rand()-.5)*2.4;b.tx=clamp(b.aim-this.c.bend(b.s+6)*22,-ROAD+.7,ROAD-.7)
   }
   // حبل مطاط: يهدي إذا سبق الطفل واجد، ويلحق إذا تأخر.
   this.drive(b,dt,b.skill*clamp(1+(this.me.s-b.s)*.0042,.84,1.07),b.fin?()=>{}:(k,...a)=>k==='done'&&on(k,...a))
  }
  // ما يدخلون ببعض: اللي ورا يزيح شوي.
  const all=this.cars;for(const a of all)for(const b of all)if(a.i<b.i&&Math.abs(a.s-b.s)<2&&Math.abs(a.x-b.x)<1.5&&a.y<.6&&b.y<.6){const d=(a.x>=b.x?1:-1)*dt*5;a.x+=d;b.x-=d;if(!this.bump||this.t-this.bump>.8){this.bump=this.t;if(!a.i)on('bump',a)}}
  if(this.me.fin&&!this.place){this.place=this.rank();this.left=2.6;on('finish',this.place)}
  if(this.place&&(this.left-=dt)<=0)this.over=true
 }
 // المسافة للربع: أرقام تزيد، واللي يوصل ياخذ زيادة على قد ما بقى من الوقت.
 score(left=0){return this.me.fin?FIN+Math.round(Math.max(0,left)*20):Math.min(FIN-1,Math.max(0,Math.floor(this.me.s)))}
}
export const POINTS=[1000,700,500,400];
export const points=(place,stars)=>(POINTS[place-1]||400)+Math.min(20,stars)*2;
// الكراج: لون، كفرات، وشي فوق السيارة. الأول مجاني.
export const PAINTS=[['#ff5d73',0],['#3fa9ff',0],['#ffd23f',0],['#5ef0bf',80],['#ff8cc6',80],['#9b6bff',120],['#ff8a2a',120],['#24103c',200],['#ffffff',200],['rainbow',500],['gold',800]];
export const WHEELS=[['plain',0],['star',100],['flower',150],['neon',300]];
export const TOPS=[['',0],['flag',60],['jar',120],['ears',150],['fish',200],['crown',400],['rocket',700],['cup',-1]];
// الكاس فوق السيارة ما ينشرى: يجي هدية للي ياخذ 🥇 بكل الحلبات.
export const allGold=m=>CIRCUITS.every((_,i)=>m?.[i]===1);
export const GARAGE={c:PAINTS,w:WHEELS,t:TOPS};
export const packCar=g=>(g?.c|0)*100+(g?.w|0)*10+(g?.t|0);
export const openCar=n=>({c:clamp(Math.floor(n/100)|0,0,PAINTS.length-1),w:clamp(Math.floor(n/10)%10|0,0,WHEELS.length-1),t:clamp(n%10|0,0,TOPS.length-1)});
