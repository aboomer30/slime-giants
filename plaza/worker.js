// Transient room directory. Only membership/game state goes in hibernation attachments.
// Text and voice are forwarded to opted-in sockets and never put in storage or logs.
const int=(n,max,min=0)=>Number.isInteger(n)&&n>=min&&n<=max?n:min;
const key=()=>Array.from(crypto.getRandomValues(new Uint8Array(10)),n=>'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[n%32]).join('');
function style(d={}){
 const l=d.look||{},v=d.home||{},look={sk:int(l.sk,5),hc:int(l.hc,5)};
 for(const k of ['b','ey','hd','mo','hn','out','hat','acc'])look[k]=typeof l[k]==='string'&&/^[a-z]{1,14}$/.test(l[k])?l[k]:'';
 return {look,col:int(d.col,5),home:{pet:int(v.pet,4),stage:int(v.stage,4),decor:int(v.decor,63),display:int(v.display,255),album:int(v.album,255),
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
export class Square{
 constructor(ctx){
  this.ctx=ctx;this.all=new Map();
  for(const ws of ctx.getWebSockets()){
   const v=ws.deserializeAttachment();
   if(v&&ws.readyState===1)this.all.set(ws,{ws,v})
  }
 }
 fetch(req){
  if(req.headers.get('Upgrade')?.toLowerCase()!=='websocket')return new Response(null,{status:400});
  if(this.all.size>=500)return new Response(null,{status:503});
  const [client,ws]=Object.values(new WebSocketPair());
  this.ctx.acceptWebSocket(ws);
  const s={ws,v:{id:key()}};this.all.set(ws,s);save(s);this.list(s);
  return new Response(null,{status:101,webSocket:client})
 }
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
  for(const s of ps)emit(s,{t:'state',code:h.v.room,host:h.v.id,me:s.v.id,mode,title,max,locked,game,players,
   pending:s===h?group.filter(x=>x.v.pending).map(x=>({id:x.v.id,tag:x.v.tag})):[]});
  if(update)this.list()
 }
 broadcast(ps,d,filter=()=>true){
  const data=JSON.stringify(d);for(const x of ps)if(member(x)&&filter(x.v))emit(x,data)
 }
 remove(s,reason){
  if(!this.all.delete(s.ws))return;
  if(reason)close(s,reason);
  const v=s.v;if(!v.room)return;
  const group=this.group(v.room),ps=group.filter(member);
  if(!ps.length){
   for(const x of group){this.all.delete(x.ws);close(x,'closed')}
   return this.list()
  }
  if(v.config){ps[0].v.config=v.config;save(ps[0])}
  const h=ps.find(x=>x.v.config);
  if(h?.v.config.game&&!v.pending)this.reset(ps,h);
  this.state(group,true)
 }
 webSocketClose(ws){const s=this.all.get(ws);if(s)this.remove(s);try{ws.close(1000)}catch{}}
 webSocketError(ws){const s=this.all.get(ws);if(s)this.remove(s,'closed')}
 approve(s,ps){
  const v=s.v;v.pending=false;v.slot=0;while(ps.some(x=>x.v.slot===v.slot))v.slot++;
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
  Object.assign(v,{room:code,p:style(d),blocked:[],listen:false,chat:false});
  if(create)v.config={mode:['open','ask','private'].includes(d.mode)?d.mode:'private',title:int(d.title,7),max:int(d.max,LIMIT,2),locked:false,banned:[],game:null};
  if(create||cfg.mode==='open'){this.approve(s,ps);if(cfg?.game)this.reset([...ps,s],h)}
  else{v.pending=true;v.tag=key().slice(0,4);save(s);emit(s,{t:'wait',tag:v.tag})}
  this.state([...group,s],true)
 }
 reset(ps,h){
  h.v.config.game=null;
  for(const x of ps){delete x.v.vote;delete x.v.points;save(x)}
 }
 voice(s,data,ps,now){
  // 80 ms mono, 16 kHz, signed 16-bit samples. Only one floor holder per room.
  if(!s.v.listen||data.byteLength!==2560||now-(s.audioAt||0)<45)return;
  if(ps.some(x=>x!==s&&now-x.audioAt<320)||now<s.cool)return emit(s,{t:'busyMic'});
  if(!s.since||now-s.audioAt>500)s.since=now;
  if(now-s.since>10500){s.cool=now+2000;return}
  s.audioAt=now;
  const packet=new Uint8Array(2561);packet[0]=s.v.slot;packet.set(new Uint8Array(data),1);
  for(const x of ps)if(x!==s&&x.v.listen&&!x.v.blocked.includes(s.v.id))emit(x,packet.buffer)
 }
 webSocketMessage(ws,msg){
  const s=this.all.get(ws);if(!s)return;
  const v=s.v,now=Date.now();
  if(!s.start||now-s.start>=1000){s.start=now;s.count=0}
  if(++s.count>36)return;
  if(typeof msg!=='string'){
   if(member(s))this.voice(s,msg,this.group(v.room).filter(member),now);
   return
  }
  if(msg.length>1600)return;
  let d;try{d=JSON.parse(msg)}catch{return}
  if(!d||typeof d.t!=='string')return;
  const t=d.t;
  if(!v.room){
   if(t==='list'&&!(now-s.listAt<1200)){s.listAt=now;return this.list(s)}
   if((t==='create'||t==='enter')&&!(now-s.enterAt<650)){s.enterAt=now;this.enter(s,d)}
   return
  }
  if(v.pending)return;
  const group=this.group(v.room),ps=group.filter(member),h=ps.find(x=>x.v.config);
  if(!h)return;
  const cfg=h.v.config,g=cfg.game,target=group.find(x=>x.v.id===d.id);
  const cast=data=>this.broadcast(ps,{...data,id:v.id},q=>!q.blocked.includes(v.id));
  const limited=(k,n)=>{if(now-s[k]<n)return true;s[k]=now;return false};
  if(t==='walk'&&!limited('walkAt',100)){
   v.p.x=int(d.x,875,25);v.p.y=int(d.y,485,118);save(s);
   return this.broadcast(ps,{t,x:v.p.x,y:v.p.y,id:v.id})
  }
  if(t==='pose'&&!limited('poseAt',400)){
   v.p.pose=int(d.n,7);save(s);return cast({t,n:v.p.pose})
  }
  if(t==='quick'&&!limited('quickAt',1000))return cast({t,n:int(d.n,9)});
  if(t==='say'&&v.chat){
   if(limited('sayAt',1450))return emit(s,{t:'error',reason:'slow'});
   const m=text(d.m);if(!m)return emit(s,{t:'error',reason:'filter'});
   return this.broadcast(ps,{t,id:v.id,m},q=>q.chat&&!q.blocked.includes(v.id))
  }
  if(t==='prefs'){
   v.listen=d.listen===true;v.chat=d.chat===true;save(s);return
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
  if(t==='round'&&ps.length>1&&!group.some(x=>x.v.pending)&&(!g||g.done)){
   this.reset(ps,h);cfg.game={kind:int(d.n,3),done:false,turn:0,star:Math.floor(Math.random()*6)};save(h);return this.state(group,true)
  }
  if(t==='cancel'&&g){this.reset(ps,h);return this.state(group,true)}
 }
}
export default {fetch(){return new Response(null,{status:404})}}
