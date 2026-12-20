// Same seeded deals, same reference player in the first seat, no network.
import assert from 'node:assert/strict';
import {startSplash,splashView,splashPlay,splashBot} from '../plaza/splash.mjs';
import {action} from '../plaza/tables.mjs';
// Fixed previous-release policy for seat 0, independent of new bot logic.
function reference(view,p){
 if(!view.legal.length)return 99;
 const rank=i=>p.hand[i]===40?-1:[1,1,1,1,1,1,4,2,5,p.shield?1:3][p.hand[i]%10];
 const i=view.legal.reduce((a,j)=>rank(j)>rank(a)?j:a);
 const counts=[0,1,2,3].map(c=>p.hand.filter(x=>Math.floor(x/10)===c).length);
 return p.hand[i]===40?100+i*4+counts.indexOf(Math.max(...counts)):i
}
const random=Math.random;
function seed(n){
 let x=n;
 Math.random=()=>((x=(Math.imul(x,1664525)+1013904223)>>>0)/4294967296)
}
try{
 for(const level of [0,1,2,undefined,-1,3,'0',null]){
  const host={v:{id:'1'}},peer={v:{id:'2'}},ps=[host,peer];
  const act=(p,op,n,id)=>action(ps,p,{op,n,id,botLevel:level},(x,d)=>x.g=d.game,()=>{});
  act(host,'make',8);act(peer,'join',0,'1');act(peer,'start',4);
  assert.equal(host.g.phase,'wait');act(host,'start',4);
  for(const p of ps)assert.equal(p.g.botLevel,[0,1,2].includes(level)?level:1)
 }
 const bot=(hand,legal,counts,events=[],shield=false)=>splashBot(
  {botLevel:2,legal,dir:1,events},{hand,i:0,shield:false},counts.map((count,i)=>({count,shield:i===1&&shield})));
 // Guarantee a second move, bypass a nearly finished opponent, use a public clue.
 assert.equal(bot([6,1],[0,1],[2,2]),0);
 assert.equal(bot([9,7,21],[0,1],[3,1,4,5]),1);
 assert.equal(bot([40,11,32],[0],[3,1,4],[{by:1,missed:3}]),103);
 assert.equal(bot([8,9],[0,1],[2,1],[],true),1);
 const trials=1500;
 for(const size of [2,3,4]){
  const wins=[0,0,0];
  for(let deal=1;deal<=trials;deal++){
   let signature;
   for(let botLevel=0;botLevel<3;botLevel++){
    seed(1091*deal+size);
    const b={phase:'play'},ps=Array.from({length:size},(_,i)=>({i}));
    b.bots=ps.slice(1);startSplash(b,ps,botLevel);
    const cards=JSON.stringify([b.pile,b.top,ps]);
    signature??=cards;assert.equal(cards,signature);
    while(b.phase==='play'){
     const p=ps[b.turn],g=splashView(b,p);
     const seats=ps.map(x=>({count:x.hand.length,shield:x.shield}));
     const n=p.i===0?reference(g,p):splashBot(g,p,seats);
     assert(splashPlay(b,ps,p,n,b.steps));assert(b.steps<=120)
    }
    if(b.win.includes(0))wins[botLevel]+=1/b.win.length
   }
  }
  console.log(size,'seats, reference share of wins (%)',wins.map(x=>(x*100/trials).toFixed(1)));
  assert(wins[0]>wins[1]&&wins[1]>wins[2])
 }
}finally{Math.random=random}
