// قواعد صيد الحروف والأرقام. node tests/abc.mjs
import assert from 'node:assert/strict';import fs from 'node:fs';
import {seeded} from '../play/arcade.mjs';import {Hunt,AL,PIC,WORDS,NUM,akin} from '../play/abc.mjs';import {stageOf} from '../play/stages.mjs';
assert.equal(AL.length,28);assert.equal(PIC.length,28);assert.equal(new Set(PIC).size,28);for(const [w] of WORDS)for(const c of w)assert(AL.includes(c),w);
const say=new Set(['g-abc']),seen=new Set;for(let i=0;i<28;i++)say.add('ah-'+i);for(let i=1;i<11;i++)say.add('nh-'+i);
for(const [W,H] of [[360,430],[360,690],[640,372]])for(let l=0;l<=30;l++)for(let k=0;k<6;k++){
 const q=l?stageOf('abc',l):null,g=new Hunt(seeded(l*97+k),W,H,q,W>500?82:112);let last=null,gone=0;if(q)say.add('ga-'+q.kind);
 for(let i=0;i<60*70&&!g.over;i++){
  if(g.task!==last){last=g.task;if(last.say)say.add(last.say);assert(last.want>=0&&(last.want<28||last.want>NUM&&last.want<=NUM+10),'want '+last.want);if(last.a&&last.k==='sum')assert.equal(last.a+last.b,last.want-NUM);if(last.k==='take')assert(last.a-last.b===last.want-NUM&&last.b>0);if(last.want<28)seen.add(last.want)}
  g.step(1/60);const on=g.items.filter(o=>!o.off&&!o.out);gone=g.goal||g.jump?0:gone+1;assert(gone<3,'answer missing '+l);
  // الجواب ينشاف وينضغط: داخل الملعب، وما هو فوق غيره.
  for(const o of on){assert(o.x>=g.R&&o.x<=W-g.R&&o.y>g.top&&o.y<g.floor,'out '+[l,o.x,o.y]);}
  if(q&&!q.same&&g.task.want<28&&i%30===0)for(const o of on)if(o.t<.1&&o.v!==g.task.want&&o.v<28)assert(!akin(o.v,g.task.want),'twin '+l);
  if(i%50===0&&g.goal){const c=g.clouds.find(c=>!c.off&&Math.hypot((c.x-g.goal.x)*.7,c.y-g.goal.y)<c.r*.75);c?g.tap(c.x,c.y):g.tap(g.goal.x,g.goal.y)}
 }
 if(q)assert(g.over&&g.n===g.need,'stage '+l+' '+g.n+'/'+g.need);else assert(g.n>20)
}
assert.equal(seen.size,28);for(const k of say)assert(fs.existsSync(`guide/say/${k}.mp3`)||process.env.NOVOICE,'صوت ناقص '+k);
// الغلط: ما يخسر، يدوخ شوي، ويسمع اسم الحرف اللي ضغطه.
const g=new Hunt(seeded(4),360,600,stageOf('abc',1));let no=null;const o=g.items.find(o=>o.v!==g.task.want);g.tap(o.x,o.y);for(let i=0;i<20;i++)g.step(1/60,(k,d)=>{if(k==='no')no=d});assert(no===o&&g.bad===1&&g.n===0&&g.dizzy>0&&!o.off);assert.equal(g.tap(o.x,o.y),null);
console.log('stages',30,'voices',say.size,'letters',seen.size,'OK');
