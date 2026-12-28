// قواعد «جزيرتي»: الحفظ، والخطط، والمشي، والبناء مع الربع. node tests/isle.mjs
import assert from 'node:assert/strict';
import {Isle,Walker,Ghost,Crew,Mail,parcels,PLANS,KINDS,OPEN,NEED,SIZE,G,H,MAX,LONG,BASE,WIDE,EDITS,CODE,at,idx,cell,palette,level,turned,BODY,DOOR,DTOP,JUMP,WATER} from '../play/isle.mjs';
const seeded=s=>()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296},dt=1/45;
const put=(I,...a)=>{const l=I.put(...a);if(l)for(const [i,k] of l)I.set(i,k);return l};
// كل نوع ينفتح مرة وحدة، وكلهم لهم مكان بالحفظ.
assert(KINDS.length<=50);assert.equal(OPEN.length,NEED.length);{const l=OPEN.flat();assert.equal(new Set(l).size,l.length);for(const k of KINDS.slice(1))if(!['dtop','door1','roof1','roof2','roof3'].includes(k.id))assert(l.includes(k.id),k.id);assert.equal(palette(0).length,12);assert.equal(palette(5000).length,l.length);assert.equal(level(29),0);assert.equal(level(30),1)}
// الحفظ والإرسال يرجعون نفس الجزيرة، والأكواد الخربانة ما تكسر شي.
for(let n=0;n<60;n++){
 const r=seeded(n*991+7),I=new Isle('',n%4),many=n%3===0?MAX+50:Math.floor(r()*900);for(let i=0;i<many*2&&I.n<many;i++)put(I,Math.floor(r()*G),Math.floor(r()*H),Math.floor(r()*G),1+Math.floor(r()*(KINDS.length-1)),r()*7);
 assert(I.n<=MAX);const s=I.pack(),J=new Isle(s,n%4);if(s.length<=LONG){assert(CODE.test(s));assert.deepEqual(J.b,I.b);assert.equal(J.n,I.n)}
 const list=parcels(I),M=new Mail;let got=null;assert(list.every(p=>p.length<=BASE+2&&p.every(v=>Number.isInteger(v)&&v>=0&&v<100000)));for(const p of [...list].sort(()=>r()-.5))got=M.add(p)||got;assert(got);assert.deepEqual(got.b,I.b);assert.equal(got.grow,I.grow);
 if(n<20){let c='';for(let i=0;i<200;i++)c+=String.fromCharCode(48+Math.floor(r()*75));new Isle(c);new Isle(s.slice(0,Math.floor(r()*s.length)))}
}
for(const bad of [null,5,'x y','é','A'.repeat(7000)])assert.equal(new Isle(bad).n,0);
// جزيرة مرتبة كبيرة تنحفظ بأقل من الحد.
{const I=new Isle('',3);let k=0;for(const [n,x,z] of [[7,0,0],[7,14,0],[0,0,12],[0,10,12],[2,12,20],[3,22,20],[5,20,12]]){const t=turned(PLANS[n],0);for(const [a,b,c,q] of t.cells)if(x+a<G&&z+c<G){I.set(idx(x+a,b,z+c),q);k++}}assert(I.pack().length<LONG/2,'code '+I.pack().length+' for '+k)}
// الخطط: داخل أصغر جزيرة، وكل باب معاه راسه، وتكمل كلها بضغطات قليلة، بكل لفة.
for(const [n,p] of PLANS.entries())for(let r=0;r<4;r++){
 const t=turned(p,r);assert(t.w<=SIZE[0]&&t.d<=SIZE[0]&&t.h<=H,p.id);assert.equal(new Set(t.cells.map(c=>c.slice(0,3).join())).size,p.cells.length);
 const I=new Isle,g=Ghost.find(I,n,14,14,r);assert(g,p.id);let taps=0;while(g.left.length){const l=g.next();assert(l.length);for(const [i,k] of l)I.set(i,k);taps++}assert(taps<=24,p.id+' '+taps);for(let i=0;i<I.b.length;i++)if(KINDS[I.b[i]].shape==='d')assert.equal(I.b[i+G*G],DTOP,p.id);
 assert(!Ghost.fits(I,n,g.x,g.z,r));assert.deepEqual(new Isle(I.pack()).b,I.b)
}
// يدخل من الباب ويطلع من الجهة الثانية ما يقدر: البيت مسكّر من ورا.
{const I=new Isle,g=Ghost.find(I,0,14,14,0);for(const [i,k] of g.cells)I.set(i,k);const w=new Walker(I,g.x+3.5,g.z+8);for(let i=0;i<45*3;i++)w.step(dt,0,-1);assert(w.z<g.z+4&&w.z>g.z+1,'inside '+w.z);assert(I.roof(w.x,w.y,w.z)>0,'roof over head');for(let i=0;i<45*4;i++)w.step(dt,0,-1);assert(w.z>g.z+1,'back wall')}
// الزحليقة: السقف المايل ينزل عليه بدون نط، ويطلع عليه.
{const I=new Isle;for(let i=0;i<3;i++){for(let y=0;y<2-i;y++)I.set(idx(14,y,12+i),at('blue'));I.set(idx(14,2-i,12+i),at('roof0'))}I.set(idx(14,2,11),at('red'));I.set(idx(14,1,11),at('red'));I.set(idx(14,0,11),at('red'));
 const w=new Walker(I,14.5,18);let top=0,hop=0;for(let i=0;i<45*3&&w.z>11.5;i++){w.step(dt,0,-1);top=Math.max(top,w.y);if(!w.ground)hop++}assert(top>2.9,'climbed '+top);assert(hop<8,'walked up, '+hop);let air=0;for(let i=0;i<45*2;i++){w.step(dt,0,1);if(!w.ground)air++}assert(w.y<.01&&air<12,'slid down '+air)}
