// تحدي القفز: القوانين والمراحل بدون رسم، عشان الاختبار يلعبها بنفس الكود.
export const R=.34,TALL=1.35,RUN=6.2,JUMP=10.4,BOOST=9.8,GRAV=27,SPRING=16,SEA=-6,DT=1/60;
export const FIST={w:2.7,h:1.7,up:4.6,cycle:3.6};
const TAU=Math.PI*2;

// كل منصة: x وz للنص، وy لسطحها. الترتيب بالقائمة هو ترتيب الطريق.
const box=(x,y,z,w,d,o)=>({kind:'box',x,y,z,w,d,...o}),disc=(x,y,z,r,o)=>({kind:'disc',x,y,z,r,w:r*2,d:r*2,...o});
export const STAGES=[
 {name:'جزر السلايم',sky:'day',path:[
  box(0,0,0,8,7,{island:1,tip:'اسحب يسار الشاشة عشان تمشي، واضغط «اقفز»'}),disc(0,0,-6.6,1.9,{coins:1}),disc(1.8,.4,-11,1.7,{coins:1}),disc(-.8,.9,-15.6,1.6,{coins:1}),
  box(-1,1.2,-20.5,3,3.6,{coins:1}),box(-1,1.2,-26,1.5,6,{coins:3}),box(-1,1.2,-33,6,5,{island:1,check:1}),
  disc(3.5,1.8,-36.5,1.6,{coins:1}),disc(8,2.4,-38,1.6,{coins:1}),box(12.6,2.8,-38,3,3,{coins:1}),
  disc(16.5,3.2,-41.5,1.6,{coins:1}),disc(17,3.6,-46.5,1.7,{coins:1}),box(17,3.6,-53.5,8,7,{island:1,goal:1})]},
 {name:'معمل الحلاوة',sky:'sunset',path:[
  box(0,0,0,8,7,{island:1,tip:'انتظر المنصة لين تصير قدامك، وبعدها نط'}),box(0,0,-7.6,3.2,3,{move:['x',2,5],coins:1}),box(0,.3,-13,3.4,3,{coins:1}),
  disc(0,.3,-17.6,1.4,{spring:1}),box(0,3.6,-23,4.4,4,{coins:2,tip:'لف حول العمود، ونط فوق العصا لما تقرب'}),disc(0,3.6,-30.5,4,{spin:[3.7,1.25],coins:2}),
  box(0,3.6,-38,5,4,{island:1,check:1}),box(4.9,5,-41,3,3,{move:['y',1.4,4.6],coins:1}),box(9.7,6.4,-42.5,3,3,{coins:1}),
  box(14.8,6.4,-43,3,3,{move:['z',2,5],coins:1}),box(19.8,6.4,-43,3,3,{coins:1}),disc(26.4,6.4,-45,3.6,{spin:[3.3,-1.45],coins:2}),
  box(34,6.4,-48,7,7,{island:1,goal:1})]},
 {name:'درب العملاق',sky:'night',path:[
  box(0,0,0,8,7,{island:1,tip:'هالبلاط يطيح من تحتك. لا توقف!'}),box(0,.1,-6,2.4,2.4,{fade:1,coins:1}),box(1.6,.2,-9.6,2.4,2.4,{fade:1,coins:1}),
  box(-.4,.3,-13.2,2.4,2.4,{fade:1,coins:1}),box(0,.4,-17.6,3.6,3.2,{coins:1,tip:'انتظر القبضة ترتفع، وبعدها اركض'}),
  box(0,.4,-26.6,3.4,12,{fists:[[0,-26.2,0],[0,-30,.5]],giant:[-11,-28,Math.PI/2],coins:3}),box(0,.4,-36.6,5.4,4.4,{island:1,check:1,tip:'اضغط «اقفز» مرتين: السلايم يرفعك'}),
  disc(0,1.4,-45.5,1.8,{coins:1}),disc(4.8,2,-47.8,1.6,{move:['z',1.2,4.4],coins:1}),
  box(9.4,2.5,-49,2.4,2.4,{fade:1,coins:1}),box(13,3,-49,2.4,2.4,{fade:1,coins:1}),box(16.6,3.4,-49,2.6,2.6,{coins:1}),
  box(25,3.4,-49,12,3.4,{fists:[[24.6,-49,0],[28.4,-49,.5]],giant:[26.5,-60,0],coins:3}),box(36,3.4,-49,7,7,{island:1,goal:1})]}
];

