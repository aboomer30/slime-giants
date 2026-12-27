// كل قطعتين جنب بعض بكل الأماكن لازم تنلعب، وبنطة وحدة. node tests/maker.mjs [جزء من ٨]
import assert from 'node:assert/strict';
import {World,DT,SEA,at} from '../obby/world.mjs';import {pilot} from './obby-pilot.mjs';
import {madeStage,isMade,KINDS,MOST,split,quickest} from '../obby/maker.mjs';
// مراحل انحفظت قبل القطع اليديدة: لازم تطلع نفسها بالضبط.
const OLD={"da5b6c9d2e4":[{"kind":"box","x":0,"y":0,"z":0,"w":8,"d":7,"island":1},{"kind":"disc","r":1.7,"w":3.4,"d":3.4,"coins":1,"x":0,"y":0,"z":-6.8},{"kind":"box","w":1.7,"d":6,"coins":3,"x":3,"y":0,"z":-12.6},{"kind":"box","w":3,"d":3,"coins":1,"move":["x",1.7,5],"x":6,"y":1.2,"z":-18.2},{"kind":"disc","r":1.5,"w":3,"d":3,"spring":1,"x":6,"y":0,"z":-22.8},{"kind":"disc","r":4,"w":8,"d":8,"coins":2,"spin":[2.5,0.9],"x":3,"y":2.4,"z":-29.4},{"kind":"box","w":8,"d":7,"island":1,"goal":1,"x":3,"y":2.4,"z":-38.5}],"nf5g5h5a1":[{"kind":"box","x":0,"y":0,"z":0,"w":8,"d":7,"island":1},{"kind":"box","w":2.5,"d":2.5,"coins":1,"fade":1,"x":0,"y":0,"z":-6.35},{"kind":"box","w":3.4,"d":7.4,"coins":2,"x":0,"y":0,"z":-12.9,"fists":[[0,-12.9,0.5]],"giant":[-11,-15.8,1.5707963267948966]},{"kind":"box","w":5,"d":4,"island":1,"check":1,"x":0,"y":0,"z":-20.2},{"kind":"disc","r":1.7,"w":3.4,"d":3.4,"coins":1,"x":-3,"y":0,"z":-25},{"kind":"box","w":8,"d":7,"island":1,"goal":1,"x":-3,"y":0,"z":-31.8}],"sb5e2c8":[{"kind":"box","x":0,"y":0,"z":0,"w":8,"d":7,"island":1},{"kind":"box","w":1.7,"d":6,"coins":3,"x":0,"y":0,"z":-8.1},{"kind":"disc","r":4,"w":8,"d":8,"coins":2,"spin":[2.5,-0.9],"x":0,"y":0,"z":-16.7},{"kind":"box","w":3,"d":3,"coins":1,"move":["x",1.7,5],"x":0,"y":1.2,"z":-23.8},{"kind":"box","w":8,"d":7,"island":1,"goal":1,"x":0,"y":1.2,"z":-30.4}]};
const seeded=n=>()=>((n=Math.imul(n^n>>>15,1|n)+0x6D2B79F5|0)>>>0)/4294967296,part=process.argv[2],PARTS=8;
function run(code,o={},limit=120){const w=new World(madeStage(code)),go=pilot(w,o);while(!w.won&&w.clock<limit){w.step(DT,...go(DT));w.events.length=0}return{won:w.won,time:w.clock,falls:w.falls,node:w.node}}
if(!part){
 for(const bad of ['','d','da5a5','xa5a5a5','da5a5a','da0a5a5','dl5a5a5','xa5a5a5','d'+'a5'.repeat(MOST+1),'da5a5a5 ','da5a5a5\n',null,7,['da5a5a5']])assert(!isMade(bad),'accepted '+bad);
 for(const old of ['da5b6c9d2e4','nf5g5h5a1','sb5e2c8'])assert.equal(JSON.stringify(madeStage(old).path),JSON.stringify(OLD[old]),'old level moved '+old);assert(isMade('da5b6c9')&&isMade('n'+'h1'.repeat(MOST)));assert.equal(madeStage('zz'),null);
 // الطريق دايم لقدام، القطع ما تتداخل، والارتفاع محدود.
 const r=seeded(11),any=n=>'dsnvc'[Math.floor(r()*5)]+Array.from({length:n},()=>KINDS[Math.floor(r()*KINDS.length)]+(1+Math.floor(r()*9))).join('');
 for(let k=0;k<3000;k++){const code=any(3+Math.floor(r()*13)),p=madeStage(code).path;assert(isMade(code));assert.equal(p.length,split(code).length+2);for(let i=1;i<p.length;i++){const e=p[i-1];assert(e.z+(e.lift?.[2]||0)-e.d/2-p[i].z-p[i].d/2>1);assert(!e.lift||e.y+e.lift[1]<=14.01);assert(!e.slide||e.y-e.slide[1]>=0);assert(p[i].y>=0&&p[i].y<=14&&p[i].y>SEA)}assert(p.at(-1).goal&&p[0].island)}
 // عمالقة كثيرين ما يوقف واحد على طريق أحد.
 for(let k=0;k<3000;k++)for(const [i,o,,p] of madeStage(any(MOST)).path.map((o,i,p)=>[i,o,0,p]))if(o.giant)p.forEach((q,j)=>{if(j!==i)assert(Math.abs(q.x-o.giant[0])>q.w/2+2.6||Math.abs(q.z-o.giant[1])>q.d/2+3.4,'giant on the way')});
 // مراحل طويلة عشوائية بلاعب توقيته مو دقيق.
 let falls=0;for(let k=0;k<120;k++){const code=any(MOST),a=run(code,{slip:.3,rand:seeded(k*31+7)},500);assert(a.won,'stuck '+code+' at '+a.node);falls+=a.falls}console.log('120 long random stages, late player, falls each',(falls/120).toFixed(2));
 // أسرع لاعب ما يسبق أقل وقت تقبله الغرفة.
 for(const k of 'abcdfijk')for(const n of [3,6,10]){const code='d'+(k+'5').repeat(n),a=run(code);assert(a.won&&a.time*1000>quickest(code),code+' '+a.time)}
 console.log('stage text, one-way road, giants out of the way, quickest time OK')
}else{
 let n=0,falls=0;const all=[];for(const a of KINDS)for(const b of KINDS)for(let i=1;i<10;i++)for(let j=1;j<10;j++)all.push(`d${a}${i}${b}${j}a5`);
 for(const [k,code] of all.entries()){if(k%PARTS!==+part)continue;const r=run(code,{boost:false},90);assert(r.won,'no way through '+code+' stuck at '+r.node+' falls '+r.falls);n++;falls+=r.falls}
 console.log(n,'pairs pass with single jumps, falls',falls)
}
