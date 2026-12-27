// «مزرعتي»: يزرع، يسقي، ينتظر، يحصد، ويخلط سلايم نادر بالقدر. لمسة وحدة تسوي الصح: فاضية تنزرع، ناشفة تنسقي، مستوية تنحصد.
// القواعد بـplant.mjs والرسم بـfarmart.mjs. مزرعة الربع تنشاف وتنسقي مرة باليوم.
import {CROPS,RARE,MAXF,PLOTS,crop,plots,openCrops,ripe,dry,grown,leftOf,zapCost,sow,water,pick,canMix,knows,reach,mixable,mixRare,countOf,upCost,grow,palWater,yieldOf} from './plant.mjs';
import {fruitArt,plantArt,bedArt,farmBack,farmFx,layBeds,CAN,SPROUT,POT} from './farmart.mjs';
import {bowlBack,bowlFront} from './art.mjs';
const TAU=Math.PI*2,INK='#33174e',clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),esc=t=>String(t).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt()+';');
export const farmCss=`
.fac .gWrap{flex:1;min-height:0;display:flex;flex-direction:column}.fac .gStage{position:relative;flex:1;min-height:140px}.fac .gStage canvas{position:absolute;inset:0;width:100%;height:100%;touch-action:none;display:block}
.fac .gBtn{position:absolute;z-index:3;top:8px;width:68px;height:68px;border-radius:22px;background:#6b4bb0;box-shadow:0 5px 0 #3a2362;display:grid;place-items:center;border:3px solid #ffffff50}.fac .gBtn svg{width:48px;height:42px}.fac .gBtn i{font-style:normal;font-size:34px;line-height:1}
.fac .gBtn u{position:absolute;bottom:-9px;left:50%;transform:translateX(-50%);text-decoration:none;background:#1f0a36;color:#ffd23f;border-radius:99px;font-size:15px;font-weight:900;padding:1px 9px;white-space:nowrap}
.fac .gBtn s{position:absolute;top:-7px;left:-7px;font-size:22px;line-height:1;text-decoration:none}.fac .gPot{left:8px}.fac .gUp{right:8px;background:#ffd23f;box-shadow:0 5px 0 #c08a12}.fac .gHear.low{left:8px;top:auto;bottom:8px}.fac .gUp.poor{filter:saturate(.45)}.fac .gBack{right:8px;background:#5ef0bf;box-shadow:0 5px 0 #1f9f76}.fac .gHear{left:84px;top:14px;width:46px;height:46px;border-radius:50%;font-size:23px;background:#1f0a36b0;box-shadow:none;border:0}
.fac .gTray{background:#1f0a36;border-radius:26px 26px 0 0;padding:10px 10px calc(12px + env(safe-area-inset-bottom));display:grid;gap:7px;grid-template-columns:repeat(4,minmax(0,1fr));justify-content:center}
.fac .gSeed{position:relative;border-radius:18px;background:#4a2b78;border:3px solid transparent;padding:3px 2px 5px;display:grid;justify-items:center;align-content:center;color:#fff;font-weight:900;font-size:14px;line-height:1.25;min-height:80px;min-width:0}
.fac .gSeed canvas{width:100%;height:42px;display:block}.fac .gSeed.on{border-color:#5ef0bf;background:#5f3a96}.fac .gSeed span{direction:ltr;white-space:nowrap}.fac .gSeed.lock{background:#2f1a50}.fac .gSeed.lock canvas{opacity:.4}.fac .gSeed em{position:absolute;top:2px;inset-inline-start:4px;font-style:normal;font-size:17px}.fac .gSeed.cant b{color:#ff9ab0}
.fac .gRec{align-content:start;overflow-y:auto;max-height:48dvh;grid-template-columns:repeat(3,minmax(0,1fr));scrollbar-width:none}.fac .gCard{position:relative;border-radius:20px;background:#4a2b78;border:3px solid transparent;padding:4px 3px 6px;display:grid;justify-items:center;gap:3px;min-width:0;color:#fff}
.fac .gCard>canvas{width:100%;height:74px;display:block}.fac .gCard div{display:flex;gap:1px;justify-content:center;width:100%}.fac .gCard div canvas{width:30%;max-width:32px;aspect-ratio:1;display:block}.fac .gCard .no{opacity:.28;filter:grayscale(.7)}
.fac .gCard.can{border-color:#5ef0bf;background:#2f7a6a}.fac .gCard.lock>canvas{filter:brightness(0);opacity:.45}.fac .gCard em{position:absolute;top:3px;inset-inline-start:5px;font-style:normal;font-size:17px}.fac .gCard b{position:absolute;top:4px;inset-inline-end:4px;background:#1f0a36;border-radius:99px;padding:0 7px;font-size:14px}.fac .gCard.shake{animation:gShake .4s}
.fac .gName{position:absolute;top:10px;left:50%;transform:translateX(-50%);z-index:2;background:#33174ee0;color:#fff;border-radius:99px;font-weight:900;font-size:19px;padding:5px 18px;max-width:56%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.fac .gBar{display:flex;gap:10px;justify-content:center;background:#1f0a36;border-radius:26px 26px 0 0;padding:12px 12px calc(16px + env(safe-area-inset-bottom))}
.fac .gBar button{height:92px;flex:1 1 0;max-width:150px;border-radius:26px;background:#47266f;display:grid;place-items:center;font-size:42px}.fac .gBar .gDrop{flex:1.8 1 0;max-width:260px;background:#4aa8ff;box-shadow:0 6px 0 #1f6fc0}.fac .gBar .gDrop svg{width:74px;height:64px}.fac .gBar .gDrop.done{background:#5f3a96;box-shadow:none}
.fac .gNew{display:flex;gap:8px;align-items:center;font-size:22px;font-weight:900;color:#fff;direction:ltr}.fac .gNew canvas{width:42px;height:42px}.fac .fAsk .gNew canvas{width:42px;height:42px}
@keyframes gShake{25%{transform:translateX(-7px)}50%{transform:translateX(7px)}75%{transform:translateX(-4px)}}
@media(min-width:700px){.fac .gTray{grid-template-columns:repeat(8,minmax(0,112px));padding-top:14px}.fac .gSeed{min-height:116px;font-size:18px}.fac .gSeed canvas{height:62px}.fac .gRec{grid-template-columns:repeat(5,minmax(0,170px))}.fac .gCard>canvas{height:116px}.fac .gCard div canvas{max-width:44px}.fac .gBtn{width:88px;height:88px}.fac .gBtn svg{width:64px;height:56px}.fac .gBtn u{font-size:18px}.fac .gHear{width:56px;height:56px;left:108px}}
@media(min-aspect-ratio:1/1){.fac .gWrap{flex-direction:row}.fac .gTray{border-radius:26px 0 0 0;width:min(40%,400px);grid-template-columns:repeat(2,minmax(0,1fr));align-content:center;overflow-y:auto}.fac .gRec{width:min(46%,560px);grid-template-columns:repeat(3,minmax(0,1fr));max-height:none;align-content:start}.fac .gBar{flex-direction:column;border-radius:26px 0 0 0;width:min(32%,260px)}.fac .gBar button,.fac .gBar .gDrop{max-width:none;flex:1 1 0;max-height:150px}}
@media(max-height:480px){.fac .gTray{grid-template-columns:repeat(4,minmax(0,1fr));width:52%;padding:7px;gap:5px}.fac .gSeed{min-height:0;font-size:13px}.fac .gSeed canvas{height:38px}.fac .gRec{width:54%}.fac .gCard>canvas{height:60px}.fac .gBtn{width:56px;height:56px}.fac .gBtn svg{width:40px;height:35px}.fac .gBtn u{font-size:13px}.fac .gHear{width:46px;height:46px;left:72px;top:12px}.fac .gBar{width:26%}.fac .gBar button{height:auto}}`;
export {SPROUT};
export function openFarm(K){
 const {el,body,api,f,gold}=K,$=q=>el.querySelector(q),fm=()=>f().fm,now=()=>Date.now();
 let mode='',cv=null,c,w,h,raf=0,last=0,tm=0,dead=false,back=null,G=null,seed='berry',fx=[],down=null,did='',idle=0,rise=1,pal=null,rain=0,pot=null,spun=0,stir=0,touch=null,voiceAt=0,told={},bump=[];
 const layer=(W,H,paint)=>{const d=Math.min(2,devicePixelRatio||1),x=document.createElement('canvas');x.width=Math.round(W*d);x.height=Math.round(H*d);const k=x.getContext('2d');k.setTransform(d,0,0,d,0,0);const r=paint(k);x.r=r;return x};
 const say=(k,force)=>{if(force||!told[k]||tm-told[k]>25){told[k]=tm+.01;api.say(k)}};
 const clock=ms=>{const s=Math.ceil(ms/1000),m=Math.floor(s/60),q=n=>String(n).padStart(2,'0');return m>59?`${Math.floor(m/60)}:${q(m%60)}:${q(s%60)}`:`${m}:${q(s%60)}`},span=ms=>{const m=ms/6e4;return m<60?m:`${Math.floor(m/60)}:00`};
 const fruits=(host=el)=>host.querySelectorAll('canvas[data-fruit]').forEach(v=>{if(!v.clientWidth)return;const [k,W,H]=K.fit(v);fruitArt(k,v.dataset.fruit,W/2,H/2+(v.dataset.fruit==='melon'?H*.1:0),Math.min(W,H)*(v.dataset.fruit==='sun'||v.dataset.fruit==='cotton'?.42:.45))});
 const start=(q,on)=>{cv=$(q);[c,w,h]=K.fit(cv);back=null;fx=[];last=0;idle=0;cv.ontouchstart=e=>e.preventDefault()/* لا تضغط اللمسة نفسها زر الدفع اللي يطلع تحتها */;cv.onpointerdown=on;cv.onpointermove=move;cv.onpointerup=cv.onpointercancel=()=>{if(did){api.save();did=''}down=touch=null};raf=requestAnimationFrame(frame)};
 /* مزرعتي */
 function open(){
  stop();mode='mine';pal=null;if(crop(seed).l>fm().l)seed='berry';friends(true);
  body.innerHTML=`<div class="gWrap"><div class="gStage"><canvas aria-label="مزرعتي"></canvas><button class="gBtn gPot" data-gpot aria-label="القدر">${POT}</button><button class="gBtn gUp" data-gup aria-label="كبّر المزرعة"></button><button class="gBtn gHear" data-ghear aria-label="اسمع الشرح">🔊</button></div><div class="gTray"></div></div>`;
  tray();sides();start('.gStage canvas',press);if(!rain)guide(true)
 }
 const live=()=>mode==='mine'&&cv&&body.contains(cv);
 function tray(){
  const host=$('.gTray');if(!host)return;host.innerHTML=CROPS.map(q=>{const lock=q.l>fm().l;return`<button class="gSeed${lock?' lock':q.p>api.coins()?' cant':''}${seed===q.id?' on':''}" data-seed="${q.id}" aria-label="${q.n}"><canvas data-fruit="${q.id}"></canvas>${lock?`<em>🔒</em><span>⭐ ${q.l}</span>`:`<span>⏳ ${span(q.ms)}</span><b>${q.p?gold(q.p):'✓'}</b>`}</button>`}).join('');fruits(host)
 }
 function sides(){
  const F=fm(),n=mixable(F).length,p=$('.gPot'),u=$('.gUp');if(!p||!u)return;p.classList.toggle('hint',n>0);p.innerHTML=POT+(n?`<u>✨ ${n}</u>`:'');const k=upCost(F);u.hidden=!k;u.classList.toggle('poor',k>api.coins());u.classList.toggle('hint',k>0&&k<=api.coins()&&F.n>3);u.innerHTML=`<i>🏡</i><s>⬆️</s><u>${gold(k)}</u>`
 }
 // شنو اللي ينفع يسويه الحين، بالترتيب.
 function target(){const F=fm(),t=now(),i=F.p.findIndex(p=>ripe(p,t));if(i>=0)return['ripe',i];const d=F.p.findIndex(p=>dry(p,t));if(d>=0)return['dry',d];const e=F.p.findIndex(p=>!p);return e>=0?['sow',e]:['wait',-1]}
 function guide(force){const [k]=target();if(mixable(fm()).length&&k!=='ripe')return say('fa-pot',force);say({ripe:'fa-ripe',dry:'fa-water',sow:'fa-sow',wait:'fa-wait'}[k],force)}
 const spot=e=>{const r=cv.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]},bedAt=(x,y)=>G?G.beds.at.findIndex(b=>Math.abs(x-b.x)<G.beds.s*.56&&y>b.y-G.beds.s*.82&&y<b.y+G.beds.s*.34):-1;
 function press(e){if(!live()&&mode!=='pal')return;const [x,y]=spot(e),i=bedAt(x,y);idle=0;if(mode==='pal'){if(i>=0){bump[i]=1;api.sound('squish')}return}if(i<0)return;try{cv.setPointerCapture(e.pointerId)}catch{}down={id:e.pointerId,k:''};act(i,true)}
 function move(e){if(mode==='pot')return potMove(e);if(!down||down.id!==e.pointerId||mode!=='mine')return;const i=bedAt(...spot(e));if(i>=0&&i!==down.i)act(i,false)}
 function act(i,first){
  const F=fm(),t=now(),p=F.p[i],b=G.beds.at[i],s=G.beds.s,k=!p?'sow':ripe(p,t)?'ripe':dry(p,t)?'dry':'grow';if(!first&&k!==down.k)return;down.k=k;down.i=i;
  if(k==='sow'){const q=crop(seed);if(q.p&&!api.spend(q.p,false)){if(first){api.sound('catch');say('f-gold',true)}return}if(!sow(F,i,seed,t)){if(q.p)api.earn(q.p);return}did='1';bump[i]=1;api.sound('plop');for(let j=0;j<7;j++)fx.push({k:'dot',x:b.x+(Math.random()-.5)*s*.4,y:b.y-s*.5,vx:0,vy:s*(1+Math.random()),r:s*.03,c:'#c98a4a',t:0,m:.45});K.coins();if(q.p)tray();if(first)say(F.l>=4?'fa-wait':'fa-water');sides()}
  else if(k==='dry'){water(F,i,t);did='1';fx.push({k:'can',x:b.x,y:b.y,s,t:0,m:.85});api.tone(520);setTimeout(()=>!dead&&api.tone(640),120);if(first&&target()[0]!=='dry')say('fa-wait')}
  else if(k==='ripe'){const id=p.c,n=pick(F,i,t);did='1';bump[i]=1;for(let j=0;j<n;j++)fx.push({k:'fruit',id,x0:b.x,y0:b.y-s*.4,t:-j*.12,m:.8,r:s*.2});stars(b.x,b.y-s*.4,12);api.sound('win');sides();if(mixable(F).length)say('fa-pot')}
  else if(first){const c1=p;K.ask((k,W,H)=>plantArt(k,c1.c,W/2,H*.95,H*.95,Math.max(.45,grown(c1,now()))),zapCost(p,t),()=>{if(F.p[i]===c1){c1.t=now();c1.w=2;stars(b.x,b.y-s*.4,16)}},{name:`<span dir="ltr">⏳ ${clock(leftOf(p,t))}</span>`});say('fa-zap',true)}
 }
 const stars=(x,y,n)=>{for(let i=0;i<n;i++)fx.push({k:'star',x,y,vx:(Math.random()-.5)*260,vy:-90-Math.random()*200,r:5+Math.random()*7,c:['#ffd23f','#5ef0bf','#ff8cc6','#8fe3ff'][i%4],t:0,m:1})};
 // الربع سقوا وهو مو موجود.
 function friends(quiet){const d=api.drops?.();if(d==null)return;const r=palWater(fm(),d,now(),f().d.d);if(!r.n)return;api.save();rain=2.6;K.later(quiet?500:0,()=>{if(!live())return;K.big('👫 💧'+(r.give?' +'+r.give:''));api.sound('win');say('fa-pals',true);if(r.gift)for(let j=0;j<r.give;j++)fx.push({k:'fruit',id:r.gift,x0:w*.5,y0:h*.4,t:-j*.12,m:.9,r:G?G.beds.s*.2:18});sides()})}
 function level(){
  const F=fm(),k=upCost(F);if(!k)return;const fresh=CROPS.filter(q=>q.l===F.l+1);say('fa-up',true);
  K.ask((x,W,H)=>{x.save();x.beginPath();x.roundRect?.(0,0,W,H,16);x.clip();const g=farmBack(x,W,H,H*.8,F.l+1);farmFx(x,W,H,H*.8,F.l+1,g,1);x.restore()},k,()=>{grow(F);back=null;G=null;rise=0;api.sound('win');say('fa-grow',true);sides();tray()},{name:`<span class="gNew">🌱 +${PLOTS[F.l+1]-PLOTS[F.l]} ${fresh.map(q=>`<canvas data-fruit="${q.id}"></canvas>`).join('')}${F.l===3?CAN:''}</span>`});fruits($('.fAsk'))
 }
 /* القدر */
 function potOpen(){
  stop();mode='pot';pot={r:null,at:0};spun=stir=0;touch=null;
  body.innerHTML=`<div class="gWrap"><div class="gStage"><canvas aria-label="القدر"></canvas><button class="gBtn gBack" data-gfarm aria-label="المزرعة">${SPROUT}</button><button class="gBtn gHear low" data-ghear aria-label="اسمع الشرح">🔊</button></div><div class="gTray gRec"></div></div>`;recipes();start('.gStage canvas',potDown);say(mixable(fm()).length?'fa-pick':'fa-need',true)
 }
 const look=r=>({t:r.t,c:r.c,g:[],a:1,gl:1,w:0,seed:7,rr:r.id});
 function recipes(){
  const host=$('.gRec');if(!host)return;const F=fm();host.innerHTML=RARE.map(r=>{const can=canMix(F,r),ok=reach(F,r),left={...F.b};return`<button class="gCard${can?' can':''}${ok||knows(F,r)?'':' lock'}" data-rare="${r.id}" aria-label="سلايم ${r.n}"><canvas></canvas>${ok?knows(F,r)?'':'<em>✨</em>':'<em>🔒</em>'}<b>${gold('+'+r.b)}</b><div>${r.need.map(k=>{const have=left[k]>0;if(have)left[k]--;return`<canvas data-fruit="${k}" class="${have?'':'no'}"></canvas>`}).join('')}</div></button>`}).join('');
  host.querySelectorAll('.gCard>canvas').forEach((v,i)=>{const [k,W,H]=K.fit(v);api.draw(k,W,H,look(RARE[i]),0,true)});fruits(host)
 }
 function choose(id,b){
  const F=fm(),r=RARE.find(q=>q.id===id);if(pot.r)return;
  if(!canMix(F,r)){const n=countOf(r.need),miss=Object.keys(n).find(k=>(F.b[k]||0)<n[k]);b.classList.remove('shake');void b.offsetWidth;b.classList.add('shake');api.sound('catch');if(crop(miss).l<=F.l){seed=miss;say('fa-need',true)}else say('fa-lock',true);$('.gBack')?.classList.add('hint');return}
  pot={r,at:tm};spun=0;const a=cv.getBoundingClientRect();r.need.forEach((k,j)=>fx.push({k:'in',id:k,x0:w*(.2+j*.3),y0:h+20,t:-j*.28,m:.7,r:Math.min(w,h)*.09}));$('.gRec').inert=true;$('.gRec').style.opacity=.35;K.later(1700,()=>{if(mode==='pot')say('fa-stir',true)});void a
 }
 const potGeo=()=>{const Z=Math.min(w*.27,h*.33);return{X:w/2,Y:h*.56,Z}};
 function potDown(e){if(!pot.r||tm-pot.at<1.5)return api.sound('squish');try{cv.setPointerCapture(e.pointerId)}catch{}const [x,y]=spot(e);touch={x,y,id:e.pointerId};idle=0}
 function potMove(e){if(!touch||touch.id!==e.pointerId||!pot.r)return;const [x,y]=spot(e),far=Math.hypot(x-touch.x,y-touch.y);touch.x=x;touch.y=y;idle=0;stirBy(Math.min(.06,far/(potGeo().Z*13)))}
 function stirBy(d){if(!pot?.r||spun>=1)return;const was=Math.floor(spun*12);spun=Math.min(1,spun+d);stir+=d*9;if(Math.floor(spun*12)!==was)api.tone(300+spun*500);if(spun>=1){const got=mixRare(fm(),pot.r.id);api.sound('win');if(got)K.finish(got.r,got.fresh)}}
 /* مزرعة الربع */
 function guest(o){
  stop();mode='pal';pal=o;body.innerHTML=`<div class="gWrap"><div class="gStage"><canvas aria-label="مزرعة ${esc(o.nick)}"></canvas><div class="gName">${esc(o.nick)}</div></div><div class="gBar"><button class="gDrop${o.watered?' done':' hint'}" data-gwater aria-label="اسقِ زرعهم">${o.watered?'💖':CAN}</button><button data-street aria-label="كل المحلات">🏘️</button></div></div>`;start('.gStage canvas',press);say(o.watered?'fa-done':'fa-help',true)
 }
 function help(){
  const o=pal,b=$('.gDrop');if(o.watered){rain=1;return api.sound('plop')}o.watered=true;rain=3;b.classList.add('done');b.classList.remove('hint');b.innerHTML='💖';api.sound('win');say('fa-thanks',true);
  api.water(o.player).catch(e=>{if(e?.message==='429')return;o.watered=false;if(pal===o&&$('.gDrop')){b.classList.remove('done');b.innerHTML=CAN;api.sound('catch')}})
 }
 /* الرسم */
 function frame(ms){
  if(dead||!cv||!body.contains(cv)){raf=0;return}raf=requestAnimationFrame(frame);if(document.hidden){last=ms;return}const dt=Math.min(.05,(ms-(last||ms))/1000);last=ms;tm+=dt;idle+=dt;rise=Math.min(1,rise+dt*.9);rain=Math.max(0,rain-dt);
  if(cv.clientWidth!==w||cv.clientHeight!==h){[c,w,h]=K.fit(cv);back=null}c.clearRect(0,0,w,h);if(mode==='pot')potFrame(dt);else field(dt);play(dt)
 }
 function field(){
  const F=mode==='pal'?pal.shop.fm:fm(),t=now(),l=F.l,H=h*(w>h?.4:.36);
  if(!back){back=layer(w,h,k=>farmBack(k,w,h,H,l));const top=H+back.r.Z*(l>1?.36:.2);G={bg:back.r,H,beds:layBeds(PLOTS[l],8,top,w-16,h-top-14)}}
  if(rise<1){const e=1-(1-rise)**3;c.save();c.translate(w/2,H);c.scale(1,.35+.65*e+.08*Math.sin(rise*9)*(1-rise));c.translate(-w/2,-H);c.drawImage(back,0,0,w,h);c.restore()}else c.drawImage(back,0,0,w,h);
  farmFx(c,w,h,H,l,G.bg,tm);const s=G.beds.s,guestMode=mode==='pal';
  G.beds.at.forEach((b,i)=>{
   const p=F.p[i],g=guestMode?p?.g||0:grown(p,t),need=!guestMode&&dry(p,t),done=g>=1,j=bump[i]=Math.max(0,(bump[i]||0)-.03),sw=Math.sin(tm*1.6+i)*.04+Math.sin(tm*20)*j*.12;
   bedArt(c,b.x,b.y,s,l,!!p&&(guestMode||p.w>0&&!need));if(!p){if(!guestMode){c.strokeStyle='#ffffff70';c.lineWidth=2;c.setLineDash([5,5]);c.beginPath();c.ellipse(b.x,b.y-s*.02,s*.24,s*.08,0,0,TAU);c.stroke();c.setLineDash([])}return}
   plantArt(c,p.c,b.x,b.y-s*.01,s*(1.02+(done?.04*Math.sin(tm*4+i):0)+j*.1),g,sw,tm+i);
   if(done){for(let q=0;q<3;q++){const a=tm*1.8+q*2.1+i;api.shape(c,'spark',b.x+Math.cos(a)*s*.42,b.y-s*.4+Math.sin(a*1.3)*s*.3,s*.07*(.6+.4*Math.sin(tm*5+q)),'#fff')}}
   else if(!guestMode){if(p.w){const W=s*.62,y=b.y+s*.2;c.fillStyle='#1f0a36c0';c.beginPath();c.roundRect?.(b.x-W/2-3,y-3,W+6,s*.09+6,s*.09);c.fill();c.fillStyle='#5ef0bf';c.beginPath();c.roundRect?.(b.x-W/2,y,Math.max(s*.09,W*g),s*.09,s*.045);c.fill()}
    if(need){const y=b.y-s*(.62+.04*Math.sin(tm*4+i)),r=s*.17;c.fillStyle='#fff';c.strokeStyle=INK;c.lineWidth=2.2;c.beginPath();c.arc(b.x+s*.28,y,r,0,TAU);c.fill();c.stroke();c.fillStyle='#4aa8ff';c.beginPath();c.moveTo(b.x+s*.28,y-r*.7);c.quadraticCurveTo(b.x+s*.28+r*.8,y+r*.15,b.x+s*.28,y+r*.55);c.quadraticCurveTo(b.x+s*.28-r*.8,y+r*.15,b.x+s*.28,y-r*.7);c.fill()}}
  });
  if(rain>0){c.strokeStyle='#8fd8ffd0';c.lineWidth=2.6;c.lineCap='round';c.beginPath();for(let i=0;i<46;i++){const x=(i*73%100)/100*w,y=((tm*1.5+i*.137)%1)*(h-H*.3)+H*.3;c.moveTo(x,y);c.lineTo(x-3,y+13)}c.stroke();c.fillStyle='#ffffffe8';for(const [a,b,r] of [[-.2,.02,.09],[-.08,-.02,.12],[.06,0,.11],[.19,.02,.08]]){c.beginPath();c.arc(w*(.5+a),H*(.32+b),w*r,0,TAU);c.fill()}}
  if(mode==='mine'&&rise===1&&!$('.fAsk')&&(fm().n<6?idle>1.6:idle>9)){const [k,i]=target();if(i>=0&&(k!=='sow'||fm().n<6||idle>9)){const b=G.beds.at[i];c.font=`${Math.max(34,s*.42)}px sans-serif`;c.textAlign='center';c.textBaseline='middle';c.fillText('👆',b.x+s*.05,b.y+s*.16+Math.sin(tm*6)*6)}if(idle>(fm().n<6?7:20)){idle=1.7;guide()}}
 }
 function potFrame(dt){
  const {X,Y,Z}=potGeo(),r=pot.r,on=r&&tm-pot.at>1.1,g=c.createRadialGradient(X,Y,0,X,Y,Z*2.4);g.addColorStop(0,'#ffffff30');g.addColorStop(1,'#ffffff00');c.fillStyle=g;c.fillRect(0,0,w,h);
  // خشب ونار تحت القدر.
  for(const q of [-1,1]){c.save();c.translate(X,Y+Z*1.02);c.rotate(q*.22);c.fillStyle='#8a5a3a';c.strokeStyle=INK;c.lineWidth=2.5;c.beginPath();c.roundRect?.(-Z*.8,-Z*.08,Z*1.6,Z*.17,Z*.08);c.fill();c.stroke();c.restore()}for(let i=0;i<5;i++){const x=X+(i-2)*Z*.3,y=Y+Z*1.02,q=Z*(.24+.07*Math.sin(tm*8+i*2));c.fillStyle=i%2?'#ffd23f':'#ff8a1f';c.beginPath();c.moveTo(x-Z*.12,y);c.quadraticCurveTo(x-Z*.1,y-q*.6,x,y-q*1.5);c.quadraticCurveTo(x+Z*.1,y-q*.6,x+Z*.12,y);c.fill()}
  bowlBack(c,X,Y,Z,'witch');const rx=Z*1.12,ry=Z*.36;c.save();c.beginPath();c.ellipse(X,Y+Z*.03,rx*.92,ry*.86,0,0,TAU);c.clip();c.fillStyle=on?r.c:'#5ef0bf';c.beginPath();c.ellipse(X,Y+Z*.05,rx*.92,ry*.84,0,0,TAU);c.fill();if(on){c.globalAlpha=1-spun;r.need.forEach((k,i)=>{const a=stir+i*TAU/3;fruitArt(c,k,X+Math.cos(a)*rx*.45,Y+Z*.05+Math.sin(a)*ry*.45,Z*.2,a)});c.globalAlpha=1}
  c.strokeStyle='#ffffff80';c.lineWidth=Z*.035;for(let i=0;i<3;i++){const a=stir+tm*.4+i*2.1;c.beginPath();c.ellipse(X,Y+Z*.05,rx*(.24+i*.2),ry*(.24+i*.2),0,a,a+1.4+spun);c.stroke()}for(let i=0;i<7;i++){const k=(tm*.6+i*.37)%1;c.fillStyle='#ffffff70';c.beginPath();c.arc(X+Math.sin(i*2.6)*rx*.62,Y+Z*.12-k*Z*.12,Z*.05*Math.sin(k*3.1),0,TAU);c.fill()}c.restore();
  if(on){const a=touch?Math.atan2((touch.y-Y)/.36,touch.x-X):stir+tm*.8,sx=X+Math.cos(a)*rx*.5,sy=Y+Math.sin(a)*ry*.5;for(const [k,q] of [[INK,.17],['#ffb35c',.1]]){c.strokeStyle=k;c.lineWidth=Z*q;c.lineCap='round';c.beginPath();c.moveTo(sx,sy);c.lineTo(sx+Z*.42,sy-Z*1.02);c.stroke()}}
  bowlFront(c,X,Y,Z,'witch',tm);
  if(on){c.lineWidth=Z*.1;c.lineCap='round';c.strokeStyle='#1f0a3699';c.beginPath();c.ellipse(X,Y+Z*.3,Z*1.4,Z*1.02,0,0,TAU);c.stroke();c.strokeStyle='#5ef0bf';c.beginPath();c.ellipse(X,Y+Z*.3,Z*1.4,Z*1.02,0,-Math.PI/2,-Math.PI/2+TAU*Math.max(.001,spun));c.stroke();if(!touch&&tm-pot.at>1.7){const a=tm*3;c.font=`${Math.max(40,Z*.5)}px sans-serif`;c.textAlign='center';c.textBaseline='middle';c.fillText('👆',X+Math.cos(a)*rx*.6,Y+Math.sin(a)*ry*.8+Z*.25)}}
  else if(!r){const list=CROPS.filter(q=>fm().b[q.id]);const s=Math.min(54,(w-170)/Math.max(3,list.length)),y=Math.max(s*.8,Math.min(46,Y-Z*1.45));c.font=`900 ${s*.42}px sans-serif`;c.textAlign='center';c.textBaseline='middle';c.direction='ltr';list.forEach((q,i)=>{const x=w/2+(i-(list.length-1)/2)*s;fruitArt(c,q.id,x,y+Math.sin(tm*2+i)*2,s*.34);c.lineWidth=4;c.strokeStyle=INK;c.strokeText(fm().b[q.id],x+s*.3,y+s*.4);c.fillStyle='#ffd23f';c.fillText(fm().b[q.id],x+s*.3,y+s*.4)})}
 }
 function play(dt){
  for(const p of fx){p.t+=dt;if(p.t<0)continue;const k=Math.min(1,p.t/p.m);
   if(p.k==='star'||p.k==='dot'){p.vy+=(p.k==='star'?420:0)*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;c.globalAlpha=1-k*k;if(p.k==='star')api.shape(c,'star',p.x,p.y,p.r,p.c);else{c.fillStyle=p.c;c.beginPath();c.arc(p.x,p.y,p.r,0,TAU);c.fill()}c.globalAlpha=1}
   else if(p.k==='fruit'){const e=k*k*(3-2*k),b=$('.gPot'),x1=b?b.offsetLeft+b.offsetWidth/2:40,y1=b?b.offsetTop+b.offsetHeight/2:40,x=p.x0+(x1-p.x0)*e,y=p.y0+(y1-p.y0)*e-Math.sin(e*Math.PI)*h*.14;fruitArt(c,p.id,x,y,p.r*(1.25-.45*e),e*5)}
   else if(p.k==='in'){const {X,Y,Z}=potGeo(),e=k,x=p.x0+(X-p.x0)*e,y=p.y0+(Y-p.y0)*e-Math.sin(e*Math.PI)*h*.62;if(k<1)fruitArt(c,p.id,x,y,p.r,e*6);else if(!p.hit){p.hit=1;api.sound('plop');stars(X,Y-Z*.1,5)}}
   else if(p.k==='can'){const s=p.s,q=Math.min(1,k*4)*Math.min(1,(1-k)*5),x=p.x+s*.3,y=p.y-s*.95;c.save();c.globalAlpha=q;c.strokeStyle='#4aa8ff';c.lineWidth=Math.max(2,s*.035);c.lineCap='round';c.beginPath();for(let i=0;i<9;i++){const a=((p.t*3.2+i*.31)%1),X=p.x-s*.12+(i%3-1)*s*.1-a*s*.06,Y=y+s*.18+a*s*.72;c.moveTo(X,Y);c.lineTo(X-1,Y+s*.09)}c.stroke();c.translate(x,y);c.rotate(-.55);c.scale(s*.42,s*.42);c.lineJoin='round';c.lineWidth=.09;c.strokeStyle=INK;c.fillStyle='#4aa8ff';c.beginPath();c.moveTo(-.4,.1);c.lineTo(-1,-.35);c.lineTo(-.92,-.5);c.lineTo(-.4,-.2);c.closePath();c.fill();c.stroke();c.beginPath();c.arc(.5,.05,.34,-1.4,1.4);c.stroke();c.beginPath();c.roundRect?.(-.45,-.45,.95,.95,.14);c.fill();c.stroke();c.fillStyle='#ffffff80';c.fillRect(-.3,-.3,.14,.6);c.restore()}
  }
  fx=fx.filter(p=>p.t<p.m)
 }
 function stop(){cancelAnimationFrame(raf);raf=0;cv=null;down=touch=null;if(did){api.save();did=''}}
 function click(d){
  if('gpot'in d){api.sound('plop');potOpen();return true}
  if('gfarm'in d){api.sound('plop');open();return true}
  if('gup'in d){level();return true}
  if('ghear'in d){mode==='pot'?say(pot.r?'fa-stir':mixable(fm()).length?'fa-pick':'fa-need',true):guide(true);return true}
  if('gwater'in d){help();return true}
  if(d.seed){const q=crop(d.seed);if(q.l>fm().l){api.sound('catch');say('fa-lock',true);$('.gUp')?.classList.add('hint');return true}seed=q.id;api.sound('plop');api.say('c-'+q.id);tray();idle=0;return true}
  if(d.rare){choose(d.rare,$(`[data-rare=${d.rare}]`));return true}
  return false
 }
 return{open,guest,stop,click,back(){if(mode!=='pot')return false;open();return true},tick(){if(live()){friends(false);sides()}},close(){dead=true;stop()},test:{get mode(){return mode},get G(){return G},get seed(){return seed},stir:stirBy,get pot(){return pot},get spun(){return spun},idle:n=>{idle=n}}}
}
