import assert from 'node:assert/strict';
import {startLudo,ludoView,ludoAction} from '../plaza/ludo.mjs';
const group=[{v:{id:'me',seat:{i:0}}}],board={};
for(const level of [undefined,0,1,2,3,-1,'2']){
 startLudo(board,1,2,level);
 assert.equal(ludoView(board,group,0).botLevel,[0,1,2].includes(level)?level:1)
}
// Compare to the same first-legal-move opponent, across a fixed set of seeds.
const original=Math.random, wins=[0,0,0];
try{
 for(const level of [0,1,2])for(let seed=1;seed<=1200;seed++){
  let state=seed;
  Math.random=()=>((state=(Math.imul(state,1664525)+1013904223)>>>0)/4294967296);
  const b={};startLudo(b,1,2,level);
  while(b.phase==='play'){
   assert(b.steps<1200);
   const move=b.die?ludoView(b,group,0).options[0]:4;
   assert(ludoAction(b,0,move,b.steps))
  }
  wins[level]+=Number(b.win.includes(1))
 }
}finally{Math.random=original}
console.log('Bot wins / 1200 duels per level',wins);
assert(wins[0]<wins[1]&&wins[1]<wins[2])
