// The top-up path from a child's tap to the coins: pick a pack with a pretend price, the owner approves, it arrives by itself.
// Runs the real page and the real API code against an in-memory database. Nothing leaves the machine.
// node tests/gift.cjs ask|arrive|sizes   (SHOTS=<folder> keeps pictures)
const {chromium}=require('playwright'),{DatabaseSync}=require('node:sqlite'),fs=require('fs'),assert=require('node:assert/strict'),crypto=require('crypto');
const url='https://slime-giants.pages.dev/',shots=process.env.SHOTS,part=process.argv[2]||'ask';
const sha=x=>crypto.createHash('sha256').update(x).digest('hex');
(async()=>{
 const db=new DatabaseSync(':memory:');db.exec(fs.readFileSync('schema.sql','utf8'));
 const wrap=q=>({bind:(...a)=>({first:()=>db.prepare(q).get(...a),run:()=>db.prepare(q).run(...a),all:()=>({results:db.prepare(q).all(...a)})}),first:()=>db.prepare(q).get(),run:()=>db.prepare(q).run(),all:()=>({results:db.prepare(q).all()})});
 const env={GIFTS:{prepare:wrap},SG_PARENT_WRAP:crypto.randomBytes(32).toString('hex')},secret=crypto.randomBytes(32).toString('hex');
 const worker=(await import('data:text/javascript;base64,'+fs.readFileSync('_worker.js').toString('base64'))).default;
 db.prepare('INSERT INTO admins(device) VALUES(?)').run(sha('device:'+secret));
 const b=await chromium.launch(),errors=[],voices=[];let down=false,drop=0,auth='';
 async function open(w=390,h=844,admin=false){
  const c=await b.newContext({viewport:{width:w,height:h},hasTouch:true,isMobile:!admin,deviceScaleFactor:shots?2:1});
  if(admin)await c.addCookies([{name:'__Host-sgOwner',url,value:secret,secure:true,httpOnly:true,sameSite:'Strict'}]);
  const p=await c.newPage();p.setDefaultTimeout(9000);p.on('pageerror',e=>errors.push(e.message.slice(0,200)));
  await p.route('**/*',async route=>{
   const q=route.request(),u=q.url().split('#')[0],f=u.slice(url.length);
   if(u===url||u===url+'admin')return route.fulfill({path:u===url?'index.html':'admin.html',contentType:'text/html'});
   if(!u.startsWith(url))return route.abort();
   if(f.startsWith('api/')){
    if(down&&!admin||f==='api/cloud/ask'&&drop-->0)return route.abort();
    const body=q.postData()||'';if(f==='api/cloud/save')auth=JSON.parse(body).auth;const r=await worker.fetch(new Request(u,{method:'POST',headers:{Origin:url.slice(0,-1),'Content-Type':'application/json','Content-Length':String(Buffer.byteLength(body)),cookie:(await c.cookies(url)).map(x=>x.name+'='+x.value).join('; ')},body}),env);
    return route.fulfill({status:r.status,contentType:'application/json',body:await r.text()})
   }
   if(f.startsWith('guide/say/'))voices.push(f.slice(10,-4));
   if(/^[a-z0-9/_.-]+$/i.test(f)&&!f.includes('..')&&fs.existsSync(f))return route.fulfill({path:f,contentType:/js$/.test(f)?'text/javascript':f.endsWith('mp3')?'audio/mpeg':'application/octet-stream'});
   return route.abort()
  });
  await p.goto(url+(admin?'admin':''),{waitUntil:'domcontentloaded'});return p
 }
 // One name and one tap, then wait for the first cloud save.
 async function kid(name,w,h){
  const p=await open(w,h);await p.fill('#accName',name);await p.tap('#accMake');await p.tap('#avSave');await p.waitForSelector('#hub.on');
  await p.waitForFunction(()=>__sg.S._sync?.rev&&!__sg.S._sync.dirty);await p.waitForSelector('#askLine:visible');
  await quiet(p);await until(()=>db.prepare('SELECT count(*) AS n FROM names WHERE name=?').get(name).n);return p
 }
 const quiet=p=>p.evaluate(()=>{if(!document.querySelector('#gov .giftIn'))document.querySelector('#gov').classList.remove('on')});
 const until=async f=>{for(let i=0;i<60;i++){if(f())return;await new Promise(r=>setTimeout(r,150))}throw Error('waited too long: '+f)};
 const coins=p=>p.evaluate(()=>[__sg.S.coins,__sg.S.gems]),kind=p=>p.getAttribute('#askLine','data-k'),snap=(p,n)=>shots&&p.screenshot({path:shots+'/gift-'+n+'.png'});
 // The owner taps the real approve button; here the same call goes straight to the API.
 const answer=async(op,name,amount={})=>{const a=db.prepare('SELECT id,coins,gems FROM asks WHERE name=?').get(name),body=JSON.stringify({id:a.id,op,...op==='yes'?{coins:a.coins,gems:a.gems,...amount}:{}}),r=await worker.fetch(new Request(url+'api/asks',{method:'POST',headers:{Origin:url.slice(0,-1),'Content-Type':'application/json','Content-Length':String(body.length),cookie:'__Host-sgOwner='+secret},body}),env);assert.equal(r.status,200)};
 const send=(name,g)=>db.prepare(`INSERT INTO inbox(id,account,coins,gems,extras) SELECT ?,account,?,?,? FROM names WHERE name=?`).run(crypto.randomBytes(16).toString('hex'),g.coins||0,g.gems||0,g.extras||'',name);
 // Asks the server again instead of waiting for the next check. The page itself never asks more than once in 12 seconds.
 const poke=p=>p.evaluate(()=>{clearInterval(window.__poke);const f=()=>document.dispatchEvent(new Event('visibilitychange'));f();window.__poke=setInterval(f,2500)}),still=p=>p.evaluate(()=>clearInterval(window.__poke));
 const opens=p=>p.waitForSelector('#gov.on .giftIn #giftTake',{timeout:20000}),take=async p=>{await still(p);await p.tap('#giftTake',{force:true});await p.waitForSelector('#gov.on .giftIn:has-text("تمت التعبئة")');assert(!(await p.innerText('#gov')).includes('مؤسس'))};
 const parts={
 async ask(){
  const p=await kid('نورة'),[c0,g0]=await coins(p);assert.equal(await kind(p),'pick');await snap(p,'home');
  // Tap, picture, send. No reason, no typing, and going back sends nothing.
  await p.tap('#askLine');await p.waitForSelector('#gov.on .askGrid');assert.equal(await p.locator('.askGrid button .loot').count(),6);assert.deepEqual(await p.locator('.askGrid em').allInnerTexts(),['$0.99','$4.99','$9.99','$19.99','$49.99','$99.99']);const words=await p.innerText('#gov');assert(words.includes('أسعار لعب')&&!/مؤسس|apple|أبل/i.test(words));assert.equal(await p.locator('#gov input,[data-why]').count(),0);await p.waitForTimeout(250);await snap(p,'pick');
  await p.tap('[data-tr=ask-5]');await p.waitForSelector('#askSend');await p.tap('#gov [data-tr=open-pay]');await p.waitForSelector('.askGrid');assert.equal(db.prepare('SELECT count(*) AS n FROM asks').get().n,0);
  await p.tap('[data-tr=ask-1]');await p.waitForSelector('#askSend:has-text("$4.99")');assert(!(await p.innerText('#gov')).includes('مؤسس'));await p.waitForTimeout(250);await snap(p,'send');await p.tap('#askSend');await p.waitForSelector('#gov.on .askBig.wait');await snap(p,'wait');
  assert.deepEqual({...db.prepare('SELECT name,coins,gems,why,wish,state FROM asks').get()},{name:'نورة',coins:200,gems:4,why:12,wish:0,state:0});assert.equal(await kind(p),'wait');assert.deepEqual(await coins(p),[c0,g0]);
  // The owner sees the name and the amount, and no invented reason.
  const o=await open(420,900,true),row=o.locator('#askRows article');await row.waitFor();const text=await row.innerText();assert(text.includes('نورة · 200 ذهب و4 جواهر')&&text.includes('$4.99')&&text.includes('سعر لعب')&&!text.includes('عشان')&&!text.includes('undefined'),text);
  if(shots)await o.screenshot({path:shots+'/gift-owner.png'});
  await row.locator('button').first().click();await o.waitForSelector('#askNote:has-text("تطلع له بروحها")');
  // The child still has the waiting window open: it turns into the gift without a tap.
  await poke(p);await opens(p);await p.waitForTimeout(500);await snap(p,'in');assert.deepEqual(await coins(p),[c0,g0]);
  await take(p);await p.waitForTimeout(900);await snap(p,'got');assert.deepEqual(await coins(p),[c0+200,g0+4]);const bill=await p.innerText('.payBill');assert(bill.includes('$4.99')&&bill.includes(String(c0+200)),bill);await p.tap('#gov [data-close]');
  // Delivered once: the server hears it, nothing opens again, and the next request can go at once on the same day.
  await until(()=>db.prepare('SELECT claimed FROM inbox').get().claimed);await poke(p);await p.waitForTimeout(2600);assert(!await p.isVisible('#gov.on'));assert.equal(await kind(p),'pick');await p.tap('#hub .gems');await p.waitForSelector('#gov.on .askGrid');await p.tap('.askOld summary');assert((await p.innerText('.askOld')).includes('$4.99'));await snap(p,'again');await p.tap('#gov .ghost[data-close]');
  await p.reload({waitUntil:'domcontentloaded'});await p.waitForSelector('#hub.on');await p.waitForTimeout(2600);assert(!await p.isVisible('#gov .giftIn'));assert.deepEqual(await coins(p),[c0+200,g0+4]);
  // The biggest pack right after, on the same day. A refusal is quiet, adds nothing, and leaves the packs open.
  await poke(p);await p.waitForFunction(()=>document.querySelector('#askLine').dataset.k==='pick',null,{timeout:20000});await p.tap('#hub .coins');await p.tap('[data-tr=ask-5]');await p.tap('#askSend');await p.waitForSelector('.askBig.wait');
  await answer('no','نورة');await poke(p);await p.waitForSelector('#gov.on .askGrid',{timeout:20000});assert((await p.innerText('.askNo')).includes('ما مشى'));const packs=await p.$$eval('.askGrid button',b=>b.map(x=>[...x.querySelectorAll('b')].map(y=>+y.textContent.replace(/\D/g,'')))),signs=await p.evaluate(()=>/🪙/u.test(document.body.innerText)||document.querySelectorAll('.askGrid sg-coin').length!==6);await snap(p,'no');assert.deepEqual(await coins(p),[c0+200,g0+4]);assert.equal(db.prepare('SELECT count(*) AS n FROM inbox').get().n,1);
  // The owner may send another amount. Then no price is shown, because it would not match.
  drop=1;await p.tap('[data-tr=ask-0]');await p.tap('#askSend');await p.waitForSelector('.askBig.wait');/* the first try was dropped, the second went by itself */await answer('yes','نورة',{coins:70,gems:0});await poke(p);await opens(p);await take(p);assert(!(await p.innerText('#gov')).includes('$'));assert.deepEqual(await coins(p),[c0+270,g0+4]);await still(p);
  // The server knows its own packs: a changed amount, an unknown pack or a second waiting request is refused.
  const call=o=>p.evaluate(async([auth,o])=>{const r=await fetch('/api/cloud/ask',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({auth,op:crypto.randomUUID().replaceAll('-',''),name:'نورة',coins:50,gems:1,why:11,wish:false,...o})});return r.status},[auth,o]);
  for(const o of [{coins:51},{gems:50},{why:16},{why:17},{why:10},{why:7},{why:-1},{why:'11'}])assert.equal(await call(o),400,JSON.stringify(o));const same={op:'d'.repeat(32)};assert.equal(await call(same),200);assert.equal(await call({}),409);assert.equal(await call(same),200);
  // The same request again after its answer does not open it again.
  await answer('yes','نورة');assert.equal(await call(same),200);assert.equal(db.prepare('SELECT state FROM asks').get().state,1);
  // Every pack on the screen is one the server takes, and one middle pack covers the dearest thing in the shop.
  assert.equal(packs.length,6);for(const [i,[coins,gems]] of packs.entries()){assert.equal(await call({coins,gems,why:11+i}),200,'pack '+i);await answer('no','نورة')}
  assert.deepEqual(packs,[[50,1],[200,4],[450,8],[700,12],[1000,18],[1500,25]]);assert(!signs,'coin emoji on screen');
  for(const v of ['pay-ask','gift-send','pay-sent','pay-in','pay-got'])assert(voices.includes(v)&&fs.existsSync('guide/say/'+v+'.mp3'),'voice '+v);
  console.log('pack with a pretend price, approve, arrives by itself, once, open all day, refusal, server limits OK')
 },
 async arrive(){
  const p=await kid('هيا'),[c0,g0]=await coins(p);
  // Straight from the owner, without a request, with more than coins. Any calm page works.
  await p.evaluate(()=>__sg.show('closet'));send('هيا',{coins:700,gems:2,extras:'moves'});await poke(p);await opens(p);assert(!(await p.innerText('#gov')).includes('مؤسس'));
  // Offline with play that is not saved yet: the gift stays, the coins do not move, and it works when the network returns.
  await still(p);down=true;await p.evaluate(()=>document.querySelector('#lookTabs [data-lookt=face],#lookTabs [data-lookt]:last-child').click());await p.evaluate(()=>document.querySelector('[data-avo]').click());assert(await p.evaluate(()=>__sg.S._sync.dirty));await p.tap('#giftTake',{force:true});await p.waitForTimeout(2500);assert.deepEqual(await coins(p),[c0,g0]);down=false;
  await p.waitForSelector('#gov.on .giftIn:has-text("استلمت هديتك"),.giftFrom:has-text("محفوظة")',{timeout:25000});if(await p.locator('#giftTake').count()){await still(p);await p.tap('#giftTake',{force:true});await p.waitForSelector('#gov.on .giftIn:has-text("استلمت هديتك")')}
  assert.deepEqual(await coins(p),[c0+700,g0+2]);assert((await p.innerText('#gov')).includes('الحركات'));await p.tap('#gov [data-close]');
  // Not during a level: a short note only, and the gift opens when the level card shows. Two gifts come one after the other.
  await p.evaluate(()=>{__sg.S.done=1;__sg.startLevel(2)});await p.tap('#ov [data-a=start]');await p.waitForFunction(()=>!document.querySelector('#ov.on'));
  send('هيا',{extras:'flower'});send('هيا',{coins:50});await p.waitForFunction(()=>!__sg.S._sync.dirty);await poke(p);await p.waitForSelector('#gtoast.show:has-text("وصلتك هدية")',{timeout:20000});assert(!await p.isVisible('#gov.on'));
  await p.evaluate(()=>__sg.show('hub'));await opens(p);assert((await p.innerText('.giftRibbon')).includes('هدية')&&(await p.innerText('.giftFrom')).includes('ربعك'));await p.tap('#giftTake',{force:true});await p.waitForFunction(()=>/استلمت هديتك/.test(document.querySelector('#gov .card').textContent));await p.waitForTimeout(300);await snap(p,'wear');await p.tap('#gov [data-close]');
  await opens(p);assert((await p.innerText('.giftRibbon')).includes('تعبئتك'));await take(p);
  const s=await p.evaluate(()=>[__sg.S.coins,!!__sg.S.own['h:flower'],__sg.S.delivered.length]);assert.deepEqual(s,[c0+750,true,3]);
  // An account that lives on this device only saves itself first, then asks. Nothing on the device adds coins.
  const q=await open();await q.tap('[data-isle=quick]');await q.waitForSelector('#hub.on');await quiet(q);await q.tap('#askLine');await q.waitForSelector('#gov #linkCloud');assert.equal(await q.locator('[data-tr^=ask-]').count(),0);
  await q.tap('#gov #linkCloud');await q.fill('#regName','ريم');await q.tap('#createCloud');await q.waitForSelector('#gov.on .askGrid',{timeout:20000});assert.equal(await q.evaluate(()=>__sg.S.name),'ريم');
  console.log('direct gift, offline, mid-level, two in a row, device-only account OK')
 },
 async sizes(){
  for(const [w,h] of [[320,568],[820,1180],[844,390]]){
   const name='مقاس'+w,p=await kid(name,w,h),fit=async(what,all)=>{const r=await p.evaluate(all=>{const g=document.querySelector('#gov'),q=[...g.querySelectorAll('button')].map(b=>b.getBoundingClientRect());return{x:Math.max(g.scrollWidth-g.clientWidth,document.documentElement.scrollWidth-innerWidth),low:Math.max(...q.map(r=>r.bottom))-innerHeight,small:Math.min(...q.map(r=>r.height))}},all);assert(r.x<=0&&(!all||r.low<=0)&&r.small>=40,what+' '+w+' '+JSON.stringify(r))};
   const line=await p.locator('#askLine').boundingBox();assert(line.height>=44&&line.x>=0&&line.x+line.width<=w);if(h>500)assert(line.y+line.height<=h,'the button is on the first screen '+w+' '+JSON.stringify(line));await snap(p,w+'-home');
   await p.evaluate(()=>{__sg.S.coins=30;__sg.S.tr.wish='o:dragon'});await p.tap('#askLine');await p.waitForSelector('.askWish');await p.waitForTimeout(200);await fit('pick');await snap(p,w+'-pick');
   await p.tap('[data-tr=ask-wish]');await p.waitForSelector('#askSend');await fit('send',true);await p.tap('#askSend');await p.waitForSelector('.askBig.wait');await fit('wait',true);await snap(p,w+'-wait');
   await answer('yes',name,{coins:1500,gems:25});await poke(p);await opens(p);await p.waitForTimeout(700);await fit('gift',true);await snap(p,w+'-in');await take(p);await p.waitForTimeout(900);await fit('got',true);await snap(p,w+'-got');await p.context().close()
  }
  console.log('small phone, tablet and sideways OK')
 }};
 try{await parts[part]();assert.deepEqual(errors,[])}finally{await b.close()}process.exit(0)
})().catch(e=>{console.error(String(e.stack||e).slice(0,1200));process.exit(1)});
