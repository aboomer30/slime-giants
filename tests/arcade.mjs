// Rules of the solo challenge games, played by simple bots. No browser needed.
import assert from 'node:assert/strict';
import {Blocks,Merge,Runner,Stack,SHAPES,STARS,seeded,starsFor,makeSort,solveSort,pour,solvedSort,CAP,makeIce,routeIce,slide,sum} from '../play/arcade.mjs';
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
