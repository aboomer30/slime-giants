// شاشة مطعم السلايم: بروحه (دوام كامل)، ومع الربع (واحد يطبخ وواحد يقدّم). القواعد بـkitchen.mjs والرسم بـfoodart.mjs.
import {stage,hud,tall,lying} from './arcade.mjs';
import {rr,dot,hand,word,star,face} from './art.mjs';
import {TRAY,BAKE,GREEN,PTS,Dish,Shift,openAt,roles,lanesOf,tablesOf,turns,orders} from './kitchen.mjs';
import {icon,dish,target,room,fade,box,line,JUICE} from './foodart.mjs';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),ease=t=>t*t*(3-2*t),mix=(a,b,t)=>a+(b-a)*t;
const heart=(c,x,y,r,k=1)=>{const p=q=>{c.beginPath();c.moveTo(x,y+q*.9);c.bezierCurveTo(x-q*1.7,y-q*.2,x-q*.8,y-q*1.3,x,y-q*.45);c.bezierCurveTo(x+q*.8,y-q*1.3,x+q*1.7,y-q*.2,x,y+q*.9);c.closePath()};c.fillStyle='#2a1440';p(r*1.22);c.fill();c.fillStyle='#fff';p(r);c.fill();if(k>0){c.save();c.beginPath();c.rect(x-r*1.4,y-r*1.4,r*2.8*k,r*2.8);c.clip();c.fillStyle='#ff4f7f';p(r);c.fill();c.restore()}};
const crown=(c,x,y,r)=>{c.fillStyle='#ffd23f';c.strokeStyle='#2a1440';c.lineWidth=2;c.beginPath();c.moveTo(x-r,y);c.lineTo(x-r*1.15,y-r*1.1);c.lineTo(x-r*.5,y-r*.55);c.lineTo(x,y-r*1.35);c.lineTo(x+r*.5,y-r*.55);c.lineTo(x+r*1.15,y-r*1.1);c.lineTo(x+r,y);c.closePath();c.fill();c.stroke()};
// فقاعة الطلب: صورة كاملة، والبيتزا معاها كم حبة من كل نوع.
function bubble(c,x,y,w,h,rec,{tail=-1,gold=false,got=null}={}){
 c.fillStyle='#2a144030';rr(c,x+2,y+4,w,h,20);c.fill();c.fillStyle=gold?'#fff0b0':'#fff';c.strokeStyle=gold?'#ffb52e':'#5a2f6b';c.lineWidth=3;
 rr(c,x,y,w,h,20);c.fill();c.stroke();const ty=y+h*.72;c.beginPath();if(tail<0){c.moveTo(x+1,ty-13);c.lineTo(x-15,ty+2);c.lineTo(x+1,ty+9)}else{c.moveTo(x+w*.5-11,y+h-1);c.lineTo(x+w*.5,y+h+14);c.lineTo(x+w*.5+11,y+h-1)}c.fill();c.beginPath();if(tail<0){c.moveTo(x,ty-13);c.lineTo(x-15,ty+2);c.lineTo(x,ty+9)}else{c.moveTo(x+w*.5-11,y+h);c.lineTo(x+w*.5,y+h+14);c.lineTo(x+w*.5+11,y+h)}c.stroke();
 const z=Math.min(h-20,w-20);
 if(rec.food==='pizza'&&w>=h*.95){
  const r=Math.min(h-18,w*.62);target(c,rec,x+w-r*.5-9,y+h/2+r/2,r);const kinds=[...new Set(rec.steps.slice(2))],q=Math.min(17,(h-14)/kinds.length/2.3,(w-r-12)/4.2),left=x+(w-r-9)*.5;
  kinds.forEach((k,i)=>{const n=rec.steps.filter(s=>s===k).length,m=got?got.filter(s=>s===k).length:0,yy=y+h/2+(i-(kinds.length-1)/2)*q*2.5;c.globalAlpha=m>=n?.45:1;icon(c,k,left+q*.95,yy,q);word(c,m>=n?'✓':String(n-m),left-q*.95,yy+1,q*1.5,'#2a1440');c.globalAlpha=1})
 }else target(c,rec,x+w/2,y+h/2+z/2,z*(rec.food==='juice'?.9:1),{gap:rec.food==='burger'?Math.min(5,z*.03):0})
}
// أزرار الأكل: ثمانية، وكل نوع له مكان ثابت.
class Tray{
 constructor(x,y,w,h,cols){Object.assign(this,{x,y,w,h,cols,down:-1,no:0,nk:''})}
 keys(food,happy){return TRAY[food].map(([k])=>openAt(food,happy).includes(k)?k:'')}
 rect(i,food){const rows=8/this.cols,g=6,w=(this.w-g*(this.cols-1))/this.cols,h=(this.h-g*(rows-1))/rows,col=i%this.cols,row=Math.floor(i/this.cols);if(food==='juice'&&i===6)return[this.x,this.y+row*(h+g),w*2+g,h];return[this.x+(this.cols-1-col)*(w+g),this.y+row*(h+g),w,h]}
 at(x,y,food){for(let i=0;i<TRAY[food].length;i++){const [a,b,w,h]=this.rect(i,food);if(x>=a-3&&x<=a+w+3&&y>=b-3&&y<=b+h+3)return TRAY[food][i][0]}return''}
 draw(c,t,food,happy,D,hint,dt){
  const keys=this.keys(food,happy);this.no=Math.max(0,this.no-dt);
  keys.forEach((k,i)=>{
   const [x,y,w,h]=this.rect(i,food),act=k==='oven'?D.phase==='raw'||D.phase==='bake':k==='pour'?D.phase==='pour':D.phase==='build',lit=hint&&(k==='oven'?D.phase==='raw':k==='pour'?D.phase==='pour'&&!D.pouring:D.next.includes(k)),press=k==='pour'&&D.pouring,shy=this.no>0&&k===this.nk?Math.sin(this.no*50)*5:0;
   c.globalAlpha=k?act||lit?1:.5:.35;c.fillStyle=lit?'#c98a00':k==='oven'||k==='pour'?'#1f8f66':'#7d5fa8';rr(c,x+shy,y+4,w,h,16);c.fill();c.fillStyle=lit?'#ffe98a':k==='oven'||k==='pour'?'#a9f7d6':'#fff6fb';rr(c,x+shy,y+(press?4:0),w,h-2,16);c.fill();
   if(lit){c.strokeStyle='#ffb52e';c.lineWidth=3+1.5*Math.sin(t*7);rr(c,x+shy,y,w,h-2,16);c.stroke()}
   if(k)icon(c,k,x+w/2+shy,y+h/2-1+(press?4:0),Math.min(w,h)*.36,t);else word(c,'🔒',x+w/2,y+h/2,Math.min(w,h)*.36);c.globalAlpha=1
  })
 }
}
// مكان كل شي: طولي أو بالعرض.
function plan(host){
 const wide=lying(),W=wide?640:360,H=wide?372:tall(host,470,730);
 if(wide)return{wide,W,H,floor:142,cx:62,cz:126,bub:[128,8,196,122],work:[142,372],px:206,py:350,tray:new Tray(402,8,230,356,2),area:396};
 const th=clamp(H*.31,150,196),floor=Math.round(H*.33),top=H-th-8;return{wide,W,H,floor,cx:70,cz:Math.min(150,floor*.86),bub:[142,8,208,floor-22],work:[floor,top],px:W/2,py:top-16,tray:new Tray(8,top,W-16,th,4),area:W}
}
const counter=(c,P)=>{const {floor,area,H}=P;box(c,'#7a451f',0,floor-2,area,H);box(c,fade(c,floor,H,'#d9965a','#b06a35'),0,floor+9,area,H);box(c,'#ffd9a0',0,floor-3,area,12,0);c.fillStyle='#ffffff18';for(let i=0;i<5;i++)rr(c,area*(.05+i*.2),floor+22+i%2*20,area*.13,5,3),c.fill();if(P.wide)box(c,'#3a2058',area,0,P.W-area,H);else box(c,'#3a2058',0,P.tray.y-8,P.W,H)};
// اللي قدام الطباخ: صحن، أو فرن، أو كاسة وخط.
function bench(c,P,D,t,drop){
 const {px,py,work}=P,h=Math.min(py-work[0]-24,P.wide?176:236),food=D.rec.food;
 c.fillStyle='#0003';dot(c,px,py+5,86,13);c.fillStyle='#cfc4e6';dot(c,px,py+2,82,12);c.fillStyle='#fff';dot(c,px,py-1,80,11);c.fillStyle='#efe8fa';dot(c,px,py-1,58,7);
 if(D.phase==='bake'){
  const z=h*.98,y=py-z*.5,k=D.t/BAKE,ok=k>=GREEN[0]&&k<=GREEN[1];icon(c,'oven',px,y,z*.53,t);dish(c,D.rec,D.got,px,py-z*.08,z*.4,{brown:clamp(k,.05,1)});
  const bw=Math.min(210,P.area-40),bx=px-bw/2,by=py-6;box(c,'#2a1440',bx-4,by-4,bw+8,24,12);box(c,'#ffe9a8',bx,by,bw,16,8);box(c,'#36d67f',bx+bw*GREEN[0],by,bw*(GREEN[1]-GREEN[0]),16,4);const mx=bx+bw*k;c.fillStyle='#2a1440';dot(c,mx,by+8,13);c.fillStyle=ok?'#36d67f':'#ff8a1f';dot(c,mx,by+8,10);return{ok,x:px,y}
 }
 const z=food==='pizza'?Math.min(h,P.area*.5):h;
 if(food==='burger'){const n=['bun',...D.rec.steps].length;dish(c,D.rec,D.got,px,py-3,h*.94,{fit:Math.max(118,n*17+36),drop:drop*drop})}
 else if(food==='juice')dish(c,D.rec,D.got,px,py-2,h*.98,{fill:D.fill,mark:D.phase==='pour',fruit:true});
 else{const k=1+.09*Math.sin(drop*Math.PI);c.save();c.translate(px,py-3);c.scale(k,2-k);dish(c,D.rec,D.got,0,0,z*.96,{brown:D.phase==='ready'?D.dark??.6:0});c.restore()}
 if(food==='juice'&&D.pouring){const col=JUICE[D.got.at(-1)];box(c,col,px-5,work[0]+4,10,h*.98*(1-D.fill*.78)-6,5)}
 return{x:px,y:py-h/2}
}
const sayOnce=ctx=>{const s=new Set;return k=>{if(!s.has(k)){s.add(k);ctx.say?.(k)}}};

