// Solo challenge games. Loaded only when a player opens one. No network, no storage.
// Rules are plain classes so tests/arcade.mjs can play thousands of rounds without a screen.
import {TIMED,GIANT} from '../plaza/games.mjs';
export const seeded=seed=>{let a=seed>>>0;return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),TAU=Math.PI*2;
// Score needed for one, two and three stars. Tuned with tests/arcade.mjs.
export const STARS={blocks:[120,400,1000],merge:[500,1500,3000],run:[250,700,1500],stack:[8,18,32],math:[70,140,220],car:[150,450,850]};
export const starsFor=(id,score)=>STARS[id].filter(n=>score>=n).length;

/* ---------- مكعبات السلايم ---------- */
const parse=s=>s.split('/').flatMap((r,y)=>[...r].flatMap((c,x)=>c==='#'?[[x,y]]:[]));
export const SHAPES=['#','##','#/#','###','#/#/#','####','#/#/#/#','#####','#/#/#/#/#','##/##','###/###/###','###/###','##/##/##',
 '#./##','.#/##','##/#.','##/.#','#../#../###','..#/..#/###','###/#../#..','###/..#/..#','##./.##','.##/##.','###/.#.','.#./###','#./#./##','.#/.#/##'].map(parse);
const EASY=[0,1,2,3,4,9,13,14,15,16];
const spot=(g,s,x,y)=>s.every(([a,b])=>x+a<8&&y+b<8&&!g[(y+b)*8+x+a]);
function linesOf(g){
 const rows=[],cols=[];
 for(let i=0;i<8;i++){
  let r=true,c=true;for(let j=0;j<8;j++){if(!g[i*8+j])r=false;if(!g[j*8+i])c=false}
  if(r)rows.push(i);if(c)cols.push(i)
 }
 return {rows,cols}
}
function wipe(g,{rows,cols}){for(const r of rows)for(let j=0;j<8;j++)g[r*8+j]=0;for(const c of cols)for(let j=0;j<8;j++)g[j*8+c]=0}
export class Blocks{
 constructor(rand=Math.random){this.rand=rand;this.g=Array(64).fill(0);this.score=0;this.combo=0;this.over=false;this.deal()}
 fits(s,x,y){return x>=0&&y>=0&&spot(this.g,s,x,y)}
 any(s){for(let y=0;y<8;y++)for(let x=0;x<8;x++)if(spot(this.g,s,x,y))return true;return false}
 // Every new hand of three can be placed in some order, so a loss comes from the player's choices.
 playable(shapes){
  let left=900;
  const go=(g,rest)=>{
   if(!rest.length)return true;
   for(let i=0;i<rest.length;i++)for(let y=0;y<8;y++)for(let x=0;x<8;x++){
    if(!spot(g,rest[i],x,y))continue;
    if(--left<0)return false;
    const n=g.slice();for(const [a,b] of rest[i])n[(y+b)*8+x+a]=1;
    wipe(n,linesOf(n));if(go(n,rest.filter((_,k)=>k!==i)))return true
   }
   return false
  };
  return go(this.g,shapes)
 }
 deal(){
  const full=this.g.filter(Boolean).length/64,pick=()=>{
   const ease=this.rand()<.25+full*.6;return ease?EASY[Math.floor(this.rand()*EASY.length)]:Math.floor(this.rand()*SHAPES.length)
  };
  let ids=[0,0,0];
  for(let n=0;n<30;n++){const t=[pick(),pick(),pick()];if(this.playable(t.map(i=>SHAPES[i]))){ids=t;break}}
  this.tray=ids.map(i=>({s:SHAPES[i],c:1+Math.floor(this.rand()*6)}))
 }
 place(i,x,y){
  const p=this.tray[i];if(this.over||!p||!this.fits(p.s,x,y))return null;
  for(const [a,b] of p.s)this.g[(y+b)*8+x+a]=p.c;
  const hit=linesOf(this.g),n=hit.rows.length+hit.cols.length,before=this.g.slice();
  let gain=p.s.length;
  if(n){this.combo++;gain+=10*n*(n+1)/2+(this.combo-1)*10;wipe(this.g,hit);if(!this.g.some(Boolean))gain+=80}else this.combo=0;
  this.score+=gain;this.tray[i]=null;
  if(this.tray.every(t=>!t))this.deal();
  this.over=!this.tray.some(t=>t&&this.any(t.s));
  return {gain,lines:n,hit,before,clean:n>0&&!this.g.some(Boolean)}
 }
}

/* ---------- دمج السلايم ---------- */
export const RADII=[13,18,24,31,38,46,55,65,76,88,102];
export class Merge{
 constructor(rand=Math.random){this.rand=rand;this.b=[];this.score=0;this.over=false;this.warn=0;this.top=0;this.wait=0;this.next=this.roll();this.hold=this.roll()}
 roll(){return Math.floor(this.rand()*Math.min(5,3+Math.floor((this.top||0)/2)))}
 drop(x){
  if(this.over||this.wait>0)return false;
  const k=this.hold,r=RADII[k];x=clamp(x,16+r,344-r);
  this.b.push({x,y:74,px:x,py:74,r,k,age:0});this.hold=this.next;this.next=this.roll();this.wait=.42;return true
 }
 step(dt,joined=()=>{}){
  if(this.over)return;
  this.wait-=dt;const h=dt/3;
  for(let n=0;n<3;n++)this.sub(h,joined);
  let high=false;
  for(const q of this.b){q.age+=dt;if(q.age>1.2&&q.y-q.r<104)high=true}
  this.warn=high?this.warn+dt:Math.max(0,this.warn-dt*2);
  if(this.warn>2.2)this.over=true
 }
 sub(h,joined){
  const B=this.b;
  for(const q of B){
   const vx=clamp((q.x-q.px)*.992,-6,6),vy=clamp((q.y-q.py)*.996,-7,7);
   q.px=q.x;q.py=q.y;q.x+=vx;q.y+=vy+1500*h*h
  }
  for(let it=0;it<5;it++){
   for(let i=0;i<B.length;i++)for(let j=i+1;j<B.length;j++){
    const a=B[i],c=B[j];if(a.dead||c.dead)continue;
    let dx=c.x-a.x,dy=c.y-a.y,s=a.r+c.r,d2=dx*dx+dy*dy;if(d2>=s*s)continue;
    if(a.k===c.k){a.dead=c.dead=true;(this.made??=[]).push([a,c]);continue}
    let d=Math.sqrt(d2);if(d<.01){dx=.01;d=.01}
    const push=(s-d)/d,ma=a.r*a.r,mc=c.r*c.r,fa=mc/(ma+mc),fc=1-fa;
    a.x-=dx*push*fa;a.y-=dy*push*fa;c.x+=dx*push*fc;c.y+=dy*push*fc;
    // Remove most of the speed that the correction would add, so piles settle.
    a.px-=dx*push*fa*.82;a.py-=dy*push*fa*.82;c.px+=dx*push*fc*.82;c.py+=dy*push*fc*.82
   }
   for(const q of B){
    if(q.x<16+q.r){q.x=16+q.r;q.px=q.x+(q.px-q.x)*.4}if(q.x>344-q.r){q.x=344-q.r;q.px=q.x+(q.px-q.x)*.4}
    if(q.y>526-q.r){q.y=526-q.r;q.py=q.y;q.px+=(q.x-q.px)*.12}
   }
  }
  if(!this.made)return;
  this.b=B.filter(q=>!q.dead);
  for(const [a,c] of this.made){
   const k=a.k+1,x=(a.x+c.x)/2,y=(a.y+c.y)/2,gain=k>10?200:k*(k+1)/2*2;
   this.score+=gain;
   if(k<=10){this.top=Math.max(this.top,k);const r=RADII[k],nx=clamp(x,16+r,344-r),ny=Math.min(y,526-r);this.b.push({x:nx,y:ny,px:nx,py:ny,r,k,age:0,pop:1})}
   joined({k,x,y,gain})
  }
  this.made=null
 }
}

/* ---------- نطّة السلايم ---------- */
export class Runner{
 constructor(rand=Math.random){this.rand=rand;this.x=0;this.y=0;this.v=0;this.jumps=0;this.hearts=3;this.safe=0;this.stars=0;this.shield=false;this.items=[];this.far=480;this.over=false;this.ground=true}
 get speed(){return Math.min(430,185+this.x*.012)}
 get score(){return Math.floor(this.x/20)+this.stars*5}
 jump(){if(this.over||this.jumps>1)return false;this.v=this.jumps?-560:-640;this.jumps++;this.ground=false;return true}
 plan(){
  while(this.far<this.x+900){
   const s=this.speed,r=this.rand(),hard=clamp(this.x/14000,0,1);
   const gap=s*(1.15-.28*hard)+this.rand()*s*.8;
   const kind=r<.34?'puddle':r<.64?'box':r<.82+hard*.04?'tall':'bee';
   const w={puddle:46,box:34,tall:30,bee:34}[kind],h={puddle:10,box:34,tall:62,bee:26}[kind],up=kind==='bee'?96:0;
   this.items.push({t:kind,x:this.far,w,h,up});
   const arc=this.rand();
   if(kind==='bee')for(let i=0;i<4;i++)this.items.push({t:'star',x:this.far-40+i*30,w:20,h:20,up:14});
   else if(arc<.62)for(let i=0;i<5;i++)this.items.push({t:'star',x:this.far-58+i*30,w:20,h:20,up:78+34*Math.sin(i/4*Math.PI)});
   if(!this.shield&&this.rand()<.07)this.items.push({t:'shield',x:this.far+gap*.5,w:26,h:26,up:62});
   if(this.rand()<.05)this.items.push({t:'gem',x:this.far+gap*.55,w:24,h:24,up:128});
   this.far+=gap+w
  }
 }
 step(dt,on=()=>{}){
  if(this.over)return;
  this.plan();this.x+=this.speed*dt;this.safe-=dt;
  this.v+=1750*dt;this.y=Math.min(0,this.y+this.v*dt);
  if(this.y>=0&&this.v>0){this.v=0;this.jumps=0;this.ground=true}
  // Slightly generous hit box: 24 wide and 40 tall.
  const L=this.x-12,R=this.x+12,feet=-this.y,head=feet+40;
  for(const q of this.items){
   if(q.off||q.x>R||q.x+q.w<L||q.up>head||q.up+q.h<feet)continue;
   if(q.t==='star'){q.off=true;this.stars++;on('star',q);continue}
   if(q.t==='gem'){q.off=true;this.stars+=6;on('gem',q);continue}
   if(q.t==='shield'){q.off=true;this.shield=true;on('shield',q);continue}
   if(this.safe>0)continue;
   q.off=q.t==='bee';this.safe=1.3;
   if(this.shield){this.shield=false;on('block',q);continue}
   this.hearts--;on('hit',q);if(!this.hearts)this.over=true
  }
  if(this.items.length>60)this.items=this.items.filter(q=>q.x>this.x-260)
 }
}

/* ---------- برج الكيك ---------- */
export class Stack{
 constructor(){this.layers=[{x:180,w:190}];this.score=0;this.perfect=0;this.over=false;this.spawn()}
 spawn(){const n=this.layers.length;this.m={w:this.layers[n-1].w,dir:n%2?1:-1,x:n%2?-10:370};this.speed=Math.min(400,150+n*6.5)}
 step(dt){if(this.over)return;const m=this.m;m.x+=m.dir*this.speed*dt;if(m.x>360-m.w/2+30)m.dir=-1;if(m.x<m.w/2-30)m.dir=1}
 drop(){
  if(this.over)return null;
  const top=this.layers.at(-1),m=this.m,off=m.x-top.x;
  if(Math.abs(off)>=m.w){this.over=true;return {miss:true,x:m.x,w:m.w}}
  if(Math.abs(off)<=5){
   this.perfect++;const w=this.perfect>=3?Math.min(190,top.w+10):top.w;
   this.layers.push({x:top.x,w});this.score+=2;this.spawn();return {perfect:this.perfect}
  }
  this.perfect=0;const w=m.w-Math.abs(off),x=top.x+off/2;
  if(w<6){this.over=true;return {miss:true,x:m.x,w:m.w}}
  this.layers.push({x,w});this.score++;this.spawn();
  return {cut:{x:off>0?x+w/2+Math.abs(off)/2:x-w/2-Math.abs(off)/2,w:Math.abs(off)}}
 }
}

