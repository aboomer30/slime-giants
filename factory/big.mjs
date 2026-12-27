// أكبر سلايم: بوكس بلاستيك، تعصر علب الغراء، تعصر الرغوة، تخلط بمعلقة كبيرة، تزيد المنشط شوي شوي، وتطلّعه.
// القواعد والأسعار بـrules.mjs، والأدوات المشتركة (شراء، صوت، رسم) تجي من المصنع.
import {BOXES,SPOONS,DROPS,BIGSTEPS,SQUEEZE,FOAMS,DOSES,sizeOf,rankBig,kitCost,bigCost,bigStart,bigKind,lerp,mix,thing} from './rules.mjs';
import {pic,FLOW} from './art.mjs';
const TAU=Math.PI*2,INK='#33174e',clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),ease=t=>t*t*(3-2*t);
const HUES=['#ff8cc6','#5fd0ff','#ffd23f','#a97bff','#ff8a3c'],WIDE=[.66,.74,.82,.91,1],ROOMY=[.8,.86,.92,.96,1],TALL=[.42,.54,.67,.83,1];
const CAPS={white:'#ff8c2e',clear:'#35b6ff',jelly:'#4fc26b',glit:'#8a4be0',pearl:'#c06be0',glow:'#7bb800',rainbow:'#ff4f93',lava:'#7a1f0a',gold:'#a86a00',galaxy:'#2b1b6b',crystal:'#4a9ad8'};
const SPOON={wood:['#ffb35c','#d9812c'],pink:['#ff8cc6','#e0559c'],star:['#8fe3ff','#3f9cc0'],gold:['#ffd23f','#d99a00'],magic:['#b98bff','#7a4be0']};
export const bigCss=`
.fac .bWrap{flex:1;min-height:0;overflow-y:auto;padding:8px 12px calc(16px + env(safe-area-inset-bottom));display:grid;gap:10px;grid-template-columns:repeat(2,minmax(0,1fr));max-width:900px;width:100%;margin:auto;align-content:start}
.fac .bBox{position:relative;border-radius:24px;background:#1f0a36b0;border:3px solid transparent;color:#fff;font-weight:800;padding:8px 6px;display:grid;justify-items:center;gap:5px}
.fac .bBox canvas{width:100%;height:clamp(104px,17dvh,190px);display:block}.fac .bBox.mine{background:#1c6b59c9}.fac .bPals{background:linear-gradient(130deg,#ff6fae,#8a4be0)}.fac .bPals span{position:absolute;top:4px;inset-inline-start:8px;font-size:34px}.fac .bPals canvas{height:clamp(130px,21dvh,220px)}.fac .bBox:last-child:nth-child(odd){grid-column:1/-1}
.fac .bBox b{border-radius:99px;padding:3px 13px;background:#33174e;color:#ffd23f;font-size:18px}.fac .bBox.cant b{background:#5a1f3c;color:#ffb3c4}.fac .bBox.cant canvas{opacity:.5}.fac .bBox.hint{border-color:#ffd23f;animation:fHint .6s infinite alternate}.fac .fAsk .two.three{gap:9px}.fac .fAsk .two.three button{width:84px;height:74px;font-size:32px}.fac .fAsk .two .earn{background:#8a4be0;color:#fff;display:flex;align-items:center;justify-content:center;gap:2px}.fac .fAsk .two .earn i{font-style:normal}
.fac .bBox em{position:absolute;top:6px;inset-inline-start:8px;font-style:normal;font-size:24px}
.fac .bKit{width:100%;display:grid;gap:8px}.fac .bKit>div{display:flex;align-items:center;gap:9px;background:#33174e;border-radius:18px;padding:6px 10px;font-weight:800;font-size:19px}.fac .bKit>div>:last-child{margin-inline-start:auto}
.fac .bKit canvas{width:64px!important;height:46px!important}.fac .bKit svg{width:auto!important;height:44px!important}.fac .bKit .ok{color:#5ef0bf;font-size:26px}
.fac .bGlue{display:flex;gap:6px;width:100%;overflow-x:auto;scrollbar-width:none}.fac .bGlue button{flex:0 0 54px;height:62px;border-radius:15px;background:#33174e;border:3px solid transparent;display:grid;place-items:center}.fac .bGlue svg{height:48px!important}.fac .bGlue [aria-pressed=true]{border-color:#5ef0bf;background:#5f3a96}
.fac .bPress{display:flex;align-items:center;gap:14px;width:100%;max-width:620px}.fac .bPress button{flex:none;width:128px;height:128px;border-radius:50%;background:#ffd23f;box-shadow:0 9px 0 #c99a10;display:grid;place-items:center;touch-action:none}.fac .bPress button:active,.fac .bPress .down{transform:translateY(7px) scale(.96);box-shadow:0 2px 0 #c99a10}
.fac .bPress button svg{height:88px;width:88px;pointer-events:none}.fac .bPress .foam{background:#8fe3ff;box-shadow:0 9px 0 #3f9cc0}.fac .bPress .act{background:#5ef0bf;box-shadow:0 9px 0 #1f9f76}.fac .bPress button:disabled{filter:grayscale(.8);opacity:.45}
.fac .bGauge{flex:1;min-width:0;display:grid;gap:8px;justify-items:center;font-weight:800;font-size:26px;color:#ffd23f;direction:ltr}.fac .bGauge i{display:block;width:100%;height:24px;border-radius:99px;background:#47266f;overflow:hidden}.fac .bGauge i::after{content:'';display:block;height:100%;width:calc(var(--p)*100%);border-radius:99px;background:linear-gradient(90deg,#ffd23f,#5ef0bf);transition:width .2s}
.fac .tub{height:1em;width:1.3em;display:block}.fac .fNav button:has(.tub){justify-items:center}.fac h3 .tub{height:26px;width:34px}
.fac .bMix .fStir{top:62%}.fac .fStir.up{top:78%;animation:bUp 1.4s ease-in-out infinite}@keyframes bUp{0%{transform:translateY(10px);opacity:0}25%{opacity:1}100%{transform:translateY(-150px);opacity:0}}
.fac .fMix[data-big] .fLine{display:none}.fac .bShelf{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(46%,190px),1fr));gap:10px}.fac .bShelf button{position:relative;border-radius:22px;background:linear-gradient(#ffd23f30,#ffffff1c);border:3px solid #ffd23f90;padding:6px 4px;min-height:112px}.fac .bShelf canvas{width:100%;height:clamp(104px,16dvh,170px);display:block}
.fac .bTag{position:absolute;bottom:4px;inset-inline-start:6px;border-radius:99px;background:#33174e;color:#ffd23f;font-weight:900;font-size:16px;padding:1px 10px;direction:ltr;font-style:normal}
@media(min-width:700px){.fac .bWrap{grid-template-columns:repeat(3,minmax(0,1fr));gap:14px}.fac .bBox:last-child:nth-child(odd){grid-column:auto}.fac .bBox b{font-size:22px}.fac .bPress button{width:168px;height:168px}.fac .bPress button svg{height:116px;width:116px}}
@media(max-height:620px){.fac .bPress button{width:104px;height:104px}.fac .bPress button svg{height:70px;width:70px}}
@media(min-aspect-ratio:1/1){.fac .fMix.bMix{grid-template-columns:1.35fr 1fr}.fac .bMix .fTray:empty{background:none}.fac .fMix:is(.bMix,[data-big]) .fTray{grid-row:1/3}.fac .bMix .fStage,.fac .fMix[data-big] .fStage{grid-column:1}.fac .fMix[data-big] .fTray.dress{justify-content:center}.fac .fMix[data-big] .fTray.dress .fJars{max-height:58dvh}}
@media(max-height:480px){.fac .fAsk>.bAsk{width:min(640px,100%)}.fac .bAsk .bKit{grid-template-columns:1fr 1fr 2fr}.fac .bAsk .two button{height:62px}.fac .bWrap{grid-template-columns:repeat(6,minmax(0,1fr))}.fac .bBox:last-child:nth-child(odd){grid-column:auto}.fac .bKit{gap:5px}.fac .bKit>div{padding:2px 10px}.fac .bPress{flex-direction:column;gap:12px}.fac .bGauge{flex:none;width:100%}}`;