/* ---------- بروحه: دوام كامل ---------- */
function solo(host,ctx){
 const K=ctx.kitchen||{l:0,s:0},P=plan0(host,ctx),{W,H}=P,top=P.top,g=new Shift(ctx.rand||Math.random,{lv:K.l,size:ctx.band||0,happy:K.s}),tell=sayOnce(ctx),easy=K.s<6;
 let s,drop=0,idle=0,fly=null,bye=null,done=false,ding=0,shook=0;const D=()=>g.dish;
 const got=r=>{if(r==='ok'){drop=1;idle=0;ctx.tone(300+D().got.length*62);if(D().phase==='ready')ready();else if(D().phase==='raw')tell('ck-oven');else if(D().phase==='pour')tell('ck-pour')}else if(r==='no'){P.tray.no=.35;ctx.tone(150);idle=99}};
 const ready=()=>{ding=1;idle=0;ctx.sound('bell');s.burst(P.px,P.py-60,'#ffe26a',14,190);if(D().perfect)s.note('⭐',P.px,P.py-110,'#fff',34);tell('ck-serve')};
 const out=()=>{if(D().phase!=='ready')return;ctx.tone(D().good?760:300);ready()};
 const serve=()=>{
  const d=D(),who=g.now,r=g.serve();if(!r)return;idle=0;fly={d,t:0};bye={who,t:0,h:r.h};ctx.sound(r.h>2?'win':'bell');s.note('+'+r.pts,P.cx+60,P.floor-40,'#fff3a0',26);
  if(g.over&&!done){done=true;ctx.sound('win');setTimeout(()=>ctx.done({score:g.score,stars:g.stars,won:true,served:g.served,hearts:g.hearts,perfect:g.perfect,of:g.line.length}),1500)}
 };
 const press=k=>{if(!k||g.over||g.gap)return;P.tray.nk=k;if(k==='oven'){const r=D().bake();if(r==='in'){ctx.tone(210);idle=0}else if(r==='out')out();else ctx.tone(150);return}if(k==='pour'){if(D().pour(true)==='on')idle=0;return}if(!openAt(D().rec.food,K.s).includes(k))return ctx.tone(150);got(g.add(k))};
 s=stage(host,W,H,{label:'مطعم السلايم',id:'cook',state:()=>({g,P,spot:k=>{const f=D().rec.food,i=TRAY[f].findIndex(x=>x[0]===k),[x,y,w,h]=P.tray.rect(i,f);return[(x+w/2)/W,(y+h/2)/H]},plate:[P.px/W,(P.py-50)/H]}),
  down(x,y){const k=P.tray.at(x,y,D().rec.food);if(D().phase==='ready'&&!(k&&g.gap))return serve();if(k)return press(k);if(D().phase==='bake')return press('oven');if(D().phase==='pour'&&y>P.floor)press('pour')},
  up(){if(D().pour(false)==='done')out()},
  key(k){if(k===' '||k==='Enter'){if(D().phase==='ready')serve();else if(D().phase==='raw'||D().phase==='bake')press('oven');return true}const i=+k-1;if(TRAY[D().rec.food][i])press(TRAY[D().rec.food][i][0]);else return false;return true},
  step(dt){
   const r=g.step(dt);if(r)out();drop=Math.max(0,drop-dt*5);ding=Math.max(0,ding-dt);idle+=dt;if(fly&&(fly.t+=dt*2.6)>=1)fly=null;if(bye&&(bye.t+=dt*1.5)>=1.35)bye=null;
   if(D().phase==='pour'&&D().pouring)ctx.tone(260+D().fill*380);
   top.score(g.score);const left=g.line.map((x,i)=>i<g.at?x.gone>2?'😋':'🙂':i===g.at?'🟡':'⚪').join('');top.mid(`<span class="ckLine">${left}</span>`);
   if(D().phase==='ready'&&idle>1&&Math.floor(idle*2)!==shook){shook=Math.floor(idle*2)}
  },
  draw(c,t){
   room(c,K.l,P.area,H,P.floor,t);
   // الطابور ورا، والزبون الحالي قدام وفقاعته جنبه.
   const now=bye&&bye.t<.7?bye.who:g.now,wait=g.line.slice(g.at+(bye&&bye.t<.7?0:1)).slice(0,2);
   wait.forEach((q,i)=>{ctx.folk(c,P.cx+(i?-46:44),P.floor-4-i*3,P.cz*(i?.62:.7),q.look);if(q.vip)crown(c,P.cx+(i?-46:44),P.floor-P.cz*(i?.62:.7)*.88,9)});
   const leave=bye&&bye.t<.7,q=now,go=leave?ease(clamp((bye.t-.42)/.28,0,1)):0,come=!leave&&bye?ease(clamp((bye.t-.7)/.5,0,1)):1,jump=leave?Math.abs(Math.sin(bye.t*14))*12:D().phase==='ready'?Math.abs(Math.sin(t*6))*5:Math.sin(t*2)*1.5;
   if(q&&!(g.over&&!leave)){
    const x=P.cx-go*170+(1-come)*50,z=P.cz*mix(.7,1,come);ctx.folk(c,x,P.floor+6-jump,z,q.look);if(q.vip)crown(c,x,P.floor+6-jump-z*.87,14);
    if(leave&&bye.t>.38){dish(c,...held(bye.d||D()),x+26,P.floor-12-jump,46,{brown:.6,fill:.7})}
    if(!leave&&come>.6){const [a,b,w,h]=P.bub;bubble(c,a,b,w,h,q.rec,{gold:q.vip,got:D().got});for(let i=0;i<3;i++)heart(c,a+w-20-i*24,b+h+1,9,clamp(q.mood-i,0,1))}
    else if(leave)for(let i=0;i<bye.h;i++)heart(c,P.cx+30+i*30,P.floor-P.cz*.8-bye.t*50-i%2*10,11)
   }
   counter(c,P);if(!g.over||leave){if(!(leave&&fly))bench(c,P,D(),t,drop)}
   if(fly){const k=ease(clamp(fly.t,0,1));bye.d=fly.d;dish(c,...held(fly.d),mix(P.px,P.cx+26,k),mix(P.py,P.floor-12,k)-Math.sin(k*Math.PI)*40,mix(130,46,k),{brown:.6,fill:.7})}
   if(P.wide)box(c,'#3a2058',P.area,0,W-P.area,H);
   P.tray.draw(c,t,D().rec.food,K.s,D(),!g.over&&!g.gap&&(easy&&g.at<3||idle>5),1/60);
   const d=D();if(!g.over&&!g.gap){if(d.phase==='ready')hand(c,P.cx+36,P.floor-34,Math.abs(Math.sin(t*4)),.62);else if(d.phase==='pour'&&!d.pouring&&easy){const [x,y,w,h]=P.tray.rect(6,'juice');hand(c,x+w/2,y+h*.6,.8+.2*Math.sin(t*5),.6)}else if(easy&&g.at===0&&d.phase==='build'&&idle>.6){const f=d.rec.food,[x,y,w,h]=P.tray.rect(TRAY[f].findIndex(x=>x[0]===d.next[0]),f);hand(c,x+w*.55,y+h*.62,Math.max(0,Math.sin(t*5)),.6)}}
  }},ctx);
 if(easy)tell('g-cook');return s
}
const held=d=>[d.rec,d.rec.steps];
function plan0(host,ctx){const top=hud(host,ctx);return Object.assign(plan(host),{top})}

