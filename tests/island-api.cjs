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
  const r=await worker.fetch(new Request(origin+'/api/'+path,{method:'POST',headers:{Origin:origin,'Content-Type':'application/json','Content-Length':String(Buffer.byteLength(body)),cookie:admin?'__Host-sgOwner='+owner:''},body}),{GIFTS:{prepare}});
  assert.equal(r.status,status,path+' '+(data.action||'')+' HTTP '+r.status);return r.json()
 }
 const act=(auth,action,opts={},s=200)=>post('cloud/island',{auth,action,...opts},false,s);
 const panel=(auth,received=[])=>post('cloud/panel',{auth,rev:1,stats:{done:1,made:1,sold:0,coins:1,gems:0,items:[]},received});
 const event={theme:'stars',code:'',hours:1,delay:0,coins:50,gems:2,extras:['royal'],op:key(16)};
 await post('events',event,false,403);
 for(const auth of [a,b]){await post('cloud/save',{auth,rev:0,body:key(64),op:key(16)});await panel(auth)}
 await post('events',event,true);await post('events',event,true);
 let first=await panel(a),second=await panel(b);
 assert.equal(first.gifts.length,1);assert.equal(second.gifts.length,1);assert.notEqual(first.gifts[0].id,second.gifts[0].id);
 assert.equal((await panel(a,[first.gifts[0].id])).gifts.length,0);assert.equal((await panel(a)).gifts.length,0);
 await post('events',{op:event.op,stop:true},true);
 assert.equal((await panel(b)).gifts.length,1);assert.equal((await panel(b)).events.length,0);
 const promo={...event,code:'STAR42',op:key(16)};
 await post('events',promo,true);await post('events',{...promo,op:key(16)},true,409);
 await act(a,'redeem',{code:'LATE'},404);
 for(let i=0;i<2;i++)await act(a,'redeem',{code:promo.code});
 assert.equal((await panel(a)).gifts.length,1);
 await post('events',{op:promo.op,stop:true},true);await act(b,'redeem',{code:promo.code},404);
 await post('events',{...event,delay:4,op:key(16)},true);assert.equal((await panel(a)).events.length,0);
 console.log('broadcast, delayed campaign, code, idempotency, acknowledgement and stop OK');
 for(const [auth,elapsed] of [[a,12000],[b,7000],[b,17000]]){
  const {ticket}=await act(auth,'start');await act(auth,'finish',{ticket},409);
  db.prepare('UPDATE island_race SET start_ms=start_ms-? WHERE ticket=?').run(elapsed,ticket);
  await act(auth,'finish',{ticket});await act(auth,'finish',{ticket},409)
 }
 const board=await act(b,'board');assert.equal(board.mine.place,1);assert.ok(board.mine.ms<10000);assert.equal(board.rows.length,2);
 assert.ok(!JSON.stringify(board).includes(hash('sg-account-v1:'+b)));
 db.exec('UPDATE island_race SET week=week-1');
 await act(b,'board');await act(b,'board');assert.deepEqual((await panel(b)).gifts.map(g=>g.gems).sort((x,y)=>x-y),[2,10]);
 await act(b,'start');await act(b,'leave');assert.equal((await act(b,'board')).rows.length,0);
 console.log('race timer, replay, best time, withdrawal, rollover and one podium gift OK');
 const report=()=>post('dashboard',{},true);
 const r={seconds:35,stage:2,lost:true,run:key(16)};
 await act(a,'stats',r);await act(a,'stats',r);db.exec('UPDATE island_rounds SET day=day-1');
 await act(a,'stats',{...r,run:key(16)});await act(b,'stats',{...r,run:key(16),lost:false});
 const x=(await report()).island;assert.deepEqual(x.totals,{players:2,duration:105,rounds:3,repeat_players:1});assert.equal(x.stages[0].losses,2);
 await act(a,'clear');assert.equal((await report()).island.totals.players,1);
 for(const auth of [a,b])await post('cloud/remove',{auth,rev:1});
 for(const name of ['island_race','island_rounds','inbox'])assert.equal(db.prepare('SELECT count(*) AS n FROM '+name).get().n,0);
 console.log('optional duration, return, stage losses, deletion cascades OK')
})().catch(e=>{console.log(e.message.slice(0,300),e.stack.split('\n').filter(l=>l.includes('island-api.cjs:')).slice(-2));process.exit(1)})
