// قواعد مدينة الملاهي: كل دايرة توصل، وكل لعبة تخلص بروحها، والتذاكر والهدايا صح. node tests/fair.mjs
import assert from 'node:assert/strict';
import {RIDES,SHOP,SPOTS,SPAWN,EDGE,SOUTH,PADR,STAND,GATE,TREES,push,make,Fair,TOYS,FIRST,CARD,pay,count,clean,bank,buy,at,cabin,horseAt,WHEEL} from '../play/fair.mjs';
import {MOVES,TIMED,NEWER} from '../plaza/games.mjs';
const rng=s=>()=>{s=(s+0x6D2B79F5)|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296},d=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const trip={time:22,stars:[{at:4},{at:8},{at:12},{at:16}]};
/* المكان: كل الدواير فاضية وبعيدة عن بعض، ونص الألعاب يمين ونصها يسار، وكلها توصل من البوابة */
assert.equal(RIDES.length,9);assert.equal(SPOTS.at(-1),SHOP);assert.equal(new Set(SPOTS.map(r=>r.e)).size,10,'كل لعبة لها صورة');
SPOTS.forEach((r,i)=>{assert(d(push({...r.pad}),r.pad)<.01,'دايرة بنص مبنى '+r.id);SPOTS.forEach((o,j)=>assert(i===j||d(r.pad,o.pad)>PADR*2+2,`دايرتين قراب ${r.id} ${o.id}`))});
{const side=s=>SPOTS.filter(r=>Math.sign(r.pad.x)===s).length;assert(side(1)>=4&&side(-1)>=4,'يمين ويسار')}
{const C=.4,ok=new Map,free=(x,z)=>{const k=x+','+z;if(!ok.has(k)){const q={x:x*C,z:z*C};ok.set(k,d(push({...q}),q)<.01)}return ok.get(k)},was=new Set,q=[[Math.round(SPAWN.x/C),Math.round(SPAWN.z/C)]];was.add(q[0].join());
 for(let i=0;i<q.length;i++){const [x,z]=q[i];for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){const k=[x+a,z+b];if(!was.has(k.join())&&Math.hypot(...k)*C<EDGE+2&&free(...k)){was.add(k.join());q.push(k)}}}
 for(const r of SPOTS)assert(was.has([Math.round(r.pad.x/C),Math.round(r.pad.z/C)].join()),'ما توصل '+r.id);assert(!q.some(([x,z])=>Math.hypot(x,z)*C>EDGE+.5||z*C>SOUTH+.5),'يطلع من الجزيرة')}
for(const t of TREES)for(const r of SPOTS)assert(d(t,r.pad)>3,'شجرة على دايرة');assert(GATE.z<SPAWN.z,'يبدي قدام البوابة');
/* يدخل: يوقف بالدايرة شوي، وإذا طلع ما يرجع يدخل بالغلط */
{const g=new Fair({rand:rng(1),trip:()=>trip}),go=[];const emit=(k,i)=>{if(k==='go'){go.push(i);g.enter(i)}};Object.assign(g.p,at('duck')>=0?SPOTS[at('duck')].pad:{});for(let t=0;t<STAND*.7;t+=1/60)g.step(1/60,{x:0,z:0},emit);assert.equal(go.length,0,'يدخل بسرعة وايد');for(let t=0;t<STAND;t+=1/60)g.step(1/60,{x:0,z:0},emit);assert.deepEqual(go,[at('duck')]);assert.equal(g.ride.id,'duck');g.leave();assert.equal(g.ride,null);assert(d(g.p,SPOTS[at('duck')].pad)<PADR+1);for(let t=0;t<3;t+=1/60)g.step(1/60,{x:0,z:0},emit);assert.equal(go.length,1,'رجع دخل بروحه');
 // يمر على الدايرة وهو يمشي: ما يدخل.
 Object.assign(g.p,{x:4.3,z:21,v:0});for(let t=0;t<1.2;t+=1/60)g.step(1/60,{x:0,z:-1},emit);assert.equal(go.length,1,'دخل وهو يمشي')}
/* كل لعبة تخلص، واللي ما يسوي شي ياخذ نجمة، واللي يلعب زين ثلاث */
for(const r of RIDES)for(const mode of ['idle','good'])for(const seed of [5,6,7]){
 const g=make(r.id,{rand:rng(seed),clock:seed*3,trip}),emit=()=>{};let t=0;
 while(!g.over&&t<120){t+=1/60;const inp={x:0,z:0};
  if(mode==='good'){if(g.id==='bump'){let b=null,m=99;for(const c of g.cars){const q=d(c,g.me)+(c.cd>0?5:0);if(q<m){m=q;b=c}}const l=d(b,g.me)||1;inp.x=(b.x-g.me.x)/l;inp.z=(b.z-g.me.z)/l}
   else{const q=g.id==='horse'&&g.next(),tick=Math.floor(t*2)!==Math.floor((t-1/60)*2);if(g.id==='horse'?q&&q.w<.15:g.id==='ship'?g.hot&&g.high>.9:g.id==='drop'?g.phase==='top'||g.phase==='fall'&&g.hands<0:g.id==='train'?g.hot:g.id==='bell'?Math.abs(g.needle)<.12:tick)g.act(emit)}}
  g.step(1/60,inp,emit)}
 assert(g.over&&t<=75,`${r.id} ${mode} ما تخلص ${t}`);assert(t>=6,`${r.id} قصيرة ${t}`);if(mode==='good')assert.equal(g.stars,3,`${r.id} بذرة ${seed} نجوم ${g.stars} (${g.got}/${g.all})`);else assert(g.stars>=1&&g.stars<3,`${r.id} بدون لعب ${g.stars}`);assert(g.got<200,r.id+' '+g.got)}
