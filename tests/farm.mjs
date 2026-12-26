// قواعد مزرعة السلايم: زرع، سقي، حصاد، خلط، سقي الربع، التطوير، وبيانات خربانة. node tests/farm.mjs
import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
import * as P from '../factory/plant.mjs';import * as F from '../factory/rules.mjs';
const M=6e4,now=1.8e12,f=F.clean(null,now,5),fm=f.fm;
assert.deepEqual([fm.l,fm.p.length,P.openCrops(fm).map(c=>c.id).join()],[1,4,'berry,corn,melon']);
// ينزرع، وما يمشي الوقت لين ينسقي. السقية الثانية تقص ربع الوقت، وما فيه ثالثة.
assert(P.sow(fm,0,'corn',now));assert(!P.sow(fm,0,'corn',now),'القطعة مشغولة');assert(!P.sow(fm,1,'sun',now),'مقفلة');assert(!P.sow(fm,9,'corn',now));assert(!P.ripe(fm.p[0],now+99*M),'بدون ماي ما تكبر');assert(P.dry(fm.p[0],now));
assert(P.water(fm,0,now));assert(!P.dry(fm.p[0],now+M));assert(!P.water(fm,0,now+M));assert.equal(P.leftOf(fm.p[0],now),6*M);assert(P.dry(fm.p[0],now+3*M));assert(P.water(fm,0,now+3*M));assert.equal(P.leftOf(fm.p[0],now+3*M),1.5*M);assert(!P.water(fm,0,now+3.1*M));
assert.equal(P.pick(fm,0,now+4*M),0);assert.equal(P.pick(fm,0,now+5*M),2);assert.deepEqual([fm.p[0],fm.b.corn,fm.n],[null,2,1]);assert(P.ripe({c:'moon',t:now-1,w:1},now+1e12),'ما تموت');
// كل وصفة تنخلط بالضبط من ثمارها، وتنقص، وتنحسب يديدة مرة. والأغلى يدفع أكثر.
for(const r of P.RARE){assert(r.need.every(P.crop));const g=F.clean(null,now,5).fm;g.l=5;assert.equal(P.mixRare(g,r.id),null);for(const k of r.need)g.b[k]=(g.b[k]||0)+1;assert(P.canMix(g,r));assert.equal(P.mixRare(g,r.id).fresh,true);assert(Object.values(g.b).every(n=>n===0));for(const k of r.need)g.b[k]++;assert.equal(P.mixRare(g,r.id).fresh,false);assert.equal(F.shopPay(f,{rr:r.id})-F.shopPay(f,{}),r.b)}
assert(P.RARE.every((r,i,a)=>!i||r.b>=a[i-1].b));assert.equal(new Set(P.RARE.map(r=>r.need.slice().sort().join())).size,P.RARE.length);assert.equal(F.rareBonus,undefined);assert.equal(P.rareBonus({rr:'constructor'}),0);
// كل بذرة لها فايدة: تدخل بوصفة، ومع كل مستوى تنفتح بذرة يديدة أو وصفة.
for(const c of P.CROPS)assert(P.RARE.some(r=>r.need.includes(c.id)),c.id);for(let l=1;l<=5;l++)assert(P.CROPS.some(c=>c.l===l),'مستوى '+l);assert(P.RARE.filter(r=>P.reach({l:1},r)).length>=3);
// التطوير: قطع أكثر، والرشاش من الرابع يسقي بروحه، والخامس ثلاث ثمار.
for(let l=1;l<5;l++){assert(P.upCost(fm)>0);assert(P.grow(fm));assert.equal(fm.p.length,P.PLOTS[l+1])}assert.equal(P.upCost(fm),0);assert(!P.grow(fm));P.sow(fm,2,'moon',now);assert.deepEqual([fm.p[2].w,P.leftOf(fm.p[2],now)],[2,360*M]);assert.equal(P.zapCost(fm.p[2],now),180);fm.p[2].t=now;assert.equal(P.pick(fm,2,now),3);
// الربع: كل سقية نص ساعة وثمرة، لين ٥ باليوم، والرقم القديم ما ينحسب مرتين.
P.sow(fm,0,'star',now);const was=fm.p[0].t;let r=P.palWater(fm,2,now,5);assert.deepEqual([r.n,r.give,was-fm.p[0].t],[2,2,60*M]);assert.equal(P.palWater(fm,2,now,5).n,0);r=P.palWater(fm,9,now,5);assert.equal(r.give,3);assert.equal(P.palWater(fm,10,now,5).give,0);assert.equal(P.palWater(fm,11,now,6).give,1);assert.equal(P.palWater(fm,3,now,6).n,0);
// بيانات خربانة، وساعة الجهاز رجعت ورا.
for(const bad of [0,[],'x',{l:99,p:'x',b:[1],r:-4},{l:2,p:[{c:'moon',t:1,w:1},{c:'zz'},{c:'sun',t:'x',w:9},{c:'sun',t:now+9e9,w:1}],b:{berry:1e9,zz:4}}]){const v=P.farmSave(bad,now);assert.equal(v.p.length,P.PLOTS[v.l]);assert(v.p.every(p=>!p||P.crop(p.c).l<=v.l&&p.t<=now+P.crop(p.c).ms));assert(Object.entries(v.b).every(([k,n])=>P.crop(k)&&n<=99))}
assert.deepEqual(F.clean(JSON.parse(JSON.stringify(f)),now,5).fm,f.fm,'ينحفظ مثل ما هو');
// بطاقة الربع: أرقام بس، وترتيب البذور بالصفحة مطابق.
assert.deepEqual(P.seeFarm({l:2,p:[1,22,13,99,-1,'x']}),{l:2,p:[{c:'berry',g:.35},{c:'corn',g:1},{c:'melon',g:.7},null,null,null]});assert.equal(P.seeFarm({l:0}),null);assert.equal(P.seeFarm('x'),null);assert(F.seeCard({k:0,fm:{l:1,p:[]}}).fm);assert.equal(F.seeCard({k:0}),null);
const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');assert(html.includes("FARMC=["+P.CROPS.map(c=>`'${c.id}'`).join()+']'));for(const q of P.RARE)assert(new RegExp(`const RR=\\{[^}]*\\b${q.id}:1`).test(html),q.id);
const s=F.seeSlime({c:'#ff0000',t:'jelly',rr:'moon'});assert.equal(s.rr,'moon');assert.equal(F.seeSlime({c:'#ff0000',t:'jelly',rr:'<b>'}).rr,undefined);assert.equal(F.slim({c:'#ff0000',t:'jelly',rr:'moon'}).rr,'moon');
console.log('farm rules: sow, water, pick, 10 rare mixes, friends, growth, bad data OK');
