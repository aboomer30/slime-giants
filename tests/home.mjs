// قواعد البيت المجسم: node tests/home.mjs
import assert from 'node:assert/strict';
import {ITEMS,SIZE,STANDS,STAND,BED,SKY,Room,House,Hunt,Mail,parcels,fromOld,toOld,CODE,CELL,MAX,at} from '../play/home.mjs';
const rnd=s=>()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
// الأسعار القديمة لأول ستة ما تتغير، والأسماء ما تتكرر.
assert.deepEqual(ITEMS.slice(0,6).map(q=>q.c),[25,60,45,85,35,120]);assert.equal(new Set(ITEMS.map(q=>q.id)).size,ITEMS.length);assert(ITEMS.length<=64);for(const q of ITEMS)assert(q.gift||q.c>0!==q.g>0,q.id);
// كل قطعة تلقى مكان ببيت فاضي، بكل المقاسات، ومع اللفة.
for(let z=0;z<4;z++)for(let k=0;k<ITEMS.length;k++){const R=new Room({z}),q=R.put(k);assert(q,ITEMS[k].id+' '+z);if(ITEMS[k].kind!=='k'){for(let i=0;i<4;i++)assert(R.turn(q),'turn '+ITEMS[k].id);assert(R.ok(q,q))}}
// ألف ترتيب عشوائي: ما يركبون على بعض، ينحفظ ويرجع نفسه، والطفل ما ينحبس داخل شي، وكل قطعة لها مكان يوصله.
for(let s=0;s<400;s++){
 const r=rnd(s),R=new Room({z:s%4,f:s%6,w:(s+2)%6});for(let i=0;i<26;i++){const k=Math.floor(r()*ITEMS.length),q=R.put(k,r()*R.all,r()*R.D);if(q&&r()<.5)R.turn(q);if(q&&r()<.4)R.move(q,r()*R.all,r()*R.D)}
 for(const q of R.list)assert(R.ok(q,q));const code=R.pack();assert(CODE.test(code));assert(R.list.length<=MAX);assert.equal(new Room({z:s%4,r:code}).pack(),code);assert(R.count(STAND)<=STANDS[s%4]);
 const big=new Room({z:3,r:code});if(s%4<3)assert.equal(big.list.filter(q=>q.x<SIZE[s%4][0]).length>=R.list.filter(q=>q.x+4<SIZE[s%4][0]&&q.z<8&&q.z>2).length-6,true);
 const H=new House(R);for(let i=0;i<400;i++){const a=r()*7;H.step(1/30,{x:Math.cos(a),z:Math.sin(a)});if(i%40===0)H.hop();if(H.p.y<=0)assert(H.inside(H.p.x,H.p.z,.3),'stuck '+s)}
 for(const q of R.list){if(!ITEMS[q.k].use)continue;H.enter(q);H.step(1,{x:1,z:0});H.leave();assert(H.inside(H.p.x,H.p.z,.3),'leave '+ITEMS[q.k].id)}
 // البيت يوصل للربع كامل.
 const M=new Mail,ps=parcels(R,[1,2,3]);assert(ps.length<=9,'parcels '+ps.length);let got=null;for(const p of ps){assert(p.length<=10&&p.every(n=>Number.isInteger(n)&&n<1e5));got=M.add(p)||got}assert.equal(got.room.pack(),code);assert.equal(got.room.floor,R.floor);assert.equal(got.room.wall,R.wall);assert.deepEqual(got.tints.slice(0,3),[1,2,3]);
 // نفس السلايمات عند الكل، واللي أخذها واحد تختفي عند الثاني.
 const A=new Hunt(new House(R),rnd(7)),B=new Hunt(new House(got.room),rnd(7));assert.deepEqual(A.spots,B.spots);const i=A.out[0],[x,z]=A.spots[i];const hits=A.touch({x,z,y:0});assert(hits>=0);B.hear(A.code());assert.deepEqual(A.out,B.out)
}
// بيوت الأطفال الحالية: كل اللي شروه يطلع، والسرير والمنصات هدية، وترجع للصورة القديمة.
for(let z=0;z<4;z++)for(let d=0;d<64;d++){const R=fromOld({zone:z,decor:d,layout:d%2?[5,2,1,3,0,6]:[]});for(let k=0;k<6;k++)assert.equal(R.count(k),d>>k&1,ITEMS[k].id+' '+z+' '+d);assert(R.count(BED));assert.equal(R.count(STAND),STANDS[z],'stands '+z+' '+d);assert.equal(toOld(R).decor,d)}
assert.equal(new Room({r:'junk!'}).list.length,0);assert.equal(new Room({r:'zzz9'}).list.length,0);
const f=House.read(new House(new Room).pack(3,0));assert(f.on===-1&&f.a>3);assert.equal(House.read([1,2]),null);
console.log('home: items',ITEMS.length,'rooms 400 old homes 256 OK');
