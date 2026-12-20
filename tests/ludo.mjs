import assert from 'node:assert/strict';
import {action,leftTable,tables} from '../plaza/tables.mjs';
import {startLudo,ludoView,ludoAction} from '../plaza/ludo.mjs';
const B={},begin=(n=4,mode=5)=>{for(const k of Object.keys(B))delete B[k];startLudo(B,n,mode)};
const send=(i,j,step=B.steps)=>ludoAction(B,i,j,step);
const play=(die,index=0)=>{B.die=die;assert(send(B.turn,index))};
const team=(a,b)=>B.order[a]%2===B.order[b]%2;
const original=Math.random;
try{
 begin();assert(!send(1,4)&&!send(0,2)&&!send(0,4,-1));
 Math.random=()=>0;send(0,4);assert.deepEqual(B.rolls,[1,1,1]);assert.equal(B.turn,1);
 Math.random=()=>.999;send(1,4);assert.equal(B.pins[1][0],0);assert.equal(B.turn,1);
 send(1,4);assert.equal(B.die,6);assert(!send(1,4));assert(!send(1,2));assert(send(1,1));send(1,4);send(1,0);
 assert.equal(B.turn,2);
 begin();B.pins[0][0]=1;B.pins[1][0]=43;B.pins[2][0]=30;B.pins[3][0]=17;
 play(3);assert.deepEqual(B.pins.map(x=>x[0]),[4,-1,30,-1]);
 begin();B.pins[0][0]=3;B.pins[1][0]=47;play(5);assert.equal(B.pins[1][0],47);
 begin();B.pins[0][0]=48;B.pins[1][0]=40;play(5);assert.equal(B.pins[1][0],40);
 begin();B.pins[0]=[55,56,56,56];B.die=2;assert(!send(0,0));play(1);assert.equal(B.phase,'play');
 B.turn=0;B.pins[2]=[55,56,56,56];play(1);assert.deepEqual(B.win,[0,2]);assert(!send(0,4));
 begin(2,6);assert(team(0,1));B.pins[0].fill(56);B.pins[1]=[50,56,56,56];play(6);assert.deepEqual(B.win,[0,1]);
}finally{Math.random=original}
const ps=Array.from({length:5},(_,i)=>({v:{id:'P'+i}}));
const emit=(s,d)=>s.g=structuredClone(d.game);
const act=(i,op,n)=>action(ps,ps[i],{op,n,id:'P0',turn:ps[i].g?.steps},emit,()=>{});
act(0,'make',7);for(let i=1;i<5;i++)act(i,'join');
assert(!ps[4].v.seat);act(0,'start',5);act(0,'play',4);
leftTable(ps.slice(1),ps[0]);tables(ps.slice(1),emit);
assert(ps[1].g.host&&ps[1].g.players[0].bot);
act(2,'leave');assert(ps[1].g.players[2].bot);
let rounds=0;
for(const mode of [2,3,4,5,6])for(let humans=1;humans<=(mode===6?2:Math.min(mode,4));humans++){
 for(let n=0;n<12;n++){
  begin(humans,mode);
  const group=ps.slice(0,humans).map((_,i)=>({v:{id:String(i),seat:{i}}}));
  while(B.phase==='play'){
   assert(B.steps<2000);assert(B.turn<humans);
   const g=ludoView(B,group,B.turn);
   assert.equal(new Set(g.players.map(p=>p.colour)).size,g.players.length);
   assert(B.pins.flat().every(x=>x>=-1&&x<=56));
   const step=B.steps,i=B.turn;
   assert(send(i,g.die?g.options[Math.floor(Math.random()*g.options.length)]:4));
   assert(!send(i,4,step));assert(Buffer.byteLength(JSON.stringify(B))<820)
  }
  assert.equal(B.win.length,B.pairs?2:1);assert(B.win.every(i=>B.pins[i].every(x=>x===56)));
  rounds++
 }
}
console.log(rounds,'full races, exact finish, captures, safety, teams, turn enforcement, host transfer and bots OK');
