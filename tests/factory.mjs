// قواعد مصنع السلايم: node tests/factory.mjs
import assert from 'node:assert/strict';import * as F from '../factory/rules.mjs';
const now=1e12,H=36e5,open={kinds:F.KINDS.filter(k=>!k.p).map(k=>k.id),bits:F.BITS.filter(b=>!b.p).map(b=>b.id)};
// الألوان: كل خلطة تطلع من عائلتها، واللي يشوفه الطفل يطابق اللي يطلبه الزبون.
for(const [d,f] of [['r','r'],['y','y'],['b','b'],['ry','ry'],['yr','ry'],['yb','yb'],['by','yb'],['rb','rb'],['rw','rw'],['w','w'],['k','k'],['ryb','ryb'],['bbw','b'],['yyk','y'],['','']]){assert.equal(F.family(d),f,d);if(d&&!['bbw','yyk'].includes(d))assert.equal(F.nearest(F.mix(d)),f,d+' '+F.mix(d))}
assert.equal(F.mix(''),'');for(const a of 'rybwk')for(const b of 'rybwk')for(const c of 'rybwk'){const x=F.mix(a+b+c);assert.match(x,/^#[0-9a-f]{6}$/);assert(F.family(a+b+c))}
// الطلبات: من المفتوح بس، تبدأ بلون واحد وبدون زينة، وكل طلب له خلطة تطابقه.
for(const n of [0,2,3,7,8,60])for(let i=0;i<400;i++){const q=F.newWish({n,q:[{t:'classic'}]},open);assert(open.kinds.includes(q.t)&&q.t!=='classic');if(n<3)assert(q.d.length===1&&!q.g);assert(!q.g||open.bits.includes(q.g));assert(F.fits({t:q.t,f:F.family(q.d),b:q.g?[q.g]:[]},q))}
assert(!F.fits({t:'jelly',f:'r',b:[]},{t:'jelly',d:'b',g:''}));assert(!F.fits({t:'jelly',f:'b',b:[]},{t:'jelly',d:'b',g:'gl_star'}));assert(F.fits({t:'jelly',c:'#2f8dff'},{t:'jelly',d:'b',g:''}));assert(F.fits({t:'snow',f:''},{t:'snow'}));
// الذهب: من ٥ لين ١٠، وبعد ١٢ زبون باليوم ذهبة.
const f=F.clean(null,now,5),q={t:'glow',d:'ry',g:'gl_star'},s={t:'glow',f:'ry',b:['gl_star']};assert.equal(F.pay(f,s,q),10);assert.equal(F.pay(f,{t:'glow',f:'r',b:[]},q),2);assert.equal(F.pay(f,{t:'jelly',f:'r',b:[]},{t:'jelly',d:'r',g:''}),5);f.d.c=F.PAID;assert.equal(F.pay(f,s,q),1);
// المكاين: تعبي بالوقت، توقف عند السعة، وما تتعدى حد اليوم، والساعة لو رجعت ما تخرب.
const g=F.clean({m:[{s:{c:'#ff0000',t:'jelly'},at:now-25*6e4}]},now,5),m=g.m[0];assert.equal(F.stock(g,m,now),2);assert.equal(F.collect(g,m,now),2);assert.equal(F.stock(g,m,now),0);assert.equal(F.stock(g,m,now+5*6e4),1);
m.at=now-9*H;assert.equal(F.collect(g,m,now),6);assert.equal(F.stock(g,m,now+6e4),0);let sum=g.d.j;for(let i=1;i<60;i++)sum+=F.collect(g,m,now+i*H);assert.equal(sum,F.JARS);assert.equal(F.stock(g,m,now+99*H),0);
const nx=F.clean(g,now+99*H,6);assert.equal(nx.d.j,0);assert(F.stock(nx,nx.m[0],now+99*H)>0);assert.equal(F.clean({m:[{s:{c:'#ff0000',t:'jelly'},at:now+9*H}]},now,5).m[0].at,now);
// حفظ خربان ما يوقف اللعبة.
for(const bad of [0,[],'x',{m:'x',u:5,q:[null,{t:'x'},{t:'jelly',d:'zz'}],d:[],b:[1]},{m:[null,{l:99,s:{c:'red',t:'x'}}],n:-5}]){const c=F.clean(bad,now,5);assert(c.m.length>=1&&c.m.every(m=>!m.s&&m.l<=2)&&!c.q.length&&c.n===0)}
// الغراء مع الإضافة: كل نوع له وصفة تطلعه، والغراء الخاص يعطي نوع معروف.
for(const k of F.KINDS){const [g,a]=F.recipe(k.id);assert(F.thing('g',g)&&(!a||F.thing('a',a)));assert.equal(F.brew(g,a),k.id,k.id)}
for(const g of F.GLUES)for(const a of [{id:''},...F.ADDS])assert(F.kindOf(F.brew(g.id,a.id)),g.id+a.id);
// المتجر: كل غرض له سعر واحد بس، ذهب أو جواهر، وأول غرض بكل قسم مجاني، وما فيه رقم مكرر.
const no=()=>false;let gold=0,gems=0,top=0;
for(const [k,list] of Object.entries(F.SHELF)){assert.equal(new Set(list.map(x=>x.id)).size,list.length);assert('hxsj'.includes(k)||!list[0].p&&!list[0].gp,k);
 for(const x of list){assert(!(x.p&&x.gp));const own=F.clean(null,now,5);assert.equal(F.owns(own,k,x.id,no),!x.p&&!x.gp,k+x.id);F.gain(own,k,x.id);F.gain(own,k,x.id);assert(F.owns(F.clean(JSON.parse(JSON.stringify(own)),now,5),k,x.id,no));assert.equal(own.o.length+own.o2.length+own.u.length,1);assert(!own.b.length);gold+=x.p;gems+=x.gp;top=Math.max(top,x.p)}}
assert(gold>=9000&&gems>=100&&top===12000,`${gold} ${gems} ${top}`);
// الأنواع المفتوحة قبل التحديث تبقى مفتوحة، غراء كانت أو إضافة.
{const o=F.clean({u:['glow','snow'],b:['gl_moon']},now,5);assert(F.owns(o,'g','glow',no)&&F.owns(o,'a','snow',no)&&F.owns(o,'b','gl_moon',no)&&!F.owns(o,'g','pearl',no));assert(F.owns(o,'g','pearl',()=>true))}
// حفظ غريب: وعاء أو مكان ما اشتراه يرجع للأول، والمجهول ينشال.
{const o=F.clean({o:['w:gold','x:1','m:nope',5,null,'w:gold','constructor:name'],bw:'gold',rm:'space'},now,5);assert.deepEqual([o.o,o.bw,o.rm],[['w:gold'],'gold','base'])}
// زبون يبي شكل: من القوالب اللي عنده بس، وبعد ما يتعود، والشكل يزيد السعر.
{let m=0;for(let i=0;i<600;i++){const q=F.newWish({n:20,q:[]},{...open,moulds:['cat']});if(q.m){m++;assert.equal(q.m,'cat')}assert(!F.newWish({n:4,q:[]},{...open,moulds:['cat']}).m);assert(!F.newWish({n:20,q:[]},open).m)}assert(m>120&&m<360,String(m))}
{const o=F.clean(null,now,5),q={t:'jelly',d:'b',g:'',m:'cat'},s={t:'jelly',f:'b',b:[]};assert(!F.fits(s,q)&&F.fits({...s,m:'cat'},q));assert.equal(F.pay(o,{...s,m:'cat'},q)-F.pay(o,s,{...q,m:''}),3)}
// أكبر سلايم: كل ١٠ علب بـ١٠٠، العلب تقسم على ١٠ جولات بالضبط، والخلطة اللي ما خلصت ترجع لمكانها.
{assert.deepEqual(F.BOXES.map(b=>b.n10),[10,20,30,50,100]);F.BOXES.forEach((b,i)=>{assert.equal(F.kitCost(b.n10),b.n10*10);assert.equal(F.sizeOf(b.id),b.n10);assert.equal(F.rankBig(b.n10),i);assert.equal([1,2,3,5,10][i]*F.SQUEEZE/2,b.n10);assert(F.BIGNAME[i]&&F.BIGGEM[i])});
 const o=F.clean({big:F.bigStart('b20','lava'),o2:['x:b20','s:gold','bad',5,'x:b20'],sp:'gold',bt:99},now,5);assert.deepEqual([o.big.b,o.big.u,o.big.s,o.big.p,o.o2,o.sp,o.bt],['b20','lava','glue',0,['x:b20','s:gold'],'gold',31]);
 o.big={b:'b20',u:'lava',s:'foam',p:.4,d:'rb',g:['gl_star','nope']};assert.deepEqual(F.clean(JSON.parse(JSON.stringify(o)),now,6).big,{b:'b20',u:'lava',s:'foam',p:.4,d:'rb',g:['gl_star']});
 for(const bad of [1,'x',[],{b:'b7',u:'white',s:'glue'},{b:'b10',u:'zz',s:'glue'},{b:'b10',u:'white',s:'zz'}])assert.equal(F.clean({big:bad},now,5).big,null);assert.equal(F.clean({big:{b:'b10',u:'white',s:'stir',p:9,d:'zz',g:3}},now,5).big.p,1);assert.equal(F.clean({sp:'gold'},now,5).sp,'');
 for(const g of F.GLUES)assert(F.kindOf(F.bigKind(g.id)));assert.equal(F.bigKind('white'),'fluffy')}
// المحلات الفخمة: كل جزء بسعره ومجموعهم سعر المحل، جزء واحد كل مرة، والوقت يقصر بالبيع والمطرقة والخلط والذهب.
{const D=6e4,t0=Math.floor(now/864e5)*864e5+6*H,L=(t,c)=>({t,c,seed:1}),mk=x=>F.clean({v:{k:1,t:[L('jelly','#ff0000')],...x}},t0,5);
 assert.deepEqual(F.LUX.map(x=>x.id),Object.keys(F.STAR));for(const x of F.LUX){const p=[0,1,2].map(i=>F.partPrice(x.id,i));assert.equal(p[0]+p[1]+p[2],x.gp||x.p,x.id);assert(p[0]>0&&p[0]<p[1]&&p[1]<=p[2],x.id+p);assert(F.partTime(x.id,0)<F.partTime(x.id,1)&&F.partTime(x.id,2)<=3*H)}
 let o=mk();assert(!F.buildStart(o,'gold',t0)&&!F.buildStart(o,'zz',t0)&&!F.buildStart(F.clean({},t0,5),'truck',t0));assert.equal(F.buildDone(o,t0),null);assert.equal(F.buildHit(o,t0),0);
 assert(F.buildStart(o,'truck',t0));assert(!F.buildStart(o,'sweet',t0),'بناين مع بعض');assert.deepEqual([F.buildLeft(o,t0),F.buildCost(o,t0),F.buildDone(o,t0+5*D-1)],[5*D,5,null]);o=F.clean(JSON.parse(JSON.stringify(o)),t0+D,5);assert.deepEqual(F.buildDone(o,t0+5*D),{id:'truck',n:1});assert.deepEqual([o.v.b,o.v.bs,F.partsDone(o,'truck'),F.shopPay(o,{})],[null,{truck:1},1,5]);
 assert(F.buildStart(o,'truck',t0));F.lure(o,3);const n=F.shopPay(o,o.v.t[0]);assert.equal(F.serve(o,0,t0),n);assert.equal(F.buildLeft(o,t0),8*D);assert.equal(F.buildHit(o,t0),5*D);assert.equal(F.buildHit(o,t0+D),0);assert.equal(F.hitWait(o,t0+D),D);assert.equal(F.buildLeft(o,t0),3*D);assert.equal(F.buildHit(o,t0+2*D),5*D);assert.deepEqual(F.buildDone(o,t0+2*D),{id:'truck',n:2});
 assert(F.buildStart(o,'truck',t0));assert.equal(F.buildCost(o,t0),20);F.buildCut(o,F.buildLeft(o,t0));assert.deepEqual(F.buildDone(o,t0),{id:'truck',n:3});assert.deepEqual([o.v.st,o.v.bs,F.partsDone(o,'truck'),F.goldStar(o),F.gemStar(o),F.shopPay(o,{})],['truck',{},3,1,0,6]);assert(!F.buildStart(o,'truck',t0));
 // محل الجواهر: زباين أكثر بكل رجعة. ومحلين من نفس النوع ما ينجمعون.
 F.gain(o,'c','shell');F.gain(o,'c','sweet');assert.deepEqual([F.goldStar(o),F.gemStar(o),F.backs(o)],[2,2,F.BACK+2]);o.d.r=2;assert.equal(F.shopDay(o),F.DAYQ+2*(F.BACK+2));
 // حفظ خربان ما يعطي محل ولا وقت غلط.
 const b=mk({b:{i:'fort',t:t0+99*H,h:t0+H},bs:{fort:9,zz:1,truck:0,sweet:'x'},st:'royal',wk:'x'});assert.deepEqual([b.v.b.t-t0,b.v.b.h,b.v.bs,b.v.st,b.v.wk],[F.partTime('fort',2),t0,{fort:2},'',[0,0]]);for(const x of [1,'x',{},{i:'gold',t:1},{i:'fort',t:'x'}])assert.equal(mk({b:x}).v.b,null);
 // صندوق اليوم وكأس الأسبوع: الأسبوع يبدي الأحد.
 const g=mk();assert(!F.goalUp(g));g.d.v=9;assert.equal(F.goalTake(g),null);g.d.v=30;assert.deepEqual([F.goalTake(g),F.goalTake(g),F.goalTake(g)],[F.GOALS[0],F.GOALS[1],null]);g.d.v=99;assert.deepEqual(F.goalTake(g),F.GOALS[2]);assert.equal(F.goalUp(g),false);assert.equal(F.clean(g,t0,6).d.g,0);
 assert.deepEqual([2,3,9,10].map(F.weekOf),[0,1,1,2]);const k=mk();F.lure(k,2);F.serve(k,0);F.serve(k,0);assert.deepEqual([F.weekSold(k,5),F.weekSold(k,9),F.weekSold(k,10)],[2,2,0]);k.d.d=10;F.lure(k,1);F.serve(k,0);assert.deepEqual(k.v.wk,[2,1])}
// التطوير: كل محل من ١ لين ٥، والمميزات تبقى وتنجمع من كل محلاته، وكل شي يرجع من الحفظ.
{const D=6e4,t0=Math.floor(now/864e5)*864e5+6*H,L=(t,c)=>({t,c,seed:1}),mk=x=>F.clean({v:{k:1,t:[L('jelly','#ff0000')],...x}},t0,5);
 for(const id of Object.keys(F.GROW)){assert.match(F.GROW[id],/^[npszgr]{4}$/);const p=[1,2,3,4].map(l=>F.growPrice(id,l)),t=[1,2,3,4].map(l=>F.growTime(id,l));for(let i=1;i<4;i++)assert(p[i]>p[i-1]&&t[i]>t[i-1],id+p);assert(p[0]>0&&t[3]<=3*H,id);assert.deepEqual([F.growPrice(id,5),F.growTime(id,5)],[0,0])}
 assert.deepEqual(Object.keys(F.GROW).sort(),[F.STALL,...F.LUX.map(x=>x.id)].sort());assert.deepEqual([1,2,3,4].map(l=>F.growPrice('stall',l)),[400,800,1500,2500]);
 let o=mk();assert.deepEqual([F.lvl(o,'stall'),F.lvl(o,'fort'),F.worn(o),F.lvl(F.clean({},t0,5),'stall')],[1,0,'stall',0]);assert.deepEqual(F.perks(o),{n:0,p:0,s:0,z:0,g:0,r:0});
 for(const id of ['fort','zz','constructor',undefined])assert(!F.growStart(o,id,t0),String(id));const day=F.shopDay(o);assert(F.growStart(o,'stall',t0));assert(!F.growStart(o,'stall',t0)&&!F.buildStart(o,'truck',t0),'شغلين مع بعض');
 assert.equal(F.growDone(o,t0+5*D-1),null);o=F.clean(JSON.parse(JSON.stringify(o)),t0+D,5);assert.deepEqual([o.v.g.i,F.buildLeft(o,t0+D)],['stall',4*D]);assert.equal(F.buildHit(o,t0+D),5*D);assert.deepEqual(F.growDone(o,t0+D),{id:'stall',l:2});assert.deepEqual([F.lvl(o,'stall'),o.v.g,F.shopDay(o)],[2,null,day+F.PERK.n]);
 // الصورة، والنوم، والسعر، وآخر مستوى يوقف. والمميزات ما تروح إذا غيّر شكل محله.
 const up=id=>{assert(F.growStart(o,id,t0));F.buildCut(o,F.buildLeft(o,t0));return F.growDone(o,t0).l};assert.equal(up('stall'),3);assert.equal(F.lureOf(o),F.LURE+3);assert.equal(up('stall'),4);assert.equal(F.napOf(o),F.NAP-3*D);const pay=F.shopPay(o,{});assert.equal(up('stall'),5);assert.equal(F.shopPay(o,{}),pay+1);assert(!F.growStart(o,'stall',t0));
 F.gain(o,'c','fort');o.v.st='fort';assert.deepEqual([F.worn(o),F.lvl(o,'fort'),F.lvl(o,'stall')],['fort',1,5]);assert.equal(F.king(o,{i:30}),false);up('fort');up('fort');up('fort');assert.deepEqual(F.perks(o),{n:2,p:2,s:1,z:1,g:0,r:1});assert.deepEqual([F.king(o,{i:30}),F.king(o,{i:31})],[true,false]);
 o.v.q=[{i:30,s:0},{i:31,s:0}];const k=F.serve(o,0),n=F.serve(o,0);assert.equal(k,n*F.PERK.r);
 const back=F.clean(JSON.parse(JSON.stringify(o)),t0,5);assert.deepEqual([back.v.lv,F.perks(back)],[{stall:5,fort:4},F.perks(o)]);F.gain(o,'c','sweet');const g0=F.goalAt(o,0);up('sweet');assert.equal(F.goalAt(o,0)[1],g0[1]+F.PERK.g);
 // حفظ خربان: مستوى لمحل ما يملكه، أو رقم غلط، أو تطوير واقف.
 const b=mk({lv:{stall:9,fort:3,zz:2,truck:'x'},g:{i:'fort',t:t0+H,h:0}});assert.deepEqual([F.lvl(b,'stall')<=5,F.lvl(b,'fort'),b.v.g],[true,0,null]);for(const x of [1,'x',{},{i:'gold',t:1},{i:'stall',t:'x'}])assert.equal(mk({g:x}).v.g,null);const far=mk({g:{i:'stall',t:t0+99*H,h:t0+9*H}});assert.equal(F.buildLeft(far,t0),F.growTime('stall',1));
 assert.deepEqual([undefined,3,9,"x"].map(l=>F.seeCard({k:1,st:"fort",l}).l),[1,3,5,1]);
 // المكينة المطورة تعطي أكثر لكل علبة، والحد بالعلب.
 const m=F.clean({m:[{l:0,s:L('jelly','#ff0000'),at:t0},{l:2,s:L('jelly','#ff0000'),at:t0}]},t0,5);const late=t0+H,c0=F.stock(m,m.m[0],late),c2=F.stock(m,m.m[1],late);assert.deepEqual([F.collect(m,m.m[0],late),F.collect(m,m.m[1],late),m.d.j],[c0,c2*3,c0+c2]);console.log('shop levels and machine pay rules OK')}
// ينامون إذا خلصوا، ويرجعون ٥ كل نص ساعة لين ٦ مرات. وقبل نص الليل العداد يوقف على نص الليل.
{const L=(t,c)=>({t,c,seed:1}),noon=Math.floor(now/864e5)*864e5+6*H,o=F.clean({v:{k:1,t:[L('jelly','#ff0000')]}},noon,5),sell=t=>{let n=0;while(F.shopRest(o)){if(!o.v.q.length)F.lure(o,3);while(o.v.q.length){for(const s of o.v.t)if(s)s.p=F.SERV;F.serve(o,0,t);n++}}return n};
 F.shopTick(o,noon);assert.equal(sell(noon),F.DAYQ);assert.deepEqual([o.v.nz,F.napLeft(o,noon),F.napOver(o,noon)],[noon,H/2,false]);let t=noon;
 for(let i=1;i<=F.BACKS;i++){F.shopTick(o,t+F.NAP-1);assert.equal(F.shopRest(o),0);t+=F.NAP;assert(F.napOver(o,t));F.shopTick(o,t);assert.deepEqual([o.d.r,F.shopRest(o),o.v.q.length,o.v.nz],[i,F.BACK,F.BACK,0]);assert.equal(sell(t),F.BACK)}
 assert.equal(F.napLeft(o,t),F.midnight(t));F.shopTick(o,t+5*H);assert.deepEqual([o.d.r,F.shopRest(o)],[F.BACKS,0]);
 assert.equal(F.midnight(noon),15*H);const late=noon+14.5*H,p=F.clean({v:{k:1,t:[L('jelly','#ff0000')],nz:late},d:{d:5,v:F.DAYQ}},late,5);assert.equal(F.napLeft(p,late),H/2);const q=F.clean(p,late+H,6);F.shopTick(q,late+H);assert.deepEqual([q.d.v,q.d.r,q.v.nz,F.shopRest(q)],[0,0,0,F.DAYQ]);
 // العلب فاضية وهم نايمين: يرجعون وينتظرون السلايم.
 const e=F.clean({v:{k:1,nz:noon},d:{d:5,v:F.DAYQ}},noon,5);F.shopTick(e,noon+F.NAP);assert.deepEqual([e.d.r,F.shopRest(e),e.v.q.length],[1,F.BACK,0]);assert.equal(F.clean({v:{k:1,nz:'x'},d:{d:5,r:99}},noon,5).d.r,F.BACKS)}
// البوكس الكبير يكفي حق الأصغر منه، والسعر الكامل فيه الغراء والمعلقة.
{const o=F.clean(null,now,5),has=()=>F.BOXES.filter(b=>F.owns(o,'x',b.id,no)).length;assert.deepEqual([has(),F.bigCost(o,'b10'),F.bigCost(o,'b100')],[0,170,1340]);F.gain(o,'x','b30');assert.deepEqual([has(),F.bigCost(o,'b10'),F.bigCost(o,'b50')],[3,140,690]);F.gain(o,'s','wood');o.sp='wood';assert.deepEqual([F.bigCost(o,'b30'),F.bigCost(F.clean(o,now,5),'b10')],[300,100])}
// محلي: الزباين محدودين باليوم، والصورة تزيدهم، والكشك الثاني يوسّع المكان ويبيع بروحه.
{const L=(t,c,x={})=>({t,c,seed:1,...x}),o=F.clean(null,now,5),r=()=>Math.random();assert.deepEqual([o.v.k,F.shopOpen(o),F.shopRest(o),F.giantUp(o),F.snapReady(o)],[0,false,0,false,false]);F.shopTick(o,now+H);assert.equal(o.v.q.length,0);
 o.v.k=1;o.v.t=F.firstTubs([L('jelly','#ff0000'),L('jelly','#ff0000'),L('jelly','#00ff00',{big:20}),L('butter','#ffff00',{m:'cat',e:'joy',h:['tiara']})]);assert.deepEqual(o.v.t.map(s=>s?.t),['jelly','butter',undefined,undefined]);
 let t=now;o.v.at=o.v.ex=t;assert.equal(F.lure(o,3),3);const day=()=>{let g=0,n=0;for(let i=0;i<200;i++){if(!F.shopRest(o))o.v.nz=0;/* بدون الراجعين من النوم: لهم اختبار بروحهم */t+=F.GAP;F.shopTick(o,t);assert(o.v.q.length<=F.shopRoom(o));assert.equal(new Set(o.v.q.map(q=>q.i%F.FOLK)).size,o.v.q.length);while(o.v.q.length){for(const s of o.v.t)if(s)s.p=F.SERV;/* هني نختبر عدد الزباين، مو العلبة */g+=F.serve(o,0);n++}}return[n,g]};
 const a=day();assert.equal(a[0],F.DAYQ);assert(a[1]>=5*F.DAYQ&&a[1]<=8*F.DAYQ);assert.equal(o.v.till,0);assert.equal(F.shopRest(o),0);
 assert(F.snapReady(o));assert.equal(F.snap(o,t),F.LURE);assert.equal(o.v.q.length,5);assert.equal(F.snap(o,t),0);assert.equal(day()[0],F.LURE);
 F.gain(o,'j','shot');assert(F.snapReady(o));F.snap(o,t);assert(!F.snapReady(o));day();
 // كشك ثاني: ٦ زباين زيادة، وذهب يتجمع بحد كل يوم.
 o.v.k=2;o.v.ex=t;assert.equal(F.shopRoom(o),7);assert.equal(day()[0],F.EXTRA);t+=99*H;F.shopTick(o,t);F.shopTick(o,t+99*H);t+=99*H;assert(o.d.x<=F.EXDAY&&o.v.till===o.d.x*F.EXPAY&&o.v.till>0);
 // البايع يبيع بغيابه لين ٨، وما يعدي عدد زباين اليوم.
 const n=F.clean(JSON.parse(JSON.stringify(o)),t,6);assert.deepEqual(n.d,{d:6,c:0,j:0,v:0,s:0,w:0,x:0,z:0,h:0,r:0,g:0,l:0,t:0,p:0});n.v.till=0;n.v.q=[];n.v.at=n.v.ex=t;F.shopTick(n,t+9*F.AWAY);assert.equal(n.d.v,0);F.gain(n,'j','sell');n.v.q=[];n.v.at=n.v.ex=t;for(const s of n.v.t)if(s)s.p=F.SERV;F.shopTick(n,t+50*F.AWAY);assert.equal(n.d.w,F.AWAYMAX);assert.equal(n.d.v,F.AWAYMAX);assert(n.v.till>=F.AWAYMAX*5+40);F.shopTick(n,t+500*F.AWAY);assert.equal(n.d.w,F.AWAYMAX);
 // العملاق يدفع أكثر من سعر الأغراض، مرة باليوم.
 for(const b of F.BOXES)assert(F.giantPay(b.n10)>F.kitCost(b.n10));assert(F.giantUp(n));n.d.z=1;assert(!F.giantUp(n));assert.equal(F.shopPay(n,L('jelly','#ff0000',{m:'cat',e:'joy',h:['bow']})),8);F.gain(n,'j','mix');assert.equal(F.shopPay(n,L('jelly','#ff0000')),6);
 // حفظ غريب.
 for(const v of [1,'x',[],{k:99,t:'x',q:[{i:1,s:0},null],pics:[{p:'zz',s:[]},5],till:-5,at:'x',st:'gold',pl:'sea'},{k:-1,t:[{c:'red'}],pics:'x'}]){const c=F.clean({v},now,5).v;assert(c.k<=F.MAXK&&c.k>=0&&c.t.length===4&&c.t.every(s=>s===null)&&!c.q.length&&!c.pics.length&&!c.till&&c.at===now&&!c.st&&!c.pl)}
 const w=F.clean({o2:['c:gold','p:sea'],v:{k:2,st:'gold',pl:'sea',t:[null,L('jelly','#ff0000')],q:[{i:5,s:1},{i:5,s:1},{i:7,s:0}],pics:[{p:'sea',s:[L('jelly','#ff0000'),null],x:[.5,'x']}],at:now+H}},now,5).v;assert.deepEqual([w.st,w.pl,w.q,w.pics.length,w.pics[0].x,w.at],['gold','sea',[{i:5,s:1}],1,[.5],now])}
// سلايم جديد على الطاولة: يجي له زبون يبيه، وما يزيد عدد زباين اليوم.
{const o=F.clean(null,now,5),s={c:'#ff0000',t:'jelly',seed:1};o.v.k=1;assert.equal(F.shelve(o,2,s,now),2);assert.deepEqual(o.v.q.map(q=>q.s),[2,2]);assert.equal(o.v.at,now);assert.equal(F.shelve(o,0,s,now),0);o.v.q=[];assert.equal(F.shelve(o,1,s,now),1);assert.equal(o.v.q[0].s,1);
 o.v.q=[];o.d.v=F.shopDay(o);assert.equal(F.shelve(o,3,s,now),0);assert(o.v.t.every(Boolean));}
// كل سلايم يكفي ٥ زباين: العلبة تنقص وتفضى، وما ينحط نفس السلايم مرة ثانية، واللي ينشال يرجع بباقيه.
{const L=(c,x={})=>({t:'jelly',c,seed:1,...x}),A=L('#ff0000'),B=L('#00ff00'),C=L('#0000ff',{big:20}),all=[A,B,C],o=F.clean(null,now,5);o.v.k=1;F.shelve(o,0,A,now,all);assert.deepEqual([o.v.t[0].p,F.servLeft(A),F.servLeft(B),F.servLeft(C),F.onShelf(o,A),F.onShelf(o,B)],[5,0,5,0,0,-1]);
 let got=0;for(let i=0;i<5;i++){o.v.q=[{i:i+50,s:0},{i:i+60,s:0}];const n=F.serve(o,0);assert(n>=5);got+=n}assert.deepEqual([o.v.t[0],o.v.q.length,F.shopOpen(o),F.servLeft(A),o.d.v],[null,1,false,0,5]);assert.equal(F.serve(o,0),0);
 // اللي ينتظر والطاولة فاضية ياخذ من أول سلايم ينحط.
 F.shelve(o,2,B,now,all);assert.equal(o.v.q[0].s,2);F.serve(o,0);assert.equal(o.v.t[2].p,4);const D=L('#ffffff');all.push(D);F.shelve(o,2,D,now,all);assert.deepEqual([F.servLeft(B),F.servLeft(D),o.v.t[2].p],[4,0,5]);F.shelve(o,1,B,now,all);assert.equal(o.v.t[1].p,4);
 // علبة خلصت وغيرها موجود: ينتقلون له.
 o.v.t[1].p=1;o.v.q=[{i:1,s:1},{i:2,s:1},{i:3,s:2}];F.serve(o,0);assert.deepEqual([o.v.t[1],o.v.q.map(q=>q.s)],[null,[2,2]]);
 // البايع يوقف إذا فضت الطاولة، والحفظ يخلي الباقي مثل ما هو.
 o.v.t[2].p=3;F.gain(o,'j','sell');o.v.q=[];o.v.at=o.v.ex=now;const v0=o.d.v;F.shopTick(o,now+20*F.AWAY);assert.deepEqual([o.d.w,o.d.v-v0,F.shopOpen(o)],[3,3,false]);assert(o.v.till>=15);
 F.shelve(o,0,L('#123456'),now,all);o.v.t[0].p=2;assert.equal(F.clean(JSON.parse(JSON.stringify(o)),now,5).v.t[0].p,2);for(const p of [undefined,99,'x',-2,0])assert(F.clean({v:{k:1,t:[{...L('#ff0000'),p}]}},now,5).v.t[0].p>=1);
 assert.deepEqual(F.firstTubs([L('#aa0000',{lf:0}),L('#bb0000')]).map(t=>t?.c),['#bb0000',undefined,undefined,undefined]);}
// مع الربع: القلوب تجيب زباين بحد باليوم، والمحل اللي يطلع لهم ما فيه إلا المعروف.
{const o=F.clean(null,now,5),r=Math.random;assert.deepEqual(F.hearts(o,4,r),[4,0]);assert.deepEqual(F.hearts(o,4,r),[0,0]);o.v.k=4;o.v.t[0]={c:'#ff0000',t:'jelly',seed:1};F.shopTick(o,now);o.v.q=[];
 assert.deepEqual(F.hearts(o,6,r),[2,2]);assert.equal(o.d.h,2);o.v.q=[];assert.deepEqual(F.hearts(o,60,r),[54,3]);assert.equal(o.d.h,F.HEARTS);o.v.q=[];assert.deepEqual(F.hearts(o,90,r),[30,0]);assert.equal(F.shopDay(o),F.DAYQ+F.EXTRA*3+F.HEARTS);
 const n=F.clean(JSON.parse(JSON.stringify(o)),now,6);assert.equal(n.d.h,0);assert.equal(n.v.hs,90);assert.equal(F.clean({v:{hs:-4}},now,5).v.hs,0);
 const s={c:'#ff0000',t:'jelly',g:[['gl_star','#ffffff',1],['<b>','#ffffff',1]],seed:5,m:'cat',e:'zz',h:['bow','zz'],n:'اسم',big:50,pal:4},c=F.seeCard({k:9,st:'gold',pl:'zz',t:[s,null,{c:'red'},5],b:s});
 assert.deepEqual([c.k,c.st,c.pl,c.t.length,c.t[1],c.t[2],c.t[3]],[F.MAXK,'gold','park',4,null,null,null]);assert.deepEqual(c.t[0],{c:'#ff0000',t:'jelly',g:[['gl_star','#ffffff',1]],gl:0,a:1,w:0,seed:5,m:'cat',h:['bow'],big:50,pal:4});
 for(const bad of [null,1,'x',[],{},{k:0},{k:0,b:{c:'#ff0000',t:'jelly'}},{k:-3,t:'x'}])assert.equal(F.seeCard(bad),null);assert.equal(F.seeCard({k:0,b:s}).b.big,50);
 assert.deepEqual([0,.39,.4,.7,.9,1].map(F.partAt),[0,0,1,2,3,4]);assert.deepEqual([1,2,3,4].map(F.palSize),[20,20,30,50]);assert.equal(F.teamHue(['#ffd23f','#5ef0bf','#ff9ecb']),F.teamHue(['#ff9ecb','#ffd23f','#5ef0bf']));for(const n of [2,3,4])assert(F.rankBig(F.palSize(n))>=0)}
console.log('factory rules OK',gold,gems);
// طلبية الحفلة: ٣ طلبات، ما تتغير لين تخلص، وما تقبل إلا سلايم كامل يناسب، والهدية مرة وحدة باليوم.
{const op={kinds:['classic','fluffy','clear','jelly'],bits:['gl_star'],moulds:['heart']},now=1e12,f=F.clean({},now,5);assert.equal(F.feast(f,op),null);assert(!F.feastDue(f));f.n=9;assert(F.feastDue(f));
 for(let i=0;i<200;i++){delete f.pt;const p=F.feast(f,op);assert.equal(new Set(p.q.map(q=>q.t)).size,3);assert(p.q.every(q=>op.kinds.includes(q.t)))}
 const p=F.feast(f,op),mk=(q,seed)=>({t:q.t,c:F.mix(q.d)||'#ffffff',f:F.family(q.d),b:q.g?[q.g]:[],m:q.m,seed});assert.equal(F.feast(f,op),p);
 assert(!F.feastPut(f,0,{...mk(p.q[0],1),lf:3})&&!F.feastPut(f,0,{...mk(p.q[0],1),big:20})&&!F.feastPut(f,0,mk(p.q[1],1)));assert(!F.feastGive(f)&&!F.feastOpen(f));
 p.q.forEach((q,i)=>{const s=mk(q,i+1);assert.equal(F.feastFor(f,s),i);assert(F.feastPut(f,i,s));assert.equal(F.feastFor(f,s),-1)});assert(!F.feastGive(f));p.p='dots';p.b=F.BOWS[1];
 const back=F.clean(JSON.parse(JSON.stringify(f)),now,6);assert(back.pt.s.every(Boolean)&&back.pt.p==='dots','تبقى لبكرة');assert(F.feastGive(f)&&!F.feastGive(f)&&F.feastDue(f)&&F.feastOpen(f)&&!F.feastOpen(f)&&!F.feastDue(f));assert.equal(F.feast(f,op),p);
 const next=F.clean(JSON.parse(JSON.stringify(f)),now,6);assert(F.feastDue(next));const n=F.feast(next,op);assert(n.z===0&&n.n===1&&n.s.every(s=>!s));
 for(const bad of [5,[],{q:[1,2,3]},{q:[{t:'classic',d:'r'}]},'x'])assert.equal(F.clean({pt:bad},now,5).pt,undefined);assert.equal(F.clean({pt:{q:p.q,s:[0,0,0],z:2,d:5}},now,5).pt.z,0,'ما ينفتح بدون سلايمات');console.log('party order rules OK')}
