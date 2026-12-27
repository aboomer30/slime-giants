// مدينة الملاهي: القواعد بدون رسم. المكان، والمشي، وكل لعبة لحالها، والتذاكر والجوايز. الرسم بـobby/fair.mjs.
const PI=Math.PI,TAU=PI*2,clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
export const EDGE=33,SOUTH=28.4,SPAWN={x:0,z:25.6},STAND=.7,PADR=1.45;
// الترتيب ثابت: الرقم ينرسل بين الأجهزة وينحفظ بالأختام، فالجديد ينضاف بالآخر بس.
// pay كم تذكرة لكل نجمة. الدواير كلها على الشارع، عشان الطفل يلقاها يمين ويسار وهو يمشي.
const spot=(id,e,n,c,x,z,px,pz,pay)=>({id,e,n,c,x,z,pad:{x:px,z:pz},sign:{x:px?Math.sign(px)*5.7:3.4,z:pz-1.9},pay}),RIDE=[0,2,4,6],BOOTH=[0,2,3,4];
export const RIDES=[
 spot('wheel','🎡','دولاب الهوا','#ff7fbe',0,-29,0,-21,RIDE),
 spot('horse','🎠','الدوارة','#ffb52e',-13,1.8,-4.3,1.8,RIDE),
 spot('bump','🚗','سيارات التصادم','#58b8ff',14,1.8,4.3,1.8,RIDE),
 spot('ship','🏴‍☠️','السفينة','#a678ff',14.6,-15.4,4.3,-14.4,RIDE),
 spot('drop','🗼','البرج','#ff5d73',-11.6,-15.4,-4.3,-14.4,RIDE),
 spot('train','🎢','قطار الموت','#ff9f45',-8.7,10.2,-4.3,10,[0,3,5,8]),
 spot('duck','🦆','صيد البط','#2fd0a5',-10.4,17.6,-4.3,17,BOOTH),
 spot('cans','🥫','رمي العلب','#ff8a3d',10.4,17,4.3,17,BOOTH),
 spot('bell','🔔','المطرقة','#ffd23f',-8.2,-7.4,-4.3,-6.8,[0,1,2,3])
];
// محل الجوايز مو لعبة: ما له ختم.
export const SHOP=spot('shop','🧸','محل الجوايز','#e86bff',8.8,9.8,4.3,10);
export const SPOTS=[...RIDES,SHOP],at=id=>RIDES.findIndex(r=>r.id===id);
export const GATE={z:21.6,w:4.7},FOUNT={x:0,z:-2.6,r:1.9},STAGE={x:9,z:-6.6};
// شجر وأعمدة نور بعيد عن الدواير.
export const TREES=[[-19,22.5],[-14,24.6],[14,24.6],[19,21.6],[26,13],[29,4],[29,-6],[25.5,-19],[-22.4,-6],[-20,-12.5],[-21.5,-19.5],[-13,-27.5],[13,-27.5],[18.5,-24],[-27.5,2],[-24.5,10.5],[20.5,15],[-17.6,11.6],[-28,-7],[22,-10]].map(([x,z],i)=>({x,z,s:.95+(i*7%5)*.1}));
export const LAMPS=[19.4,13.4,5.9,-1.8,-10.6,-18].flatMap(z=>[-1,1].map(s=>({x:s*5.9,z})));
const SOLIDS=[{x:0,z:-29,w:15,d:8},{x:-13,z:1.8,r:6.6},{x:14,z:1.8,w:15.4,d:11.6},{x:14.6,z:-15.4,w:15,d:6.4},{x:-11.6,z:-15.4,r:3.6},{x:-8.7,z:10.2,w:3.4,d:2.6},{x:-10.4,z:17.6,r:3.7},{x:10.4,z:17,w:7,d:3.4},{x:-8.2,z:-7.4,r:1.6},{x:8.8,z:9.8,r:2.6},{x:STAGE.x,z:STAGE.z,r:2.7},{x:FOUNT.x,z:FOUNT.z,r:FOUNT.r},...[-1,1].map(s=>({x:s*GATE.w,z:GATE.z,r:.85})),...TREES.map(t=>({x:t.x,z:t.z,r:.7})),...LAMPS.map(t=>({x:t.x,z:t.z,r:.25})),...SPOTS.map(r=>({x:r.sign.x,z:r.sign.z,r:.25}))];
const BODY=.42,SPEED=7.6;
export function push(p,r=BODY){
 for(const s of SOLIDS){
  if(s.r){const dx=p.x-s.x,dz=p.z-s.z,d=Math.hypot(dx,dz),k=s.r+r;if(d<k){const a=d>1e-4?Math.atan2(dz,dx):0;p.x=s.x+Math.cos(a)*k;p.z=s.z+Math.sin(a)*k}}
  else{const dx=p.x-s.x,dz=p.z-s.z,w=s.w/2+r,h=s.d/2+r;if(Math.abs(dx)<w&&Math.abs(dz)<h){if(w-Math.abs(dx)<h-Math.abs(dz))p.x=s.x+(dx<0?-w:w);else p.z=s.z+(dz<0?-h:h)}}
 }
 const d=Math.hypot(p.x,p.z);if(d>EDGE-r){p.x*=(EDGE-r)/d;p.z*=(EDGE-r)/d}p.z=Math.min(p.z,SOUTH);return p
}

