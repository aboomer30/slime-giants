// ارسم وخمّن: واحد يرسم صورة، وربعه يشوفون رسمته وهي تطلع ويختارون من ٤ صور. بدون قراية ولا كتابة.
// اللي يرسم هو اللي يقرر متى يخلص دوره. الرسمة تروح أرقام بس، وما تنحفظ بأي مكان.
import {COLORS} from '../obby/friends.mjs';
import {drawTurns} from '../plaza/games.mjs';
// ترتيبها ثابت: رقم الصورة هو رقم صوتها dp-0…
export const PICS='🍎 🍌 🍉 🍓 🍦 🍕 🥕 🍩 🎂 🍭 🐱 🐶 🐰 🐻 🐟 🐢 🦋 🐍 🐌 🐝 🐙 🐘 🦆 🏠 🚗 🚀 ⛵ ☂️ 🎈 🔑 👑 👓 ⚽ 🚲 ⏰ 👕 🎁 🚂 ✈️ ☀️ 🌙 ⭐ ❤️ 🌸 🌳 🌈 ☁️ 🌵 ⛄ 🌴 🍄 🍒'.split(' ');
const at=s=>s.split(' ').map(e=>PICS.indexOf(e));
// الأدوار الأولى: أربع صور بعيدة عن بعض. الأخيرة: صور تتشابه.
export const KINDS=['🍎 🍌 🍉 🍓 🍦 🍕 🥕 🍩 🎂 🍒','🐱 🐰 🐟 🐢 🦋 🐍 🐌 🐘 🦆 🐙','🏠 🚗 🚀 ⛵ ✈️ 🚂 👕 👓 🔑 🚲','☀️ 🌙 ⭐ ❤️ 🌸 🌳 🌈 ☁️ 🌵 ⛄'].map(at);
export const ALIKE=['🐱 🐶 🐰 🐻','🚗 🚂 🚲 ✈️','☀️ 🌸 ⭐ ❤️','🌳 🌴 🌵 🌸','🐍 🐌 🐢 🐙','🎈 🍭 🍦 ☂️','🌙 🍌 👑 ⛵','🍉 🍕 🌈 ☂️','⚽ 🍩 ⏰ 🍎','🐟 🦆 🐝 🦋','🍒 🍎 🍓 🎈','🏠 🎁 🎂 👕','🍄 ☂️ 🌳 ⛄','🔑 👓 🥕 🚀'].map(at);
export const INKS=['#2b1650','#ff3b5c','#ff8a1f','#ffd21f','#2fbf5b','#2f9bff','#9a4dff','#ff7fc4','#8a5230'],SIZES=[5,11],PAPER='#fffdf6';
export const FIND=[30,20,10,5],FIRST=5,ARTIST=15,LEAST=10,CHUNK=44,MOST=2600;
const MARK=70000,UNDO=80000,WIPE=80001;
export const pen=(c,s)=>MARK+c*10+s,dot=(x,y)=>Math.round(x)*256+Math.round(y);
// أرقام الرسمة ترجع خطوط: كل خط له لون وحجم ونقط.
export function strokes(ops){
 const l=[];for(const n of ops){if(n===WIPE)l.length=0;else if(n===UNDO)l.pop();else if(n>=MARK)l.push({c:Math.floor((n-MARK)/10)%INKS.length,s:(n-MARK)%10%SIZES.length,p:[]});else if(l.length)l.at(-1).p.push([n>>8,n&255])}
 return l.filter(s=>s.p.length)
}
export function plan(rand,n){
 const pick=l=>l.splice(Math.floor(rand()*l.length),1)[0],used=new Set,out=[],hard=[...ALIKE],kinds=KINDS.map(k=>[...k]);
 for(let i=0;i<n;i++){
  let l=null;if(i>=Math.ceil(n/2)){const ok=hard.filter(s=>s.every(p=>!used.has(p)));if(ok.length){l=[...pick(ok)]}}
  if(!l)l=kinds.map(k=>{const f=k.filter(p=>!used.has(p));return pick(f)});
  for(const p of l)used.add(p);const s=[];while(l.length)s.push(pick(l));out.push(s)
 }
 return out
}
export class Draw{
 constructor({order,me,rand,len}){
  const f=Math.floor(rand()*order.length);this.order=[...order.slice(f),...order.slice(0,f)];this.me=me;this.turns=drawTurns(order.length);this.sets=plan(rand,this.turns);
  const T=len/(this.turns+.2);this.T=T;this.PICK=T*.19;this.SHOW=T*.1;this.END=T*.12;this.k=-1;this.score=0;this.book=[];this.phase='wait';this.rand=rand;this.seen={};this.mailed=-1
 }
 get who(){return this.order[this.k%this.order.length]}
 get mine(){return this.who===this.me}
 get set(){return this.sets[this.k]}
 // كم باقي من الدور، من ١ لين ٠.
 left(t){return Math.max(0,Math.min(1,1-(t-this.t0)/(this.T-this.SHOW)))}
 begin(k,t){
  if(this.k>=0)this.keep();
  if(k>=this.turns){this.k=this.turns-1;this.phase='end';this.tEnd=t;return this.on('end')}
  this.k=k;this.t0=t;this.phase='pick';this.pick=-1;this.ops=[];this.sent=0;this.ackAt=t;this.ack=0;this.told='';this.info={};this.no=0;this.ok=false;this.gone=0;this.over=0;this.on('turn')
 }
 keep(){if(!this.book[this.k]&&this.pick>=0)this.book[this.k]={who:this.who,pic:this.pick,ops:this.ops}}
 choose(i,t){if(!this.mine||this.phase!=='pick'||!(i in this.set))return false;this.pick=this.set[i];this.phase='draw';this.told='';this.on('draw');return true}
 put(...n){if(!this.mine||this.phase!=='draw')return false;for(const v of n){if(this.ops.length>=MOST&&v!==UNDO&&v!==WIPE)return false;this.ops.push(v)}return true}
 undo(){return strokes(this.ops).length>0&&this.put(UNDO)}
 wipe(){return strokes(this.ops).length>0&&this.put(WIPE)}
 // ما يخمّن قبل ما يطلع شي من الرسمة، عشان ما يصير حظ.
 get open(){return this.phase==='draw'&&!this.mine&&!this.ok&&this.ops.length>=LEAST}
 guess(i){
  if(!this.open||this.no>>i&1||!(i in this.set))return null;
  if(this.set[i]!==this.pick){this.no|=1<<i;return{ok:false}}
  const bad=[0,1,2,3].filter(j=>this.no>>j&1).length,first=!Object.values(this.info).some(p=>p.ok),n=FIND[bad]+(first?FIRST:0);this.ok=true;this.score+=n;return{ok:true,n,first}
 }
 show(t){if(this.phase==='show'||this.phase==='end')return;this.phase='show';this.t1=t;this.keep();this.on('show')}
 read(slot,d,t){
  if(!Array.isArray(d)||this.seen[slot]===d)return;this.seen[slot]=d;const [kind,k]=d;if(this.phase==='end'||k<this.k||!(k<this.turns))return;
  if(k>this.k)this.begin(k,t);
  if(kind===0){
   if(slot!==this.who)return;const [,,p,end,from,...more]=d;
   if(p>0&&this.phase==='pick'&&this.set.includes(p-1)){this.pick=p-1;this.phase='draw';this.on('draw')}
   const have=this.ops.length;if(from<=have&&from+more.length>have){this.ops.push(...more.slice(have-from));this.on('ink')}
   if(end)this.show(t)
  }else if(kind===1){
   const was=this.info[slot];this.info[slot]={have:d[2],ok:!!d[3],no:d[4]};
   if(d[3]&&!was?.ok){if(this.mine){this.score+=ARTIST;this.on('found',slot)}else this.on('mate',slot)}
  }
 }
 // peers: [{slot,off,d}]. ترجع الرسالة اللي لازم تنرسل، أو لا شي.
 step(t,peers,on=()=>{}){
  this.on=on;if(t<0||this.phase==='done')return null;if(this.k<0)this.begin(0,t);
  for(const p of peers)this.read(p.slot,p.d,t);
  const live=peers.filter(p=>!p.off),host=peers.find(p=>p.slot===this.who);
  if(this.phase==='end'){if(t-this.tEnd>=this.END){this.phase='done';on('done')}return null}
  if(this.phase==='show'){if(t-this.t1>=this.SHOW){this.begin(this.k+1,t);if(this.phase==='end')return null}}
  else if(this.mine){
   if(this.phase==='pick'&&t-this.t0>this.PICK)this.choose(Math.floor(this.rand()*4),t);
   // كلهم عرفوها: ينطر شوي ويخلص الدور بدري.
   if(this.phase==='draw'&&live.length&&live.every(p=>this.info[p.slot]?.ok)){this.over||=t;if(t-this.over>1)this.show(t)}
   if(t-this.t0>this.T-this.SHOW)this.show(t)
  }else{
   if(!host||host.off)this.gone||=t;else this.gone=0;
   if(this.gone&&t-this.gone>3||t-this.t0>this.T-this.SHOW+2)this.show(t)
  }
  return this.mail(t,live)
 }
 mail(t,live){
  if(t-this.mailed<.2)return null;
  if(!this.mine){const s=[this.ops.length,this.ok?1:0,this.no].join(),quick=s.split(',').slice(1).join();if(s===this.told||quick===this.fast&&t-this.mailed<.7)return null;this.told=s;this.fast=quick;this.mailed=t;return[1,this.k,this.ops.length,this.ok?1:0,this.no]}
  // اللي ما وصله جزء من الرسمة ينرسل له من جديد.
  const ack=live.length?Math.min(...live.map(p=>this.info[p.slot]?.have||0)):this.sent;if(ack>this.ack||this.sent<=ack){this.ack=ack;this.ackAt=t}if(this.sent>ack&&t-this.ackAt>1.8){this.sent=ack;this.ackAt=t}
  const end=this.phase==='show'?1:0,s=this.pick+','+end,fresh=this.ops.length>this.sent;if(!fresh&&s===this.told&&t-this.mailed<(end?.5:1.4))return null;
  const from=this.sent,l=this.ops.slice(from,from+CHUNK);this.sent+=l.length;this.told=s;this.mailed=t;return[0,this.k,this.pick+1,end,from,...l]
 }
}

