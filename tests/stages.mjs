// كل مرحلة من ٣٠ لكل لعبة تنفاز: طفل يغلط ويتأخر، ولاعب شاطر. بدون شاشة. node tests/stages.mjs [لعبة]
import assert from 'node:assert/strict';
import {Blocks,Merge,Runner,Stack,Boss,Car,TOWN,RADII,seeded,sum} from '../play/arcade.mjs';import {Sea} from '../play/sea.mjs';import {Beat} from '../play/beat.mjs';import {Hunt} from '../play/abc.mjs';import {Secret,MAP} from '../play/secret.mjs';import {brain,think} from './secret-bot.mjs';import {TIMED} from '../plaza/games.mjs';
import {STAGES,STAGED,stageOf,stars,gift,PIECES,DROPS} from '../play/stages.mjs';
const only=process.argv[2],N=+process.argv[3]||8,dt=1/60;
const PLAY={
 // الشاطر يغلط نادر، والثاني يلعب عشوائي شوي بأول كل غرفة وبعدها ينتبه.
 secret(q,r,good){const s0=r()*1e6|0,g=new Secret({list:MAP[q.l-1],rng:i=>seeded(s0+i*977)}),m=brain();m.on=()=>{};let a=0,turn=0,until=0,at=-1;while(!g.over&&g.t<400){if(g.at!==at){at=g.at;until=g.t+(r()<(good?.12:.75)?3+r()*4:0)}if(g.t<until){if((turn-=1/30)<0){a=r()*6.3;turn=.3+r();g.act(m.on)}g.step(1/30,{x:Math.sin(a),z:Math.cos(a)-.3},m.on)}else g.step(1/30,think(g,m),m.on)}return{won:g.over,bad:g.bad}},
 abc(q,r,good){const g=new Hunt(seeded(r()*1e9|0),360,600,q);let at=good?.6:1.6;while(!g.over&&g.t<300){if(!g.jump&&!(g.dizzy>0)&&g.t>=at){const G=g.goal,c=G&&g.clouds.find(c=>!c.off&&Math.hypot((c.x-G.x)*.7,c.y-G.y)<c.r*.75);if(c)g.tap(c.x,c.y);else if(G){const o=r()<(good?.97:g.miss?.95:.8)?G:g.items.find(o=>!o.off&&!o.out&&o!==G)||G;g.tap(o.x,o.y)}at=g.t+(good?.7:1.6+r())}g.step(dt)}return{won:g.over,bad:g.bad}},
 blocks(q,r,good){const g=new Blocks(seeded(r()*1e9|0),q);assert(g.gems.size===q.need);
  while(!g.over&&g.n<400){let best=null;g.tray.forEach((t,i)=>{if(!t)return;for(let y=0;y<8;y++)for(let x=0;x<8;x++){if(!g.fits(t.s,x,y))continue;let v=r()*(good?.5:6);
    const b=g.g.slice();for(const [a,c] of t.s)b[(y+c)*8+x+a]=1;
    for(let k=0;k<8;k++){let R=0,C=0,gr=0,gc=0;for(let j=0;j<8;j++){R+=!!b[k*8+j];C+=!!b[j*8+k];gr+=g.gems.has(k*8+j);gc+=g.gems.has(j*8+k)}if(R===8)v+=30+gr*30;if(C===8)v+=30+gc*30;v+=(R*R+C*C)*.02+(gr*R+gc*C)*.12}
    if(!best||v>best.v)best={v,i,x,y}}});g.place(best.i,best.x,best.y)}
  return{won:g.won,n:g.n}},
 merge(q,r,good){const g=new Merge(seeded(r()*1e9|0),q);let t=0,n=0;while(!g.over&&t<400){if(g.wait<=0){const twin=g.b.filter(b=>b.k===g.hold).sort((a,b)=>a.y-b.y)[0];g.drop(twin&&r()<(good?1:.7)?twin.x+(r()-.5)*(good?4:26):16+r()*328);n++}g.step(dt);t+=dt}return{won:g.won,n,t}},
 run(q,r,good){const g=new Runner(seeded(r()*1e9|0),q);let t=0,seen=new WeakSet;while(!g.over&&t<200){if(g.jumps===0){const o=g.items.find(o=>!o.off&&['puddle','box','tall','bee'].includes(o.t)&&o.x+o.w>g.x-12);if(o&&o.t!=='bee'&&o.x-g.x<g.speed*.2+8&&!seen.has(o)){seen.add(o);if(good||r()>.13)g.jump()}}g.step(dt);t+=dt}return{won:g.won,hearts:g.hearts,t}},
 stack(q,r,good){const g=new Stack(q);let n=0;const err=good?.022:.05;while(!g.over&&n++<90){const l=g.layers.at(-1);const e=(r()+r()+r()-1.5)*err*2*g.speed;g.m.x=l.x+e;g.drop()}return{won:g.won,w:g.layers.at(-1).w,n}},
 math(q,r,good){let ok=0,bad=0;while(ok<q.need&&bad<60){const s=sum(q.l%3,r,q.hard);assert(s.choices.includes(s.v)&&s.choices.every(v=>v>=0));r()<(good?.97:.78)?ok++:bad++}return{won:ok>=q.need,bad}},
 car(q,r,good){const g=new Car(seeded(r()*1e9|0),q),miss=good?.3:2.2,lag=good?.1:.7;let next=0;while(g.t<q.secs*1.3&&g.n<q.need){if(g.t>=next){next=g.t+lag;const w=g.route();let a=w[1],x=a[0]-g.x,y=a[1]-g.y;if(Math.hypot(x,y)<14&&w[2]){x=w[2][0]-g.x;y=w[2][1]-g.y}const z=Math.atan2(y,x)+(r()-.5)*miss;g.aim(Math.cos(z),Math.sin(z))}g.step(dt)}return{won:g.n>=q.need&&g.t<=q.secs,t:g.t}},
 sea(q,r,good,W=360,H=600){const g=new Sea(seeded(r()*1e9|0),W,H,q.secs,q);let wait=.8;while(!g.over&&g.made<q.need){wait-=dt;if(g.net.s==='idle'&&wait<=0){wait=good?.15:.7;
    const s=q.kind==='pearl'&&g.shells.find(Sea.open),j=q.kind==='junk'&&g.junk[0],L=g.fish.filter(f=>f.x>25&&f.x<W-25&&(q.kind!=='one'||f.f.id===q.want));let o=s?{x:s.x,y:g.floor,v:0}:j?{x:j.x,y:j.y,v:j.d*14}:null;
    if(!o&&(q.kind==='any'||q.kind==='one')&&L.length){const f=L.sort((a,b)=>g.fish.filter(z=>Math.hypot(z.x-b.x,z.y-b.y)<40).length-g.fish.filter(z=>Math.hypot(z.x-a.x,z.y-a.y)<40).length)[0];o={x:f.x,y:f.y,v:f.d*f.v}}
    if(o){const lead=(o.y-g.top)/(470*g.q)+Math.abs(o.x-g.bx)/620,e=good?10:44;g.cast(o.x+(good?o.v*lead:o.v*lead*r())+(r()-.5)*e,o.y+(r()-.5)*e)}}g.step(dt)}return{won:g.made>=q.need,t:g.t}},
 beat(q,r,good){const g=new Beat(seeded(r()*1e9|0),q.secs,q);while(!g.over){for(const n of g.notes)if(!n.s){n.e??=(r()-.5)*(good?.12:.4)+(r()<(good?.01:.2)?9:0);if(g.t>=n.t+n.e){n.e=99;g.hit(n.lane)}}g.step(dt)}const k=g.hits/(g.hits+g.missed);return{won:k>=.45,k,n:g.count}},
 boss(q,r,good){const W=360,H=520,g=new Boss(seeded(r()*1e9|0),W,H,q.kind);let past=[],at=0;for(let t=0;t<TIMED.boss&&!at;t+=dt){past.push(g.gx+(good?g.wx:0));const lag=good?6:26;let x=past[Math.max(0,past.length-1-lag)];const near=g.goo.find(o=>o.t<1.15&&o.t>(good?.15:.4)&&Math.abs(o.x-x)<44&&(good||Math.floor(o.x)%3));if(near)x=near.x+(near.x>x&&near.x>60||near.x>W-60?-50:50);const a=g.act;if(a?.at&&a.t<a.at&&a.t>(good?.15:.6))x=a.k==='half'?W*(a.side?.25:.75):a.x;if(Math.abs(x-g.to)>(good?3:16))g.aim(x+(good?0:(r()-.5)*34));g.rage=g.score>q.hp*.65;g.step(dt);if(g.score>=q.hp)at=t}return{won:!!at,t:at}}
};
assert.deepEqual(Object.keys(PLAY).sort(),[...STAGED].sort());let G={c:0,g:0,e:0};for(let l=1;l<=STAGES;l++){const p=gift(l);assert.equal(!!p,l%5===0);for(const k in p||{})G[k]+=p[k]}console.log('هدايا الخريطة',JSON.stringify(G));
for(const id of only?[only]:STAGED){
 const row=[];
 for(let l=1;l<=STAGES;l++){
  const q=stageOf(id,l),one=good=>Array.from({length:good?N:N*2},(_,i)=>{const s=PLAY[id](q,seeded(l*1000+i*17+(good?5:0)),good);return s.won?stars(q,s):0});
  assert.deepEqual(stageOf(id,l),q);const kid=one(false),good=one(true),win=a=>a.filter(Boolean).length/a.length,avg=a=>a.reduce((x,y)=>x+y,0)/a.length;
  row.push([l,win(kid),avg(kid),win(good),avg(good)])
 }
 console.log(id.padEnd(6),'طفل',row.map(x=>Math.round(x[1]*100)).join(' '),'\n       نجومه',row.map(x=>x[2].toFixed(1)).join(' '),'\n       شاطر',row.map(x=>Math.round(x[3]*100)).join(' '),'\n       نجومه',row.map(x=>x[4].toFixed(1)).join(' '));
 if(!process.env.LOOK){assert(row.slice(0,3).every(x=>x[1]>=.7),id+' البداية سهلة');assert(row.every(x=>x[1]>=.18||x[3]>=.9),id+' ما فيه مرحلة مسدودة '+row.filter(x=>x[1]<.18&&x[3]<.9).map(x=>x[0]));assert(row.every(x=>x[3]>=.6),id+' الشاطر يعدّي '+row.filter(x=>x[3]<.6).map(x=>x[0]));assert(row.some(x=>x[4]>=2.5))}
}
