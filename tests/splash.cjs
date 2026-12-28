// No accounts used. Live option opens an unlisted guest room and closes it.
const {chromium,webkit}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs');
const live=process.argv.includes('--live-test'),base='https://slime-giants.pages.dev/';
(async()=>{
 const browser=await(process.env.ENGINE==='webkit'?webkit:chromium).launch(),errors=[];
 async function open(width,hash){
  const p=await browser.newPage({viewport:{width,height:844},isMobile:true,hasTouch:true,reducedMotion:'reduce'});
  p.on('dialog',d=>d.accept());p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(48000);
  if(!live)await p.route('**/*',r=>{
   const path=r.request().url().split('#')[0].slice(base.length);
   if(!path||/^plaza\/[a-z]+\.mjs$/.test(path))return r.fulfill({path:'dist/'+(path||'index.html'),contentType:path?'text/javascript':'text/html'});
   return r.abort()
  });
  await p.addInitScript(()=>Object.defineProperty(navigator,'clipboard',{value:{writeText:async s=>window.inv=s}}));
  await p.goto(base+hash,{waitUntil:'domcontentloaded'});return p
 }
 const shot=async(p,name)=>{
  assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  if(process.env.SHOTS)await p.screenshot({path:process.env.SHOTS+'/'+name+'.png'})
 };
 const start=n=>'[data-pg=start][data-val="'+n+'"]';
 try{
  const p=await open(390,'#uno');await p.waitForSelector('.paintFan');
  const level=i=>'[data-pg=botLevel][data-val="'+i+'"]';
  assert.equal(await p.innerText('.cardTitle h3'),'ورق الألوان');
  assert.equal(await p.getAttribute(level(1),'aria-pressed'),'true');
  await p.tap(level(2));await shot(p,'lobby');
  await p.goto(base+'#uno');await p.reload();await p.waitForSelector('.botMenu');
  assert.equal(await p.getAttribute(level(2),'aria-pressed'),'true');
  await p.tap(start(3));await p.waitForSelector('.paintHand');await shot(p,'play');assert.match(await p.innerText('.botBadge'),/صعب/);
  await p.setViewportSize({width:320,height:714});await shot(p,'small');
  const steps=await p.evaluate(async()=>{
   let moves=0;
   while(!document.querySelector('.pgEnd')&&moves<121){
    const button=document.querySelector('[data-pg=blend]:enabled,[data-pg=play]:enabled');
    if(!button)throw Error('No legal move');button.click();
    if(document.querySelector('.paintChoice')){
     document.querySelector('[data-pg=unmix]').click();
     document.querySelector('[data-pg=blend]:enabled').click();
     document.querySelector('.paintChoice button').click()
    }
    if(document.documentElement.scrollWidth>innerWidth+1)throw Error('overflow');
    moves++;await new Promise(r=>setTimeout(r,10))
   }
   return moves
  });
  await p.waitForSelector('.pgEnd');await p.tap(level(0));await p.tap(start(2));await p.waitForSelector('.paintHand');
  assert.match(await p.innerText('.botBadge'),/سهل/);
  await p.tap('#sqBack');await p.tap('.gTabs [data-gt=table]');await p.waitForSelector('.pgList');await shot(p,'menu');
  assert.equal(await p.locator('.pgList [data-pg=make]').count(),9);
  console.log('Solo link, game, replay, game menu, small phone OK, turns',steps);
  await p.goto(base+'#colors');await p.reload();await p.waitForSelector('.botMenu');assert.equal(await p.getAttribute(level(0),'aria-pressed'),'true');
  await p.close();
  if(live){
   const a=await open(390,'');await a.click('[data-isle=quick]');await a.click('#hub [data-club=open]');await a.click('#world [data-go=plaza]');
   await a.click('[data-sq=createForm]');await a.selectOption('#sqMode','private');await a.click('[data-sq=create]');
   await a.click('[data-sq=invite]');const hash=await a.evaluate(()=>window.inv.split('#')[1]);
   const b=await open(820,'#'+hash);await b.click('[data-isle=quick]');await b.click('[data-sq=code]');
   await a.click('[data-sq=accept]');await b.waitForSelector('#sqScene');
   for(const x of [a,b])await x.click('#pgToggle');
   await a.click('[data-pg=make][data-val="8"]');await b.click('[data-pg=join]');
   await a.waitForSelector('.paintSeats .rail.top .guestSeat');
   assert.equal(await b.locator('.botMenu').count(),0);await a.click(level(0));await a.click(start(4));
   await b.waitForSelector('.paintHand');await shot(b,'tablet');
   assert.equal(await b.locator('.paintSeats span').count(),4);
   for(const [viewer,x] of [a,b].entries()){
    assert.match(await x.innerText('.botBadge'),/سهل/);
    assert.equal(await x.locator('.rail.bottom .mySeat').getAttribute('data-seat'),String(viewer));
    for(const edge of ['top','right','left','bottom'])assert.equal(await x.locator('.rail.'+edge+' .guestSeat').count(),1);
    assert.equal(await x.locator('.paintSeats .backs').count(),3);
    assert.equal(await x.locator('.paintSeats .lit').getAttribute('data-seat'),'0')
   }
   assert.equal(await a.locator('.rail.left .guestSeat').getAttribute('data-seat'),'1');
   assert.equal(await b.locator('.rail.right .guestSeat').getAttribute('data-seat'),'0');
   console.log('Two local viewpoints, four seats, private hands and turn indicator OK');
   await a.locator('[data-pg=play]:enabled,[data-pg=blend]:enabled').first().click();
   if(await a.isVisible('.paintChoice'))await a.locator('.paintChoice button').first().click();
   await b.waitForFunction(()=>!document.querySelector('.paintDesk')?.innerText.includes('طابق اللون أو الرقم'));
   assert.equal(await a.innerText('.paintDesk>small'),await b.innerText('.paintDesk>small'));
   await a.click('#sqPeople');await a.click('[data-sq=endRoom]');await b.waitForSelector('[data-sq=retry]');
   console.log('Private room, two guest browsers, two bots, synced turn and closure OK')
  }
  assert.deepEqual(errors,[])
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
