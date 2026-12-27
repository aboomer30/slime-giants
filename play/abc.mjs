// صيد الحروف والأرقام: الصوت يقول «وين حرف السين؟» والطفل ينط ويصيده. القواعد فوق بدون شاشة، وtests/abc.mjs يلعبها.
import {HUES,dark,rr,dot,star,word,hand} from './art.mjs';
import {seeded,stage,hud,lying,tall} from './arcade.mjs';
import {stars as starsAt} from './stages.mjs';
import {TIMED} from '../plaza/games.mjs';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),TAU=Math.PI*2,INK='#24103c';
export const AL=[...'ابتثجحخدذرزسشصضطظعغفقكلمنهوي'];
// صورة لكل حرف، بنفس ترتيب الحروف وأصواتها ap-0…27.
export const PIC=['🐰','🦆','🍎','🦊','🐪','🐴','🐑','🐓','🌽','🦐','🦒','🐟','☀️','🚀','🐸','✈️','✉️','🍇','🦌','🐘','🌙','🐶','🍋','🍌','🐝','🎁','🌹','✋'];
// كلمات ينكتبون حرف حرف، بنفس ترتيب أصواتها aw-0…29.
export const WORDS=[['باب','🚪'],['قمر','🌙'],['شمس','☀️'],['موز','🍌'],['بيت','🏠'],['فيل','🐘'],['ديك','🐓'],['نحل','🐝'],['جمل','🐪'],['قلب','❤️'],['تاج','👑'],['عنب','🍇'],['سمك','🐟'],['قلم','✏️'],['حصان','🐴'],['قطار','🚂'],['كتاب','📖'],['خروف','🐑'],['غزال','🦌'],['حليب','🥛'],['سرير','🛏️'],['ثعلب','🦊'],['ضفدع','🐸'],['نجوم','⭐'],['ليمون','🍋'],['صاروخ','🚀'],['مفتاح','🔑'],['دلفين','🐬'],['تمساح','🐊'],['فستان','👗']];
// الحروف اللي تتشابه بالشكل: ما تطلع مع بعض بالبداية، وبعدين هي التحدي.
const KIN=['بتثني','جحخ','دذ','رزو','سش','صض','طظ','عغ','فق','كل','اله','مه'];
export const akin=(a,b)=>KIN.some(k=>k.includes(AL[a])&&k.includes(AL[b]));
export const NUM=100,isNum=v=>v>=NUM;// القيمة: ٠–٢٧ حرف، و١٠٠+ن رقم.
const THINGS=['🍎','⭐','🐟','🎈','🍓','🐞','🍪','🌸'];
// السؤال الواحد: want اللي ينصاد، say الصوت، show هل الجواب مكتوب.
export class Hunt{
 // asks: عشوائي الأسئلة بروحه، عشان الربع يجيهم نفس الأسئلة على أي مقاس.
 constructor(rand,W,H,q=null,top=120,asks=rand){
  Object.assign(this,{rand,asks,W,H,q,top,floor:H-56,R:(H>520?39:H>400?34:33)-(q?.n>5?3:0),items:[],n:0,bad:0,score:0,streak:0,best:0,t:0,idle:0,miss:0,over:false,jump:null,wish:null,dizzy:0,x:W/2,clouds:[],words:[],asked:0});
  for(let i=0;i<(q?.cloud||0);i++)this.clouds.push({x:W*(i+.5)/(q.cloud),y:top+60+rand()*(this.floor-top-140),d:rand()<.5?-1:1,r:46,off:0});
  // كلمات المرحلة تنختار من البداية عشان الشريط فوق يعرف كم حرف.
  if(q?.kind==='word'){const l=q.words.slice();while(this.words.length<q.count)this.words.push(l.splice(Math.floor(rand()*l.length),1)[0]);if(q.l===30)this.words.sort((a,b)=>a-b)}
  this.need=!q?0:q.kind==='word'?this.words.reduce((n,i)=>n+WORDS[i][0].length,0):q.need;this.nth=0;
  this.ask();for(let i=1;i<this.size;i++)this.spawn(null,true)
 }
 // بدون نهاية ومع الربع: يصعب كل ٤ صيدات.
 get lv(){return this.q?0:Math.min(5,Math.floor(this.n/4))}
 get size(){return this.q?this.q.n:4+Math.min(3,this.lv)}
 get v(){return this.q?this.q.v:22+this.lv*7}
 pick(l,r=this.rand){return l[Math.floor(r()*l.length)]}
 fresh(l){const o=l.filter(v=>v!==this.last);return this.last=this.pick(o.length?o:l,this.asks)}
 ask(){
  const Q=this.q,k=Q?Q.kind:['one','num','pic','one','count','one','pic','sum'][this.asked%8],i=this.asked++;this.idle=0;this.miss=0;
  if(k==='word'){
   let w=this.word;if(!w||w.at>=w.l.length){const id=this.words[this.nth++];w=this.word={id,at:0,l:[...WORDS[id][0]].map(c=>AL.indexOf(c)),pic:WORDS[id][1],w:WORDS[id][0]}}
   return this.task={k,want:w.l[w.at],say:w.at?'al-'+w.l[w.at]:'aw-'+w.id,show:Q.show,word:w}
  }
  if(k==='up'||k==='down'){const v=k==='up'?i%10+1:10-i%10;return this.task={k,want:NUM+v,say:Q.show?null:'nw-'+v,show:true,row:i%10}}
  if(k==='count'){const v=this.fresh(Array.from({length:(Q?.max||6)-1},(_,i)=>NUM+i+(Q&&Q.l>9?2:1)));return this.task={k,want:v,say:null,show:false,a:v-NUM,e:this.pick(THINGS,this.asks)}}
  if(k==='sum'){const m=Q?.max||5,v=2+Math.floor(this.asks()*(m-1)),a=1+Math.floor(this.asks()*(v-1));return this.task={k,want:NUM+v,say:null,show:false,a,b:v-a,e:this.pick(THINGS,this.asks)}}
  if(k==='take'){const a=3+Math.floor(this.asks()*((Q?.max||6)-2)),b=1+Math.floor(this.asks()*Math.min(a-1,4));return this.task={k,want:NUM+a-b,say:null,show:false,a,b,e:this.pick(THINGS,this.asks)}}
  if(k==='num'){const v=this.fresh(Array.from({length:Q?.max||10},(_,i)=>NUM+i+1));return this.task={k,want:v,say:'nw-'+(v-NUM),show:Q?Q.show:true}}
  const v=this.fresh(Q?Q.pool:this.lv?AL.map((_,i)=>i):[0,1,4,7,11,23,26,21,22,25]);
  return this.task=k==='pic'?{k,want:v,say:'ap-'+v,show:false,e:PIC[v]}:{k,want:v,say:'al-'+v,show:Q?Q.show:this.lv<3}
 }
 // اللي يطلعون مع الجواب: من نفس النوع، والمتشابهات بس لما المرحلة تبيها.
 other(){
  const w=this.task.want,Q=this.q,on=this.items.filter(o=>!o.off).map(o=>o.v);let l;
  if(isNum(w)){const m=Q?.max||10,a=w-NUM;l=Array.from({length:m},(_,i)=>i+1).filter(v=>v!==a&&(this.task.k==='num'||this.task.k==='up'||this.task.k==='down'||Math.abs(v-a)<=(Q&&Q.l>20?3:5))).map(v=>v+NUM)}
  else{const same=Q?.same,all=AL.map((_,i)=>i);l=(Q?.pool&&Q.pool.length>4?Q.pool:all).filter(v=>v!==w&&(same||!akin(v,w)));if(same)l=[...l,...all.filter(v=>v!==w&&akin(v,w)),...all.filter(v=>v!==w&&akin(v,w))]}
  const f=l.filter(v=>!on.includes(v));return this.pick(f.length?f:l.length?l:[w])
 }
 spawn(v=null,start=false){
  const r=this.rand,m=this.R+6;let p=null;
  for(let i=0;i<40;i++){const x=m+r()*(this.W-2*m),y=this.top+m+(start?r():.35+r()*.65)*(this.floor-this.top-2*m-20),d=Math.min(...this.items.filter(o=>!o.off).map(o=>Math.hypot(o.x-x,o.y-y)),999);if(!p||d>p.d)p={x,y,d};if(d>this.R*2.5)break}
  const o={v:v??this.other(),x:p.x,x0:p.x,y:p.y,p:r()*TAU,t:0,c:Math.floor(r()*8),k:this.items.length,shake:0,v0:.8+r()*.4,out:0};this.items.push(o);return o
 }
 get goal(){return this.items.find(o=>o.v===this.task?.want&&!o.off&&!o.out)}
 // الضغطة: أقرب فقاعة، أو غيمة تنفخها عن طريقه.
 tap(x,y){
  if(this.over||this.dizzy>0)return null;const c=this.clouds.find(c=>!c.off&&Math.hypot((c.x-x)*.7,c.y-y)<c.r*.75);if(c){c.off=.01;return'puff'}
  const o=this.items.filter(o=>!o.off&&!o.out).map(o=>[Math.hypot(o.x-x,o.y-y),o]).sort((a,b)=>a[0]-b[0])[0];if(!o||o[0]>this.R*1.5)return null;
  if(this.jump){this.wish=o[1];return'wait'}this.leap(o[1]);return'go'
 }
 leap(o){this.jump={o,t:0,x0:this.x,hit:false};o.held=true}
 step(dt,on=()=>{}){
  this.t+=dt;if(this.over)return;this.idle+=dt;this.dizzy=Math.max(0,this.dizzy-dt);
  for(const o of this.items){o.t+=dt;o.shake=Math.max(0,o.shake-dt);if(o.off){o.off+=dt;continue}if(o.out){o.out+=dt;continue}if(!o.held){o.y-=this.v*o.v0*dt;o.x=clamp(o.x0+Math.sin(o.t*1.3+o.p)*9,this.R+4,this.W-this.R-4);if(o.y<this.top+this.R*.8)o.out=.01}}
  this.items=this.items.filter(o=>!(o.off>.6||o.out>.35));
  for(const c of this.clouds){if(c.off){c.off+=dt;if(c.off>4){c.off=0;c.x=c.d>0?-60:this.W+60}continue}c.x+=c.d*16*dt;if(c.x<-70||c.x>this.W+70)c.d*=-1}
  const j=this.jump;
  if(j){j.t+=dt;this.x=j.x0+(clamp(j.o.x,24,this.W-24)-j.x0)*Math.min(1,j.t/.2);if(!j.hit&&j.t>=.2){j.hit=true;this.land(j.o,on)}if(j.t>=.46){this.jump=null;const w=this.wish;this.wish=null;if(w&&!w.off&&!w.out&&this.items.includes(w)&&!(this.dizzy>0)&&!this.over)this.leap(w)}}
  // الجواب موجود دايماً: إذا طار يطلع غيره على طول.
  if(!this.over){if(!this.goal&&!(j&&!j.hit))this.spawn(this.task.want);else if(this.items.filter(o=>!o.off&&!o.out).length<this.size)this.spawn()}
 }
 land(o,on){
  o.held=false;if(o.v!==this.task.want){o.shake=.6;this.bad++;this.miss++;this.streak=0;this.dizzy=.55;this.wish=null;this.idle=Math.max(this.idle,3);return on('no',o)}
  o.off=.01;this.n++;this.streak++;this.best=Math.max(this.best,this.streak);const p=10+Math.min(5,Math.floor(this.streak/3))*2;this.score+=p;
  const w=this.task.word,done=w&&++w.at>=w.l.length;if(done)this.said={w,t:this.t};
  if(this.q&&this.n>=this.need){this.over=true;return on('win',{o,p,done})}
  const was=this.task;this.ask();
  // الجواب الجديد ما يكون هو أول واحد يبين دايماً: يتبدل واحد من اللي يمشون.
  if(!this.goal){const l=this.items.filter(q=>!q.off&&!q.out&&!q.held&&q.y>this.top+this.R*2.2);if(l.length&&this.rand()<.7){const q=this.pick(l);q.out=.01}}
  on('yes',{o,p,done,was})
 }
}

