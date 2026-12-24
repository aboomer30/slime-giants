import assert from 'node:assert/strict';
import {STARS,seeded,starsFor} from '../play/arcade.mjs';
const mid=a=>a.sort((x,y)=>x-y)[Math.floor(a.length/2)],report=(n,a)=>console.log(n,'low',Math.min(...a),'middle',mid(a),'high',Math.max(...a),'stars',STARS[n].join('/'));
// إيقاع السلايم: ضغط عشوائي ما يفوز، والطفل المتأخر شوي ياخذ نجمتين، ونفس الأغنية عند كل الربع.
{
 const {Beat,LEAD}=await import('../play/beat.mjs');
 const song=(seed,kind,secs=60)=>{const r=seeded(seed),g=new Beat(seeded(seed+7),secs),sd={kid:.1,good:.045,mad:0,small:.15}[kind],skip={kid:.12,good:.02,mad:0,small:.25}[kind],plan=new Map;let wait=0,n=0;const gauss=()=>(r()+r()+r()-1.5)*1.4;
  while(!g.over&&g.t<61){g.step(1/60);n++;assert(g.notes.length<60);if(kind==='mad'){if((wait-=1/60)<=0){wait=.12+r()*.2;g.hit(Math.floor(r()*3))}continue}
   for(const q of g.notes)if(!plan.has(q)&&q.t-g.t<LEAD)plan.set(q,r()<skip?1e9:q.t+.03+gauss()*sd);
   for(const [q,at] of plan)if(!q.s&&g.t>=at){plan.set(q,1e9);g.hit(r()<(kind==='small'?.1:.03)?Math.floor(r()*3):q.lane)}}
  return g};
 for(const kind of ['mad','small','kid','good']){const q=Array.from({length:40},(_,i)=>song(i*3+1,kind)),s=q.map(g=>g.score);report('beat',s);console.log(' beat',kind,'notes',mid(q.map(g=>g.count)),'hit',mid(q.map(g=>g.hits)),'combo',mid(q.map(g=>g.best)),'fever share',q.filter(g=>g.best>=16).length+'/40');const k=starsFor('beat',mid(s));assert(kind==='mad'?k<2:kind==='small'?k>=1:k>=2,kind+' '+k)}
 // نفس البذرة نفس الأغنية، حتى لو واحد ضغط والثاني ما ضغط. وما فيه كورتين بنفس اللحظة.
 const tune=(play)=>{const g=new Beat(seeded(5),1e9),all=[];const seen=new Set;while(g.t<80){g.step(play?1/60:1/31);if(play&&Math.random()<.1)g.hit(1);for(const q of g.notes)if(!seen.has(q)){seen.add(q);all.push([q.t,q.d,q.gold])}}return all};
 const a=tune(true),b=tune(false),m=Math.min(a.length,b.length)-20;assert.deepEqual(a.slice(0,m),b.slice(0,m));for(let i=1;i<m;i++)assert(a[i][0]-a[i-1][0]>.3-1e-9);assert(a[0][0]>=LEAD-1.2)
}
