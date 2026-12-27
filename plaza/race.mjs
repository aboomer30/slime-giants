// غرف تحدي القفز ومدينة السلايم: برقم خاص بس، لين ٤ لاعبين، بدون قائمة عامة وبدون كتابة أو صوت.
// ما ينحفظ شي عن اللعب: الغرفة بذاكرة الاتصال، والتخزين فيه عداد رسايل اليوم بس.
import {aliases,nickname,Numbers,Guard} from './names.mjs';
import {STAGES,World} from '../obby/world.mjs';
// لعبة قديمة ما تعرف مراحل الأطفال (٠)، أو تعرفها بدون القطع والعوالم اليديدة (١).
const level=v=>v===true?1:Math.min(9,Math.max(0,Math.floor(+v)||0)),wants=(map,stage)=>map?isNew(map)?2:1:stage>2?2:0;
import {isMade,isNew,split,quickest} from '../obby/maker.mjs';
import * as party from './party.mjs';
import {NEWER} from './games.mjs';
// العلامات اللي ترسلها النسخة: كل وحدة تقول إنها تعرف لعبة يديدة.
const FLAGS=[...new Set(Object.values(NEWER))],knows=d=>Object.fromEntries(FLAGS.filter(k=>d[k]).map(k=>[k,true]));
const NODES=STAGES.map((_,i)=>new World(i).path.length),MAX=4,HOLD=60000,LAST=60000,LONG=600000,STALE=35000;
// الباقة المجانية ١٠٠ ألف طلب باليوم وكل ٢٠ رسالة طلب. نوقف الغرف الجديدة بدري ونخلي باقي للساحات.
export const DAY_LIMIT=1300000;
// وين اللاعب بغرفة المدينة: صفر يتمشى، ٩٩ بالسباق، وغيره رقم الباب اللي دخله.
const RACING=99;
// آخر منصة بالمرحلة، وأقل وقت معقول لها. مرحلة الطفل فيها البداية وقطعه وخط النهاية.
const last=c=>c.map?split(c.map).length+1:NODES[c.stage]-1,least=c=>c.map?quickest(c.map):6000;
const int=(n,max,min=0)=>Number.isInteger(n)&&n>=min&&n<=max?n:min;
const HEX=/^#[0-9a-f]{6}$/i,colors=['skin','hair','cloth','earc','trim','belly','cape','pet'],words=['head','ear','pat','hat','acc','eyes','petk'],flags=['hood','long','helmet','spikes','mask','ant'];
export function cleanLook(l){
 const o={};if(!l||typeof l!=='object')return o;
 for(const k of colors)if(typeof l[k]==='string'&&HEX.test(l[k]))o[k]=l[k];
 for(const k of words)if(typeof l[k]==='string'&&/^[a-z]{0,14}$/.test(l[k]))o[k]=l[k];
 for(const k of flags)if(typeof l[k]==='boolean')o[k]=l[k];o.grow=int(l.grow,4);
 return o
}
const emit=(s,d)=>{if(!s.off)try{s.ws.send(typeof d==='string'?d:JSON.stringify(d))}catch{}};
// رقم لاعب بحساب. الضيف يبدأ رقمه بحرف g.
const PLAYER=/^[0-9A-F]{10}$/;
export class Race{
 constructor(ctx,env){
  this.ctx=ctx;this.db=env?.GIFTS;this.lab=env?.LAB==='1';this.limit=+env?.RACE_LIMIT||DAY_LIMIT;this.fast=+env?.RACE_FAST||1;this.all=new Map();this.held=new Map();this.rooms=new Map();this.numbers=new Numbers();this.guard=new Guard();this.timers=new Map();this.used=0;this.day=0;
  // نبضة الاتصال يرد عليها النظام بدون ما تصحى الخدمة.
  ctx.setWebSocketAutoResponse?.(new WebSocketRequestResponsePair('ping','pong'));
  for(const ws of ctx.getWebSockets()){const v=ws.deserializeAttachment();if(v&&ws.readyState===1)this.all.set(ws,{ws,v})}
  for(const s of this.all.values())if(s.v.cfg){this.rooms.set(s.v.room,s.v.cfg);if(s.v.cfg.phase==='race')this.clock(s.v.room,s.v.cfg.party?Math.max(0,s.v.cfg.end+party.GRACE-Date.now()):LAST)}
  ctx.blockConcurrencyWhile(async()=>{const x=await ctx.storage.get('use');if(x){this.day=x.day;this.used=x.n}})
 }
 count(){
  const day=Math.floor(Date.now()/86400000);if(day!==this.day){this.day=day;this.used=0}
  if(++this.used%4000===0)this.ctx.storage.put('use',{day,n:this.used})
 }
 async fetch(req){
  const url=new URL(req.url);
  if(req.method==='POST'&&url.pathname==='/suspend'){const {player}=await req.json();for(const s of this.people())if(s.v.ref===player)this.drop(s,'denied');return new Response('ok')}
  if(req.headers.get('Upgrade')?.toLowerCase()!=='websocket')return new Response(null,{status:400});
  if(this.all.size>=200)return new Response(null,{status:503});
  const [client,ws]=Object.values(new WebSocketPair());this.ctx.acceptWebSocket(ws);
  const s={ws,v:{id:crypto.randomUUID().slice(0,8)},ip:(req.headers.get('x-from')||'').slice(0,45)};this.all.set(ws,s);this.keep(s);emit(s,{t:'hi'});
  return new Response(null,{status:101,webSocket:client})
 }
 keep(s){try{s.ws.serializeAttachment(s.v)}catch{}}
 people(){return [...this.all.values(),...this.held.values()]}
 group(code){return this.people().filter(s=>s.v.room===code).sort((a,b)=>a.v.slot-b.v.slot)}
 host(code){return this.group(code).find(s=>s.v.cfg)}
 cast(code,d,not){const m=JSON.stringify(d);for(const s of this.group(code))if(s!==not)emit(s,m)}
 state(code){
  const c=this.rooms.get(code);if(!c)return;const g=this.group(code),h=g.find(s=>s.v.cfg);if(h){h.v.cfg=c;this.keep(h)}
  const players=g.map(({v,off})=>({id:v.id,slot:v.slot,nick:v.nick,look:v.look,on:!!v.on,place:v.place||0,ms:v.ms||0,off:!!off||!!v.away,...(c.city?{in:v.in||0}:{}),...(c.party?{face:v.face,n:v.n||0}:{}),...(c.kin&&PLAYER.test(v.ref)?{acc:true}:{}),ref:v.ref}));
  for(const s of g)emit(s,{t:'room',code,me:s.v.id,sid:s.v.sid,host:h?.v.id,phase:c.phase,stage:c.stage,...(c.map?{map:c.map}:{}),round:c.round,...(c.city?{city:true}:{}),...(c.kin?{kin:true}:{}),...(c.party?{party:true,game:c.game,seed:c.seed||0,len:c.len||0}:{}),since:c.phase==='race'?Date.now()-c.at:0,left:c.phase==='race'&&c.end?c.end-Date.now():0,players:players.map(({ref,...p})=>s.v.mates?.includes(ref)?{...p,pal:true}:p)})
 }
 async enter(s,d){
  if(s.busy)return;s.busy=true;const fail=reason=>emit(s,{t:'error',reason}),v=s.v;
  try{
   const making=d.t==='open',code=making?'':String(d.code);
   if(!making){if(!this.guard.ok(s.ip))return fail('slow');if(!/^\d{4}$/.test(code)||!this.rooms.has(code)){this.guard.miss(s.ip);return fail('missing')}}
   else if(this.used>this.limit&&Math.floor(Date.now()/86400000)===this.day)return fail('rest');
   else if(this.rooms.size>=40)return fail('busy');
   const device=typeof d.device==='string'&&/^[a-f0-9]{16}$/.test(d.device)?d.device:crypto.randomUUID().replaceAll('-','').slice(0,16);let ref;
   if(d.pass){
    if(typeof d.pass!=='string'||!/^[a-f0-9]{32}$/.test(d.pass))return fail('check');
    ref=(await this.db.prepare('UPDATE crew SET pass=NULL WHERE pass=? AND expires>unixepoch() RETURNING player').bind(d.pass).first())?.player;if(!ref)return fail('check')
   }else ref='g'+Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode('guest:'+device))).slice(0,12),x=>x.toString(16).padStart(2,'0')).join('');
   // مع قاعدة البيانات لازم نتأكد من الحظر.
   const rows=!this.db?{results:[]}:await this.db.prepare('SELECT peer FROM plaza_blocks WHERE actor=? UNION SELECT actor AS peer FROM plaza_blocks WHERE peer=? UNION SELECT peer FROM plaza_bans WHERE peer=?').bind(ref,ref,ref).all(),avoid=new Set(rows.results.map(x=>x.peer));
   // بعد الانتظار نتأكد من كل شي مرة ثانية.
   if(!this.all.has(s.ws)||v.room)return;if(avoid.has(ref))return fail('denied');
   let room=code;const c=making?d.party===true?party.fresh(d.game):{phase:'lobby',stage:0,round:0,at:0,out:[],...(d.city===true?{city:true}:{})}:this.rooms.get(code);if(!c)return fail('missing');
   // رقم صحيح بس لغرفة من نوع ثاني: نقول للعبة وين توديه. اللعبة القديمة تشوفها «ما لقينا غرفة».
   const kin=d.party===true||d.kin===1;if(!making&&(c.kin?!kin||c.party&&!d.party:d.party===true))return emit(s,{t:'error',reason:'missing',go:c.kin?'play':c.city?'city':'race'});
   const g=making?[]:this.group(code);
   if(c.out.includes(device)||g.some(x=>avoid.has(x.v.ref)))return fail('denied');if(g.length>=MAX)return fail('full');
   // لعبة قديمة ما تعرف مراحل الأطفال: ترجع الغرفة لمرحلة جاهزة، وبنص السباق ينتظر.
   if(level(d.maps)<wants(c.map,c.stage)){if(c.phase==='race')return fail('busy');c.map='';c.stage=0}
   // ولا تعرف الألعاب الجديدة: ترجع الغرفة لاختيار اللعبة.
   if(NEWER[c.game]&&!d[NEWER[c.game]]){if(!making&&c.phase==='race')return fail('busy');c.game='';c.phase='lobby'}
   if(making){room=this.numbers.take(n=>this.rooms.has(n));this.rooms.set(room,c)}
   Object.assign(v,{room,ref,device,sid:crypto.randomUUID(),look:cleanLook(d.look),...(kin?{face:party.cleanFace(d.face),kin:true}:{}),maps:level(d.maps),...knows(d),slot:[0,1,2,3].find(i=>!g.some(x=>x.v.slot===i)),on:false});this.name(s,g,nickname(d.nick));
   if(making)v.cfg=c;this.keep(s);if(c.kin&&g.length)await this.known(s,g);this.state(room);if(c.party)party.emitTables(this,room,emit)
  }catch{fail('check')}finally{s.busy=false}
 }
 // منو من الموجودين ربعه من قبل، عشان ما يطلع له زر 🤝.
 async known(s,g){
  const me=s.v.ref,there=g.filter(x=>PLAYER.test(x.v.ref));if(!this.db||!PLAYER.test(me)||!there.length)return;
  const {results}=await this.db.prepare(`SELECT CASE WHEN a=? THEN b ELSE a END AS peer FROM bonds WHERE accepted=1 AND (a=? OR b=?) AND CASE WHEN a=? THEN b ELSE a END IN (${there.map(()=>'?').join()})`).bind(me,me,me,me,...there.map(x=>x.v.ref)).all();
  for(const {peer} of results)this.mates(s,there.find(x=>x.v.ref===peer))
 }
 mates(s,x){for(const [p,q] of [[s,x],[x,s]]){p.v.mates=[...new Set([...(p.v.mates||[]),q.v.ref])].slice(-6);this.keep(p)}}
 // 🤝 الاثنين يضغطون وهم بنفس الغرفة، وبعدها يصيرون ربع. اللي ما فعّل «ربعي» ما يصير له شي.
 async pal(s,id){
  const v=s.v,now=Date.now(),x=this.group(v.room).find(x=>x.v.id===id&&x!==s);if(!x||x.off||!this.db||now-(s.asked||0)<600||v.mates?.includes(x.v.ref))return;s.asked=now;
  if(!PLAYER.test(v.ref)||!PLAYER.test(x.v.ref))return emit(s,{t:'pals',id,ok:false});
  v.pal=x.v.ref;this.keep(s);if(x.v.pal!==v.ref)return emit(x,{t:'pal',id:v.id});
  const [a,b]=[v.ref,x.v.ref].sort();let ok=false;
  try{ok=!!await this.db.prepare(`INSERT INTO bonds(a,b,sender,accepted) SELECT ?,?,?,1 WHERE (SELECT count(*) FROM crew WHERE player IN(?,?) AND enabled=1)=2
   AND NOT EXISTS(SELECT 1 FROM plaza_blocks WHERE (actor=? AND peer=?) OR (actor=? AND peer=?)) AND (SELECT count(*) FROM bonds WHERE a=? OR b=?)<50 AND (SELECT count(*) FROM bonds WHERE a=? OR b=?)<50
   ON CONFLICT(a,b) DO UPDATE SET accepted=1,updated=unixepoch() RETURNING a`).bind(a,b,v.ref,a,b,a,b,b,a,a,a,b,b).first()}catch{}
  delete v.pal;delete x.v.pal;if(ok)this.mates(s,x);else{this.keep(s);this.keep(x)}
  emit(s,{t:'pals',id:x.v.id,ok});emit(x,{t:'pals',id:v.id,ok});if(ok)this.state(v.room)
 }
 name(s,g,want){
  const taken=new Set(g.filter(x=>x!==s).map(x=>x.v.nick.toLowerCase())),n=want&&!taken.has(want.toLowerCase())?want:'';
  const from=crypto.getRandomValues(new Uint8Array(1))[0]%aliases.length;s.v.nick=n||[...aliases.slice(from),...aliases.slice(0,from)].find(a=>!taken.has(a));return !want||!!n
 }
 resume(s,sid){
  const old=this.held.get(sid)||[...this.all.values()].find(x=>x!==s&&x.v.sid===sid);if(typeof sid!=='string'||!old?.v.room)return emit(s,{t:'end',reason:'expired'});
  clearTimeout(old.timer);this.held.delete(sid);if(this.all.delete(old.ws))try{old.ws.close(1000)}catch{}
  s.v={...old.v,sid:crypto.randomUUID(),away:false};s.node=old.node;this.keep(s);this.state(s.v.room);if(this.rooms.get(s.v.room)?.party)party.emitTables(this,s.v.room,emit)
 }
 still(code){clearTimeout(this.timers.get(code));this.timers.delete(code)}
 clock(code,ms){clearTimeout(this.timers.get(code));this.timers.set(code,setTimeout(()=>this.finish(code),ms))}
 finish(code){
  const c=this.rooms.get(code);if(c?.phase!=='race')return;clearTimeout(this.timers.get(code));this.timers.delete(code);c.phase='result';if(c.party)party.rank(this.group(code),c);this.ctx.storage.put('use',{day:this.day,n:this.used});
  this.state(code)
 }
 // كلهم وصلوا أو طلعوا: خلص السباق.
 settle(code){const c=this.rooms.get(code);if(c?.phase!=='race')return;const g=this.group(code).filter(s=>s.v.on);if(!g.length||g.every(s=>(c.party?s.v.fin:s.v.place)||s.off||s.v.away))this.finish(code)}
 drop(s,reason){
  clearTimeout(s.timer);this.held.delete(s.v.sid);const here=this.all.delete(s.ws),code=s.v.room;
  if(reason&&here)emit(s,{t:'end',reason});if(here)try{s.ws.close(1000)}catch{}
  if(!code)return;const c=this.rooms.get(code),g=this.group(code);
  if(!g.length){clearTimeout(this.timers.get(code));this.timers.delete(code);this.rooms.delete(code);this.numbers.done(code);return}
  if(s.v.cfg){const h=g.find(x=>!x.off)||g[0];h.v.cfg=c;this.keep(h)}
  if(c.party)party.left(this,s,code,emit);this.settle(code);this.state(code)
 }
 lost(s){
  if(!this.all.has(s.ws))return;if(!s.v.room)return void this.all.delete(s.ws);
  // تلفون انقفل أو نت ضعيف: مكانه محفوظ شوي.
  this.all.delete(s.ws);s.off=true;this.held.set(s.v.sid,s);s.timer=setTimeout(()=>this.drop(s),HOLD);
  this.pass(s);this.settle(s.v.room);this.state(s.v.room)
 }
 // اللي غاب يعطي مفاتيح الغرفة لواحد موجود.
 pass(s){if(!s.v.cfg)return;const h=this.group(s.v.room).find(x=>x!==s&&!x.off&&!x.v.away);if(h){h.v.cfg=s.v.cfg;delete s.v.cfg;this.keep(h);this.keep(s)}}
 // اتصال مات بدون ما يبلغنا.
 sweep(code){const old=Date.now()-STALE;for(const s of this.group(code))if(!s.off&&Math.max(s.beat||0,+this.ctx.getWebSocketAutoResponseTimestamp?.(s.ws)||0)<old&&s.beat){try{s.ws.close(1001)}catch{}this.lost(s)}}
 webSocketClose(ws){const s=this.all.get(ws);if(s)this.lost(s);try{ws.close(1000)}catch{}}
 webSocketError(ws){const s=this.all.get(ws);if(s)this.lost(s)}
 webSocketMessage(ws,msg){
  const s=this.all.get(ws);if(!s)return;this.count();const now=Date.now(),v=s.v;
  if(!s.start||now-s.start>=1000){s.start=now;s.n=0}if(++s.n>18||typeof msg!=='string'||msg.length>1400)return;
  let d;try{d=JSON.parse(msg)}catch{return}if(!d||typeof d.t!=='string')return;s.beat=now;
  if(!v.room){if(d.t==='open'||d.t==='enter')return this.enter(s,d);if(d.t==='resume')return this.resume(s,d.sid);return}
  const c=this.rooms.get(v.room);if(!c)return;
  if(c.party&&['sc','mv','fx','pg','game','go','stop','remove'].includes(d.t))return party.message(this,s,c,d,now,emit);if(c.party&&['p','in','done','stage','games'].includes(d.t))return;
  if(d.t==='p'){
   // مكان اللاعب: [وقت، x، y، z، اتجاه، منصة، حالة] أرقام صحيحة، وما ينرسل إلا وقت السباق أو وهو يتمشى بالمدينة.
   if(!(c.phase==='race'&&v.on&&(!c.city||v.in===RACING)||c.city&&!v.in)||now-s.moved<85||!Array.isArray(d.d)||d.d.length!==7||!d.d.every(n=>Number.isInteger(n)&&Math.abs(n)<100000))return;
   s.moved=now;s.node=d.d[5];return this.cast(v.room,{t:'p',i:v.slot,d:d.d},s)
  }
  if(d.t==='bye')return this.drop(s);
  if(d.t==='pal'&&c.kin)return this.pal(s,d.id);
  if(d.t==='up')return this.sweep(v.room);
  if(d.t==='away'){if(!!d.on===!!v.away)return;v.away=!!d.on;this.keep(s);if(v.away)this.pass(s);this.settle(v.room);return this.state(v.room)}
  if(d.t==='in'){
   // دخل باب أو رجع للمدينة. اللي يرجع بنص السباق يطلع من السباق بس، مو من الغرفة.
   const n=int(d.n,RACING);if(!c.city||n===(v.in||0))return;v.in=n;if(c.phase==='race'&&v.on&&!v.place)v.on=false;this.keep(s);this.settle(v.room);return this.state(v.room)
  }
  if(d.t==='quick'){if(now-s.said<900)return;s.said=now;return this.cast(v.room,{t:'quick',id:v.id,n:int(d.n,7)})}
  if(d.t==='nick'){if(now-s.named<900)return;s.named=now;const n=nickname(d.nick);if(!n)return emit(s,{t:'error',reason:'badNick'});if(!this.name(s,this.group(v.room),n))emit(s,{t:'error',reason:'taken'});this.keep(s);return this.state(v.room)}
  if(d.t==='done'){
   // أسرع من المعقول أو قبل ما يوصل آخر منصة ما ينحسب.
   if(c.phase!=='race'||!v.on||v.place||now-c.at<least(c)||s.node!==last(c))return;
   const g=this.group(v.room);v.place=1+g.filter(x=>x.v.place).length;v.ms=now-c.at;this.keep(s);if(v.place===1){c.end=now+LAST;this.clock(v.room,LAST)}
   this.state(v.room);return this.settle(v.room)
  }
  // بالمدينة أي واحد يقدر يبدأ السباق. بغرفة السباق صاحبها بس.
  if(!v.cfg&&!(c.city&&(d.t==='stage'||d.t==='go')))return;
  if(d.t==='stage'&&c.phase!=='race'){
   // مرحلة بناها طفل: نص قصير نفحصه بنفس قواعد اللعبة، وما ينحفظ بعد الغرفة.
   if(d.map!==undefined&&!isMade(d.map))return;if(this.group(v.room).some(x=>level(x.v.maps)<wants(d.map,int(d.n,STAGES.length-1))))return emit(s,{t:'error',reason:'old'});
   c.map=d.map||'';c.stage=int(d.n,STAGES.length-1);c.phase='lobby';return this.state(v.room)}
  if(d.t==='go'&&c.phase!=='race'){
   const g=this.group(v.room).filter(x=>!x.off&&(!c.city||!x.v.away&&(!x.v.in||x.v.in===RACING)));if(!g.includes(s))return;c.phase='race';c.round++;c.at=now+3500;c.end=0;for(const x of this.group(v.room)){x.v.on=g.includes(x);if(c.city&&x.v.on)x.v.in=RACING;x.v.place=x.v.ms=0;x.node=0;this.keep(x)}
   this.clock(v.room,LONG);return this.state(v.room)
  }
  if(d.t==='stop'&&c.phase==='race')return this.finish(v.room);
  if(d.t==='remove')return this.kick(s,c,d.id);
  // غرفة ربع كانت بتحدي القفز ورجعت تختار لعبة ثانية.
  if(d.t==='games'&&c.kin){this.still(v.room);for(const x of this.group(v.room)){x.v.on=false;x.v.place=x.v.n=0;this.keep(x)}Object.assign(c,{party:true,phase:'lobby',game:'',map:''});return this.state(v.room)}
 }
 kick(s,c,id){const x=this.group(s.v.room).find(x=>x.v.id===id&&x!==s);if(x){c.out=[...c.out.slice(-11),x.v.device];this.drop(x,'removed')}}
}