/* ---------- اغلبوا العملاق ---------- */
// كلهم فريق واحد. الرمي بروحه، واللاعب يتحرك تحت العملاق ويبتعد عن الدواير الحمرا. ما فيه خسارة قلوب: اللي ينضرب يعلق شوي بس.
export class Boss{
 constructor(rand=Math.random,W=360,H=520){Object.assign(this,{rand,W,floor:H-34,px:W/2,to:W/2,gx:W/2,gy:H>450?150:112,t:0,ph:0,wx:0,a:rand()*TAU,b:rand()*TAU,score:0,shots:[],goo:[],gift:null,gifts:6,stun:0,safe:0,power:0,fire:.2,next:2.6,rage:false})}
 aim(x){this.to=clamp(x,22,this.W-22)}
 boost(s=4.5){this.power=Math.max(this.power,s)}
 step(dt,on=()=>{}){
  const q=this.rage?1.4:1,room=Math.min(135,this.W/2-84),{floor}=this;this.t+=dt;this.ph+=dt*q;
  this.gx=this.W/2+room*(.74*Math.sin(this.ph*.75+this.a)+.26*Math.sin(this.ph*1.7+this.b));this.wx=30*Math.sin(this.ph*1.15+this.b);
  this.stun=Math.max(0,this.stun-dt);this.safe=Math.max(0,this.safe-dt);this.power=Math.max(0,this.power-dt);
  if(!this.stun){
   const m=this.W*1.8*dt;this.px+=clamp(this.to-this.px,-m,m);
   if((this.fire-=dt)<=0){this.fire=.3;for(const k of this.power?[-1,0,1]:[0])this.shots.push({x:this.px+k*15,y:floor-62,v:k*30})}
  }
  for(const s of this.shots){
   s.y-=620*dt;s.x+=s.v*dt;if(s.y>this.gy+44||s.off)continue;s.off=true;const d=s.x-this.gx;
   if(Math.abs(d)<68){const weak=Math.abs(d-this.wx)<25;this.score+=weak?20:10;on(weak?'weak':'hit',s)}else s.miss=true
  }
  this.shots=this.shots.filter(s=>!s.off);
  if((this.next-=dt*q)<=0){
   this.next=2+this.rand()*.9;const n=this.rand()<(this.rage?.6:.28)?3:1,at=[this.px+(this.rand()-.5)*30,this.px-86-this.rand()*20,this.px+86+this.rand()*20];
   for(let i=0;i<n;i++)if(at[i]>12&&at[i]<this.W-12)this.goo.push({x:at[i],t:0});on('warn')
  }
  for(const g of this.goo){
   const was=g.t;g.t+=dt;if(was<1.15&&g.t>=1.15){on('land',g);if(Math.abs(g.x-this.px)<33&&!this.safe){this.stun=1.1;this.safe=2.6;on('hurt',g)}}
  }
  this.goo=this.goo.filter(g=>g.t<1.6);
  if(this.gift){const g=this.gift;g.y+=95*dt;if(g.y>floor-66&&Math.abs(g.x-this.px)<36){this.gift=null;this.boost();on('gift',g)}else if(g.y>floor+10)this.gift=null}
  else if((this.gifts-=dt)<=0){this.gifts=9+this.rand()*4;this.gift={x:36+this.rand()*(this.W-72),y:this.gy+30}}
 }
}

/* ---------- سيارة التوصيل ---------- */
// مدينة مربعات ثابتة عشان الطفل يحفظها. h بيت، p حديقة، t بحيرة، s المحل. ترتيب الطلبات من رقم الجولة، فالسباق عادل للكل.
export const TOWN={N:5,P:220,R:48,map:['hhphh','hthhp','phshh','hhhth','hphhp']};
export const HOMES=TOWN.map.flatMap((r,j)=>[...r].flatMap((c,i)=>c==='h'?[[i,j]]:[]));
// سيارات الشارع تلف حول مربعات معروفة. مكانها من الوقت بس، فهو نفسه عند كل اللاعبين.
export const LOOPS=[[1,0,0],[3,1,350],[0,3,180],[2,3,520],[4,2,90]];
export function traffic([i,j,o],t){
 const {P}=TOWN,L=P-46,d=(o+t*64)%(L*4),k=Math.floor(d/L),f=d-k*L,x=i*P+23,y=j*P+23;
 return k===0?{x:x+f,y,a:0}:k===1?{x:x+L,y:y+f,a:Math.PI/2}:k===2?{x:x+L-f,y:y+L,a:Math.PI}:{x,y:y+L-f,a:-Math.PI/2}
}
export class Car{
 constructor(rand=Math.random){
  const {P}=TOWN;Object.assign(this,{rand,t:0,x:2.5*P,y:3*P,vx:0,vy:0,a:-Math.PI/2,want:null,score:0,n:0,spin:0,safe:0,fast:0,hit:0,goal:[2,2]});
  // النجوم والسلايم المسكوب والسهم السريع: أماكنها من رقم الجولة.
  this.stars=[];this.goo=[];this.zips=[];const r=seeded(Math.floor(rand()*1e9)),N=TOWN.N;
  for(let j=0;j<=N;j++)for(let i=0;i<N;i++)for(const up of [0,1]){const q=r(),at=k=>up?{x:j*P,y:(i+k)*P}:{x:(i+k)*P,y:j*P};if(q<.4)for(const k of [.36,.5,.64])this.stars.push({...at(k),off:0});else if(q<.52)this.goo.push({...at(.5),off:0});else if(q<.62)this.zips.push({...at(.5),off:0,up})}
  // مكان البداية نظيف، عشان ما تلف السيارة من أول ثانية.
  this.goo=this.goo.filter(q=>Math.hypot(q.x-this.x,q.y-this.y)>P/2);this.next()
 }
 // البيت الجاي مو لاصق باللي قبله ولا بآخر المدينة.
 next(){const [a,b]=this.goal,near=HOMES.filter(([i,j])=>{const d=Math.abs(i-a)+Math.abs(j-b);return d>1&&d<4});this.goal=near[Math.floor(this.rand()*near.length)];this.born=this.t;this.par=this.dist()/150+1.5}
 get spot(){const {P}=TOWN;return{x:(this.goal[0]+.5)*P,y:(this.goal[1]+1)*P}}
 // أقصر طريق على الشوارع: النقط اللي تنرسم للطفل.
 route(){
  const {N,P}=TOWN,g=this.spot,ty=this.goal[1]+1,cx=this.x/P,cy=this.y/P,rx=clamp(Math.round(cx),0,N),ry=clamp(Math.round(cy),0,N),me=[this.x,this.y],end=[g.x,g.y],flat=Math.abs(cy-ry)<=Math.abs(cx-rx);
  if(Math.abs(cy-ty)*P<TOWN.R&&Math.abs(this.x-g.x)<P/2)return[me,end];
  const k=clamp(Math.floor(flat?cx:cy),0,N-1),from=flat?[[k,ry],[k+1,ry]]:[[rx,k],[rx,k+1]];let best=null;
  for(const a of from)for(const b of [[this.goal[0],ty],[this.goal[0]+1,ty]]){const c=Math.abs(a[0]*P-this.x)+Math.abs(a[1]*P-this.y)+(Math.abs(a[0]-b[0])+Math.abs(a[1]-b[1]))*P;if(!best||c<best.c-1)best={c,a,b}}
  const {a,b}=best,turn=flat?[b[0],a[1]]:[a[0],b[1]],out=[me];for(const q of [a,turn,b])out.push([q[0]*P,q[1]*P]);out.push(end);
  return out.filter((q,i)=>!i||Math.hypot(q[0]-out[i-1][0],q[1]-out[i-1][1])>6)
 }
 dist(){const r=this.route();let d=0;for(let i=1;i<r.length;i++)d+=Math.hypot(r[i][0]-r[i-1][0],r[i][1]-r[i-1][1]);return d}
 aim(x,y,k=1){const d=Math.hypot(x,y);this.want=d<.01?null:{x:x/d*k,y:y/d*k}}
 step(dt,on=()=>{}){
  const {N,P,R}=TOWN,r=16;this.t+=dt;for(const k of ['spin','safe','fast','hit'])this[k]=Math.max(0,this[k]-dt);
  const top=this.fast?290:185,w=this.spin?null:this.want,k=1-Math.exp(-dt*(this.spin?1.5:w?6:4));this.vx+=((w?w.x*top:0)-this.vx)*k;this.vy+=((w?w.y*top:0)-this.vy)*k;
  this.x+=this.vx*dt;this.y+=this.vy*dt;
  // حدود المدينة والأرصفة: السيارة تنزلق على الرصيف وما تعلق.
  const lim=N*P+R-r;if(this.x<r-R||this.x>lim){this.x=clamp(this.x,r-R,lim);this.vx=0}if(this.y<r-R||this.y>lim){this.y=clamp(this.y,r-R,lim);this.vy=0}
  const i=Math.floor(this.x/P),j=Math.floor(this.y/P);
  if(i>=0&&j>=0&&i<N&&j<N){
   const e=22,lx=this.x-i*P,ly=this.y-j*P,qx=clamp(lx,R+e,P-R-e),qy=clamp(ly,R+e,P-R-e);let nx=lx-qx,ny=ly-qy,d=Math.hypot(nx,ny);
   if(d<e+r){
    if(d<.01){nx=lx<P/2?-1:1;ny=0;d=1}nx/=d;ny/=d;this.x=i*P+qx+nx*(e+r);this.y=j*P+qy+ny*(e+r);
    const v=this.vx*nx+this.vy*ny;if(v<0){this.vx-=nx*v;this.vy-=ny*v;if(v<-120&&!this.hit){this.hit=.5;on('thud',this)}}
   }
  }
  if(Math.hypot(this.vx,this.vy)>18&&!this.spin){let q=Math.atan2(this.vy,this.vx)-this.a;q=Math.atan2(Math.sin(q),Math.cos(q));this.a+=q*(1-Math.exp(-dt*11))}
  if(this.spin)this.a+=dt*11;
  const near=(q,z)=>Math.hypot(q.x-this.x,q.y-this.y)<z;
  for(const q of this.stars)if(this.t>=q.off&&near(q,28)){q.off=this.t+14;this.score+=5;on('star',q)}
  for(const q of this.zips)if(this.t>=q.off&&near(q,32)){q.off=this.t+8;this.fast=2.6;on('zip',q)}
  for(const q of this.goo)if(this.t>=q.off&&!this.safe&&near(q,26)){q.off=this.t+6;this.spin=.8;this.safe=2.5;on('goo',q)}
  for(const l of LOOPS){const q=traffic(l,this.t);if(near(q,31)&&!this.hit){const d=Math.hypot(this.x-q.x,this.y-q.y)||1;this.vx=(this.x-q.x)/d*210;this.vy=(this.y-q.y)/d*210;this.hit=.7;on('beep',q)}}
  const g=this.spot;
  if(near(g,44)){const fast=Math.round(6*clamp(2-(this.t-this.born)/this.par,0,1))*5,gain=50+fast;this.score+=gain;this.n++;const goal=this.goal;this.next();on('give',{...g,gain,goal,quick:fast>=20})}
 }
}

