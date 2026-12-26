// كورة السلايم: قواعد بدون رسم. فريقين، اثنين بكل فريق، وملعب عليه حواجز فما تطلع الكورة برّا.
// مع الربع: كل جهاز يحرّك لاعبه، وآخر واحد لمس الكورة هو اللي يقرر وينها، عشان الضربة ما تتأخر عنده.
const TAU=Math.PI*2,clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),turn=(a,b)=>Math.atan2(Math.sin(b-a),Math.cos(b-a));
export const W=7.6,L=11.5,MOUTH=2.8,TOP=2.2,R=.55,BODY=.45,SPEED=6.1,END=1.5,CHEER=2.6,SHOT=15.5,SUPER=21;
// فرق الكاس: كل فوز يوصلك للي بعده، وكل واحد أشطر من اللي قبله. وإذا خسر الطفل، نفس الفريق يصير أسهل شوي لين يغلبه.
export const RIVALS=[['🌱','#8fd14f','leaf'],['🐝','#ffc52e','bee'],['🐟','#4fc3f7','fin'],['🍓','#ff5d73','berry'],['🌵','#3fae6a','cactus'],['❄️','#a9d8ff','ice'],['🌙','#8a7bff','moon'],['🔥','#ff8a3d','flame'],['🤖','#9fb0c4','robot'],['👑','#c77dff','crown']];
export const rivalOf=wins=>wins%RIVALS.length,skillOf=(wins,lost=0)=>Math.max(.1,Math.min(1,.12+Math.min(wins,9)*.075+Math.max(0,wins-9)*.02)-.13*lost);
export const MINE='#5ef0bf',THEIRS='#ff9ecb';
export const starsOf=(a,b)=>a>b?a-b>1||a>3?3:2:1;
// أماكن اللاعبين: الفريق 0 يهجم على z السالب، والفريق 1 على الموجب.
export const goalZ=team=>team?L:-L;
export function seats(order,rand){
 const l=[...order];for(let i=l.length-1;i>0;i--){const j=Math.floor(rand()*(i+1));[l[i],l[j]]=[l[j],l[i]]}
 const out=l.map((slot,i)=>({slot,team:i%2}));let bot=4;for(const team of [0,1])while(out.filter(s=>s.team===team).length<2)out.push({slot:bot++,team});
 return out.sort((a,b)=>a.team-b.team||a.slot-b.slot).map((s,i,all)=>({...s,i,human:s.slot<4,keeper:s.slot>3&&all.some(q=>q.team===s.team&&q.slot<s.slot)}))
}
export class Ball{
 // order: أرقام اللي يلعبون. me: رقمي. skill: شطارة البوتات من 0 لـ1.
 constructor(rand,order,me,{len=90,skill=.4,solo=false}={}){
  this.len=len;this.skill=skill;this.solo=solo;this.t=solo?-3.2:0;this.all=seats(order,rand(1)).map(s=>({...s,x:0,z:0,a:0,v:0,cool:0,dash:0,held:0,vx:0,vz:0,sup:false,think:0,aim:0}));
  this.p=this.all.find(s=>s.slot===me);this.me=me;this.team=this.p.team;this.score=[0,0];this.key=0;this.own=-1;this.h=-1;this.last=-1;this.cheer=0;this.over=false;this.taken=0;this.noise=rand(2);
  const r=rand(3);this.stars=[.16,.42,.68].map(k=>({at:k*len,x:(r()*2-1)*4.6,z:(r()*2-1)*5.5}));this.b={x:0,y:0,z:0,vx:0,vy:0,vz:0,fire:0};this.lose=-1;this.kickoff()
 }
 kickoff(){
  for(const q of this.all)this.place(q);this.b={x:0,y:0,z:0,vx:0,vy:0,vz:0,fire:0};this.own=-1;this.h=-1;this.last=-1
 }
 // اللي دخل عليه قول يبدأ أقرب للكورة.
 place(q){const s=q.team?-1:1,mates=this.all.filter(x=>x.team===q.team&&!x.keeper),k=mates.indexOf(q);q.x=q.keeper?0:mates.length>1?(k?1.7:-1.7)*s:0;q.z=s*(q.keeper?L-1.3:this.lose===q.team?3:4.2);q.a=q.team?0:Math.PI;q.v=q.vx=q.vz=q.cool=q.dash=q.held=0;if(q.to)q.to={x:q.x,z:q.z,a:q.a}}
 get total(){return this.score[0]+this.score[1]}
 get star(){const i=this.stars.findIndex((s,i)=>i>=this.taken&&this.t>=s.at);return i<0?null:{i,...this.stars[i]}}
 // منو يحرّك البوتات: أصغر رقم موجود.
 lead(peers){return !peers.some(q=>!q.off&&q.slot<this.me)}
 pack(){
  const p=this.p,b=this.b,c=v=>Math.round(v*100),mine=this.own===this.me;
  return[c(p.x),c(p.z),c(p.a),c(b.x),c(b.z),c(b.y),c(b.vx),c(b.vz),c(b.vy),this.key*4+(mine?1:0)+(b.fire>0?2:0),this.score[0]+this.score[1]*100+this.taken*10000,...this.all.map(q=>q!==p&&q.mine?(Math.round((q.x+10)*10))*301+Math.round((q.z+15)*10)+1:0)]
 }
 static read(d){
  if(!Array.isArray(d)||d.length<15)return null;const m=v=>v/100,s=Math.abs(d[10]);
  return{x:clamp(m(d[0]),-W,W),z:clamp(m(d[1]),-L,L),a:m(d[2]),b:{x:clamp(m(d[3]),-W,W),z:clamp(m(d[4]),-L-1.5,L+1.5),y:clamp(m(d[5]),0,8),vx:clamp(m(d[6]),-25,25),vz:clamp(m(d[7]),-25,25),vy:clamp(m(d[8]),-25,25)},key:Math.floor(Math.abs(d[9])/4),mine:!!(d[9]&1),fire:!!(d[9]&2),score:[s%100,Math.floor(s/100)%100],taken:Math.min(3,Math.floor(s/10000)),bots:d.slice(11,15).map(n=>n>0?{x:Math.floor((n-1)/301)/10-10,z:(n-1)%301/10-15}:null)}
 }
 // رسالة من واحد من الربع. نفس الرسالة ما تنقرا مرتين.
 hear(q,on){
  const d=q.d;if(!d||q.seen===d.raw)return;const o=this.all.find(s=>s.slot===q.slot);if(!o)return;o.to={x:d.x,z:d.z,a:d.a};
  d.bots.forEach((s,i)=>{const w=this.all[i];if(s&&w&&!w.mine&&w!==this.p)w.to={x:s.x,z:s.z}});this.taken=Math.max(this.taken,d.taken);
  // القول يغلب أي لمسة، وبعده آخر لمسة، وبعدها الرقم الأصغر.
  const now=this.total,s=[0,1].map(i=>Math.max(this.score[i],d.score[i])),more=s[0]+s[1]>now;
  if(more){const team=s[0]>this.score[0]?0:1;this.score=s;this.key=Math.max(this.key,d.key);this.goal(team,on);if(d.mine)this.adopt(q.slot,d);return}
  if(d.score[0]+d.score[1]<now||!d.mine)return;
  if(d.key>this.key||d.key===this.key&&(this.own===q.slot||this.own===-1||q.slot<this.own))this.adopt(q.slot,d)
 }
 adopt(slot,d){
  if(this.h>=0&&this.all[this.h].mine&&this.own!==slot)this.all[this.h].cool=.45;const b=this.b,far=Math.hypot(d.b.x-b.x,d.b.z-b.z);this.off=far<5?{x:b.x-d.b.x,z:b.z-d.b.z,y:b.y-d.b.y}:null;
  this.key=d.key;this.own=slot;this.h=-1;this.b={...d.b,fire:d.fire?Math.max(b.fire,.3):0}
 }
 goal(team,on){this.cheer=CHEER;this.lose=1-team;this.h=-1;for(const q of this.all)q.held=0;on('goal',team)}
 touch(q,on){const i=q.i;if(this.h===i)return;if(this.h>=0)this.all[this.h].cool=Math.max(this.all[this.h].cool,.5);this.h=i;q.held=0;this.last=i;this.key++;this.own=this.me;this.off=null;this.b.fire=0;on('touch',i)}
 // الضربة: إذا وجهه صوب القول تروح للقول، وإلا وين ما هو يشوف.
 kick(q,on,power=SHOT,to=null){
  const g=goalZ(q.team),dz=g-q.z,face=Math.atan2(-q.x,dz);let a=q.a;
  if(to)a=Math.atan2(to.x-q.x,to.z-q.z);else if(Math.abs(turn(q.a,face))<1.75){const s=Math.sin(q.a),c=Math.cos(q.a),hit=c*dz>.2?q.x+s/c*dz:q.x;
   // مساعدة خفيفة: تميل للزاوية البعيدة عن الحارس.
   const far=MOUTH-.75,kp=q.human&&this.all.find(o=>o.keeper&&o.team!==q.team),aim=clamp(hit,-far,far);a=Math.atan2((kp?aim*.45+(kp.x>aim?-far:far)*.55:aim)-q.x,dz)}
  const sup=q.sup&&!to,v=sup?SUPER:power,b=this.b;if(sup)q.sup=false;q.a=a;b.vx=Math.sin(a)*v;b.vz=Math.cos(a)*v;b.vy=sup?3.4:to?1.5:2.6;b.fire=sup?1.4:0;this.h=-1;q.cool=.35;this.key++;this.own=this.me;this.off=null;on(sup?'super':'kick',q.i)
 }
 step(dt,input,peers=[],on=()=>{}){
  // بعد الصافرة نسمع النتيجة بس، يمكن قول آخر ثانية وصل متأخر.
  if(this.over){for(const q of peers)if(q.d)this.score=this.score.map((n,i)=>Math.max(n,q.d.score[i]));return}
  if(this.solo)this.t+=dt;const live=this.t>=0,lead=this.lead(peers);
  for(const q of this.all)q.mine=q===this.p||lead&&(!q.human||!peers.some(s=>s.slot===q.slot&&!s.off));
  for(const q of peers)this.hear(q,on);
  if(this.t>=this.len-(this.solo?0:END)){this.over=true;on('end');return}
  if(!live)return;
  const was=this.cheer;if(was>0&&(this.cheer-=dt)<=0){this.cheer=0;const kept=this.key,fresh=this.own>=0&&this.h<0&&this.key!==this.goalKey;for(const q of this.all)if(q.mine)this.place(q);if(!fresh)this.kickoff();this.key=kept;on('again')}
  const p=this.p,play=!this.cheer;
  this.walk(p,input.x,input.z,SPEED*(this.h===p.i?.95:1),dt);
  if(input.kick&&play){if(this.h===p.i)this.kick(p,on);else if(p.dash<=0&&p.cool<=.1){p.dash=.26;on('dash',p.i)}}
  for(const q of this.all){
   q.cool=Math.max(0,q.cool-dt);q.dash=Math.max(0,q.dash-dt);if(q===p)continue;
   if(q.mine){if(play)this.think(q,dt,on);else q.v=0}
   else if(q.to){const k=1-Math.exp(-dt*11),x=q.x,z=q.z;if(Math.hypot(q.to.x-x,q.to.z-z)>5){q.x=q.to.x;q.z=q.to.z}else{q.x+=(q.to.x-x)*k;q.z+=(q.to.z-z)*k}const v=Math.hypot(q.x-x,q.z-z)/dt;q.v+=(v-q.v)*Math.min(1,dt*10);if(q.to.a!==undefined)q.a+=turn(q.a,q.to.a)*k;else if(q.v>1)q.a+=turn(q.a,Math.atan2(q.x-x,q.z-z))*k}
  }
  // الأجسام ما تدخل ببعض.
  for(const q of this.all)for(const o of this.all)if(q.mine&&o!==q){const dx=q.x-o.x,dz=q.z-o.z,d=Math.hypot(dx,dz);if(d<BODY*1.7&&d>1e-4){const k=(BODY*1.7-d)*(o.mine?.5:1)/d;q.x+=dx*k;q.z+=dz*k}}
  for(const q of this.all)if(q.mine){q.x=clamp(q.x,-W+BODY,W-BODY);q.z=clamp(q.z,-L+BODY,L-BODY)}
  const s=this.star;if(s&&play&&Math.hypot(s.x-p.x,s.z-p.z)<1){this.taken=s.i+1;p.sup=true;on('star',s)}
  // الحارس إذا مسكها ما تنأخذ منه، والبوت ينطر شوي قبل لا يأخذها من طفل.
  const hold=this.h>=0?this.all[this.h]:null;if(hold!==this.was){this.was=hold;if(hold&&hold!==p)hold.held=0}if(hold?.human)hold.held+=dt;
  if(play&&!(this.h>=0&&this.all[this.h].keeper))for(const q of this.all)if(q.mine&&!q.cool&&q.i!==this.h&&this.b.y<1.1&&!(hold?.human&&!q.human&&hold.held<1.5-this.skill)){
   const d=Math.hypot(this.b.x-q.x,this.b.z-q.z),mate=this.h>=0&&this.all[this.h].team===q.team;if(d<BODY+R+(q.dash?.35:.1)&&!mate&&!(this.b.fire>0&&!q.keeper)){
    // شوتة قوية: الحارس يا يمسكها يا يصدها وترجع تلعب.
    const fast=q.keeper&&Math.hypot(this.b.vx,this.b.vz)>8,sure=this.solo&&q.team===this.team?.45:.2+this.skill*.6;
    if(fast&&this.noise()>sure){this.key++;this.own=this.me;this.off=null;q.cool=.5;const s=q.team?-1:1;Object.assign(this.b,{vx:(this.noise()*2-1)*7,vz:-s*(3+this.noise()*4),vy:4,fire:0});on('save',q.i)}else this.touch(q,on)}}
  this.roll(dt,on,lead,peers)
 }
 walk(q,x,z,v,dt){
  const go=Math.min(1,Math.hypot(x,z));q.vx=q.vz=0;if(q.dash>0){v+=5.5;if(go<.12){x=Math.sin(q.a);z=Math.cos(q.a)}}else if(go<.12){q.v=0;return}
  const l=Math.max(1e-4,Math.hypot(x,z)),k=q.dash>0?1:go;q.vx=x/l*v*k;q.vz=z/l*v*k;q.x+=q.vx*dt;q.z+=q.vz*dt;q.v=v*k;q.a+=turn(q.a,Math.atan2(x,z))*(1-Math.exp(-dt*13))
 }
 // البوت: حارس يغطي القول، أو مهاجم يلحق الكورة ويشوت. إذا الطفل متأخر يهدا شوي.
 think(q,dt,on){
  const b=this.b,s=q.team?-1:1,own=-goalZ(q.team),gap=this.solo&&q.team!==this.team?this.score[q.team]-this.score[this.team]:0,k=clamp((this.solo&&q.team===this.team?.35:this.skill)*(gap>1?.6:gap<-2?1.25:1),0,1),v=3.5+k*2.5,to=(x,z,m=v)=>{const dx=x-q.x,dz=z-q.z,d=Math.hypot(dx,dz);if(d>.12)this.walk(q,dx/d*Math.min(1,d*2),dz/d*Math.min(1,d*2),m,dt);else q.v=0};
  if((q.think-=dt)<=0){q.think=.35+this.noise()*.5;q.aim=(this.noise()*2-1)}
  if(this.h===q.i){
   q.held+=dt;const mate=this.all.find(o=>o.team===q.team&&o!==q),g=goalZ(q.team);
   if(q.keeper){to(q.x+q.aim*.6,q.z-s*1.2,v*.8);if(q.held>.55)this.kick(q,on,10.5,{x:mate.x+mate.vx*.4,z:mate.z-s*1.2});return}
   to(clamp(q.x*.6+q.aim*2.2,-4.5,4.5),g+s*1.5,v*.92);if(q.held>.5+(1-k)*.9&&Math.abs(g-q.z)<5.2+k*2.6){const x=q.aim*MOUTH*(1.45-k*.75);this.kick(q,on,10+k*4.5,{x,z:g})}return
  }
  const near=Math.hypot(b.x-q.x,b.z-q.z),mine=this.h>=0&&this.all[this.h].team===q.team;
  if(q.keeper){if(near<2.6+k&&!mine&&(own-b.z)*s<6)return to(b.x+b.vx*.1,b.z+b.vz*.1);
   // الشاطر يقرا وين رايحة الشوتة ويوقف قدامها.
   const fly=b.vz*s>5?(own-s-b.z)/b.vz:-1,x=fly>0&&fly<1.2?b.x*(.6-.6*k)+(b.x+b.vx*fly)*(.05+k*.95):b.x*.6;return to(clamp(x+q.aim*(1-k)*1.2,-MOUTH*.9,MOUTH*.9),own-s*(1.1+clamp((own-b.z)*s*.12,0,1.6)),v*(fly>0?.45+k*.8:.6+k*.25))}
  if(mine)return to(q.aim*3.5,clamp(b.z-s*3,-L+2,L-2),v*.9);
  to(b.x+b.vx*.16+q.aim*(1-k)*.9,b.z+b.vz*.16+(1-k)*s*.35)
 }
 roll(dt,on,lead,peers){
  const b=this.b;b.fire=Math.max(0,b.fire-dt);if(this.off){const k=Math.exp(-dt*9);this.off.x*=k;this.off.y*=k;this.off.z*=k}
  const q=this.h>=0?this.all[this.h]:null;
  if(q&&q.mine){const d=BODY+R+.08,k=1-Math.exp(-dt*16);b.x+=(clamp(q.x+Math.sin(q.a)*d,-W+R,W-R)-b.x)*k;b.z+=(q.z+Math.cos(q.a)*d-b.z)*k;b.y+=(0-b.y)*k;b.vx=q.vx;b.vz=q.vz;b.vy=0}
  else{
   b.vy-=17*dt;b.y+=b.vy*dt;if(b.y<=0){b.y=0;if(b.vy<-1.6){b.vy*=-.58;on('bounce')}else b.vy=0}
   const f=Math.exp(-dt*(b.y>.05?.2:.95));b.vx*=f;b.vz*=f;b.x+=b.vx*dt;b.z+=b.vz*dt
  }
  const inside=Math.abs(b.x)<MOUTH-.15&&b.y<TOP-.3,end=Math.sign(b.z),past=Math.abs(b.z)>L-R;
  if(past&&(inside||Math.abs(b.z)>L)){
   // داخل الشبكة: ما ترجع.
   b.x=clamp(b.x,-MOUTH+R,MOUTH-R);if(Math.abs(b.z)>L+1){b.z=end*(L+1);b.vz=0;b.vx*=.9}
   const lost=this.own>=0&&this.own!==this.me&&!peers.some(s=>s.slot===this.own&&!s.off);
   if(!this.cheer&&Math.abs(b.z)>L+R*.35&&(this.own===this.me||(this.own<0||lost)&&lead)){const team=end<0?0:1;this.score[team]++;this.key++;this.own=this.me;this.goalKey=this.key;this.goal(team,on)}
  }else{
   if(Math.abs(b.x)>W-R){b.x=Math.sign(b.x)*(W-R);if(Math.abs(b.vx)>1.5&&!(q&&q.mine))on('wall');b.vx*=-.8}
   if(past){b.z=end*(L-R);if(Math.abs(b.vz)>1.5&&!(q&&q.mine))on('wall');b.vz*=-.8}
  }
 }
}
