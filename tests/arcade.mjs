// Rules of the solo challenge games, played by simple bots. No browser needed.
import assert from 'node:assert/strict';
import {Blocks,Merge,Runner,Stack,SHAPES,STARS,seeded,starsFor,makeSort,solveSort,pour,solvedSort,CAP,makeIce,routeIce,slide,sum,Boss,Car,HOMES,LOOPS,TOWN,traffic} from '../play/arcade.mjs';import {TIMED,GIANT} from '../plaza/games.mjs';
const mid=a=>a.sort((x,y)=>x-y)[Math.floor(a.length/2)],report=(n,a)=>console.log(n,'low',Math.min(...a),'middle',mid(a),'high',Math.max(...a),'stars',STARS[n].join('/'));

// Blocks: a random player and one that prefers completed lines. Every new hand must be playable.
function blocks(seed,smart){
 const r=seeded(seed),g=new Blocks(r);let n=0;
 while(!g.over&&n++<(smart?900:4000)){
  if(g.tray.every(Boolean))assert(g.tray.some(t=>g.any(t.s)));
  let best=null;
  g.tray.forEach((t,i)=>{if(!t)return;for(let y=0;y<8;y++)for(let x=0;x<8;x++){if(!g.fits(t.s,x,y))continue;
   let v=r();
   if(smart){
    const b=g.g.slice();for(const [a,c] of t.s)b[(y+c)*8+x+a]=1;
    for(let k=0;k<8;k++){let row=0,col=0;for(let j=0;j<8;j++){row+=!!b[k*8+j];col+=!!b[j*8+k]}if(row===8)v+=40;if(col===8)v+=40;v+=(row*row+col*col)*.02}
   }
   if(!best||v>best.v)best={v,i,x,y}}});
  const before=g.score;assert(g.place(best.i,best.x,best.y));assert(g.score>before)
 }
 return g.score
}
assert.equal(new Set(SHAPES.map(String)).size,SHAPES.length);
{const g=new Blocks(seeded(3));g.g.fill(0);for(let x=0;x<7;x++)g.g[x]=1;g.tray=[{s:[[0,0]],c:2},null,null];const r=g.place(0,7,0);assert.equal(r.lines,1);assert(r.clean);assert(!g.g.some(Boolean));assert.equal(g.place(0,20,0),null)}
report('blocks',Array.from({length:40},(_,i)=>blocks(i+1,false)));
report('blocks',Array.from({length:10},(_,i)=>blocks(i+90,true)));

// Merge: bodies stay in the box, never become NaN, and the round ends.
function merge(seed,smart){
 const r=seeded(seed),g=new Merge(r);let t=0;
 while(!g.over&&t<420){
  if(g.wait<=0){const twin=smart&&g.b.filter(q=>q.k===g.hold).sort((a,b)=>a.y-b.y)[0];g.drop(twin?twin.x:16+r()*328)}
  g.step(1/60);t+=1/60;
  for(const q of g.b)assert(Number.isFinite(q.x)&&q.x>=15.9&&q.x<=344.1&&q.y<=526.1)
 }
 return g.score
}
report('merge',Array.from({length:8},(_,i)=>merge(i+5,false)));
report('merge',Array.from({length:8},(_,i)=>merge(i+50,true)));

// Runner: a player who jumps in time is not forced to lose; one who never jumps loses quickly.
function run(seed,skill){
 const r=seeded(seed),g=new Runner(r);let t=0;
 while(!g.over&&t<150){
  if(skill&&g.jumps===0&&r()>1-skill){
   const q=g.items.find(q=>!q.off&&['puddle','box','tall','bee'].includes(q.t)&&q.x+q.w>g.x-12);
   if(q&&q.t!=='bee'&&q.x-g.x<g.speed*.2+8)g.jump()
  }
  g.step(1/60);t+=1/60
 }
 return {score:g.score,t,hearts:g.hearts}
}
const lazy=Array.from({length:10},(_,i)=>run(i+1,0)),good=Array.from({length:30},(_,i)=>run(i+1,1));
assert(lazy.every(x=>x.t<25));report('run',lazy.map(x=>x.score));report('run',good.map(x=>x.score));
assert(good.filter(x=>x.t>60).length>=24,'obstacles must be avoidable '+good.filter(x=>x.t>60).length);

