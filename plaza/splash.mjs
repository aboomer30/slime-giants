// طشّة ألوان. Four families of ten faces. Faces 0..5 are 1..6,
// 6 skips, 7 reverses, 8 adds two, 9 shields. 40 mixes any colour.
const MIX=40, DRAW=99, LIMIT=120;
const suit=c=>Math.floor(c/10);
function shuffle(cards){
 for(let i=cards.length-1;i>0;i--){
  const j=Math.floor(Math.random()*(i+1));
  [cards[i],cards[j]]=[cards[j],cards[i]]
 }
 return cards
}
export function startSplash(b,ps){
 b.pile=shuffle(Array.from({length:86},(_,i)=>i<80?i%40:MIX));
 b.top=b.pile.splice(b.pile.findIndex(c=>c!==MIX&&c%10<6),1)[0];
 b.discard=[];b.events=[];b.color=suit(b.top);b.dir=1;b.turn=0;b.steps=0;
 for(const p of ps){p.hand=b.pile.splice(-5);p.shield=false}
}
function draw(b,p,n){
 for(let k=0;k<n;k++){
  if(!b.pile.length)b.pile=shuffle(b.discard.splice(0));
  if(!b.pile.length)break;
  p.hand.push(b.pile.pop())
 }
}
function fits(b,c){return c===MIX||suit(c)===b.color||b.top!==MIX&&c%10===b.top%10}
export function splashView(b,p){
 const legal=[];
 if(b.phase==='play'&&b.turn===p.i)p.hand.forEach((c,i)=>{if(fits(b,c))legal.push(i)});
 return {color:b.color,dir:b.dir,events:b.events,legal,limit:LIMIT}
}
// A mix choice is one atomic move (100 + 4*index + colour). No intermediate
// public selection or pending turn if the browser closes the colour picker.
export function splashPlay(b,ps,p,n,turn){
 if(b.phase!=='play'||b.turn!==p.i||turn!==b.steps||!Number.isSafeInteger(n)||n<0)return false;
 const next=i=>(i+ps.length+b.dir)%ps.length;
 const log={by:p.i};
 if(n===DRAW){
  if(p.hand.some(c=>fits(b,c)))return false;
  draw(b,p,1);b.turn=next(p.i)
 }else{
  const i=n>=100?Math.floor((n-100)/4):n,c=p.hand[i];
  if(c===undefined||(c===MIX)!==(n>=100)||!fits(b,c))return false;
  p.hand.splice(i,1);
  b.discard.push(b.top);b.top=c;log.face=c;
  b.color=c===MIX?n%4:suit(c);
  const face=c===MIX?-1:c%10;
  if(face===9)p.shield=true;
  if(face===7)b.dir*=-1;
  b.turn=next(p.i);
  if(face===7&&ps.length===2)b.turn=p.i;
  if(face===6||face===8){
   const victim=ps[b.turn];log.target=b.turn;
   if(victim.shield){victim.shield=false;log.blocked=true}
   else{if(face===8)draw(b,victim,2);b.turn=next(b.turn)}
  }
 }
 b.events.push(log);if(b.events.length>4)b.events.shift();
 if(++b.steps>=LIMIT||!p.hand.length){
  b.phase='done';
  const low=Math.min(...ps.map(x=>x.hand.length));
  b.win=ps.filter(x=>x.hand.length===low).map(x=>x.i)
 }
 return true
}
export function splashBot(b,p){
 const choices=splashView(b,p).legal;
 if(!choices.length)return DRAW;
 const rank=i=>p.hand[i]===MIX?-1:[1,1,1,1,1,1,4,2,5,p.shield?1:3][p.hand[i]%10];
 const i=choices.sort((x,y)=>rank(y)-rank(x))[0];
 if(p.hand[i]!==MIX)return i;
 const counts=[0,1,2,3].map(s=>p.hand.filter(c=>suit(c)===s).length);
 return 100+i*4+counts.indexOf(Math.max(...counts))
}
