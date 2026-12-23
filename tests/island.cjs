// Playwright, fresh storage. Live mode never creates cloud state.
const {chromium,webkit}=require('playwright'),fs=require('fs'),assert=require('node:assert/strict');
const live=process.argv.includes('--live-test'),url='https://slime-giants.pages.dev/';
(async()=>{
 const b=await(process.env.ENGINE==='webkit'?webkit:chromium).launch(),errors=[];
 async function open(width,hash=''){
  const p=await b.newPage({viewport:{width,height:844},hasTouch:true,isMobile:true});
  p.setDefaultTimeout(15000);p.on('pageerror',e=>errors.push(e.message.slice(0,100)));
  await p.route('**/*',r=>{const u=r.request().url().split('#')[0];if(u===url)return live?r.continue():r.fulfill({path:'index.html',contentType:'text/html'});return r.abort()});
  await p.addInitScript(()=>{Object.defineProperty(navigator,'clipboard',{value:{writeText:async t=>window.copied=t}})});
  await p.goto(url+hash,{waitUntil:'domcontentloaded'});return p
 }
 try{
 const p=await open(390),click=k=>p.click('[data-isle="'+k+'"]:visible'),get=()=>p.evaluate(()=>__sg.S);
 await click('quick');
 assert.equal((await get()).coins,120);
 await click('town');await p.click('[data-gate=home]');await click('furn-0');await click('furn-0');await click('furn-0');
 assert.equal((await get()).coins,95);await click('back');await click('pets');await click('pet-1');await click('back');
 assert.equal((await get()).coins,50);assert.equal((await get()).isle.pet,1);
 await p.click('#goBtn');await p.click('[data-a=start]');await p.waitForSelector('#helper');
 await p.waitForFunction(()=>__sg.LV.trail?.length>0);
 // Shorten travel to exercise the real collection, exit, recipe and reward handlers.
 await p.evaluate(()=>{const l=__sg.LV;l.gs=[];l.p.x=l.sp[0].x+.5;l.p.y=l.sp[0].y+.5;l.sp[0].dig=.97});
 await p.keyboard.down('Space');await p.waitForFunction(()=>__sg.LV.sp[0].s===2);await p.keyboard.up('Space');
 await p.evaluate(()=>{const l=__sg.LV;l.p.x=l.m.ex[0]+.5;l.p.y=l.m.ex[1]+.5});
 await p.click('[data-a=craft]');while(await p.locator('#prep').count())await p.click('#prep');
 for(const id of ['g_white','a_borax','f_shave'])await p.click('.chip[data-id='+id+']');
 await p.click('#startMix');for(let n=0;n<5;n++)await p.click('#dropBtn');
 await p.locator('#stirBtn').click({delay:1900});await p.waitForSelector('#doneBtn:enabled');
 await p.locator('#doneBtn').evaluate(e=>e.scrollIntoView({block:'center'}));
 const rect=await p.locator('#doneBtn').boundingBox();await p.touchscreen.tap(rect.x+rect.width/2,rect.y+rect.height/2);await p.waitForSelector('#resCv');
 assert.equal((await get()).done,1);assert.equal((await get()).isle.album,1);console.log('first lesson, cover, escape, secret recipe and completion OK');
 await p.evaluate(()=>__sg.show('hub'));await click('quests');const count=(await get()).coins;
 await p.click('[data-isle^="task-0-"]');assert.equal((await get()).coins,count+20);assert.equal(await p.locator('[data-isle^="task-0-"]').count(),0);
 await click('back');await click('album');await click('display-0');await click('home');await click('invite');
 const link=await p.evaluate(()=>window.copied);
 const obj=JSON.parse(Buffer.from(link.split('=')[1],'base64').toString());assert.deepEqual(Object.keys(obj).sort(),['album','decor','display','layout','paints','pet','stage','vip','zone']);assert.equal(obj.display,1);
 const d=await open(820,'#'+link.split('#')[1]);await d.waitForSelector('#scene');await d.click('[data-isle=sample-0]');await d.click('#gov [data-close]');await d.click('#worldBack');await d.waitForSelector('[data-isle=quick]');
 assert.equal(await d.evaluate(()=>localStorage.getItem('slime-giants-accounts')),null);
 await p.reload({waitUntil:'domcontentloaded'});await p.waitForSelector('#hub.on');assert.equal((await get()).isle.pet,1);assert.equal((await get()).isle.decor,1);
 console.log('decor, pet, one-time mission, album shelf, private visitor view and reload OK');
 await p.setViewportSize({width:820,height:1000});
 for(const width of [820,320]){
  await p.setViewportSize({width,height:850});
  for(const page of ['home','pets','quests','week','album','guide']){
   if(page==='home'){await click('town');await p.click('[data-gate=home]')}else await p.click('#hub [data-isle='+page+']');
   assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),page);
   await click('back')
  }
 }
 const gems=(await get()).gems;
 for(let n=0;n<2;n++){
  await click('week');await click('boss');await p.click('[data-a=start]');
  await p.evaluate(()=>{const l=__sg.LV;l.gs=[];l.key=null;for(const s of l.sp)s.s=2;l.p.x=l.m.ex[0]+.5;l.p.y=l.m.ex[1]+.5});
  await p.click('#ov [data-a=hub]');assert.equal((await get()).gems,gems+3);assert.equal((await get()).done,1);assert.equal((await get()).pend,null)
 }
 assert.ok((await get()).isle.pets&16);console.log('320 and 820 layout, weekly reward once, pet unlocked, campaign intact OK');
 assert.deepEqual(errors,[])
 }finally{await b.close()}
})().catch(e=>{console.log(e.message.slice(0,390),e.stack.split('\n').filter(l=>l.includes('island.cjs:')).slice(-1));process.exit(1)})
