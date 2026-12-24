// طلبية الحفلة: طفل عيد ميلاده يبي ٣ سلايمات. يسويهم، يغلف الصندوق، يربط الشريطة، ويعطيه إياه، وتجيه هدية.
import {FEAST,PAPERS,BOWS,feast,feastGot,feastPut,feastGive,feastOpen} from './rules.mjs';
const TAU=Math.PI*2,INK='#33174e',HUES=['#ff5f9e','#ffd23f','#5ef0bf','#8fe3ff','#b98cff'];
export const feastCss=`
.fac .pWrap{flex:1;display:flex;flex-direction:column;min-height:0}.fac .pStage{position:relative;flex:1;min-height:120px}.fac .pStage canvas{position:absolute;inset:0;width:100%;height:100%}
.fac .pTray{display:flex;gap:9px;justify-content:center;align-items:stretch;min-height:150px;padding:12px 10px calc(14px + env(safe-area-inset-bottom));background:#1f0a36;border-radius:26px 26px 0 0}
.fac .pTray button{position:relative;flex:1 1 0;min-width:0;max-width:190px;border-radius:22px;background:#fff;color:#33174e;border:4px solid transparent;padding:4px;font-weight:800;font-size:17px;display:grid;justify-items:center;align-content:center;gap:2px}
.fac .pTray canvas{width:100%;height:78px;display:block}.fac .pTray .pWish .fRecipe{position:static;width:100%;height:30px}.fac .pTray .pWish.ok{background:#5ef0bf}.fac .pTray .pWish.have{border-color:#5ef0bf}
.fac .pTray em{position:absolute;top:-7px;inset-inline-end:-5px;min-width:32px;height:32px;border-radius:50%;background:#ffd23f;color:#33174e;font-style:normal;font-size:18px;display:grid;place-items:center;border:3px solid #1f0a36}.fac .pTray .ok em{background:#1f9f76;color:#fff}.fac .pTray em svg{width:17px}
.fac .pTray .pGive{max-width:300px;background:#ffd23f;font-size:20px;box-shadow:0 6px 0 #c99a10}.fac .pTray .pGive i{font-style:normal;font-size:62px;line-height:1.1}
.fac .pEnd{flex:1 1 0;max-width:340px;display:grid;place-content:center;justify-items:center;gap:6px;font-weight:800;font-size:17px;color:#fff;text-align:center}.fac .pEnd p{display:flex;gap:8px;margin:0;flex-wrap:wrap;justify-content:center}.fac .pEnd p span{background:#ffffff24;border-radius:99px;padding:5px 11px;font-size:19px;direction:ltr}.fac .pEnd i{font-style:normal;font-size:34px;line-height:1}
.fac .fFeast{inset-inline-start:10px;top:62px;background:#ffd23f}.fac .fFeast u{position:absolute;bottom:-5px;left:50%;transform:translateX(-50%);display:flex;gap:3px;background:#1f0a36;border-radius:99px;padding:3px 5px;text-decoration:none}.fac .fFeast u i{width:8px;height:8px;border-radius:50%;background:#ffffff55}.fac .fFeast u .on{background:#5ef0bf}
@media(max-height:620px){.fac .pTray{min-height:128px;padding-top:9px}.fac .pTray canvas{height:58px}.fac .pTray .pWish .fRecipe{height:24px}.fac .pTray .pGive i{font-size:46px}}
@media(max-height:480px){.fac .pWrap{flex-direction:row}.fac .pTray{flex:0 0 46%;border-radius:26px 0 0 0;align-items:center;min-height:0}.fac .pTray button{min-height:124px}}`;

