// قواعد المختبر والسلايم المموّج والبقشيش: node tests/brew.mjs
import assert from 'node:assert/strict';import * as B from '../factory/brew.mjs';import * as F from '../factory/rules.mjs';
const now=1e12,order=F.GLUES.map(g=>g.id),known=(k,id)=>!!F.thing(k,id),L=s=>s.split(' ').map(x=>x==='w'?'i:water':x==='n'?'k:norm':x==='g'?'g:white':x.includes(':')?x:'i:'+x);
// كل نوع خراب له خلطة تطلعه، وله إصلاح مجاني يكون دايماً أول زر، والإصلاح يضبطها بالآخر.
for(const [k,l] of Object.entries({soup:'w salt',boom:'g soda vinegar',stink:'g egg milk',run:'g w',hard:'g n n n'})){
 let p=L(l);assert.equal(B.judge(p).bad,k);assert(B.ODD.includes(k)&&B.ODDN[k]);const [sec,id]=B.FIX[k][0].split(':'),x=F.thing(sec,id);assert(!x.p&&!x.gp,k);
 let i=0;for(;B.judge(p).bad&&i<12;i++){const q=B.FIX[B.judge(p).bad][0];if(!B.roomFor(p,q[0]))break;p=[...p,q]}assert.equal(B.judge(p).bad,'',k+' ما انصلح '+p);assert(i<=4,k+' '+i)
}
for(const l of Object.values(B.FIX).flat()){const [k,id]=l.split(':');assert(F.thing(k,id),l)}
// غراء ومنشط = ٣ نجوم، والترتيب ما يفرق.
assert.deepEqual(B.judge(L('g n')),{bad:'',w:0,stars:3});assert.equal(B.codeOf(L('n g d:b')),B.codeOf(L('d:b n g')));
// كل خلطة تضبط تعطي سلايم من الأنواع المعروفة، والغراء الغالي يغلب.
const bag=[...B.INGS.map(x=>'i:'+x.id),...F.ADDS.map(x=>'a:'+x.id),...F.GLUES.map(x=>'g:'+x.id),...F.SHELF.k.map(x=>'k:'+x.id)];let good=0,seen=new Set;
for(let n=0;n<6000;n++){const p=['g:'+order[n%order.length]];while(p.length<2+n%7){const v=bag[Math.floor(Math.random()*bag.length)];if(B.roomFor(p,v[0]))p.push(v)}const j=B.judge(p);if(j.bad){assert(B.ODD.includes(j.bad));continue}good++;const o=B.outcome(p,order,F.brew);assert(F.kindOf(o.t)&&F.thing('g',o.u)&&F.thing('k',o.k)&&(!o.tint||/^#[0-9a-f]{6}$/.test(o.tint)),JSON.stringify(o));seen.add(o.t)}
assert(good>800,String(good));assert(seen.size>=10,[...seen].join());
assert.equal(B.outcome(L('g g:gold n n'),order,F.brew).u,'gold');assert.equal(B.outcome(L('g soda vinegar w n'),order,F.brew).k,'bub');assert(B.outcome(L('g honey n n w'),order,F.brew).tint);assert.equal(B.outcome(L('g honey n n w d:r'),order,F.brew).tint,'','اللون اللي يختاره الطفل يغلب');
// الوعاء له حد، والألوان والزينة لهم حدهم.
{const p=[];for(let i=0;i<20;i++)if(B.roomFor(p,'i'))p.push('i:water');assert.equal(p.length,B.POT);assert(B.roomFor(p,'d')&&B.roomFor(p,'b'));for(let i=0;i<9;i++)if(B.roomFor(p,'d'))p.push('d:r');assert.equal(p.length,B.POT+B.INKS)}
// الدفتر: اليديدة عليها ذهب ٣ مرات باليوم، والمكررة لا، والخراب مرة لكل نوع، وكلهم جوهرتين.
{const f=F.clean(null,now,5);let gold=0;for(const c of ['r','b','y','w','k'])gold+=B.learn(f,L('g n d:'+c)).gold;assert.equal(gold,B.NEWS*B.NEWPAY);assert.equal(f.lb.n,5);const again=B.learn(f,L('n g d:r'),'r1');assert.deepEqual([again.fresh,again.gold,f.lb.r.length],[false,0,5]);assert.equal(f.lb.r.at(-1)[2],'r1');
 let g=0,m=0;for(let i=0;i<2;i++)for(const k of B.ODD){const o=B.oops(f,k);g+=o.gold;m+=o.gem}assert.deepEqual([g,m],[25,2]);
 const back=F.clean(JSON.parse(JSON.stringify(f)),now,5);assert.deepEqual(back.lb,f.lb);assert.equal(back.d.l,5);
 for(let i=0;i<40;i++)B.learn(f,L('g n').concat(Array(i%4).fill('i:salt'),Array(i%3).fill('i:soap'),Array(i%5?1:0).fill('d:r')));assert(f.lb.r.length<=B.PAGE)}
// حفظ خربان ما يوقف شي، ولا يدخل وصفة خربانة أو غرض مجهول.
for(const bad of [0,'x',[],{r:'x',o:-4,n:'z'},{r:[null,[5],['g:white,i:water'],['g:nope,k:norm'],['g:white,k:norm',9,'zz9']],o:99}]){const b=B.labSave(bad,known);assert(b.r.length<=1&&b.o>=0&&b.o<=31&&b.n>=0);for(const q of b.r)assert.deepEqual(q,['g:white,k:norm',3,''])}
// المموّج: ٣ درجات، وزبون يبيه ما ياخذ غيره، وما ينطلب إلا إذا الطفل جربه.
assert.deepEqual([F.swirl('rrb',.2),F.swirl('',.5),F.swirl('ryb',.9)],['rb1','2','ryb3']);for(const s of ['rb1','2','ryb3'])assert(F.SWIRL.test(s));
{const open={kinds:['jelly'],bits:[],moulds:[]};let w=0;for(let i=0;i<500;i++){const q=F.newWish({n:20,q:[]},{...open,swirl:true});if(q.w){w++;const s={t:'jelly',f:F.family(q.d),d:q.d,b:[]};assert(!F.fits(s,q)&&F.fits({...s,sw:'r1'},q))}assert(!F.newWish({n:20,q:[]},open).w)}assert(w>90&&w<220,String(w))}
{const f=F.clean({q:[{t:'jelly',d:'r',g:'',m:'',w:1}]},now,5);assert.equal(f.q[0]?.w,1,'الطلب ينحفظ')}
// البقشيش: كل ثالث زبون إذا السلايم مزيّن، و٥ باليوم بالكثير، والصورة مرة باليوم.
{const f=F.clean(null,now,5),plain={t:'jelly',c:'#ff0000',b:[]},fancy={...plain,m:'cat',e:'joy',sw:'r1',b:['gl_star']};let n=0,sum=0;for(let i=1;i<=60;i++){f.d.v=i;assert.equal(F.tipOf(f,plain),0);const t=F.tipOf(f,fancy);if(t){n++;sum+=t;assert(t>=2&&t<=5&&i%3===0)}}assert.equal(n,5);assert(sum<=25);
 assert.deepEqual([F.photoTip(f,0),F.photoTip(f,2),F.photoTip(f,3)],[0,15,0])}
console.log('brew rules OK',good,[...seen].length)
