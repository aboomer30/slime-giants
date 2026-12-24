// مصنع السلايم: كل شي بالصورة. اختار، لوّن، زيّن، حرّك بإصبعك، العب فيه، وبيعه. القواعد بـrules.mjs والحفظ عند الصفحة.
import {KINDS,DROPS,BITS,CROWD,LOTS,UPS,HOLD,JARS,mix,lerp,family,newWish,fits,pay,stock,nextIn,left,collect,isOpen,kindOf} from './rules.mjs';
const TAU=Math.PI*2,clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const CSS=`
.fac{position:relative;display:flex;flex-direction:column;height:100dvh;overflow:hidden;background:linear-gradient(#5b35a0,#2b1247 70%);touch-action:manipulation;user-select:none;-webkit-user-select:none}
.fac button{touch-action:manipulation}
.fac .fTop{display:flex;align-items:center;gap:7px;padding:calc(8px + env(safe-area-inset-top)) max(10px,env(safe-area-inset-right)) 8px max(10px,env(safe-area-inset-left))}
.fac .fBack{width:48px;height:48px;border-radius:16px;background:#47266f;display:grid;place-items:center;flex:none}.fac .fBack svg{width:26px}
.fac .fNav{display:flex;gap:6px;flex:1;justify-content:center;min-width:0}
.fac .fNav button{position:relative;flex:0 1 96px;min-width:0;height:52px;border-radius:17px;background:#3a2362;display:grid;place-items:center;font-size:24px;line-height:1}
.fac .fNav small{font-size:12px;font-weight:800;color:#e7dbff}.fac .fNav [aria-selected=true]{background:#ffd23f}.fac .fNav [aria-selected=true] small{color:#33174e}
.fac .fNav i{position:absolute;top:-4px;inset-inline-end:-3px;width:16px;height:16px;border-radius:50%;background:#ff4a8c;border:2px solid #fff}
.fac .fLine{display:flex;gap:8px;padding:2px 10px 4px;justify-content:center}
.fac .fCust{position:relative;flex:1 1 0;max-width:190px;height:104px;border-radius:20px;background:#ffffff1c;border:3px solid transparent;padding:0;transition:transform .2s}
.fac .fCust canvas{width:100%;height:100%;display:block}.fac .fCust.on{background:#ffffff38;border-color:#ffd23f}.fac .fCust.vip{background:#ffd23f3d;border-color:#ffd23f}
.fac .fCust.yes{animation:fHop .5s infinite alternate}.fac .fCust b{position:absolute;bottom:3px;inset-inline-end:6px;background:#1f0a36;color:#ffd23f;border-radius:99px;font-size:14px;padding:0 8px}
.fac .fStage{position:relative;flex:1;min-height:120px}.fac .fStage canvas{position:absolute;inset:0;width:100%;height:100%;touch-action:none}
.fac .fRound{position:absolute;top:6px;width:48px;height:48px;border-radius:50%;background:#1f0a36b0;font-size:23px;line-height:1;z-index:2}.fac .fWipe{inset-inline-end:10px}.fac .fSay{inset-inline-start:10px}
.fac .fDots{position:absolute;bottom:4px;left:50%;transform:translateX(-50%);display:flex;gap:6px;background:#1f0a36a8;border-radius:99px;padding:4px 8px;pointer-events:none}
.fac .fDots span{width:32px;height:32px;border-radius:50%;display:grid;place-items:center;font-size:17px;opacity:.45}.fac .fDots .on{background:#ffd23f;opacity:1}.fac .fDots .ok{background:#5ef0bf;opacity:1}
.fac .fTray{padding:10px 10px calc(12px + env(safe-area-inset-bottom));background:#1f0a36;border-radius:26px 26px 0 0;min-height:172px;display:flex;gap:8px;align-items:center;justify-content:center}
.fac .fJars{display:grid;gap:7px;flex:1;max-width:760px}.fac .fJars.k{grid-template-columns:repeat(6,minmax(0,1fr))}.fac .fJars.c{grid-template-columns:repeat(5,minmax(0,1fr))}.fac .fJars.b{grid-template-columns:repeat(4,minmax(0,1fr))}.fac .fJars.b.house{grid-template-columns:repeat(5,minmax(0,1fr))}
.fac .fJar{position:relative;display:grid;justify-items:center;align-content:center;min-height:72px;border-radius:17px;background:#4a2b78;padding:3px 1px;font-weight:800;font-size:clamp(11px,3vw,15px);line-height:1.2;color:#fff;border:3px solid transparent;min-width:0}
.fac .fJar canvas{width:100%;height:42px}.fac .fJar em{position:absolute;top:0;inset-inline-start:2px;font-style:normal;font-size:16px}.fac .fJar.on{border-color:#5ef0bf;background:#5f3a96}
.fac .fJar.lock{background:#2f1a50}.fac .fJar.lock canvas{opacity:.4}.fac .fJar.lock span{color:#ffd23f}.fac .c .fJar{min-height:112px;font-size:15px}.fac .c .fJar svg{width:54px;max-width:92%;height:64px}
.fac .fJar.house{background:#ffd23f;color:#33174e}.fac .fJar.house svg{height:42px;width:42px}
.fac .hint{animation:fHint .7s infinite alternate;border-color:#ffd23f!important}
.fac .fGo{flex:none;width:72px;height:72px;border-radius:50%;background:#5ef0bf;color:#123;font-size:36px;line-height:1;box-shadow:0 6px 0 #1f9f76;display:grid;place-items:center}
.fac .fGo svg{width:38px}
.fac .fActs{display:flex;gap:10px;flex:1;max-width:620px}.fac .fActs button{position:relative;flex:1;min-width:0;height:128px;border-radius:24px;background:#5ef0bf;color:#1f0a36;font-weight:800;font-size:17px;display:grid;place-items:center;align-content:center;gap:2px;box-shadow:0 6px 0 #1f9f76}
.fac .fActs button:nth-child(2){background:#8fe3ff;box-shadow:0 6px 0 #3f9cc0}.fac .fActs button:last-child{background:#ffd23f;box-shadow:0 6px 0 #c99a10}.fac .fActs i{font-style:normal;font-size:44px;line-height:1.1}.fac .fActs canvas{width:84px;height:78px}
.fac .gold{direction:ltr;display:inline-flex;align-items:center;gap:4px}.fac .gold::before{content:'';width:17px;height:17px;border-radius:50%;background:#ffd23f;box-shadow:inset -3px -3px 0 #d99a00,0 0 0 1.5px #7a5200}
.fac .fHand{position:absolute;z-index:9;font-size:46px;line-height:1;pointer-events:none;filter:drop-shadow(0 3px 2px #0008);animation:fTap .8s infinite;transition:left .25s,top .25s}
.fac .fStir{position:absolute;left:50%;top:34%;margin:-20px 0 0 -26px;font-size:56px;line-height:1;pointer-events:none;filter:drop-shadow(0 3px 3px #0008);animation:fSpin 1.7s linear infinite;z-index:3}.fac .fTray:empty{display:none}
.fac .fRoom{flex:1;overflow-y:auto;padding:6px 12px calc(20px + env(safe-area-inset-bottom));-webkit-overflow-scrolling:touch}
.fac .fLots{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;max-width:860px;margin:auto}
.fac .fLot{position:relative;border-radius:24px;background:#ffffff1a;padding:6px;display:grid;gap:6px}.fac .fLot>button:first-child{display:block;width:100%;border-radius:18px;background:none;padding:0}
.fac .fLot canvas{width:100%;height:clamp(150px,25dvh,250px);display:block}.fac .fLot.shut canvas{opacity:.35}.fac .fLotB{display:flex;gap:6px}.fac .fLotB button{flex:1;min-width:0;min-height:50px;border-radius:15px;background:#47266f;font-weight:800;font-size:17px;display:flex;align-items:center;justify-content:center;gap:5px}
.fac .fLot .fUp,.fac .fLot .fSwap{position:absolute;top:8px;min-width:46px;height:46px;border-radius:23px;font-size:20px;font-weight:800;display:flex;align-items:center;justify-content:center;gap:3px;z-index:1}.fac .fLot .fUp{inset-inline-start:8px;background:#ffd23f;color:#33174e;padding:0 9px;font-size:16px}.fac .fLot .fSwap{inset-inline-end:8px;background:#47266f}
.fac .fLotB .go{background:#5ef0bf;color:#1f0a36}.fac .fLotB button:disabled{opacity:.45}
.fac h3{font-size:19px;color:#ffd23f;margin:12px 4px 6px;display:flex;gap:8px;align-items:center}
.fac .fShelf{display:grid;grid-template-columns:repeat(auto-fill,minmax(82px,1fr));gap:8px}.fac .fShelf button,.fac .fShelf div{position:relative;border-radius:17px;background:#ffffff1c;padding:5px 2px;display:grid;justify-items:center;font-weight:800;font-size:13px;min-height:78px;align-content:center}
.fac .fShelf canvas{width:100%;height:54px}.fac .fShelf .dim canvas{filter:brightness(0);opacity:.45}.fac .fShelf em{font-style:normal;font-size:17px;display:flex;align-items:center;gap:2px}.fac .fShelf .got{background:#5ef0bf33}
.fac .fAsk{position:absolute;inset:0;z-index:12;background:#12061fc9;display:grid;place-items:center;padding:18px}.fac .fAsk>div{background:#47266f;border-radius:30px;padding:18px;display:grid;justify-items:center;gap:12px;width:min(330px,100%)}
.fac .fAsk canvas{width:170px;height:120px}.fac .fAsk .price{font-size:30px;font-weight:800;color:#ffd23f}.fac .fAsk .price::before{width:28px;height:28px}.fac .fAsk .two{display:flex;gap:14px}.fac .fAsk .two button{width:104px;height:82px;border-radius:24px;font-size:40px;background:#5ef0bf;color:#123;display:grid;place-items:center}.fac .fAsk .two .no{background:#ff6b87}.fac .fAsk .two button:disabled{filter:grayscale(1);opacity:.5}.fac .fAsk .two svg{width:42px}
.fac .fFly{position:absolute;z-index:11;width:24px;height:24px;border-radius:50%;background:#ffd23f;box-shadow:inset -4px -4px 0 #d99a00;pointer-events:none}
.fac .fBig{position:absolute;z-index:10;left:50%;top:32%;transform:translate(-50%,-50%);font-size:52px;font-weight:800;color:#ffd23f;text-shadow:0 4px 0 #1f0a36,0 0 14px #1f0a36;pointer-events:none;white-space:nowrap}
@keyframes fHop{to{transform:translateY(-7px)}}@keyframes fHint{to{transform:scale(1.07)}}@keyframes fTap{50%{transform:translateY(-12px) scale(1.08)}}@keyframes fSpin{from{transform:rotate(0) translateX(52px) rotate(0)}to{transform:rotate(360deg) translateX(52px) rotate(-360deg)}}
@media(max-height:620px){.fac .fCust{height:82px}.fac .fTray{min-height:148px;padding-top:7px}.fac .fJar{min-height:64px}.fac .fJar canvas{height:34px}.fac .c .fJar{min-height:98px}.fac .fActs button{height:108px}}
@media(max-width:350px){.fac .fNav small{font-size:11px}.fac .fGo{width:52px;height:52px}.fac .fJars{gap:5px}.fac .fTray{padding-inline:8px}.fac .fActs i{font-size:36px}.fac .fActs button{font-size:15px}.fac .fActs canvas{width:70px;height:66px}}
@media(min-width:700px){.fac .fCust{height:150px;max-width:240px}.fac .fJar{min-height:104px;font-size:17px}.fac .fJar canvas{height:66px}.fac .fJar em{font-size:24px}.fac .c .fJar{min-height:150px}.fac .c .fJar svg{width:84px;height:96px}.fac .fTray{min-height:236px}.fac .fGo{width:96px;height:96px}.fac .fActs button{height:170px;font-size:22px}.fac .fActs i{font-size:64px}.fac .fActs canvas{width:130px;height:110px}.fac .fDots span{width:44px;height:44px;font-size:24px}.fac .fShelf{grid-template-columns:repeat(auto-fill,minmax(120px,1fr))}.fac .fShelf canvas{height:80px}.fac .fNav button{height:62px;flex-basis:150px;font-size:28px}.fac .fNav small{font-size:15px}}
@media(min-aspect-ratio:1/1){.fac .fMix{display:grid!important;grid-template-columns:1.1fr 1fr;grid-template-rows:auto 1fr;min-height:0}.fac .fLine{grid-column:2}.fac .fStage{grid-row:1/3;grid-column:1}.fac .fJars.k{grid-template-columns:repeat(4,minmax(0,1fr))}.fac .fTray:empty{display:flex}.fac .fTray{grid-column:2;border-radius:26px 0 0 0;align-content:center;flex-wrap:wrap}.fac .fLots{grid-template-columns:repeat(4,minmax(0,1fr))}}
@media(max-height:480px){.fac .fTop{padding-block:5px 4px}.fac .fNav button{height:46px;font-size:18px}.fac .fNav small{font-size:11px}.fac .fCust{height:78px}.fac .fTray{min-height:0;padding:6px}.fac .fJars{gap:5px}.fac .fJars.k{grid-template-columns:repeat(6,minmax(0,1fr))}.fac .fJar{min-height:72px;font-size:12px}.fac .fJar canvas{height:36px}.fac .fJar em{font-size:15px}.fac .c .fJar{min-height:110px}.fac .c .fJar svg{width:44px;height:52px}.fac .fGo{width:64px;height:64px}.fac .fActs button{height:120px;font-size:16px}.fac .fActs i{font-size:40px}.fac .fActs canvas{width:80px;height:74px}.fac .fDots span{width:28px;height:28px;font-size:15px}.fac .fLot canvas{height:150px}.fac .fAsk>div{padding:10px;gap:6px}.fac .fAsk canvas{height:90px}}
@media(prefers-reduced-motion:reduce){.fac *{animation:none!important}}`;
const OK='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 13l5 5L20 6" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>',NO='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round"/></svg>';
const dropSvg=c=>`<svg viewBox="0 0 40 48" aria-hidden="true"><path d="M20 3C30 17 36 24 36 32a16 14 0 0 1-32 0C4 24 10 17 20 3Z" fill="${c}" stroke="#fff" stroke-width="2.500"/><ellipse cx="13" cy="31" rx="3.500" ry="6" fill="#fff" opacity=".6" transform="rotate(20 13 31)"/></svg>`;
const ROOMS=[['mix','🥣','اخلط'],['mach','⚙️','المكاين'],['book','📖','ألبومي']],STEPS=[['kind','🫙'],['color','💧'],['bits','⭐'],['stir','🥄']];
// كل نوع له إحساس باللمس: قساوة، وتهدئة، وطول المط.
const FEEL={jelly:[190,4.500,1.3],stretchy:[55,6,2.600],butter:[95,20,1.2],fluffy:[110,13,1.1],cloud:[100,13,1.2],snow:[120,15,1],crunchy:[150,12,1],clear:[150,7,1.4]};

