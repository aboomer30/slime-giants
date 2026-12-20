import assert from 'node:assert/strict';
import {action} from '../plaza/tables.mjs';
import {splashPlay} from '../plaza/splash.mjs';
const b={phase:'play',steps:0,color:0,top:0,events:[],discard:[],pile:[25,30,12],turn:0,dir:1};
const ps=[[9,36,7,8,40],[8,25,3],[6,30,20]].map((hand,i)=>({i,hand}));
const play=n=>assert(splashPlay(b,ps,ps[b.turn],n,b.steps));
assert(!splashPlay(b,ps,ps[1],0,0));assert(!splashPlay(b,ps,ps[0],99,0));
assert(!splashPlay(b,ps,ps[0],1,0));assert(!splashPlay(b,ps,ps[0],4,0));
play(0);assert(ps[0].shield);
play(0);assert.equal(ps[2].hand.length,5);assert.equal(b.turn,0);
assert(!splashPlay(b,ps,ps[0],1,0));
play(1);assert.equal(b.turn,2);assert.equal(b.dir,-1);
play(0);assert.equal(b.turn,0);
play(108+3);assert.equal(b.color,3);
play(0);assert.equal(b.turn,1);
assert(!splashPlay(b,ps,ps[1],0,b.steps));play(99);
assert.equal(b.turn,0);
b.turn=2;b.color=0;ps[2].hand=[8,2];ps[1].shield=true;play(0);
assert(!ps[1].shield);assert.equal(b.turn,1);assert(b.events.at(-1).blocked);
let rounds=0,longest=0;
for(let size=2;size<=4;size++)for(let humans=1;humans<=size;humans++)for(let r=0;r<40;r++){
 const pp=Array.from({length:humans},(_,i)=>({v:{id:'s'+i}}));
 const act=(p,op,n,id)=>action(pp,p,{op,n,id,turn:p.g?.steps},(to,d)=>{to.g=structuredClone(d.game)},()=>{});
 const h=pp[0];act(h,'make',8);
 for(const p of pp.slice(1))act(p,'join',0,'s0');
 act(h,'start',size);assert.equal(h.g.players.length,size);
 while(h.g.phase==='play'){
  const p=pp[h.g.turn],g=p.g,board=h.v.board;
  assert.equal(g.turn,g.i);assert(!g.pile&&!g.discard&&!g.bots);
  assert(!g.players.some(x=>x.hand));
  assert.equal(board.pile.length+board.discard.length+1+g.players.reduce((n,x)=>n+x.count,0),86);
  const i=g.legal[0],n=i===undefined?99:g.hand[i]===40?100+4*i+r%4:i;
  act(p,'play',n);assert(h.g.steps>g.steps&&h.g.steps<=120)
 }
 assert(h.g.win.length);assert(pp.every(x=>x.g.phase==='done'));
 longest=Math.max(longest,h.g.steps);rounds++
}
console.log(rounds,'games, 2–4 seats, privacy, deck, stale actions, special cards and bots OK. Longest:',longest);
