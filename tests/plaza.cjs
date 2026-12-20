// Two isolated mobile browsers with a synthetic mic. Live test uses a private, unlisted room only.
const {chromium,webkit}=require('playwright'),fs=require('node:fs'),assert=require('node:assert/strict');
const live=process.argv.includes('--live-test'),safari=process.env.ENGINE==='webkit',url=live?'https://slime-giants.pages.dev/':'http://127.0.0.1:8784/';
(async()=>{
 const b=await(safari?webkit:chromium).launch(safari?{}:{args:['--use-fake-device-for-media-stream','--use-fake-ui-for-media-stream']});
 const errors=[],at=(key,id)=>'[data-sq="'+key+'"]'+(id===undefined?'':'[data-arg="'+id+'"]');
 async function open(width,hash=''){
  const p=await b.newPage({viewport:{width,height:844},isMobile:true,hasTouch:true});
  if(!live&&!safari)await p.context().grantPermissions(["local-network-access"],{origin:url});
  p.setDefaultTimeout(11000);p.on('pageerror',e=>{errors.push(e.message);console.error(e.stack?.slice(0,280))});p.on('dialog',d=>d.accept());
  await p.route('**/*',r=>r.request().resourceType()==='document'?(live?r.continue():r.fulfill({contentType:'text/html',body:fs.readFileSync('index.html','utf8').replace('wss://slime-giants.pages.dev/api/plaza','ws://127.0.0.1:8784/')})):r.abort());
  await p.addInitScript(()=>{
   Object.defineProperty(navigator,'clipboard',{value:{writeText:async m=>window.inv=m}});
   window.framesPlayed=0;
   const orig=AudioBufferSourceNode.prototype.start;
   AudioBufferSourceNode.prototype.start=function(...args){
    if(this.buffer?.sampleRate===16000&&this.buffer.length===1280&&this.buffer.getChannelData(0).some(x=>Math.abs(x)>.005))window.framesPlayed++;
    return orig.apply(this,args)
   };
   if(navigator.mediaDevices){const ask=navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices);
    navigator.mediaDevices.getUserMedia=async c=>{window.testMic=await ask(c);return window.testMic}}
  });
  if(!live)p.on('console',e=>{if(e.text().includes('WebSocket'))console.log(e.text())});
  await p.goto(url+hash);await p.click('[data-isle=quick]');if(!hash)await p.click('#hub .sqLaunch');await p.waitForSelector('#sqList');
  return p
 }
 let a,d;
 const shot=async(p,n)=>{if(process.env.SHOTS)await p.screenshot({path:process.env.SHOTS+'/'+n+'.png'})};
 try{
  a=await open(390);await shot(a,'entry');
  await a.click(at('createForm'));await a.selectOption('#sqMode','private');await a.selectOption('#sqMax','6');await a.click(at('create'));
  await a.waitForSelector('#sqScene');await shot(a,'scene');await a.click(at('invite'));
  const link=await a.evaluate(()=>window.inv);assert.match(link,/#square=[A-Z2-9]{10}$/);
  d=await open(820,'#'+link.split('#')[1]);assert.equal(await d.inputValue('#sqCode'),link.split('=')[1]);
  await d.click(at('code'));await a.click(at('accept'));await d.waitForSelector('#sqScene');
  assert.match(await a.innerText('#sqPeople'),/2.*6/);assert(await d.isHidden('#sqForm'));assert(await a.isHidden('#sqMic'));
  console.log('Private link, 6 slots, approval and quiet entry OK');
  await a.click(at('quick',0));await d.waitForSelector('#sqLog p');await d.click('#sqChat');await a.click('#sqChat');
  await a.fill('#sqText','يلا نبدأ');await a.click('#sqForm button');await d.waitForSelector('#sqLog [data-type=say]');
  await a.click(at('tab',0));await a.click(at('pose',6));
  await d.click(at('tab',3));await d.locator(at('home')).first().click();await d.waitForSelector('#sqHouse:visible');await shot(a,'chat');
  await a.click(at('tab',2));await a.click(at('round',1));await d.click(at('vote'));await a.click(at('vote'));
  await d.waitForFunction(()=>document.querySelector('#sqRound').textContent.includes('مشترك'));await a.click(at('cancel'));
  console.log('Quick and typed messages, moves, home and simultaneous voting OK');
  if(!safari){
   await d.click('#sqListen');await a.click('#sqListen');const mic=a.locator('#sqMic');await mic.scrollIntoViewIfNeeded();
   const rect=await mic.boundingBox();await a.mouse.move(rect.x+rect.width/2,rect.y+rect.height/2);await a.mouse.down();
   await a.waitForSelector('#sqMic.hot');await d.waitForFunction(()=>window.framesPlayed>=2);
   await a.mouse.up();await a.waitForFunction(()=>testMic.getTracks().every(t=>t.readyState==='ended'));
   console.log('Synthetic mic sent, non-silent frames decoded on other device and input released OK')
  }
  await a.click(at('tab',2));await a.click(at('round',3));
  for(let j=0;j<5;j++){
   await a.waitForSelector(at('hit',j));await a.waitForTimeout(410);await a.click(at('hit',j))
  }
  await d.waitForFunction(()=>document.querySelector('#sqRound').textContent.includes('الفائز'));
  await a.click(at('cancel'));console.log('Race to five OK');
  await a.click('#sqPeople');await a.click(at('mute'));await d.click(at('quick',6));await a.waitForTimeout(280);
  assert(!(await a.innerText('#sqLog')).includes('😂'));await a.click(at('endRoom'));await d.waitForSelector(at('retry'));
  assert.deepEqual(errors,[]);console.log('Mute and closing room OK')
 }catch(e){for(const p of [a,d])if(p&&!live)console.log((await p.innerText('body')).slice(-350));throw e}
 finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