// مكان المنصة بأي وقت.
export function at(o,t){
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
export class World{
 constructor(n){
  this.stage=STAGES[n]||n;this.path=this.stage.path;this.t=0;this.events=[];this.falls=0;this.got=0;this.node=0;this.save=0;this.won=false;this.clock=0;
  this.tiles=this.path.map(()=>({gone:0,left:0}));this.coins=[];
  this.path.forEach((o,i)=>{for(let k=0;k<(o.coins||0);k++){
   const s=o.coins===1?0:(k/(o.coins-1)-.5)*.72,along=o.spin?1.9:0,a=o.spin?k*Math.PI:0,long=o.d>=o.w;
   this.coins.push({on:i,dx:o.spin?Math.cos(a)*along:long?0:s*o.w,dz:o.spin?Math.sin(a)*along:long?s*o.d:0,got:false})
  }});
  // المدينة مكان مفتوح: لها نقطة بداية، وبيوتها ما تنمشي داخلها.
  const [x,y,z]=this.stage.spawn||[0,0,1.2];this.p={x,y,z,vx:0,vy:0,vz:0,face:Math.PI,ground:0,air:0,buffer:0,boost:true,stun:0,dead:0};
 }
 // وقت مشترك بين اللاعبين: المنصة تاخذ اللي عليها معاها.
 sync(t){const p=this.p,o=this.path[p.ground];if(o&&!p.dead){const a=at(o,this.t),b=at(o,t);p.x+=b.x-a.x;p.y+=b.y-a.y;p.z+=b.z-a.z}this.t=t}
 say(name,o){this.events.push({name,...o})}
 heading(){if(this.stage.free)return null;const a=this.path[this.node],b=this.path[Math.min(this.node+1,this.path.length-1)];return a===b?null:Math.atan2(b.x-a.x,b.z-a.z)}
 inside(o,q,x,z,r){return o.kind==='disc'?Math.hypot(x-q.x,z-q.z)<o.r+r:Math.abs(x-q.x)<o.w/2+r&&Math.abs(z-q.z)<o.d/2+r}
 // أعلى سطح تحت نقطة، لظل اللاعب.
 floor(x,y,z){let best=null;this.path.forEach((o,i)=>{if(this.tiles[i].gone>0)return;const q=at(o,this.t);if(q.y<=y+.3&&this.inside(o,q,x,z,.1)&&(best===null||q.y>best))best=q.y});return best}
 lose(why){if(this.p.dead)return;this.p.dead=.75;this.falls++;this.say(why,{x:this.p.x,y:this.p.y,z:this.p.z})}
 back(){
  const o=this.path[this.save],p=this.p,[x,y,z]=this.stage.spawn||[o.x,o.y,o.z];Object.assign(p,{x,y,z,vx:0,vy:0,vz:0,ground:this.save,air:0,buffer:0,boost:true,stun:0,dead:0});
  this.node=this.save;this.tiles.forEach(s=>{s.gone=s.left=0});this.say('back',p)
 }
 step(dt,mx,mz,jump){
  const p=this.p,was=this.t;this.t+=dt;if(!this.won)this.clock+=dt;
  this.tiles.forEach((s,i)=>{
   if(s.left>0&&(s.left-=dt)<=0){s.gone=2.4;if(p.ground===i){p.ground=-1;p.air=9}this.say('gone',{i})}
   else if(s.gone>0&&(s.gone-=dt)<=0){s.gone=0;this.say('here',{i})}
  });
  if(p.dead){p.dead-=dt;if(p.dead<=0)this.back();return}
  // المنصة المتحركة تاخذ اللاعب معاها.
  if(p.ground>=0){const o=this.path[p.ground],a=at(o,was),b=at(o,this.t);p.x+=b.x-a.x;p.y+=b.y-a.y;p.z+=b.z-a.z}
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
  // أفقي، وبعده الجوانب. حافة أعلى بشوي تنطلع بدل ما توقف اللاعب.
  p.x+=p.vx*dt;p.z+=p.vz*dt;
  this.path.forEach((o,i)=>{
   if(this.tiles[i].gone>0)return;const q=at(o,this.t),h=o.island?1.6:1;
   if(p.y>=q.y-.02||p.y+TALL<=q.y-h||!this.inside(o,q,p.x,p.z,R*.8))return;
   if(q.y-p.y<.5&&p.vy<=3){p.y=q.y;return}
   if(o.kind==='disc'){const a=Math.atan2(p.z-q.z,p.x-q.x),r=o.r+R*.8;p.x=q.x+Math.cos(a)*r;p.z=q.z+Math.sin(a)*r}
   else{const ax=o.w/2+R*.8-Math.abs(p.x-q.x),az=o.d/2+R*.8-Math.abs(p.z-q.z);if(ax<az)p.x+=Math.sign(p.x-q.x)*ax;else p.z+=Math.sign(p.z-q.z)*az}
  });
  for(const s of this.stage.solids||[]){
   if(p.y>=s.h)continue;const dx=p.x-s.x,dz=p.z-s.z,c=Math.cos(s.a),n=Math.sin(s.a),u=dx*c-dz*n,v=dx*n+dz*c,ax=s.w/2+R-Math.abs(u),az=s.d/2+R-Math.abs(v);if(ax<=0||az<=0)continue;
   if(ax<az){const k=Math.sign(u)*ax;p.x+=k*c;p.z-=k*n}else{const k=Math.sign(v)*az;p.x+=k*n;p.z+=k*c}
  }
  // عمودي.
  const from=p.y;p.vy=Math.max(-24,p.vy-GRAV*dt);p.y+=p.vy*dt;let on=-1,top=-1e9;
  if(p.vy<=0)this.path.forEach((o,i)=>{
   if(this.tiles[i].gone>0)return;const q=at(o,this.t);
   if(from>=q.y-.12&&p.y<=q.y+.02&&q.y>top&&this.inside(o,q,p.x,p.z,R*.7)){on=i;top=q.y}
  });
  if(on>=0){
   const o=this.path[on],hit=p.vy;p.y=top;p.vy=0;p.boost=true;
   if(p.ground!==on){
    if(hit<-3)this.say('land',{x:p.x,y:p.y,z:p.z,hard:hit});
    if(on!==this.node)this.node=on;
    if(o.fade&&!this.tiles[on].left){this.tiles[on].left=.95;this.say('crack',{i:on})}
    if(o.check&&this.save<on){this.save=on;this.say('check',{i:on})}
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
   if(o.goal&&p.ground===i&&!this.won&&Math.hypot(p.x-o.x,p.z-o.z)<1.7){this.won=true;this.say('win',{x:o.x,y:o.y,z:o.z})}
  });
  for(const c of this.coins)if(!c.got){
   const o=this.path[c.on],q=at(o,this.t);
   if(Math.hypot(p.x-q.x-c.dx,p.z-q.z-c.dz)<.85&&Math.abs(p.y+.6-q.y-.8)<1.3){c.got=true;this.got++;this.say('coin',{x:p.x,y:p.y+1,z:p.z})}
  }
  if(p.y<SEA)this.lose('splash')
 }
}
