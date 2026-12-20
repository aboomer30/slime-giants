import {startSplash,splashPlay,splashBot,splashView} from './splash.mjs';
import {startLudo,ludoAction,ludoDepart,ludoView} from './ludo.mjs';
import {startCity,cityAction,cityView,cityDepart} from './mafia.mjs';
// Small games share the square's connection. Project a separate view for each
// seat so hidden roles, hiding places and other players' cards stay private.
const random=n=>Math.floor(Math.random()*n);
const minimum=[1,1,2,3,2,2,5,2,2];
const between=(v,n)=>Number.isInteger(v)&&v>=0&&v<n;
const inGroup=(players,id)=>players.filter(p=>p.v.seat?.id===id).sort((a,b)=>a.v.seat.i-b.v.seat.i);
const seats=group=>group.map(p=>p.v.seat);
const host=group=>group[0].v.board;
const fresh=(id,i)=>({id,i,score:0});
function reset(group,kind){
 const id=group[0].v.id;
 group.forEach((p,i)=>{delete p.v.board;p.v.seat=fresh(id,i)});
 group[0].v.board={kind,phase:'wait'}
}
export function leftTable(players,leaver){
 const id=leaver.v.seat?.id;if(!id)return;
 const group=inGroup(players.filter(p=>p!==leaver),id);
 const board=leaver.v.board??group[0]?.v.board,kind=board?.kind;
 if(group.length&&(kind===6&&board.roles||kind===7&&board.pins)){
  (kind===7?ludoDepart:cityDepart)(board,leaver.v.seat.i);
  group[0].v.board=board;
  for(const x of group)x.v.seat.id=group[0].v.id;
  delete leaver.v.board;delete leaver.v.seat;
  return
 }
 delete leaver.v.board;delete leaver.v.seat;
 if(group.length)reset(group,kind)
}
function start(group,sizeHint,botLevel){
 const kind=host(group).kind,prev=host(group).seeker;
 reset(group,kind);
 const b=host(group);
 if(kind===7)return startLudo(b,group.length,sizeHint,botLevel);
 if(kind===6)return startCity(b,group.length,sizeHint);
 const size=kind===8&&sizeHint===3?3:sizeHint===4?4:minimum[kind];
 b.bots=Array.from({length:Math.max(0,size-group.length)},(_,j)=>({i:group.length+j,score:0}));
 const ps=seats(withBots(group));
 b.phase='play';
 if(kind===8)return startSplash(b,ps,botLevel);
 if(kind===0)for(const p of ps)p.fruit=random(4);
 if(kind===1){b.level=1;b.tune=[random(4),random(4)]}
 if(kind===2){b.phase='hide';b.seeker=prev===undefined?(b.bots.length?0:random(ps.length)):(prev+1)%ps.length;b.open=[]}
 if(kind===3){b.phase='clue';b.spy=random(ps.length);b.secret=random(8)}
 if(kind===5){
  b.seeker=prev===undefined?(b.bots.length?0:random(ps.length)):(prev+1)%ps.length;b.steps=0;
  const starts=[0,24,4];for(const p of ps)p.pos=p.i===b.seeker?12:starts.shift()
 }
 if(kind===4){b.turn=random(ps.length);b.top=random(16);b.steps=0;for(const p of ps)p.hand=Array.from({length:4},()=>random(16))}
}
export function matches(a,b){return a%4===b%4||(a>>2)===(b>>2)}
function finish(b,ps){
 b.phase='done';const best=Math.max(...ps.map(p=>p.score));b.win=ps.filter(p=>p.score===best).map(p=>p.i)
}
const distance=(a,b)=>Math.abs(a%5-b%5)+Math.abs(Math.floor(a/5)-Math.floor(b/5));
function play(group,p,n,turn){
 const b=host(group),ps=seats(group),k=b.kind;
 if(k===8)return splashPlay(b,ps,p,n,turn);
 if(['wait','done'].includes(b.phase)||!between(n,k===5?25:16))return false;
 if(k===0){
  if(p.score===6||n!==p.fruit||turn!==p.score)return false;
  p.score++;p.fruit=(p.fruit+1+random(3))%4;
  if(ps.every(x=>x.score===6))finish(b,ps)
 }else if(k===1){
  if(p.score===b.tune.length||turn!==b.level)return false;
  p.score=b.tune[p.score]===n?p.score+1:0;
  if(ps.every(x=>x.score===b.tune.length)){
   if(b.level===3)finish(b,ps);
   else{b.level++;b.tune.push(random(4));for(const x of ps)x.score=0}
  }
 }else if(k===2){
  const hiders=ps.filter(x=>x.i!==b.seeker);
  if(b.phase==='hide'&&p.i!==b.seeker&&p.spot===undefined&&between(n,6)){
   p.spot=n;if(hiders.every(x=>x.spot!==undefined))b.phase='seek'
  }else if(b.phase==='seek'&&p.i===b.seeker&&between(n,6)&&!b.open.includes(n)){
   b.open.push(n);
   const escaped=hiders.filter(x=>!b.open.includes(x.spot));
   if(b.open.length===3||!escaped.length){
    b.phase='done';b.win=escaped.length?escaped.map(x=>x.i):[b.seeker]
   }
  }else return false
 }else if(k===5){
  if(turn!==b.steps||p.to!==undefined||p.caught||distance(p.pos,n)>(p.i===b.seeker?2:1))return false;
  p.to=n;
  if(ps.every(x=>x.caught||x.to!==undefined)){
   const seeker=ps[b.seeker];
   for(const x of ps)if(x!==seeker&&!x.caught&&(distance(seeker.to,x.to)<=1||(x.to===seeker.pos&&x.pos===seeker.to)))x.caught=true;
   for(const x of ps){x.pos=x.to??x.pos;delete x.to}
   const left=ps.filter(x=>x!==seeker&&!x.caught);
   if(++b.steps===6||!left.length){b.phase='done';b.win=left.length?left.map(x=>x.i):[b.seeker]}
  }
 }else if(k===3){
  if(b.phase==='clue'&&p.clue===undefined&&between(n,10)){
   p.clue=n;if(ps.every(x=>x.clue!==undefined))b.phase='vote'
  }else if(b.phase==='vote'&&between(n,ps.length)&&p.i!==n&&p.pick===undefined){
   p.pick=n;
   if(ps.every(x=>x.pick!==undefined)){
    const tally=ps.map(x=>ps.filter(y=>y.pick===x.i).length);
    const caught=tally.every((v,i)=>i===b.spy||v<tally[b.spy]);
    b.phase='done';b.win=caught?ps.filter(x=>x.i!==b.spy).map(x=>x.i):[b.spy]
   }
  }else return false
 }else{
  if(b.turn!==p.i||turn!==b.steps)return false;
  if(n===15){
   if(p.hand.some(c=>matches(c,b.top)))return false;
   if(p.hand.length<10)p.hand.push(random(16));else p.hand[random(10)]=random(16)
  }else{
   if(!between(n,p.hand.length)||!matches(p.hand[n],b.top))return false;
   const [card]=p.hand.splice(n,1);
   if(card===b.top&&p.hand.length)p.hand.pop();
   b.top=card
  }
  b.turn=(b.turn+1)%ps.length;
  if(++b.steps>=60||!p.hand.length){for(const x of ps)x.score=10-x.hand.length;finish(b,ps)}
 }
 return true
}
// Bots occupy game seats only. They use their own hand, their own role and
// visible clues. They never create sockets, join voice or receive chat.
const pick=a=>a[random(a.length)];
function withBots(group){
 const bots=host(group).bots||[];
 return group.concat(bots.map((seat,j)=>({v:{id:'bot-'+j,bot:true,seat}})))
}
function computer(group,p){
 const b=host(group),ps=seats(group),others=ps.filter(x=>x!==p);
 const playAs=n=>play(group,p,n,b.steps);
 // Cooperative helpers only act when a human has made progress.
 // Reuse the same scoring and level transitions as the human players.
 if(b.kind<2){
  if(!group.some(x=>!x.v.bot&&x.v.seat.score>p.score))return false;
  return b.kind===0?play(group,p,p.fruit,p.score):play(group,p,b.tune[p.score],b.level)
 }
 if(b.kind===2){
  if(b.phase==='hide'&&p.i!==b.seeker&&p.spot===undefined)return playAs(random(6));
  if(b.phase==='seek'&&p.i===b.seeker)return playAs(pick([0,1,2,3,4,5].filter(i=>!b.open.includes(i))))
 }
 if(b.kind===3&&b.phase==='clue'&&p.clue===undefined){
  const hints=[[0,2,4,8],[1,4],[0,1,5,7,9],[4,6],[0,2,4,8],[1,9],[3,4],[1,5,9]];
  return playAs(b.spy===p.i?random(10):pick(hints[b.secret]))
 }
 if(b.phase==='vote'&&p.pick===undefined){
  let suspects=others;
  if(b.kind===3&&p.i!==b.spy){
   const unique=others.filter(x=>ps.filter(y=>y.clue===x.clue).length===1);
   if(unique.length)suspects=unique
  }
  return playAs(pick(suspects.length?suspects:others).i)
 }
 if(b.kind===8&&p.i===b.turn){
  const visible=ps.map(x=>({count:x.hand.length,shield:x.shield}));
  return playAs(splashBot(splashView(b,p),p,visible))
 }
 if(b.kind===4&&p.i===b.turn){
  const exact=p.hand.indexOf(b.top),options=p.hand.map((_,i)=>i).filter(i=>matches(p.hand[i],b.top));
  return playAs(exact>=0?exact:options.length?pick(options):15)
 }
 if(b.kind===5&&!p.caught&&p.to===undefined){
  const chase=b.seeker===p.i;
  const choices=Array.from({length:25},(_,i)=>i).filter(i=>distance(i,p.pos)<=(chase?2:1));
  const value=i=>chase?-Math.min(...others.filter(x=>!x.caught).map(x=>distance(i,x.pos))):distance(i,ps[b.seeker].pos);
  const best=Math.max(...choices.map(value));
  return playAs(pick(random(4)?choices.filter(i=>value(i)===best):choices))
 }
 return false
}
function runBots(group){
 if(!host(group)?.bots?.length)return;
 const full=withBots(group);
 // Stop as soon as a human decision is required or the game is over.
 for(let step=0;step<(host(group).kind===8?120:64)&&!['wait','done'].includes(host(group).phase);step++){
  const acted=full.some(x=>x.v.bot&&computer(full,x.v.seat));
  if(!acted)break
 }
}

