// Only the owner socket stores the round. Never send this board to a client.
const MAFIA=0, POLICE=1, DOCTOR=2, CITIZEN=3, READY=12, WATCH=13;
const pick=xs=>xs[Math.floor(Math.random()*xs.length)];
const seats=b=>b.roles.map((_,i)=>i);
const live=b=>seats(b).filter(i=>!b.out.includes(i));
const gang=(b,i)=>b.roles[i]===MAFIA;
const human=(b,i)=>i<b.humans&&!b.gone.includes(i);
const spectators=b=>!live(b).some(i=>human(b,i));

export function startCity(b,humans,size){
 const total=Math.max(humans,Number.isInteger(size)&&size>=5&&size<=12?size:8);
 const count=total>=11?3:total>=8?2:1;
 const roles=[POLICE,DOCTOR,...Array(count).fill(MAFIA),...Array(total-count-2).fill(CITIZEN)];
 for(let i=total-1;i>0;i--){
  const j=Math.floor(Math.random()*(i+1));
  [roles[i],roles[j]]=[roles[j],roles[i]]
 }
 Object.assign(b,{roles,humans,gone:[],phase:'night',day:1,steps:0,out:[],actions:[],checks:[]})
}
function options(b,i){
 const alive=live(b);
 if(b.phase==='vote')return alive.filter(j=>i!==j);
 if(b.phase!=='night'||b.roles[i]===CITIZEN)return [READY];
 if(gang(b,i))return alive.filter(j=>!gang(b,j));
 return b.roles[i]===DOCTOR?alive:alive.filter(j=>i!==j)
}
function leaders(ballots){
 const tally=new Map();
 for(const target of ballots)tally.set(target,(tally.get(target)||0)+1);
 const high=Math.max(...tally.values());
 return [...tally.keys()].filter(i=>tally.get(i)===high)
}
function remove(b,i){
 if(i>=0)b.out.push(i);
 const alive=live(b),bad=alive.filter(j=>gang(b,j)).length;
 if(!bad||bad*2>=alive.length){
  b.phase='done';b.mafiaWon=!!bad
 }
}
// Bots can use their own investigations, known teammates and public dialogue.
function suspect(b,i){
 const others=live(b).filter(j=>j!==i);
 if(gang(b,i))return pick(others.filter(j=>!gang(b,j)));
 if(b.roles[i]===POLICE){
  const guilty=others.find(j=>b.checks[j]===true);
  if(guilty!=null)return guilty;
  const unknown=others.filter(j=>b.checks[j]==null);
  if(unknown.length)return pick(unknown)
 }
 return pick(others)
}
function bot(b,i){
 const opts=options(b,i);
 if(b.phase==='vote'){
  const [speaker,accused]=b.rumor||[];
  if(speaker===i)return accused;
  if(b.roles[i]===CITIZEN&&opts.includes(accused)&&Math.random()<.45)return accused;
  return suspect(b,i)
 }
 if(b.phase==='night'&&b.roles[i]===POLICE){
  const fresh=opts.filter(j=>b.checks[j]==null);
  if(fresh.length)return pick(fresh)
 }
 // In a solo game give the child at least one discussion before spectating.
 if(gang(b,i)&&b.humans===1&&b.day===1&&opts.length>1)return pick(opts.filter(j=>j!==0));
 return pick(opts)
}
function resolve(b){
 const alive=live(b),a=b.actions;
 for(const j of alive)if(!human(b,j))a[j]=bot(b,j);
 b.steps++;b.actions=[];
 if(b.phase==='night'){
  const target=pick(leaders(alive.filter(j=>gang(b,j)).map(j=>a[j])));
  const cop=alive.find(j=>b.roles[j]===POLICE);
  if(cop!=null)b.checks[a[cop]]=gang(b,a[cop]);
  const saved=alive.some(j=>b.roles[j]===DOCTOR&&a[j]===target);
  b.phase='discuss';b.until=Date.now()+60000;b.votedOut=null;b.victim=saved?-1:target;
  remove(b,b.victim);
  const speaker=pick(live(b).filter(j=>!human(b,j)));
  b.rumor=speaker==null?null:[speaker,suspect(b,speaker)]
 }else if(b.phase==='discuss'){
  b.phase='vote'
 }else if(b.phase==='vote'){
  const top=leaders(alive.map(i=>a[i]));
  b.tally=seats(b).map(j=>alive.filter(i=>a[i]===j).length);
  b.phase='result';b.votedOut=top.length===1?top[0]:-1;
  remove(b,b.votedOut)
 }else{
  b.phase='night';b.day++;b.rumor=null;b.tally=null;b.victim=null;b.votedOut=null
 }
}
export function cityAction(b,i,n,turn){
 if(!b.roles||['wait','done'].includes(b.phase)||turn!==b.steps)return false;
 if(spectators(b)){
  if(n!==WATCH)return false
 }else{
  if(b.out.includes(i)||b.actions[i]!=null||!options(b,i).includes(n))return false;
  b.actions[i]=n;
  if(live(b).some(j=>human(b,j)&&b.actions[j]==null))return true
 }
 resolve(b);return true
}
// A disconnected seat becomes a bot. Remaining players retain their original
// indices and private roles, including when ownership moves to another socket.
export function cityDepart(b,i){
 b.gone.push(i);
 if(b.phase!=='done'&&!spectators(b)&&live(b).every(j=>!human(b,j)||b.actions[j]!=null))resolve(b)
}
export function cityView(b,group,i){
 const done=b.phase==='done',out=b.out.includes(i),watch=spectators(b);
 const players=seats(b).map(j=>({
  id:group.find(p=>p.v.seat.i===j)?.v.id??'bot-'+j,bot:!human(b,j),out:b.out.includes(j),
  role:done?b.roles[j]:undefined
 }));
 return {kind:6,i,host:group[0].v.seat.i===i,players,role:b.roles[i],phase:b.phase,steps:b.steps,day:b.day,until:b.phase==='discuss'?b.until:undefined,
  team:gang(b,i)?seats(b).filter(j=>gang(b,j)):undefined,
  checks:b.roles[i]===POLICE?b.checks:undefined,
  action:b.actions[i],choices:done?[]:watch?[WATCH]:out||b.actions[i]!=null?[]:options(b,i),
  victim:b.victim,votedOut:b.votedOut,tally:b.tally,
  rumor:b.phase==='discuss'||b.phase==='vote'?b.rumor:undefined,mafiaWon:b.mafiaWon}
}

// Route real-time chat to one discussion only. Observers can listen, never send.
export function audience(ps,s){
 const boards=new Map(ps.filter(x=>x.v.board?.kind===6&&x.v.board.roles).map(x=>[x.v.id,x.v.board]));
 const board=x=>boards.get(x.v.seat?.id),b=board(s);
 if(b&&(b.phase!=='discuss'||b.out.includes(s.v.seat.i)))return [];
 return ps.filter(x=>board(x)===b)
}
