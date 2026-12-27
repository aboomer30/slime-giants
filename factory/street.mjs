// «شارع الربع»: محلات الأصدقاء المضافين. يزور المحل، يشوف سلايماتهم وأكبر سلايم عندهم، ويحط قلب.
// كل اللي ينعرض أرقام وأسماء رسم معروفة (rules.mjs seeCard)، وما فيه كتابة بين اللاعبين.
import {seeCard,STAR,weekOf} from './rules.mjs';
import {placeArt,stallArt,tubArt} from './stall.mjs';
import {growFit,WIDE,HALF} from './grow.mjs';
import {SPROUT} from './farmart.mjs';
const TAU=Math.PI*2,INK='#33174e',clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),esc=t=>String(t).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt()+';');
export const streetCss=`
.fac .mStreet{position:absolute;z-index:3;top:6px;left:6px;width:52px;height:52px;border-radius:50%;background:#5ef0bf;font-size:28px;display:grid;place-items:center;box-shadow:0 4px 0 #1f9f76}.fac .mStreet u{position:absolute;top:-4px;right:-6px;text-decoration:none;background:#ff4a8c;color:#fff;border:2px solid #fff;border-radius:99px;font-size:13px;font-weight:900;padding:0 6px;direction:ltr}.fac .mCar{top:66px;background:#ffd23f;box-shadow:0 4px 0 #c08a12}.fac .mDoor{left:auto;right:8px;top:62px;background:#fff;box-shadow:0 4px 0 #b9a7d8}.fac .mDoor .ic{width:34px;height:30px}
.fac .sTown{flex:1;min-height:0;overflow-y:auto;display:grid;gap:11px;grid-template-columns:repeat(2,minmax(0,1fr));align-content:start;padding:10px 12px calc(16px + env(safe-area-inset-bottom));width:100%;max-width:980px;margin:auto}
.fac .sCard{position:relative;border-radius:24px;overflow:hidden;border:4px solid #ffffff30;background:#33174e;color:#fff;padding:0;display:block}.fac .sCard canvas{display:block;width:100%;height:clamp(150px,25dvh,250px)}.fac .sCard.me{border-color:#ffd23f}
.fac .sCard div{display:flex;align-items:center;justify-content:space-between;gap:6px;padding:6px 10px;font-weight:900;font-size:17px}.fac .sCard span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.fac .sCard em{font-style:normal;direction:ltr;flex:none}.fac .sCard i{position:absolute;top:8px;left:8px;width:16px;height:16px;border-radius:50%;background:#4cd964;border:3px solid #fff}
.fac .sCup{grid-column:1/-1;border-radius:18px;background:#1f0a36b0;padding:4px 14px!important;justify-content:center!important;gap:12px!important}.fac .sCup b{font-size:30px;line-height:1.2}.fac .sCup span{display:flex;align-items:center;gap:5px}.fac .sCup i{width:15px;height:15px;border-radius:50%;background:#ffd23f}.fac .sCup .off{background:#ffffff2b}.fac .sTown>.sCup{display:flex;align-items:center;color:#fff}.fac .sMed{position:absolute;top:2px;right:4px;font-size:42px;line-height:1.1;filter:drop-shadow(0 2px 2px #0006)}.fac .sStar{position:absolute;left:50%;bottom:44px;transform:translateX(-50%);font-size:13px;letter-spacing:-1px;background:#1f0a36c9;border-radius:99px;padding:1px 9px;white-space:nowrap}
.fac .sCard .sStar i{position:static;display:inline-block;width:auto;height:auto;border:0;border-radius:99px;background:#ffd23f;color:#33174e;font-style:normal;font-size:14px;letter-spacing:0;line-height:19px;padding:0 7px}
.fac .sNone{flex:1;display:grid;place-items:center;align-content:center;gap:18px;padding:20px;text-align:center}.fac .sNone b{font-size:clamp(76px,22vw,130px);line-height:1}.fac .sNone button{min-width:190px;height:84px;border-radius:26px;background:#5ef0bf;font-size:42px;box-shadow:0 7px 0 #1f9f76}
.fac .sName{position:absolute;top:8px;left:50%;transform:translateX(-50%);z-index:2;background:#33174ee0;color:#fff;border-radius:99px;font-weight:900;font-size:19px;padding:5px 18px;display:flex;gap:10px;max-width:62%;white-space:nowrap}.fac .sName span{overflow:hidden;text-overflow:ellipsis}.fac .sName em{font-style:normal;direction:ltr;color:#ff9ecb}
@media(max-height:480px){.fac .sNone{grid-auto-flow:column;justify-content:center;padding:8px}.fac .sNone b{font-size:76px}}
.fac .mBar .sLove{flex:1.7 1 0;max-width:210px;background:#ff4a8c}.fac .mBar .sLove i{font-size:44px}.fac .mBar .sFarm{background:#2f9a6a}.fac .mBar .sFarm svg{width:52px;height:46px}.fac .mBar .sLove.done{background:#5f3a96}
@media(min-width:700px){.fac .sTown{grid-template-columns:repeat(3,minmax(0,1fr))}.fac .sCard div{font-size:21px}.fac .mStreet{width:66px;height:66px;font-size:36px}.fac .mCar{top:82px}.fac .mDoor{top:64px}.fac .mDoor .ic{width:44px;height:38px}.fac .sName{font-size:25px}}
@media(max-height:480px){.fac .sTown{grid-template-columns:repeat(4,minmax(0,1fr))}.fac .mBar .sLove{flex:1.5 1 0}.fac .mBar .sLove i{font-size:32px}.fac .mStreet{width:46px;height:46px;font-size:24px}.fac .mCar{top:6px;left:60px}.fac .mDoor{top:6px;right:66px}.fac .mDoor .ic{width:30px;height:26px}}`;
export function openStreet(K){
 const {el,body,api}=K,$=q=>el.querySelector(q),font=()=>getComputedStyle(el).fontFamily;
 let list=[],at=-1,past=[],raf=0,cv=null,c,w,h,last=0,tm=0,dead=false,turn=0,back=null,fx=[],wob=0,poke=-1,G=null;
 const layer=(W,H,paint)=>{const d=Math.min(2,devicePixelRatio||1),x=document.createElement('canvas');x.width=Math.round(W*d);x.height=Math.round(H*d);const k=x.getContext('2d');k.setTransform(d,0,0,d,0,0);paint(k);return x};
 const paint=(k,s,x,y,Z,o)=>api.paint(k,s,x,y,Z,tm,o);
 // من بعيد: المحل وصاحبه، وأكبر سلايم جنبه.
 function front(k,W,H,o,who){
  const s=o.shop;placeArt(k,W,H,s.pl,H*.44);const Z=Math.min(W*(s.b?.56:.7),H*.78,growFit(W*(s.b?1.1:1.02),H*.94,s.l),s.k&&s.b?W*.355/HALF[s.l]:1e9),X=s.k?s.b?W*.36:W*.5:W*.3,y=H*.95;
  if(s.k)stallArt(k,X,y,Z,s.st,font(),(c,x,yy,z)=>who(c,x,yy,z*.78),s.l);else who(k,X,y,H*.5);
  if(s.b){const q=Math.min(W*.2,H*.27);api.paint(k,s.b,W*.79,y-q*.62,q,0)}
 }
 async function open(player=''){
  const deep=player.endsWith('+');if(deep)player=player.slice(0,-1);past=[];stop();const my=++turn;at=-1;body.innerHTML='<div class="sNone"><b>👫</b></div>';let x=null,bad=false;
  try{x=await api.friends()}catch{bad=true}if(dead||my!==turn||!body.querySelector('.sNone'))return;
  list=(x||[]).map(f=>({...f,shop:seeCard(f.home?.shop)})).filter(f=>f.shop);
  if(player){const i=list.findIndex(f=>f.player===player);if(i>=0){if(deep)past=[-1];return visit(i)}}
  if(!list.length){body.innerHTML=`<div class="sNone"><b>${bad?'📶':'👫'}</b>${bad?'<button data-street aria-label="جرّب مرة ثانية">🔁</button>':'<button data-addpal aria-label="ضيف ربعك">➕</button>'}<button class="mBack" data-room="mine" aria-label="محلي">${K.KIO}</button></div>`;if(!bad)api.say('v-nopal');return}
  // كأس الأسبوع: منو باع لزباين أكثر من يوم الأحد. الثلاث الأوائل لهم ميداليات، وكل واحد تحته كم زبون.
  const day=K.day(),week=weekOf(day),sold=s=>s?.w===week?s.n:0,all=[{me:1,shop:K.mine(),loves:api.loves()},...list.map((f,i)=>({...f,i}))].map(o=>({...o,n:sold(o.shop)})).sort((a,b)=>b.n-a.n||(a.me?-1:b.me?1:0)),left=(week+1)*7-4-day,top=all.filter(o=>o.n).length;
  body.innerHTML=`<div class="sTown"><div class="sCup" aria-label="كأس الأسبوع"><b>🏆</b><span>⏳ ${Array.from({length:7},(_,i)=>`<i class="${i<left?'':'off'}"></i>`).join('')}</span></div>${all.map((o,j)=>`<button class="sCard${o.me?' me':''}" ${o.me?'data-room="mine" aria-label="محلي"':`data-visit="${o.i}" aria-label="محل ${esc(o.nick)}"`}><canvas></canvas>${o.online?'<i></i>':''}${o.n&&j<3&&top>1?`<b class="sMed">${['🥇','🥈','🥉'][j]}</b>`:''}${STAR[o.shop?.st]||o.shop?.l>1?`<b class="sStar">${'⭐'.repeat(STAR[o.shop.st]||0)}${o.shop.l>1?` <i>${o.shop.l}</i>`:''}</b>`:''}<div><span>${o.me?K.KIO:esc(o.nick)}</span><em>${o.n?`🏃 ${o.n} `:''}❤️ ${o.loves}</em></div></button>`).join('')}</div>`;
  body.querySelectorAll('.sCard canvas').forEach((v,j)=>{const [k,W,H]=K.fit(v),o=all[j],i=!o.me;if(!o.shop){placeArt(k,W,H,'park',H*.44);return api.me(k,W/2,H*.95,H*.6)}front(k,W,H,o,i?(c,x,y,z)=>api.mate(c,x,y,z,o):(c,x,y,z)=>api.me(c,x,y,z))});api.say(top>1&&turn%2?'v-cup':'v-street')
 }
 function visit(i){
  stop();at=i;const o=list[i],s=o.shop;body.innerHTML=`<div class="mWrap"><div class="mStage"><canvas aria-label="محل ${esc(o.nick)}"></canvas><div class="sName"><span>${esc(o.nick)}</span><em>❤️ ${o.loves}</em></div></div><div class="mBar"><button class="sLove${o.loved?' done':' hint'}" data-love aria-label="حط قلب"><i>${o.loved?'💖':'❤️'}</i></button>${s.fm?`<button class="sFarm${o.watered?'':' hint'}" data-palfarm aria-label="مزرعتهم">${SPROUT}</button>`:''}<button data-party="" aria-label="العبوا مع بعض"><i>👫</i></button>${list.length>1?'<button data-next aria-label="المحل اللي بعده"><i>➡️</i></button>':''}<button data-street aria-label="كل المحلات"><i>🏘️</i></button></div></div>`;
  cv=$('.mStage canvas');[c,w,h]=K.fit(cv);back=null;fx=[];last=0;wob=1;cv.onpointerdown=touch;raf=requestAnimationFrame(frame);api.say(o.loved?'v-visit2':'v-visit')
 }
 // المحل كامل من السطح لين الأرض، والأكشاك الزيادة بنفس مستواه جنبه: كلها داخل الشاشة، وما تغطي السلايم الكبير.
 function geo(){
  const wide=w>h*1.15,CT=h*(wide?.72:.76),tw=Math.min(w*(wide?.12:.205),(h-CT)*.95),s=list[at].shop,l=s.l||1,n=s.k?Math.min(3,s.k-1):0,y=CT-h*.02,q=WIDE[l],HZ=h*.42;
  let X=w*(s.b?wide?.3:.31:.5),Z=Math.min(w*(wide?.34:s.b?.52:.62),CT*(wide?.86:.56),growFit(w*(wide?.62:s.b?1.02:.98),CT*(wide?.96:.8),l)),big=s.b&&{x:w*(wide?.7:.775),Z:Math.min(w*.17,CT*(wide?.36:.24))},ks=[];
  if(s.k&&s.b)Z=Math.min(Z,X*.98/HALF[l]);
  if(n&&s.b&&wide){X=w*.27;Z=Math.min(Z,w*.265/HALF[l]);big={x:w*.645,Z:Math.min(w*.12,CT*.36)};const e=w*.047;ks=[[.85,y],[.95,y],[.9,HZ+h*.05]].map(([x,Y])=>({x:w*x,y:Y,W:e/q}))}
  else if(n&&s.b){const e=n>2?.06:.088,Y=Math.max(HZ+h*.03,CT-big.Z*2.45);ks=(n>2?[.935,.812,.689]:[.9,.715]).map(x=>({x:w*x,y:Y,W:w*e/q}))}
  else if(n&&wide){Z=Math.min(Z,w*.27/HALF[l]);const side=w/2-HALF[l]*Z,e=Math.min(h*.2,side*(n>1?.23:.44));ks=[[w/2+HALF[l]*Z+side/2],[side*.73],[side*.25]].map(([x])=>({x,y,W:e/q}))}
  else if(n){Z=Math.min(Z,w*.326/q);ks=[[.913,0],[.087,0],[.087,-.17]].map(([x,o])=>({x:w*x,y:y+h*o,W:w*.08/q}))}
  return{wide,CT,tw,X,y,Z,ks:ks.slice(0,n),big,tubs:[0,1,2,3].map(i=>({x:w/2+(i-1.5)*tw*1.14,y:CT+(h-CT)*.52+tw*.36}))}
 }
 const at2=e=>{const r=cv.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]};
 // لمسة على السلايم: يهتز.
 function touch(e){const [x,y]=at2(e),s=list[at].shop,i=G?.tubs.findIndex((t,i)=>s.t[i]&&Math.abs(x-t.x)<G.tw/2&&y>t.y-G.tw&&y<t.y+8);if(i>=0){poke=i;wob=1;return api.sound('squish')}if(G?.big&&Math.abs(x-G.big.x)<G.big.Z&&y<G.CT&&y>G.CT-G.big.Z*2.4){poke=9;wob=1;api.sound('boing')}}
 function frame(ms){
  if(dead||!cv||!body.contains(cv)){raf=0;return}raf=requestAnimationFrame(frame);if(document.hidden){last=ms;return}const dt=Math.min(.05,(ms-(last||ms))/1000);last=ms;tm+=dt;wob=Math.max(0,wob-dt*1.4);
  if(cv.clientWidth!==w||cv.clientHeight!==h){[c,w,h]=K.fit(cv);back=null}const o=list[at],s=o.shop;
  if(!back){G=geo();const L=Math.max(2,Math.min(w,h)*.006);back=layer(w,h,k=>{placeArt(k,w,h,s.pl,h*.42);if(s.k){cv.dataset.shop=JSON.stringify([s.l||1,G.X,G.y,G.Z,...G.ks.map(q=>[q.x,q.y,q.W])]);stallArt(k,G.X,G.y,G.Z,s.st,font(),(c,x,y,z)=>api.mate(c,x,y,z*.8,o),s.l);for(const q of [...G.ks].reverse())stallArt(k,q.x,q.y,q.W,s.st,font(),undefined,s.l,true)}else api.mate(k,G.X,G.y,G.Z*.7,o);
    if(G.big){const {x,Z}=G.big;k.fillStyle='#ffd23f';k.strokeStyle=INK;k.lineWidth=L;k.beginPath();k.ellipse(x,G.CT-h*.02,Z*1.15,Z*.24,0,0,TAU);k.fill();k.stroke()}
    k.fillStyle='#e2965f';k.fillRect(0,G.CT,w,h-G.CT);k.fillStyle='#ffffff38';k.fillRect(0,G.CT,w,(h-G.CT)*.07);k.strokeStyle=INK;k.lineWidth=L;k.beginPath();k.moveTo(0,G.CT);k.lineTo(w,G.CT);k.stroke()})}
  c.clearRect(0,0,w,h);c.drawImage(back,0,0,w,h);const jig=i=>poke===i?Math.sin(wob*22)*.07*wob:0;
  if(G.big){const {x,Z}=G.big,j=jig(9),y=G.CT-h*.03-Z*.6;api.paint(c,s.b,x,y,Z,tm,{def:(a,b)=>[j*(1-b)*1.4,-Math.abs(j)*(1-b)]});const r=Math.max(13,Z*.2);c.font=`900 ${r}px sans-serif`;c.textAlign='center';c.textBaseline='middle';c.direction='ltr';const t='×'+s.b.big,tw=c.measureText(t).width+r;c.fillStyle='#33174e';c.beginPath();c.roundRect?.(x-tw/2,G.CT-h*.03-r*.1,tw,r*1.5,r*.75);c.fill();c.fillStyle='#ffd23f';c.fillText(t,x,G.CT-h*.03+r*.7)}
  G.tubs.forEach((t,i)=>{const q=s.t[i];tubArt(c,t.x,t.y,G.tw,q?(k,x,y,W)=>{const j=jig(i),z=W*.33;api.paint(k,q,x,y-z*.62,z,tm,{def:(a,b)=>[j*(1-b)*1.4,0]})}:null,i%2,false)});
  for(const p of fx){p.t+=dt;p.vy+=h*.5*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;c.globalAlpha=clamp(1.8-p.t,0,1);api.shape(c,'heart',p.x,p.y,p.r*2,p.c)}c.globalAlpha=1;fx=fx.filter(p=>p.t<1.8)
 }
 function burst(n){for(let i=0;i<n;i++)fx.push({x:G.X+(Math.random()-.5)*G.Z*.8,y:G.CT-G.Z*.2,vx:(Math.random()-.5)*w*.6,vy:-h*(.35+Math.random()*.45),r:7+Math.random()*11,c:['#ff4a8c','#ff9ecb','#ffd23f'][i%3],t:0})}
 function love(){
  const o=list[at];if(!G)return;if(o.loved){burst(4);return api.sound('plop')}
  o.loved=1;o.loves++;burst(26);api.sound('win');api.say('v-heart');const b=$('.sLove');b.classList.add('done');b.classList.remove('hint');b.firstElementChild.textContent='💖';$('.sName em').textContent='❤️ '+o.loves;
  // حطه اليوم من جهاز ثاني: القلب محسوب من قبل. وإذا ما فيه نت يرجع الزر.
  api.love(o.player).then(x=>{if(x?.loves)o.loves=x.loves},e=>{o.loves--;if(e?.message!=='429')o.loved=0}).then(()=>{if(list[at]===o&&$('.sName em')){$('.sName em').textContent='❤️ '+o.loves;if(!o.loved){b.classList.remove('done');b.firstElementChild.textContent='❤️';api.sound('catch')}}})
 }
 function stop(){turn++;cancelAnimationFrame(raf);raf=0;cv=null}
 function click(d){
  if('street'in d){api.sound('plop');open();return true}
  if(d.visit){api.sound('plop');past=[-1];visit(+d.visit);return true}
  if('palfarm'in d){api.sound('plop');K.farm(list[at]);return true}
  if('love'in d){love();return true}
  if('next'in d){api.sound('plop');const i=(at+1)%list.length;past=past.filter(x=>x!==i&&x!==at).concat(at);visit(i);return true}
  if('addpal'in d){api.pals();return true}
  return false
 }
 // من محل صاحبه للي قبله: القايمة، أو المحل اللي كان عنده.
 function up(){if(at<0||!past.length)return false;const i=past.pop();i<0?open():visit(i);return true}
 return{open,stop,click,back:up,get at(){return at<0?'':list[at].player+(past.length?'+':'')},close(){dead=true;stop()},test:{get list(){return list},get G(){return G}}}
}
