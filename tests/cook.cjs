// مطعم السلايم بالمتصفح: node tests/cook.cjs <المقاس> [solo|grow]. ما يلمس الموقع المنشور.
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),assert=require('node:assert/strict');
const [size='390x844',part='solo']=process.argv.slice(2),[W,H]=size.split('x').map(Number),SHOT=process.env.SHOT,url='https://slime-giants.pages.dev/';
(async()=>{const b=await chromium.launch(),errors=[],said=[];const c=await b.newContext({viewport:{width:W,height:H},hasTouch:true,isMobile:true,deviceScaleFactor:SHOT?2:1}),p=await c.newPage();p.setDefaultTimeout(9000);p.on('pageerror',e=>errors.push(e.message));
 await p.route('**/*',r=>{const u=new URL(r.request().url());if(u.origin+'/'!==url)return r.abort();if(u.pathname==='/')return r.fulfill({path:'index.html',contentType:'text/html'});const f='.'+u.pathname;if(/^\/guide\/say\//.test(u.pathname))said.push(path.basename(f,'.mp3'));if(!u.pathname.startsWith('/api/')&&fs.existsSync(f)&&fs.statSync(f).isFile())return r.fulfill({path:f,contentType:/js$/.test(f)?'text/javascript':f.endsWith('mp3')?'audio/mpeg':'application/octet-stream'});return r.abort()});await p.routeWebSocket(/.*/,ws=>ws.close());
 const shot=n=>SHOT&&p.screenshot({path:`${SHOT}/ck-${W}-${n}.png`}),G=(f,x)=>p.evaluate(`(${f})(document.querySelector('.arcCanvas').state(),${JSON.stringify(x??null)})`),fits=async n=>assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),n+' too wide');
 const touch=async([x,y],hold)=>{const q=await p.locator('.arcCanvas').boundingBox();const X=q.x+q.width*x,Y=q.y+q.height*y;assert(Y<H&&X<W&&X>0,'off screen '+[X,Y]);if(!hold)return p.touchscreen.tap(X,Y);await p.mouse.move(X,Y);await p.mouse.down();await hold();await p.mouse.up()};
 const cook=async(limit=99,pics={})=>{ // يلعب مثل طفل: يضغط الزر الصحيح، ويطلع البيتزا بالأخضر، ويصب لين الخط.
  for(let i=0;i<120;i++){const g=await G('s=>({over:s.g.over,at:s.g.at,gap:s.g.gap,ph:s.g.dish.phase,next:s.g.dish.next[0],food:s.g.dish.rec.food,n:s.g.dish.got.length,k:s.g.dish.t/3.4,at2:s.g.dish.next[0]&&s.spot(s.g.dish.next[0]),oven:s.g.dish.rec.food==="pizza"?s.spot("oven"):0,pour:s.g.dish.rec.food==="juice"?s.spot("pour"):0,plate:s.plate})');
   if(g.over||g.at>=limit)return;if(g.gap){await p.waitForTimeout(60);continue}const k=g.food+'-'+g.ph;if(!pics[k]&&(g.ph!=='build'||g.n>1)){pics[k]=1;if(g.ph==='bake')await p.waitForFunction(()=>{const d=document.querySelector('.arcCanvas').state().g.dish;return d.phase!=='bake'||d.t/3.4>.55});await shot(k)}
   if(g.ph==='build')await touch(g.at2);else if(g.ph==='raw')await touch(g.oven);else if(g.ph==='bake'){await p.waitForFunction(()=>{const d=document.querySelector('.arcCanvas').state().g.dish;return d.phase!=='bake'||d.t/3.4>.58});await touch(g.oven)}
   else if(g.ph==='pour')await touch(g.pour,()=>p.waitForFunction(()=>{const d=document.querySelector('.arcCanvas').state().g.dish;return d.phase!=='pour'||d.fill>=d.rec.line-.03}));else await touch(g.plate);await p.waitForTimeout(45)}
  throw Error('stuck')};
 try{
  await p.goto(url);await p.tap('[data-isle=quick]');await p.waitForFunction(()=>window.__sg.S);
  const open=async()=>{await p.evaluate(()=>__sg.show('games'));await p.tap('.arcList [data-arc=cook]');await p.waitForSelector('.ckPic')};
  if(part==='solo'){
   await p.evaluate(()=>__sg.show('games'));await p.locator('.arcList [data-arc=cook]').scrollIntoViewIfNeeded();await shot('list');await open();await p.waitForTimeout(900);await fits('page');await shot('page');assert(said.includes('g-cook'));
   await p.tap('#arcGo');await p.waitForSelector('.arcCanvas');await p.waitForTimeout(700);await fits('game');
   // الغلط ما ينحط على الصحن.
   const bad=await G('s=>{const n=s.g.dish.next[0];return s.spot(n==="beef"?"cheese":"beef")}');await touch(bad);await p.waitForTimeout(120);assert.equal(await G('s=>s.g.dish.got.length'),0);await shot('first');
   await cook(1);await p.waitForTimeout(350);await shot('served');await cook();await p.waitForSelector('.ckFed');const r=await p.evaluate(()=>({s:__sg.S.tr.arc.cook,c:__sg.S.coins,stars:document.querySelectorAll('.arcStars .on').length}));assert.equal(r.s.s,5);assert.equal(r.s.l,0);assert(r.s.d>0);assert(r.stars>=2,'stars '+r.stars);await p.waitForTimeout(700);await fits('end');await shot('end');assert(await p.locator('.ckNew canvas').count(),'egg opens');
   assert(said.includes('ck-serve'));await p.tap('[data-arc=cook]');await p.waitForSelector('.ckPic');assert.equal(await p.locator('.arcCanvas').count(),0);await p.waitForTimeout(500)
  }else{
   // يكبر: بدون ذهب ما ينشرى، وبالذهب كل مرة شكل يديد وينخصم السعر، وبعدها دوام فيه كل الأكل.
   await p.evaluate(()=>{__sg.S.coins=100});await open();assert(await p.locator('.ckUp.poor').count());await p.tap('#ckUp');assert.equal(await p.evaluate(()=>__sg.S.coins),100);
   await p.evaluate(()=>{__sg.S.coins=4000});const seen=new Set;let left=4000;for(const cost of[0,200,500,1000,2000]){await p.waitForTimeout(150);if(cost){await p.waitForTimeout(100);await p.tap('#ckUp');left-=cost;await p.waitForFunction(n=>__sg.S.coins===n,left)}await p.waitForTimeout(900);seen.add(await p.evaluate(()=>document.querySelector('.ckPic').toDataURL().length));await fits('lv');await shot('lv'+seen.size);await p.waitForTimeout(100)}
   assert.equal(await p.evaluate(()=>__sg.S.tr.arc.cook.l),4);assert.equal(await p.locator('#ckUp').count(),0);assert(said.includes('ck-up'));
   await p.evaluate(()=>{__sg.S.tr.arc.cook.s=60});await p.tap('#arcGo');await p.waitForSelector('.arcCanvas');await p.waitForTimeout(500);assert.equal(await G('s=>new Set(s.g.line.map(x=>x.rec.food)).size'),4);const gold=await p.evaluate(()=>__sg.S.coins);await cook();await p.waitForSelector('.ckFed');assert(await p.evaluate(()=>__sg.S.coins)>=gold+80);await p.waitForTimeout(600);await shot('end4');assert(said.includes('ck-pour')&&said.includes('ck-oven'))
  }
  assert.deepEqual(errors,[]);console.log('Restaurant',size,part,'OK')
 }catch(e){await shot('fail');throw e}finally{await b.close()}
})().catch(e=>{console.error(e);process.exit(1)});
