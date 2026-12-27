// قواعد مطعم السلايم. بدون شاشة وبدون شبكة وبدون حفظ.
// الطلب صورة: الطفل يحط نفس الأشياء بالترتيب، وبعدها يقدّمه. ما فيها خسارة، والزبون ما يزعل ويروح.
export const FOODS=['burger','pizza','ice','juice'];
// الأشياء على الأزرار. الرقم الثاني: كم زبون لازم يفرح عشان تنفتح.
export const TRAY={
 burger:[['beef',0],['cheese',0],['lettuce',0],['tomato',0],['egg',4],['sauce',10],['chick',18],['top',0]],
 pizza:[['red',0],['melt',0],['salami',0],['olive',0],['corn',0],['mush',14],['pepper',22],['oven',0]],
 ice:[['cone',0],['cup',0],['berry',0],['van',0],['choc',0],['pist',26],['cherry',0],['sprink',0]],
 juice:[['orange',0],['straw',0],['kiwi',0],['melon',0],['mango',34],['blue',42],['pour',0]]};
export const FILL=TRAY.burger.slice(0,7).map(x=>x[0]),TOPS=['salami','olive','corn','mush','pepper'],SCOOPS=['berry','van','choc','pist'],FRUIT=['orange','straw','kiwi','melon','mango','blue'];
// المطعم يكبر خمس مرات بذهب اللعبة: كل مستوى شكل يديد، وأكل يديد، وإكرامية أكثر كل يوم.
export const PLACES=[
 {id:'cart',e:'🛒',n:'عربة الأكل',cost:0,jar:10,food:'burger'},
 {id:'shop',e:'🍕',n:'محل البيتزا',cost:200,jar:20,food:'pizza'},
 {id:'diner',e:'🍦',n:'المطعم',cost:500,jar:35,food:'ice'},
 {id:'tower',e:'🧃',n:'مطعم الدورين',cost:1000,jar:55,food:'juice'},
 {id:'palace',e:'👑',n:'قصر الأكل',cost:2000,jar:80,food:''}];
export const foodsAt=l=>FOODS.slice(0,Math.min(4,l+1));
export const openAt=(food,happy)=>TRAY[food].filter(([,n])=>happy>=n).map(x=>x[0]);
// اللي انفتح بين رقمين، من الأكل اللي عنده.
export const fresh=(l,from,to)=>foodsAt(l).flatMap(f=>TRAY[f].filter(([,n])=>n>from&&n<=to).map(x=>x[0]));
const whole=(n,max)=>Number.isFinite(+n)?Math.max(0,Math.min(max,Math.floor(+n))):0;
export const clean=A=>{A=A&&typeof A==='object'?A:{};return{s:whole(A.s,1e6),l:whole(A.l,PLACES.length-1),d:whole(A.d,1e6)}};
export const jarOpen=(D,day)=>D.d<day;

// size من ٠ إلى ٢: كم شي بالطلب.
export function recipe(rand,food,size,happy=1e6){
 const pick=l=>l[Math.floor(rand()*l.length)],has=l=>l.filter(k=>TRAY[food].some(([q,n])=>q===k&&happy>=n));
 if(food==='burger'){const l=has(FILL),s=[];while(s.length<2+size){const k=pick(l);if(k!==s.at(-1)&&s.filter(x=>x===k).length<2)s.push(k)}return{food,steps:[...s,'top']}}
 if(food==='pizza'){const l=has(TOPS),a=pick(l),b=pick(l.filter(k=>k!==a)),n=1+size+Math.floor(rand()*2),m=1+Math.floor(rand()*(1+size));return{food,steps:['red','melt',...Array(n).fill(a),...Array(m).fill(b)]}}
 if(food==='ice'){const l=has(SCOOPS),s=[];while(s.length<Math.min(4,1+size+Math.floor(rand()*2)))s.push(pick(l));return{food,steps:[rand()<.5?'cone':'cup',...s,rand()<.5?'cherry':'sprink']}}
 const l=has(FRUIT),a=pick(l);return{food,steps:size||rand()<.5?[a,pick(l.filter(k=>k!==a))]:[a],line:.5+Math.floor(rand()*3)*.15}
}
export const keyOf=r=>r.food+r.steps.join()+(r.line||'');

