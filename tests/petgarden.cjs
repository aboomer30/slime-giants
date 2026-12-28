// رفيقي بالمتصفح: node tests/petgarden.cjs <المقاس> [care|trick|trick2|gifts]. ما يلمس الموقع المنشور.
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),assert=require('node:assert/strict');
const [size='390x844',part='care']=process.argv.slice(2),[W,H]=size.split('x').map(Number),SHOT=process.env.SHOT,url='https://slime-giants.pages.dev/';
(async()=>{const b=await chromium.launch(),errors=[],said=[];const c=await b.newContext({viewport:{width:W,height:H},hasTouch:true,isMobile:true,deviceScaleFactor:SHOT?2:1}),p=await c.newPage();p.setDefaultTimeout(15000);/* رفيقه يبي شي ثاني كل يوم، فنثبت اليوم: ٢٨ ديسمبر يبدي بالأكل. */await p.addInitScript(()=>{const D=Date,shift=new D('2026-12-28T12:00:00')-D.now();window.Date=class extends D{constructor(...a){a.length?super(...a):super(D.now()+shift)}static now(){return D.now()+shift}}});p.on('pageerror',e=>errors.push(e.message));
 await p.route('**/*',r=>{const u=new URL(r.request().url());if(u.origin+'/'!==url)return r.abort();if(u.pathname==='/')return r.fulfill({path:'index.html',contentType:'text/html'});const f='.'+u.pathname;if(/^\/guide\/say\//.test(u.pathname))said.push(path.basename(f,'.mp3'));if(!u.pathname.startsWith('/api/')&&fs.existsSync(f)&&fs.statSync(f).isFile())return r.fulfill({path:f,contentType:/js$/.test(f)?'text/javascript':f.endsWith('mp3')?'audio/mpeg':'application/octet-stream'});return r.fulfill({status:404,body:''})});
 const shot=n=>SHOT&&p.screenshot({path:`${SHOT}/pt-${W}-${n}.png`}),G=(f,x)=>p.evaluate(`(${f})(__sg.game,${JSON.stringify(x??null)})`),until=(f,x)=>p.waitForFunction(`__sg.game&&(${f})(__sg.game,${JSON.stringify(x??null)})`),wait=ms=>p.waitForTimeout(ms),fits=async n=>assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),n+' too wide');
 const seen=async q=>{const r=await p.locator(q).boundingBox();assert(r&&r.x>=-1&&r.y>=-1&&r.x+r.width<=W+1&&r.y+r.height<=H+1,q+' off screen '+JSON.stringify(r));return r};
 const apart=async(...l)=>{const r=[];for(const q of l)r.push([q,await seen(q)]);for(const [a,x] of r)for(const [d,y] of r)assert(a===d||x.x+x.width<=y.x+1||y.x+y.width<=x.x+1||x.y+x.height<=y.y+1||y.y+y.height<=x.y+1,a+' over '+d)};
 const pt=()=>p.evaluate(()=>({...__sg.S.isle.pt,coins:__sg.S.coins,gx:__sg.S.tr.gx,care:__sg.S.isle.day.care})),open=async()=>{await p.evaluate(()=>__sg.show('games'));await p.locator('[data-mypet]').first().scrollIntoViewIfNeeded();await p.locator('[data-mypet]').first().tap();await until('g=>g.isReady&&g.isReady()&&!g.act&&!document.querySelector(".rqWish").hidden')},shut=()=>p.evaluate(()=>{const q=document.querySelector('#gov.on [data-close]');q?.click();return !!q});
 const slide=async l=>{await p.mouse.move(...l[0]);await p.mouse.down();for(const q of l.slice(1))await p.mouse.move(...q,{steps:l.length>6?1:4});await p.mouse.up();await wait(80)};
 const mid=async()=>{const r=await p.locator('.v3').boundingBox();return[r.x+r.width*.45,r.y+r.height*.5,Math.min(r.width,r.height)*.2]};
 // نفس رسمة كل حركة على الشاشة.
 const draw=async g=>{const [x,y,r]=await mid(),q=(a,b)=>[x+a*r,y+b*r];if(g==='tap'){await p.touchscreen.tap(...await G('g=>g.mouth()'));return wait(80)}await slide({up:[q(0,1),q(0,-1)],down:[q(0,-1),q(0,1)],side:[q(-1,0),q(1,0)],zig:[q(-1,-1),q(1,-.4),q(-1,.2),q(1,.9)],hill:[q(-1,.9),q(0,-.9),q(1,.9)],vee:[q(-1,-.9),q(0,.9),q(1,-.9)],loop:Array.from({length:21},(_,i)=>q(Math.sin(i/20*6.283),-Math.cos(i/20*6.283)))}[g])};
 try{
  await p.goto(url);await p.tap('[data-isle=quick]');await p.waitForFunction(()=>window.__sg.S);
  if(part==='care'){
   await p.evaluate(()=>__sg.show('games'));await p.locator('[data-mypet]').first().scrollIntoViewIfNeeded();await wait(250);await shot('list');await open();await fits('garden');await apart('.rqUp','.rqBar','.rqWish');await apart(...['eat','wash','play','trick','sleep'].map(k=>`[data-rq=${k}]`));await shot('idle');assert(said.includes('rq-hi'));const c0=(await pt()).coins;
   // الفقاعة تبدي اللي يبيه على طول. أول يوم: الأكل.
   assert.equal(await G('g=>g.wish()'),'eat');await p.waitForFunction(()=>{const b=document.querySelector('.rqWish');if(!b||b.hidden)return false;b.click();return true});await until('g=>g.mode==="eat"');await apart('.rqUp','.rqTray','.rqBar');const fav=await G('g=>g.fav()');
   // سحب لين الحلج، وضغطة وحدة، وسحب غلط ما ينوكل.
   let r=await seen(`[data-food="${fav}"]`);const m=await G('g=>g.mouth()');await p.mouse.move(r.x+r.width/2,r.y+r.height/2);await p.mouse.down();await p.mouse.move(...m,{steps:8});await wait(60);await shot('food');await p.mouse.up();await wait(60);assert.equal(await G('g=>g.act'),'gulp');assert.equal((await pt()).h,2,'اللي يحبه بقلبين');await until('g=>!g.busy');
   r=await seen('[data-food="1"]');await slide([[r.x+20,r.y+20],[Math.min(W-60,r.x+90),r.y+60]]);assert.equal((await pt()).h,2);for(let i=0;i<2;i++){await p.locator(`[data-food="${(fav+1+i)%6}"]`).tap({force:true});await wait(60);await until('g=>!g.busy')}
   await until('g=>!g.mode');let s=await pt();assert.equal(s.h,4);assert.equal(s.m&1,1);assert.equal(s.gx[0],3);assert(s.care,'نفس تفاحة اليوم');assert(await p.locator('[data-rq=eat].did').count());
   // مرة ثانية بنفس اليوم: قلوب بس، ما يكبر زيادة.
   await p.locator('[data-rq=eat]').tap({force:true});for(let i=0;i<3;i++){await p.locator(`[data-food="${(fav+1+i)%6}"]`).tap({force:true});await wait(60);await until('g=>!g.busy')}await until('g=>!g.mode');assert.equal((await pt()).gx[0],3);assert((await pt()).h>=7);
   // غسيل: يفرك لين تغطيه الرغوة، وبعدها الماي.
   await wait(1500);await p.locator('[data-rq=wash]').tap({force:true});await wait(900);const [x,y]=await G('g=>g.mouth()'),w=Math.min(W,H)*.13;await p.mouse.move(x-w,y-w*.6);await p.mouse.down();for(let i=0;i<24&&await G('g=>g.foam')<22;i++)await p.mouse.move(x+(i%2?-1:1)*w*(.5+i%5*.12),y-w*(1.1-i%6*.25),{steps:5});await wait(80);await shot('foam');await p.mouse.up();assert.equal(await G('g=>g.foam'),22);await seen('.rqRain');await p.locator('.rqRain').tap({force:true});await wait(700);await shot('rain');await until('g=>!g.mode');assert.equal((await pt()).m&2,2);
   await wait(1500);await shut();
   // كورة: ثلاث رميات ويرجعها.
   await p.locator('[data-rq=play]').tap({force:true});await wait(1100);for(let i=0;i<3;i++){const [a,d]=await mid();await slide([[a,H*.75],[a+(i-1)*W*.12,d]]);await wait(400);if(i===1)await shot('ball');await until('g=>!g.busy')}await until('g=>!g.mode');assert.equal((await pt()).m&4,4);
   await wait(1500);await shut();
   // نوم: ست نجوم، وكل وحدة نغمة.
   await p.locator('[data-rq=sleep]').tap({force:true});await wait(700);for(let i=0;i<6;i++){await seen(`[data-star="${i}"]`);await p.locator(`[data-star="${i}"]`).tap({force:true});await wait(120)}await wait(1300);await shot('sleep');assert(await G('g=>g.night'));await until('g=>!g.mode');s=await pt();assert.equal(s.m&16,16);assert(!await G('g=>g.night'));
   await wait(1500);await shut();
   // آخر وحدة، الحركة: تكتمل الخمس، وله ذهب.
   const c=(await pt()).coins;await p.locator('[data-rq=trick]').tap({force:true});await wait(500);for(let i=0;i<3;i++){await draw('tap');await wait(120);await until('g=>!g.busy&&!g.act')}await wait(1700);s=await pt();assert.equal(s.m,63);assert(s.coins>=c+25,'ذهب اليوم');assert.equal(s.t[0]&1,1);await wait(1200);await shot('all');await shut();for(const k of ['rq-eat','rq-yum','rq-wash','rq-rinse','rq-ball','rq-sleep','rq-morning','rq-trick','rq-got','rq-all','rq-gift'])assert(said.includes(k),k);
   // سهم الرجوع: من العناية للحديقة، وبعدها لصفحة الألعاب.
   await p.locator('[data-rq=eat]').tap({force:true});await p.tap('#arcBack');assert.equal(await G('g=>g.mode'),'');await p.tap('#arcBack');await p.waitForSelector('#plaza.on');assert(c0>=0)
  }else if(part.startsWith('trick')){
   const half=part==='trick2'?4:0;await p.evaluate(n=>{__sg.S.isle.day.care=true;__sg.S.isle.pt={t:n?{0:15}:{}}},half);await open();await p.locator('[data-rq=trick]').tap({force:true});await wait(600);await apart('.rqUp','.rqCard','.rqTray','.rqBar');
   const L=['tap','up','down','side','loop','zig','hill','vee'];
   for(let i=half;i<half+4;i++){
    // رسمة غلط ما تنحسب، ويهز راسه بس.
    if(i===1){await draw('side');assert.equal(await G('g=>g.act'),'shake');await until('g=>!g.act');assert.equal((await pt()).t[0],1)}
    for(let k=0;k<3;k++){await draw(L[i]);await wait(120);if(k===1)await shot('trick-'+i);await until('g=>!g.busy&&!g.act')}const s=await pt();assert.equal(s.t[0]&255,(2<<i)-1,L[i]+' '+s.t[0]);await wait(250);await shut()
   }
   assert.equal((await pt()).gx[0],2,'الحركات تكبره مرة باليوم');
   if(half){await wait(900);
   assert(await p.locator('.rqCard.won').count());assert.equal(await p.locator('[data-trick]').count(),8);assert(said.includes('rq-got'));await p.tap('[data-trick="6"]');await wait(300);await shot('flip');assert.equal(await G('g=>g.act'),'flip');await until('g=>!g.act');
   // خارج الدرس: يرسم بالحديقة ويسوي الحركة. وكل رفيق له حركاته.
   await p.tap('#arcBack');await until('g=>!g.act&&!g.pet.to');await draw('loop');assert.equal(await G('g=>g.act'),'spin');
   await p.evaluate(()=>{__sg.S.isle.pets=31;__sg.S.isle.pet=2;__sg.pet()});await until('g=>g.isReady&&g.isReady()&&!g.act');await p.locator('[data-rq=trick]').tap({force:true});assert.equal(await p.locator('[data-trick]').count(),0);assert.equal((await pt()).t[0]&255,255);await shot('bunny')}
  }else if(part==='gifts'){
   // أمس كان هني: يفرح بزيادة. والقلوب تفتح أغراض، وكل غرض ينضغط ويلعب فيه.
   await p.evaluate(()=>{const q=__sg.S.isle;q.pt={h:3,t:{0:1},v:Math.floor((Date.now()+10800000)/86400000)-2}});await open();assert(said.includes('rq-back'));assert.deepEqual(await G('g=>g.things()'),['kennel']);await p.locator('[data-rq=eat]').tap({force:true});const fav=await G('g=>g.fav()');await p.locator(`[data-food="${fav}"]`).tap({force:true});await until('g=>g.things().includes("rug")');for(let i=0;i<30&&!said.includes('rq-gift');i++)await wait(100);assert(said.includes('rq-gift'));await wait(1200);await shot('rug');
   await p.evaluate(()=>{__sg.S.isle.pt.h=400;__sg.pet()});await until('g=>g.isReady&&g.isReady()&&!g.act');assert.equal(await G('g=>g.things().length'),9);await fits('all');await shot('gifts');for(const id of ['tramp','tree','rocket']){await G('(g,i)=>g.visit(i)',id);await until('g=>g.act');await wait(350);await shot('visit-'+id);await until('g=>!g.act&&!g.pet.to')}
   // الجهاز اللي ما يرسم مجسم: صفحة رفيقي فيها زر يودي للحديقة، والبسكوت باقي.
   await p.evaluate(()=>__sg.show('closet'));await p.tap('#lookTabs [data-lookt=pets]');await p.waitForSelector('.petTop [data-mypet]');assert(!await p.locator('[data-isle=care]').count());await shot('closet');await p.tap('.petTop [data-mypet]');await until('g=>g.isReady&&g.isReady()');await p.tap('#arcBack');await p.waitForSelector('#myPet')
  }
  assert.deepEqual(errors,[]);console.log(size,part,'ok')
 }catch(e){if(SHOT)await shot('fail');console.log(size,part,e.message.slice(0,700),(e.stack||'').match(/petgarden\.cjs:\d+/)?.[0],errors.slice(0,3));process.exitCode=1}finally{await b.close()}
})();
