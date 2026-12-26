// صيد البحر: قواعد الشبكة والسمك، ورسم السمك والبوم. القواعد بدون شاشة عشان tests/arcade.mjs يلعبها.
import {HUES,dark,rr,star} from './art.mjs';
// بدون حد أدنى: السمك ينرسم بوحدات صغيرة.
const dot=(c,x,y,rx,ry=rx)=>{c.beginPath();c.ellipse(x,y,Math.abs(rx),Math.abs(ry),0,0,Math.PI*2);c.fill()};
const SHUT=8,TAU=Math.PI*2,clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),INK='#24103c';
// الاسم، والعمق من فوق لتحت (٠ إلى ١)، والسرعة، والحجم، والنقاط، وكثرته.
export const FISH=[['ميد',.02,.45,46,15,5,22],['شعم',.1,.6,52,17,8,18],['زبيدي',.25,.75,42,20,15,12],['ربيان',.62,.98,30,14,10,12],['قبقب',1,1,26,17,10,8],['نقرور',.35,.8,60,19,12,12],['هامور',.6,.95,30,30,25,3],['لخمة',.75,.97,36,30,20,3],['خثاق',.3,.9,70,20,20,2.2],['حصان البحر',.5,.95,18,17,30,1],['زبيدي ذهبي',.3,.9,64,21,45,.35],['الهامور الملك',.75,.95,40,38,60,.25]].map(([n,a,b,v,s,p,w],id)=>({id,n,a,b,v,s,p,w}));
// اللؤلؤ يفتح أغراض للسلايم: العدد، والقسم، والغرض، والاسم.
export const PEARLS=[[5,'b','gl_pearl','خرز لؤلؤ'],[15,'h','pearl','لؤلؤة'],[35,'m','shell','صدفة'],[70,'w','shell','وعاء الصدفة']];
export class Sea{
 // stage: هدف المرحلة. النوع المطلوب يطلع أكثر، والعلب واللؤلؤ بعد.
 constructor(rand=Math.random,W=360,H=600,secs=75,stage=null){
  Object.assign(this,{rand,W,H,stage,cleaned:0,top:H<450?92:118,floor:H-(H<450?26:44),secs,t:0,score:0,over:false,fish:[],shells:[],jelly:[],junk:[],bx:W/2,tx:W/2,net:{s:'idle',x:W/2,y:0,ty:0,held:[]},wish:null,big:0,got:Array(FISH.length).fill(0),pearls:0,stun:0,drop:7,gift:null,next:0});
  this.q=Math.max(1,(this.floor-this.top)/340);// الشاشة الطويلة شبكتها أسرع، فالوقت واحد عند الكل
  const n=2;for(let i=0;i<n;i++)this.shells.push({x:W*(i+.5+(rand()-.5)*.4)/n,t:rand()*6,k:rand()});
  for(let i=0;i<(W>500?7:5);i++)this.spawn(true)
 }
 get made(){const Q=this.stage;return !Q?0:Q.kind==='one'?this.got[Q.want]:Q.kind==='junk'?this.cleaned:Q.kind==='pearl'?this.pearls:this.got.reduce((a,b)=>a+b,0)}
 get R(){return this.big>0?66:36}
 depth(k){return this.top+44+(this.floor-this.top-62)*k}
 spawn(first){
  const r=this.rand,late=this.t>10,Q=this.stage?.kind==='one'?this.stage.want:-1,list=FISH.filter(f=>late||f.w>9||f.id===Q);if(Q>=0&&r()<.34)list.splice(0,99,FISH[Q]);let k=r()*list.reduce((n,f)=>n+f.w,0),f=list.find(f=>(k-=f.w)<0)||list[0];
  const d=r()<.5?-1:1,y=f.id===4?this.floor-6:this.depth(f.a+(f.b-f.a)*r()),n=f.id<2&&r()<.6?3:1;
  for(let i=0;i<n;i++)this.fish.push({f,d,x:first?this.W*r():d>0?-40-i*30:this.W+40+i*30,y:y+(i%2?16:0),v:f.v*(.8+r()*.4)*(1+Math.min(.35,this.t/200)),t:r()*9})
 }
 // open: المحارة مفتوحة وفيها لؤلؤة تلمع.
 static open(s){return s.t%SHUT>SHUT-2.4&&s.k<.3}
 cast(x,y){if(this.over||this.t>=this.secs)return;const c={x:clamp(x,18,this.W-18),y:clamp(y,this.top+40,this.floor)};if(this.net.s==='idle'&&!this.stun){this.go(c)}else this.wish=c}
 go(c){const n=this.net;this.tx=c.x;n.s='go';n.ty=c.y;n.held=[]}
 step(dt,on=()=>{}){
  if(this.over)return;this.t+=dt;if(this.t>=this.secs)this.wish=null;if(this.t>=this.secs&&this.net.s==='idle'){this.over=true;return}
  this.big=Math.max(0,this.big-dt);this.stun=Math.max(0,this.stun-dt);const W=this.W,r=this.rand,n=this.net;
  for(const q of this.fish){q.t+=dt;q.x+=q.d*q.v*dt;q.y+=Math.sin(q.t*2.2)*(q.f.id===4?0:7)*dt}
  this.fish=this.fish.filter(q=>!q.off&&q.x>-130&&q.x<W+130);
  if((this.next-=dt)<=0){this.next=.75;if(this.fish.length<(W>500?8:7))this.spawn()}
  for(const s of this.shells){const a=Math.floor(s.t/SHUT);s.t+=dt;if(Math.floor(s.t/SHUT)>a)s.k=this.rand()*(this.stage?.kind==='pearl'?.4:1)}
  for(const j of this.jelly){j.t+=dt;j.x+=j.d*20*dt;j.y+=Math.sin(j.t*1.6)*16*dt}this.jelly=this.jelly.filter(j=>j.x>-50&&j.x<W+50);
  if(this.t>14&&!(this.stage?.l<4)&&!this.jelly.length&&r()<dt*.22){const d=r()<.5?-1:1;this.jelly.push({d,x:d>0?-30:W+30,y:this.depth(.2+r()*.5),t:r()*5})}
  for(const j of this.junk){j.t+=dt;j.x+=j.d*14*dt}this.junk=this.junk.filter(j=>!j.off&&j.x>-40&&j.x<W+40);
  if(this.junk.length<(this.stage?.kind==='junk'?3:1)&&r()<dt*(this.stage?.kind==='junk'?.6:.12)){const d=r()<.5?-1:1;this.junk.push({d,k:r()<.5?0:1,x:d>0?-24:W+24,y:this.depth(r()*.7),t:r()*5})}
  if(this.gift){this.gift.y-=26*dt;if(this.gift.y<this.top+14)this.gift=null}else if((this.drop-=dt)<=0){this.drop=17+r()*6;this.gift={x:40+r()*(W-80),y:this.floor-10}}
  // البوم يمشي فوق المكان، والشبكة تنزل، تفتح، وترجع باللي صادته.
  if(n.s==='go'){const d=this.tx-this.bx;this.bx+=Math.sign(d)*Math.min(Math.abs(d),620*dt);if(Math.abs(this.tx-this.bx)<4){n.s='down';n.y=this.top+6;on('cast')}n.x=this.bx}
  else if(n.s==='down'){n.y+=470*this.q*dt;if(n.y>=n.ty){n.y=n.ty;this.scoop(on);n.s='up'}}
  else if(n.s==='up'){n.y-=390*this.q*dt;if(n.y<=this.top){this.land(on);n.s='idle';if(this.wish&&!this.stun){this.go(this.wish);this.wish=null}}}
  else if(this.wish&&!this.stun){this.go(this.wish);this.wish=null}
 }
 scoop(on){
  const n=this.net,R=this.R,hit=(q,s)=>Math.hypot(q.x-n.x,q.y-n.y)<R+s*.55;
  if(this.jelly.some(j=>Math.hypot(j.x-n.x,j.y-n.y)<R*.62+8)){this.stun=.7;on('sting',n);return}
  for(const q of this.fish)if(hit(q,q.f.s)&&n.held.length<6){q.off=true;n.held.push({f:q.f})}
  for(const q of this.junk)if(hit(q,14)){q.off=true;n.held.push({junk:q.k})}
  for(const s of this.shells)if(Math.hypot(s.x-n.x,this.floor-n.y)<R+10&&Sea.open(s)){n.held.push({pearl:s.k<.05?3:1});s.t=0;s.k=this.rand()}
  if(this.gift&&hit(this.gift,20)){this.gift=null;this.big=9;on('big',n)}
  on(n.held.length?'catch':'empty',n)
 }
 land(on){
  const h=this.net.held,fish=h.filter(q=>q.f);let p=0;
  for(const q of h){if(q.f){p+=q.f.p;const fresh=!this.got[q.f.id]++;on('fish',{f:q.f,fresh})}else if(q.pearl){p+=q.pearl>1?50:20;this.pearls+=q.pearl;on('pearl',q)}else{p+=10;this.cleaned++;on('clean',q)}}
  if(fish.length>2){const b=fish.length*5;p+=b;on('many',{n:fish.length,b})}
  this.score+=p;if(p)on('land',{p,n:h.length});this.net.held=[]
 }
}

