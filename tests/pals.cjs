// دخول الغرفة بضغطة: حسابات وهمية وقاعدة بيانات بالذاكرة، بدون أي خدمة برّا. node tests/pals.cjs [api|app]
const {chromium}=require('playwright'),{DatabaseSync}=require('node:sqlite'),fs=require('fs'),path=require('path'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const part=process.argv[2]||'all',SHOT=process.env.SHOT,url='https://slime-giants.pages.dev/';
(async()=>{
 const db=new DatabaseSync(':memory:');db.exec(fs.readFileSync('schema.sql','utf8'));if(part==='api')db.exec('PRAGMA foreign_keys=OFF');
 const prepare=(q,args=[])=>{const st=db.prepare(q);return{bind:(...a)=>prepare(q,a),run:()=>st.run(...args),first:()=>st.get(...args),all:()=>({results:st.all(...args)})}};
 const env={GIFTS:{prepare,batch:jobs=>jobs.map(x=>x.run())}},worker=(await import('data:text/javascript;base64,'+fs.readFileSync('_worker.js').toString('base64'))).default,{Race}=await import('../plaza/worker.js');
 const kept=new Map(),race=new Race({getWebSockets:()=>[],blockConcurrencyWhile:f=>f(),waitUntil(){},storage:{get:async k=>kept.get(k),put:async(k,v)=>void kept.set(k,v)}},{...env,RACE_FAST:20});
 const post=async(route,body,origin=url.slice(0,-1),e=env)=>worker.fetch(new Request(origin+route,{method:'POST',headers:{Origin:origin,'Content-Type':'application/json','Content-Length':String(Buffer.byteLength(JSON.stringify(body)))},body:JSON.stringify(body)}),e);
 if(part!=='app'){
  const face={b:'round',ey:'round',hd:'cat',mo:'smile',hn:'',out:'hoodie',hat:'',acc:'',sk:1,hc:2,col:3},make=async()=>{const auth=crypto.randomBytes(32).toString('hex'),account=crypto.createHash('sha256').update('sg-account-v1:'+auth).digest('hex'),player=crypto.randomBytes(5).toString('hex').toUpperCase();db.prepare("INSERT INTO player_profiles(player,account,done,made,sold,coins,gems,inventory) VALUES(?,?,0,0,0,0,0,'{}')").run(player,account);const call=async(action,d={})=>{const r=await post('/api/cloud/crew',{auth,action,...d});return{status:r.status,...await r.json().catch(()=>({}))}};return{player,call}};
  const [a,b,c]=[await make(),await make(),await make()],home={layout:[9,9,9,9,9,9],zone:0,vip:0,pet:0,stage:0,decor:0,album:0,display:0,paints:[]},near=async x=>(await x.call('near')).friends;
  assert.equal((await a.call('near')).enabled,false);assert.equal((await a.call('ring',{room:'1234',game:'ludo'})).enabled,false);
  for(const [x,nick] of [[a,'فستق'],[b,'توت'],[c,'لوز']])assert.equal((await x.call('on',{home,card:{nick,face}})).enabled,true);
  // غريب ما يشوف شي، ولا بعد طلب ما انقبل.
  await a.call('ring',{room:'1234',game:'ludo',card:{nick:'فستق',face}});assert.deepEqual(await near(b),[]);await b.call('request',{to:a.player});assert.deepEqual(await near(b),[]);assert.deepEqual((await b.call('pulse',{home})).rooms,[]);
  await a.call('accept',{to:b.player});let f=await near(b);assert.equal(f.length,1);assert.equal(f[0].room,'1234');assert.equal(f[0].game,'ludo');assert.equal(f[0].nick,'فستق');assert.equal(f[0].face.col,3);assert.deepEqual(await near(c),[]);
  const p=await b.call('pulse',{home,card:{nick:'توت',face}});assert.equal(p.pals,1);assert.equal(p.rooms[0].room,'1234');assert.equal((await b.call('list',{home})).friends[0].open,'1234');
  // القلب من صاحب مضاف بس، ويروح مع الإيقاف.
  assert.equal((await c.call('heart',{to:a.player})).status,403);assert.equal((await b.call('heart',{to:a.player})).loves,1);
  // يسكّر الغرفة، وتنتهي بروحها بعد دقيقتين.
  await a.call('unring');assert.equal((await near(b))[0].room,null);await a.call('ring',{room:'5678',game:''});db.exec('UPDATE cards SET until=unixepoch()-1 WHERE until>0');assert.equal((await near(b))[0].room,null);assert.deepEqual((await b.call('pulse',{home})).rooms,[]);
  // كلام غلط ينشال، والرقم الغلط ينرفض.
  await a.call('near',{card:{nick:'www سناب',face:{...face,hd:'<b>',col:99}}});f=await near(b);assert.equal(f[0].nick,'');assert.equal(f[0].face.hd,'');assert.equal(f[0].face.col,0);for(const d of [{room:'12',game:'ludo'},{room:'1234',game:'x'},{room:1234,game:'ludo'}])assert.equal((await a.call('ring',d)).status,400);
  // الحظر والإيقاف يخفون كل شي.
  await a.call('ring',{room:'1234',game:'ludo'});await a.call('block',{to:b.player});assert.deepEqual(await near(b),[]);await a.call('unblock',{to:b.player});await b.call('request',{to:a.player});await a.call('accept',{to:b.player});assert.equal((await near(b)).length,1);await a.call('off');assert.deepEqual(await near(b),[]);assert.equal(db.prepare('SELECT count(*) n FROM cards WHERE player=?').get(a.player).n,0);assert.equal(db.prepare('SELECT count(*) n FROM hearts').get().n,0);
  // رابط التجربة يشتغل بقاعدته بس، والمنشور ما يقبل غيره.
  const lab='https://tajruba.slime-giants.pages.dev';assert.equal((await post('/api/cloud/crew',{auth:'a'.repeat(64),action:'near'},lab)).status,403);assert.notEqual((await post('/api/cloud/crew',{auth:'a'.repeat(64),action:'near'},lab,{...env,LAB:'1'})).status,403);assert.equal((await post('/api/cloud/crew',{auth:'a'.repeat(64),action:'near'},'https://evil.example',{...env,LAB:'1'})).status,403);
  console.log('Open rooms show to accepted friends only, expire, hide when blocked or off OK')
 }
 if(part!=='api'){
  const b=await chromium.launch({args:['--disable-gpu']}),errors=[],voices=[],socks=[];
  const open=async(w,h)=>{const c=await b.newContext({viewport:{width:w,height:h},hasTouch:true,isMobile:true,reducedMotion:'reduce',deviceScaleFactor:1}),p=await c.newPage();p.setDefaultTimeout(12000);p.on('pageerror',e=>errors.push(e.message));p.on('dialog',d=>d.accept());
   await p.route('**/*',async r=>{const u=new URL(r.request().url());if(u.origin+'/'!==url)return r.abort();if(u.pathname==='/')return r.fulfill({path:'index.html',contentType:'text/html'});
    if(u.pathname.startsWith('/api/')){const q=r.request().postData();if(u.pathname==='/api/cloud/crew'&&q)p.crew=(p.crew||[]).concat(JSON.parse(q).action);const x=await worker.fetch(new Request(u.href,{method:'POST',headers:{Origin:url.slice(0,-1),'Content-Type':'application/json','Content-Length':String(Buffer.byteLength(q))},body:q}),env);return r.fulfill({status:x.status,contentType:'application/json',body:await x.text()})}
    const f='.'+u.pathname;if(/^\/guide\/say\//.test(u.pathname))voices.push(path.basename(f,'.mp3'));if(fs.existsSync(f)&&fs.statSync(f).isFile())return r.fulfill({path:f,contentType:/js$/.test(f)?'text/javascript':f.endsWith('mp3')?'audio/mpeg':'application/octet-stream'});return r.abort()});
   await p.routeWebSocket(/\/api\/race$/,ws=>{const s={ws:{readyState:1,send:m=>ws.send(m),close:()=>ws.close().catch(()=>{}),serializeAttachment(){}},v:{id:crypto.randomUUID().slice(0,8)},ip:'t'+socks.length};socks.push(s);race.all.set(s.ws,s);ws.onMessage(m=>m==='ping'?ws.send('pong'):race.webSocketMessage(s.ws,m));ws.onClose(()=>race.webSocketClose(s.ws));ws.send('{"t":"hi"}')});
   await p.goto(url);await p.tap('[data-isle=quick]');await p.waitForFunction(()=>window.__sg.S);return p};
  const join=async(p,name)=>{await p.tap('#hub .mechip');await p.waitForSelector('#meBody [data-go=hub]');await p.evaluate(()=>document.querySelectorAll('.meFold').forEach(d=>d.open=true));await p.tap('#linkCloud');await p.fill('#regName',name);await p.tap('#createCloud');await p.waitForSelector('#meSince bdi');const id=await p.innerText('#meSince bdi');await p.tap('#meBody [data-go=hub]');return id};
  const shot=async(p,n)=>{if(SHOT)await p.screenshot({path:`${SHOT}/pals-${n}.png`});assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),n+' too wide')},hub=async p=>{await p.evaluate(()=>{__sg.show('me');__sg.show('hub')})};
  try{
   const [a,c,x]=await Promise.all([open(390,844),open(820,1180),open(320,568)]);await join(a,'pal-one');await join(c,'pal-two');await join(x,'pal-three');
   // أول مرة: يدخلون بالرقم، ويضغطون 🤝 الاثنين.
   await a.evaluate(()=>__sg.show('games'));await a.tap('.palsTop');await a.tap('[data-pt=open]');await a.waitForSelector('.ptCode');const code=await a.textContent('.ptCode');
   for(const p of [c,x]){await p.evaluate(()=>__sg.show('games'));await p.tap('.palsTop');await p.fill('#ptHost input',code);await p.waitForSelector('.ptCrew')}
   await a.waitForFunction(()=>document.querySelectorAll('.ptHand').length===2);await shot(a,'hands');const first=a.locator('.ptHand').first();await first.tap();await a.waitForSelector('#palsYes');await shot(a,'consent');await a.tap('#gov [data-close]');assert.equal(db.prepare('SELECT count(*) n FROM crew WHERE enabled=1').get().n,0,'said no');
   await first.tap();await a.tap('#palsYes');await c.waitForSelector('.ptHand.hot');await shot(c,'asked');assert.equal(db.prepare('SELECT count(*) n FROM bonds').get().n,0,'one hand is not enough');assert.equal(await x.locator('.ptHand.hot').count(),0);
   await c.tap('.ptHand.hot');await c.tap('#palsYes');await a.waitForSelector('.ptMate');await c.waitForSelector('.ptMate');assert.equal(db.prepare('SELECT count(*) n FROM bonds WHERE accepted=1').get().n,1);assert.equal(await a.locator('.ptHand').count(),1);await shot(a,'mates');console.log('Two hands inside the room make friends, one hand or a no does not OK');
   // يطلعون كلهم، وصاحب الحساب يفتح غرفة جديدة: تطلع عند صاحبه بس.
   for(const p of [c,x,a]){await p.tap('[data-pt=ask]');await p.tap('[data-pt=out]');await p.waitForSelector('[data-pt=open]')}
   await c.waitForSelector('.ptPal');assert.equal(await c.locator('.ptPal.on').count(),0);await shot(c,'door');assert.equal(await x.locator('.ptPal').count(),0);await hub(c);await hub(x);
   await a.tap('[data-pt=open]');await a.waitForSelector('.ptCode');await a.tap('[data-g=merge]');await a.waitForSelector('.ptGame');const next=await a.textContent('.ptCode');await a.waitForFunction(()=>1);for(let i=0;i<40&&db.prepare("SELECT game FROM cards WHERE until>unixepoch()").get()?.game!=='merge';i++)await a.waitForTimeout(100);
   assert.equal(db.prepare('SELECT count(*) n FROM cards WHERE until>unixepoch()').get().n,1);await hub(c);await hub(x);await c.waitForSelector('#hub .ringIn');await shot(c,'banner');assert.equal(await x.locator('.ringIn').count(),0);
   for(const t of ['all','mine','fast']){await c.evaluate(t=>__sg.show('games',t),t);await c.waitForSelector('#plaza .ringIn')}await shot(c,'games');
   await c.tap('#plaza .ringIn');await c.waitForSelector('.ptCrew');await a.waitForFunction(()=>document.querySelectorAll('.ptCrew canvas').length===2);await c.waitForSelector('.ptMate');assert.equal(await c.locator('.ptHand').count(),0);
   // الصورة المنورة بصفحة الباب، والغرفة تختفي أول ما تتسكر.
   await c.tap('[data-pt=ask]');await c.tap('[data-pt=out]');await c.waitForSelector('.ptPal.on');await shot(c,'glow');await c.tap('.ptPal.on');await c.waitForSelector('.ptCrew');assert.equal(race.rooms.size,1);
   await a.tap('[data-pt=ask]');await a.tap('[data-pt=out]');for(let i=0;i<30&&db.prepare('SELECT count(*) n FROM cards WHERE until>unixepoch()').get().n;i++)await a.waitForTimeout(100);assert.equal(db.prepare('SELECT count(*) n FROM cards WHERE until>unixepoch()').get().n,0,'closed room still shows');
   // اللي بقى بالغرفة ما فتحها هو، فما تطلع باسمه لأحد.
   await c.tap('[data-pt=ask]');await c.tap('[data-pt=out]');await a.waitForSelector('.ptPal');await a.evaluate(()=>__sg.show('hub'));await a.locator('#hub [data-club=open]:visible').first().tap();await a.waitForSelector('.palRow canvas');await shot(a,'list');
   await hub(x);await x.locator('#hub [data-club=open]:visible').first().tap();await x.waitForSelector('[data-club=on]');await shot(x,'off');assert(!(x.crew||[]).includes('ring'));for(const v of ['pt-near','pt-hand','pt-pals'])assert(voices.includes(v)||!fs.existsSync(`guide/say/${v}.mp3`),v);
   assert.deepEqual(errors,[]);console.log('One tap from home, games and the door; strangers see nothing; closed rooms vanish OK')
  }catch(e){console.log('errors',errors);throw e}finally{await b.close()}
 }
})().catch(e=>{console.error(e);process.exit(1)});
