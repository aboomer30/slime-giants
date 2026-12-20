// Distances are relative to each colour's gate. -1 is the nest, 0..50
// the shared circuit, 51..55 the private lane and 56 the central star.
const FINISH=56, ROLL=4;
const complete=row=>row.every(x=>x===FINISH);
const ally=(b,i,j)=>i===j||(b.pairs&&colour(b,i)%2===colour(b,j)%2);
const partner=(b,i)=>b.order[(colour(b,i)+2)%4];
const playing=b=>b.pairs&&complete(b.pins[b.turn])?partner(b,b.turn):b.turn;
const colour=(b,i)=>b.pins.length===2?i*2:b.order[i];
const cell=(b,i,x)=>x<0||x>50?-1:(13*colour(b,i)+x)%52;
const safe=s=>s%13===0||s%13===8;
const target=(x,d)=>x===-1?0:x+d;
const draw=()=>1+Math.floor(Math.random()*6);
const human=(b,i)=>i<b.humans&&!b.gone.includes(i);

function choices(b){
 if(!b.die||b.phase!=='play')return [];
 const row=b.pins[playing(b)];
 // Identical positions are interchangeable. Expose one choice per stack.
 return row.flatMap((x,j)=>row.indexOf(x)===j&&(x===-1?b.die===6:x+b.die<=FINISH)?[j]:[])
}
function victims(b,i,dest){
 const c=cell(b,i,dest),hits=[];
 if(c<0||safe(c))return hits;
 b.pins.forEach((row,k)=>{
  if(!ally(b,i,k))row.forEach((x,j)=>{if(cell(b,k,x)===c)hits.push([k,j])})
 });
 return hits
}
function advance(b){
 const i=playing(b);
 if(complete(b.pins[i])&&(!b.pairs||complete(b.pins[partner(b,i)]))){
  b.phase='done';b.win=b.pins.flatMap((_,j)=>ally(b,i,j)?[j]:[])
 }else if(b.die!==6){
  const index=b.order.indexOf(b.turn);
  b.turn=b.order[(index+1)%b.pins.length]
 }
 b.die=0
}
function move(b,j){
 const i=playing(b),row=b.pins[i],from=row[j],to=target(from,b.die);
 const hits=victims(b,i,to);
 for(const [k,p] of hits)b.pins[k][p]=-1;
 row[j]=to;b.events.push([b.turn,b.die,i,j,from,to,hits.length]);
 advance(b)
}
function roll(b){
 const i=playing(b);
 // Three opening chances in one tap when every unfinished piece is home.
 const attempts=b.pins[i].every(x=>x<0||x===FINISH)?3:1;
 b.rolls=[];
 for(let k=0;k<attempts;k++){
  b.die=draw();b.rolls.push(b.die);
  if(b.die===6)break
 }
 const legal=choices(b);
 if(!legal.length){b.events.push([b.turn,b.die,i,-1]);advance(b)}
 else if(legal.length===1)move(b,legal[0])
}
// Only visible positions count. Opponents must be able to reach this
// square in one throw without turning into their private lane.
function danger(b,i,x){
 const c=cell(b,i,x);
 if(c<0||safe(c))return 0;
 let risk=0;
 b.pins.forEach((row,k)=>{
  if(ally(b,i,k))return;
  for(const y of new Set(row)){
   if(y<0||y>50)continue;
   const gap=(c-cell(b,k,y)+52)%52;
   if(gap>=1&&gap<=6&&y+gap<=50)risk++
  }
 });
 return risk*(x+6)
}
function botChoice(b){
 const i=playing(b),legal=choices(b);
 if(b.botLevel===0)return legal[Math.floor(Math.random()*legal.length)];
 const score=j=>{
  const from=b.pins[i][j],to=target(from,b.die),hits=victims(b,i,to);
  if(b.botLevel!==2)return (to===FINISH?100:0)+hits.length*70+(from<0?25:0)+Math.random()*15;
  const captured=hits.reduce((v,[k,p])=>v+45+b.pins[k][p]*3,0);
  const protect=danger(b,i,from)-danger(b,i,to);
  const lane=to>=51&&from<51?26:0;
  return captured+protect+lane+(from<0?34:0)+(to===FINISH?45:0)+
   (to<=50&&safe(cell(b,i,to))?10:0)+to/6
 };
 return legal.map(j=>[j,score(j)]).sort((a,c)=>c[1]-a[1])[0][0]
}
function bots(b){
 const humanRolls=b.rolls;
 // Even consecutive sixes cannot run forever: after three, pass the die.
 while(b.phase==='play'&&!human(b,b.turn)){
  if(!b.die)roll(b);
  if(b.die)move(b,botChoice(b));
  limitSixes(b)
 }
 b.rolls=humanRolls;b.events=b.events.slice(-8)
}
function limitSixes(b){
 if(b.phase!=='play'||b.die)return;
 const last=b.events.at(-1);
 b.sixes=last?.[1]===6?b.sixes+1:0;
 if(b.sixes>=3){b.sixes=0;b.turn=b.order[(b.order.indexOf(b.turn)+1)%b.order.length]}
}
// 2, 3, 4 are individual races. 5 pairs opposite seats, 6 pairs two
// local friends against two bots while keeping alternating team turns.
export function startLudo(b,humans,mode,botLevel){
 b.botLevel=[0,1,2].includes(botLevel)?botLevel:1;
 const pairs=mode===5||mode===6;
 const size=pairs?4:Math.max(humans,[2,3,4].includes(mode)?mode:2);
 const order=mode===6&&humans===2?[0,2,1,3]:[0,1,2,3];
 Object.assign(b,{phase:'play',pairs,order:order.slice(0,size),humans,gone:[],turn:0,steps:0,
  pins:Array.from({length:size},()=>[-1,-1,-1,-1]),die:0,rolls:[],events:[],sixes:0})
}
export function ludoAction(b,i,n,step){
 if(b.phase!=='play'||step!==b.steps||i!==b.turn)return false;
 if(b.die?!choices(b).includes(n):n!==ROLL)return false;
 b.steps++;b.events=[];
 if(b.die)move(b,n);else roll(b);
 if(!b.die){limitSixes(b);bots(b)}
 return true
}
export function ludoDepart(b,i){
 b.gone.push(i);
 if(b.phase==='play'&&i===b.turn){b.events=[];b.steps++;bots(b)}
}
export function ludoView(b,group,i){
 const players=b.pins.map((pins,j)=>({
  bot:!human(b,j),id:group.find(p=>p.v.seat.i===j)?.v.id??'bot-'+j,
  pins,colour:colour(b,j),score:pins.filter(x=>x===FINISH).length
 }));
 const owner=playing(b);
 return {kind:7,i,botLevel:b.botLevel??1,host:group[0].v.seat.i===i,players,phase:b.phase,steps:b.steps,
  pairs:b.pairs,turn:b.turn,owner,die:b.die,rolls:b.rolls,events:b.events,win:b.win,
  options:i===b.turn?choices(b):[]}
}
