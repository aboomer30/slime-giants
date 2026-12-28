// اللعب مع الربع: غرفة وحدة برقم، وكل الألعاب داخلها. نفس اللعبة بنفس الوقت، أو طاولة وحدة.
import {makeLink,digits,COLORS,WHY} from '../obby/friends.mjs';
import {TIMED,FIN,goal,isTeam,isJoy} from '../plaza/games.mjs';
import {mount,seeded,warm} from './arcade.mjs';
import {mountTogether} from '../factory/together.mjs';
export const EMOJI=['🚀','👏','✋','🏃','😂','🍀','❤️','👋'];
const SAID=['يلا!','كفو!','انتظرني','الحقني!','هههه','حظ أوفر','شكراً','باي'],MEDAL=['','🥇','🥈','🥉','4️⃣'],AGES=['6 – 7','8 – 10','11 – 15'];
const esc=t=>String(t).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt()+';');
export function openParty(root,api){
 let link=null,room=null,wants=null,note='',card='',round=-1,zero=0,run=null,mine=0,sent=0,said=0,ended=false,ticker=0,late=0,gain=null,paid=-1,splash=-9e9,stopped=false,naming,qr=null,want=null,level=1,bots=false,opened=false,near=[],nearT=0,wave=new Set(),waved=new Set(),moves={};
 root.innerHTML='<div class="ptTop" hidden><div class="ptBar"><i></i></div><div class="ptWho"></div></div><div class="ptPlay"></div><div class="ptCard"></div><div class="ptSay" hidden></div><div class="ptCount" hidden aria-live="assertive"></div>';
 const $=q=>root.querySelector(q),top=$('.ptTop'),who=$('.ptWho'),play=$('.ptPlay'),box=$('.ptCard'),say=$('.ptSay'),count=$('.ptCount');
 say.innerHTML=EMOJI.map((e,i)=>`<button data-pt="say" data-n="${i}" aria-label="${SAID[i]}">${e}</button>`).join('');
 const me=()=>room?.players.find(p=>p.id===room.me),host=()=>room.host===room.me,game=id=>api.games.find(g=>g.id===id),btn=(k,t,c='ptBig',x='')=>`<button class="${c}" data-pt="${k}" ${x}>${t}</button>`;
 const pic=p=>`<canvas width="120" height="120" data-face="${p.id}"></canvas>`;
 const left=()=>room.len-(performance.now()-zero)/1000,waiting=()=>!room||room.phase!=='race'||performance.now()<zero||left()<=0;
 function faces(){for(const c of root.querySelectorAll('canvas[data-face]')){const p=room?.players.find(p=>p.id===c.dataset.face);if(p){const x=c.getContext('2d');x.clearRect(0,0,120,120);api.face(x,p)}}}
 const paint=(name,html)=>{card=name;root.classList.toggle('ptOver',name==='out'&&!!play.firstChild);root.classList.toggle('ptAt',api.table.on);box.innerHTML=html;box.hidden=!html;faces()},tell=t=>{note=t;const n=box.querySelector('.ptNote');if(n)n.textContent=t};
 // صور الربع المضافين: اللي فاتح غرفة تنور صورته، وضغطة وحدة تدخل عنده.
 const nearby=()=>near.map((f,i)=>{const g=f.room&&game(f.game),name=esc(f.nick),pic=`<canvas width="120" height="120" data-near="${i}"></canvas>`;return f.room?`<button class="ptPal on" data-pt="hop" data-code="${f.room}" aria-label="ادخل عند ${name}">${pic}<b>${name}</b><em>${g?g.art:'👫'}</em><u>▶️</u></button>`:`<span class="ptPal${f.online?' here':''}">${pic}<b>${name}</b></span>`}).join('');
 function drawNear(){const at=box.querySelector('.ptNear');if(!at)return;at.innerHTML=nearby();at.hidden=!near.length;for(const c of at.querySelectorAll('canvas'))api.face(c.getContext('2d'),{slot:0,...near[+c.dataset.near]})}
 async function look(){
  clearTimeout(nearT);if(stopped||room||!api.near)return;
  if(!document.hidden){const l=(await api.near().catch(()=>null))?.slice(0,8);if(stopped||room)return;if(l&&JSON.stringify(l)!==JSON.stringify(near)){const had=near.some(f=>f.room);near=l;drawNear();if(!had&&l.some(f=>f.room)&&card==='door'){api.tone(660);api.voice('pt-near')}}}
  nearT=setTimeout(look,10000)
 }
 // الباب: أفتح غرفة، أو أدخل عند صاحبي برقم أو كاميرا.
 function door(again=''){
  end();if(room)api.onRoom?.(null);room=null;gain=null;wave.clear();waved.clear();top.hidden=say.hidden=true;api.table.close();const g=game(wants);api.title('العب مع ربعك 👫');
  paint('door',`<div class="ptNear" hidden></div>${g?`<span class="ptArt">${g.art}</span><h3>${g.name}</h3>`:'<span class="ptArt">👫</span>'}${again?btn('again',`🚪 ارجع للغرفة ${again}`,'ptBig',`data-code="${again}"`):btn('open','➕ افتح غرفة')}<p class="ptOr">أو ادخل عند صاحبك</p>${btn('scan','📷 امسح الكود','ptBig alt')}<input inputmode="numeric" autocomplete="off" maxlength="4" dir="ltr" placeholder="اكتب الرقم" aria-label="رقم الغرفة، 4 أرقام"><p class="ptNote" role="status">${esc(note)}</p>`);note||api.voice(near.some(f=>f.room)?'pt-near':'pt-door');note='';drawNear();look()
 }
 const enter=(t,d)=>{tell('نوصلك بالغرفة…');link||(link=makeLink({url:api.url,hello:async()=>({maps:1,pour:1,car:1,sea:1,trk:1,dif:1,bal:1,shw:1,prk:1,hnt:1,far:1,cok:1,abc:1,hos:1,sec:1,frj:1,isl:1,pet:1,drw:1,job:1,tr6:1,pen:1,ram:1,win:1,...await api.hello()}),heard:news}));link.enter(t,{party:true,...d})};
 const join=code=>{if(/^\d{4}$/.test(code)&&!room)enter('enter',{code:want=code})};
 // بطاقة الغرفة: قبل اللعب وبعد النتيجة.
 function lobby(){
  const r=room,done=r.phase==='result',g=game(r.game),ready=r.players.filter(p=>!p.off).length>1,rows=done?[...r.players].sort((a,b)=>(a.place||9)-(b.place||9)):r.players,first=done&&rows.filter(p=>p.place===1),timed=TIMED[r.game];
  // الكورة: الفريق كله نفس النتيجة.
  const teams=r.game==='ball',even=teams&&first&&r.players.filter(p=>p.on).every(p=>p.place===1);
  const line=p=>`<li class="${p.off?'off':''}" style="--c:${COLORS[p.slot]}">${pic(p)}<span>${done&&p.place?`<b>${isJoy(r.game)?'🏆':isTeam(r.game)||teams?even?'🤝':p.place===1?'🏆':'💪':timed||p.place===1?MEDAL[timed?p.place:1]:''}</b> `:''}${esc(p.nick)}${p.id===r.me?' <small>(أنت)</small>':''}${p.off?'<small>انقطع، ننتظره</small>':''}</span>${done&&p.on&&timed&&!isTeam(r.game)?`<strong>${teams?'⚽ ':['show','park','pet','draw'].includes(r.game)?'⭐ ':r.game==='hunt'?'🗺️ ':r.game==='freej'?'🍬 ':r.game==='ramadan'?'🌙 ':r.game==='winter'?'❄️ ':isJoy(r.game)?'🧱 ':''}${mark(p.n)}</strong>`:''}${host()&&p.id!==r.me?btn('kick','✕','ptKick',`data-id="${p.id}" aria-label="طلّع ${esc(p.nick)}"`):''}${p.acc&&me().acc&&p.id!==r.me&&!p.off?p.pal?'<i class="ptMate" title="من ربعك">💚</i>':btn('pal',waved.has(p.id)?'⏳':'🤝','ptHand'+(wave.has(p.id)?' hot':''),`data-id="${p.id}" aria-label="ضيف ${esc(p.nick)} مع ربعك"`):''}</li>`;
  const title=done?isJoy(r.game)?'بنيتوا مع بعض! 🧱':r.game==='slime'?first.length?'سويتوا سلايم كبير! 🎉':'قرّبتوا! مرة ثانية 💪':r.game==='cook'?first.length?'كل الزباين شبعوا! 😋':'قرّبتوا! مرة ثانية 💪':r.game==='secret'?first.length?'فتحتوا كل الأبواب! 🗝️':'قرّبتوا! مرة ثانية 💪':r.game==='jobs'?first.length?'ساعدتوا المدينة كلها! 🚒':'قرّبتوا! مرة ثانية 💪':r.game==='boss'?first.length?'غلبتوا العملاق! 🎉':'قرّبتوا! مرة ثانية 💪':teams&&me().on?even?'تعادل! 🤝':me().place===1?'فزتوا! 🏆':'قرّبتوا! مرة ثانية 💪':first.length>1?(first.length===r.players.filter(p=>p.on).length?'كفو عليكم! 🎉':'تعادل!'):first[0]?.id===r.me?'أنت الأول! 🏆':first[0]?`الأول: ${esc(first[0].nick)}`:'خلصت الجولة':'';
  api.title(g?`${g.name} 👫`:'غرفتكم 👫');
  paint('lobby',`${done?`<h3>${title}</h3>${r.game==='slime'&&first.length?'<canvas class="ptPrize" width="400" height="300" aria-label="سلايم الربع"></canvas>':''}`:`<div class="ptDoor">${btn('big','','ptQr','aria-label="كبّر الكود"')}<div><small>رقم الغرفة</small><div class="ptCode" dir="ltr">${r.code}</div></div></div>`}
   <ul class="ptCrew">${rows.map(line).join('')}${done?'':'<li class="empty"><i>➕</i></li>'.repeat(4-r.players.length)}</ul>
   ${done&&gain?.length?`<p class="ptGain">${gain.map(esc).join('<br>').replaceAll('🪙','<sg-coin role="img" aria-label="ذهب"></sg-coin>')}</p>`:''}
   ${g?`<div class="ptGame"><span class="ptArt">${g.art}</span><b>${g.name}</b>${btn('hear','🔊','hear','aria-label="اسمع الشرح"')}</div>`:''}
   ${r.game==='math'?`<div class="ptAges" role="group" aria-label="كم عمرك؟"><b>🎂 كم عمرك؟</b>${AGES.map((a,i)=>btn('age',a,'',`data-n="${i}" aria-pressed="${i===api.band()}"`)).join('')}</div>`:''}
   <p class="ptNote" role="status">${esc(note)}</p>
   ${host()&&canBots()?btn('bots',r.game==='ludo'&&r.players.length<3?'🤝 أنتم الاثنين ضد البوتات 🤖':'🤖 كمّلوا العدد بالبوتات','ptBots',`aria-pressed="${bots}"`):''}
   ${host()?g?`${btn('go',ready?done?'🔁 مرة ثانية':'▶️ يلا نلعب':'⏳ ننتظر ربعك','ptBig',ready?'':'disabled')}${btn('pick','🎮 لعبة ثانية','ptBig alt')}`:games():`<p class="ptWait">⏳ ${g?'صاحب الغرفة يبدأ':'صاحب الغرفة يختار اللعبة'}</p>`}
   ${done?`<p class="ptSmall">رقم الغرفة <b dir="ltr">${r.code}</b></p>`:''}<div class="ptLinks">${btn('share','📨 أرسل الدعوة','')}${btn('name','✏️ لقبك','')}${btn('ask','🚪 اطلع','')}</div>`);
  const prize=box.querySelector('.ptPrize');if(prize)api.slime(prize.getContext('2d'),200,166,128,0,blend());
  if(!done)code('.ptQr');say.hidden=r.players.length<2
 }
 const canBots=()=>['ludo','cards','fruit','tune','hide','swap','tag'].includes(room.game)&&room.players.length<4;
 const games=()=>`<div class="ptGames">${api.games.filter(g=>!g.off).map(g=>btn('game',`<span class="ptArt">${g.art}</span><b>${g.name}</b>`,'',`data-g="${g.id}"`)).join('')}</div>`;
 const picker=()=>paint('pick',`<h3>شنو نلعب؟</h3>${games()}${btn('back','رجوع','ptLess')}`);
 function code(q){const c=room.code,at=box.querySelector(q);if(!at)return;if(qr?.c===c)return at.append(qr.art);const art=document.createElement('canvas');api.draw(art,c).then(()=>{qr={c,art};box.querySelector('.ptQr')?.append(art)}).catch(()=>{})}
 // شريط الربع فوق اللعبة: الوجوه والنقاط، والتاج على الأول.
 function strip(){
  const on=room.players.filter(p=>p.on),best=Math.max(1,...on.map(score));
  who.innerHTML=on.map(p=>`<div class="ptOne${p.off?' off':''}" data-who="${p.id}" style="--c:${COLORS[p.slot]}">${pic(p)}${pack()?'':`<b><u>${score(p)>=best?'👑':''}</u>${mark(score(p))}</b>`}</div>`).join('')+(pack()?btn('fx','💪','ptFx','aria-label="عط ربعك قوة"'):btn('fx','🫧','ptFx','aria-label="رش سلايم على ربعك"'));faces()
 }
 const score=p=>p.id===room.me&&room.phase==='race'?mine:p.n||0,mark=n=>room.game==='track'&&n>=FIN?'🏁':n;
 function scores(){const on=room.players.filter(p=>p.on),best=Math.max(1,...on.map(score));for(const p of on){const b=who.querySelector(`[data-who="${p.id}"] b`);if(b)b.innerHTML=`<u>${score(p)>=best?'👑':''}</u>${mark(score(p))}`}}
 // فريق واحد ضد العملاق: صحته من عدد اللي يلعبون، والضرب ينجمع.
 // سلايم الربع: لون من ألوانهم كلهم، وحجم من عددهم. نفسه عند الكل.
 const blend=()=>{const on=room.players.filter(p=>p.on);return{cols:on.map(p=>COLORS[p.slot]),n:on.length,seed:room.seed}};
 const pack=()=>isTeam(room.game),team=()=>{const on=room.players.filter(p=>p.on);return{hp:goal(room.game,on.filter(p=>!p.off).length,room.len),done:on.reduce((n,p)=>n+score(p),0),mates:on.filter(p=>p.id!==room.me).map(p=>({id:p.id,n:p.n||0,col:COLORS[p.slot],face:c=>api.face(c,p)}))}};
 const push=f=>{if(!f&&(mine===said||performance.now()-sent<500))return;if(link.put('sc',{n:mine,f})){said=mine;sent=performance.now()}};
 // جولة وقت: عد تنازلي، ونفس البداية للكل، وتوقف بنفس الثانية.
 function begin(){
  end();ended=false;mine=said=0;round=room.round;zero=performance.now()-room.since;const seed=room.seed,g=game(room.game),back=me().n||0;api.title(g.name+' 👫');paint('','');say.hidden=true;top.hidden=false;api.play(true);strip();play.innerHTML='<div class="ptBox"></div>';scrollTo(0,0);
  run=(room.game==='slime'?(host,id,ctx)=>mountTogether(host,ctx):mount)(play.firstChild,room.game,api.ctx({level,col:api.tint(me()),party:{wait:waiting,col:COLORS[me().slot],slot:me().slot,len:room.len,time:()=>(performance.now()-zero)/1000,seed,
   // اللي يلعبون معاي وأماكنهم، ومكاني لهم.
   peers:()=>room.players.filter(p=>p.on&&p.id!==room.me),face(c,slot){const p=room.players.find(p=>p.slot===slot);if(p){c.clearRect(0,0,120,120);api.face(c,p)}},move(d){link?.put('mv',{d})},done(){if(!ended)push(true)},rand:n=>seeded((seed+Math.imul(n,7919))>>>0),team,score(v,all){v=Math.max(0,Math.round(v))+(all?0:back);if(ended||v<=mine)return;mine=v;scores();push(false)}}}));mine=back;play.inert=true;
  let shown=null;const tick=()=>{
   if(stopped||!room)return;const t=(performance.now()-zero)/1000,n=t<0?Math.ceil(-t):0,l=left();
   if(n!==shown){shown=n;count.hidden=t>.7;count.textContent=n>0?Math.min(3,n):'يلا!';if(n>0&&n<4)api.tone(440);else if(!n){api.tone(880);play.inert=false}}
   if(t>.7)count.hidden=true;top.querySelector('.ptBar i').style.width=Math.max(0,Math.min(1,l/room.len))*100+'%';top.classList.toggle('hurry',l<10&&t>0);push(false);
   if(l<=0&&!ended){ended=true;play.inert=true;api.sound('bell');count.hidden=false;count.textContent='⏱️';push(true)}
   if((ended||pack()&&t>2&&team().done>=team().hp)&&performance.now()-sent>900&&room.phase==='race')push(true)
  };ticker=setInterval(tick,100);tick()
 }
 function end(){clearInterval(ticker);run?.stop();run=null;play.replaceChildren();play.inert=false;count.hidden=true;api.play(false);clearTimeout(late);late=0;root.querySelectorAll('.ptSplat').forEach(e=>e.remove())}
 function table(d){if(!room||!d.game||!me()?.on||room.phase!=='table'&&!(room.phase==='result'&&api.table.on))return;if(!api.table.on){end();api.table.open(play,{room:()=>room,act:(op,n)=>link.put('pg',{op,n,turn:api.table.turn()})});scrollTo(0,0)}api.table.feed(d);watch()}
 function watch(){if(room.phase!=='table')return;if(card!=='out')paint('','');top.hidden=true;say.hidden=false}
 function prize(){const p=me();if(paid===room.round||!p?.on||!p.place)return;paid=room.round;gain=api.gain({place:p.place,played:!TIMED[room.game]||p.n>0,game:room.game,score:p.n,...blend()});api.sound(p.place===1?'win':'bell')}
 function news(d){
  if(stopped)return;
  if(d.t==='room'){
   const was=room;note='';want=null;room=d;if(was?.round!==d.round)moves={};for(const p of d.players)p.mv=moves[p.id];warm(d.game);clearTimeout(nearT);api.onRoom?.(d,opened);opened=false;if(!d.party){const l=link;link=null;return api.jump(l,d)}
   if(naming!==undefined&&me().nick===naming){api.onNick(naming);naming=undefined;card=''}
   if(!was){round=paid=-1;late=0;if(d.phase==='result')paid=d.round;if(d.phase==='lobby')api.voice('pt-number')}
   if(was&&d.players.length>was.players.length){api.tone(660);if(card==='big')card=''}
   if(d.phase==='race'){if(me().on){if(round!==d.round)begin();else strip();return}end();api.table.close();note='يلعبون الحين. تدخل معاهم بالجولة الجاية.';top.hidden=true;return lobby()}
   if(d.phase==='table'){if(!me().on){note='يلعبون الحين. تدخل معاهم بالجولة الجاية.';return lobby()}if(was&&was.round!==d.round){end();api.table.close()}return watch()}
   if(d.phase==='result'){
    const fresh=was&&was.phase!=='result';prize();
    // آخر لقطة تبقى شوي قبل النتيجة، عشان الطفل يشوف منو فاز.
    if(fresh){clearTimeout(late);late=setTimeout(()=>{if(room?.phase==='result'&&room.round===d.round)finish()},TIMED[d.game]&&!isTeam(d.game)?700:2600);return}
    if(!late&&!['pick','name','big','out'].includes(card)){top.hidden=true;lobby()}return
   }
   end();api.table.close();top.hidden=true;if(was?.phase==='lobby'&&(card==='name'||card==='big'||card==='out'||card==='pick'&&was.game===d.game&&host()))return;if(was&&was.game!==d.game&&d.game)api.voice(game(d.game).say);return lobby()
  }
  if(d.t==='tables')return table(d);
  if(!room&&(d.t==='error'||d.t==='end')){if(d.go&&want){const c=want;want=null;link?.close();link=null;return api.go(d.go,c)}opened=false;tell(WHY[d.reason]||WHY.net);const i=box.querySelector('input');if(i)i.value='';look();return}
  if(d.t==='sc'){const p=room.players.find(p=>p.slot===d.i);if(p){p.n=d.n;scores()}return}
  if(d.t==='mv'){const p=room?.players.find(p=>p.slot===d.i);if(p)p.mv=moves[p.id]={d:d.d,at:performance.now()};return}
  if(d.t==='fx'){if(!pack())splat();else if(!waiting()){run?.boost?.();const p=room.players.find(p=>p.slot===d.i);if(p)bubble(p.id,'💪')}return}
  // 🤝 صاحبي ضغط اليدين: زره عندي ينور. وإذا ضغطنا الاثنين صرنا ربع.
  if(d.t==='pal'){wave.add(d.id);api.tone(660);if(waved.has(d.id))return void link.put('pal',{id:d.id});api.voice('pt-hand');if(['lobby','pick'].includes(card))lobby();return}
  if(d.t==='pals'){wave.delete(d.id);waved.delete(d.id);if(d.ok){api.sound('win');api.voice('pt-pals');api.flash('صرتوا ربع! 💚');api.onPals?.()}else{api.flash('لازم الاثنين يفعّلون «ربعي» من حسابهم')}if(!d.ok&&card==='lobby')lobby();return}
  if(d.t==='quick'){bubble(d.id,EMOJI[d.n]);api.tone(760);return}
  if(d.t==='lost'){tell('نرجّع الاتصال…');api.flash('نرجّع الاتصال…');return}
  if(d.t==='end'){const c=['expired','net'].includes(d.reason)?room.code:'';note=WHY[d.reason]||WHY.net;return door(c)}
  if(d.t==='error'){tell(d.reason==='alone'?'ننتظر واحد من ربعك يرجع.':WHY[d.reason]||WHY.net);if(d.reason==='nick'){naming=undefined}}
 }
 function finish(){end();api.table.close();top.hidden=true;lobby();api.voice(pack()?me()?.place===1?({slime:'pt-slime',boss:'pt-boss'})[room.game]||'pt-good':'pt-almost':me()?.place===1?'pt-win':'pt-good');box.inert=true;setTimeout(()=>box.inert=false,500)}
 function splat(){if(!room||room.phase!=='race'||waiting())return;for(let i=0;i<3;i++){const s=document.createElement('i');s.className='ptSplat';s.style.cssText=`left:${8+Math.random()*64}%;top:${22+Math.random()*50}%;--c:${COLORS[i]};--s:${90+Math.random()*60}px`;root.append(s);setTimeout(()=>s.remove(),1500)}api.sound('mix')}
 function bubble(id,e){const at=api.table.on?api.table.seat(id):root.querySelector(`${top.hidden?'.ptCard':'.ptWho'} canvas[data-face="${id}"]`)?.parentElement;if(!at)return;const b=document.createElement('i');b.className='ptPop';b.textContent=e;at.append(b);setTimeout(()=>b.remove(),1900)}
 const DO={
  hop(b){enter('enter',{code:want=b.dataset.code})},
  async pal(b){const id=b.dataset.id;if(waved.has(id))return;if(!await api.friend())return;if(!room?.players.some(p=>p.id===id))return;waved.add(id);link.put('pal',{id});if(card==='lobby')lobby();setTimeout(()=>{if(waved.delete(id)&&room&&card==='lobby')lobby()},20000)},
  open(){opened=true;enter('open',wants?{game:wants}:{})},again(b){join(b.dataset.code)},scan(){api.scan(join)},
  go(){tell('');const pair=bots&&room.game==='ludo'&&room.players.filter(p=>!p.off).length===2;link.put('go',{bots,n:pair?6:undefined,lv:0})},bots(){bots=!bots;lobby()},pick(){picker()},back(){lobby()},game(b){link.put('game',{g:b.dataset.g});if(room.game===b.dataset.g)lobby()},hear(){api.voice(game(room.game).say)},
  age(b){api.setBand(+b.dataset.n);lobby()},say(b){link.put('quick',{n:+b.dataset.n})},
  fx(b){if(performance.now()-splash<8000||waiting())return;splash=performance.now();if(link.put('fx')){b.disabled=true;setTimeout(()=>b.isConnected&&(b.disabled=false),8000)}},
  kick(b){if(b.dataset.sure)return link.put('remove',{id:b.dataset.id});b.dataset.sure=1;b.textContent='أكيد؟'},
  big(){paint('big',`<h3>خلّ ربعك يمسحونه 📷</h3><div class="ptQr huge"></div><div class="ptCode" dir="ltr">${room.code}</div>${btn('back','تم')}`);code('.ptQr')},
  share(){const text='تعال نلعب مع بعض بسلايم العمالقة. رقم الغرفة: '+room.code,url=api.link(room.code);(navigator.share?navigator.share({text,url}):navigator.clipboard.writeText(text+'\n'+url).then(()=>tell('نسخنا الدعوة، أرسلها لربعك.'))).catch(()=>{})},
  name(){paint('name',`<h3>لقبك</h3><p>يشوفه ربعك بالغرفة. لا تكتب اسمك الكامل.</p><input class="nick" maxlength="12" autocomplete="off" aria-label="لقبك" value="${esc(me().nick)}">${btn('named','حفظ')}<p class="ptNote" role="status"></p>${btn('back','رجوع','ptLess')}`)},
  named(){naming=box.querySelector('input').value.trim();link.put('nick',{nick:naming})},
  ask(){ask()},stay(){if((room.phase==='race'||room.phase==='table')&&me().on)paint('','');else lobby()},stop(){link.put('stop')},out(){leave()}
 };
 function ask(){const on=room.phase==='race'||room.phase==='table';paint('out',`<span class="ptArt">🚪</span><h3>تطلع من الغرفة؟</h3>${btn('stay',on?'▶️ كمّل اللعب':'لا، ببقى')}${on&&host()?btn('stop','🎮 وقفوا اللعبة','ptBig alt'):''}${btn('out','اطلع','ptLess')}`)}
 function leave(){link?.leave();door()}
 const click=e=>{const b=e.target.closest('[data-pt]');if(b&&root.contains(b)){e.stopPropagation();DO[b.dataset.pt]?.(b)}},type=e=>{if(!e.target.matches('input[inputmode=numeric]'))return;const v=e.target.value=digits(e.target.value);if(v.length===4){e.target.blur();join(v)}};
 root.addEventListener('click',click);root.addEventListener('input',type);
 const eye=()=>link?.look(!document.hidden),hide=()=>link?.look(false);document.addEventListener('visibilitychange',eye);addEventListener('pagehide',hide);
 door();
 return{join(c){join(c)},start(g){wants=g;level=1;door()},adopt(l,r){link=l;l.listen(news);box.innerHTML='';round=paid=r.round;room=r;clearTimeout(nearT);api.onRoom?.(r);top.hidden=true;lobby()},
  // زر الرجوع: من الغرفة يسأل أول.
  back(){if(!room)return false;if(!card&&!document.dispatchEvent(new CustomEvent('gameback',{cancelable:true})))return true;if(card==='out')DO.stay();else if(['pick','big','name'].includes(card))lobby();else ask();return true},
  close(keep){stopped=true;clearTimeout(nearT);end();api.table.close();if(!keep){link?.close();if(room)api.onRoom?.(null)}document.removeEventListener('visibilitychange',eye);removeEventListener('pagehide',hide);root.removeEventListener('click',click);root.removeEventListener('input',type);root.innerHTML=''},get room(){return room}}
}