// الطفل: لبس عادي وطرطور حفلة. نفس الرقم نفس الشكل.
const of=(a,n)=>a[n%a.length];
export function feastKid(api,c,x,y,z,i,t=0){
 api.person(c,x,y,z,{b:of(['round','chubby','small'],i),sk:i%6,ey:of(['happy','big','round'],i>>2),hd:of(['short','curly','long','pony','spiky'],i>>1),hc:(i>>3)%5,mo:'open',hn:'skin',out:'hoodie',hat:'',acc:''},of(HUES,i>>2),t);
 const k=z*.19,X=x,Y=y-z*(i%3===2?.67:.77);c.save();c.translate(X,Y);c.rotate(-.12);c.lineWidth=Math.max(1.5,z*.018);c.strokeStyle=INK;c.lineJoin='round';
 const cone=()=>{c.beginPath();c.moveTo(-k*.72,0);c.quadraticCurveTo(0,k*.3,k*.72,0);c.lineTo(0,-k*1.75);c.closePath()};cone();c.fillStyle=of(HUES,(i>>2)+2);c.fill();c.save();c.clip();c.fillStyle='#fff';for(const [a,b] of [[-.3,-.15],[.32,-.3],[-.05,-.72]]){c.beginPath();c.arc(a*k,b*k,k*.14,0,TAU);c.fill()}c.restore();cone();c.stroke();
 c.fillStyle='#fff';c.beginPath();c.arc(0,-k*1.78,k*.27,0,TAU);c.fill();c.stroke();c.restore()
}
/* الورق */
function paper(c,k,x,y,w,h){
 const s=w/6;c.save();c.beginPath();c.rect(x,y,w,h);c.clip();c.fillStyle={dots:'#ff8cc6',stripes:'#7cc7ff',stars:'#7a5ae0',hearts:'#5fd6a4'}[k];c.fillRect(x,y,w,h);c.fillStyle='#fff';
 if(k==='stripes')for(let i=-6;i<13;i+=2){c.beginPath();c.moveTo(x+i*s*.6,y);c.lineTo(x+i*s*.6+s*.6,y);c.lineTo(x+i*s*.6+s*.6+h*.6,y+h);c.lineTo(x+i*s*.6+h*.6,y+h);c.fill()}
 else for(let r=0;r*s*.95<h+s;r++)for(let i=0;i<7;i++){const X=x+(i+(r%2?.5:0))*s,Y=y+(r+.4)*s*.95,q=s*.24;c.fillStyle=k==='stars'?'#ffe14d':'#fff';c.beginPath();if(k==='dots')c.arc(X,Y,q,0,TAU);else if(k==='stars')for(let j=0;j<10;j++){const a=j*TAU/10-TAU/4,m=j%2?q*.55:q*1.25;c.lineTo(X+Math.cos(a)*m,Y+Math.sin(a)*m)}else{c.moveTo(X,Y+q);c.bezierCurveTo(X-q*1.7,Y-q*.2,X-q*.7,Y-q*1.4,X,Y-q*.4);c.bezierCurveTo(X+q*.7,Y-q*1.4,X+q*1.7,Y-q*.2,X,Y+q)}c.fill()}
 c.restore()
}
function bow(c,x,y,r,col){
 c.strokeStyle=INK;c.lineWidth=Math.max(1.5,r*.1);c.lineJoin='round';c.fillStyle=col;for(const s of [-1,1]){c.beginPath();c.moveTo(x,y);c.bezierCurveTo(x+s*r*.5,y-r*1.1,x+s*r*1.5,y-r*.9,x+s*r*1.25,y-r*.05);c.bezierCurveTo(x+s*r*1.1,y+r*.5,x+s*r*.4,y+r*.2,x,y);c.fill();c.stroke()}c.beginPath();c.arc(x,y-r*.06,r*.3,0,TAU);c.fill();c.stroke()
}
// الصندوق: مفتوح وفيه السلايمات، أو مسكّر بالورق والشريطة. lid: ١ فوق بالهوا، ٠ مسكّر.
export function boxArt(c,x,y,W,{p='',b='',lid=0,off=false,slimes=[],draw,pop=1}){
 const H=W*.56,x0=x-W/2,y0=y-H,L=Math.max(2,W*.022),lh=W*.17;c.lineJoin='round';c.lineWidth=L;c.strokeStyle=INK;
 if(!p||off||lid>0){c.fillStyle='#8a5a3a';c.beginPath();c.moveTo(x0,y0);c.lineTo(x0+W*.09,y0-H*.26);c.lineTo(x0+W*.91,y0-H*.26);c.lineTo(x0+W,y0);c.closePath();c.fill();c.stroke();
  slimes.forEach((s,i)=>{const X=x+(i-1)*W*.29;if(s)draw(s,X,y0-W*.04,W*.155,i);else{c.fillStyle='#00000038';c.beginPath();c.ellipse(X,y0-H*.1,W*.12,W*.045,0,0,TAU);c.fill();c.fillStyle='#ffffffb0';c.font=`800 ${W*.13}px sans-serif`;c.textAlign='center';c.textBaseline='middle';c.fillText('?',X,y0-H*.13)}})}
 if(p)paper(c,p,x0,y0,W,H);else{c.fillStyle='#e2a86b';c.fillRect(x0,y0,W,H);c.fillStyle='#ffffff30';c.fillRect(x0,y0,W,H*.16);c.font=`${W*.24}px sans-serif`;c.textAlign='center';c.textBaseline='middle';c.fillText('🎂',x,y0+H*.55)}
 if(b){c.fillStyle=b;c.fillRect(x-W*.065,y0,W*.13,H);c.strokeRect(x-W*.065,y0,W*.13,H)}
 c.lineWidth=L;c.strokeRect(x0,y0,W,H);
 if(p&&!off){const Y=y0-lh*.55-lid*W*.9;c.save();c.translate(x,Y);c.rotate(lid*.35);paper(c,p,-W*.54,0,W*1.08,lh);if(b){c.fillStyle=b;c.fillRect(-W*.065,0,W*.13,lh);c.strokeRect(-W*.065,0,W*.13,lh)}c.strokeRect(-W*.54,0,W*1.08,lh);if(b)bow(c,0,0,W*.17*pop,b);c.restore()}
}
function cake(c,x,y,r,t,lit){
 c.strokeStyle=INK;c.lineWidth=Math.max(1.5,r*.06);c.lineJoin='round';const tier=(w,h,Y,a,b)=>{c.fillStyle=a;c.beginPath();c.roundRect?.(x-w,Y-h,w*2,h,r*.12);c.fill();c.stroke();c.fillStyle=b;c.beginPath();c.moveTo(x-w,Y-h*.62);for(let i=0;i<4;i++)c.quadraticCurveTo(x-w+(i+.5)*w/2,Y-h*(i%2?.2:.42),x-w+(i+1)*w/2,Y-h*.62);c.lineTo(x+w,Y-h);c.lineTo(x-w,Y-h);c.closePath();c.fill();c.stroke()};
 c.fillStyle='#fff';c.beginPath();c.ellipse(x,y,r*1.18,r*.2,0,0,TAU);c.fill();c.stroke();tier(r*.95,r*.62,y-r*.02,'#ffb7d9','#fff');tier(r*.62,r*.5,y-r*.62,'#8fe3ff','#fff');
 for(const i of [-1,0,1]){const X=x+i*r*.36,Y=y-r*1.1;c.fillStyle=HUES[i+1];c.beginPath();c.rect(X-r*.05,Y-r*.34,r*.1,r*.34);c.fill();c.stroke();if(lit){c.fillStyle='#ffb52e';c.beginPath();c.ellipse(X,Y-r*.46,r*.075,r*(.14+.03*Math.sin(t*9+i*2)),0,0,TAU);c.fill()}}
}
function scene(k,w,h,i){
 const F=h*.8,g=k.createLinearGradient(0,0,0,F),[a,b]=[['#ffd9ec','#ffb7d9'],['#d6f1ff','#a9dcff'],['#e6dcff','#c9b4ff'],['#d9fbea','#a6ecca']][i%4];g.addColorStop(0,a);g.addColorStop(1,b);k.fillStyle=g;k.fillRect(0,0,w,F);k.fillStyle='#ffffff40';for(let x=0;x<w;x+=46)k.fillRect(x,0,22,F);
 k.fillStyle='#b98563';k.fillRect(0,F,w,h-F);k.fillStyle='#ffffff26';k.fillRect(0,F,w,5);k.fillStyle='#ff8cc6';k.beginPath();k.ellipse(w*.5,h*.92,w*.46,h*.075,0,0,TAU);k.fill();k.fillStyle='#ffffff50';k.beginPath();k.ellipse(w*.5,h*.92,w*.38,h*.052,0,0,TAU);k.fill();
 // حبل الزينة
 const n=Math.max(7,Math.round(w/52)),y=u=>h*.03+Math.sin(u*Math.PI*2)**2*h*.055;k.strokeStyle='#fff';k.lineWidth=3;k.beginPath();for(let q=0;q<=40;q++)k.lineTo(w*q/40,y(q/40));k.stroke();for(let q=0;q<n;q++){const u=(q+.5)/n,X=w*u,s=Math.min(17,w/n*.32);k.fillStyle=HUES[q%5];k.beginPath();k.moveTo(X-s,y(u));k.lineTo(X+s,y(u));k.lineTo(X,y(u)+s*1.8);k.fill()}
}

