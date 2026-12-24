// Entry and home on phones and tablets: players first, one tap in, every place shown once.
const {chromium}=require('playwright'),{existsSync,readFileSync}=require('fs'),assert=require('assert/strict');
(async()=>{const b=await chromium.launch(existsSync('/usr/bin/google-chrome')?{executablePath:'/usr/bin/google-chrome'}:{}),errors=[];
 try{for(const [width,height] of [[320,660],[390,844],[820,1180],[1180,820]]){
  const p=await b.newPage({viewport:{width,height},isMobile:true,hasTouch:true});p.setDefaultTimeout(12000);p.on('pageerror',e=>errors.push(e.message));
  await p.route('**/*',r=>new URL(r.request().url()).pathname==='/'?r.fulfill({contentType:'text/html',body:readFileSync('index.html','utf8')}):r.fulfill({status:404,json:{}}));
  const on=id=>p.waitForSelector('#'+id+'.on'),fits=async()=>assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),width+' overflow');
  const inView=async s=>{const r=await p.locator(s).first().boundingBox();assert(r&&r.y>=0&&r.y+r.height<=height,s+' '+width)};
  await p.goto('https://slime-giants.pages.dev/');await inView('#quickStart .big');assert(!await p.isVisible('[data-parent-login]')&&await p.isVisible('#accName'));await fits();
  // Name and one button come first; email and another device are the second choice; nothing else asks a question.
  await p.click('#accMake');assert.equal(await p.locator('#acc.on').count(),1);assert.match(await p.innerText('#gtoast'),/اسمك/);await inView('#accName');await inView('[data-mail-start]');await inView('#haveAcc');assert.equal(await p.locator('#accBody input').count(),1);
  await p.click('#haveAcc');assert.equal(await p.locator('.waysIn .big').count(),2);await fits();await p.click('[data-am=import]');await p.waitForSelector('#accCode');await p.click('#accBody [data-am=have]');await p.click('#accBody [data-am=new]');
  await p.click('[data-isle=quick]');await on('hub');await p.reload();await on('hub');await fits();
  assert(await p.evaluate(()=>document.documentElement.scrollHeight)<height*2.6);
  assert.match(await p.innerText('#hub .mechip'),/^حسابي\s/);
  for(const k of ['gems','coins']){await p.tap('#hub .'+k);await on('world');await p.waitForSelector('.askBox');assert.equal(await p.getAttribute('[data-tr=tab-pay]','aria-selected'),'true');await fits();await p.click('#worldBack');await on('hub')}
  for(const id of ['me','closet','hub']){assert(await p.evaluate(id=>{__sg.S.coins=12450;__sg.S.gems=620;__sg.show(id);const bar=document.querySelector('#'+id+' .bar'),t=bar.querySelector('h2')||bar.querySelector('#meName'),r=document.createRange();r.selectNodeContents(t);const a=r.getBoundingClientRect(),g=bar.querySelector('.gems').getBoundingClientRect();return a.left>=g.right-1&&bar.querySelector('.coins').getBoundingClientRect().left>=0},id),id+' title covered '+width)}
  if(width>=760)assert(await p.evaluate(()=>{const r=q=>document.querySelector(q).getBoundingClientRect(),go=r('#goBtn'),t=r('#tiles'),m=r('#trailZone');return Math.abs(go.top-t.top)<30&&(go.right<=t.left+1||t.right<=go.left+1)&&m.top-Math.max(go.bottom,t.bottom)<130}),width+' play button beside the tiles, no empty gap above the map');
  // Six picture tiles, three in a row, each place once; one play button and nothing left of the old menus.
  const tiles=p.locator('#tiles button'),names=await tiles.evaluateAll(a=>a.map(x=>x.innerText.trim().split('\n')[0]));assert.equal(new Set(names).size,6);
  const tops=await tiles.evaluateAll(a=>a.map(x=>Math.round(x.getBoundingClientRect().top)));assert.equal(tops.filter(y=>y===tops[0]).length,3);
  assert.equal(await p.locator('#goBtn:visible').count(),1);assert.equal(await p.locator('#dock,.fastLane,#fastStage,#toLab').count(),0);await inView('#goBtn');for(let i=0;i<6;i++){const r=await tiles.nth(i).boundingBox();assert(r.y+r.height<=height,'tile '+i+' below the first screen '+width)}
  for(let i=0;i<6;i++){await tiles.nth(i).click();assert(!await p.isVisible('#hub'),names[i]);await p.evaluate(()=>__sg.show('hub'));await on('hub')}
  await p.click('#rankLine');assert.equal(await p.locator('.rankList li').count(),10);await p.click('#gov [data-close]');
  const quiet=await p.innerText('#sound');await p.click('#sound');assert.notEqual(await p.innerText('#sound'),quiet);
  await p.click('.setLine [data-isle=guide]');await p.click('[data-isle=atlas]');await on('atlas');await p.evaluate(()=>__sg.show('hub'));
  // A second child with a PIN on the same device
  // The profile fits about one screen; rare actions wait inside two folds, and every one is still there
  await p.click('#hub .mechip');await on('me');const tall=await p.evaluate(()=>document.documentElement.scrollHeight/innerHeight);assert(tall<1.6,'profile height '+tall);await fits();
  assert(!await p.isVisible('#meDel')&&!await p.isVisible('#meMove')&&await p.isVisible('#meEdit')&&await p.isVisible('#linkCloud'));
  await p.click('#meAccount summary');await p.waitForSelector('#meMove');assert(await p.isVisible('#meDel'));await p.click('#meGifts summary');await p.waitForSelector('#giftPanel [data-gift]');assert(await p.isVisible('#giftPanel [data-receipts]'));
  await p.click('#meSwitch');await p.click('[data-am=new]');assert(await p.isVisible('#accName')&&!await p.isVisible('.accs')&&!await p.isVisible('#accCode'));await p.fill('#accName','second');await p.click('#accMake');await p.click('#avSave');
  // One tap with a name: a new colour, and the online save starts by itself. The PIN waits in the profile.
  await p.evaluate(()=>__sg.show('me'));assert(await p.evaluate(()=>{const a=JSON.parse(localStorage.getItem('slime-giants-accounts')).list;return a[0].col!==a[1].col&&!localStorage.getItem('sg-vault-1:'+a[0].id)&&!!localStorage.getItem('sg-vault-1:'+a[1].id)}));assert(!await p.isVisible('#linkCloud')&&await p.isVisible('#manageCloud')&&await p.isVisible('[data-parent-bind]'));
  await p.click('#meEdit');await p.fill('#edPin','1234');await p.click('#edSave');
  await p.reload();await on('acc');await inView('.accs [data-acc]');await inView('.accs [data-acc]:nth-child(2)');await inView('#haveAcc');await fits();
  await p.click('.accs [data-acc]:nth-child(2)');await p.locator('#accPinIn').pressSequentially('111');await p.click('#accPinGo');assert((await p.innerText('#accPinErr')).includes('الأربع'));
  await p.locator('#accPinIn').pressSequentially('1');assert((await p.innerText('#accPinErr')).includes('غلط'));assert.equal(await p.inputValue('#accPinIn'),'');
  await p.locator('#accPinIn').pressSequentially('١٢٣٤');await on('hub');assert.equal(await p.innerText('#meName'),'second');
  await p.reload();await p.click('.accs [data-acc]');await on('hub');await p.close();
 }
 assert.deepEqual(errors,[]);console.log('Phone and iPad: one tap in, players first, four digits, one play button, six places once, ranks, sound and guide OK')
 }finally{await b.close()}})().catch(e=>{console.error(e.message.slice(0,500));process.exit(1)});