/* ---------- الألعاب ---------- */
// كل لعبة: t الوقت، got اللي جمعه، stars النجوم، act ضغطة الزر، over خلصت.
const rank=(v,two,three)=>v>=three?3:v>=two?2:1;
// الدولاب: ٨ كابينات تدور بساعة وحدة للكل، فالربع يركبون نفس الدولاب. وفوق تمر بالونات يفرقعها.
export const WHEEL={n:8,r:9.6,y:12.2,turn:30},cabin=(i,clock)=>clock*TAU/WHEEL.turn+i*TAU/WHEEL.n;
class Wheel{
 constructor(o){this.id='wheel';this.t=0;this.got=0;this.cab=0;let b=9;for(let i=0;i<WHEEL.n;i++){const d=Math.abs(wrap(cabin(i,o.clock)));if(d<b){b=d;this.cab=i}}this.from=wrap(cabin(this.cab,o.clock));this.len=(TAU-this.from)/TAU*WHEEL.turn;
  this.air=Array.from({length:14},(_,i)=>({at:2.2+i*1.72,x:(i%2?1:-1)*(.35+o.rand()*.95),y:o.rand()*1.5,z:-2.6+o.rand()*1.2,c:i%6,gold:i%5===4,hit:0}))}
 live(b){const k=(this.t-b.at)/5.4;return b.hit||k<0||k>1?-1:k}
 pop(i,emit){const b=this.air[i];if(!b||this.live(b)<0)return false;b.hit=this.t;this.got+=b.gold?2:1;emit?.('pop',b);return true}
 // زر المسافة: أقرب بالون يخلص وقته.
 act(emit){let j=-1,m=-1;this.air.forEach((b,i)=>{const k=this.live(b);if(k>m){m=k;j=i}});return j>=0&&this.pop(j,emit)}
 step(dt){this.t+=dt;if(this.t>=this.len)this.over=true}
 get all(){return this.air.length+2}
 get stars(){return rank(this.got,4,9)}
}
// الدوارة: حلقات ذهب واقفة حوالينها، يمد إيده لما يوصلها.
export const HORSE={n:6,r:4.4,turn:8.4,rings:6,laps:3},horseAt=(i,clock)=>-clock*TAU/HORSE.turn+i*TAU/HORSE.n,ringAt=k=>k*TAU/HORSE.rings+.35;
class Horse{
 constructor(o){this.id='horse';this.t=0;this.got=0;this.len=HORSE.turn*HORSE.laps;this.clock=o.clock;this.took=Array(HORSE.rings).fill(-9);this.reach=-9;
  // أقرب حصان للدرج يركبه.
  let b=9;this.seat=0;for(let i=0;i<HORSE.n;i++){const d=Math.abs(wrap(horseAt(i,o.clock)-PI/2));if(d<b){b=d;this.seat=i}}}
 get a(){return horseAt(this.seat,this.clock+this.t)}
 // كم بقى له بالثواني لين الحلقة الجاية (وسالب إذا توه عداها).
 next(){let best=null;for(let k=0;k<HORSE.rings;k++){if(this.t-this.took[k]<HORSE.turn*.5)continue;const w=wrap(this.a-ringAt(k))/TAU*HORSE.turn;if(w>-.3&&(!best||w<best.w))best={k,w}}return best}
 act(emit){if(this.t-this.reach<.32)return false;this.reach=this.t;const q=this.next();if(q&&q.w<(this.t<HORSE.turn?.44:.34)){this.took[q.k]=this.t;this.got++;emit?.('ring',q.k);return true}emit?.('miss');return false}
 step(dt){this.t+=dt;if(this.t>=this.len)this.over=true}
 get all(){return HORSE.rings*HORSE.laps}
 get stars(){return rank(this.got,5,11)}
}
// سيارات التصادم: يسوق بالعصا، وكل صدمة منه نقطة. اللي يصدمونه ما ينقصون عليه شي.
export const BUMP={x:6.5,z:4.7,r:.92,cars:5,len:40};
export class Bump{
 constructor(o={}){this.id='bump';this.t=0;this.got=0;this.len=BUMP.len;this.rand=o.rand||Math.random;this.me=o.idle?null:{x:0,z:2.8,vx:0,vz:0,a:PI,spin:0,cd:0};
  this.cars=Array.from({length:BUMP.cars},(_,i)=>({x:(i%3-1)*4,z:i<3?-2.8:.2,vx:0,vz:0,a:i,spin:0,cd:0,tx:0,tz:0,w:0,i}))}
 act(){return false}
 step(dt,input,emit,pals=[]){
  this.t+=dt;const me=this.me,all=me?[...this.cars,me]:this.cars;
  if(me){const k=1-Math.exp(-dt*3.4);if(!(me.spin>.6)){me.vx+=((input?.x||0)*7-me.vx)*k;me.vz+=((input?.z||0)*7-me.vz)*k}if(Math.hypot(me.vx,me.vz)>.5&&me.spin<.2)me.a+=wrap(Math.atan2(me.vx,me.vz)-me.a)*(1-Math.exp(-dt*9))}
  for(const c of this.cars){if((c.w-=dt)<=0){c.w=1.1+this.rand()*1.6;const hunt=me&&this.rand()<.35;c.tx=hunt?me.x:(this.rand()*2-1)*(BUMP.x-1);c.tz=hunt?me.z:(this.rand()*2-1)*(BUMP.z-1)}const dx=c.tx-c.x,dz=c.tz-c.z,l=Math.hypot(dx,dz)||1,k=1-Math.exp(-dt*1.7);if(!(c.spin>.6)){c.vx+=(dx/l*3.5-c.vx)*k;c.vz+=(dz/l*3.5-c.vz)*k;c.a+=wrap(Math.atan2(c.vx,c.vz)-c.a)*(1-Math.exp(-dt*6))}}
  for(const c of all){c.cd-=dt;c.spin=Math.max(0,c.spin-dt*1.9);c.a+=c.spin*dt*9;c.x+=c.vx*dt;c.z+=c.vz*dt;const w=BUMP.x-BUMP.r,h=BUMP.z-BUMP.r;if(Math.abs(c.x)>w){c.x=Math.sign(c.x)*w;c.vx*=-.75}if(Math.abs(c.z)>h){c.z=Math.sign(c.z)*h;c.vz*=-.75}}
  for(let i=0;i<all.length;i++)for(let j=i+1;j<all.length;j++)this.hit(all[i],all[j],emit);
  if(me)for(const q of pals){const g={x:q.x,z:q.z,vx:0,vz:0,spin:0,cd:q.cd||0,pal:q};this.hit(g,me,emit);q.cd=g.cd}
  if(me&&this.t>=this.len)this.over=true
 }
 hit(a,b,emit){
  const dx=b.x-a.x,dz=b.z-a.z,d=Math.hypot(dx,dz)||1e-3,gap=BUMP.r*2-d;if(gap<=0)return;const nx=dx/d,nz=dz/d,me=this.me,v=(a.vx-b.vx)*nx+(a.vz-b.vz)*nz;
  if(a.pal)b.x+=nx*gap,b.z+=nz*gap;else{a.x-=nx*gap/2;a.z-=nz*gap/2;b.x+=nx*gap/2;b.z+=nz*gap/2}
  if(v<=0)return;const j=v*.95+1.3;a.vx-=nx*j;a.vz-=nz*j;b.vx+=nx*j;b.vz+=nz*j;
  // الصدمة تنحسب له إذا كان هو الرايح عليهم.
  if(b===me&&a.cd<=0&&-(me.vx-nx*j)*nx-(me.vz-nz*j)*nz>1.5){a.cd=.8;if(!a.pal)a.spin=1;this.got++;emit?.('bump',{x:(a.x+b.x)/2,z:(a.z+b.z)/2,i:a.i})}
  else if(b===me&&v>2.4&&me.cd<=0){me.cd=1;me.spin=.55;emit?.('bumped',{x:(a.x+b.x)/2,z:(a.z+b.z)/2})}
 }
 get all(){return 30}
 get stars(){return rank(this.got,10,24)}
}
// السفينة: يدفعها لما توصل فوق، وكل دفعة تعلّيها. وإذا علاّها كلها تلف لفة كاملة.
export const SHIP={beat:3.4,max:1.42,spin:9,len:28};
class Ship{
 constructor(){this.id='ship';this.t=0;this.got=0;this.A=.24;this.amp=.24;this.half=-1;this.len=SHIP.len;this.loop=0;this.pushT=-9}
 get w(){return this.t*TAU/SHIP.beat}
 // فوق؟ واحد يعني آخر نقطة.
 get high(){return this.loop?0:Math.abs(Math.sin(this.w))}
 get hot(){return this.high>.78&&this.half!==Math.floor(this.w/PI)}
 act(emit){if(!this.hot){emit?.('miss');return false}this.half=Math.floor(this.w/PI);this.got++;this.pushT=this.t;this.A=Math.min(SHIP.max,.24+this.got*(SHIP.max-.24)/SHIP.spin);emit?.('push',this.got);return true}
 step(dt,_,emit){this.t+=dt;this.amp+=(this.A-this.amp)*Math.min(1,dt*1.6);if(this.loop)this.loop+=dt;else if(this.t>=this.len-.01){if(this.got>=SHIP.spin&&Math.sin(this.w)*Math.cos(this.w)>=0&&this.high<.12){this.loop=.001;emit?.('loop')}else if(this.got<SHIP.spin)this.over=true}if(this.loop>4.4)this.over=true}
 get phi(){if(this.loop){const s=Math.cos(this.w0??=Math.round(this.w/PI)*PI)<0?-1:1,k=clamp(this.loop/3.6,0,1);return s*TAU*k*k*(3-2*k)}return this.amp*Math.sin(this.w)}
 get all(){return 14}
 get stars(){return rank(this.got,4,8)}
}
// البرج: يطلع شوي شوي، ويوقف فوق لين يضغط 🔴، وبالنزلة يرفع إيده.
export const DROP={h:[11,16,21],up:4,g:15,low:1.5};
class Drop{
 constructor(){this.id='drop';this.t=0;this.got=0;this.round=0;this.phase='up';this.p=0;this.y=DROP.low;this.hands=-1;this.len=30;this.each=0}
 get top(){return DROP.h[this.round]}
 get fall(){return Math.sqrt(2*(this.top-DROP.low)/DROP.g)}
 act(emit){if(this.phase==='top'){this.go(emit);return true}if(this.phase==='fall'&&this.hands<0){this.hands=this.p;const k=this.p/this.fall;this.each=k<.45?3:k<.75?2:1;this.got+=this.each;emit?.('hands',this.each);return true}return false}
 go(emit){this.phase='fall';this.p=0;this.hands=-1;emit?.('fall')}
 step(dt,_,emit){
  this.t+=dt;this.p+=dt;const h=this.top;
  if(this.phase==='up'){const k=clamp(this.p/(DROP.up+this.round*.7),0,1);this.y=DROP.low+(h-DROP.low)*(k*k*(3-2*k));if(k===1){this.phase='top';this.p=0;emit?.('top')}}
  else if(this.phase==='top'){this.y=h+Math.sin(this.p*5)*.05;if(this.p>6)this.go(emit)}
  else if(this.phase==='fall'){this.y=Math.max(DROP.low,h-DROP.g*this.p*this.p/2);if(this.y<=DROP.low){this.phase='rest';this.p=0;emit?.('land')}}
  else{this.y=DROP.low+Math.abs(Math.sin(this.p*7))*1.5*Math.exp(-this.p*3.2);if(this.p>1.5){this.hands=-1;if(this.round===2)this.over=true;else{this.round++;this.phase='up';this.p=0}}}
 }
 get up(){return this.phase==='fall'&&this.hands>=0||this.phase==='rest'&&this.hands>=0}
 get all(){return 9}
 get stars(){return rank(this.got,3,6)}
}
// قطار الموت: نفس السكة اللي بناها. الرحلة تنحسب من play/coaster.mjs.
class Train{
 constructor(o){this.id='train';this.t=-2;this.got=0;this.trip=o.trip;this.stars0=o.trip.stars.map(q=>({at:q.at,hit:0}));this.next=0;this.hands=-9;this.len=o.trip.time}
 act(emit){if(this.t<0||this.t-this.hands<1.2)return false;this.hands=this.t;emit?.('hands',0);return true}
 step(dt,_,emit){this.t+=dt;while(this.next<this.stars0.length&&this.stars0[this.next].at<=this.t){const q=this.stars0[this.next];if(this.t-this.hands<=1.6){q.hit=1;this.got++;emit?.('star',this.next)}this.next++}if(this.t>this.len+1)this.over=true}
 get up(){return this.t-this.hands<1.6&&this.t<this.len||this.t>this.len}
 get hot(){const q=this.stars0[this.next],w=q?q.at-this.t:9;return w<1.1&&!this.up}
 get all(){return this.stars0.length}
 get stars(){return this.all?rank(this.got/this.all,.25,.6):3}
}
// صيد البط: تحت كل بطة نجوم مخبية.
export const DUCK={n:9,len:30,lift:.85};
class Duck{
 constructor(o){this.id='duck';this.t=0;this.got=0;this.len=DUCK.len;this.rand=o.rand;this.busy=0;this.pick=-1;this.ducks=Array.from({length:DUCK.n},(_,i)=>({i,v:this.value(),off:0}));this.ducks[Math.floor(o.rand()*DUCK.n)].v=5}
 value(){const k=this.rand();return k<.08?5:k<.3?3:k<.62?2:1}
 spot(i,t=this.t){const a=i/DUCK.n*TAU+t*.5,r=i%2?1.55:2.6;return{x:Math.cos(a)*r,z:Math.sin(a)*r*.92,a:-a}}
 pop(i,emit){const d=this.ducks[i];if(!d||this.busy>0||d.off>0)return false;this.busy=DUCK.lift;this.pick=i;d.off=1.5;this.got+=d.v;emit?.('duck',d);return true}
 act(emit){let j=-1,b=99;this.ducks.forEach((d,i)=>{const z=-this.spot(i).z;if(!d.off&&z<b){b=z;j=i}});return this.pop(j,emit)}
 step(dt){this.t+=dt;this.busy=Math.max(0,this.busy-dt);for(const d of this.ducks)if(d.off>0&&(d.off-=dt)<=0){d.off=0;d.v=this.value()}if(this.t>=this.len&&!this.busy)this.over=true}
 get all(){return 40}
 get stars(){return rank(this.got,9,20)}
}
// رمي العلب: ثلاث أهرامات، والثاني والثالث يتحركون. العلبة اللي ما تحتها شي تطيح.
export const CANS={balls:9,w:.62,h:.72,fly:.36,rows:[3,2,1]};
class Cans{
 constructor(){this.id='cans';this.t=0;this.got=0;this.balls=CANS.balls;this.level=0;this.len=60;this.ball=null;this.rest=0;this.set()}
 set(){this.cans=CANS.rows.flatMap((n,r)=>Array.from({length:n},(_,i)=>({r,i,x:(i-(n-1)/2)*CANS.w,y:(r+.5)*CANS.h,off:0,vx:0})))}
 get dx(){return this.level?Math.sin(this.t*(this.level===2?1.5:.95))*(this.level===2?1.05:.7):0}
 pop(x,y,emit){if(this.ball||this.balls<=0||this.rest>0)return false;this.balls--;this.ball={x:clamp(x,-2.6,2.6),y:clamp(y,-.2,3.2),t:0};emit?.('throw');return true}
 act(emit){const c=this.cans.filter(c=>!c.off)[0];return !!c&&this.pop(c.x+this.dx,c.y,emit)}
 step(dt,_,emit){
  this.t+=dt;for(const c of this.cans)if(c.off)c.off+=dt;
  if(this.ball&&(this.ball.t+=dt)>=CANS.fly){const b=this.ball;this.ball=null;let n=0;const down=(c,v)=>{if(!c.off){c.off=.001;c.vx=v;n++}};for(const c of this.cans)if(Math.hypot(c.x+this.dx-b.x,c.y-b.y)<.56)down(c,(c.x+this.dx-b.x)*2+.3);
   for(let r=1;r<3;r++)for(const c of this.cans)if(c.r===r&&!c.off&&this.cans.some(q=>q.r===r-1&&(q.i===c.i||q.i===c.i+1)&&q.off))down(c,(c.i-.5)*.8);this.got+=n;emit?.(n?'crash':'miss',{x:b.x,y:b.y,n});if(this.cans.every(c=>c.off))this.rest=1.1}
  if(this.rest>0&&(this.rest-=dt)<=0){this.rest=0;if(this.level===2)this.over=true;else{this.level++;this.set();emit?.('set')}}
  if(!this.balls&&!this.ball&&!this.rest&&(this.wait=(this.wait||0)+dt)>.9||this.t>70)this.over=true
 }
 get all(){return 18}
 get stars(){return rank(this.got,7,14)}
}
// المطرقة: السهم يروح ويرد، والأخضر بالنص. ثلاث ضربات.
export const BELL={tries:3,speed:[2.1,2.7,3.3],ring:.8,rise:.75};
class Bell{
 constructor(){this.id='bell';this.t=0;this.p=0;this.got=0;this.try=0;this.hitT=-1;this.power=0;this.rings=0;this.len=30}
 get needle(){return this.hitT>=0?this.stuck:Math.sin(this.p*BELL.speed[this.try])}
 act(emit){if(this.hitT>=0||this.over||this.p<.25)return false;this.stuck=this.needle;this.power=1-Math.abs(this.stuck)*.95;this.hitT=0;emit?.('swing');return true}
 // وين الكورة على العمود، من صفر لين واحد.
 get puck(){if(this.hitT<.22)return 0;const k=(this.hitT-.22)/BELL.rise,h=this.power>=BELL.ring?1:this.power;return k<1?h*(1-(1-k)*(1-k)):Math.max(0,h*(1-(k-1)*(k-1)*1.6))}
 step(dt,_,emit){this.t+=dt;if(this.hitT<0){this.p+=dt;if(this.p>12)this.act(emit);return}const was=this.hitT;this.hitT+=dt;const top=.22+BELL.rise;if(was<.22&&this.hitT>=.22)emit?.('hit');if(was<top&&this.hitT>=top){this.got+=Math.round(this.power*10);if(this.power>=BELL.ring){this.rings++;emit?.('ding')}else emit?.('low',this.power)}if(this.hitT>2.1){if(++this.try>=BELL.tries){this.try=2;this.over=true}else{this.hitT=-1;this.p=0}}}
 get all(){return 30}
 get stars(){return clamp(1+this.rings,1,3)}
}
const MADE={wheel:Wheel,horse:Horse,bump:Bump,ship:Ship,drop:Drop,train:Train,duck:Duck,cans:Cans,bell:Bell};
export const make=(id,o={})=>new MADE[id]({rand:Math.random,clock:0,...o});

