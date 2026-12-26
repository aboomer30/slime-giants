// قواعد مزرعة السلايم: البذور ووقتها، السقي، الحصاد، وصفات السلايم النادر، وتطوير المزرعة. بدون رسم وبدون شبكة.
const MIN=6e4,int=(v,m)=>Math.max(0,Math.min(m,Math.floor(+v||0)));
// البذرة: سعرها، كم دقيقة تكبر، ومن أي مستوى تنفتح.
export const CROPS=[['berry','فراولة',0,2,1],['corn','ذرة',1,6,1],['melon','رقي',2,15,1],['sun','عباد الشمس',4,30,2],['dew','وردة الندى',6,60,2],['cotton','غزل البنات',9,120,3],['star','شجرة النجوم',14,240,4],['moon','زهرة القمر',20,480,5]].map(([id,n,p,m,l],i)=>({id,n,p,ms:m*MIN,l,i}));
export const crop=id=>CROPS.find(c=>c.id===id);
// السلايم النادر: وصفته، وكم ذهبة زيادة يدفع كل زبون فيه. اللون ونوع الملمس للخلطة، والنقشة ترسمها الصفحة من rr.
export const RARE=[['berry','الفراولة',['berry','berry','berry'],2,'#ff3d5e','jelly'],['corn','الفشار',['corn','corn','corn'],2,'#ffd12e','butter'],['melon','الرقي',['melon','melon','melon'],3,'#ff5064','jelly'],
 ['honey','العسل',['sun','corn','corn'],4,'#ffb21f','stretchy'],['sun','عباد الشمس',['sun','sun','berry'],5,'#ffcf2b','classic'],['dew','الندى',['dew','dew','melon'],6,'#56c8ff','clear'],
 ['candy','غزل البنات',['cotton','cotton','berry'],7,'#ff9fd8','cloud'],['star','النجوم',['star','star','dew'],10,'#5b4fe0','classic'],['moon','القمر',['moon','moon','cotton'],12,'#8f86ff','pearl'],['king','ملك المزرعة',['moon','star','sun'],15,'#2fc47a','classic']
].map(([id,n,need,b,c,t],i)=>({id,n,need,b,c,t,i}));
export const rare=id=>RARE.find(r=>r.id===id),rareBonus=s=>rare(s?.rr)?.b||0;
export const countOf=need=>{const o={};for(const k of need)o[k]=(o[k]||0)+1;return o};
export const MAXF=5,PLOTS=[0,4,6,8,10,12],FARMUP=[0,250,700,1500,3000],YIELD=2,HOLDC=99,DROPCUT=.25,PALCUT=30*MIN,PALGIFT=5;
export const plots=fm=>PLOTS[fm.l],openCrops=fm=>CROPS.filter(c=>c.l<=fm.l),sprinkler=fm=>fm.l>=4,yieldOf=fm=>YIELD+(fm.l>=MAXF?1:0);
/* القطعة: c البذرة، t متى تستوي، w كم مرة انسقت. قبل أول سقية التراب ناشف وما يمشي الوقت (t=0). ما فيه زرعة تموت. */
export const ripe=(p,now)=>!!p&&p.w>0&&p.t<=now;
export const dry=(p,now)=>!!p&&(p.w===0||p.w===1&&p.t>now&&p.t-now<=crop(p.c).ms*.6);
export const grown=(p,now)=>!p||!p.w?0:Math.max(0,Math.min(1,1-(p.t-now)/crop(p.c).ms));
export const leftOf=(p,now)=>p?.w?Math.max(0,p.t-now):p?crop(p.c).ms:0;
export const zapCost=(p,now)=>Math.max(2,Math.ceil(leftOf(p,now)/MIN/2));
export function sow(fm,i,id,now){const c=crop(id);if(!c||c.l>fm.l||fm.p[i]||i<0||i>=plots(fm))return false;fm.p[i]={c:id,t:0,w:0};if(sprinkler(fm)){water(fm,i,now);fm.p[i].w=2;fm.p[i].t-=c.ms*DROPCUT}return true}
export function water(fm,i,now){const p=fm.p[i];if(!dry(p,now))return false;const c=crop(p.c);if(p.w===0)p.t=now+c.ms;else p.t=Math.max(now,p.t-c.ms*DROPCUT);p.w++;return true}
export function pick(fm,i,now){const p=fm.p[i];if(!ripe(p,now))return 0;const n=yieldOf(fm);fm.b[p.c]=Math.min(HOLDC,(fm.b[p.c]||0)+n);fm.p[i]=null;fm.n++;return n}
export const canMix=(fm,r)=>Object.entries(countOf(r.need)).every(([k,n])=>(fm.b[k]||0)>=n),knows=(fm,r)=>!!(fm.r&1<<r.i);
export const reach=(fm,r)=>r.need.every(k=>crop(k).l<=fm.l),mixable=fm=>RARE.filter(r=>canMix(fm,r));
export function mixRare(fm,id){const r=rare(id);if(!r||!canMix(fm,r))return null;for(const k of r.need)fm.b[k]--;const fresh=!knows(fm,r);fm.r|=1<<r.i;return{r,fresh}}
export const upCost=fm=>fm.l<MAXF?FARMUP[fm.l]:0;
export function grow(fm){if(fm.l>=MAXF)return false;fm.l++;while(fm.p.length<plots(fm))fm.p.push(null);return true}
/* الربع يسقون: كل سقية تقدّم كل الزرع نص ساعة وتجيب ثمرة هدية. لين ٥ هدايا باليوم. الرقم مجموع السقيات من الخادم. */
export function palWater(fm,total,now,day){
 const t=int(total,1e6),n=Math.max(0,t-fm.ws);fm.ws=t;if(fm.gd!==day){fm.gd=day;fm.g=0}if(!n)return{n:0,gift:''};
 for(const p of fm.p)if(p?.w&&p.t>now)p.t=Math.max(now,p.t-PALCUT*n);const give=Math.min(n,PALGIFT-fm.g);fm.g+=give;const best=openCrops(fm).at(-1).id;if(give)fm.b[best]=Math.min(HOLDC,(fm.b[best]||0)+give);return{n,gift:give?best:'',give}
}
export function farmSave(v,now){
 if(!v||typeof v!=='object'||Array.isArray(v))v={};
 v.l=Math.max(1,int(v.l,MAXF));const N=PLOTS[v.l];
 v.p=Array.from({length:N},(_,i)=>{const p=v.p?.[i],c=p&&crop(p.c);if(!c||c.l>v.l)return null;const w=int(p.w,2);return{c:c.id,w,t:w&&Number.isFinite(p.t)?Math.max(0,Math.min(p.t,now+c.ms)):0}});
 const b=v.b&&typeof v.b==='object'?v.b:{};v.b=Object.fromEntries(CROPS.map(c=>[c.id,int(b[c.id],HOLDC)]).filter(x=>x[1]));
 v.r=int(v.r,(1<<RARE.length)-1);v.n=int(v.n,1e6);v.ws=int(v.ws,1e6);v.g=int(v.g,PALGIFT);v.gd=int(v.gd,99999);return v
}
// اللي يشوفونه الربع: المستوى، وشنو مزروع. رقم لكل قطعة: البذرة، و١٠ نصها كبر، و٢٠ استوت. بدون كتابة.
export function seeFarm(o){if(!o||typeof o!=='object')return null;const l=int(o.l,MAXF);return l?{l,p:Array.from({length:PLOTS[l]},(_,i)=>{const n=int(o.p?.[i],99),c=CROPS[n%10-1];return c?{c:c.id,g:n>=20?1:n>=10?.7:.35}:null})}:null}
export const farmHot=(fm,now)=>!!fm&&(fm.p.some(p=>ripe(p,now))||mixable(fm).length>0);
