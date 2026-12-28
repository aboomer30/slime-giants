// رفيقي: حديقة الرفيق. يأكّله ويغسله ويلعب معاه وينومه، ويعلمه حركات برسم الإصبع. ومع الربع: عرض الحركات.
import {T,makeKit,makeView} from './kit.mjs';
import {bigPet,SPAN} from './petart.mjs';
import {buildItem} from './homeart.mjs';
import {at} from '../play/home.mjs';
import {CARE,FOODS,TRICKS,GIFTS,TIMES,clean as tidy,favOf,giftsOf,nextGift,knows,part,lesson,practice,wish,doneBit,gesture,deck} from '../play/petcare.mjs';
const PI=Math.PI,TAU=PI*2,clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),wrap=a=>Math.atan2(Math.sin(a),Math.cos(a)),PARTY=['#ff5d8f','#ffd23f','#5ef0bf','#58b8ff','#a678ff'],GLOW=['#ffd23f','#5ef0bf','#ff9ecb','#8fe3ff'],TUNE=[523,523,784,784,880,784];
export const ICONS={eat:'🍎',wash:'🧽',play:'⚽',trick:'🎓',sleep:'🌙'},FACE={five:'✋',jump:'🐸',sit:'🪑',roll:'🎳',spin:'🌀',dance:'🎵',flip:'🤸',fly:'🦅'},NAMES={eat:'أكّله',wash:'غسّله',play:'العب معاه',trick:'علّمه حركة',sleep:'نوّمه'};
// درب الإصبع لكل حركة، بمربع ١٠٠ في ١٠٠.
const PATH={tap:'M50 50v.1',up:'M50 84V18',down:'M50 16V82',side:'M14 50H86',loop:'M50 16A34 34 0 1 1 49 16',zig:'M22 14L78 36 22 58 78 82',hill:'M14 80L50 20 86 80',vee:'M14 20L50 80 86 20'};
const guide=(g,calm)=>`<svg viewBox="0 0 100 100" aria-hidden="true"><path d="${PATH[g]}" fill="none" stroke="#fff" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"/><path d="${PATH[g]}" fill="none" stroke="#ff4fa3" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="1 11"/>${g==='tap'?'<circle cx="50" cy="50" r="20" fill="none" stroke="#ff4fa3" stroke-width="5"/>':''}<g>${g==='tap'?`<g><text x="38" y="86" font-size="40">👆</text>${calm?'':'<animateTransform attributeName="transform" type="translate" values="0 0;0 9;0 0" dur="1s" repeatCount="indefinite"/>'}</g>`:`<text x="-12" y="34" font-size="36">👆</text>${calm?`<animateMotion dur="1s" fill="freeze" path="${PATH[g]}"/>`:`<animateMotion dur="2s" repeatCount="indefinite" keyPoints="0;1;1" keyTimes="0;.8;1" calcMode="linear" path="${PATH[g]}"/>`}`}</g></svg>`;
// مكان كل هدية بالحديقة: x وz واللفة.
const SPOTS={rug:[0,0,0],teddy:[-1.75,-1.35,.35],tree:[2,-2,0],moon:[-2.35,-3.1,0],tramp:[2.75,-4.7,0],cake:[-3.1,-5,0],swing:[3.5,-8,-.2],rocket:[-2.7,-8.2,0]};
export function openPet(host,ctx){
 const D=ctx.pet,P=ctx.party,kit=makeKit(),data=P?{s:tidy(null,0),id:0,day:0}:D.data(),s=data.s,day=data.day,look=P?ctx.look:data.look;
 const view=makeView(host,kit,{label:P?'عرض الحركات':'رفيقي '+D.name,sky:'day',fog:[26,90],fov:[56,46,40],state:()=>game});if(!view)return{stop(){}};
 const {scene,cam,hud,box,cv}=view,{mesh,lined,toon,flat,geo,small,ball,tube,cone,puck,slab}=kit,V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),A=V(),C=new T.Color;
 const game={s,mode:'',busy:false,count:0,fed:0,thrown:0,foam:0,night:false,get act(){return me.act},get pet(){return me}};
 /* ---------- الحديقة ---------- */
 const still=new T.Group;scene.add(still);
 lined(puck(17,2,.6),toon('#79d977'),still,0,-.02,-3,1,1,1,.004);mesh(puck(4.1,.1,.04),toon('#8fe58a'),still,0,.03,0);
 for(const [x,z,r,h,c] of [[-13,-24,9,6,'#69c96f'],[2,-30,13,8,'#5fbd6d'],[16,-25,10,6.5,'#74d177']])mesh(ball,toon(c),still,x,-1.5,z,r,h,r);
 for(let i=0;i<19;i++){const a=PI*1.06+i/18*PI*.88,x=Math.cos(a)*11.5,z=-1.5+Math.sin(a)*9.6,p=lined(slab(.62,.16,1.15,.08,.05),toon(i%2?'#fff6fb':'#ffe3f0'),still,x,1.08,z,1,1,1,.02);p.rotation.y=-a-PI/2}
 for(let i=0;i<26;i++){const a=i*2.4,r=3.4+(i%7)*.95,x=Math.cos(a)*r,z=-2+Math.sin(a)*r*.8;if(Math.hypot(x,z)<2.6||z>3.2)continue;mesh(small,toon(['#ff7fbe','#fff6fb','#ffd23f','#a678ff'][i%4]),still,x,.16,z,.15,.09,.15);mesh(small,toon('#ffb52e'),still,x,.24,z,.06)}
 for(const [x,z,k] of [[-6.4,-7.6,1.2],[6.6,-8.4,1.35],[-7.8,-4.4,1],[7.6,-4.6,1.05]]){lined(tube,toon('#a9683a'),still,x,.8*k,z,.2*k,1.7*k,.2*k,.03);lined(ball,toon('#45bd6e'),still,x,2.3*k,z,1.15*k,1.05*k,1.1*k,.04);mesh(ball,toon('#5fd484'),still,x-.35*k,2.7*k,z+.5*k,.62*k)}
 kit.bake(still);
 const clouds=P?[]:[0,1,2].map(i=>{const g=new T.Group;for(const [x,y,r] of [[0,0,1],[1,-.15,.75],[-1,-.2,.7]])mesh(ball,flat('#ffffff',{fog:false}),g,x,y,0,r*1.3,r*.8,r*.7);kit.bake(g);g.position.set(-9+i*8,10+i%2*1.6,-27);scene.add(g);return g});
 const things=new Map;
 function plant(id,fall=false){const b=buildItem(kit,at(id)),[x,z,r]=SPOTS[id];b.o.position.set(x,fall?7:0,z);b.o.rotation.y=r;if(id==='rug')b.o.scale.set(.86,1,1);scene.add(b.o);b.st={hit:9,lit:id==='moon',useT:0,q:{x:0}};b.fall=fall?7:0;b.vy=0;things.set(id,b);b.o.userData.id=id}
 if(P){const stage=new T.Group;scene.add(stage);lined(puck(4.6,.5,.12),toon('#a678ff'),stage,0,.26,-1,1,1,.72,.01);mesh(puck(4.1,.06,.03),toon('#c9a8ff'),stage,0,.3,-1,1,1,.72);for(let i=0;i<9;i++){const c=['#ff5d73','#ffb52e','#ffe14d','#5fe08a','#58b8ff','#a678ff'][i%6];mesh(ball,toon(c),stage,-4.4+i*1.1,3.7-Math.abs(i-4)*.12,-4.8,.42,.5,.42)}kit.bake(stage);stage.position.y=.02}
 else{const k=buildItem(kit,at('kennel'));k.o.position.set(-.2,0,-5.2);k.o.scale.setScalar(1.25);scene.add(k.o);things.set('kennel',{...k,st:{hit:9},fall:0});for(const g of GIFTS.slice(0,giftsOf(s.h)))plant(g[1])}
 const floor=P?.3:0;
 /* ---------- الرفيق ---------- */
 const cast=(look,slot)=>{const f=bigPet(kit,{pet:look?.pet||'#50e7bf',petk:look?.petk||'',grow:look?.grow||0},scene),shade=kit.shadow(scene,1.6);if(slot>=0){const r=mesh(geo('rqRing',()=>new T.RingGeometry(.86,1.02,36).rotateX(-PI/2)),flat(GLOW[slot],{transparent:true,opacity:.95,depthWrite:false}),scene,0,floor+.04,0);r.renderOrder=1;f.ring=r}return{f,shade,x:0,z:0,y:0,a:0,to:null,then:null,act:'',k:0,joy:0,shut:0,open:0,squash:0,run:0,speed:P?1.35:1}};
 const me=cast(look,P?P.slot:-1),pals=new Map;me.z=P?.7:-4;if(P)me.to=null;
 const act=(o,id,then=null)=>{o.act=id;o.k=0;o.done=then},walk=(o,x,z,then=null)=>{o.to=[x,z];o.then=then},yay=(o,t=1.2)=>{o.joy=Math.max(o.joy,t)};
 const quad=geo('rqQ',()=>new T.PlaneGeometry(1,1)),floats=[],rise=(e,x,y,z,k=.5)=>{if(floats.length>18)return;const m=mesh(quad,geo('rqE'+e,()=>new T.MeshBasicMaterial({map:kit.paint('rqE'+e,96,96,c=>{c.font='72px sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(e,48,52)}),transparent:true,depthWrite:false})),scene,x,y,z,k);m.renderOrder=6;floats.push({m,t:0,k,x,y,z})},love=(n=3)=>{for(let i=0;i<n;i++)rise('💖',me.x+(i-(n-1)/2)*.6,1.5+Math.random()*.4,me.z+.5,.42)};
 /* ---------- الشاشة ---------- */
 hud.classList.add('rq','fr');hud.innerHTML=P?`<div class="frTop"><b class="frTix">⭐ <u>0</u></b><b class="frTime" dir="ltr"></b></div><div class="rqCard"></div><div class="v3Say" aria-live="polite"></div>`
 :`<div class="rqUp"><b>❤️ <u></u></b><i><u></u></i><span></span></div><div class="rqCard" hidden></div><button class="rqWish" hidden></button><div class="v3Say" aria-live="polite"></div><div class="rqStars" hidden></div><button class="rqRain" hidden aria-label="صب الماي">🚿</button><div class="rqTray" hidden></div><div class="rqBar">${CARE.map(k=>`<button data-rq="${k}" aria-label="${NAMES[k]}" aria-pressed="false"><i>${ICONS[k]}</i><em>✓</em></button>`).join('')}</div>`;
 hud.insertAdjacentHTML('beforeend','<svg class="rqInk" aria-hidden="true"><polyline fill="none"/></svg><b class="rqHold" hidden></b>');
 const $=q=>hud.querySelector(q),say=$('.v3Say'),card=$('.rqCard'),tray=$('.rqTray'),want=$('.rqWish'),stars=$('.rqStars'),rain=$('.rqRain'),ink=$('.rqInk polyline'),hold=$('.rqHold');
 let sayT=0,told={},gone=false,over=false,idle=4,fav=favOf(data.id,day),wishNow='',dim=0,sprinkle=0,ballAt=null,line=[],sent='',turnAt=0,camP=null,camL=V(),ready=false;
 const tell=(h,t=1.3)=>{say.innerHTML=h;say.classList.remove('on');void say.offsetWidth;say.classList.add('on');sayT=t},voice=(k,once=false)=>{if(once&&told[k])return;told[k]=1;ctx.say?.(k)};
 const bar=()=>{if(P)return;const n=nextGift(s.h),was=GIFTS[giftsOf(s.h)-1]?.[0]||0;$('.rqUp b u').textContent=s.h.toLocaleString('en');$('.rqUp i').hidden=!n;$('.rqUp').classList.toggle('max',!n);$('.rqUp i u').style.width=n?clamp((s.h-was)/(n[0]-was)*100,4,100)+'%':'';$('.rqUp span').textContent=n?n[2]:'👑';for(const b of hud.querySelectorAll('[data-rq]')){b.setAttribute('aria-pressed',game.mode===b.dataset.rq);b.classList.toggle('did',!!(s.m&doneBit(b.dataset.rq)))}};
 function hearts(n){const was=giftsOf(s.h);s.h+=n;love(Math.min(4,n+1));D.keep(s);const now=giftsOf(s.h);bar();if(now>was)setTimeout(()=>{if(gone)return;for(const g of GIFTS.slice(was,now)){plant(g[1],true);tell(g[2]+'✨',2)}ctx.sound('win');voice('rq-gift')},900)}
 // خلصت عناية: يكبر أول مرة باليوم، والخمس كلهم لهم ذهب.
 function cared(k){const r=D.care(k);s.m=r.m;yay(me,1.8);ctx.sound('win');view.burst(me.x,1.3,me.z+.4,30,PARTY,{up:5,spread:4,life:1,size:.14});bar();
  if(r.gold){setTimeout(()=>{if(gone)return;tell(`<span class="frWin">🌟</span><br><small><sg-coin></sg-coin> <bdi dir="ltr">+${r.gold}</bdi></small>`,2.4);voice('rq-all');ctx.sound('win');view.burst(me.x,2.4,me.z,60,PARTY,{up:6,spread:5,life:1.4,size:.16})},1500)}
  if(r.grew)setTimeout(()=>{if(gone)return;kit.drop(me.f.g);me.f=bigPet(kit,D.look(),scene);D.grown()},1300)}
 /* ---------- كل عناية ---------- */
 const tub=new T.Group,muds=[],foam=[];if(!P){scene.add(tub);tub.visible=false;const w=toon('#fffaf2'),c=toon('#7fd3ff');lined(geo('rqTub',()=>new T.CylinderGeometry(1.32,1.08,.62,36,1,true)),toon('#ff8fc0',{side:T.DoubleSide}),tub,0,.36,0,1,1,1,.02);const rim=mesh(geo('rqRim',()=>new T.TorusGeometry(1.32,.1,10,40).rotateX(PI/2)),w,tub,0,.68,0);mesh(geo('rqWet',()=>new T.CircleGeometry(1.28,36).rotateX(-PI/2)),c,tub,0,.52,0);for(let i=0;i<14;i++){const a=i/14*TAU+.2;mesh(small,toon('#ffffff'),tub,Math.cos(a)*1.05,.58,Math.sin(a)*1.05,.13+(i%3)*.05)}for(let i=0;i<8;i++){const a=i/8*TAU;mesh(small,toon('#ffd23f'),tub,Math.cos(a)*1.23,.36,Math.sin(a)*1.23,.09)}}
 const mud=()=>{for(const m of muds)m.removeFromParent();muds.length=0;for(const [x,y,z,r] of [[-.3,.62,.42,.13],[.34,.4,.44,.12],[.05,.92,.38,.11],[-.46,.36,.3,.1],[.5,.74,.16,.12]])muds.push(mesh(small,toon('#8a5a33'),me.f.b,x,y,z,r,r*.85,r*.5))},clean=()=>{for(const m of [...foam,...muds])m.removeFromParent();foam.length=muds.length=0};
 const pillow=new T.Group;if(!P){scene.add(pillow);pillow.visible=false;lined(puck(1.35,.34,.15),toon('#8f6bff'),pillow,0,.34,0,1,1,1,.02);mesh(puck(1.05,.06,.03),toon('#c9b5ff'),pillow,0,.37,0);for(let i=0;i<10;i++){const a=i/10*TAU;mesh(small,toon('#ffd23f'),pillow,Math.cos(a)*1.32,.18,Math.sin(a)*1.32,.1)}}
 const toy=new T.Group;if(!P){scene.add(toy);toy.visible=false;lined(ball,toon('#ff5d73'),toy,0,0,0,.3,.3,.3,.03);const b=mesh(geo('rqBand',()=>new T.TorusGeometry(.295,.045,8,26)),toon('#fffaf2'),toy);b.rotation.x=.5;for(const q of [-1,1])mesh(small,toon('#ffd23f'),toy,0,q*.27,0,.1,.06,.1)}
 const near=()=>view.wide>1.2?2.1:3.1,FOODPIC=FOODS.map((e,i)=>`<button data-food="${i}" aria-label="أكل ${i+1}">${e}</button>`).join('');
 function mode(k){
  if(gone||P)return;if(game.busy&&k!=='')return;const old=game.mode;clean();game.mode=k;game.fed=game.thrown=game.foam=0;ballAt=null;toy.visible=k==='play';toy.position.set(0,.3,near());tub.visible=k==='wash';pillow.visible=k==='sleep';rain.hidden=stars.hidden=true;stars.innerHTML='';tray.hidden=!['eat','trick'].includes(k);card.hidden=k!=='trick';game.night=k==='sleep';hud.classList.toggle('at',!!k);me.shut=0;me.open=0;me.act='';me.done=null;idle=6;
  me.to=null;if(Math.hypot(me.x,me.z)>.2)walk(me,0,0);turnAt=0;ctx.title?.(k?ICONS[k]+' '+NAMES[k]:'');
  if(k==='eat'){tray.className='rqTray food';tray.innerHTML=FOODPIC;tray.children[fav].classList.add('hot');voice('rq-eat')}
  else if(k==='wash'){mud();voice('rq-wash')}
  else if(k==='play')voice('rq-ball');
  else if(k==='trick'){teach();voice(lesson(s,data.id)<0?'rq-free':'rq-trick')}
  else if(k==='sleep'){stars.hidden=false;[[13,27],[31,16],[41,31],[60,15],[70,30],[87,20]].forEach(([x,y],i)=>stars.insertAdjacentHTML('beforeend',`<button data-star="${i}" style="left:${x}%;top:${y}%" aria-label="نجمة">⭐</button>`));game.count=0;voice('rq-sleep')}
  if(k!==old)ctx.sound('tick');bar();wishes(true)
 }
 function bite(i){
  if(game.mode!=='eat'||me.act||game.fed>2)return;const like=i===fav;game.busy=true;me.open=0;act(me,'gulp',()=>{game.busy=false;if(game.fed>2){cared('eat');mode('')}});game.fed++;ctx.sound('squish');ctx.tone(like?660:440);
  view.burst(0,.75*me.f.size,.75,14,[['#ff5d5d','#fffaf2'],['#ff5d73','#5fe08a'],['#ff9f45','#5fc886'],['#7fb8ff','#fffaf2'],['#d79a5c','#7a4a2b'],['#ff8fc0','#fffaf2']][i],{up:2.6,spread:2.2,life:.7,size:.1});for(let k=1;k<3;k++)setTimeout(()=>gone||ctx.sound('plop'),k*210);
  if(like){tell('😋',1);voice('rq-yum',true)}hearts(like?2:1)
 }
 function teach(){
  const i=lesson(s,data.id),k=knows(s,data.id);card.classList.toggle('won',i<0);card.innerHTML=i<0?'<i>🏅</i>':`<i>${FACE[TRICKS[i].id]}</i>${guide(TRICKS[i].g,ctx.reduce)}<span>${Array.from({length:TIMES},(_,q)=>`<u class="${q<part(s,data.id)?'on':''}"></u>`).join('')}</span>`;
  tray.className='rqTray know';tray.innerHTML=TRICKS.map(t=>k>>t.i&1?`<button data-trick="${t.i}" aria-label="حركة ${t.i+1}">${FACE[t.id]}</button>`:`<b>${t.i===i?FACE[t.id]:'🔒'}</b>`).join('')
 }
 // الطفل خلّص رسمة: إذا هي حركة الدرس تنحسب، وإذا يعرفها يسويها، وغيرها يهز راسه.
 function drew(g){
  if(me.act||game.busy)return;
  if(P){const t=TRICKS[game.deck[game.count]];if(g!==t.g){act(me,'shake');ctx.sound('boing');return}game.count++;$('.frTix u').textContent=game.count;P.score(game.count*10);P.move([t.i+1,game.count]);act(me,t.id);ctx.sound('plop');ctx.tone(440+game.count%8*60);view.burst(me.x,1.4,me.z+.5,14,PARTY,{up:3.4,spread:3,life:.7});love(1);next();return}
  const i=lesson(s,data.id),t=TRICKS.find(q=>q.g===g),can=t&&knows(s,data.id)>>t.i&1;
  if(game.mode==='trick'&&i>=0&&TRICKS[i].g===g){const got=practice(s,data.id);D.keep(s);game.busy=true;ctx.sound('plop');ctx.tone(500+part(s,data.id)*120);act(me,TRICKS[i].id,()=>{game.busy=false;if(got){tell(FACE[TRICKS[i].id]+' 🎉',1.8);voice('rq-got');hearts(3);cared('trick');setTimeout(()=>gone||game.mode!=='trick'||teach(),900)}else yay(me,.5)});teach();if(got)card.querySelectorAll('u').forEach(u=>u.classList.add('on'));else hearts(1);return}
  if(can){perform(t.i);return}
  if(game.mode==='trick'){act(me,'shake');ctx.sound('boing')}
 }
 function perform(i){if(me.act||game.busy)return;act(me,TRICKS[i].id,()=>{yay(me,.4);if(game.mode==='trick'&&++game.shown===3&&!(s.m&doneBit('trick'))){hearts(1);cared('trick')}});ctx.sound('plop');ctx.tone(420+i*50)}
 function next(){card.innerHTML=`<i>${FACE[TRICKS[game.deck[game.count]].id]}</i>${guide(TRICKS[game.deck[game.count]].g,ctx.reduce)}`;card.classList.remove('in');void card.offsetWidth;card.classList.add('in')}
 game.shown=0;
 function toss(x,z){if(game.mode!=='play'||ballAt||me.to||me.act)return;game.busy=true;ballAt={x,z,t:0};ctx.sound('boing');me.a=0}
 function fetch(){walk(me,ballAt.x,ballAt.z+.1,()=>{if(!ballAt)return;ballAt.held=true;ctx.sound('plop');act(me,'jump',()=>walk(me,0,0,()=>{ballAt=null;toy.position.set(0,.3,near());game.busy=false;game.thrown++;hearts(1);yay(me,.8);ctx.tone(520+game.thrown*90);if(game.thrown>2){cared('play');mode('')}}))})}
 function pour(){if(game.mode!=='wash'||sprinkle>0||rain.hidden)return;rain.hidden=true;game.busy=true;sprinkle=2.2;ctx.sound('squish')}
 function twinkle(b){if(b.classList.contains('off'))return;b.classList.add('off');ctx.tone(TUNE[game.count]);if(++game.count===4)me.shut=.5;if(game.count>5){game.busy=true;me.shut=1;setTimeout(()=>{if(gone)return;stars.hidden=true;for(const k of [0,1100,2200])setTimeout(()=>gone||rise('💤',.55,1.35,.5,.5),k)},400);setTimeout(()=>{if(gone)return;game.busy=false;me.shut=0;game.night=false;hearts(2);act(me,'jump');voice('rq-morning');tell('☀️',1.6);cared('sleep');mode('')},4300)}}
 // ضغط غرض بالحديقة: الرفيق يروح له ويلعب فيه.
 const PLAY={rug:'spin',teddy:'dance',tree:'jump',moon:'spin',tramp:'flip',cake:'gulp',swing:'dance',rocket:'fly',kennel:'sit'};
 function visit(id){const b=things.get(id);if(!b||game.mode||me.act||me.to||b.fall)return;const [x,z]=SPOTS[id]||[-.1,-5];ctx.sound('tick');walk(me,clamp(x*.72,-1.9,1.9),z+(id==='rug'?0:1.75),()=>{b.st.hit=0;b.st.used=true;if(id==='moon')b.st.lit=!b.st.lit;view.burst(x,b.api.top||1.4,z+.4,16,b.api.bits||PARTY,{up:4,spread:2.6,life:.8});ctx.sound(id==='tramp'?'boing':'squish');act(me,PLAY[id],()=>{love(2);b.st.used=false;walk(me,0,0)})})}
 /* ---------- الإصبع ---------- */
 const ray=new T.Raycaster,ndc=new T.Vector2,aimAt=e=>{const r=cv.getBoundingClientRect();ndc.set((e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2);ray.setFromCamera(ndc,cam);return r},core=new T.Sphere(V(),1),touch=(e,k=1)=>{aimAt(e);core.center.set(me.x,me.y+.6*me.f.size,me.z);core.radius=.66*me.f.size*k;return ray.ray.intersectSphere(core,A)};
 let drag=null;
 const scrub=e=>{const p=touch(e,1.02);if(!p||game.foam>=22)return;const q=me.f.b.worldToLocal(p.clone());if(q.y<.2||foam.length&&foam[foam.length-1].position.distanceTo(q)<.14)return;const r=.1+Math.random()*.08;foam.push(mesh(small,toon('#ffffff'),me.f.b,q.x,q.y,q.z,r));game.foam++;ctx.tone(500+game.foam*22);if(game.foam%4===0){muds.pop()?.removeFromParent();ctx.sound('squish');view.burst(p.x,p.y,p.z+.1,5,['#ffffff','#dff4ff'],{up:1.6,spread:1.4,life:.6,size:.09,g:1})}me.squash=.25;if(game.foam>=22){for(const m of muds)m.removeFromParent();rain.hidden=false;voice('rq-rinse');yay(me,.6)}};
 const put=(e,h)=>{const r=hud.getBoundingClientRect();hold.hidden=false;hold.textContent=h;hold.style.left=e.clientX-r.left+'px';hold.style.top=e.clientY-r.top+'px'};
 const down=e=>{
  if(gone||over||drag||P&&P.time()<0)return;const food=e.target.closest?.('[data-food]');if(food){drag={id:e.pointerId,food:+food.dataset.food,x:e.clientX,y:e.clientY};e.preventDefault();try{box.setPointerCapture(e.pointerId)}catch{}put(e,FOODS[drag.food]);food.classList.remove('hot');return}
  if(e.target.closest?.('button'))return;e.preventDefault();drag={id:e.pointerId,pts:[[e.clientX,e.clientY]],on:!!touch(e)};try{box.setPointerCapture(e.pointerId)}catch{}if(game.mode==='wash'&&!game.busy){put(e,'🧽');scrub(e)}},
 move=e=>{if(!drag||e.pointerId!==drag.id)return;
  if(drag.food>=0){put(e,FOODS[drag.food]);const r=hud.getBoundingClientRect(),m=mouth();me.open=clamp(1.35-Math.hypot(e.clientX-r.left-m[0],e.clientY-r.top-m[1])/(r.height*.3),0,1);return}
  drag.pts.push([e.clientX,e.clientY]);if(drag.pts.length>400)drag.pts.shift();if(game.mode==='wash'){if(!game.busy){put(e,'🧽');scrub(e)}return}if(game.mode===''||game.mode==='trick'||P){const r=hud.getBoundingClientRect();line=drag.pts.map(p=>[p[0]-r.left,p[1]-r.top]);ink.setAttribute('points',line.map(p=>p.map(Math.round).join()).join(' '));if(drag.on&&!P&&!game.mode&&drag.pts.length%16===0){rise('💖',me.x+(Math.random()-.5),1.5,me.z+.5,.36);me.squash=.2}}},
 up=e=>{if(!drag||e.pointerId!==drag.id)return;const d=drag;drag=null;hold.hidden=true;ink.setAttribute('points','');
  if(d.food>=0){me.open=0;const r=hud.getBoundingClientRect(),m=mouth();if(Math.hypot(e.clientX-d.x,e.clientY-d.y)<14||Math.hypot(e.clientX-r.left-m[0],e.clientY-r.top-m[1])<r.height*.24)bite(d.food);return}
  if(e.type==='pointercancel'||game.mode==='wash'||game.mode==='eat'||game.mode==='sleep')return;
  if(game.mode==='play'){aimAt(e);const o=ray.ray,k=o.direction.y<-.02?-o.origin.y/o.direction.y:40,w=view.wide<.8?1.9:3.2;toss(clamp(o.origin.x+o.direction.x*k,-w,w),clamp(o.origin.z+o.direction.z*k,-4.2,.4));return}
  const g=gesture(d.pts);if(g==='tap'&&!P&&game.mode===''){if(d.on){if(knows(s,data.id)&1&&!me.act&&!me.to)perform(0);else{me.squash=.5;yay(me,.7);ctx.sound('squish')}love(1);return}aimAt(e);const hit=ray.intersectObjects([...things.values()].map(b=>b.o),true)[0];let o=hit?.object;while(o&&!o.userData.id&&o.parent)o=o.parent;if(o?.userData.id)visit(o.userData.id);return}
  if(g!=='tap'||game.mode==='trick'||P)drew(g)};
 box.addEventListener('pointerdown',down);box.addEventListener('pointermove',move);box.addEventListener('pointerup',up);box.addEventListener('pointercancel',up);
 const click=e=>{const b=e.target.closest('button');if(!b||gone)return;if(b.dataset.rq)game.busy||mode(game.mode===b.dataset.rq?'':b.dataset.rq);else if(b===want)game.busy||mode(wishNow);else if(b===rain)pour();else if(b.dataset.star)game.count<6&&twinkle(b);else if(b.dataset.trick)perform(+b.dataset.trick);else if(b.dataset.food&&!e.detail)bite(+b.dataset.food)};hud.addEventListener('click',click);
 const back=e=>{if(gone||P||!game.mode)return;e.preventDefault();game.busy=false;sprinkle=0;mode('')};document.addEventListener('gameback',back);
 const px=(x,y,z)=>{A.set(x,y,z).project(cam);return[(A.x+1)/2*hud.clientWidth,(1-A.y)/2*hud.clientHeight]},mouth=()=>px(me.x,me.y+.52*me.f.size,me.z+.55*me.f.size);
 // فقاعة اللي يبيه: ضغطة عليها تبدي على طول.
 function wishes(now=false){if(P)return;const on=!game.mode&&!me.to&&!me.act&&ready;want.hidden=!on;if(!on)return;const k=wish(s,data.id,day,view.time);if(k!==wishNow||now){wishNow=k;want.innerHTML=`<i>${k==='eat'?FOODS[fav]:ICONS[k]}</i>`;want.setAttribute('aria-label',NAMES[k]);for(const b of hud.querySelectorAll('[data-rq]'))b.classList.toggle('hot',b.dataset.rq===k)}const [x,y]=px(me.x+.62*me.f.size,1.32*me.f.size,me.z);want.style.left=clamp(x,40,hud.clientWidth-44)+'px';want.style.top=clamp(y,84,hud.clientHeight-150)+'px'}
 /* ---------- كل خطوة ---------- */
 function hear(){for(const p of P.peers()){const o=pals.get(p.slot)||pals.set(p.slot,cast(p.look,p.slot)).get(p.slot),d=p.mv?.d;o.off=p.off;if(!Array.isArray(d)||d.length<2||d===o.last)continue;o.last=d;const t=TRICKS[d[0]-1];if(t){act(o,t.id);o.n=d[1]}}}
 view.step=real=>{
  if((sayT-=real)<=0)say.classList.remove('on');
  if(P){hear();if(P.time()<0)return;if(!game.deck){game.deck=deck(P.rand(0));next();voice('rq-show',true)}if(P.time()>=P.len){if(!over){over=true;card.hidden=true;yay(me,9);P.score(game.count*10);P.done()}return}const l=Math.ceil(P.len-P.time()),t=$('.frTime');if(t.dataset.l!==String(l)){t.dataset.l=l;t.textContent='⏱️ '+l;t.classList.toggle('hurry',l<=10)}return}
  if(sprinkle>0){sprinkle-=real;for(let i=0;i<2;i++)view.burst((Math.random()-.5)*1.2,2.9,(Math.random()-.3)*.8,1,['#7fd3ff','#c8f0ff'],{up:.2,spread:.3,life:.55,size:.13,g:12});for(const m of foam)m.scale.multiplyScalar(Math.max(0,1-real*2.2));if(sprinkle<=0){for(const m of foam)m.removeFromParent();act(me,'shake',()=>{view.burst(0,1.1,.4,26,['#7fd3ff','#ffffff'],{up:4,spread:5,life:.7,size:.1});game.busy=false;hearts(2);cared('wash');mode('')})}}
  if(ballAt&&!ballAt.held){ballAt.t+=real;const k=Math.min(1,ballAt.t/.75);toy.position.set(ballAt.x*k,.3+Math.sin(PI*k)*2.1+(k===1?Math.abs(Math.sin((ballAt.t-.75)*7))*.6*Math.max(0,1-(ballAt.t-.75)):0),near()+(ballAt.z-near())*k);toy.rotation.x-=real*9;if(k===1&&!ballAt.run){ballAt.run=true;fetch()}}
  // لحاله: يسوي حركة يعرفها، أو يلوّح.
  if(!game.mode&&!me.to&&!me.act&&!drag&&(idle-=real)<0){idle=5+Math.random()*5;const k=knows(s,data.id),l=TRICKS.filter(t=>k>>t.i&1);if(l.length&&Math.random()<.7)act(me,l[Math.floor(Math.random()*l.length)].id);else act(me,'jump')}
 };
 function pose(o,dt,t,home){
  if(o.off){o.f.g.visible=o.shade.visible=false;if(o.f.ring)o.f.ring.visible=false;return}o.f.g.visible=o.shade.visible=true;if(o.f.ring)o.f.ring.visible=true;
  let run=0;if(o.to){const dx=o.to[0]-o.x,dz=o.to[1]-o.z,d=Math.hypot(dx,dz),st=3.6*dt;if(d<=st){o.x=o.to[0];o.z=o.to[1];o.to=null;const f=o.then;o.then=null;f?.()}else{o.x+=dx/d*st;o.z+=dz/d*st;o.a+=wrap(Math.atan2(dx,dz)-o.a)*Math.min(1,dt*12);run=1}}else o.a+=wrap(-o.a)*Math.min(1,dt*7);
  o.run+=(run-o.run)*Math.min(1,dt*12);if(o.act){o.k+=dt/SPAN[o.act]*o.speed;if(o.k>=1){o.act='';const f=o.done;o.done=null;f?.()}}o.joy=Math.max(0,o.joy-dt);o.squash=Math.max(0,o.squash-dt*1.5);
  const y=floor+(home&&!o.to&&pillow.visible?.36:0)+(home&&!o.to&&tub.visible?.14:0);o.y+=(y-o.y)*Math.min(1,dt*8);o.f.g.position.set(o.x,o.y,o.z);o.f.g.rotation.y=o.a;o.shade.position.set(o.x,o.y+.03,o.z);if(o.f.ring)o.f.ring.position.set(o.x,floor+.05,o.z);
  o.f.pose(t,{act:o.act,k:Math.min(1,o.k),run:o.run,joy:Math.min(1,o.joy*3),shut:o.shut>.9,open:o.open,squash:o.squash+(o.shut>.4?.12:0),wave:home&&t<3.4&&!P})
 }
 view.draw=(dt,t)=>{
  if(!ready&&!P&&t>.35&&!me.to&&!me.said){me.said=true;walk(me,0,0,()=>{ready=true;yay(me,data.hi?2.4:1.4);love(data.hi?4:2);voice(data.hi?'rq-back':'rq-hi',true);ctx.sound('squish');bar();wishes(true)})}
  pose(me,dt,t,true);if(P){const l=[...pals.values()];l.forEach((o,i)=>{[o.x,o.z]=[[[1.75,-1.3]],[[-1.75,-1.3],[1.75,-1.3]],[[-1.95,-1.2],[1.95,-1.2],[0,-3]]][Math.min(3,l.length)-1][i];pose(o,dt,t+i*.7,false);o.f.g.scale.setScalar(o.f.size*.82)})}
  if(ballAt?.held)toy.position.set(me.x+Math.sin(me.a)*.62*me.f.size,me.y+.42*me.f.size,me.z+Math.cos(me.a)*.62*me.f.size);
  for(const [id,b] of things){b.st.hit+=dt;b.st.useT=b.st.used?b.st.useT+dt:0;if(b.fall){b.vy-=22*dt;b.fall=Math.max(0,b.fall+b.vy*dt);b.o.position.y=b.fall;if(!b.fall){b.st.hit=0;ctx.sound('plop');view.burst(b.o.position.x,.3,b.o.position.z+.4,30,PARTY,{up:5,spread:5,life:1,size:.15})}}if(id==='moon'&&game.night)b.st.lit=true;b.api.tick?.(t,b.st,cam.quaternion,dt)}
  clouds.forEach((c,i)=>{c.position.x+=dt*.25;if(c.position.x>17)c.position.x=-17});
  for(let i=floats.length;i--;){const f=floats[i];f.t+=dt;if(f.t>1.4){f.m.removeFromParent();floats.splice(i,1);continue}f.m.position.set(f.x+Math.sin(f.t*5+i)*.08,f.y+f.t*.8,f.z);f.m.scale.setScalar(f.k*Math.min(1,f.t*6,(1.4-f.t)*4));f.m.quaternion.copy(cam.quaternion)}
  dim+=((game.night?1:0)-dim)*Math.min(1,dt*2.4);if(!P)light();
  // الكاميرا: قريبة منه، وبعيدة لما يركض ورا الكورة أو يروح لغرض.
  const tall=view.wide<.8,far=game.mode==='play'||me.to&&!game.mode||Math.abs(me.z)>.6,zoom=tall?1:view.wide<1.2?.98:1.02,p=P?A.set(0,3.1,tall?8.4:7.4):far?A.set(me.x*.2,3.9,tall?8.6:7.8):A.set(0,1.75,(({'':4.9,eat:4.9})[game.mode]||5.8)*(tall?1:.95)*zoom*(.8+me.f.size*.2)),q=1-Math.exp(-dt*3.2);camP??=p.clone();camP.lerp(p,camP&&t<.1?1:q);const look=P?A.set(0,tall?1.35:1.15,-.8):far?A.set(me.x*.3,tall?.7:.9,-1.6):A.set(0,(tall?.7:.78)+(game.mode==='sleep'?.45:0),0);if(t<.1)camL.copy(look);camL.lerp(look,q);cam.position.copy(camP);cam.lookAt(camL);wishes()
 };
 const lights=scene.children.filter(o=>o.isLight).map(o=>[o,o.intensity]),dome=scene.children.find(o=>o.renderOrder===-2),dawn=Object.fromEntries(['a','b','c'].map(k=>[k,dome.material.uniforms[k].value.clone()])),dusk={a:new T.Color('#0b0730'),b:new T.Color('#1f1660'),c:new T.Color('#4a3796')},fogDay=scene.fog.color.clone(),fogNight=new T.Color('#3a2b7a');let was=-1;
 function light(){if(Math.abs(dim-was)<.002)return;was=dim;for(const [o,k] of lights)o.intensity=k*(1-dim*.6);for(const k of 'abc')dome.material.uniforms[k].value.copy(C.copy(dawn[k]).lerp(dusk[k],dim));scene.fog.color.copy(fogDay).lerp(fogNight,dim);for(const c of clouds)c.visible=dim<.5}
 // للاختبار.
 Object.assign(game,{go:mode,mouth:()=>{const r=hud.getBoundingClientRect(),m=mouth();return[r.left+m[0],r.top+m[1]]},things:()=>[...things.keys()],visit,isReady:()=>ready,wish:()=>wishNow,others:()=>[...pals.values()].map(o=>({n:o.n||0,act:o.act})),fav:()=>fav});
 if(P)tray?.remove?.();bar();view.go();
 return{game,view,stop(){gone=true;ctx.title?.('');document.removeEventListener('gameback',back);view.stop()}}
}
