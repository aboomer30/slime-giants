// غميضة بالمدينة: قواعد بدون رسم. كل جولة واحد يدوّر والباقي يتخبّون، وكل واحد ياخذ دوره.
// اللي يدوّر هو اللي يقرر منو انلقى، والباقي يشوفون رقمه، عشان ما يختلفون.
import {CITY,DOORS} from '../obby/city.mjs';
const TAU=Math.PI*2,clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export const BODY=.36,EDGE=18.6,REACH=1.35,GRAB=1.5,SHUT=4,SPEED={seek:6.3,hide:5.7},CENTER=2.3;
export const KINDS=['barrel','box','bush','jar','tent'];
// أماكن الاختباء: ثابتة، بعيدة عن بيبان المدينة وعن بعضها.
export const SPOTS=[[0,-6.6],[5.6,-4.2],[-5.6,-4.2],[7.3,1.2],[-7.3,1.2],[4.3,-12.6],[-4.3,-12.6],[13.4,-5.2],[-13.4,-5.2],[12.6,6],[-12.6,6],[-3.6,6.4],[2.9,14.2],[-2.9,14.2],[0,17.4],[16.3,-1.9]].map(([x,z],i)=>({x,z,k:KINDS[(i*3+(i>>2))%5]}));
export const SLIMES=3,STARS=8,POINTS={kid:20,slime:3,star:2};
const walls=[...CITY.solids.filter(s=>s.w>1&&!s.season)];export const trunks=CITY.solids.filter(s=>s.w<=1);
// يطلعه من الجدران والشجر والنافورة. الأماكن نفسها يدخلها.
export function push(p,skip=-1){for(let k=0;k<4;k++)once(p,skip);return p}
// يبعد عن شي مدور.
export function out(p,x,z,r){const dx=p.x-x,dz=p.z-z,d=Math.hypot(dx,dz);if(d<r){const a=d>1e-4?Math.atan2(dz,dx):0;p.x=x+Math.cos(a)*r;p.z=z+Math.sin(a)*r}}
function once(p,skip){
 const l=Math.hypot(p.x,p.z);if(l>EDGE){p.x*=EDGE/l;p.z*=EDGE/l}
 if(skip!==null)SPOTS.forEach((s,i)=>{if(i!==skip)out(p,s.x,s.z,.55+BODY)});solid(p)
}
// بيوت المدينة وشجرها ونافورتها، ويستخدمها كنز اليوم بعد.
export function solid(p){
 out(p,0,0,CENTER+BODY);for(const t of trunks)out(p,t.x,t.z,.5+BODY);
 for(const s of walls){const dx=p.x-s.x,dz=p.z-s.z,c=Math.cos(s.a),n=Math.sin(s.a),u=dx*c-dz*n,v=dx*n+dz*c,ax=s.w/2+BODY-Math.abs(u),az=s.d/2+BODY-Math.abs(v);if(ax<=0||az<=0)continue;if(ax<az){const k=(Math.sign(u)||1)*ax;p.x+=k*c;p.z-=k*n}else{const k=(Math.sign(v)||1)*az;p.x+=k*n;p.z+=k*c}}
}
const free=(x,z)=>{const p=push({x,z});return Math.hypot(p.x-x,p.z-z)<.01};
export const starts=n=>Array.from({length:n},(_,i)=>{const a=i/Math.max(1,n)*TAU+.5;return{x:Math.sin(a)*3.6,z:Math.cos(a)*3.6}});
export class Hide{
 // order: أرقام أماكن اللاعبين بالغرفة. me: رقمي. len: طول الجولة الواحدة بالثواني.
 constructor(seed,rand,order,me,len=45){
  const first=seed%order.length;this.order=[...order.slice(first),...order.slice(0,first)];this.me=me;this.len=len;this.hideFor=len*.2;this.endFor=len*.045;this.rand=rand;this.score=0;this.round=-1;this.begin(0,0)
 }
 begin(n,at){
  this.round=n;this.t=at;this.over=n>=this.order.length;if(this.over)return;
  const r=this.rand(n+1),bag=SPOTS.map((_,i)=>i);for(let i=bag.length-1;i;i--){const j=Math.floor(r()*(i+1));[bag[i],bag[j]]=[bag[j],bag[i]]}
  this.seeker=this.order[n];this.slimes=bag.slice(0,SLIMES);this.stars=[];for(let i=0;i<400&&this.stars.length<STARS;i++){const a=r()*TAU,l=4+r()*13,x=Math.sin(a)*l,z=Math.cos(a)*l;if(free(x,z)&&this.stars.every(s=>Math.hypot(s.x-x,s.z-z)>3))this.stars.push({x,z})}
  const at0=starts(this.order.length)[this.order.indexOf(this.me)];this.p={x:at0.x,z:at0.z,a:Math.atan2(at0.x,at0.z),v:0};this.state=this.seeker===this.me?3:0;this.spot=-1;this.hold=false;this.open=new Map;this.caught=0;this.found=new Set;this.last=0;this.done=0
 }
 get seeking(){return this.t>=this.hideFor}
 get left(){return Math.max(0,this.seeking?this.len-this.endFor-this.t:this.hideFor-this.t)}
 get mask(){let m=0;for(const i of this.open.keys())m|=1<<i;return m}
 // اللي ينرسل للربع: مكاني، وحالتي، والجولة ووقتها، وشنو فتحت، ومنو لقيت.
 pack(){const p=this.p;return[Math.round(p.x*100),Math.round(p.z*100),Math.round(p.a*100),this.state+(this.spot+1)*10,this.round*1000+Math.min(999,Math.floor(this.t*10)),this.state===3?this.mask:0,this.state===3?this.caught:0]}
 static read(d){return{x:d[0]/100,z:d[1]/100,a:d[2]/100,state:d[3]%10,spot:Math.floor(d[3]/10)-1,round:Math.floor(d[4]/1000),t:d[4]%1000/10,mask:d[5],caught:d[6]}}
 // peers: [{slot, x, z, state, spot, round, t, mask, caught, off}]. input: {x,z} من -1 لـ1.
 step(dt,input,peers=[],on=()=>{}){
  if(this.over)return;this.t+=dt;
  // الجولة تتبع اللي سبقنا، إذا لقاهم كلهم بسرعة.
  for(const q of peers)if(!q.off&&q.round>this.round){this.begin(q.round,q.t);on('round',q.round);if(this.over){on('over');return}}
  while(this.t>=this.len){this.begin(this.round+1,this.t-this.len);on('round',this.round);if(this.over){on('over');return}}
  // اللي يدوّر طلع أو انقطع: ننقل للدور اللي بعده.
  const lead=peers.find(q=>q.slot===this.seeker);this.gone=this.state!==3&&(!lead||lead.off)?(this.gone||0)+dt:0;if(this.gone>4){this.gone=0;this.begin(this.round+1,0);on('round',this.round);if(this.over){on('over');return}}
  if(this.seeking&&!this.done){this.done=1;on('seek')}
  const p=this.p,mine=this.state===3,ending=this.t>this.len-this.endFor,go=Math.min(1,Math.hypot(input.x,input.z)),stuck=mine&&!this.seeking;
  if(go<.12)this.hold=false;
  if(this.state===1&&go>.3&&!this.hold){this.state=0;const s=SPOTS[this.spot],a=Math.atan2(input.x,input.z);p.x=s.x+Math.sin(a)*(REACH+.1);p.z=s.z+Math.cos(a)*(REACH+.1);this.spot=-1;this.hop=.25;on('out')}
  this.hop=Math.max(0,(this.hop||0)-dt);p.v=0;
  if(this.state!==1&&go>.12&&!stuck){const v=SPEED[mine?'seek':'hide']*go;p.x+=input.x/Math.max(1,go)*v*dt;p.z+=input.z/Math.max(1,go)*v*dt;p.v=v;const a=Math.atan2(input.x,input.z),d=Math.atan2(Math.sin(a-p.a),Math.cos(a-p.a));p.a+=d*(1-Math.exp(-dt*14));push(p)}
  const near=SPOTS.findIndex(s=>Math.hypot(s.x-p.x,s.z-p.z)<REACH);
  if(mine){
   for(const [i,t] of this.open)if(t+SHUT<this.t)this.open.delete(i);if(!this.seeking||ending)return;
   const hiders=peers.filter(q=>q.slot!==this.me);
   if(near>=0&&!this.open.has(near)&&go>.12){this.open.set(near,this.t);let got=false;for(const q of hiders)if(q.state===1&&q.spot===near&&q.round===this.round)got=this.catch(q,on)||got;const s=this.slimes.indexOf(near);if(s>=0&&!this.found.has(s)){this.found.add(s);this.score+=POINTS.slime;on('slime',near);got=true}if(!got)on('empty',near)}
   for(const q of hiders)if(q.state===0&&q.round===this.round&&Math.hypot(q.x-p.x,q.z-p.z)<GRAB)this.catch(q,on);
   // لقاهم كلهم: نكمل بعد ثانيتين ونص، والباقي يتبعونه.
   const live=hiders.filter(q=>!q.off);if(live.length&&live.every(q=>this.caught>>q.slot&1)){this.all??=this.t;if(this.t-this.all>this.len*.055){this.all=undefined;this.begin(this.round+1,0);on('round',this.round);if(this.over)on('over')}}else this.all=undefined;
   return
  }
  const boss=peers.find(q=>q.slot===this.seeker&&q.round===this.round);
  if(this.state!==2&&boss&&boss.caught>>this.me&1){this.state=2;this.spot=-1;push(p);on('caught');return}
  if(this.state===2)return;
  if(this.state===0&&!this.hop&&near>=0&&go>.12&&!(boss&&boss.mask>>near&1)&&!peers.some(q=>q.state===1&&q.spot===near&&q.round===this.round&&q.slot!==this.me)){this.state=1;this.spot=near;this.hold=true;p.x=SPOTS[near].x;p.z=SPOTS[near].z;on('in',near)}
  if(!this.seeking||ending)return;
  this.last+=dt*45/this.len;while(this.last>=1){this.last--;this.score++}
  if(this.state===0)this.stars.forEach((s,i)=>{if(!s.got&&Math.hypot(s.x-p.x,s.z-p.z)<1){s.got=1;this.score+=POINTS.star;on('star',i)}})
 }
 catch(q,on){if(this.caught>>q.slot&1)return false;this.caught|=1<<q.slot;this.score+=POINTS.kid;on('found',q.slot);return true}
 // حار بارد: كم المسافة لأقرب واحد ما انلقى.
 heat(peers){const l=peers.filter(q=>!q.off&&q.slot!==this.me&&q.round===this.round&&!(this.caught>>q.slot&1)).map(q=>Math.hypot(q.x-this.p.x,q.z-this.p.z));return l.length?Math.min(...l):Infinity}
}
export {DOORS};
