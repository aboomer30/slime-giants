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
for(const [k,list] of Object.entries(F.SHELF)){assert.equal(new Set(list.map(x=>x.id)).size,list.length);assert(k==='h'||!list[0].p&&!list[0].gp,k);
 for(const x of list){assert(!(x.p&&x.gp));const own=F.clean(null,now,5);assert.equal(F.owns(own,k,x.id,no),!x.p&&!x.gp,k+x.id);F.gain(own,k,x.id);F.gain(own,k,x.id);assert(F.owns(F.clean(JSON.parse(JSON.stringify(own)),now,5),k,x.id,no));assert.equal(own.o.length+own.u.length,1);assert(!own.b.length);gold+=x.p;gems+=x.gp;top=Math.max(top,x.p)}}
assert(gold>=9000&&gems>=100&&top===1500,`${gold} ${gems} ${top}`);
// الأنواع المفتوحة قبل التحديث تبقى مفتوحة، غراء كانت أو إضافة.
{const o=F.clean({u:['glow','snow'],b:['gl_moon']},now,5);assert(F.owns(o,'g','glow',no)&&F.owns(o,'a','snow',no)&&F.owns(o,'b','gl_moon',no)&&!F.owns(o,'g','pearl',no));assert(F.owns(o,'g','pearl',()=>true))}
// حفظ غريب: وعاء أو مكان ما اشتراه يرجع للأول، والمجهول ينشال.
{const o=F.clean({o:['w:gold','x:1','m:nope',5,null,'w:gold','constructor:name'],bw:'gold',rm:'space'},now,5);assert.deepEqual([o.o,o.bw,o.rm],[['w:gold'],'gold','base'])}
// زبون يبي شكل: من القوالب اللي عنده بس، وبعد ما يتعود، والشكل يزيد السعر.
{let m=0;for(let i=0;i<600;i++){const q=F.newWish({n:20,q:[]},{...open,moulds:['cat']});if(q.m){m++;assert.equal(q.m,'cat')}assert(!F.newWish({n:4,q:[]},{...open,moulds:['cat']}).m);assert(!F.newWish({n:20,q:[]},open).m)}assert(m>120&&m<360,String(m))}
{const o=F.clean(null,now,5),q={t:'jelly',d:'b',g:'',m:'cat'},s={t:'jelly',f:'b',b:[]};assert(!F.fits(s,q)&&F.fits({...s,m:'cat'},q));assert.equal(F.pay(o,{...s,m:'cat'},q)-F.pay(o,s,{...q,m:''}),3)}
console.log('factory rules OK',gold,gems);