// Tower: exact timing keeps growing, a miss ends it.
{const g=new Stack();for(let i=0;i<40;i++){g.m.x=g.layers.at(-1).x+(i%4===3?9:0);assert(!g.drop().miss)}assert.equal(g.layers.length,41);assert(starsFor('stack',g.score)===3);g.m.x=g.layers.at(-1).x+400;assert(g.drop().miss&&g.over);assert.equal(g.drop(),null)}

// Sorting levels: right amounts, solvable, and replaying the found solution finishes the level.
const began=Date.now();
for(let level=1;level<=80;level++){
 const {tubes,n,par}=makeSort(level),count={};for(const c of tubes.flat())count[c]=(count[c]||0)+1;
 assert.equal(Object.keys(count).length,n);assert(Object.values(count).every(v=>v===CAP));
 const way=solveSort(tubes);assert.equal(way.length,par);for(const [i,j] of way)assert(pour(tubes,i,j)>0);assert(solvedSort(tubes))
}
console.log('80 sorting levels solvable in',Date.now()-began,'ms');

// Ice levels: solvable, and the shown minimum is really a solution of that length.
const cold=Date.now(),pars=[];
for(let level=1;level<=60;level++){
 const m=makeIce(level),way=routeIce(m);assert(m&&way&&way.length===m.par,'ice '+level);
 let x=m.start[0],y=m.start[1],won=false;for(const d of way){const r=slide(m,x,y,d);x=r.x;y=r.y;won=r.won}
 assert(won);pars.push(m.par)
}
assert(pars[0]<=3&&pars[59]>=9);console.log('60 ice levels solvable in',Date.now()-cold,'ms, shortest answers',pars.join(' '));

// Sums: one right answer among four different non-negative choices.
for(const band of [0,1,2])for(let i=0;i<4000;i++){
 const q=sum(band,seeded(i*3+band)),v={'+':q.a+q.b,'−':q.a-q.b,'×':q.a*q.b,'÷':q.a/q.b}[q.op];
 assert.equal(v,q.v);assert.equal(new Set(q.choices).size,4);assert(q.choices.includes(v)&&q.choices.every(n=>Number.isInteger(n)&&n>=0));if(!band)assert(v<=20)
}
console.log('12000 sums OK')
// «اغلبوا العملاق»: لاعب واقف، وطفل يتأخر شوي، ولاعب شاطر. الصحة لازم تكون تنغلب بوقتها.
{
 const play=(seed,kind,W=360,H=520,who=0)=>{
  const r=seeded(seed),g=new Boss(seeded(seed+500),W,H,who);let past=[],at=0,hurt=0;
  for(let t=0;t<TIMED.boss;t+=1/60){
   past.push(g.gx+(kind==='good'?g.wx:0));const lag=kind==='good'?6:26;
   if(kind!=='still'){
    let x=past[Math.max(0,past.length-1-lag)];
    const near=g.goo.find(q=>q.t<1.15&&q.t>(kind==='good'?.15:.4)&&Math.abs(q.x-x)<44&&(kind==='good'||Math.floor(q.x)%3));if(near)x=near.x+(near.x>x&&near.x>60||near.x>W-60?-50:50);
    const a=g.act;if(a?.at&&a.t<a.at&&a.t>(kind==='good'?.15:.6))x=a.k==='half'?W*(a.side?.25:.75):a.x;
    if(kind==='good'&&g.gift&&g.gift.y>g.floor-170&&!g.goo.length)x=g.gift.x;
    if(Math.abs(x-g.to)>(kind==='good'?3:16))g.aim(x+(kind==='kid'?(r()-.5)*34:0))
   }
   g.rage=g.score>GIANT*.65;const was=g.score;g.step(1/60,k=>{if(k==='hurt')hurt++});
   assert(g.score>=was);assert(g.px>=20&&g.px<=W-20&&Number.isFinite(g.gx)&&g.gx>40&&g.gx<W-40);if(!at&&g.score>=GIANT)at=t
  }
  assert(g.shots.length<40&&g.goo.length<9);return{score:g.score,at,hurt}
 };
 const say=(n,l)=>{const s=l.map(q=>q.score).sort((a,b)=>a-b),w=l.filter(q=>q.at);console.log('giant',n,'low',s[0],'middle',s[s.length>>1],'high',s.at(-1),'beat',w.length+'/'+l.length,'in',Math.round(w.reduce((n,q)=>n+q.at,0)/Math.max(1,w.length))+'s','hurt',(l.reduce((n,q)=>n+q.hurt,0)/l.length).toFixed(1));return w.length/l.length};
 const many=(k,...z)=>Array.from({length:40},(_,i)=>play(i+1,k,...z));
 const still=say('still',many('still')),kid=say('kid',many('kid')),good=say('good',many('good')),kidW=say('kid wide',many('kid',640,372)),goodW=say('good wide',many('good',640,372));
 // كل عملاق وحركته، بالتلفون الطويل بعد: الطفل يغلبه، والشاطر ما ينضرب إلا نادر.
 for(let who=1;who<5;who++){const k=say('kid '+who,many('kid',360,520,who)),t=say('kid tall '+who,many('kid',360,700,who)),w=say('kid wide '+who,many('kid',640,372,who)),b=many('good',360,520,who);assert(k>.85&&t>.85&&w>.75,'عملاق '+who);assert(b.every(q=>q.at),'الشاطر يغلب '+who);assert(b.reduce((n,q)=>n+q.hurt,0)/b.length<4,'التنبيه يكفي '+who)}
 assert(say('kid tall 0',many('kid',360,700))>.85);
 assert(still<.5,'الوقوف ما يكفي');assert(kid>.85&&kidW>.8,'الطفل يغلبه أغلب المرات');assert(good===1&&goodW===1)
}