/* ---------- الرسم ---------- */
const LAND=[['#8fe0ff','#e4fbd0','#58c65f','#3f9d49'],['#ffd7a0','#fff1c9','#f4c367','#d69a3a'],['#a9d6ff','#eef8ff','#ffffff','#b9d5ec'],['#ffb7e0','#ffeaf6','#ff8ec8','#dd5ea2'],['#3b2f8f','#8a6ad8','#5b3fa8','#4b3492'],['#ff9d6b','#ffe0a8','#c96a4a','#8f3f35']];
function land(c,W,H,i,t){
 const [a,b,g,d]=LAND[i%LAND.length],q=c.createLinearGradient(0,0,0,H);q.addColorStop(0,a);q.addColorStop(1,b);c.fillStyle=q;c.fillRect(0,0,W,H);
 c.fillStyle=i===4?'#fff8c4':'#fff3a8';dot(c,W*.86,H*.27,24);c.fillStyle='#ffffff66';for(const [x,y,s] of [[.2,.34,1],[.62,.5,.8],[.36,.66,.7]]){const X=(x*W+t*5*s)%(W+80)-40;dot(c,X,y*H,26*s,9*s);dot(c,X+12*s,y*H-7*s,14*s,10*s)}
 c.fillStyle=d;dot(c,W*.2,H+6,W*.45,82);dot(c,W*.85,H+8,W*.42,70);c.fillStyle=g;c.fillRect(0,H-34,W,40);dot(c,W*.5,H-30,W*.62,14);
 for(let k=0;k<7;k++){const x=(k+.5)*W/7;c.fillStyle=d;dot(c,x,H-16+k%2*6,8,3)}
}
// اللي يشيل الحرف: فقاعة، بالون، أو فراشة.
function carrier(c,o,R,kind,t,glow){
 const x=o.x+(o.shake?Math.sin(o.shake*50)*6:0),y=o.y+Math.sin(t*2+o.p)*3,col=HUES[o.c],s=Math.min(1,o.t*5)*(o.out?1-o.out/.35:1);
 c.save();c.translate(x,y);c.scale(s,s);
 if(glow){c.strokeStyle='#ffe14a';c.lineWidth=6;c.globalAlpha=.6+.4*Math.sin(t*7);c.beginPath();c.arc(0,0,R+7+Math.sin(t*7)*2,0,TAU);c.stroke();c.globalAlpha=1}
 if(kind===1){c.strokeStyle='#ffffffaa';c.lineWidth=2;c.beginPath();c.moveTo(0,R);c.quadraticCurveTo(7*Math.sin(t*3+o.p),R+13,0,R+24);c.stroke();c.fillStyle=dark(col,.35);c.beginPath();c.moveTo(-6,R+6);c.lineTo(6,R+6);c.lineTo(0,R-4);c.fill();dot(c,0,0,R*.98,R*1.06);c.fillStyle=col;dot(c,0,-1.5,R*.92,R)}
 else if(kind===2){const f=.72+.28*Math.abs(Math.sin(t*7+o.p));for(const k of [-1,1]){c.fillStyle=dark(col,.3);dot(c,k*R*.82*f,-R*.42,R*.72*f,R*.66);dot(c,k*R*.7*f,R*.5,R*.5*f,R*.48);c.fillStyle=col;dot(c,k*R*.82*f,-R*.45,R*.62*f,R*.56);dot(c,k*R*.7*f,R*.47,R*.4*f,R*.38)}c.strokeStyle=INK;c.lineWidth=2.4;for(const k of [-1,1]){c.beginPath();c.moveTo(k*5,-R*.8);c.quadraticCurveTo(k*9,-R*1.2,k*15,-R*1.22);c.stroke()}}
 else{c.fillStyle=dark(col,.3);dot(c,0,0,R);c.fillStyle=col;dot(c,0,-1,R*.93)}
 c.fillStyle='#fffdf6';dot(c,0,0,R*.74);if(kind!==2){c.fillStyle='#ffffffb0';dot(c,-R*.5,-R*.62,R*.22,R*.12)}
 c.restore();return[x,y,s]
}
const glyph=(v,ar,q)=>v<NUM?q&&!v?'أ':AL[v]:ar(v-NUM);
function crowd(c,e,n,x,y,w,h,cut=0,as=n){const cols=as<=3?as:as<=6?3:5,rows=Math.ceil(as/cols),z=Math.min(w/cols,h/rows)*.86;for(let i=0;i<n;i++){const r=Math.floor(i/cols),k=Math.min(cols,n-r*cols),X=x+((k-1)/2-i%cols)*w/cols,Y=y+(r-(rows-1)/2)*h/rows;c.globalAlpha=i>=n-cut?.35:1;word(c,e,X,Y,z);c.globalAlpha=1;if(i>=n-cut){c.strokeStyle='#ff3860';c.lineWidth=4;c.lineCap='round';c.beginPath();c.moveTo(X-z*.35,Y-z*.35);c.lineTo(X+z*.35,Y+z*.35);c.moveTo(X+z*.35,Y-z*.35);c.lineTo(X-z*.35,Y+z*.35);c.stroke()}}}
// اللوح فوق: وش المطلوب، بالصورة أو بالسماعة.
function board(c,g,W,h,t,ar,open){
 const T=g.task,cx=W/2,cy=h/2+2;c.fillStyle='#24103c30';rr(c,10,9,W-20,h-8,20);c.fill();c.fillStyle='#fffdf6';rr(c,10,4,W-20,h-8,20);c.fill();
 const big=(s,x,z,col='#6a35c9')=>word(c,s,x,cy+z*.04,z,col),ask=x=>{c.fillStyle='#efe6ff';rr(c,x-h*.32,cy-h*.33,h*.64,h*.66,14);c.fill();big('؟',x,h*.5,'#b48bff')},spk=(x,z)=>{word(c,'🔊',x,cy,z*(1+.07*Math.sin(t*6)))};
 if(g.said&&g.t-g.said.t<1.5){const k=Math.min(1,(g.t-g.said.t)*5);word(c,g.said.w.pic,cx+W*.2,cy,h*.55*k);return big(g.said.w.w,cx-W*.12,h*.6*k,'#1f9d63')}
 if(T.k==='word'){const w=T.word,n=w.l.length,z=Math.min(h*.62,(W-h-46)/n),x0=W-h*.95-z/2;word(c,w.pic,W-h*.5,cy,h*.55);w.l.forEach((v,i)=>{const x=x0-i*(z+4),on=i<w.at,now=i===w.at;c.fillStyle=on?'#c9f7df':now?'#fff0b3':'#efe6ff';rr(c,x-z/2,cy-z/2,z,z,12);c.fill();if(now){c.strokeStyle='#ffb400';c.lineWidth=3;c.stroke()}if(on||T.show||now&&open){c.globalAlpha=on?1:now?.75:.28;big(AL[v],x,z*.72,on?'#1f9d63':'#6a35c9');c.globalAlpha=1}});if(!T.show&&!open)spk(31,h*.26);return}
 if(T.row!==undefined){const two=W<500,z=two?Math.min((W-70)/5,h*.43):(W-90)/10;for(let i=0;i<10;i++){const v=T.k==='up'?i+1:10-i,x=W-22-z*((two?i%5:i)+.5)*(two?1.3:1),cy=h/2+2+(two?(i<5?-.5:.5)*z*1.02:0),on=i<T.row,now=i===T.row;c.fillStyle=on?'#c9f7df':now?'#ffd23f':'#efe6ff';dot(c,x,cy,z*.46*(now?1.08:1));word(c,ar(v),x,cy+1,z*.62,on?'#1f9d63':now?INK:'#b9a5dd')}if(T.k==='down')word(c,'🚀',36,h*.62-T.row*h*.03,h*.4);return}
 if(T.k==='count'){crowd(c,T.e,T.a,cx+h*.45,cy,W-h*1.6,h*.8);return ask(h*.55)}
 if(T.k==='sum'){const w=(W-h*1.35)/2-18;crowd(c,T.e,T.a,W-16-w/2,cy,w,h*.76,0,Math.max(T.a,T.b));big('+',W-16-w-14,h*.36);crowd(c,T.e,T.b,W-16-w*1.5-28,cy,w,h*.76,0,Math.max(T.a,T.b));return ask(h*.52)}
 if(T.k==='take'){crowd(c,T.e,T.a,cx+h*.45,cy,W-h*1.6,h*.8,T.b);return ask(h*.55)}
 if(T.k==='pic'){word(c,T.e,cx+h*.55,cy,h*.7*(1+.03*Math.sin(t*4)));if(open){c.fillStyle='#fff0b3';rr(c,cx-h*.95,cy-h*.36,h*.72,h*.72,14);c.fill();big(glyph(T.want,ar,1),cx-h*.59,h*.5)}else ask(cx-h*.59);return spk(30,h*.28)}
 if(T.show||open){c.fillStyle='#fff0b3';dot(c,cx,cy,h*.42);big(glyph(T.want,ar,1),cx,h*(T.want?.62:.5));spk(cx+h*.85,h*.3)}else spk(cx,h*.56)
}
export function openAbc(host,ctx){
 const Q=ctx.goal,P=ctx.party,wide=lying(),W=wide?640:360,top=hud(host,ctx),H=wide?372:tall(host,430,690),bar=wide?74:104,rnd=P?P.rand(0):Q?seeded(Q.seed+Math.floor(Math.random()*1e6)):ctx.rand||Math.random,g=new Hunt(P?P.rand(1+P.slot):rnd,W,H,Q,bar+8,rnd),land_=Q?Math.floor((Q.l-1)/5):2+Math.floor(Math.random()*3),kind=Q?[0,1,2][(Q.l-1)%3]:0;
 let s,left=TIMED.abc,ended=false,timer=0,say2=0,latin=!!ctx.latin;const ar=n=>latin?String(n):String(n).replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]);
 const talk=(k,wait=0)=>{clearTimeout(timer);if(k)timer=setTimeout(()=>{if(!ended)ctx.say?.(k)},wait)},ask=(w=0)=>talk(g.task.say,w);
 // بدون صوت لازم الحرف يبين. والمساعدة تطلع بعد غلطة أو إذا وقف.
 const mute=()=>ctx.talks&&!ctx.talks(),open=()=>mute()||g.miss>0||g.idle>6;
 const end=(r,wait)=>{if(ended)return;ended=true;clearTimeout(timer);setTimeout(()=>ctx.done(r),wait)};
 const on=(k,d)=>{
  if(k==='no'){ctx.tone(160);s.burst(d.x,d.y,'#fff',6,90);talk((isNum(d.v)?'nh-'+(d.v-NUM):'ah-'+d.v),60);if(g.task.say)say2=1.9;return}
  const o=d.o;s.burst(o.x,o.y,HUES[o.c],16,220);s.note(g.streak>2?'🔥 +'+d.p:'+'+d.p,o.x,o.y-34,'#fff3a0',23);ctx.tone(440+Math.min(g.streak,8)*45);say2=0;if(d.done||k==='win')ctx.sound('win');
  if(k==='win'){for(let i=0;i<4;i++)setTimeout(()=>s.burst(W*(.2+i*.2),H*.45,HUES[i],16,260),i*130);return end({score:g.score,won:true,stars:starsAt(Q,{bad:g.bad})},g.said?1700:1000)}
  P?.score(g.score);const w=d.was;if(g.task.say)ask(d.done?1300:260);else if(w.k!=='up'&&w.k!=='down')talk('nh-'+(w.want-NUM),60)
 };
 s=stage(host,W,H,{label:'صيد الحروف والأرقام',id:'abc',state:()=>({g,W,H,open:open(),spot:o=>[o.x/W,o.y/H]}),
  down(x,y){if(y<bar){g.idle=Math.min(g.idle,5);if(g.task.say)ask();else ctx.say?.('ga-'+g.task.k);return}const r=g.tap(x,y);if(r==='go')ctx.tone(330);else if(r==='puff')ctx.tone(240)},
  step(dt){
   if(!g.t){top.goal(0,g.need||1,3);if(!Q||g.task.say)ask(Q?500:900)}
   g.step(dt,on);if(say2>0&&(say2-=dt)<=0)ask();
   if(Q)top.goal(g.n,g.need,starsAt(Q,{bad:g.bad}));else{top.score(g.score);if(!P){left-=dt;top.mid('⏱ '+(Math.max(0,Math.ceil(left))));if(left<=0&&!ended){ctx.sound('win');g.over=true;end({score:g.score,combo:g.best},700)}}}
  },
  draw(c,t){
   land(c,W,H,land_,t);const help=open()&&(g.miss>0||g.idle>6),G=g.goal;
   for(const o of g.items){if(o.off)continue;const [x,y,z]=carrier(c,o,g.R,isNum(o.v)&&kind===2?1:kind,t,help&&o===G);if(z>.2)word(c,glyph(o.v,ar,g.task.k!=='word'),x,y+g.R*.08,g.R*1.12*z,INK)}
   for(const q of g.clouds){const k=q.off?Math.max(0,1-q.off*4):1;if(k<=0)continue;c.globalAlpha=.93*k;c.fillStyle='#fff';const x=q.x+(q.off?q.d*q.off*200:0);dot(c,x,q.y+8,q.r*1.25,q.r*.5);dot(c,x-q.r*.5,q.y-4,q.r*.6);dot(c,x+q.r*.35,q.y-10,q.r*.72);c.globalAlpha=1;word(c,'💨',x,q.y+4,24)}
   // الطفل بشبكته ينط للحرف.
   const j=g.jump,z=wide?84:96,base=H-14,up=j?j.t<.2?Math.sin(j.t/.2*Math.PI/2):Math.max(0,Math.cos((j.t-.2)/.26*Math.PI/2)):0,y=base-up*Math.max(0,base-(j?j.o.y:0)-z*.42);
   c.fillStyle='#24103c33';dot(c,g.x,base+2,28*(1-up*.5),6);c.save();if(g.dizzy>0){c.translate(g.x,y);c.rotate(Math.sin(g.dizzy*30)*.12);c.translate(-g.x,-y)}
   const nx=g.x+z*.36,ny=y-z*(.62+up*.2);c.strokeStyle='#8a4b22';c.lineWidth=4;c.lineCap='round';c.beginPath();c.moveTo(g.x+z*.2,y-z*.22);c.lineTo(nx,ny+13);c.stroke();ctx.kid(c,g.x,y,z,t,false);c.strokeStyle='#ff5da2';c.lineWidth=4;c.fillStyle='#ffffff88';c.beginPath();c.arc(nx,ny,14,0,TAU);c.fill();c.stroke();c.restore();
   if(g.dizzy>0)for(let i=0;i<3;i++)star(c,g.x+Math.cos(t*7+i*2.1)*24,y-z*.95+Math.sin(t*7+i*2.1)*6,6);
   for(const o of g.items)if(o.off){const k=Math.min(1,o.off/.35),X=o.x+(W/2-o.x)*k,Y=o.y+(bar/2-o.y)*k;c.globalAlpha=1-k*.6;c.fillStyle='#fff';dot(c,X,Y,g.R*(1-k*.4));word(c,glyph(o.v,ar,g.task.k!=='word'),X,Y,g.R*(1.1-k*.4),'#1f9d63');c.globalAlpha=1}
   board(c,g,W,bar,t,ar,open());
   if(G&&!j&&(!P&&(!Q||Q.l<3)&&g.n<1&&g.idle>1.6||help&&g.idle>9))hand(c,G.x+4,G.y+g.R*.72,Math.abs(Math.sin(t*4)),.75)
  }},ctx);
 const stop=s.stop;s.stop=()=>{ended=true;clearTimeout(timer);stop()};
 // 💪 من صاحبه: يدلّه على الجواب.
 s.boost=()=>{g.idle=Math.max(g.idle,7)};return s
}