/* الرسم: قنينة تنعصر من وسطها، والبوكس الشفاف، والمعلقة. */
// راسها لتحت عند (x,y). sq = كم معصورة، lv = كم باقي فيها.
export function bottle(c,x,y,h,sq,lv,id,kind='g'){
 const foam=kind==='foam',act=kind==='act',b=h*(foam?.2:.21),cap=foam?'#ff6fae':act?'#ff4f6d':CAPS[id]||(id?.[0]==='#'?id:'#ff8c2e'),wall=foam?'#fff':act?'#bfe6ff':['clear','crystal'].includes(id)?'#eafaff':'#fffdf8',col=foam?'#fff':act?'#35a7ff':FLOW[id]||(id?.[0]==='#'?id:'#fff'),L=Math.max(1.6,h*.022),m=b*(1-.62*sq),top=y-h*(1+.05*sq),sh=y-h*.27;
 c.save();c.lineJoin='round';c.strokeStyle=INK;c.lineWidth=L;
 const body=()=>{c.beginPath();c.moveTo(x-b*.62,sh);c.quadraticCurveTo(x-b,sh-h*.02,x-b,sh-h*.13);c.bezierCurveTo(x-b,sh-h*.24,x-m,sh-h*.24,x-m,sh-h*.34);c.bezierCurveTo(x-m,sh-h*.46,x-b,sh-h*.46,x-b,sh-h*.56);c.lineTo(x-b,top+h*.08);c.quadraticCurveTo(x-b,top,x-b*.55,top);c.lineTo(x+b*.55,top);c.quadraticCurveTo(x+b,top,x+b,top+h*.08);c.lineTo(x+b,sh-h*.56);c.bezierCurveTo(x+b,sh-h*.46,x+m,sh-h*.46,x+m,sh-h*.34);c.bezierCurveTo(x+m,sh-h*.24,x+b,sh-h*.24,x+b,sh-h*.13);c.quadraticCurveTo(x+b,sh-h*.02,x+b*.62,sh);c.closePath()};
 // الراس
 c.fillStyle=cap;c.beginPath();if(foam){c.moveTo(x-b*.62,sh);c.lineTo(x-b*.3,y);c.lineTo(x-b*.1,y-h*.03);c.lineTo(x,y);c.lineTo(x+b*.1,y-h*.03);c.lineTo(x+b*.3,y);c.lineTo(x+b*.62,sh)}else{c.moveTo(x-b*.5,sh);c.lineTo(x-b*.16,y);c.lineTo(x+b*.16,y);c.lineTo(x+b*.5,sh)}c.closePath();c.fill();c.stroke();
 body();c.fillStyle=wall;c.fill();c.save();c.clip();const s=top+(sh-top)*(1-lv);c.fillStyle=lerp(col,'#6a4a9a',foam?.06:col==='#ffffff'?.1:.04);c.fillRect(x-b*1.2,s,b*2.4,sh-s+4);c.fillStyle='#ffffff90';c.fillRect(x-b*1.2,s,b*2.4,Math.max(1.5,h*.014));
 c.fillStyle='#ffffffb0';c.beginPath();c.roundRect?.(x-b*.78,top+h*.06,b*.24,h*.5,b*.12);c.fill();c.restore();body();c.stroke();
 // الملصق على الوسط، ينضغط معها.
 const ly=sh-h*.35,lw=m*.86,lh=h*.13;c.fillStyle=foam?'#ff8cc6':act?'#1d6fd0':'#2f8dff';c.beginPath();c.roundRect?.(x-lw,ly-lh,lw*2,lh*2,h*.03);c.fill();c.fillStyle='#fff';c.beginPath();
 if(foam)for(const [a,d,r] of [[-.35,.15,.3],[.35,.15,.3],[0,-.2,.38],[0,.3,.3]]){c.moveTo(x+a*lw+r*lh,ly+d*lh);c.arc(x+a*lw,ly+d*lh,r*lh,0,TAU)}
 else if(act){c.moveTo(x+lh*.12,ly-lh*.72);c.lineTo(x-lh*.42,ly+lh*.12);c.lineTo(x-lh*.02,ly+lh*.12);c.lineTo(x-lh*.12,ly+lh*.72);c.lineTo(x+lh*.42,ly-lh*.16);c.lineTo(x+lh*.02,ly-lh*.16);c.closePath()}
 else{c.moveTo(x,ly-lh*.68);c.bezierCurveTo(x+lh*.75,ly+lh*.12,x+lh*.5,ly+lh*.7,x,ly+lh*.7);c.bezierCurveTo(x-lh*.5,ly+lh*.7,x-lh*.75,ly+lh*.12,x,ly-lh*.68)}c.fill();
 if(h>54&&!act){const Y=ly+lh*.22,d=lh*.2;c.fillStyle=INK;c.beginPath();c.arc(x-d,Y,lh*.075,0,TAU);c.arc(x+d,Y,lh*.075,0,TAU);c.fill();c.strokeStyle=INK;c.lineWidth=lh*.07;c.lineCap='round';c.beginPath();c.arc(x,Y+lh*.06,lh*(.12+.08*sq),.2,Math.PI-.2);c.stroke();c.strokeStyle=INK;c.lineWidth=L}
 // خطوط العصر من الجنبين
 if(sq>.3){c.strokeStyle='#ffffffd0';c.lineWidth=L*1.1;c.lineCap='round';for(const k of [-1,1])for(const d of [-.07,0,.07]){c.beginPath();c.moveTo(x+k*(m+h*.045),sh-h*.35+d*h);c.lineTo(x+k*(m+h*(.09+.03*sq)),sh-h*.35+d*h*1.5);c.stroke()}}
 c.restore()
}
// أيقونة البوكس: للتبويب والأزرار.
export const TUB='<svg class="tub" viewBox="0 0 44 34" aria-hidden="true"><path d="M4 9H40L36 32H8Z" fill="#d6eeff" stroke="#33174e" stroke-width="2.500" stroke-linejoin="round"/><path d="M6.800 19H37.200L35.300 30.700H8.700Z" fill="#ff7ac0"/><path d="M12 13V28" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".8"/><rect x="1.500" y="4" width="41" height="7" rx="3.500" fill="#ffa33c" stroke="#33174e" stroke-width="2.500"/><path d="M18 25.500Q22 29 26 25.500" fill="none" stroke="#33174e" stroke-width="2" stroke-linecap="round"/><circle cx="16.500" cy="22" r="1.600" fill="#33174e"/><circle cx="27.500" cy="22" r="1.600" fill="#33174e"/></svg>';
export function spoonArt(c,x,y,L,id,ang=-.45){
 const [a,b]=SPOON[id]||SPOON.wood;c.save();c.translate(x,y);c.rotate(ang);c.lineJoin=c.lineCap='round';
 for(const [w,col] of [[L*.115,INK],[L*.075,a]]){c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(0,-L*.18);c.lineTo(0,-L);c.stroke()}
 c.fillStyle=a;c.strokeStyle=INK;c.lineWidth=L*.022;c.beginPath();c.ellipse(0,0,L*.15,L*.21,0,0,TAU);c.fill();c.stroke();c.fillStyle=b;c.beginPath();c.ellipse(0,L*.01,L*.1,L*.15,0,0,TAU);c.fill();c.strokeStyle='#ffffff90';c.lineWidth=L*.02;c.beginPath();c.moveTo(-L*.012,-L*.3);c.lineTo(-L*.012,-L*.85);c.stroke();
 if(id==='star'||id==='magic'){c.fillStyle='#ffe14d';c.beginPath();for(let i=0;i<10;i++){const r=i%2?L*.05:L*.115,q=i*TAU/10-TAU/4;c.lineTo(Math.cos(q)*r,-L+Math.sin(q)*r)}c.closePath();c.lineWidth=L*.022;c.strokeStyle=INK;c.fill();c.stroke()}
 c.restore()
}
// البوكس: الخلف أول، بعدين اللي فيه، بعدين الواجهة الشفافة.
export const half=(G,y)=>G.W*(1-.11*y/G.H);
export function tubBack(c,G){const {X,Y,W,H,D}=G;c.fillStyle='#d6eeff';c.strokeStyle=INK;c.lineWidth=G.L;c.lineJoin='round';c.beginPath();c.moveTo(X-W,Y);c.lineTo(X-W*.86,Y-D);c.lineTo(X+W*.86,Y-D);c.lineTo(X+W,Y);c.lineTo(X+half(G,H),Y+H);c.lineTo(X-half(G,H),Y+H);c.closePath();c.fill();c.stroke();c.strokeStyle='#8db6d8';c.lineWidth=G.L*.6;c.beginPath();c.moveTo(X-W*.86,Y-D);c.lineTo(X-W*.8,Y+H*.6);c.moveTo(X+W*.86,Y-D);c.lineTo(X+W*.8,Y+H*.6);c.stroke()}
export function tubFront(c,G,n,i,plain){
 const {X,Y,W,H,L}=G,face=()=>{c.beginPath();c.moveTo(X-W,Y);c.lineTo(X-half(G,H*.93),Y+H*.93);c.quadraticCurveTo(X-half(G,H),Y+H,X-half(G,H)+W*.08,Y+H);c.lineTo(X+half(G,H)-W*.08,Y+H);c.quadraticCurveTo(X+half(G,H),Y+H,X+half(G,H*.93),Y+H*.93);c.lineTo(X+W,Y);c.closePath()};
 face();c.fillStyle='#e8f7ff2e';c.fill();c.strokeStyle=INK;c.lineWidth=L;c.stroke();
 c.fillStyle='#ffffff66';c.beginPath();c.moveTo(X-W*.88,Y+H*.13);c.lineTo(X-W*.76,Y+H*.13);c.lineTo(X-W*.72,Y+H*.84);c.lineTo(X-W*.8,Y+H*.84);c.closePath();c.fill();c.fillStyle='#ffffff3d';c.beginPath();c.moveTo(X-W*.68,Y+H*.13);c.lineTo(X-W*.63,Y+H*.13);c.lineTo(X-W*.6,Y+H*.84);c.lineTo(X-W*.64,Y+H*.84);c.closePath();c.fill();
 c.fillStyle=HUES[i];c.strokeStyle=INK;c.lineWidth=L;for(const k of [-1,1]){c.beginPath();c.roundRect?.(X+k*W*1.02-W*.09,Y+H*.02,W*.18,H*.24,W*.05);c.fill();c.stroke()}
 c.beginPath();c.roundRect?.(X-W*1.06,Y-H*.05,W*2.12,H*.12,H*.06);c.fill();c.stroke();c.fillStyle='#ffffff70';c.beginPath();c.roundRect?.(X-W*.98,Y-H*.028,W*1.5,H*.03,H*.015);c.fill();
 // الملصق: كم علبة غراء يكفي.
 if(plain)return;const lw=W*.46,lh=H*.17,ly=Y+H*.74;c.fillStyle='#fff';c.strokeStyle=INK;c.lineWidth=L*.8;c.beginPath();c.roundRect?.(X-lw,ly-lh,lw*2,lh*2,lh*.4);c.fill();c.stroke();bottle(c,X-lw*.62,ly+lh*.74,lh*1.5,0,.8,'white');c.fillStyle=INK;c.direction='ltr';c.font=`900 ${Math.round(lh*1.25)}px sans-serif`;c.textAlign='center';c.textBaseline='middle';c.fillText('×'+n,X+lw*.2,ly+lh*.08)
}
export const tubGeo=(X,bottom,W)=>{const H=W*.96;return{X,Y:bottom-H,W,H,D:W*.24,L:Math.max(1.8,W*.024)}};
// صورة بوكس لحاله: للمتجر وصفحة الاختيار.
export function boxPic(c,w,h,id,me){const n=sizeOf(id),i=rankBig(n),W=me?Math.min(w*.32,h*.78)*TALL[i]:Math.min(w*.4,h*.78)*WIDE[i],k=Math.min(h*.7,w*.42),X=me?w/2+k*.26:w/2,G=tubGeo(X,h*.97,W);if(me)me(c,X-W*1.1-k*.27,h*.95,k);tubBack(c,G);tubFront(c,G,n,i)}

