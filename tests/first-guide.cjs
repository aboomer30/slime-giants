// Public test loads only game pages, local images and solo game rules.
// No accounts, real invites, clipboard or device installs.
const {webkit,chromium,devices}=require('playwright'),assert=require('node:assert/strict');
const base='https://slime-giants.pages.dev/',live=process.argv.includes('--live-test');
async function check(engine,phone,os){
 const browser=await engine.launch({timeout:90000});
 try{
  const errors=[],guide='#phoneGuide[open]',photo='#guidePicture';
  async function page(kind='browser'){
   const settings=kind==='desktop'?{}:{...devices[phone],deviceScaleFactor:1};
   const p=await browser.newPage(settings);
   p.setDefaultTimeout(30000);
   p.on('pageerror',e=>errors.push(e.message));
   await p.addInitScript(kind=>{
    if(kind==='installed'){
     if(/iPhone|iPad|iPod/.test(navigator.userAgent))Object.defineProperty(navigator,'standalone',{value:true});
     else{
      const media=window.matchMedia.bind(window);
      window.matchMedia=q=>q.includes('display-mode: standalone')?{matches:true}:media(q)
     }
    }
    if(kind==='blocked')Object.defineProperty(window,'localStorage',{get(){throw new Error('No storage')}})
   },kind);
   await p.route('**/*',r=>{
    const u=new URL(r.request().url());if(u.origin+'/'!==base)return r.abort();
    const path=u.pathname.slice(1),file=!path?'index.html':path==='install'?'install.html':path;
    if(kind==='failed'&&file.startsWith('install-'))return r.abort();
    if(!/^(index\.html|install\.html|install-(iphone|android)\.png|island-192\.png|plaza\/[a-z]+\.mjs)$/.test(file))return r.abort();
    return live?r.continue():r.fulfill({path:'dist/'+file,contentType:file.endsWith('.png')?'image/png':file.endsWith('.mjs')?'text/javascript':'text/html'})
   });
   return p
  }
  const go=(p,path='')=>p.goto(base+path,{waitUntil:'domcontentloaded',timeout:60000});
  async function visible(p,device){
   await p.waitForSelector(guide);await p.waitForFunction(os=>{
    const i=document.getElementById('guidePicture');
    return i.src.endsWith('/install-'+os+'.png')&&!i.hidden&&i.naturalWidth===1080
   },device);
   assert(await p.evaluate(()=>{
    const btn=document.getElementById('guidePlay').getBoundingClientRect();
    return btn.top>=0&&btn.bottom<=innerHeight+1&&document.getElementById('guideScroll').scrollWidth<=innerWidth+1
   }))
  }
  const p=await page();await go(p);await visible(p,os);
  if(process.env.SHOTS)await p.screenshot({path:process.env.SHOTS+'/'+os+'.png'});
  await p.tap('#guideSwitch');await visible(p,os==='iphone'?'android':'iphone');
  await p.tap('#guidePlay');await p.waitForSelector('#acc.on');
  assert(!await p.isVisible(guide));
  assert.equal(await p.evaluate(()=>localStorage.getItem('slime-giants-accounts')),null);
  await p.reload({waitUntil:'domcontentloaded'});await p.waitForSelector('#acc.on');assert(!await p.isVisible(guide));
  await p.tap('#acc [data-phone-guide]');await visible(p,os);
  await p.setViewportSize({width:320,height:575});await visible(p,os);
  await p.tap('#guidePlay');await p.tap('#acc [data-phone-guide]');await visible(p,os);
  await p.tap('#guidePlay');await p.evaluate(()=>__sg.show('games'));await p.waitForSelector('.pgList');
  await p.close();console.log(phone,os,'poster, switch, play, reload, manual replay, small viewport, games OK');
  for(const kind of ['installed','deep','guidePage',...(os==='android'?['desktop']:['failed','blocked'])]){
   const q=await page(kind);
   if(kind==='deep'){
    await go(q,'#uno');await q.waitForSelector('.botMenu');assert(!await q.isVisible(guide));
    await go(q,'?src=chat');await visible(q,os)
   }else if(kind==='guidePage'){
    await go(q,'install');await q.tap('a.play');await q.waitForSelector('#acc.on');assert(!await q.isVisible(guide))
   }else if(kind==='failed'||kind==='blocked'){
    await go(q);await q.waitForSelector(guide);
    if(kind==='blocked')await visible(q,os);else assert(await q.isVisible('#guideText'));
    await q.tap('#guidePlay');await q.waitForSelector('#acc.on')
   }else{
    await go(q);await q.waitForSelector('#acc.on');assert(!await q.isVisible(guide));assert(await q.isHidden('#acc [data-phone-guide]'))
   }
   await q.close();console.log(phone,kind,'OK')
  }
  assert.deepEqual(errors,[])
 }finally{await browser.close()}
}
(async()=>{
 await check(webkit,'iPhone 13','iphone');
 await check(chromium,'Pixel 7','android')
})().catch(e=>{console.error(e);process.exitCode=1})
