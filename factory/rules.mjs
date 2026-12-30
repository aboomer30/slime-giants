// قواعد مصنع السلايم: الأنواع، خلط الألوان، طلبات الزباين، والمكاين. بدون رسم وبدون شبكة.
import {rare,rareBonus,farmSave,seeFarm} from './plant.mjs';
import {INGS,labSave} from './brew.mjs';
const MIN=6e4;
// النوع، والغراء والإضافات اللي يطلع منها بالمختبر، وسعر فتحه (0 = مفتوح من البداية)، وصورة صغيرة تدل عليه.
export const KINDS=[
 ['classic','g_white',[],0,'👋'],['fluffy','g_white',['f_shave'],0,'🐑'],['clear','g_clear',[],0,'🫧'],['jelly','g_jelly',[],0,'🍮'],['butter','g_white',['c_clay'],0,'🧈'],['crunchy','g_white',['c_foam'],0,'🍿'],
 ['stretchy','g_white',['f_hand'],20,'🪀'],['snow','g_white',['f_snow'],25,'❄️'],['cloud','g_white',['c_air'],30,'☁️'],['glitter','g_glit',[],35,'✨'],['pearl','g_pearl',[],45,'🐚'],['glow','g_glow',[],60,'💡']
].map(([id,base,adds,p,pic])=>({id,base,adds,p,pic}));
export const DROPS=[['r','أحمر','#ff3b5c'],['y','أصفر','#ffd21f'],['b','أزرق','#2f8dff'],['w','أبيض','#ffffff'],['k','أسود','#2b2533']].map(([id,n,c])=>({id,n,c}));
export const BITS=[['gl_star',0],['gl_heart',0],['gl_rb',0],['gl_bfly',10],['gl_moon',10],['gl_flake',15],['gl_pearl',20],['gl_gold',20],['gl_chunky',40],['gl_holo',60],['gl_diamond',0,3],['gl_magic',0,4]].map(([id,p,gp=0])=>({id,p,gp}));
const kind=id=>KINDS.find(k=>k.id===id);
/* أدوات الخلط. الغراء والإضافة يطلعون النوع مع بعض. k = النوع اللي يطلع منه، وفتحه هو فتح النوع نفسه. */
const list=(...a)=>a.map(([id,n,p,gp=0,k=''])=>({id,n,p,gp,k}));
export const GLUES=list(['white','أبيض',0,0,'classic'],['clear','شفاف',0,0,'clear'],['jelly','جيلي',0,0,'jelly'],['glit','جليتر',35,0,'glitter'],['pearl','لؤلؤ',45,0,'pearl'],['glow','يضوي',60,0,'glow'],
 ['rainbow','قوس قزح',150,0],['lava','بركان',250,0],['gold','ذهب',400,0],['galaxy','مجرة',0,8],['crystal','كريستال',0,12]);