/* ---------- مع الربع ---------- */
// كل واحد يرسل: الدور، شغلته، كم طبخ، وين وصل بالطبخة، وكم قدّم لكل طابور.
export const pack=(turn,job,made,done,served)=>[turn,job,made,done,served[0]|0,served[1]|0];
export const read=d=>Array.isArray(d)&&d.length===6&&d.every(Number.isInteger)?{turn:d[0],job:d[1],made:clamp(d[2],0,999),done:clamp(d[3],0,100),served:[clamp(d[4],0,999),clamp(d[5],0,999)]}:null;
function team(host,ctx){
 const p=ctx.party,P=plan0(host,ctx),{W,H}=P,me=p.slot,tell=sayOnce(ctx);
 let s,turn=-1,R=null,sig='',made=0,served=[0,0],D=null,total=0,drop=0,idle=0,sent=0,said='',card=0,job='',list={},eat=[0,0,0,0],dirty={},pick=0,drag=null,fly=null,shake=[0,0,0,0],happy=0,lent=0;
 const lane=c=>list[turn+'.'+c]??=orders(p.rand(100+turn*10+c)),peer=i=>{const q=p.peers().find(q=>q.slot===i),d=read(q?.mv?.d);return d&&d.turn===turn?d:null},mates=()=>p.peers().filter(q=>!q.off);
 const add=n=>{total+=n;p.score(total)};
 const push=now=>{const d=pack(turn,job==='c'?0:1,made,D?Math.round(D.done*100):0,served),k=d.join();if(k===said&&now-sent<1.2||now-sent<.16)return;said=k;sent=now;p.move(d)};
 function cast(now){
  const n=mates().length+1,T=turns(n),tn=clamp(Math.floor(now/(p.len/T)),0,T-1),ids=[me,...mates().map(q=>q.slot)].sort((a,b)=>a-b),k=tn+'|'+ids.join();if(k===sig)return;
  const fresh=tn!==turn;sig=k;turn=tn;R=roles(ids,tn);const was=job;job=R.cooks.includes(me)?'c':'s';if(fresh||was!==job){made=0;served=[0,0];D=null;drag=fly=null;eat=[0,0,0,0];dirty={};pick=0;card=1.9;idle=0;ctx.say?.(job==='c'?'ck-cook':'ck-wait');ctx.sound('bell')}
  // رجع بعد انقطاع: يكمل من اللي يعرفه صاحبه.
  if(job==='c'){const d=peer(R.by[me]);if(d)made=Math.max(made,d.served[lanesOf(R,R.by[me]).indexOf(me)]||0)}
 }
 const gone=()=>{const v=R.by[me];return v===undefined?made:Math.min(made,peer(v)?.served[lanesOf(R,v).indexOf(me)]||0)},room_=()=>made-gone()<tablesOf(R,me);
 const out=()=>{if(D?.phase!=='ready')return;ctx.sound('bell');s.burst(P.px,P.py-60,'#ffe26a',14,190)};
 const send=()=>{if(D?.phase!=='ready')return;fly={d:D,t:0};made++;D=null;happy=.8;add(R.by[me]===undefined?PTS*2:PTS);ctx.sound('win');s.note('+1 😋',P.px,P.py-90,'#fff3a0',28)};
 const press=k=>{if(!D||card>.6)return;P.tray.nk=k;if(k==='oven'){const r=D.bake();if(r==='in')ctx.tone(210);else if(r==='out')out();else ctx.tone(150);return}if(k==='pour')return void D.pour(true);const r=D.add(k);if(r==='ok'){drop=1;idle=0;ctx.tone(300+D.got.length*62);if(D.phase==='ready')out();else if(D.phase==='raw')tell('ck-oven');else if(D.phase==='pour')tell('ck-pour')}else if(r==='no'){P.tray.no=.35;ctx.tone(150);idle=99}};
 // طاولات المقدّم: كل طابور له طاولاته، والطلب k على طاولته بالدور.
 const seats=()=>{const l=lanesOf(R,me),n=4/l.length;return Array.from({length:4},(_,i)=>{const a=Math.floor(i/n),j=i%n,k=served[a]+((j-served[a]%n)+n)%n;return{a,cook:l[a],k,o:lane(l[a])(k)}})};
 const ready=()=>lanesOf(R,me).map((c,a)=>{const d=peer(c),n=(d?.made||0)-served[a];return{a,cook:c,n:Math.max(0,n),o:lane(c)(served[a]),done:d?.done||0,next:lane(c)(Math.max(served[a],d?.made||0))}});
 const cell=i=>P.wide?[(i%2)*W/2,Math.floor(i/2)*(H*.35),W/2,H*.35]:[(i%2)*W/2,Math.floor(i/2)*(H*.35),W/2,H*.35],shelf=()=>H*.72;
 const spotOf=(i,n)=>[n<2?W*.5:W*(i?.27:.73),shelf()+(H-shelf())*.8];
 const give=(q,i)=>{const t=seats()[i];if(eat[i]>0||dirty[i])return;if(t.a!==q.a||t.k!==served[q.a]){shake[i]=.4;ctx.tone(150);return}served[q.a]++;eat[i]=1.5;t.was=1;eaten[i]=t.o;add(PTS);happy=.8;ctx.sound('win');const [x,y,w,h]=cell(i);s.burst(x+w/2,y+h*.6,'#ff7fbe',14,180)},eaten=[];
 s=stage(host,W,H,{label:'مطعم السلايم مع ربعك',id:'cook',state:()=>({job,turn,made,served,total,D,R,seats:job==='s'&&R?seats():null,ready:job==='s'&&R?ready():null,card,dirty,eat,cell:i=>{const [x,y,w,h]=cell(i);return[(x+w/2)/W,(y+h*.55)/H]},shelf:(i,n)=>{const [x,y]=spotOf(i,n);return[x/W,(y-20)/H]},spot:k=>{const f=D.rec.food,i=TRAY[f].findIndex(x=>x[0]===k),[x,y,w,h]=P.tray.rect(i,f);return[(x+w/2)/W,(y+h/2)/H]},plate:[P.px/W,(P.py-50)/H]}),
  down(x,y){
   if(!R||card>.9)return;if(job==='c'){if(!D)return;if(D.phase==='ready')return send();const k=P.tray.at(x,y,D.rec.food);if(k)return press(k);if(D.phase==='bake')return press('oven');if(D.phase==='pour'&&y>P.floor)press('pour');return}
   const l=ready();if(y>shelf()){const i=l.length<2?0:x>W/2?0:1;if(l[i].n)pick=i,drag={i,x,y,x0:x,y0:y,t:0};return}
   const i=[0,1,2,3].find(i=>{const [a,b,w,h]=cell(i);return x>=a&&x<a+w&&y>=b&&y<b+h});if(i===undefined)return;if(dirty[i]){delete dirty[i];ctx.tone(620);s.burst(x,y,'#8fe3ff',10,140);return}
   const q=l[pick]?.n?l[pick]:l.find(q=>q.n);if(q)give(q,i)
  },
  move(x,y){if(drag){drag.x=x;drag.y=y}},
  up(x,y){if(job==='c'){if(D?.pour(false)==='done')out();return}if(!drag)return;const q=ready()[drag.i];if(y<shelf()&&q?.n){const i=[0,1,2,3].find(i=>{const [a,b,w,h]=cell(i);return x>=a&&x<a+w&&y>=b&&y<b+h});if(i!==undefined)give(q,i)}drag=null},
  cancel(){drag=null;D?.pour(false)},
  step(dt){
   const now=p.time();if(now<0)return;cast(now);card=Math.max(0,card-dt);drop=Math.max(0,drop-dt*5);idle+=dt;happy=Math.max(0,happy-dt);lent=Math.max(0,lent-dt);if(fly&&(fly.t+=dt*2)>=1)fly=null;for(let i=0;i<4;i++){shake[i]=Math.max(0,shake[i]-dt);if(eat[i]>0&&(eat[i]-=dt)<=0){eat[i]=0;dirty[i]=true}}
   if(job==='c'){if(!D&&!fly&&room_()){D=new Dish(lane(me)(made).rec);idle=0}if(D){if(D.step(dt))out();if(D.pouring)ctx.tone(260+D.fill*380)}}
   push(now);const T=p.team();top_(T)
  },
  draw(c,t){if(!R){room(c,2,W,H,P.floor,t);return counter(c,P)}if(job==='c')cookView(c,t);else waitView(c,t);if(card>0)roleCard(c,t)}},ctx);
 const top_=T=>{P.top.score(total);P.top.mid(`<span class="ckLine">😋 ${Math.floor(T.done/PTS/2)}/${Math.ceil(T.hp/PTS/2)}</span>`)};
 // وجه صاحبي بصورة صغيرة.
 const faces=new Map,mug=slot=>{let f=faces.get(slot);if(!f){const q=p.peers().find(a=>a.slot===slot),m=q&&p.team().mates.find(m=>m.id===q.id);if(!m)return null;const cv=document.createElement('canvas');cv.width=cv.height=120;m.face(cv.getContext('2d'));f={cv,col:m.col};faces.set(slot,f)}return f};
 const badge=(c,slot,x,y,r,e)=>{const f=mug(slot);c.fillStyle='#2a1440';dot(c,x,y,r+3);c.fillStyle=f?.col||'#fff';dot(c,x,y,r);if(f){c.save();c.beginPath();c.arc(x,y,r,0,7);c.clip();c.drawImage(f.cv,28,14,64,64,x-r,y-r,r*2,r*2);c.restore()}if(e)word(c,e,x+r*.8,y+r*.75,r*.95)};
 function cookView(c,t){
  room(c,2,P.area,H,P.floor,t);const v=R.by[me],o=D?lane(me)(made):null;
  if(o){ctx.folk(c,P.cx,P.floor+6-(D.phase==='ready'?Math.abs(Math.sin(t*6))*5:0),P.cz,o.look);const [a,b,w,h]=P.bub;bubble(c,a,b,w,h,D.rec,{got:D.got})}
  else if(v!==undefined){badge(c,v,P.area/2,P.floor*.45,P.floor*.24,'🛎️')}
  counter(c,P);
  // كم صحن ينطر صاحبي يوصله.
  if(v!==undefined){const n=made-gone();for(let i=0;i<n;i++)dish(c,lane(me)(gone()+i).rec,lane(me)(gone()+i).rec.steps,P.area-26-i*34,P.floor+36,30,{brown:.6,fill:.7});if(o)badge(c,v,24,P.floor+30,15,'🛎️')}
  if(D)bench(c,P,D,t,drop);else{word(c,'⏳',P.px,P.py-70+Math.sin(t*3)*4,54)}
  if(fly){const k=ease(clamp(fly.t,0,1));dish(c,...held(fly.d),mix(P.px,P.area-30,k),mix(P.py,P.floor+30,k),mix(130,34,k),{brown:.6,fill:.7})}
  if(P.wide)box(c,'#3a2058',P.area,0,W-P.area,H);
  if(D){P.tray.draw(c,t,D.rec.food,1e6,D,made<1||idle>5||lent>0,1/60);if(D.phase==='ready')hand(c,P.px+30,P.py-50,Math.abs(Math.sin(t*4)),.7)}
 }
 function waitView(c,t){
  const y0=shelf();for(let i=0;i<4;i++){const [x,y,w,h]=cell(i);box(c,(i+(i>1))%2?'#ffe1ec':'#ffeef5',x,y,w,h+1)}
  const l=ready(),S=seats(),any=l.some(q=>q.n);
  S.forEach((q,i)=>{
   const [x,y,w,h]=cell(i),sx=Math.sin(shake[i]*50)*6*(shake[i]>0),o=eat[i]>0?eaten[i]:q.o,cx=x+w*(P.wide?.2:.26)+sx,ty=y+h*.8;
   if(!dirty[i]){ctx.folk(c,cx,ty+4-(eat[i]>0?Math.abs(Math.sin(t*12))*7:0),h*(P.wide?.72:.6),o.look)}
   c.fillStyle='#0002';dot(c,x+w*.5,ty+h*.13,w*.42,h*.07);c.fillStyle='#b06a35';rr(c,x+w*.06,ty-2,w*.88,h*.15,12);c.fill();c.fillStyle='#ffd9a0';rr(c,x+w*.06,ty-5,w*.88,h*.1,12);c.fill();
   if(eat[i]>0){dish(c,o.rec,o.rec.steps,x+w*.62,ty+2,h*.5*Math.max(.35,eat[i]/1.5),{brown:.6,fill:.7});for(let k=0;k<3;k++)heart(c,x+w*(.45+k*.16),y+h*.2-(1.5-eat[i])*12+k%2*8,9)}
   else if(dirty[i]){c.fillStyle='#fff';dot(c,x+w*.5,ty-2,30,8);c.fillStyle='#8a5a2c';for(let k=0;k<5;k++)dot(c,x+w*.5-16+k*8,ty-3+k%2*3,2.6,1.7);word(c,'🧽',x+w*.5+Math.sin(t*6)*12,ty-26,30)}
   else{const hot=any&&l.some(a=>a.a===q.a&&a.n&&q.k===served[a.a]);bubble(c,x+w*(P.wide?.4:.47)+sx,y+8,w*(P.wide?.5:.5),h*.62,q.o.rec,{gold:hot&&idle>4});}
  });
  c.fillStyle='#fff';c.fillRect(W/2-1,0,2,y0);box(c,'#7a451f',0,y0-4,W,H);box(c,fade(c,y0,H,'#d9965a','#b06a35'),0,y0+8,W,H);box(c,'#ffd9a0',0,y0-6,W,12);
  l.forEach((q,i)=>{
   const [x,y]=spotOf(i,l.length),z=(H-y0)*.62,held_=drag?.i===i;badge(c,q.cook,x-(l.length<2?W*.36:W*.17),y0+(H-y0)*.36,17,'🧑‍🍳');
   for(let k=Math.min(3,q.n-1);k>0;k--)dish(c,lane(q.cook)(served[q.a]+k).rec,lane(q.cook)(served[q.a]+k).rec.steps,x+(l.length<2?70+k*36:W*.09+k*24),y,z*.5,{brown:.6,fill:.7});
   if(q.n){if(!held_){c.fillStyle='#fff';dot(c,x,y,46,8);if(pick===i&&l.length>1){c.strokeStyle='#ffd23f';c.lineWidth=4;c.beginPath();c.ellipse(x,y,52,12,0,0,7);c.stroke()}dish(c,q.o.rec,q.o.rec.steps,x,y-2,z*(1+.03*Math.sin(t*5)),{brown:.6,fill:.7})}}
   else{c.globalAlpha=.35;c.fillStyle='#fff';dot(c,x,y,46,8);c.globalAlpha=1;const bw=W*(l.length<2?.4:.26);box(c,'#2a144080',x-bw/2,y-z*.5,bw,14,7);box(c,'#5ef0bf',x-bw/2,y-z*.5,Math.max(14,bw*q.done/100),14,7);word(c,'🍳',x,y-z*.5-20+Math.sin(t*5)*3,26)}
  });
  if(drag){const q=l[drag.i];if(q?.n)dish(c,q.o.rec,q.o.rec.steps,drag.x,drag.y+34,84,{brown:.6,fill:.7})}
  else if(any&&served[0]+served[1]<2){const q=l.find(q=>q.n),i=S.findIndex(a=>a.a===q.a&&a.k===served[q.a]);if(!dirty[i]&&!(eat[i]>0)){const [x,y,w,h]=cell(i),[a,b]=spotOf(l.indexOf(q),l.length),k=ease((t*.7)%1);hand(c,mix(a,x+w*.5,k),mix(b-20,y+h*.6,k),1-k,.6)}}
 }
 function roleCard(c,t){const k=ease(clamp(card>1.5?(1.9-card)*2.5:card*2.5,0,1));c.globalAlpha=k*.75;box(c,'#2a1440',0,0,W,H);c.globalAlpha=1;c.save();c.translate(W/2,H*.42);c.scale(k,k);c.fillStyle=job==='c'?'#ffd23f':'#5ef0bf';dot(c,0,0,84);c.fillStyle='#fff';dot(c,0,0,72);word(c,job==='c'?'🧑‍🍳':'🛎️',0,4,78);if(turn)word(c,'🔄',62,-62,40);c.restore();word(c,job==='c'?'إنت تطبخ!':'إنت تقدّم!',W/2,H*.42+118*k,30,'#fff')}
 // 💪 من صاحبه: يحط له الشي اللي بعده.
 s.boost=()=>{if(job==='c'&&D?.phase==='build'){press(D.next[0])}else if(job==='s')for(const i of Object.keys(dirty))delete dirty[i]};
 return s
}
export const openCook=(host,ctx)=>ctx.party?team(host,ctx):solo(host,ctx);
