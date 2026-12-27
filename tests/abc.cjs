// صيد الحروف والأرقام بالمتصفح: node tests/abc.cjs <المقاس> [play|kinds|free]. ما يلمس الموقع المنشور.
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),assert=require('node:assert/strict');
const [size='390x844',part='play']=process.argv.slice(2),[W,H]=size.split('x').map(Number),SHOT=process.env.SHOT,url='https://slime-giants.pages.dev/';
(async()=>{const b=await chromium.launch(),errors=[],said=[];const c=await b.newContext({viewport:{width:W,height:H},hasTouch:true,isMobile:true,deviceScaleFactor:SHOT?2:1}),p=await c.newPage();p.setDefaultTimeout(9000);p.on('pageerror',e=>errors.push(e.message));
 await p.route('**/*',r=>{const u=new URL(r.request().url());if(u.origin+'/'!==url)return r.abort();if(u.pathname==='/')return r.fulfill({path:'index.html',contentType:'text/html'});const f='.'+u.pathname;if(/^\/guide\/say\//.test(u.pathname))said.push(path.basename(f,'.mp3'));if(!u.pathname.startsWith('/api/')&&fs.existsSync(f)&&fs.statSync(f).isFile())return r.fulfill({path:f,contentType:/js$/.test(f)?'text/javascript':f.endsWith('mp3')?'audio/mpeg':'application/octet-stream'});return r.abort()});await p.routeWebSocket(/.*/,ws=>ws.close());
 const shot=n=>SHOT&&p.screenshot({path:`${SHOT}/abc-${W}-${n}.png`}),G=(f,x)=>p.evaluate(`(${f})(document.querySelector('.arcCanvas').state(),${JSON.stringify(x??null)})`),fits=async n=>assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),n+' too wide');
 const touch=async([x,y])=>{const q=await p.locator('.arcCanvas').boundingBox(),X=q.x+q.width*x,Y=q.y+q.height*y;assert(Y<H&&X<W&&X>0,'off screen '+[X,Y]);return p.touchscreen.tap(X,Y)};
 // يضغط الجواب، والغيمة اللي قدامه ينفخها أول.
 const hunt=async n=>{for(let i=0;i<400;i++){const g=await G('s=>{const g=s.g,o=g.goal,c=o&&g.clouds.find(c=>!c.off&&Math.hypot((c.x-o.x)*.7,c.y-o.y)<c.r*.75);return{over:g.over,n:g.n,busy:!!g.jump||g.dizzy>0,at:o&&s.spot(c||o)}}');if(g.over||g.n>=n)return;if(!g.busy&&g.at)await touch(g.at);await p.waitForTimeout(70)}throw Error('stuck')};
 const start=async l=>{await p.evaluate(l=>{__sg.S.tr.arc.abc={ls:'3'.repeat(l-1),gf:9};document.querySelector('#gov')?.classList.remove('on');__sg.show('games')},l);await p.tap('.arcList [data-arc=abc]');await p.waitForSelector('.smap');await p.tap(`[data-go-stage="${l}"]`);await p.waitForSelector('.arcGoal');return p.tap('.arcGoal')};
 try{
  await p.goto(url);await p.tap('[data-isle=quick]');await p.waitForFunction(()=>window.__sg.S);
  if(part==='play'){
   await p.evaluate(()=>__sg.show('games'));await p.locator('.arcList [data-arc=abc]').scrollIntoViewIfNeeded();await shot('list');await p.tap('.arcList [data-arc=abc]');await p.waitForSelector('.smap');await p.waitForTimeout(500);await fits('map');await shot('map');await p.tap('#arcGo');await p.waitForSelector('.arcGoal');await p.waitForTimeout(200);await shot('goal');await p.tap('.arcGoal');await p.waitForSelector('.arcCanvas');await p.waitForTimeout(1500);await fits('game');await shot('first');
   assert(said.includes('ga-one'));assert(said.some(k=>/^al-/.test(k)),'letter not asked '+said);
   // الغلط يسمّي الحرف اللي ضغطه وما يخسره.
   const w=await G('s=>{const o=s.g.items.find(o=>o.v!==s.g.task.want&&!o.off&&!o.out);window.__v=o.v;return s.spot(o)}');await touch(w);await p.waitForTimeout(420);await shot('wrong');assert.equal(await G('s=>s.g.bad+"/"+s.g.n'),'1/0');await p.waitForTimeout(300);assert(said.includes('ah-'+await p.evaluate(()=>window.__v)),'name of the wrong letter');
   await hunt(2);await p.waitForTimeout(120);await shot('catch');await hunt(99);await p.waitForSelector('.stEnd');await p.waitForTimeout(700);await fits('end');await shot('end');
   const r=await p.evaluate(()=>({ls:__sg.S.tr.arc.abc.ls,c:__sg.S.coins}));assert.equal(r.ls,'3');assert(r.c>0);await p.tap('#arcMap');await p.waitForSelector('.smap');assert.equal(await p.locator('.arcCanvas').count(),0);await p.waitForTimeout(400)
  }
  if(part==='kinds')for(const l of [4,5,10,13,18,20,22,24,27,30]){await start(l);await p.waitForSelector('.arcCanvas');await p.waitForTimeout(900);await hunt(l===13?4:l===20?2:1);await p.waitForTimeout(650);await shot('l'+l);if(l===10){await hunt(3);await p.waitForTimeout(500);await shot('word');await hunt(99);await p.waitForSelector('.stEnd');assert.equal(await p.evaluate(()=>__sg.S.tr.arc.abc.ls.length),10)}}
  if(part==='free'){
   await start(12);await p.waitForSelector('.arcCanvas');await p.waitForTimeout(1400);await shot('sound');if(await p.evaluate(()=>document.querySelector('.arcCanvas').state().g.idle<5))assert.equal(await G('s=>s.g.task.show'),false);
   await p.evaluate(()=>{document.querySelector('#gov')?.classList.remove('on');__sg.show('games')});await p.tap('.arcList [data-arc=abc]');await p.waitForSelector('.smap');await p.tap('#arcFree');await p.waitForSelector('.arcCanvas');await p.waitForTimeout(600);await hunt(9);await shot('free');assert(await G('s=>s.g.score')>=90);assert.match(await p.innerText('.arcMid'),/⏱/)
  }
  assert.deepEqual(errors,[]);console.log('Letters',size,part,'OK')
 }catch(e){await shot('fail');throw e}finally{await b.close()}
})().catch(e=>{console.log(e.message.slice(0,600),(e.stack||'').match(/abc\.cjs:\d+/g)?.slice(-1)[0]);process.exit(1)});
