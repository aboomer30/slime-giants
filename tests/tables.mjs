import {action,matches,leftTable,tables} from '../plaza/tables.mjs';
import assert from 'node:assert/strict';
const all=Array.from({length:6},(_,i)=>({v:{id:String(i)}}));
function emit(s,d){s.state=JSON.parse(JSON.stringify(d)).game}
function act(i,op,n,id){
 const s=all[i],g=s.state,turn=g?.kind===0?g.players[g.i].score:g?.kind===1?g.level:g?.steps;
 action(all,s,{op,n,id,turn},emit,()=>{})
}
function begin(k,n){
 act(0,'make',k);
 for(let i=1;i<n;i++)act(i,'join',0,'0');
 act(0,'start');assert.equal(all[0].state.kind,k)
}
function end(n){
 assert.equal(all[0].state.phase,'done');
 for(let i=n-1;i>=0;i--)act(i,'leave')
}
for(let n=1;n<=4;n++){
 begin(0,n);
 for(let i=0;i<n;i++)for(let j=0;j<6;j++)act(i,'play',all[i].state.fruit);
 end(n);
 begin(1,n);act(0,'play',(all[0].state.tune[0]+1)%4);assert.equal(all[0].state.players[0].score,0);
 for(let j=0;j<3;j++)for(let i=0;i<n;i++)for(const note of all[i].state.tune)act(i,'play',note);
 end(n);
 if(n<2)continue;
 begin(2,n);
 const seeker=all[0].state.seeker;
 for(let i=0;i<n;i++)if(i!==seeker)act(i,'play',i);
 const q=all[seeker];assert.equal(q.state.phase,'seek');assert(q.state.players.every(p=>p.spot===undefined));
 act(seeker,'play',5);act(seeker,'play',4);act(seeker,'play',0);
 end(n);
 for(let j=0;j<25;j++){
  begin(4,n);const a=all[0];let steps=0;
  while(a.state.phase!=='done'){
   assert(++steps<=60);const t=a.state.turn,g=all[t].state;
   assert(g.players.every(p=>!p.hand));const play=g.hand.findIndex(c=>matches(c,g.top));
   act((t+1)%n,'play',play<0?15:play);assert.equal(a.state.steps,steps-1);
   act(t,'play',play<0?15:play)
  }
  end(n)
 }
 begin(5,n);
 for(let step=0;step<6&&all[0].state.phase!=='done';step++){
  const g=all[0].state;
  for(let i=0;i<n;i++){const me=g.players[i];if(!me.caught)act(i,'play',me.pos)}
 }
 end(n);
 if(n<3)continue;
 begin(3,n);
 const spy=all.findIndex(p=>p.state?.impostor);
 assert(spy>=0);assert.equal(all[spy].state.secret,undefined);
 for(let i=0;i<n;i++){
  assert.equal(all[i].state.spy,undefined);assert(!all[i].state.players.some(p=>p.clue!==undefined));act(i,'play',i)
 }
 for(let i=0;i<n;i++)act(i,'play',i===spy?(spy+1)%n:spy);
 assert(!all[0].state.win.includes(spy));end(n)
}
begin(4,4);act(4,'make',0);act(5,'join',0,'4');act(4,'start');
assert.equal(all[1].state.kind,4);assert.equal(all[5].state.kind,0);
leftTable(all.slice(1),all[0]);tables(all.slice(1),emit);
assert.equal(all[1].state.phase,'wait');assert.equal(all[5].state.phase,'play');
console.log('Six other games at all allowed sizes, private views, 75 card rounds, separate tables and owner disconnect OK');

// Solo and undersized groups can always finish against automatic seats.
for(const [i,x] of all.entries()){x.v={id:String(i)};x.state=null}
for(const k of [2,3,4,5])for(const n of [1,2,3])for(const extra of [0,4]){
 const size=extra||Math.max(n,[1,1,2,3,2,2,3][k]);
 act(0,'make',k);
 for(let i=1;i<n;i++)act(i,'join',0,'0');
 act(0,'start',extra);
 const a=all[0];
 for(let rep=0;rep<4;rep++){
  if(rep)act(0,'start',extra);
  assert.equal(a.state.players.length,size);
  assert.equal(a.state.players.filter(p=>p.bot).length,size-n);
  for(let j=0;j<80&&a.state.phase!=='done';j++){
   for(let i=0;i<n&&a.state.phase!=='done';i++){
    const g=all[i].state,p=g.players[i];let x;
    if(k===2)x=g.phase==='hide'?i:g.open.length;
    if(k===3)x=g.phase==='clue'?i:(i+1)%size;
    if(k===4){if(g.turn!==i)continue;x=g.hand.findIndex(c=>matches(c,g.top));if(x<0)x=15}
    if(k===5)x=p.pos;
    act(i,'play',x)
   }
  }
  assert.equal(a.state.phase,'done',JSON.stringify(a.state))
 }
 end(n)
}
console.log('96 rounds with one to three humans and default or four-seat fill OK');

// In the cooperative games an optional full table follows human progress.
// No bot can finish a level on its own or trap slower players.
for(const k of [0,1])for(const n of [1,2,3]){
 act(0,'make',k);
 for(let i=1;i<n;i++)act(i,'join',0,'0');
 act(0,'start',4);
 assert.equal(all[0].state.players.length,4);
 assert(all[0].state.players.every(p=>p.score===0));
 for(let level=1;level<=(k?3:1);level++){
  for(let i=0;i<n;i++){
   const g=all[i].state;
   if(k)for(const key of g.tune)act(i,'play',key);
   else for(let j=0;j<6;j++)act(i,'play',all[i].state.fruit);
   if(i<n-1){
    assert.equal(all[0].state.phase,'play');
    assert(all[0].state.players.filter(p=>p.bot).every(p=>p.score===(k?g.tune.length:6)));
    assert.equal(all[i+1].state.players[i+1].score,0)
   }
  }
 }
 end(n)
}
console.log('Cooperative full tables, 1–3 humans and helpers OK')