// النطاطة ترفعه لين سطح البرج.
{const I=new Isle;I.set(idx(14,0,14),JUMP);const w=new Walker(I,14.5,14.5);let top=0,pads=0;for(let i=0;i<90;i++){w.step(dt,0,0,e=>{if(e==='pad')pads++});top=Math.max(top,w.y)}assert(pads>=1&&top>4.4&&top<6,'pad '+top)}
// بالماي يطفو وما يعلق، ويطلع منه بنطة.
{const I=new Isle;for(let x=12;x<17;x++)for(let z=12;z<17;z++)for(let y=0;y<2;y++)I.set(idx(x,y,z),x===12||z===12||x===16||z===16?at('white'):WATER);const w=new Walker(I,14.5,14.5);w.y=0;for(let i=0;i<120;i++)w.step(dt,0,0);assert(w.y>.7&&w.y<2,'float '+w.y);for(let i=0;i<200;i++){if(i%30===0)w.jump();w.step(dt,1,0)}assert(w.x>16.9,'out '+w.x)}
// مشي عشوائي على جزر مليانة: ما يدخل بمكعب، وما يطلع برا الجزيرة، وما يعلق للأبد.
for(let n=0;n<120;n++){
 const r=seeded(n*77+3),I=new Isle('',n%4),o=I.off;for(let i=0;i<500;i++)put(I,o+Math.floor(r()*I.size),Math.floor(r()*r()*8),o+Math.floor(r()*I.size),1+Math.floor(r()*(KINDS.length-1)),r()*7);
 const w=new Walker(I,G/2,G/2);assert(I.bump(w.x,w.y,w.z)<0);let a=r()*6.3;for(let i=0;i<45*12;i++){if(i%40===0)a=r()*6.3;if(r()<.03)w.jump();if(r()<.01){const x=o+Math.floor(r()*I.size),y=Math.floor(r()*4),z=o+Math.floor(r()*I.size);if(put(I,x,y,z,2+Math.floor(r()*10)))w.free()}w.step(dt,Math.sin(a),Math.cos(a));
  const b=I.bump(w.x,w.y,w.z);assert(b<0,`stuck ${n} ${i} ${w.x} ${w.y} ${w.z} top ${b}`);assert(w.x>=o-1.2&&w.x<=G-o+1.2&&w.z>=o-1.2&&w.z<=G-o+1.2&&w.y>=0)}
}
// الشعاع: من فوق ينزل على الأرض، وعلى سطح المكعب، والمخفي ما ينضغط.
{const I=new Isle;I.set(idx(14,0,14),2);I.set(idx(14,3,14),3);let q=I.ray(14.5,20,14.5,0,-1,0);assert.deepEqual([q.x,q.y,q.z,q.n],[14,3,14,[0,1,0]]);q=I.ray(14.5,20,14.5,0,-1,0,{cut:3});assert.equal(q.y,0);q=I.ray(10.5,20,10.5,0,-1,0);assert(q.ground&&q.x===10&&q.z===10);q=I.ray(14.5,.5,30,0,0,-1);assert.deepEqual([q.x,q.y,q.z,q.n],[14,0,14,[0,0,1]]);assert.equal(I.ray(0,5,0,0,1,0),null)}
// الربع: أربعة يبنون بنفس الوقت ورسايل تضيع وتتلخبط، وبالآخر نفس الجزيرة عند الكل. واللي بناه صاحب الجزيرة قبل ما ينمسح.
for(let n=0;n<25;n++){
 const r=seeded(n*313+11),base=new Isle('',n%4);for(let i=0;i<200;i++)put(base,Math.floor(r()*G),Math.floor(r()*4),Math.floor(r()*G),1+Math.floor(r()*12));
 const people=[0,1,2,3].map(slot=>{const I=new Isle(base.pack(),base.grow),c=new Crew(I,{slot,owner:!slot});c.begin(0);return c}),o=base.off;let wide=0;
 const send=(p,loss)=>{const d=p.pack();wide=Math.max(wide,d.length);assert(d.every(v=>Number.isInteger(v)&&v>=0&&v<100000));for(const q of people)if(q!==p&&r()>=loss)q.hear(d.slice(1),p.slot)};
 for(let t=0;t<120;t+=.16)for(const p of people){if(r()<.3){const x=o+Math.floor(r()*base.size),y=Math.floor(r()*4),z=o+Math.floor(r()*base.size),l=r()<.3?p.isle.wipe(x,y,z):p.isle.put(x,y,z,1+Math.floor(r()*30));if(l)p.mine(l,t)}send(p,.3)}
 for(let i=0;i<900;i++)for(const p of people)send(p,.3);for(const p of people)assert.deepEqual(p.isle.b,people[0].isle.b,'same island '+n+' '+p.slot);
 const host=people[0].log.map(e=>e[0]);for(let i=0;i<base.b.length;i++)if(base.b[i]&&!host.includes(i))assert.equal(people[2].isle.b[i],base.b[i],'kept');assert(5+3+wide+2+BASE<=WIDE+1,'wide '+wide)
}
console.log('isle rules ok',PLANS.map(p=>p.id+':'+p.cells.length).join(' '),'message',WIDE)
