// سلايم الربع: بوكس كبير واحد، وكل واحد يعصر لونه من جهازه. التقدم من مجموع الكل، فالمرحلة تتغير عند الكل بنفس الوقت.
// ما ينرسل إلا رقم اللاعب (كم عصر)، والباقي ينرسم عند كل واحد.
import {bottle,spoonArt,tubGeo,tubBack,tubFront,half} from './big.mjs';
import {lerp} from './rules.mjs';
import {pic} from './art.mjs';
const TAU=Math.PI*2,INK='#33174e',clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),ease=t=>t*t*(3-2*t);
// غراء، رغوة، معلقة، منشط: كل وحدة لين كم من الشغل كله.
export const PARTS=[['glue',.4],['foam',.64],['stir',.86],['act',1]],TAP=10,GAP=190;
export const partAt=f=>{const i=PARTS.findIndex(p=>f<p[1]-1e-9);return i<0?4:i};
// كل ما زاد الربع كبر السلايم.
export const palSize=n=>n>3?50:n>2?30:20;
export const teamHue=cols=>{let c=cols[0]||'#ff8cc6';cols.slice(1).forEach((x,i)=>{c=lerp(c,x,1/(i+2))});return c};
const SPOTS={1:[0],2:[-.4,.4],3:[0,-.66,.66],4:[-.24,.24,-.74,.74]};
const CSS=`
.tg{display:grid;gap:10px;width:100%;max-width:760px;margin:auto;touch-action:none;user-select:none;-webkit-user-select:none}
.tg canvas{display:block;width:100%;height:clamp(230px,calc(100dvh - 316px),640px);border-radius:24px;touch-action:none}
.tgTray{display:flex;align-items:center;gap:14px;justify-content:center}
.tgPress{flex:none;width:122px;height:122px;border-radius:50%;background:#ffd23f;box-shadow:0 9px 0 #c99a10;display:grid;place-items:center;touch-action:none}
.tgPress:active,.tgPress.down{transform:translateY(7px) scale(.96);box-shadow:0 2px 0 #c99a10}.tgPress svg{width:82px;height:82px;pointer-events:none}.tgPress i{font-size:64px;font-style:normal;line-height:1}
.tgPress[data-s=foam]{background:#8fe3ff;box-shadow:0 9px 0 #3f9cc0}.tgPress[data-s=stir]{background:#ff9ecb;box-shadow:0 9px 0 #c85a92}.tgPress[data-s=act]{background:#5ef0bf;box-shadow:0 9px 0 #1f9f76}
.tgBar{flex:1;min-width:0;max-width:420px;display:grid;gap:8px}.tgBar>i{display:block;height:24px;border-radius:99px;background:#47266f;overflow:hidden;direction:ltr}.tgBar>i::after{content:'';display:block;height:100%;width:calc(var(--p)*100%);border-radius:99px;background:linear-gradient(90deg,#ffd23f,#5ef0bf);transition:width .25s}
.tgDots{display:flex;justify-content:space-around;direction:ltr}.tgDots span{width:44px;height:44px;border-radius:50%;display:grid;place-items:center;font-size:24px;background:#47266f;opacity:.55}.tgDots svg{width:30px;height:30px}.tgDots .on{opacity:1;box-shadow:0 0 0 4px #ffd23f}.tgDots .ok{opacity:1;background:#1f9f76}
@media(min-width:700px) and (min-height:621px){.tgPress{width:150px;height:150px}.tgPress svg{width:102px;height:102px}}
@media(max-height:620px) and (max-aspect-ratio:1/1){.tgPress{width:96px;height:96px}.tgPress svg{width:64px;height:64px}.tgPress i{font-size:48px}.tg canvas{height:clamp(200px,calc(100dvh - 286px),400px)}}
@media(min-aspect-ratio:1/1){.tg{grid-template-columns:1.6fr 1fr;align-items:center;max-width:1000px}.tg canvas{height:clamp(200px,calc(100dvh - 150px),620px)}.tgTray{flex-direction:column-reverse}.tgBar{flex:none;width:100%}}`;
export function mountTogether(host,ctx){
 const p=ctx.party,el=document.createElement('div');el.className='tg';
 el.innerHTML=`<style>${CSS}</style><canvas aria-label="بوكس سلايم الربع"></canvas><div class="tgTray"><button class="tgPress" data-s="glue" aria-label="اعصر"></button><div class="tgBar"><div class="tgDots">${[pic('g','white'),pic('a','foam'),'🥄',pic('k','norm')].map(x=>`<span>${x}</span>`).join('')}</div><i></i></div></div>`;host.append(el);
 const cv=el.querySelector('canvas'),btn=el.querySelector('.tgPress'),bar=el.querySelector('.tgBar>i'),dots=[...el.querySelectorAll('.tgDots span')],c=cv.getContext('2d');
 let w=0,h=0,raf=0,last=0,tm=0,mine=0,tapAt=-9e9,hold=0,part=-1,glue=0,foam=0,mixP=0,th=0,won=0,ang=0,touch=null,way=0,fx=[],dead=false;const hands=new Map,faces=new Map;
 const hand=id=>{let x=hands.get(id);if(!x)hands.set(id,x={sq:0,to:0,flow:0,n:null});return x};
 const SAY=['b-squeeze','b-foam','b-stir','b-act'];
 function add(n){if(p.wait()||won)return;mine+=n;p.score(mine)}
 function squeeze(){
  const now=performance.now();if(dead||won||p.wait()||now-tapAt<GAP)return;tapAt=now;const me=hand('me');me.to=1;me.flow=.34;way+=.5;add(TAP);if(part===2)ctx.tone(240+mixP*380);else ctx.sound(part===3?'plop':'squish')
 }
 const at=e=>{const r=cv.getBoundingClientRect();return{x:e.clientX-r.left,y:e.clientY-r.top}};
 btn.onpointerdown=e=>{e.preventDefault();try{btn.setPointerCapture(e.pointerId)}catch{}btn.classList.add('down');hold=1;squeeze()};btn.onpointerup=btn.onpointercancel=btn.onlostpointercapture=()=>{hold=0;btn.classList.remove('down')};
 btn.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();squeeze()}};
 let far=0;cv.onpointerdown=e=>{try{cv.setPointerCapture(e.pointerId)}catch{}touch=at(e);if(part!==2)hold=1;squeeze()};
 cv.onpointermove=e=>{if(!touch)return;const q=at(e);if(part===2&&w){far+=Math.hypot(q.x-touch.x,q.y-touch.y)/w;if(far>.32){far=0;squeeze()}}touch=q};
 cv.onpointerup=cv.onpointercancel=cv.onlostpointercapture=()=>{touch=null;hold=0};
 function look(i){part=i;const s=PARTS[Math.min(i,3)][0];btn.dataset.s=s;btn.innerHTML=s==='glue'?pic('g','white'):s==='foam'?pic('a','foam'):s==='stir'?'<i>🥄</i>':pic('k','norm');dots.forEach((d,j)=>d.className=j<i?'ok':j===i?'on':'');if(i<4)ctx.say?.(SAY[i])}
 function win(T){won=tm||.01;hold=0;look(4);ctx.sound('win');btn.style.visibility='hidden';for(let i=0;i<46;i++)fx.push({x:w/2+(Math.random()-.5)*w*.5,y:h*.6,vx:(Math.random()-.5)*w*1.2,vy:-h*(.4+Math.random()*.7),r:5+Math.random()*9,c:['#ffd23f','#5ef0bf','#ff8cc6','#8fe3ff'][i%4],t:0})}
 const star=(x,y,r,col)=>{c.fillStyle=col;c.beginPath();for(let i=0;i<10;i++){const q=i%2?r*.45:r,a=i*TAU/10-TAU/4;c.lineTo(x+Math.cos(a)*q,y+Math.sin(a)*q)}c.closePath();c.fill()};
 function face(m,x,y,r){let f=faces.get(m.id);if(!f){f=document.createElement('canvas');f.width=f.height=120;m.face(f.getContext('2d'));faces.set(m.id,f)}c.fillStyle=m.col;c.strokeStyle='#fff';c.lineWidth=2.5;c.beginPath();c.arc(x,y,r,0,TAU);c.fill();c.stroke();c.save();c.beginPath();c.arc(x,y,r-1.5,0,TAU);c.clip();c.drawImage(f,8,0,104,104,x-r,y-r*.9,r*2,r*2);c.restore()}
 function frame(ms){
  if(dead)return;raf=requestAnimationFrame(frame);if(document.hidden){last=ms;return}const dt=Math.min(.05,(ms-(last||ms))/1000);last=ms;tm+=dt;
  if(cv.clientWidth!==w||cv.clientHeight!==h){w=cv.clientWidth;h=cv.clientHeight;const d=Math.min(2,devicePixelRatio||1);cv.width=w*d;cv.height=h*d;c.setTransform(d,0,0,d,0,0)}if(!w||!h)return;
  const T=p.team(),f=clamp(T.done/T.hp,0,1),i=partAt(f);if(i<4&&i!==part&&!won)look(i);if(f>=1&&!won)win(T);bar.style.setProperty('--p',f);
  if(hold&&!won&&performance.now()-tapAt>290)squeeze();
  const to=(v,g,k)=>v+(g-v)*Math.min(1,dt*k),span=j=>clamp((f-(j?PARTS[j-1][1]:0))/(PARTS[j][1]-(j?PARTS[j-1][1]:0)),0,1);
  glue=to(glue,span(0)*.5,5);foam=to(foam,span(1),5);mixP=to(mixP,span(2),4);th=to(th,span(3),4);ang+=dt*(part===2?1.6:.3);
  const team=[{id:'me',col:ctx.col,me:true},...T.mates],n=clamp(team.length,1,4),cols=[...team].map(t=>t.col).sort(),hue=lerp(teamHue(cols),'#ffffff',.1);
  for(const m of T.mates){const x=hand(m.id);if(x.n!==null&&m.n>x.n){x.to=1;x.flow=.5}x.n=m.n}
  for(const x of hands.values()){x.sq+=(x.to-x.sq)*Math.min(1,dt*(x.to?24:11));if(x.to&&x.sq>.92)x.to=0;x.flow=Math.max(0,x.flow-dt)}
  const W=Math.min(w*.43,h*.44)*(.86+.045*n),G=tubGeo(w/2,h*.955,W),{X,Y,H,D}=G,sx=k=>X+(SPOTS[n][k]??0)*W;
  // المكان والطاولة
  const b=c.createLinearGradient(0,0,0,h);b.addColorStop(0,'#5a37a3');b.addColorStop(1,'#a879e8');c.fillStyle=b;c.fillRect(0,0,w,h);for(let k=0;k<12;k++)star((k*97+30)%w,(k*61+18)%(h*.5),3+k%3,'#ffffff30');
  const ty=Y+H*.86;c.fillStyle='#c97b4a';c.fillRect(0,ty,w,h-ty);c.fillStyle='#e2965f';c.fillRect(0,ty,w,(h-ty)*.45);c.strokeStyle=INK;c.lineWidth=G.L;c.beginPath();c.moveTo(0,ty);c.lineTo(w,ty);c.stroke();c.fillStyle='#0003';c.beginPath();c.ellipse(X,Y+H,W*1.08,W*.09,0,0,TAU);c.fill();
  tubBack(c,G);
  const lift=won?clamp((tm-won)/1.1,0,1):0,level=glue+.38*mixP,y=Y+H*(.95-level*.92),a=half(G,y-Y)-W*.04,bb=half(G,H)-W*.05,d=D*.86;
  if(level>.01&&lift<1){
   const m=ease(mixP),base=lerp(lerp(hue,'#ffffff',.5),hue,m);c.save();c.globalAlpha=1-lift;
   c.beginPath();c.moveTo(X-a,y);c.lineTo(X+a,y);c.lineTo(X+bb,Y+H*.97);c.lineTo(X-bb,Y+H*.97);c.closePath();c.fillStyle=lerp(base,'#3a1c66',.12);c.fill();
   // كل لون نزل تحت قنينة صاحبه، وبالخلط يصيرون لون واحد.
   if(m<1){c.save();c.clip();c.globalAlpha*=1-m;team.slice(0,4).forEach((t,k)=>{c.fillStyle=lerp(t.col,'#3a1c66',.1);const x=sx(k),q=a*(1.05/n);c.beginPath();c.moveTo(x-q,y-2);for(let j=0;j<=6;j++)c.lineTo(x-q+Math.sin(j*1.3+k*2+ang)*W*.05,y+(Y+H-y)*j/6);for(let j=6;j>=0;j--)c.lineTo(x+q+Math.sin(j*1.5+k+ang)*W*.05,y+(Y+H-y)*j/6);c.closePath();c.fill()});c.restore()}
   c.fillStyle=base;c.beginPath();c.moveTo(X-a,y);c.lineTo(X-a*.87,y-d);c.lineTo(X+a*.87,y-d);c.lineTo(X+a,y);c.closePath();c.fill();
   if(m<1){c.save();c.clip();c.globalAlpha*=1-m;team.slice(0,4).forEach((t,k)=>{c.fillStyle=t.col;const s=.55*Math.sin(ang*.7)*mixP*4;c.beginPath();c.ellipse(sx(k)+s*W*.2,y-d*.5+Math.cos(ang+k*2)*d*.1,a*(1.1/n),d*.36,0,0,TAU);c.fill()});c.restore()}
   c.lineCap='round';c.strokeStyle='#ffffff80';c.lineWidth=W*.026;for(let k=0;k<3;k++){c.beginPath();c.ellipse(X,y-d*.5,a*(.25+k*.2),d*(.14+k*.11),0,ang*1.3+k*2,ang*1.3+k*2+1.3);c.stroke()}
   if(foam>.01&&mixP<.95){c.globalAlpha=(1-lift)*(1-ease(clamp(mixP*1.1,0,1)));const up=H*.42*foam,a1=half(G,y-up-Y)-W*.04;c.fillStyle='#eaf0ff';c.beginPath();c.moveTo(X-a,y+2);c.lineTo(X-a1,y-up);c.lineTo(X+a1,y-up);c.lineTo(X+a,y+2);c.closePath();c.fill();
    for(let r=2;r>=0;r--)for(let k=0;k<8;k++){const u=-.92+1.84*(k+(r%2?.5:0))/(r%2?8:7),R=W*(.13+.03*Math.sin(k*2.3+r)),xx=X+u*a1*(1-.05*r),yy=y-up-r*d*.3+Math.sin(k*1.7+r*2)*W*.02;c.fillStyle='#fff';c.beginPath();c.arc(xx,yy,R,0,TAU);c.fill();c.strokeStyle='#c9d6f7';c.lineWidth=Math.max(1,W*.012);c.beginPath();c.arc(xx-R*.1,yy-R*.1,R*.72,3.5,5.5);c.stroke()}}
   c.globalAlpha=1-lift;
   if(th>.04)for(let k=0;k<Math.round(4+th*7);k++){const q=ang*.8+k*2.4,r=.18+((k*29)%10)/15,x=X+Math.cos(q)*r*a,yy=y-d*.5+Math.sin(q)*r*d*.5,R=W*(.09+th*.13);c.fillStyle=lerp(hue,'#ffffff',.1+.06*(k%3));c.beginPath();c.ellipse(x,yy-R*.28*th,R*1.25,R*(.42+th*.3),0,0,TAU);c.fill();c.strokeStyle=lerp(hue,'#3a1c66',.25);c.lineWidth=1.5;c.beginPath();c.ellipse(x,yy-R*.28*th,R*1.25,R*(.42+th*.3),0,.2,2.6);c.stroke()}
   c.restore()
  }
  // كل واحد وعدته: قنينته بلونه، أو معلقته.
  if(!won){
   const kind=['g','foam','g','act'][part]||'g',room=Y-D*.5;
   if(part===2)team.slice(0,4).forEach((t,k)=>{const x=hand(t.id),q=(t.me?way:(t.n||0)/20)+k*TAU/n,px=X+Math.cos(q)*a*.5,py=y-d*.5+Math.sin(q)*d*.3;spoonArt(c,px,py,W*(t.me?1.2:1),t.me?'gold':['pink','star','magic'][k-1]||'wood',Math.cos(q)*.35);if(!t.me)face(t,clamp(px+Math.cos(q)*W*.4,22,w-22),Math.max(24,py-W*1.08),W*.15+4)});
   else team.slice(0,4).forEach((t,k)=>{
    const z=hand(t.id),hh=Math.min(room*(t.me?.8:.66),W*(t.me?1.2:.98)),x=sx(k),y0=Y-D*.45+(t.me?0:-hh*.06)+Math.sin(tm*2.2+k)*2*(z.sq<.05),top=y-(part===1?H*.42*foam:0)-d*.4;
    if(z.flow>0){if(kind==='g'){c.strokeStyle=INK;c.lineWidth=hh*.066;c.lineCap='round';c.beginPath();c.moveTo(x,y0);c.lineTo(x+Math.sin(tm*20+k)*2,top);c.stroke();c.strokeStyle=t.col;c.lineWidth=hh*.048;c.stroke()}else for(let j=0;j<6;j++){const yy=y0+(top-y0)*(j/5);c.fillStyle=kind==='act'?'#35a7ff':'#fff';c.strokeStyle=kind==='act'?INK:'#b8d2f5';c.lineWidth=1.5;c.beginPath();c.arc(x+Math.sin(j*1.8+tm*14)*hh*.03,yy,hh*(kind==='act'?.028:.045),0,TAU);c.fill();c.stroke()}}
    bottle(c,x,y0,hh,ease(z.sq),.75,t.col,kind);if(!t.me)face(t,x,Math.max(W*.15+6,y0-hh*1.06),W*.15+4);else{c.fillStyle='#ffd23f';c.strokeStyle=INK;c.lineWidth=2;const u=y0-hh*1.12+Math.sin(tm*4)*3;c.beginPath();c.moveTo(x-9,u-14);c.lineTo(x+9,u-14);c.lineTo(x,u);c.closePath();c.fill();c.stroke()}
   })
  }else{const Z=Math.min(W*.92,h*.3),pop=1+.12*Math.sin(Math.min(1,lift)*Math.PI);ctx.slime?.(c,X,Y+H*.42-ease(lift)*(H*.42+Z*.12),Z*pop,tm,{cols,n:team.length})}
  tubFront(c,G,palSize(n),n>3?3:n>2?2:1,true);
  for(const q of fx){q.t+=dt;q.vy+=h*1.4*dt;q.x+=q.vx*dt;q.y+=q.vy*dt;c.globalAlpha=clamp(1.6-q.t,0,1);star(q.x,q.y,q.r,q.c)}c.globalAlpha=1;fx=fx.filter(q=>q.t<1.6)
 }
 look(0);raf=requestAnimationFrame(frame);
 return{stop(){dead=true;cancelAnimationFrame(raf);el.remove()},boost(){for(let i=0;i<8;i++)fx.push({x:w/2,y:h*.4,vx:(Math.random()-.5)*w,vy:-h*.4*Math.random(),r:8,c:'#ffd23f',t:0})}}
}