/* ---------- الرسم ---------- */
const poly=(c,col,...p)=>{c.fillStyle=col;c.beginPath();p.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fill()};
const eye=(c,x,y,r,t)=>{c.fillStyle='#fff';dot(c,x,y,r);c.fillStyle=INK;dot(c,x+r*.15,y,r*.62,t%4<.12?r*.1:r*.62);c.fillStyle='#fff';dot(c,x+r*.35,y-r*.25,r*.22)};
const grin=(c,x,y,r)=>{c.strokeStyle=INK;c.lineWidth=r*.55;c.lineCap='round';c.beginPath();c.arc(x,y,r,.3,2.2);c.stroke()};
// جسم سمكة عادية: لونين وذيل وزعنفة وخطوط. الراس يمين.
function body(c,{L=1,h=.55,a,b,f,bars=0,dots=0,line=''},t){
 const w=Math.sin(t*9)*.16;
 c.fillStyle=f;c.beginPath();c.moveTo(-L*.72,0);c.quadraticCurveTo(-L*1.1,-h*(1.05+w),-L*1.42,-h*(.85+w));c.quadraticCurveTo(-L*1.22,0,-L*1.42,h*(.85-w));c.quadraticCurveTo(-L*1.1,h*(1.05-w),-L*.72,0);c.fill();
 c.beginPath();c.moveTo(L*.35,-h*.75);c.quadraticCurveTo(-L*.1,-h*1.7,-L*.6,-h*.5);c.fill();c.beginPath();c.moveTo(L*.1,h*.8);c.quadraticCurveTo(-L*.25,h*1.45,-L*.45,h*.6);c.fill();
 c.fillStyle=a;dot(c,0,0,L,h);c.save();c.beginPath();c.ellipse(0,0,L,h,0,0,TAU);c.clip();c.fillStyle=b;dot(c,L*.05,h*.75,L*1.05,h*.72);
 if(bars){c.fillStyle=dark(a,.28);for(let i=0;i<bars;i++)c.fillRect(-L*.55+i*L*(1.05/bars),-h,L*.13,h*1.35)}
 if(dots){c.fillStyle=dark(a,.35);for(let i=0;i<dots;i++)dot(c,-L*.6+(i*37%100)/100*L*1.1,-h*.5+(i*53%100)/100*h*.9,L*.06)}
 if(line){c.strokeStyle=line;c.lineWidth=h*.16;c.beginPath();c.moveTo(-L,h*-.06);c.lineTo(L*.4,h*-.06);c.stroke()}
 c.fillStyle='#ffffff55';dot(c,-L*.05,-h*.55,L*.5,h*.16);c.restore();
 c.fillStyle=f;c.beginPath();c.ellipse(-L*.02,h*.2,L*.24,h*.24,.5+w,0,TAU);c.fill();
 eye(c,L*.58,-h*.12,Math.max(.12,h*.24),t);grin(c,L*.78,h*.2,h*.16)
}
const crown=(c,x,y,s)=>{poly(c,'#ffc928',[x-s,y],[x-s*1.1,y-s*1.1],[x-s*.45,y-s*.5],[x,y-s*1.35],[x+s*.45,y-s*.5],[x+s*1.1,y-s*1.1],[x+s,y]);c.fillStyle='#ff4f93';dot(c,x,y-s*.32,s*.2)};
const ART=[
 (c,t)=>body(c,{h:.36,a:'#9fb6cf',b:'#eef6ff',f:'#7f98b4',line:'#7791ad'},t),
 (c,t)=>body(c,{h:.6,a:'#c9d6e4',b:'#f6fbff',f:'#ffd23f'},t),
 (c,t)=>pomfret(c,'#c7d7ea','#eef5ff','#93a9c6',t),
 (c,t)=>{const k=Math.sin(t*7)*.12;c.lineCap='round';c.strokeStyle='#ff6f61';c.lineWidth=.07;for(const j of [-.1,.12]){c.beginPath();c.moveTo(.75,-.3);c.quadraticCurveTo(1.35,-.75+j+k,1.5,.1+j);c.stroke()}for(let i=0;i<5;i++){c.beginPath();c.moveTo(.4-i*.24,.18);c.lineTo(.3-i*.24+k,.62);c.stroke()}
  for(let i=5;i>=0;i--){c.fillStyle=i%2?'#ff9a86':'#ffb9a6';dot(c,.5-i*.26,-.1+i*i*.035,.36-i*.03,.36-i*.03)}poly(c,'#ff6f61',[-.86,.6],[-1.35,.5],[-1.2,.85],[-1.3,1.15],[-.8,.95]);eye(c,.68,-.22,.14,t);grin(c,.74,.02,.09)},
 (c,t)=>{const k=Math.sin(t*8)*.1;c.strokeStyle='#d9562f';c.lineWidth=.13;c.lineCap='round';for(const i of [-1,1])for(let j=0;j<3;j++){c.beginPath();c.moveTo(i*.5,.1+j*.12);c.lineTo(i*(1.02+j*.05),.14+j*.2+(j%2?k:-k));c.lineTo(i*(.98+j*.02),.52+j*.1);c.stroke()}
  for(const i of [-1,1]){c.beginPath();c.moveTo(i*.6,-.05);c.lineTo(i*.98,-.42+k*i);c.stroke();c.fillStyle='#ff7d4d';c.save();c.translate(i*1.02,-.62+k*i);c.rotate(i*.5);dot(c,0,0,.26,.32);c.fillStyle='#d9562f';poly(c,'#d9562f',[-.06,-.34],[.06,-.34],[0,-.02]);c.restore()}
  c.fillStyle='#ff7d4d';dot(c,0,.1,.76,.46);c.fillStyle='#ffa27d';dot(c,0,-.04,.52,.2);for(const i of [-1,1]){c.strokeStyle='#d9562f';c.lineWidth=.09;c.beginPath();c.moveTo(i*.2,-.2);c.lineTo(i*.22,-.48);c.stroke();eye(c,i*.22,-.52,.17,t)}grin(c,0,.08,.17)},
 (c,t)=>body(c,{h:.52,a:'#d9c49a',b:'#fff7e2',f:'#c79b56',dots:12},t),
 (c,t)=>body(c,{h:.62,a:'#a9754c',b:'#e9c79c',f:'#7c4f30',dots:16,bars:3},t),
 (c,t)=>{const k=Math.sin(t*4)*.2;c.strokeStyle='#7f6aa8';c.lineWidth=.09;c.lineCap='round';c.beginPath();c.moveTo(-.55,0);c.quadraticCurveTo(-1.1,k,-1.6,-k*.6);c.stroke();c.fillStyle='#9f8ac9';c.beginPath();c.moveTo(.85,0);c.quadraticCurveTo(.35,-.5,-.05,-.85-k);c.quadraticCurveTo(-.35,-.35,-.65,0);c.quadraticCurveTo(-.35,.35,-.05,.62+k);c.quadraticCurveTo(.35,.4,.85,0);c.fill();c.fillStyle='#c3b3e6';dot(c,.16,0,.42,.26);c.fillStyle='#ffffff66';for(let i=0;i<4;i++)dot(c,-.05+i*.13,-.35+i%2*.6,.05);eye(c,.45,-.13,.12,t);eye(c,.45,.14,.12,t+.05);grin(c,.62,.02,.07)},
 (c,t)=>{const k=Math.sin(t*6)*.12;c.strokeStyle='#ff8fb8';c.lineCap='round';for(let i=0;i<6;i++){c.lineWidth=.12;c.beginPath();c.moveTo(.5,-.24+i*.1);c.quadraticCurveTo(.95,-.42+i*.17+k,1.25,-.4+i*.16-k);c.stroke()}c.fillStyle='#ffb3cf';dot(c,-.35,-.04,.78,.55);c.fillStyle='#ffa0c4';dot(c,-.35,0,.7,.4);c.fillStyle='#ff7fae';for(let i=0;i<5;i++)dot(c,-.85+i*.22,-.18+i%2*.2,.055);c.fillStyle='#ffa0c4';dot(c,.38,0,.34,.36);eye(c,.42,-.08,.17,t);grin(c,.5,.14,.09)},
 (c,t)=>{c.save();c.rotate(Math.sin(t*2)*.08);c.strokeStyle='#ffb52e';c.lineCap='round';c.lineWidth=.34;c.beginPath();c.moveTo(.05,-.45);c.quadraticCurveTo(-.35,.1,.02,.5);c.quadraticCurveTo(.3,.95,-.05,1.08);c.stroke();c.lineWidth=.2;c.beginPath();c.arc(-.08,.92,.17,.2,4.4);c.stroke();c.fillStyle='#ffd23f';c.beginPath();c.ellipse(-.36,.05,.2,.32+Math.sin(t*12)*.05,.2,0,TAU);c.fill();c.fillStyle='#ffb52e';dot(c,.16,-.72,.36,.32);rr(c,.36,-.76,.5,.2,.1);c.fill();for(let i=0;i<3;i++)poly(c,'#ff8a3c',[-.12+i*.16,-.98],[-.04+i*.16,-1.24],[.06+i*.16,-1]);c.strokeStyle='#e08a12';c.lineWidth=.05;for(let i=0;i<4;i++){c.beginPath();c.moveTo(-.2,-.15+i*.2);c.lineTo(.12,-.18+i*.2);c.stroke()}eye(c,.24,-.78,.13,t);c.restore()},
 (c,t)=>{pomfret(c,'#ffcf3a','#fff3b0','#ff9f1c',t);c.fillStyle='#fff';for(let i=0;i<3;i++){const a=t*1.5+i*2.1;star(c,Math.cos(a)*1.1,Math.sin(a)*.9,.13,'#fff')}},
 (c,t)=>{body(c,{h:.66,a:'#8a5ad0',b:'#e2c8ff',f:'#5c33a0',dots:14,bars:3},t);crown(c,.42,-.56,.28)}
];
function pomfret(c,a,b,f,t){const w=Math.sin(t*8)*.12;poly(c,f,[-.55,0],[-1.25,-.62-w],[-1.02,0],[-1.25,.62-w]);c.fillStyle=f;c.beginPath();c.moveTo(.35,-.5);c.quadraticCurveTo(-.1,-1.35,-.75,-.95);c.quadraticCurveTo(-.45,-.6,-.6,-.15);c.fill();c.beginPath();c.moveTo(.35,.5);c.quadraticCurveTo(-.1,1.35,-.75,.95);c.quadraticCurveTo(-.45,.6,-.6,.15);c.fill();c.fillStyle=a;dot(c,.05,0,.84,.72);c.fillStyle=b;dot(c,.12,.16,.66,.48);c.fillStyle='#ffffff70';dot(c,.02,-.42,.38,.12);eye(c,.5,-.12,.16,t);grin(c,.66,.12,.1);c.fillStyle=f;c.beginPath();c.ellipse(.02,.14,.22,.13,.5+w,0,TAU);c.fill()}
// s نص الطول. d اتجاه السباحة. shade: ظل للي ما انصاد بعد.
export function fish(c,id,x,y,s,t,d=1,tilt=0){c.save();c.translate(x,y);c.scale(d*s,s);c.rotate(tilt);ART[id](c,t);c.restore()}
export function shade(c,id,x,y,s,box){const k=document.createElement('canvas');k.width=k.height=box;const g=k.getContext('2d');fish(g,id,box/2,box/2,s*box/100,1);g.globalCompositeOperation='source-in';g.fillStyle='#ffffff2e';g.fillRect(0,0,box,box);c.drawImage(k,x-50,y-50,100,100)}
export function pearl(c,x,y,r,t,gold){const g=c.createRadialGradient(x-r*.35,y-r*.4,r*.1,x,y,r);g.addColorStop(0,'#fff');g.addColorStop(.5,gold?'#ffe08a':'#fdeef8');g.addColorStop(1,gold?'#e09a1c':'#c9b1e0');c.fillStyle=g;dot(c,x,y,r);c.fillStyle='#ffffffd0';dot(c,x-r*.35,y-r*.4,r*.24)}
export function oyster(c,x,y,s,q,t){
 const k=q.t%SHUT-SHUT+2.8,up=q.k<.3?clamp(k<0?0:k<.4?k/.4:k>2.5?(2.8-k)/.3:1,0,1):0,ribs=(col,n)=>{c.strokeStyle=col;c.lineWidth=s*.07;for(let i=-n;i<=n;i++){c.beginPath();c.moveTo(0,0);c.lineTo(i*s*.3,-s*.72);c.stroke()}};
 c.save();c.translate(x,y);
 if(up>.1){c.fillStyle='#fff6c0';c.globalAlpha=.35*up+.12*Math.sin(t*6);dot(c,0,-s*.5,s*1.5,s*1.2);c.globalAlpha=1}
 c.save();c.translate(0,-s*.12);c.scale(1,.42+up*.62);c.fillStyle='#b26a93';dot(c,0,-s*.45,s,s*.72);c.fillStyle=up>.4?'#ffd9ea':'#d68bb2';dot(c,0,-s*.42,s*.86,s*.6);ribs(up>.4?'#f7b7d2':'#b26a93',2);c.restore();
 if(up>.35)pearl(c,0,-s*.36,s*.34*up,t,q.k<.05);
 c.fillStyle='#b26a93';c.beginPath();c.ellipse(0,-s*.1,s*1.04,s*.42,0,0,Math.PI);c.fill();c.fillStyle='#d68bb2';c.beginPath();c.ellipse(0,-s*.1,s*.9,s*.3,0,0,Math.PI);c.fill();
 if(up<.3){c.fillStyle=INK;for(const i of [-1,1])dot(c,i*s*.26,-s*.42,s*.08,t%4<.12?.6:s*.1)}c.restore()
}
export function jellyfish(c,x,y,s,t){c.save();c.translate(x,y);const k=Math.sin(t*3)*.12;c.fillStyle='#ff5d8f30';dot(c,0,0,s*1.5);c.strokeStyle='#ff9ec4';c.lineWidth=s*.13;c.lineCap='round';for(let i=-2;i<3;i++){c.beginPath();c.moveTo(i*s*.32,s*.1);c.quadraticCurveTo(i*s*.32+Math.sin(t*4+i)*s*.3,s*.7,i*s*.36,s*(1.25+k));c.stroke()}
 c.fillStyle='#ff6f9f';c.beginPath();c.ellipse(0,s*.1,s*(1+k),s*(.95-k),0,Math.PI,0);c.quadraticCurveTo(s*.75,s*.42,s*.5,s*.12);c.quadraticCurveTo(s*.25,s*.42,0,s*.12);c.quadraticCurveTo(-s*.25,s*.42,-s*.5,s*.12);c.quadraticCurveTo(-s*.75,s*.42,-s,s*.1);c.fill();c.fillStyle='#ffffff66';dot(c,-s*.4,-s*.45,s*.24,s*.14);
 c.strokeStyle=INK;c.lineWidth=s*.1;for(const i of [-1,1]){c.beginPath();c.moveTo(i*s*.5,-s*.42);c.lineTo(i*s*.18,-s*.28);c.stroke();c.fillStyle=INK;dot(c,i*s*.3,-s*.12,s*.11)}
 c.fillStyle='#ffe26a';for(let i=0;i<3;i++){const a=t*5+i*2.1;poly(c,'#ffe26a',[Math.cos(a)*s*1.4,Math.sin(a)*s*1.2-s*.2],[Math.cos(a)*s*1.4+s*.16,Math.sin(a)*s*1.2],[Math.cos(a)*s*1.4-s*.1,Math.sin(a)*s*1.2+s*.04])}c.restore()}
