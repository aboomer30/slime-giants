// رمضان والعيد: النقصة (يوصّل الصحن للبيت اللي يبيه قبل المدفع) والعيدية (يعايد الجيران). القواعد بدون شاشة، وtests/ramadan.mjs يلعبها.
import {HALF,NEAR,FAR,HOUSES,SPEED,GRAB,LIFE} from './freej.mjs';
export {HALF,NEAR,FAR,HOUSES,SPEED,LIFE};
// الصحون: هريس، سمبوسة، لقيمات، تمر. كل نص شارع فيه أربع طاولات، كل صحن بطاولته.
export const KINDS=4,TRAY=3,WANT=3,KNOCK=.35,STANDS=[-6.5,-15.5,-24.5].flatMap(z=>[[-1.9,-1.2],[1.9,-1.2],[-1.9,1.2],[1.9,1.2]].map(([x,q],k)=>({x,z:z+q,k}))),PICK=1.15,BUMP=.72,BACK=2.2;
export const PLATE=5,KUNAFA=8,SNATCH=4,GREET=3,ELDER=8,FLY=8,POP=2,HUG=5,WALKERS=4,BALLOONS=3;
/* ---------- فوانيس الموسم والعيدية ---------- */
// كل يوم فانوس إذا فتح الصفحة، وفانوس ثاني إذا لعب. الهدايا الكبيرة على الطريق، واللبس يبقى له بعد الموسم.
export const LAMPS=25,GIFTS={3:{c:30},6:{w:'a:fanous'},10:{g:2},14:{w:'h:hilal'},19:{c:80},25:{w:'a:eidbag'}},lampGift=k=>GIFTS[k]||{c:10};
// العيدية: مرة باليوم بأيام العيد، ثلاث مرات بالموسم.
export const EIDS=[{c:60,g:1},{c:50},{c:50}];
export const ramOf=(a,year)=>{a=a&&typeof a==='object'&&a.y===year?a:{};const i=(v,m)=>Math.max(0,Math.min(m,v|0));return{y:year,n:i(a.n,LAMPS),d:i(a.d,1e6),p:i(a.p,1e6),e:i(a.e,EIDS.length),ed:i(a.ed,1e6)}};
export const lampReady=(D,day)=>D.n<LAMPS&&D.d!==day,playReady=(D,day)=>D.n<LAMPS&&D.p!==day,eidReady=(D,day)=>D.e<EIDS.length&&D.ed!==day;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),far=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
export class Ramadan{
 // parts: [['r',ثواني],['e',ثواني]]. own: بيوت وناس كل لاعب.
 constructor({parts=[['r',75]],own=Math.random,x=0}={}){
  this.parts=parts;this.len=parts.reduce((a,p)=>a+p[1],0);this.own=own;this.t=0;this.score=0;this.p={x,z:1.6,a:Math.PI,v:0};this.part='';this.over=false;this.peers=[];this.hugs={};
  this.house=HOUSES.map(()=>({want:-1,open:0,last:-9,lit:false}));this.tray=[];this.stand=STANDS.map(()=>0);this.hold=null;this.knock={i:-1,t:0};this.sweets=[];this.cat=null;this.catIn=0;this.more=0;this.sid=0;
  this.folk=[];this.folkIn=0;this.note=null;this.noteIn=5;this.balls=[];this.n={give:0,sweet:0,cat:0,back:0,greet:0,elder:0,note:0,pop:0,hug:0}
 }
 now(t=this.t){let a=0;for(const p of this.parts){if(t<a+p[1])return p[0];a+=p[1]}return this.parts.at(-1)[0]}
 left(){let a=0;for(const p of this.parts){a+=p[1];if(this.t<a)return a-this.t}return 0}
 // كم مضى من الجزء هذا: ٠ أوله و١ آخره، والسما تظلم معاه.
 part01(){let a=0;for(const p of this.parts){if(this.t<a+p[1])return(this.t-a)/p[1];a+=p[1]}return 1}
 wanting(){return this.house.flatMap((h,i)=>h.want>=0?[i]:[])}
 // ثلاث بيوت كل وحد يبي صحن غير الثاني، وما يطلع بيت لازق بالثاني.
 ask(){
  const w=this.wanting();if(w.length>=WANT)return;const free=HOUSES.map((_,i)=>i).filter(i=>!w.includes(i)&&this.t-this.house[i].last>6&&!w.some(j=>HOUSES[j].z===HOUSES[i].z)),any=free.length?free:HOUSES.map((_,i)=>i).filter(i=>!w.includes(i)&&this.t-this.house[i].last>3);if(!any.length)return;
  const i=any[Math.floor(this.own()*any.length)],used=w.map(j=>this.house[j].want),k=[0,1,2,3].filter(k=>!used.includes(k));this.house[i].want=k[Math.floor(this.own()*k.length)]
 }
 // حلاوة أو عيدية تطير وتطيح بالشارع.
 throw(x0,z0,n,o={}){const r=this.own,side=Math.sign(x0)||1;for(let k=0;k<n;k++)this.sweets.push({id:this.sid++,k:Math.floor(r()*6),coin:!!o.coin,x:clamp(x0-side*(o.near?(r()*2-1)*1.7:1.3+r()*2.6),-4.2,4.2),z:clamp(z0+(r()*2-1)*2,FAR+.6,NEAR-.6),x0,z0,t:-.1-k*.07})}
 step(dt,input={},on=()=>{},at=null){
  if(this.over)return;this.t=at??this.t+dt;const p=this.p,part=this.now();
  if(part!==this.part){if(this.part==='r')on('boom');this.part=part;this.hold=null;this.knock={i:-1,t:0};this.sweets=[];if(part==='r'){for(let i=0;i<WANT;i++)this.ask();this.catIn=16}else{this.tray=[];this.cat=null;for(const h of this.house)h.want=-1;this.folkIn=0;this.noteIn=9}on('part',part)}
  if(this.t>=this.len){this.over=true;if(part==='r')on('boom');on('end');return}
  const l=Math.hypot(input.x||0,input.z||0),k=l>1?1/l:1,vx=(input.x||0)*k*SPEED,vz=(input.z||0)*k*SPEED;p.x=clamp(p.x+vx*dt,-HALF+.42,HALF-.42);p.z=clamp(p.z+vz*dt,FAR,NEAR);p.v=Math.hypot(vx,vz);if(l>.08)p.a=Math.atan2(vx,vz);
  for(const h of this.house)h.open=Math.max(0,h.open-dt);
  for(let i=this.sweets.length-1;i>=0;i--){const s=this.sweets[i];s.t+=dt;if(s.t>.45&&far(s,p)<GRAB){this.sweets.splice(i,1);this.score++;this.n.sweet++;on('sweet',s)}else if(s.t>LIFE)this.sweets.splice(i,1)}
  if(part==='r')this.dishes(dt,on);else this.eid(dt,on)
 }
 dishes(dt,on){
  const p=this.p;if(this.wanting().length<WANT&&(this.more-=dt)<=0){this.more=.9;this.ask()}
  // الطاولات: ياخذ الصحن أول ما يقرب، ومرة وحدة لين يبتعد. إذا صينيته مليانة يبدل أقدم صحن.
  let near=-1;for(let i=0;i<STANDS.length;i++){this.stand[i]=Math.max(0,this.stand[i]-dt);const s=STANDS[i],d=far(s,p);if(d<BUMP){const q=d||1;p.x=s.x+(d?(p.x-s.x)/q:1)*BUMP;p.z=s.z+(d?(p.z-s.z)/q:0)*BUMP}if(d<PICK&&(near<0||d<far(STANDS[near],p)))near=i}
  if(near!==this.hold){this.hold=near;if(near>=0&&!this.stand[near]&&!this.tray.includes(STANDS[near].k)){if(this.tray.length>=TRAY)this.tray.shift();this.tray.push(STANDS[near].k);this.stand[near]=BACK;on('take',STANDS[near].k,near)}}
  // باب البيت: إذا الصحن معاه يعطيهم، وإذا مو معاه تهتز الصورة.
  const i=HOUSES.findIndex((h,i)=>this.house[i].want>=0&&Math.hypot(h.x*.9-p.x,h.z-p.z)<1.35),K=this.knock;
  if(i!==K.i){this.knock={i,t:0};if(i>=0)on(this.tray.includes(this.house[i].want)?'knock':'wrong',i)}
  else if(i>=0&&this.tray.includes(this.house[i].want)&&(K.t+=dt)>=KNOCK){
   const h=this.house[i],d=h.want,n=++this.n.give,gift=n%4===0;this.tray.splice(this.tray.indexOf(d),1);h.want=-1;h.last=this.t;h.open=3;h.lit=true;this.more=.9;this.score+=gift?PLATE+KUNAFA:PLATE;this.throw(HOUSES[i].x,HOUSES[i].z,3);this.knock={i:-1,t:0};on('give',i,{d,gift})
  }
  // القطو يركض ورا اللي شايل صحن. ياخذ صحن واحد ويشرد، وإذا لحقه يرجع له الصحن.
  const c=this.cat;if(!c){if(this.tray.length&&this.n.give>=2&&(this.catIn-=dt)<=0){const s=p.x>0?-1:1;this.cat={x:s*4.3,z:clamp(p.z+(p.z<-16?7:-7),FAR+1,NEAR-1),a:0,t:6.5,has:-1,flip:0,side:1};on('cat',this.cat)}return}
  c.t-=dt;const dx=p.x-c.x,dz=p.z-c.z,d=Math.hypot(dx,dz)||1;let x=dx/d,z=dz/d,v=3.7;
  if(c.has<0){if(!this.tray.length||c.t<=0){this.cat=null;this.catIn=11;on('gone');return}if(d<.85){c.has=this.tray.pop();c.t=8;on('snatch',c.has)}}
  else{if((c.flip-=dt)<0){c.flip=.5+this.own()*.6;c.side=this.own()<.5?-1:1}x=-dx/d+c.side*.8;z=-dz/d*1.2;if(Math.abs(c.x)>3.7&&Math.sign(x)===Math.sign(c.x))x=-x;if(c.z<FAR+2)z=1;if(c.z>NEAR-2)z=-1;v=3.4;
   if(d<1.05&&c.t<7.2){if(this.tray.length<TRAY&&!this.tray.includes(c.has))this.tray.push(c.has);this.score+=SNATCH;this.n.back++;on('catch',c);this.cat=null;this.catIn=12;return}if(c.t<=0){this.cat=null;this.catIn=11;on('gone');return}}
  const q=Math.hypot(x,z)||1;c.x=clamp(c.x+x/q*v*dt,-4.4,4.4);c.z=clamp(c.z+z/q*v*dt,FAR+.5,NEAR-.5);c.a=Math.atan2(x,z)
 }
 eid(dt,on){
  const p=this.p,r=this.own;
  // الجيران يطلعون من بيوتهم ويتمشون. كل خامس واحد الجد، وعيديته أكثر.
  if(this.folk.length<WALKERS&&(this.folkIn-=dt)<=0){this.folkIn=.7;const free=HOUSES.map((_,i)=>i).filter(i=>!this.folk.some(f=>f.home===i)&&Math.abs(HOUSES[i].z-p.z)<20),i=free[Math.floor(r()*free.length)];if(i!=null){const id=this.sid++,made=this.made=(this.made||0)+1;this.house[i].open=1.6;this.folk.push({id,home:i,who:made*3%8,big:made%5===0,x:HOUSES[i].x*.86,z:HOUSES[i].z,a:HOUSES[i].x>0?-Math.PI/2:Math.PI/2,to:null,hi:0,t:0});on('out',i)}}
  for(let i=this.folk.length-1;i>=0;i--){const f=this.folk[i];f.t+=dt;
   if(f.hi>0){if((f.hi-=dt)<=0){this.folk.splice(i,1);this.folkIn=Math.max(this.folkIn,.4)}continue}
   if(!f.to||far(f,f.to)<.4||f.t>9){f.t=0;f.to={x:(r()*2-1)*3.2,z:clamp(HOUSES[f.home].z+(r()*2-1)*6,FAR+1,NEAR-1)}}
   const dx=f.to.x-f.x,dz=f.to.z-f.z,d=Math.hypot(dx,dz)||1;f.x+=dx/d*1.15*dt;f.z+=dz/d*1.15*dt;f.a=Math.atan2(dx,dz);
   if(far(f,p)<(f.big?1.5:1.2)){f.hi=1.5;f.a=Math.atan2(p.x-f.x,p.z-f.z);this.score+=f.big?ELDER:GREET;this.n.greet++;if(f.big)this.n.elder++;this.throw(f.x,f.z,f.big?9:4,{coin:true,near:true});on('greet',f)}
  }
  // عيدية يطيّرها الهوا: يلحقها قبل لا تروح.
  const w=this.note;if(!w){if((this.noteIn-=dt)<=0){const s=p.z<-15?1:-1;this.note={x:0,z:clamp(p.z+s*3,FAR+1,NEAR-1),s,t:0,x0:(r()*2-1)*2};on('note')}}
  else{w.t+=dt;w.z+=w.s*3.5*dt;w.x=clamp(w.x0+Math.sin(w.t*2.2)*1.9,-4,4);if(w.t>.4&&far(w,p)<1.1){this.score+=FLY;this.n.note++;this.note=null;this.noteIn=11;on('fly',w)}else if(w.z<FAR||w.z>NEAR||w.t>8){this.note=null;this.noteIn=8;on('gone')}}
  // بوالين تتمشى على الأرض، يطقها وهو ماشي.
  while(this.balls.length<BALLOONS)this.balls.push({id:this.sid++,c:this.sid%5,x:(r()*2-1)*3.8,z:clamp(p.z+(r()*2-1)*13,FAR+1,NEAR-1),t:0});
  for(let i=this.balls.length-1;i>=0;i--){const b=this.balls[i];b.t+=dt;if(b.t>.6&&far(b,p)<.95){this.balls.splice(i,1);this.score+=POP;this.n.pop++;on('pop',b)}else if(b.t>14)this.balls.splice(i,1)}
  // يعايد ربيعه: الاثنين ياخذون، ومع نفس الربيع مرة كل ١٢ ثانية.
  for(const q of this.peers)if(!q.off&&far(q,p)<1.35&&this.t-(this.hugs[q.slot]??-99)>12){this.hugs[q.slot]=this.t;this.score+=HUG;this.n.hug++;on('hug',q)}
 }
 // أقرب شي زين يروح له: للسهم وللاعب الآلي.
 hint(){
  const p=this.p,near=l=>l.map(q=>({...q,d:Math.hypot(q.x-p.x,q.z-p.z)})).sort((a,b)=>a.d-b.d)[0];
  if(this.now()==='r'){
   const c=this.cat;if(c&&c.has>=0&&far(c,p)<6)return{x:c.x,z:c.z,k:'cat'};const w=this.wanting(),ok=near(w.filter(i=>this.tray.includes(this.house[i].want)).map(i=>({x:HOUSES[i].x*.9,z:HOUSES[i].z,k:'door',i})));if(ok)return ok;
   return near(STANDS.map((s,i)=>({x:s.x,z:s.z,k:'dish',i,q:s.k})).filter(s=>!this.stand[s.i]&&w.some(i=>this.house[i].want===s.q)))||null
  }
  const n=this.note&&near([{x:this.note.x,z:this.note.z,k:'note'}]),s=near(this.sweets.filter(s=>s.t>.2).map(s=>({x:s.x,z:s.z,k:'coin'})));if(n&&n.d<5)return n;if(s&&s.d<4)return s;return near(this.folk.filter(f=>!f.hi).map(f=>({x:f.x,z:f.z,k:'folk'})))||s||null
 }
 pack(){const p=this.p;return[Math.round(p.x*100),Math.round(p.z*100),Math.round(p.a*100),this.tray.reduce((a,k)=>a*5+k+1,0)]}
 static read(d){if(!Array.isArray(d)||d.length!==4||!d.every(Number.isFinite))return null;const tray=[];for(let v=clamp(d[3]|0,0,124);v>0;v=Math.floor(v/5))if(v%5)tray.unshift(v%5-1);return{x:clamp(d[0]/100,-HALF,HALF),z:clamp(d[1]/100,FAR,NEAR),a:d[2]/100,tray}}
}