/* ---------- رتّب الألوان ---------- */
export const CAP=4;
const topRun=t=>{let n=0;for(let i=t.length-1;i>=0&&t[i]===t[t.length-1];i--)n++;return n};
export const canPour=(a,b)=>a!==b&&a.length>0&&b.length<CAP&&(!b.length||b[b.length-1]===a[a.length-1]);
export function pour(tubes,i,j){
 const a=tubes[i],b=tubes[j];if(i===j||!canPour(a,b))return 0;
 const n=Math.min(topRun(a),CAP-b.length);for(let k=0;k<n;k++)b.push(a.pop());return n
}
const sorted=t=>!t.length||t.length===CAP&&t.every(c=>c===t[0]);
export const solvedSort=tubes=>tubes.every(sorted);
export function solveSort(tubes,limit=9000){
 const seen=new Set();let left=limit;
 const go=(state,path)=>{
  if(solvedSort(state))return path;
  if(--left<0)return null;
  const key=state.map(t=>t.join('')).sort().join('|');if(seen.has(key))return null;seen.add(key);
  const moves=[];let emptied=false;
  for(let j=0;j<state.length;j++){
   if(!state[j].length){if(emptied)continue;emptied=true}
   for(let i=0;i<state.length;i++){
    if(!canPour(state[i],state[j])||sorted(state[i]))continue;
    const run=topRun(state[i]);if(!state[j].length&&run===state[i].length)continue;
    moves.push([i,j,(state[j].length?10:0)+(run===state[i].length?5:0)+run])
   }
  }
  moves.sort((a,b)=>b[2]-a[2]);
  for(const [i,j] of moves){const n=state.map(t=>t.slice());pour(n,i,j);const r=go(n,[...path,[i,j]]);if(r)return r}
  return null
 };
 return go(tubes.map(t=>t.slice()),[])
}
export function makeSort(level){
 const n=level<3?3:Math.min(9,3+Math.floor(level/3));
 for(let turn=0;turn<60;turn++){
  const rand=seeded(level*7919+turn*104729+17),all=Array.from({length:n*CAP},(_,i)=>i%n);
  for(let i=all.length-1;i>0;i--){const j=Math.floor(rand()*(i+1));[all[i],all[j]]=[all[j],all[i]]}
  const tubes=Array.from({length:n},(_,i)=>all.slice(i*CAP,i*CAP+CAP));tubes.push([],[]);
  if(tubes.some(t=>t.length&&sorted(t)))continue;
  const way=solveSort(tubes);if(way)return {tubes,n,par:way.length}
 }
 throw Error('sort '+level)
}

/* ---------- زحليقة الثلج ---------- */
export const DIRS=[[0,-1],[1,0],[0,1],[-1,0]];
export function slide(m,x,y,d){
 const [dx,dy]=DIRS[d];let won=false;
 while(true){
  const a=x+dx,b=y+dy;if(a<0||b<0||a>=m.w||b>=m.h||m.rock[b*m.w+a])break;
  x=a;y=b;if(x===m.goal[0]&&y===m.goal[1]){won=true;break}
 }
 return {x,y,won}
}
export function routeIce(m,sx=m.start[0],sy=m.start[1]){
 const seen=new Map([[sy*m.w+sx,null]]);let edge=[[sx,sy]];
 while(edge.length){
  const next=[];
  for(const [x,y] of edge)for(let d=0;d<4;d++){
   const r=slide(m,x,y,d),k=r.y*m.w+r.x;if(seen.has(k))continue;
   seen.set(k,[x,y,d]);
   if(r.won){const path=[];let at=k;while(seen.get(at)){const [px,py,pd]=seen.get(at);path.unshift(pd);at=py*m.w+px}return path}
   next.push([r.x,r.y])
  }
  edge=next
 }
 return null
}
export function makeIce(level){
 const want=Math.min(13,2+Math.ceil(level*.42)),w=Math.min(9,5+Math.floor((level+3)/5)),h=w+1;
 let best=null;
 for(let turn=0;turn<900;turn++){
  const r=seeded(level*6151+turn*7907+5),int=n=>Math.floor(r()*n),rock=Array(w*h).fill(0);
  const count=Math.round(w*h*(.13+r()*.1));for(let i=0;i<count;i++)rock[int(w*h)]=1;
  const m={w,h,rock,start:[int(w),int(h)],goal:[int(w),int(h)]};
  if(rock[m.start[1]*w+m.start[0]]||rock[m.goal[1]*w+m.goal[0]]||String(m.start)===String(m.goal))continue;
  const way=routeIce(m);if(!way)continue;
  m.par=way.length;if(m.par===want)return m;
  if(m.par<want&&(!best||m.par>best.par))best=m
 }
 return best
}

/* ---------- سباق الأرقام ---------- */
export function sum(band,rand=Math.random){
 const n=(a,b)=>a+Math.floor(rand()*(b-a+1));let a,b,op,v;
 if(band===0){op=rand()<.62?'+':'−';a=n(1,10);b=n(1,10);if(op==='−'&&b>a)[a,b]=[b,a];v=op==='+'?a+b:a-b}
 else if(band===1){
  const r=rand();
  if(r<.36){op='+';a=n(11,69);b=n(4,30);v=a+b}else if(r<.68){op='−';a=n(20,90);b=n(4,19);v=a-b}else{op='×';a=n(2,9);b=n(2,6);v=a*b}
 }else{
  const r=rand();
  if(r<.45){op='×';a=n(3,12);b=n(4,12);v=a*b}else if(r<.75){op='÷';b=n(3,12);v=n(3,12);a=b*v}else{op=rand()<.5?'+':'−';a=n(120,560);b=n(35,119);v=op==='+'?a+b:a-b}
 }
 const near=new Set([v]),steps=v>99?[10,-10,1,-1,20]:op==='×'?[a,-a,b,-b,2]:[1,-1,2,-2,10];
 for(let i=0;near.size<4;i++){const w=v+(i<12?steps[Math.floor(rand()*steps.length)]:i);if(w>=0)near.add(w)}
 const choices=[...near];for(let i=3;i>0;i--){const j=Math.floor(rand()*(i+1));[choices[i],choices[j]]=[choices[j],choices[i]]}
 return {a,b,op,v,choices}
}

/* ====================== الرسم واللمس ====================== */
const HUES=['#5ef0bf','#ff7eb6','#ffd23f','#6fb8ff','#b48bff','#ff9a5c','#8be35f','#ff6b6b','#4fd8e8','#f4a7ff','#fff2b0'];
const dark=(h,k=.3)=>{const n=parseInt(h.slice(1),16),f=v=>Math.round(v*(1-k));return `rgb(${f(n>>16)},${f(n>>8&255)},${f(n&255)})`};
const ar=String,indic=n=>Number(n).toLocaleString('ar-EG-u-nu-arab',{useGrouping:false});
function rr(c,x,y,w,h,r){r=Math.min(r,w/2,h/2);c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath()}
const dot=(c,x,y,rx,ry=rx)=>{c.beginPath();c.ellipse(x,y,Math.max(.1,rx),Math.max(.1,ry),0,0,TAU);c.fill()};
function star(c,x,y,r,f='#ffd84a'){c.fillStyle=f;c.beginPath();for(let i=0;i<10;i++){const q=i%2?r*.46:r,a=-Math.PI/2+i*Math.PI/5;c.lineTo(x+Math.cos(a)*q,y+Math.sin(a)*q)}c.closePath();c.fill()}
function face(c,x,y,r,col,t=0,mood=''){
 c.fillStyle=dark(col,.42);dot(c,x,y,r);c.fillStyle=col;dot(c,x,y-r*.04,r*.93,r*.92);
 c.fillStyle='#ffffff70';dot(c,x-r*.34,y-r*.5,r*.27,r*.14);
 const blink=(t+x*.01)%4<.12;c.fillStyle='#2a1440';
 for(const s of [-1,1])dot(c,x+s*r*.32,y+r*.02,r*.105,blink?r*.02:r*.15);
 c.fillStyle='#fff';if(!blink)for(const s of [-1,1])dot(c,x+s*r*.32-r*.03,y-r*.05,r*.04);
 c.fillStyle='#ff6f9e88';for(const s of [-1,1])dot(c,x+s*r*.56,y+r*.24,r*.12,r*.08);
 c.strokeStyle='#2a1440';c.lineWidth=Math.max(1.2,r*.07);c.lineCap='round';c.beginPath();
 if(mood==='wow'){c.fillStyle='#2a1440';dot(c,x,y+r*.34,r*.1,r*.13)}else{c.arc(x,y+r*.2,r*.17,.25,Math.PI-.25);c.stroke()}
}
function word(c,s,x,y,size,col='#fff',al='center'){c.font=`800 ${size}px 'Baloo Bhaijaan 2',Tahoma,sans-serif`;c.textAlign=al;c.textBaseline='middle';c.fillStyle=col;c.fillText(s,x,y)}

// Shared stage: scaling, clock, touch, particles. A game supplies draw, step and handlers.
function stage(host,W,H,game,ctx){
 const cv=document.createElement('canvas');cv.className='arcCanvas';cv.setAttribute('aria-label',game.label||'');
 host.append(cv);
 let c,raf=0,last=0,time=0,scale=1,alive=true;const bits=[],notes=[];
 function fit(){
  const box=host.getBoundingClientRect(),room=Math.max(ctx.party?200:260,innerHeight-box.top-(game.foot||12)-(ctx.party?46:innerWidth>innerHeight?42:0));
  scale=Math.min((box.width||360)/W,room/H,1.9);
  const d=Math.min(2,devicePixelRatio||1);cv.style.width=W*scale+'px';cv.style.height=H*scale+'px';
  cv.width=Math.round(W*scale*d);cv.height=Math.round(H*scale*d);c=cv.getContext('2d');c.setTransform(scale*d,0,0,scale*d,0,0);c.direction='rtl'
 }
 const at=e=>{const b=cv.getBoundingClientRect();return [(e.clientX-b.left)/scale,(e.clientY-b.top)/scale]};
 let pointer=null;
 cv.onpointerdown=e=>{if(pointer!==null||ctx.party?.wait())return;pointer=e.pointerId;try{cv.setPointerCapture(pointer)}catch{}e.preventDefault();game.down?.(...at(e))};
 cv.onpointermove=e=>{if(e.pointerId===pointer||e.pointerType==='mouse')game.move?.(...at(e),e.pointerId===pointer)};
 cv.onpointerup=e=>{if(e.pointerId!==pointer)return;pointer=null;game.up?.(...at(e))};
 cv.onpointercancel=e=>{if(e.pointerId!==pointer)return;pointer=null;(game.cancel||game.up)?.(...at(e))};
 const key=e=>{if(!ctx.party?.wait()&&game.key?.(e.key,e))e.preventDefault()};
 addEventListener('keydown',key);addEventListener('resize',fit);
 const api={
  burst(x,y,col,n=12,power=170){if(ctx.reduce)return;for(let i=0;i<n;i++){const a=Math.random()*TAU,v=power*(.35+Math.random()*.8);bits.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-60,t:0,life:.45+Math.random()*.4,col,r:2+Math.random()*4})}},
  note(s,x,y,col='#fff6b8',size=20){notes.push({s,x,y,t:0,col,size})},
  get time(){return time}
 };
 function frame(ms){
  if(!alive)return;raf=requestAnimationFrame(frame);
  const dt=Math.min(.034,(ms-(last||ms))/1000);last=ms;
  if(!document.hidden){time+=dt;if(!ctx.party?.wait())game.step?.(dt)}
  if(!alive)return;
  c.clearRect(0,0,W,H);game.draw(c,time);
  for(let i=bits.length-1;i>=0;i--){const b=bits[i];b.t+=dt;if(b.t>b.life){bits.splice(i,1);continue}b.vy+=420*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;c.globalAlpha=1-b.t/b.life;c.fillStyle=b.col;dot(c,b.x,b.y,b.r)}
  for(let i=notes.length-1;i>=0;i--){const b=notes[i];b.t+=dt;if(b.t>1){notes.splice(i,1);continue}c.globalAlpha=1-b.t*b.t;word(c,b.s,b.x,b.y-b.t*34,b.size,'#2a1044');word(c,b.s,b.x,b.y-b.t*34-1.5,b.size,b.col)}
  c.globalAlpha=1
 }
 fit();raf=requestAnimationFrame(frame);
 api.stop=()=>{alive=false;cancelAnimationFrame(raf);removeEventListener('keydown',key);removeEventListener('resize',fit)};
 api.fit=fit;return api
}
function hud(host,ctx,parts=''){
 const el=document.createElement('div');el.className='arcHud';
 el.innerHTML=`<b class="arcScore">0</b><span class="arcMid">${parts}</span><span class="arcBest">${ctx.party?'':ctx.best?'أفضل نتيجة '+ar(ctx.best):'أول محاولة'}</span>`;
 host.append(el);let old=-1;
 return {score(n){if(n!==old){old=n;el.querySelector('.arcScore').textContent=ar(n)}},mid(h){const m=el.querySelector('.arcMid');if(m.innerHTML!==h)m.innerHTML=h}}
}
// جولة مع الربع: نفس الترتيب عند الكل، والنتيجة تتجمع. اللي يخسر يبدأ من جديد على طول وما يقعد يتفرج.
function relay(ctx,make){
 const p=ctx.party;let n=0,bank=0,g=make(p?p.rand(0):Math.random),wait=false;
 return{get g(){return g},score(){const v=bank+g.score;p?.score(v);return v},
  end(solo){if(!p)return solo();if(wait)return;wait=true;setTimeout(()=>{bank+=g.score;g=make(p.rand(++n));wait=false},900)}}
}
function finish(ctx,result,delay=700){let done=false;return()=>{if(done)return;done=true;setTimeout(()=>ctx.done(result()),delay)}}

