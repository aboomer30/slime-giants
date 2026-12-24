// Node 22+ & Playwright. In-memory test with stubbed email delivery; no external email.
const {chromium,webkit}=require('playwright'),{DatabaseSync}=require('node:sqlite'),fs=require('fs'),assert=require('node:assert/strict'),crypto=require('crypto');
const url='https://slime-giants.pages.dev/',live=process.argv.includes('--live-test');
const folds=p=>p.evaluate(()=>document.querySelectorAll('.meFold').forEach(d=>d.open=true));
(async()=>{
 const db=new DatabaseSync(':memory:');db.exec(fs.readFileSync('schema.sql','utf8'));
 const dbWrap=q=>({bind:(...args)=>({first:()=>db.prepare(q).get(...args),run:()=>db.prepare(q).run(...args),all:()=>({results:db.prepare(q).all(...args)})}),first:()=>db.prepare(q).get(),run:()=>db.prepare(q).run(),all:()=>({results:db.prepare(q).all()})});
 const env={GIFTS:{prepare:dbWrap},SG_PARENT_WRAP:crypto.randomBytes(32).toString('hex')};
 const worker=(await import('data:text/javascript;base64,'+fs.readFileSync('_worker.js').toString('base64'))).default;
 const secret=live?process.env.SG_QA_SESSION:crypto.randomBytes(32).toString('hex');
 if(!secret)throw Error('missing isolated admin session');
 const sha=x=>crypto.createHash('sha256').update(x).digest('hex');
 db.prepare('INSERT INTO admins(device) VALUES(?)').run(sha('device:'+secret));
 const b=await (process.env.ENGINE==='webkit'?webkit:chromium).launch(),errors=[],auths=new Set();
 let verified=false,sent=[],uid='stub-only',provider='password',idp=null,known=false;
 const token=()=>['test',Buffer.from(JSON.stringify({aud:'slime-giants',iss:'https://securetoken.google.com/slime-giants',sub:uid,exp:Date.now()/1000+3600,auth_time:Math.floor(Date.now()/1000),email_verified:verified,firebase:{sign_in_provider:provider}})).toString('base64url'),'stub'].join('.');
 if(!live)global.fetch=async input=>{
  assert.ok(String(input).startsWith('https://identitytoolkit.googleapis.com/v1/accounts:lookup'));
  return Response.json({users:[{localId:uid,emailVerified:verified,providerUserInfo:[{providerId:provider}]}]})
 };
 async function page(admin=false,width=390){
  const ctx=await b.newContext({viewport:{width,height:844},hasTouch:true});
  if(admin)await ctx.addCookies([{name:'__Host-sgOwner',url,value:secret,secure:true,httpOnly:true,sameSite:'Strict'}]);
  const p=await ctx.newPage();p.setDefaultTimeout(15000);
  // نافذة «شخصية جديدة» تطلع بروحها على الحسابات المتقدمة، نسكرها ونكمل.
  await p.addLocatorHandler(p.locator('#gov.on #wearNow'),()=>p.evaluate(()=>document.querySelector('#gov').classList.remove('on')));
  p.on('pageerror',e=>{errors.push(e.name);console.log(e.message.slice(0,100))});
  p.on('request',r=>{if(!admin&&r.url()===url+'api/cloud/save'&&r.postDataJSON().rev===0)auths.add(r.postDataJSON().auth)});
  if(!live)await p.route('**/*',async route=>{
   const req=route.request(),u=req.url().split('#')[0];
   if(u===url||u===url+'admin')return route.fulfill({path:u===url?'index.html':'admin.html',contentType:'text/html'});
   if(u.startsWith('https://identitytoolkit.googleapis.com/')){
    if(req.postDataJSON().requestType)sent.push(req.postDataJSON().requestType);
    if(known&&u.includes(':signUp'))return route.fulfill({status:400,json:{error:{message:'EMAIL_EXISTS'}}});
    if(u.includes(':signInWithIdp'))idp=new URLSearchParams(req.postDataJSON().postBody);
    return route.fulfill({json:{localId:uid,email:'qa@example.invalid',idToken:token(),refreshToken:'stub'}})
   }
   if(u.startsWith('https://securetoken.googleapis.com/')){verified=true;return route.fulfill({json:{id_token:token()}})}
   if(!u.startsWith(url+'api/'))return route.abort();
   const post=req.postData();const r=await worker.fetch(new Request(u,{method:'POST',headers:{Origin:url.slice(0,-1),'Content-Type':'application/json','Content-Length':String(Buffer.byteLength(post)),cookie:(await ctx.cookies(url)).map(c=>c.name+'='+c.value).join('; ')},body:post}),env),jar=r.headers.get('set-cookie');
   return route.fulfill({status:r.status,contentType:'application/json',headers:jar?{'Set-Cookie':jar}:{},body:await r.text()})
  });
  await p.goto(url+(admin?'admin':''),{waitUntil:'domcontentloaded'});return p
 }
 try{
 const a=await page();
 const digest=sha('testreceipt');
 await a.fill('#accName','QA-player');await a.click('#accMake');await a.click('#avSave');await a.waitForSelector('#hub.on');await a.evaluate(()=>__sg.show('me'));
 await a.evaluate(d=>{__sg.S.done=26;__sg.S.coins=321;__sg.S.gems=9;__sg.S.received=[d]},digest);
 await a.click('#meEdit');await a.fill('#edPin','١٢٣٤');await a.click('#edSave');await a.reload({waitUntil:'domcontentloaded'});
 await a.goto(url+'#find='+digest);await a.click('#giftHits button');await a.fill('#accPinIn','1234');await a.waitForSelector('#meEdit');
 assert.equal(await a.evaluate(()=>__sg.S.gems),9);
 await a.click('#meSwitch');await a.click('.accs [data-acc]');await a.fill('#accPinIn','١٢٣٤');await a.click('#hub .mechip');
 console.log('receipt lookup and username with Arabic or Latin four-digit PIN OK');
 await a.waitForSelector('#meSince bdi');
 const player=await a.innerText('#meSince bdi');
 await a.click('[data-rate]');await a.click('[data-st="4"]');await a.selectOption('#ratingNote','more');await a.click('#rateSave');await a.waitForSelector('#gov.on',{state:'hidden'});
 const guest=await a.evaluate(async()=>{const r=await fetch('/api/dashboard',{method:'POST',headers:{'Content-Type':'application/json'},body:'{}'});return r.status});assert.equal(guest,403);
 const owner=await page(true,400);await owner.fill('#search',player);await owner.click('#find');
 const card=owner.locator('#players article').filter({hasText:player}).first();await card.waitFor();
 const text=await card.textContent();assert.ok(text.includes('321')&&text.includes('26')&&text.includes('أبي مراحل أكثر')&&(live||text.includes('QA-player')&&text.includes(player)));
 await card.locator('.line button').click();await owner.fill('#coins','27');await owner.fill('#gems','3');await owner.check('#choices input[value="royal"]');
 owner.on('dialog',d=>d.accept(d.type()==='prompt'?'التجربة':undefined));await owner.click('#issue');await owner.waitForSelector('#issued:has-text("وصلت")');
 await owner.click('#issue');await owner.waitForSelector('#issued:has-text("وصلت")');
 if(!live){
  // One-tap sign-up sends the nickname the player was told about. Accounts from before that text never send it, and nothing pops up
  const saved=()=>db.prepare('SELECT n.name FROM names n JOIN player_profiles p USING(account) WHERE p.player=?').get(player)?.name,seen=()=>owner.evaluate(async id=>(await (await fetch('/api/dashboard',{method:'POST',headers:{'Content-Type':'application/json'},body:'{}'})).json()).players.find(p=>p.player===id).name,player);
  const mine=await a.evaluate(()=>__sg.S.name);assert.equal(saved(),mine);assert.equal(await seen(),mine);
  await owner.fill('#search',mine);await owner.click('#find');await owner.waitForSelector('#players article:has-text("رقمه '+player+'") .who:has-text("'+mine+'")');await owner.fill('#search','');await owner.click('#find');
  const resave=async f=>{const rev=await a.evaluate(()=>__sg.S._sync.rev);await a.evaluate(f);await a.click('#meEdit');await a.click('#edSave');await a.waitForFunction(n=>__sg.S._sync.rev>n&&!__sg.S._sync.dirty,rev);await a.waitForTimeout(500)};
  db.exec('DELETE FROM names');await resave(()=>{delete __sg.S.nameOk});assert.equal(saved(),undefined);assert.equal(await seen(),null);assert(!await a.isVisible('#gov.on'));
  await resave(()=>{__sg.S.nameOk=1});assert.equal(saved(),mine);console.log('One-tap sign-up, nickname for the founder, older accounts not sent OK');
 }
 // A new gift opens its own fold and says so
 await a.evaluate(()=>{document.querySelector('#meGifts').open=false;document.querySelector('[data-inbox]').click()});await a.waitForSelector('#meGifts[open] #giftNote:has-text("وصلتك هدية")');
 await a.waitForSelector('#giftList button');assert.equal(await a.locator('#giftList button').count(),1);
 await a.click('#giftList button');await a.waitForFunction(()=>__sg.S.coins===348&&!__sg.S._sync.dirty&&__sg.S.own['o:princess']);
 await a.click('#gov [data-close]');await folds(a);await a.click('[data-inbox]');await a.waitForSelector('#gov:has-text("ما عندك هدايا")');await a.click('#gov [data-close]');
 await owner.click('#reload');await owner.waitForFunction(id=>[...document.querySelectorAll('#direct article')].some(row=>row.textContent.includes(id)&&row.textContent.includes('مستلمة')),player);
 console.log('admin blocked for guest, rank/stats/inventory/rating, direct delivery + duplicate prevention + receipt OK');
 if(!live){
  // Top-ups: the child asks, only the founder approves
  const post=(path,body)=>a.evaluate(async([path,body])=>(await fetch('/api/'+path,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)})).status,[path,body]);
  assert.equal(await post('asks',{}),403);assert.equal(await post('asks',{id:'a'.repeat(32),op:'yes'}),403);
  const auth=[...auths].at(-1),op=()=>crypto.randomBytes(16).toString('hex'),good={auth,op:op(),name:'QA-player',coins:100,gems:0,why:1,wish:false};
  for(const bad of [{coins:201},{coins:0,gems:11},{gems:5},{coins:0},{coins:-5},{why:9},{wish:1},{op:'x'},{name:''},{name:' x'},{name:'<b>x'},{name:'x'.repeat(15)},{name:5}])assert.equal(await post('cloud/ask',{...good,...bad}),400);
  assert.equal(await post('cloud/ask',{...good,auth:'f'.repeat(64)}),403);assert.equal(db.prepare('SELECT count(*) AS n FROM asks').get().n,0);
  const hub=()=>a.evaluate(()=>__sg.show('hub')),pay=async()=>{await hub();await a.click('#hub .gems');await a.waitForSelector('.askBox')},coins=()=>a.evaluate(()=>__sg.S.coins),fresh=async()=>{await a.reload({waitUntil:'domcontentloaded'});await a.click('.accs [data-acc]').catch(()=>{});if(await a.locator('#accPinIn').count())await a.fill('#accPinIn','1234');await a.waitForSelector('#hub.on')};
  const keep=async()=>{const rev=await a.evaluate(()=>__sg.S._sync.rev);await a.click('#meEdit');await a.click('#edSave');await a.waitForFunction(n=>__sg.S._sync.rev>n&&!__sg.S._sync.dirty,rev)};
  const start=await coins();await pay();await a.click('[data-tr=ask-1]');await a.click('[data-why="3"]');await a.click('#askSend');await a.waitForSelector('#gov:has-text("وصل طلبك")');await a.click('#gov [data-close]');
  await a.waitForSelector('.askBox:has-text("100 ذهب")');assert.equal(await a.locator('[data-tr^=ask-]').count(),0);assert.equal(await coins(),start);
  assert.equal(await post('cloud/ask',{...good,op:op()}),409);
  await owner.click('#checkAsks');const req=owner.locator('#askRows article');await req.waitFor();assert.equal(await req.count(),1);assert.equal(await owner.innerText('#askCount'),'1');
  const seen=await req.innerText();assert(seen.includes('QA-player · 100 ذهب')&&seen.includes(player)&&seen.includes('مساعدة بالبيت'));
  const id=db.prepare('SELECT id FROM asks').get().id;await req.locator('button').first().click();await owner.waitForSelector('#askNote:has-text("أرسلت 100 ذهب إلى QA-player")');assert.equal(await owner.innerText('#askCount'),'0');
  const again=(op2,coins=100)=>owner.evaluate(async([id,op,coins])=>(await fetch('/api/asks',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({id,op,coins,gems:0})})).status,[id,op2,coins]);
  assert.equal(await again('yes',50001),400);assert.equal(await again('yes',900),409);
  assert.equal(await again('yes'),200);assert.equal(await again('no'),409);assert.equal(db.prepare('SELECT count(*) AS n FROM inbox WHERE id=?').get(id).n,1);
  await fresh();await a.click('#tiles [data-tr=open-eggs]');await a.locator('.ready [data-tr=gifts]').dispatchEvent('click');await a.click('#giftList button');await a.waitForSelector('#gov:has-text("مؤسس اللعبة")');await a.click('#gov [data-close]');await a.waitForFunction(n=>__sg.S.coins===n&&!__sg.S._sync.dirty,start+100);
  await a.waitForFunction(()=>!document.querySelector('[data-tr=gifts]'));await pay();await a.waitForSelector('.askBox:has-text("وافق لك اليوم")');assert.equal(await a.locator('[data-tr^=ask-]').count(),0);
  // Next day: a wish asks only for what is missing, and a refusal adds nothing
  db.exec('UPDATE asks SET created=created-86400');await fresh();const want=await a.evaluate(()=>{const s=__sg.S;s.coins=30;s.tr.wish='o:dragon';delete s.own['o:dragon'];__sg.show('me');return s.coins});await keep();
  await pay();const all=await a.evaluate(()=>document.querySelector('.wish progress').max)-want,left=Math.min(200,all);assert(all>200);await a.click('[data-tr=ask-wish]');await a.click('#askSend');await a.waitForSelector('#gov:has-text("وصل طلبك")');await a.click('#gov [data-close]');
  await owner.click('#checkAsks');await owner.locator('#askRows article:has-text("QA-player · '+left+' ذهب")').locator('button.no').click();await owner.waitForSelector('#askNote:has-text("مو هالمرة")');
  await fresh();await pay();await a.waitForSelector('.askBox:has-text("مو هالمرة")');assert.equal(await coins(),want);assert.deepEqual({...db.prepare('SELECT state,approved FROM asks').get()},{state:2,approved:1});
  // A balance that jumps past what play can pay raises one alert; approved gifts and normal play do not
  assert.equal(db.prepare('SELECT count(*) AS n FROM odd').get().n,0);const push=async f=>{await a.evaluate(()=>__sg.show('me'));await a.evaluate(f);await keep();await a.waitForTimeout(400)};
  await push(()=>{__sg.S.coins+=700;__sg.S.gems+=20});assert.equal(db.prepare('SELECT count(*) AS n FROM odd').get().n,0);
  await push(()=>{__sg.S.coins+=2000;__sg.S.sold=(__sg.S.sold||0)+10;__sg.S.tot+=10});assert.equal(db.prepare('SELECT count(*) AS n FROM odd').get().n,0);
  db.prepare("INSERT INTO inbox(id,account,coins,gems,extras,claimed) SELECT ?,account,5000,0,'',unixepoch()+1 FROM player_profiles WHERE player=?").run('c'.repeat(32),player);
  await push(()=>{__sg.S.coins+=5000});assert.equal(db.prepare('SELECT count(*) AS n FROM odd').get().n,0);db.prepare('DELETE FROM inbox WHERE id=?').run('c'.repeat(32));
  await push(()=>{__sg.S.coins+=9000});await push(()=>{__sg.S.gems+=300});assert.deepEqual({...db.prepare('SELECT coins,gems,first,seen FROM odd').get()},{coins:9000,gems:300,first:0,seen:0});
  await owner.click('#checkAsks');const odd=owner.locator('#oddRows article');await odd.waitFor();const said=await odd.innerText();assert(said.includes('9000 ذهب')&&said.includes('300 جوهرة')&&said.includes('QA-player ('+player+')'));
  assert.equal(await post('asks',{op:'seen',player}),403);await odd.locator('button').click();await odd.waitFor({state:'detached'});await owner.waitForFunction(()=>!document.querySelector('#oddCount').textContent);
  await push(()=>{__sg.S.coins=30;__sg.S.gems-=320});
  // Labels for player numbers stay in the founder's browser
  await owner.locator('#players article:has-text("'+player+'") details').evaluate(d=>d.open=true);await owner.locator('#players article:has-text("'+player+'") details button:has-text("سمّه عندك")').click();
  await owner.waitForSelector('#players article:has-text("'+player+'") .who:has-text("التجربة")');
  // The founder's own browser shows the waiting requests on the home; anyone else loses the mark
  await a.evaluate(()=>localStorage.setItem('sg-owner','1'));await fresh();await a.waitForFunction(()=>!localStorage.getItem('sg-owner'));assert.equal(await a.isVisible('#ownerAsks'),false);
  assert.equal(await owner.evaluate(()=>localStorage.getItem('sg-owner')),'1');
  // Approval reaches an open game without a reload, and the founder's own home shows the count
  db.exec('UPDATE asks SET created=created-86400');await pay();await a.click('[data-tr=ask-3]');await a.click('#askSend');await a.waitForSelector('#gov:has-text("وصل طلبك")');await a.click('#gov [data-close]');
  await owner.goto(url,{waitUntil:'domcontentloaded'});await owner.fill('#accName','QA-founder');await owner.click('#accMake');await owner.click('#avSave');await owner.evaluate(()=>__sg.show('hub'));
  await owner.waitForSelector('#ownerAsks.hot:has-text("جاك طلب باسم التجربة: جوهرتين")');await owner.click('#ownerAsks');
  // The founder is not held to the request: a bigger amount goes out in the same approval
  await owner.locator('#askRows .amounts input').first().fill('700');await owner.click('#askRows article button:has-text("700 ذهب وجوهرتين")');await owner.waitForSelector('#askNote:has-text("أرسلت 700 ذهب وجوهرتين")');
  for(const term of ['qa-pla',player.slice(2,7),'التجر']){await owner.fill('#search',term);await owner.click('#find');await owner.waitForFunction(id=>{const x=[...document.querySelectorAll('#players article')];return x.length===1&&x[0].textContent.includes(id)},player)}
  const rich=await coins();
  const gem=await a.evaluate(()=>__sg.S.gems);await a.click('[data-tr=tab-pay]');await a.click('.askBox [data-tr=take]');await a.waitForSelector('#gov:has-text("وصلك شحن")');await a.click('#gov [data-close]');await a.waitForFunction(([n,c])=>__sg.S.gems===n&&__sg.S.coins===c&&!__sg.S._sync.dirty,[gem+2,rich+700]);
  await a.evaluate(n=>{__sg.S.coins=n;__sg.S.gems-=2;__sg.show('me')},start);await keep();
  console.log('Ask, founder approval, one delivery, daily limit, refusal, tampering and guest refusal OK');
  await owner.fill('#promo','SGTEST');await owner.fill('#goldAll','8');await owner.click('#publishGift');await owner.waitForSelector('#eventRows article:has-text("SGTEST")');
  await folds(a);await a.fill('#eventCode','sgtest');await a.click('[data-isle=code]');await a.waitForSelector('#giftList button');await a.click('#giftList button');
  await a.waitForFunction(()=>__sg.S.coins===356&&!__sg.S._sync.dirty);await a.click('#gov [data-close]');
  await owner.click('#eventRows article button:has-text("إيقاف")');await owner.waitForSelector('#eventRows article:has-text("موقوفة")');
  await folds(a);await a.click('#portalPanel summary');await a.click('[data-isle=metrics]');await a.click('#meBody [data-go=hub]');await a.click('#tiles [data-club=open]');await a.click('.picks [data-isle=week]');await a.click('[data-isle=race]');await a.click('#ov [data-a=start]');await a.waitForFunction(()=>__sg.LV.ticket&&!__sg.LV.paused);
  db.exec('UPDATE island_race SET start_ms=start_ms-8000');
  await a.evaluate(()=>{const l=__sg.LV;l.gs=[];l.key=null;l.sp.forEach(s=>s.s=2);l.p.x=l.m.ex[0]+.5;l.p.y=l.m.ex[1]+.5});
  await a.waitForSelector('#raceStatus:has-text("أفضل وقت")');await a.click('#ov [data-a=hub]');await a.click('#tiles [data-club=open]');await a.click('.picks [data-isle=week]');await a.waitForSelector('#weekList:has-text("ترتيبك")');await a.click('#worldBack');await a.waitForSelector('.picks');await a.click('#worldBack');
  await a.click('#goBtn');await a.click('#ov [data-a=start]');await a.evaluate(()=>__sg.LV.activeSeconds=35);await a.click('#quit');await a.click('#ov [data-a=hub]');
  await owner.click('#reload');await owner.waitForSelector('#timeReport:has-text("جولة")');await a.click('.mechip');await folds(a);await a.click('#portalPanel summary');await a.click('[data-isle=metrics]');
  await a.waitForFunction(()=>!Object.keys(localStorage).some(k=>k.includes('island-stats')&&localStorage[k]==='yes'));
  assert.equal(db.prepare('SELECT count(*) AS n FROM island_rounds').get().n,0);
  console.log('offline admin campaign, code delivery, race and opt-in metrics OK');
  const fill=async p=>{await p.fill('#parentEmail','qa@example.invalid');await p.fill('#parentPass','test-only-123')};
  await folds(a);await a.click('[data-parent-bind]');await fill(a);assert.equal(await a.locator('#parentForm .big,#parentForm .ghost').count(),1);await a.click('#signParent');await a.waitForSelector('#mailMsg:has-text("أرسلنا")');await a.click('#parentProfiles .big');await a.waitForSelector('#mailMsg:has-text("تم ربط")');
  await a.uncheck('#parentVoice');await a.click('#savePolicy');await a.waitForSelector('#parentProfiles small:has-text("حفظنا")');
  assert.equal(db.prepare('SELECT policy FROM crew WHERE player=?').get(player).policy,1);
  await a.click('#gov [data-close]');await folds(a);await a.click('[data-parent-bind]');await fill(a);await a.click('#signParent');await a.waitForSelector('#savePolicy');
  assert(!(await a.isChecked('#parentVoice'))&&await a.isChecked('#parentChat'));
  console.log('Parental voice off and text allowed, persisted on verified re-entry OK');
  await a.click('#gov [data-close]');
  // Founder: chosen from the owner's page, a gold card in the game, and email approves the browser in use
  assert(!await a.isVisible('.bossAsks')&&!await a.locator('#meHero.boss').count());
  assert.equal(await a.evaluate(p=>fetch('/api/founder',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({player:p})}).then(r=>r.status),player),403);
  await owner.fill('#search',player);await owner.click('#find');await card.waitFor();await card.locator('details summary').click();await card.locator('button:has-text("هذا حسابي")').click();
  await owner.waitForSelector('#msg:has-text("صار حساب المؤسس")');assert.equal(db.prepare('SELECT count(*) AS n FROM founder WHERE guardian IS NOT NULL').get().n,1);
  await a.waitForTimeout(100);await a.evaluate(()=>document.querySelector('[data-inbox]').click());await a.waitForSelector('#meHero.boss');await a.waitForSelector('#meR:has-text("مؤسس اللعبة")');await a.click('#gov [data-close]');
  await a.click('#meBody [data-go=hub]');await a.waitForSelector('#hub .mechip.boss');await a.click('#ownerAsks');await a.click('#bossMail');await a.waitForSelector('#gov:has-text("أكّد إنك المؤسس")');
  uid='someone-else';await fill(a);await a.click('#signParent');await a.waitForSelector('#mailMsg:has-text("مو إيميل حساب المؤسس")');assert.equal(db.prepare('SELECT count(*) AS n FROM admins').get().n,1);
  uid='stub-only';await fill(a);await a.click('#signParent');await a.waitForURL('**/admin#asks');await a.waitForSelector('main:not([hidden]) #asks');assert.equal(db.prepare('SELECT count(*) AS n FROM admins').get().n,2);
  await a.click('#backGame');await a.locator('[data-acc]').first().click();await a.fill('#accPinIn','1234');await a.waitForSelector('#ownerAsks:has-text("ما فيه جديد")');await a.click('#hub .mechip');await a.waitForSelector('#bossNote:has-text("ما فيه طلبات")');
  assert.equal(await a.evaluate(()=>document.cookie),'');console.log('Founder badge, wrong email refused, own email opens the requests OK');
  await a.click('#meSwitch');await a.click('.accs [data-acc]');await a.fill('#accPinIn','١٢٣٤');await a.click('#hub .mechip');await a.waitForSelector('#meEdit');
  assert.equal(await a.evaluate(()=>JSON.stringify(localStorage).includes('@example.invalid')),false);
  console.log('email never stored on the device, 4 digits OK');
  const d=await page(false,810);await d.click('#haveAcc');await d.click('[data-parent-login]');await fill(d);await d.click('#resetMail');await d.waitForSelector('#mailMsg:has-text("راجع")');await d.click('#signParent');await d.waitForSelector('#meEdit');assert.equal(await d.evaluate(()=>__sg.S.coins),356);
  // Signing up by email: the name, then one button, even when the parent's email already has another child
  known=true;const k=await page(false,390);await k.fill('#accName','mail-kid');await k.click('[data-mail-start]');await fill(k);await k.click('#signParent');await k.waitForSelector('#mailMsg:has-text("تم ربط")');await k.click('#gov [data-close]');
  await k.waitForSelector('[data-mail-state]:has-text("✓")');assert.equal(db.prepare('SELECT count(*) AS n FROM parent_links').get().n,2);assert.equal(await k.evaluate(()=>__sg.S.name),'mail-kid');known=false;console.log('Email sign-up with one button, second child on the same email OK');
  // A founder without a linked email approves the device itself and never meets the email form
  const f=await page(false,320);await f.fill('#accName','founder-two');await f.click('#accMake');await f.click('#avSave');await f.waitForSelector('#hub.on');await f.evaluate(()=>__sg.show('me'));await f.waitForSelector('#meSince bdi');
  db.prepare("INSERT INTO founder(one,account) SELECT 1,account FROM player_profiles WHERE player=? ON CONFLICT(one) DO UPDATE SET account=excluded.account,guardian=NULL").run(await f.innerText('#meSince bdi'));
  await f.evaluate(()=>document.querySelector('[data-inbox]').click());await f.waitForSelector('#meHero.boss');await f.click('#gov [data-close]');
  await f.click('.bossAsks');assert(!await f.locator('#bossMail').count());await f.click('#bossPair');await f.waitForURL('**/admin');await f.waitForSelector('#pair:not([hidden])');
  const code=await f.innerText('#device');assert.match(code,/^[0-9a-f]{64}$/);db.prepare('INSERT INTO admins(device) VALUES(?)').run(code);await f.click('#pair button.alt');await f.waitForSelector('main:not([hidden]) #asks');
  await f.click('#backGame');await f.waitForSelector('#ownerAsks:has-text("ما فيه جديد")');await f.click('#ownerAsks');await f.waitForURL('**/admin#asks');console.log('Founder device approval without email OK');
  // Google: a trip out and back, the PIN first when linking, then one tap on a new device. No password and no mail
  uid='google-user';provider='google.com';let asked=null;
  const google=async p=>{await p.route(u=>u.origin+'/'===url&&u.pathname==='/',r=>r.fulfill({contentType:'text/html',body:fs.readFileSync('index.html','utf8').replace("const googleClient='';","const googleClient='qa.apps.googleusercontent.com';")}));
   await p.route('https://accounts.google.com/**',r=>{asked=new URL(r.request().url()).searchParams;const jwt=['h',Buffer.from(JSON.stringify({nonce:asked.get('nonce'),aud:asked.get('client_id')})).toString('base64url'),'s'].join('.');
    return r.fulfill({contentType:'text/html',body:'<script>location.replace('+JSON.stringify(asked.get('redirect_uri')+'#state='+asked.get('state')+'&id_token='+jwt)+')</script>'})});await p.reload({waitUntil:'domcontentloaded'})};
  const g=await page(false,320);await google(g);await g.fill('#accName','google-kid');await g.click('#accMake');await g.click('#avSave');await g.waitForSelector('#hub.on');await g.evaluate(()=>__sg.show('me'));await g.click('#meEdit');await g.fill('#edPin','1234');await g.click('#edSave');
  await g.waitForSelector('#meSince bdi');const kid=await g.innerText('#meSince bdi');
  await folds(g);await g.click('[data-parent-bind]');assert(!await g.isVisible('#parentEmail'));await g.click('#googleGo');await g.locator('[data-acc]').first().click({timeout:3000}).catch(()=>{});await g.fill('#accPinIn','1234');await g.waitForSelector('#mailMsg:has-text("تم ربط")');
  assert.equal(asked.get('response_type'),'id_token');assert.equal(asked.get('scope'),'openid email');assert.equal(sha(idp.get('nonce')),asked.get('nonce'));assert.equal(idp.get('providerId'),'google.com');
  assert.equal(db.prepare('SELECT count(*) AS n FROM parent_links l JOIN player_profiles p USING(account) WHERE p.player=?').get(kid).n,1);assert(!g.url().includes('id_token')&&!await g.evaluate(()=>JSON.stringify(localStorage).includes('id_token')||localStorage.getItem('sg-google')));
  const h=await page(false,820);await google(h);await h.click('#haveAcc');await h.click('[data-parent-login]');await h.click('#googleGo');await h.waitForSelector('#meSince:has-text("'+kid+'")');
  await h.goto(url+'#state=forged&id_token=a.b.c');await h.reload();await h.waitForSelector('#gtoast.show:has-text("Google")');assert(!await h.isVisible('#parentForm'));console.log('Google link with PIN, one tap on a new device and forged return refused OK');
  assert.deepEqual(sent,['VERIFY_EMAIL','PASSWORD_RESET']);console.log('simulated verification, password reset request and recovery on a fresh browser OK')
 }
 assert.deepEqual(errors,[])
 }finally{
  if(live)for(const auth of auths){
    const call=async(path,rev)=>fetch(url+'api/cloud/'+path,{method:'POST',headers:{Origin:url.slice(0,-1),'Content-Type':'application/json'},body:JSON.stringify({auth,rev})});
    const r=await call('pull',0);if(r.ok)await call('remove',(await r.json()).revision);
    assert.equal((await call('pull',0)).status,404);console.log('cleaned QA profile')
  }
  await b.close()
 }
})().catch(e=>{console.log(e.message.slice(0,280),e.stack.split('\n').filter(l=>l.includes('portal.cjs:')).slice(-1));process.exit(1)})
