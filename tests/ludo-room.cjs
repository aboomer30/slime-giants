// Local-only fixture for wrangler dev tests/plaza-worker.mjs on 8784.
const WS=require('ws'),assert=require('node:assert/strict');
const sleep=n=>new Promise(r=>setTimeout(r,n));
const peers=[];
async function until(test){
 for(let i=0;i<200;i++){if(test())return;await sleep(20)}
 throw Error('Timed out '+test)
}
async function connect(){
 const w=new WS('ws://127.0.0.1:8784/');peers.push(w);
 w.on('message',m=>{const d=JSON.parse(m);w[d.t+'Msg']=d});
 w.post=(t,obj={})=>w.send(JSON.stringify({t,...obj}));
 await until(()=>w.listMsg);return w
}
(async()=>{
 const a=await connect();a.post('create',{mode:'open',max:4});
 await until(()=>a.stateMsg);const {code,me:id}=a.stateMsg;
 const game=p=>p.tablesMsg?.game;
 a.post('pg',{op:'make',n:7});await until(()=>game(a));
 for(let i=1;i<4;i++){
  const p=await connect();p.post('enter',{code});await until(()=>p.stateMsg);
  p.post('pg',{op:'join',id});await until(()=>game(p))
 }
 a.post('pg',{op:'start',n:5});await until(()=>peers.every(p=>game(p)?.phase==='play'));
 while(game(a).phase==='play'){
  const {steps,turn,players}=game(a),p=peers[turn],g=game(p);
  assert(steps<2000);assert.equal(g.i,turn);
  for(const x of peers)assert.deepEqual(game(x).players,players);
  p.post('pg',{op:'play',n:g.die?g.options[0]:4,turn:steps});
  await until(()=>peers.every(x=>game(x).steps===steps+1));
  await sleep(14)
 }
 assert.equal(game(a).win.length,2);
 for(const p of peers)assert.deepEqual(game(p).win,game(a).win);
 console.log('All four sockets agree on every move and both winners.',game(a).steps,'actions');
 a.post('endRoom')
})().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>peers.forEach(p=>p.close()))
