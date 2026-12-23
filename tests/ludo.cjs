// Isolated browser, no account or room. Use --live-test to fetch public assets.
const {webkit,chromium}=require('playwright'),assert=require('node:assert/strict');
const live=process.argv.includes('--live-test'),base='https://slime-giants.pages.dev/';
(async()=>{
 const browser=await (process.env.ENGINE==='webkit'?webkit:chromium).launch();
 try{
  const p=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
  const errors=[],sockets=[];p.on('pageerror',e=>{errors.push(e.message);console.log(e.message)});p.on('websocket',ws=>sockets.push(ws.url()));
  await p.route('**/*',r=>{
   const u=r.request().url().split('#')[0];
   if(u!==base&&!u.startsWith(base+'plaza/'))return r.abort();
   if(live)return r.continue();
   return r.fulfill({path:u===base?'dist/index.html':'dist/'+u.slice(base.length),contentType:u===base?'text/html':'text/javascript'})
  });
  const shot=async n=>{if(process.env.SHOTS)await p.screenshot({path:process.env.SHOTS+'/'+n+'.png'})};
  const fits=async()=>assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  await p.goto(base+'#ludo');await p.waitForSelector('.ludoModes');await shot('modes');
  assert.equal(await p.getAttribute('.botMenu [aria-pressed=true]','data-val'),'1');
  await p.tap('[data-pg=botLevel][data-val="2"]');
  await p.tap('[data-pg=ludoSound]');assert.equal(await p.getAttribute('[data-pg=ludoSound]','aria-pressed'),'false');
  await p.tap('[data-pg=ludoSound]');
  await p.tap('[data-pg=start][data-val="5"]');await p.waitForSelector('.ludoRoll');
  assert.match(await p.innerText('.botBadge'),/صعب/);await fits();await shot('race');await p.tap('.ludoRoll');await p.waitForSelector('.ludoLog');
  // التلفون بالعرض: اللوح والنرد مع بعض بالشاشة، بدون نزول.
  for(const [width,height] of [[844,390],[667,375],[568,320]]){await p.setViewportSize({width,height});await fits();await p.evaluate(()=>scrollTo(0,0));const r=await p.evaluate(()=>['.ludoBoard','.ludoPlay .ludoRoll,.ludoPlay .gold,.ludoCue','#sqBack'].map(s=>{const r=document.querySelector(s).getBoundingClientRect();return[r.left>=0&&r.top>=0&&r.right<=innerWidth&&r.bottom<=innerHeight,Math.round(r.width)]}));assert(r.every(x=>x[0])&&r[0][1]>=200,width+' '+JSON.stringify(r))}
  await p.setViewportSize({width:320,height:660});await fits();
  for(let i=0;i<50&&!await p.isVisible('.ludoPlay .pgEnd');i++){
   await p.evaluate(()=>{for(let k=0;k<20;k++){
    const b=document.querySelector('.ludoPlay button[data-pg=play]');if(!b)break;
    b.click()
   }});
  }
  await p.waitForSelector('.ludoPlay .pgEnd');await fits();await shot('finish');
  await p.setViewportSize({width:820,height:1000});
  await p.tap('[data-pg=botLevel][data-val="0"]');await p.tap('[data-pg=start][data-val="2"]');await p.waitForSelector('.ludoRoll');
  assert.match(await p.innerText('.botBadge'),/سهل/);assert.equal(await p.locator('.ludoNames span').count(),2);await fits();await shot('duel');
  await p.tap('#sqBack');await p.waitForSelector('.pgList');
  assert.deepEqual(errors,[]);assert.deepEqual(sockets,[]);
  console.log('Direct Ludo, full team race and duel replay, widths 320, 390 and 820 OK')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