export const ADDS=list(['foam','رغوة',0,0,'fluffy'],['clay','صلصال',0,0,'butter'],['beads','فوم',0,0,'crunchy'],['lotion','لوشن',20,0,'stretchy'],['snow','ثلج',25,0,'snow'],['cloud','غيمة',30,0,'cloud'],['cubes','مكعبات',60],['fruit','فواكه',90],['loops','حلقات',120]);
export const ACTS=list(['norm','منشط',0],['bub','فقاعات',60],['star','نجوم',120],['hue','يغيّر لونه',200],['gold','ذهبي',0,10]);
export const MOULDS=list(['blob','عادي',0],['ball','كورة',0],['heart','قلب',30],['star','نجمة',40],['cloud','غيمة',50],['flower','وردة',60],['cat','قطوة',90],['bear','دب',90],['bunny','أرنب',110],['fish','سمكة',130],['shell','صدفة',240],['ghost','شبح',140],['cake','كب كيك',160],['bfly','فراشة',200],['dino','ديناصور',280],['uni','يونيكورن',350],['castle','قلعة',500],['gem','ألماسة',0,8],['dragon','تنين',0,15]);
export const FACES=list(['smile','مبتسم',0],['joy','فرحان',0],['none','بدون',0],['sleep','نعسان',20],['wink','يغمز',25],['tongue','لسان',30],['love','يحب',50],['stars','مبهور',60],['kitty','قطوة',70],['fang','أنياب',90],['mono','عين وحدة',100],['cool','نظارة',150],['rich','غني',0,6]);
export const TOPS=list(['cherry','كرزة',15],['berry','فراولة',20],['sprout','ورقة',20],['bow','فيونكة',30],['party','طرطور',40],['donut','دونات',50],['cone','آيسكريم',60],['wings','جناح',90],['bowr','قوس قزح',110],['teddy','دبدوب',140],['tiara','تاج',250],['horn','قرن',180],['gem','ألماسة',0,5],['ufo','صحن طاير',0,9],['pearl','لؤلؤة',160],['tea','استكانة',40],['marsh','مارشميلو',35],['lolly','مصاصة',35],['kflag','علم الكويت',40],['fanous','فانوس',40],['hilal','هلال',45],['snowman','رجل ثلج',45]);
export const BOWLS=list(['pink','وردي',0],['cat','قطوة',150],['shell','صدفة',250],['witch','قدر الساحر',400],['gold','ذهبي',800],['ice','كريستال',0,12]);
export const ROOMS=list(['base','المصنع',0],['candy','حلاوة',300],['sea','بحر',450],['space','فضاء',900],['royal','القصر',1500],['aurora','ليل ملون',0,25]);
/* أكبر سلايم: بوكس بلاستيك يكفي كم علبة غراء، ومعلقة كبيرة. البوكس والمعلقة ينشرون مرة، والأغراض كل خلطة: كل علبة ١٠ ذهب ومعها الرغوة والمنشط. */
export const BOXES=list(['b10','يكفي 10 غراء',30],['b20','يكفي 20 غراء',60],['b30','يكفي 30 غراء',90],['b50','يكفي 50 غراء',150],['b100','يكفي 100 غراء',300]).map(x=>({...x,n10:+x.id.slice(1)}));
export const SPOONS=list(['wood','خشب',40],['pink','وردية',90],['star','نجمة',160],['gold','ذهبية',400],['magic','سحرية',0,6]);
export const sizeOf=id=>BOXES.find(b=>b.id===id)?.n10||0,rankBig=n=>BOXES.findIndex(b=>b.n10===n),kitCost=n=>n*10;
// كل اللي يحتاجه عشان يبدي الحين: الأغراض، والبوكس والمعلقة إذا ما عنده.
export const bigCost=(f,id)=>{const b=BOXES.find(x=>x.id===id);return kitCost(b.n10)+(owns(f,'x',id)?0:b.p)+(f.sp?0:SPOONS[0].p)};
export const BIGNAME=['كبير','ضخم','جبار','خارق','عملاق'],BIGGEM=[1,2,3,5,10],BIGSTEPS=['glue','color','bits','foam','stir','act','pull'];
// ١٠ مرات تنزل العلب، وكل مرة ضغطتين. الرغوة ١٠ ضغطات، والمنشط ٤ مرات ومع كل مرة تحريك.
export const SQUEEZE=20,FOAMS=10,DOSES=4;
// نوع السلايم الكبير: الغراء الأبيض مع الرغوة فلفي، والباقي على غراه.
export const bigKind=u=>u==='white'?'fluffy':brew(u,'');
/* محلي: كل كشك بألف، والمكان والمظلة ينشرون مرة، والموظف مرة ويشتغل على طول. */
export const KIOSK=1000,MAXK=4;
export const JOBS=list(['sell','بايع',1000],['shot','مصوّر',2500],['mix','خلّاط',5000]);
export const STALLS=list(['mint','أخضر',0],['pink','وردي',150],['sky','أزرق',150],['sun','أصفر',200],['ice','ثلج',350],['rainbow','قوس قزح',500],['gold','ذهبي',1200],['galaxy','مجرة',0,8],['tent','خيمة',400],['truck','سيارة السلايم',1500],['sweet','بيت الحلاوة',3000],['tree','بيت الشجرة',5000],['fort','القلعة',8000],['royal','القصر الذهبي',12000],['shell','قصر البحر',0,25],['ufo','المركبة',0,50],['crystal','قصر الجواهر',0,90]);
// المحلات الفخمة من نفس القائمة: كم نجمة لكل واحد. تنبني على ٣ أجزاء، وكل جزء له سعره ووقته بالدقايق.
export const STAR={truck:1,sweet:2,tree:3,fort:4,royal:5,shell:2,ufo:3,crystal:5},LUX=STALLS.filter(x=>STAR[x.id]),STEPS=3,STEPMIN=[[5,10,20],[10,20,40],[20,40,60],[30,60,120],[60,120,180]];
export const PLACES=list(['park','الحديقة',0],['sea','البحر',500],['camp','البر',500],['city','الديرة بالليل',500],['candy','أرض الحلاوة',500],['castle','القصر',500],['snow','الثلج',500],['space','الفضاء',500],['spring','بر الربيع',500],['freej','الفريج',500],['ramadan','ليلة رمضان',500]);
// موسم المخيم: ينباعون بالشتاء بس، واللي اشتراهم يبقون له كل السنة.
export const CAMP=[['h','snowman'],['c','tent'],['p','spring'],['h','tea'],['h','marsh']];
// موسم فبراير: خلفية الفريج وزينة القرقيعان والعلم.
export const FEB=[['p','freej'],['h','lolly'],['h','kflag']];
// موسم رمضان: خلفية الليلة وفانوس وهلال فوق السلايم.
export const RAM=[['p','ramadan'],['h','fanous'],['h','hilal']];
// انضافوا بعدين: ينحفظون بـo2 عشان صفحة قديمة مفتوحة ما تشيلهم.
export const LATE=['h:pearl','m:shell','h:lolly','h:kflag','h:fanous','h:hilal','h:snowman'];
// أي موسم: ١ الشتاء، ٢ فبراير، ٣ رمضان، وصفر ينباع دايماً.
export const seasonal=(sec,id)=>{const has=l=>l.some(([k,x])=>k===sec&&x===id);return has(CAMP)?1:has(FEB)?2:has(RAM)?3:0};
// أقسام المتجر: الحرف اللي ينحفظ قدام رقم الغرض، والقائمة.
export const SHELF={g:GLUES,a:ADDS,k:ACTS,b:BITS,m:MOULDS,e:FACES,h:TOPS,w:BOWLS,r:ROOMS,x:BOXES,s:SPOONS,c:STALLS,p:PLACES,j:JOBS,i:INGS};
export const thing=(sec,id)=>Object.hasOwn(SHELF,sec)?SHELF[sec].find(x=>x.id===id):undefined;
// الغراء مع الإضافة: الإضافة تغير الملمس، والغراء يعطي اللمعة.
export const brew=(g,a)=>thing('a',a)?.k||thing('g',g)?.k||{lava:'glow',gold:'glitter',galaxy:'glitter',crystal:'clear'}[g]||'classic';
export const recipe=t=>{const a=ADDS.find(x=>x.k===t);return a?['white',a.id]:[GLUES.find(x=>x.k===t)?.id||'white','']};
// مفتوح؟ أنواع الغراء والإضافات القديمة محفوظة مع الأنواع، والزينة بمكانها، والباقي كله بـo.
export const owns=(f,sec,id,have)=>{const x=thing(sec,id);return!!x&&(!x.p&&!x.gp||(x.k?f.u.includes(x.k)||have(sec,x):(f.o.includes(sec+':'+id)||f.o2.includes(sec+':'+id))||sec==='x'&&BOXES.some(b=>b.n10>x.n10&&f.o2.includes('x:'+b.id))/* البوكس الكبير يكفي حق الأصغر */||sec==='b'&&(f.b.includes(id)||have(sec,x))))};
export function gain(f,sec,id){const x=thing(sec,id);if(!x)return;const [to,v]=x.k?[f.u,x.k]:'xscpji'.includes(sec)||LATE.includes(sec+':'+id)?[f.o2,sec+':'+id]:[f.o,sec+':'+id];/* الزينة بعد هني: صفحة قديمة مفتوحة تشيل من f.b اللي ما تعرفه */if(!to.includes(v))to.push(v)}

