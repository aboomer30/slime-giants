// Two isolated mobile browsers with a synthetic mic. Live test uses a private, unlisted room only.
const {chromium,webkit}=require('playwright'),fs=require('node:fs'),assert=require('node:assert/strict');
const live=process.argv.includes('--live-test'),safari=process.env.ENGINE==='webkit',url=live?'https://slime-giants.pages.dev/':'http://127.0.0.1:8784/';
(async()=>{
 const b=await(safari?webkit:chromium).launch(safari?{}:{args:['--use-fake-device-for-media-stream','--use-fake-ui-for-media-stream']});
 const errors=[],at=(key,id)=>'[data-sq="'+key+'"]'+(id===undefined?'':'[data-arg="'+id+'"]');
 async function open(width,hash=''){
  const p=await b.newPage({viewport:{width,height:844},isMobile:true,hasTouch:true});
  if(!live&&!safari)await p.context().grantPermissions(["local-network-access"],{origin:url});
  p.setDefaultTimeout(18000);p.on('pageerror',e=>{errors.push(e.message);console.error(e.stack?.slice(0,280))});p.on('dialog',d=>d.accept());
  await p.route('**/*',r=>r.request().resourceType()==='document'?(live?r.continue():r.fulfill({contentType:'text/html',body:fs.readFileSync('index.html','utf8').replace('wss://slime-giants.pages.dev/api/plaza','ws://127.0.0.1:8784/')})):r.abort());
  await p.addInitScript(()=>{
   Object.defineProperty(navigator,'clipboard',{value:{writeText:async m=>window.inv=m}});
   window.framesPlayed=0;window.playTimes=[];
   const orig=AudioBufferSourceNode.prototype.start;
   AudioBufferSourceNode.prototype.start=function(...args){
    if(this.buffer?.sampleRate===16000&&this.buffer.length===1280){window.playTimes.push(args[0]);if(this.buffer.getChannelData(0).some(x=>Math.abs(x)>.005))window.framesPlayed++}
    return orig.apply(this,args)
   };
   if(navigator.mediaDevices){const ask=navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices);
    navigator.mediaDevices.getUserMedia=async c=>{window.testMic=await ask(c);return window.testMic}}
  });
  if(!live)p.on('console',e=>{if(e.text().includes('WebSocket'))console.log(e.text())});
  await p.goto(url+hash);await p.click('[data-isle=quick]');if(!hash){await p.click('#hub [data-club=open]');await p.click('#world [data-go=plaza]')}await p.waitForSelector('#sqList');
  return p
 }
 let a,d;
 const shot=async(p,n)=>{if(process.env.SHOTS)await p.screenshot({path:process.env.SHOTS+'/'+n+'.png'})};
 try{
  a=await open(390);await shot(a,'entry');
  const oldName=await a.evaluate(()=>__sg.S.name);
  await a.click('#sqRename');await a.fill('#sqAlias','www.x');await a.click('#sqSaveAlias');assert(await a.isVisible('#sqAlias'));
  await a.fill('#sqAlias','نجم٢');await a.click('#sqSaveAlias');assert(await a.isVisible('#sqAlias'));
  await a.fill('#sqAlias','نجم البحر');await a.click('#sqSaveAlias');assert.equal(await a.evaluate(()=>__sg.S.name),oldName);
  await a.click(at('createForm'));await a.selectOption('#sqMode','private');await a.selectOption('#sqMax','6');await a.click(at('create'));
  await a.waitForSelector('#sqScene');await shot(a,'scene');await a.click(at('invite'));
  const link=await a.evaluate(()=>window.inv);assert.match(link,/#square=[A-Z2-9]{10}$/);
  d=await open(820,'#'+link.split('#')[1]);assert.equal(await d.inputValue('#sqCode'),link.split('=')[1]);
  await d.click(at('code'));await a.click(at('accept'));await d.waitForSelector('#sqScene');
  assert.match(await a.innerText('#sqPeople'),/2.*6/);assert(await d.isHidden('#sqForm'));assert(await a.isHidden('#sqMic'));
  console.log('Private link, 6 slots, approval and quiet entry OK');
  await d.click('#sqRename');await d.locator('#sqSuggestions button').first().click();await d.click('#sqSaveAlias');await d.waitForSelector('#sqEditor',{state:'hidden'});
  await a.waitForFunction(()=>__sg.S.plazaNick==='نجم البحر');
  await a.click(at('quick',0));await d.waitForSelector('#sqLog p');assert.match(await d.innerText('#sqLog'),/نجم البحر/);await d.click('#sqChat');await a.click('#sqChat');
  await a.fill('#sqText','يلا نبدأ');await a.click('#sqForm button');await d.waitForSelector('#sqLog [data-type=say]');
  await a.click(at('tab',0));await a.click(at('pose',6));
  await d.click(at('tab',3));await d.locator(at('home')).first().click();await d.waitForSelector('#sqHouse:visible');await shot(a,'chat');
  await a.click(at('tab',2));await a.click(at('round',1));await d.click(at('vote'));await a.click(at('vote'));
  await d.waitForFunction(()=>document.querySelector('#sqRound').textContent.includes('مشترك'));await a.click(at('cancel'));
  console.log('Quick and typed messages, moves, home and simultaneous voting OK');
  if(!safari){
   const e=await open(390,'#'+link.split('#')[1]);
   await e.click(at('code'));await a.click(at('accept'));await e.waitForSelector('#sqScene');
   await Promise.all([a,d,e].map(p=>p.click('#sqListen')));
   await Promise.all([a,d].map(p=>p.tap('#sqMic')));
   await Promise.all([a,d].map(p=>p.waitForSelector('#sqMic.hot')));
   await e.waitForFunction(()=>window.framesPlayed>=4&&document.querySelector('#sqSpeaker').innerText.includes(' و '));
   await e.tap('#sqMic');await e.waitForFunction(()=>window.testMic?.getTracks().every(t=>t.readyState==='ended'));
   await a.waitForFunction(()=>window.framesPlayed>=2);await d.waitForFunction(()=>window.framesPlayed>=2);
   await a.tap('#sqMic');await a.waitForFunction(()=>testMic.getTracks().every(t=>t.readyState==='ended'));
   await d.waitForFunction(()=>testMic.getTracks().every(t=>t.readyState==='ended'));
   const frames=await e.evaluate(()=>window.playTimes);assert.ok(frames.length>=45,'delivery '+frames.length);
   assert.ok(frames.some((x,i)=>i&&Math.abs(x-frames[i-1])<.06),'overlapping sources');
   console.log('Two simultaneous voices, third busy, tap-to-stop and automatic cutoff OK',frames.length);
   await e.click('#sqBack');await e.close();
  }
  await a.click(at('tab',2));await a.click(at('round',3));
  for(let j=0;j<5;j++){
   await a.waitForSelector(at('hit',j));await a.waitForTimeout(410);await a.click(at('hit',j))
  }
  await d.waitForFunction(()=>document.querySelector('#sqRound').textContent.includes('الفائز'));
  await a.click(at('cancel'));console.log('Race to five OK');
  const choose=(op,n)=>'[data-pg="'+op+'"]'+(n===undefined?'':'[data-val="'+n+'"]');
  await a.click('#pgToggle');await d.click('#pgToggle');
  await a.waitForSelector(choose('make'));assert.equal(await a.locator(choose('make')).count(),9);
  const panel=async name=>{if(process.env.SHOTS)await a.locator('#pgPanel').screenshot({path:process.env.SHOTS+'/'+name+'.png'})};
  await panel('menu');
  await a.click(choose('make',7));await d.click(choose('join'));
  await a.click(choose('start',6));
  await d.waitForSelector('.ludoPlay');
  assert.equal(await d.locator('.ludoTeam').first().locator('span').count(),2);
  assert(!(await d.isVisible('.ludoRoll')));
  await a.click('.ludoRoll');await d.waitForSelector('.ludoLog');
  assert.equal(await d.locator('.ludoLog').textContent(),await a.locator('.ludoLog').textContent());
  await a.click(choose('leave'));await d.waitForFunction(()=>document.querySelector('.ludoNames')?.innerText.split('🤖').length===4);
  await d.click(choose('leave'));
  console.log('Ludo partners, synced roll and host replacement OK');
  await a.click(choose('make',0));await d.click(choose('join'));await a.waitForFunction(()=>document.querySelectorAll('.pgSeats span').length===2);
  await a.click(choose('start',''));await a.waitForSelector('.cart');await panel('fruits');
  await Promise.all([a,d].map(async p=>{
   for(let i=0;i<6;i++){
    await p.waitForFunction(n=>document.querySelector('.pgSteps')?.innerText.split('★').length===n+1,i);
    const item=await p.innerText('.cart');
    await p.locator('.pgGrid button').filter({hasText:item}).click()
   }
   await p.waitForSelector('.pgEnd')
  }));
  await d.click(choose('leave'));await a.waitForFunction(()=>document.querySelectorAll('.pgSeats span').length===1);
  await a.click(choose('leave'));
  await a.click(choose('make',1));await a.click(choose('start',''));
  await a.waitForSelector('.shine');await panel('drums');await a.click(choose('leave'));
  await a.click(choose('make',5));await d.click(choose('join'));await a.waitForFunction(()=>document.querySelectorAll('.pgSeats span').length===2);await a.click(choose('start',''));
  await a.waitForSelector('.pgChase');await panel('chase');
  await a.click('.pgChase .mine');await d.click('.pgChase .mine');
  await a.waitForFunction(()=>document.querySelector('#pgPanel').innerText.includes('2 /'));
  await d.click(choose('leave'));await a.waitForFunction(()=>document.querySelectorAll('.pgSeats span').length===1);await a.click(choose('leave'));
  await a.click(choose('make',6));await panel('bots');await d.click(choose('join'));
  await a.waitForFunction(()=>document.querySelectorAll('.pgSeats span').length===2);
  await a.click(choose('start',8));
  for(const p of [a,d]){
   await p.waitForSelector('.city.night');assert.equal(await p.locator('.home').count(),8);
   assert.equal(await p.locator('.home').filter({hasText:'🤖'}).count(),6);
   assert(!await p.isVisible('#sqTalk'));await p.locator('[data-pg=play]:enabled').first().click()
  }
  await a.waitForSelector('.city:not(.night)');await d.waitForSelector('.city:not(.night)');
  assert(await a.isVisible('#sqTalk'));await panel('discussion');
  await d.click(choose('leave'));await a.waitForFunction(()=>[...document.querySelectorAll('.home')].filter(el=>el.innerText.includes('🤖')).length===7);
  await a.click(choose('leave'));
  await a.click(choose('make',4));await a.click(choose('start',4));await a.waitForSelector('.pgCards');await panel('cards');
  assert.equal(await a.locator('.pgSeats span').filter({hasText:'🤖'}).count(),3);
  await a.click(choose('leave'));
  console.log('Mafia night and discussion with two humans, six bots and four-seat card fill OK');
  console.log('Nine games listed, co-op fruit train, animal sequence and synchronized chase OK');
  await a.click('#sqPeople');await a.click(at('mute'));await d.click(at('quick',6));await a.waitForTimeout(280);
  assert(!(await a.innerText('#sqLog')).includes('😂'));await a.click(at('endRoom'));await d.waitForSelector(at('retry'));
  assert.deepEqual(errors,[]);console.log('Mute and closing room OK')
 }catch(e){for(const p of [a,d])if(p&&!live)console.log((await p.innerText('#pgPanel')).slice(-350));throw e}
 finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