// أقرب كابينة وأقرب حصان يركبه، مو واحد بعيد.
for(let c=0;c<40;c+=1.7){const w=make('wheel',{clock:c,rand:rng(1)});assert(Math.abs(Math.sin(cabin(w.cab,c)/2))<Math.sin(Math.PI/WHEEL.n)+.01);const h=make('horse',{clock:c,rand:rng(1)});assert(Math.sin(horseAt(h.seat,c))>.8,'الحصان بعيد عن الدرج')}
/* اللي ينرسل للربع: أرقام صغيرة، وتنقرا صح، والخربوطة ترد فاضي */
assert.equal(MOVES.fair,8);assert.equal(NEWER.fair,'far');assert(TIMED.fair>=120);
for(const r of [null,...RIDES]){const g=new Fair({rand:rng(2),trip:()=>trip});if(r){g.enter(RIDES.indexOf(r));for(let i=0;i<200;i++)g.step(1/60,{x:.4,z:-.3},()=>{})}else Object.assign(g.p,{x:-12.34,z:20.5,a:-2.2,v:7});const w=g.pack(3),q=Fair.read(w);assert(w.length<=8&&w.every(n=>Number.isInteger(n)&&Math.abs(n)<1e5),(r?.id||'مشي')+w);assert.equal(q.on,r?RIDES.indexOf(r):-1);assert.equal(q.toy,3);if(!r){assert(Math.abs(q.x+12.34)<.02&&Math.abs(q.z-20.5)<.02&&Math.abs(q.a+2.2)<.01)}}
for(const bad of [null,[],[1,2,3],Array(8).fill('x'),[99,0,0,0,0,0,0,0],[-1,0,0,0,0,0,0,0],Array(8).fill(.5)])assert.equal(Fair.read(bad),null);{const q=Fair.read([0,9e4,-9e4,9e4,9e4,0,0,99]);assert(Math.abs(q.x)<=EDGE&&q.v<=12&&q.toy<=TOYS.length)}
/* التذاكر: أول مرة باليوم زيادة، وخمس ألعاب هدية مرة باليوم، وكل الألعاب هدية مرة وحدة */
{let D=clean(null,100);assert.deepEqual(D,{tk:0,toy:0,on:0,sm:0,dm:0,dd:100,dg:0,full:0});let w=bank(D,0,1);assert.equal(w.first,true);assert.equal(w.n,pay(0,1,true));assert.equal(D.tk,w.n);w=bank(D,0,3);assert.equal(w.first,false);assert.equal(pay(0,3,true)-pay(0,3,false),FIRST);
 const cards=[];for(let i=1;i<9;i++){w=bank(D,i,2);cards.push([w.card,w.full])}assert.equal(cards.findIndex(c=>c[0]),CARD-2);assert.equal(cards.filter(c=>c[0]).length,1);assert.equal(cards.findIndex(c=>c[1]),7);assert.equal(bank(D,3,3).full,false);
 D=clean(D,101);assert.equal(count(D.dm),0);assert.equal(count(D.sm),9);let n=0;for(let i=0;i<9;i++){w=bank(D,i,3);assert.equal(w.full,false);n+=w.card}assert.equal(n,1,'هدية يوم ثاني');D=clean(D,101);for(let i=0;i<5;i++)assert.equal(bank(D,i,1).card,false);
 for(let s=1;s<4;s++)RIDES.forEach((_,i)=>assert(pay(i,s,false)>pay(i,s-1,false)))}
/* المحل: ما يشتري بدون تذاكر ولا مرتين، والأرخص أول، والرف كامل هدية وحدة */
{const D=clean({tk:5},1);assert.equal(buy(D,0),null);D.tk=TOYS[0].p;assert.deepEqual(buy(D,0),{full:false});assert.equal(D.tk,0);assert.equal(D.on,1);D.tk=999;assert.equal(buy(D,0),null);let f=0;for(let k=1;k<12;k++)f+=buy(D,k).full;assert.equal(f,1);assert.equal(D.tk,999-TOYS.slice(1).reduce((s,t)=>s+t.p,0));assert.equal(buy(D,3),null);TOYS.forEach((t,i)=>assert(!i||t.p>TOYS[i-1].p));assert(TOYS[0].p<=pay(at('duck'),1,true)+pay(at('cans'),1,true),'أول لعبة تنشرى بعد لعبتين')}
assert.deepEqual(clean({tk:-4,toy:'x',on:7,sm:1e9,full:9},5),{tk:0,toy:0,on:0,sm:65535,dm:0,dd:5,dg:0,full:3});
console.log('Theme park rules: all 10 stops reachable left and right, 9 rides end and score, tickets, gifts, shop, room numbers OK')