// سيارة التوصيل: كل بيت ينوصل له، والرصيف ما يعلّق السيارة، ونفس الرقم يعطي نفس الطلبات، والنجوم على قد لعب الأطفال.
{
 const drive=(seed,miss,lag,secs=TIMED.car)=>{
  const g=new Car(seeded(seed)),n=seeded(seed+99),L=TOWN.N*TOWN.P+TOWN.R,way=[];let next=0,stuck=0,far=0;
  while(g.t<secs){
   if(g.t>=next){next=g.t+lag;const w=g.route();let q=w[1],x=q[0]-g.x,y=q[1]-g.y;if(Math.hypot(x,y)<14&&w[2]){x=w[2][0]-g.x;y=w[2][1]-g.y}const a=Math.atan2(y,x)+(n()-.5)*miss;g.aim(Math.cos(a),Math.sin(a))}
   const x=g.x,y=g.y;g.step(1/60,(k,q)=>{if(k==='give')way.push(q.goal.join())});
   assert(Number.isFinite(g.x+g.y)&&g.x>=-TOWN.R&&g.y>=-TOWN.R&&g.x<=L&&g.y<=L,'السيارة داخل المدينة');
   const i=Math.floor(g.x/TOWN.P),j=Math.floor(g.y/TOWN.P),lx=g.x-i*TOWN.P,ly=g.y-j*TOWN.P;assert(!(i>=0&&j>=0&&i<TOWN.N&&j<TOWN.N&&lx>TOWN.R&&lx<TOWN.P-TOWN.R&&ly>TOWN.R&&ly<TOWN.P-TOWN.R),'السيارة ما تدخل الرصيف');
   stuck=Math.hypot(g.x-x,g.y-y)<.05&&!g.spin?stuck+1/60:0;far=Math.max(far,stuck)
  }
  return{score:g.score,n:g.n,way,far}
 };
 const many=(...z)=>Array.from({length:40},(_,i)=>drive(i+1,...z)),sure=many(0,.05),kid=many(1.4,.5),small=many(2.6,.8);
 report('car',sure.map(x=>x.score));report('car',kid.map(x=>x.score));report('car',small.map(x=>x.score));
 assert(sure.every(x=>x.n>=14&&x.far<1.5),'الطريق المرسوم يوصل دايم');assert(small.filter(x=>starsFor('car',x.score)>0).length>=36,'الصغير يطلع بنجمة');assert(kid.filter(x=>starsFor('car',x.score)>1).length>=36);assert(sure.every(x=>starsFor('car',x.score)===3));
 const seen=new Set(Array.from({length:12},(_,i)=>drive(i+500,0,.05,200)).flatMap(x=>x.way));assert.equal(seen.size,HOMES.length,'كل البيوت تطلب');
 const a=drive(7,0,.05).way,c=drive(7,1.4,.5).way,m=Math.min(a.length,c.length);assert.deepEqual(a.slice(0,m),c.slice(0,m),'نفس الطلبات عند كل المتسابقين');
 for(let i=0;i<300;i++){const g=new Car(seeded(i+1));for(let k=0;k<50;k++)g.step(1/60);assert(!g.spin&&Math.hypot(g.x-550,g.y-660)<2,'البداية نظيفة '+i)}
 for(const l of LOOPS)for(let t=0;t<30;t+=.05){const p=traffic(l,t),q=traffic(l,t+.05);assert(Math.hypot(p.x-q.x,p.y-q.y)<5)}
}
// صيد البحر: ضغط عشوائي، وطفل يضغط على السمكة نفسها ومتأخر، وشاطر. الألبوم ما يخلص بجولة، والعمق ما يفرق بين الشاشات.
{
 const {Sea,FISH,PEARLS}=await import('../play/sea.mjs');
 const fish=(seed,kind,W=360,H=600)=>{const r=seeded(seed),g=new Sea(seeded(seed+99),W,H),lag={kid:.8,good:.3,mad:.1}[kind],err={kid:26,good:8,mad:0}[kind];let wait=1;
  while(!g.over){g.step(1/60);assert(g.t<90);if((wait-=1/60)>0||g.net.s!=='idle')continue;wait=lag*(.7+r()*.6);if(kind==='mad'){g.cast(r()*W,g.top+r()*(g.floor-g.top));continue}
   const c=[...g.fish.filter(f=>f.x>14&&f.x<W-14).map(f=>{const T=kind==='good'?Math.abs(f.x-g.bx)/620+(f.y-g.top)/470/g.q:0;return{x:f.x+f.d*f.v*T,y:f.y,v:kind==='good'?f.f.p:r()*20}}),...g.shells.filter(s=>Sea.open(s)&&s.t%8<7).map(s=>({x:s.x,y:g.floor,v:24}))].filter(q=>kind==='kid'||!g.jelly.some(j=>Math.hypot(j.x-q.x,j.y-q.y)<60)).sort((a,b)=>b.v-a.v);
   if(c[0])g.cast(c[0].x+(r()-.5)*2*err,c[0].y+(r()-.5)*2*err)}
  return g};
 const row=(n,...a)=>{const q=Array.from({length:40},(_,i)=>fish(i*7+1,...a)),s=q.map(g=>g.score);report('sea',s);const m=mid(s);console.log(' sea',n,'pearls',(q.reduce((k,g)=>k+g.pearls,0)/40).toFixed(1),'kinds',(q.reduce((k,g)=>k+g.got.filter(Boolean).length,0)/40).toFixed(1));return{m,q}};
 const mad=row('mad','mad'),kid=row('kid','kid'),tall=row('tall','kid',360,720),wide=row('wide','kid',640,372),good=row('good','good');
 assert(starsFor('sea',mad.m)<2&&starsFor('sea',kid.m)>=2&&good.m>kid.m);assert(tall.m>kid.m*.75&&wide.m<kid.m*1.45,'الشاشات متقاربة '+[tall.m,kid.m,wide.m]);
 const rounds=[];for(let u=0;u<20;u++){const got=FISH.map(()=>0);let i=0;while(got.some(x=>!x)&&i<150){fish(u*999+i*13,'kid').got.forEach((n,j)=>got[j]+=n);i++}rounds.push(i)}
 console.log(' album rounds',mid(rounds),Math.max(...rounds));assert(mid(rounds)>5&&mid(rounds)<30);assert(PEARLS.every((p,i)=>!i||p[0]>PEARLS[i-1][0]))
}
