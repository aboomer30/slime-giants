// ضربات الجزاء: الطفل يفوز بأول كاس كثير، وكل كاس أصعب، وكل الأجهزة تطلع نفس النتيجة. بدون متصفح.
import assert from 'node:assert/strict';
import {seeded} from '../play/arcade.mjs';
import {Match,Cup,HALF,TOP,EACH,MORE,ROUNDS,skillOf,sway,dive,caught,reachOf,lands,botShot,kicksIn,pairs,TELL,SLOT,PRIZE,trophyOf,rivalOf,starsOf} from '../play/pens.mjs';
import {TIMED,MOVES} from '../plaza/games.mjs';
for(let s=0;s<=1.001;s+=.1){let hole=0,mid=0;for(let i=0;i<40;i++){const from={x:sway(i*.3,.2),y:.9};for(const x of [-2.1,2.1])for(const y of [.45,1.9])if(!caught(dive(s,from,{x,y}),{x,y},reachOf(s))){hole++;break}if(!caught(dive(s,from,{x:0,y:1}),{x:0,y:1},reachOf(s)))mid++}console.log('keeper',s.toFixed(1),'open corners',hole+'/80','middle goes in',mid+'/40');assert(hole>12,'ما فيه زاوية تدخل '+s)}
for(let i=0;i<400;i++){const r=seeded(i+1),b=botShot(i/400,r);assert(['goal','out'].includes(lands(b)),JSON.stringify(b))}
// أنواع لاعبين: small يشوت وين ما كان ويلحق الكورة متأخر، kid يشوف الحارس شوي، good يختار الزاوية الفاضية.
const play=(seed,kind,wins,lost=0)=>{
 const r=seeded(seed+500),m=new Match(seeded(seed),{wins,lost}),late={small:.7,kid:.55,good:.36}[kind],err={small:.95,kid:.7,good:.3}[kind];let see=0,mark=null,hold=0;
 while(!m.over){assert(m.t<200);m.step(1/60);
  if(m.mine&&m.phase==='aim'){if(!mark){const far=kind==='small'?(r()<.5?-1:1):m.hand.x>0?-1:1;mark={x:far*(kind==='small'?r()*2:1.3+r()*.7),y:.4+r()*1.4};hold=.6+r()*1.5}m.point(mark.x+(r()-.5)*err*.6,mark.y+(r()-.5)*err*.4);if((hold-=1/60)<=0&&(kind==='small'||m.hand.x*mark.x<0||hold<-3)){m.kick();mark=null}}
  if(!m.mine&&m.phase==='fly'){see+=1/60;if(see>late)m.point(m.shot.x+(m.aimErr??=(r()*2-1)*err),m.shot.y+(m.aimErr||0)*.5)}else{see=0;m.aimErr=undefined;if(!m.mine&&m.phase==='ready')m.point(0,.9)}
 }return m};
