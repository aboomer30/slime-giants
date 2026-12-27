// Local-only player. --live-test reads the game and MP3s but never writes to the server.
const {chromium,webkit}=require('playwright'),assert=require('node:assert/strict');
const url='https://slime-giants.pages.dev/',live=process.argv.includes('--live-test'),mobile=process.env.ENGINE==='webkit';
(async()=>{
 const browser=await(mobile?webkit:chromium).launch();
 const p=await browser.newPage({viewport:{width:mobile?390:1160,height:844},isMobile:mobile,hasTouch:mobile});
 const files=[],errors=[];
 p.setDefaultTimeout(14000);
 p.on('pageerror',e=>errors.push(e.message.slice(0,80)));
 p.on('console',m=>{if(m.type()==='error'&&m.text().includes('audio'))console.log(m.text().slice(0,80))});
 await p.route('**/*',r=>{
  const u=r.request().url();
  if(u===url)return live?r.continue():r.fulfill({path:'index.html',contentType:'text/html'});
  if(u.startsWith(url+'guide/')){files.push(u.slice(url.length));return live?r.continue():r.fulfill({path:u.slice(url.length),contentType:'audio/mpeg'})}
  return r.abort()
 });
 await p.addInitScript(()=>{
  const orig=AudioBufferSourceNode.prototype.start,stop=AudioBufferSourceNode.prototype.stop;
  window.voices=[];window.clips=new Set();window.stopped=0;
  AudioBufferSourceNode.prototype.start=function(...args){
   const buf=this.buffer;
   let peak=0;for(const x of buf.getChannelData(0))peak=Math.max(peak,Math.abs(x));
   voices.push({len:+buf.duration.toFixed(2),state:this.context.state,peak,overlap:clips.size});
   clips.add(this);this.addEventListener('ended',()=>clips.delete(this));
   return orig.apply(this,args)
  };
  AudioBufferSourceNode.prototype.stop=function(...args){clips.delete(this);stopped++;return stop.apply(this,args)};
  if(window.speechSynthesis)window.speechSynthesis.speak=()=>{throw Error('OS voice used')};
 });
 const count=n=>p.waitForFunction(v=>window.voices.length>=v,n);
 try{
  await p.goto(url);await p.click('[data-isle=quick]');await p.click('.setLine [data-isle=guide]');
  await p.click('#worldBody [data-guide-sample]');await count(1);
  await p.click('#worldBody [data-guide-toggle]');assert.equal(await p.isDisabled('#worldBody [data-guide-sample]'),true);
  assert.equal(await p.evaluate(()=>clips.size),0);
  await p.click('#worldBack');await p.click('#goBtn');await p.click('#ov [data-a=start]');await p.waitForSelector('#helper');await p.waitForTimeout(450);
  assert.equal(await p.evaluate(()=>voices.length),1);
  await p.click('#quit');await p.click('#ov [data-a=back]');await p.click('#goBtn');await p.click('#ov .stepText summary');await p.click('#ov [data-guide-toggle]');
  await p.click('#ov [data-a=start]');await count(2);
  await p.evaluate(()=>{const l=__sg.LV;l.gs=[];l.p.x=l.sp[0].x+.5;l.p.y=l.sp[0].y+.5});await count(3);
  await p.evaluate(()=>{__sg.LV.sp[0].s=1});await count(4);
  await p.waitForTimeout(900);await p.evaluate(()=>{__sg.LV.sp[0].s=2});await count(5);
  await p.click('#quit');assert.equal(await p.evaluate(()=>clips.size),0);
  const result=await p.evaluate(()=>voices);console.log('tracks',files,'played seconds',result.map(v=>v.len));
  assert.deepEqual([...new Set(files)].sort(),(mobile?['slide','pink','cover','exit']:['arrows','space','cover','exit']).map(k=>'guide/'+k+'.mp3').sort());
  assert.ok(result.every(x=>x.state==='running'&&x.peak>.12&&x.len>.6&&x.len<3.3&&x.overlap===0));
  assert.deepEqual(errors,[]);console.log('preview, independent mute, four prompts, no overlap, stop OK')
 }catch(e){console.log('diagnostics',files,errors,await p.evaluate(()=>window.voices?.map(x=>x.len)));throw e}
 finally{await browser.close()}
})().catch(e=>{console.error(e.message.slice(0,300),e.stack.split('\n').filter(l=>l.includes('narration.cjs:')).slice(-2));process.exit(1)})
