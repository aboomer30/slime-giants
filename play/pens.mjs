// ضربات الجزاء: قواعد بدون رسم. القول على z=0، والكورة على z=SPOT. مرة يشوت ومرة يصد.
// بروحه: كاس من ثلاث مباريات، وكل كاس أصعب. مع الربع: كل واحد يلاعب الثاني، والنجمة للي يدخل قول أو يصد.
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export const HALF=2.5,TOP=2.3,SPOT=8,R=.3,HANDS=7,EACH=5,MORE=3;
export const roundOf=w=>w%3,cupOf=w=>Math.floor(w/3),rivalOf=w=>w%10;
export const skillOf=(w,lost=0)=>clamp(.06+roundOf(w)*.1+cupOf(w)*.13-lost*.09,0,1);
// أشكال الكاس: يتغير مع كل كاس ياخذه.
export const TROPHIES=5,trophyOf=n=>clamp(n,1,TROPHIES)-1;
export const starsOf=(a,b)=>a>b?a-b>1?3:2:1;
// الحارس الآلي: يروح ويجي، ويلحق الكورة على قد شطارته. دايماً فيه زاوية تدخل: البعيدة عنه.
export const sway=(t,seed)=>1.15*Math.sin(t*1.25+seed*6.28);
export const reachOf=s=>.6+.12*s,runOf=s=>(3+1.2*s)*(.2+.13*s);
export function dive(s,from,to,err=0){const dx=to.x+err-from.x,dy=to.y-from.y,d=Math.hypot(dx,dy)||1e-4,k=Math.min(1,runOf(s)/d);return{x:clamp(from.x+dx*k,-HALF+.2,HALF-.2),y:clamp(from.y+dy*k,.3,TOP-.2)}}
export const caught=(hand,ball,reach)=>Math.hypot(hand.x-ball.x,hand.y-ball.y)<reach;
// وين وصلت الكورة: قول، ولا بالقايم، ولا برّا.
export const lands=b=>{const x=Math.abs(b.x),y=b.y;return x<HALF-R*.7&&y<TOP-R*.7?'goal':x<HALF+R&&y<TOP+R?'post':'out'};
// الشوتة الآلية: المبتدئ يشوت بالنص، والشاطر بالزوايا، ومرات يضيّعها.
export function botShot(s,r){
 const side=r()<.5?-1:1,wide=.3+s*.95+r()*1.05,miss=r()<.1-.05*s;return{x:side*(miss?HALF+.55:clamp(wide,.2,HALF-.32)),y:miss?1.2:r()<.62-.3*s?.4+r()*.35:.9+r()*(.5+s*.6),bend:s>.45?(r()*2-1)*1.5*(s-.35):0}
}
export const flightOf=s=>1.05-.3*s,gloveOf=s=>.74-.12*s,wobbleOf=s=>s<.1?0:.06+s*.2;
export const spotAt=(shot,u,from=SPOT)=>{const k=clamp(u,0,1.25),arc=Math.sin(Math.min(1,k)*Math.PI);return{x:shot.x*k+(shot.bend||0)*arc,y:R+(shot.y-R)*Math.min(1,k)+arc*(.25+shot.y*.18),z:from*(1-k)}};
// ---- بروحه ----
export class Match{
 constructor(rand=Math.random,{wins=0,lost=0}={}){
  Object.assign(this,{rand,wins,s:skillOf(wins,lost),t:0,n:0,phase:'ready',u:0,score:[0,0],pips:[[],[]],stars:0,aim:{x:0,y:1},hand:{x:0,y:1},goal:{x:0,y:1},over:false,result:'',seed:rand(),star:null,wait:1.1});this.next()
 }
 get mine(){return this.n%2===0}
 get tired(){return this.pips[0].length>EACH?.12*(this.pips[0].length-EACH):0}
 next(){this.phase='ready';this.u=0;this.result='';this.shot=null;this.wait=this.n?.35:1.1;this.hand={x:0,y:1};if(this.mine){this.aim={x:0,y:1};this.star={x:(this.rand()*2-1)*1.8,y:.6+this.rand()*1.1}}else{this.star=null;this.shot=botShot(this.s,this.rand);this.goal={x:0,y:1}}}
 // الدايرة ترجف مع الصعوبة، والضغطة تنحسب وين ما هي الحين.
 get ring(){const w=wobbleOf(this.s);return{x:this.aim.x+Math.sin(this.t*2.1)*w,y:clamp(this.aim.y+Math.cos(this.t*2.7)*w*.7,.25,9)}}
 point(x,y){if(this.mine){const e=this.s<.2?-.35:.5;this.aim={x:clamp(x,-HALF-e,HALF+e),y:clamp(y,.35,TOP+e)}}else this.goal={x:clamp(x,-HALF+.2,HALF-.2),y:clamp(y,.35,TOP-.3)}}
 kick(){if(this.phase!=='aim'||!this.mine)return false;this.shot={...this.ring,bend:0};this.from={x:sway(this.t,this.seed),y:.9};this.hand={...this.from};this.to=dive(clamp(this.s-this.tired,0,1),this.from,this.shot,(this.rand()*2-1)*.5*(1-this.s));this.phase='run';this.u=0;return true}
 step(dt,on=()=>{}){
  if(this.over)return;this.t+=dt;this.u+=dt;
  if(this.phase==='ready'){if(this.mine)this.hand={x:sway(this.t,this.seed),y:.9};if((this.wait-=dt)<=0){this.phase=this.mine?'aim':'run';this.u=0;on(this.mine?'aim':'guard')}}
  else if(this.phase==='aim')this.hand={x:sway(this.t,this.seed),y:.9};
  else if(this.phase==='run'){if(this.u>=(this.mine?.42:1)){this.phase='fly';this.u=0;on('kick',this.mine)}}
  else if(this.phase==='fly'){
   const T=this.time,u=this.u/T;if(this.mine){const k=clamp((u-.35)/.6,0,1);this.hand={x:this.from.x+(this.to.x-this.from.x)*k,y:this.from.y+(this.to.y-this.from.y)*k}}
   if(u>=1)this.land(on)
  }else if(this.phase==='show'&&this.u>=1.5)this.after(on);
  if(!this.mine&&this.phase!=='show'){const dx=this.goal.x-this.hand.x,dy=this.goal.y-this.hand.y,d=Math.hypot(dx,dy),k=Math.min(1,HANDS*dt/(d||1));this.hand.x+=dx*k;this.hand.y+=dy*k}
 }
 get time(){return this.mine?.62:flightOf(clamp(this.s-this.tired,0,1))}
 land(on){
  const where=lands(this.shot),save=where==='goal'&&caught(this.hand,this.shot,this.mine?reachOf(clamp(this.s-this.tired,0,1)):gloveOf(this.s)),i=this.mine?0:1;
  this.result=save?'save':where;const g=this.result==='goal';if(g)this.score[i]++;this.pips[i].push(g);
  this.lucky=!!(g&&this.star&&Math.hypot(this.star.x-this.shot.x,this.star.y-this.shot.y)<.62);if(this.lucky)this.stars++;this.phase='show';this.u=0;on(this.result,this.mine,this.lucky)
 }
 after(on){
  this.n++;const [a,b]=this.score,[p,q]=this.pips.map(l=>l.length);
  if(p===q&&p>=EACH&&(a!==b||p>=EACH+MORE)){this.over=true;on('end',a>b?1:a===b?2:3);return}
  if(p===q&&p===EACH)on('more');this.next()
 }
 get place(){return this.score[0]>this.score[1]?1:this.score[0]===this.score[1]?2:3}
 get points(){return this.score[0]*100+this.pips[1].filter(g=>!g).length*100+this.stars*50+(this.place===1?300:this.place===2?100:0)}
}
// ---- كاس الربع ----
export const GLOVE=.74,ROUNDS=3,TELL=3,SLOT=6,AIM=3.5,RUN=.45,FLY=.95,PRIZE=4;
// كم ضربة بكل دور: زوجي، عشان كل واحد يشوت مثل الثاني.
export const kicksIn=len=>Math.max(2,2*Math.round((len-PRIZE-ROUNDS*TELL)/(SLOT*2*ROUNDS)));
export const pairs=(n,r)=>n===2?[[0,1]]:[[[0,1],[2,3]],[[0,2],[1,3]],[[0,3],[1,2]]][r%3];
export class Cup{
 constructor(rand,order,me,len=120){
  this.rand=rand;this.all=order.map(slot=>({slot,human:true}));if(this.all.length===3)this.all.push({slot:4,human:false});this.i=order.indexOf(me);this.me=me;this.len=len;this.per=kicksIn(len);this.t=0;
  this.aim={x:0,y:1};this.hand={x:0,y:1};this.goal={x:0,y:1};this.lock=-9;this.own=Array(ROUNDS*this.per).fill(0);this.last=-1;this.peers=new Map;this.over=false;this.said='';this.fair=Array.from({length:ROUNDS*2*this.per},(_,i)=>{const r=rand(40+i);return{shot:botShot(.3,r),sway:r(),err:r()*2-1,luck:r()}})
 }
 get total(){return ROUNDS*(TELL+this.per*SLOT)}
 // وين وصلنا بالوقت: الدور، والضربة، والمرحلة.
 at(t=this.t){
  const one=TELL+this.per*SLOT,r=Math.floor(t/one);if(t<0)return{r:0,j:-1,k:-1,phase:'tell',u:t};if(r>=ROUNDS)return{r:ROUNDS-1,j:this.per-1,k:-1,phase:'prize',u:t-this.total};
  const v=t-r*one-TELL;if(v<0)return{r,j:-1,k:-1,phase:'tell',u:v+TELL};const j=Math.floor(v/SLOT),u=v-j*SLOT,k=r*this.per+j;
  return u<AIM?{r,j,k,phase:'aim',u}:u<AIM+RUN?{r,j,k,phase:'run',u:u-AIM}:u<AIM+RUN+FLY?{r,j,k,phase:'fly',u:u-AIM-RUN}:{r,j,k,phase:'show',u:u-AIM-RUN-FLY}
 }
 pairOf(i,r){const l=pairs(this.all.length,r),p=l.findIndex(q=>q.includes(i));return{p,pair:l[p]}}
 roles(k,pair){const j=k%this.per,s=j%2?pair[1]:pair[0];return{s,g:pair[0]===s?pair[1]:pair[0]}}
 get now(){const a=this.at(),{p,pair}=this.pairOf(this.i,a.r),q=this.roles(Math.max(0,a.k),pair);return{...a,p,pair,...q,mine:q.s===this.i,foe:this.all[pair[0]===this.i?pair[1]:pair[0]]}}
 luck(k,p){return this.fair[k*2+p]}
 here(i){const q=this.all[i];return q.human&&(i===this.i||!!this.peers.get(q.slot)&&!this.peers.get(q.slot).off)}
 point(x,y){const n=this.now;if(n.mine){if(this.lock!==n.k)this.aim={x:clamp(x,-HALF-.3,HALF+.3),y:clamp(y,.35,TOP+.3)}}else this.goal={x:clamp(x,-HALF+.2,HALF-.2),y:clamp(y,.35,TOP-.3)}}
 get ring(){return{x:this.aim.x+Math.sin(this.t*2.1)*.13,y:Math.max(.25,this.aim.y+Math.cos(this.t*2.7)*.1)}}
 kick(){const n=this.now;if(!n.mine||n.phase!=='aim'||this.lock===n.k)return false;this.shot={...this.ring,bend:0};this.aim={...this.shot};this.lock=n.k;return true}
 pack(){const n=this.now,c=v=>Math.round(v*100),d=r=>{let s=0;for(let j=this.per-1;j>=0;j--)s=s*3+this.own[r*this.per+j];return s},s=this.lock===n.k?this.shot:this.aim;return[Math.max(0,n.k)*2+(this.lock===n.k?1:0),c(s.x),c(s.y),c(this.hand.x),c(this.hand.y),d(0),d(1),d(2)]}
 static read(d,per){if(!Array.isArray(d)||d.length!==8)return null;const own=[];for(const n of d.slice(5))for(let j=0,s=Math.abs(n);j<per;j++){own.push(s%3);s=Math.floor(s/3)}return{k:Math.floor(Math.abs(d[0])/2),lock:!!(d[0]&1),x:clamp(d[1]/100,-3.2,3.2),y:clamp(d[2]/100,.2,3),hx:clamp(d[3]/100,-HALF,HALF),hy:clamp(d[4]/100,.2,TOP),own}}
 // الشوتة اللي بالجو: من جهاز اللي شات، وإذا ما وصلت نسويها من الحظ المشترك.
 shotOf(k,s,p){if(s===this.i)return this.lock===k?this.shot:null;const q=this.peers.get(this.all[s].slot);return this.here(s)?q?.k===k&&q.lock?{x:q.x,y:q.y,bend:0}:null:this.luck(k,p).shot}
 // نتيجة ضربة عند الكل: كلمة الحارس أول، وبعده اللي شات، والآلي ضد الآلي من الحظ.
 outcome(r,p,j,t=this.t){
  const k=r*this.per+j,end=(r+1)*TELL+(r*this.per+j)*SLOT+AIM+RUN+FLY;if(t<end)return 0;const pair=pairs(this.all.length,r)[p],{s,g}=this.roles(k,pair),say=i=>i===this.i?this.own[k]:this.peers.get(this.all[i].slot)?.own[k]||0;
  const a=this.all[g].human?say(g):0,b=this.all[s].human?say(s):0;if(a)return a;if(b&&(!this.here(g)||t>end+2.5))return b;if(!this.all[g].human&&b)return b;
  return !this.here(s)&&!this.here(g)||t>end+3.5?this.luck(k,p).luck<.6?1:2:0
 }
 // النجوم: قول للي شات، وصدة للحارس.
 table(){const l=this.all.map((q,i)=>({...q,i,stars:0}));for(let r=0;r<ROUNDS;r++)pairs(this.all.length,r).forEach((pair,p)=>{for(let j=0;j<this.per;j++){const o=this.outcome(r,p,j);if(o){const {s,g}=this.roles(r*this.per+j,pair);l[o===1?s:g].stars++}}});return l}
 get stars(){return this.table()[this.i].stars}
 pips(){const n=this.now,l=[[],[]];for(let j=0;j<this.per;j++){const o=this.outcome(n.r,n.p,j),{s}=this.roles(n.r*this.per+j,n.pair);l[s===this.i?0:1].push(o)}return l}
 hear(slot,d,off){const q=this.peers.get(slot)||{};if(d)Object.assign(q,d);q.off=off;this.peers.set(slot,q)}
 step(dt,t,on=()=>{}){
  if(this.over)return;this.t=t;const n=this.now;
  if(n.phase==='prize'){if(this.said!=='prize'){this.said='prize';on('prize')}if(n.u>PRIZE-1.2)this.over=true;return}
  if(n.phase==='tell'){if(this.said!=='tell'+n.r){this.said='tell'+n.r;this.hand={x:0,y:1};this.goal={x:0,y:1};on('tell',n.r)}return}
  if(this.last!==n.k){this.last=n.k;this.aim={x:0,y:1};this.hand={x:0,y:1};this.goal={x:0,y:1};this.live=null;this.done='';on(n.mine?'aim':'guard')}
  if(n.phase!=='aim'&&n.mine&&this.lock!==n.k){this.shot={...this.ring,bend:0};this.lock=n.k}
  if(n.mine){
   // الحارس عندي: ربعي من جهازه، أو الآلي.
   const f=this.luck(n.k,n.p),bot=!this.here(n.g),q=this.peers.get(this.all[n.g].slot);
   if(bot){const base={x:sway(n.k*SLOT+Math.min(n.phase==='aim'?n.u:AIM+(n.phase==='run'?n.u:RUN),AIM+RUN),f.sway),y:.9};if(n.phase==='fly'||n.phase==='show'){this.from??=base;const to=dive(.3,this.from,this.shot,f.err*.3),k=n.phase==='show'?1:clamp((n.u/FLY-.35)/.6,0,1);this.hand={x:this.from.x+(to.x-this.from.x)*k,y:this.from.y+(to.y-this.from.y)*k}}else{this.from=null;this.hand=base}}
   else if(q&&q.hx!==undefined){const k=1-Math.exp(-dt*12);this.hand.x+=(q.hx-this.hand.x)*k;this.hand.y+=(q.hy-this.hand.y)*k}
   this.live=n.phase==='fly'||n.phase==='show'?this.shot:null;
   if(n.phase==='fly'&&this.said!=='k'+n.k){this.said='k'+n.k;on('kick',true)}
   if(n.phase==='show'&&!this.done){
    const o=bot?0:this.peers.get(this.all[n.g].slot)?.own[n.k]||0,where=lands(this.shot);
    if(bot||o||n.u>.7||where!=='goal'){const save=where==='goal'&&(o?o===2:caught(this.hand,this.shot,bot?reachOf(.3):GLOVE));this.finish(n.k,save?'save':where,true,on)}
   }
  }else{
   const dx=this.goal.x-this.hand.x,dy=this.goal.y-this.hand.y,d=Math.hypot(dx,dy),k=Math.min(1,HANDS*dt/(d||1));if(!this.done){this.hand.x+=dx*k;this.hand.y+=dy*k}
   if(n.phase==='fly'||n.phase==='show'){this.live??=this.shotOf(n.k,n.s,n.p)||(n.phase==='show'||n.u>.3?this.luck(n.k,n.p).shot:null);if(this.live&&this.said!=='k'+n.k){this.said='k'+n.k;on('kick',false)}}
   if(n.phase==='show'&&!this.done){const where=lands(this.live);this.finish(n.k,where==='goal'&&caught(this.hand,this.live,GLOVE)?'save':where,false,on)}
  }
 }
 finish(k,result,mine,on){this.done=result;this.own[k]=result==='goal'?1:2;on(result,mine,false)}
}