export function openBig(K){
 const {el,body,api,f,own}=K,$=q=>el.querySelector(q);
 let cv=null,c,w,h,raf=0,last=0,tm=0,dead=false,sq=0,sqTo=0,press=0,hold=0,flowT=0,toss=0,level=0,foam=0,mixP=0,th=0,thTo=0,ang=0,touch=null,G=null,fx=[],col='#ffffff',want='#ffffff',busy=0,need=0,pull=0,grab=null,idle=0,shake=0,done=0;
 const q=()=>f().big,n=()=>sizeOf(q().b),kit=()=>[1,2,3,5,10][rankBig(n())],tint=()=>{const m=mix(q().d);return m?lerp(m,'#ffffff',.08):FLOW[q().u]||'#ffffff'};

 /* اختيار البوكس */
 function pick(){
  // اللي يكفيه ذهبه ينور، وأكبرهم يدق له.
  const can=b=>api.coins()>=bigCost(f(),b.id),best=BOXES.filter(can).sort((a,b)=>own('x',b.id)-own('x',a.id)||b.n10-a.n10)[0];
  stop();body.innerHTML=`<div class="bWrap">${`<button class="bBox bPals" data-party="slime" aria-label="سلايم كبير مع ربعك"><span>👫</span><canvas></canvas></button>`+BOXES.map(b=>`<button class="bBox${own('x',b.id)?' mine':''}${can(b)?'':' cant'}${b===best?' hint':''}" data-box="${b.id}" aria-label="${b.n}"><canvas></canvas>${own('x',b.id)?'<em>✅</em>':''}<b>${K.gold(bigCost(f(),b.id))}</b></button>`).join('')}</div>`;
  body.querySelectorAll('canvas').forEach((v,i)=>{const [c,w,h]=K.fit(v);if(i)return boxPic(c,w,h,BOXES[i-1].id,api.me);const W=Math.min(w*.3,h*.5),G=tubGeo(w/2,h*.97,W);tubBack(c,G);['#ff8cc6','#5fd0ff','#ffd23f'].forEach((q,k)=>bottle(c,w/2+(k-1)*W*.62,G.Y+W*.06,Math.min(h*.5,W*1.1),.5*(k%2),.8,q));tubFront(c,G,30,2,true)})
 }
 // كل اللي يحتاجه بنافذة وحدة: البوكس، المعلقة، والأغراض. اللي عنده عليه صح.
 function kitAsk(id){
  let u=q()?.u||'white';const b=thing('x',id),spoon=!f().sp,cost=bigCost(f(),id),can=api.coins()>=cost,glues=K.glues(),d=document.createElement('div');d.className='fAsk';
  const row=(a,ok,p)=>`<div>${a}${ok?'<span class="ok">✓</span>':K.gold(p)}</div>`;
  d.innerHTML=`<div class="bAsk" role="dialog" aria-label="أغراض أكبر سلايم"><div class="bKit">${row('<canvas data-k="x"></canvas>',own('x',id),b.p)}${row('<canvas data-k="s"></canvas>',!spoon,SPOONS[0].p)}${row(`${pic('g','white')}<bdi>×${b.n10}</bdi>${pic('a','foam')}${pic('k','norm')}`,0,kitCost(b.n10))}</div>${glues.length>1?`<div class="bGlue">${glues.map(g=>`<button data-glue="${g}" aria-pressed="${g===u}" aria-label="${thing('g',g).n}">${pic('g',g)}</button>`).join('')}</div>`:''}<b class="price gold">${cost}</b><div class="two${can?'':' three'}">${can?`<button data-yes aria-label="اشتر الكل">${K.OK}</button>`:'<button class="earn" data-room="mix" aria-label="اخلط وبيع واجمع ذهب"><i>🥣</i><sg-coin></sg-coin></button><button class="fill" data-tr="open-pay" aria-label="تعبئة">💎<i>+</i></button>'}<button class="no" data-no aria-label="لا">${K.NO}</button></div></div>`;
  el.append(d);{const [c,w,h]=K.fit(d.querySelector('[data-k=x]'));boxPic(c,w,h,id)}{const [c,w,h]=K.fit(d.querySelector('[data-k=s]'));spoonArt(c,w*.22,h*.72,h*1.15,f().sp||'wood',1)}
  if(!can)api.say('f-gold');else api.say('b-kit');
  d.onclick=e=>{const g=e.target.closest('[data-glue]');if(g){u=g.dataset.glue;d.querySelectorAll('[data-glue]').forEach(x=>x.setAttribute('aria-pressed',x===g));return api.sound('plop')}
   if(e.target.closest('[data-yes]')){d.remove();if(!api.spend(cost,false))return;if(!own('x',id))K.gain('x',id);if(spoon){K.gain('s','wood');f().sp='wood'}f().big=bigStart(id,u);api.save();K.coins();api.sound('win');K.big('🎉');work()}
   else if(e.target.closest('[data-room]')){d.remove();api.sound('plop');K.show('mix')}
   else if(e.target===d||e.target.closest('[data-no],[data-tr]'))d.remove()}
 }

 /* الشغل على البوكس */
 const VOICE={glue:'b-squeeze',color:'f-color',bits:'f-bits',foam:'b-foam',stir:'b-stir',act:'b-act',pull:'b-pull'};
 function work(){
  body.innerHTML=`<div class="fMix bMix" style="flex:1;display:flex;flex-direction:column;min-height:0"><div class="fStage"><canvas aria-label="بوكس السلايم الكبير"></canvas><button class="fRound fSay" data-say aria-label="اسمع الشرح">🔊</button><div class="fDots"></div></div><div class="fTray"></div></div>`;
  cv=$('.fStage canvas');[c,w,h]=K.fit(cv);events();const s=q().s,at=BIGSTEPS.indexOf(s);fx=[];pull=0;grab=null;busy=0;done=0;need=0;
  level=s==='glue'?q().p*.5:at<4?.5:.5+.38;foam=s==='foam'?q().p:at>3?1:0;mixP=s==='stir'?q().p:at>4?1:0;th=thTo=s==='act'?q().p:s==='pull'?1:0;if(mixP>0)level=.5+.38*mixP;col=want=tint();
  tray();api.say(VOICE[s]);if(!raf){last=0;raf=requestAnimationFrame(frame)}
 }
 function step(s){q().s=s;q().p=0;api.save();need=0;tray();api.say(VOICE[s])}
 function tray(){
  const t=$('.fTray');if(!t)return;K.hand(null);idle=0;const s=q().s,at=BIGSTEPS.indexOf(s);t.className='fTray';t.parentNode.dataset.ph=s;$('.fStir')?.remove();
  $('.fDots').innerHTML=[pic('g','white'),'💧','⭐',pic('a','foam'),'🥄',pic('k','norm'),'🙌'].map((x,j)=>`<span class="${j<at?'ok':j===at?'on':''}">${x}</span>`).join('');
  const go=`<button class="fGo" data-bnext aria-label="كمّل">${K.OK}</button>`;
  if(s==='glue'||s==='foam'||s==='act')t.innerHTML=`<div class="bPress"><button data-press class="${s} hint" aria-label="اعصر">${s==='glue'?pic('g',q().u):s==='foam'?pic('a','foam'):pic('k','norm')}</button><div class="bGauge"><span></span><i></i></div></div>`;
  else if(s==='color')t.innerHTML=`<div class="fJars c">${DROPS.map(d=>`<button class="fJar" data-bdrop="${d.id}">${K.dropSvg(d.c)}<span>${d.n}</span></button>`).join('')}</div>${go}`;
  else if(s==='bits')t.innerHTML=K.shelf('b',q().g,'')+go;
  else{t.innerHTML='';$('.fStage').insertAdjacentHTML('beforeend',`<div class="fStir${s==='pull'?' up':''}" aria-hidden="true">👆</div>`)}
  K.paint(t);const b=t.querySelector('[data-press]');if(b){b.onpointerdown=e=>{e.preventDefault();try{b.setPointerCapture(e.pointerId)}catch{}b.classList.remove('hint');b.classList.add('down');hold=1;squeeze()};b.onpointerup=b.onpointercancel=b.onlostpointercapture=()=>{hold=0;b.classList.remove('down')};b.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();squeeze()}}}gauge()
 }
 function gauge(){
  const g=$('.bGauge');if(!g)return;const s=q().s,p=q().p;g.querySelector('i').style.setProperty('--p',p);
  g.querySelector('span').textContent=s==='glue'?`${Math.round(p*SQUEEZE/2)*kit()}/${n()}`:s==='foam'?`${Math.round(p*FOAMS)}/${FOAMS}`:`${Math.round(thTo*DOSES)}/${DOSES}`;
  const b=$('[data-press]');if(s==='act')b.disabled=need>0
 }
 // كل ضغطة تعصر كل العلب اللي فوق البوكس مع بعض.
 function squeeze(){
  if(dead||done||toss>0||flowT>.12)return;const s=q()?.s;idle=0;
  if(s==='glue'){press++;sqTo=1;flowT=.34;q().p=Math.min(1,(Math.round(q().p*SQUEEZE)+1)/SQUEEZE);api.sound('squish');const r=Math.round(q().p*SQUEEZE);if(r%2===0){K.later(250,()=>{toss=.32;api.sound('plop')});api.saveHere()}if(q().p>=1){hold=0;done=1;K.later(1100,()=>{done=0;step('color')})}}
  else if(s==='foam'){sqTo=1;flowT=.34;q().p=Math.min(1,(Math.round(q().p*FOAMS)+1)/FOAMS);api.sound('squish');api.saveHere();if(q().p>=1){hold=0;done=1;K.later(900,()=>{done=0;step('stir')})}}
  else if(s==='act'&&!need){sqTo=1;flowT=.5;need=1;hold=0;api.sound('plop');K.later(500,()=>{if(q()?.s==='act'&&need&&!$('.fStir'))$('.fStage')?.insertAdjacentHTML('beforeend','<div class="fStir" aria-hidden="true">👆</div>')})}
  gauge()
 }
 function stirBy(d){
  const s=q()?.s;if(done)return;ang+=d*20;idle=0;
  if(s==='stir'){const was=mixP;mixP=q().p=Math.min(1,mixP+d*.55);if(Math.floor(mixP*12)>Math.floor(was*12)){api.tone(240+mixP*380);api.saveHere()}if(mixP>=1){done=1;api.sound('win');K.later(420,()=>{done=0;step('act')})}}
  else if(s==='act'&&need){const was=need;need=Math.max(0,need-d*1.5);thTo=Math.min(1,(Math.round(q().p*DOSES)+1-need)/DOSES);if(Math.floor(need*6)<Math.floor(was*6))api.tone(300+thTo*420);if(!need){q().p=thTo=(Math.round(q().p*DOSES)+1)/DOSES;$('.fStir')?.remove();api.sound(thTo>=1?'win':'boing');api.save();gauge();if(thTo>=1){done=1;K.later(700,()=>{done=0;step('pull')})}else{api.say('b-more2');$('[data-press]')?.classList.add('hint')}}}
 }
 const at=e=>{const r=cv.getBoundingClientRect();return{x:e.clientX-r.left,y:e.clientY-r.top}};
 function events(){
  cv.onpointerdown=e=>{try{cv.setPointerCapture(e.pointerId)}catch{}const p=at(e),s=q()?.s;touch=p;idle=0;if(s==='glue'||s==='foam'){hold=1;squeeze()}else if(s==='act'&&!need){hold=0;squeeze()}else if(s==='stir'||s==='act'){$('.fStir')?.remove();stirBy(.02)}else if(s==='pull'){$('.fStir')?.remove();grab={y:p.y,at:pull};api.sound('squish')}};
  cv.onpointermove=e=>{if(!touch)return;const p=at(e),s=q()?.s;if((s==='stir'||s==='act'&&need)&&G)stirBy(Math.min(.05,Math.hypot(p.x-touch.x,p.y-touch.y)/(G.W*20)));touch=p;if(grab&&G){pull=clamp(grab.at+(grab.y-p.y)/(G.H*1.1),0,1.2);idle=0;if(pull>=1&&!done)out()}};
  cv.onpointerup=cv.onpointercancel=cv.onlostpointercapture=()=>{hold=0;touch=null;if(grab&&!done){grab=null;if(pull>.25)api.sound('boing')}}
 }
 function out(){done=1;grab=null;api.sound('win');for(let i=0;i<34;i++)fx.push({k:'star',x:G.X+(Math.random()-.5)*G.W*2,y:G.Y,vx:(Math.random()-.5)*w*1.3,vy:-h*(.35+Math.random()*.6),r:5+Math.random()*9,c:['#ffd23f','#5ef0bf','#ff8cc6','#8fe3ff'][i%4],t:0});K.later(650,()=>{const s=q();f().big=null;stop();K.finish({n:sizeOf(s.b),t:bigKind(s.u),u:s.u,d:s.d,g:s.g})})}

 /* الرسم كل إطار */
 function fillIn(l,colr,edge=0){ // مستوى السائل: واجهة وسطح.
  const {X,Y,W,H,D}=G,y=Y+H*(.95-l*.92),a=half(G,y-Y)-W*(.035+edge*.09),b=half(G,H)-W*(.05+edge*.07),d=D*(.88-edge*.2);
  c.fillStyle=lerp(colr,'#3a1c66',.13);c.beginPath();c.moveTo(X-a,y);c.lineTo(X+a,y);c.lineTo(X+b,Y+H*.95);c.quadraticCurveTo(X+b,Y+H*.975,X+b-W*.06,Y+H*.975);c.lineTo(X-b+W*.06,Y+H*.975);c.quadraticCurveTo(X-b,Y+H*.975,X-b,Y+H*.95);c.closePath();c.fill();
  c.fillStyle=colr;c.beginPath();c.moveTo(X-a,y);c.lineTo(X-a*.87,y-d);c.lineTo(X+a*.87,y-d);c.lineTo(X+a,y);c.closePath();c.fill();return{y,a,d}
 }
 const spot=(S,u,v)=>[G.X+u*S.a*(1-.13*v),S.y-v*S.d]; // u من -١ لـ١، v من قدام لورا
 function puffs(S,p){
  // الرغوة فوق الغراء: صفوف كور بيض تزيد وترتفع لين توصل لفوق.
  const {X,W,H}=G,rows=3,hgt=H*.44*p;if(p<=0)return;c.save();c.globalAlpha=1-ease(clamp(mixP*1.15,0,1));const y0=S.y+W*.02,y1=S.y-hgt;
  c.fillStyle='#eaf0ff';c.beginPath();const a1=half(G,y1-G.Y)-W*.04;c.moveTo(X-S.a,y0);c.lineTo(X-a1,y1);c.lineTo(X+a1,y1);c.lineTo(X+S.a,y0);c.closePath();c.fill();
  for(let r=rows;r>=0;r--){const v=r/rows,cnt=8;for(let i=0;i<cnt;i++){const u=-.92+1.84*(i+(r%2?.5:0))/(cnt-1+(r%2?1:0)),R=W*(.135+.03*Math.sin(i*2.3+r)),x=X+u*a1*(1-.13*v),y=y1-v*S.d*.95+Math.sin(i*1.7+r*2)*W*.02;c.fillStyle='#ffffff';c.beginPath();c.arc(x,y,R,0,TAU);c.fill();c.strokeStyle='#c9d6f7';c.lineWidth=Math.max(1,W*.012);c.beginPath();c.arc(x-R*.1,y-R*.1,R*.72,3.5,5.5);c.stroke()}}
  for(let i=0;i<7;i++){const y=y1+(y0-y1)*((i*37%10)/10),x=X+Math.sin(i*2.4)*S.a*.8;c.strokeStyle='#cdd9f8';c.beginPath();c.arc(x,y,W*.07,3.6,5.6);c.stroke()}c.restore()
 }
 function insides(){
  const s=q().s,W=G.W,edge=clamp((th-.45)/.55,0,1),S=fillIn(level,col,edge);G.S=S;
  // ألوان قبل الخلط: بقع كبيرة تلف، وتندمج.
  const k=1-mixP;if(q().d&&k>0)[...q().d].forEach((d,i)=>{const a=ang*.6+tm*.35+i*TAU/q().d.length,[x,y]=spot(S,Math.cos(a)*.55,.5+Math.sin(a)*.3);c.globalAlpha=k*.95;c.fillStyle=DROPS.find(z=>z.id===d).c;c.beginPath();c.ellipse(x,y,W*.3,S.d*.24,0,0,TAU);c.fill();c.globalAlpha=1});
  c.lineCap='round';c.strokeStyle='#ffffff80';c.lineWidth=W*.028;for(let i=0;i<4;i++){const a=ang+i*1.9+tm*.3,[x,y]=spot(S,0,.5);c.beginPath();c.ellipse(x,y,S.a*(.2+i*.17),S.d*(.12+i*.1),0,a,a+1.1+mixP*.8);c.stroke()}
  q().g.forEach((id,j)=>{for(let i=0;i<12;i++){const a=ang*(1-.2*j)+i*.9+j*.4,r=.25+((i*37+j*13)%10)/14,[x,y]=spot(S,Math.cos(a)*r,.5+Math.sin(a)*r*.48);K.bit(c,id,x,y,W*.055,i)}
   for(let i=0;i<9;i++){const y=S.y+(G.Y+G.H*.94-S.y)*((i*43+17)%100)/100,x=G.X+Math.sin(i*2.1+j)*S.a*.85;c.globalAlpha=.75;K.bit(c,id,x,y,W*.045,i);c.globalAlpha=1}});
  if(foam>0)puffs(S,foam);
  // كل ما زاد المنشط: كتل أكبر تلمع وتلصق ببعض.
  if(th>.05){const m=Math.round(4+th*7);for(let i=0;i<m;i++){const a=ang*.8+i*2.4,r=.18+((i*29)%10)/15,[x,y]=spot(S,Math.cos(a)*r*(1-edge*.3),.5+Math.sin(a)*r*.45),R=W*(.09+th*.13+.02*Math.sin(tm*3+i));c.fillStyle=lerp(col,'#ffffff',.1+.06*(i%3));c.beginPath();c.ellipse(x,y-R*.28*th,R*1.25,R*(.42+th*.3),0,0,TAU);c.fill();c.strokeStyle=lerp(col,'#3a1c66',.25);c.lineWidth=Math.max(1,W*.01);c.beginPath();c.ellipse(x,y-R*.28*th,R*1.25,R*(.42+th*.3),0,.2,2.6);c.stroke();c.fillStyle='#ffffffb0';c.beginPath();c.ellipse(x-R*.45,y-R*(.28*th+.22),R*.3,R*.1,-.3,0,TAU);c.fill()}}
  return S
 }
 // طاولة تحت البوكس، ورف فيه كل العلب: ينقص مع كل عصرة ويقول كم باقي.
 function table(){const y=G.Y+G.H*.86;c.fillStyle='#c97b4a';c.fillRect(0,y,w,h-y);c.fillStyle='#e2965f';c.fillRect(0,y,w,(h-y)*.42);c.strokeStyle=INK;c.lineWidth=G.L;c.beginPath();c.moveTo(0,y);c.lineTo(w,y);c.stroke();c.strokeStyle='#a9603699';c.lineWidth=2;for(let i=0;i<5;i++){const x=w*(.08+i*.23);c.beginPath();c.moveTo(x,y+(h-y)*.2);c.lineTo(x+w*.1,y+(h-y)*.2);c.stroke()}c.fillStyle='#0003';c.beginPath();c.ellipse(G.X,G.Y+G.H,G.W*1.08,G.W*.09,0,0,TAU);c.fill()}
 let rackH=0;
 function rack(){
  const s=q().s;rackH=0;if(s!=='glue'&&s!=='foam')return;const all=s==='glue'?n():FOAMS,left=s==='glue'?all-Math.ceil(Math.round(q().p*SQUEEZE)/2)*kit():all-Math.round(q().p*FOAMS),cols=all>50?20:10,rows=Math.ceil(all/cols),rw=Math.min(w-140,560),cw=rw/cols,free=G.Y-G.D-Math.min(G.W*1.05,h*.3);
  const rh=Math.min(cw*1.5,(free-14)/rows,46);if(rh<18)return;const x0=(w-rw)/2,y0=10;rackH=y0+rows*(rh+5);
  for(let r=0;r<rows;r++){const y=y0+r*(rh+5)+rh;for(let k=0;k<cols;k++){const i=r*cols+k;if(i>=all)break;c.save();c.translate(x0+cw*(k+.5),y);c.scale(1,-1);if(i>=left)c.globalAlpha=.16;bottle(c,0,rh*.96,rh*.96,0,i>=left?0:.8,q().u,s==='glue'?'g':'foam');c.restore()}c.fillStyle='#e2965f';c.strokeStyle=INK;c.lineWidth=2;c.beginPath();c.roundRect?.(x0-8,y,rw+16,5,2.5);c.fill();c.stroke()}
 }
 function tools(S){
  const s=q().s,W=G.W,k=s==='glue'?kit():s==='foam'?Math.max(1,Math.ceil(kit()/2)):1,kind=s==='glue'?'g':s==='foam'?'foam':'act';
  const rows=k>5?2:1,per=Math.ceil(k/rows),room=G.Y-G.D*.55-rackH-6,hh=Math.min(room*(rows>1?.74:.96),W*(k===1?1.45:1.25),per>1?W*2.05/per/.46:1e9),gap=Math.min(W*1.9/per,hh*.5),y0=G.Y-G.D*.55;
  const lv=s==='glue'?1-((Math.round(q().p*SQUEEZE)%2)?.5:0)-(sq>.05&&Math.round(q().p*SQUEEZE)%2===0?.95:0):s==='foam'?1-q().p*.9:1-q().p*.8,off=toss>0?(toss>.16?-1:1)*(toss>.16?(.32-toss)/.16:toss/.16):0;
  for(let r=rows-1;r>=0;r--)for(let i=0;i<per&&r*per+i<k;i++){
   const x=G.X+(i-(per-1)/2)*gap+(r?gap*.5-(per>1?gap*.25:0):0),y=y0-r*hh*.36+Math.sin(tm*2.2+i)*2*(sq<.05)+(off<0?off*room*1.1:off>0?-off*room*1.1:0);
   if(flowT>0&&toss<=0){const t=clamp(flowT/.34,0,1);if(kind==='g'){c.strokeStyle=INK;c.lineWidth=hh*.062;c.lineCap='round';c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+Math.sin(tm*20+i)*3,(y+S.y-S.d*.5)/2,x,S.y-S.d*.5);c.stroke();c.strokeStyle=FLOW[q().u];c.lineWidth=hh*.045;c.stroke()}
    else if(kind==='foam'){for(let j=0;j<7;j++){const yy=y+(S.y-S.d*.5-G.H*.44*foam-y)*(j/6);c.fillStyle='#fff';c.strokeStyle='#b8d2f5';c.lineWidth=1.5;c.beginPath();c.arc(x+Math.sin(j*1.8+tm*14)*hh*.03,yy,hh*(.05+.012*Math.sin(j*2+tm*9)),0,TAU);c.fill();c.stroke()}}
    else for(let j=0;j<3;j++){const u=1-t,yy=y+(S.y-S.d*.5-y)*clamp(u*1.5-j*.22,0,1);if(u*1.5>j*.22&&yy<S.y-S.d*.5){c.fillStyle='#35a7ff';c.strokeStyle=INK;c.lineWidth=2;c.beginPath();c.moveTo(x,yy-W*.09);c.quadraticCurveTo(x+W*.07,yy+W*.01,x,yy+W*.05);c.quadraticCurveTo(x-W*.07,yy+W*.01,x,yy-W*.09);c.fill();c.stroke()}}}
   bottle(c,x,y,hh,ease(sq),clamp(off>0?1:lv,.04,1),q().u,kind)
  }
 }
 function frame(ms){
  if(dead||!q()||!body.contains(cv)){raf=0;return}raf=requestAnimationFrame(frame);if(document.hidden){last=ms;return}
  const dt=Math.min(.05,(ms-(last||ms))/1000);last=ms;tm+=dt;idle+=dt;if(cv.clientWidth!==w||cv.clientHeight!==h)[c,w,h]=K.fit(cv);
  const s=q().s,i=rankBig(n()),wide=['glue','foam','act'].includes(s)?(h>w*1.05?.52:.44):.6,W=Math.min(w*(w>h*1.2?.36:.435),h*wide)*ROOMY[i];G=Object.assign(G||{},tubGeo(w/2,h-40-W*.06,W));
  sq+=(sqTo-sq)*Math.min(1,dt*(sqTo?26:12));if(sqTo&&sq>.93)sqTo=0;flowT=Math.max(0,flowT-dt);if(toss>0)toss=Math.max(0,toss-dt);if(hold&&(s==='glue'||s==='foam')&&sq<.12&&flowT<=.02&&toss<=0)squeeze();
  const L=s==='glue'?q().p*.5:s==='color'||s==='bits'||s==='foam'?.5:.5+.38*mixP;level+=(L-level)*Math.min(1,dt*4);foam+=((s==='foam'?q().p:BIGSTEPS.indexOf(s)>3?1:0)-foam)*Math.min(1,dt*5);th+=(thTo-th)*Math.min(1,dt*4);want=tint();if(col!==want)col=lerp(col,want,Math.min(1,dt*3));if(s==='stir')ang+=0;else if(s!=='act')ang+=dt*.25;
  c.clearRect(0,0,w,h);table();rack();tubBack(c,G);
  if(s==='pull'){const Z=G.W*.8,sl=K.look({t:bigKind(q().u),u:q().u,d:q().d,g:q().g}),wob=Math.sin(tm*3)*.012;const up=Math.min(pull*(done?1.15:1),Math.max(.8,(G.Y+G.H*.52-Z)/(Z*1.2)));if(!grab&&!done)pull+=(0-pull)*Math.min(1,dt*7);
   c.save();c.beginPath();c.rect(0,-h,w,h+G.Y+G.H*.955);c.clip();api.paint(c,sl,G.X,G.Y+G.H*.52,Z,tm,{def:(x,y)=>{const u=clamp((.5-y)/1.36,0,1);return[x*(-.16*up*u)+wob*u,-up*(done?1.1:.12+u*1.05)*1.05]},held:!!grab});c.restore()
  }else{const S=insides();if(s==='stir'||s==='act'&&need){const a=touch?clamp((touch.x-G.X)/S.a,-.72,.72):Math.cos(ang*.9)*.5,v=touch?clamp((S.y-touch.y)/S.d,.12,.85):.5+Math.sin(ang*.9)*.3,[x,y]=spot(S,a,v);spoonArt(c,x,y+G.W*.05,G.W*1.35,f().sp||'wood',.35+a*.12);c.fillStyle=col;c.beginPath();c.ellipse(x,y+G.W*.12,G.W*.24,S.d*.2,0,0,TAU);c.fill();if(th>.25){c.strokeStyle=col;c.lineWidth=G.W*.05*th;c.lineCap='round';for(const k of [-.13,.02,.15]){c.beginPath();c.moveTo(x+k*G.W,y-G.W*.05);c.quadraticCurveTo(x+k*G.W*1.6,y+G.W*.02,x+k*G.W*1.9,y+G.W*.14);c.stroke()}}}if(['glue','foam'].includes(s)||s==='act'&&!need||s==='act'&&flowT>0)tools(S)}
  tubFront(c,G,n(),i,s==='pull');
  for(const p of fx){p.t+=dt;p.vy+=h*1.5*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;c.globalAlpha=clamp(1.5-p.t,0,1);api.shape(c,'star',p.x,p.y,p.r*2,p.c)}c.globalAlpha=1;fx=fx.filter(p=>p.t<1.5);
  if(idle>5&&!done&&!$('.fHand')&&!$('.fAsk')){const t=$('[data-press]:not(:disabled)')||$('.fTray .fJar:not(.lock)');if(t)K.hand(t)}else if(idle<.2)K.hand(null)
 }
 function stop(){cancelAnimationFrame(raf);raf=0;hold=0}
 function click(d){
  if(d.box){api.sound('plop');kitAsk(d.box);return true}
  if(d.bdrop){if(q().s!=='color'||done||q().d.length>2)return true;q().d+=d.bdrop;api.sound('plop');api.save();idle=0;K.hand(null);if(q().d.length>2){done=1;K.later(600,()=>{done=0;step('bits')})}else $('.fGo').classList.add('hint');return true}
  if(d.pick&&q()?.s==='bits'){const id=d.pick.split(':')[1];if(!own('b',id))return false;const g=q().g,i=g.indexOf(id);if(i>=0)g.splice(i,1);else{if(g.length>1)g.shift();g.push(id)}api.sound('plop');api.save();tray();return true}
  if('bnext'in d){if(!done)step(q().s==='color'?'bits':'foam');return true}
  if('say'in d){api.say(VOICE[q()?.s]||'b-box');return true}
  return false
 }
 // يغيّر اختياره (اللون والزينة). العصر والخلط محفوظ وما ينشال.
 function back(){const s=q()?.s;if(done||!(s==='bits'||s==='foam'&&!q().p))return false;if(s==='bits')q().d='';step(s==='bits'?'color':'bits');return true}
 return{back,show(){if(q())work();else{pick();api.say('b-box')}},ask(id){if(!q())kitAsk(id)},stop,click,tray,close(){dead=true;stop()},test:{squeeze,stirBy,get step(){return q()?.s},get need(){return need},get pull(){return pull},out,get th(){return th}}}
}