function view(group,me){
 if(host(group).kind===7&&host(group).pins)return ludoView(host(group),group,me.v.seat.i);
 if(host(group).kind===6&&host(group).roles)return cityView(host(group),group,me.v.seat.i);
 group=withBots(group);
 const b=host(group),ps=seats(group),done=b.phase==='done',p=me.v.seat;
 const {kind,phase,level,tune,open,seeker,turn,steps,top,win}=b;
 const players=group.map(({v})=>{
  const s=v.seat;
  return {id:v.id,bot:!!v.bot,pos:s.pos,caught:s.caught,moved:s.to!==undefined,acted:s.target!==undefined,score:s.score,shield:s.shield,count:s.hand?.length,hidden:s.spot!==undefined,
   spot:done||s===p||open?.includes(s.spot)?s.spot:undefined,ready:s.clue!==undefined,
   clue:phase!=='clue'||s===p?s.clue:undefined,voted:s.pick!==undefined}
 });
 return {...(kind===8&&phase!=='wait'?splashView(b,p):{}),kind,phase,level,tune,open,seeker,turn,steps,top,win,players,i:p.i,hand:p.hand,fruit:p.fruit,
  spy:done?b.spy:undefined,impostor:b.spy===p.i,secret:done||p.i!==b.spy?b.secret:undefined}
}
export function tables(players,emit,only){
 const list=players.filter(x=>x.v.board).map(({v})=>({id:v.id,kind:v.board.kind,open:v.board.phase==='wait',size:inGroup(players,v.id).length}));
 for(const p of players){
  const t=p.v.seat;
  if(!only||t?.id===only)emit(p,{t:'tables',list,game:t?view(inGroup(players,t.id),p):null})
 }
}
export function action(players,s,d,emit,save){
 const v=s.v,t=v.seat;
 let group,only;
 if(d.op==='make'&&!t&&between(d.n,minimum.length)){
  group=[s];reset(group,d.n)
 }else if(d.op==='join'&&!t&&typeof d.id==='string'){
  group=inGroup(players,d.id);
  if(!group.length||group.length>=(host(group).kind===6?12:4)||host(group).phase!=='wait')return;
  v.seat=fresh(d.id,group.length);group.push(s)
 }else if(t){
  group=inGroup(players,t.id);
  if(d.op==='leave')leftTable(players,s);
  else if(d.op==='start'&&group[0]===s&&['done','wait'].includes(host(group).phase))start(group,d.n,d.botLevel);
  else if(d.op==='play'){
   const b=host(group),special=b.kind===7?ludoAction:b.kind===6?cityAction:null;
   if(!(special?special(b,t.i,d.n,d.turn):play(withBots(group),t,d.n,d.turn)))return;
   only=t.id
  }
  else return
 }else return;
 if(d.op==='play'||d.op==='start')runBots(group);
 for(const x of group)save(x);
 tables(players,emit,only)
}
