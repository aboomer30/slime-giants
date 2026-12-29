// Solo challenge games. Loaded only when a player opens one. No network, no storage.
// Rules are plain classes so tests/arcade.mjs can play thousands of rounds without a screen.
import {TIMED,GIANT} from '../plaza/games.mjs';import {STAGED,stageOf,stars as starsAt} from './stages.mjs';export {STAGES,EVERY,STAGED,stageOf,gift} from './stages.mjs';
import {Sea,FISH,PEARLS,fish,pearl,oyster,jellyfish,litter,dhow,net,sea,waves} from './sea.mjs';
import {makeDiff,drawScene,hit,reach,howMany} from './diff.mjs';
import {Hops,Hopper} from './ghost.mjs';
import {Beat,band,stageArt,drum,balls,drumAt,LANES,LEAD} from './beat.mjs';
import {HUES,dark,rr,dot,star,face,word,hand,tapAt,WORLDS,WORLD,worldAt,backdrop,gate,obstacle,spring,magnet,rainbow,wall,heights,snowy,penguin} from './art.mjs';
export const seeded=seed=>{let a=seed>>>0;return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),TAU=Math.PI*2;
// Score needed for one, two and three stars. Tuned with tests/arcade.mjs.
export const STARS={blocks:[120,400,1000],merge:[500,1500,3000],run:[250,700,1500],stack:[8,18,32],math:[70,140,220],car:[150,450,850],sea:[250,600,1100],beat:[300,700,1300],track:[400,700,1000],ball:[0,150,600],show:[0,100,300],park:[0,100,150],hunt:[0,100,300],house:[0,30,60],fair:[1,20,40],cook:[1,220,340],abc:[60,160,280],secret:[1,2,3],freej:[10,60,130],ramadan:[20,80,150],winter:[40,180,380],isle:[0,40,120],pet:[40,90,140],jobs:[1,210,260],pens:[0,400,900]};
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
 // stage: صفوف ناقصة وفيها جواهر، والمرحلة تخلص لما تنفك كل الجواهر.
 constructor(rand=Math.random,stage=null){this.rand=rand;this.g=Array(64).fill(0);this.score=0;this.combo=0;this.over=false;this.won=false;this.n=0;this.gems=null;if(stage)this.setup(stage);this.deal()}
 setup({need,rows,wild,extra}){
  const r=this.rand,pick=n=>Math.floor(r()*n),hole=pick(7),full=[];
  for(let k=0;k<rows;k++){const y=7-k,h=wild?pick(7):hole,w=wild&&r()<.35?1:2;for(let x=0;x<8;x++)if(x<h||x>=h+w){this.g[y*8+x]=1+(x+y)%6;full.push(y*8+x)}}
  for(let k=0;k<extra;k++){const i=pick(5-Math.ceil(rows/2))*8+pick(8);if(!this.g[i])this.g[i]=1+pick(6)}
  this.gems=new Set;while(this.gems.size<Math.min(need,full.length))this.gems.add(full[pick(full.length)])
 }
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
  let gain=p.s.length;this.n++;
  if(n){this.combo++;gain+=10*n*(n+1)/2+(this.combo-1)*10;wipe(this.g,hit);if(!this.g.some(Boolean))gain+=80;if(this.gems)for(const i of [...this.gems])if(!this.g[i])this.gems.delete(i)}else this.combo=0;
  this.score+=gain;this.tray[i]=null;if(this.gems&&!this.gems.size)this.won=this.over=true;
  if(this.won)return {gain,lines:n,hit,before,clean:false};
  if(this.tray.every(t=>!t))this.deal();
  this.over=!this.tray.some(t=>t&&this.any(t.s));
  return {gain,lines:n,hit,before,clean:n>0&&!this.g.some(Boolean)}
 }
}

/* ---------- دمج السلايم ---------- */
export const RADII=[13,18,24,31,38,46,55,65,76,88,102];
// قنبلة الألوان: k = -1. تكبّر أول سلايم تلمسه وتفقّع الصغار اللي حوله.
export const BOMB=14,size=k=>k<0?21:RADII[k];
export class Merge{
 constructor(rand=Math.random,stage=null){
  this.goal=stage;this.made1=0;this.won=false;this.rand=rand;this.b=[];this.score=0;this.over=false;this.warn=0;this.top=0;this.wait=0;this.n=0;if(stage)for(let i=0;i<stage.pre;i++){const k=Math.floor(rand()*Math.min(4,stage.k-1)),r=RADII[k],x=40+i*280/Math.max(1,stage.pre-1||1);this.b.push({x,y:500-i%2*30,px:x,py:500-i%2*30,r,k,age:0})}
  this.next=this.roll();this.hold=this.roll()
 }
 roll(){return Math.floor(this.rand()*Math.min(5,3+Math.floor((this.top||0)/2)))}
 drop(x){
  if(this.over||this.wait>0)return false;
  const k=this.hold,r=size(k);x=clamp(x,16+r,344-r);
  this.b.push({x,y:74,px:x,py:74,r,k,age:0});this.hold=this.next;this.next=++this.n%BOMB?this.roll():-1;this.wait=.42;return true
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
    if(a.k===c.k||a.k<0||c.k<0){a.dead=c.dead=true;(this.made??=[]).push(a.k<0?[c,a]:[a,c]);continue}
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
   const bomb=c.k<0,k=a.k+1,x=(a.x+c.x)/2,y=(a.y+c.y)/2;let gain=k>10?200:k*(k+1)/2*2;
   if(bomb)for(const q of this.b)if(q.k>=0&&q.k<2&&Math.hypot(q.x-x,q.y-y)<100+q.r){q.dead=true;gain+=4;joined({k:q.k,x:q.x,y:q.y,gain:0,pop:true})}
   if(bomb)this.b=this.b.filter(q=>!q.dead);
   this.score+=gain;
   if(k<=10){this.top=Math.max(this.top,k);const r=RADII[k],nx=clamp(x,16+r,344-r),ny=Math.min(y,526-r);this.b.push({x:nx,y:ny,px:nx,py:ny,r,k,age:0,pop:1})}
   joined({k,x,y,gain,bomb});if(this.goal&&k===this.goal.k&&++this.made1>=this.goal.need)this.won=this.over=true
  }
  this.made=null
 }
}

/* ---------- نطّة السلايم ---------- */
export class Runner{
 // stage: مسافة وخط نهاية، وسرعة وعوائق على قد المرحلة.
 constructor(rand=Math.random,stage=null){this.stage=stage;this.won=false;this.x0=stage?.start||0;this.end=stage?this.x0+stage.need*20:1/0;this.rand=rand;this.x=this.x0;this.y=0;this.v=0;this.jumps=0;this.hearts=3;this.safe=0;this.stars=0;this.shield=false;this.items=[];this.far=this.x0+(stage?560:480);this.over=false;this.ground=true;this.mag=0;this.lift=0}
 get world(){return worldAt(this.x)}
 get speed(){return this.stage?this.stage.v0+(this.x-this.x0)*.004:Math.min(430,185+this.x*.012)}

 get score(){return Math.floor(this.x/20)+this.stars*5}
 jump(){if(this.over||this.jumps>1)return false;this.v=this.jumps?-560:-640;this.jumps++;this.ground=false;return true}
 plan(){
  while(this.far<this.x+900&&this.far<this.end-150){
   const s=this.speed,r=this.rand(),hard=clamp(this.x/14000,0,1),Q=this.stage;
   const gap=s*(Q?Q.gap:1.15-.28*hard)+this.rand()*s*.8;
   const kind=Q?Q.kinds[Math.floor(r*Q.kinds.length)]:r<.34?'puddle':r<.64?'box':r<.82+hard*.04?'tall':'bee';
   const w={puddle:46,box:34,tall:30,bee:34}[kind],h={puddle:10,box:34,tall:62,bee:26}[kind],up=kind==='bee'?96:0;
   this.items.push({t:kind,x:this.far,w,h,up});
   const arc=this.rand();
   if(kind==='bee')for(let i=0;i<4;i++)this.items.push({t:'star',x:this.far-40+i*30,w:20,h:20,up:14});
   else if(arc<.62)for(let i=0;i<5;i++)this.items.push({t:'star',x:this.far-58+i*30,w:20,h:20,up:78+34*Math.sin(i/4*Math.PI)});
   if(!this.shield&&this.rand()<.07)this.items.push({t:'shield',x:this.far+gap*.5,w:26,h:26,up:62});
   if(this.rand()<.05)this.items.push({t:'gem',x:this.far+gap*.55,w:24,h:24,up:128});
   if(this.rand()<.07)this.items.push({t:'mag',x:this.far+gap*.6,w:28,h:28,up:58});
   // نطاطة: ترفعه فوق العائق اللي بعدها، والنجوم على طريقه.
   if(this.far>this.x0+1500&&this.rand()<.12){const a=this.far+gap*.52,v=s*.95;this.items.push({t:'pad',x:a,w:50,h:10,up:0});for(let i=1;i<7;i++)this.items.push({t:'star',x:a+15+v*i/7,w:20,h:20,up:14+176*Math.sin(i/7*Math.PI)})}
   this.far+=gap+w
  }
 }
 step(dt,on=()=>{}){
  if(this.over)return;
  this.plan();this.x+=this.speed*dt;if(this.x>=this.end){this.won=this.over=true;return}this.safe-=dt;this.mag=Math.max(0,this.mag-dt);this.lift=Math.max(0,this.lift-dt);
  this.v+=1750*dt;this.y=Math.min(0,this.y+this.v*dt);
  if(this.y>=0&&this.v>0){this.v=0;this.jumps=0;this.ground=true}
  // Slightly generous hit box: 24 wide and 40 tall.
  const L=this.x-12,R=this.x+12,feet=-this.y,head=feet+40;
  for(const q of this.items){
   if(this.mag&&q.t==='star'&&!q.off&&q.x-this.x<210&&q.x>this.x-60){const k=Math.min(1,dt*9);q.x+=(this.x-6-q.x)*k;q.up+=(feet+12-q.up)*k}
   if(q.off||q.x>R||q.x+q.w<L||q.up>head||q.up+q.h<feet)continue;
   if(q.t==='star'){q.off=true;this.stars++;on('star',q);continue}
   if(q.t==='gem'){q.off=true;this.stars+=6;on('gem',q);continue}
   if(q.t==='shield'){q.off=true;this.shield=true;on('shield',q);continue}
   if(q.t==='mag'){q.off=true;this.mag=6;on('mag',q);continue}
   if(q.t==='pad'){if(this.ground||this.v>0){this.v=-830;this.jumps=1;this.ground=false;this.lift=1.15;on('pad',q)}continue}
   if(this.safe>0||this.lift>0)continue;
   q.off=q.t==='bee';this.safe=1.3;
   if(this.shield){this.shield=false;on('block',q);continue}
   this.hearts--;on('hit',q);if(!this.hearts)this.over=true
  }
  if(this.items.length>90)this.items=this.items.filter(q=>q.x>this.x-260)
 }
}

/* ---------- برج الكيك ---------- */
export class Stack{
 constructor(stage=null){this.stage=stage;this.won=false;this.layers=[{x:180,w:stage?.w||190}];this.score=0;this.perfect=0;this.over=false;this.spawn()}
 spawn(){const n=this.layers.length;this.m={w:this.layers[n-1].w,dir:n%2?1:-1,x:n%2?-10:370,gold:n%10===0};this.speed=this.stage?this.stage.v+n*this.stage.up:Math.min(400,150+n*6.5);if(this.stage&&n>this.stage.need)this.won=this.over=true}
 step(dt){if(this.over)return;const m=this.m;m.x+=m.dir*this.speed*dt;if(m.x>360-m.w/2+30)m.dir=-1;if(m.x<m.w/2-30)m.dir=1}
 drop(){
  if(this.over)return null;
  const top=this.layers.at(-1),m=this.m,off=m.x-top.x;
  if(Math.abs(off)>=m.w){this.over=true;return {miss:true,x:m.x,w:m.w}}
  if(Math.abs(off)<=5){
   this.perfect++;const w=m.gold?Math.min(190,top.w+50):this.perfect>=3?Math.min(190,top.w+10):top.w;
   this.layers.push({x:top.x,w,gold:m.gold});this.score+=m.gold?6:2;this.spawn();return {perfect:this.perfect,gold:m.gold}
  }
  this.perfect=0;const w=m.w-Math.abs(off),x=top.x+off/2;
  if(w<6){this.over=true;return {miss:true,x:m.x,w:m.w}}
  this.layers.push({x,w,gold:m.gold});this.score+=m.gold?3:1;this.spawn();
  return {gold:m.gold,cut:{x:off>0?x+w/2+Math.abs(off)/2:x-w/2-Math.abs(off)/2,w:Math.abs(off)}}
 }
}

