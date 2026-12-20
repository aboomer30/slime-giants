import assert from 'node:assert/strict';
import {action} from '../plaza/tables.mjs';
import {audience} from '../plaza/mafia.mjs';
const people=Array.from({length:13},(_,i)=>({v:{id:'p'+i}}));
const view=i=>people[i].game;
const send=(i,op,n,turn=view(i)?.steps)=>action(people,people[i],{op,n,turn,id:'p0'},(p,d)=>{
 p.game=JSON.parse(JSON.stringify(d.game))
},()=>{});
function setup(count,size){
 people.forEach(p=>{p.v={id:p.v.id};p.game=null});
 send(0,'make',6);
 for(let j=1;j<count;j++)send(j,'join');
 send(0,'start',size);
 assert.equal(view(0).players.length,size)
}
function phase(choose){
 const step=view(0).steps;
 for(let i=0;i<people.length;i++){
  const g=view(i);
  if(g?.steps===step&&g.choices.length)send(i,'play',choose(g))
 }
 assert.equal(view(0).steps,step+1)
}
setup(12,12);send(12,'join');assert.equal(view(12),null);
const find=role=>people.findIndex(p=>p.game?.role===role);
const cop=find(1),doc=find(2),maf=find(0),town=find(3);
assert.deepEqual(audience(people,people[doc]),[]);
assert.deepEqual(audience(people,people[12]),[people[12]]);
send(cop,'play',cop);assert.equal(view(cop).action,undefined);
send(maf,'play',maf);assert.equal(view(maf).action,undefined);
const original=JSON.stringify(view(town));
send(cop,'play',maf);send(cop,'play',town);
assert.equal(view(cop).action,maf);assert.equal(JSON.stringify(view(town)),original);
phase(g=>g.role===3?12:town);
assert.equal(view(0).victim,-1);assert.equal(view(cop).checks[maf],true);
assert.equal(view(doc).checks,undefined);
assert.equal(audience(people,people[doc]).length,12);
send(cop,'play',12,0);assert.equal(view(cop).action,undefined);
phase(()=>12);phase(g=>(g.i+1)%12);
assert.equal(view(0).votedOut,-1);phase(()=>12);
phase(g=>[town,doc,doc,12][g.role]);
assert.equal(view(0).victim,town);assert.equal(view(cop).checks[doc],false);
assert.deepEqual(view(town).choices,[]);assert.deepEqual(audience(people,people[town]),[]);
assert.equal(audience(people,people[doc]).length,12);
send(town,'play',13);assert.equal(view(town).phase,'discuss');
phase(()=>12);phase(g=>g.i===maf?doc:maf);
assert.equal(view(0).votedOut,maf);assert.equal(view(0).day,2);
let rounds=0,results=new Set();
for(let size=5;size<=12;size++)for(let count=1;count<=size;count++)for(let r=0;r<5;r++){
 setup(count,size);
 const roles=people[0].v.board.roles;
 assert.equal(roles.filter(n=>n===0).length,size>=11?3:size>=8?2:1);
 for(const k of [1,2])assert.equal(roles.filter(n=>n===k).length,1);
 for(let step=0;view(0).phase!=='done';step++){
  assert(step<150);
  for(let i=0;i<count;i++){
   const g=view(i);
   assert(g.players.every(p=>p.role==null&&p.action==null&&p.acted==null));
   if(g.role!==0)assert.equal(g.team,undefined);
   if(g.role!==1)assert.equal(g.checks,undefined);
   assert(!g.roles&&!g.actions);
   if(g.phase==='night'&&g.role===0)assert(!g.choices.some(x=>g.team.includes(x)))
  }
  phase(g=>g.choices[Math.floor(Math.random()*g.choices.length)])
 }
 assert.deepEqual(view(0).players.map(p=>p.role),roles);
 const alive=view(0).players.filter(p=>!p.out);
 const bad=alive.filter(p=>p.role===0).length;
 assert(view(0).mafiaWon?bad*2>=alive.length:bad===0);results.add(view(0).mafiaWon);
 rounds++
}
assert.equal(results.size,2);
console.log(rounds,'complete rounds at 5–12 seats, all human/bot splits, both outcomes, ties, save, investigation, night privacy and observer limits OK')
setup(3,8);
const before=view(1).role;
send(1,'play',view(1).choices[0]);send(2,'play',view(2).choices[0]);send(0,'leave');
assert.equal(view(1).host,true);assert.equal(view(1).role,before);
assert.equal(view(1).players[0].bot,true);assert.equal(view(1).phase,'discuss');
send(2,'leave');assert.equal(view(1).players.filter(p=>p.bot).length,7);
while(view(1).phase!=='done')send(1,'play',view(1).choices[0]);
send(1,'start',5);assert.equal(view(1).i,0);assert.equal(view(1).players.length,5);
console.log('Owner and peer replaced by bots, migration, replay OK')
