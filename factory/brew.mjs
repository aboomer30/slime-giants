// مختبر الاختراع: قواعد بس، بدون رسم ولا شبكة. الطفل يحط اللي يبيه، والخلطة يا تضبط يا تخرب، والخربان يتصلح.
// كل مقدار يرطّب (+) أو يجمّد (-). الغراء يبي منشط: إذا طلع المجموع حوالي الصفر صار سلايم.
// [رقمه، اسمه، سعره، كم يرطّب، الملمس اللي يعطيه، لونه، أكل ينخرب]
export const INGS=[
 ['water','ماي',0,2],['salt','ملح',0,-1,'crunchy'],['soap','صابون',0,1,'clear'],
 ['flour','طحين',30,-2,'butter'],['shampoo','شامبو',35,1,'fluffy'],['soda','بيكنج صودا',40,-1,'cloud'],['vinegar','خل',40,1],['paste','معجون أسنان',45,-1,'butter','#d6fff0'],
 ['lemon','ليمون',45,1,'','#ffe34d'],['egg','بيض',50,1,'fluffy','#ffd980',1],['milk','حليب',55,2,'pearl','#fff6ea',1],['honey','عسل',60,2,'stretchy','#ffb52e'],
 ['jelly','بودرة جلي',70,-2,'jelly','#ff5c8a'],['cocoa','كاكاو',75,-2,'butter','#8a5230'],['ice','ثلج',80,-1,'snow','#d8f3ff'],['rose','ماي ورد',90,1,'pearl','#ffb3d1'],['dibs','دبس',110,2,'stretchy','#5e2f1c'],['saffron','زعفران',150,0,'glow','#ff9a1f']
].map(([id,n,p,w,t='',c='',bad=0])=>({id,n,p,gp:0,k:'',w,t,c,bad}));
const ing=id=>INGS.find(x=>x.id===id),ADDW={foam:0,clay:-2,beads:-1,lotion:2,snow:-1,cloud:0,cubes:0,fruit:0,loops:0},GLUEW=3,ACTW=-3;
// لين ٨ مقادير، و٣ ألوان، وزينتين.
export const POT=8,INKS=3,CHIPS=2,PAGE=24,NEWS=3,NEWPAY=10,ODDPAY=5;
// أنواع الخراب، وشنو يصلّح كل واحد: القسم والغرض. الأول دايماً عنده من البداية.
export const ODD=['soup','boom','stink','run','hard'],ODDN={soup:'ناقصه غراء',boom:'فار وطلع برّا',stink:'ريحته خايسة',run:'سايح',hard:'يابس'},
 FIX={soup:['g:white','g:clear','g:jelly'],boom:['i:water'],stink:['i:soap','i:salt','i:lemon','i:rose'],run:['k:norm','i:salt','i:flour'],hard:['i:water','i:soap','i:shampoo']};
