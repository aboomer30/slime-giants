// غرفة الربع: رقم واحد لكل الألعاب، لين ٤ لاعبين. تشتغل داخل خدمة غرف السباق (race.mjs) وبنفس حمايتها.
// ألعاب الوقت: الكل يلعب نفس اللعبة بنفس الثانية ونفس الترتيب، وما ينرسل إلا الرقم. ألعاب الطاولة: نفس قواعد الساحات (tables.mjs).
import {action,leftTable,tables} from './tables.mjs';
import {TIMED,TABLED,NEWER,MOVES,FIN,span,isGame,isTeam,isJoy,goal} from './games.mjs';
export const READY=3500,GRACE=2500;
const TOP=99999,int=(n,max,min=0)=>Number.isInteger(n)&&n>=min&&n<=max?n:min;
const hush=()=>{};
// شكل اللاعب المرسوم: كلمات قصيرة وأرقام بس.
export function cleanFace(l){
 const o={col:int(l?.col,5),sk:int(l?.sk,5),hc:int(l?.hc,5)};
 for(const k of ['b','ey','hd','mo','hn','out','hat','acc'])o[k]=typeof l?.[k]==='string'&&/^[a-z]{1,14}$/.test(l[k])?l[k]:'';
 return o
}
export const fresh=g=>({phase:'lobby',party:true,kin:true,game:isGame(g)&&g!=='obby'?g:'',stage:0,round:0,at:0,out:[]});
const seated=g=>g.filter(s=>s.v.seat),board=g=>g.find(s=>s.v.board)?.v.board;
const clear=(R,g)=>{for(const s of g){delete s.v.seat;delete s.v.board;s.v.on=false;s.v.place=s.v.n=0;R.keep(s)}};
export const emitTables=(R,code,emit)=>{const g=R.group(code);if(R.rooms.get(code)?.phase!=='lobby')tables(g,emit)};
// خلص الوقت أو خلصوا كلهم: المركز بالنتيجة، والمتعادلين بنفس المركز.
// العملاق وسلايم الربع: كلهم نفس المركز، الأول إذا وصلوا الهدف والثاني إذا لا.
export function beaten(g,len,game='boss'){const on=g.filter(s=>s.v.on);return on.reduce((n,s)=>n+(s.v.n||0),0)>=goal(game,on.filter(s=>!s.off&&!s.v.away).length,len)}
export function rank(g,{game,len}={}){const on=g.filter(s=>s.v.on);if(isTeam(game)){const p=beaten(g,len,game)?1:2;for(const s of on)s.v.place=p;return}for(const s of on)s.v.place=isJoy(game)?1:1+on.filter(x=>(x.v.n||0)>(s.v.n||0)).length}
// واحد طلع من الغرفة وهو على الطاولة. لودو والمافيا يكمل عنه بوت، والباقي ترجع الغرفة للبداية.
export function left(R,s,code,emit){
 const c=R.rooms.get(code),g=R.group(code);if(!c?.party||!s.v.seat)return;
 leftTable([...g,s],s);const b=board(g);
 if(c.phase==='table'&&(!b||b.phase==='wait')){clear(R,g);c.phase='lobby'}else g.forEach(x=>R.keep(x));
 if(c.phase!=='lobby')tables(g,emit)
}
export function message(R,s,c,d,now,emit){
 const v=s.v,code=v.room;
 if(d.t==='sc'){
  // النتيجة ما تنزل، وما تنحسب قبل البداية ولا بعد ما يخلص الوقت.
  if(c.phase!=='race'||!v.on||v.fin||now<c.at||now>c.end+GRACE||!d.f&&now-s.scored<350)return;
  s.scored=now;v.n=Math.max(v.n||0,int(d.n,TOP));if(d.f===true&&(now>=c.end-1500||c.game==='track'&&v.n>=FIN||['seek','show','park','draw'].includes(c.game)))v.fin=true;R.keep(s);
  R.cast(code,{t:'sc',i:v.slot,n:v.n},s);if(isTeam(c.game)&&beaten(R.group(code),c.len,c.game))return R.finish(code);if(v.fin)R.settle(code);return
 }
 // مكان السيارة: أرقام صحيحة بس، وقت اللعب بس، وما يزيد عن ٦ بالثانية.
 if(d.t==='mv'){
  if(c.phase!=='race'||!MOVES[c.game]||!v.on||now-s.moved<120||now<c.at-500||!Array.isArray(d.d)||d.d.length>MOVES[c.game]||!d.d.every(n=>Number.isInteger(n)&&Math.abs(n)<100000))return;
  s.moved=now;return R.cast(code,{t:'mv',i:v.slot,d:d.d},s)
 }
 if(d.t==='fx'){if(c.phase!=='race'||!v.on||now-s.gift<5000)return;s.gift=now;return R.cast(code,{t:'fx',i:v.slot},s)}
 if(d.t==='pg'){
  if(d.op!=='play'||c.phase!=='table'||!v.seat)return;
  const g=seated(R.group(code)),b=board(g);if(!b)return;
  action(g,s,{op:'play',n:d.n,turn:d.turn},emit,x=>R.keep(x));
  if(b.phase==='done'){c.phase='result';for(const x of g){x.v.place=b.kind===6?((b.roles[x.v.seat.i]===0)===b.mafiaWon?1:2):b.win?.includes(x.v.seat.i)?1:2;R.keep(x)}R.state(code)}
  return
 }
 if(!v.cfg)return;
 if(d.t==='game'){
  // اختيار لعبة ثانية يوقف اللي قبلها عند الكل.
  if(d.g!==''&&!isGame(d.g))return;if(d.g==='obby'&&R.group(code).some(x=>!x.v.kin)||NEWER[d.g]&&R.group(code).some(x=>!x.v[NEWER[d.g]]))return emit(s,{t:'error',reason:'old'});
  R.still(code);clear(R,R.group(code));c.phase='lobby';c.game=d.g;if(d.g==='obby'){c.party=false;c.game='';c.stage=0;c.map=''}
  return R.state(code)
 }
 if(d.t==='go'&&c.game&&c.phase!=='race'&&c.phase!=='table'){
  const all=R.group(code),on=all.filter(x=>!x.off&&!x.v.away);if(!on.includes(s)||on.length<2)return emit(s,{t:'error',reason:'alone'});
  clear(R,all);c.round++;
  if(TIMED[c.game]){
   c.phase='race';c.seed=crypto.getRandomValues(new Uint32Array(1))[0];c.at=now+READY;c.len=span(c.game,on.length)/R.fast;c.end=c.at+c.len*1000;
   for(const x of on){x.v.on=true;x.v.fin=false;R.keep(x)}R.clock(code,c.end+GRACE-now);return R.state(code)
  }
  const kind=TABLED.indexOf(c.game),keep=x=>R.keep(x),order=[s,...on.filter(x=>x!==s)];
  c.phase='table';action(order,s,{op:'make',n:kind},hush,keep);for(const x of order.slice(1))action(order,x,{op:'join',id:s.v.id},hush,keep);
  // بدون بوتات إلا إذا طلبها صاحب الغرفة أو اللعبة تحتاج عدد أكثر.
  action(order,s,{op:'start',n:seats(kind,order.length,d.n,d.bots===true),botLevel:int(d.lv,2)},hush,keep);
  for(const x of on){x.v.on=true;R.keep(x)}R.state(code);return tables(all,emit)
 }
 if(d.t==='stop'&&(c.phase==='race'||c.phase==='table')){R.still(code);clear(R,R.group(code));c.phase='lobby';return R.state(code)}
 if(d.t==='remove')return R.kick(s,c,d.id)
}
export function seats(kind,n,want,bots){
 if(kind===7)return n===2&&want===6?6:bots?4:n;
 if(kind===6)return Math.max(6,n);
 return bots?4:n
}
