const {chromium,webkit}=require('playwright'),{DatabaseSync}=require('node:sqlite'),fs=require('fs'),assert=require('node:assert/strict'),{mix,files}=require('./mix.helper.cjs');
const live=process.argv[2]==='--live-test',url='https://slime-giants.pages.dev/';
const folds=p=>p.evaluate(()=>document.querySelectorAll('.meFold').forEach(d=>d.open=true));
(async()=>{
 const db=new DatabaseSync(':memory:');db.exec(fs.readFileSync('schema.sql','utf8'));
 const worker=(await import('data:text/javascript;base64,'+fs.readFileSync('_worker.js').toString('base64'))).default;
 const prepare=(q,args=[])=>({bind:(...v)=>prepare(q,v),first:()=>db.prepare(q).get(...args),run:()=>db.prepare(q).run(...args),all:()=>({results:db.prepare(q).all(...args)})});const env={GIFTS:{prepare}};
 const b=await (process.env.ENGINE==="webkit"?webkit:chromium).launch(),errors=[],auths=new Set();
 async function page(width){
 const ctx=await b.newContext({viewport:{width,height:860},hasTouch:true});
 const p=await ctx.newPage();p.setDefaultTimeout(17000);
 p.on('pageerror',e=>{errors.push(e.message);console.log('error',e.message.slice(0,120))});
 p.on('request',r=>{if(r.url().includes('/api/cloud/')){const data=r.postDataJSON();if(data.auth)auths.add(data.auth);const {name,...rest}=data;assert.ok(!JSON.stringify(r.url().endsWith('/panel')?rest:data).includes('test-qa'))}});
 if(!live)await p.route('**/*',async r=>{
  const u=r.request().url();if(u===url)return r.fulfill({path:'index.html',contentType:'text/html'});
  if(files(r))return;if(!u.includes('/api/cloud/'))return r.abort();
  const post=r.request().postData();const res=await worker.fetch(new Request(u,{method:'POST',headers:{'Content-Type':'application/json',Origin:url.slice(0,-1),'Content-Length':String(post.length)},body:post}),env);
  return r.fulfill({status:res.status,contentType:'application/json',body:await res.text()})
 });
 await p.goto(url,{waitUntil:'domcontentloaded'});return p
 }
 const ready=async(p,min=1)=>p.waitForFunction(n=>window.__sg?.S?._sync?.rev>=n&&!__sg.S._sync.dirty,min);
 const edit=async(p,n)=>{await p.click('#meEdit');await p.fill('#edName',n);await p.click('#edSave')};
 let a,d,key;
 try{
 a=await page(390);d=await page(820);
 await a.click('[data-isle=quick]');await a.evaluate(()=>__sg.show('me'));
 await a.evaluate(()=>{Object.assign(__sg.S,{gems:17,done:37,tot:50,coins:1234,own:{'o:ninja':1},perk:{p_drill:1}})});
 await edit(a,'test-qa');await a.click('#linkCloud');assert(!await a.isVisible('#regName'));await ready(a);assert.equal(await a.evaluate(()=>__sg.S.name),'test-qa');
 await a.click('#manageCloud');await a.click('#gov summary');await a.click('#showKey');key=await a.inputValue('#recovery');assert.equal(key.length,39);await a.click('#gov [data-close]');

 await d.click('#haveAcc');await d.click('[data-join-cloud]');await d.click('#joinMore summary');await d.fill('#vaultCode',key);await d.click('#fetchCloud');await ready(d);
 const state=async p=>p.evaluate(()=>__sg.S);
 assert.equal((await state(d)).done,37);assert.equal((await state(d)).gems,17);assert.ok((await state(d)).own['o:ninja']);assert.ok((await state(d)).perk.p_drill);
 console.log('cloud create + login two contexts OK');
 await d.evaluate(()=>__sg.show('hub'));await d.click('#gov.on [data-close]');/* شخصيات انفتحت */await d.click('#tiles [data-tr=open-eggs]');await d.click('.picks.ready [data-tr=surprise]',{force:true});for(let i=0;i<3;i++)await d.click('#giftTap',{force:true});await d.waitForSelector('.giftGot');await d.click('#gov [data-close]');await ready(d,2);
 const saved=p=>p.evaluate(()=>JSON.parse(localStorage.getItem('slime-giants-v1:'+JSON.parse(localStorage.getItem('slime-giants-accounts')).last)));
 await a.reload({waitUntil:'domcontentloaded'});await a.waitForSelector('#hub.on');await ready(a,2);assert.deepEqual(await saved(a),await saved(d));console.log('opens on the home, other device reward retrieved');
 // The first device returns after a while: a newer save is in the cloud, and nothing on the home may write before it arrives.
 await a.evaluate(()=>{const k='slime-giants-v1:'+JSON.parse(localStorage.getItem('slime-giants-accounts')).last,s=JSON.parse(localStorage.getItem(k));s.shop.next=1;localStorage.setItem(k,JSON.stringify(s))});
 await d.evaluate(()=>{__sg.S.coins=4321;__sg.show('me')});await edit(d,'test-qa');await ready(d,3);
 await a.route('**/api/cloud/*',async r=>{await new Promise(k=>setTimeout(k,900));return r.fallback()});
 await a.reload({waitUntil:'domcontentloaded'});await a.waitForSelector('#hub.on');await a.waitForTimeout(300);
 assert.equal((await saved(a))._sync.dirty,undefined);await a.waitForFunction(()=>__sg.S.coins===4321);await a.waitForTimeout(1200);
 assert.equal(await a.locator('#takeRemote').count(),0);await a.unroute('**/api/cloud/*');await ready(a,3);
 // Nothing newer in the cloud: opening the home alone never makes a save.
 await a.evaluate(()=>{const k='slime-giants-v1:'+JSON.parse(localStorage.getItem('slime-giants-accounts')).last,s=JSON.parse(localStorage.getItem(k));s.shop.next=1;localStorage.setItem(k,JSON.stringify(s))});const quietRev=(await saved(a))._sync.rev;
 await a.reload({waitUntil:'domcontentloaded'});await a.waitForSelector('#hub.on');await ready(a,quietRev);await a.waitForTimeout(700);assert.deepEqual([(await saved(a))._sync.rev,!!(await saved(a))._sync.dirty],[quietRev,false]);
 await d.evaluate(()=>__sg.show('hub'));await d.waitForFunction(n=>__sg.S._sync.rev===n&&!__sg.S._sync.dirty,(await state(a))._sync.rev);
 console.log('home waits for the first sync, no false conflict');
 await a.click('#hub .mechip');
 await folds(a);await a.click('#meMove');await a.waitForSelector('#mvCode');assert.ok(!(await a.inputValue('#mvCode')).includes(key));await a.click('#gov [data-close]');
 await d.evaluate(()=>__sg.show('me'));await a.context().setOffline(true);
 await a.route('**/api/cloud/*',r=>r.abort());
 await edit(a,'offline');await a.waitForFunction(()=>__sg.S._sync.dirty);
 const rev=(await state(d))._sync.rev;await edit(d,'second');await ready(d,rev+1);
 await a.unroute('**/api/cloud/*');await a.context().setOffline(false);
 await a.waitForSelector('#takeRemote');await a.click('#takeRemote');
 assert.equal((await state(a)).name,'second');assert.equal(await a.evaluate(()=>JSON.parse(localStorage.getItem('slime-giants-accounts')).list.length),2);
 console.log('offline conflict protected and forked');
 await folds(a);await a.click('#manageCloud');await a.click('#gov summary');await a.click('#previousCloud');await a.waitForFunction(()=>JSON.parse(localStorage.getItem('slime-giants-accounts')).list.length===3);console.log('backup OK');
 await d.context().setOffline(true);await d.route('**/api/cloud/*',r=>r.abort());await edit(d,'recover');await d.waitForTimeout(600);await d.unroute('**/api/cloud/*');await d.context().setOffline(false);await ready(d,rev+2);console.log('auto retry OK');
 // A slime made on one device, with a stage material, arrives on the other. A mix left open in the old lab is finished once and never lost.
 await d.evaluate(()=>{__sg.S.pend={L:37};__sg.show('hub')});await d.click('#tiles [data-go=factory]');await mix(d,{kind:'classic',drops:'b',house:true});await d.waitForFunction(()=>__sg.S.tot===51&&!__sg.S._sync.dirty);
 await d.evaluate(()=>{__sg.S.inMix={s:{n:'ناقص',c:'#ff66aa',t:'jelly',g:[],a:1,gl:0,w:0,seed:5},gems:0};__sg.show('me')});await edit(d,'recover');await d.waitForFunction(()=>!__sg.S._sync.dirty);
 await folds(a);await a.click('#me [data-sync-now]');await a.waitForFunction(()=>__sg.S.inMix);assert.deepEqual([(await state(a)).tot,(await state(a)).sl[0].l,(await state(a)).pend],[51,37,null]);
 await a.evaluate(()=>__sg.show('hub'));await a.click('#tiles [data-go=factory]');await a.waitForSelector('[data-pick="g:white"]');await a.waitForFunction(()=>__sg.S.tot===52&&!__sg.S.inMix&&!__sg.S._sync.dirty);assert.equal((await state(a)).sl[0].n,'ناقص');
 await d.reload({waitUntil:'domcontentloaded'});await d.waitForFunction(()=>__sg.S?.tot===52&&!__sg.S.inMix);assert.equal((await state(d)).sl.filter(x=>x.n==='ناقص').length,1);assert.equal((await state(d)).done,37);await d.click('#hub .mechip');
 console.log('factory slime, material and an old open mix moved between two devices once');
 await folds(d);await d.click('#manageCloud');await d.click('#gov summary');d.once('dialog',dialog=>dialog.accept());await d.click('#eraseCloud');await d.waitForSelector('#linkCloud');assert.equal((await state(d)).name,'recover');
 assert.equal(auths.size,1);assert.deepEqual(errors,[]);console.log('cloud removal, local kept OK')
 }finally{
 if(live){for(const auth of auths){
 const call=async(path,rev)=>fetch(url+'api/cloud/'+path,{method:'POST',headers:{Origin:url.slice(0,-1),'Content-Type':'application/json'},body:JSON.stringify({auth,rev})});
 let r=await call('pull',0);if(r.ok){await call('remove',(await r.json()).revision);r=await call('pull',0)}console.log('test account after cleanup',r.status);assert.equal(r.status,404)
 }}
 await b.close()
 }
})().catch(e=>{console.log(e.message.slice(0,420),e.stack.split('\n').filter(v=>v.includes('cloud.cjs:')).slice(-1));process.exit(1)})