/* ---------- اغلبوا العملاق ---------- */
// كلهم فريق واحد. الرمي بروحه، واللاعب يتحرك تحت العملاق ويبتعد عن الدواير الحمرا. ما فيه خسارة قلوب: اللي ينضرب يعلق شوي بس.
export class Boss{
 // kind رقم العملاق: ٠ يرمي سلايمات صغار، ١ نار بنص الأرض، ٢ ثلج وفيه مكان واحد آمن، ٣ يختفي ويطلع بمكان ثاني، ٤ فقاعة تحميه.
 constructor(rand=Math.random,W=360,H=520,kind=0){const more=Math.max(0,H-520);Object.assign(this,{rand,W,kind,act:null,special:6.5,side:0,minis:[],floor:H-34-more*.42,px:W/2,to:W/2,gx:W/2,gy:H>450?150+more*.16:112,t:0,ph:0,wx:0,a:rand()*TAU,b:rand()*TAU,score:0,shots:[],goo:[],gift:null,gifts:6,stun:0,safe:0,power:0,fire:.2,next:2.6,rage:false});this.fast=Math.max(620,(this.floor-this.gy-106)/.37)}
 get hidden(){return this.act?.k==='blink'&&this.act.t>.45&&this.act.t<1}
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
  this.move(dt*q,dt,on);
  for(const s of this.shots){
   s.y-=this.fast*dt;s.x+=s.v*dt;if(s.off)continue;
   const m=this.minis.find(m=>!m.off&&Math.hypot(m.x-s.x,m.y-s.y)<27);if(m){m.off=s.off=true;this.score+=20;on('mini',m);continue}
   if(s.y>this.gy+44||this.hidden)continue;s.off=true;const d=s.x-this.gx,b=this.act;
   if(b?.k==='bubble'){if(Math.abs(d)<92){this.score+=10;on('tick',s);if(--b.hp<=0){this.act=null;this.score+=60;on('pop',{x:this.gx,y:this.gy})}}continue}
   if(Math.abs(d)<68){const weak=Math.abs(d-this.wx)<25;this.score+=weak?20:10;on(weak?'weak':'hit',s)}else s.miss=true
  }
  this.shots=this.shots.filter(s=>!s.off&&s.y>-30);this.minis=this.minis.filter(m=>!m.off&&m.y<floor-8);
  if(!(this.act?.t<this.act?.at)&&(this.next-=dt*q)<=0){
   this.next=2+this.rand()*.9;const n=this.rand()<(this.rage?.6:.28)?3:1,at=[this.px+(this.rand()-.5)*30,this.px-86-this.rand()*20,this.px+86+this.rand()*20];
   for(let i=0;i<n;i++)if(at[i]>12&&at[i]<this.W-12)this.goo.push({x:at[i],t:0});on('warn')
  }
  for(const g of this.goo){
   const was=g.t;g.t+=dt;if(was<1.15&&g.t>=1.15){on('land',g);if(Math.abs(g.x-this.px)<33)this.hurt(on)}
  }
  this.goo=this.goo.filter(g=>g.t<1.6);
  if(this.gift){const g=this.gift;g.y+=95*dt;if(g.y>floor-66&&Math.abs(g.x-this.px)<36){this.gift=null;this.boost();on('gift',g)}else if(g.y>floor+10)this.gift=null}
  else if((this.gifts-=dt)<=0){this.gifts=9+this.rand()*4;this.gift={x:36+this.rand()*(this.W-72),y:this.gy+30}}
 }
 hurt(on){if(this.safe)return;this.stun=1.1;this.safe=2.6;on('hurt',{x:this.px})}
 // الحركة الخاصة: كل ٩ ثواني تقريباً، وقبلها تنبيه واضح ووقت كافي للهروب.
 move(z,dt,on){
  for(const m of this.minis){m.t+=dt;m.y+=52*dt;m.x+=Math.sin(m.t*3+m.p)*34*dt}
  if(!this.act){
   if((this.special-=z)>0)return;this.special=8.5+this.rand()*2;const k=this.kind,r=this.rand();
   if(k===0){for(let i=0;i<3;i++)this.minis.push({x:clamp(this.gx+(i-1)*74,30,this.W-30),y:this.gy+30,t:0,p:i*2});on('minis',{x:this.gx,y:this.gy});return}
   this.act=k===1?{k:'half',t:0,at:1.9,end:2.4,side:this.px<this.W/2?0:1}:k===2?{k:'gap',t:0,at:2.2,end:2.8,x:clamp(this.px+(r<.5?-1:1)*(70+this.rand()*this.W*.22),58,this.W-58)}:k===3?{k:'blink',t:0,at:0,end:1.2}:{k:'bubble',t:0,at:0,end:7,hp:8};
   on('act',this.act);return
  }
  const a=this.act,was=a.t;a.t+=dt;
  if(a.k==='blink'&&was<.7&&a.t>=.7){this.a+=Math.PI*(.6+this.rand()*.8);on('back',{x:this.gx,y:this.gy})}
  if(a.at&&was<a.at&&a.t>=a.at){on('boom',a);if(a.k==='half'?(this.px<this.W/2)===(a.side===0):Math.abs(this.px-a.x)>50)this.hurt(on)}
  if(a.t>=a.end)this.act=null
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
 constructor(rand=Math.random,stage=null){
  const {P}=TOWN,mess=stage?.goo??.12;this.loops=stage?LOOPS.slice(0,stage.cars):LOOPS;Object.assign(this,{rand,t:0,x:2.5*P,y:3*P,vx:0,vy:0,a:-Math.PI/2,want:null,score:0,n:0,spin:0,safe:0,fast:0,hit:0,goal:[2,2]});
  // النجوم والسلايم المسكوب والسهم السريع: أماكنها من رقم الجولة.
  this.stars=[];this.goo=[];this.zips=[];const r=seeded(Math.floor(rand()*1e9)),N=TOWN.N;
  for(let j=0;j<=N;j++)for(let i=0;i<N;i++)for(const up of [0,1]){const q=r(),at=k=>up?{x:j*P,y:(i+k)*P}:{x:(i+k)*P,y:j*P};if(q<.4)for(const k of [.36,.5,.64])this.stars.push({...at(k),off:0});else if(q<.4+mess)this.goo.push({...at(.5),off:0});else if(q<.5+mess)this.zips.push({...at(.5),off:0,up})}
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
  for(const l of this.loops){const q=traffic(l,this.t);if(near(q,31)&&!this.hit){const d=Math.hypot(this.x-q.x,this.y-q.y)||1;this.vx=(this.x-q.x)/d*210;this.vy=(this.y-q.y)/d*210;this.hit=.7;on('beep',q)}}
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
// hard من ٠ لين ١: الأرقام تكبر مع المراحل. بدونها كل الأرقام.
export function sum(band,rand=Math.random,hard=null){
 const n=(a,b)=>a+Math.floor(rand()*(b-a+1));let a,b,op,v;
 if(hard!==null){
  const h=(a,b)=>Math.round(a+(b-a)*hard),r=rand();
  if(band===0){op=r<.86-.36*hard?'+':'−';a=n(1,h(4,10));b=n(1,h(3,10));if(op==='−'&&b>a)[a,b]=[b,a];v=op==='+'?a+b:a-b}
  else if(band===1){if(r<.5-.16*hard){op='+';a=n(5,h(20,69));b=n(2,h(9,30));v=a+b}else if(r<.8-.12*hard){op='−';a=n(h(10,20),h(20,90));b=n(2,h(9,19));v=a-b}else{op='×';a=n(2,h(5,9));b=n(2,h(3,6));v=a*b}}
  else{if(r<.45){op='×';a=n(2,h(6,12));b=n(2,h(6,12));v=a*b}else if(r<.75){op='÷';b=n(2,h(5,12));v=n(2,h(6,12));a=b*v}else{op=rand()<.5?'+':'−';a=n(h(40,120),h(90,560));b=n(h(11,35),h(39,119));v=op==='+'?a+b:a-b}}
 }else if(band===0){op=rand()<.62?'+':'−';a=n(1,10);b=n(1,10);if(op==='−'&&b>a)[a,b]=[b,a];v=op==='+'?a+b:a-b}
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
const ar=String,indic=n=>Number(n).toLocaleString('ar-EG-u-nu-arab',{useGrouping:false});
// طول اللعبة على قد الشاشة، فما يبقى فراغ تحتها. W ثابت ٣٦٠.
export function tall(host,min,max,foot=20){const b=host.getBoundingClientRect(),w=host.closest('#arcHost')?Math.min(innerWidth,1120)-20:Math.min(b.width||360,innerWidth);return clamp(Math.round(360*(innerHeight-b.top-foot-46)/w),min,max)}
export const lying=()=>innerWidth>innerHeight*1.2;
// Shared stage: scaling, clock, touch, particles. A game supplies draw, step and handlers.
export function stage(host,W,H,game,ctx){
 const cv=document.createElement('canvas');cv.className='arcCanvas';cv.setAttribute('aria-label',game.label||'');cv.state=game.state;
 host.append(cv);
 let c,raf=0,last=0,time=0,scale=1,alive=true,idle=0,told=false;const bits=[],notes=[];
 function fit(){
  // تلفون بالعرض: الأزرار على الجنب، والارتفاع كله للعبة.
  const low=innerHeight<500&&lying(),box=host.getBoundingClientRect(),room=Math.max(ctx.party?200:260,innerHeight-box.top-(low?16:game.foot||20)-46);
  scale=Math.min((box.width||360)/W,room/H,2.8);
  const d=Math.min(2,devicePixelRatio||1);cv.style.width=W*scale+'px';cv.style.height=H*scale+'px';
  cv.width=Math.round(W*scale*d);cv.height=Math.round(H*scale*d);c=cv.getContext('2d');c.setTransform(scale*d,0,0,scale*d,0,0);c.direction='rtl'
 }
 const at=e=>{const b=cv.getBoundingClientRect();return [(e.clientX-b.left)/scale,(e.clientY-b.top)/scale]};
 let pointer=null;
 cv.onpointerdown=e=>{if(game.multi){if(ctx.party?.wait())return;idle=0;told=true;e.preventDefault();return game.down?.(...at(e))}if(pointer!==null||ctx.party?.wait())return;pointer=e.pointerId;idle=0;told=true;try{cv.setPointerCapture(pointer)}catch{}e.preventDefault();game.down?.(...at(e))};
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
  if(!document.hidden){time+=dt;if(!ctx.party?.wait())game.step?.(dt);
   // ما لمس شي: الصوت يعيد له الشرح مرة وحدة.
   if(!told&&!ctx.party&&(idle+=dt)>6){told=true;ctx.say?.('g-'+game.id)}}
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
// صورة هدف المرحلة، بالشريط فوق وبالكرت أول ما تبدا.
export function aimArt(cv,Q){
 const c=cv.getContext('2d'),z=cv.width/2,s=cv.width/88;c.clearRect(0,0,cv.width,cv.height);
 if(Q.id==='merge')face(c,z,z,36*s,HUES[Q.k],0,'wow');
 else if(Q.id==='boss')face(c,z,z,36*s,GIANTS[Q.kind].c,0);
 else if(Q.id==='sea'&&Q.kind==='one')fish(c,Q.want,z,z,28*s,1);
 else if(Q.id==='sea'&&Q.kind==='any'){fish(c,1,z+6*s,z-15*s,19*s,1);fish(c,0,z-6*s,z+16*s,19*s,2,-1)}
 else if(Q.id==='sea'&&Q.kind==='pearl')pearl(c,z,z,26*s,0);
 else if(Q.id==='sea'){c.save();c.translate(z,z);c.scale(2*s,2*s);litter(c,0,0,1,0);c.restore()}
 else if(Q.id==='blocks')gem(c,z,z,34*s);
 else if(Q.id==='run')flag(c,z-12*s,z+38*s,72*s,0);
 else word(c,Q.icon,z,z+2*s,(Q.icon.length>2?40:58)*s)
}
const gem=(c,x,y,r)=>{c.fillStyle='#fff';const p=(k,col)=>{c.fillStyle=col;c.beginPath();c.moveTo(x-r*.95*k,y-r*.25*k);c.lineTo(x-r*.5*k,y-r*.8*k);c.lineTo(x+r*.5*k,y-r*.8*k);c.lineTo(x+r*.95*k,y-r*.25*k);c.lineTo(x,y+r*.9*k);c.closePath();c.fill()};p(1.16,'#1b0c33');p(1,'#4fd8ff');c.fillStyle='#c9f6ff';c.beginPath();c.moveTo(x-r*.42,y-r*.25);c.lineTo(x-r*.15,y-r*.7);c.lineTo(x+r*.2,y-r*.7);c.lineTo(x+r*.36,y-r*.25);c.lineTo(x,y+r*.72);c.closePath();c.fill();c.fillStyle='#fff';dot(c,x-r*.35,y-r*.5,r*.13)};
// علم النهاية بمربعات، يرفرف.
const flag=(c,x,y,h,t)=>{c.fillStyle='#fff';rr(c,x-h*.05,y-h,h*.1,h,h*.05);c.fill();c.fillStyle='#ffd23f';dot(c,x,y-h,h*.08);const w=h*.13;for(let i=0;i<5;i++)for(let j=0;j<3;j++){c.fillStyle=(i+j)%2?'#24103c':'#fff';c.fillRect(x+h*.05+i*w,y-h*.93+j*w+Math.sin(t*5+i*.8)*h*.02*i,w+.5,w+.5)}};
export function hud(host,ctx,parts=''){
 const el=document.createElement('div'),Q=ctx.goal;el.className='arcHud'+(Q?' aim':'');
 // المرحلة: صورة الهدف، وكم باقي، والنجوم اللي بيده للحين.
 if(Q){
  el.innerHTML=`<span class="arcAim"><canvas width="88" height="88"></canvas><i><u></u></i><b></b></span><span class="arcMid">${parts}</span><span class="arcLeft"><s></s><s></s><s></s></span>`;host.append(el);aimArt(el.querySelector('canvas'),Q);
  const bar=el.querySelector('u'),num=el.querySelector('b'),st=el.querySelectorAll('.arcLeft s'),mid=el.querySelector('.arcMid');let was='';
  return{score(){},mid(h){if(mid.innerHTML!==h)mid.innerHTML=h},goal(n,of,left,plain){const k=[n,of,left].join();if(k===was)return;was=k;bar.style.width=clamp(n/of,0,1)*100+'%';num.textContent=plain?'':ar(Math.min(n,of))+'/'+ar(of);st.forEach((x,i)=>x.classList.toggle('on',i<left))}}
 }
 el.innerHTML=`<b class="arcScore">0</b><span class="arcMid">${parts}</span><span class="arcBest">${ctx.party?'':ctx.best?'أفضل نتيجة '+ar(ctx.best):'أول محاولة'}</span>`;
 host.append(el);let old=-1;
 return {goal(){},score(n){if(n!==old){old=n;el.querySelector('.arcScore').textContent=ar(n)}},mid(h){const m=el.querySelector('.arcMid');if(m.innerHTML!==h)m.innerHTML=h}}
}
// جولة مع الربع: نفس الترتيب عند الكل، والنتيجة تتجمع. اللي يخسر يبدأ من جديد على طول وما يقعد يتفرج.
function relay(ctx,make){
 const p=ctx.party;let n=0,bank=0,g=make(p?p.rand(0):ctx.goal?seeded(ctx.goal.seed):ctx.rand||Math.random),wait=false;
 return{get g(){return g},score(){const v=bank+g.score;p?.score(v);return v},
  end(solo){if(!p)return solo();if(wait)return;wait=true;setTimeout(()=>{bank+=g.score;g=make(p.rand(++n));wait=false},900)}}
}
const BACK=48;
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
const LANDS=[['#3b2a78','#4b2a86','#7a50c4'],['#5a1c2c','#7a2a1c','#ff8a4d'],['#5a8fd6','#9fd0f5','#ffffff'],['#8a3f86','#b0559f','#ffb3dd'],['#33205f','#4a2f86','#b58bff']];
// الألعاب المجسمة ثقيلة شوي، فتتحمل بروحها أول ما نحتاجها.
const heavy={},HEAVY={track:()=>import('../obby/raceway.mjs'),seek:()=>import('../obby/hide.mjs'),ball:()=>import('../obby/pitch.mjs'),show:()=>import('../obby/runway.mjs'),park:()=>import('../obby/park.mjs'),hunt:()=>import('../obby/pirate.mjs'),fair:()=>import('../obby/fair.mjs'),cook:()=>import('./cook.mjs'),abc:()=>import('./abc.mjs'),house:()=>import('../obby/house.mjs'),secret:()=>import('../obby/secret.mjs'),freej:()=>import('../obby/freej.mjs'),ramadan:()=>import('../obby/ramadan.mjs'),winter:()=>import('../obby/winter.mjs'),isle:()=>import('../obby/isle.mjs'),pet:()=>import('../obby/pet.mjs'),draw:()=>import('./draw.mjs'),jobs:()=>import('../obby/jobs.mjs'),pens:()=>import('../obby/pens.mjs')};
const fetchHeavy=id=>heavy[id]??=HEAVY[id]().catch(e=>{delete heavy[id];throw e});
export const warm=id=>{if(HEAVY[id])fetchHeavy(id).catch(()=>{})};
function solid(id,open){return(host,ctx)=>{
 let run,dead=false;const box=document.createElement('div');box.className='v3Wait';box.textContent='⏳';host.append(box);
 const go=()=>fetchHeavy(id).then(m=>{if(dead)return;box.remove();run=m[open](host,ctx)}).catch(()=>{if(dead)return;box.innerHTML='<p>ما تحمّلت اللعبة. تأكد من الاتصال.</p><button class="big">🔁</button>';box.querySelector('button').onclick=()=>{box.textContent='⏳';go()}});go();
 return{stop(){dead=true;run?.stop();box.remove()},boost(){run?.boost?.()}}
}}
export const garage=()=>fetchHeavy('track');
const MAKERS={
 track:solid('track','openRace'),seek:solid('seek','openHide'),ball:solid('ball','openBall'),show:solid('show','openShow'),park:solid('park','openPark'),hunt:solid('hunt','openHunt'),fair:solid('fair','openFair'),cook:solid('cook','openCook'),abc:solid('abc','openAbc'),house:solid('house','openHouse'),secret:solid('secret','openSecret'),freej:solid('freej','openFreej'),ramadan:solid('ramadan','openRamadan'),winter:solid('winter','openWinter'),isle:solid('isle','openIsle'),pet:solid('pet','openPet'),draw:solid('draw','openDraw'),jobs:solid('jobs','openJobs'),pens:solid('pens','openPens'),
 // إيقاع السلايم: سلايمات الطفل ترمي الكور على الطبول، واللحن من ضغطته.
 beat(host,ctx){
  const Q=ctx.goal,wide=lying(),W=wide?640:360,top=hud(host,ctx),H=wide?372:tall(host,460,720),secs=Q?Q.secs:TIMED.beat,R=relay(ctx,q=>new Beat(q,ctx.party?1e9:secs,Q)),all=Q&&(b=>{b.fill(secs+20);return b.count})(new Beat(seeded(Q.seed),secs,Q)),snd=band(()=>ctx.audio?.()),hit=[9,9,9],toss=[9,9,9];let s,pulse=0,shake=0,cheer=0;const thrown=new WeakSet;
  const end=finish(ctx,()=>{const k=Q&&R.g.hits/all,st=Q&&starsAt(Q,{k});return{score:R.g.score,combo:R.g.best,...Q?{won:st>0,stars:st}:{}}},900),ROOT=[0,0,7,5,0,0,5,7];
  // أول كورتين: الأغنية تنتظر الطفل لين يضغط.
  const wait=()=>{const g=R.g,q=!ctx.party&&g.hits<2&&g.notes.find(n=>!n.s);return q&&q.t-g.t<=.02?q:null};
  const play=l=>{
   const g=R.g,x=g.hit(l),p=drumAt(W,H,l);hit[l]=0;if(!x)return;
   if(x.k==='air')return snd.dum(.6);
   snd.note(x.n.d,x.fine);s.burst(p.x,p.y-8,x.n.gold?'#ffd84a':LANES[l],x.fine?14:7,x.fine?210:130);s.note(x.n.gold?'⭐ +'+ar(x.p):x.fine?'✨ +'+ar(x.p):'+'+ar(x.p),p.x,p.y-52,x.fine?'#fff3a0':'#fff',x.fine?25:20);
   if(x.lit){ctx.sound('win');cheer=1.2;s.burst(W/2,H*.4,'#ffd84a',30,300)}
  };
  s=stage(host,W,H,{label:'إيقاع السلايم',id:'beat',multi:true,state:()=>R.g,
   down(x){play(clamp(Math.floor((x-W/2)/(drumAt(W,H,1).x-drumAt(W,H,0).x)+1.5),0,2))},
   key(k){const l={ArrowLeft:0,ArrowDown:1,' ':1,ArrowRight:2}[k];if(l===undefined)return false;play(l);return true},
   step(dt){
    const g=R.g;pulse=Math.max(0,pulse-dt*4);shake=Math.max(0,shake-dt);cheer=Math.max(0,cheer-dt);for(let i=0;i<3;i++){hit[i]+=dt;toss[i]+=dt}
    if(!wait())g.step(dt,(k,q)=>{
     if(k==='beat'){const i=((q%8)+8)%8;if(i%2===0)pulse=1;if(i===0||i===3||i===5)snd.dum(i?.6:1);if(i===2||i===6)snd.tak();if(i===6&&(g.fever>0||g.t>34))snd.clap();if(i===0)snd.bass(ROOT[((q>>3)%8+8)%8]);if(g.fever>0&&i%2)snd.tak(.5)}
     else if(k==='miss')shake=.18;
    });
    for(const n of g.notes)if(n.t-g.t<LEAD&&!thrown.has(n)){thrown.add(n);toss[n.lane]=0}
    top.score(R.score());top.mid((ctx.party?'':'⏱️ '+ar(Math.max(0,Math.ceil(secs-Math.max(0,g.t)))))+(g.combo>2?' 🔥 '+ar(g.combo):''));if(Q)top.goal(g.hits,all,starsAt(Q,{k:1-g.missed/all}),true);if(g.over)R.end(end)
   },
   draw(c,t){
    const g=R.g;c.save();rr(c,0,0,W,H,24);c.clip();if(shake&&!ctx.reduce)c.translate(Math.sin(t*70)*2.5,0);
    stageArt(c,W,H,g,t,pulse);
    const Ty=Math.min(120,H*.2),r0=drumAt(W,H,1).r;
    // سلايماته فوق، كل واحد يرمي كور طبله وينط على الدقة.
    for(let l=0;l<3;l++){const x=W/2+(l-1)*r0*1.95,j=Math.max(0,1-toss[l]*3.4),z=r0*.62,b=Math.sin(pulse*Math.PI)*.08+j*.16;c.save();c.translate(x,Ty+z*.2);c.scale(1+b,1-b);if(!ctx.goods?.(c,0,-z*.55,z,t+l,l))face(c,0,-z*.6,z*.8,LANES[l],t+l,g.fever>0?'wow':'');c.restore()}
    balls(c,W,H,g,t);
    if(wide){ctx.kid?.(c,W*.09,H-34,H*.36,t,g.fever>0||hit.some(h=>h<.3))}
    const hold=wait();for(let l=0;l<3;l++)drum(c,W,H,l,t,hit[l],g.notes.some(n=>!n.s&&n.lane===l&&Math.abs(n.t-g.t)<.2));
    if(hold){const p=drumAt(W,H,hold.lane),k=tapAt(t,.9);c.strokeStyle='#ffe26a';c.lineWidth=5;c.beginPath();c.arc(p.x,p.y,p.r+14+Math.sin(t*6)*4,0,TAU);c.stroke();hand(c,p.x+12,p.y+8,k,1.1)}
    if(g.t<0&&!hold){c.globalAlpha=clamp(-g.t*3,0,1);word(c,'🥁',W/2,H*.46,74);c.globalAlpha=1}
    if(cheer){c.globalAlpha=Math.min(1,cheer*2);word(c,'🎉 ×'+ar(2),W/2,H*.42,46,'#fff3a0');c.globalAlpha=1}
    if(g.fever>0){c.fillStyle='#0004';rr(c,W/2-70,Ty+14,140,9,5);c.fill();c.fillStyle='#ffd84a';rr(c,W/2-70,Ty+14,140*g.fever/8,9,5);c.fill()}
    c.restore()
   }},ctx);
  return s
 },
 sea(host,ctx){
  const Q=ctx.goal,wide=lying(),W=wide?640:360,top=hud(host,ctx),H=wide?372:tall(host,500,720),secs=Q?Q.secs:TIMED.sea,R=relay(ctx,q=>new Sea(q,W,H,ctx.party?1e9:secs,Q)),had=ctx.fish||[];let s,shake=0,threw=0,fresh=null,held=0,done=false;const heard={},bag=[];
  const tell=k=>{if(!heard[k]){heard[k]=1;ctx.say?.(k)}},boom=k=>wide?.62*k:.8*k;
  const end=finish(ctx,()=>({score:R.g.score,fish:R.g.got,pearls:R.g.pearls,...Q?{won:done,stars:done?starsAt(Q,R.g):0}:{}}),900);
  s=stage(host,W,H,{label:'صيد البحر',id:'sea',state:()=>R.g,
   down(x,y){threw++;R.g.cast(x,y);s.ring={x,y,t:s.time}},
   key(k){const g=R.g;if(k==='ArrowLeft'||k==='ArrowRight'){g.cast(g.bx+(k==='ArrowLeft'?-70:70),g.depth(.5));threw++;return true}if(k===' '){g.cast(g.bx,g.depth(.6));threw++;return true}return false},
   step(dt){
    const g=R.g;if(!threw&&!ctx.party){g.t=0;}shake=Math.max(0,shake-dt);held=Math.max(0,held-dt);
    g.step(dt,(k,q)=>{
     if(k==='cast')ctx.tone(300);
     else if(k==='catch'){ctx.tone(520);s.burst(q.x,q.y,'#e8fbff',8,110)}
     else if(k==='empty'){ctx.tone(200);s.burst(q.x,q.y,'#e8fbff',4,70)}
     else if(k==='sting'){ctx.sound('catch');shake=.35;s.note('⚡',q.x,q.y,'#ffe26a',40);tell('a-jelly')}
     else if(k==='big'){ctx.sound('bell');s.note('💪',q.x,q.y,'#fff',40);tell('a-net')}
     else if(k==='fish'){bag.push({id:q.f.id,x:g.bx,t:-bag.length*.09});if(q.fresh&&!had[q.f.id]&&!ctx.party){fresh={f:q.f,t:0};ctx.sound('win');ctx.say?.('fi-'+q.f.id)}}
     else if(k==='pearl'){ctx.sound('win');s.burst(g.bx,g.top-14,'#fff',18,200);tell('a-pearl')}
     else if(k==='clean'){ctx.sound('bell');s.note('♻️',g.bx+44,g.top-30,'#fff',28);tell('a-clean')}
     else if(k==='many')s.note('×'+ar(q.n)+' 🎉',g.bx,g.top-86,'#fff3a0',30);
     else if(k==='land'){ctx.tone(700);s.note('+'+ar(q.p),g.bx,g.top-50,'#fff3a0',26)}
    });
    for(const b of bag)b.t+=dt*1.7;while(bag[0]?.t>1)bag.shift();if(fresh&&(fresh.t+=dt)>2.2)fresh=null;
    top.score(R.score());top.mid((ctx.party?'':'⏱️ '+ar(Math.max(0,Math.ceil(secs-g.t))))+(g.pearls&&!Q?' ⚪ '+ar(g.pearls):'')+(g.big?' 💪':''));if(Q){top.goal(g.made,Q.need,starsAt(Q,g));if(g.made>=Q.need&&!done){done=g.over=true;ctx.sound('win')}}if(g.over)R.end(end)
   },
   draw(c,t){
    const g=R.g,n=g.net,S=wide?.72:.95;c.save();rr(c,0,0,W,H,24);c.clip();if(shake)c.translate(Math.sin(t*70)*4,0);
    sea(c,W,H,g.top,g.floor,t);
    for(const q of g.shells)oyster(c,q.x,g.floor+12,wide?20:24,q,t);
    for(const q of g.junk)litter(c,q.x,q.y,q.k,q.t);
    for(const q of g.fish)fish(c,q.f.id,q.x,q.y,q.f.s,q.t,q.d);
    for(const q of g.jelly)jellyfish(c,q.x,q.y,15,q.t);
    if(g.gift){const y=g.gift.y,b=1+Math.sin(t*6)*.06;c.fillStyle='#ffffff40';dot(c,g.gift.x,y,24*b);c.strokeStyle='#fff';c.lineWidth=2.5;c.beginPath();c.arc(g.gift.x,y,24*b,0,TAU);c.stroke();net(c,g.gift.x,y-14,y+2,15,1,t,true)}
    if(n.s==='down'||n.s==='up'){net(c,n.x,g.top-20,n.y,g.R,n.s==='down'?.25+.75*clamp((n.y-g.top)/70,0,1):.45,t,g.big>0);
     n.held.forEach((q,i)=>{const x=n.x+(i%3-1)*g.R*.42,y=n.y+(i%2?6:-6)+Math.floor(i/3)*10;q.f?fish(c,q.f.id,x,y,q.f.s*.72,t*2+i,i%2?1:-1,-.6):q.pearl?pearl(c,x,y,9,t,q.pearl>1):litter(c,x,y,q.junk,t)})}
    if(g.stun){c.strokeStyle='#ffe26a';c.lineWidth=3;for(let i=0;i<4;i++){const a=t*20+i*1.6;c.beginPath();c.moveTo(n.x+Math.cos(a)*14,n.y+Math.sin(a)*14);c.lineTo(n.x+Math.cos(a+.3)*30,n.y+Math.sin(a+.3)*30);c.stroke()}}
    ctx.kid(c,g.bx+(wide?38:49),g.top-(wide?6:7)+Math.sin(t*1.8)*2.5,wide?42:52,t,false);dhow(c,g.bx,g.top,t,'#ff5d8f',boom(1));
    for(const b of bag){if(b.t<0)continue;const k=b.t;fish(c,b.id,b.x+(k-.5)*26,g.top-10-Math.sin(k*Math.PI)*62,FISH[b.id].s*.8,t,1,k*4)}
    waves(c,W,g.top,t);
    if(s.ring&&t-s.ring.t<.5){const k=(t-s.ring.t)*2;c.globalAlpha=1-k;c.strokeStyle='#fff';c.lineWidth=3;c.beginPath();c.arc(s.ring.x,s.ring.y,12+k*26,0,TAU);c.stroke();c.globalAlpha=1}
    // الإصبع يلحق سمكة ويضغط عليها لين يرمي الطفل أول شبكة.
    if(!threw&&!ctx.party){const q=[...g.fish].filter(q=>q.x>50&&q.x<W-50).sort((a,b)=>Math.abs(a.x-W/2)+Math.abs(a.y-H*.55)-Math.abs(b.x-W/2)-Math.abs(b.y-H*.55))[0];if(q){const p=tapAt(t,1.2);c.strokeStyle='#ffe26a';c.lineWidth=4;c.globalAlpha=.6+.4*Math.sin(t*7);c.beginPath();c.arc(q.x,q.y,q.f.s+12,0,TAU);c.stroke();c.globalAlpha=1;hand(c,q.x+4,q.y+6,p,1.1)}}
    // نوع يديد: كرت كبير وصوت باسمه.
    if(fresh){const k=Math.min(1,fresh.t*5,(2.2-fresh.t)*5),y=H*(wide?.5:.42);c.globalAlpha=k;c.save();c.translate(W/2,y);c.scale(.6+.4*k,.6+.4*k);c.fillStyle='#fff6df';rr(c,-86,-66,172,132,26);c.fill();c.strokeStyle='#ffc928';c.lineWidth=6;c.stroke();fish(c,fresh.f.id,0,-12,42,t);for(let i=0;i<5;i++)star(c,-64+i*32,-56,9,'#ffc928');c.restore();c.globalAlpha=1;if(k>.9)word(c,fresh.f.n,W/2,y+46,22,'#5a2c86')}
    c.restore();
    if(g.over)word(c,Q?done?'🎉':'⏱️':'🎣 '+ar(g.got.reduce((a,b)=>a+b,0)),W/2,H*.4,Q?80:44,'#fff3a0')
   }
  },ctx);
  // مع الربع: اللي صاده ينحفظ بألبومه لما تخلص الجولة.
  if(ctx.party){const stop=s.stop;s.stop=()=>{stop();ctx.haul?.(R.g.got,R.g.pearls)}}
  return s
 },
 boss(host,ctx){
  const Q=ctx.goal,p=ctx.party,wide=innerWidth>innerHeight*1.2,W=wide?640:360,top=hud(host,ctx),H=wide?372:tall(host,500,720),rand=p?p.rand(0):Math.random,kind=Q?Q.kind:Math.floor((p?rand():(ctx.wins||0)/GIANTS.length)*GIANTS.length+1e-6)%GIANTS.length,look=GIANTS[kind],g=new Boss(rand,W,H,kind);
  const secs=TIMED.boss,solo=Q?Q.hp:Math.round(GIANT*(.8+.05*Math.min(8,ctx.wins||0))/10)*10,team=()=>p?p.team():{hp:solo,done:g.score,mates:[]};
  let s,shake=0,squash=0,dead=0,over=false,fly=[],seen={},left=1;const heard={};
  const end=finish(ctx,()=>({score:g.score+(dead?Math.max(0,Math.round(secs-g.t))*10:0),won:!!dead,stars:Q?dead?starsAt(Q,g):0:dead?3:g.score>=solo*.7?2:g.score>=solo*.35?1:0}),dead?0:400);
  // آخر ضربة ممكن تجي من صاحبك أو بعد ما تنتهي الجولة، فالفوز يبين عند الكل بأي وقت.
  const life=()=>{const T=team();left=clamp(1-T.done/T.hp,0,1);if(left<=0&&!dead&&!over&&s){dead=s.time||.01;ctx.sound('win');for(let i=0;i<5;i++)s.burst(g.gx+(i-2)*30,g.gy+(i%2)*30,HUES[i*2],16,260);if(!p)setTimeout(end,1900)}return T};
  const X=i=>wide?[46,W-46,104][i]:[30,W-30,84][i];
  s=stage(host,W,H,{label:'اغلبوا العملاق',id:'boss',state:()=>g,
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
     else if(k==='mini'){ctx.tone(760);s.note('+20',q.x,q.y-14,'#fff3a0',20);s.burst(q.x,q.y,look.c,8,130)}
     else if(k==='tick'){ctx.tone(500);s.burst(q.x,q.y,'#bff7ff',3,80)}
     else if(k==='pop'){ctx.sound('win');s.note('+60',q.x,q.y+40,'#fff3a0',32);s.burst(q.x,q.y,'#bff7ff',26,260)}
     else if(k==='boom'){ctx.tone(120);shake=.25;for(let i=0;i<6;i++)s.burst(q.k==='half'?W/2*(q.side+(i+.5)/6):W*(i+.5)/6,g.floor-10,q.k==='half'?'#ffb52e':'#bff7ff',5,170)}
     else if(k==='back'){ctx.sound('bell');s.burst(q.x,q.y,look.c,20,220)}
     else if(k==='act'){ctx.tone(q.at?230:420);if(q.at&&!heard[q.k]){heard[q.k]=1;ctx.say?.('bs-'+q.k)}}
    });
    p?.score(g.score);const T=life();if(Q)top.goal(Q.hp*(1-left),Q.hp,starsAt(Q,g),true);if(left<.35&&!g.rage){g.rage=true;ctx.tone(170);s.note('😡',g.gx,g.gy-90,'#fff',44)}
    T.mates.forEach((m,i)=>{const n=m.n-(seen[m.id]??m.n);seen[m.id]=m.n;for(let k=0;k<Math.min(4,Math.ceil(n/20));k++)fly.push({x:X(i),y:g.floor-40,t:-k*.09,c:m.col})});
    for(const f of fly)f.t+=dt*2.1;fly=fly.filter(f=>f.t<1);
    top.score(g.score);top.mid(p?(g.power?'⚡':''):'⏱️ '+ar(Math.max(0,Math.ceil(secs-g.t)))+(g.power?' ⚡':''));
    if(!dead&&!p&&g.t>=secs){over=true;ctx.sound('bell');end()}
   },
   draw(c,t){
    if(p)life();c.save();rr(c,0,0,W,H,24);c.clip();if(shake)c.translate(Math.sin(t*75)*5,0);
    const b=c.createLinearGradient(0,0,0,H);b.addColorStop(0,g.rage&&!dead?'#6b1a4c':'#2d1b6b');b.addColorStop(1,g.rage&&!dead?'#ff7a59':'#8a5fd8');c.fillStyle=b;c.fillRect(-9,0,W+18,H);
    for(let i=0;i<14;i++)star(c,(i*97)%W,(i*61)%(H*.6),2+i%3,'#ffffff44');
    const land=LANDS[kind];for(let i=0;i<5;i++){c.fillStyle=land[0];dot(c,W*(i*.25),g.floor+8,W*.17,60+i%2*46)}
    c.fillStyle=land[1];c.fillRect(-9,g.floor-14,W+18,H);c.fillStyle=land[2];c.fillRect(-9,g.floor-14,W+18,10);
    if(!wide&&H-g.floor>60){c.fillStyle='#ffffff26';rr(c,40,g.floor+(H-g.floor)*.5-15,W-80,30,15);c.fill();for(const i of [-1,1]){c.beginPath();c.moveTo(W/2+i*(W/2-20),g.floor+(H-g.floor)*.5);c.lineTo(W/2+i*(W/2-34),g.floor+(H-g.floor)*.5-11);c.lineTo(W/2+i*(W/2-34),g.floor+(H-g.floor)*.5+11);c.fill()}c.fillStyle='#ffd23f';dot(c,clamp(g.to,56,W-56),g.floor+(H-g.floor)*.5,19);c.fillStyle='#fff3b0';dot(c,clamp(g.to,56,W-56)-5,g.floor+(H-g.floor)*.5-6,7,4)}
    // الحركة الخاصة تبين قبلها: الأحمر يحرق، والأخضر هو المكان الآمن.
    const A=g.act;if(A?.at&&!dead){const f=g.floor,z=Math.min(1,A.t/A.at),hot=A.t>=A.at,al=hot?.9*(1-(A.t-A.at)/(A.end-A.at)):.25+.25*z+.12*Math.sin(t*12),
      no=A.k==='half'?[[W/2*A.side,W/2]]:[[0,A.x-50],[A.x+50,W-A.x-50]],ok=A.k==='half'?[W/2*(1-A.side),W/2]:[A.x-50,100];
     for(const [x,w] of no){c.fillStyle=`rgba(255,${hot?170:60},${A.k==='half'?40:110},${al})`;c.fillRect(x,hot?g.gy+60:f-70,w,hot?f-g.gy-60:70)}
     c.fillStyle=`rgba(94,240,150,${.3+.15*Math.sin(t*8)})`;c.fillRect(ok[0],f-90,ok[1],90);c.strokeStyle='#7dffb4';c.lineWidth=4;c.setLineDash([10,8]);c.strokeRect(ok[0]+3,f-90,ok[1]-6,88);c.setLineDash([]);
     word(c,'👇',ok[0]+ok[1]/2,f-114+Math.sin(t*8)*7,34);
     if(!hot)for(const [x,w] of no)for(let u=x+22;u<x+w-6;u+=40){const y=g.gy+70+(f-g.gy-110)*z*z;if(A.k==='half'){c.fillStyle='#ff5a1f';dot(c,u,y,13,17);c.fillStyle='#ffd23f';dot(c,u,y+4,7,9)}else{c.fillStyle='#8fe3ff';c.beginPath();c.moveTo(u-10,y-22);c.lineTo(u+10,y-22);c.lineTo(u,y+20);c.fill();c.fillStyle='#ffffffb0';c.beginPath();c.moveTo(u-6,y-20);c.lineTo(u-1,y-20);c.lineTo(u-2,y+4);c.fill()}}}
    // العملاق
    const k=dead?t-dead:0,R=wide?66:82,x=g.gx+(dead?Math.sin(k*40)*Math.max(0,6-k*5):0),y=g.gy+Math.sin(t*2)*5+k*k*46,sx=1+squash*.07,sy=1-squash*.08;
    if((!dead||k<1.15)&&!g.hidden){
     const puff=A?.k==='blink'?clamp(A.t<.45?1-A.t/.45:(A.t-1)/.2,.05,1):1;
     c.save();c.translate(x,y);c.scale(puff,puff);c.scale(sx*(dead?1+k*.12:1),sy*(dead?1-k*.35:1));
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
     if(A?.k==='bubble'){c.fillStyle='#bff7ff40';dot(c,0,0,R*1.28,R*1.24);c.strokeStyle='#e4fcff';c.lineWidth=2+A.hp*.8;c.beginPath();c.ellipse(0,0,R*1.28,R*1.24,0,0,TAU);c.stroke();c.fillStyle='#ffffffb0';dot(c,-R*.6,-R*.75,R*.22,R*.12)}
     c.restore()
    }
    for(const m of g.minis){c.save();c.translate(m.x,m.y);c.rotate(Math.sin(m.t*4)*.2);face(c,0,0,17,look.c,t+m.p);c.restore()}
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
    if(g.t<5&&!dead){const h=Math.sin(t*2.6)*W*.26;c.globalAlpha=Math.min(1,5-g.t);hand(c,W/2+h,wide?g.floor-46:Math.min(H-74,g.floor+(H-g.floor)*.5-4),.8,.8);c.globalAlpha=1}
    if(dead)word(c,'غلبناه! 🎉',W/2,H*.62,40,'#fff3a0');else if(over)word(c,'قرّبنا!',W/2,H*.5,38,'#fff3a0');
    c.restore()
   }
  },ctx);
  s.boost=()=>{g.boost();ctx.sound('bell');s.note('💪',g.px,g.floor-90,'#ffe26a',38)};
  return s
 },
 blocks(host,ctx){
  const Q=ctx.goal,R=relay(ctx,q=>new Blocks(q,Q)),top=hud(host,ctx),H=lying()?474:tall(host,474,700),X=20,Y=8+(H-474)*.2,S=40,TY=Y+344,TH=H-TY-6;let drag=null,flash=[],s,placed=0,way=null;
  const end=finish(ctx,()=>({score:R.g.score,...Q?{won:R.g.won,stars:R.g.won?starsAt(Q,R.g):0}:{}}),1100);
  const cell=(c,x,y,z,col,al=1)=>{if(z<6)return;c.globalAlpha=al;c.fillStyle=dark(col,.35);rr(c,x+1,y+1,z-2,z-2,z*.22);c.fill();c.fillStyle=col;rr(c,x+2,y+1.5,z-4,z-6,z*.2);c.fill();c.fillStyle='#ffffff66';rr(c,x+z*.18,y+z*.13,z*.4,z*.13,z*.08);c.fill();c.globalAlpha=1};
  const size=p=>[Math.max(...p.s.map(q=>q[0]))+1,Math.max(...p.s.map(q=>q[1]))+1];
  const target=()=>{const p=R.g.tray[drag.i],[w,h]=size(p),x=Math.round((drag.x-w*S/2-X)/S),y=Math.round((drag.y-h*S-46-Y)/S);return R.g.fits(p.s,x,y)?[x,y]:null};
  // أول قطعة: الإصبع يسحبها لمكان يصير لها.
  const show1=()=>{if(way||placed)return way;for(let i=0;i<3;i++){const p=R.g.tray[i];if(!p)continue;for(let y=7;y>=0;y--)for(let x=2;x<8;x++)if(R.g.fits(p.s,x,y))return way={i,x,y}}return null};
  s=stage(host,360,H,{label:'مكعبات السلايم',id:'blocks',state:()=>R.g,
   down(x,y){if(R.g.over||y<TY-10)return;const i=clamp(Math.floor(x/120),0,2);if(R.g.tray[i]){drag={i,x,y};ctx.tone(300)}},
   move(x,y,held){if(drag&&held){drag.x=x;drag.y=y}},
   cancel(){drag=null},
   up(){
    if(!drag)return;const t=target(),i=drag.i,p=R.g.tray[i];drag=null;if(!t)return ctx.tone(150);
    placed++;const r=R.g.place(i,...t);ctx.tone(r.lines?560+r.lines*90:370);
    if(r.lines){
     for(let k=0;k<64;k++)if(r.hit.rows.includes(k>>3)||r.hit.cols.includes(k&7)){flash.push({x:k&7,y:k>>3,c:HUES[r.before[k]-1],t:0});if(k%2)s.burst(X+(k&7)*S+20,Y+(k>>3)*S+20,HUES[r.before[k]-1],3,130)}
     s.note(r.clean?'لوحة نظيفة! +'+ar(r.gain):R.g.combo>1?'كومبو ×'+ar(R.g.combo)+' +'+ar(r.gain):'+'+ar(r.gain),180,Y+t[1]*S+40,'#fff3a0',R.g.combo>1||r.clean?30:24)
    }
    if(R.g.over){ctx.sound(R.g.won?'win':'catch');R.end(end)}
   },
   step(dt){if(Q)top.goal(Q.need-R.g.gems.size,Q.need,starsAt(Q,R.g));for(const f of flash)f.t+=dt;flash=flash.filter(f=>f.t<.32);top.score(R.score());top.mid(R.g.combo>1?'🔥 ×'+ar(R.g.combo):'')},
   draw(c,t0){
    wall(c,360,H,t0,'#3f63b8','#2c1656');c.fillStyle='#22103f';rr(c,X-8,Y-8,336,336,18);c.fill();
    const show=drag&&target();
    for(let y=0;y<8;y++)for(let x=0;x<8;x++){c.fillStyle='#3d2468';rr(c,X+x*S+1.5,Y+y*S+1.5,S-3,S-3,9);c.fill();const v=R.g.g[y*8+x];if(v)cell(c,X+x*S,Y+y*S,S,R.g.over&&!R.g.won?'#8d80a6':HUES[v-1]);if(R.g.gems?.has(y*8+x))gem(c,X+x*S+20,Y+y*S+20+Math.sin(t0*4+x)*1.2,12.5)}
    for(const f of flash){const k=1-f.t/.32;cell(c,X+f.x*S+20*(1-k),Y+f.y*S+20*(1-k),S*k,f.c)}
    if(show)for(const [a,b] of R.g.tray[drag.i].s)cell(c,X+(show[0]+a)*S,Y+(show[1]+b)*S,S,HUES[R.g.tray[drag.i].c-1],.45);
    R.g.tray.forEach((p,i)=>{if(!p||drag?.i===i)return;const [w,h]=size(p),z=Math.min(36,108/Math.max(w,h),(TH-10)/h),ok=R.g.any(p.s);
     c.fillStyle='#ffffff0f';rr(c,5+i*120,TY,110,TH,18);c.fill();
     for(const [a,b] of p.s)cell(c,60+i*120-w*z/2+a*z,TY+TH/2-h*z/2+b*z,z,HUES[p.c-1],ok?1:.35)});
    if(drag){const p=R.g.tray[drag.i],[w,h]=size(p);for(const [a,b] of p.s)cell(c,drag.x-w*S/2+a*S,drag.y-h*S-46+b*S,S,HUES[p.c-1],.95)}
    const d=!placed&&!drag&&!R.g.over&&show1();if(d){const t=s.time%3,k=clamp((t-.5)/1.5,0,1),e=k*k*(3-2*k),p=R.g.tray[d.i],[w,h]=size(p),x0=60+d.i*120,y0=TY+TH/2,x1=X+(d.x+w/2)*S,y1=Y+(d.y+h)*S+30,x=x0+(x1-x0)*e,y=y0+(y1-y0)*e;
     for(const [a,b] of p.s)cell(c,X+(d.x+a)*S,Y+(d.y+b)*S,S,HUES[p.c-1],.25+.15*Math.sin(t*6));if(t>.4&&t<2.5)for(const [a,b] of p.s)cell(c,x-w*S/2+a*S,y-h*S-30+b*S,S,HUES[p.c-1],.8);hand(c,x,y,t>.3&&t<2.3?1:0,.9)}
    if(R.g.over)word(c,R.g.won?'🎉':'خلصت الأماكن!',180,Y+162,R.g.won?80:34,'#fff3a0')
   }
  },ctx);
  return s
 },
 merge(host,ctx){
  const Q=ctx.goal,R=relay(ctx,q=>new Merge(q,Q)),top=hud(host,ctx),H=lying()?540:tall(host,540,720),low=H>=590?62:0,O=(H-540-low)*.6;let aim=180,s,drops=0,held=false;
  const end=finish(ctx,()=>({score:R.g.score,...Q?{won:R.g.won,stars:R.g.won?starsAt(Q,{n:drops}):0}:{}}),1200),go=x=>{if(R.g.drop(x)){drops++;ctx.tone(260);if(R.g.hold<0){s.note('🌈',326,20+O,'#fff',30);if(!told){told=true;ctx.say?.('a-bomb')}}}};let told=false;
  const ball=(c,k,x,y,r,t,m)=>k<0?rainbow(c,x,y,r,t):face(c,x,y,r,HUES[k],t,m);
  s=stage(host,360,H,{label:'دمج السلايم',id:'merge',state:()=>R.g,
   down(x){aim=x;held=true},move(x){aim=x},up(x){aim=x;go(x)},
   key(k){if(k==='ArrowLeft')aim-=16;else if(k==='ArrowRight')aim+=16;else if(k===' ')go(aim);else return false;aim=clamp(aim,16,344);return true},
   step(dt){
    if(R.g.over)return;
    R.g.step(dt,m=>{if(m.pop){s.burst(m.x,m.y+O,HUES[m.k],8,120);return}ctx.tone(250+m.k*55);s.burst(m.x,m.y+O,HUES[Math.min(10,m.k)],8+m.k*2,120+m.k*18);if(m.bomb){ctx.sound('win');for(let i=0;i<5;i++)s.burst(m.x,m.y+O,HUES[i*2],9,260)}if(m.k>3||m.bomb)s.note('+'+ar(m.gain),m.x,m.y+O,'#fff3a0',18+m.k*2)});
    for(const q of R.g.b)if(q.pop)q.pop=Math.max(0,q.pop-dt*4);
    top.score(R.score());top.mid('');if(Q)top.goal(R.g.made1,Q.need,starsAt(Q,{n:drops}));if(R.g.over){ctx.sound(R.g.won?'win':'catch');R.end(end)}
   },
   draw(c,t){
    const demo=!drops&&!held;if(demo)aim=180+Math.sin(t*1.7)*96;
    wall(c,360,H,t,'#5a37a3','#2c1656');c.save();c.translate(0,O);
    c.fillStyle='#22103f';rr(c,6,96,348,440,26);c.fill();const g=c.createLinearGradient(0,104,0,526);g.addColorStop(0,'#33205f');g.addColorStop(1,'#553092');c.fillStyle=g;rr(c,16,104,328,422,16);c.fill();
    c.fillStyle='#ffffff0c';for(let i=0;i<12;i++)dot(c,(i*89)%310+25,(i*137)%400+115,6+i%4*5);
    c.setLineDash([9,9]);c.strokeStyle=R.g.warn>0?'#ff5d7f':'#ffffff44';c.lineWidth=3;c.beginPath();c.moveTo(18,104);c.lineTo(342,104);c.stroke();c.setLineDash([]);
    const r=size(R.g.hold),x=clamp(aim,16+r,344-r);
    if(!R.g.over){// غيمة تمسك السلايم وتمشي مع الإصبع
     c.strokeStyle='#ffffff30';c.lineWidth=3;c.setLineDash([4,9]);c.beginPath();c.moveTo(x,74+r);c.lineTo(x,520);c.stroke();c.setLineDash([]);
     const y=62-r-4;c.fillStyle='#d9ccf5';dot(c,x,y+3,34,11);c.fillStyle='#fff';dot(c,x,y,32,10);dot(c,x-13,y-7,14,11);dot(c,x+9,y-10,17,14);
     c.globalAlpha=R.g.wait>0?.45:1;ball(c,R.g.hold,x,62,r,t);c.globalAlpha=1}
    c.fillStyle='#ffffff18';rr(c,300,14,52,50,16);c.fill();ball(c,R.g.next,326,39,Math.min(17,size(R.g.next)),t);
    for(const q of R.g.b){const p=q.pop?1+Math.sin(q.pop*Math.PI)*.13:1;ball(c,q.k,q.x,q.y,q.r*p,t,q.pop?'wow':'');if(q.k>8)star(c,q.x,q.y-q.r*.62,q.r*.2)}
    if(demo){const p=tapAt(t,1.85,.6);hand(c,x,118,p,.95)}
    if(R.g.over)word(c,R.g.won?'🎉':'امتلأ الحوض!',180,250,R.g.won?80:36,'#fff3a0');
    c.restore();
    // سلّم الأحجام: كل اثنين متشابهين يصيرون اللي بعده.
    if(low){const n=Math.min(10,Math.max(4,R.g.top+1,Q?Q.k:0));for(let i=0;i<=n;i++){const X=26+i*(308/n),on=i<=R.g.top,y=H-30;c.globalAlpha=on||i<3||Q?.k===i?1:.35;if(Q?.k===i){c.strokeStyle='#ffe26a';c.lineWidth=4;c.beginPath();c.arc(X,y,Math.min(19,106/n,9+i*1.8)+5+Math.sin(t*5)*1.5,0,TAU);c.stroke()}face(c,X,y,Math.min(19,106/n,9+i*1.8),HUES[i],t);c.globalAlpha=1;if(i<n){c.fillStyle='#ffffff90';const q=X+154/n;c.beginPath();c.moveTo(q+4,y);c.lineTo(q-3,y-5);c.lineTo(q-3,y+5);c.fill()}}}
   }
  },ctx);
  return s
 },
 car(host,ctx){
  const Q=ctx.goal,p=ctx.party,wide=innerWidth>innerHeight*1.2,W=wide?640:360,H=wide?372:clamp(Math.round(360*(innerHeight-150)/Math.min(innerWidth-20,500)),520,640),V=wide?{x:150,y:0,w:490,h:372}:{x:0,y:0,w:360,h:H-140},J=wide?{x:75,y:270,r:56}:{x:180,y:H-70,r:56},top=hud(host,ctx),g=new Car(p?p.rand(0):Q?seeded(Q.seed):Math.random,Q),secs=Q?Q.secs:TIMED.car,{N,P,R}=TOWN;
  const cam={x:g.x,y:g.y},col=ctx.col||p?.col||'#ff7a3d',folk=(c,x,y,z,i)=>ctx.folk?ctx.folk(c,x,y,z,i):face(c,x,y-z*.35,z*.35,HUES[i%HUES.length],0),jar=(c,x,y,z,t,i)=>ctx.goods?.(c,x,y,z*.5,t,i)||face(c,x,y,z*.4,HUES[i%HUES.length],t);
  let s,on=!!p,finger=null,shake=0,over=false,glad=[],told=false;const end=finish(ctx,()=>{const won=Q&&g.n>=Q.need;return{score:g.score,n:g.n,...Q?{won,stars:won?starsAt(Q,g):0}:{}}},900);
  // إصبع على الدائرة يسوق مثل المراحل، وإصبع على الخريطة تمشي له السيارة.
  const sx=x=>x-cam.x+V.x+V.w/2,sy=y=>y-cam.y+V.y+V.h*.54,inMap=(x,y)=>x>=V.x&&y<V.y+V.h;
  const steer=()=>{if(!finger){if(finger===null)g.want=null;return}const [bx,by]=finger.map?[sx(g.x),sy(g.y)]:[J.x,J.y],x=finger.x-bx,y=finger.y-by,d=Math.hypot(x,y);if(d<(finger.map?14:9))g.want=null;else g.aim(x,y,finger.map?1:clamp(d/34,.45,1))};
  s=stage(host,W,H,{label:'سيارة التوصيل',id:'car',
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
    p?.score(g.score);top.score(g.score);top.mid((p?'':'⏱️ '+ar(Math.max(0,Math.ceil(secs-g.t)))+' ')+(Q?'':'📦 '+ar(g.n))+(g.fast?' ⚡':''));if(Q)top.goal(g.n,Q.need,starsAt(Q,g));
    if(!p&&!told&&secs-g.t<10){told=true;ctx.tone(520)}
    if(!p&&(g.t>=secs||Q&&g.n>=Q.need)){over=true;g.want=null;ctx.sound('win');end()}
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
    for(const l of g.loops){const q=traffic(l,g.t);if(see(q.x,q.y))wagon(c,q.x,q.y,q.a,['#ffd23f','#5fd0ff','#ff8ccb','#9be86b','#ffffff'][LOOPS.indexOf(l)],t,{small:true})}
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
    const w=g.want,k=w&&finger!==undefined||w?30:0,ang=on?0:t*1.6,kx=J.x+(w?w.x*k:on?0:Math.cos(ang)*24),ky=J.y+(w?w.y*k:on?0:Math.sin(ang)*24);c.fillStyle='#1b0c3366';dot(c,kx,ky+4,26);c.fillStyle='#ffd23f';dot(c,kx,ky,25);c.fillStyle='#fff3b0';dot(c,kx-6,ky-8,9,5);if(!on)hand(c,kx,ky,.8,.85);
    if(over&&!p)word(c,Q?g.n>=Q.need?'🎉':'⏱️':'🏁',V.x+V.w/2,V.y+V.h/2,80);
    c.restore()
   }
  },ctx);
  host.querySelector('.arcCanvas').car=g;return s
 },
 run(host,ctx){
  const Q=ctx.goal,wide=lying(),R=relay(ctx,q=>new Runner(q,Q)),top=hud(host,ctx),W=wide?640:360,H=wide?372:tall(host,450,720),G=Math.round(wide?H*.8:H*(.8-.16*clamp((H-450)/200,0,1))),PX=wide?130:90;let started=!!ctx.party,s,shake=0,was=Math.floor(R.g.x/WORLD);const heard={},tape=ctx.party?null:new Hops(R.g.x0),V=ctx.versus,pal=V&&new Hopper(V.path,R.g.x0-BACK);
  const end=finish(ctx,()=>({score:R.g.score,...Q?{won:R.g.won,stars:R.g.won?starsAt(Q,R.g):0}:{},tape:tape&&{stage:Q?ctx.level:0,seed:Q?0:ctx.seed||0,score:R.g.score,path:tape.end(R.g.x)}}),1000),tell=k=>{if(!heard[k]&&!ctx.party){heard[k]=1;ctx.say?.(k)}};
  const hop=()=>{if(!started){started=true;ctx.tone(400);if(R.g.jump())tape?.add('j',R.g.x);return}if(R.g.jump()){tape?.add('j',R.g.x);ctx.tone(R.g.jumps>1?520:400)}};
  // قبل ما يبدأ: الطفل يشوف نفسه ينط وحدة، وبعدها وحدة بالهوا، والإصبع يضغط معاه.
  const demo=t=>{const k=t%3.4,j=(a,h,d)=>k>a&&k<a+d?h*4*((k-a)/d)*(1-(k-a)/d):0,first=j(.5,88,.7),two=k>1.75&&k<2.95?(k<2.1?88*(1-((k-2.12)/.37)**2):88+44-(k-2.42)**2*430):0;return{y:Math.max(first,two,0),p:Math.max(0,1-Math.abs(k-.5)*7,1-Math.abs(k-1.75)*7,1-Math.abs(k-2.1)*7)}};
  s=stage(host,W,H,{label:'نطّة السلايم',id:'run',state:()=>R.g,down:hop,key(k,e){if((k===' '||k==='ArrowUp')&&!e.repeat){hop();return true}return k===' '||k==='ArrowUp'},
   step(dt){
    if(!started||R.g.over)return;shake=Math.max(0,shake-dt);
    R.g.step(dt,(k,q)=>{
     const x=PX+q.x-R.g.x,y=G-q.up-q.h/2;
     if(k==='star'){ctx.tone(700);s.burst(x,y,'#ffe26a',5,90)}else if(k==='gem'){ctx.sound('bell');s.note('+30',x,y,'#8ff3ff',24);s.burst(x,y,'#8ff3ff',14)}
     else if(k==='shield')ctx.sound('mix');else if(k==='mag'){ctx.sound('bell');s.note('🧲',x+30,G-150,'#fff',38);tell('a-magnet')}
     else if(k==='pad'){tape?.add('p',R.g.x);ctx.tone(300);setTimeout(()=>ctx.tone(620),90);s.burst(PX,G-8,WORLDS[R.g.world].pad,12,190)}
     else{ctx.sound('catch');shake=.25;s.burst(PX,G-24,k==='block'?'#9ff4ff':'#ff6b8e',14)}
    });
    if(pal&&!pal.over&&(pal.step(dt,R.g.x-BACK),pal.over)&&!R.g.over){ctx.sound('bell');s.burst(PX,G-60,'#d9c6ff',18,220);tell('du-pass')}
    const w=Math.floor(R.g.x/WORLD);if(w!==was){if(w>was){ctx.sound('bell');s.note(WORLDS[w%4].art,W/2,H*.3,'#fff',64);for(let i=0;i<4;i++)s.burst(PX+i*16,G-60-i*20,HUES[i*2],9,220);tell('w-'+WORLDS[w%4].k)}was=w}
    top.score(R.score());top.mid('❤️'.repeat(R.g.hearts)+(R.g.shield?' 🫧':'')+(R.g.mag?' 🧲':''));if(Q)top.goal(Math.floor((R.g.x-R.g.x0)/20),Q.need,starsAt(Q,R.g),true);if(R.g.over){if(R.g.won){ctx.sound('win');for(let i=0;i<5;i++)s.burst(W*(i+.5)/5,G*.5,HUES[i*2],16,240)}R.end(end)}
   },
   draw(c,t){
    const x=R.g.x,w=Math.floor(x/WORLD),D=!started&&demo(t);
    c.save();c.beginPath();rr(c,0,0,W,H,24);c.clip();if(shake)c.translate(Math.sin(t*70)*4,0);
    backdrop(c,w%4,W,H,G,x,t);
    // العالم الجاي يبين ورا البوابة قبل ما يوصله.
    for(const n of [w,w+1]){const a=PX+n*WORLD-x;if(!n||a<-60||a>W+60)continue;if(a<W){c.save();c.beginPath();c.rect(n===w?-9:a,0,n===w?a+9:W-a+9,H);c.clip();backdrop(c,(n===w?n-1:n)%4,W,H,G,x,t);c.restore()}gate(c,a,G,n%4,t)}
    for(const q of R.g.items){
     const a=PX+q.x-x;if(q.off||a<-60||a>W+40)continue;const y=G-q.up,n=worldAt(q.x);
     if(q.t==='star')star(c,a+10,y-10,11+Math.sin(t*6+q.x)*1.5);
     else if(q.t==='gem'){c.fillStyle='#4fd8ff';c.beginPath();c.moveTo(a,y-14);c.lineTo(a+12,y-26);c.lineTo(a+24,y-14);c.lineTo(a+12,y);c.fill();c.fillStyle='#ffffffaa';dot(c,a+9,y-16,3)}
     else if(q.t==='shield'){c.strokeStyle='#fff';c.lineWidth=3;c.beginPath();c.arc(a+13,y-13,14,0,TAU);c.stroke();c.fillStyle='#ffffff66';dot(c,a+13,y-13,13);c.fillStyle='#fff';dot(c,a+8,y-19,4)}
     else if(q.t==='mag'){c.fillStyle='#ffffff55';dot(c,a+14,y-14,22+Math.sin(t*6)*2);magnet(c,a+14,y-15,14,t)}
     else if(q.t==='pad')spring(c,n,a,y,q.w,t);
     else obstacle(c,q.t,n,a,y,q.w,q.h,t)
    }
    if(Q){const a=PX+R.g.end-x;if(a<W+60&&a>-60){c.fillStyle='#ffffff55';c.fillRect(a-3,G-2,60,8);flag(c,a,G+4,128,t)}}
    // شبح صاحبي يركض وراي بشوي، عشان ما يغطي العوائق. وين ما وقف يقعد، وأنا أكمل.
    if(pal){const a=PX+pal.x-x;if(a>-60&&a<W+60)V.draw(c,a,G+4+pal.y,56,t*2.2,started&&!pal.over&&pal.y>=0,pal.over)}
    const y=D?-D.y:R.g.y;c.fillStyle='#00000026';dot(c,PX,G+5,Math.max(8,20+y*.06),5);
    if(R.g.mag){for(let i=0;i<3;i++){const k=(t*1.4+i/3)%1;c.globalAlpha=k*.7;c.strokeStyle='#ff6b8e';c.lineWidth=3;c.beginPath();c.arc(PX,G-24+y,96*(1-k)+20,0,TAU);c.stroke()}c.globalAlpha=1}
    if(!(R.g.safe>0&&!R.g.over&&Math.floor(t*14)%2))ctx.kid(c,PX,G+4+y,58,t*2.2,started&&R.g.ground&&!R.g.over);
    if(R.g.world===1&&w%4===1){c.strokeStyle='#ffffffb0';c.lineWidth=2.5;c.beginPath();c.arc(PX,G-34+y,25,0,TAU);c.stroke()}
    if(R.g.shield){c.strokeStyle='#d5fbffcc';c.lineWidth=3;c.beginPath();c.arc(PX,G-24+y,35,0,TAU);c.stroke()}
    if(D){obstacle(c,'box',w%4,PX+92,G,34,34,t);for(let i=0;i<5;i++)star(c,PX+66+i*22,G-86-34*Math.sin(i/4*Math.PI),10);hand(c,W*.6,G+Math.min(60,(H-G)*.35),D.p,1.15)}
    c.restore();
    if(R.g.over)word(c,Q?R.g.won?'🎉':'💪':'كفو! '+ar(Math.floor(x/20))+' متر',W/2,G*.4,Q?80:32,'#fff3a0')
   }
  },ctx);
  return s
 },
 stack(host,ctx){
  const Q=ctx.goal,R=relay(ctx,()=>new Stack(Q)),top=hud(host,ctx),LH=27,H=lying()?520:tall(host,520,720),B=Math.round(H-50-(H-520)*.55);let cam=0,falls=[],s,told=false;
  const end=finish(ctx,()=>({score:R.g.score,...Q?{won:R.g.won,stars:R.g.won?starsAt(Q,R.g.layers.at(-1)):0}:{}}),1000);
  const drop=()=>{
   const n=R.g.layers.length,r=R.g.drop();if(!r)return;const y=()=>B-n*LH+cam;
   if(r.perfect){ctx.tone(440+Math.min(8,r.perfect)*60);s.note(r.gold?'+6 ⭐':r.perfect>2?'×'+ar(r.perfect)+' ✨':'✨',180,y()-26,'#fff3a0',r.gold?36:30);s.burst(R.g.layers.at(-1).x,y(),'#fff3a0',r.gold?30:12,r.gold?260:170);if(r.gold)ctx.sound('win')}
   else if(r.miss){falls.push({...r,y:n*LH,v:0,c:n});ctx.sound('catch');R.end(end)}
   else{falls.push({...r.cut,y:n*LH,v:0,c:n});ctx.tone(r.gold?620:300);if(r.gold)s.burst(180,y(),'#ffd23f',14)}
   if(R.g.won){ctx.sound('win');for(let i=0;i<6;i++)s.burst(40+i*56,H*.35,HUES[i],16,240);R.end(end)}
   if(R.g.m.gold&&!R.g.over&&!told){told=true;ctx.say?.('a-gold')}
  };
  s=stage(host,360,H,{label:'برج الكيك',id:'stack',state:()=>R.g,down:drop,key(k,e){if(k!==' ')return false;if(!e.repeat)drop();return true},
   step(dt){R.g.step(dt);const fit=Math.floor((B-150)/LH);cam+=(Math.max(0,(R.g.layers.length-fit)*LH)-cam)*Math.min(1,dt*5);for(const f of falls){f.v+=900*dt;f.y-=f.v*dt}falls=falls.filter(f=>f.y>-900);top.score(R.score());top.mid(R.g.perfect>1?'✨ ×'+ar(R.g.perfect):'');if(Q)top.goal(R.g.layers.length-1,Q.need,starsAt(Q,R.g.layers.at(-1)))},
   draw(c,t){
    c.save();rr(c,0,0,360,H,24);c.clip();heights(c,360,H,cam,t);
    // الطاولة والصحن
    c.fillStyle='#b9713f';rr(c,-20,B+46+cam,400,H,10);c.fill();c.fillStyle='#d99a63';c.fillRect(-20,B+46+cam,400,9);c.fillStyle='#e3d6f5';dot(c,180,B+42+cam,152,17);c.fillStyle='#fff';dot(c,180,B+37+cam,150,15);
    const layer=(x,w,n,h=0,gold=false)=>{const y=B-(h||n*LH)+cam;if(y>H+20||y<-40)return;const col=gold?'#ffc928':HUES[n%8];c.fillStyle=dark(col,.35);rr(c,x-w/2,y,w,LH,8);c.fill();c.fillStyle=col;rr(c,x-w/2,y,w,LH-6,8);c.fill();c.fillStyle='#fff';rr(c,x-w/2,y-2,w,8,5);c.fill();for(let i=6;i<w-4;i+=19)dot(c,x-w/2+i,y+6,5,4+i%3);
     if(gold){for(let i=0;i<Math.floor(w/34);i++)star(c,x-w/2+20+i*34,y+14,6+Math.sin(t*6+i)*1.5,'#fff')}else{c.fillStyle='#ffffffb0';for(let i=14;i<w-8;i+=26)dot(c,x-w/2+i,y+16+(i+n)%3,2)}};
    R.g.layers.forEach((l,i)=>layer(l.x,l.w,i,0,l.gold));for(const f of falls)layer(f.x,f.w,f.c,f.y);
    const n=R.g.layers.length,l=R.g.layers.at(-1),y=B-(n-1)*LH+cam,m=R.g.m;
    if(R.g.over){const x=l.x;c.strokeStyle='#fff';c.lineWidth=5;c.beginPath();c.moveTo(x,y-4);c.lineTo(x,y-26);c.stroke();c.fillStyle='#ff9a3c';dot(c,x,y-33,6,10+Math.sin(t*12)*2);c.fillStyle='#fff3a0';dot(c,x,y-31,3,5);word(c,ar(n-1)+' 🎂',180,H*.2,46,'#fff3a0')}
    else{// أول ثلاث طبقات: مكانها يلمع أخضر إذا صارت فوقه بالضبط.
     const off=Math.abs(m.x-l.x),near=off<26;
     if(n<4){c.strokeStyle=near?'#5dff9b':'#ffffff90';c.lineWidth=near?4:3;c.setLineDash(near?[]:[8,7]);rr(c,l.x-l.w/2,y-LH,l.w,LH-3,8);c.stroke();c.setLineDash([])}
     layer(m.x,m.w,n,0,m.gold);
     if(m.gold){c.globalAlpha=.4+.3*Math.sin(t*8);c.strokeStyle='#fff3a0';c.lineWidth=5;rr(c,m.x-m.w/2-4,y-LH-5,m.w+8,LH+6,11);c.stroke();c.globalAlpha=1}
     if(n<3)hand(c,250,Math.min(H-84,y+74),near?1:0,1.1)}
    c.restore()
   }
  },ctx);
  return s
 },
 sort(host,ctx){
  const level=ctx.level,made=makeSort(level);let tubes=made.tubes.map(t=>t.slice()),picked=-1,past=[],undo=5,used=0,extra=false,moves=0,fly=null,s,won=false;
  const top=hud(host,{...ctx,best:0});top.mid('⭐ '+ar(level));host.querySelector('.arcBest').textContent='';
  const end=finish(ctx,()=>({score:level,level,stars:extra||used>3?1:used?2:3}),900);
  const H=lying()?430:tall(host,430,640,78);
  // طول الأنبوب على قد الشاشة. z ارتفاع اللون الواحد.
  const box=()=>{const rows=tubes.length<=5?1:2,h=(H-14)/rows;return{h,z:clamp((h-62)/4,34,rows>1?54:80)}};
  const place=i=>{const n=tubes.length,row=n<=5?n:Math.ceil(n/2),r=Math.floor(i/row),k=i%row,inRow=r?n-row:row,gap=Math.min(68,346/row),{h}=box();return [180+(k-(inRow-1)/2)*gap,12+h*(r+.5)+8]};
  // أول مرحلتين: الإصبع يوري الصبّة الجاية من الحل.
  let tip=null,tipOf=null;const next=()=>{if(level>2||won||fly)return null;if(tipOf!==tubes){tipOf=tubes;tip=solveSort(tubes)?.[0]||null}return tip};
  const foot=document.createElement('div');foot.className='arcFoot';
  const refresh=()=>{foot.innerHTML=`<button data-k="undo" aria-label="تراجع" ${undo&&past.length?'':'disabled'}>↩️ ${ar(undo)}</button><button data-k="again" aria-label="من جديد">🔄</button><button data-k="tube" aria-label="أنبوب زيادة" ${extra?'disabled':''}>➕🧪</button>`};
  foot.onclick=e=>{
   const k=e.target.closest('button')?.dataset.k;if(!k||won||fly)return;picked=-1;
   if(k==='undo'&&past.length&&undo){tubes=past.pop();undo--;used++}
   if(k==='again'){tubes=made.tubes.map(t=>t.slice());past=[];moves=0;undo=5;used=0;extra=false}
   if(k==='tube'&&!extra){extra=true;tubes.push([]);past=past.map(p=>[...p,[]])}
   ctx.tone(330);refresh()
  };
  s=stage(host,360,H,{label:'رتّب الألوان',id:'sort',state:()=>({tubes,moves,place}),foot:78,
   down(x,y){
    if(won||fly)return;const {z}=box(),i=tubes.findIndex((_,k)=>{const [a,b]=place(k);return Math.abs(x-a)<33&&Math.abs(y-b)<z*2+26});if(i<0){picked=-1;return}
    if(picked<0){if(tubes[i].length){picked=i;ctx.tone(420)}return}
    if(i===picked){picked=-1;return}
    const from=picked,before=tubes.map(t=>t.slice()),col=tubes[from].at(-1);picked=-1;
    if(!canPour(tubes[from],tubes[i])){if(tubes[i].length){picked=i;ctx.tone(420)}else ctx.tone(160);return}
    const n=pour(tubes,from,i);tubes=tubes.slice();past.push(before);moves++;fly={from,to:i,n,col,t:0};refresh()
   },
   step(dt){
    if(fly){fly.t+=dt*3.6;if(fly.t>=1){const f=fly;fly=null;ctx.tone(500+f.n*50);const [x,y]=place(f.to);if(sorted(tubes[f.to])&&tubes[f.to].length){ctx.sound('mix');s.burst(x,y-40,HUES[f.col],16)}if(solvedSort(tubes)){won=true;ctx.sound('win');for(let i=0;i<5;i++)s.burst(50+i*65,150,HUES[i],14);end()}}}
    top.score(moves)
   },
   draw(c,t){
    wall(c,360,H,t,'#2f8f9d','#2c1656');const {z}=box(),L=z*4+20,T=L/2;// رف خشب تحت الأنابيب
    for(const r of tubes.length<=5?[0]:[0,1]){const [,y]=place(r?tubes.length-1:0);c.fillStyle='#8a5530';rr(c,4,y+T-10,352,20,9);c.fill();c.fillStyle='#b9764a';rr(c,4,y+T-12,352,12,7);c.fill()}
    tubes.forEach((tube,i)=>{
     const [x,y]=place(i),up=picked===i?-16:0,hide=fly&&fly.to===i?fly.n:0,bot=y+T-8;
     c.fillStyle='#ffffff1c';rr(c,x-26,y-T+up,52,L,24);c.fill();
     c.save();rr(c,x-22,y-T+4+up,44,L-8,21);c.clip();
     tube.slice(0,tube.length-hide).forEach((v,k,all)=>{const yy=bot-(k+1)*z+up;c.fillStyle=HUES[v];c.fillRect(x-22,yy,44,z+1);if(all[k+1]!==v){c.fillStyle=dark(HUES[v],.12);c.fillRect(x-22,yy,44,4);c.fillStyle='#ffffff40';dot(c,x+Math.sin(t*2+i)*4,yy+4,17,3)}c.fillStyle='#ffffff38';dot(c,x-9+((k*7+i*5)%19),yy+z*.6+Math.sin(t*2+k)*2,2.6);dot(c,x+8-((k*5+i*3)%15),yy+z*.35,1.8)});
     c.restore();
     const n=tube.length-hide;if(n){const yy=bot-n*z+up+z*.5;c.fillStyle='#2a1440';for(const d of [-1,1])dot(c,x+d*8,yy,2.8,(t+i)%4<.12?.4:3.8);c.strokeStyle='#2a1440';c.lineWidth=2;c.lineCap='round';c.beginPath();c.arc(x,yy+5,4,.2,Math.PI-.2);c.stroke()}
     c.fillStyle='#ffffff50';rr(c,x-18,y-T+16+up,5,L-46,3);c.fill();
     c.strokeStyle=picked===i?'#ffe26a':'#ffffff80';c.lineWidth=3;rr(c,x-26,y-T+up,52,L,24);c.stroke();c.fillStyle='#ffffffa0';rr(c,x-31,y-T-4+up,62,10,5);c.fill();
     if(tube.length===CAP&&sorted(tube)&&!hide){star(c,x,y-T-15+up,13+Math.sin(t*5)*1.5)}
    });
    if(fly){const [a,b]=place(fly.from),[d,e]=place(fly.to),k=fly.t;for(let i=0;i<fly.n;i++){const q=clamp(k*1.25-i*.08,0,1);c.fillStyle=HUES[fly.col];dot(c,a+(d-a)*q,b-T+10+(e-b)*q-Math.sin(q*Math.PI)*60,14)}}
    const h=next();if(h){const at=picked<0?h[0]:picked===h[0]?h[1]:-1;if(at>=0){const [x,y]=place(at);c.strokeStyle='#ffe26a';c.lineWidth=5;c.globalAlpha=.5+.5*Math.sin(t*6);rr(c,x-30,y-T-8,60,L+14,26);c.stroke();c.globalAlpha=1;hand(c,x+6,y+T*.35,tapAt(t,1.2),1)}}
   }
  },ctx);
  refresh();host.append(foot);return s
 },
 // وين الاختلاف؟ صورتين، والطفل يضغط على المختلف بأي وحدة. بدون وقت وبدون خسارة.
 diff(host,ctx){
  const level=ctx.level,m=makeDiff(level,seeded(level*7919+13)),n=m.diffs.length,top=hud(host,{...ctx,best:0}),wide=lying(),found=new Map(),party=ctx.party;host.querySelector('.arcBest').textContent='';
  const W=wide?640:360,H=wide?innerHeight<500?290:360:tall(host,412,620,78),GAP=wide?14:12,w=wide?(W-GAP-12)/2:W-12,h=wide?H-12:(H-GAP-12)/2,at=[[6,6],wide?[6+w+GAP,6]:[6,6+h+GAP]];
  let s,help=3,used=0,idle=0,glow=null,oops=null,wrong=0,rest=0,won=false;
  const end=finish(ctx,()=>({score:level,level,stars:used>1?1:used?2:3}),party?500:1300),R=reach(w,h),pos=(d,k)=>[at[k][0]+d.u*w,at[k][1]+d.v*h],left=()=>m.diffs.findIndex((_,i)=>!found.has(i));
  const show=()=>top.mid(m.diffs.map((_,i)=>i<found.size?'⭐':'<i class="dfTo"></i>').join(''));show();host.querySelector('.arcScore').hidden=!party;host.querySelector('.arcHud').classList.add('df');
  const foot=document.createElement('div');foot.className='arcFoot one';
  const refresh=()=>{foot.innerHTML=`<button data-k="help" aria-label="ساعدني" data-voice="df-help" ${help&&!won?'':'disabled'}>🔍 ${'●'.repeat(help)}</button>`};
  foot.onclick=e=>{if(!e.target.closest('[data-k]')||!help||won||glow)return;const i=left();if(i<0)return;help--;used++;glow={i,t:0};idle=0;ctx.tone(520);refresh()};
  s=stage(host,W,H,{label:'وين الاختلاف؟',id:'diff',state:()=>({m,found:[...found.keys()],w,h,at}),foot:78,
   down(x,y){
    if(won||rest>0)return;const k=at.findIndex(([a,b])=>x>=a&&x<=a+w&&y>=b&&y<=b+h);if(k<0)return;idle=0;
    const i=hit(m,found,x-at[k][0],y-at[k][1],w,h);
    if(i<0){if(m.diffs.some(d=>Math.hypot(pos(d,k)[0]-x,pos(d,k)[1]-y)<R))return;oops={x,y,t:0};ctx.tone(200);if(++wrong>=4){rest=1.2;wrong=0}return}
    wrong=0;found.set(i,0);if(glow?.i===i)glow=null;ctx.found?.();ctx.tone(440+found.size*70);for(const j of [0,1]){const [a,b]=pos(m.diffs[i],j);s.burst(a,b,'#ffe26a',14)}show();
    if(found.size===n){won=true;ctx.sound('win');refresh();for(let j=0;j<6;j++)s.burst(40+j*(W-80)/5,H*.45,HUES[j],14);end()}else ctx.sound('bell')
   },
   step(dt){idle+=dt;rest=Math.max(0,rest-dt);for(const [k,v] of found)found.set(k,v+dt);if(glow&&(glow.t+=dt)>6)glow=null;if(oops&&(oops.t+=dt)>.8)oops=null;foot.firstChild.classList.toggle('call',idle>14&&help>0&&!won)},
   draw(c,t){
    ['a','b'].forEach((side,k)=>{const [x,y]=at[k];c.save();c.fillStyle='#fff';rr(c,x-5,y-5,w+10,h+10,20);c.fill();rr(c,x,y,w,h,15);c.clip();c.translate(x,y);drawScene(c,m,side,w,h,t);c.restore()});
    const ring=(x,y,r,col,wd)=>{c.lineWidth=wd+4;c.strokeStyle='#ffffffe0';c.beginPath();c.arc(x,y,r,0,TAU);c.stroke();c.lineWidth=wd;c.strokeStyle=col;c.stroke()};
    for(const k of [0,1]){
     for(const [i,v] of found){const [x,y]=pos(m.diffs[i],k),q=Math.min(1,v*4);ring(x,y,R*(1.5-.5*q),'#17b978',4.5);star(c,x+R*.7,y-R*.7,11*q)}
     if(glow){const [x,y]=pos(m.diffs[glow.i],k),q=Math.min(1,glow.t/1.2);c.save();const [a,b]=at[k];rr(c,a,b,w,h,15);c.clip();c.globalAlpha=.6*q;c.fillStyle='#1b0c33';c.beginPath();c.rect(a,b,w,h);c.arc(x,y,R*1.25+(1-q)*w*.6,0,TAU,true);c.fill('evenodd');c.globalAlpha=1;ring(x,y,R*1.25+(1-q)*w*.6+Math.sin(t*6)*2,'#ffc928',5);c.restore()}
    }
    if(oops){c.globalAlpha=1-oops.t/.8;word(c,'👀',oops.x+Math.sin(oops.t*30)*4,oops.y-oops.t*14,30);c.globalAlpha=1}
    // أول مرحلتين: الإصبع يوري الطفل أول اختلاف، بالصورتين.
    const i=left();if(level<3&&!party&&!won&&!glow&&i>=0&&idle>(found.size?6:3)){const k=Math.floor(t/2.4)%2,[x,y]=pos(m.diffs[i],k);hand(c,x+4,y+6,tapAt(t,1.2),1)}
   }
  },ctx);
  refresh();host.append(foot);return s
 },
 ice(host,ctx){
  const level=ctx.level,m=makeIce(level);let [x,y]=m.start,moves=0,hint=2,helped=0,arrow=-1,anim=null,trail=[],s,won=false,from=null;
  const top=hud(host,{...ctx,best:0});top.mid('⭐ '+ar(level)+' · 👣 '+ar(m.par));host.querySelector('.arcBest').textContent='';
  const end=finish(ctx,()=>({score:level,level,stars:moves<=m.par&&!helped?3:moves<=m.par+4?2:1}),900);
  const HH=lying()?430:tall(host,430,640,78),S=Math.min(330/m.w,(HH-(HH>500?120:40))/m.h),X=(360-S*m.w)/2,Y=HH>500?92+(HH-104-S*m.h)*.5:(HH-S*m.h)/2,H=HH,path=level<3?routeIce(m):null;
  const go=d=>{
   if(won||anim)return;const r=slide(m,x,y,d);if(r.x===x&&r.y===y)return ctx.tone(170);
   moves++;arrow=-1;trail.push([x,y]);anim={x,y,r,t:0,len:Math.abs(r.x-x)+Math.abs(r.y-y)};ctx.tone(360)
  };
  const foot=document.createElement('div');foot.className='arcFoot';
  const refresh=()=>{foot.innerHTML=`<button data-k="back" aria-label="خطوة ورا" ${trail.length?'':'disabled'}>↩️</button><button data-k="again" aria-label="من جديد">🔄</button><button data-k="hint" aria-label="ساعدني" ${hint?'':'disabled'}>💡 ${ar(hint)}</button>`};
  foot.onclick=e=>{
   const k=e.target.closest('button')?.dataset.k;if(!k||won||anim)return;
   if(k==='back'&&trail.length){[x,y]=trail.pop();arrow=-1}
   if(k==='again'){[x,y]=m.start;trail=[];moves=0;arrow=-1}
   if(k==='hint'&&hint){const p=routeIce(m,x,y);if(p){arrow=p[0];hint--;helped++}else flashNote('ارجع خطوة، من هني ما توصل')}
   ctx.tone(330);refresh()
  };
  const flashNote=t=>s.note(t,180,H/2,'#2a1044',18);
  s=stage(host,360,H,{label:'زحليقة الثلج',id:'ice',state:()=>({x,y,m,moves}),foot:78,
   down(a,b){from=[a,b]},up(a,b){if(!from)return;let dx=a-from[0],dy=b-from[1];from=null;if(Math.hypot(dx,dy)<14){dx=a-(X+(x+.5)*S);dy=b-(Y+(y+.5)*S);if(Math.hypot(dx,dy)<S*.6)return}go(Math.abs(dx)>Math.abs(dy)?dx>0?1:3:dy>0?2:0)},
   key(k){const d=['ArrowUp','ArrowRight','ArrowDown','ArrowLeft'].indexOf(k);if(d<0)return false;go(d);return true},
   step(dt){
    if(anim){anim.t+=dt*Math.max(2.4,11/anim.len);if(anim.t>=1){x=anim.r.x;y=anim.r.y;if(anim.r.won){won=true;ctx.sound('win');s.burst(X+(x+.5)*S,Y+(y+.5)*S,'#ffe26a',28);end()}else ctx.tone(220);anim=null;refresh()}}
    top.score(moves)
   },
   draw(c,t){
    c.save();rr(c,0,0,360,H,24);c.clip();snowy(c,360,H,t);if(HH>500){penguin(c,46,Y-16,1.15,t);penguin(c,316,Y-16,.95,t+1);penguin(c,282,Y-15,.7,t+2)}c.restore();
    c.fillStyle='#5c93cf';rr(c,X-11,Y-7,S*m.w+22,S*m.h+22,18);c.fill();c.fillStyle='#fff';rr(c,X-11,Y-11,S*m.w+22,S*m.h+22,18);c.fill();
    for(let j=0;j<m.h;j++)for(let i=0;i<m.w;i++){const a=X+i*S,b=Y+j*S;c.fillStyle=(i+j)%2?'#e6f8ff':'#d6f1ff';c.fillRect(a,b,S+.5,S+.5);
     if(m.rock[j*m.w+i]){c.fillStyle='#7d93b8';rr(c,a+3,b+6,S-6,S-8,10);c.fill();c.fillStyle='#a9bcdb';rr(c,a+5,b+5,S-10,S-14,9);c.fill();c.fillStyle='#fff';dot(c,a+S/2,b+8,S*.34,5)}}
    const gx=X+(m.goal[0]+.5)*S,gy=Y+(m.goal[1]+.5)*S;c.fillStyle='#ffd84a55';dot(c,gx,gy,S*.46+Math.sin(t*4)*2);star(c,gx,gy,S*.3,'#ffb52e');
    let px=x,py=y;if(anim){const k=Math.min(1,anim.t);px=anim.x+(anim.r.x-anim.x)*k;py=anim.y+(anim.r.y-anim.y)*k}
    const cx=X+(px+.5)*S,cy=Y+(py+.5)*S;ctx.kid(c,cx,cy+S*.4,S*.98,t,false);
    if(arrow>=0&&!anim){c.save();c.translate(cx,cy);c.rotate(arrow*Math.PI/2);c.fillStyle='#ff4fa3';const u=S*.75+Math.sin(t*6)*4;c.beginPath();c.moveTo(0,-u-14);c.lineTo(12,-u);c.lineTo(-12,-u);c.fill();c.restore()}
    // الإصبع يسحب بنفس اتجاه أول خطوة من الحل.
    if(!moves&&!from&&path&&!won&&!anim){const [dx,dy]=DIRS[path[0]],k=(t%2.1)/2.1,e=clamp((k-.2)/.45,0,1),z=S*1.7;c.globalAlpha=k>.86?0:1;for(let i=1;i<4;i++){c.fillStyle='#ff4fa3';c.save();c.translate(cx+dx*S*(.4+i*.42),cy+dy*S*(.4+i*.42));c.rotate(Math.atan2(dy,dx));c.globalAlpha=e*3>i-1?.85:.2;c.beginPath();c.moveTo(8,0);c.lineTo(-5,-9);c.lineTo(-5,9);c.fill();c.restore()}c.globalAlpha=k>.86?0:1;hand(c,cx+dx*z*e,cy+dy*z*e+6,k>.12&&k<.72?1:0,.95);c.globalAlpha=1}
   }
  },ctx);
  refresh();host.append(foot);return s
 },
 math(host,ctx){
  const top=hud(host,ctx),box=document.createElement('div');box.className='arcMath';host.append(box);
  let band=0,score=0,streak=0,left=60,q=null,lock=false,timer=0,dead=false;const Q=ctx.goal,P=ctx.party,rnd=P?P.rand(0):Q?seeded(Q.seed+(ctx.band||0)):Math.random;let ok=0,bad=0,latin=!!ctx.latin;const dig=n=>latin?String(n):indic(n);
  const bands=[['٦ ٧','+ −','🐣'],['٨ ٩ ١٠','+ − ×','🐥'],['١١ – ١٥','× ÷','🦅']];
  // للصغار: كل رقم تحته سلايمات تنعد، والمنقوص عليه علامة.
  const count=(n,off=0)=>`<i class="arcDots">${Array.from({length:n},(_,i)=>`<u${i>=n-off?' class="x"':''}></u>`).join('')}</i>`,pic=()=>band?'':`<div class="arcPic" aria-hidden="true">${q.op==='+'?count(q.a)+'<b>+</b>'+count(q.b):count(q.a,q.b)}</div>`;
  box.innerHTML='<h3>كم عمرك؟</h3>'+bands.map(([n,o,e],i)=>`<button class="arcBand${i===ctx.band?' on':''}" data-band="${i}" aria-label="عمر ${n}"><i>${e}</i><b>${n}</b><span dir="ltr">${o}</span></button>`).join('')+'<button class="arcDigits" data-digits></button>';
  const digitsBtn=()=>box.querySelector('[data-digits]').textContent=latin?'الأرقام: 123 · غيّرها إلى ١٢٣':'الأرقام: ١٢٣ · غيّرها إلى 123';digitsBtn();
  const show=()=>{
   q=sum(band,rnd,Q?Q.hard:null);lock=false;
   box.innerHTML=`${P||Q?'':`<div class="arcTime"><i style="width:${left/60*100}%"></i></div>`}<div class="arcQ" dir="rtl"><span>${dig(q.a)}</span><span>${q.op}</span><span>${dig(q.b)}</span><span>=</span><span>؟</span></div>${pic()}<div class="arcA">${q.choices.map((v,i)=>`<button data-v="${v}" style="--c:${HUES[i]}">${dig(v)}</button>`).join('')}</div><p class="arcCheer">${streak>2?'🔥 '+ar(streak)+' ورا بعض!':''}</p>`
  };
  const won=()=>{dead=true;ctx.sound('win');box.innerHTML='<h3 class="arcYay">🎉</h3>';setTimeout(()=>ctx.done({score,won:true,stars:starsAt(Q,{bad})}),900)};
  const end=()=>{if(dead)return;dead=true;clearInterval(timer);ctx.sound('win');box.innerHTML='<h3>خلص الوقت!</h3>';setTimeout(()=>ctx.done({score}),700)};
  box.onclick=e=>{
   const b=e.target.closest('button');if(!b||dead)return;
   if('digits' in b.dataset){latin=!latin;ctx.setLatin?.(latin);return digitsBtn()}
   if(b.dataset.band){
    band=+b.dataset.band;ctx.pickBand?.(band);show();if(Q)return;let at=Date.now();
    timer=setInterval(()=>{const now=Date.now();if(!document.hidden)left-=(now-at)/1000;at=now;const i=box.querySelector('.arcTime i');if(i)i.style.width=Math.max(0,left/60*100)+'%';top.mid('⏱ '+ar(Math.max(0,Math.ceil(left))));if(left<=0)end()},200);return
   }
   if(lock)return;lock=true;const yes=+b.dataset.v===q.v;if(yes)ok++;else bad++;
   if(yes){streak++;score+=10+Math.min(5,Math.floor(streak/3))*2;b.classList.add('ok');ctx.tone(440+Math.min(streak,8)*45)}
   else{streak=0;if(!P)score=Math.max(0,score-5);b.classList.add('no');box.querySelector(`[data-v="${q.v}"]`)?.classList.add('ok');ctx.tone(150)}
   top.score(score);P?.score(score);if(Q)top.goal(ok,Q.need,starsAt(Q,{bad}));setTimeout(()=>{if(dead)return;if(Q&&ok>=Q.need)won();else show()},yes?170:950)
  };
  // مع الربع: كل واحد بعمره، والوقت واحد للكل.
  if(P||Q&&ctx.knows){band=ctx.band||0;show()}if(Q)top.goal(0,Q.need,3);
  return {stop(){dead=true;clearInterval(timer)}}
 }
};
// ألعاب المراحل مع الربع: نفس المراحل ورا بعض، واللي يحل أكثر يفوز. الاختلافات تنحسب وحدة وحدة.
function series(host,id,ctx){
 let n=0,got=0,run,dead=false;const first=2+Math.floor(ctx.party.rand(0)()*6),one=id==='diff',
  next=()=>{run?.stop();host.replaceChildren();run=MAKERS[id](host,{...ctx,level:first+n,found(){if(!dead)ctx.party.score(++got)},done(){if(dead)return;n++;if(!one)ctx.party.score(n);next()}})};
 next();return{stop(){dead=true;run.stop()}}
}
// كرت الهدف: صورة وكم، والرفيق يقوله، وبعدها تبدا المرحلة. ضغطة تعدّيه.
function staged(host,id,ctx){
 const Q=stageOf(id,ctx.level),one=Q.id==='sea'?{one:'go-one',junk:'go-junk',pearl:'go-pearl'}[Q.kind]||'go-sea':Q.id==='abc'?'ga-'+Q.kind:'go-'+id;let run=null,dead=false,timer;
 host.innerHTML=`<button class="arcGoal"><b>${ar(ctx.level)}</b><canvas width="220" height="220"></canvas>${['run','beat','boss','secret'].includes(id)?'':`<strong>×${ar(Q.need)}</strong>`}<span class="arcLeft"><s class="on"></s><s class="on"></s><s class="on"></s></span></button>`;aimArt(host.querySelector('canvas'),Q);ctx.say?.(one);
 const go=()=>{clearTimeout(timer);if(dead||run)return;host.replaceChildren();run=MAKERS[id](host,{...ctx,goal:Q,best:0});if(ctx.dead)run.stop()};host.firstChild.onclick=go;timer=setTimeout(go,2300);
 return{stop(){dead=true;clearTimeout(timer);run?.stop()}}
}
export function mount(host,id,ctx){host.replaceChildren();ctx.score?.(id);return ctx.party&&['sort','ice','diff'].includes(id)?series(host,id,ctx):!ctx.party&&ctx.level&&STAGED.includes(id)?staged(host,id,ctx):MAKERS[id](host,ctx)}
