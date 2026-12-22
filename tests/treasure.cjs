// Treasures, family top-up, orders and challenge games on a phone screen. Fresh storage, nothing leaves the browser.
const {chromium,webkit}=require('playwright'),fs=require('fs'),assert=require('node:assert/strict'),url='https://slime-giants.pages.dev/';
const HOUR=36e5,at=s=>Date.parse(s+'+03:00');
(async()=>{
 const b=await(process.env.ENGINE==='webkit'?webkit:chromium).launch(),errors=[],asked=[];
 async function open(now,hash=''){
  const x=await b.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true}),p=await x.newPage();
  p.setDefaultTimeout(9000);p.on('pageerror',e=>errors.push(e.message));
  await p.route('**/*',r=>{const u=r.request().url().split('#')[0],f=u===url?'index.html':u.slice(url.length);if(u.startsWith(url)&&/^(index\.html|(play|plaza)\/[a-z]+\.mjs)$/.test(f))return r.fulfill({path:f,contentType:f.endsWith('html')?'text/html':'text/javascript'});asked.push(u);return r.abort()});
  if(now)await p.clock.install({time:now});
  await p.addInitScript(()=>{Object.defineProperty(navigator,'share',{value:undefined});Object.defineProperty(navigator,'clipboard',{value:{writeText:async t=>window.copied=t}})});
  await p.goto(url+hash,{waitUntil:'domcontentloaded'});return p
 }
 const S=p=>p.evaluate(()=>JSON.parse(JSON.stringify(__sg.S))),set=(p,o)=>p.evaluate(o=>{const go=(a,b)=>{for(const k in b)b[k]&&typeof b[k]==='object'&&!Array.isArray(b[k])&&a[k]?go(a[k],b[k]):a[k]=b[k]};go(__sg.S,o);__sg.show('hub')},o);
 const close=async p=>{if(await p.locator('#gov.on [data-close]').count())await p.locator('#gov.on [data-close]').last().click()},tr=k=>'[data-tr="'+k+'"]:visible';
 const all={
 async treasure(){
  const p=await open(at('2026-12-22T10:00:00'));await p.click('[data-isle=quick]:visible');await close(p);
  // star: one for each three-hour slot
  await p.click(tr('star'));await close(p);assert.equal(await p.locator(tr('star')).count(),0);
  await set(p,{coins:2000,gems:60,tr:{eg:[0],pts:130}});
  await p.click(tr('open-eggs'));let c=(await S(p)).coins;await p.click(tr('stamp'));assert.equal((await S(p)).coins,c+15);assert.equal(await p.locator(tr('stamp')).count(),0);
  await p.click(tr('nest-0'));assert.equal((await S(p)).tr.in.length,1);assert.equal(await p.locator(tr('hatch-0')).count(),0);
  await p.clock.fastForward(125000);await p.click(tr('hatch-0'));await p.clock.runFor(900);assert(await p.evaluate(()=>{const c=document.querySelector('#hatchPic'),d=c.getContext('2d').getImageData(c.width/2,c.height*.62,1,1).data;return d[3]>250}),'the creature is drawn');await p.click('#hatchBud');let s=await S(p);assert.equal(s.tr.cr.reduce((a,b)=>a+b),1);assert.equal(s.tr.cr[s.tr.bud],1);
  // road: only reached steps, in order, once each
  await p.click(tr('tab-road'));await p.click(tr('claim'));await p.click(tr('claim'));s=await S(p);assert.equal(s.tr.got,2);assert.equal(await p.locator(tr('claim')).count(),0);
  // merchant: rare clothes, a discount and a listed bundle
  await p.click(tr('tab-trader'));const own=Object.keys((await S(p)).own).length;for(const k of ['rare','plain','pack'])await p.click(tr('buy-'+k));s=await S(p);assert.equal(Object.keys(s.own).length,own+2);assert(s.coins<2000&&s.coins>=0);assert.equal(await p.locator(tr('buy-pack')).count(),0);
  const first=await p.locator('.offers b').allTextContents();await p.clock.fastForward(4*HOUR);assert.notDeepEqual(await p.locator('.offers b').allTextContents(),first);
  await p.click('#worldBack');await p.waitForSelector(tr('star'));
  console.log('star, stamp, egg, companion, road and merchant OK')
 },
 async family(){
  const p=await open(at('2026-12-22T10:00:00'));await p.click('[data-isle=quick]:visible');await close(p);await set(p,{coins:0,gems:0});
  await p.click('#hub [data-go=closet]:visible');await p.click('[data-clt=out]');await p.locator('[data-wish]:visible').first().click();let s=await S(p);const wish=s.tr.wish;assert(wish);
  await p.evaluate(()=>__sg.show('hub'));await p.click(tr('open-eggs'));await p.click(tr('tab-pay'));await p.click(tr('ask-wish'));await p.click('#askSend');const copied=await p.evaluate(()=>window.copied);assert(copied.includes('ممكن تشحنون'));
  // first time: adult sum and a new code, a wrong sum does not open it
  await p.click('#askNow');const sum=(await p.locator('#gov p').first().textContent()).match(/\d+/g).map(Number);
  await p.fill('#parNew','2468');await p.fill('#parSum','5');await p.click('#parSave');assert.equal(await p.locator('#payGo').count(),0);
  await p.fill('#parSum',String(sum[0]*sum[1]));await p.click('#parSave');await p.waitForSelector('#payGo');
  await p.click('#payGo');await p.waitForSelector('#payPic');s=await S(p);assert.equal(s.own[wish],1);assert.equal(s.tr.wish,'');assert.equal(s.coins,0);
  const saved=await p.evaluate(()=>localStorage.getItem('sg-parent-code'));assert(!saved.includes('2468')&&!JSON.stringify(s).includes('2468'));
  // later: the code is asked again, wrong codes lock
  await p.evaluate(()=>{document.querySelector('#gov').classList.remove('on');__sg.show('hub')});await p.click(tr('open-eggs'));await p.click(tr('tab-pay'));await p.click(tr('parent'));
  await p.fill('#parPin','1111');await p.click('#parGo');await p.waitForFunction(()=>document.querySelector('#parMsg').textContent);assert.equal(await p.locator('#payGo').count(),0);
  await p.fill('#parPin','2468');await p.click('#parGo');await p.waitForSelector('#payGo');await p.click('[data-pay=f-1]');await p.click('[data-pay=w-2]');await p.click('[data-pay=p-2]');await p.selectOption('#payWeek','100-2');await p.click('#payGo');
  assert((await p.locator('#gov').textContent()).includes('ماما'));s=await S(p);assert.equal(s.coins,1000);assert.equal(s.tr.pu.length,2);await close(p);
  // allowance lands once on Friday
  await p.clock.fastForward(3*24*HOUR);await p.evaluate(()=>__sg.show('hub'));s=await S(p);assert.equal(s.coins,1100);assert.equal(s.gems,2);await close(p);await p.evaluate(()=>__sg.show('hub'));assert.equal((await S(p)).coins,1100);
  console.log('wish, parent code, top-up and allowance OK')
 },
 async orders(){
  const p=await open();await p.click('[data-isle=quick]:visible');await close(p);
  assert.equal(await p.locator('.orderLine').count(),0);await set(p,{done:5,coins:500});await p.click('.orderLine');await p.click('#orderGo');
  assert(await p.locator('#craft.on').count());const mix=async()=>{while(await p.locator('#prep').count())await p.click('#prep');await p.click('#startMix');for(let n=0;n<5;n++)await p.click('#dropBtn');await p.locator('#stirBtn').click({delay:1900});await p.waitForSelector('#doneBtn:enabled');await p.locator('#doneBtn').evaluate(e=>e.click());await p.waitForSelector('#resCv')};
  const before=await S(p);await mix();const s=await S(p);assert.equal(s.tr.od,1);assert.equal(s.tr.eg.filter(k=>k===1).length,1);assert(s.gems>=before.gems+2);assert((await p.locator('.res').textContent()).includes('استلم طلبه'));
  // an unfinished order never closes a stage
  await set(p,{done:14});assert.equal(await p.locator('.orderLine').count(),1);await p.click('#goBtn');await p.waitForSelector('#play.on');console.log('slime order and open stages OK')
 },
 async arcade(){
  const p=await open(0,'#games');await p.waitForSelector('.arcList');assert.equal(await p.locator('[data-arc]').count(),7);
  // without an account the games work and nothing is saved
  await p.click('[data-arc=stack]');await p.click('#arcGo');await p.waitForSelector('.arcCanvas');assert.equal(await p.evaluate(()=>localStorage.getItem('slime-giants-accounts')),null);
  await p.click('#arcBack');await p.click('#arcBack');await p.waitForSelector('.arcList');await p.goto('about:blank');await p.goto(url);await p.click('[data-isle=quick]:visible');await close(p);
  await p.click('.gameShelf:visible');
  // solve the first level of both level games with real touches
  const mod=require('path').resolve('play/arcade.mjs'),A=await import(mod);
  await p.click('[data-arc=ice]');await p.click('#arcGo');await p.waitForSelector('.arcCanvas');
  const m=A.makeIce(1),path=A.routeIce(m,m.start[0],m.start[1]);for(const d of path){await p.keyboard.press(['ArrowUp','ArrowRight','ArrowDown','ArrowLeft'][d]);await p.waitForTimeout(520)}
  await p.waitForSelector('#arcNext');let s=await S(p);assert.equal(s.tr.arc.ice.st.length,1);assert(s.coins>120);
  await p.click('[data-go=games]:visible');await p.click('[data-arc=math]');await p.click('#arcGo');await p.click('[data-digits]');await p.click('[data-band="0"]');
  for(let i=0;i<8;i++){const q=(await p.locator('.arcQ span').allTextContents()),a=+q[0],n=+q[2],v=q[1]==='+'?a+n:a-n;await p.click(`.arcA [data-v="${v}"]`);await p.waitForTimeout(230)}
  assert(+(await p.locator('.arcScore').textContent())>=80);await p.click('#arcBack');assert.equal(await p.locator('.arcMath').count(),0);
  assert(!asked.some(u=>u.includes('/plaza/')&&u.startsWith('ws')));console.log('challenge games, guest mode and level rewards OK')
 }};
 try{const pick=process.argv[2];await Promise.all(Object.entries(all).filter(([k])=>!pick||k===pick).map(([,f])=>f()));assert.deepEqual(errors,[])}
 finally{if(errors.length)console.log(errors);await b.close()}
})().catch(e=>{console.error(e.message.slice(0,900),(e.stack||'').match(/treasure\.cjs:\d+/)?.[0]);process.exit(1)});
