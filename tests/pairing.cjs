// Node 22+ with Playwright, jsqr and pngjs. Default uses in-memory SQLite.
const {chromium,webkit}=require('playwright'),{DatabaseSync}=require('node:sqlite'),fs=require('fs'),assert=require('node:assert/strict');
const jsQR=require('jsqr'),{PNG}=require('pngjs');
const live=process.argv[2]==='--live-test',url='https://slime-giants.pages.dev/';
const folds=p=>p.evaluate(()=>document.querySelectorAll('.meFold').forEach(d=>d.open=true));
(async()=>{
 const db=new DatabaseSync(':memory:');db.exec(fs.readFileSync('schema.sql','utf8'));
 const worker=(await import('data:text/javascript;base64,'+fs.readFileSync('_worker.js').toString('base64'))).default;
 const prepare=(q,args=[])=>({bind:(...v)=>prepare(q,v),first:()=>db.prepare(q).get(...args),run:()=>db.prepare(q).run(...args),all:()=>({results:db.prepare(q).all(...args)})});const env={GIFTS:{prepare}};
 const browser=await (process.env.ENGINE==='webkit'?webkit:chromium).launch(),errors=[];
 let account,privateCode;
 async function page(width,initial=url){
  const p=await browser.newPage({viewport:{width,height:850},deviceScaleFactor:2,hasTouch:true});
  p.setDefaultTimeout(15000);
  p.on('pageerror',e=>errors.push(e.name));
  p.on('request',r=>{
   if(r.url().includes('/api/cloud/')){
    const data=r.postDataJSON();if(r.url().endsWith('/save')&&data.rev===0)account=data.auth;
    if(privateCode&&r.postData().includes(privateCode))errors.push('plaintext')
   }
  });
  if(!live)await p.route('**/*',async r=>{
   const req=r.request(),u=req.url().split('#')[0];
   if(u===url)return r.fulfill({path:'index.html',contentType:'text/html'});
   if(u===url+'qr.js')return r.fulfill({path:'qr.js',contentType:'text/javascript'});
   if(!u.includes('/api/cloud/'))return r.abort();
   const post=req.postData(),res=await worker.fetch(new Request(u,{method:'POST',headers:{'Content-Type':'application/json',Origin:url.slice(0,-1),'Content-Length':String(post.length)},body:post}),env);
   return r.fulfill({status:res.status,contentType:'application/json',body:await res.text()})
  });
  await p.goto(initial,{waitUntil:'domcontentloaded'});return p
 }
 const ready=async p=>p.waitForFunction(()=>window.__sg?.S?._sync?.rev&&!__sg.S._sync.dirty);
 async function scan(p){
  await p.click('#showPair');
  await p.waitForSelector('#pairArt canvas');
  const shot=PNG.sync.read(await p.locator('#pairArt canvas').screenshot());
  const result=jsQR(new Uint8ClampedArray(shot.data),shot.width,shot.height);
  assert.ok(result&&result.data.startsWith(url+'#pair=')&&!result.data.includes(privateCode),'invalid QR');
  return result.data
 }
 const blocked=async u=>{
  const p=await page(820,u);
  await p.waitForSelector('#pairResult:has-text("انتهى")');
  assert.equal(await p.evaluate(()=>window.__sg.S===null),true);
  assert.ok(p.url()===url);await p.context().close()
 };
 try{
  const a=await page(390);
  await a.click('#nameAcc summary');await a.fill('#accName','QR-test');await a.click('#accMake');await a.click('#avSave');
  await a.evaluate(()=>Object.assign(__sg.S,{done:29,pend:{L:28,ready:true},materials:[{L:29,ready:false}],coins:9876,gems:54,isle:{pet:1,pets:2,bought:3,decor:3,display:1,album:1,xp:8},own:{'a:aurora':1},perk:{p_shoes:1}}));
  await a.click('#meEdit');await a.click('#edSave');await a.click('#linkCloud');await a.click('#createCloud');await ready(a);
  privateCode=await a.evaluate(()=>localStorage.getItem('sg-vault-1:main'));
  const canceled=await scan(a);
  const cancel=a.waitForResponse(r=>r.url().endsWith('/pair-cancel'));await a.click('#gov [data-close]');assert.equal((await cancel).status(),200);
  await blocked(canceled); console.log('QR screenshot decoded, dismissal revoked link');
  if(!live){
   await folds(a);await a.click('#manageCloud');const expired=await scan(a);
   db.exec('UPDATE device_links SET deadline=unixepoch()-1');await blocked(expired);
   await a.click('#gov [data-close]');console.log('expired link rejected')
  }
  await folds(a);await a.click('#manageCloud');const link=await scan(a);
  const d=await page(820,link);await ready(d);
  assert.ok(d.url()===url);assert.deepEqual(await d.evaluate(()=>__sg.S),await a.evaluate(()=>__sg.S));
  await blocked(link);
  await d.reload({waitUntil:'domcontentloaded'});await ready(d);
  assert.equal(await d.evaluate(()=>__sg.S.done),29);
  assert.deepEqual(await d.evaluate(()=>[__sg.S.pend,...__sg.S.materials]),[{L:28,ready:true},{L:29,ready:false}]);
  console.log('automatic pairing, balances, inventory, reload, replay protection verified');
  await d.waitForSelector('#hub.on');await d.click('#hub [data-isle=week]');
  await d.waitForFunction(()=>/منو بيكون|نجم/.test(document.querySelector('#weekList')?.innerText||''));
  await d.click('#worldBack');await d.click('#hub [data-isle=town]');await d.click('[data-gate=home]');await d.click('[data-isle=furn-1]');await d.click('#worldBack');await d.click('.mechip');await ready(d);
  await d.click('#meEdit');await d.fill('#edName','QR-second');await d.click('#edSave');await ready(d);
  await a.click('#gov [data-close]');await folds(a);await a.click('#me [data-sync-now]');await a.waitForFunction(()=>__sg.S.name==='QR-second');
  assert.deepEqual(errors,[]);assert.equal(await a.evaluate(()=>__sg.S.isle.decor),1);console.log('weekly board read, pet and album restored, furniture change synced back')
 }finally{
  try{
   if(live&&account){
    const call=async(path,rev)=>fetch(url+'api/cloud/'+path,{method:'POST',headers:{Origin:url.slice(0,-1),'Content-Type':'application/json'},body:JSON.stringify({auth:account,rev})});
    const r=await call('pull',0);
    if(r.ok)await call('remove',(await r.json()).revision);
    assert.equal((await call('pull',0)).status,404);console.log('test profile removed')
   }
  }finally{await browser.close()}
 }
})().catch(e=>{console.log(e.message.replace(/[a-f0-9]{32,}/gi,'[redacted]').slice(0,260),e.stack.split('\n').filter(v=>v.includes('pairing.cjs:')).slice(-1));process.exit(1)})
