// Node 22+ with Playwright, jsqr and pngjs. Default uses in-memory SQLite.
const {chromium,webkit}=require('playwright'),{DatabaseSync}=require('node:sqlite'),fs=require('fs'),assert=require('node:assert/strict');
const jsQR=require('jsqr'),{PNG}=require('pngjs');
const live=process.argv[2]==='--live-test',url='https://slime-giants.pages.dev/';
const folds=p=>p.evaluate(()=>document.querySelectorAll('.meFold').forEach(d=>d.open=true));
(async()=>{
 const db=new DatabaseSync(':memory:');db.exec(fs.readFileSync('schema.sql','utf8'));
 const worker=(await import('data:text/javascript;base64,'+fs.readFileSync('_worker.js').toString('base64'))).default;
 const prepare=(q,args=[])=>({bind:(...v)=>prepare(q,v),first:()=>db.prepare(q).get(...args),run:()=>db.prepare(q).run(...args),all:()=>({results:db.prepare(q).all(...args)})});const env={GIFTS:{prepare,batch:async a=>a.map(q=>q.run())}};
 const browser=await (process.env.ENGINE==='webkit'?webkit:chromium).launch(),errors=[];
 let account,privateCode;
 async function page(width,initial=url,on=browser){
  const p=await on.newPage({viewport:{width,height:850},deviceScaleFactor:2,hasTouch:true});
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
   if(u===url+'qr.js'||u===url+'scan.js')return r.fulfill({path:u.slice(url.length),contentType:'text/javascript'});
   if(u===url+'scan.wasm')return r.fulfill({path:'scan.wasm',contentType:'application/wasm'});
   if(!u.includes('/api/cloud/'))return require('./mix.helper.cjs').files(r)||r.abort();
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
 // A fake camera that films the other device's screen.
 function film(shot){
  const png=PNG.sync.read(shot),W=1280,H=960,y=Buffer.alloc(W*H,70),c=Buffer.alloc(W*H/2,128),k=560/png.width,ox=390,oy=180;
  for(let j=0;j<560;j++)for(let i=0;i<560;i++){const q=(Math.floor(j/k)*png.width+Math.floor(i/k))*4;y[(oy+j)*W+ox+i]=Math.round(16+.859*(.299*png.data[q]+.587*png.data[q+1]+.114*png.data[q+2]))}
  const f=require('path').join(require('os').tmpdir(),'sg-film-'+process.pid+'.y4m'),frame=Buffer.concat([Buffer.from('FRAME\n'),y,c]);
  fs.writeFileSync(f,Buffer.concat([Buffer.from(`YUV4MPEG2 W${W} H${H} F10:1 Ip A1:1 C420\n`),...Array(4).fill(frame)]));return f
 }
 const blocked=async u=>{
  const p=await page(820,u);
  await p.waitForSelector('#pairResult:has-text("انتهى")');
  assert.equal(await p.evaluate(()=>window.__sg.S===null),true);
  assert.ok(p.url()===url);await p.context().close()
 };
 try{
  const a=await page(390);
  await a.click('[data-isle=quick]');await a.evaluate(()=>__sg.show('me'));
  await a.evaluate(()=>Object.assign(__sg.S,{done:29,pend:{L:28,ready:true},materials:[{L:29,ready:false}],coins:9876,gems:54,isle:{pet:1,pets:2,bought:3,decor:3,display:1,album:1,xp:8},own:{'a:aurora':1},perk:{p_shoes:1}}));
  await a.click('#meEdit');await a.click('#edSave');await a.click('#linkCloud');await a.fill('#regName','QR-test');await a.click('#createCloud');await ready(a);await a.click('#manageCloud');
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
  await d.waitForSelector('#hub.on');await d.waitForSelector('#wearNow');await d.click('#gov [data-close]');await d.click('#tiles [data-club=open]');await d.click('.picks [data-isle=week]');
  await d.waitForFunction(()=>/منو بيكون|نجم/.test(document.querySelector('#weekList')?.innerText||''));
  await d.click('#worldBack');await d.click('#worldBack');await d.click('#tiles [data-go=closet]');await d.click('[data-lookt=home]');await d.click('.hmFix');await d.click('[data-item="1"]');await d.click('.hmBar [data-hm=away]');await d.waitForFunction(()=>__sg.S.isle.hm?.r);await d.click('#arcBack');await d.click('#arcBack');await d.click('#lookBack');await d.click('#hub .mechip');await ready(d);
  await d.click('#meEdit');await d.fill('#edName','QR-second');await d.click('#edSave');await ready(d);
  await a.click('#gov [data-close]');await folds(a);await a.click('#me [data-sync-now]');await a.waitForFunction(()=>__sg.S.name==='QR-second');
  if(!live){
   const offer=async()=>{if(await a.isVisible('#gov [data-close]'))await a.click('#gov [data-close]');await ready(a);await folds(a);await a.click('#manageCloud');await a.click('#showPair');await a.waitForSelector('#pairArt canvas');return (await a.innerText('#pairNumber')).replace(/\D/g,'')};
   const join=async p=>{await p.click('#haveAcc');await p.click('[data-join-cloud]');await p.waitForSelector('#joinNumber')};
   const enter=async(p,v)=>{await p.fill('#joinNumber',v);await p.click('#joinGo')},tries=()=>db.exec('DELETE FROM number_tries');
   const n=await offer();assert.match(n,/^\d{8}$/);assert(!JSON.stringify([db.prepare('SELECT * FROM device_numbers').all(),db.prepare('SELECT * FROM device_links').all()]).includes(n));
   const e=await page(320);await join(e);await enter(e,'123');await e.waitForSelector('#cloudError:has-text("٨ خانات")');
   await enter(e,String((+n+1)%1e8).padStart(8,'0'));await e.waitForSelector('#pairResult:has-text("الرقم غلط")');assert.equal(await e.evaluate(()=>window.__sg.S===null),true);
   await e.click('#pairRetry');await e.fill('#joinNumber',n.replace(/\d/g,x=>'٠١٢٣٤٥٦٧٨٩'[x]));assert.equal(await e.inputValue('#joinNumber'),n.slice(0,4)+' '+n.slice(4));await e.click('#joinGo');await ready(e);
   assert.equal(await e.evaluate(()=>__sg.S.done),29);assert.equal(db.prepare('SELECT count(*) n FROM device_numbers').get().n,0);
   const again=await page(320);await join(again);await enter(again,n);await again.waitForSelector('#pairResult:has-text("الرقم غلط")');
   tries();for(let i=0;i<12;i++)assert.equal((await worker.fetch(new Request(url+'api/cloud/pair-number',{method:'POST',headers:{'Content-Type':'application/json',Origin:url.slice(0,-1),'Content-Length':'75'},body:JSON.stringify({auth:'0'.repeat(63)+i%10})}),env)).status,410);
   const good=await offer();await again.click('#pairRetry');await enter(again,good);await again.waitForSelector('#pairResult:has-text("محاولات واجد")');tries();
   await again.click('#pairRetry');await enter(again,good);await ready(again);await e.context().close();await again.context().close();
   const closed=await offer();await a.click('#gov [data-close]');await a.waitForTimeout(300);assert.equal(db.prepare('SELECT count(*) n FROM device_numbers').get().n,0);
   const late=await page(320);await join(late);await enter(late,closed);await late.waitForSelector('#pairResult:has-text("الرقم غلط")');console.log('8-digit number: Arabic digits, one use, wrong, limited and dismissed');
   tries();await offer();const shot=await a.locator('#pairArt canvas').screenshot();
   await late.click('#pairRetry');await late.setInputFiles('#scanFile',{name:'photo.png',mimeType:'image/png',buffer:shot});await ready(late);await late.context().close();console.log('photo of the barcode read');
   await offer();const reel=film(await a.locator('#pairArt canvas').screenshot());
   const cam=await chromium.launch({args:['--use-fake-ui-for-media-stream','--use-fake-device-for-media-stream','--use-file-for-fake-video-capture='+reel]});
   try{const f=await page(320,url,cam);await join(f);await f.click('#scanGo');await ready(f);assert.equal(await f.evaluate(()=>__sg.S.done),29);assert.equal(await f.locator('video').count(),0);console.log('live camera scan joined');
    // play() refused and a first request the camera cannot meet: still scans. Each refusal says what to do.
    await offer();fs.copyFileSync(film(await a.locator('#pairArt canvas').screenshot()),reel);
    const g=await page(390,url,cam);await join(g);
    const fail=async(name,words)=>{await g.evaluate(n=>{navigator.mediaDevices.getUserMedia=()=>Promise.reject(new DOMException('',n))},name);await g.click('#scanGo');await g.waitForSelector(`#scanNote:has-text("${words}")`);assert.equal(await g.innerText('#scanNote small'),name);assert(await g.isVisible('#scanPhoto')&&await g.isVisible('#scanGo'))};
    await g.evaluate(()=>{window.realCam=MediaDevices.prototype.getUserMedia});await fail('NotAllowedError','مانع الكاميرا');await fail('NotReadableError','مشغولة');await fail('NotFoundError','ما طلّعت صورة');
    await g.evaluate(()=>{let n=0;navigator.mediaDevices.getUserMedia=c=>n++?realCam.call(navigator.mediaDevices,c):Promise.reject(new DOMException('','OverconstrainedError'));HTMLMediaElement.prototype.play=()=>Promise.reject(new DOMException('','AbortError'))});
    await g.click('#scanGo');await ready(g);console.log('camera errors explained, refused play still scans')}finally{await cam.close();fs.unlinkSync(reel)}
   const none=await page(820);await join(none);await none.click('#scanGo');await none.waitForSelector('#scanNote:has-text("اكتب الرقم")');assert(await none.isVisible('#scanPhoto')&&await none.isVisible('#joinNumber')&&await none.isHidden('#scanBox'));await none.context().close();console.log('refused camera leaves the number and photo')
  }
  assert.deepEqual(errors,[]);const homes=await Promise.all([a,d].map(p=>p.evaluate(()=>__sg.S.isle.hm?.r)));assert(homes[0]&&homes[0]===homes[1],'homes '+homes);console.log('weekly board read, pet and album restored, furniture change synced back')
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
