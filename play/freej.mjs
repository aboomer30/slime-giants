// فريج فبراير: القرقيعان (يطق البيبان ويجمع الحلاو) ومسيرة العيد الوطني (يرش السيارات بالماي). القواعد بدون شاشة، وtests/freej.mjs يلعبها.
export const HALF=5,NEAR=3,FAR=-33,DOORZ=[-2,-11,-20,-29],HOUSES=DOORZ.flatMap(z=>[{x:-HALF,z},{x:HALF,z}]),SPEED=5.4,KNOCK=.5,LIT=3,GRAB=.85,LIFE=8,LANE=1.75,CAR=3.1,REACH=7,SOAK=4,SOAKBIG=9,POP=2,CATCH=8,GOLDEN=5;
// كيس الموسم: كل كم حلاوة، وشنو يطلع له. اللبس يبقى له بعد الموسم.
export const BAG=[[40,{c:20}],[120,{w:'a:qbag'}],[240,{c:40}],[400,{w:'a:kwflag'}],[600,{g:2}],[850,{c:60}],[1150,{w:'h:flagcap'}],[1500,{g:4}]];
export const bagOf=(a,year)=>{a=a&&typeof a==='object'&&a.y===year?a:{};const n=Math.max(0,Math.min(99999,a.n|0)),k=Math.max(0,Math.min(BAG.length,a.k|0));return{y:year,n,k}};
export const bagHot=D=>D.k<BAG.length&&D.n>=BAG[D.k][0];
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),turn=(a,b)=>Math.abs(Math.atan2(Math.sin(a-b),Math.cos(a-b)));
export class Freej{
 // parts: [['q',ثواني],['w',ثواني]]. rng يطلع نفس السيارات عند الكل.
 constructor({parts=[['q',75]],rng=Math.random,own=rng,x=0}={}){
  this.parts=parts;this.len=parts.reduce((a,p)=>a+p[1],0);this.own=own;this.t=0;this.score=0;this.p={x,z:1.6,a:Math.PI,v:0};this.part='';this.lit=[];this.house=HOUSES.map(()=>({open:0,last:-9,kind:0}));this.sweets=[];this.runner=null;this.knock={i:-1,t:0};this.n={door:0,sweet:0,soak:0,pop:0,catch:0};this.relight=0;
  this.water=1;this.spray=false;this.aim=null;this.tick=0;this.dry=false;this.peers=[];this.over=false;
  // جدول السيارات والبوالين: معروف من البداية، فتبين عند الكل بنفس المكان.
  const w0=this.from('w');this.cars=[];this.balls=[];if(w0>=0){const end=w0+parts.find(p=>p[0]==='w')[1];for(let t=w0-3.2,i=0;t<end-1.5;t+=1.75+rng()*.8,i++)this.cars.push({i,t0:t,lane:i%2?1:-1,big:i%6===4,who:Math.floor(rng()*6),c:Math.floor(rng()*6),wet:0,done:false});for(let t=w0+2.5,i=0;t<end-3;t+=3.6+rng()*1.6,i++)this.balls.push({i,t0:t,x:(rng()*2-1)*3.6,z:-3-rng()*24,c:Math.floor(rng()*4),done:false})}
 }
 from(k){let t=0;for(const p of this.parts){if(p[0]===k)return t;t+=p[1]}return-1}
 now(t=this.t){let a=0;for(const p of this.parts){if(t<a+p[1])return p[0];a+=p[1]}return this.parts.at(-1)[0]}
 left(){let a=0;for(const p of this.parts){a+=p[1];if(this.t<a)return a-this.t}return 0}
 carZ(c,t=this.t){return c.lane<0?FAR-7+CAR*(t-c.t0)*1.15:NEAR+9-CAR*(t-c.t0)*1.15}
 live(c){const z=this.carZ(c);return z>FAR-7&&z<NEAR+9}
 ballUp(b){const k=(this.t-b.t0)/6;return k<0||k>1||b.done?-1:k}
 light(){for(let k=0;k<20&&this.lit.length<LIT;k++){const i=Math.floor(this.own()*HOUSES.length);if(!this.lit.includes(i)&&this.t-this.house[i].last>7&&!this.lit.some(j=>Math.abs(HOUSES[j].z-HOUSES[i].z)<1))this.lit.push(i)}for(let i=0;i<HOUSES.length&&this.lit.length<LIT;i++)if(!this.lit.includes(i)&&this.t-this.house[i].last>7)this.lit.push(i)}
 open(i,on){
  const h=HOUSES[i],s=this.house[i],n=++this.n.door,r=this.own;this.lit.splice(this.lit.indexOf(i),1);this.relight=1;s.last=this.t;s.open=3.2;
  // أول باب حلاو عادي، وبعدها مفاجآت: مطر حلاو، حلاوة ذهب، وسلايم يشرد بالكيس.
  s.kind=n===1?0:n%5===3?1:n%5===4&&!this.runner?2:n%5===0?3:0;const c=s.kind===1?13:s.kind===2?3:6,side=Math.sign(h.x);
  for(let k=0;k<c;k++){const wide=s.kind===1;this.sweets.push({k:Math.floor(r()*6),gold:s.kind===3&&!k,x:clamp(h.x-side*(1.4+r()*(wide?6.4:2.7)),-4.2,4.2),z:clamp(h.z+(r()*2-1)*(wide?5:2),FAR+.6,NEAR-.6),x0:h.x,z0:h.z,t:-.12-k*.07,id:n*20+k})}
  if(s.kind===2)this.runner={x:h.x-side*2.6,z:h.z+(h.z<-14?2:-2),a:0,t:9,flip:0,side:-side};on('open',i,s.kind)
 }
 step(dt,input={},on=()=>{},at=null){
  if(this.over)return;this.t=at??this.t+dt;const p=this.p,part=this.now();if(part!==this.part){this.part=part;this.knock={i:-1,t:0};if(part==='q')this.light();else{this.lit=[];this.runner=null}on('part',part)}
  if(this.t>=this.len){this.over=true;this.spray=false;on('end');return}
  const l=Math.hypot(input.x||0,input.z||0),k=l>1?1/l:1,vx=(input.x||0)*k*SPEED,vz=(input.z||0)*k*SPEED;p.x=clamp(p.x+vx*dt,-HALF+.42,HALF-.42);p.z=clamp(p.z+vz*dt,FAR,NEAR);p.v=Math.hypot(vx,vz);if(l>.08&&!this.aim)p.a=Math.atan2(vx,vz);
  for(const h of this.house)h.open=Math.max(0,h.open-dt);
  // الحلاو يطير من الباب ويطيح بالشارع، ويختفي بعد شوي.
  for(let i=this.sweets.length-1;i>=0;i--){const s=this.sweets[i];s.t+=dt;if(s.t>.45&&Math.hypot(s.x-p.x,s.z-p.z)<GRAB){this.sweets.splice(i,1);this.score+=s.gold?GOLDEN:1;this.n.sweet++;on(s.gold?'gold':'sweet',s)}else if(s.t>LIFE)this.sweets.splice(i,1)}
  if(part==='q')this.doors(dt,on);else this.parade(dt,input,on)
 }
 doors(dt,on){
  const p=this.p,K=this.knock;if(this.lit.length<LIT&&(this.relight-=dt)<=0){this.relight=1;this.light()}
  const i=this.lit.find(i=>Math.hypot(HOUSES[i].x*.9-p.x,HOUSES[i].z-p.z)<1.35)??-1;if(i!==K.i){this.knock={i,t:0};if(i>=0)on('knock',i)}else if(i>=0&&(K.t+=dt)>=KNOCK){this.open(i,on);this.knock={i:-1,t:0}}
  const r=this.runner;if(r){if((r.t-=dt)<=0){this.runner=null;on('gone')}else{
   // يشرد من اللاعب، ويلف بالزوايا.
   const dx=r.x-p.x,dz=r.z-p.z,d=Math.hypot(dx,dz)||1;if((r.flip-=dt)<0){r.flip=.5+this.own()*.6;r.side=this.own()<.5?-1:1}let x=dx/d+r.side*.9,z=dz/d*1.2;if(Math.abs(r.x)>3.7&&Math.sign(x)===Math.sign(r.x))x=-x;if(r.z<FAR+2)z=1;if(r.z>NEAR-2)z=-1;const q=Math.hypot(x,z)||1;r.x=clamp(r.x+x/q*3.5*dt,-4.3,4.3);r.z=clamp(r.z+z/q*3.5*dt,FAR+.5,NEAR-.5);r.a=Math.atan2(x,z);if(d<1&&r.t<8.3){this.runner=null;this.score+=CATCH;this.n.catch++;on('catch',r)}}}
 }
 targets(){const l=[];for(const c of this.cars)if(!c.done&&this.live(c))l.push({k:'car',o:c,x:c.lane*LANE,z:this.carZ(c)});for(const b of this.balls)if(this.ballUp(b)>=0)l.push({k:'ball',o:b,x:b.x,z:b.z});return l}
 parade(dt,input,on){
  const p=this.p;
  // السيارة تزحفه على جنب وما تأذيه.
  for(const c of this.cars)if(this.live(c)){const x=c.lane*LANE,z=this.carZ(c);if(Math.abs(p.x-x)<1.25&&Math.abs(p.z-z)<1.9){p.x=clamp(x+(p.x>=x?1:-1)*1.26,-HALF+.42,HALF-.42);if(Math.abs(p.x-x)<1.2)p.z=z+(p.z>=z?1.95:-1.95);if(!c.honk){c.honk=true;on('honk',c)}}}
  const want=!!input.act&&!this.dry;if(this.dry&&this.water>.35)this.dry=false;
  if(want){
   this.water=Math.max(0,this.water-dt/5.5);if(!this.water)this.dry=true;
   // يلف بروحه على أقرب هدف قدامه، وإذا ما فيه يرش قدام.
   let best=null,b=1e9;for(const q of this.targets()){const dx=q.x-p.x,dz=q.z-p.z,d=Math.hypot(dx,dz);if(d>REACH)continue;const v=d+turn(Math.atan2(dx,dz),p.a)*1.5+(this.aim&&this.aim.o===q.o?-2:0);if(v<b){b=v;best=q}}
   this.aim=best;if(best){p.a=Math.atan2(best.x-p.x,best.z-p.z);if((this.tick+=dt)>.15){this.tick=0;const o=best.o;if(best.k==='ball'){o.done=true;this.score+=POP;this.n.pop++;on('pop',o,best)}else{o.wet+=o.big?.09:.2;on('hit',o,best);if(o.wet>=.99){o.done=true;const w=o.big?SOAKBIG:SOAK;this.score+=w;this.n.soak++;on('soak',o,best)}}}}
  }else{this.aim=null;this.water=Math.min(1,this.water+dt/2.6)}
  if(want!==this.spray){this.spray=want;on(want?'on':'off')}
 }
 // أقرب شي زين يروح له: للسهم وللرفيق الآلي.
 hint(){
  const p=this.p,near=l=>l.map(q=>({...q,d:Math.hypot(q.x-p.x,q.z-p.z)})).sort((a,b)=>a.d-b.d)[0];
  if(this.now()==='q'){const s=near(this.sweets.filter(s=>s.t>.2)),r=this.runner&&near([this.runner]);if(r&&r.d<7)return{x:r.x,z:r.z,k:'run'};if(s&&s.d<6)return{x:s.x,z:s.z,k:'sweet'};const h=near(this.lit.map(i=>({x:HOUSES[i].x*.9,z:HOUSES[i].z,i})));return h?{x:h.x,z:h.z,k:'door',i:h.i}:null}
  const q=near(this.targets().filter(q=>q.z>FAR&&q.z<NEAR+3));return q?{x:q.x,z:q.z,k:q.k,d:q.d}:null
 }
 pack(){const p=this.p;return[Math.round(p.x*100),Math.round(p.z*100),Math.round(p.a*100),this.spray?1:0]}
 static read(d){return Array.isArray(d)&&d.length===4&&d.every(Number.isFinite)?{x:clamp(d[0]/100,-HALF,HALF),z:clamp(d[1]/100,FAR,NEAR),a:d[2]/100,spray:!!d[3]}:null}
}
