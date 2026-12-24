// المرحلة بالصور: بطاقة كل تحدي، الأزرار بالأيقونات، ومسكك/خلص الوقت/هربت. كله محلي بدون أي اتصال.
// الاستخدام: node tests/steps.cjs [cards|play|wide]
const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs');
const url='https://slime-giants.pages.dev/',part=process.argv[2]||'cards';
(async()=>{
 const browser=await chromium.launch(),errors=[],voices=[];
 const open=async(width,height)=>{const ctx=await browser.newContext({viewport:{width,height},isMobile:true,hasTouch:true}),p=await ctx.newPage();p.setDefaultTimeout(9000);p.on('pageerror',e=>errors.push(e.message));
  await p.route('**/*',r=>{const u=r.request().url();if(u===url)return r.fulfill({path:'index.html',contentType:'text/html'});if(u.startsWith(url+'guide/')){voices.push(u.slice(url.length+6));return r.fulfill({path:u.slice(url.length),contentType:'audio/mpeg'})}return r.abort()});
  await p.addLocatorHandler(p.locator('#gov.on #wearNow'),()=>p.evaluate(()=>document.querySelector('#gov').classList.remove('on')));
  await p.goto(url);await p.tap('[data-isle=quick]');await p.waitForSelector('#hub.on');return p};
 const level=(p,n)=>p.evaluate(n=>{document.querySelector('#gov').classList.remove('on');__sg.show('hub');__sg.S.done=n-1;__sg.startLevel(n)},n);
 const go=async(p,n)=>{await level(p,n);await p.tap('#ov [data-a=start]');await p.waitForSelector('#ov:not(.on)',{state:'attached'})};
 // كل صورة مرسومة فعلاً (أكثر من لون)، والزر الكبير باين بدون سحب.
 const seen=p=>p.evaluate(()=>{const card=document.querySelector('#ov .card'),big=card.querySelector('.big').getBoundingClientRect();return{
  fits:big.top>=0&&big.bottom<=innerHeight&&card.getBoundingClientRect().right<=innerWidth,wide:document.documentElement.scrollWidth-innerWidth,
  pics:[...card.querySelectorAll('canvas[data-step]')].filter(c=>c.clientWidth).map(c=>{const d=c.getContext('2d').getImageData(0,0,c.width,c.height).data,s=new Set();for(let i=0;i<d.length;i+=388)s.add(d[i]>>4|d[i+1]>>4<<4|d[i+2]>>4<<8);return[c.dataset.step,s.size]})}});
 const check=(x,kinds,n)=>{assert.deepEqual(x.pics.map(q=>q[0]),kinds,'level '+n);assert(x.pics.every(q=>q[1]>3),'empty picture '+n+JSON.stringify(x.pics));assert(x.fits&&x.wide<=0,'does not fit '+n+JSON.stringify(x))},steps=['take','cover','run','hide'];
 try{
  if(part==='cards')await Promise.all([[390,844],[320,568],[820,1180],[844,390]].map(async([w,h])=>{
   const p=await open(w,h);await level(p,1);await p.waitForTimeout(120);check(await seen(p),['go'],1);
   for(let tier=0;tier<10;tier++){const n=tier*20+(tier?1:2);await level(p,n);await p.waitForTimeout(120);check(await seen(p),[...(tier?['t'+tier]:[]),...steps],n);
    const key=await p.getAttribute('#ov .hear','data-voice');assert.equal(key,tier?'lv-'+tier:'lv-steps');assert(fs.statSync('guide/say/'+key+'.mp3').size>8000);assert.equal(await p.locator('#ov details[open]').count(),0)}
   await p.tap('#ov .stepText summary');assert.match(await p.innerText('#ov .stepText'),/صوت الرفيق مولّد بالذكاء الاصطناعي/);assert.match(await p.innerText('#ov .stepText'),/التحدّي الكبير/);await p.context().close()}));
  else for(const [w,h] of part==='wide'?[[844,390],[568,320]]:[[390,844]]){
   const p=await open(w,h);await go(p,2);assert.equal((await p.innerText('#lvName')).trim(),'🏠 2');
   await p.waitForTimeout(250);assert(await p.evaluate(()=>__sg.LV.trail.length>1),'no stars');assert.match(await p.innerText('#obj'),/⚪/);assert.equal(await p.innerText('#act'),'✋');
   await p.evaluate(()=>{const l=__sg.LV;l.gs=[];l.p.x=l.sp[0].x+.5;l.p.y=l.sp[0].y+.5});await p.waitForSelector('#act:not(.off) small');
   await p.evaluate(()=>{__sg.LV.sp[0].s=1});await p.waitForSelector('#act svg');assert.match(await p.innerText('#act'),/غطّ/);
   await p.evaluate(()=>{__sg.LV.sp[0].s=2});await p.waitForSelector('#act.tip');assert.match(await p.innerText('#act'),/🚪/);
   // زر النور ورمي السلايم بصورهم
   await go(p,41);await p.waitForFunction(()=>/[🌙💡]/u.test(document.querySelector('#lantern').textContent));await go(p,141);await p.waitForFunction(()=>/🟢/u.test(document.querySelector('#toss').textContent));
   await p.evaluate(()=>{const l=__sg.LV,g=l.gs[0];l.p.x+=0;g.st='chase';g.tg=l.p;g.x=l.p.x+.3;g.y=l.p.y;g.al=1});await p.waitForSelector('#ov [data-a=retry]');await p.waitForTimeout(150);let x=await seen(p);check(x,h>500?['caught','hide']:['caught'],'caught');
   await p.tap('#ov [data-a=retry]');await p.waitForSelector('#ov [data-a=start]');
   await go(p,161);await p.evaluate(()=>{__sg.LV.clock=.05});await p.waitForSelector('#ov [data-a=retry]');await p.waitForTimeout(150);check(await seen(p),['late'],'late');
   await go(p,5);const coins=await p.evaluate(()=>{const l=__sg.LV;l.gs=[];l.sp.forEach(s=>s.s=2);l.p.x=l.m.ex[0]+.5;l.p.y=l.m.ex[1]+.6;return __sg.S.coins});await p.waitForSelector('#ov [data-a=next]');await p.waitForTimeout(150);check(await seen(p),['win'],'win');
   const loot=await p.innerText('#ov .loot');assert.match(loot,/🪙 \+47/);assert.equal(await p.evaluate(()=>__sg.S.coins),coins+47);await p.waitForTimeout(400);
   for(const k of ['lv-caught','lv-late','lv-win'])assert(voices.includes('say/'+k+'.mp3'),k+' not played '+voices);voices.length=0;
   await p.tap('#ov [data-a=next]');await p.waitForSelector('#ov [data-a=start]');await p.context().close()}
  assert.deepEqual(errors,[]);console.log('steps',part,'OK')
 }finally{await browser.close()}
})().catch(e=>{console.error(e.message.slice(0,500),e.stack.split('\n').filter(l=>l.includes('steps.cjs:')).slice(0,2));process.exit(1)})
