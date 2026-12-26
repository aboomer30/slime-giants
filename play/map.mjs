// خريطة المراحل: كل صف عالم بخمس مراحل وبآخره صندوق هدية. الطفل واقف على مرحلته، والصور والأرقام تكفي اللي ما يقرا.
import {EVERY} from './stages.mjs';
const WORLD=[['#8fe0ff','#58c65f','#3f9d49','🌳🌼'],['#ffe3a3','#f4c367','#d69a3a','🏖️🦀'],['#cfeaff','#f3fbff','#b9d5ec','⛄❄️'],['#ffc7e6','#ff8ec8','#dd5ea2','🍭🍬'],['#4a3a9c','#7a5bd1','#4b3492','🌙⭐'],['#ff9d6b','#8d3b52','#5e2338','🌋🔥']];
const digit=n=>String(n),clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
// st: نجوم المراحل اللي خلصها، سلسلة أرقام ١–٣. got: كم صندوق انفتح.
export function stageMap(host,{max,st,got,kid,play,open,say,sound,reduce}){
 const done=Math.min(max,st.length),now=Math.min(max,done+1),rows=Math.ceil(max/EVERY),el=document.createElement('div');el.className='smap';el.dir='rtl';
 el.innerHTML=Array.from({length:rows},(_,r)=>{
  const [sky,ground,edge,art]=WORLD[r%WORLD.length],nodes=Array.from({length:Math.min(EVERY,max-r*EVERY)},(_,i)=>{
   const n=r*EVERY+i+1,s=+st[n-1]||0,on=n<=done,cur=n===now&&n>done;
   return `<button data-go-stage="${n}" class="${on?'on':cur?'cur':'no'}" style="--y:${i%2?1:-1}" aria-label="المرحلة ${digit(n)}${on?'، '+digit(s)+' نجوم':cur?'':'، مقفلة'}"><b>${digit(n)}</b>${on?`<small>${[1,2,3].map(k=>`<s class="${k<=s?'on':''}"></s>`).join('')}</small>`:cur?'':'<i>🔒</i>'}</button>`}).join('');
  const box=r<got?'got':(r+1)*EVERY<=done?'hot':'no';
  return `<section style="--sky:${sky};--gr:${ground};--ed:${edge}"><i class="smArt">${[...new Intl.Segmenter('ar').segment(art)].map(q=>`<span>${q.segment}</span>`).join('')}</i><div class="smRow">${nodes}<button data-chest="${r}" class="smBox ${box}" aria-label="صندوق الهدية ${digit(r+1)}">${box==='got'?'✅':'🎁'}</button></div></section>`}).join('');
 host.append(el);
 const cur=el.querySelector('.cur')||el.querySelector(`[data-go-stage="${now}"]`);let raf=0,dead=false;
 if(kid&&cur&&!cur.classList.contains('on')){
  const cv=document.createElement('canvas');cv.width=120;cv.height=150;cv.className='smKid';cur.append(cv);const c=cv.getContext('2d'),t0=performance.now();
  const loop=t=>{if(dead||!cv.isConnected)return;c.clearRect(0,0,120,150);const q=(t-t0)/1000;kid(c,60,138-(reduce?0:Math.abs(Math.sin(q*3.2))*16),104,q);if(!reduce)raf=requestAnimationFrame(loop)};loop(t0+1)
 }
 el.onclick=e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.dataset.goStage){const n=+b.dataset.goStage;if(n<=now)return play(n);b.classList.remove('nope');void b.offsetWidth;b.classList.add('nope');sound('tick');return say('mp-lock')}
  if(b.classList.contains('hot'))return open(+b.dataset.chest);
  sound('tick');if(b.classList.contains('no')){b.classList.remove('nope');void b.offsetWidth;b.classList.add('nope');say('mp-map')}
 };
 const hot=el.querySelector('.hot');
 return{el,now,hot:hot&&+hot.dataset.chest,focus(){const q=hot||cur,b=q?.getBoundingClientRect();if(!b)return;if(b.bottom>innerHeight-110||b.top<80)scrollTo(0,clamp(scrollY+b.top-innerHeight*.45,0,1e6))},stop(){dead=true;cancelAnimationFrame(raf)}}
}
