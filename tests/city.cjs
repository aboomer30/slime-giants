// مدينة السلايم. node tests/city.cjs walk | friends | app   — كل جزء بروحه.
// friends يحتاج wrangler dev tests/plaza-worker.mjs على 8784. ما يلمس الموقع المنشور.
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path'),assert=require('node:assert/strict'),R=path.join(__dirname,'..'),SHOT=process.env.SHOT,part=process.argv[2]||'walk';
const BLANK='<!DOCTYPE html><html lang="ar" dir="rtl"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><style>html,body{margin:0;height:100%}</style><div id="obby"></div></html>';
const srv=http.createServer((q,s)=>{const u=decodeURIComponent(q.url.split('?')[0]);if(u==='/blank'){s.writeHead(200,{'Content-Type':'text/html'});return s.end(BLANK)}const f=path.join(R,u==='/'?'index.html':u);if(!f.startsWith(R)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){s.writeHead(404);return s.end()}s.writeHead(200,{'Content-Type':{'.html':'text/html','.mjs':'text/javascript','.js':'text/javascript','.wasm':'application/wasm'}[path.extname(f)]||'application/octet-stream'});s.end(fs.readFileSync(f))});
(async()=>{await new Promise(r=>srv.listen(0,'127.0.0.1',r));const base=`http://127.0.0.1:${srv.address().port}`,errors=[],b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
try{
 const page=async([w,h],tiny=.12)=>{const c=await b.newContext({viewport:{width:w,height:h},hasTouch:true,isMobile:true,deviceScaleFactor:1}),p=await c.newPage();p.setDefaultTimeout(SHOT?40000:12000);p.on('pageerror',e=>errors.push(e.message));await p.route('https://**',r=>r.abort());if(!SHOT)await p.addInitScript(k=>Object.defineProperty(window,'devicePixelRatio',{value:k}),tiny);return p};
 const shot=(p,n)=>SHOT&&p.waitForTimeout(700).then(()=>p.screenshot({path:`${SHOT}/city-${n}.png`})),tap=(p,k)=>p.evaluate(k=>document.querySelector(`[data-ob=${k}]`).click(),k);
 const fits=p=>p.evaluate(()=>[...document.querySelectorAll('.ob button,.obPill,.obTip.on,.obCrew li,.obCode')].filter(e=>e.offsetParent&&getComputedStyle(e).visibility!=='hidden').map(e=>[e.textContent.slice(0,14),e.getBoundingClientRect()]).filter(([,r])=>r.left<-1||r.right>innerWidth+1).map(x=>x[0]));
 const lone=async(size,o={})=>{const p=await page(size);await p.goto(base+'/blank');await p.evaluate(async o=>{const {openObby}=await import('/obby/obby.mjs'),make=()=>window.__obby=openObby(document.getElementById('obby'),{look:o.look||{},muted:true,onHome:()=>window.home=1,onFinish:()=>['+10 ذهب'],friends:{url:o.url||'ws://127.0.0.1:1',nick:o.nick||'',hello:async()=>({device:String(o.i||0).repeat(16)})},city:{open:true,games:[['run','🏃','نطّة السلايم'],['stack','🎂','برج الكيك']],onDoor(d){window.went=d;__obby.close()}}});window.again=make;make()},o);return p};
 // يمشي للباب بالعصا نفسها: نلف الكاميرا له ونسحب لقدام.
 const go=async(p,id)=>{await p.evaluate(async id=>{const {DOORS}=await import('/obby/city.mjs'),d=DOORS.find(d=>d.id===id),t=__obby.test,q=t.world.p;t.pilot(()=>[d.pad.x-q.x,d.pad.z-q.z,false])},id)};

 if(part==='walk'){
  const sizes=[[390,844],[320,568],[820,1180],[844,390]],all=await Promise.all(sizes.map(s=>lone(s)));
  for(const [i,p] of all.entries()){await p.waitForFunction(()=>__obby.test.town);await p.waitForTimeout(300);assert.deepEqual(await fits(p),[],'city '+sizes[i]);await shot(p,'start'+sizes[i][0]);
   const low=await p.evaluate(()=>__obby.test.feet()/innerHeight),top=await p.evaluate(()=>document.querySelector('.obJump').getBoundingClientRect().top/innerHeight);assert(low<top+.1,'fingers cover the player '+sizes[i])}
  const [p,q,k,l]=all;
  // إصبع على اليسار يمشّي، وسحب اليمين يلف الكاميرا وتبقى ملفوفة.
  const cdp=await p.context().newCDPSession(p),touch=(type,...pts)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:pts.map(([id,x,y])=>({id,x,y}))}),me=()=>p.evaluate(()=>({...__obby.test.world.p,yaw:__obby.test.yaw}));
  const a=await me();await touch('touchStart',[1,90,700]);await touch('touchMove',[1,90,645]);await p.waitForFunction(z=>__obby.test.world.p.z<z-.5,a.z);const c=await me();await touch('touchEnd');
  await touch('touchStart',[2,330,300]);await touch('touchMove',[2,250,300]);await touch('touchEnd');await p.waitForTimeout(1200);assert(Math.abs((await me()).yaw-c.yaw)>.3,'camera turns and stays');
  // كل باب يفتح لعبته بالوقوف بدايرته.
  for(const [t,id] of [[p,'wear'],[q,'giants'],[k,'trader'],[l,'lab']]){await go(t,id)}for(const [t,id] of [[p,'wear'],[q,'giants'],[k,'trader'],[l,'lab']])await t.waitForFunction(id=>window.went===id,id);
  // سيارة التوصيل واقفة بالساحة، ودايرتها تفتح لعبتها.
  await l.evaluate(()=>{window.went='';again()});await go(l,'arc:car');await l.waitForFunction(()=>window.went==='arc:car');
  // يرجع قدام نفس الباب وما يدخله مرة ثانية بروحه.
  await p.evaluate(()=>{window.went='';again()});await p.waitForTimeout(1600);const near=await p.evaluate(async()=>{const {DOORS}=await import('/obby/city.mjs'),d=DOORS.find(d=>d.id==='wear'),q=__obby.test.world.p;return[Math.hypot(q.x-d.pad.x,q.z-d.pad.z),window.went]});assert(near[0]<4.5&&near[1]==='',near.join());
  await go(p,'arcade');await p.waitForSelector('[data-door="arc:run"]');assert.deepEqual(await fits(p),[]);await shot(p,'arcade');await tap(p,'walk');await p.waitForTimeout(1500);assert(!await p.isVisible('[data-door="arc:run"]'),'reopened by itself');
  await q.evaluate(()=>{again()});await go(q,'jump');await q.waitForSelector('[data-ob=go0]');await shot(q,'jump');await q.tap('[data-ob=city]');await q.waitForFunction(()=>__obby.test.town);
  // النطاطة، وطيحة بالبحر يرجع منها للبداية.
  await k.evaluate(()=>{window.went='';again();window.high=0;const t=__obby.test;t.pilot(()=>{const p=t.world.p;high=Math.max(high,p.y);return[-p.x,-p.z,false]})});await k.waitForFunction(()=>high>3);
  await k.evaluate(()=>{const t=__obby.test;t.pilot(null);Object.assign(t.world.p,{x:0,z:21,y:-5,vy:-3,ground:-1})});await k.waitForFunction(()=>{const w=__obby.test.world;return w.falls>0&&!w.p.dead&&w.p.ground===0});
  await k.evaluate(()=>{const w=__obby.test.world,o=w.path.at(-1);Object.assign(w.p,{x:o.x,z:o.z,y:o.y+.4,vx:0,vy:0,vz:0,ground:-1})});await k.waitForFunction(()=>/فوق المدينة/.test(document.querySelector('.obTip').textContent));await shot(k,'top');
  await tap(k,'home');await k.waitForFunction(()=>window.home===1);console.log('four sizes, walking, camera, seven doors, coming back, trampoline and sea OK')
 }
 if(part==='friends'){
  const url=`ws://127.0.0.1:8784/api/race?lab=city${Date.now()}`,L=[{},{skin:'#c58b5e',hood:false,hair:'#241038',cloth:'#ff4fa3',long:true,pet:'#ff8fd0'},{cloth:'#4b7bff',head:'bear',pat:'stars',pet:'#ffd23f'}],all=await Promise.all([['نورة',[390,844]],['فهد',[320,568]],['لولو',[820,1180]]].map(([nick,s],i)=>lone(s,{url,nick,i:i+1,look:L[i]}))),[a,k,c]=all;
  await a.tap('[data-ob=crowd]');await a.tap('[data-ob=open]');await a.waitForSelector('.obCode');const code=(await a.textContent('.obCode')).replace(/\D/g,'');assert.equal(code.length,4);assert.deepEqual(await fits(a),[]);await shot(a,'code');await tap(a,'walk');
  for(const p of [k,c]){await p.tap('[data-ob=crowd]');await p.fill('.obCard input',code)}for(const p of all)await p.waitForFunction(()=>__obby.test.pals.size===2);assert.equal(await a.textContent('[data-crowd]'),'3 من 4');assert(await k.evaluate(()=>__obby.test.town&&!document.querySelector('.obCard.on')),'walks straight in');
  // اللي توه دخل يشوف الواقفين على طول، بدون ما ينتظر حركتهم.
  for(const p of all)await p.waitForFunction(()=>[...__obby.test.pals.values()].every(f=>f.track.q.length&&f.body.visible),null,{timeout:3000});for(const p of all)assert.deepEqual(await fits(p),[],'top bar with friends');assert(await k.evaluate(()=>[...__obby.test.pals.values()].every(f=>!f.track.q.length||Math.hypot(f.track.q.at(-1).x-__obby.test.world.p.x,f.track.q.at(-1).z-__obby.test.world.p.z)>.9)),'standing inside each other');
  // يشوفون بعض يمشون.
  await k.evaluate(()=>{const q=__obby.test.world.p;__obby.test.pilot(()=>[-3-q.x,6-q.z,false])});const id=await k.evaluate(()=>__obby.test.race.room.me),seen=(p,id)=>p.evaluate(id=>{const f=__obby.test.pals.get(id);return f&&{x:f.g.position.x,z:f.g.position.z,body:f.body.visible,shown:f.g.visible}},id);
  await a.waitForFunction(id=>{const f=__obby.test.pals.get(id);return f.body.visible&&Math.hypot(f.g.position.x+3,f.g.position.z-6)<.8},id);await shot(a,'friends');await shot(c,'friends-pad');
  await tap(k,'talk');await tap(k,'say1');await a.waitForFunction(id=>!!__obby.test.pals.get(id).say,id);
  // فهد دخل باب لعبة: اتصاله باقي، واسمه فوق البيت، ويرجع لنفس الغرفة.
  await go(k,'lab');await k.waitForFunction(()=>window.went==='lab');await a.waitForFunction(id=>__obby.test.race.room.players.find(p=>p.id===id).in===5&&!__obby.test.pals.get(id).body.visible,id);await a.waitForTimeout(300);assert((await seen(a,id)).shown,'name above the house');await shot(a,'busy');
  await tap(a,'crowd');assert.match(await a.textContent('.obCrew'),/مصنع السلايم/);await tap(a,'walk');
  // سباق يبدأه أي واحد بالمدينة، واللي داخل لعبة ما ينسحب.
  await go(c,'jump');await c.waitForSelector('[data-ob=begin]');assert.deepEqual(await fits(c),[]);await shot(c,'race');await tap(c,'pick1');await c.waitForFunction(()=>document.querySelector('[data-ob=pick1]')?.getAttribute('aria-pressed')==='true');await tap(c,'begin');
  for(const p of [a,c])await p.waitForFunction(()=>__obby.test.race?.on&&!__obby.test.town&&__obby.test.race.said===-1);assert.equal(await a.evaluate(()=>__obby.test.world.stage.name),'معمل الحلاوة');
  await k.evaluate(()=>again());await k.waitForFunction(()=>__obby.test.town&&__obby.test.pals.size===2);await a.waitForFunction(id=>__obby.test.race.room.players.find(p=>p.id===id).in===0,id);assert(await k.evaluate(()=>!__obby.test.race.on),'pulled into the race');
  // لولو ترجع بنص السباق، ونورة توصل، وبعدها يلتقون بالمدينة.
  await tap(c,'home');await c.waitForSelector('[data-ob=city]');await tap(c,'city');await c.waitForFunction(()=>__obby.test.town);await a.waitForTimeout(6200);
  await a.evaluate(()=>{const w=__obby.test.world,o=w.path.at(-1);Object.assign(w.p,{x:o.x,y:o.y+.2,z:o.z,vx:0,vy:0,vz:0,ground:-1})});await a.waitForFunction(()=>__obby.test.race.room.phase==='result');await a.waitForSelector('.obCard.on [data-ob=city]');assert.match(await a.textContent('.obCard'),/أنت الأول/);assert.deepEqual(await fits(a),[]);await shot(a,'result');await tap(a,'city');
  const other=await a.evaluate(()=>__obby.test.race.room.me);for(const p of [k,c])await p.waitForFunction(id=>__obby.test.pals.get(id).body.visible&&__obby.test.pals.get(id).in===0,other);
  // تلفون انقفل ورجع، وبعدها خروج.
  await c.evaluate(()=>__obby.test.link.look(false));await a.waitForFunction(()=>__obby.test.race.room.players.some(p=>p.off));await c.evaluate(()=>__obby.test.link.look(true));await a.waitForFunction(()=>!__obby.test.race.room.players.some(p=>p.off));
  await tap(k,'crowd');await tap(k,'out');assert(await k.evaluate(()=>__obby.test.town&&!__obby.test.race));await a.waitForFunction(()=>__obby.test.pals.size===1);await tap(a,'home');await a.waitForSelector('[data-ob=leave]');console.log('city room, seeing friends, name above a game, race from the city, back and leaving OK')
 }
 if(part==='app'){
  const p=await page([390,844]);await p.goto(base+'/#city');await p.fill('#accName','تجربة');await p.evaluate(()=>[...document.querySelectorAll('#quickStart button')].find(b=>/ابدأ|يلا|العب|دخول|ادخل/.test(b.textContent)).click());await p.waitForTimeout(700);
  if(await p.evaluate(()=>!!document.querySelector('#closet.on')))await p.evaluate(()=>document.querySelector('#avSave').click());
  await p.waitForFunction(()=>__sg.game?.test?.town);console.log('new player lands in the city');
  const via=async(id,sel)=>{await p.evaluate(()=>__sg.game.test.town);await p.evaluate(async id=>{const {DOORS}=await import('/obby/city.mjs');__sg.game.test.door(DOORS.findIndex(d=>d.id===id))},id);await p.waitForSelector(sel);await p.waitForTimeout(250)},back=async()=>{/* المصنع سهمه نفسه يرجع للمدينة، عشان ما يغطي زر على الأدوات */const exit=await p.isVisible('#factory.on')?'.fBack':'#toCity';assert(await p.isVisible(exit),'no way back');await p.evaluate(q=>document.querySelector(q).click(),exit);await p.waitForFunction(()=>__sg.game?.test?.town);assert(!await p.isVisible('#toCity'))};
  await via('lab','#factory.on');await shot(p,'app-lab');await back();await via('wear','#closet.on');await back();await via('trader','#world.on');await shot(p,'app-trader');await back();await via('ludo','#plaza.on');await p.evaluate(()=>__sg.show('hub'));await shot(p,'app-hub');await back();
  await via('arcade','[data-door="arc:stack"]');assert.equal(await p.locator('[data-door]').count(),17);await shot(p,'app-hall');await p.evaluate(()=>document.querySelector('[data-door="arc:stack"]').click());await p.waitForSelector('#arcade.on #arcGo');assert(await p.isVisible('#toCity'));await p.tap('#arcBack');await p.waitForFunction(()=>__sg.game?.test?.town);
  await via('arc:hunt','.hnMap');assert(await p.isVisible('#toCity'));await shot(p,'app-hunt');await back();
  await via('giants','#play.on');assert(!await p.isVisible('#toCity'),'button over the level');await p.evaluate(()=>__sg.show('hub'));await back();
  await p.evaluate(()=>document.querySelector('[data-ob=home]').click());await p.waitForSelector('#hub.on');await p.evaluate(()=>__sg.show('games'));await p.waitForSelector('.arcList');assert.equal(await p.locator('.arcList [data-city]').count(),0,'المدينة مرة وحدة، بالرئيسية');await shot(p,'app-games');await p.evaluate(()=>__sg.show('hub'));await p.tap('#tiles [data-city]');await p.waitForFunction(()=>__sg.game?.test?.town);console.log('every door opens its game and the way back works')
 }
 assert.deepEqual(errors,[])
}catch(e){console.log('errors',errors.slice(0,4));throw e}finally{await b.close();srv.close()}})().catch(e=>{console.log(e.stack.slice(0,900));process.exit(1)});
