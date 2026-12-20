// Slime Giants card table. Four families of ten faces. Faces 0..5 are 1..6,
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
export function startSplash(b,ps,botLevel){
 b.botLevel=[0,1,2].includes(botLevel)?botLevel:1;
 b.pile=shuffle(Array.from({length:86},(_,i)=>i<80?i%40:MIX));
 b.top=b.pile.splice(b.pile.findIndex(c=>c!==MIX&&c%10<6),1)[0];
 b.discard=[];b.events=[];b.color=suit(b.top);b.dir=1;b.steps=0;
 // A hard table lets the first bot lead. Human-only rounds still start with the host.
 b.turn=b.botLevel===2&&b.bots?.length?b.bots[0].i:0;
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
 return {botLevel:b.botLevel??1,color:b.color,dir:b.dir,events:b.events,legal,limit:LIMIT}
}
// A mix choice is one atomic move (100 + 4*index + colour). No intermediate
// public selection or pending turn if the browser closes the colour picker.
export function splashPlay(b,ps,p,n,turn){
 if(b.phase!=='play'||b.turn!==p.i||turn!==b.steps||!Number.isSafeInteger(n)||n<0)return false;
 const next=i=>(i+ps.length+b.dir)%ps.length;
 const log={by:p.i};
 if(n===DRAW){
  if(p.hand.some(c=>fits(b,c)))return false;
  log.missed=b.color;draw(b,p,1);b.turn=next(p.i)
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
// Inputs are limited to the bot's own view and the same counts/shields
// visible to humans. No pile, hidden cards or opponent identities.
export function splashBot(view,p,seats){
 const {legal,botLevel,dir,events}=view;
 if(!legal.length)return DRAW;
 const play=(i,color)=>p.hand[i]===MIX?100+i*4+color:i;
 if(botLevel===0){
  // Beginners spend their mixer early and prefer a peaceful move.
  const wild=legal.find(i=>p.hand[i]===MIX);
  if(wild!=null)return play(wild,Math.floor(Math.random()*4));
  const gentle=legal.filter(i=>p.hand[i]%10<6);
  const pool=gentle.length?gentle:legal;
  return play(pool[Math.floor(Math.random()*pool.length)],Math.floor(Math.random()*4))
 }
 const colors=[0,1,2,3];
 const counts=colors.map(s=>p.hand.filter(c=>suit(c)===s).length);
 if(botLevel===1){
  // No lookahead. Play the first fit and pick the most common colour.
  return play(legal[0],counts.indexOf(Math.max(...counts)))
 }
 const size=seats.length,at=d=>(p.i+d*dir+size*2)%size;
 const next=seats[at(1)],pressure=n=>n===1?6:n===2?2:0;
 let best=-Infinity,move;
 for(const i of legal){
  const card=p.hand[i],mix=card===MIX,face=mix?-1:card%10;
  const attack=face===6||face===8,stop=attack&&!next.shield;
  const target=at(stop?2:face===7?(size===2?0:-1):1);
  const rest=p.hand.filter((_,j)=>j!==i);
  for(const color of mix?colors:[suit(card)]){
   // Preserve a flexible finish and avoid skipping into a forced draw.
   const follow=rest.filter(c=>fits({color,top:card},c));
   let score=Math.min(3,counts[color]-(mix?0:1))+(mix?-60:0);
   if(face===9&&!p.shield)score+=4;
   if(attack)score+=stop?(face===8?6:5):1;
   if(face===7)score+=2;
   if(target===p.i){
    score+=follow.length?4:-3;
    if(rest.length===1&&follow.length)score+=100;
    if(follow.some(c=>c!==MIX&&[6,7,8].includes(c%10)))score+=1
   }else{
    const threat=pressure(seats[target].count);
    score-=threat;
    // A recent public draw indicates a colour that player lacked.
    const recent=events.slice().reverse().find(e=>e.by===target);
    if(recent?.missed===color)score+=2+threat;
    if(face===7&&next.count<=2)score+=3
   }
   if(score>best){best=score;move=play(i,color)}
  }
 }
 return move
}