/* ---------- الشاشة ---------- */
function line(c,s,w,from=0){
 const z=w/256,p=s.p;c.strokeStyle=c.fillStyle=INKS[s.c];c.lineWidth=SIZES[s.s]*z*1.15;c.lineCap=c.lineJoin='round';
 if(p.length===1){c.beginPath();c.arc(p[0][0]*z,p[0][1]*z,c.lineWidth/2,0,7);c.fill();return}
 const mid=(a,b)=>[(a[0]+b[0])/2*z,(a[1]+b[1])/2*z],i=Math.max(0,from-2);c.beginPath();c.moveTo(...(i?mid(p[i-1],p[i]):[p[0][0]*z,p[0][1]*z]));
 for(let j=Math.max(1,i);j<p.length-1;j++)c.quadraticCurveTo(p[j][0]*z,p[j][1]*z,...mid(p[j],p[j+1]));c.lineTo(p.at(-1)[0]*z,p.at(-1)[1]*z);c.stroke()
}
export function sketch(cv,ops){const c=cv.getContext('2d'),w=cv.width;c.fillStyle=PAPER;c.fillRect(0,0,w,w);for(const s of strokes(ops))line(c,s,w)}
export function openDraw(host,ctx){
 const P=ctx.party,g=new Draw({order:[P.slot,...P.peers().map(p=>p.slot)].sort((a,b)=>a-b),me:P.slot,rand:P.rand(0),len:P.len}),el=document.createElement('div');el.className='dwBox';
 el.innerHTML='<div class="dwTop"><canvas class="dwFace" width="120" height="120"></canvas><b class="dwAsk"></b><i class="dwBar"><u></u></i><span class="dwMates"></span></div><div class="dwMid"><canvas class="arcCanvas dwPaper"></canvas><div class="dwOver"></div></div><div class="dwLow"></div>';host.append(el);
 const $=q=>el.querySelector(q),paper=$('.dwPaper'),over=$('.dwOver'),low=$('.dwLow'),mates=$('.dwMates'),wide=()=>innerWidth>innerHeight*1.2;
 let ink=0,size=1,hold=null,last=null,dead=false,raf=0,side=0,saidGuess=false;paper.state=()=>g;paper.setAttribute('aria-label','ارسم وخمّن');
 // الورقة مربعة، على قد الشاشة، والأدوات والصور تحتها أو جنبها.
 const fit=()=>{const w=host.clientWidth,h=innerHeight-Math.max(0,host.getBoundingClientRect().top)-12,l=wide(),s=Math.floor(Math.max(170,l?Math.min(h,w-(innerHeight<500?264:330)):Math.min(w,h-(w<350?178:w<600?196:258),640)));el.classList.toggle('side',l);el.style.setProperty('--h',Math.max(66,Math.min(w<600?128:170,h-s-72))+'px');if(s===side)return;side=s;el.style.setProperty('--s',s+'px');paper.width=paper.height=Math.round(s*Math.min(2,devicePixelRatio||1));paint()};
 const paint=()=>{if(side)sketch(paper,g.ops||[])},done=()=>new Set([...Object.entries(g.info||{}).filter(([,p])=>p.ok).map(([s])=>+s),...g.ok?[g.me]:[]]);
 const mark=()=>{const ok=done();mates.innerHTML=g.order.filter(s=>s!==g.who).map(s=>`<span${ok.has(s)?' data-got':''} style="--c:${COLORS[s]}"><canvas width="120" height="120" data-s="${s}"></canvas><u>${ok.has(s)?'✅':'💭'}</u></span>`).join('');mates.querySelectorAll('canvas').forEach(c=>P.face(c.getContext('2d'),+c.dataset.s))};
 const tools=()=>{low.className='dwLow dwTools';low.innerHTML=`<div class="dwInks">${INKS.map((c,i)=>`<button data-ink="${i}" style="--c:${c}" aria-label="لون" aria-pressed="${i===ink}"></button>`).join('')}</div><div class="dwActs"><button data-size aria-label="حجم القلم"><i style="--z:${size?26:13}px;--c:${INKS[ink]}"></i></button><button data-undo aria-label="رجوع خطوة">↩️</button><button data-wipe aria-label="امسح الكل">🧽</button></div>`};
 const picks=()=>{low.className='dwLow dwPics';low.innerHTML=g.set.map((p,i)=>`<button data-pic="${i}">${PICS[p]}</button>`).join('');wake()};
 const wake=()=>low.querySelectorAll('[data-pic]').forEach((b,i)=>{const no=g.no>>i&1,yes=g.ok&&g.set[i]===g.pick;b.disabled=!g.open||!!no;b.classList.toggle('no',!!no);b.classList.toggle('yes',yes)});
 const cover=(h,c='')=>{over.className='dwOver '+c;over.innerHTML=h;over.hidden=!h};
 const ask=s=>{$('.dwAsk').innerHTML=s};
 const turn=()=>{
  $('.dwFace').getContext('2d').clearRect(0,0,120,120);P.face($('.dwFace').getContext('2d'),g.who);el.style.setProperty('--w',COLORS[g.who]);hold=null;saidGuess=false;el.dataset.on=g.mine?'me':'mate';mark();paint();
  if(g.mine){ask('🎨');low.className='dwLow';low.innerHTML='';cover('<h3>👇</h3><div class="dwFour">'+g.set.map((p,i)=>`<button data-take="${i}">${PICS[p]}</button>`).join('')+'</div>','dwPick');ctx.say?.('dw-pick');ctx.tone(660)}
  else{ask('🤔');picks();cover('<i class="dwThink">✏️</i>','dwIdle');ctx.say?.('dw-wait')}
 };
 const on=(k,s)=>{
  if(k==='turn')return turn();
  if(k==='draw'){cover('');ctx.tone(523);if(g.mine){tools();ask(`<em>${PICS[g.pick]}</em>`);ctx.say?.('dp-'+g.pick)}else{ask('❓');paint()}return}
  if(k==='ink'){paint();wake();if(g.open&&!saidGuess){saidGuess=true;ctx.say?.('dw-guess')}return}
  if(k==='found'||k==='mate'){mark();ctx.tone(880);if(k==='found'){P.score(g.score);pop('+'+ARTIST+' ✅')}return}
  if(k==='show'){hold=null;low.querySelectorAll('button').forEach(b=>b.disabled=true);const n=done().size;if(g.pick<0)return cover('<h3>⏭️</h3>','dwIdle');cover(`<b class="dwWas">${PICS[g.pick]}</b>${n?'<s>🎉</s>':''}`,'dwSee');low.querySelectorAll('[data-pic]').forEach((b,i)=>b.classList.toggle('yes',g.set[i]===g.pick));ctx.sound(n?'win':'plop');if(!g.mine)ctx.say?.('dp-'+g.pick);return}
  if(k==='end'){el.dataset.on='end';const l=g.book.filter(Boolean);low.innerHTML='';mates.innerHTML='';ask('🖼️');$('.dwFace').hidden=true;cover(l.map((b,i)=>`<figure style="--c:${COLORS[b.who]};--i:${i}"><canvas width="300" height="300"></canvas><b>${PICS[b.pic]}</b></figure>`).join(''),'dwBook n'+l.length);over.querySelectorAll('figure canvas').forEach((c,i)=>sketch(c,l[i].ops));ctx.sound('win');if(l.length)ctx.say?.('dw-show');return}
  if(k==='done')P.done()
 };
 const pop=s=>{const b=document.createElement('b');b.className='dwPop';b.textContent=s;$('.dwMid').append(b);setTimeout(()=>b.remove(),1100)};
 // الرسم بالإصبع: خط واحد كل مرة، وإصبع ثاني ما يخرب.
 const spot=e=>{const r=paper.getBoundingClientRect(),c=v=>Math.max(2,Math.min(253,v));return[c((e.clientX-r.left)/r.width*256),c((e.clientY-r.top)/r.height*256)]};
 const add=q=>{last=q;g.put(dot(...q))},trace=()=>{const l=strokes(g.ops).at(-1);if(l)line(paper.getContext('2d'),l,paper.width,l.p.length-2)};
 paper.addEventListener('pointerdown',e=>{if(hold!==null||g.phase!=='draw'||!g.mine||e.button>0)return;e.preventDefault();hold=e.pointerId;try{paper.setPointerCapture(e.pointerId)}catch{}g.put(pen(ink,size));add(spot(e));trace()});
 paper.addEventListener('pointermove',e=>{if(e.pointerId!==hold)return;for(const v of e.getCoalescedEvents?.().length?e.getCoalescedEvents():[e]){const q=spot(v);if(Math.hypot(q[0]-last[0],q[1]-last[1])>=3.4){add(q);trace()}}});
 for(const k of ['pointerup','pointercancel','lostpointercapture'])paper.addEventListener(k,e=>{if(e.pointerId===hold)hold=null});
 el.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b||b.disabled)return;const d=b.dataset;
  if(d.take!==undefined){g.on=on;g.choose(+d.take)}
  else if(d.ink!==undefined){ink=+d.ink;tools();ctx.tone(400+ink*40)}
  else if(d.size!==undefined){size=1-size;tools();ctx.tone(500)}
  else if(d.undo!==undefined){if(g.undo()){paint();ctx.sound('plop')}}
  else if(d.wipe!==undefined){if(g.wipe()){paint();ctx.sound('squish')}}
  else if(d.pic!==undefined){const r=g.guess(+d.pic);if(!r)return;wake();if(r.ok){P.score(g.score);mark();ctx.sound('win');pop('+'+r.n+(r.first?' ⚡':' ⭐'));ctx.say?.('dw-yes')}else{b.classList.remove('shake');void b.offsetWidth;b.classList.add('shake');ctx.tone(170)}}
 });
 const look=new ResizeObserver(fit);look.observe(host);addEventListener('resize',fit);
 const bar=$('.dwBar u');let wasOn='';
 const loop=()=>{if(dead)return;raf=requestAnimationFrame(loop);const t=P.time(),peers=P.peers().map(p=>({slot:p.slot,off:p.off,d:p.mv?.d})),m=g.step(t,peers,on);if(m)P.move(m);if(g.k>=0&&g.phase!=='end'&&g.phase!=='done'){const l=g.phase==='show'?0:g.left(t);bar.style.width=l*100+'%';const s=l<.22&&g.phase==='draw'?'hot':'';if(s!==wasOn){wasOn=s;$('.dwBar').className='dwBar '+s}}};
 fit();loop();
 return{game:g,stop(){dead=true;cancelAnimationFrame(raf);look.disconnect();removeEventListener('resize',fit);el.remove()}}
}
