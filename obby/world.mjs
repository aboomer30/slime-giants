// تحدي القفز: القوانين والمراحل بدون رسم، عشان الاختبار يلعبها بنفس الكود.
export const R=.34,TALL=1.35,RUN=6.2,JUMP=10.4,BOOST=9.8,GRAV=27,SPRING=16,SEA=-6,DT=1/60;
export const FIST={w:2.7,h:1.7,up:4.6,cycle:3.6};
// المدفع يعبّي وبعدها يطير، والمنطاد كم ثانية يطلع، والزحليقة كم سرعتها، ونافورة اللافا كم ارتفاعها ودورتها.
export const GUN={load:.95,high:2.6},LIFT=3.4,RIDE=[7,11],JET={r:.62,h:3.4,cycle:3.8};
const TAU=Math.PI*2,clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),smooth=k=>{k=clamp(k,0,1);return k*k*(3-2*k)};

// كل منصة: x وz للنص، وy لسطحها. الترتيب بالقائمة هو ترتيب الطريق.
const box=(x,y,z,w,d,o)=>({kind:'box',x,y,z,w,d,...o}),disc=(x,y,z,r,o)=>({kind:'disc',x,y,z,r,w:r*2,d:r*2,...o});
export const STAGES=[
 {name:'جزر السلايم',pic:'🏝️',sky:'day',path:[
  box(0,0,0,8,7,{island:1,tip:'اسحب يسار الشاشة عشان تمشي، واضغط «اقفز»'}),disc(0,0,-6.6,1.9,{coins:1}),disc(1.8,.4,-11,1.7,{coins:1}),disc(-.8,.9,-15.6,1.6,{coins:1}),
  box(-1,1.2,-20.5,3,3.6,{coins:1}),box(-1,1.2,-26,1.5,6,{coins:3}),box(-1,1.2,-33,6,5,{island:1,check:1}),
  disc(3.5,1.8,-36.5,1.6,{coins:1}),disc(8,2.4,-38,1.6,{coins:1}),box(12.6,2.8,-38,3,3,{coins:1}),
  disc(16.5,3.2,-41.5,1.6,{coins:1}),disc(17,3.6,-46.5,1.7,{coins:1}),box(17,3.6,-53.5,8,7,{island:1,goal:1})]},
 {name:'معمل الحلاوة',pic:'🍬',sky:'sunset',path:[
  box(0,0,0,8,7,{island:1,tip:'انتظر المنصة لين تصير قدامك، وبعدها نط'}),box(0,0,-7.6,3.2,3,{move:['x',2,5],coins:1}),box(0,.3,-13,3.4,3,{coins:1}),
  disc(0,.3,-17.6,1.4,{spring:1}),box(0,3.6,-23,4.4,4,{coins:2,tip:'لف حول العمود، ونط فوق العصا لما تقرب'}),disc(0,3.6,-30.5,4,{spin:[3.7,1.25],coins:2}),
  box(0,3.6,-38,5,4,{island:1,check:1}),box(4.9,5,-41,3,3,{move:['y',1.4,4.6],coins:1}),box(9.7,6.4,-42.5,3,3,{coins:1}),
  box(14.8,6.4,-43,3,3,{move:['z',2,5],coins:1}),box(19.8,6.4,-43,3,3,{coins:1}),disc(26.4,6.4,-45,3.6,{spin:[3.3,-1.45],coins:2}),
  box(34,6.4,-48,7,7,{island:1,goal:1})]},
 {name:'درب العملاق',pic:'👊',sky:'night',path:[
  box(0,0,0,8,7,{island:1,tip:'هالبلاط يطيح من تحتك. لا توقف!'}),box(0,.1,-6,2.4,2.4,{fade:1,coins:1}),box(1.6,.2,-9.6,2.4,2.4,{fade:1,coins:1}),
  box(-.4,.3,-13.2,2.4,2.4,{fade:1,coins:1}),box(0,.4,-17.6,3.6,3.2,{coins:1,tip:'انتظر القبضة ترتفع، وبعدها اركض'}),
  box(0,.4,-26.6,3.4,12,{fists:[[0,-26.2,0],[0,-30,.5]],giant:[-11,-28,Math.PI/2],coins:3}),box(0,.4,-36.6,5.4,4.4,{island:1,check:1,tip:'اضغط «اقفز» مرتين: السلايم يرفعك'}),
  disc(0,1.4,-45.5,1.8,{coins:1}),disc(4.8,2,-47.8,1.6,{move:['z',1.2,4.4],coins:1}),
  box(9.4,2.5,-49,2.4,2.4,{fade:1,coins:1}),box(13,3,-49,2.4,2.4,{fade:1,coins:1}),box(16.6,3.4,-49,2.6,2.6,{coins:1}),
  box(25,3.4,-49,12,3.4,{fists:[[24.6,-49,0],[28.4,-49,.5]],giant:[26.5,-60,0],coins:3}),box(36,3.4,-49,7,7,{island:1,goal:1})]},
 {name:'جبل البركان',pic:'🌋',sky:'lava',path:[
  box(0,0,0,8,7,{island:1,tip:'انتظر اللافا تنزل، وبعدها امش'}),disc(0,.3,-6.8,1.8,{coins:1}),box(0,.6,-14,3.4,9,{jets:[[0,-13,0],[0,-16.2,.5]],coins:3}),
  disc(2.4,1.2,-21.4,1.7,{coins:1}),box(6.4,1.8,-24.4,2.8,2.8,{move:['y',1,4.4],coins:1}),box(11.4,2.4,-25.4,5,4.6,{island:1,check:1,tip:'ادخل المدفع… وطير!'}),
  disc(16.6,2.6,-25.4,1.8,{gun:1,coins:3}),box(31,5.4,-27,4,4.2,{coins:1}),box(35.2,5.8,-30.6,2.6,2.6,{fade:1,coins:1}),box(35.2,6.2,-34.4,2.6,2.6,{fade:1,coins:1}),
  box(35.2,6.4,-42,3.4,9.6,{jets:[[35.2,-40.4,.15],[35.2,-42.9,.5],[35.2,-45.4,.85]],coins:3}),box(35.2,6.4,-50.8,5,4.6,{island:1,check:1}),
  disc(30,6.8,-52.8,1.8,{gun:1,coins:3}),disc(15,8.6,-57.6,4,{spin:[3.7,1.25],coins:2}),box(8,8.8,-59.8,2.8,2.8,{move:['x',1.5,4.6],coins:1}),box(.4,9.2,-61,8,7,{island:1,goal:1})]},
 {name:'بلاد الحلاو',pic:'🍭',sky:'candy',path:[
  box(0,0,0,8,7,{island:1,tip:'اركب الزحليقة، وهي توديك!'}),box(0,.3,-6.4,3,3,{coins:1}),box(0,.9,-15.9,3.2,13,{slide:[3.4,.7],coins:4}),
  disc(0,.3,-26,1.8,{coins:1}),disc(-3.6,.8,-28.8,1.5,{spring:1}),box(-7.4,4.2,-31.4,3.4,3.4,{coins:1}),
  box(-7.4,4.2,-37.4,5,4.2,{island:1,check:1,tip:'اطلع المنطاد، ولا تنزل لين يوقف'}),disc(-7.4,4.4,-42.4,1.6,{lift:[0,6,-10],coins:2}),disc(-7.4,10.4,-56.2,1.8,{coins:1}),
  disc(-7.4,10.4,-63,4,{spin:[3.7,-1.15],coins:2}),box(-7.4,10.5,-76.7,3.2,18,{slide:[1.2,7],coins:5}),box(-7.4,3.6,-90.4,5,4.6,{island:1,check:1}),
  box(-3,4,-93.6,2.6,2.6,{fade:1,coins:1}),box(.8,4.3,-95.6,2.6,2.6,{fade:1,coins:1}),disc(5,4.6,-97.6,1.8,{gun:1,coins:3}),box(20.4,7,-100,8,7,{island:1,goal:1})]}
];
// سطح الزحليقة: تطلع بالأول وبعدها تنزل لتحت، وآخرها مستوي. صفر أولها وواحد آخرها.
export const hill=(o,s)=>s<.3?o.slide[0]*smooth(s/.3):o.slide[0]-(o.slide[0]+o.slide[1])*smooth((s-.3)/.55);
export const along=(o,z)=>clamp((o.z+o.d/2-z)/o.d,0,1);
const top=(o,q,z)=>o.slide?q.y+hill(o,along(o,z)):q.y;
// وين ينزل اللي يطير من المدفع: قريب من أول المنصة، عشان ما ينزل على القبضة أو العمود.
export function target(o,t,p){
 const q=at(o,t),dx=p.x-q.x,dz=p.z-q.z,d=Math.hypot(dx,dz)||1;if(o.lift||o.gun)return{x:q.x,y:q.y,z:q.z};
 if(o.kind==='disc'){const r=Math.max(0,o.r-1.3);return{x:q.x+dx/d*r,y:q.y,z:q.z+dz/d*r}}
 const x=q.x+clamp(dx,-Math.max(0,o.w/2-1.2),Math.max(0,o.w/2-1.2)),z=q.z+clamp(dz,-Math.max(0,o.d/2-1.2),Math.max(0,o.d/2-1.2));return{x,y:top(o,q,z),z}
}
const arc=(a,b,h,s)=>[a.x+(b.x-a.x)*s,a.y+(b.y-a.y)*s+4*h*s*(1-s),a.z+(b.z-a.z)*s];
const high=(a,b)=>GUN.high+Math.hypot(b.x-a.x,b.z-a.z)*.12;

