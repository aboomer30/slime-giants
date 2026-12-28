// Treasures, family top-up, orders and challenge games on a phone screen. Fresh storage, nothing leaves the browser.
const {chromium,webkit}=require('playwright'),fs=require('fs'),assert=require('node:assert/strict'),{mix}=require('./mix.helper.cjs'),url='https://slime-giants.pages.dev/';
const HOUR=36e5,at=s=>Date.parse(s+'+03:00');
(async()=>{
 const b=await(process.env.ENGINE==='webkit'?webkit:chromium).launch(),errors=[],asked=[];
 async function open(now,hash=''){
  const x=await b.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true}),p=await x.newPage();
  p.setDefaultTimeout(9000);p.on('pageerror',e=>errors.push(e.message));
  await p.route('**/*',r=>{const u=r.request().url().split('#')[0],f=u===url?'index.html':u.slice(url.length);if(u.startsWith(url)&&/^(index\.html|(play|plaza|factory)\/[a-z]+\.mjs)$/.test(f))return r.fulfill({path:f,contentType:f.endsWith('html')?'text/html':'text/javascript'});asked.push(u);return r.abort()});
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
  const ready=k=>p.click('.picks.ready '+tr(k),{force:true});await p.click(tr('open-eggs'));await ready('star');await close(p);assert.equal(await p.locator(tr('star')).count(),0);
  await set(p,{coins:2000,gems:60,tr:{eg:[0],pts:130}});
  await p.click(tr('open-eggs'));let c=await S(p);await p.evaluate(()=>{window.__rnd=Math.random;Math.random=()=>.1});await ready('surprise');for(let i=0;i<3;i++)await p.click('#giftTap',{force:true});await p.clock.runFor(900);await p.waitForSelector('.giftGot');{const n=await S(p);assert.equal(n.coins,c.coins+15+25);assert.equal(n.box.count,1);assert.equal(n.tr.sc.n,1)}await close(p);await p.evaluate(()=>{Math.random=window.__rnd});assert.equal(await p.locator(tr('surprise')).count(),0);
  await p.click(tr('nest-0'));assert.equal((await S(p)).tr.in.length,1);assert.equal(await p.locator(tr('hatch-0')).count(),0);
  await p.clock.fastForward(125000);assert.equal(await p.locator('.picks.ready '+tr('hatch-0')).count(),1);await p.click('.nest '+tr('hatch-0'));await p.clock.runFor(900);assert(await p.evaluate(()=>{const c=document.querySelector('#hatchPic'),d=c.getContext('2d').getImageData(c.width/2,c.height*.62,1,1).data;return d[3]>250}),'the creature is drawn');await p.click('#hatchBud');let s=await S(p);assert.equal(s.tr.cr.reduce((a,b)=>a+b),1);assert.equal(s.tr.cr[s.tr.bud],1);
  // road: only reached steps, in order, once each
  await p.click(tr('tab-road'));for(let i=0;i<2;i++)await p.locator(tr('claim')).last().click({force:true});s=await S(p);assert.equal(s.tr.got,2);assert.equal(await p.locator(tr('claim')).count(),0);
  // merchant: rare clothes, a discount and a listed bundle
  await p.click(tr('tab-trader'));const own=Object.keys((await S(p)).own).length;for(const k of ['rare','plain','pack']){await p.click(tr('buy-'+k));if(k!=='pack'){await p.waitForSelector('#wearNow');await p.click('#gov [data-close]')}}s=await S(p);assert.equal(Object.keys(s.own).length,own+2);assert(s.coins<2000&&s.coins>=0);assert.equal(await p.locator(tr('buy-pack')).count(),0);
  const first=await p.locator('.offers b').allTextContents();await p.clock.fastForward(4*HOUR);assert.notDeepEqual(await p.locator('.offers b').allTextContents(),first);
  await p.click('#worldBack');await p.waitForSelector('#giftDot:visible');await p.click(tr('open-eggs'));await p.waitForSelector('.picks.ready '+tr('star'));
  console.log('star, surprise, egg, companion, road and merchant OK')
 },
 // أغراض المحل القديم ترجع بسعرها مرة وحدة، واللي يفتح شي بالمصنع يبقى.
 async refund(){
  const p=await open();await p.click('[data-isle=quick]:visible');await close(p);
  // لاعب جديد: أغراض البداية ببلاش، فما لها ثمن يرجع.
  assert.equal((await S(p)).back,1);await p.click('#tiles [data-tr=open-eggs]');await p.waitForSelector('.picks.ready');assert.equal(await p.locator('[data-tr=back]').count(),0);
  // حساب قديم: ريحتين ولون ومنشط ذهبي، ومعاهم قمرين (واحد يبقى) وغراء يضوي (يبقى)، ورفّين زيادة ولوحة.
  await p.evaluate(()=>{const s=__sg.S;delete s.back;s.inv={s_straw:2,d_pink:1,a_gold:1,gl_moon:2,g_glow:1,g_white:0};Object.assign(s.shop,{n:5,sign:1});s.perk={p_drill:1};s.own={'o:ninja':1};s.coins=10;s.gems=1;__sg.show('hub')});
  const dot=+await p.locator('#giftDot').textContent();await p.click('#tiles [data-tr=open-eggs]');await p.click('.picks.ready [data-tr=back]',{force:true});await p.waitForSelector('#gov.on .gain');
  const text=await p.locator('#gov .gain').textContent();assert(text.includes('+183')&&text.includes('+9'),text);if(process.env.SHOTS)await p.screenshot({path:process.env.SHOTS+'/refund.png'});
  let s=await S(p);assert.deepEqual([s.coins,s.gems,s.back,s.inv,s.shop.n,s.shop.sign,s.perk.p_drill,s.own['o:ninja']],[193,10,1,{gl_moon:1,g_glow:1},3,0,1,1]);
  await close(p);assert.equal(await p.locator('[data-tr=back]').count(),0);await p.click('#worldBack');assert.equal(+await p.locator('#giftDot').textContent(),dot-1);
  // ما ترجع مرة ثانية، لا بعد التحديث ولا بضغطة قديمة، والقمر والمضيء للحين مفتوحين بالمصنع.
  await p.reload({waitUntil:'domcontentloaded'});await p.waitForSelector('#hub.on');await p.evaluate(()=>{const b=document.createElement('button');b.dataset.tr='back';document.body.append(b);b.click();b.remove()});s=await S(p);assert.deepEqual([s.coins,s.gems],[193,10]);
  await p.click('#tiles [data-go=factory]');await p.waitForSelector('[data-pick="g:glow"]:not(.lock)');
  // قائمة «يبقى» هي بالضبط اللي يفتحه المصنع بسعر.
  const R=await import(require('path').resolve('factory/rules.mjs')),opens=[...R.KINDS.filter(k=>k.p).flatMap(k=>k.adds.length?k.adds:[k.base]),...R.BITS.filter(b=>b.p||b.gp).map(b=>b.id)].sort(),keeps=eval(fs.readFileSync('index.html','utf8').match(/facKeeps=new Set\((\[.*?\])\)/)[1]).sort();assert.deepEqual(keeps,opens);
  console.log('old lab items refunded once, unlocks kept, new players get none OK')
 },
 async family(){
  const p=await open(at('2026-12-22T10:00:00'));await p.click('[data-isle=quick]:visible');await close(p);await set(p,{coins:0,gems:0});
  await p.click('#hub [data-go=closet]:visible');await p.click('#lookTabs [data-lookt=new]');await p.click('[data-clt=out]');await p.locator('[data-wish]:visible').first().click();let s=await S(p);const wish=s.tr.wish;assert(wish);
  await p.evaluate(()=>__sg.show('hub'));await p.click('#askLine');await p.waitForSelector('#gov.on .card[data-ask=save]');s=await S(p);
  // A local account cannot reach the founder, and nothing on this device adds coins
  assert.equal(await p.locator('[data-tr^=ask],[data-tr=tab-pay]').count(),0);assert(wish&&await p.locator('#gov #linkCloud').count());await close(p);
  // An allowance saved by the earlier version no longer pays
  await p.evaluate(()=>{__sg.S.tr.pa={c:100,g:2,f:1,w:0};__sg.S.tr.pinNew=5});await p.clock.fastForward(8*24*HOUR);await p.evaluate(()=>__sg.show('hub'));s=await S(p);
  assert.equal(s.coins,0);assert.equal(s.gems,0);assert(!('pa' in s.tr)&&!('pinNew' in s.tr));assert.equal(await p.isVisible('#ownerAsks'),false);
  console.log('wish and founder-only top-ups: no coins from the device OK')
 },
 async orders(){
  const p=await open();await p.click('[data-isle=quick]:visible');await close(p);
  // The waiting customer comes first in the factory, with the gift sign, and pays once.
  assert.equal(await p.isVisible('#facDot'),false);await set(p,{done:5,coins:500});await close(p);assert.equal(await p.isVisible('#facDot'),true);await p.click('#tiles [data-go=factory]');await p.waitForSelector('.fCust.vip');
  const before=await S(p),kind=(await p.locator('.fCust.vip').getAttribute('data-want'));await mix(p,{kind});
  const s=await S(p);assert.equal(s.tr.od,1);assert.equal(s.tr.eg.filter(k=>k===1).length,1);assert(s.gems>=before.gems+2);assert(s.coins>=before.coins+50);
  // an unfinished order never closes a stage
  await set(p,{done:14});assert.equal(await p.isVisible('#facDot'),true);await p.click('#goBtn');await p.waitForSelector('#play.on');console.log('slime order and open stages OK')
 },
 async arcade(){
  const p=await open(0,'#games');await p.waitForSelector('.arcList');await p.tap('.allGames');assert.equal(await p.locator('.arcList [data-arc]:not([data-arc=park]):not([data-arc=winter])').count(),23);
  // without an account the games work and nothing is saved
  await p.click('[data-arc=stack]');await p.click('#arcFree');await p.waitForSelector('.arcCanvas');assert.equal(await p.evaluate(()=>localStorage.getItem('slime-giants-accounts')),null);
  await p.click('#arcBack');await p.click('#arcBack');await p.waitForSelector('.arcList');await p.goto('about:blank');await p.goto(url);await p.click('[data-isle=quick]:visible');await close(p);
  await p.click('#tiles [data-go=games]');await p.click('.allGames');
  // solve the first level of both level games with real touches
  const mod=require('path').resolve('play/arcade.mjs'),A=await import(mod);
  await p.click('[data-arc=ice]');await p.click('#arcGo');await p.waitForSelector('.arcCanvas');
  const m=A.makeIce(1),path=A.routeIce(m,m.start[0],m.start[1]);for(const d of path){await p.keyboard.press(['ArrowUp','ArrowRight','ArrowDown','ArrowLeft'][d]);await p.waitForTimeout(520)}
  await p.waitForSelector('#arcNext');let s=await S(p);assert.equal(s.tr.arc.ice.st.length,1);assert(s.coins>120);
  await p.click('[data-go=games]:visible');await p.click('[data-arc=math]');await p.click('#arcFree');await p.click('[data-digits]');await p.click('[data-band="0"]');
  for(let i=0;i<8;i++){const q=(await p.locator('.arcQ span').allTextContents()),a=+q[0],n=+q[2],v=q[1]==='+'?a+n:a-n;await p.click(`.arcA [data-v="${v}"]`);await p.waitForTimeout(230)}
  assert(+(await p.locator('.arcScore').textContent())>=80);await p.click('#arcBack');assert.equal(await p.locator('.arcMath').count(),0);
  assert(!asked.some(u=>u.includes('/plaza/')&&u.startsWith('ws')));console.log('challenge games, guest mode and level rewards OK')
 }};
 try{const pick=process.argv[2];await Promise.all(Object.entries(all).filter(([k])=>!pick||k===pick).map(([,f])=>f()));assert.deepEqual(errors,[])}
 finally{if(errors.length)console.log(errors);await b.close()}
})().catch(e=>{console.error(e.message.slice(0,900),(e.stack||'').match(/treasure\.cjs:\d+/)?.[0]);process.exit(1)});
