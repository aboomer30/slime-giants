// Two isolated mobile browsers with a synthetic mic. Live test uses a private, unlisted room only.
const {chromium,webkit}=require('playwright'),fs=require('node:fs'),assert=require('node:assert/strict');
const live=process.argv.includes('--live-test'),safari=process.env.ENGINE==='webkit',url=live?'https://slime-giants.pages.dev/':'http://127.0.0.1:8784/';
(async()=>{
 const b=await(safari?webkit:chromium).launch(safari?{}:{args:['--use-fake-device-for-media-stream','--use-fake-ui-for-media-stream']});
 const errors=[],at=(key,id)=>'[data-sq="'+key+'"]'+(id===undefined?'':'[data-arg="'+id+'"]');
 async function open(width,hash=''){
  const p=await b.newPage({viewport:{width,height:844},isMobile:true,hasTouch:true});
  if(!live&&!safari)await p.context().grantPermissions(["local-network-access"],{origin:url});
  p.setDefaultTimeout(45000);p.on('pageerror',e=>{errors.push(e.message);console.error(e.stack?.slice(0,280))});p.on('dialog',d=>d.accept());
  await p.route('**/*',r=>{
   const page=r.request().resourceType()==='document',asset=new URL(r.request().url()).pathname;
   if(!page&&!asset.startsWith('/plaza/'))return r.abort();
   if(live)return r.continue();
   if(!page)return r.fulfill({path:'dist'+asset,contentType:'text/javascript'});
   return r.fulfill({contentType:'text/html',body:fs.readFileSync('index.html','utf8').replace('wss://slime-giants.pages.dev/api/plaza','ws://127.0.0.1:8784/')})
  });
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
  await p.goto(url+hash);
  if(hash==='#ludo')await p.click('[data-pg=friendsLudo]');
  else {await p.click('[data-isle=quick]');await p.waitForSelector('#sqList')}
  return p
 }
 let a,d;
 const shot=async(p,n)=>{if(process.env.SHOTS)await p.screenshot({path:process.env.SHOTS+'/'+n+'.png'})};
 try{
  a=await open(390,'#ludo');await a.waitForSelector('#sqLive.ludoRoom .ludoModes');
  await a.click(at('invite'));
  const link=await a.evaluate(()=>window.inv);assert.match(link,/#square=[A-Z2-9]{10}$/);
  d=await open(360,'#'+link.split('#')[1]);
  await d.click(at('code'));await a.click(at('accept'));
  await d.click('#joinLudo');
  await a.waitForSelector('[data-pg=start][data-val="6"]');
  assert.match(await a.innerText('#sqPeople'),/2.*4/);
  assert(await d.isHidden('#sqForm'));assert(await a.isHidden('#sqMic'));
  assert(await d.isHidden('.botMenu'));
  await a.click('[data-pg=botLevel][data-val="2"]');
  await a.click('[data-pg=start][data-val="6"]');
  await a.waitForSelector('.ludoRoll');await d.waitForSelector('.botBadge');
  assert.match(await d.innerText('.botBadge'),/صعب/);
  await shot(a,'table');
  for(const p of [a,d]){
   assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
   assert(await p.evaluate(()=>{const r=document.querySelector('#sqChat').getBoundingClientRect();return r.top>0&&r.bottom<=innerHeight}));
   await p.click('#sqChat')
  }
  await d.fill('#sqText','دورك الحين');await a.click('.ludoRoll');await d.waitForSelector('.ludoLog');
  assert.equal(await d.inputValue('#sqText'),'دورك الحين');
  await d.click('#sqForm button');await a.waitForSelector('#sqLog [data-type=say]');
  assert.match(await a.innerText('#sqLog'),/دورك الحين/);
  console.log('Private Ludo, invite, approval, team, hard bots, draft and in-game text OK');
  await Promise.all([a,d].map(p=>p.click('#sqListen')));
  await d.waitForSelector('#sqMic');await shot(d,'talk');
  if(!safari){
   await Promise.all([a,d].map(p=>p.tap('#sqMic')));
   await Promise.all([a,d].map(p=>p.waitForFunction(()=>window.framesPlayed>=2)));
   await a.tap('#sqMic');
   for(const p of [a,d])await p.waitForFunction(()=>window.testMic?.getTracks().every(t=>t.readyState==='ended'));
   console.log('Synthetic audio received both ways, manual stop and timed cutoff OK')
  }
  await a.click('#sqPeople');await a.click(at('endRoom'));await d.waitForSelector(at('retry'));
  assert.deepEqual(errors,[]);console.log('Closed private test room')
 }catch(e){
  if(!live)for(const p of [a,d])if(p)console.log((await p.innerText('body')).slice(0,380));
  throw e
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
