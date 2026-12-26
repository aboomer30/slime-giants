// خريطة المراحل والنجوم والصناديق، بكل الألعاب التسع. node tests/levels.cjs [390x844] ، والصور بـSHOT=مجلد
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),assert=require('node:assert/strict');
const R=path.join(__dirname,'..','dist'),url='https://slime-giants.pages.dev/',SHOT=process.env.SHOT,mime={html:'text/html',mjs:'text/javascript',js:'text/javascript',png:'image/png',mp3:'audio/mpeg',txt:'text/plain',wasm:'application/wasm',webmanifest:'application/json'};
const sizes=[[320,568],[390,844],[820,1180],[1180,820],[844,390]].filter(s=>!process.argv[2]||process.argv[2]===s.join('x'));
(async()=>{const b=await chromium.launch(),errors=[];
 for(const [w,h] of sizes){
  const ctx=await b.newContext({viewport:{width:w,height:h},hasTouch:true,isMobile:true,locale:'ar-KW'}),said=new Set;
  const open=async guest=>{const p=await ctx.newPage();p.setDefaultTimeout(9000);p.on('pageerror',e=>errors.push(e.message));
   await p.route('**/*',r=>{const u=new URL(r.request().url());if(u.origin!==new URL(url).origin||u.pathname.startsWith('/api/'))return r.abort();const q=path.join(R,u.pathname==='/'?'index.html':u.pathname);if(u.pathname.includes('/say/')){assert(fs.existsSync(q),'صوت ناقص '+q);said.add(path.basename(q,'.mp3'))}return fs.existsSync(q)?r.fulfill({contentType:mime[q.split('.').pop()]||'application/octet-stream',path:q}):r.abort()});
   await p.goto(url);if(!guest){if(await p.waitForSelector('[data-isle=quick],#hub.on').then(e=>e.evaluate(x=>x.id!=='hub')))await p.tap('[data-isle=quick]');await p.waitForSelector('#hub.on')}return p};
  const p=await open(),shot=n=>SHOT&&p.screenshot({path:`${SHOT}/${n}-${w}.png`}),S=()=>p.evaluate(()=>JSON.parse(JSON.stringify(__sg.S))),hit=s=>p.locator(s).first().dispatchEvent('click'),
   map=async id=>{await p.evaluate(()=>__sg.show('games'));await hit(`[data-arc=${id}]`);await p.waitForSelector('.smap');await p.waitForTimeout(250)},
   inside=async(s,min=40)=>{for(const x of await p.locator(s).all()){const r=await x.boundingBox();assert(r.x>=-1&&r.x+r.width<=w+1&&r.width>=min&&r.height>=min,s+' '+w+JSON.stringify(r))}};
  // الخريطة: ثلاثين رقم وستة صناديق، الأولى مفتوحة بس، والمقفلة ترد بصوت.
  await map('run');assert.equal(await p.locator('[data-go-stage]').count(),30);assert.equal(await p.locator('[data-chest]').count(),6);assert.equal(await p.locator('.smap .cur').getAttribute('data-go-stage'),'1');assert.equal(await p.locator('.smKid').count(),1);
  await inside('.smap button');await inside('.mapFoot button',56);assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);const foot=await p.locator('.mapFoot').boundingBox();assert(foot.y+foot.height<=h+1,'زر اللعب بالشاشة');await shot('map-new');
  await hit('[data-go-stage="9"]');await p.waitForTimeout(200);assert(said.has('mp-lock'));assert.equal(await p.locator('.smap').count(),1);
  // كل لعبة: كرت الهدف بصوته، الشريط يتحرك، فوز بنجوم، والمرحلة الجاية.
  const win={
   run:g=>{g.x=g.end-20;g.items=[]},stack:g=>{while(g.layers.length<g.stage.need){g.m.x=g.layers.at(-1).x;g.drop()}g.m.x=g.layers.at(-1).x;g.speed=0},merge:g=>{g.b=[0,1].map(i=>({x:150+i*30,y:470,px:150+i*30,py:470,r:40,k:g.goal.k-1,age:0}));g.made1=g.goal.need-1},blocks:g=>{for(const i of [...g.gems].slice(1))g.gems.delete(i);const i=[...g.gems][0],y=i>>3;g.g.fill(0);for(let x=0;x<7;x++)g.g[y*8+x]=1;g.gems=new Set([y*8]);g.tray=[{s:[[0,0]],c:2},null,null]},
   car:g=>{g.n=99},sea:g=>{g.stage.need=0},beat:g=>{g.hits=99;g.t=g.secs-.1},boss:g=>{g.score=9999}};
  const ids=['run','stack','merge','blocks','math','car','sea','beat','boss'];let coins=(await S()).coins;
  for(const id of ids){
   await map(id);await hit('#arcGo');await p.waitForSelector('.arcGoal');await p.waitForTimeout(60);const say={sea:'go-sea'}[id]||'go-'+id;assert(said.has(say)||await p.waitForTimeout(500)||said.has(say),say);if(id==='sea')await shot('goal');await hit('.arcGoal');
   if(id==='math'){await p.waitForSelector('.arcBand');await hit('[data-band="0"]');for(let i=0;i<5;i++){await p.waitForFunction(i=>document.querySelector('.arcAim b').textContent.startsWith(i+'/')&&document.querySelector('.arcA')&&!document.querySelector('.arcA .ok'),i);const v=await p.evaluate(()=>{const s=[...document.querySelectorAll('.arcQ span')].map(x=>+x.textContent.replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)));return document.querySelectorAll('.arcQ span')[1].textContent==='+'?s[0]+s[2]:s[0]-s[2]});await hit(`[data-v="${v}"]`)}}
   else{
    await p.waitForSelector('.arcCanvas');const q=await p.locator('.arcCanvas').boundingBox();assert(q.x>=0&&q.x+q.width<=w+1&&q.y+q.height<=h+1,id+' داخل الشاشة '+JSON.stringify(q));const a=await p.locator('.arcHud').boundingBox();assert(a.y+a.height<=q.y+2&&a.height<60,'الشريط سطر واحد '+id+JSON.stringify(a));
    if(['run','car','sea'].includes(id))await p.touchscreen.tap(q.x+q.width/2,q.y+q.height*.6);await p.waitForTimeout(250);if(id==='beat')await p.evaluate(()=>{document.querySelector('.arcCanvas').state().hits=3});if(w===390||SHOT)await shot('play-'+id);
    await p.evaluate(([id,f])=>{const cv=document.querySelector('.arcCanvas');(0,eval)('('+f+')')(cv.car||cv.state())},[id,String(win[id])]);
    if(id==='stack')await p.touchscreen.tap(q.x+q.width/2,q.y+q.height*.6);
    if(id==='blocks'){const k=q.width/360,H=q.height/k,Y=8+(H-474)*.2,y=await p.evaluate(()=>[...document.querySelector('.arcCanvas').state().gems][0]>>3);await p.mouse.move(q.x+60*k,q.y+(Y+400)*k);await p.mouse.down();await p.mouse.move(q.x+(20+7*40+20)*k,q.y+(Y+y*40+20+66)*k,{steps:5});await p.waitForTimeout(60);await p.mouse.up()}
   }
   await p.waitForSelector('.stEnd',{timeout:7000}).catch(async e=>{await shot('stuck');throw Error('ما خلصت '+id+' '+e.message.slice(0,80))});const s=await S();assert.match(s.tr.arc[id].ls,/^[1-3]$/,id+' '+JSON.stringify(s.tr.arc[id]));assert.equal(await p.locator('.arcStars .on').count(),+s.tr.arc[id].ls);assert(s.coins>=coins,'الذهب');coins=s.coins;assert.equal(await p.locator('#arcNext').count(),1);if(id==='run')await shot('won');
  }
  let s=await S();assert.equal(s.tr.ad.c,90,'حد ذهب اليوم يبقى '+s.tr.ad.c);
  // خسارة: ما ينقص شي، وزر الإعادة كبير.
  await p.waitForTimeout(600);await hit('#arcMap');await p.waitForSelector('.smap');assert.equal(await p.locator('.cur').getAttribute('data-go-stage'),'2');await map('run');await hit('.cur');await hit('.arcGoal');await p.waitForSelector('.arcCanvas');await p.waitForTimeout(600);await p.tap('.arcCanvas');await p.evaluate(()=>{const g=document.querySelector('.arcCanvas').state();g.hearts=1;g.safe=0;g.shield=false;g.items=[{t:'box',x:g.x+40,w:34,h:900,up:0}]});await p.waitForSelector('.stEnd.lost');assert(said.has('mp-lost')||await p.waitForTimeout(500)||said.has('mp-lost'));assert.equal((await S()).tr.arc.run.ls.length,1);await shot('lost');await p.waitForTimeout(600);await p.tap('#arcAgain');await p.waitForSelector('.arcGoal');
  // المرحلة الخامسة تفتح صندوق، مرة وحدة وبالترتيب، وفوق حد الذهب.
  await p.evaluate(()=>{const A=__sg.S.tr.arc.stack;A.ls='3333';A.gf=0});await map('stack');await hit('#arcGo');await hit('.arcGoal');await p.waitForSelector('.arcCanvas');await p.evaluate(f=>(0,eval)('('+f+')')(document.querySelector('.arcCanvas').state()),String(win.stack));await p.tap('.arcCanvas');
  await p.waitForSelector('#arcChest');await p.waitForTimeout(600);await shot('chest');coins=(await S()).coins;await hit('#arcChest');await p.waitForSelector('.chestGot');s=await S();assert.equal(s.coins,coins+25);assert.equal(s.tr.arc.stack.gf,1);await p.waitForTimeout(600);await shot('chest-open');await p.tap('#arcMap');await p.waitForSelector('.smap');assert.equal(await p.locator('.smBox.got').count(),1);assert.equal(await p.locator('.smBox.hot').count(),0);await shot('map-five');
  // اللعب بدون نهاية يبقى ورقمه يبقى، والنجوم ما تتأثر.
  await hit('#arcFree');await p.waitForSelector('.arcCanvas');assert.equal(await p.locator('.arcAim').count(),0);await p.evaluate(()=>{const g=document.querySelector('.arcCanvas').state();for(let i=0;i<12;i++){g.m.x=g.layers.at(-1).x;g.drop()}g.m.x=999});await p.locator('.arcCanvas').dispatchEvent('pointerdown');await p.waitForSelector('.arcCard.end');s=await S();assert(s.tr.arc.stack.b>12&&s.tr.arc.stack.ls.length===5);
  // ألعاب المراحل القديمة: نجومه المحفوظة تطلع على الخريطة، وصناديقها تنتظره.
  await p.evaluate(()=>{__sg.S.tr.arc.sort={st:'333212333222',b:12,n:12}});await map('sort');assert.equal(await p.locator('[data-go-stage]').count(),80);assert.equal(await p.locator('.smap .on[data-go-stage]').count(),12);assert.equal(await p.locator('.smBox.hot').count(),2);assert(said.has('mp-gift')||await p.waitForTimeout(500)||said.has('mp-gift'));await shot('map-sort');for(let i=0;i<2;i++){await hit('.smBox.hot');await p.waitForSelector('.chestGot');await hit('#arcMap');await p.waitForSelector('.smap')}assert.equal((await S()).tr.arc.sort.gf,2);assert.equal(await p.locator('.smBox.hot').count(),0);await hit('.cur');await p.waitForSelector('.arcCanvas');
  await p.close();await ctx.close();console.log(w+'×'+h,'maps, goals of nine games, stars, loss, chests, free play and old levels OK')
 }
 assert.deepEqual(errors,[]);await b.close()})().catch(e=>{console.error(e.message.slice(0,700),(e.stack||'').match(/levels\.cjs:\d+/g)?.slice(0,2));process.exit(1)});
