// قواعد مطعم السلايم: node tests/kitchen.mjs
import assert from 'node:assert/strict';
import * as K from '../play/kitchen.mjs';
const seeded=s=>()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
// كل طلب ينلعب من الأزرار المفتوحة بس، وما يزيد عن اللي يبين بالصورة.
for(let s=0;s<4000;s++){
 const r=seeded(s),food=K.FOODS[s%4],size=s%3,happy=[0,5,15,30,1e6][s%5],q=K.recipe(r,food,size,happy),open=K.openAt(food,happy);
 assert(q.steps.every(k=>open.includes(k)),food+q.steps);assert(q.steps.length<=9);if(food==='burger'){assert.equal(q.steps.length,3+size);assert.equal(q.steps.at(-1),'top');q.steps.forEach((k,i)=>assert(!i||k!==q.steps[i-1]))}
 if(food==='juice')assert(q.line>=.5&&q.line<=.8);
 const d=new K.Dish(q);let n=0;while(d.phase==='build'){assert(d.next.length);assert.equal(d.add(d.next.at(-1)),'ok');assert(++n<12)}
 if(food==='pizza'){assert.equal(d.phase,'raw');assert.equal(d.bake(),'in');while(d.t/K.BAKE<.65)d.step(.03);assert.equal(d.bake(),'out')}
 if(food==='juice'){assert.equal(d.phase,'pour');d.pour(true);while(d.fill<q.line-.01)d.step(.02);assert.equal(d.pour(false),'done')}
 assert.equal(d.phase,'ready');assert(d.perfect);assert.equal(d.done,1)
}
{// الغلط ما ينحط، والفرن يطلع بروحه، والعصير ما يطوف.
 const r=seeded(3),d=new K.Dish({food:'burger',steps:['beef','cheese','top']});assert.equal(d.add('cheese'),'no');assert.equal(d.got.length,0);assert(!d.perfect);for(const k of['beef','cheese','top'])assert.equal(d.add(k),'ok');assert.equal(d.add('beef'),'');
 const p=new K.Dish({food:'pizza',steps:['red','melt','corn','olive']});assert.equal(p.add('corn'),'no');p.add('red');p.add('melt');assert.deepEqual(p.next,['corn','olive']);p.add('olive');p.add('corn');p.bake();assert.equal(p.bake(),'');let o='';for(let i=0;i<200&&!o;i++)o=p.step(.034);assert.equal(o,'out');assert.equal(p.phase,'ready');assert(!p.good);
 const j=new K.Dish({food:'juice',steps:['kiwi'],line:.5});j.add('kiwi');j.pour(true);j.step(.3);assert.equal(j.pour(false),'off');assert.equal(j.phase,'pour');j.pour(true);let q='';for(let i=0;i<200&&!q;i++)q=j.step(.034);assert.equal(q,'done');assert(!j.good&&j.fill<=.97)}
// دوام كامل: السريع ثلاث نجوم، والبطيء نجمة وحدة، والكل يخلص.
for(let lv=0;lv<5;lv++)for(let s=0;s<60;s++)for(const slow of[.5,14]){
 const g=new K.Shift(seeded(s*7+lv),{lv,size:s%3,happy:50});assert.equal(g.line.length,K.guests(lv));assert.equal(new Set(g.line.map(x=>x.rec.food)).size,Math.min(4,lv+1));assert.equal(g.line[0].rec.food,K.foodsAt(lv).at(-1));let i=0;
 while(!g.over){for(let t=0;t<slow;t+=.03)g.step(.03);const d=g.dish;if(g.gap)continue;if(d.phase==='build')assert.equal(g.add(d.next[0]),'ok');else if(d.phase==='raw')d.bake();else if(d.phase==='bake'){if(d.t/K.BAKE>.55)d.bake()}else if(d.phase==='pour'){d.pour(true);while(d.phase==='pour'&&d.fill<d.rec.line)g.step(.02);d.pour(false)}else assert(g.serve());assert(++i<900)}
 assert.equal(g.served,g.line.length);assert.equal(g.stars,slow<1?3:1);assert(g.score>0);assert.equal(g.line.filter(x=>x.vip).length,lv>1?1:0)
}
// مع الربع: كل طباخ له مقدّم، والأدوار تتبدل، وأربع طاولات لكل مقدّم.
for(const n of[1,2,3,4]){const ids=[0,1,2,3].slice(0,n),did={};for(let t=0;t<K.turns(n);t++){const R=K.roles(ids,t);assert.equal(R.cooks.length+R.servers.length,n);for(const c of R.cooks){assert.equal(K.tablesOf(R,c),n<2?1:4/K.lanesOf(R,R.by[c]).length);(did[c]??=new Set).add('c')}for(const s of R.servers){assert(K.lanesOf(R,s).length);(did[s]??=new Set).add('s')}}if(n>1)for(const i of ids)assert.equal(did[i].size,2,n+' '+i)}
{const a=K.orders(seeded(9)),b=K.orders(seeded(9));b(12);for(let k=0;k<30;k++){assert.equal(K.keyOf(a(k).rec),K.keyOf(b(k).rec));for(let j=Math.max(0,k-3);j<k;j++)assert.notEqual(K.keyOf(a(k).rec),K.keyOf(a(j).rec))}}
assert.deepEqual(K.clean({s:'x',l:99,d:-4}),{s:0,l:4,d:0});assert.deepEqual(K.clean(null),{s:0,l:0,d:0});assert.deepEqual(K.fresh(0,3,12),['egg','sauce']);assert.deepEqual(K.fresh(0,13,15),[]);assert.deepEqual(K.fresh(1,13,15),['mush']);
for(const p of K.PLACES)assert(p.cost>=0&&p.jar>0);console.log('Kitchen rules OK');