export function openFeast(K){
 const {el,body,api}=K,$=q=>el.querySelector(q),F=()=>api.f(),P=()=>feast(F(),K.open());
 let cv=null,c,w,h,raf=0,last=0,tm=0,dead=false,back=null,fx=[],act='',at=0,busy=0,prize=null;
 const mode=()=>{const p=P();return!p?'':p.z===2?'end':p.z?'gift':p.s.some(s=>!s)?'pick':!p.p?'paper':!p.b?'bow':'give'};
 const LINE={pick:()=>P().s.some(Boolean)?'pt-more':'pt-hi',paper:()=>'pt-wrap',bow:()=>'pt-bow',give:()=>'pt-give',gift:()=>'pt-gift',end:()=>'pt-tom'},voice=()=>api.say(LINE[mode()]());
 // عنده السلايم جاهز؟ لازم يكون كامل ومو معروض بالمحل.
 const have=i=>api.slimes().find(s=>feastGot(F(),s,i));
 function open(){
  const p=P();if(!p)return K.show('mix');p.o=1;stop();fx=[];act='';busy=0;prize=null;
  body.innerHTML='<div class="pWrap"><div class="pStage"><canvas aria-label="الحفلة"></canvas><button class="fRound fSay" data-say aria-label="اسمع الشرح">🔊</button></div><div class="pTray"></div></div>';
  cv=$('.pStage canvas');size();tray();voice();last=0;raf=requestAnimationFrame(frame)
 }
 function size(){[c,w,h]=K.fit(cv);const d=Math.min(2,devicePixelRatio||1);back=document.createElement('canvas');back.width=Math.round(w*d);back.height=Math.round(h*d);const k=back.getContext('2d');k.scale(d,d);scene(k,w,h,P().i)}
 function tray(){
  const host=$('.pTray');if(!host)return;const p=P(),m=mode();K.hand(null);host.dataset.m=m;
  host.innerHTML=m==='pick'?p.q.map((q,i)=>{const s=p.s[i],own=!s&&have(i);return`<button class="pWish${s?' ok':own?' have hint':''}" data-wish="${i}" aria-label="${api.name(q.t)}"><canvas></canvas>${K.cook(q)}<em>${s?K.OK:own?'📥':'🥣'}</em></button>`}).join('')
   :m==='paper'?PAPERS.map(k=>`<button data-paper="${k}" aria-label="ورق"><canvas></canvas></button>`).join('')
   :m==='bow'?BOWS.map((k,i)=>`<button data-ribbon="${i}" aria-label="شريطة"><canvas></canvas></button>`).join('')
   :m==='give'?'<button class="pGive hint" data-hand1 aria-label="عطه الهدية"><i>🎁</i>عطه</button>'
   :m==='gift'?'<button class="pGive hint" data-prize aria-label="افتح هديتك"><i>🎁</i>لك</button>'
   :`<div class="pEnd">${prize?`<p><span>${K.gold('+'+FEAST.c)}</span><span>💎 +${FEAST.g}</span><span>🥚 +1</span></p>`:'<i>🎂⏰</i>'}باجر حفلة جديدة</div><button class="pGive" style="max-width:130px" data-room="mix" aria-label="اخلط"><i>🥣</i>اخلط</button>`;
  host.querySelectorAll('button>canvas').forEach((x,i)=>{const [k,W,H]=K.fit(x);if(m==='pick')api.draw(k,W,H,p.s[i]||api.look({t:p.q[i].t,d:p.q[i].d||'',g:p.q[i].g?[p.q[i].g]:[],m:p.q[i].m}),0,true);else if(m==='paper'){k.beginPath();k.roundRect?.(2,2,W-4,H-4,14);k.clip();paper(k,PAPERS[i],0,0,W,H)}else bow(k,W/2,H*.62,Math.min(W*.3,H*.42),BOWS[i])});K.paint(host);
  if(m==='pick')K.later(1300,()=>{const b=!busy&&mode()==='pick'&&($('.pWish.have')||$('.pWish:not(.ok)'));if(b)K.hand(b)});else if(m==='paper'||m==='bow')K.later(1600,()=>{const b=mode()===m&&$('.pTray button');if(b)K.hand(b)})
 }
 const party=(n,x,y)=>{for(let i=0;i<n;i++)fx.push({x,y,vx:(Math.random()-.5)*w*1.1,vy:-h*(.45+Math.random()*.9),r:4+Math.random()*6,c:HUES[i%5],a:Math.random()*6,t:0})};
 function drop(s,i){
  if(!feastPut(F(),i,s))return false;api.sell(s,0);api.save();api.sound('plop');act='in'+i;at=tm;party(14,box().x+(i-1)*box().W*.29,box().y-box().W*.6);const m=mode();
  if(m!=='pick'){busy=1;K.later(700,()=>{busy=0;api.sound('win');tray();voice()})}else{tray();K.later(500,()=>mode()==='pick'&&voice())}return true
 }
 const box=()=>{const W=Math.min(w*.44,h*.46);return{x:w*.57,y:h*.93,W}};
 function click(d){
  if(busy)return'wish'in d||'paper'in d||'ribbon'in d||'hand1'in d||'prize'in d;const p=P();
  if(d.wish){const i=+d.wish;if(p.s[i]){api.sound('squish');return true}const s=have(i);if(s)drop(s,i);else{api.sound('plop');K.mix(i)}return true}
  if(d.paper){p.p=d.paper;api.save();api.sound('plop');act='lid';at=tm;busy=1;K.hand(null);K.later(650,()=>{busy=0;api.sound('boing');tray();voice()});return true}
  if(d.ribbon){p.b=BOWS[+d.ribbon];api.save();api.sound('win');act='bow';at=tm;party(16,box().x,box().y-box().W*.7);tray();voice();return true}
  if('hand1'in d){if(!feastGive(F()))return true;api.save();busy=1;K.hand(null);$('.pTray').innerHTML='';act='give';at=tm;api.sound('mix');K.later(1000,()=>{api.sound('win');party(60,w*.3,h*.5);api.say('pt-yay')});K.later(2700,()=>{busy=0;tray();voice()});return true}
  if('prize'in d){if(!feastOpen(F()))return true;prize=1;const from=$('.pTray .pGive');K.rain(10,from);api.treat(FEAST);api.save();api.sound('bell');K.big('🎁 +'+FEAST.c+' 🪙');party(50,w*.5,h*.8);K.coins();K.later(150,()=>{tray();voice()});return true}
  if('say'in d){voice();return true}
  return false
 }
 function frame(ms){
  if(dead||!cv||!body.contains(cv)){raf=0;return}raf=requestAnimationFrame(frame);if(document.hidden){last=ms;return}if(ms-last<24)return;const dt=Math.min(.06,(ms-(last||ms))/1000);last=ms;tm+=dt;
  if(cv.clientWidth!==w||cv.clientHeight!==h)size();const p=P(),m=mode(),B=box(),q=tm-at,still=api.reduce;c.drawImage(back,0,0,w,h);
  // بالونات
  [[.07,.3],[.93,.26],[.84,.4],[.17,.46]].forEach(([X,Y],i)=>{const r=Math.min(w*.055,h*.06),x=w*X+(still?0:Math.sin(tm*.9+i*2)*6),y=h*Y+(still?0:Math.cos(tm*1.2+i)*7);c.strokeStyle='#ffffffb0';c.lineWidth=2;c.beginPath();c.moveTo(x,y+r);c.quadraticCurveTo(x+8,y+r*2.4,x-3,y+r*3.8);c.stroke();c.fillStyle=HUES[(i+p.i)%5];c.strokeStyle=INK;c.lineWidth=2;c.beginPath();c.ellipse(x,y,r*.88,r*1.08,0,0,TAU);c.fill();c.stroke();c.fillStyle='#ffffff80';c.beginPath();c.ellipse(x-r*.3,y-r*.4,r*.17,r*.3,.5,0,TAU);c.fill()});
  const glad=m==='gift'||m==='end',z=Math.min(h*.54,w*.5),joy=glad&&!still?Math.abs(Math.sin(tm*5))*h*.045:still?0:Math.abs(Math.sin(tm*2.2))*2;
  cake(c,w*.87,h*.83,Math.min(w*.115,h*.14),tm,!glad||m==='gift');
  c.fillStyle='#0000002e';c.beginPath();c.ellipse(w*.2,h*.93,z*.27,z*.06,0,0,TAU);c.fill();feastKid(api,c,w*.2,h*.93-joy,z,p.i,glad?tm:0);
  const paintS=(s,X,Y,Z,i)=>{const k=act==='in'+i&&q<.5?1-q/.5:0;api.paint(c,s,X,Y-k*k*h*.4-(glad&&!still?Math.abs(Math.sin(tm*4+i))*Z*.5:0),Z*(1+(k?.12:0)),tm)};
  if(glad||act==='give'){ // الصندوق راح للطفل وانفتح
   const k=act==='give'?Math.min(1,q/.8):1,X=B.x-(B.x-w*.5)*k,lid=act==='give'?Math.max(0,Math.min(1,(q-.95)/.45)):1;if(lid<1||act==='give'&&q<2.4)boxArt(c,X,B.y-Math.sin(k*Math.PI)*h*.1,B.W,{p:p.p||'dots',b:p.b||BOWS[0],lid,slimes:p.s,draw:paintS});else boxArt(c,X,B.y,B.W,{p:p.p||'dots',b:p.b||BOWS[0],off:true,slimes:p.s,draw:paintS})
  }else boxArt(c,B.x,B.y,B.W,{p:p.p,b:p.b,lid:act==='lid'&&q<.5?(1-q/.5)**2:0,pop:act==='bow'&&q<.4?.3+Math.sin(q/.4*2.2)*.86:1,slimes:p.s,draw:paintS});
  fx=fx.filter(o=>(o.t+=dt)<2.4&&o.y<h+20);for(const o of fx){o.vy+=h*1.5*dt;o.x+=o.vx*dt;o.y+=o.vy*dt;o.vx*=1-dt;c.save();c.translate(o.x,o.y);c.rotate(o.a+o.t*7);c.fillStyle=o.c;c.fillRect(-o.r/2,-o.r/3,o.r,o.r*.66);c.restore()}
 }
 function stop(){cancelAnimationFrame(raf);raf=0;cv=null;K.hand(null)}
 return{open,stop,click,mode,close(){dead=true;stop()},test:{get mode(){return mode()},get p(){return P()},get busy(){return busy}}}
}