// مكان المنصة بأي وقت.
export function at(o,t){
 if(o.lift){const e=smooth(o.k||0);return{x:o.x+o.lift[0]*e,y:o.y+o.lift[1]*e,z:o.z+o.lift[2]*e}}
 if(!o.move)return o;
 const [k,a,p]=o.move,q={x:o.x,y:o.y,z:o.z};q[k]+=Math.sin(t/p*TAU)*a;return q
}
// قبضة العملاق: تنتظر فوق، تهتز كإنذار، تنزل، ترتاح، ترجع.
export function fistAt(shift,t){
 const p=((t/FIST.cycle+shift)%1+1)%1;
 if(p<.42)return{y:FIST.up,mode:'wait',p};
 if(p<.6)return{y:FIST.up,mode:'warn',p};
 if(p<.67)return{y:FIST.up*(1-((p-.6)/.07)**2),mode:'slam',p};
 if(p<.8)return{y:0,mode:'rest',p};
 return{y:FIST.up*(p-.8)/.2,mode:'lift',p}
}
// نافورة اللافا: هادية، تبقبق كإنذار، تطلع، وتنزل. h ارتفاعها من صفر لواحد.
export function jetAt(shift,t){
 const p=((t/JET.cycle+shift)%1+1)%1;
 if(p<.5)return{h:0,mode:'wait',p};if(p<.7)return{h:0,mode:'warn',p};if(p<.75)return{h:(p-.7)/.05,mode:'up',p};if(p<.9)return{h:1,mode:'up',p};return{h:1-(p-.9)/.1,mode:'down',p}
}
export class World{
 constructor(n){
  // المنطاد له مكان يتغير، فكل عالم له نسخته.
  this.stage=STAGES[n]||n;this.path=this.stage.path.map(o=>o.lift?{...o,k:0,wait:0}:o);this.t=0;this.events=[];this.falls=0;this.got=0;this.node=0;this.save=0;this.won=false;this.clock=0;
  this.tiles=this.path.map(()=>({gone:0,left:0}));this.coins=[];
  this.path.forEach((o,i)=>{for(let k=0;k<(o.coins||0);k++){
   // ذهب المدفع والمنطاد معلق على دربهم بالهوا، وياخذه وهو يمر.
   if(o.gun||o.lift){const f=(k+1)/(o.coins+1),next=this.path[i+1];let q;if(o.gun){const a={x:o.x,y:o.y+1,z:o.z},b=target(next,0,o);q=arc(a,b,high(a,b),f)}else q=[0,1,2].map(j=>[o.x,o.y,o.z][j]+o.lift[j]*smooth(f));this.coins.push({on:i,f,dx:q[0]-o.x,dy:q[1]-o.y,dz:q[2]-o.z,got:false});continue}
   const s=o.coins===1?0:(k/(o.coins-1)-.5)*.72,out=o.spin?1.9:0,a=o.spin?k*Math.PI:0,long=o.d>=o.w;
   const dz=o.spin?Math.sin(a)*out:long?s*o.d:0;this.coins.push({on:i,dx:o.spin?Math.cos(a)*out:long?0:s*o.w,dy:o.slide?hill(o,along(o,o.z+dz)):0,dz,got:false})
  }});
  // المدينة مكان مفتوح: لها نقطة بداية، وبيوتها ما تنمشي داخلها.
  const [x,y,z]=this.stage.spawn||[0,0,1.2];this.p={x,y,z,vx:0,vy:0,vz:0,face:Math.PI,ground:0,air:0,buffer:0,boost:true,stun:0,dead:0,load:0,fly:null};
 }
 // وقت مشترك بين اللاعبين: المنصة تاخذ اللي عليها معاها.
 sync(t){const p=this.p,o=this.path[p.ground];if(o&&!p.dead){const a=at(o,this.t),b=at(o,t);p.x+=b.x-a.x;p.y+=b.y-a.y;p.z+=b.z-a.z}this.t=t}
 say(name,o){this.events.push({name,...o})}
 heading(){if(this.stage.free)return null;const a=this.path[this.node],b=this.path[Math.min(this.node+1,this.path.length-1)];return a===b?null:Math.atan2(b.x-a.x,b.z-a.z)}
 inside(o,q,x,z,r){return o.kind==='disc'?Math.hypot(x-q.x,z-q.z)<o.r+r:Math.abs(x-q.x)<o.w/2+r&&Math.abs(z-q.z)<o.d/2+r}
 // أعلى سطح تحت نقطة، لظل اللاعب.
 floor(x,y,z){let best=null;this.path.forEach((o,i)=>{if(this.tiles[i].gone>0)return;const q=at(o,this.t);if(!this.inside(o,q,x,z,.1))return;const h=top(o,q,z);if(h<=y+.3&&(best===null||h>best))best=h});return best}
 take(c){if(c.got)return;const p=this.p;c.got=true;this.got++;this.say('coin',{x:p.x,y:p.y+1,z:p.z})}
 lose(why){if(this.p.dead)return;this.p.dead=.75;this.falls++;this.say(why,{x:this.p.x,y:this.p.y,z:this.p.z})}
 back(){
  const o=this.path[this.save],p=this.p,[x,y,z]=this.stage.spawn||[o.x,o.y,o.z];Object.assign(p,{x,y,z,vx:0,vy:0,vz:0,ground:this.save,air:0,buffer:0,boost:true,stun:0,dead:0,load:0,fly:null});
  for(const o of this.path)if(o.lift)o.k=o.wait=0;
  this.node=this.save;this.tiles.forEach(s=>{s.gone=s.left=0});this.say('back',p)
 }
 step(dt,mx,mz,jump){
  const p=this.p,was=this.t;this.t+=dt;if(!this.won)this.clock+=dt;
  this.tiles.forEach((s,i)=>{
   if(s.left>0&&(s.left-=dt)<=0){s.gone=2.4;if(p.ground===i){p.ground=-1;p.air=9}this.say('gone',{i})}
   else if(s.gone>0&&(s.gone-=dt)<=0){s.gone=0;this.say('here',{i})}
  });
  if(p.dead){p.dead-=dt;if(p.dead<=0)this.back();return}
  if(p.fly)return this.soar(dt);
  // المنصة المتحركة تاخذ اللاعب معاها. والمنطاد يطلع إذا أحد داخله، ويرجع إذا فضى.
  const on0=this.path[p.ground],from0=on0&&at(on0,was);
  this.path.forEach((o,i)=>{if(!o.lift)return;if(p.ground===i){if(!o.k)this.say('lift',{i});o.wait=1.2}else o.wait-=dt;const k=o.k;o.k=clamp(k+(o.wait>0?1:-1)*dt/LIFT,0,1);if(o.wait>0&&p.ground===i)for(const c of this.coins)if(c.on===i&&o.k>=c.f)this.take(c)});
  if(on0){const b=at(on0,this.t);p.x+=b.x-from0.x;p.y+=b.y-from0.y;p.z+=b.z-from0.z}
  if(p.load>0){
   // داخل المدفع: ينسحب للنص، وبعدها يطير.
   const o=on0,k=1-Math.exp(-dt*14);p.x+=(o.x-p.x)*k;p.z+=(o.z-p.z)*k;p.y+=(o.y+1-p.y)*k;p.vx=p.vy=p.vz=0;p.load-=dt;const n=this.path[p.ground+1];p.face=Math.atan2(n.x-o.x,n.z-o.z);
   if(p.load<=0){const a={x:o.x,y:o.y+1,z:o.z},b=target(n,this.t,a),d=Math.hypot(b.x-a.x,b.z-a.z);p.load=0;p.fly={a,i:p.ground,s:0,T:clamp(d/11,.8,1.7)};p.ground=-1;p.air=9;this.say('fire',{i:p.fly.i,...a})}
   return
  }
  const len=Math.hypot(mx,mz);if(len>1){mx/=len;mz/=len}
  if(p.stun>0){p.stun-=dt}else{
   const k=1-Math.exp(-dt*(p.ground>=0?16:9));p.vx+=(mx*RUN-p.vx)*k;p.vz+=(mz*RUN-p.vz)*k;
   if(len>.12)p.face=Math.atan2(mx,mz)
  }
  p.air=p.ground>=0?0:p.air+dt;p.buffer=jump?.14:Math.max(0,p.buffer-dt);
  if(p.buffer>0&&p.stun<=0){
   if(p.air<.13){p.vy=JUMP;p.ground=-1;p.air=9;p.buffer=0;p.boost=true;this.say('jump')}
   else if(p.boost&&jump){p.vy=BOOST;p.buffer=0;p.boost=false;p.ground=-1;this.say('boost',{x:p.x,y:p.y,z:p.z})}
  }
  // الزحليقة تمشي باللاعب بروحها، وحوافها تمسكه. والسلة تمسك اللي داخلها لين توصل.
  const rail=this.path[p.ground]||null,sled=rail?.slide&&along(rail,p.z)<.86?rail:null;
  if(sled){const s=along(sled,p.z);p.vz=-(s<.3?RIDE[0]:RIDE[0]+(RIDE[1]-RIDE[0])*Math.min(1,(s-.3)/.2));p.vx*=.6;p.face=Math.PI}
  // أفقي، وبعده الجوانب. حافة أعلى بشوي تنطلع بدل ما توقف اللاعب.
  p.x+=p.vx*dt;p.z+=p.vz*dt;
  if(rail?.slide)p.x=clamp(p.x,rail.x-rail.w/2+.45,rail.x+rail.w/2-.45);
  this.path.forEach(o=>{if(!o.lift||o.wait<=0||o.k>=1)return;const q=at(o,this.t),dx=p.x-q.x,dz=p.z-q.z,d=Math.hypot(dx,dz),r=o.r-.45;if(d>r&&d<o.r+.5&&p.y>q.y-.3&&p.y<q.y+3){p.x=q.x+dx/d*r;p.z=q.z+dz/d*r}});
  this.path.forEach((o,i)=>{
   if(this.tiles[i].gone>0)return;const q=at(o,this.t),h=o.island?1.6:1;if(!this.inside(o,q,p.x,p.z,R*.8))return;const y=top(o,q,p.z);
   if(p.y>=y-.02||p.y+TALL<=y-h)return;
   if(y-p.y<.5&&p.vy<=3){p.y=y;return}
   if(o.kind==='disc'){const a=Math.atan2(p.z-q.z,p.x-q.x),r=o.r+R*.8;p.x=q.x+Math.cos(a)*r;p.z=q.z+Math.sin(a)*r}
   else{const ax=o.w/2+R*.8-Math.abs(p.x-q.x),az=o.d/2+R*.8-Math.abs(p.z-q.z);if(ax<az)p.x+=Math.sign(p.x-q.x)*ax;else p.z+=Math.sign(p.z-q.z)*az}
  });
  for(const s of this.stage.solids||[]){
   if(p.y>=s.h)continue;const dx=p.x-s.x,dz=p.z-s.z,c=Math.cos(s.a),n=Math.sin(s.a),u=dx*c-dz*n,v=dx*n+dz*c,ax=s.w/2+R-Math.abs(u),az=s.d/2+R-Math.abs(v);if(ax<=0||az<=0)continue;
   if(ax<az){const k=Math.sign(u)*ax;p.x+=k*c;p.z-=k*n}else{const k=Math.sign(v)*az;p.x+=k*n;p.z+=k*c}
  }
  // عمودي.
  if(rail?.slide&&p.ground>=0&&this.inside(rail,rail,p.x,p.z,R*.7)){p.y=top(rail,rail,p.z);p.vy=0}
  const from=p.y;p.vy=Math.max(-24,p.vy-GRAV*dt);p.y+=p.vy*dt;let on=-1,best=-1e9;
  if(p.vy<=0)this.path.forEach((o,i)=>{
   if(this.tiles[i].gone>0)return;const q=at(o,this.t),y=top(o,q,p.z);
   if(from>=y-.12&&p.y<=y+.02&&y>best&&this.inside(o,q,p.x,p.z,R*.7)){on=i;best=y}
  });
  if(on>=0){
   const o=this.path[on],hit=p.vy;p.y=best;p.vy=0;p.boost=true;
   if(p.ground!==on){
    if(hit<-3)this.say('land',{x:p.x,y:p.y,z:p.z,hard:hit});
    if(on!==this.node)this.node=on;
    if(o.fade&&!this.tiles[on].left){this.tiles[on].left=.95;this.say('crack',{i:on})}
    if(o.check&&this.save<on){this.save=on;this.say('check',{i:on})}
    if(o.gun){p.load=GUN.load;this.say('load',{i:on})}if(o.slide)this.say('slide',{i:on})
   }
   p.ground=on;
   if(o.spring){p.vy=SPRING;p.ground=-1;p.air=9;this.say('spring',{i:on})}
  }else if(p.ground>=0){p.ground=-1;p.air=0}
  // العصا الدوارة تدفّ، والقبضة ترجّع لنقطة الحفظ.
  this.path.forEach((o,i)=>{
   if(o.spin&&p.stun<=0){
    const [l,v]=o.spin,a=this.t*v,q=at(o,this.t),rx=p.x-q.x,rz=p.z-q.z,c=Math.cos(a),s=Math.sin(a),along=rx*c+rz*s,off=-rx*s+rz*c;
    if(Math.abs(along)<l&&Math.abs(off)<R+.2&&p.y<q.y+.72&&p.y>q.y-1){
     const side=Math.sign(v);p.vx=-s*side*5+Math.sign(along)*c;p.vz=c*side*5+Math.sign(along)*s;p.vy=6;p.stun=.3;p.ground=-1;p.air=9;this.say('hit',{x:p.x,y:p.y,z:p.z})
    }
   }
   for(const [x,z,shift] of o.fists||[]){
    const f=fistAt(shift,this.t),y=o.y+f.y;if(f.mode==='slam'&&fistAt(shift,was).mode!=='slam')this.say('drop',{x,z});
    if(f.mode==='rest'&&fistAt(shift,was).mode!=='rest')this.say('slam',{x,y:o.y,z});
    const half=FIST.w/2+R*.6,ax=half-Math.abs(p.x-x),az=half-Math.abs(p.z-z);
    if(ax<=0||az<=0||p.y+TALL<=y||p.y>=y+FIST.h)continue;
    if(f.mode==='slam')this.lose('squash');else if(ax<az)p.x+=Math.sign(p.x-x||1)*ax;else p.z+=Math.sign(p.z-z||1)*az
   }
   for(const [x,z,shift] of o.jets||[]){
    const j=jetAt(shift,this.t);if(j.mode==='up'&&jetAt(shift,was).mode==='warn')this.say('jet',{x,y:o.y,z});
    if(j.h>.2&&Math.hypot(p.x-x,p.z-z)<JET.r+R*.6&&p.y>o.y-.5&&p.y<o.y+j.h*JET.h)this.lose('burn')
   }
   if(o.goal&&p.ground===i&&!this.won&&Math.hypot(p.x-o.x,p.z-o.z)<1.7){this.won=true;this.say('win',{x:o.x,y:o.y,z:o.z})}
  });
  for(const c of this.coins)if(!c.got&&!c.f){
   const o=this.path[c.on],q=at(o,this.t);
   if(Math.hypot(p.x-q.x-c.dx,p.z-q.z-c.dz)<.85&&Math.abs(p.y+.6-q.y-c.dy-.8)<1.3)this.take(c)
  }
  if(p.y<SEA)this.lose('splash')
 }
 // الطيران من المدفع: درب واحد لين المنصة الجاية، ولو كانت تتحرك.
 soar(dt){
  const p=this.p,f=p.fly;f.s=Math.min(1,f.s+dt/f.T);const b=target(this.path[f.i+1],this.t,f.a),[x,y,z]=arc(f.a,b,high(f.a,b),f.s);
  p.vx=(x-p.x)/dt;p.vy=(y-p.y)/dt;p.vz=(z-p.z)/dt;p.x=x;p.y=y;p.z=z;p.face=Math.atan2(b.x-f.a.x,b.z-f.a.z);
  for(const c of this.coins)if(c.on===f.i&&f.s>=c.f)this.take(c);
  if(f.s>=1){p.fly=null;p.y+=.04;p.vx=p.vz=0;p.vy=-4;p.air=9;p.boost=true;p.buffer=0}
 }
}