export function openFactory(root,api,start='mix'){
 if(!document.getElementById('facCss')){const s=document.createElement('style');s.id='facCss';s.textContent=CSS;document.head.append(s)}
 const el=document.createElement('div');el.className='fac';root.append(el);
 el.innerHTML=`<div class="fTop"><button class="fBack" aria-label="رجوع"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="3.500" stroke-linecap="round" stroke-linejoin="round"/></svg></button><nav class="fNav" role="tablist">${ROOMS.map(([k,i,n])=>`<button role="tab" data-room="${k}">${i}<small>${n}</small></button>`).join('')}</nav><button class="coins fGold" data-coins data-tr="open-pay"></button></div><div class="fBody" style="display:contents"></div>`;
 const $=q=>el.querySelector(q),body=$('.fBody'),f=()=>api.f(),open=()=>({kinds:KINDS.filter(isOpen(f().u,k=>k.adds.length?k.adds.some(api.have):api.have(k.base))).map(k=>k.id),bits:BITS.filter(isOpen(f().b,b=>api.have(b.id))).map(b=>b.id)});
 let room='mix',ph='kind',R=null,made=null,old=false,sel=0,raf=0,last=0,tm=0,dead=false,busy=0,idle=0,timers=[],spun=0,view=null,slimeCol='#ffffff',want='#ffffff',fill=0,fillTo=0,stirA=0,touch=null,fx=[],body2=null,pop=0,nextGuest=0,vipGone=0;
 const later=(ms,fn)=>{const t=setTimeout(()=>{timers=timers.filter(x=>x!==t);if(!dead)fn()},ms);timers.push(t)};
 const fit=cv=>{const d=Math.min(2,devicePixelRatio||1),w=cv.clientWidth,h=cv.clientHeight;cv.width=Math.round(w*d);cv.height=Math.round(h*d);const c=cv.getContext('2d');c.setTransform(d,0,0,d,0,0);return[c,w,h]};
 const say=(k,force)=>{if(force||f().w<3)api.say(k)},gold=n=>`<span class="gold">${n}</span>`;
 const coins=()=>{$('.fGold').textContent=api.coins()};

 /* الزباين */
 const guests=()=>{const v=api.vip();return[...(v?[{...v,vip:1}]:[]),...f().q].slice(0,CROWD)};
 function crowd(){let ch=false;const now=Date.now();while(f().q.length<CROWD&&(f().q.length<1||now>=nextGuest)){f().q.push(newWish(f(),open()));nextGuest=now+2500;ch=true}return ch}
 function line(){
  const host=$('.fLine');if(!host)return;const g=guests();sel=clamp(sel,0,Math.max(0,g.length-1));
  host.innerHTML=g.map((q,i)=>`<button class="fCust${q.vip?' vip':''}${ph!=='done'&&i===sel?' on':''}${ph==='done'&&made&&fits(made,q)?' yes':''}" data-guest="${i}" aria-label="زبون يبي سلايم ${api.name(q.t)}"><canvas></canvas>${q.vip?'<b>🎁</b>':''}</button>`).join('');
  host.querySelectorAll('canvas').forEach((cv,i)=>{const [c,w,h]=fit(cv);guestArt(c,w,h,g[i])})
 }
 function guestArt(c,w,h,q){
  const kid=Math.min(h*.86,w*.62);api.kid(c,w*.24,h-5,kid,q);
  const x=w*.42,bw=w*.56,bh=h*.9;c.fillStyle='#fff';c.beginPath();c.roundRect?.(x,h*.04,bw,bh,16);c.fill();c.beginPath();c.moveTo(x+3,h*.4);c.lineTo(x-9,h*.52);c.lineTo(x+3,h*.6);c.fill();
  c.save();c.translate(x+2,h*.03);api.draw(c,bw-4,h*.62,api.look({t:q.t,d:q.d||'',g:q.g?[q.g]:[]}),0,true);c.restore();
  // تحت السلايم: شلون ينعمل، بالصور.
  const parts=[['k',q.t],...(q.d||'').split('').filter(Boolean).map(d=>['d',d]),...(q.g?[['g',q.g]]:[])],s=Math.min(h*.24,bw/(parts.length+.4)),y=h*.79;let at=x+bw/2+(parts.length-1)*s/2;
  for(const [k,v] of parts){if(k==='k'){c.font=`${s*.8}px sans-serif`;c.textAlign='center';c.textBaseline='middle';c.fillStyle='#000';c.fillText(kindOf(v).pic,at,y)}else if(k==='d'){c.fillStyle=DROPS.find(d=>d.id===v).c;c.strokeStyle='#33174e';c.lineWidth=1.5;c.beginPath();c.arc(at,y,s*.34,0,TAU);c.fill();c.stroke()}else bitArt(c,v,at,y,s*.36);at-=s}
 }
 function bitArt(c,id,x,y,r){const it=api.item(id);if(it.shape==='dot'){for(let i=0;i<7;i++){const a=i*TAU/6;c.fillStyle=it.rb?`hsl(${i*51},90%,60%)`:it.c;c.strokeStyle='#33174e55';c.lineWidth=1;c.beginPath();c.arc(x+(i<6?Math.cos(a)*r*.7:0),y+(i<6?Math.sin(a)*r*.7:0),r*.27,0,TAU);c.fill();c.stroke()}}else api.shape(c,it.shape,x,y,r,it.c==='#ffffff'||it.c==='#fff5fb'?'#a9d8ff':it.c)}

 /* الخلط */
 function reset(){R={t:'',d:'',g:[],house:false};made=null;old=false;ph='kind';fill=fillTo=0;spun=0;slimeCol=want='#ffffff';body2=null;fx=[];line();tray();say('f-kind')}
 const colorNow=()=>api.look({t:R.t||'classic',d:R.d,g:[]}).c;
 function tray(){
  const host=$('.fTray');if(!host)return;const o=open(),q=guests()[sel];idle=0;hand(null);$('.fStir')?.remove();
  $('.fDots').innerHTML=ph==='done'?'':STEPS.map(([k,i])=>{const at=STEPS.findIndex(s=>s[0]===ph),j=STEPS.findIndex(s=>s[0]===k);return`<span class="${j<at?'ok':j===at?'on':''}">${i}</span>`}).join('');$('.fDots').hidden=ph==='done';$('.fWipe').hidden=ph==='kind'||ph==='done';
  const go=`<button class="fGo" data-next aria-label="كمّل">${OK}</button>`;
  if(ph==='kind'){
   host.innerHTML=`<div class="fJars k">${KINDS.map(k=>{const ok=o.kinds.includes(k.id);return`<button class="fJar${ok?'':' lock'}${q?.t===k.id&&ok?' hint':''}" data-kind="${k.id}"><canvas></canvas><em>${ok?k.pic:'🔒'}</em><span class="${ok?'':'gold'}">${ok?api.name(k.id):k.p}</span></button>`}).join('')}</div>`;
   host.querySelectorAll('canvas').forEach((cv,i)=>{const [c,w,h]=fit(cv);api.draw(c,w,h,api.sample(KINDS[i].id),0,true)})
  }else if(ph==='color'){
   host.innerHTML=`<div class="fJars c">${DROPS.map(d=>`<button class="fJar" data-drop="${d.id}">${dropSvg(d.c)}<span>${d.n}</span></button>`).join('')}</div>${go}`;hintColor()
  }else if(ph==='bits'){
   const h=api.house();
   host.innerHTML=`<div class="fJars b${h?' house':''}">${h?`<button class="fJar house${R.house?' on':''}" data-house>${h.svg}<span>${h.n}</span></button>`:''}${BITS.map(b=>{const ok=o.bits.includes(b.id);return`<button class="fJar${ok?'':' lock'}${R.g.includes(b.id)?' on':''}${q?.g===b.id&&ok&&!R.g.includes(b.id)?' hint':''}" data-bit="${b.id}"><canvas></canvas>${ok?'':'<em>🔒</em>'}<span class="${ok?'':'gold'}">${ok?api.item(b.id).s:b.p}</span></button>`}).join('')}</div>${go}`;
   host.querySelectorAll('canvas').forEach((cv,i)=>{const [c,w,h]=fit(cv);for(const [x,y,r] of [[.3,.5,.3],[.55,.35,.24],[.72,.66,.27]])bitArt(c,BITS[i].id,w*.5+(x-.5)*h*1.7,h*y,h*r)});
   if(!q?.g||R.g.includes(q.g))$('.fGo').classList.add('hint')
  }else if(ph==='stir'){host.innerHTML='';$('.fStage').insertAdjacentHTML('beforeend','<div class="fStir" aria-hidden="true">👆</div>')}
  else{
   const g=guests(),best=g.map((q,i)=>({q,i,n:q.vip?0:pay(f(),made,q,api.boost)})).filter(x=>!x.q.vip).sort((a,b)=>b.n-a.n)[0];
   host.innerHTML=`<div class="fActs">${best?`<button data-sell="${best.i}" aria-label="بيعه"><canvas></canvas>${gold('+'+best.n)}</button>`:''}<button data-tomach aria-label="حطه بالمكينة"><i>⚙️</i>المكينة</button><button data-again aria-label="سلايم جديد"><i>🥣</i>جديد</button></div>`;
   const cv=host.querySelector('canvas');if(cv){const [c,w,h]=fit(cv);api.kid(c,w/2,h-3,h*.92,best.q)}
  }
 }
 function hintColor(){
  const q=guests()[sel];if(!q?.d)return $('.fGo')?.classList.add('hint');
  const need=q.d.split(''),have=R.d.split('');for(const h of have){const i=need.indexOf(h);if(i>=0)need.splice(i,1)}
  el.querySelectorAll('[data-drop]').forEach(b=>b.classList.toggle('hint',b.dataset.drop===need[0]));$('.fGo')?.classList.toggle('hint',!need.length)
 }
 function pour(c,n=16){for(let i=0;i<n;i++)fx.push({k:'drop',x:(Math.random()-.5)*.16,y:-1.25-i*.09,vy:1.9,r:.035+Math.random()*.05,c,t:0});api.sound('plop')}
 function step(to,voice){ph=to;tray();if(to==='kind')line();if(voice)say(voice)}
 function next(){if(ph==='color')step('bits','f-bits');else if(ph==='bits')step('stir','f-stir')}
 function finish(){
  const got=api.make({t:R.t,d:R.d,g:R.g,house:R.house});made=got.s;f().w=Math.min(99,f().w+1);api.save();ph='done';pop=1;body2=null;api.sound('win');coins();
  for(let i=0;i<34;i++)fx.push({k:'star',x:0,y:0,vx:(Math.random()-.5)*3.2,vy:-1.2-Math.random()*1.9,r:.04+Math.random()*.05,c:['#ffd23f','#5ef0bf','#ff8cc6','#8fe3ff'][i%4],t:0});
  line();tray();const vip=got.vip;if(got.coins)big('+'+got.coins+' 🪙');else if(got.fresh)big('💎');
  if(vip){vipGone=1;later(500,()=>{big('🎁');rain(12,$('.fLine'));coins();line()});say('f-sold',true)}else say(guests().some(q=>fits(made,q))?'f-sell':'f-play')
 }
 function sell(i){
  const g=guests(),q=g[i];if(!q||!made||q.vip||busy)return;const n=pay(f(),made,q,api.boost),yes=fits(made,q);busy=1;f().q.splice(f().q.indexOf(q),1);f().d.c++;f().n++;if(!f().q.length)f().q.push(newWish(f(),open()));nextGuest=Date.now()+1200;
  api.sell(made,n);api.save();api.sound(yes?'win':'mix');rain(n,$('.fTray'));big((yes?'😍 ':'🙂 ')+'+'+n);say('f-sold');later(900,()=>{busy=0;sel=0;crowd();reset()})
 }
 // ذهب يطير لفوق عند الرصيد.
 function rain(n,from){
  const a=from.getBoundingClientRect(),b=$('.fGold').getBoundingClientRect(),o=el.getBoundingClientRect();
  for(let i=0;i<Math.min(10,n);i++){const d=document.createElement('i');d.className='fFly';el.append(d);const x=a.left+a.width*(.3+Math.random()*.4)-o.left,y=a.top+a.height*.4-o.top;const an=d.animate?.([{transform:`translate(${x}px,${y}px) scale(1.3)`},{transform:`translate(${x+(Math.random()-.5)*90}px,${y-70}px) scale(1.3)`,offset:.35},{transform:`translate(${b.left-o.left+8}px,${b.top-o.top+6}px) scale(.7)`}],{duration:640+i*55,easing:'ease-in'});d.style.left=d.style.top=0;if(an)an.onfinish=()=>{d.remove();coins();if(!dead)api.tone(700+i*45)};else d.remove()}
  later(700,coins)
 }
 function big(t){const d=document.createElement('div');d.className='fBig';d.textContent=t;d.innerHTML=d.innerHTML.replace('🪙','<sg-coin role="img" aria-label="ذهب"></sg-coin>');el.append(d);const a=d.animate?.([{opacity:0,transform:'translate(-50%,-20%) scale(.4)'},{opacity:1,transform:'translate(-50%,-50%) scale(1.1)',offset:.25},{opacity:1,transform:'translate(-50%,-60%) scale(1)',offset:.75},{opacity:0,transform:'translate(-50%,-110%)'}],{duration:1300});later(1300,()=>d.remove());return a}
 function hand(t){let h=$('.fHand');if(!t){h?.remove();return}const a=t.getBoundingClientRect(),o=el.getBoundingClientRect();if(!h){h=document.createElement('div');h.className='fHand';h.textContent='👆';el.append(h)}h.style.left=clamp(a.left-o.left+a.width/2-22,0,o.width-50)+'px';h.style.top=Math.min(a.top-o.top+a.height*.62,o.height-52)+'px'}
 // نافذة شراء بالصورة: السعر، صح، وغلط.
 function ask(paint,price,yes){
  const d=document.createElement('div'),can=api.coins()>=price;d.className='fAsk';d.innerHTML=`<div role="dialog" aria-label="تشتريه؟"><canvas></canvas><b class="price gold">${price}</b><div class="two"><button data-yes ${can?'':'disabled'} aria-label="اشتره">${OK}</button><button class="no" data-no aria-label="لا">${NO}</button></div></div>`;el.append(d);
  const [c,w,h]=fit(d.querySelector('canvas'));paint(c,w,h);if(!can)api.say('f-gold');
  d.onclick=e=>{if(e.target.closest('[data-yes]')){d.remove();if(api.spend(price)){yes();api.save();coins();api.sound('win')}}else if(e.target===d||e.target.closest('[data-no]'))d.remove()}
 }

 /* سلايم ينمط: ٣٠ نقطة على الحافة، كل وحدة مربوطة بمكانها وباللي جنبها. */
 const N=30;
 function soft(s){
  const r=seeded(s.seed||7);
  return{s,p:Array.from({length:N},()=>({x:0,y:0,vx:0,vy:0})),grab:new Map,feel:FEEL[s.t]||[140,9,1.3],in:Array.from({length:44},()=>[Math.sqrt(r())*.88,r()*TAU,.6+r()*.8,r()]),bits:(s.g||[]).flatMap((g,k)=>Array.from({length:g[0]==='dot'?20:9},()=>[g,Math.sqrt(r())*.84,r()*TAU,.75+r()*.5,r()*360,k])),blink:1.5}
 }
 function seeded(a){a>>>=0;return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
 const rest=i=>{const a=i/N*TAU,s=Math.sin(a);return[Math.cos(a)*(s>0?1:.94),s*(s>0?.5:.86)]};
 function wobble(B,dt){
  const [k,damp,far]=B.feel,P=B.p,n=Math.max(1,Math.ceil(dt*120)),h=dt/n;
  for(let q=0;q<n;q++){
   const T=P.map(()=>[0,0]);for(const g of B.grab.values())for(let i=0;i<N;i++){T[i][0]+=clamp(g.x-g.sx,-far,far)*g.w[i];T[i][1]+=clamp(g.y-g.sy,-far,far)*g.w[i]}
   const F=P.map((p,i)=>{const a=P[(i+1)%N],b=P[(i+N-1)%N];return[k*(T[i][0]-p.x)+k*.9*((a.x+b.x)/2-p.x)-damp*p.vx,k*(T[i][1]-p.y)+k*.9*((a.y+b.y)/2-p.y)-damp*p.vy]});
   P.forEach((p,i)=>{p.vx+=F[i][0]*h;p.vy+=F[i][1]*h;p.x+=p.vx*h;p.y+=p.vy*h})
  }
 }
 const poke=(B,x,y,v)=>B.p.forEach((p,i)=>{const [a,b]=rest(i),d=Math.hypot(a-x,b-y)||.2;p.vx+=a*v*.6/d*.6;p.vy+=(b<0?1:-.2)*v*.7*Math.exp(-d)});
 function slimeArt(c,B,X,Y,Z,t){
  const s=B.s,P=B.p.map((p,i)=>{const [a,b]=rest(i),w=api.reduce?0:.022*Math.sin(i/N*TAU*3+t*2.4);return[X+(a*(1+w)+p.x)*Z,Y+(b*(1+w)+p.y)*Z]}),mx=B.p.reduce((a,p)=>a+p.x,0)/N,my=B.p.reduce((a,p)=>a+p.y,0)/N,ox=X+mx*Z,oy=Y+my*Z;
  const path=new Path2D(),mid=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2];let m=mid(P[N-1],P[0]);path.moveTo(...m);P.forEach((p,i)=>{m=mid(p,P[(i+1)%N]);path.quadraticCurveTo(p[0],p[1],m[0],m[1])});
  const at=(u,a)=>{const f=((a/TAU*N)%N+N)%N,i=Math.floor(f),k=f-i,A=P[i],D=P[(i+1)%N];return[ox+(A[0]+(D[0]-A[0])*k-ox)*u,oy+(A[1]+(D[1]-A[1])*k-oy)*u]},dot=(x,y,r)=>{c.beginPath();c.arc(x,y,Math.max(.1,r),0,TAU);c.fill()};
  c.fillStyle='#12061f55';c.beginPath();c.ellipse(X+mx*Z*.6,Y+Z*.52,Z*1.02,Z*.15,0,0,TAU);c.fill();
  c.save();if(s.w){c.shadowColor=s.c;c.shadowBlur=Z*(.4+.12*Math.sin(t*3))}c.globalAlpha=s.a??1;const g=c.createLinearGradient(0,Y-Z*.9,0,Y+Z*.55);g.addColorStop(0,lerp(s.c,'#ffffff',.38));g.addColorStop(.45,s.c);g.addColorStop(1,lerp(s.c,'#24103c',.26));c.fillStyle=g;c.fill(path);c.restore();
  c.save();c.clip(path);const T=s.t;
  if(['fluffy','cloud','snow'].includes(T)){c.fillStyle='#ffffff66';for(const [u,a,q] of B.in){const [x,y]=at(u,a);dot(x,y,Z*(T==='snow'?.022:T==='cloud'?.06:.042)*q)}}
  if(T==='crunchy')B.in.forEach(([u,a,q],i)=>{const [x,y]=at(u,a);c.fillStyle=i%2?'#ffffffa0':'#00000022';dot(x,y,Z*.055*q)});
  if(T==='clear'||T==='jelly'){c.strokeStyle='#ffffff9c';c.lineWidth=Math.max(1,Z*.016);for(const [u,a,q] of B.in.slice(0,13)){const [x,y]=at(u,a);c.beginPath();c.arc(x,y-((t*.04*q)%.1)*Z,Z*.05*q,0,TAU);c.stroke()}}
  if(T==='glitter'||T==='pearl')for(const [u,a,q,e] of B.in){const [x,y]=at(u,a);c.fillStyle=`rgba(255,255,255,${.25+.6*Math.abs(Math.sin(t*2+e*9))})`;dot(x,y,Z*(T==='pearl'?.035:.02)*q)}
  if(T==='stretchy'||T==='butter'){c.strokeStyle='#ffffff44';c.lineWidth=Z*.06;for(let i=0;i<3;i++){c.beginPath();for(let j=0;j<=10;j++)c.lineTo(...at(.35+i*.24,Math.PI*(1.1+j*.08)));c.stroke()}}
  for(const [g,u,a,q,hue] of B.bits){const [x,y]=at(u,a);if(g[0]==='dot'){c.fillStyle=g[2]?`hsl(${hue},90%,65%)`:g[1];dot(x,y,Z*.035*q)}else api.shape(c,g[0],x,y,Z*.1*q,g[2]?`hsl(${hue},90%,65%)`:g[1])}
  c.fillStyle=`rgba(255,255,255,${s.gl?.72:.42})`;const [hx,hy]=at(.68,Math.PI*1.3);c.beginPath();c.ellipse(hx,hy,Z*.24,Z*.09,-.5,0,TAU);c.fill();c.restore();
  c.strokeStyle=lerp(s.c,'#24103c',.62);c.lineWidth=Math.max(2,Z*.035);c.stroke(path);
  // الوجه.
  const held=B.grab.size>0,fxx=ox+mx*Z*.5,fy=oy-Z*.12+my*Z*.4,wink=t%3.4<.13&&!held;
  for(const q of [-1,1]){c.fillStyle='#24103c';c.beginPath();c.ellipse(fxx+q*Z*.27,fy,Z*.085,wink?Z*.015:Z*(held?.15:.125),0,0,TAU);c.fill();if(!wink){c.fillStyle='#fff';dot(fxx+q*Z*.27-Z*.025,fy-Z*.05,Z*.034)}c.fillStyle='#ff7fa68c';c.beginPath();c.ellipse(fxx+q*Z*.46,fy+Z*.15,Z*.085,Z*.05,0,0,TAU);c.fill()}
  c.strokeStyle='#24103c';c.fillStyle='#7a2447';c.lineWidth=Z*.035;c.lineCap='round';c.beginPath();if(held)c.ellipse(fxx,fy+Z*.17,Z*.07,Z*.09,0,0,TAU);else c.arc(fxx,fy+Z*.08,Z*.11,.2,Math.PI-.2);if(held)c.fill();c.stroke()
 }

 /* الوعاء */
 function bowlArt(c,X,Y,Z,t,dt){
  fill+=(fillTo-fill)*Math.min(1,dt*5);slimeCol=slimeCol===want?want:lerp(slimeCol,want,Math.min(1,dt*6));
  const rx=Z*1.12,ry=Z*.36,l=.35+fill*.6;
  c.fillStyle='#12061f55';c.beginPath();c.ellipse(X,Y+Z*.98,Z*.95,Z*.14,0,0,TAU);c.fill();
  c.fillStyle='#d9cdf0';c.beginPath();c.ellipse(X,Y,rx,ry,0,0,TAU);c.fill();c.fillStyle='#b7a6da';c.beginPath();c.ellipse(X,Y+Z*.03,rx*.92,ry*.86,0,0,TAU);c.fill();
  if(fill>.02){
   c.save();c.beginPath();c.ellipse(X,Y+Z*.03,rx*.92,ry*.86,0,0,TAU);c.clip();c.fillStyle=lerp(slimeCol,'#24103c',.18);c.beginPath();c.ellipse(X,Y+Z*(.22-.16*fill),rx*l,ry*l,0,0,TAU);c.fill();c.fillStyle=slimeCol;c.beginPath();c.ellipse(X,Y+Z*(.18-.16*fill),rx*l*.97,ry*l*.92,0,0,TAU);c.fill();
   // قبل الخلط: كل لون بقعة بروحها. مع التحريك تختفي وتصير لون واحد.
   const k=1-spun;if(R.d&&k>0)[...R.d].forEach((d,i)=>{const a=stirA*1.3+i*TAU/R.d.length;c.globalAlpha=k*.95;c.fillStyle=DROPS.find(x=>x.id===d).c;c.beginPath();c.ellipse(X+Math.cos(a)*rx*.42,Y+Z*.05+Math.sin(a)*ry*.42,rx*.27,ry*.3,0,0,TAU);c.fill()});c.globalAlpha=1;
   c.strokeStyle='#ffffff70';c.lineWidth=Z*.035;c.lineCap='round';for(let i=0;i<3;i++){const a=stirA+i*2.1;c.beginPath();c.ellipse(X,Y+Z*.05,rx*(.24+i*.2),ry*(.24+i*.2),0,a,a+1.5+spun);c.stroke()}
   R.g.forEach((id,k)=>{for(let i=0;i<7;i++){const a=stirA*(1.1-k*.2)+i*.9+k*.4,q=.3+((i*37+k*13)%10)/17;bitOne(c,id,X+Math.cos(a)*rx*q,Y+Z*.05+Math.sin(a)*ry*q,Z*.085,i)}});c.restore()
  }
  if(ph==='stir'){ // الملعقة تتبع الإصبع، والحلقة الخضرا تقول كم باقي.
   const a=touch?Math.atan2((touch.y-Y)/.36,touch.x-X):stirA*1.2,q=touch?Math.min(.72,Math.hypot(touch.x-X,(touch.y-Y)/.36)/rx):.5,sx=X+Math.cos(a)*rx*q,sy=Y+Math.sin(a)*ry*q;c.strokeStyle='#33174e';c.lineWidth=Z*.17;c.lineCap='round';c.beginPath();c.moveTo(sx,sy);c.lineTo(sx+Z*.42,sy-Z*1.02);c.stroke();c.strokeStyle='#ffb35c';c.lineWidth=Z*.1;c.stroke()
  }
  c.fillStyle='#fff';c.beginPath();c.moveTo(X-rx,Y);c.bezierCurveTo(X-rx*.95,Y+Z*.75,X-Z*.55,Y+Z,X,Y+Z);c.bezierCurveTo(X+Z*.55,Y+Z,X+rx*.95,Y+Z*.75,X+rx,Y);c.ellipse(X,Y,rx,ry,0,0,Math.PI);c.closePath();c.fill();c.strokeStyle='#33174e';c.lineWidth=Z*.04;c.stroke();c.beginPath();c.ellipse(X,Y,rx,ry,0,Math.PI,TAU);c.stroke();
  c.fillStyle='#ff8cc6';c.beginPath();c.ellipse(X,Y+Z*.02,rx,ry,0,.28,Math.PI-.28);c.bezierCurveTo(X-Z*.5,Y+Z*.66,X+Z*.5,Y+Z*.66,X+rx*.96,Y+ry*.3);c.fill();
  for(const q of [-1,1]){c.fillStyle='#33174e';c.beginPath();c.ellipse(X+q*Z*.22,Y+Z*.68,Z*.05,Z*.08,0,0,TAU);c.fill()}c.strokeStyle='#33174e';c.lineWidth=Z*.035;c.beginPath();c.arc(X,Y+Z*.74,Z*.09,.2,Math.PI-.2);c.stroke();
  if(ph==='stir'){c.lineWidth=Z*.11;c.lineCap='round';c.strokeStyle='#1f0a3699';c.beginPath();c.ellipse(X,Y+Z*.3,Z*1.42,Z*1.06,0,0,TAU);c.stroke();c.strokeStyle='#5ef0bf';c.beginPath();c.ellipse(X,Y+Z*.3,Z*1.42,Z*1.06,0,-Math.PI/2,-Math.PI/2+TAU*Math.max(.001,spun));c.stroke()}
 }
 function bitOne(c,id,x,y,r,i){const it=api.item(id);if(it.shape==='dot'){c.fillStyle=it.rb?`hsl(${i*51},90%,60%)`:it.c;c.beginPath();c.arc(x,y,r*.45,0,TAU);c.fill()}else api.shape(c,it.shape,x,y,r,it.c)}
 let geo={X:0,Y:0,Z:1};
 function frame(ms){
  raf=requestAnimationFrame(frame);if(document.hidden||room!=='mix'||!view){last=ms;return}
  const dt=Math.min(.05,(ms-(last||ms))/1000);last=ms;tm+=dt;idle+=dt;let [c,w,h]=view;const cv=c.canvas;if(cv.clientWidth!==w||cv.clientHeight!==h){view=fit(cv);[c,w,h]=view}
  c.clearRect(0,0,w,h);
  if(ph==='done'&&made){
   body2??=soft(made);const Z=Math.min(w*.37,h*.45);geo={X:w/2,Y:h*.57,Z};if(pop>0){pop=Math.max(0,pop-dt*1.8);if(pop===0)poke(body2,0,-.6,5)}
   wobble(body2,dt);const g=c.createRadialGradient(w/2,h*.5,0,w/2,h*.5,Z*2);g.addColorStop(0,'#ffffff40');g.addColorStop(1,'#ffffff00');c.fillStyle=g;c.fillRect(0,0,w,h);
   if(!api.reduce&&!old){c.save();c.translate(w/2,h*.5);c.rotate(tm*.25);c.fillStyle='#ffffff17';for(let i=0;i<10;i++){c.rotate(TAU/10);c.beginPath();c.moveTo(0,0);c.lineTo(-Z*.28,-Z*2.6);c.lineTo(Z*.28,-Z*2.6);c.fill()}c.restore()}
   const e=1-pop;slimeArt(c,body2,geo.X,geo.Y,Z*Math.max(.05,e<1?1.15*Math.sin(e*Math.PI*.62):1),tm)
  }else if(R){
   const Z=Math.min(w*(ph==='stir'?.31:.36),h*(ph==='stir'?.36:.42));geo={X:w/2,Y:h*(ph==='stir'?.38:.38),Z};if(ph!=='stir')stirA+=dt*.5;bowlArt(c,geo.X,geo.Y,Z,tm,dt)
  }
  for(const q of fx){q.t+=dt;if(q.k==='drop'){q.vy+=dt*5;q.y+=q.vy*dt;if(q.y>.02)q.t=9}else{q.vy+=dt*3.4;q.x+=q.vx*dt;q.y+=q.vy*dt}
   if(q.t>1.6||q.y<-1.3&&q.k==='drop')continue;c.globalAlpha=q.k==='star'?clamp(1.6-q.t,0,1):1;if(q.k==='star')api.shape(c,'star',geo.X+q.x*geo.Z,geo.Y+q.y*geo.Z,q.r*geo.Z*2,q.c);else{c.fillStyle=q.c;c.beginPath();c.ellipse(geo.X+q.x*geo.Z,geo.Y+q.y*geo.Z,q.r*geo.Z,q.r*geo.Z*1.6,0,0,TAU);c.fill()}}
  c.globalAlpha=1;if(fx.length)fx=fx.filter(q=>q.t<1.6);
  // أول مرات اليد تبين بسرعة، وبعدها بس إذا وقف الطفل محتار.
  if(!$('.fHand')&&!busy&&idle>(f().w<3?1.1:6)&&ph!=='stir'&&!$('.fAsk')){const t=ph==='done'?(idle>(f().w<3?4:9)?$('[data-sell]')||$('[data-again]'):null):$('.fTray .hint')||(ph==='kind'?$('[data-kind]:not(.lock)'):$('.fGo'));if(t)hand(t)}
 }
 function pt(e){const r=view[0].canvas.getBoundingClientRect();return{x:e.clientX-r.left,y:e.clientY-r.top}}
 function stirBy(d){if(ph!=='stir'||busy)return;const was=spun;spun=Math.min(1,spun+d);stirA+=d*22;if(Math.floor(spun*14)>Math.floor(was*14))api.tone(260+spun*420);if(spun>=1){busy=1;later(260,()=>{busy=0;finish()})}}
 function stageEvents(cv){
  cv.addEventListener('pointerdown',e=>{idle=0;try{cv.setPointerCapture(e.pointerId)}catch{}const p=pt(e);if(ph==='stir'){touch=p;$('.fStir')?.remove();stirBy(.03)}else if(ph==='done'&&body2){hand(null);const x=(p.x-geo.X)/geo.Z,y=(p.y-geo.Y)/geo.Z;if(Math.hypot(x,y)>1.7)return;api.sound('squish');poke(body2,x,y,3.2);body2.grab.set(e.pointerId,{sx:x,sy:y,x,y,w:body2.p.map((_,i)=>{const [a,b]=rest(i);return Math.exp(-((a-x)**2+(b-y)**2)/.42)})})}});
  cv.addEventListener('pointermove',e=>{const p=pt(e);if(ph==='stir'&&touch){stirBy(Math.min(.05,Math.hypot(p.x-touch.x,p.y-touch.y)/(geo.Z*17)));touch=p;idle=0}else{const g=body2?.grab.get(e.pointerId);if(g){g.x=(p.x-geo.X)/geo.Z;g.y=(p.y-geo.Y)/geo.Z;idle=0}}});
  const up=e=>{if(ph==='stir')touch=null;const g=body2?.grab.get(e.pointerId);if(g){body2.grab.delete(e.pointerId);if(Math.hypot(g.x-g.sx,g.y-g.sy)>.35)api.sound('boing')}};
  for(const k of ['pointerup','pointercancel','lostpointercapture'])cv.addEventListener(k,up)
 }

 /* الغرف */
 function show(k){
  room=k;hand(null);view=null;el.querySelectorAll('[data-room]').forEach(b=>b.setAttribute('aria-selected',b.dataset.room===k));coins();
  if(k==='mix'){
   body.innerHTML='<div class="fMix" style="flex:1;display:flex;flex-direction:column;min-height:0"><div class="fLine"></div><div class="fStage"><canvas aria-label="وعاء السلايم"></canvas><button class="fRound fSay" data-say aria-label="اسمع الشرح">🔊</button><button class="fRound fWipe" data-wipe aria-label="ابدأ من جديد">🧹</button><div class="fDots"></div></div><div class="fTray"></div></div>';
   view=fit($('.fStage canvas'));stageEvents($('.fStage canvas'));crowd();if(!R)reset();else{line();tray()}
  }else if(k==='mach')machines();else book();
  badge()
 }
 function badge(){const now=Date.now(),n=f().m.some(m=>stock(f(),m,now)>=Math.min(HOLD[m.l],Math.max(1,left(f())))&&stock(f(),m,now)>0),b=$('[data-room=mach]');b.querySelector('i')?.remove();if(n&&room!=='mach')b.append(document.createElement('i'))}
 let placing=null,tally='';
 function machines(){
  const now=Date.now(),F=f();
  body.innerHTML=`<div class="fRoom"><div class="fLots">${LOTS.map((p,i)=>{const m=F.m[i],n=stock(F,m,now),next=i===F.m.length;return`<div class="fLot${m?'':' shut'}"><button data-lot="${i}" aria-label="${!m?'مكينة مقفلة':m.s?'اجمع الذهب':'حط سلايم'}"><canvas data-mach="${i}"></canvas></button><div class="fLotB">${!m?`<button class="go" data-lot="${i}" ${next?'':'disabled'}>🔒 ${gold(p)}</button>`:placing?`<button class="go" data-lot="${i}">👇</button>`:!m.s?`<button class="go" data-lot="${i}">➕</button>`:`<button class="go" data-lot="${i}" ${n?'':'disabled'}>${gold('+'+n)}</button>`}</div>${m?.s&&!placing?`${m.l<2?`<button class="fUp" data-up="${i}" aria-label="كبّر المكينة">⬆️${gold(UPS[m.l])}</button>`:''}<button class="fSwap" data-swap="${i}" aria-label="غيّر السلايم">🔄</button>`:''}</div>`}).join('')}</div></div>`;
  const cvs=[...body.querySelectorAll('[data-mach]')].map(cv=>[...fit(cv),+cv.dataset.mach]);let prev=0;const run=ms=>{if(dead||room!=='mach'||!body.contains(cvs[0][0].canvas))return;requestAnimationFrame(run);if(ms-prev<33)return;prev=ms;for(const [c,w,h,i] of cvs)machArt(c,w,h,F.m[i],api.reduce?0:ms/1000)};run(100);
  if(placing)say('f-mach',true);else if(F.m.some(m=>stock(F,m,now)))say('f-jars')
 }
 function machArt(c,w,h,m,t){
  c.clearRect(0,0,w,h);const F=f(),now=Date.now(),z=Math.min(w/150,h/176),n=stock(F,m,now),nap=m?.s&&!left(F),run=m?.s&&n<HOLD[m.l]&&!nap;c.save();c.translate(w/2,h*.6);c.scale(z,z);const box=(x,y,a,b,r,col)=>{c.fillStyle=col;c.beginPath();c.roundRect?.(x,y,a,b,r);c.fill()},line=()=>{c.strokeStyle='#24103c';c.lineWidth=3.500;c.stroke()};
  const top=['#ff8cc6','#8fe3ff','#ffd23f'][m?.l||0],j=run?Math.sin(t*22)*.8:0;
  box(-66,48,132,16,8,'#24103c');box(-63,51,126,10,5,'#8a78b5');for(let i=0;i<7;i++){c.fillStyle='#5d4a86';c.beginPath();c.arc(-54+i*18,56,4,0,TAU);c.fill()}
  c.translate(j,0);c.beginPath();c.moveTo(-34,-66);c.lineTo(34,-66);c.lineTo(20,-42);c.lineTo(-20,-42);c.closePath();c.fillStyle='#e9e3f5';c.fill();line();
  box(-48,-42,96,76,20,top);line();box(-34,-30,68,46,14,'#2a1548');
  if(m?.s){c.save();c.beginPath();c.roundRect?.(-34,-30,68,46,14);c.clip();c.translate(-36,-38);api.draw(c,72,58,m.s,t,true);c.restore()}else if(m){c.fillStyle='#ffd23f';c.font='800 40px sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText('+',0,-6+Math.sin(t*4)*3)}
  if(m?.s){const k=run?1-nextIn(m,now)/[6e5,48e4,36e4][m.l]:1;c.fillStyle='#24103c';c.beginPath();c.roundRect?.(-28,5,56,8,4);c.fill();c.fillStyle='#5ef0bf';c.beginPath();c.roundRect?.(-28,5,56*k,8,4);c.fill()}
  c.save();c.translate(50,-32);c.rotate(run?t*2:0);c.fillStyle='#c9bce6';for(let i=0;i<8;i++){c.rotate(TAU/8);c.fillRect(-3,-17,6,8)}c.beginPath();c.arc(0,0,12,0,TAU);c.fill();c.fillStyle='#5d4a86';c.beginPath();c.arc(0,0,5,0,TAU);c.fill();c.restore();c.translate(-j,0);
  for(let i=0;i<Math.min(6,n);i++){const x=-52+i*20.500;box(x-8,31,17,20,5,'#ffffffd9');box(x-6,38,13,11,4,m.s.c);box(x-8,28,17,5,2,'#ffd23f')}
  if(n>6||nap){c.font='800 20px sans-serif';c.textAlign='center';c.fillStyle='#fff';c.fillText(nap?'😴':'×'+n,nap?-48:52,nap?-52:26)}
  c.restore()
 }
 const mine=()=>api.slimes().slice(0,24);
 function book(){
  const F=f(),list=mine(),sec=api.secrets();
  body.innerHTML=`<div class="fRoom"><h3>🫙 سلايماتي ${api.slimes().length||''}</h3><div class="fShelf">${list.map((s,i)=>`<button data-mine="${i}" aria-label="العب بـ${s.n.replace(/["<>&]/g,'')}"><canvas></canvas></button>`).join('')||`<button data-room="mix" style="font-size:34px">🥣</button>`}</div>
  <h3>🏅 الأنواع</h3><div class="fShelf">${KINDS.map((k,i)=>`<button data-try="${k.id}" class="${F.k&1<<i?'got':''}"><canvas></canvas><em>${k.pic}${F.k&1<<i?'✅':open().kinds.includes(k.id)?'':'🔒'}</em>${api.name(k.id)}</button>`).join('')}</div>
  <h3>🤫 السرية</h3><div class="fShelf">${sec.map(s=>`<button data-secret="${s.t}" class="${s.got?'got':'dim'}"><canvas></canvas><em>${kindOf(s.t).pic}${[...s.d].map(x=>`<i style="width:14px;height:14px;border-radius:50%;background:${DROPS.find(d=>d.id===x).c};border:1.5px solid #fff"></i>`).join('')}<canvas class="b" style="width:22px;height:22px;filter:none;opacity:1"></canvas></em></button>`).join('')}</div></div>`;
  const all=[...list,...KINDS.map(k=>api.sample(k.id)),...sec.map(s=>s.paint)];body.querySelectorAll('.fShelf canvas:not(.b)').forEach((cv,i)=>{const [c,w,h]=fit(cv);api.draw(c,w,h,all[i],0,true)});
  body.querySelectorAll('canvas.b').forEach((cv,i)=>{const [c,w,h]=fit(cv);bitArt(c,sec[i].g,w/2,h/2,w*.45)})
 }
 function pick(i){
  const list=mine();if(!list.length){placing=null;return show('mix')}
  const d=document.createElement('div');d.className='fAsk';d.innerHTML=`<div style="max-height:80%;overflow:auto"><div class="fShelf" style="width:100%">${list.map((_,j)=>`<button data-p="${j}"><canvas style="width:100%;height:54px"></canvas></button>`).join('')}</div><div class="two"><button class="no" data-no aria-label="سكّر">${NO}</button></div></div>`;el.append(d);d.querySelectorAll('canvas').forEach((cv,j)=>{const [c,w,h]=fit(cv);api.draw(c,w,h,list[j],0,true)});
  d.onclick=e=>{const b=e.target.closest('[data-p]');if(b){put(i,list[+b.dataset.p]);d.remove()}else if(e.target===d||e.target.closest('[data-no]'))d.remove()}
 }
 function put(i,s){const m=f().m[i],n=collect(f(),m,Date.now());if(n)api.earn(n);m.s=JSON.parse(JSON.stringify({c:s.c,t:s.t,g:s.g||[],gl:s.gl,a:s.a,w:s.w,seed:s.seed}));m.at=Date.now();placing=null;api.save();api.sound('win');coins();if(room==='mach')machines()}
 function lot(i){
  const F=f(),m=F.m[i];
  if(!m){if(i!==F.m.length)return;return ask((c,w,h)=>machArt(c,w,h,{l:0},0),LOTS[i],()=>{F.m.push({l:0,s:null,at:Date.now()});machines()})}
  if(placing)return put(i,placing);if(!m.s)return pick(i);
  const n=collect(F,m,Date.now());if(!n)return api.sound('squish');
  api.earn(n);api.save();api.sound('win');rain(n,body.querySelector(`[data-mach="${i}"]`));big('+'+n);machines()
 }
 el.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b||b.closest('.fAsk')||busy)return;const d=b.dataset;idle=0;
  if(b.classList.contains('fBack'))return api.back();
  if(d.room){if(d.room==='mix'&&room==='mix')return;placing=null;return show(d.room)}
  if('say'in d)return say({kind:'f-kind',color:'f-color',bits:'f-bits',stir:'f-stir',done:'f-play'}[ph],true);
  if('wipe'in d){api.sound('mix');return reset()}
  if(d.guest){if(ph==='done')return guests()[+d.guest]?.vip?0:sell(+d.guest);sel=+d.guest;line();return tray()}
  if(d.kind){const k=kindOf(d.kind);if(b.classList.contains('lock'))return ask((c,w,h)=>api.draw(c,w,h,api.sample(k.id),0,true),k.p,()=>{f().u.push(k.id);tray()});if(ph!=='kind')return;R.t=k.id;fillTo=.55;want=colorNow();slimeCol=want;pour(want);ph='wait';hand(null);return later(520,()=>step('color','f-color'))}
  if(d.drop){if(ph!=='color'||R.d.length>2)return;R.d+=d.drop;fillTo=Math.min(1,fillTo+.15);want=colorNow();pour(DROPS.find(x=>x.id===d.drop).c,11);hand(null);if(R.d.length>2){ph='wait';return later(620,()=>step('bits','f-bits'))}return hintColor()}
  if('house'in d){R.house=!R.house;api.sound('plop');return tray()}
  if(d.bit){if(b.classList.contains('lock')){const x=BITS.find(q=>q.id===d.bit);return ask((c,w,h)=>bitArt(c,x.id,w/2,h/2,h*.36),x.p,()=>{f().b.push(x.id);tray()})}const i=R.g.indexOf(d.bit);if(i>=0)R.g.splice(i,1);else{if(R.g.length>1)R.g.shift();R.g.push(d.bit)}fillTo=Math.min(1,fillTo+.05);api.sound('plop');return tray()}
  if('next'in d)return next();
  if(d.sell)return sell(+d.sell);
  if('again'in d)return reset();
  if('tomach'in d){const F=f(),i=F.m.findIndex(m=>!m.s);if(i>=0){put(i,made);R=null;return show('mach')}placing=made;R=null;return show('mach')}
  if(d.up){const i=+d.up,m=f().m[i];return ask((c,w,h)=>machArt(c,w,h,{...m,l:m.l+1},0),UPS[m.l],()=>{const n=collect(f(),m,Date.now());if(n)api.earn(n);m.l++;m.at=Date.now();machines()})}
  if(d.swap)return pick(+d.swap);if(d.lot)return lot(+d.lot);
  if(d.mine){made=mine()[+d.mine];old=true;R={t:made.t,d:'',g:[],house:false};ph='done';pop=0;body2=null;return show('mix')}
  if(d.try||d.secret){R=null;show('mix');const t=$(`[data-kind="${d.try||d.secret}"]`);if(t)hand(t)}
 });
 const beat=setInterval(()=>{if(dead||document.hidden)return;if(room==='mix'){if(!busy&&ph!=='done'&&crowd()){line();api.saveHere();if(['color','bits','kind'].includes(ph)&&!$('.fAsk'))hintAgain()}}else if(room==='mach'&&!$('.fAsk')&&!placing){const now=Date.now(),s=f().m.map(m=>stock(f(),m,now)).join();if(s!==tally){tally=s;machines()}}badge()},1000);
 function hintAgain(){if(ph==='color')hintColor()}
 f().k|=KINDS.reduce((a,k,i)=>a|(api.slimes().some(s=>s.t===k.id)?1<<i:0),0);
 show(start);raf=requestAnimationFrame(frame);
 return{close(){dead=true;cancelAnimationFrame(raf);clearInterval(beat);timers.forEach(clearTimeout);el.remove()},
  test:{get ph(){return ph},get R(){return R},get made(){return made},get room(){return room},get spun(){return spun},guests,body:()=>body2,stir:stirBy,get geo(){return geo}}}
}