/* ---------- المشي بين الألعاب ---------- */
/* ---------- النط والحركات ---------- */
// نطة، ونطة ثانية بالهوا شقلبة. وعلى ترامبولين السلايم كل نطة أعلى، والثالثة توصل البالونة.
export const HOP={g:24,up:8.8,flip:8.2,boing:[10.5,13.4,16],early:.16},MATS=[[-1.9,13.5],[1.9,13.5],[-1.9,-10.7],[1.9,-10.7]].map(([x,z])=>({x,z,r:1.15,h:.36,top:5.9,back:5}));
export const matAt=(x,z,more=0)=>MATS.findIndex(m=>Math.hypot(x-m.x,z-m.z)<m.r+more);
// الترتيب ثابت لأنه ينرسل للربع: اللي بدون key للكل، والباقي للي شرى الحركة من المتجر.
export const ACTS=[
 {id:'wave',e:'👋',t:2.2},{id:'clap',e:'👏',t:2.4},{id:'groove',e:'🕺',t:5},{id:'sit',e:'🧘',t:9},
 {id:'laugh',e:'😂',t:2.4,key:'laugh'},{id:'cheer',e:'🙌',t:2.6,key:'cheer'},{id:'sleep',e:'😴',t:8,key:'sleep'},{id:'hearts',e:'❤️',t:2.6,key:'hearts'},{id:'dance',e:'💃',t:6,key:'dance'},{id:'spin',e:'🌀',t:2,key:'spin'},{id:'kafu',e:'👍',t:2.2,key:'kafu'},{id:'party',e:'🎉',t:3.2,key:'party'},{id:'float',e:'☁️',t:4,key:'float'}
];
// زوار السلايم: يمشون على راحتهم، وإذا قرب منهم الطفل يوقفون ويسلمون بنطتين ويهدون، ويقلدون نطته وحركته.
// near وfar غير: لو كانوا نفس الرقم يرتجف السلايم على الحد.
export const SAY={near:2.3,far:3.8,body:.6,room:1.3,see:8};
export class Crowd{
 constructor(n=8,rand=Math.random){this.rand=rand;this.list=Array.from({length:n},(_,i)=>({i,lane:(i%2?1:-1)*(1.15+i%3*.75),x:0,z:24-i*5.6,d:i%2?1:-1,y:0,vy:0,go:1,rest:0,hi:false,hops:0,gap:0,a:0,sq:0,mk:0,mt:0,flip:0,todo:null}));for(const o of this.list){o.x=o.lane;o.a=o.d>0?0:PI}for(let i=0;i<40;i++)this.step(1/60)}
 // نطة أو حركة سواها الطفل: اللي حوله يسوون مثله، واحد ورا الثاني.
 copy(p,what){for(const o of this.list){const d=Math.hypot(o.x-p.x,o.z-p.z);if(d<SAY.see)o.todo={...what,w:.12+d*.05}}}
 step(dt,p){
  const L=this.list;for(const o of L){
   const dx=p?o.x-p.x:9,dz=p?o.z-p.z:9,d=Math.hypot(dx,dz)||1e-3,was=o.hi;o.hi=!!p&&d<(was?SAY.far:SAY.near);if(o.hi&&!was)o.hops=2;if(!o.hi&&was){o.rest=.6;o.hops=0}
   if(o.todo&&(o.todo.w-=dt)<=0){const q=o.todo;if(q.vy){o.vy=Math.max(o.vy,q.vy);o.y=Math.max(o.y,1e-3);o.hops=0;if(q.flip&&!o.flip)o.flip=1e-3;o.todo=null}else{o.mk=q.mk;o.mt=q.t;o.todo=null}}
   if(o.mk&&(o.mt-=dt)<=0)o.mk=0;
   const still=o.hi||o.mk||o.rest>0;if(!o.hi)o.rest-=dt;o.go+=((still?0:1)-o.go)*Math.min(1,dt*5);
   // يمشي بمساره، وإذا الطفل لاصق فيه يبتعد بنعومة لين يصير بينهم مكان.
   o.z+=o.d*dt*(1.3+o.i%3*.35)*o.go;if(o.z>25)o.d=-1;if(o.z<-18)o.d=1;if(!still&&this.rand()<dt*.1)o.rest=1.6;o.x+=(o.lane-o.x)*Math.min(1,dt*.8)*o.go;
   if(d<SAY.room){const k=(SAY.room-d)*Math.min(1,dt*7);o.x+=dx/d*k;o.z+=dz/d*k}
   // يفسح الطريق للثاني على جنب، واللي واقف يسلم ما يتزحزح.
   for(const q of L)if(q!==o){const ex=o.x-q.x,ez=o.z-q.z,e=Math.hypot(ex,ez)||1e-3;if(e<SAY.room+.5){const k=(SAY.room+.5-e)*Math.min(1,dt*7)*(still?.12:1);o.x+=(Math.abs(ex)>.12?Math.sign(ex):Math.sign(o.i-q.i))*k;o.z+=ez/e*k*.4}}
   for(const m of MATS){const ex=o.x-m.x,ez=o.z-m.z,e=Math.hypot(ex,ez)||1e-3,r=m.r+SAY.body;if(e<r){o.x=m.x+ex/e*r;o.z=m.z+ez/e*r}}push(o,SAY.body);
   // نطات هادية: وحدة وتوقف شوي، مو رجفة.
   if(o.y>0||o.vy>0){o.vy-=13*dt;o.y+=o.vy*dt;if(o.y<=0){o.y=0;o.vy=0;o.sq=1;o.gap=o.hops>0?.22:.16}}
   else if((o.gap-=dt)<=0){if(o.hops>0){o.hops--;o.vy=3.3}else if(o.go>.5&&!o.mk)o.vy=1.55;else if(['clap','cheer','party','groove','dance','laugh'].includes(ACTS[o.mk-1]?.id))o.vy=2.2;if(o.vy>0)o.y=1e-3}
   o.sq*=Math.exp(-dt*9);if(o.flip&&(o.flip+=dt/.55)>=1)o.flip=0;
   const a=o.hi||o.mk?Math.atan2(-dx,-dz):o.d>0?0:PI;o.a+=wrap(a-o.a)*Math.min(1,dt*5)
  }
 }
}
/* ---------- المدينة: يمشي ويدخل ---------- */
export class Fair{
 constructor(o={}){this.p={x:SPAWN.x+(o.slot||0)*1.3-(o.slot?1.95:0),z:SPAWN.z,a:PI,v:0,y:0,vy:0,mk:0};this.airs=0;this.want=0;this.sprung=0;this.jumps=0;this.leap=0;this.mt=0;this.air=MATS.map(()=>0);this.rand=o.rand||Math.random;this.clock=o.clock||(()=>0);this.trip=o.trip||(()=>({time:1,stars:[]}));this.ride=null;this.hold=0;this.armed=true;this.near=-1;this.on=-1;this.pals=[]}
 enter(i){const r=SPOTS[i];if(!r||this.ride)return null;this.hold=0;this.armed=false;this.on=i;Object.assign(this.p,{y:0,vy:0,mk:0});this.sprung=this.want=0;if(r===SHOP)return null;this.ride=make(r.id,{rand:this.rand,clock:this.clock(),trip:r.id==='train'?this.trip():null});return this.ride}
 // يطلع من اللعبة: يوقف قدام دايرتها، ولازم يبتعد شوي قبل لا تفتح مرة ثانية.
 leave(){const r=SPOTS[this.on];if(r){const a=r.pad;this.p.x=a.x-Math.sign(a.x)*.5;this.p.z=a.z+(a.x?0:1.2);this.p.a=a.x?-Math.sign(a.x)*PI/2:0;this.p.v=0;push(this.p)}const g=this.ride;this.ride=null;this.on=-1;this.armed=false;this.hold=0;return g}
 // زر النط: من الأرض نطة، وبالهوا شقلبة وحدة. وإذا ضغط قبل لا ينزل بشوي ننط له أول ما يوصل.
 hop(){const p=this.p;if(this.ride||this.shop)return null;if(p.y<=0){p.y=1e-3;this.airs=1;return this.jump(HOP.up,false)}if(this.airs<2){this.airs=2;return this.jump(Math.max(p.vy,HOP.flip),true)}this.want=HOP.early;return null}
 jump(v,flip){const p=this.p;p.vy=v;p.mk=0;this.want=0;this.jumps=this.jumps+1&15;this.leap=Math.round(v*10)*(flip?-1:1);return flip?'flip':'hop'}
 // حركة من الصور. نفس الحركة مرة ثانية تبدا من يديد.
 act(k){if(this.ride||this.shop||!ACTS[k])return false;this.p.mk=k+1;this.mt=ACTS[k].t;this.age=0;return true}
 fly(dt,emit){
  const p=this.p,on=matAt(p.x,p.z),floor=on<0?0:MATS[on].h;this.want=Math.max(0,this.want-dt);this.air=this.air.map(t=>Math.max(0,t-dt));
  if(p.y<=0&&on<0){this.sprung=0;return}
  if(p.y>0){p.vy-=HOP.g*dt;p.y+=p.vy*dt;MATS.forEach((m,i)=>{if(!this.air[i]&&p.y+1.4>m.top-.5&&Math.hypot(p.x-m.x,p.z-m.z)<m.r+.35){this.air[i]=m.back;emit?.('burst',i)}});if(p.vy>0||p.y>floor)return}
  if(on>=0){const n=Math.min(this.sprung,2);this.sprung++;p.y=Math.max(p.y,1e-3);this.airs=1;this.jump(HOP.boing[n],false);emit?.('boing',{i:on,n});return}
  p.y=0;p.vy=0;this.sprung=0;emit?.('down');if(this.want>0){p.y=1e-3;this.airs=1;emit?.(this.jump(HOP.up,false))}
 }
 step(dt,input,emit){
  if(this.ride){this.ride.step(dt,input,emit,this.pals);if(this.ride.over){const i=this.on,g=this.leave();emit?.('end',{i,id:g.id,stars:g.stars,got:g.got,all:g.all})}return}
  const p=this.p,go=Math.hypot(input.x,input.z);p.v+=(go*SPEED-p.v)*(1-Math.exp(-dt*10));if(go>.05)p.a+=wrap(Math.atan2(input.x,input.z)-p.a)*(1-Math.exp(-dt*12));
  if(go>.05){p.x+=input.x/go*p.v*dt;p.z+=input.z/go*p.v*dt}else{p.x+=Math.sin(p.a)*p.v*dt*.5;p.z+=Math.cos(p.a)*p.v*dt*.5}push(p);this.fly(dt,emit);if(p.mk){this.age=(this.age||0)+dt;if((this.mt-=dt)<=0||go>.3&&this.age>.25)p.mk=0}
  let best=99;this.near=-1;SPOTS.forEach((r,i)=>{const d=Math.hypot(p.x-r.pad.x,p.z-r.pad.z);if(d<best){best=d;this.near=i}});if(best>PADR+.5)this.armed=true;const inside=best<PADR;if(best>4)this.near=-1;
  if(inside&&this.armed&&go<.35&&p.y<=0){this.hold+=dt;if(this.hold>=STAND)emit?.('go',this.near)}else this.hold=Math.max(0,this.hold-dt*3)
 }
 // اللي ينرسل للربع: اللعبة، المكان، ورقمين يكفون يرسمونه بمكانه الصح. وهو يمشي: آخر نطة (سالب يعني شقلبة)، وعددها مع الحركة.
 pack(toy=0){
  const g=this.ride,p=this.p,q=(v,k)=>Math.round(v*k),b=g?.me;let m=g?0:this.leap,n=g?0:p.mk|this.jumps<<4;
  if(g)switch(g.id){case'wheel':m=g.cab;break;case'horse':m=g.seat;n=g.t-g.reach<.4?1:0;break;case'bump':n=q(b.spin,100);break;case'ship':m=q(g.phi,100);break;case'drop':m=q(g.y,100);n=g.up?1:0;break;case'train':m=Math.max(0,q(g.t,100));n=g.up?1:0;break;case'bell':m=q(g.puck,100);break}
  return[g?this.on+1:0,q(b?b.x:p.x,50),q(b?b.z:p.z,50),q(wrap(b?b.a:p.a),100),q(b?Math.hypot(b.vx,b.vz):p.v,10),m,n,toy]
 }
 static read(d){if(!Array.isArray(d)||d.length!==8||!d.every(Number.isInteger)||d[0]<0||d[0]>RIDES.length)return null;const w=d[0]&&RIDES[d[0]-1].id==='bump',lim=w?BUMP.x:EDGE;return{on:d[0]-1,x:clamp(d[1]/50,-lim,lim),z:clamp(d[2]/50,-lim,lim),a:clamp(d[3]/100,-PI,PI),v:clamp(d[4]/10,0,12),m:d[5],n:d[6],toy:clamp(d[7],0,TOYS.length),...(d[0]?{c:-1,mk:0}:{c:d[6]>>4&15,mk:(d[6]&15)<=ACTS.length?d[6]&15:0,vy:Math.min(HOP.boing[2],Math.abs(d[5])/10),flip:d[5]<0})}}
}

