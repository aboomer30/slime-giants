// زر الرجوع: من كل شاشة وكل غرفة وكل لعبة يرجع خطوة وحدة للمكان اللي قبلها بالضبط، مو للرئيسية. حسابات وهمية وقاعدة بالذاكرة، بدون أي خدمة برّا.
// node tests/back.cjs [390x844] [mix|pages|pals|games|worlds]   (بدون جزء = كلهم)
const {chromium}=require('playwright'),{DatabaseSync}=require('node:sqlite'),fs=require('fs'),path=require('path'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const root=path.join(__dirname,'..'),dist=path.join(root,'dist'),url='https://slime-giants.pages.dev/',only=process.argv[3];
const mime={html:'text/html',mjs:'text/javascript',js:'text/javascript',mp3:'audio/mpeg',png:'image/png',txt:'text/plain'};
const sizes=[[320,692],[390,844],[820,1180],[844,390]].filter(s=>!process.argv[2]||process.argv[2]===s.join('x'));
const BACK={closet:'#lookBack',world:'#worldBack',factory:'.fBack',arcade:'#arcBack',party:'#ptBack',plaza:'#sqBack',me:'#me [data-back]',atlas:'#atlas [data-back]',champ:'#champ [data-back]',mp:'#mpBack'};
(async()=>{
 const worker=(await import('data:text/javascript;base64,'+fs.readFileSync(path.join(root,'_worker.js')).toString('base64'))).default,browser=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 try{for(const[w,h]of sizes){
  const tag=`${w}x${h}`,db=new DatabaseSync(':memory:');db.exec(fs.readFileSync(path.join(root,'schema.sql'),'utf8'));let steps=0;
  const prepare=(q,args=[])=>{const st=db.prepare(q);return{bind:(...a)=>prepare(q,a),run:()=>st.run(...args),first:()=>st.get(...args),all:()=>({results:st.all(...args)})}},env={GIFTS:{prepare,batch:jobs=>jobs.map(x=>x.run())}};
  const send=(route,body)=>worker.fetch(new Request(url.slice(0,-1)+route,{method:'POST',headers:{Origin:url.slice(0,-1),'Content-Type':'application/json','Content-Length':String(Buffer.byteLength(body))},body}),env);
  const make=async(nick,shop)=>{const auth=crypto.randomBytes(32).toString('hex'),k=n=>crypto.randomBytes(n).toString('hex');for(const [r,d] of [['save',{rev:0,body:k(64),op:k(16)}],['panel',{rev:1,stats:{done:1,made:1,sold:0,coins:1,gems:0,items:[]},received:[]}]])assert.equal((await send('/api/cloud/'+r,JSON.stringify({auth,...d}))).status,200);
   const call=async(action,d={})=>{const r=await send('/api/cloud/crew',JSON.stringify({auth,action,home:{shop},...d}));return{status:r.status,...await r.json().catch(()=>({}))}},face={b:'round',ey:'round',hd:'cat',mo:'smile',hn:'',out:'hoodie',hat:'',acc:'',sk:1,hc:2,col:3};assert.equal((await call('on',{card:{nick,face}})).status,200);return{player:(await call('list')).id}};
  const L=(t,c,x={})=>({t,c,seed:7,g:[],...x}),one=await make('فستق',{k:3,st:'royal',l:4,pl:'sea',t:[L('jelly','#ff5c8a'),null,null,null],b:null,fm:{l:4,p:[1,22,13,24,5,26,7,0,21,2]}}),two=await make('توت',{k:1,st:'mint',pl:'park',t:[L('clear','#5ef0bf'),null,null,null],b:null});
  const ctx=await browser.newContext({viewport:{width:w,height:h},hasTouch:true,isMobile:true,reducedMotion:'reduce',locale:'ar-KW'}),p=await ctx.newPage(),errors=[];p.setDefaultTimeout(20000);p.on('pageerror',e=>errors.push(e.message));p.on('dialog',d=>d.accept());
  // ولا اتصال غرف يطلع برّا: ينمسك هني وينعد.
  let sockets=0;await p.routeWebSocket(/.*/,w=>{sockets++;w.close()});
  await p.route('**/*',async r=>{const u=new URL(r.request().url());if(u.origin+'/'!==url)return r.abort();if(u.pathname.startsWith('/api/')){const x=await send(u.pathname,r.request().postData()||'{}');return r.fulfill({status:x.status,contentType:'application/json',body:await x.text()})}
   const f=path.join(dist,u.pathname==='/'?'index.html':u.pathname);return fs.existsSync(f)?r.fulfill({contentType:mime[f.split('.').pop()]||'application/octet-stream',body:fs.readFileSync(f)}):r.fulfill({status:404,body:''})});
  const S=(f,a)=>p.evaluate(f,a),tap=async q=>{await p.waitForSelector(q,{state:'attached'});await p.locator(q).first().dispatchEvent('click')},at=()=>S(()=>__sg.at),room=()=>S(()=>__sg.fac?.test.room);
  const is=async(want,sel,why='')=>{await p.waitForFunction(k=>__sg.at===k,want,{timeout:15000}).catch(async()=>assert.fail(`${tag} ${why}: المفروض «${want}» وهو «${await at()}» والدرب ${JSON.stringify(await S(()=>__sg.trail))}`));if(sel)await p.waitForSelector(sel,{timeout:15000}).catch(async()=>assert.fail(`${tag} ${why}: «${want}» بدون ${sel}`))};
  // ضغطة حقيقية على زر الرجوع اللي قدامه: لازم يبين، وما يغطيه شي.
  // هدية أو رسالة طلعت بروحها: الطفل يسكّرها أول.
  const shut=async()=>{if(await S(()=>document.querySelector('#gov').classList.contains('on'))){if(process.env.LOG)console.log(tag,'نافذة',await p.innerText('#gov h2').catch(()=>''));await S(()=>document.querySelector('#gov').classList.remove('on'))}};
  const back=async(want,sel)=>{await shut();const from=await at(),q=BACK[await S(()=>document.querySelector('.scr.on').id)];const b=p.locator(q).first();await b.waitFor();const top=await b.evaluate(e=>{const r=e.getBoundingClientRect(),t=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return e===t||e.contains(t)||t?.className||t?.id||t?.tagName});assert.equal(top,true,`${tag} زر الرجوع مغطى بـ${from}: ${top}`);await b.tap();await is(want,sel,'رجوع من '+from);steps++};
  const home=()=>S(()=>__sg.show('hub')),to=async(q,want,sel)=>{await tap(q);await is(want,sel,'دخول '+q)};
  // الضيف بدون حساب: اللعبة ترجع للقايمة، والقايمة لصفحة البداية.
  if(!only||only==='games'){await p.goto(url+'#games');await is('games');await p.tap('.gTabs [data-gt=fast]');await to('#plaza [data-arc=run]','arc run','#arcGo');await back('games');await back('acc');await p.goto('about:blank')}
  await p.goto(url);await p.waitForSelector('#acc.on');
  await p.tap('[data-isle=quick]');await p.waitForSelector('#hub.on');
  await S(()=>{const s=__sg.S,L=(t,c,x={})=>({n:'سلايم',c,t,q:100,g:[],a:1,gl:1,w:0,seed:7,...x});Object.assign(s,{coins:90000,gems:900,done:7,tour:9});s.sl=[L('jelly','#ff66aa'),L('fluffy','#9fe0ff'),L('butter','#ffe06a')]});
  const part=k=>!only||only===k;
  if(part('mix')){
  // المحل من الرئيسية: رجوع وحدة للرئيسية. ومن المصنع للمتجر: يرجع للمصنع.
  await to('#payRow [data-go=shop]','factory shop','.fShop');await back('hub');
  await to('#tiles [data-go=factory]','factory mix','.fJar');await tap('.fNav [data-room=shop]');await is('factory shop','.fShop');await tap('.fNav [data-room=mine]');await is('factory mine','.mBuy');await back('factory shop','.fShop');await back('factory mix','.fJar');await back('hub');
  // المتجر ← الملابس ← المتجر: نفس القسم اللي كان فيه.
  await to('#tiles [data-go=factory]','factory mix','.fJar');await tap('.fNav [data-room=shop]');await tap('[data-aisle=p]');await p.waitForSelector('[data-aisle=p][aria-selected=true]');await to('.fChips [data-go=closet]','closet','#lookBack');await back('factory shop','[data-aisle=p][aria-selected=true]');await back('factory mix','.fJar');await back('hub');
  // خطوات الخلط: كل ضغطة خطوة ورا، لين أول الخلط.
  const ph=k=>p.waitForFunction(k=>__sg.fac.test.ph===k,k),fb=async k=>{await p.waitForTimeout(120);await p.locator('.fBack').tap();steps++;await ph(k)};
  await S(()=>__sg.S.fac.w=20);await to('#tiles [data-go=factory]','factory mix','.fJar');await ph('glue');await tap('[data-pick="g:white"]');await ph('add');await p.waitForFunction(()=>!document.querySelector('.fTray').inert);await fb('glue');await tap('[data-pick="g:white"]');await ph('add');await tap('[data-next]');await ph('color');await tap('[data-drop]');await fb('add');assert.equal(await S(()=>__sg.fac.test.R.d),'');
  await tap('[data-next]');await ph('color');await tap('[data-drop]');await tap('[data-next]');await ph('bits');await fb('color');await tap('[data-drop]');await tap('[data-next]');await ph('bits');await tap('[data-next]');await ph('act');await fb('bits');await tap('[data-next]');await ph('act');await tap('[data-pick="k:norm"]');await ph('stir');await S(()=>__sg.fac.test.stir(.4));await fb('act');assert.equal(await S(()=>__sg.fac.test.R.k),'');
  await tap('[data-pick="k:norm"]');await ph('stir');const made=await S(()=>__sg.S.sl.length);await S(()=>__sg.fac.test.stir(1));await ph('dress');assert.equal(await S(()=>__sg.S.sl.length),made+1);await tap('[data-next]');await ph('done');await fb('dress');await tap('[data-next]');await ph('done');await tap('[data-bow]');await ph('dress');await fb('done');await fb('dress');await fb('glue');assert.equal(await S(()=>__sg.S.sl.length),made+1,'السلايم انحفظ');await back('hub');
  // محلي: القوايم داخل بعض، والتصوير، ومن داخل المحل لبرّا، والمكاين.
  await S(()=>__sg.show('shop'));await is('factory shop','.fShop');await tap('.fNav [data-room=mine]');await tap('.mBuy');await tap('.fAsk [data-yes]');await p.waitForSelector('.mTub');
  await tap('[data-mroom=kiosk]');await p.waitForSelector('.mSheet .mMine');await tap('.mMine [data-site]');await p.waitForSelector('.mSite');assert.equal(await p.getAttribute('.mSheet .x','aria-label'),'رجوع');await tap('.mSheet .x');await p.waitForSelector('.mSheet .mMine');await tap('.mNew [data-site]');await p.waitForSelector('.mSite');await tap('.mSheet .x');await p.waitForSelector('.mSheet .mMine');assert.equal(await p.getAttribute('.mSheet .x','aria-label'),'سكّر');await tap('.mSheet .x');await p.waitForSelector('.mSheet',{state:'detached'});
  await tap('[data-mroom=shoot]');await p.waitForSelector('.mShut');await back('factory mine','.mTub');await tap('[data-door]');await p.waitForSelector('[data-door][aria-label="اطلع وشوف محلك"]');await back('factory mine','[data-door][aria-label="ادخل محلك"]');
  await tap('[data-mroom=mach]');await is('factory mach');await back('factory mine','.mTub');
  await back('factory shop','.fShop');await back('hub');
  // المزرعة والقدر، والكبير، والحفلة، والألبوم وسلايم منه.
  await S(()=>__sg.show('factory'));await tap('.fNav [data-room=farm]');await is('factory farm','[data-gpot]');await tap('[data-gpot]');await p.waitForSelector('[data-gfarm]');await back('factory farm','[data-gpot]');await tap('.fNav [data-room=big]');await is('factory big','[data-box]');await tap('.fNav [data-room=book]');await is('factory book','[data-mine]');await tap('[data-mine]');await is('factory mix');await ph('done');await back('factory book','[data-mine]');await back('factory big');await back('factory farm');await back('factory mix');
  await tap('[data-feast]');await is('factory feast');await back('factory mix');
  await home()
  }
  if(part('pages')){
  // شكلي ورفيقي والهدايا وحسابي: كل صفحة ترجع للي قبلها.
  await to('#tiles [data-go=closet]','closet');for(const k of ['pets','home']){await to(`#closet [data-lookt=${k}]`,k==='home'?'house':'world '+k);await back('closet','[data-lookt=mine][aria-pressed=true]')}
  await back('hub');
  await to('#tiles [data-tr]','world treasure');await S(()=>document.querySelector('[data-isle=season]')||document.querySelector('#worldBody').insertAdjacentHTML('beforeend','<button data-isle="season"></button>'));await to('[data-isle=season]','world season');await back('world treasure');await back('hub');
  await to('#hub [data-go=me]','me');await to('#medal','world vip');await back('me');await back('hub');
  await S(()=>document.querySelector('#hub').insertAdjacentHTML('beforeend','<button id="tAtlas" data-isle="atlas"></button><button id="tMp" data-go="mp"></button><button id="tChamp" data-go="champ"></button>'));for(const [q,k] of [['#tAtlas','atlas'],['#tMp','mp'],['#tChamp','champ']]){await to(q,k);await back('hub')}
  // المرحلة: الطلعة ترجع للي قبلها.
  await S(()=>__sg.startLevel(1));await p.waitForSelector('#play.on');await p.waitForSelector('#ov [data-a=back]',{state:'attached'});await tap('#ov [data-a=back]');await is('hub')
  }
  if(part('pals')){
  // ربعي: حساب، ربع، محل صاحبه، مزرعته، وسيارة التوصيل.
  await S(()=>__sg.show('me'));await S(()=>document.querySelectorAll('.meFold').forEach(d=>d.open=true));await tap('#linkCloud');await p.fill('#regName','back-kid');await tap('#createCloud');await p.waitForSelector('#meSince bdi');await home();await to('#tiles [data-club=open]','world friends');await tap('[data-club=on]');await p.waitForSelector('[data-paladd]');
  const me=db.prepare("SELECT player FROM crew WHERE enabled=1 AND player NOT IN(?,?)").get(one.player,two.player).player;for(const f of [one,two]){const [a,b]=[me,f.player].sort();db.prepare('INSERT INTO bonds(a,b,sender,accepted) VALUES(?,?,?,1)').run(a,b,me)}
  await home();await to('#tiles [data-club=open]','world friends',`[data-club=shop][data-peer="${one.player}"]`);await tap(`[data-club=shop][data-peer="${one.player}"]`);await is('factory street','.sName');assert.match(await p.innerText('.sName'),/فستق/);await tap('[data-palfarm]');await p.waitForSelector('.gDrop');await back('factory street','.sName');assert.match(await p.innerText('.sName'),/فستق/);await tap('[data-next]');await p.waitForFunction(()=>/توت/.test(document.querySelector('.sName').textContent));await p.locator('.fBack').tap();steps++;await p.waitForFunction(()=>/فستق/.test(document.querySelector('.sName')?.textContent));await back('world friends');await back('hub');
  await S(()=>__sg.show('factory'));await tap('.fNav [data-room=mine]');await tap('.mStreet[data-street]');await is('factory street','.sCard[data-visit]');await tap('.sCard[data-visit]');await p.waitForSelector('.sName');const who=await p.innerText('.sName span');await tap('[data-party]');await is('party','[data-pt=open]');await back('factory street','.sName');assert.equal(await p.innerText('.sName span'),who);await back('factory street','.sCard[data-visit]');await back('factory mine');await back('factory mix');await back('hub');
  // إضافة صاحب: من الكاميرا يرجع لصفحة الأرقام، مو يسكّر.
  await to('#tiles [data-club=open]','world friends','[data-paladd]');await tap('[data-paladd]');await p.waitForSelector('#gov.on');const pad=()=>p.locator('#gov button',{hasText:'📷'}),title=await p.innerText('#gov h2');await pad().first().dispatchEvent('click');await p.waitForSelector('#scanNote',{state:'attached'});await tap('#gov [data-close]');await p.waitForFunction(t=>document.querySelector('#gov').classList.contains('on')&&document.querySelector('#gov h2')?.textContent===t&&!document.querySelector('#scanNote'),title);assert.equal(await pad().count(),1);steps++;
  await S(()=>document.querySelector('#gov').classList.remove('on'));await home()
  }
  if(part('games')){
  // كل الألعاب: القايمة ← صفحة اللعبة ← اللعب ← صفحة اللعبة ← القايمة ← الرئيسية.
  await to('#tiles [data-go=games]','games');await tap('.allGames');await p.waitForFunction(()=>document.querySelectorAll('#plaza [data-arc]').length>12);const ids=await S(()=>[...new Set([...document.querySelectorAll('#plaza .scr,#plaza [data-arc]')].map(b=>b.dataset.arc))].filter(k=>k&&k!=='obby'));assert(ids.length>=8,ids.join());
  for(const id of ids){const go=id==='jobs'?'[data-job="0"]':'#arcGo';await to(`#plaza [data-arc=${id}]`,'arc '+id,go);await tap(go);await p.waitForFunction(()=>__sg.game||document.querySelector('#arcHost canvas'));await p.waitForTimeout(250);await back('arc '+id,go);await back('games')}
  // نقطة على خريطة المراحل، والكراج، وألبوم البحر.
  for(const [id,q] of [['track','[data-arc=car],#carShop,[data-shopcar]'],['sea','#seaBook']]){await to(`#plaza [data-arc=${id}]`,'arc '+id,'#arcGo');if(await p.locator('#arcHost '+q.split(',').join(',#arcHost ')).count()){await tap('#arcHost '+q.split(',').join(',#arcHost '));await p.waitForSelector('#arcGo',{state:'detached'});await p.waitForTimeout(300);await back('arc '+id,'#arcGo')}await back('games')}
  // مع الربع من صفحة لعبة يرجع لها، وطاولة ورق أو لودو ترجع للقايمة.
  await to('#plaza [data-arc=run]','arc run','#arcGo');await to('#arcHost [data-party=run]','party','[data-pt=open]');await back('arc run','#arcGo');await back('games');
  await back('hub')
  }
  if(part('worlds')){
  // مدينة الملاهي: لعبة داخلها ← المدينة ← بناء القطار ← المدينة.
  await S(()=>__sg.show('games'));await S(()=>document.querySelector('#plaza').insertAdjacentHTML('beforeend','<button id="tFair" data-arc="fair"></button>'));await to('#tFair','arc fair','#arcGo');await tap('#arcGo');const g3=t=>p.waitForFunction(t=>document.querySelector('.arcCanvas')?.state&&(!t||document.querySelector('.arcCanvas').state().phase===t),t);await g3();await S(()=>document.body.insertAdjacentHTML('beforeend','<button id="tPark" data-arc="park"></button>'));await to('#tPark','arc park','#arcGo');await tap('#arcGo');await g3('build');await tap('[data-do=ride]');await g3('ride');await back('arc park');await g3('build');await back('arc park','#arcGo');await back('arc fair');await g3();assert.equal(await p.locator('#arcGo').count(),0,'يرجع داخل المدينة مو صفحتها');await back('arc fair','#arcGo');await back('games');await home();
  // المدينة: كل باب يرجع للمدينة، مو للرئيسية.
  await to('#tiles [data-city]','city','.ob');await p.waitForFunction(()=>document.querySelector('.ob.city'));
  for(const [go,want] of [["__sg.show('factory')",'factory mix'],["document.querySelector('#tBall').click()",'arc ball'],["__sg.show('closet')",'closet']]){await S(()=>document.querySelector('#tBall')||document.body.insertAdjacentHTML('beforeend','<button id="tBall" data-arc="ball"></button>'));await S(go);await is(want);await p.waitForTimeout(200);await back('city','.ob.city')}
  await tap('.ob [data-ob=home]');await is('hub');
  // تحدي القفز: مراحلي ← القايمة ← الألعاب.
  await S(()=>__sg.show('games'));await to('#plaza [data-arc=obby]','obby','[data-ob=go0]');const card=q=>p.waitForSelector(`.obCard.on ${q}`);await tap('[data-ob=mine]');await card('[data-ob=slot0]');await tap('[data-ob=slot0]');await p.waitForSelector('.ob.make');await tap('[data-mk=exit]');await card('[data-ob=slot0]');await tap('.obLess');await card('[data-ob=go0]');steps+=2;
  await tap('[data-ob=go0]');await p.waitForSelector('.ob.play');await tap('.ob [data-ob=home]');await card('[data-ob=go0]');assert.equal(await p.innerText('[data-ob=leave]'),'رجوع');await tap('[data-ob=leave]');await is('games');await back('hub');steps+=2
  }
  assert.deepEqual(errors,[]);await ctx.close();console.log(tag,only||'all',steps,'رجعة، كل وحدة خطوة وحدة OK','اتصالات غرف انمسكت: '+sockets)
 }}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});
