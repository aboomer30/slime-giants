// Local in-memory D1 and isolated room. No external accounts or messages.
const {chromium}=require('playwright'),{DatabaseSync}=require('node:sqlite'),fs=require('fs'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const folds=p=>p.evaluate(()=>document.querySelectorAll('.meFold').forEach(d=>d.open=true));
(async()=>{
 const db=new DatabaseSync(':memory:');db.exec(fs.readFileSync('schema.sql','utf8'));
 function prepare(q,args=[]){const st=db.prepare(q);return {bind:(...a)=>prepare(q,a),run:()=>st.run(...args),first:()=>st.get(...args),all:()=>({results:st.all(...args)})}}
 const env={GIFTS:{prepare,batch:jobs=>jobs.map(x=>x.run())}};
 const worker=(await import('data:text/javascript;base64,'+fs.readFileSync('_worker.js').toString('base64'))).default;
 const {Square}=await import('../plaza/worker.js');
 const server=new Square({getWebSockets:()=>[],waitUntil(){}},env),sessions=[];
 const url='https://slime-giants.pages.dev/',errors=[],owner=crypto.randomBytes(32).toString('hex');
 db.prepare('INSERT INTO admins(device) VALUES(?)').run(crypto.createHash('sha256').update('device:'+owner).digest('hex'));
 const browser=await chromium.launch({args:['--disable-gpu','--renderer-process-limit=3']});
 const shot=async(p,n)=>{if(process.env.SHOTS)await p.screenshot({path:process.env.SHOTS+'/'+n+'.png'});assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),n)};
 async function page(admin=false,width=390){
  const p=await browser.newPage({viewport:{width,height:844},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
  p.setDefaultTimeout(45000);p.on('pageerror',e=>{errors.push(e.message);console.log(e.message)});p.on('dialog',d=>d.accept());
  await p.routeWebSocket('**/api/plaza',socket=>{
   const s={ws:{send:m=>socket.send(m),close:()=>socket.close(),serializeAttachment(){}},v:{id:'AAAAAAAAA'+(sessions.length+2)}};
   sessions.push({s,socket});server.all.set(s.ws,s);socket.onMessage(m=>server.webSocketMessage(s.ws,m));
   socket.onClose(()=>server.webSocketClose(s.ws));server.list(s)
  });
  await p.route('**/*',async route=>{
   const req=route.request(),u=req.url().split('#')[0];
   if(u===url||u===url+'admin')return route.fulfill({path:u===url?'index.html':'admin.html',contentType:'text/html'});
   if(!u.startsWith(url+'api/'))return require('./mix.helper.cjs').files(route)||route.abort();
   const post=req.postData();const r=await worker.fetch(new Request(u,{method:'POST',headers:{Origin:url.slice(0,-1),'Content-Type':'application/json','Content-Length':String(Buffer.byteLength(post)),cookie:admin?'__Host-sgOwner='+owner:''},body:post}),env);
   return route.fulfill({status:r.status,contentType:'application/json',body:await r.text()})
  });
  await p.goto(url+(admin?'admin':''),{waitUntil:'domcontentloaded'});return p
 }
 let a,b;
 const open=async p=>{
  await p.click('[data-isle=quick]');await p.click('#hub .mechip');
  await p.waitForSelector('#meBody [data-go=hub]');if(p.viewportSize().width<600)await shot(p,'profile');
  await p.click('#linkCloud');await p.fill('#regName','crew-qa');await p.click('#createCloud');await p.waitForSelector('#meSince bdi');assert(!await p.isVisible('#gov.on'));
  const id=await p.innerText('#meSince bdi');
  await p.click('#meBody [data-go=hub]');await p.locator('#hub [data-club=open]:visible').first().click();await p.click('[data-club=on]');await p.waitForSelector('[data-paladd]');return id
 };
 try{
  a=await page();await shot(a,'welcome');const aid=await open(a);b=await page(false,820);const bid=await open(b);
  // رقم من ٤ أرقام: واحد يفتح رقمه والثاني يكتبه، ويطلعون عند بعض على طول.
  await b.click('[data-paladd]');await b.waitForFunction(()=>/^\d{4}$/.test(document.querySelector('#palNum')?.textContent));const code=await b.innerText('#palNum');
  await a.click('[data-paladd]');for(const k of code)await a.click(`#gov [data-key="${k}"]`);await a.waitForSelector('.palGot canvas');await b.waitForSelector('.palGot canvas');await shot(a,'added');
  await b.click('#gov [data-close]');await b.waitForSelector('[data-club=visit]');
  await a.click('#gov [data-close]');await a.click('[data-club=visit]');await a.waitForFunction(()=>document.querySelector('.arcCanvas')?.state?.().ready);await a.click('#arcBack');
  await a.click('[data-club=gift]');await a.click('[data-club=send2]');await a.waitForSelector('#gov',{state:'hidden'});await shot(a,'friends');
  await b.click('#worldBack');await b.click('#hub .mechip');await folds(b);await b.click('[data-inbox]');await b.waitForSelector('.giftFrom:has-text("من ربعك")');await b.click('#giftTake',{force:true});
  await b.waitForFunction(()=>__sg.S.sl.some(s=>s.n==='سلايم غيمة الفجر'));await b.waitForFunction(()=>/استلمت هديتك/.test(document.querySelector('#gov .card').textContent));await b.click('#gov [data-close]');await b.click('#meBody [data-go=hub]');
  console.log('Cloud enrollment, mutual friends, home and receiving gift OK');
  const splash=process.argv.includes('--splash'),screen=splash?'.paintHand':'.ludoPlay';
  await a.click('[data-club=party]');await a.click(splash?'[data-club=pick8]':'[data-club=pick7]');await a.waitForSelector(splash?'.paintFan':'.ludoModes');await a.waitForSelector('#gtoast:has-text("دعوة داخل")');
  await b.click('#hub [data-club=open]');await b.click('[data-club=join]');await a.click('[data-sq=accept]');await a.waitForSelector(splash?'.paintSeats .rail.top .guestSeat':'.ludoModes');await a.click(splash?'[data-pg=start][data-val="4"]':'[data-pg=start][data-val="6"]');await b.waitForSelector(screen);
  const old=sessions[1];server.webSocketClose(old.s.ws);await old.socket.close();
  await b.waitForSelector('#gtoast:has-text("رجعت لمكانك")');await b.waitForSelector(screen);
  console.log('Private invitation and browser reconnect OK',screen);
  await b.click('#sqPeople');await b.click('[data-sq=report]');await b.click('[data-reason="0"]');await b.waitForSelector('#gtoast:has-text("وصل بلاغك")');
  const admin=await page(true);await admin.waitForSelector('#flags article');await shot(admin,'admin');await admin.click('a[href="#safety"]');await admin.click('#flags article button.alt');
  await admin.waitForSelector('#flags:has-text("ما فيه بلاغات")');await admin.close();
  /* من اللعبة للغرفة، ومن الغرفة لربعي (ما مر على قايمة الساحات)، ومن ربعي للرئيسية */await a.click('#sqBack');await a.waitForSelector(screen,{state:'detached'});assert(await a.isVisible('#sqLive'));await a.click('#sqBack');await a.waitForSelector('#world.on');await a.click('#worldBack');await a.waitForSelector('#hub.on');if(process.env.SHOTS)await a.waitForSelector('#gtoast.show',{state:'detached'});await shot(a,'hub');
  await a.click('#tiles [data-go=closet]');await a.click('[data-lookt=home]');await a.waitForSelector('.hmFix');await a.waitForFunction(()=>document.querySelector('.arcCanvas')?.state().ready);await shot(a,'home');await a.click('.hmFix');await a.click('[data-tab=grow]');await a.click('[data-hm=grow]');await a.waitForFunction(()=>__sg.S.isle.zone===1);
  await a.click('[data-item="0"]');await a.click('.hmBar .pay');await a.waitForFunction(()=>__sg.S.isle.hm?.r.length>=12);await a.click('[data-hm=done]');
  await a.click('#arcBack');await a.click('#lookBack');await a.click('#tiles [data-tr=open-eggs]');await a.locator('.ready [data-isle=season]').dispatchEvent('click');
  for(let i=0;i<5;i++)await a.click('[data-isle=find-'+i+']');
  const before=await a.evaluate(()=>__sg.S.gems);await a.click('[data-isle=seasonGift]');assert.equal(await a.evaluate(()=>__sg.S.gems),before+1);
  assert(await a.isDisabled('[data-isle=seasonGift]'));await a.click('#worldBack');assert.equal(await a.locator('.ready [data-isle=season]').count(),0);await a.click('#worldBack');
  await a.click('#hub .mechip');await a.click('#medal');await a.waitForSelector('#vipList');await a.click('#worldBack');await a.waitForSelector('#me.on');await a.click('#me [data-go=hub]');await a.click('#tiles [data-go=closet]');await a.click('[data-lookt=pets]');await a.locator('[data-mypet]:visible').first().click();await a.waitForSelector('.rqBar [data-rq=eat]');
  assert.deepEqual(errors,[]);console.log('Report inbox, admin review, island upgrades, movement, furniture, pets, VIP and seasonal reward OK')
 }catch(e){console.log(e.message);for(const p of [a,b])if(p&&!p.isClosed())console.log((await p.locator('body').innerText()).slice(0,300));throw e}
 finally{await browser.close()}
})().catch(()=>{process.exitCode=1})
