// Node 22+ & Playwright. In-memory test with stubbed email delivery; no external email.
const {chromium,webkit}=require('playwright'),{DatabaseSync}=require('node:sqlite'),fs=require('fs'),assert=require('node:assert/strict'),crypto=require('crypto');
const url='https://slime-giants.pages.dev/',live=process.argv.includes('--live-test');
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
 let verified=false,sent=[],uid='stub-only';
 const token=()=>['test',Buffer.from(JSON.stringify({aud:'slime-giants',iss:'https://securetoken.google.com/slime-giants',sub:uid,exp:Date.now()/1000+3600,auth_time:Math.floor(Date.now()/1000),email_verified:verified,firebase:{sign_in_provider:'password'}})).toString('base64url'),'stub'].join('.');
 if(!live)global.fetch=async input=>{
  assert.ok(String(input).startsWith('https://identitytoolkit.googleapis.com/v1/accounts:lookup'));
  return Response.json({users:[{localId:uid,emailVerified:verified,providerUserInfo:[{providerId:'password'}]}]})
 };
 async function page(admin=false,width=390){
  const ctx=await b.newContext({viewport:{width,height:844},hasTouch:true});
  if(admin)await ctx.addCookies([{name:'__Host-sgOwner',url,value:secret,secure:true,httpOnly:true,sameSite:'Strict'}]);
  const p=await ctx.newPage();p.setDefaultTimeout(15000);
  p.on('pageerror',e=>{errors.push(e.name);console.log(e.message.slice(0,100))});
  p.on('request',r=>{if(!admin&&r.url()===url+'api/cloud/save'&&r.postDataJSON().rev===0)auths.add(r.postDataJSON().auth)});
  if(!live)await p.route('**/*',async route=>{
   const req=route.request(),u=req.url().split('#')[0];
   if(u===url||u===url+'admin')return route.fulfill({path:u===url?'index.html':'admin.html',contentType:'text/html'});
   if(u.startsWith('https://identitytoolkit.googleapis.com/')){
    if(req.postDataJSON().requestType)sent.push(req.postDataJSON().requestType);
    return route.fulfill({json:{localId:uid,idToken:token(),refreshToken:'stub'}})
   }
   if(u.startsWith('https://securetoken.googleapis.com/')){verified=true;return route.fulfill({json:{id_token:token()}})}
   if(!u.startsWith(url+'api/'))return route.abort();
   const post=req.postData();const r=await worker.fetch(new Request(u,{method:'POST',headers:{Origin:url.slice(0,-1),'Content-Type':'application/json','Content-Length':String(Buffer.byteLength(post)),cookie:admin?'__Host-sgOwner='+secret:''},body:post}),env);
   return route.fulfill({status:r.status,contentType:'application/json',body:await r.text()})
  });
  await p.goto(url+(admin?'admin':''),{waitUntil:'domcontentloaded'});return p
 }
 try{
 const a=await page();
 const digest=sha('testreceipt');
 await a.fill('#accName','QA-player');await a.fill('#accPin','١٢٣٤');await a.click('#accMake');await a.click('#avSave');
 await a.evaluate(d=>{__sg.S.done=26;__sg.S.coins=321;__sg.S.gems=9;__sg.S.received=[d]},digest);
 await a.click('#meEdit');await a.click('#edSave');await a.reload({waitUntil:'domcontentloaded'});
 await a.goto(url+'#find='+digest);await a.click('#giftHits button');await a.fill('#accPinIn','1234');await a.click('#accPinGo');await a.waitForSelector('#meMove');
 assert.equal(await a.evaluate(()=>__sg.S.gems),9);
 await a.click('#meSwitch');await a.click('[data-easy]');await a.fill('#easyName','qa-player');await a.press('#easyName','Enter');await a.fill('#accPinIn','١٢٣٤');await a.click('#accPinGo');
 console.log('receipt lookup and username with Arabic or Latin four-digit PIN OK');
 await a.click('#linkCloud');await a.click('#createCloud');await a.waitForSelector('#portalPanel bdi');await a.click('#gov [data-close]');
 const player=await a.innerText('#portalPanel bdi');
 await a.click('[data-rate]');await a.click('[data-st="4"]');await a.selectOption('#ratingNote','more');await a.click('#rateSave');await a.waitForSelector('#gov.on',{state:'hidden'});
 const guest=await a.evaluate(async()=>{const r=await fetch('/api/dashboard',{method:'POST',headers:{'Content-Type':'application/json'},body:'{}'});return r.status});assert.equal(guest,403);
 const owner=await page(true,400);await owner.fill('#search',player);await owner.click('#find');
 const card=owner.locator('#players article').filter({hasText:player}).first();await card.waitFor();
 const text=await card.textContent();assert.ok(text.includes('321')&&text.includes('26')&&text.includes('أبي مراحل أكثر')&&!text.includes('QA-player'));
 await card.locator('button').click();await owner.fill('#coins','27');await owner.fill('#gems','3');await owner.check('#choices input[value="royal"]');
 owner.on('dialog',d=>d.accept());await owner.click('#issue');await owner.waitForSelector('#issued:has-text("وصلت")');
 await owner.click('#issue');await owner.waitForSelector('#issued:has-text("وصلت")');
 await a.click('[data-inbox]');await a.waitForSelector('#giftList button');assert.equal(await a.locator('#giftList button').count(),1);
 await a.click('#giftList button');await a.waitForFunction(()=>__sg.S.coins===348&&!__sg.S._sync.dirty&&__sg.S.own['o:princess']);
 await a.click('#gov [data-close]');await a.click('[data-inbox]');await a.waitForSelector('#gov:has-text("ما عندك هدايا")');await a.click('#gov [data-close]');
 await owner.click('#reload');await owner.waitForFunction(id=>[...document.querySelectorAll('#direct article')].some(row=>row.textContent.includes(id)&&row.textContent.includes('مستلمة')),player);
 console.log('admin blocked for guest, rank/stats/inventory/rating, direct delivery + duplicate prevention + receipt OK');
 if(!live){
  const fill=async p=>{await p.fill('#parentEmail','qa@example.invalid');await p.fill('#parentPass','test-only-123')};
  await a.click('[data-parent-bind]');await fill(a);await a.click('#createParent');await a.waitForSelector('#mailMsg:has-text("أرسلنا")');await a.click('#parentProfiles .big');await a.waitForSelector('#mailMsg:has-text("تم ربط")');await a.click('#gov [data-close]');
  await a.click('#meSwitch');await a.click('[data-easy]');await a.fill('#easyName','QA@example.invalid');await a.press('#easyName','Enter');await a.fill('#accPinIn','١٢٣٤');await a.click('#accPinGo');await a.waitForSelector('#meMove');
  assert.equal(await a.evaluate(()=>JSON.stringify(localStorage).includes('@example.invalid')),false);
  console.log('verified local email and 4 digits OK');
  const d=await page(false,810);await d.click('[data-parent-login]');await fill(d);await d.click('#resetMail');await d.waitForSelector('#mailMsg:has-text("راجع")');await d.click('#signParent');await d.waitForSelector('#meMove');assert.equal(await d.evaluate(()=>__sg.S.coins),348);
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
