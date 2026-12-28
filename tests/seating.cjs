// Inspect actual game screens and geometric seat positions at phone and tablet sizes.
// In live mode only the public document and solo game assets are loaded.
const {chromium,webkit}=require('playwright'),assert=require('node:assert/strict');
const live=process.argv.includes('--live-test'),url='https://slime-giants.pages.dev/';
(async()=>{
 const browser=await (process.env.ENGINE==='webkit'?webkit:chromium).launch({timeout:90000});
 const errors=[];
 try{
  const p=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,reducedMotion:'reduce'});
  p.setDefaultTimeout(45000);p.on('pageerror',e=>{errors.push(e.message);console.log(e.message,e.stack?.slice(0,500))});
  await p.route('**/*',r=>{
   const u=r.request().url().split('#')[0];
   if(u!==url&&!u.startsWith(url+'plaza/')&&!u.startsWith(url+'guide/mafia-'))return r.abort();
   return live?r.continue():r.fulfill({path:u===url?'dist/index.html':'dist/'+u.slice(url.length),contentType:u===url?'text/html':u.endsWith('.mp3')?'audio/mpeg':'text/javascript'})
  });
  const shot=async n=>{if(process.env.SHOTS)await p.screenshot({path:process.env.SHOTS+'/'+n+'.png'})};
  await p.goto(url+'#games');await p.click('.gTabs [data-gt=table]');
  async function layout(n,k,width){
   await p.setViewportSize({width,height:width===820?1080:844});
   const result=await p.evaluate(()=>{
    const box=e=>e.getBoundingClientRect(),core=box(document.querySelector('.tableCore'));
    const list=[...document.querySelectorAll('.guestSeat')],problems=[];
    if(document.documentElement.scrollWidth>innerWidth+1)problems.push('page overflow');
    for(const [i,e] of list.entries()){
     const r=box(e),x=r.x+r.width/2,y=r.y+r.height/2;
     if(e.classList.contains('mySeat')&&(Math.abs(x-innerWidth/2)>5||y<=core.bottom))problems.push('my seat');
     if(r.x<0||r.right>innerWidth+1)problems.push('seat overflow');
     const portrait=e.querySelector('canvas');
     if(!portrait.getContext('2d').getImageData(0,0,176,176).data.some(v=>v))problems.push('empty portrait');
     for(const o of list.slice(i+1)){
      const t=box(o);
      if(Math.min(r.right,t.right)>Math.max(r.left,t.left)+1&&Math.min(r.bottom,t.bottom)>Math.max(r.top,t.top)+1)problems.push('overlap')
     }
    }
    return {n:list.length,edges:[...document.querySelectorAll('.rail')].map(e=>e.className.split(' ')[1]).sort(),problems}
   });
   assert.equal(result.n,n);assert.deepEqual(result.problems,[],'game '+k+' width '+width+' '+result.problems);
   if(n===4)assert.deepEqual(result.edges,['bottom','left','right','top']);
   if(width===390||k===8||k===6)await shot('seat-'+k+'-'+width)
  }
  for(const k of [6,8,7,0,1,2,3,4,5]){
   await p.click('[data-pg=make][data-val="'+k+'"]');
   if(k===8||k===7)await p.click('[data-pg=start][data-val="4"]');
   await p.waitForSelector('.roundDesk:not(.setup) .mySeat');
   for(const w of [390,320,820])await layout(k===6?8:4,k,w);
   console.log('OK',k);await p.click('#sqBack')
  }
  assert.deepEqual(errors,[])
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
