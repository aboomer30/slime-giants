// قواعد رفيقي: node tests/petcare.mjs
import assert from 'node:assert/strict';
import {CARE,FOODS,TRICKS,GIFTS,GOLD,PLUS,TIMES,clean,care,wish,practice,lesson,knows,part,giftsOf,nextGift,favOf,gesture,deck} from '../play/petcare.mjs';
let seed=7;const R=()=>(seed=(seed*16807)%2147483647)/2147483647;
// أي محفوظ خربان ينقرا نظيف.
for(const bad of [null,5,'x',[],{h:-3,m:'a',t:[]},{h:1e9,t:{x:4,5:-1,6:'z',7:99999}}]){const s=clean(bad,10);assert(s.h>=0&&s.h<=99999&&s.m===0&&s.d===10);for(const v of Object.values(s.t))assert(v>0&&v<=1023)}
assert.deepEqual(clean({h:9,d:10,m:5,t:{3:7}},10),{h:9,d:10,m:5,t:{3:7}});assert.equal(clean({h:9,d:9,m:31},10).m,0);
// خمس أشياء باليوم: كل وحدة تكبره مرة، والخمس كلهم يعطون ذهب مرة وحدة.
const s=clean({},20);let grow=0,gold=0;for(let k=0;k<3;k++)for(const c of CARE){const w=wish(s,2,20,k*40);if(k===0)assert(!(s.m&1<<CARE.indexOf(w)));const r=care(s,c);grow+=r.grow;gold+=r.gold}assert.equal(grow,Object.values(PLUS).reduce((a,b)=>a+b));assert.equal(gold,GOLD);
for(let t=0;t<400;t+=40)assert(CARE.includes(wish(s,2,20,t)));assert.equal(new Set(Array.from({length:5},(_,i)=>wish(s,2,20,i*40))).size,5);
for(let id=0;id<30;id++)for(let d=0;d<50;d++)assert(FOODS[favOf(id,d)]);
// الحركات: ثلاث مرات لكل وحدة، ولكل رفيق حركاته.
const t=clean({},1);for(let i=0;i<8;i++){assert.equal(lesson(t,4),i);for(let k=0;k<TIMES-1;k++){assert.equal(practice(t,4),false);assert.equal(part(t,4),k+1)}assert.equal(practice(t,4),true);assert.equal(part(t,4),0)}assert.equal(lesson(t,4),-1);assert.equal(knows(t,4),255);assert.equal(practice(t,4),false);assert.equal(lesson(t,5),0);assert.deepEqual(clean(t,1),t);
assert.equal(giftsOf(0),0);assert.equal(giftsOf(5),1);assert.equal(giftsOf(9999),GIFTS.length);assert.equal(nextGift(9999),null);GIFTS.forEach((g,i)=>assert(!i||g[0]>GIFTS[i-1][0]));
// حركة الإصبع: خطوط أطفال مرجوجة بأحجام واتجاهات غير، ولازم تنقرا صح.
const line=(...pts)=>{const out=[];for(let i=1;i<pts.length;i++)for(let k=0;k<=12;k++)out.push([pts[i-1][0]+(pts[i][0]-pts[i-1][0])*k/12,pts[i-1][1]+(pts[i][1]-pts[i-1][1])*k/12]);return out},ring=(a,dir,n=1)=>Array.from({length:41},(_,i)=>[Math.cos(a+dir*i/40*6.283*n),Math.sin(a+dir*i/40*6.283*n)]);
const shapes={tap:()=>[[0,0]],up:()=>line([R()*.3,1],[R()*.3,0]),down:()=>line([R()*.3,0],[R()*.3,1]),side:()=>R()<.5?line([0,R()*.3],[1,R()*.3]):line([1,R()*.3],[0,R()*.3]),loop:()=>ring(R()*6.28,R()<.5?1:-1,.8+R()*.4),zig:()=>{const n=3+Math.floor(R()*3),d=R()<.5;return line(...Array.from({length:n+1},(_,i)=>[(i%2)^d?1:0,i*(.1+R()*.12)]))},hill:()=>line([0,.9+R()*.1],[.4+R()*.2,0],[1,.8+R()*.2]),vee:()=>line([0,R()*.1],[.4+R()*.2,1],[1,R()*.2])};
for(const [k,f] of Object.entries(shapes)){let ok=0;for(let i=0;i<300;i++){const z=k==='tap'?6:70+R()*170,sx=.8+R()*.4,p=f().map(([x,y])=>[x*z*sx+R()*z*.035,y*z+R()*z*.035]);if(gesture(p)===k)ok++}assert(ok>=(k==='tap'?300:285),k+' '+ok);console.log(k,ok+'/300')}
assert.deepEqual([...new Set(TRICKS.map(t=>t.g))].sort(),Object.keys(shapes).sort());assert.equal(gesture([]),'tap');
const d=deck(R);assert.equal(d.length,80);assert(d.every((k,i)=>k>=0&&k<8&&k!==d[i-1]));assert.equal(new Set(d).size,8);console.log('petcare rules ok');
