// Isolated temporary profiles. Never join an existing public room or contact a user.
if(!process.argv.includes('--live-test'))throw Error('Requires --live-test');
const crypto=require('node:crypto'),assert=require('node:assert/strict'),WS=require('ws');
const base='https://slime-giants.pages.dev',rnd=n=>crypto.randomBytes(n).toString('hex');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const profiles=[],sockets=[];
async function call(auth,path,data={},expected=200){
 const res=await fetch(base+'/api/cloud/'+path,{method:'POST',headers:{'Content-Type':'application/json',Origin:base},body:JSON.stringify({auth,...data}),signal:AbortSignal.timeout(14000)});
 assert.equal(res.status,expected,path+' '+(data.action||'')+' HTTP '+res.status);return res.json()
}
const panel=auth=>call(auth,'panel',{rev:1,stats:{done:0,coins:0,gems:0,made:0,sold:0,items:[]}});
const crew=(auth,action,data={})=>call(auth,'crew',{action,...data});
async function until(fn,msg){
 for(let i=0;i<180;i++){if(fn())return;await sleep(60)}throw Error(msg)
}
async function peer(){
 const w=new WS('wss://slime-giants.pages.dev/api/plaza',{origin:base});
 sockets.push(w);w.packets={};w.post=(t,d={})=>w.send(JSON.stringify({t,...d}));
 w.on('message',m=>{const d=JSON.parse(m);w.packets[d.t]=d;if(d.t==='error'||d.t==='end')console.log(d.t,d.reason)});
 w.on('error',()=>console.log('Connection unavailable'));
 await until(()=>w.packets.list,'initial socket');return w
}
(async()=>{
 try{
  for(let n=0;n<2;n++){
   const auth=rnd(32);
   await call(auth,'save',{op:rnd(16),body:rnd(64),rev:0});profiles.push(auth);
   await panel(auth);await crew(auth,'on',{home:{pet:n}})
  }
  const [a,b]=profiles,A=(await crew(a,'list')).id,B=(await crew(b,'list')).id;
  assert(A&&B&&A!==B);
  await crew(a,'request',{to:B});await crew(b,'accept',{to:A});
  await crew(a,'parcel',{to:B,item:1});assert((await panel(b)).gifts.some(x=>x.extras==='flower'));
  const x=await peer(),y=await peer(),state=s=>s.packets.state,game=s=>s.packets.tables?.game;
  x.post('create',{mode:'private',max:2,resume:true,pass:(await crew(a,'pass')).pass});
  await until(()=>state(x),'private room');
  const code=state(x).code;
  await crew(a,'invite',{to:B,room:code,game:0});
  assert.equal((await crew(b,'list')).friends[0].room,code);
  y.post('enter',{code,resume:true,pass:(await crew(b,'pass')).pass});
  await until(()=>state(x).pending.length===1,'pending');x.post('accept',{id:state(x).pending[0].id});
  await until(()=>state(y),'admission');
  y.post('visit',{id:state(x).me});
  await until(()=>state(x).players.some(p=>p.area===state(x).me),'shared house');
  const pg=(s,op,n,turn)=>s.post('pg',{op,n,id:state(x).me,turn});
  pg(x,'make',0);await until(()=>game(x),'make');pg(y,'join');await until(()=>game(x).players.length===2,'join');
  pg(x,'start',0);await until(()=>game(y)?.phase==='play','start');
  for(let i=0;i<6;i++){
   for(const s of [x,y])pg(s,'play',game(s).fruit,i);
   await until(()=>[x,y].every(s=>game(s).players.every(p=>p.score===i+1)),'play')
  }
  await sleep(700);assert.equal((await crew(a,'list')).wins.filter(w=>w.game===0&&w.wins===1).length,2);
  console.log('Private test pair, inbox gift, invite, shared house, synced game, league OK');
  pg(y,'leave');await until(()=>!game(y),'exit');pg(x,'leave');await until(()=>!game(x),'exit host');
  pg(x,'make',7);await until(()=>game(x),'create Ludo');pg(y,'join');await until(()=>game(x).players.length===2,'join Ludo');
  pg(x,'start',6);await until(()=>game(y)?.phase==='play','start Ludo');
  const sid=state(y).sid;y.close();
  await until(()=>game(x).players[1].bot,'bot substitution after grace period').catch(async()=>{
   await sleep(11000);await until(()=>game(x).players[1].bot,'missing substitute')
  });
  const z=await peer();z.post('resume',{sid});
  await until(()=>game(z)?.i===1&&!game(z).players[1].bot,'reclaim Ludo seat');
  console.log('Bot handover and private seat restoration after 20 seconds OK');
  x.post('endRoom');await until(()=>x.packets.end,'private room closed')
 }finally{
  sockets.forEach(w=>w.close());
  for(const id of profiles){
   for(let retry=0;retry<3;retry++){
    try{
     const r=await call(id,'pull',{rev:0});
     await call(id,'remove',{rev:r.revision});
     await call(id,'pull',{rev:0},404);console.log('Temporary profile removed and verified');break
    }catch{await sleep(500);if(retry===2)process.exitCode=1}
   }
  }
 }
})().catch(e=>{console.error(e.message);process.exitCode=1})