const rate=(kind,w,lost)=>{let win=0,draw=0,g=0,c=0,t=0;for(let i=0;i<60;i++){const m=play(i*13+3,kind,w,lost);win+=m.place===1;draw+=m.place===2;g+=m.score[0];c+=m.score[1];t+=m.t}console.log(kind.padEnd(5),'wins',String(w).padStart(2),'lost',lost||0,'→ won',win+'/60','draw',draw,'goals',(g/60).toFixed(1)+'-'+(c/60).toFixed(1),'time',(t/60).toFixed(0)+'s');return win};
const first=rate('small',0);assert(first>=30);const kid=[0,1,2,3,5,8,11,14,20].map(w=>rate('kid',w));assert(kid[0]>=45);assert(kid[8]<kid[0]-15);assert(rate('small',4,2)>rate('small',4,0)-3);const good=[0,8,20].map(w=>rate('good',w));assert(good[2]>=15,'مستحيل');
{const m=play(5,'kid',0);assert(m.pips[0].length===m.pips[1].length&&m.pips[0].length>=EACH&&m.pips[0].length<=EACH+MORE);assert.equal(m.points,m.score[0]*100+m.pips[1].filter(g=>!g).length*100+m.stars*50+[0,300,100,0][m.place])}
assert(skillOf(0)<skillOf(2)&&skillOf(2)<skillOf(8)&&skillOf(99)===1&&skillOf(0,9)===0);assert.deepEqual([1,2,3,5,9].map(trophyOf),[0,1,2,4,4]);assert(new Set([0,1,2,3,4,5].map(rivalOf)).size>=5);assert.deepEqual([starsOf(4,1),starsOf(3,2),starsOf(2,2)],[3,2,1]);
// الكاس: كل واحد يلاعب كل واحد، وكل واحد يشوت مثل ما يصد.
for(const n of [2,4]){const met=new Set;for(let r=0;r<3;r++)for(const [a,b] of pairs(n,r))met.add(a+'-'+b);assert.equal(met.size,n===2?1:6)}
assert(ROUNDS*(TELL+kicksIn(TIMED.pens)*SLOT)+PRIZE<=TIMED.pens+.01);assert.equal(kicksIn(TIMED.pens),6);assert.equal(kicksIn(TIMED.pens/2),2);
// أجهزة وهمية تتراسل بتأخير، ومرات واحد يطلع بالنص.
const net=(n,len,{leave=-1,lag=.18,seed=1}={})=>{
 const order=[0,1,2,3].slice(0,n),rand=q=>seeded((seed*999+q*7919)>>>0),cs=order.map(s=>new Cup(rand,order,s,len)),box=[],r=seeded(seed+7),box2=new Map;let seen=0;
 for(let t=-1;t<len;t+=1/30){
  for(const c of cs){const gone=c.me===leave&&t>len*.4;if(gone)continue;
   for(const o of cs)if(o!==c){const off=o.me===leave&&t>len*.4+1,l=box.filter(b=>b.from===o.me&&b.at<=t).at(-1);c.hear(o.me,l&&Cup.read(l.d,c.per),off)}
   c.step(1/30,t);const n=c.now;if(n.phase==='aim'){if(n.mine&&n.u>1.2+c.i*.4)c.kick();else if(n.mine)c.point((r()*2-1)*2.3,.4+r()*1.6)}if(!n.mine&&n.phase==='fly'&&c.live&&n.u>.25)c.point(c.live.x+(r()-.5)*1.5,c.live.y)
   if(t>0&&(!box2.has(c.me)||t-box2.get(c.me)>=.145)){box2.set(c.me,t);const d=c.pack();assert.equal(d.length,MOVES.pens);assert(d.every(v=>Number.isInteger(v)&&Math.abs(v)<100000),d.join());box.push({from:c.me,at:t+lag,d});seen++}
  }
 }
 const left=cs.filter(c=>c.me!==leave),tab=left.map(c=>c.table().map(q=>q.stars).join());return{tab,all:left[0].table(),per:cs[0].per,over:left.every(c=>c.over),teams:cs[0].all.length}};
for(const n of [2,3,4])for(let seed=1;seed<6;seed++){const o=net(n,120,{seed});assert.equal(new Set(o.tab).size,1,n+' '+o.tab.join(' | '));assert(o.over);assert.equal(o.all.reduce((a,q)=>a+q.stars,0),ROUNDS*o.per*o.teams/2);if(seed===1)console.log(n,'players',o.tab[0])}
{const o=net(3,120,{leave:1,seed:3});assert.equal(new Set(o.tab).size,1,o.tab.join(' | '));const p=net(4,60,{seed:9,lag:.35});assert.equal(new Set(p.tab).size,1,p.tab.join(' | '));const q=net(2,120,{leave:1,seed:4});assert(q.over);console.log('someone leaves',o.tab[0],'· slow line',p.tab[0])}
assert.equal(Cup.read([1,2,3],6),null);assert.equal(Cup.read('x',6),null);
console.log('Penalty rules OK')
