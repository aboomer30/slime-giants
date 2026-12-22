// Playwright mobile tests. Only the HTML is fetched even in live mode.
const {chromium,webkit}=require('playwright'),assert=require('node:assert/strict');
const live=process.argv.includes('--live-test'),url='https://slime-giants.pages.dev/';
(async()=>{
 const b=await(process.env.ENGINE==='webkit'?webkit:chromium).launch(),errors=[];
 try{
  const p=await b.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
  p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(15000);
  await p.route('**/*',r=>{
   if(r.request().url()===url)return live?r.continue():r.fulfill({path:'index.html',contentType:'text/html'});
   return r.abort()
  });
  const state=()=>p.evaluate(()=>__sg.S),hub=async()=>{await p.reload();await p.waitForSelector('#hub.on')};
  const oldSave=async level=>{
   await p.evaluate(n=>{
    const k='slime-giants-v1:main',s=JSON.parse(localStorage.getItem(k));
    Object.assign(s,{done:n-1,pend:{L:n,ready:n>2},coins:5432,gems:61});
    delete s.materials;localStorage.setItem(k,JSON.stringify(s))
   },level);
   await hub()
  };
  const escape=async n=>{
   await p.click('#ov [data-a=start]');
   assert.equal(await p.evaluate(()=>__sg.LV.info.L),n);
   // Simulate collecting everything and reaching the exit, retaining game win logic.
   await p.evaluate(()=>{const l=__sg.LV;l.gs=[];l.key=null;l.sp.forEach(q=>q.s=2);l.p.x=l.m.ex[0]+.5;l.p.y=l.m.ex[1]+.5});
   await p.waitForSelector('#ov [data-a=hub]')
  };
  await p.goto(url);await p.click('[data-isle=quick]');await p.click('.now[data-stage="1"]');await escape(1);
  assert.equal((await state()).done,1);assert.equal((await state()).pend.L,1);
  await p.click('#ov [data-a=next]');await escape(2);await p.click('#ov [data-a=hub]');
  const s=await state();assert.equal(s.done,2);assert.deepEqual([s.pend.L,...s.materials.map(m=>m.L)],[1,2]);
  await p.click('.locked[data-stage="4"]');assert.match(await p.innerText('#trailHint'),/مقفلة/);
  await p.click('.done[data-stage="2"]');await escape(2);await p.click('#ov [data-a=hub]');
  await hub();const after=await state();
  for(const key of ['coins','gems','done','pend','materials'])assert.deepEqual(after[key],s[key],key);
  console.log('Direct 1 to 2, locked 4, replay without duplicate rewards and reload OK');
  await p.click('#toLab');await p.selectOption('#materialChoice','1');assert.equal((await state()).pend.L,2);
  for(let i=0;i<10&&await p.locator('#prep').count();i++)await p.click('#prep');
  for(const id of ['g_white','a_borax'])await p.click('.chip[data-id='+id+']');
  await p.click('#startMix');for(let n=0;n<5;n++)await p.click('#dropBtn');
  await p.locator('#stirBtn').click({delay:1900});await p.waitForSelector('#doneBtn:enabled');
  await p.locator('#doneBtn').evaluate(e=>e.scrollIntoView({block:'center'}));
  const rect=await p.locator('#doneBtn').boundingBox();await p.touchscreen.tap(rect.x+rect.width/2,rect.y+rect.height/2);await p.waitForSelector('#resCv');
  const mixed=await state();assert.deepEqual([mixed.done,mixed.pend.L,mixed.sl[0].l],[2,1,2]);
  console.log('Second material crafted before first OK');
  await oldSave(2);const migrated=await state();assert.deepEqual([migrated.done,migrated.coins,migrated.gems,migrated.pend.L],[2,5432,61,2]);
  assert.match(await p.innerText('#trailMaterial'),/بيت المجرة/);await p.waitForSelector('.now[data-stage="3"]');
  const numbers=[];
  for(let a=0;a<10;a++){
   await p.selectOption('#trailWorld',String(a));
   numbers.push(...await p.locator('#trailBoard [data-stage]').evaluateAll(ns=>ns.map(n=>+n.dataset.stage)))
  }
  assert.deepEqual(numbers,Array.from({length:200},(_,i)=>i+1));
  await oldSave(20);await hub();assert.equal((await state()).gems,66);await p.waitForSelector('.now[data-stage="21"]');
  await oldSave(200);await hub();assert.equal((await state()).done,200);assert.equal((await state()).gems,81);
  assert.equal(await p.locator('.trailPin.done').count(),20);assert.equal(await p.locator('.trailPin.now').count(),0);
  assert.deepEqual(errors,[]);console.log('All 200 map positions and legacy stages 2, 20, 200 OK')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
