import {audience} from './mafia.mjs';
import {action,tables,leftTable} from './tables.mjs';
// Transient room directory. Only membership/game state goes in hibernation attachments.
// Text and voice are forwarded to opted-in sockets and never put in storage or logs.
const int=(n,max,min=0)=>Number.isInteger(n)&&n>=min&&n<=max?n:min;
const key=()=>Array.from(crypto.getRandomValues(new Uint8Array(10)),n=>'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[n%32]).join('');
const aliases='فستق توت لوز مشمش مانجو خوخ بندق فراولة كيوي كرز عنب موز بطيخ جوز ليمون تين رمان تمر عسل سكر فلفل نعناع قرفة زعفران'.split(' ');
function nickname(raw){
 if(typeof raw!=='string'||raw.length>36)return '';
 const n=raw.normalize('NFKC').trim().replace(/ +/g,' ');
 if(!/^[a-zA-Zء-غف-ي ]{2,12}$/.test(n)||/https?|www|سناب|انستا|واتس|إدارة|ادارة|المشرف|admin|moderator/i.test(n.replaceAll(' ','')))return '';
 return n
}
function assign(v,others,requested){
 const taken=new Set(others.map(x=>(x.v.p.nick||aliases[x.v.slot]).toLowerCase()));
 if(requested&&taken.has(requested.toLowerCase()))return false;
 v.p.nick=requested||aliases.slice(v.slot).concat(aliases.slice(0,v.slot)).find(n=>!taken.has(n.toLowerCase()));
 return true
}
function style(d={}){
 const l=d.look||{},v=d.home||{},look={sk:int(l.sk,5),hc:int(l.hc,5)};
 for(const k of ['b','ey','hd','mo','hn','out','hat','acc'])look[k]=typeof l[k]==='string'&&/^[a-z]{1,14}$/.test(l[k])?l[k]:'';
 return {look,col:int(d.col,5),home:{zone:int(v.zone,3),vip:int(v.vip,3),layout:Array.from({length:6},(_,i)=>int(v.layout?.[i],9)),pet:int(v.pet,60),stage:int(v.stage,4),decor:int(v.decor,63),display:int(v.display,255),album:int(v.album,255),
 paints:Array.isArray(v.paints)?v.paints.filter(x=>typeof x==='string'&&/^#[a-f0-9]{6}$/i.test(x)).slice(0,4):[]}}
}
function text(v){
 if(typeof v!=='string')return '';
 const s=v.normalize('NFKC').replace(/[\p{C}\p{M}ـ]/gu,'').trim();
 if(!s||s.length>60||/[\p{N}@:/\\._+]|https?|www|snapchat|whatsapp|انستا|واتس|سناب|رقمي|عنواني/iu.test(s))return '';
 return s
}
const emit=(s,d)=>{try{s.ws.send(typeof d==='string'||d instanceof ArrayBuffer?d:JSON.stringify(d))}catch{}};
const close=(s,reason)=>{emit(s,{t:'end',reason});try{s.ws.close(1000)}catch{}};
const save=s=>s.ws.serializeAttachment(s.v);
const member=s=>s.v.room&&!s.v.pending;
const LIMIT=24;
// Listed rooms are open to strangers, so they only carry ready phrases, moves and emoji.
// Writing and voice need a private, invite-only room as well as the parent's setting.
const allowed=(v,mode)=>mode==='private'?v.policy??3:0;
export class Square{
 constructor(ctx,env){
  this.db=env?.GIFTS;this.resumes=new Map();
  this.ctx=ctx;this.all=new Map();
  for(const ws of ctx.getWebSockets()){
   const v=ws.deserializeAttachment();
   if(v&&ws.readyState===1)this.all.set(ws,{ws,v})
  }
 }
 async verified(s,d){
  if(s.checking)return;
  s.checking=true;
  try{
   const v=s.v,token=d.pass;
   const device=typeof d.device==='string'&&/^[a-f0-9]{16}$/.test(d.device)?d.device:key();
   if(token){
    if(typeof token!=='string'||!/^[a-f0-9]{32}$/.test(token))throw Error();
    const auth=await this.db.prepare('UPDATE crew SET pass=NULL WHERE pass=? AND expires>unixepoch() RETURNING player,policy').bind(token).first();
    if(!auth)throw Error();
    v.ref=auth.player;v.policy=auth.policy
   }else{
    const digest=await crypto.subtle.digest('SHA-256',new TextEncoder().encode('guest:'+device));
    v.ref='g'+Array.from(new Uint8Array(digest).slice(0,12),x=>x.toString(16).padStart(2,'0')).join('');v.policy=3
   }
   const rows=await this.db.prepare('SELECT peer FROM plaza_blocks WHERE actor=? UNION SELECT actor AS peer FROM plaza_blocks WHERE peer=? UNION SELECT peer FROM plaza_bans WHERE peer=?').bind(v.ref,v.ref,v.ref).all();
   if(!this.all.has(s.ws)||v.room)return;
   const peers=d.t==='enter'?this.group(d.code):[];
   if(rows.results.some(x=>x.peer===v.ref||peers.some(p=>p.v.ref===x.peer)))return emit(s,{t:'error',reason:'denied'});
   if(d.resume===true)v.sid=crypto.randomUUID();
   this.enter(s,{...d,device})
  }catch{emit(s,{t:'error',reason:'check'})}finally{s.checking=false}
 }
 async moderate(s,target,d){
  const actor=s.v.ref,peer=target?.v.ref;
  if(!actor||!peer||peer===actor)return emit(s,{t:'error',reason:'busy'});
  if(d.t==='block'){
   await this.db.batch([this.db.prepare('INSERT OR IGNORE INTO plaza_blocks(actor,peer) VALUES(?,?)').bind(actor,peer),
    this.db.prepare('DELETE FROM bonds WHERE a=? AND b=?').bind(...[actor,peer].sort()),
    this.db.prepare('DELETE FROM invites WHERE (sender=? AND target=?) OR (sender=? AND target=?)').bind(actor,peer,peer,actor)]);
   return this.remove(s,'blocked')
  }
  const row=await this.db.prepare('INSERT INTO plaza_flags(actor,peer,reason) SELECT ?,?,? WHERE (SELECT count(*) FROM plaza_flags WHERE actor=? AND created>unixepoch()-86400)<8 RETURNING id').bind(actor,peer,int(d.reason,3),actor).first();
  if(!row)return emit(s,{t:'error',reason:'slow'});
  emit(s,{t:'reported'})
 }
 async award(ps,b){
  if(!this.db||ps.length<2||new Set(ps.map(x=>x.v.ref)).size<2)return;
  const week=Math.floor((Math.floor((Date.now()+10800000)/86400000)+4)/7);
  const winners=new Set(ps.filter(x=>b.kind===6?(b.roles[x.v.seat.i]===0)===b.mafiaWon:b.win?.includes(x.v.seat.i)).map(x=>x.v.ref));
  const jobs=[...winners].filter(id=>id?.length===10).map(id=>this.db.prepare(`INSERT INTO weekly_wins(player,week,game,wins)
    SELECT player,?,?,1 FROM crew WHERE player=? AND enabled=1 ON CONFLICT(player,week,game) DO UPDATE SET wins=min(wins+1,999)`).bind(week,b.kind,id));
  if(jobs.length)await this.db.batch(jobs)
 }
 // Hold a disconnected seat briefly. For Mafia and Ludo a bot can then
 // take over while the owner of the private resume ticket can still return.
 disconnect(s){
  const v=s.v;
  if(s.timer)return;
  if(!v.sid||!v.seat||s.explicit)return this.remove(s);
  v.listen=v.chat=false;s.until=0;
  const sid=v.sid,entry={s};this.resumes.set(sid,entry);
  s.timer=setTimeout(()=>{
   const group=this.group(v.room).filter(x=>x.v.seat?.id===v.seat?.id);
   const board=group.find(x=>x.v.board)?.v.board;
   if(group.length>1&&board&&[6,7].includes(board.kind)&&!['wait','done'].includes(board.phase)){
    entry.board=board;entry.i=v.seat.i;
    this.remove(s,null,true);
    entry.expire=setTimeout(()=>this.resumes.delete(sid),70000)
   }else this.remove(s)
  },20000)
 }
 resume(s,sid){
  const e=this.resumes.get(sid),old=e?.s,v=old?.v,fail=()=>emit(s,{t:'end',reason:'expired'});
  if(!v||!sid)return fail();
  const group=this.group(v.room),peers=group.filter(x=>x!==old&&member(x));
  const config=group.find(x=>x.v.config)?.v.config;
  if(!config||config.banned.includes(v.device))return fail();
  if(e.board){
   const host=peers.find(x=>x.v.board===e.board),b=e.board;
   if(!host||b.phase==='done'||!b.gone?.includes(e.i)||peers.length>=config.max)return fail();
   v.seat={id:host.v.id,i:e.i,score:0};b.gone=b.gone.filter(i=>i!==e.i);
   if(host.v.seat.i>e.i){
    delete host.v.board;v.board=b;v.seat.id=v.id;
    for(const p of peers)if(p.v.seat?.id===host.v.id)p.v.seat.id=v.id
   }
   v.slot=0;while(peers.some(x=>x.v.slot===v.slot))v.slot++;
   if(!assign(v,peers,v.p.nick))assign(v,peers,'');
   peers.forEach(save)
  }
  clearTimeout(old.timer);clearTimeout(e.expire);this.resumes.delete(sid);
  this.all.delete(old.ws);v.sid=crypto.randomUUID();s.v=v;save(s);this.state(this.group(v.room),true)
 }
 async fetch(req){
  if(req.method==='POST'&&new URL(req.url).pathname==='/suspend'){
   const {player}=await req.json();
   for(const [sid,x] of this.resumes)if(x.s.v.ref===player){clearTimeout(x.expire);this.resumes.delete(sid)}
   for(const x of [...this.all.values()])if(x.v.ref===player)this.remove(x,'denied');
   return new Response('ok')
  }
  if(req.method==='POST'&&new URL(req.url).pathname==='/policy'){
   const {player,policy}=await req.json();
   for(const s of this.all.values())if(s.v.ref===player){
    s.v.policy=policy;s.v.listen=s.v.chat=false;s.until=0;save(s);emit(s,{t:'policy',policy:allowed(s.v,this.modeOf(s.v.room))})
   }
   for(const {s} of this.resumes.values())if(s.v.ref===player)s.v.policy=policy;
   return new Response('ok')
  }
  if(req.headers.get('Upgrade')?.toLowerCase()!=='websocket')return new Response(null,{status:400});
  if(this.all.size>=500)return new Response(null,{status:503});
  const [client,ws]=Object.values(new WebSocketPair());
  this.ctx.acceptWebSocket(ws);
  const s={ws,v:{id:key()}};this.all.set(ws,s);save(s);this.list(s);
  return new Response(null,{status:101,webSocket:client})
 }
 modeOf(code){return [...this.all.values()].find(s=>s.v.room===code&&s.v.config)?.v.config.mode}
 group(code){return [...this.all.values()].filter(s=>s.v.room===code)}
 list(one){
  const a=[...this.all.values()],rooms=[];
  for(const {v} of a)if(v.config&&v.config.mode!=='private'){
   const {mode,title,max,game}=v.config,locked=v.config.locked||!!(game&&!game.done);
   rooms.push({mode,title,max,locked,code:v.room,n:a.filter(s=>member(s)&&s.v.room===v.room).length})
  }
  const data=JSON.stringify({t:'list',rooms});
  if(one)emit(one,data);else for(const s of a)if(!s.v.room)emit(s,data)
 }
 state(group,update=false){
  const h=group.find(s=>s.v.config);if(!h)return;
  const {mode,title,max,locked,game}=h.v.config,ps=group.filter(member);
  const players=ps.map(({v})=>({...v.p,id:v.id,slot:v.slot,points:v.points||0,voted:!!v.vote}));
  for(const s of ps)emit(s,{t:'state',sid:s.v.sid,policy:allowed(s.v,mode),code:h.v.room,host:h.v.id,me:s.v.id,mode,title,max,locked,game,players,
   pending:s===h?group.filter(x=>x.v.pending).map(x=>({id:x.v.id,tag:x.v.tag})):[]});
  if(update){this.list();tables(ps,emit)}
 }
 broadcast(ps,d,filter=()=>true){
  const data=JSON.stringify(d);for(const x of ps)if(member(x)&&filter(x.v))emit(x,data)
 }
 remove(s,reason,bridge=false){
  if(!bridge){clearTimeout(s.timer);this.resumes.delete(s.v.sid)}
  if(!this.all.delete(s.ws))return;
  if(reason)close(s,reason);
  const v=s.v;if(!v.room)return;
  const group=this.group(v.room),ps=group.filter(member);
  if(!ps.length){
   for(const x of group){this.all.delete(x.ws);close(x,'closed')}
   return this.list()
  }
  for(const x of ps)if(x.v.p.area===v.id){delete x.v.p.area;save(x)}
  if(v.seat){leftTable(ps,s);ps.forEach(save)}
  if(v.config){ps[0].v.config=v.config;delete v.config;save(ps[0])}
  const h=ps.find(x=>x.v.config);
  if(h?.v.config.game&&!v.pending)this.reset(ps,h);
  this.state(group,true)
 }
 webSocketClose(ws){const s=this.all.get(ws);if(s)this.disconnect(s);try{ws.close(1000)}catch{}}
 webSocketError(ws){const s=this.all.get(ws);if(s)this.disconnect(s)}
 approve(s,ps){
  const v=s.v;v.pending=false;v.slot=0;while(ps.some(x=>x.v.slot===v.slot))v.slot++;
  if(!assign(v,ps,v.p.nick))assign(v,ps,'');
  v.p.x=450+((v.slot%5)-2)*60;v.p.y=245+((Math.floor(v.slot/5)+2)%5-2)*58;
  if(!v.slot)v.p.x=450;
  else if(v.slot===2)v.p.x=330;
  save(s)
 }
 enter(s,d){
  const v=s.v,create=d.t==='create';
  const code=create?key():String(d.code),group=this.group(code),ps=group.filter(member);
  const fail=reason=>emit(s,{t:'error',reason});
  const h=group.find(x=>x.v.config),cfg=h?.v.config;
  if(!create){
   if(!cfg)return fail('missing');
   if(cfg.locked||cfg.game&&!cfg.game.done)return fail('locked');
   if(ps.length>=cfg.max)return fail('full');
   if(group.length-ps.length>=12)return fail('busy')
  }else if([...this.all.values()].filter(x=>x.v.config).length>=64)return fail('busy');
  v.device=typeof d.device==='string'&&/^[a-f0-9]{16}$/.test(d.device)?d.device:key();
  if(cfg?.banned.includes(v.device))return fail('denied');
  Object.assign(v,{room:code,p:{...style(d),nick:nickname(d.nick)},blocked:[],listen:false,chat:false});
  if(create)v.config={mode:['open','ask','private'].includes(d.mode)?d.mode:'private',title:int(d.title,7),max:int(d.max,LIMIT,2),locked:false,banned:[],game:null};
  if(create||cfg.mode==='open'){this.approve(s,ps);if(cfg?.game)this.reset([...ps,s],h)}
  else{v.pending=true;v.tag=key().slice(0,4);save(s);emit(s,{t:'wait',tag:v.tag})}
  this.state([...group,s],true)
 }
 reset(ps,h){
  h.v.config.game=null;
  for(const x of ps){delete x.v.vote;delete x.v.points;save(x)}
 }
 // Two speakers per room. Allow late packets to arrive together after network jitter.
 reserve(s,ps,now,seq){
  if(!s.v.listen||ps.filter(x=>x!==s&&x.until>now).length>=2){
   emit(s,{t:'busyMic',seq});return false
  }
  s.seq=seq;s.since=now;s.frames=0;s.until=now+1600;
  return true
 }
 voice(s,data,ps,now){
  if(!ps.length||!s.v.listen||data.byteLength!==2560)return;
  // Keep earlier clients working, including press-and-hold microphones.
  if(!(s.until>now)){
   if(s.modern)return emit(s,{t:'busyMic',seq:s.seq});
   if(!this.reserve(s,ps,now,0))return
  }
  // Each frame holds 80 ms at 16 kHz. Bound excessive bursts, not packet spacing.
  if(now-s.since>11000||s.frames>=Math.floor((now-s.since)/80)+9)return;
  s.frames++;s.until=now+950;
  const packet=new Uint8Array(2561);packet[0]=s.v.slot;packet.set(new Uint8Array(data),1);
  for(const x of ps)if(x!==s&&x.v.listen&&!x.v.blocked.includes(s.v.id))emit(x,packet.buffer)
 }
 webSocketMessage(ws,msg){
  const s=this.all.get(ws);if(!s)return;
  const v=s.v,now=Date.now();
  if(!s.start||now-s.start>=1000){s.start=now;s.count=0}
  if(++s.count>36)return;
  if(typeof msg!=='string'){
   if(member(s))this.voice(s,msg,audience(this.group(v.room).filter(member),s),now);
   return
  }
  if(msg.length>1600)return;
  let d;try{d=JSON.parse(msg)}catch{return}
  if(!d||typeof d.t!=='string')return;
  const t=d.t;
  if(!v.room){
   if(t==='resume')return this.resume(s,d.sid);
   if(t==='list'&&!(now-s.listAt<1200)){s.listAt=now;return this.list(s)}
   if((t==='create'||t==='enter')&&!(now-s.enterAt<650)){s.enterAt=now;return this.verified(s,d)}
   return
  }
  if(t==='bye'){s.explicit=true;return this.remove(s)}
  if(v.pending)return;
  const group=this.group(v.room),ps=group.filter(member),h=ps.find(x=>x.v.config);
  if(!h)return;
  const cfg=h.v.config,g=cfg.game,target=group.find(x=>x.v.id===d.id);
  const peers=['pose','quick','say','micStart'].includes(t)?audience(ps,s):ps;
  if(!peers.length)return t==='micStart'?emit(s,{t:'busyMic',seq:d.seq}):undefined;
  if(t==='nick'&&v.seat&&ps.find(x=>x.v.id===v.seat.id)?.v.board?.roles)return;
  const cast=data=>this.broadcast(peers,{...data,id:v.id},q=>!q.blocked.includes(v.id));
  const limited=(k,n)=>{if(now-s[k]<n)return true;s[k]=now;return false};
  if((t==='block'||t==='report')&&target&&member(target)&&s!==target&&!limited('reportAt',900))return this.moderate(s,target,d).catch(()=>emit(s,{t:'error',reason:'busy'}));
  if(t==='pg'){
   if(g&&!g.done)return emit(s,{t:'error',reason:'finishRound'});
   if(d.op==='leave'&&v.seat)s.until=0;
   const board=ps.find(x=>x.v.id===s.v.seat?.id)?.v.board,previous=board?.phase;
   action(ps,s,d,emit,save);
   if(d.op==='play'&&previous!=='done'&&board?.phase==='done'){
    this.ctx.waitUntil(this.award(ps.filter(x=>x.v.seat?.id===s.v.seat.id),board).catch(()=>emit(s,{t:'error',reason:'league'})))
   }
   for(const x of ps)if(x.until&&!audience(ps,x).length)x.until=0;
   return
  }
  if(t==='visit'&&(!d.id||!limited('visitAt',250))){
   if(d.id&&(!target||!member(target)||v.blocked.includes(d.id)))return;
   v.p.area=target?.v.id||'';save(s);return this.state(group)
  }
  if(t==='walk'&&!limited('walkAt',100)){
   v.p.x=int(d.x,875,25);v.p.y=int(d.y,485,118);save(s);
   return this.broadcast(ps,{t,x:v.p.x,y:v.p.y,id:v.id})
  }
  if(t==='pose'&&!limited('poseAt',400)){
   v.p.pose=int(d.n,15);save(s);return cast({t,n:v.p.pose})
  }
  if(t==='quick'&&!limited('quickAt',1000))return cast({t,n:int(d.n,23)});
  if(t==='say'&&v.chat){
   if(limited('sayAt',1450))return emit(s,{t:'error',reason:'slow'});
   const m=text(d.m);if(!m)return emit(s,{t:'error',reason:'filter'});
   return this.broadcast(peers,{t,id:v.id,m},q=>q.chat&&!q.blocked.includes(v.id))
  }
  if(t==='nick'){
   const value=nickname(d.nick);
   if(limited('nameAt',900))return emit(s,{t:'error',reason:'slow'});
   if(!value&&d.nick!=='')return emit(s,{t:'error',reason:'badNick'});
   if(!assign(v,ps.filter(x=>x!==s),value))return emit(s,{t:'error',reason:'taken'});
   save(s);emit(s,{t:'nickSaved',value});return this.state(group)
  }
  if(t==='micStart'){
   const seq=int(d.seq,2147483647,1);s.modern=true;
   if(limited('lastRequest',180))return emit(s,{t:'busyMic',seq});
   if(this.reserve(s,peers,now,seq))emit(s,{t:'micReady',seq});
   return
  }
  if(t==='micStop'){if(s.seq===d.seq)s.until=0;return}
  if(t==='prefs'){
   if(!d.listen)s.until=0;
   const may=allowed(v,h.v.config.mode);v.listen=d.listen===true&&!!(may&2);v.chat=d.chat===true&&!!(may&1);save(s);return
  }
  if(t==='mute'&&target&&target!==s){
   v.blocked=v.blocked.filter(k=>k!==d.id&&ps.some(x=>x.v.id===k));if(d.on)v.blocked.push(d.id);save(s);return
  }
  if(t==='style'&&!limited('styleAt',450)&&(!g||g.done)){
   Object.assign(v.p,style(d));save(s);return this.state(group)
  }
  if(t==='hit'&&g?.kind===3&&!g.done&&d.turn===g.turn&&!limited('hitAt',380)){
   v.points=(v.points||0)+1;save(s);g.turn++;g.star=Math.floor(Math.random()*6);
   if(v.points>=5){g.done=true;g.winners=[v.id]}
   save(h);return this.state(group,g.done)
  }
  if(t==='vote'&&g&&g.kind!==3&&!g.done&&target&&member(target)&&s!==target&&!v.vote){
   v.vote=d.id;save(s);
   if(ps.every(x=>x.v.vote)){
    const points=ps.map(x=>ps.filter(y=>y.v.vote===x.v.id).length);
    g.done=true;g.winners=ps.filter((x,i)=>points[i]===Math.max(...points)).map(x=>x.v.id);save(h)
   }
   return this.state(group,g.done)
  }
  if(s!==h)return;
  if(t==='endRoom'){
   for(const x of group){this.all.delete(x.ws);close(x,'closed')}return this.list()
  }
  if(t==='lock'){
   cfg.locked=!!d.on;save(s);
   if(cfg.locked)for(const x of group)if(x.v.pending){this.all.delete(x.ws);close(x,'locked')}
   return this.state(this.group(v.room),true)
  }
  if(t==='accept'&&target?.v.pending&&!cfg.locked&&(!g||g.done)&&ps.length<cfg.max){
   this.approve(target,ps);if(g)this.reset([...ps,target],h);
   if(ps.length+1===cfg.max)for(const x of group)if(x.v.pending){this.all.delete(x.ws);close(x,'full')}
   return this.state(this.group(v.room),true)
  }
  if(t==='remove'&&target&&target!==s){
   cfg.banned=[...cfg.banned.slice(-11),target.v.device];save(h);return this.remove(target,'denied')
  }
  if(t==='round'&&ps.some(x=>x.v.seat))return emit(s,{t:'error',reason:'tables'});
  if(t==='round'&&ps.length>1&&!group.some(x=>x.v.pending)&&(!g||g.done)){
   this.reset(ps,h);cfg.game={kind:int(d.n,3),done:false,turn:0,star:Math.floor(Math.random()*6)};save(h);return this.state(group,true)
  }
  if(t==='cancel'&&g){this.reset(ps,h);return this.state(group,true)}
 }
}
export default {fetch(){return new Response(null,{status:404})}}