// السيارة من فوق: صندوق المحل ورا، والسايق قدام.
function wagon(c,x,y,a,col,t,{roll=0,small=false}={}){
 c.save();c.translate(x,y);if(!small)c.scale(1.18,1.18);c.fillStyle='#1b0c3338';dot(c,2,5,30,19);c.rotate(a);
 c.fillStyle='#2a1440';for(const i of [-15,14])for(const j of [-14,14]){rr(c,i-6,j-4,12,8,3);c.fill()}
 c.fillStyle=dark(col,.45);rr(c,-28,-15,56,30,11);c.fill();c.fillStyle=col;rr(c,-26,-13.5,52,27,10);c.fill();
 c.fillStyle='#ffffff66';rr(c,16,-9,7,18,4);c.fill();c.fillStyle='#fff6c0';for(const j of [-9,9])dot(c,25,j,2.6,3.4);
 if(small){c.fillStyle='#d5f1ff';rr(c,4,-10,8,20,3);c.fill();c.fillStyle='#ffffff50';rr(c,-18,-9,18,18,5);c.fill()}
 else{c.fillStyle=dark(col,.3);rr(c,-24,-11,25,22,6);c.fill();c.fillStyle='#fff7ea';rr(c,-22,-9,21,18,5);c.fill()}
 c.restore()
}
const WALLS=['#ffe0ee','#fff0c9','#dff6ff','#e6ffe4','#efe4ff'],ROOFS=['#ff6fae','#ff9f45','#3fa9ff','#2fc98f','#8f6bff'];
function block(c,x,y,kind,n,t){
 const {P,R}=TOWN,z=P-2*R;x+=R;y+=R;c.fillStyle='#cfc4e6';rr(c,x,y+3,z,z,22);c.fill();c.fillStyle='#f4eefc';rr(c,x,y,z,z,22);c.fill();c.fillStyle=kind==='s'?'#ffe9a8':'#7fdc93';rr(c,x+8,y+8,z-16,z-16,16);c.fill();
 const X=x+z/2,tree=(a,b,k=1)=>{c.fillStyle='#8a5a3a';c.fillRect(a-3*k,b-6*k,6*k,14*k);c.fillStyle='#2f9d63';dot(c,a,b-17*k,17*k,16*k);c.fillStyle='#54c97f';dot(c,a-3*k,b-21*k,12*k,10*k)};
 if(kind==='t'){c.fillStyle='#3f9fe0';dot(c,X,y+z/2,44,36);c.fillStyle='#7fd0ff';dot(c,X,y+z/2-2,40,32);const a=t*.5+n;face(c,X+Math.cos(a)*18,y+z/2+Math.sin(a)*12,10,'#ffd23f',t);tree(x+20,y+30,.7);return}
 if(kind==='p'){tree(x+30,y+44);tree(x+z-28,y+52,.85);tree(x+44,y+z-22,.75);c.fillStyle='#ffd23f';for(let i=0;i<5;i++)dot(c,x+66+i%3*13,y+z-34+(i>>1)*9,3.4);c.strokeStyle='#ff6fae';c.lineWidth=3.5;c.beginPath();c.arc(x+z-36,y+z-20,15,Math.PI,0);c.stroke();return}
 const roof=kind==='s'?'#ff4f8a':ROOFS[n%5],wall=kind==='s'?'#fffaf0':WALLS[(n*2+1)%5],b=y+z-22,w=78,h=44;
 c.fillStyle='#24103830';dot(c,X,b+2,46,8);c.fillStyle=wall;rr(c,X-w/2,b-h,w,h,6);c.fill();
 if(kind==='s'){for(let i=0;i<6;i++){c.fillStyle=i%2?'#fff':roof;rr(c,X-46+i*15.4,b-h-14,15.6,24,5);c.fill()}c.fillStyle='#5a2c86';rr(c,X-32,b-22,64,22,4);c.fill();face(c,X,b-h-26+Math.sin(t*3)*2,17,'#5ef0bf',t);return}
 c.fillStyle=dark(roof,.25);c.beginPath();c.moveTo(X-w/2-9,b-h+3);c.lineTo(X-w/2+12,b-h-28);c.lineTo(X+w/2-12,b-h-28);c.lineTo(X+w/2+9,b-h+3);c.closePath();c.fill();c.fillStyle=roof;c.beginPath();c.moveTo(X-w/2-7,b-h);c.lineTo(X-w/2+13,b-h-26);c.lineTo(X+w/2-13,b-h-26);c.lineTo(X+w/2+7,b-h);c.closePath();c.fill();
 c.fillStyle=dark(roof,.35);rr(c,X-10,b-28,20,28,6);c.fill();for(const i of [-1,1]){c.fillStyle='#fff';rr(c,X+i*25-9,b-34,18,16,4);c.fill();c.fillStyle='#8fd8ff';rr(c,X+i*25-7,b-32,14,12,3);c.fill()}
 if(n%3===0)tree(x+17,b+4,.55);if(n%4===1)tree(x+z-16,b+6,.5)
}
const GIANTS=[{c:'#7ddf5b',h:'#ffd98a'},{c:'#ff7b4d',h:'#5a1c2c'},{c:'#79cdfd',h:'#f2fbff'},{c:'#ff8ccb',h:'#fff2a0'},{c:'#b58bff',h:'#ffd23f'}];
const MAKERS={
 boss(host,ctx){
  const p=ctx.party,wide=innerWidth>innerHeight*1.2,W=wide?640:360,H=wide?372:520,top=hud(host,ctx),rand=p?p.rand(0):Math.random,look=GIANTS[Math.floor((p?rand():(ctx.wins||0)/GIANTS.length)*GIANTS.length)%GIANTS.length],g=new Boss(rand,W,H);
  const secs=TIMED.boss,solo=Math.round(GIANT*(.8+.05*Math.min(8,ctx.wins||0))/10)*10,team=()=>p?p.team():{hp:solo,done:g.score,mates:[]};
  let s,shake=0,squash=0,dead=0,over=false,fly=[],seen={},left=1;
  const end=finish(ctx,()=>({score:g.score+(dead?Math.max(0,Math.round(secs-g.t))*10:0),won:!!dead,stars:dead?3:g.score>=solo*.7?2:g.score>=solo*.35?1:0}),dead?0:400);
  // آخر ضربة ممكن تجي من صاحبك أو بعد ما تنتهي الجولة، فالفوز يبين عند الكل بأي وقت.
  const life=()=>{const T=team();left=clamp(1-T.done/T.hp,0,1);if(left<=0&&!dead&&!over&&s){dead=s.time||.01;ctx.sound('win');for(let i=0;i<5;i++)s.burst(g.gx+(i-2)*30,g.gy+(i%2)*30,HUES[i*2],16,260);if(!p)setTimeout(end,1900)}return T};
  const X=i=>wide?[46,W-46,104][i]:[30,W-30,84][i];
  s=stage(host,W,H,{label:'اغلبوا العملاق',
   down(x){g.aim(x)},move(x,y,held){if(held)g.aim(x)},
   key(k){if(k==='ArrowLeft')g.aim(g.to-34);else if(k==='ArrowRight')g.aim(g.to+34);else return false;return true},
   step(dt){
    if(dead||over)return;shake=Math.max(0,shake-dt);squash=Math.max(0,squash-dt*5);
    g.step(dt,(k,q)=>{
     if(k==='hit'){squash=.6;s.burst(q.x,q.y,'#5ef0bf',3,90)}
     else if(k==='weak'){squash=1;ctx.tone(620);s.burst(q.x,q.y,'#ffe26a',9,150)}
     else if(k==='gift'){ctx.sound('bell');s.note('⚡',q.x,q.y-20,'#ffe26a',34)}
     else if(k==='land'){s.burst(q.x,g.floor-6,'#b14bff',10,140);ctx.tone(150)}
     else if(k==='hurt'){ctx.sound('catch');shake=.3}
    });
    p?.score(g.score);const T=life();if(left<.35&&!g.rage){g.rage=true;ctx.tone(170);s.note('😡',g.gx,g.gy-90,'#fff',44)}
    T.mates.forEach((m,i)=>{const n=m.n-(seen[m.id]??m.n);seen[m.id]=m.n;for(let k=0;k<Math.min(4,Math.ceil(n/20));k++)fly.push({x:X(i),y:g.floor-40,t:-k*.09,c:m.col})});
    for(const f of fly)f.t+=dt*2.1;fly=fly.filter(f=>f.t<1);
    top.score(g.score);top.mid(p?(g.power?'⚡':''):'⏱️ '+ar(Math.max(0,Math.ceil(secs-g.t)))+(g.power?' ⚡':''));
    if(!dead&&!p&&g.t>=secs){over=true;ctx.sound('bell');end()}
   },
   draw(c,t){
    if(p)life();c.save();rr(c,0,0,W,H,24);c.clip();if(shake)c.translate(Math.sin(t*75)*5,0);
    const b=c.createLinearGradient(0,0,0,H);b.addColorStop(0,g.rage&&!dead?'#6b1a4c':'#2d1b6b');b.addColorStop(1,g.rage&&!dead?'#ff7a59':'#8a5fd8');c.fillStyle=b;c.fillRect(-9,0,W+18,H);
    for(let i=0;i<14;i++)star(c,(i*97)%W,(i*61)%(H*.6),2+i%3,'#ffffff44');
    c.fillStyle='#4b2a86';dot(c,W/2,g.floor+42,W*.72,58);c.fillStyle='#6d45b4';dot(c,W/2,g.floor+38,W*.68,48);
    // العملاق
    const k=dead?t-dead:0,R=wide?66:82,x=g.gx+(dead?Math.sin(k*40)*Math.max(0,6-k*5):0),y=g.gy+Math.sin(t*2)*5+k*k*46,sx=1+squash*.07,sy=1-squash*.08;
    if(!dead||k<1.15){
     c.save();c.translate(x,y);c.scale(sx*(dead?1+k*.12:1),sy*(dead?1-k*.35:1));
     c.fillStyle='#00000030';dot(c,0,R*1.03,R*.9,R*.16);
     for(const i of [-1,1]){c.fillStyle=look.h;c.beginPath();c.moveTo(i*R*.72,-R*.5);c.quadraticCurveTo(i*R*1.2,-R*.95,i*R*.84,-R*1.38);c.quadraticCurveTo(i*R*.76,-R*.95,i*R*.3,-R*.82);c.fill()}
     const col=squash>.8?'#ffffff':look.c;c.fillStyle=dark(look.c,.4);dot(c,0,0,R,R*.95);c.fillStyle=col;dot(c,0,-R*.04,R*.95,R*.88);
     for(let i=-3;i<=3;i++){c.fillStyle=col;const h=R*(.2+.1*Math.sin(i*2.1+t*2));rr(c,i*R*.26-R*.1,R*.62-Math.abs(i)*R*.09,R*.2,h,R*.1);c.fill()}
     c.fillStyle='#ffffff66';dot(c,-R*.36,-R*.55,R*.26,R*.12);
     for(const i of [-1,1]){c.fillStyle='#fff';dot(c,i*R*.36,-R*.18,R*.22,R*.24);c.fillStyle='#2a1440';if(dead){c.lineWidth=R*.08;c.strokeStyle='#2a1440';c.lineCap='round';for(const j of [-1,1]){c.beginPath();c.moveTo(i*R*.36-R*.1,-R*.18-j*R*.1);c.lineTo(i*R*.36+R*.1,-R*.18+j*R*.1);c.stroke()}}
      else{dot(c,i*R*.36+clamp((g.px-g.gx)/W,-.5,.5)*R*.22,-R*.13,R*.11,R*.13);c.strokeStyle='#2a1440';c.lineWidth=R*.09;c.lineCap='round';c.beginPath();c.moveTo(i*R*.6,-R*(g.rage?.62:.5));c.lineTo(i*R*.16,-R*(g.rage?.3:.38));c.stroke()}}
     // فمه المفتوح هو المكان اللي يعوره: الرمية فيه بضعفين.
     c.fillStyle='#3a0f35';dot(c,g.wx,R*.36,R*.31,R*(dead?.1:.2+.03*Math.sin(t*6)));c.fillStyle='#ff6f91';dot(c,g.wx,R*.45,R*.18,R*.08);
     if(!dead){c.strokeStyle='#ffe26a';c.lineWidth=3;c.globalAlpha=.5+.5*Math.sin(t*7);c.beginPath();c.ellipse(g.wx,R*.36,R*.4,R*.3,0,0,TAU);c.stroke();c.globalAlpha=1}
     c.restore()
    }
    // صحته: شريط واحد للفريق كله.
    const bw=W-86;c.fillStyle='#1d0c38';rr(c,58,14,bw+8,26,13);c.fill();c.fillStyle='#4a2a78';rr(c,62,18,bw,18,9);c.fill();if(left>0){c.fillStyle=left<.35?'#ff4d6d':'#ffd23f';rr(c,62,18,Math.max(14,bw*left),18,9);c.fill()}c.fillStyle='#ffffff55';rr(c,68,21,Math.max(4,bw*left-14),4,2);c.fill();face(c,34,28,19,look.c,t,dead?'wow':'');
    // الدواير الحمرا تنبه، وبعدها ينزل السلايم.
    for(const q of g.goo){const f=g.floor;if(q.t<1.15){const z=.55+.45*Math.min(1,q.t/1.15);c.fillStyle='#ff335580';dot(c,q.x,f,34*z,11*z);c.strokeStyle='#fff';c.lineWidth=2.5;c.beginPath();c.ellipse(q.x,f,34,11,0,0,TAU);c.stroke();if(q.t>.75){const v=(q.t-.75)/.4,yy=g.gy+60+(f-g.gy-70)*v*v;c.fillStyle='#8e2fe0';dot(c,q.x,yy-16,12,20);c.fillStyle='#c07bff';dot(c,q.x,yy-10,18,17)}}else{c.globalAlpha=1-(q.t-1.15)/.45;c.fillStyle='#b14bff';dot(c,q.x,f,40,12);c.globalAlpha=1}}
    if(g.gift){const q=g.gift;c.fillStyle='#ffffff55';dot(c,q.x,q.y,23+Math.sin(t*6)*2);star(c,q.x,q.y,17);word(c,'⚡',q.x,q.y+1,15,'#2a1044')}
    if(p)team().mates.forEach((m,i)=>{c.save();c.translate(X(i)-27,g.floor-58);c.scale(.45,.45);m.face(c);c.restore()});
    for(const f of fly)if(f.t>0){const xx=f.x+(g.gx-f.x)*f.t,yy=f.y+(g.gy+30-f.y)*f.t-Math.sin(f.t*Math.PI)*50;c.fillStyle=dark(f.c,.3);dot(c,xx,yy,9);c.fillStyle=f.c;dot(c,xx,yy-1,7.5)}
    for(const q of g.shots){c.fillStyle='#1c8f73';dot(c,q.x,q.y,g.power?10:8.5);c.fillStyle='#5ef0bf';dot(c,q.x,q.y-1,g.power?8.5:7);c.fillStyle='#fff';dot(c,q.x-2,q.y-3,2)}
    if(g.power){c.strokeStyle='#ffe26a';c.lineWidth=3;c.globalAlpha=.6+.4*Math.sin(t*12);c.beginPath();c.ellipse(g.px,g.floor-26,29,38,0,0,TAU);c.stroke();c.globalAlpha=1}
    ctx.kid(c,g.px,g.floor+4-(dead?Math.abs(Math.sin(t*8))*22:0),58,t*2.2,!g.stun&&Math.abs(g.to-g.px)>3&&!dead);
    if(g.stun){c.fillStyle='#b14bffcc';dot(c,g.px,g.floor-42,24,17);for(let i=0;i<3;i++){const a=t*6+i*TAU/3;star(c,g.px+Math.cos(a)*26,g.floor-66+Math.sin(a)*7,6)}}
    if(g.t<4&&!dead){const h=Math.sin(t*4)*46;c.globalAlpha=Math.min(1,4-g.t);word(c,'👆',W/2+h,g.floor-84,34);c.globalAlpha=1}
    if(dead)word(c,'غلبناه! 🎉',W/2,H*.62,40,'#fff3a0');else if(over)word(c,'قرّبنا!',W/2,H*.5,38,'#fff3a0');
    c.restore()
   }
  },ctx);
  s.boost=()=>{g.boost();ctx.sound('bell');s.note('💪',g.px,g.floor-90,'#ffe26a',38)};
  return s
 },
 blocks(host,ctx){
  const R=relay(ctx,q=>new Blocks(q)),top=hud(host,ctx),X=20,Y=8,S=40,TY=352;let drag=null,flash=[],s;
  const end=finish(ctx,()=>({score:R.g.score}),1100);
  const cell=(c,x,y,z,col,al=1)=>{c.globalAlpha=al;c.fillStyle=dark(col,.35);rr(c,x+1,y+1,z-2,z-2,z*.22);c.fill();c.fillStyle=col;rr(c,x+2,y+1.5,z-4,z-6,z*.2);c.fill();c.fillStyle='#ffffff66';rr(c,x+z*.18,y+z*.13,z*.4,z*.13,z*.08);c.fill();c.globalAlpha=1};
  const size=p=>[Math.max(...p.s.map(q=>q[0]))+1,Math.max(...p.s.map(q=>q[1]))+1];
  const target=()=>{const p=R.g.tray[drag.i],[w,h]=size(p),x=Math.round((drag.x-w*S/2-X)/S),y=Math.round((drag.y-h*S-46-Y)/S);return R.g.fits(p.s,x,y)?[x,y]:null};
  s=stage(host,360,474,{label:'مكعبات السلايم',
   down(x,y){if(R.g.over||y<TY-16)return;const i=clamp(Math.floor(x/120),0,2);if(R.g.tray[i]){drag={i,x,y};ctx.tone(300)}},
   move(x,y,held){if(drag&&held){drag.x=x;drag.y=y}},
   cancel(){drag=null},
   up(){
    if(!drag)return;const t=target(),i=drag.i,p=R.g.tray[i];drag=null;if(!t)return ctx.tone(150);
    const r=R.g.place(i,...t);ctx.tone(r.lines?560+r.lines*90:370);
    if(r.lines){
     for(let k=0;k<64;k++)if(r.hit.rows.includes(k>>3)||r.hit.cols.includes(k&7)){flash.push({x:k&7,y:k>>3,c:HUES[r.before[k]-1],t:0});if(k%2)s.burst(X+(k&7)*S+20,Y+(k>>3)*S+20,HUES[r.before[k]-1],3,130)}
     s.note(r.clean?'لوحة نظيفة! +'+ar(r.gain):R.g.combo>1?'كومبو ×'+ar(R.g.combo)+' +'+ar(r.gain):'+'+ar(r.gain),180,Y+t[1]*S+40,'#fff3a0',R.g.combo>1||r.clean?30:24)
    }
    if(R.g.over){ctx.sound('catch');R.end(end)}
   },
   step(dt){for(const f of flash)f.t+=dt;flash=flash.filter(f=>f.t<.32);top.score(R.score());top.mid(R.g.combo>1?'🔥 ×'+ar(R.g.combo):'')},
   draw(c){
    c.fillStyle='#2b1650';rr(c,X-8,Y-8,336,336,18);c.fill();
    const show=drag&&target();
    for(let y=0;y<8;y++)for(let x=0;x<8;x++){c.fillStyle='#3d2468';rr(c,X+x*S+1.5,Y+y*S+1.5,S-3,S-3,9);c.fill();const v=R.g.g[y*8+x];if(v)cell(c,X+x*S,Y+y*S,S,R.g.over?'#8d80a6':HUES[v-1])}
    for(const f of flash){const k=1-f.t/.32;cell(c,X+f.x*S+20*(1-k),Y+f.y*S+20*(1-k),S*k,f.c)}
    if(show)for(const [a,b] of R.g.tray[drag.i].s)cell(c,X+(show[0]+a)*S,Y+(show[1]+b)*S,S,HUES[R.g.tray[drag.i].c-1],.45);
    R.g.tray.forEach((p,i)=>{if(!p||drag?.i===i)return;const [w,h]=size(p),z=Math.min(23,100/Math.max(w,h)),ok=R.g.any(p.s);
     for(const [a,b] of p.s)cell(c,60+i*120-w*z/2+a*z,TY+56-h*z/2+b*z,z,HUES[p.c-1],ok?1:.35)});
    if(drag){const p=R.g.tray[drag.i],[w,h]=size(p);for(const [a,b] of p.s)cell(c,drag.x-w*S/2+a*S,drag.y-h*S-46+b*S,S,HUES[p.c-1],.95)}
    if(R.g.over)word(c,'خلصت الأماكن!',180,170,34,'#fff3a0')
   }
  },ctx);
  return s
 },
 merge(host,ctx){
  const R=relay(ctx,q=>new Merge(q)),top=hud(host,ctx);let aim=180,s;
  const end=finish(ctx,()=>({score:R.g.score}),1200);
  s=stage(host,360,540,{label:'دمج السلايم',
   down(x){aim=x},move(x){aim=x},up(x){aim=x;if(R.g.drop(x))ctx.tone(260)},
   key(k){if(k==='ArrowLeft')aim-=16;else if(k==='ArrowRight')aim+=16;else if(k===' '){if(R.g.drop(aim))ctx.tone(260)}else return false;aim=clamp(aim,16,344);return true},
   step(dt){
    if(R.g.over)return;
    R.g.step(dt,m=>{ctx.tone(250+m.k*55);s.burst(m.x,m.y,HUES[Math.min(10,m.k)],8+m.k*2,120+m.k*18);if(m.k>3)s.note('+'+ar(m.gain),m.x,m.y,'#fff3a0',16+m.k*2)});
    for(const q of R.g.b)if(q.pop)q.pop=Math.max(0,q.pop-dt*4);
    top.score(R.score());top.mid('');if(R.g.over){ctx.sound('catch');R.end(end)}
   },
   draw(c,t){
    c.fillStyle='#2b1650';rr(c,6,96,348,440,26);c.fill();c.fillStyle='#3a2163';rr(c,16,104,328,422,16);c.fill();
    c.setLineDash([9,9]);c.strokeStyle=R.g.warn>0?'#ff5d7f':'#ffffff44';c.lineWidth=3;c.beginPath();c.moveTo(18,104);c.lineTo(342,104);c.stroke();c.setLineDash([]);
    const r=RADII[R.g.hold],x=clamp(aim,16+r,344-r);
    if(!R.g.over){c.strokeStyle='#ffffff24';c.lineWidth=2;c.beginPath();c.moveTo(x,74);c.lineTo(x,520);c.stroke();c.globalAlpha=R.g.wait>0?.45:1;face(c,x,62,r,HUES[R.g.hold],t);c.globalAlpha=1}
    word(c,'الجاي',326,15,13,'#d9c6f5');face(c,326,40,Math.min(15,RADII[R.g.next]),HUES[R.g.next],t);
    for(const q of R.g.b){const p=q.pop?1+Math.sin(q.pop*Math.PI)*.13:1;face(c,q.x,q.y,q.r*p,HUES[q.k],t,q.pop?'wow':'');if(q.k>8)star(c,q.x,q.y-q.r*.62,q.r*.2)}
    if(R.g.over)word(c,'امتلأ الحوض!',180,250,36,'#fff3a0')
   }
  },ctx);
  return s
 },
 car(host,ctx){
  const p=ctx.party,wide=innerWidth>innerHeight*1.2,W=wide?640:360,H=wide?372:clamp(Math.round(360*(innerHeight-150)/Math.min(innerWidth-20,500)),520,640),V=wide?{x:150,y:0,w:490,h:372}:{x:0,y:0,w:360,h:H-140},J=wide?{x:75,y:270,r:56}:{x:180,y:H-70,r:56},top=hud(host,ctx),g=new Car(p?p.rand(0):Math.random),secs=TIMED.car,{N,P,R}=TOWN;
  const cam={x:g.x,y:g.y},col=ctx.col||p?.col||'#ff7a3d',folk=(c,x,y,z,i)=>ctx.folk?ctx.folk(c,x,y,z,i):face(c,x,y-z*.35,z*.35,HUES[i%HUES.length],0),jar=(c,x,y,z,t,i)=>ctx.goods?.(c,x,y,z*.5,t,i)||face(c,x,y,z*.4,HUES[i%HUES.length],t);
  let s,on=!!p,finger=null,shake=0,over=false,glad=[],told=false;const end=finish(ctx,()=>({score:g.score,n:g.n}),900);
  // إصبع على الدائرة يسوق مثل المراحل، وإصبع على الخريطة تمشي له السيارة.
  const sx=x=>x-cam.x+V.x+V.w/2,sy=y=>y-cam.y+V.y+V.h*.54,inMap=(x,y)=>x>=V.x&&y<V.y+V.h;
  const steer=()=>{if(!finger){if(finger===null)g.want=null;return}const [bx,by]=finger.map?[sx(g.x),sy(g.y)]:[J.x,J.y],x=finger.x-bx,y=finger.y-by,d=Math.hypot(x,y);if(d<(finger.map?14:9))g.want=null;else g.aim(x,y,finger.map?1:clamp(d/34,.45,1))};
  s=stage(host,W,H,{label:'سيارة التوصيل',
   down(x,y){on=true;finger={x,y,map:inMap(x,y)}},move(x,y,held){if(held&&finger)Object.assign(finger,{x,y})},up(){finger=null},
   key(k){const d={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[k];if(d){on=true;finger=undefined;g.aim(...d);return true}if(k===' '){finger=null;return true}return false},
   step(dt){
    shake=Math.max(0,shake-dt);const f=1-Math.exp(-dt*5);cam.x+=(g.x+g.vx*.28-cam.x)*f;cam.y+=(g.y+g.vy*.2-cam.y)*f;
    if(!on||over)return;steer();
    g.step(dt,(k,q)=>{
     const x=sx(q.x),y=sy(q.y);
     if(k==='give'){ctx.sound('bell');ctx.tone(q.quick?880:660);s.note('+'+q.gain,x,y-34,'#ffe26a',28);s.burst(x,y-20,'#ff8ccb',10,170);s.burst(x,y-20,'#5ef0bf',10,190);glad.push({...q,t:0,i:g.n-1})}
     else if(k==='star'){ctx.tone(740);s.burst(x,y,'#ffe26a',4,80)}
     else if(k==='zip'){ctx.sound('mix');s.note('⚡',x,y-18,'#ffe26a',30)}
     else if(k==='goo'){ctx.sound('catch');s.burst(x,y,'#b77bff',12,130)}
     else if(k==='beep'){ctx.tone(300);setTimeout(()=>ctx.tone(300),130);shake=.2;s.note('📣',x,y-24,'#fff',24)}
     else{ctx.tone(140);shake=.12}
    });
    for(const q of glad)q.t+=dt;glad=glad.filter(q=>q.t<1.6);
    p?.score(g.score);top.score(g.score);top.mid((p?'':'⏱️ '+ar(Math.max(0,Math.ceil(secs-g.t)))+' ')+'📦 '+ar(g.n)+(g.fast?' ⚡':''));
    if(!p&&!told&&secs-g.t<10){told=true;ctx.tone(520)}
    if(!p&&g.t>=secs){over=true;g.want=null;ctx.sound('win');end()}
   },
   draw(c,t){
    c.save();rr(c,0,0,W,H,24);c.clip();c.fillStyle='#24104a';c.fillRect(0,0,W,H);
    c.save();rr(c,V.x,V.y,V.w,V.h,wide?0:20);c.clip();c.fillStyle='#57c17c';c.fillRect(V.x,V.y,V.w,V.h);if(shake)c.translate(Math.sin(t*75)*4,0);
    c.translate(V.x+V.w/2-cam.x,V.y+V.h*.54-cam.y);
    const x0=cam.x-V.w/2-20,x1=cam.x+V.w/2+20,y0=cam.y-V.h*.54-20,y1=cam.y+V.h*.46+50,see=(x,y,m=40)=>x>x0-m&&x<x1+m&&y>y0-m&&y<y1+m,L=N*P;
    c.fillStyle='#f4eefc';rr(c,-R-12,-R-12,L+2*R+24,L+2*R+24,46);c.fill();c.fillStyle='#6f6a93';rr(c,-R,-R,L+2*R,L+2*R,36);c.fill();
    c.strokeStyle='#ffffff70';c.lineWidth=4;c.setLineDash([18,16]);for(let i=0;i<=N;i++)for(let j=0;j<N;j++){c.beginPath();c.moveTo(i*P,j*P+R);c.lineTo(i*P,(j+1)*P-R);c.moveTo(j*P+R,i*P);c.lineTo((j+1)*P-R,i*P);c.stroke()}c.setLineDash([]);
    // ممر المشاة عند كل تقاطع.
    c.fillStyle='#ffffff48';for(let i=0;i<=N;i++)for(let j=0;j<=N;j++)if(see(i*P,j*P,70))for(let k=-2;k<3;k++){if(i<N)c.fillRect(i*P+R-10,j*P+k*17-5,16,10);if(j<N)c.fillRect(i*P+k*17-5,j*P+R-10,10,16)}
    const go=g.spot,way=g.route();
    if(!over){// الطريق المنقّط للبيت
     let rest=18-(t*46)%26;c.fillStyle='#ffe26a';for(let i=1;i<way.length;i++){const [ax,ay]=way[i-1],[bx,by]=way[i],d=Math.hypot(bx-ax,by-ay);while(rest<d){const f=rest/d,x=ax+(bx-ax)*f,y=ay+(by-ay)*f;if(see(x,y))dot(c,x,y,5.5);rest+=26}rest-=d}
     const q=1+Math.sin(t*5)*.08;c.fillStyle='#ffe26a55';dot(c,go.x,go.y,44*q);c.strokeStyle='#ffe26a';c.lineWidth=5;c.beginPath();c.arc(go.x,go.y,40*q,0,TAU);c.stroke()
    }
    for(const q of g.goo)if(g.t>=q.off&&see(q.x,q.y)){c.fillStyle='#7a3fc0';dot(c,q.x,q.y+2,27,21);dot(c,q.x+20,q.y+14,9,7);c.fillStyle='#b77bff';dot(c,q.x,q.y-1,22,16);c.fillStyle='#ffffff80';dot(c,q.x-8,q.y-7,6,3)}
    for(const q of g.zips)if(g.t>=q.off&&see(q.x,q.y)){c.fillStyle='#ffffff40';dot(c,q.x,q.y,23+Math.sin(t*6)*2);c.fillStyle='#1fb6ff';dot(c,q.x,q.y,18);word(c,'⚡',q.x,q.y+2,21,'#ffe26a')}
    for(const q of g.stars)if(g.t>=q.off&&see(q.x,q.y))star(c,q.x,q.y,10+Math.sin(t*5+q.x)*1.4);
    for(let j=0;j<N;j++)for(let i=0;i<N;i++)if(see((i+.5)*P,(j+.5)*P,80))block(c,i*P,j*P,TOWN.map[j][i],i+j*N,t);
    // اللي ينتظر سلايمه، واللي استلمه يفرح.
    const who=(q,i,up)=>folk(c,q.x+26,q.y-R+8-up,50,i);
    for(const q of glad){who(q,q.i,Math.abs(Math.sin(q.t*9))*13);jar(c,q.x-14,q.y-R-14-q.t*8,30,t,q.i)}
    if(!over)who(go,g.n,Math.abs(Math.sin(t*4))*3);
    for(const l of LOOPS){const q=traffic(l,g.t);if(see(q.x,q.y))wagon(c,q.x,q.y,q.a,['#ffd23f','#5fd0ff','#ff8ccb','#9be86b','#ffffff'][LOOPS.indexOf(l)],t,{small:true})}
    if(g.fast){c.strokeStyle='#ffffffaa';c.lineWidth=3;for(let k=-1;k<2;k++){const a=g.a+Math.PI,x=g.x+Math.cos(a)*32-Math.sin(a)*k*10,y=g.y+Math.sin(a)*32+Math.cos(a)*k*10,z=14+10*Math.abs(Math.sin(t*20+k));c.beginPath();c.moveTo(x,y);c.lineTo(x+Math.cos(a)*z,y+Math.sin(a)*z);c.stroke()}}
    wagon(c,g.x,g.y,g.a,col,t);const bx=g.x-Math.cos(g.a)*14,by=g.y-Math.sin(g.a)*14;
    // اللي ورا ينرسم أول: السلايم أو السايق.
    const kx0=g.x+Math.cos(g.a)*9,ky0=g.y+Math.sin(g.a)*8,parts=[[ky0,()=>{c.save();c.beginPath();c.rect(kx0-40,ky0-70,80,72);c.clip();ctx.kid(c,kx0,ky0+15,46,t,false);c.restore()}],[by,()=>!over&&jar(c,bx,by-5,27,t,g.n)]].sort((a,b)=>a[0]-b[0]);for(const q of parts)q[1]();
    c.restore();
    // السهم: فوق البيت إذا يبين، وإلا على طرف الشاشة وفيه السلايم المطلوب.
    if(!over){
     const x=sx(go.x),y=sy(go.y)-R,m=34,ok=x>V.x+20&&x<V.x+V.w-20&&y>V.y+66&&y<V.y+V.h-10;
     if(ok){const u=y-66+Math.sin(t*6)*5;c.fillStyle='#fff';c.beginPath();c.moveTo(x+26-9,u+22);c.lineTo(x+26+9,u+22);c.lineTo(x+26,u+34);c.fill();dot(c,x+26,u+3,23);jar(c,x+26,u+3,32,t,g.n)}
     else{const mx=V.x+V.w/2,my=V.y+V.h/2,dx=x-mx,dy=y-my,f=Math.min((V.w/2-m)/Math.abs(dx||.01),(V.h/2-m)/Math.abs(dy||.01)),ex=mx+dx*f,ey=my+dy*f,a=Math.atan2(dy,dx),q=1+Math.sin(t*6)*.06;
      c.save();c.translate(ex,ey);c.scale(q,q);c.fillStyle='#ffe26a';c.save();c.rotate(a);c.beginPath();c.moveTo(34,0);c.lineTo(17,-15);c.lineTo(17,15);c.fill();c.restore();dot(c,0,0,25);c.fillStyle='#fff';dot(c,0,0,21);jar(c,0,0,30,t,g.n);c.restore()}
    }
    // مكان الإصبع برا الخريطة، فما يغطي السيارة.
    c.fillStyle='#ffffff14';dot(c,J.x,J.y,J.r+8);c.strokeStyle='#ffffff55';c.lineWidth=3;c.beginPath();c.arc(J.x,J.y,J.r,0,TAU);c.stroke();c.fillStyle='#ffffff66';for(let i=0;i<4;i++){c.save();c.translate(J.x,J.y);c.rotate(i*Math.PI/2);c.beginPath();c.moveTo(J.r-8,0);c.lineTo(J.r-19,-8);c.lineTo(J.r-19,8);c.fill();c.restore()}
    const w=g.want,k=w&&finger!==undefined||w?30:0,ang=on?0:t*1.6,kx=J.x+(w?w.x*k:on?0:Math.cos(ang)*24),ky=J.y+(w?w.y*k:on?0:Math.sin(ang)*24);c.fillStyle='#1b0c3366';dot(c,kx,ky+4,26);c.fillStyle='#ffd23f';dot(c,kx,ky,25);c.fillStyle='#fff3b0';dot(c,kx-6,ky-8,9,5);if(!on)word(c,'👆',kx+4,ky+14,34);
    if(over&&!p)word(c,'🏁',V.x+V.w/2,V.y+V.h/2,80);
    c.restore()
   }
  },ctx);
  host.querySelector('canvas').car=g;return s
 },
 run(host,ctx){
  const R=relay(ctx,q=>new Runner(q)),top=hud(host,ctx);let started=!!ctx.party,s,shake=0;
  const end=finish(ctx,()=>({score:R.g.score}),1000),G=360;
  const hop=()=>{if(!started){started=true;return}if(R.g.jump())ctx.tone(R.g.jumps>1?520:400)};
  s=stage(host,360,450,{label:'نطّة السلايم',down:hop,key(k,e){if((k===' '||k==='ArrowUp')&&!e.repeat){hop();return true}return k===' '||k==='ArrowUp'},
   step(dt){
    if(!started||R.g.over)return;shake=Math.max(0,shake-dt);
    R.g.step(dt,(k,q)=>{
     const x=90+q.x-R.g.x,y=G-q.up-q.h/2;
     if(k==='star'){ctx.tone(700);s.burst(x,y,'#ffe26a',5,90)}else if(k==='gem'){ctx.sound('bell');s.note('+30',x,y,'#8ff3ff',24);s.burst(x,y,'#8ff3ff',14)}
     else if(k==='shield')ctx.sound('mix');else{ctx.sound('catch');shake=.25;s.burst(90,G-24,k==='block'?'#9ff4ff':'#ff6b8e',14)}
    });
    top.score(R.score());top.mid('❤️'.repeat(R.g.hearts)+(R.g.shield?' 🫧':''));if(R.g.over)R.end(end)
   },
   draw(c,t){
    const day=Math.floor(R.g.x/6000)%4,sky=[['#7fd6ff','#d9f6ff'],['#ff9e7d','#ffe3a8'],['#2a2360','#6a4fb8'],['#5ad1c0','#e5ffd7']][day];
    const b=c.createLinearGradient(0,0,0,G);b.addColorStop(0,sky[0]);b.addColorStop(1,sky[1]);c.save();c.beginPath();rr(c,0,0,360,450,24);c.clip();
    if(shake)c.translate(Math.sin(t*70)*4,0);
    c.fillStyle=b;c.fillRect(-9,0,380,450);
    c.fillStyle=day===2?'#fff6c0':'#fff3b0';dot(c,296,66,28);
    for(let i=0;i<5;i++){const x=((i*110-R.g.x*.12)%550+550)%550-60;c.fillStyle='#ffffff88';dot(c,x,70+i%3*34,34,12);dot(c,x+18,62+i%3*34,20,13)}
    for(let i=0;i<5;i++){const x=((i*130-R.g.x*.32)%650+650)%650-100;c.fillStyle=day===2?'#4a3a94':'#63c79a';dot(c,x,G+6,92,70+i%2*34)}
    c.fillStyle='#6b4a9e';c.fillRect(-9,G,380,90);c.fillStyle='#8bea9b';c.fillRect(-9,G,380,13);c.fillStyle='#ffffff20';for(let i=0;i<9;i++){const x=((i*52-R.g.x)%468+468)%468-50;rr(c,x,G+30+i%2*22,26,9,4);c.fill()}
    for(const q of R.g.items){
     const x=90+q.x-R.g.x;if(q.off||x<-60||x>400)continue;const y=G-q.up;
     if(q.t==='star')star(c,x+10,y-10,11+Math.sin(t*6+q.x)*1.5);
     else if(q.t==='gem'){c.fillStyle='#4fd8ff';c.beginPath();c.moveTo(x,y-14);c.lineTo(x+12,y-26);c.lineTo(x+24,y-14);c.lineTo(x+12,y);c.fill();c.fillStyle='#ffffffaa';dot(c,x+9,y-16,3)}
     else if(q.t==='shield'){c.strokeStyle='#d5fbff';c.lineWidth=3;c.beginPath();c.arc(x+13,y-13,13,0,TAU);c.stroke();c.fillStyle='#ffffff55';dot(c,x+9,y-18,4)}
     else if(q.t==='puddle'){c.fillStyle='#7a3fc0';dot(c,x+23,y+4,27,9);c.fillStyle='#b77bff';dot(c,x+23,y+1,22,6)}
     else if(q.t==='bee'){const f=Math.sin(t*9)*4;c.fillStyle='#ffffffb0';dot(c,x+12,y-26+f,9,12);dot(c,x+24,y-26+f,9,12);face(c,x+17,y-12+f,15,'#ffd23f',t);c.fillStyle='#3a2140';rr(c,x+25,y-20+f,5,15,2);c.fill()}
     else{const h=q.h;c.fillStyle='#70401f';rr(c,x,y-h,q.w,h,7);c.fill();c.fillStyle='#e8a45c';rr(c,x+3,y-h+2,q.w-6,h-6,6);c.fill();c.fillStyle='#b5703a';for(let i=1;i<h/20;i++)c.fillRect(x+3,y-h+i*20,q.w-6,3)}
    }
    if(!(R.g.safe>0&&!R.g.over&&Math.floor(t*14)%2))ctx.kid(c,90,G+4+R.g.y,58,t*2.2,started&&R.g.ground&&!R.g.over);
    if(R.g.shield){c.strokeStyle='#d5fbffcc';c.lineWidth=3;c.beginPath();c.arc(90,G-24+R.g.y,35,0,TAU);c.stroke()}
    c.restore();
    if(!started){word(c,'اضغط عشان تنط',180,170,32,'#2a1044');word(c,'وبالهوا اضغط مرة ثانية',180,206,19,'#2a1044')}
    if(R.g.over)word(c,'كفو! وصلت '+ar(Math.floor(R.g.x/20))+' متر',180,170,27,'#2a1044')
   }
  },ctx);
  return s
 },
 stack(host,ctx){
  const R=relay(ctx,()=>new Stack()),top=hud(host,ctx),LH=27;let cam=0,falls=[],s;
  const end=finish(ctx,()=>({score:R.g.score}),1000);
  const drop=()=>{
   const n=R.g.layers.length,r=R.g.drop();if(!r)return;const y=()=>470-n*LH+cam;
   if(r.perfect){ctx.tone(440+Math.min(8,r.perfect)*60);s.note(r.perfect>2?'مثالي ×'+ar(r.perfect):'مثالي!',180,y()-26,'#fff3a0',26);s.burst(R.g.layers.at(-1).x,y(),'#fff3a0',12)}
   else if(r.miss){falls.push({...r,y:n*LH,v:0,c:n});ctx.sound('catch');R.end(end)}
   else{falls.push({...r.cut,y:n*LH,v:0,c:n});ctx.tone(300)}
  };
  s=stage(host,360,520,{label:'برج الكيك',down:drop,key(k,e){if(k!==' ')return false;if(!e.repeat)drop();return true},
   step(dt){R.g.step(dt);cam+=(Math.max(0,(R.g.layers.length-7)*LH)-cam)*Math.min(1,dt*5);for(const f of falls){f.v+=900*dt;f.y-=f.v*dt}falls=falls.filter(f=>f.y>-900);top.score(R.score());top.mid(R.g.perfect>1?'✨ ×'+ar(R.g.perfect):'')},
   draw(c,t){
    const lift=Math.min(1,cam/1100),b=c.createLinearGradient(0,0,0,520);b.addColorStop(0,lift>.5?'#1d1446':'#5b3bb4');b.addColorStop(1,lift>.5?'#51379b':'#ff9cc6');c.save();rr(c,0,0,360,520,24);c.clip();c.fillStyle=b;c.fillRect(0,0,360,520);
    for(let i=0;i<16;i++){const y=((i*97+cam*.4)%560);star(c,(i*83)%360,y,2+i%3,'#ffffff66')}
    c.fillStyle='#fff';dot(c,180,512+cam,150,22);
    const layer=(x,w,n,h=0)=>{const y=470-(h||n*LH)+cam;if(y>540||y<-40)return;const col=HUES[n%8];c.fillStyle=dark(col,.35);rr(c,x-w/2,y,w,LH,8);c.fill();c.fillStyle=col;rr(c,x-w/2,y,w,LH-6,8);c.fill();c.fillStyle='#fff';rr(c,x-w/2,y-2,w,8,5);c.fill();for(let i=6;i<w-4;i+=19)dot(c,x-w/2+i,y+6,5,4+i%3)};
    R.g.layers.forEach((l,i)=>layer(l.x,l.w,i));for(const f of falls)layer(f.x,f.w,f.c,f.y);
    if(!R.g.over)layer(R.g.m.x,R.g.m.w,R.g.layers.length);
    const l=R.g.layers.at(-1),y=470-(R.g.layers.length-1)*LH+cam;if(R.g.over){c.fillStyle='#ff4060';dot(c,l.x,y-9,8);word(c,'برجك '+ar(R.g.layers.length-1)+' طابق!',180,90,30,'#fff3a0')}
    else if(R.g.layers.length<3)word(c,'اضغط لما تصير فوق بعض بالضبط',180,60,19,'#fff');
    c.restore()
   }
  },ctx);
  return s
 },
 sort(host,ctx){
  const level=ctx.level,made=makeSort(level);let tubes=made.tubes.map(t=>t.slice()),picked=-1,past=[],undo=5,used=0,extra=false,moves=0,fly=null,s,won=false;
  const top=hud(host,{...ctx,best:0});top.mid('المرحلة '+ar(level));host.querySelector('.arcBest').textContent='';
  const end=finish(ctx,()=>({score:level,level,stars:extra||used>3?1:used?2:3}),900);
  const place=i=>{const n=tubes.length,row=n<=5?n:Math.ceil(n/2),r=Math.floor(i/row),k=i%row,inRow=r?n-row:row,gap=Math.min(66,344/row);return [180+(k-(inRow-1)/2)*gap,n<=5?210:120+r*204]};
  const foot=document.createElement('div');foot.className='arcFoot';
  const refresh=()=>{foot.innerHTML=`<button data-k="undo" ${undo&&past.length?'':'disabled'}>↩ تراجع ${ar(undo)}</button><button data-k="again">🔄 من جديد</button><button data-k="tube" ${extra?'disabled':''}>➕ أنبوب</button>`};
  foot.onclick=e=>{
   const k=e.target.closest('button')?.dataset.k;if(!k||won||fly)return;picked=-1;
   if(k==='undo'&&past.length&&undo){tubes=past.pop();undo--;used++}
   if(k==='again'){tubes=made.tubes.map(t=>t.slice());past=[];moves=0;undo=5;used=0;extra=false}
   if(k==='tube'&&!extra){extra=true;tubes.push([]);past=past.map(p=>[...p,[]])}
   ctx.tone(330);refresh()
  };
  s=stage(host,360,430,{label:'رتّب الألوان',foot:70,
   down(x,y){
    if(won||fly)return;const i=tubes.findIndex((_,k)=>{const [a,b]=place(k);return Math.abs(x-a)<31&&Math.abs(y-b)<98});if(i<0){picked=-1;return}
    if(picked<0){if(tubes[i].length){picked=i;ctx.tone(420)}return}
    if(i===picked){picked=-1;return}
    const from=picked,before=tubes.map(t=>t.slice()),col=tubes[from].at(-1);picked=-1;
    if(!canPour(tubes[from],tubes[i])){if(tubes[i].length){picked=i;ctx.tone(420)}else ctx.tone(160);return}
    const n=pour(tubes,from,i);past.push(before);moves++;fly={from,to:i,n,col,t:0};refresh()
   },
   step(dt){
    if(fly){fly.t+=dt*3.6;if(fly.t>=1){const f=fly;fly=null;ctx.tone(500+f.n*50);const [x,y]=place(f.to);if(sorted(tubes[f.to])&&tubes[f.to].length){ctx.sound('mix');s.burst(x,y-40,HUES[f.col],16)}if(solvedSort(tubes)){won=true;ctx.sound('win');for(let i=0;i<5;i++)s.burst(50+i*65,150,HUES[i],14);end()}}}
    top.score(moves)
   },
   draw(c,t){
    tubes.forEach((tube,i)=>{
     const [x,y]=place(i),up=picked===i?-16:0,hide=fly&&fly.to===i?fly.n:0;
     c.fillStyle='#ffffff1c';rr(c,x-24,y-84+up,48,168,22);c.fill();
     tube.slice(0,tube.length-hide).forEach((v,k)=>{const yy=y+76-(k+1)*37+up;c.save();rr(c,x-20,y-80+up,40,160,19);c.clip();c.fillStyle=HUES[v];c.fillRect(x-20,yy,40,38);c.fillStyle='#ffffff30';c.fillRect(x-20,yy,40,4);c.restore()});
     const n=tube.length-hide;if(n){const yy=y+76-n*37+up+19;c.fillStyle='#2a1440';for(const d of [-1,1])dot(c,x+d*7,yy,2.4,(t+i)%4<.12?.4:3.2);c.strokeStyle='#2a1440';c.lineWidth=1.8;c.beginPath();c.arc(x,yy+4,3.4,.2,Math.PI-.2);c.stroke()}
     c.strokeStyle=picked===i?'#ffe26a':'#ffffff70';c.lineWidth=3;rr(c,x-24,y-84+up,48,168,22);c.stroke();c.fillStyle='#ffffff80';rr(c,x-29,y-88+up,58,9,5);c.fill();
     if(tube.length===CAP&&sorted(tube)&&!hide)word(c,'✓',x,y-102+up,20,'#7dffcf')
    });
    if(fly){const [a,b]=place(fly.from),[d,e]=place(fly.to),k=fly.t;for(let i=0;i<fly.n;i++){const q=clamp(k*1.25-i*.08,0,1);c.fillStyle=HUES[fly.col];dot(c,a+(d-a)*q,b-70+(e-b)*q-Math.sin(q*Math.PI)*60,13)}}
    if(level===1&&!moves&&!won)word(c,'اضغط أنبوب وبعدها الأنبوب اللي تصب فيه',180,24,16,'#ffe9a8')
   }
  },ctx);
  refresh();host.append(foot);return s
 },
 ice(host,ctx){
  const level=ctx.level,m=makeIce(level);let [x,y]=m.start,moves=0,hint=2,helped=0,arrow=-1,anim=null,trail=[],s,won=false,from=null;
  const top=hud(host,{...ctx,best:0});top.mid('المرحلة '+ar(level)+' · أقل حل '+ar(m.par));host.querySelector('.arcBest').textContent='';
  const end=finish(ctx,()=>({score:level,level,stars:moves<=m.par&&!helped?3:moves<=m.par+4?2:1}),900);
  const S=Math.min(44,344/m.w),X=(360-S*m.w)/2,Y=14,H=S*m.h+28;
  const go=d=>{
   if(won||anim)return;const r=slide(m,x,y,d);if(r.x===x&&r.y===y)return ctx.tone(170);
   moves++;arrow=-1;trail.push([x,y]);anim={x,y,r,t:0,len:Math.abs(r.x-x)+Math.abs(r.y-y)};ctx.tone(360)
  };
  const foot=document.createElement('div');foot.className='arcFoot';
  const refresh=()=>{foot.innerHTML=`<button data-k="back" ${trail.length?'':'disabled'}>↩ خطوة</button><button data-k="again">🔄 من جديد</button><button data-k="hint" ${hint?'':'disabled'}>💡 ساعدني ${ar(hint)}</button>`};
  foot.onclick=e=>{
   const k=e.target.closest('button')?.dataset.k;if(!k||won||anim)return;
   if(k==='back'&&trail.length){[x,y]=trail.pop();arrow=-1}
   if(k==='again'){[x,y]=m.start;trail=[];moves=0;arrow=-1}
   if(k==='hint'&&hint){const p=routeIce(m,x,y);if(p){arrow=p[0];hint--;helped++}else flashNote('ارجع خطوة، من هني ما توصل')}
   ctx.tone(330);refresh()
  };
  const flashNote=t=>s.note(t,180,H/2,'#2a1044',18);
  s=stage(host,360,H,{label:'زحليقة الثلج',foot:70,
   down(a,b){from=[a,b]},up(a,b){if(!from)return;let dx=a-from[0],dy=b-from[1];from=null;if(Math.hypot(dx,dy)<14){dx=a-(X+(x+.5)*S);dy=b-(Y+(y+.5)*S);if(Math.hypot(dx,dy)<S*.6)return}go(Math.abs(dx)>Math.abs(dy)?dx>0?1:3:dy>0?2:0)},
   key(k){const d=['ArrowUp','ArrowRight','ArrowDown','ArrowLeft'].indexOf(k);if(d<0)return false;go(d);return true},
   step(dt){
    if(anim){anim.t+=dt*Math.max(2.4,11/anim.len);if(anim.t>=1){x=anim.r.x;y=anim.r.y;if(anim.r.won){won=true;ctx.sound('win');s.burst(X+(x+.5)*S,Y+(y+.5)*S,'#ffe26a',28);end()}else ctx.tone(220);anim=null;refresh()}}
    top.score(moves)
   },
   draw(c,t){
    c.fillStyle='#bfeaff';rr(c,X-9,Y-9,S*m.w+18,S*m.h+18,18);c.fill();
    for(let j=0;j<m.h;j++)for(let i=0;i<m.w;i++){const a=X+i*S,b=Y+j*S;c.fillStyle=(i+j)%2?'#e6f8ff':'#d6f1ff';c.fillRect(a,b,S+.5,S+.5);
     if(m.rock[j*m.w+i]){c.fillStyle='#7d93b8';rr(c,a+3,b+6,S-6,S-8,10);c.fill();c.fillStyle='#a9bcdb';rr(c,a+5,b+5,S-10,S-14,9);c.fill();c.fillStyle='#fff';dot(c,a+S/2,b+8,S*.34,5)}}
    const gx=X+(m.goal[0]+.5)*S,gy=Y+(m.goal[1]+.5)*S;c.fillStyle='#ffd84a55';dot(c,gx,gy,S*.46+Math.sin(t*4)*2);star(c,gx,gy,S*.3,'#ffb52e');
    let px=x,py=y;if(anim){const k=Math.min(1,anim.t);px=anim.x+(anim.r.x-anim.x)*k;py=anim.y+(anim.r.y-anim.y)*k}
    const cx=X+(px+.5)*S,cy=Y+(py+.5)*S;ctx.kid(c,cx,cy+S*.4,S*.98,t,false);
    if(arrow>=0&&!anim){c.save();c.translate(cx,cy);c.rotate(arrow*Math.PI/2);c.fillStyle='#ff4fa3';const u=S*.75+Math.sin(t*6)*4;c.beginPath();c.moveTo(0,-u-14);c.lineTo(12,-u);c.lineTo(-12,-u);c.fill();c.restore()}
    if(!moves&&level<3&&!won)word(c,'اسحب بإصبعك، تزحلق لين يوقفك حجر',180,Y+S*m.h-9,Math.min(15,S*m.w/19),'#2a4a7a')
   }
  },ctx);
  refresh();host.append(foot);return s
 },
 math(host,ctx){
  const top=hud(host,ctx),box=document.createElement('div');box.className='arcMath';host.append(box);
  let band=0,score=0,streak=0,left=60,q=null,lock=false,timer=0,dead=false;const P=ctx.party,rnd=P?P.rand(0):Math.random;let latin=!!ctx.latin;const dig=n=>latin?String(n):indic(n);
  const bands=['٦ – ٧ سنوات · جمع وطرح لين ١٠','٨ – ١٠ سنوات · أرقام أكبر وضرب','١١ – ١٥ سنة · ضرب وقسمة وخلطة'];
  box.innerHTML='<h3>كم عمرك؟</h3>'+bands.map((b,i)=>`<button class="arcBand${i===ctx.band?' on':''}" data-band="${i}">${b}</button>`).join('')+'<p>دقيقة وحدة. جاوب أكثر عدد تقدر عليه، والغلط ينقص ٥.</p><button class="arcDigits" data-digits></button>';
  const digitsBtn=()=>box.querySelector('[data-digits]').textContent=latin?'الأرقام: 123 · غيّرها إلى ١٢٣':'الأرقام: ١٢٣ · غيّرها إلى 123';digitsBtn();
  const show=()=>{
   q=sum(band,rnd);lock=false;
   box.innerHTML=`${P?'':`<div class="arcTime"><i style="width:${left/60*100}%"></i></div>`}<div class="arcQ" dir="rtl"><span>${dig(q.a)}</span><span>${q.op}</span><span>${dig(q.b)}</span><span>=</span><span>؟</span></div><div class="arcA">${q.choices.map((v,i)=>`<button data-v="${v}" style="--c:${HUES[i]}">${dig(v)}</button>`).join('')}</div><p class="arcCheer">${streak>2?'🔥 '+ar(streak)+' ورا بعض!':''}</p>`
  };
  const end=()=>{if(dead)return;dead=true;clearInterval(timer);ctx.sound('win');box.innerHTML='<h3>خلص الوقت!</h3>';setTimeout(()=>ctx.done({score}),700)};
  box.onclick=e=>{
   const b=e.target.closest('button');if(!b||dead)return;
   if('digits' in b.dataset){latin=!latin;ctx.setLatin?.(latin);return digitsBtn()}
   if(b.dataset.band){
    band=+b.dataset.band;ctx.pickBand?.(band);show();let at=Date.now();
    timer=setInterval(()=>{const now=Date.now();if(!document.hidden)left-=(now-at)/1000;at=now;const i=box.querySelector('.arcTime i');if(i)i.style.width=Math.max(0,left/60*100)+'%';top.mid('⏱ '+ar(Math.max(0,Math.ceil(left))));if(left<=0)end()},200);return
   }
   if(lock)return;lock=true;const ok=+b.dataset.v===q.v;
   if(ok){streak++;score+=10+Math.min(5,Math.floor(streak/3))*2;b.classList.add('ok');ctx.tone(440+Math.min(streak,8)*45)}
   else{streak=0;if(!P)score=Math.max(0,score-5);b.classList.add('no');box.querySelector(`[data-v="${q.v}"]`)?.classList.add('ok');ctx.tone(150)}
   top.score(score);P?.score(score);setTimeout(()=>{if(!dead)show()},ok?170:950)
  };
  // مع الربع: كل واحد بعمره، والوقت واحد للكل.
  if(P){band=ctx.band||0;show()}
  return {stop(){dead=true;clearInterval(timer)}}
 }
};
// ألعاب المراحل مع الربع: نفس المراحل ورا بعض، واللي يحل أكثر يفوز.
function series(host,id,ctx){
 let n=0,run,dead=false;const first=2+Math.floor(ctx.party.rand(0)()*6),
  next=()=>{run?.stop();host.replaceChildren();run=MAKERS[id](host,{...ctx,level:first+n,done(){if(dead)return;ctx.party.score(++n);next()}})};
 next();return{stop(){dead=true;run.stop()}}
}
export function mount(host,id,ctx){host.replaceChildren();return ctx.party&&(id==='sort'||id==='ice')?series(host,id,ctx):MAKERS[id](host,ctx)}