export function litter(c,x,y,k,t){c.save();c.translate(x,y);c.rotate(Math.sin(t*1.4)*.35);if(k){c.fillStyle='#e8fbffc0';rr(c,-8,-10,16,26,6);c.fill();c.fillStyle='#3fa9ff';c.fillRect(-8,0,16,8);c.fillStyle='#ff5d5d';rr(c,-5,-18,10,8,2);c.fill()}else{c.fillStyle='#ffffffb8';c.beginPath();c.moveTo(-13,-8);c.quadraticCurveTo(0,-2,13,-8);c.lineTo(11,14);c.quadraticCurveTo(0,20,-11,14);c.fill();c.strokeStyle='#ffffffb8';c.lineWidth=3;c.beginPath();c.arc(-6,-9,5,Math.PI,0);c.arc(7,-9,5,Math.PI,0);c.stroke()}c.restore()}
// البوم الكويتي: مقدمة طويلة، شراع مثلث، وخط أبيض.
export function dhow(c,x,y,t,col='#ff5d8f',k=1){
 c.save();c.translate(x,y+Math.sin(t*1.8)*2.5);c.rotate(Math.sin(t*1.3)*.03);c.scale(k,k);
 c.strokeStyle='#6b3d1e';c.lineWidth=5;c.lineCap='round';c.beginPath();c.moveTo(-14,-6);c.lineTo(-10,-86);c.stroke();c.lineWidth=3.5;c.beginPath();c.moveTo(-44,-26);c.lineTo(26,-98);c.stroke();
 const puff=Math.sin(t*1.5)*3;c.fillStyle='#fff7ea';c.beginPath();c.moveTo(-42,-27);c.lineTo(24,-95);c.quadraticCurveTo(46+puff,-52,34,-20);c.quadraticCurveTo(0,-30+puff*.5,-42,-27);c.fill();
 c.save();c.clip();c.fillStyle=col;c.beginPath();c.moveTo(-50,-22);c.lineTo(50,-60);c.lineTo(54,-44);c.lineTo(-20,-18);c.fill();c.restore();
 poly(c,col,[-10,-86],[-34,-92+puff],[-10,-98]);
 c.fillStyle='#8a5028';c.beginPath();c.moveTo(-62,-12);c.lineTo(48,-12);c.quadraticCurveTo(66,-16,82,-40);c.lineTo(88,-38);c.quadraticCurveTo(72,8,42,16);c.lineTo(-44,16);c.quadraticCurveTo(-62,10,-66,-22);c.fill();
 c.fillStyle='#a9683a';c.beginPath();c.moveTo(-64,-14);c.lineTo(48,-12);c.quadraticCurveTo(66,-16,80,-36);c.quadraticCurveTo(66,-4,46,0);c.lineTo(-60,0);c.fill();c.strokeStyle='#fff7ea';c.lineWidth=3;c.beginPath();c.moveTo(-60,1);c.lineTo(46,1);c.quadraticCurveTo(64,-6,77,-28);c.stroke();
 c.fillStyle='#ffd23f';for(let i=0;i<5;i++)dot(c,-44+i*20,-6,2.4);c.restore()
}
// حبل وشبكة. o: مفتوحة ١، ملمومة ٠.
export function net(c,x,y0,y,R,o,t,gold){
 c.strokeStyle=gold?'#ffd23f':'#e9d7b4';c.lineWidth=2.5;c.beginPath();c.moveTo(x,y0);c.lineTo(x,y-R*.7);c.stroke();
 const w=R*(.5+.5*o),h=R*(1.1-.1*o);c.save();c.translate(x,y);c.fillStyle=gold?'#ffd23f30':'#ffffff22';c.beginPath();c.moveTo(0,-R*.75);c.quadraticCurveTo(w*1.1,-h*.4,w,h*.35);c.quadraticCurveTo(0,h*1.15,-w,h*.35);c.quadraticCurveTo(-w*1.1,-h*.4,0,-R*.75);c.fill();
 c.lineWidth=2;c.strokeStyle=gold?'#ffd23f':'#fff6df';c.stroke();c.clip();c.lineWidth=1.3;c.globalAlpha=.75;for(let i=-6;i<7;i++){c.beginPath();c.moveTo(i*R*.26,-R);c.lineTo(i*R*.26+R*1.1,R);c.moveTo(i*R*.26,-R);c.lineTo(i*R*.26-R*1.1,R);c.stroke()}c.restore();
 c.fillStyle='#ff8a3c';for(let i=-2;i<3;i++)dot(c,x+i*w*.45,y+h*(.72-Math.abs(i)*.16),3)
}
export function sea(c,W,H,top,floor,t){
 const s=c.createLinearGradient(0,0,0,top);s.addColorStop(0,'#7fd0ff');s.addColorStop(1,'#ffe9c4');c.fillStyle=s;c.fillRect(0,0,W,top+6);
 c.fillStyle='#fff6d0';dot(c,W*.14,top*.36,22);c.fillStyle='#ffffffb0';for(let i=0;i<3;i++){const x=(W*(.3+i*.36)+t*5)%(W+90)-45,y=top*(.2+i%2*.18);dot(c,x,y,24,9);dot(c,x+9,y-7,14,10)}
 c.strokeStyle='#5b6f9c';c.lineWidth=2;for(let i=0;i<2;i++){const x=(W*.7+i*34+t*9)%(W+60)-20,y=top*.3+i*9+Math.sin(t*3+i)*3;c.beginPath();c.arc(x-5,y,5,Math.PI*1.1,0);c.arc(x+5,y,5,Math.PI,Math.PI*1.9);c.stroke()}
 // الأبراج من بعيد
 c.fillStyle='#9db7de90';const X=W*.84;c.fillRect(X-2,top-58,4,58);dot(c,X,top-34,9);dot(c,X,top-50,5);c.fillRect(X+17,top-42,3,42);dot(c,X+18,top-26,6);for(let i=0;i<6;i++)c.fillRect(X-50+i*9-(i%2)*3,top-12-i*37%14,8,30);
 const g=c.createLinearGradient(0,top,0,H);g.addColorStop(0,'#3ec7e8');g.addColorStop(.45,'#1f8fd0');g.addColorStop(1,'#1d4f9e');c.fillStyle=g;c.fillRect(0,top,W,H-top);
 c.fillStyle='#ffffff16';for(let i=0;i<4;i++){const x=W*(.05+i*.28)+Math.sin(t*.5+i)*12;poly(c,'#ffffff14',[x,top],[x+34,top],[x+80,H],[x-10,H])}
 c.fillStyle='#e8c98a';c.beginPath();c.moveTo(-5,H+5);c.lineTo(-5,floor+4);for(let i=0;i<=6;i++)c.quadraticCurveTo(W*(i-.5)/6,floor+(i%2?-7:13),W*i/6,floor+4);c.lineTo(W+5,H+5);c.fill();c.fillStyle='#d6b270';for(let i=0;i<9;i++)dot(c,(i*71+20)%W,floor+16+i%3*9,7,2.4);
 for(let i=0;i<Math.ceil(W/62);i++){const x=(i*83+24)%W,h=26+i*31%34;c.strokeStyle=i%3?'#2fbf8a':'#ff7f9c';c.lineWidth=6;c.lineCap='round';for(const j of [-1,1]){c.beginPath();c.moveTo(x+j*5,floor+12);c.quadraticCurveTo(x+j*9+Math.sin(t*1.6+i)*7,floor-h*.5,x+j*4+Math.sin(t*1.6+i)*12,floor-h);c.stroke()}}
 c.strokeStyle='#ffffff80';c.lineWidth=1.6;for(let i=0;i<8;i++){const q=(t*.12+i*.137)%1;c.beginPath();c.arc((i*97+30)%W+Math.sin(t+i)*5,floor-(floor-top)*q,2.4+i%3*1.5,0,TAU);c.stroke()}
}
export function waves(c,W,top,t){for(const [k,col,y] of [[1,'#8fe6f7',0],[1.4,'#5fd3ee',5]]){c.fillStyle=col;c.beginPath();c.moveTo(-5,top+12);for(let x=-5;x<=W+5;x+=9)c.lineTo(x,top+y+Math.sin(x*.045*k+t*1.8*k)*3.2);c.lineTo(W+5,top+12+y);c.closePath();c.globalAlpha=.75;c.fill();c.globalAlpha=1}}
export {HUES};