export const BAKE=3.4,GREEN=[.52,.82],FLOW=.36,NEAR=.1;
// الأكل اللي قدام الطباخ.
export class Dish{
 constructor(rec){this.rec=rec;this.got=[];this.phase='build';this.t=0;this.fill=0;this.pouring=false;this.perfect=true;this.slips=0}
 // شنو يقبل الحين: البيتزا بعد الجبن بأي ترتيب، والباقي بالترتيب.
 get next(){
  if(this.phase!=='build')return[];const{food,steps}=this.rec,n=this.got.length;if(food!=='pizza'||n<2)return steps.slice(n,n+1);
  const left=steps.slice();for(const k of this.got)left.splice(left.indexOf(k),1);return[...new Set(left)]
 }
 add(k){
  if(this.phase!=='build')return'';if(!this.next.includes(k)){this.perfect=false;this.slips++;return'no'}
  this.got.push(k);if(this.got.length===this.rec.steps.length)this.phase=this.rec.food==='pizza'?'raw':this.rec.food==='juice'?'pour':'ready';return'ok'
 }
 bake(){if(this.phase==='raw'){this.phase='bake';this.t=0;return'in'}if(this.phase==='bake'&&this.t>.35){this.take();return'out'}return''}
 take(){const k=this.t/BAKE;this.good=k>=GREEN[0]&&k<=GREEN[1];this.dark=Math.min(1,k);if(!this.good)this.perfect=false;this.phase='ready'}
 // يعصر لين الخط. إذا وقف قبله يكمل، وإذا زاد يوقف بروحه فوق.
 pour(on){if(this.phase!=='pour')return'';if(on){this.pouring=true;return'on'}if(!this.pouring)return'';this.pouring=false;if(this.fill>=this.rec.line-NEAR){this.level();return'done'}return'off'}
 level(){this.good=Math.abs(this.fill-this.rec.line)<=NEAR;if(!this.good)this.perfect=false;this.pouring=false;this.phase='ready'}
 step(dt){
  if(this.phase==='bake'){this.t+=dt;if(this.t>=BAKE){this.t=BAKE;this.take();return'out'}}
  if(this.phase==='pour'&&this.pouring){this.fill+=dt*FLOW;if(this.fill>=.97){this.fill=.97;this.level();return'done'}}
  return''
 }
 // كم جزء خلص، من ٠ إلى ١، عشان صاحبه يشوف.
 get done(){return this.phase==='ready'?1:this.got.length/(this.rec.steps.length+1)}
}

/* ---------- دوام المطعم بروحه ---------- */
export const guests=l=>5+(l>1)+(l>3);
export class Shift{
 constructor(rand,{lv=0,size=0,happy=0}={}){
  const foods=foodsAt(lv),n=guests(lv),vip=lv>1?1+Math.floor(rand()*(n-1)):-1;let last='';
  // الأكل اليديد أول واحد، وبعده بالدور، فكل نوع يطلع.
  this.line=Array.from({length:n},(_,i)=>{const food=foods[(i+1)*(foods.length-1)%foods.length];let r,t=0;do r=recipe(rand,food,Math.min(2,size+(i>2&&rand()<.5?1:0)),happy);while(keyOf(r)===last&&t++<9);last=keyOf(r);return{rec:r,mood:3,look:Math.floor(rand()*400),vip:i===vip}});
  this.calm=size?1:1.5;this.at=0;this.t=0;this.score=0;this.hearts=0;this.served=0;this.perfect=0;this.combo=0;this.gap=.5;this.dish=new Dish(this.line[0].rec);this.over=false
 }
 get now(){return this.line[this.at]}
 step(dt){
  if(this.over)return'';if(this.gap>0){this.gap=Math.max(0,this.gap-dt);return''}this.t+=dt;const g=this.now;
  if(this.dish.phase!=='ready')g.mood=Math.max(1,g.mood-dt/((5+g.rec.steps.length*1.6)*this.calm));
  return this.dish.step(dt)
 }
 add(k){if(this.over||this.gap)return'';const r=this.dish.add(k);if(r==='no'){this.combo=0;this.now.mood=Math.max(1,this.now.mood-.12)}return r}
 serve(){
  if(this.over||this.gap||this.dish.phase!=='ready')return null;const g=this.now,h=Math.ceil(g.mood-.001),fine=this.dish.perfect;
  this.combo=fine?this.combo+1:0;if(fine)this.perfect++;const pts=(20+h*10+(fine?15:0)+Math.min(5,Math.max(0,this.combo-1))*5)*(g.vip?2:1);
  this.score+=pts;this.hearts+=h;this.served++;g.gone=h;this.at++;
  if(this.at===this.line.length)this.over=true;else{this.dish=new Dish(this.now.rec);this.gap=.7}
  return{h,fine,pts,vip:g.vip}
 }
 get stars(){const k=this.hearts/(3*this.line.length);return k>=.8?3:k>=.55?2:1}
}

/* ---------- مع الربع: واحد يطبخ وواحد يقدّم، ويتبادلون ---------- */
// ids: اللي بالجولة بترتيب أماكنهم. كل طباخ له طابور، وكل مقدّم له طابور أو أكثر.
export const turns=n=>n===3?3:2;
export function roles(ids,turn){
 const n=ids.length;if(n<2)return{cooks:ids.slice(),servers:[],by:{}};
 const servers=n===4?ids.filter((_,i)=>i%2!==turn%2):[ids[(n-1+turn)%n]],cooks=ids.filter(i=>!servers.includes(i)),by={};
 cooks.forEach((c,i)=>{by[c]=servers[i%servers.length]});return{cooks,servers,by}
}
export const lanesOf=(R,id)=>R.cooks.filter(c=>R.by[c]===id);
// كم طاولة لكل طابور: المقدّم عنده أربع طاولات دايم.
export const tablesOf=(R,cook)=>{const s=R.by[cook];return s===undefined?1:4/lanesOf(R,s).length};
// طلبات الطابور: نفسها عند الكل من رقم الجولة، وما يتشابهون أربعة ورا بعض.
export function orders(rand){const l=[];return k=>{while(l.length<=k){const i=l.length,food=FOODS[Math.floor(rand()*4)];let r,t=0;do r=recipe(rand,food,food==='pizza'?0:1);while(l.slice(-3).some(x=>keyOf(x.rec)===keyOf(r))&&t++<20);l.push({rec:r,look:Math.floor(rand()*400),i})}return l[k]}}
export const PTS=10;
