// Treasure rules, taken straight from index.html. Simulates seasons, eggs, orders and the merchant.
import fs from 'node:fs';import assert from 'node:assert/strict';
const page=fs.readFileSync(new URL('../index.html',import.meta.url),'utf8'),code=page.split('/* treasure-rules:start')[1].split('/* treasure-rules:end */')[0];
const TR=new Function('/*'+code+';return TR')();
const rngf=seed=>{let a=seed>>>0;return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}};
const shuffle=(a,r)=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const at=s=>Date.parse(s+'+03:00'),{MIN,HOUR}=TR;
// Kuwait calendar
assert(!TR.weekend(at('2026-12-24T23:59:59'))&&TR.weekend(at('2026-12-25T00:00:00'))&&TR.weekend(at('2026-12-26T23:59:59'))&&!TR.weekend(at('2026-12-27T00:00:00')));
for(let t=at('2026-12-01T05:00:00'),i=0;i<400;i++,t+=7*HOUR){
 for(const [k,end] of [['season','seasonEnd'],['slot','slotEnd'],['starSlot','starEnd']]){const e=TR[end](t);assert(e>t,k);assert.equal(TR[k](e-1),TR[k](t));assert.equal(TR[k](e),TR[k](t)+1)}
}
assert.equal(TR.seasonEnd(at('2026-12-22T10:00:00')),at('2027-01-17T00:00:00'));assert.equal(TR.theme(at('2026-12-20T00:00:00')),2);assert.equal(TR.theme(at('2026-12-19T23:59:59')),1);
// Odds shown to the player are the odds used, and they add up
const t0=at('2026-12-22T10:00:00');
for(const e of TR.eggs)assert.equal(e.odds.reduce((a,b)=>a+b),100);
for(const [k,e] of TR.eggs.entries()){
 const seen=[0,0,0,0],r=rngf(5+k),N=30000;
 for(let i=0;i<N;i++){const T=TR.clean({hat:1},0,t0);T.eg=[k];TR.nest(T,k,t0);seen[TR.hatch(T,0,t0+9*HOUR,r).r]++}
 seen.forEach((v,i)=>assert(Math.abs(v/N*100-e.odds[i])<1.2,k+' '+seen))
}
// Collection: no duplicates, 24 then 24 golden ones, guarantees reached in time
for(let seed=1;seed<60;seed++){
 const r=rngf(seed),T=TR.clean(null,0,t0);let dry=0,long=0;
 for(let i=0;i<48;i++){
  T.eg.push(0);assert(TR.nest(T,0,t0));assert.equal(TR.hatch(T,0,t0),null);
  const before=T.cr.slice(),h=TR.hatch(T,0,t0+HOUR,r);assert.equal(before[h.i],Math.min(...before));assert.equal(h.gold,i>=24);
  dry=h.r>1?0:dry+1;long=h.r===3?0:long+1;assert(dry<8||T.cr.filter((v,i)=>TR.beasts[i][1]>1&&v===Math.min(...before)).length===0);
 }
 T.eg.push(0);TR.nest(T,0,t0);assert(TR.hatch(T,0,t0+HOUR,r).full)
}
// First egg is quick, only three nests, activity shortens the wait, clock moved back never locks an egg
{const T=TR.clean(null,0,t0);T.eg=[0,1,2,0];assert(TR.nest(T,0,t0)&&TR.nest(T,1,t0)&&TR.nest(T,2,t0)&&!TR.nest(T,0,t0));assert.equal(T.in[0].at-t0,2*MIN);const w=T.in[1].at;assert(TR.act(T,'escape',t0).cut);assert.equal(T.in[1].at,w-4*MIN);TR.clean(T,0,t0-90*24*HOUR);assert(T.in.every(q=>q.at-(t0-90*24*HOUR)<=TR.eggs[q.k].ms))}
// Road: a child who plays a few days a week finishes it, unclaimed prizes survive the season change
{const T=TR.clean(null,0,t0);let p=0;for(let i=0;i<12;i++)for(const k of ['escape','escape','escape','mix','mix','sell','quest','quest'])p+=TR.act(T,k,at('2026-12-21T12:00:00')).p;console.log('12 play days outside weekends give',p,'points of',TR.STEP*TR.STEPS);
 T.pts=TR.STEP*7+5;T.got=2;TR.clean(T,0,TR.seasonEnd(t0)+1);assert.equal(T.late.length,5);assert.equal(T.pts,0);TR.clean(T,0,TR.seasonEnd(t0)+2);assert.equal(T.late.length,5)}