/* الألوان تختلط مثل ألوان الرسم: أصفر + أزرق = أخضر. */
const hex=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)),out=v=>'#'+v.map(x=>Math.round(Math.max(0,Math.min(255,x))).toString(16).padStart(2,'0')).join('');
export const lerp=(a,b,t)=>{a=hex(a);b=hex(b);return out(a.map((v,i)=>v+(b[i]-v)*t))};
const PURE={r:'#ff3b5c',y:'#ffd21f',b:'#2f8dff'},PAIR={ry:'#ff8a1f',rb:'#9b4dff',yb:'#35c96a'},BROWN='#8f5a3a',PINK='#ff8cc6';
const count=d=>{const n={r:0,y:0,b:0,w:0,k:0};for(const c of d)if(c in n)n[c]++;return n};
export function mix(d){
 const n=count(d),p=['r','y','b'].filter(k=>n[k]).sort((a,b)=>n[b]-n[a]);
 if(!p.length)return n.w?n.k?'#aaa6ba':'#ffffff':n.k?'#352d45':'';
 let c=PURE[p[0]];
 if(p[1]){const pair=['r','y','b'].filter(k=>k===p[0]||k===p[1]).join('');c=lerp(c,PAIR[pair],n[p[1]]/n[p[0]])}
 if(p[2])c=lerp(c,BROWN,Math.min(1,.4+n[p[2]]/n[p[0]]*.6));
 for(let i=0;i<n.w;i++)c=p.length===1&&p[0]==='r'&&!i?PINK:lerp(c,'#ffffff',i?.4:.5);
 for(let i=0;i<n.k;i++)c=lerp(c,'#1d1730',.42);
 return c
}
// عائلة اللون: اللي يطلبه الزبون. درجة أفتح أو أغمق تمشي.
export function family(d){const n=count(d),p=['r','y','b'].filter(k=>n[k]).join('');return p==='r'&&n.w?'rw':p||(n.w?n.k?'wk':'w':n.k?'k':'')}
const SHOW={r:'#ff3b5c',y:'#ffd21f',b:'#2f8dff',ry:'#ff8a1f',rb:'#9b4dff',yb:'#35c96a',ryb:BROWN,rw:PINK,w:'#ffffff',k:'#352d45',wk:'#aaa6ba'};
export function nearest(c){
 if(!/^#[0-9a-f]{6}$/i.test(c||''))return '';
 const a=hex(c);let best='',bd=1e9;for(const [f,s] of Object.entries(SHOW)){const b=hex(s),v=a.reduce((t,x,i)=>t+(x-b[i])**2,0);if(v<bd){bd=v;best=f}}return best
}

/* مموّج: وقف التحريك قبل ما تختلط الألوان. الحروف ألوانه، والرقم كم اختلط: ١ أول ما بدا، ٣ قريب يخلص. */
export const SWIRL=/^[rybwk]{0,3}[1-3]$/,swirlAt=n=>n<.4?1:n<.72?2:3,swirl=(d,n)=>[...new Set(d)].join('')+swirlAt(n);

/* الزباين */
export const PAID=12,CROWD=3;
const pick=(a,r)=>a[Math.floor(r()*a.length)%a.length];
export function newWish(f,open,r=Math.random){
 const lv=f.n<3?0:f.n<8?1:2,last=f.q.map(q=>q.t),kinds=open.kinds.filter(k=>!last.includes(k)),t=pick(kinds.length?kinds:open.kinds,r);
 const d=pick([['r','y','b'],['r','y','b','ry','yb','rb','rw'],['ry','yb','rb','rw','r','y','b','k','w']][lv],r);
 // اللي عنده قوالب يجونه زباين يبون شكل معين.
 const q={t,d,g:lv&&r()<(lv>1?.75:.5)?pick(open.bits,r):'',i:Math.floor(r()*1e6)};if(lv>1&&open.moulds?.length&&r()<.4)q.m=pick(open.moulds,r);/* اللي سوى مموّج يجونه زباين يبونه */if(lv&&open.swirl&&!q.m&&r()<.3)q.w=1;return q
}
const famOf=s=>typeof s.f==='string'?s.f:nearest(s.c);
export const fits=(s,q)=>!!s&&!!q&&s.t===q.t&&(q.d===undefined||famOf(s)===family(q.d))&&(!q.g||(s.b||[]).includes(q.g))&&(!q.m||s.m===q.m)&&(!q.w||!!s.sw);
// أول ١٢ زبون باليوم يدفعون كامل، وبعدها ذهبة وحدة. اللي ما يطابق الطلب ذهبتين.
export function pay(f,s,q,boost=1){
 if(f.d.c>=PAID)return 1;
 if(!fits(s,q))return 2+rareBonus(s);
 return Math.round((5+(new Set(q.d).size>1?1:0)+(q.g?2:0)+(q.m?3:0)+(q.w?2:0)+(kind(q.t)?.p?2:0))*boost)+rareBonus(s)
}

/* المكاين: تطلّع من نفس السلايم علبة علبة، وتوقف إذا امتلت أو خلص حد اليوم. */
export const LOTS=[0,60,150,300],UPS=[40,90],SPEED=[10*MIN,8*MIN,6*MIN],HOLD=[6,9,12],JARS=60;
export const left=f=>Math.max(0,JARS-f.d.j);
export const stock=(f,m,now)=>m&&m.s?Math.min(HOLD[m.l],left(f),Math.max(0,Math.floor((now-m.at)/SPEED[m.l]))):0;
// كل علبة: ذهبة، ومع كل ترقية للمكينة ذهبة زيادة.
export const jarPay=m=>m.l+1;
export const nextIn=(m,now)=>SPEED[m.l]-(now-m.at)%SPEED[m.l];
export function collect(f,m,now){
 const n=stock(f,m,now);if(!n)return 0;
 m.at=n>=HOLD[m.l]?now:m.at+n*SPEED[m.l];f.d.j+=n;return n*jarPay(m)
}

// الخلطة الكبيرة تنحفظ بكل خطوة: اللي يطلع من اللعبة يرجع لنفس المكان وأغراضه ما تضيع.
export const bigStart=(id,u)=>({b:id,u,s:'glue',p:0,d:'',g:[]});
function bigSave(q){
 if(!q||typeof q!=='object'||!sizeOf(q.b)||!thing('g',q.u)||!BIGSTEPS.includes(q.s))return null;
 return{b:q.b,u:q.u,s:q.s,p:Number.isFinite(q.p)?Math.max(0,Math.min(1,q.p)):0,d:typeof q.d==='string'&&/^[rybwk]{0,3}$/.test(q.d)?q.d:'',g:(Array.isArray(q.g)?q.g:[]).filter(id=>thing('b',id)).slice(0,2)}
}
/* محلي. الزباين ياخذون من العلب اللي حطها الطفل، والسلايم يبقى عنده لأنه يبيع علب منه.
   باليوم: ١٤ زبون، و٦ لكل كشك زيادة، و٨ لكل صورة. الأكشاك الزيادة تبيع بروحها شوي شوي، والبايع يبيع حتى والطفل طالع. */
export const DAYQ=14,EXTRA=6,LURE=8,GAP=3e4,AWAY=15*MIN,AWAYMAX=8,EXGAP=15*MIN,EXPAY=4,EXDAY=12,SEATS=9,FOLK=24;
// إذا خلصوا الزباين ينامون: كل نص ساعة يرجعون ٥، لين ٦ مرات، وبعدها لين نص الليل. nz متى ناموا، وr كم مرة رجعوا اليوم.
export const NAP=30*MIN,BACK=5,BACKS=6,midnight=now=>864e5-(now+108e5)%864e5;
export const napLeft=(f,now)=>Math.min(midnight(now),f.v.nz&&f.d.r<BACKS?Math.max(0,f.v.nz+napOf(f)-now):Infinity),napOver=(f,now)=>f.v.k>0&&!shopRest(f)&&f.d.r<BACKS&&f.v.nz>0&&now-f.v.nz>=napOf(f);
/* تطوير المحلات: الكشك وكل محل فخم عنده يكبر من ١ لين ٥، وكل مستوى معه ميزة. كل المميزات تنجمع مع بعض وتبقى، حتى لو غيّر محله.
   n زباين زيادة باليوم، p ذهب زيادة من كل زبون، s زباين زيادة مع كل صورة، z دقايق أقل من النوم، g ذهب زيادة بصندوق المحل، r زبون ملكي يدفع ٣ أضعاف. */
export const MAXL=5,STALL='stall',PERK={n:3,p:1,s:3,z:3,g:10,r:3},GROW={stall:'nszp',truck:'npzn',sweet:'gnsp',tree:'zgnp',fort:'pnrp',royal:'grpp',shell:'nzsn',ufo:'zsnz',crystal:'sprp'};
export const worn=f=>Object.hasOwn(STAR,f.v.st)?f.v.st:STALL,lvl=(f,id)=>(id===STALL?f.v.k>0:f.o2.includes('c:'+id))?f.v.lv?.[id]||1:0;
export function perks(f){const o={n:0,p:0,s:0,z:0,g:0,r:0};for(const id in GROW)for(let i=0,l=lvl(f,id)-1;i<l;i++)o[GROW[id][i]]++;return o}
export const napOf=f=>NAP-PERK.z*MIN*perks(f).z,lureOf=f=>LURE+PERK.s*perks(f).s;
// السعر والوقت من المستوى l للي بعده.
export const growPrice=(id,l)=>{if(id===STALL)return[400,800,1500,2500][l-1]||0;const x=thing('c',id),q=[.25,.35,.5,.75][l-1]||0;return x.gp?Math.round(x.gp*q):Math.round(x.p*q/50)*50};
export const growTime=(id,l)=>Math.round(([5,15,40,90][l-1]||0)*(1+(STAR[id]||0)/5))*MIN;
// الزبون الملكي: واحد من كل ١٠ زباين، ومع محلين ٨، ومع ثلاثة ٦. هو نفسه من يجي لين يشتري.
export const king=(f,q)=>{const r=perks(f).r;return r>0&&q.i%[0,10,8,6][Math.min(3,r)]===0};
/* البقشيش: الزبون اللي يعجبه سلايم مزيّن يزيد. كل ثالث زبون، لين ٥ مرات باليوم. والصورة عليها بقشيش مرة باليوم: كل ما كثروا السلايمات زاد. */
export const TIPS=5,TIPEACH=3,styled=s=>['m','h','sw','rr'].filter(k=>Array.isArray(s?.[k])?s[k].length:s?.[k]).length+(s?.e&&s.e!=='smile'?1:0)+(s?.g?.length?1:0);
export function tipOf(f,s){const n=Math.min(4,styled(s));if(!n||f.d.t>=TIPS||f.d.v%TIPEACH)return 0;f.d.t++;return 1+n}
export function photoTip(f,n){if(f.d.p||!n)return 0;f.d.p=1;return 5+5*Math.min(3,n)}
export const hired=(f,id)=>f.o2.includes('j:'+id);
// نجوم المحلات اللي كملها: محل الذهب يزيد ذهبة لكل زبون بكل نجمة، ومحل الجواهر يزيد زبون بكل رجعة. ومن كل نوع ينحسب أحسن واحد.
const best=(f,gem)=>LUX.reduce((m,x)=>!!x.gp===gem&&f.o2.includes('c:'+x.id)?Math.max(m,STAR[x.id]):m,0);
export const goldStar=f=>best(f,false),gemStar=f=>best(f,true),backs=f=>BACK+gemStar(f);
export const slim=s=>JSON.parse(JSON.stringify({c:s.c,t:s.t,g:s.g||[],gl:s.gl,a:s.a,w:s.w,seed:s.seed,m:s.m,e:s.e,h:s.h,gk:s.gk,x:s.x,dy:s.dy,big:s.big,pal:s.pal,dr:s.dr,rr:s.rr,sw:s.sw}));
export const shopOpen=f=>f.v.k>0&&f.v.t.some(Boolean),shopDay=f=>DAYQ+EXTRA*Math.max(0,f.v.k-1)+PERK.n*perks(f).n+lureOf(f)*f.d.s+f.d.h+backs(f)*(f.d.r||0),shopRest=f=>f.v.k?Math.max(0,shopDay(f)-f.d.v):0,shopRoom=f=>Math.min(SEATS,3+2*f.v.k);
// السلايم الملبّس يدفعون فيه أكثر: شكل، وجه، وشي على راسه. ومع الخلّاط ذهبة زيادة.
export const shopPay=(f,s)=>5+(s?.m?1:0)+(s?.e?1:0)+(s?.h?.length?1:0)+(hired(f,'mix')?1:0)+goldStar(f)+perks(f).p+rareBonus(s);
// كل سلايم يكفي ٥ زباين. وهو على الطاولة باقيه بالعلبة (p)، والسلايم نفسه يبقى بالألبوم وباقيه (lf) صفر، فما ينحط مرتين.
export const SERV=5,servLeft=s=>s.big?0:int(s.lf??SERV,SERV),twin=(a,b)=>a.seed===b.seed&&a.c===b.c&&a.t===b.t,onShelf=(f,s)=>f.v.t.findIndex(t=>t&&twin(t,s));
const tubOf=s=>{const t={...slim(s),p:servLeft(s)};s.lf=0;return t},stocked=v=>[0,1,2,3].filter(i=>v.t[i]);
export const firstTubs=list=>{const t=[],seen=new Set;for(const s of list){const k=s.c+s.t+(s.m||'');if(!servLeft(s)||seen.has(k))continue;seen.add(k);t.push(tubOf(s));if(t.length===4)break}return[0,1,2,3].map(i=>t[i]||null)};
// زبون أخذ نصيبه. إذا خلصت العلبة، اللي ينتظرونها يختارون من الباقي، وإذا ما بقى شي ينتظرون.
function scoop(f,i){const v=f.v,s=v.t[i];s.p=int(s.p??SERV,SERV)-1;if(s.p>0)return;v.t[i]=null;const on=stocked(v);if(on.length)v.q.filter(q=>q.s===i).forEach((q,k)=>q.s=on[k%on.length])}
export function lure(f,n,r=Math.random){const v=f.v,tubs=[0,1,2,3].filter(i=>v.t[i]);let a=0;if(!tubs.length)return 0;while(a<n&&v.q.length<Math.min(shopRoom(f),shopRest(f))){let i;do i=Math.floor(r()*1e6);while(v.q.some(q=>q.i%FOLK===i%FOLK));/* ما يوقفون اثنين بنفس اللبس */v.q.push({i,s:pick(tubs,r)});a++}return a}
// سلايم جديد على الطاولة: يجي زبون يبيه هو، من نفس عدد زباين اليوم.
export function shelve(f,i,s,now,list=[],r=Math.random){const v=f.v,was=shopOpen(f),old=v.t[i],home=old&&list.find(x=>!x.big&&twin(x,old));if(home)home.lf=old.p??SERV;v.t[i]=tubOf(s);for(const q of v.q)if(!v.t[q.s])q.s=i;if(!was)v.at=v.ex=now;const n=v.q.length?0:lure(f,was?1:2,r);for(const q of n?v.q.slice(-n):[])q.s=i;return n}
// زبون كل نص دقيقة والمحل مفتوح قدامه. وإذا طلع: البايع يبيع لين ٨ زباين، والأكشاك الزيادة تجمع ذهبها.
export function shopTick(f,now,r=Math.random){
 const v=f.v;if(napOver(f,now)){f.d.r++;v.nz=0;lure(f,backs(f),r)}else if(!v.k||shopRest(f))v.nz=0;else v.nz||=now;
 if(!shopOpen(f)){v.at=v.ex=now;return}
 const gone=now-v.at;if(hired(f,'sell')&&gone>=AWAY){const most=Math.min(Math.floor(gone/AWAY),AWAYMAX-f.d.w,shopRest(f));let n=0;for(;n<most;n++){const on=stocked(v);if(!on.length)break;const i=on[n%on.length];v.till+=shopPay(f,v.t[i]);scoop(f,i)}if(n>0){f.d.w+=n;sold(f,n);v.q.length=Math.min(v.q.length,shopRest(f))}}
 const n=Math.floor(gone/GAP);if(n>0){lure(f,Math.min(n,SEATS),r);v.at+=n*GAP}
 const e=Math.floor((now-v.ex)/EXGAP),k=v.k-1;if(e>0){const m=Math.min(Math.min(e,10)*k,EXDAY*k-f.d.x);if(m>0){v.till+=m*EXPAY;f.d.x+=m}v.ex+=e*EXGAP}
}
// كل بيعة: تنحسب باليوم وبكأس الأسبوع (يبدي الأحد)، وتقصّر وقت البنا.
export const weekOf=d=>Math.floor((d+4)/7);
function sold(f,n){f.d.v+=n;const w=weekOf(f.d.d),k=f.v.wk;f.v.wk=k?.[0]===w?[w,k[1]+n]:[w,n];buildCut(f,n*CUTS.sell)}
export const weekSold=(f,d)=>f.v.wk?.[0]===weekOf(d)?f.v.wk[1]:0;
/* البنا: يدفع حق الجزء، ينطر وقته، ويقدر يقصّره بالبيع والخلط والمطرقة، أو يخلصه بالذهب. جزء واحد كل مرة. b = اللي ينبني الحين، وbs = كم جزء خلص.
   والتطوير نفس الشي: g = اللي يكبر الحين، وlv = كل محل وصل كم. مو داخل b، لأن الصفحة القديمة المفتوحة تمسح اللي ما تعرفه منه. */
export const work=f=>f.v.b||f.v.g||null;
export const CUTS={sell:2*MIN,mix:5*MIN,hit:5*MIN},HITWAIT=2*MIN;
export const partPrice=(id,i)=>{const x=thing('c',id),p=x.gp||x.p,u=x.gp?1:50,a=Math.floor(p*.25/u)*u,b=Math.floor(p*.35/u)*u;return[a,b,p-a-b][i]??0};
export const partsDone=(f,id)=>f.o2.includes('c:'+id)?STEPS:f.v.bs?.[id]||0,partTime=(id,i)=>STEPMIN[STAR[id]-1][i]*MIN;
export const buildLeft=(f,now)=>work(f)?Math.max(0,work(f).t-now):0,buildCost=(f,now)=>Math.max(5,Math.ceil(buildLeft(f,now)/MIN)),hitWait=(f,now)=>work(f)?Math.max(0,work(f).h+HITWAIT-now):0;
export function buildStart(f,id,now){const i=STAR[id]?partsDone(f,id):STEPS;if(i>=STEPS||work(f)||!f.v.k)return false;f.v.b={i:id,t:now+partTime(id,i),h:0};return true}
export function buildCut(f,ms){const b=work(f);if(!b)return 0;b.t-=ms;return ms}
export function growStart(f,id,now){const l=Object.hasOwn(GROW,id)?lvl(f,id):0;if(!l||l>=MAXL||work(f))return false;f.v.g={i:id,t:now+growTime(id,l),h:0};return true}
export function growDone(f,now){const g=f.v.g;if(f.v.b||!g||g.t>now)return null;const l=Math.min(MAXL,lvl(f,g.i)+1);f.v.g=null;(f.v.lv??={})[g.i]=l;return{id:g.i,l}}
export function buildHit(f,now){if(!work(f)||hitWait(f,now))return 0;work(f).h=now;return buildCut(f,CUTS.hit)}
// خلص الجزء؟ يرجع رقمه. وبعد الثالث المحل صار له، ويوقف مكان القديم.
export function buildDone(f,now){const b=f.v.b;if(!b||b.t>now)return null;const n=partsDone(f,b.i)+1;f.v.b=null;f.v.bs??={};if(n>=STEPS){delete f.v.bs[b.i];gain(f,'c',b.i);f.v.st=b.i}else f.v.bs[b.i]=n;return{id:b.i,n}}
/* صندوق المحل: ثلاث هدايا باليوم على عدد الزباين اللي باع لهم. */
export const GOALS=[[10,20,0],[25,50,0],[45,0,1]],goalAt=f=>{const g=GOALS[f.d.g];return g?[g[0],g[1]+PERK.g*perks(f).g,g[2]]:null},goalUp=f=>f.v.k>0&&!!goalAt(f)&&f.d.v>=goalAt(f)[0];
export function goalTake(f){if(!goalUp(f))return null;const g=goalAt(f);f.d.g++;return g}
export function serve(f,j,now=0){const q=f.v.q[j],s=q&&f.v.t[q.s];if(!s)return 0;const n=shopPay(f,s)*(king(f,q)?PERK.r:1);f.v.q.splice(j,1);sold(f,1);scoop(f,q.s);if(now&&!shopRest(f))f.v.nz=now;return n}
// الصورة تنحفظ بأي وقت. اللي تجيب زباين: وحدة باليوم، ومع المصوّر ثنتين.
export const snapReady=f=>shopOpen(f)&&f.d.s<(hired(f,'shot')?2:1);
export function snap(f,now,r=Math.random){if(!snapReady(f))return 0;f.d.s++;const n=lureOf(f);lure(f,n,r);f.v.at=now;return n}
// الزبون العملاق: مرة باليوم، ياخذ سلايم كبير ويدفع أكثر من سعر أغراضه.
export const giantUp=f=>shopOpen(f)&&!f.d.z,giantFed=f=>f.v.k>0&&f.d.z>0,giantPay=n=>kitCost(n)+([40,70,100,150,250][rankBig(n)]||0);
const int=(v,m)=>Math.max(0,Math.min(m,Math.floor(+v||0)));
const paint=s=>s&&typeof s==='object'&&/^#[0-9a-f]{6}$/i.test(s.c||'')&&kind(s.t)?s:null;
function shopSave(v,f,now){
 if(!v||typeof v!=='object'||Array.isArray(v))v={};const at=x=>Number.isFinite(x)?Math.min(x,now):now,mine=(k,id)=>f.o2.includes(k+':'+id)?id:'',ids=new Set;
 v.k=int(v.k,MAXK);v.t=[0,1,2,3].map(i=>{const s=paint(v.t?.[i]);return s?{...slim(s),p:Math.max(1,int(v.t[i].p??SERV,SERV))}:null});v.at=at(v.at);v.ex=at(v.ex);v.nz=Number.isFinite(v.nz)?Math.max(0,Math.min(v.nz,now)):0;v.till=int(v.till,9999);v.hs=int(v.hs,1e6);v.st=mine('c',v.st);v.pl=mine('p',v.pl);
 v.bs=Object.fromEntries(Object.entries(v.bs&&typeof v.bs==='object'?v.bs:{}).filter(([id,n])=>Object.hasOwn(STAR,id)&&!mine('c',id)&&int(n,STEPS-1)).map(([id,n])=>[id,int(n,STEPS-1)]));
 const b=v.b;v.b=b&&Object.hasOwn(STAR,b.i)&&!mine('c',b.i)&&Number.isFinite(b.t)?{i:b.i,t:Math.min(b.t,now+partTime(b.i,v.bs[b.i]||0)),h:at(b.h||0)}:null;
 // المستوى واحد ما ينكتب. واللي يكبر الحين لازم يكون محله، ومو واصل آخر مستوى.
 v.lv=Object.fromEntries(Object.entries(v.lv&&typeof v.lv==='object'?v.lv:{}).filter(([id,n])=>Object.hasOwn(GROW,id)&&(id===STALL?v.k:mine('c',id))&&int(n,MAXL)>1).map(([id,n])=>[id,int(n,MAXL)]));
 const g=v.g,l=g&&Object.hasOwn(GROW,g.i)?lvl({v,o2:f.o2},g.i):0;v.g=l&&l<MAXL&&Number.isFinite(g.t)?{i:g.i,t:Math.min(g.t,now+growTime(g.i,l)),h:at(g.h||0)}:null;
 v.wk=Array.isArray(v.wk)?[int(v.wk[0],9999),int(v.wk[1],99999)]:[0,0];
 v.q=(Array.isArray(v.q)?v.q:[]).filter(q=>q&&Number.isInteger(q.i)&&!ids.has(q.i)&&ids.add(q.i)&&[0,1,2,3].includes(q.s)&&v.t[q.s]).slice(0,SEATS);
 v.pics=(Array.isArray(v.pics)?v.pics:[]).filter(p=>p&&thing('p',p.p)&&Array.isArray(p.s)&&p.s.some(paint)).slice(0,12).map(p=>({p:p.p,s:p.s.filter(paint).slice(0,3).map(slim),x:(Array.isArray(p.x)?p.x:[]).filter(Number.isFinite).slice(0,3)}));return v
}
const wishOk=q=>q&&kind(q.t)&&typeof q.d==='string'&&family(q.d)&&(!q.g||BITS.some(b=>b.id===q.g))&&(!q.m||thing('m',q.m));
/* طلبية الحفلة: كل يوم طفل عيد ميلاده يبي ٣ سلايمات. اللي ما خلصت تنتظره، والجديدة باليوم اللي بعد ما يفتح هديته.
   z: صفر يجهزها، ١ الطفل أخذ هديته، ٢ واللاعب فتح هديته. */
export const PAPERS=['dots','stripes','stars','hearts'],BOWS=['#ffd23f','#ff5f9e','#5ef0bf','#8fe3ff'],FEAST={c:75,g:1,e:1};
export function feast(f,open,r=Math.random){
 const old=f.pt;if(old&&!(old.z===2&&old.d!==f.d.d))return old;if(f.n<2&&!f.v.k)return null;
 const q=[];while(q.length<3)q.push(newWish({n:f.n,q},open,r));return f.pt={q,s:[0,0,0],i:Math.floor(r()*1e6),p:'',b:'',z:0,d:'',o:0,n:old?.n||0}
}
export const feastDue=f=>f.pt?f.pt.z<2||f.pt.d!==f.d.d:f.n>1||f.v.k>0;
// السلايم كامل، مو كبير، ومو معروض بالمحل. i ناقص واحد: أي طلب فاضي يناسبه.
export const feastGot=(f,s,i)=>!!s&&!s.big&&servLeft(s)===SERV&&onShelf(f,s)<0&&!!f.pt&&!f.pt.z&&!f.pt.s[i]&&fits(s,f.pt.q[i]),feastFor=(f,s)=>[0,1,2].findIndex(i=>feastGot(f,s,i));
export function feastPut(f,i,s){if(!feastGot(f,s,i))return false;f.pt.s[i]=slim(s);return true}
export function feastGive(f){const p=f.pt;if(!p||p.z||!p.s.every(Boolean)||!p.p||!p.b)return false;p.z=1;return true}
export function feastOpen(f){const p=f.pt;if(p?.z!==1)return false;p.z=2;p.d=f.d.d;p.n++;return true}
export function clean(f,now,day){
 if(!f||typeof f!=='object'||Array.isArray(f))f={};
 f.n=int(f.n,1e6);f.k=int(f.k,4095);f.w=int(f.w,99);
 f.u=(Array.isArray(f.u)?f.u:[]).filter(kind);f.b=(Array.isArray(f.b)?f.b:[]).filter(id=>BITS.some(b=>b.id===id));
 f.o=[...new Set(Array.isArray(f.o)?f.o:[])].filter(v=>{const [k,id]=String(v).split(':');return typeof v==='string'&&thing(k,id)});
 // o2 للأقسام الجديدة: صفحة قديمة مفتوحة ما تعرفها، فما تشيلها.
 f.o2=[...new Set(Array.isArray(f.o2)?f.o2:[])].filter(v=>typeof v==='string'&&/^[a-z]:[a-z0-9]{1,16}$/.test(v)).slice(0,200);
 if(!f.o2.includes('s:'+f.sp))f.sp='';f.bt=int(f.bt,31);f.big=bigSave(f.big);
 for(const [k,sec] of [['bw','w'],['rm','r']])if(!f.o.includes(sec+':'+f[k]))f[k]=SHELF[sec][0].id;
 f.m=(Array.isArray(f.m)?f.m:[]).slice(0,LOTS.length).filter(m=>m&&typeof m==='object');
 if(!f.m.length)f.m.push({});
 for(const m of f.m){m.l=int(m.l,2);m.s=paint(m.s);m.at=Number.isFinite(m.at)?Math.min(m.at,now):now}
 f.q=(Array.isArray(f.q)?f.q:[]).filter(wishOk).slice(0,CROWD);
 const p=f.pt;if(p&&Array.isArray(p.q)&&p.q.length===3&&p.q.every(wishOk)){p.s=[0,1,2].map(i=>paint(p.s?.[i])?slim(p.s[i]):0);p.i=int(p.i,1e6);p.p=PAPERS.includes(p.p)?p.p:'';p.b=BOWS.includes(p.b)?p.b:'';p.z=int(p.z,2);p.n=int(p.n,1e6);p.o=p.o?1:0;if(p.z&&!(p.s.every(Boolean)&&p.p&&p.b))p.z=0}else delete f.pt;
 if(!f.d||f.d.d!==day)f.d={d:day,c:0,j:0};f.d.c=int(f.d.c,999);f.d.j=int(f.d.j,JARS);
 // v = زباين المحل اليوم، s = صور جابت زباين، w = باعهم البايع بغيابه، x = بيع الأكشاك الزيادة، z = العملاق، h = زباين جابتهم قلوب الربع، r = كم مرة رجعوا بعد النوم.
 for(const k of ['v','s','w','x','z'])f.d[k]=int(f.d[k],999);f.d.h=int(f.d.h,HEARTS);f.d.r=int(f.d.r,BACKS);f.d.g=int(f.d.g,GOALS.length);f.d.l=int(f.d.l,99);f.d.t=int(f.d.t,TIPS);f.d.p=int(f.d.p,1);f.lb=labSave(f.lb,(k,id)=>!!thing(k,id));f.vs=int(f.vs,99);f.v=shopSave(f.v,f,now);f.fm=farmSave(f.fm,now);
 return f
}
/* مع الربع. القلوب اليديدة من الربع تجيب زباين: زبون لكل قلب، لين ٥ باليوم. */
export const HEARTS=5;
export function hearts(f,n,r=Math.random){const v=f.v,fresh=Math.max(0,int(n,1e6)-v.hs);v.hs=int(n,1e6);if(!fresh||!shopOpen(f))return[fresh,0];const add=Math.min(fresh,HEARTS-f.d.h);f.d.h+=add;return[fresh,lure(f,add,r)]}
// اللي يشوفونه الربع المضافين بس: شكل المحل والعلب وأكبر سلايم. أرقام وأسماء رسم معروفة، بدون أي كتابة.
const WORD=/^[a-z_]{1,16}$/,HEXA=/^#[0-9a-f]{6}$/i,known=(k,id)=>thing(k,id)?id:undefined;
export function seeSlime(s){
 if(!paint(s))return null;const o={c:s.c,t:s.t,g:(Array.isArray(s.g)?s.g:[]).filter(q=>Array.isArray(q)&&WORD.test(q[0])&&HEXA.test(q[1])).slice(0,3).map(q=>[q[0],q[1],q[2]?1:0]),gl:s.gl?1:0,a:s.a>=.3&&s.a<=1?Math.round(s.a*100)/100:1,w:s.w?1:0,seed:int(s.seed,1e9)};
 const h=(Array.isArray(s.h)?s.h:[]).filter(x=>thing('h',x)).slice(0,3);for(const [k,v] of [['m',known('m',s.m)],['e',known('e',s.e)],['gk',known('g',s.gk)],['x',['cubes','fruit','loops'].includes(s.x)?s.x:undefined],['h',h.length?h:undefined],['dy',s.dy?1:undefined],['rr',rare(s.rr)?s.rr:undefined],['sw',SWIRL.test(s.sw)?s.sw:undefined],['big',rankBig(s.big)>=0?s.big:undefined],['pal',int(s.pal,4)||undefined]])if(v!==undefined)o[k]=v;return o
}
export function seeCard(o){if(!o||typeof o!=='object')return null;const b=seeSlime(o.b),k=int(o.k,MAXK),fm=seeFarm(o.fm);return k||b?.big||fm?{fm,k,st:known('c',o.st)||'mint',l:int(o.l,MAXL)||1,pl:known('p',o.pl)||'park',t:[0,1,2,3].map(i=>seeSlime(o.t?.[i])),b:b?.big?b:null,w:int(o.w,9999),n:int(o.n,99999)}:null}
/* سلايم الربع: بوكس واحد وكلهم يعصرون. المرحلة من مجموع الكل: غراء، رغوة، معلقة، منشط. وكل ما زادوا كبر السلايم. */
export const PARTS=[['glue',.4],['foam',.64],['stir',.86],['act',1]],TAP=10,TAPGAP=190;
export const partAt=f=>{const i=PARTS.findIndex(p=>f<p[1]-1e-9);return i<0?4:i},palSize=n=>n>3?50:n>2?30:20;
// لون من ألوان اللاعبين، ونفسه عند الكل مهما كان ترتيبهم. اثنين: لون حلو من لونينهم. ثلاثة وأربعة: قوس قزح (بدل خلطة رمادية).
const DUO={'#5ef0bf#ffd23f':'#8fe04a','#ff9ecb#ffd23f':'#ff9d4d','#8fe3ff#ffd23f':'#62d98a','#5ef0bf#ff9ecb':'#b98aff','#5ef0bf#8fe3ff':'#45cdf2','#8fe3ff#ff9ecb':'#a78bff'};
export const teamHue=cols=>{const a=[...cols].sort();return a.length>2?'#ff9fd8':a.length<2?a[0]||PINK:DUO[a[0]+a[1]]||lerp(a[0],a[1],.5)};
export const kindOf=kind;
