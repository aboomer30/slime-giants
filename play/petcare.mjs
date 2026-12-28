// رفيقي: قواعد العناية والحركات بدون رسم. الرفيق ما يزعل ولا يمرض أبد، بس يفرح لما يرجع له صاحبه.
export const CARE=['eat','wash','play','trick','sleep'];
export const PLUS={eat:3,wash:2,play:2,trick:2,sleep:2};
export const FOODS=['🍎','🍉','🥕','🐟','🍪','🧁'];
// حركة الإصبع اللي تعلّم كل حركة، بالترتيب من الأسهل.
export const TRICKS=[['five','tap'],['jump','up'],['sit','down'],['roll','side'],['spin','loop'],['dance','zig'],['flip','hill'],['fly','vee']].map(([id,g],i)=>({id,g,i}));
export const TIMES=3,GAP=60,GOLD=25;
// القلوب تفتح أغراض بحديقته.
export const GIFTS=[[5,'rug','🌺'],[12,'teddy','🧸'],[22,'tree','🍋'],[36,'moon','🌙'],[54,'tramp','🤸'],[76,'cake','🎂'],[102,'swing','🎠'],[134,'rocket','🚀']];
const int=(v,max)=>Number.isInteger(v)&&v>0?Math.min(v,max):0;
export const favOf=(id,day)=>(id*5+day*7+(day>>2))%FOODS.length;
export const giftsOf=h=>GIFTS.filter(g=>h>=g[0]).length;
export const nextGift=h=>GIFTS[giftsOf(h)]||null;
// ينظف المحفوظ: h القلوب، d اليوم، m اللي انعمل اليوم، t حركات كل رفيق (ثمان خانات، وتقدم الحركة الحالية فوقها).
export function clean(a,day){
 const s=a&&typeof a==='object'&&!Array.isArray(a)?a:{},t={};for(const [k,v] of Object.entries(s.t&&typeof s.t==='object'?s.t:{}).slice(0,40))if(/^\d{1,2}$/.test(k)&&int(v,1023))t[k]=int(v,1023);
 const on=s.d===day;return{h:int(s.h,99999),d:day,m:on?int(s.m,63):0,t}
}
export const doneBit=k=>1<<CARE.indexOf(k),ALL=31,PAID=32;
export const knows=(s,id)=>(s.t[id]||0)&255,part=(s,id)=>Math.min(TIMES-1,(s.t[id]||0)>>8);
export const lesson=(s,id)=>{const k=knows(s,id);return TRICKS.findIndex((_,i)=>!(k>>i&1))};
// محاولة صح: ثلاث مرات وتصير الحركة له. يرجع true إذا تعلّمها الحين.
export function practice(s,id){const i=lesson(s,id);if(i<0)return false;const n=part(s,id)+1;if(n<TIMES){s.t[id]=knows(s,id)|n<<8;return false}s.t[id]=knows(s,id)|1<<i;return true}
// اللي يبيه الحين: أول شي ما انعمل اليوم، وبعدها يتغير على راحته.
export function wish(s,id,day,time=0){const o=CARE.map((_,i)=>CARE[(i*2+id+day)%5]),left=o.filter(k=>!(s.m&doneBit(k)));return left[0]||o[Math.floor(time/40)%5]}
// مرة باليوم لكل نوع: يكبر. وإذا خلصت الخمس: ذهب.
export function care(s,k){const b=doneBit(k),first=!(s.m&b);s.m|=b;const all=(s.m&ALL)===ALL&&!(s.m&PAID);if(all)s.m|=PAID;return{grow:first?PLUS[k]:0,gold:all?GOLD:0}}
/* ---------- حركة الإصبع ---------- */
const turns=(v,min)=>{const out=[];let lo=v[0],hi=v[0],dir=0;for(const x of v){if(dir>=0&&x>hi)hi=x;if(dir<=0&&x<lo)lo=x;if(dir!==1&&x-lo>=min){out.push(1);dir=1;hi=x}else if(dir!==-1&&hi-x>=min){out.push(-1);dir=-1;lo=x}}return out};
export function gesture(raw){
 const p=[];for(const q of raw){const l=p[p.length-1];if(!l||Math.hypot(q[0]-l[0],q[1]-l[1])>2)p.push(q)}if(p.length<2)return'tap';
 const X=p.map(q=>q[0]),Y=p.map(q=>q[1]),w=Math.max(...X)-Math.min(...X),h=Math.max(...Y)-Math.min(...Y),size=Math.max(w,h);if(size<22)return'tap';
 // نقاط متساوية البعد، عشان رجفة الإصبع ما تحسب لفة.
 const step=size/9,q=[p[0]];for(const a of p){let l=q[q.length-1],d=Math.hypot(a[0]-l[0],a[1]-l[1]);while(d>=step){l=[l[0]+(a[0]-l[0])*step/d,l[1]+(a[1]-l[1])*step/d];q.push(l);d=Math.hypot(a[0]-l[0],a[1]-l[1])}}
 let turn=0;for(let i=2;i<q.length;i++){const a=Math.atan2(q[i-1][1]-q[i-2][1],q[i-1][0]-q[i-2][0]),b=Math.atan2(q[i][1]-q[i-1][1],q[i][0]-q[i-1][0]);turn+=Math.atan2(Math.sin(b-a),Math.cos(b-a))}
 if(Math.abs(turn)>4.1&&Math.min(w,h)>size*.38)return'loop';
 const x=turns(X,size*.3),y=turns(Y,size*.3);if(x.length>2||y.length>2)return'zig';
 if(y.length===2&&w>h*.3)return y[0]<0?'hill':'vee';
 return w>h?'side':Y[Y.length-1]===Math.min(...Y)||y[0]<0?'up':'down'
}
// جولة الربع: نفس الحركات بنفس الترتيب عند الكل، وما تتكرر مرتين ورا بعض.
export function deck(rand,n=80){const out=[];while(out.length<n){const k=Math.floor(rand()*8);if(k!==out[out.length-1])out.push(k)}return out}
