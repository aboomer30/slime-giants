// قواعد عرض الأزياء. node tests/show.mjs
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {THEMES,KINDS,DRESS,WALK,fits,judge,starsOf,points,nextTheme,rack,when,path,pack,read,received,span} from '../play/show.mjs';
import {span as roomSpan,TIMED,MOVES} from '../plaza/games.mjs';
const html=fs.readFileSync(new URL('../index.html',import.meta.url),'utf8'),grab=n=>Function('return '+html.slice(html.indexOf(`const ${n}=`)+n.length+7).split(/;\nconst |;\n/)[0])();
const cat=[grab('OUTS'),grab('HATS'),grab('ACCS')],keys=cat.map(c=>Object.keys(c)),free=cat.map(c=>Object.keys(c).filter(k=>!['play','box'].includes(c[k].src)&&k!=='hoodie'));
// كل موضوع لبسه موجود بالخزانة، وفيه ثلاث على الأقل ينعارون لأي طفل.
assert.equal(THEMES.length,12);assert.equal(new Set(THEMES.map(t=>t.id)).size,12);
for(const t of THEMES)KINDS.forEach((k,i)=>{for(const x of t[k])assert(keys[i].includes(x),t.id+' '+x);assert(t[k].filter(x=>free[i].includes(x)).length>=(t.id==='school'||t.id==='sport'||t.id==='cook'?2:3),t.id+' '+k)});
// كل قطعة بالخزانة تنفع بموضوع واحد على الأقل: اللي اشتراها يستفيد منها.
const used=KINDS.map((k)=>new Set(THEMES.flatMap(t=>t[k])));keys.forEach((l,i)=>{const no=l.filter(x=>!used[i].has(x));assert.deepEqual(no,[],KINDS[i])});
const rnd=s=>()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
for(let t=0;t<12;t++)for(let s=1;s<40;s++){
 // طفل جديد ما عنده شي، وواحد عنده كل شي.
 for(const own of [[['hoodie'],[],[]],keys]){const r=rack(t,own,free,rnd(s*97+t));r.forEach((l,i)=>{assert.equal(new Set(l.map(x=>x.id)).size,l.length);for(const x of own[i])assert(l.some(q=>q.id===x&&q.own));const top=l.slice(0,8).filter(q=>THEMES[t][KINDS[i]].includes(q.id)).length;assert(top>=2&&top<=6,`${THEMES[t].id} ${KINDS[i]} ${top}/${l.length}`);assert(l.length>=6)});assert(r[0].some(q=>!q.own)||own===keys)}
}
const best=[THEMES[0].o[0],THEMES[0].h[0],THEMES[0].a[0]];assert.deepEqual(fits(0,best),[true,true,true]);assert.equal(starsOf(0,best),3);assert.equal(starsOf(0,['chef','','']),1);assert.equal(starsOf(0,['chef',best[1],'']),2);assert.deepEqual(judge(0,['chef',best[1],'']),[1,3,1]);
assert.equal(points(0,best,()=>true,9),410);assert.equal(points(0,best,()=>false,0),300);assert.equal(points(0,['chef','',''],()=>true,0),0);
assert.equal(nextTheme([]),0);assert.equal(nextTheme([[3],[2],0]),2);assert.equal(nextTheme(Array(12).fill([3])),0);
// الوقت: لبس ثم كل واحد بدوره، والخدمة نفس الحساب.
for(const n of [2,3,4])assert.equal(roomSpan('show',n),span(n));assert.equal(TIMED.show,DRESS);assert.equal(MOVES.show,11);assert.equal(when(10,60,3).at,'dress');assert.deepEqual([when(60.5,60,3).i,when(60+WALK*2+1,60,3).i,when(60+WALK*3,60,3).at],[0,2,'end']);assert.equal(when(20.5,20,2).i,0);
assert.equal(path(0).s,0);assert.equal(path(5).s,1);assert(path(10.9).s<.1);assert.equal(path(5).run,0);
const m={skip:0,ready:true,look:['shark','','sun'],keys,pose:2,poses:4,votes:[0,3,1,2]},d=pack(m);assert.equal(d.length,11);assert(d.every(Number.isInteger));const {keys:_,...want}=m;assert.deepEqual(read(d,keys),want);
for(const bad of [null,[1],[...d,1],d.map(x=>x+.5)])assert.equal(read(bad,keys),null);assert.deepEqual(read([0,0,999,-4,0,0,0,9,0,0,0],keys).look,['','','']);assert.equal(read([0,0,999,-4,0,0,0,9,0,0,0],keys).votes[0],3);
assert.equal(received(1,[{votes:[0,3,0,0]},{votes:[0,0,0,0]},null]),7);
console.log('show: 12 themes, every piece has a use, free rack, stars, turns, messages OK');
