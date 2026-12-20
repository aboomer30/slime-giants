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
   if(u===url||u===url+'plaza/tables.mjs'){
    if(live)return r.continue();
    return r.fulfill({path:u===url?'dist/index.html':'dist/plaza/tables.mjs',contentType:u===url?'text/html':'text/javascript'})
   }
   return r.abort()
  });
  const shot=async n=>{if(process.env.SHOTS)await p.screenshot({path:process.env.SHOTS+'/'+n+'.png',fullPage:false})};
  const menu=async()=>{await p.waitForSelector('#pgPanel .pgList');assert.equal(await p.locator('#pgPanel [data-pg=make]').count(),7)};
  await p.goto(url+'#games');await menu();await shot('list');
  for(const i of [0,1,2,3,4,5,6]){
   await p.tap('[data-pg=make][data-val="'+i+'"]');await p.waitForSelector('#pgPanel .pgSeats');
   assert.equal(await p.locator('#pgPanel .pgSeats span').count(),[1,1,2,3,2,2,3][i]);
   assert(!(await p.isVisible('#sqTalk')));assert(!(await p.isVisible('#sqInvite')));
   if(i===0){
    for(let j=0;j<6;j++){const choice=await p.innerText('.cart');await p.locator('.pgGrid button').filter({hasText:choice}).tap()}
    await p.waitForSelector('.pgEnd')
   }
   if(i===6){await p.tap('[data-pg=play][data-val="1"]');await p.tap('[data-pg=play][data-val="2"]');await p.waitForSelector('.pgEnd')}
   await p.tap('#sqBack');await menu()
  }
  assert.equal(await p.evaluate(()=>localStorage.getItem('slime-giants-accounts')),null);
  console.log('Direct link, all seven games, fruit and Mafia results without profile OK');
  await p.tap('#sqBack');await p.tap('[data-isle=quick]');await p.waitForSelector('#hub .gameShelf');
  const save=()=>p.evaluate(()=>localStorage.getItem('slime-giants-v1:main'));
  const before=await save();assert(before);await shot('map');
  assert((await p.locator('#hub .gameShelf').boundingBox()).y<180);
  await p.tap('#hub .gameShelf');await menu();await p.tap('[data-pg=make][data-val="5"]');await p.waitForSelector('.pgChase');
  await p.tap('[data-pg=leave]');await menu();await p.tap('#sqBack');assert.equal(await save(),before);
  await p.tap('#hub .mechip');await p.tap('#me .gameShelf');await menu();
  await p.setViewportSize({width:820,height:970});await shot('tablet');
  assert.deepEqual(sockets,[]);assert.deepEqual(errors,[]);console.log('Profile, map, back, no room sockets, no save changes OK')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