/* ---------- التذاكر والجوايز ---------- */
// أول مرة باليوم لكل لعبة: ٣ تذاكر زيادة وختم. خمس أختام: هدية اليوم.
export const FIRST=3,CARD=5,pay=(i,stars,first)=>RIDES[i].pay[clamp(stars,0,3)]+(first?FIRST:0);
export const count=m=>{let n=0;for(let k=m;k;k&=k-1)n++;return n};
export const TOYS=[
 {id:'balloon',e:'🎈',p:6},{id:'lolly',e:'🍭',p:8},{id:'corn',e:'🍿',p:10},{id:'fan',e:'🪁',p:12},{id:'floss',e:'☁️',p:15},{id:'duck',e:'🦆',p:18},
 {id:'star',e:'🌟',p:22},{id:'rocket',e:'🚀',p:26},{id:'bear',e:'🧸',p:30},{id:'uni',e:'🦄',p:36},{id:'dragon',e:'🐲',p:45},{id:'king',e:'👑',p:60}
];
// اللي ينحفظ: tk تذاكر، toy ألعاب عنده، on اللي بإيده، sm كل الأختام، dm أختام اليوم، dd اليوم، dg يوم آخر هدية، full الهدايا اللي تنعطى مرة: ١ الرف كامل، ٢ لعب كل الألعاب.
const int=(v,m)=>Number.isInteger(v)&&v>0?Math.min(v,m):0;
export const clean=(A,day)=>{const a=A&&typeof A==='object'?A:{},toy=int(a.toy,4095),on=int(a.on,12);return{tk:int(a.tk,99999),toy,on:on&&toy>>on-1&1?on:0,sm:int(a.sm,65535),dm:a.dd===day?int(a.dm,65535):0,dd:day,dg:int(a.dg,1e6),full:int(a.full,3)}};
export function bank(D,i,stars){const first=!(D.dm>>i&1),n=pay(i,stars,first);D.tk=Math.min(99999,D.tk+n);D.dm|=1<<i;D.sm|=1<<i;const card=D.dg<D.dd&&count(D.dm)>=CARD;if(card)D.dg=D.dd;const full=D.sm===(1<<RIDES.length)-1&&!(D.full&2);if(full)D.full|=2;return{n,first,card,full}}
export function buy(D,k){const t=TOYS[k];if(!t||D.toy>>k&1||D.tk<t.p)return null;D.tk-=t.p;D.toy|=1<<k;D.on=k+1;const full=D.toy===4095&&!(D.full&1);if(full)D.full|=1;return{full}}
