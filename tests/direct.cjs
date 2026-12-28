// Only the game document and rule module may load. Solo play must not open a room.
const {webkit,chromium}=require('playwright'),assert=require('node:assert/strict');
const live=process.argv.includes('--live-test'),url='https://slime-giants.pages.dev/';
(async()=>{
 const b=await (process.env.ENGINE==='webkit'?webkit:chromium).launch();
 try{
  const p=await b.newPage({viewport:{width:393,height:852},isMobile:true,hasTouch:true});
  const errors=[],sockets=[];p.setDefaultTimeout(16000);p.on('pageerror',e=>{errors.push(e.message);console.log(e.message)});
  p.on('websocket',ws=>sockets.push(ws.url()));
  await p.route('**/*',r=>{
   const u=r.request().url().split('#')[0];
   if(u===url||u===url+'plaza/tables.mjs'||u===url+'plaza/mafia.mjs'||u===url+'plaza/ludo.mjs'||u===url+'plaza/splash.mjs'){
    if(live)return r.continue();
    return r.fulfill({path:u===url?'dist/index.html':'dist/'+u.slice(url.length),contentType:u===url?'text/html':'text/javascript'})
   }
   if(u.startsWith(url+'guide/mafia-'))return live?r.continue():r.fulfill({path:'dist/'+u.slice(url.length),contentType:'audio/mpeg'});
   return r.abort()
  });
  await p.addInitScript(()=>{
   window.narrated=0;
   const start=AudioBufferSourceNode.prototype.start;
   AudioBufferSourceNode.prototype.start=function(...args){
    if(this.buffer?.duration>1&&this.context.state==='running'&&this.buffer.getChannelData(0).some(n=>Math.abs(n)>.05))window.narrated++;
    return start.apply(this,args)
   }
  });
  const shot=async n=>{if(process.env.SHOTS)await p.screenshot({path:process.env.SHOTS+'/'+n+'.png',fullPage:false})};
  const menu=async()=>{await p.waitForSelector('.gTabs');if(await p.locator('.allGames').count())await p.tap('.allGames');await p.waitForSelector('#pgPanel .pgList');assert.equal(await p.locator('#pgPanel [data-pg=make]').count(),9)};
  await p.goto(url+'#games');await menu();await shot('list');
  for(const i of [0,1,2,3,4,5,6,7,8]){
   await p.tap('[data-pg=make][data-val="'+i+'"]');if(i===7){
    await p.tap('[data-pg=start][data-val="5"]');await p.waitForSelector('.ludoRoll');
    await p.tap('.ludoRoll');await p.waitForSelector('.ludoLog');await p.tap('#sqBack');await menu();continue
   }
   if(i===8){
    await p.tap('[data-pg=start][data-val="4"]');await p.waitForSelector('.paintHand');
    assert.equal(await p.locator('.paintSeats span').count(),4);
    await p.tap('#sqBack');await menu();continue
   }
   if(i===6){
    await p.waitForSelector('.city.night');await p.waitForFunction(()=>window.narrated>=1);await shot('mafia');
    assert.equal(await p.locator('.home').count(),8);
    await p.tap('[data-pg=role]');assert((await p.innerText('.cityPrivate')).includes('مخفي'));await p.tap('[data-pg=role]');
    for(let j=0;j<90&&!(await p.isVisible('.pgEnd'));j++){
     assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
     await p.locator('[data-pg=play]:enabled').first().tap();
     if(j===0){await p.waitForSelector('.cityChat');await p.waitForFunction(()=>window.narrated>=2);await shot('day')}
    }
    await p.waitForSelector('.pgEnd');await p.waitForFunction(()=>window.narrated>=3);await p.selectOption('#citySize','12');await p.tap('[data-pg=start]');
    assert.equal(await p.locator('.home').count(),12);
    await p.tap('#sqBack');await menu();continue
   }
   await p.waitForSelector('#pgPanel .pgSeats');
   assert.equal(await p.locator('#pgPanel .pgSeats span').count(),4);
   assert(!(await p.isVisible('#sqTalk')));assert(!(await p.isVisible('#sqInvite')));
   if(i===0){
    for(let j=0;j<6;j++){const choice=await p.innerText('.cart');await p.locator('.pgGrid button').filter({hasText:choice}).tap()}
    await p.waitForSelector('.pgEnd')
   }
   await p.tap('#sqBack');await menu()
  }
  assert.equal(await p.evaluate(()=>localStorage.getItem('slime-giants-accounts')),null);
  console.log('Direct link, all nine games, fruit and Mafia results without profile OK');
  await p.tap('#sqBack');await p.tap('[data-isle=quick]');await p.waitForSelector('#tiles [data-go=games]');
  const save=()=>p.evaluate(()=>localStorage.getItem('slime-giants-v1:main'));
  const before=await save();assert(before);await shot('map');
  {const r=await p.locator('#tiles [data-go=games]').boundingBox();assert(r.y+r.height<852,'games tile on the first screen')}assert((await p.locator('#goBtn').count())&&!(await p.locator('#villageTitle').isVisible()));
  await p.tap('#tiles [data-go=games]');await menu();await p.tap('[data-pg=make][data-val="5"]');await p.waitForSelector('.pgChase');
  await p.tap('[data-pg=leave]');await menu();await p.tap('#sqBack');assert.equal(await save(),before);
  await p.tap('#hub .mechip');await p.tap('#meBody [data-go=hub]');await p.tap('#tiles [data-go=games]');await menu();
  await p.setViewportSize({width:820,height:970});await shot('tablet');
  assert.deepEqual(sockets,[]);assert.deepEqual(errors,[]);console.log('Profile, map, back, no room sockets, no save changes OK')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