const has=(l,v)=>l.filter(x=>x===v).length,of=(l,k)=>l.filter(x=>x[0]===k).map(x=>x.slice(2));
export const roomFor=(l,k)=>k==='d'?of(l,'d').length<INKS:k==='b'?of(l,'b').length<CHIPS:l.filter(x=>x[0]!=='d'&&x[0]!=='b').length<POT;
export const wet=l=>of(l,'g').length*GLUEW+of(l,'k').length*ACTW+of(l,'i').reduce((n,id)=>n+(ing(id)?.w||0),0)+of(l,'a').reduce((n,id)=>n+(ADDW[id]||0),0);
/* النتيجة: bad نوع الخراب أو فاضي، وw وين وصل بين السايح واليابس، وstars كم ضبطت. */
export function judge(l){
 const w=wet(l),i=of(l,'i'),fresh=['soap','salt','lemon','rose'].some(x=>i.includes(x)),bad=!of(l,'g').length?'soup':Math.min(has(i,'soda'),has(i,'vinegar'))>has(i,'water')?'boom':!fresh&&i.filter(x=>ing(x)?.bad).length>1?'stink':w>2?'run':w<-2?'hard':'';
 return{bad,w,stars:bad?0:3-Math.abs(w)||1}
}
const mean=cs=>{const v=[1,3,5].map(i=>Math.round(cs.reduce((a,c)=>a+parseInt(c.slice(i,i+2),16),0)/cs.length));return'#'+v.map(x=>x.toString(16).padStart(2,'0')).join('')};
/* شنو يطلع منها، بنفس مفاتيح خلط السلايم العادي. order = ترتيب الغراء من الرخيص للغالي، brew = نوع الغراء والإضافة. الترتيب اللي حطهم فيه ما يفرق. */
export function outcome(l,order,brew){
 const g=of(l,'g').sort((a,b)=>order.indexOf(b)-order.indexOf(a)),u=g[0]||'white',a=of(l,'a'),i=of(l,'i').map(ing).filter(Boolean),k=of(l,'k').sort().at(-1)||'norm',votes={};
 for(const id of a){const t=brew('white',id);if(t!=='classic')votes[t]=(votes[t]||0)+2}for(const x of i)if(x.t)votes[x.t]=(votes[x.t]||0)+1;
 const top=Object.entries(votes).sort((p,q)=>q[1]-p[1]||(p[0]<q[0]?-1:1))[0],own=brew(u,''),t=u==='white'||own==='classic'?top?.[0]||own:own,d=of(l,'d').join(''),cs=i.filter(x=>x.c).map(x=>x.c);
 // الصودا مع الخل والماي: فقاعات تطلع باللمس.
 return{t,u,x:['cubes','fruit','loops'].filter(x=>a.includes(x)).at(-1)||'',d,g:[...new Set(of(l,'b'))],k:k==='norm'&&has(l,'i:soda')&&has(l,'i:vinegar')?'bub':k,tint:!d&&cs.length?mean(cs):''}
}
// نفس المقادير = نفس الوصفة، مهما كان الترتيب.
export const codeOf=l=>[...l].sort().join();
export function potSave(l,known){return(Array.isArray(l)?l:[]).filter(x=>typeof x==='string'&&/^[gaikbd]:[a-z_]{1,12}$/.test(x)&&(x[0]==='d'?/^d:[rybwk]$/.test(x):known(x[0],x.slice(2)))).reduce((o,x)=>{if(roomFor(o,x[0]))o.push(x);return o},[])}
/* دفتر الوصفات: r كل وصفة [مقاديرها، كم نجمة، موجها]، وo أي خراب شافه، وn كم اخترع. */
export function labSave(b,known){
 const s=b&&typeof b==='object'?b:{},seen=new Set,int=(v,m)=>Math.max(0,Math.min(m,Math.floor(+v||0)));
 return{r:(Array.isArray(s.r)?s.r:[]).map(q=>{const l=potSave(typeof q?.[0]==='string'?q[0].split(','):[],known),j=judge(l);return j.bad||seen.has(codeOf(l))?null:(seen.add(codeOf(l)),[codeOf(l),j.stars,/^[rybwk]{0,3}[1-3]$/.test(q[2])?q[2]:''])}).filter(Boolean).slice(0,PAGE),o:int(s.o,31),n:int(s.n,1e6)}
}
// وصفة ضبطت: تنكتب بالدفتر، واليديدة عليها ذهب، أول ٣ باليوم.
export function learn(f,l,sw=''){
 const code=codeOf(l),B=f.lb,i=B.r.findIndex(q=>q[0]===code),stars=judge(l).stars;if(i>=0){B.r[i][2]=sw;return{fresh:false,stars,gold:0}}
 B.r.unshift([code,stars,sw]);B.r.length=Math.min(B.r.length,PAGE);B.n++;const gold=f.d.l<NEWS?NEWPAY:0;f.d.l++;return{fresh:true,stars,gold}
}
// أول مرة يشوف نوع خراب: ذهبات بسيطة، وإذا شافهم كلهم جوهرتين.
export function oops(f,bad){const bit=1<<ODD.indexOf(bad);if(f.lb.o&bit)return{gold:0,gem:0};f.lb.o|=bit;return{gold:ODDPAY,gem:f.lb.o===31?2:0}}