for(let th=0;th<4;th++){const r=TR.road(th);assert.equal(r.length,30);assert.deepEqual(r.filter(x=>x.k).map(x=>x.k),TR.wear[th])}
// Weekend: double points and one golden egg
{const T=TR.clean(null,0,t0),f=at('2026-12-25T12:00:00');const got=['mix','escape','mix','mix'].map(k=>TR.act(T,k,f));assert.deepEqual(got.map(g=>g.p),[16,24,16,16]);assert.deepEqual(got.map(g=>g.egg),[-1,-1,2,-1]);assert.equal(TR.act(T,'mix',f+24*HOUR).egg,-1)}
// Orders: every five stages, never blocked or lost, old saves get one
{const T=TR.clean(null,0,t0);assert.deepEqual([0,4,5,9,10,25].map(n=>TR.orders(T,n)),[0,0,1,1,2,5]);T.od=1;assert.equal(TR.orders(T,10),1);for(const done of [50,137,200])assert.equal(TR.orders(TR.clean(null,done,t0),done),1);assert.equal(TR.order(TR.clean(null,0,t0)).t,'classic')}
// Merchant: same visit gives the same goods, skips what the player owns, everything returns
{const rare=[...'abcdefghij'],plain=[...'vwxyz'],own=new Set(['c','x']),seen=new Set();for(let s=0;s<30;s++){const a=TR.offers(s,rare,plain,k=>own.has(k),rngf,shuffle),b=TR.offers(s,rare,plain,k=>own.has(k),rngf,shuffle);assert.deepEqual(a,b);assert(!own.has(a.rare)&&!own.has(a.plain));seen.add(a.rare)}assert.equal(seen.size,9);assert.equal(TR.offers(4,rare,plain,()=>true,rngf,shuffle).rare,null)}
// Solo games: daily limits hold, level games pay once per level
{const T=TR.clean(null,0,t0);let c=0,p=0;for(let i=0;i<60;i++){const a=TR.arcade(T,'stack',{score:40+i,stars:3},t0);c+=a.c;p+=a.p}assert(c<=90);assert(p<=60+20,p);assert.equal(TR.arcade(T,'stack',{score:0,stars:0},t0).p,0);
 const U=TR.clean(null,0,t0);assert(TR.arcade(U,'sort',{level:1,score:1,stars:2},t0).c>0);assert.equal(TR.arcade(U,'sort',{level:1,score:1,stars:3},t0).c,0);assert.equal(U.arc.sort.st,'3');const id=TR.daily(t0),lv=TR.levels.includes(id);
 const V=TR.clean(null,0,t0);assert(TR.arcade(V,id,{level:1,score:999,stars:2},t0).bonus);assert(!TR.arcade(V,id,{level:2,score:999,stars:2},t0).bonus)}
// Jumping challenge: stages open in any order, first finish pays more, replays stay under the same daily limit
// خريطة المراحل: نجومها بروحها، والرقم القديم يبقى، والصندوق مرة وحدة بالترتيب.
{const T=TR.clean(null,0,t0),go=(l,n)=>TR.arcade(T,'run',{level:l,score:50,stars:n,stage:true},t0);TR.arcade(T,'run',{score:640,stars:2},t0);assert.equal(go(2,3).c,0);assert.equal(T.arc.run.ls,'');assert.equal(go(1,0).c,0);assert.equal(go(1,2).c,16);assert.equal(go(1,1).c,0);assert.equal(T.arc.run.ls,'2');assert(go(1,3).best);assert.equal(T.arc.run.ls,'3');assert.equal(T.arc.run.b,640);assert.equal(TR.chest(T,'run'),null);for(let l=2;l<=30;l++)go(l,1);go(31,3);assert.equal(T.arc.run.ls.length,30);assert.equal(T.ad.c,90);
 const G={c:0,g:0,e:0};let p,n=0;while(p=TR.chest(T,'run')){n++;for(const k in p)G[k]+=k==='e'?1:p[k]}assert.equal(n,6);assert.deepEqual(G,{c:175,g:4,e:1});assert.equal(TR.chest(T,'run'),null);assert.equal(TR.starsOf({ls:'33x'},'run'),'');assert.equal(TR.starsOf({st:'3'.repeat(90)},'sort').length,80);assert.equal(TR.chest(T,'merge'),null);
 T.arc.sort={st:'2'.repeat(12)};assert(TR.chest(T,'sort')&&TR.chest(T,'sort'));assert.equal(TR.chest(T,'sort'),null)}
{const T=TR.clean(null,0,t0),go=(level,stars)=>TR.arcade(T,'obby',{level,score:stars,stars},t0);assert.equal(go(3,2).c,16);assert.equal(T.arc.obby.st,'002');assert.equal(go(1,1).c,12);assert.equal(go(1,3).c,6);assert.equal(go(1,2).c,4);assert.equal(T.arc.obby.st,'302');assert.equal(T.arc.obby.b,5);
 let c=38;for(let i=0;i<40;i++)c+=go(2,3).c;assert.equal(c,90);T.arc.obby.st='9x';go(2,1);assert.equal(T.arc.obby.st,'01');assert(!TR.games.includes('obby'))}
// Companion sizes: each step takes longer, and an edited save never gives a size that does not exist
{assert.deepEqual([0,5,6,18,39,40,80,999].map(TR.sizeOf),[0,0,1,2,2,3,4,4]);const T=TR.clean({gx:{0:7,3:'x',28:5000,29:4,'-1':9,a:2}},0,t0);assert.deepEqual(T.gx,{0:7,28:999});assert.equal(TR.clean({gx:7},0,t0).gx&&Object.keys(TR.clean({gx:7},0,t0).gx).length,0)}
// Damaged or edited saves never break the page
for(const bad of [null,[],'x',{eg:'q',in:[{}],cr:[9,-1],bud:99,pu:5,arc:[],sn:'a',late:3},{in:[{k:1,at:1e99}]}])TR.clean(bad,12,t0);
console.log('calendar, odds, collection, road, weekend, orders, merchant, solo limits OK')
