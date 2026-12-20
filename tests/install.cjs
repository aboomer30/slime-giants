const {PNG}=require('pngjs'),qr=require('jsqr'),fs=require('node:fs'),assert=require('node:assert/strict');
for(const os of ['iphone','android']){
 const png=PNG.sync.read(fs.readFileSync('docs/install-'+os+'.png'));
 assert.equal(png.width,1080);assert.equal(png.height,1920);
 const corner=new PNG({width:252,height:252});
 PNG.bitblt(png,corner,30,1620,252,252,0,0);
 assert.equal(qr(new Uint8ClampedArray(corner.data),252,252)?.data,'https://slime-giants.pages.dev/');
 console.log(os,'1080x1920, game QR confirmed')
}
if(process.argv.includes('--live-test'))(async()=>{
 const {chromium}=require('playwright'),browser=await chromium.launch({timeout:90000});
 try{
  const game='https://slime-giants.pages.dev/',p=await browser.newPage({isMobile:true,viewport:{width:390,height:844},hasTouch:true});
  // Capture the payload instead of opening a real share sheet or changing the clipboard.
  await p.addInitScript(()=>{
   Object.defineProperty(navigator,'canShare',{value:()=>true});
   Object.defineProperty(navigator,'share',{value:async({text,files})=>window.shared=[text,files[0].name,files[0].size]});
   Object.defineProperty(navigator,'clipboard',{value:{writeText:async text=>window.copied=text}})
  });
  await p.goto(game+'install',{waitUntil:'domcontentloaded',timeout:60000});
  assert.equal(await p.locator('.play').evaluate(e=>e.href),game);
  for(const os of ['iphone','android']){
   await p.tap('#'+os);
   await p.waitForFunction(()=>document.getElementById('poster').naturalWidth===1080);
   await p.tap('#share');await p.tap('#copy');
   const r=await p.evaluate(()=>[...window.shared,window.copied,document.documentElement.scrollWidth<=innerWidth]);
   assert(r[0].includes(game)&&r[0]===r[3]&&r[4]);assert.equal(r[1],'install-'+os+'.png');
   assert.equal(r[2],fs.statSync('docs/'+r[1]).size);
   assert.equal(await p.locator('#save').evaluate(e=>e.href),game+r[1])
  }
  console.log('Live guide tabs, download links, game link and intercepted share and copy payloads OK')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
