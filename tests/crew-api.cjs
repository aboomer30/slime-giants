// Offline SQLite exercise only. Broadcasts never touch production.
const {DatabaseSync}=require('node:sqlite'),assert=require('node:assert/strict'),fs=require('fs'),crypto=require('crypto');
(async()=>{
 const db=new DatabaseSync(':memory:');db.exec(fs.readFileSync('schema.sql','utf8'));
 const worker=(await import('data:text/javascript;base64,'+fs.readFileSync('_worker.js').toString('base64'))).default;
 function prepare(q,args=[]){const st=db.prepare(q);return {bind:(...a)=>prepare(q,a),run:()=>st.run(...args),first:()=>st.get(...args),all:()=>({results:st.all(...args)})}}
 const key=n=>crypto.randomBytes(n).toString('hex'),hash=s=>crypto.createHash('sha256').update(s).digest('hex'),owner=key(32),a=key(32),b=key(32);
 db.prepare('INSERT INTO admins(device) VALUES(?)').run(hash('device:'+owner));
 async function post(path,data,admin=false,status=200){
  const origin='https://slime-giants.pages.dev',body=JSON.stringify(data);
  const r=await worker.fetch(new Request(origin+'/api/'+path,{method:'POST',headers:{Origin:origin,'Content-Type':'application/json','Content-Length':String(Buffer.byteLength(body)),cookie:admin?'__Host-sgOwner='+owner:''},body}),{GIFTS:{prepare,batch:jobs=>jobs.map(x=>x.run())}});
  assert.equal(r.status,status,path+' '+(data.action||'')+' HTTP '+r.status);return r.json()
 }
 const act=(auth,action,opts={},s=200)=>post('cloud/island',{auth,action,...opts},false,s);
 const panel=(auth,received=[])=>post('cloud/panel',{auth,rev:1,stats:{done:1,made:1,sold:0,coins:1,gems:0,items:[]},received});
 const event={theme:'stars',code:'',hours:1,delay:0,coins:50,gems:2,extras:['royal'],op:key(16)};
 await post('events',event,false,403);
 for(const auth of [a,b]){await post('cloud/save',{auth,rev:0,body:key(64),op:key(16)});await panel(auth)}
 const {Square}=await import('../plaza/worker.js');
 const crew=(auth,action,params={},status=200)=>post('cloud/crew',{auth,action,...params},false,status);
 const xa=await crew(a,'on',{home:{pet:1,layout:[5],paints:['#4488ff','bad'],private:'omit'}}),xb=await crew(b,'on');
 const A=xa.id,B=xb.id;
 assert(!xa.friends.length);
 // Four digits: only while the owner's page is open, never your own, and 15 wrong tries an hour stop the child who guesses.
 {const mine=(await crew(a,'code')).code;assert.match(mine,/^[1-9]\d{3}$/);assert.equal((await crew(a,'code')).code,mine);await crew(a,'add',{code:mine},404);await crew(b,'add',{code:'12a4'},400);
  const other=mine==='5555'?'5556':'5555';await crew(b,'add',{code:other},404);assert.deepEqual((await crew(a,'code')).pals,[]);
  db.prepare('UPDATE pal_codes SET until=unixepoch()-1 WHERE player=?').run(A);await crew(b,'add',{code:mine},404);assert.equal((await crew(a,'code')).code,mine,'same digits next time');
  const got=await crew(b,'add',{code:mine});assert.equal(got.player,A);assert.deepEqual((await crew(a,'code')).pals.map(p=>p.player),[B]);
  // الاسم يوصل للربع المقبولين بس، ومو أي نص.
  {const name=v=>db.prepare('INSERT INTO names(account,name) SELECT account,? FROM player_profiles WHERE player=? ON CONFLICT(account) DO UPDATE SET name=excluded.name').run(v,A),seen=async()=>(await crew(b,'list')).friends[0].name;name('أبو سعد');assert.equal(await seen(),'أبو سعد');assert.equal((await crew(b,'near')).friends[0].name,'أبو سعد');for(const v of ['55512345','www.x.com','٥٥٥١٢٣٤٥']){name(v);assert.equal(await seen(),undefined,v)}name('منى 2');assert.equal(await seen(),'منى 2');
   db.prepare('UPDATE bonds SET accepted=0,sender=?').run(A);const ask=(await crew(b,'list')).friends[0];assert(!ask.accepted&&!('name' in ask)&&!JSON.stringify(ask).includes('منى'),JSON.stringify(ask));assert.equal((await crew(b,'near')).friends.length,0);db.prepare('UPDATE bonds SET accepted=1').run();db.prepare('DELETE FROM names').run()}assert.equal((await crew(b,'near')).friends.length,1);
  await crew(a,'block',{to:B});await crew(b,'add',{code:mine},404);await crew(a,'unblock',{to:B});
  for(let i=0;i<12;i++)await crew(b,'add',{code:other},404);await crew(b,'add',{code:mine},429);db.prepare('UPDATE pal_codes SET hour=hour-1').run();await crew(b,'add',{code:mine});await crew(a,'drop',{to:B});assert.equal(db.prepare('SELECT count(*) n FROM bonds').get().n,0)}
 await crew(a,'request',{to:B});await crew(a,'accept',{to:B},403);
 await crew(a,'parcel',{to:B,item:1},403);
 assert.equal((await crew(b,'list')).friends[0].home,undefined);
 await crew(b,'accept',{to:A});
 const p=(await crew(b,'list')).friends[0];assert.equal(p.home.layout[0],5);assert.deepEqual(p.home.paints,['#4488ff']);assert(!p.home.private);
 // SG-87. The built island: accepted friends only, block numbers only, sixty saves a day, and it goes with the friends page.
 {const code='AbC_-9'.repeat(4);assert.equal((await crew(b,'list')).friends[0].isle,0);await crew(b,'isle',{to:A},404);await crew(a,'build',{code,grow:2});assert.equal((await crew(b,'list')).friends[0].isle,1);assert.deepEqual(await crew(b,'isle',{to:A}),{code,grow:2});
  for(const bad of [{code:'<b>hi</b>',grow:0},{code:'منى',grow:0},{code:5,grow:0},{code,grow:4},{code,grow:-1},{code,grow:1.5},{code},{code:'a'.repeat(6001),grow:0}])await crew(a,'build',bad,400);assert.deepEqual(await crew(b,'isle',{to:A}),{code,grow:2});
  db.prepare('UPDATE bonds SET accepted=0').run();await crew(b,'isle',{to:A},403);db.prepare('UPDATE bonds SET accepted=1').run();
  for(let i=0;i<59;i++)await crew(a,'build',{code:'x'+i,grow:1});await crew(a,'build',{code:'late',grow:1},429);assert.equal((await crew(b,'isle',{to:A})).code,'x58');db.prepare('UPDATE kid_isles SET day=day-1').run();await crew(a,'build',{code:'new',grow:3});assert.equal((await crew(b,'isle',{to:A})).code,'new');
  await crew(a,'build',{code:'',grow:0});await crew(b,'isle',{to:A},404);await crew(a,'build',{code:'last',grow:0})}
 // The shop card keeps known shapes of data only; one heart a day, from accepted friends only, and the count goes with the account.
 const S={c:'#ff0000',t:'jelly',seed:3,n:'free text',m:'cat',e:'<b>',g:[['gl_star','#ffffff',1],['x','bad']],h:['bow','No Way'],big:50,extra:{a:1}};
 await crew(a,'pulse',{home:{shop:{k:2,st:'gold',pl:'<i>',t:[S,null,'x'],b:S,note:'text'}}});const shop=(await crew(b,'list')).friends[0].home.shop;
 assert.deepEqual(shop,{k:2,st:'gold',l:0,pl:'',t:[{c:'#ff0000',t:'jelly',seed:3,m:'cat',big:50,h:['bow'],g:[['gl_star','#ffffff',1]]},null,null,null],b:{c:'#ff0000',t:'jelly',seed:3,m:'cat',big:50,h:['bow'],g:[['gl_star','#ffffff',1]]},w:0,n:0});
 for(const [l,n] of [[4,4],[9,0],['x',0]]){await crew(a,'pulse',{home:{shop:{k:1,st:'fort',l}}});assert.equal((await crew(b,'list')).friends[0].home.shop.l,n)}
 for(const bad of [{k:0},{k:9},'x',[],{k:0,b:{c:'red',t:'jelly',big:10}}]){await crew(a,'pulse',{home:{shop:bad}});assert.equal((await crew(b,'list')).friends[0].home.shop,undefined)}
 assert.equal((await crew(b,'heart',{to:A})).loves,1);await crew(b,'heart',{to:A},429);assert.equal((await crew(a,'pulse')).loves,1);let lf=(await crew(b,'list')).friends[0];assert.deepEqual([lf.loves,lf.loved],[1,1]);lf=(await crew(a,'list')).friends[0];assert.deepEqual([lf.loves,lf.loved],[0,0]);
 db.exec('UPDATE hearts SET day=day-1');assert.equal((await crew(b,'list')).friends[0].loved,0);assert.equal((await crew(b,'heart',{to:A})).loves,2);assert.equal((await crew(a,'list')).loves,2);await crew(b,'heart',{to:B},400);
 // Farm: the card keeps only the level and small numbers, one watering a day from a friend, and the rare slime mark passes.
 await crew(a,'pulse',{home:{shop:{fm:{l:3,p:[1,22,'x',-4,99,{a:1}],note:'text'},b:{...S,rr:'moon'}}}});{const s=(await crew(b,'list')).friends[0].home.shop;assert.deepEqual(s.fm,{l:3,p:[1,22,0,0,0,0]});assert.equal(s.b.rr,'moon')}await crew(a,'pulse',{home:{shop:{fm:{l:1,p:'x'}}}});assert.deepEqual((await crew(b,'list')).friends[0].home.shop.fm,{l:1,p:[]});
 await crew(b,'water',{to:A});await crew(b,'water',{to:A},429);assert.equal((await crew(a,'pulse')).waters,1);let wf=(await crew(b,'list')).friends[0];assert.equal(wf.watered,1);assert.equal((await crew(a,'list')).friends[0].watered,0);db.exec('UPDATE waters SET day=day-1');assert.equal((await crew(b,'list')).friends[0].watered,0);await crew(b,'water',{to:A});assert.equal((await crew(a,'list')).waters,2);await crew(b,'water',{to:B},400);
 await crew(a,'invite',{to:B,room:'4821',game:7});
 assert.equal((await crew(b,'list')).friends[0].game,7);
 // The founder badge comes from the server and only an owner device can choose the account
 assert.equal((await crew(b,'list')).friends[0].founder,0);await post('founder',{player:A},false,403);await post('founder',{player:'0000000000'},true,409);assert.deepEqual(await post('founder',{player:A},true),{linked:0});
 assert.equal((await crew(b,'list')).friends[0].founder,1);assert.equal((await crew(a,'list')).friends[0].founder,0);await post('parent/owner',{token:'x'},false,401);
 await crew(a,'parcel',{to:B,item:2});await crew(a,'parcel',{to:B,item:0},429);
 assert.equal((await panel(b)).gifts[0].extras,'jelly');
 await crew(b,'dismiss',{to:A});assert(!(await crew(b,'list')).friends[0].room);
 const work=[];
 const server=new Square({getWebSockets:()=>[],waitUntil:p=>work.push(p)},{GIFTS:{prepare,batch:jobs=>jobs.map(x=>x.run())}});
 let idx=0;
 function peer(){
  const packets={},ws={send(m){if(typeof m==='string'){let d=JSON.parse(m);packets[d.t]=d}},close(){},serializeAttachment(v){assert(Buffer.byteLength(JSON.stringify(v))<2048)}};
  const s={v:{id:'TESTAAAAA'+(++idx)},ws,packets,send:(t,d={})=>server.webSocketMessage(ws,JSON.stringify({t,...d}))};
  server.all.set(ws,s);return s
 }
 const u=peer(),v=peer(),pass=(await crew(a,'pass')).pass;
 await u.send('create',{pass,mode:'open',max:4,resume:true});
 const code=u.v.room;assert(code);
 const dup=peer();await dup.send('enter',{code,pass});assert(!dup.v.room);
 await v.send('enter',{code,resume:true,pass:(await crew(b,'pass')).pass});
 assert.equal(v.v.room,code);
 await server.fetch(new Request('https://internal/policy',{method:'POST',body:JSON.stringify({player:A,policy:0})}));
 await u.send('prefs',{chat:true,listen:true});assert(!u.v.chat&&!u.v.listen);
 const pg=(s,op,n)=>s.send('pg',{op,n,id:u.v.id,turn:s.packets.tables?.game?.players?.[s.v.seat?.i]?.score});
 await pg(u,'make',0);await pg(v,'join');await pg(u,'start');
 for(const x of [u,v])for(let j=0;j<6;j++)await pg(x,'play',x.packets.tables.game.fruit);
 await Promise.all(work);assert.equal((await crew(a,'list')).wins.length,2);
 await pg(v,'leave');await pg(u,'leave');await pg(u,'make',7);await pg(v,'join');await pg(u,'start',6);
 const sid=v.v.sid;
 server.webSocketClose(v.ws);const w=peer();await w.send('resume',{sid});assert.equal(w.packets.tables.game.i,1);assert(!w.v.listen&&!w.v.chat);
 const other=peer();await other.send('resume',{sid});assert(!other.v.room);
 await w.send('report',{id:u.v.id,reason:2});await post('safety',{},false,403);
 const flag=(await post('safety',{},true)).flags[0];assert.equal(flag.player,A);
 await post('safety',{action:'review',id:flag.id,op:'ban'},true);
 const denied=peer();await denied.send('create',{pass:(await crew(a,'pass')).pass});assert(!denied.v.room);
 await post('safety',{action:'review',id:flag.id,op:'allow'},true);
 await crew(b,'block',{to:A});assert.equal((await crew(a,'list')).friends.length,0);
 await crew(a,'request',{to:B},404);await crew(b,'unblock',{to:A});
 await crew(a,'request',{to:B});await crew(b,'off');assert.equal((await crew(a,'list')).friends.length,0);
 console.log('Mutual acceptance, invites, sanitized home, gift limits, cloud pass, league scores, resume, policy, moderation and blocking OK');
})().catch(e=>{console.error(e.message,e.stack?.split('\n').filter(s=>s.length<300).slice(1,5));process.exitCode=1})
