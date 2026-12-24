import assert from 'node:assert/strict';
import {STARS,seeded,starsFor} from '../play/arcade.mjs';
const mid=a=>a.sort((x,y)=>x-y)[Math.floor(a.length/2)],report=(n,a)=>console.log(n,'low',Math.min(...a),'middle',mid(a),'high',Math.max(...a),'stars',STARS[n].join('/'));
// صيد البحر: ضغط عشوائي، وطفل يضغط على السمكة نفسها ومتأخر، وشاطر. الألبوم ما يخلص بجولة، والعمق ما يفرق بين الشاشات.
{
 const {Sea,FISH,PEARLS}=await import('../play/sea.mjs');
 const fish=(seed,kind,W=360,H=600)=>{const r=seeded(seed),g=new Sea(seeded(seed+99),W,H),lag={kid:.8,good:.3,mad:.1}[kind],err={kid:26,good:8,mad:0}[kind];let wait=1;
  while(!g.over){g.step(1/60);assert(g.t<90);if((wait-=1/60)>0||g.net.s!=='idle')continue;wait=lag*(.7+r()*.6);if(kind==='mad'){g.cast(r()*W,g.top+r()*(g.floor-g.top));continue}
   const c=[...g.fish.filter(f=>f.x>14&&f.x<W-14).map(f=>{const T=kind==='good'?Math.abs(f.x-g.bx)/620+(f.y-g.top)/470/g.q:0;return{x:f.x+f.d*f.v*T,y:f.y,v:kind==='good'?f.f.p:r()*20}}),...g.shells.filter(s=>Sea.open(s)&&s.t%8<7).map(s=>({x:s.x,y:g.floor,v:24}))].filter(q=>kind==='kid'||!g.jelly.some(j=>Math.hypot(j.x-q.x,j.y-q.y)<60)).sort((a,b)=>b.v-a.v);
   if(c[0])g.cast(c[0].x+(r()-.5)*2*err,c[0].y+(r()-.5)*2*err)}
  return g};
 const row=(n,...a)=>{const q=Array.from({length:40},(_,i)=>fish(i*7+1,...a)),s=q.map(g=>g.score);report('sea',s);const m=mid(s);console.log(' sea',n,'pearls',(q.reduce((k,g)=>k+g.pearls,0)/40).toFixed(1),'kinds',(q.reduce((k,g)=>k+g.got.filter(Boolean).length,0)/40).toFixed(1));return{m,q}};
 const mad=row('mad','mad'),kid=row('kid','kid'),tall=row('tall','kid',360,720),wide=row('wide','kid',640,372),good=row('good','good');
 assert(starsFor('sea',mad.m)<2&&starsFor('sea',kid.m)>=2&&good.m>kid.m);assert(tall.m>kid.m*.75&&wide.m<kid.m*1.45,'الشاشات متقاربة '+[tall.m,kid.m,wide.m]);
 const rounds=[];for(let u=0;u<20;u++){const got=FISH.map(()=>0);let i=0;while(got.some(x=>!x)&&i<150){fish(u*999+i*13,'kid').got.forEach((n,j)=>got[j]+=n);i++}rounds.push(i)}
 console.log(' album rounds',mid(rounds),Math.max(...rounds));assert(mid(rounds)>5&&mid(rounds)<30);assert(PEARLS.every((p,i)=>!i||p[0]>PEARLS[i-1][0]))
}
