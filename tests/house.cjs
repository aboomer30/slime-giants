// بيتي المجسم بالمتصفح: node tests/house.cjs <المقاس> [walk|use|use2|fix|grow|visit|flat]. ما يلمس الموقع المنشور.
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),assert=require('node:assert/strict');
const [size='390x844',part='walk']=process.argv.slice(2),[W,H]=size.split('x').map(Number),SHOT=process.env.SHOT,url='https://slime-giants.pages.dev/';
(async()=>{const b=await chromium.launch(),errors=[],said=[];const c=await b.newContext({viewport:{width:W,height:H},hasTouch:true,isMobile:true,deviceScaleFactor:SHOT?2:1}),p=await c.newPage();p.setDefaultTimeout(15000);p.on('pageerror',e=>errors.push(e.message));
 if(part==='flat')await p.addInitScript(()=>{const g=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(k,...a){return/webgl/.test(k)?null:g.call(this,k,...a)}});
 await p.route('**/*',r=>{const u=new URL(r.request().url());if(u.origin+'/'!==url)return r.abort();if(u.pathname==='/')return r.fulfill({path:'index.html',contentType:'text/html'});const f='.'+u.pathname;if(/^\/guide\/say\//.test(u.pathname))said.push(path.basename(f,'.mp3'));if(!u.pathname.startsWith('/api/')&&fs.existsSync(f)&&fs.statSync(f).isFile())return r.fulfill({path:f,contentType:/js$/.test(f)?'text/javascript':undefined});return r.fulfill({status:404,body:'{}'})});
 const shot=n=>SHOT&&p.screenshot({path:`${SHOT}/hm-${W}-${n}.png`}),G=(f,x)=>p.evaluate(`(${f})(document.querySelector('.arcCanvas').state(),${JSON.stringify(x??null)})`),fits=async n=>assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),n+' too wide'),wait=ms=>p.waitForTimeout(ms),until=(f,x)=>p.waitForFunction(`document.querySelector('.arcCanvas')?.state()&&(${f})(document.querySelector('.arcCanvas').state(),${JSON.stringify(x??null)})`);
 const seen=async q=>{const r=await p.locator(q).boundingBox();assert(r&&r.x>=-1&&r.y>=-1&&r.x+r.width<=W+1&&r.y+r.height<=H+1,q+' off screen '+JSON.stringify(r))};
 const gold=(c,g=0)=>p.evaluate(([c,g])=>{__sg.S.coins=c;__sg.S.gems=g},[c,g]),hm=()=>p.evaluate(()=>({...__sg.S.isle.hm,z:__sg.S.isle.zone|0,c:__sg.S.coins,g:__sg.S.gems}));
 // يوقفه قدام قطعة ويضغط زرها.
 const go=async id=>{await p.evaluate(id=>{const s=document.querySelector('.arcCanvas').state(),q=s.room.list.find(q=>s.name(q)===id),m=s.room.mid(q),[x,z]=s.house.clear(m.x+Math.sin(m.a)*(m.w+m.d)/3.4,m.z+Math.cos(m.a)*(m.w+m.d)/3.4);Object.assign(s.house.p,{x,z,y:0,vy:0})},id);await p.evaluate(id=>{const s=document.querySelector('.arcCanvas').state();s.play(s.room.list.find(q=>s.name(q)===id))},id)};
 try{
  await p.goto(url);await p.tap('[data-isle=quick]');await p.waitForFunction(()=>window.__sg.S);
  const open=async()=>{await p.evaluate(()=>__sg.show('games'));await p.locator('[data-myhome]').scrollIntoViewIfNeeded();await p.tap('[data-myhome]')};
  if(part==='walk'){
   await p.evaluate(()=>{const S=__sg.S;S.isle.bought=S.isle.decor=63;S.sl=[1,2,3,4].map(i=>({n:'x',c:['#ff5fa8','#5ef0bf','#ffd23f'][i%3],t:['fluffy','clear','jelly'][i%3],g:[],seed:i,a:1}))});
   await p.evaluate(()=>__sg.show('games'));await p.locator('[data-myhome]').scrollIntoViewIfNeeded();await wait(300);await shot('list');await open();await until('s=>s.ready');await wait(1200);await fits('house');await shot('in');await seen('.hmFix');await seen('.frJump');
   assert.equal(await G('s=>s.room.list.length'),10);assert.equal(await G('s=>s.data.s.length'),3);
   // العصا: يسحب إصبعه ويمشي، وما يدخل بالأثاث.
   const r=await p.locator('.arcCanvas').boundingBox(),a=await G('s=>({x:s.p.x,z:s.p.z})'),X=r.x+r.width*.5,Y=r.y+r.height*.72;await p.mouse.move(X,Y);await p.mouse.down();await p.mouse.move(X-50,Y-60,{steps:4});await wait(900);await shot('walk');await p.mouse.up();const z=await G('s=>({x:s.p.x,z:s.p.z,in:s.house.inside(s.p.x,s.p.z,.3)})');assert(Math.hypot(z.x-a.x,z.z-a.z)>1,'walked');assert(z.in);
   await p.locator('.frJump').dispatchEvent('pointerdown');await until('s=>s.p.y>.3');await p.locator('.frJump').dispatchEvent('pointerdown');await until('s=>s.p.y===0');
   // ثلاث سلايمات متخبية كل يوم.
   const was=120;for(let i=0;i<3;i++){await p.evaluate(i=>{const s=document.querySelector('.arcCanvas').state(),[x,z]=s.hidden(i);Object.assign(s.house.p,{x,z,y:0})},i);await p.waitForFunction(i=>__sg.S.isle.day.hs>>i&1,i);await wait(200)}assert.equal(await p.evaluate(()=>__sg.S.coins),was+15);await shot('found');assert(await p.locator('.hmHunt').isHidden());
   // الرجوع خطوة: من الكنبة للبيت، ومن البيت للألعاب.
   await go('sofa');await until('s=>s.on');await p.tap('#arcBack');await until('s=>!s.on');await p.tap('#arcBack');await p.waitForSelector('.arcList');assert(said.includes('g-house')||said.includes('hm-hi'),'voice '+said)
  }else if(part==='use'||part==='use2'){
   await p.evaluate(()=>{__sg.S.isle.zone=3});await open();await until('s=>s.ready');await wait(500);
   const ids=await G('s=>s.items.filter(i=>i!=="stand"&&i!=="sky"&&i!=="rug")');for(let k=part==='use'?0:14;k<(part==='use'?14:ids.length);k+=7){
    const some=ids.slice(k,k+7);await p.evaluate(l=>{const s=document.querySelector('.arcCanvas').state();s.fill(l)},some);await wait(250);if(SHOT){await wait(500);await shot('set'+k/7)}
    for(const id of some){await go(id);const on=await G('s=>s.on?.id');if(['tree','plant','moon','lava','fish','tv','kennel'].includes(id)){assert(!on,id);await wait(250);await shot('u-'+id);continue}assert.equal(on,id);if(['piano','drums'].includes(id)){await seen('.hmKeys');await p.locator('[data-key="2"]').dispatchEvent('pointerdown');await seen('.hmKeys button:last-child')}await wait({slide:1700,rocket:3600,bed:2200,scope:2000,cake:900}[id]||900);await fits(id);await shot('u-'+id);
     if(['slide','cake','fridge','choco'].includes(id))await until('s=>!s.on');else if(id==='rocket'){await p.waitForFunction(()=>!document.querySelector('.arcCanvas').state().on,null,{timeout:20000})}else{await p.locator('.frJump').dispatchEvent('pointerdown');await until('s=>!s.on')}assert(await G('s=>s.house.inside(s.p.x,s.p.z,.3)'),id+' stuck');await wait(120)}}
  }else if(part==='fix'){
   await gold(100);await open();await until('s=>s.ready');await wait(400);await p.tap('.hmFix');await p.waitForSelector('.hmGrid');await until('s=>s.shots()>9');await wait(900);await fits('sheet');await seen('.hmTabs .ok');await shot('fix');
   // ما عنده ذهب: يجربها ببيته بس ما تنشرى.
   const item=n=>p.locator(`[data-item="${n}"]`);await item(12).scrollIntoViewIfNeeded();await item(12).tap();await until('s=>s.trial');await wait(500);await shot('try');await seen('.hmBar .pay');await p.tap('.hmBar .pay');await wait(200);assert.equal((await hm()).c,100);assert(said.includes('hm-few'),'few');
   await gold(700,30);await p.tap('.hmBar .pay');await until('s=>!s.trial');const h=await hm();assert.equal(h.c,520);assert(h.o.includes('tramp'));assert(h.r.length>=12);await wait(300);await shot('bought');
   // يلفها ويسحبها بإصبعه، وبعد الطلعة والرجعة تبقى بمكانها.
   await p.tap('[data-hm=turn]');const at=await G('s=>s.point(s.sel)'),q=await G('s=>[s.sel.x,s.sel.z]'),box=await p.locator('.arcCanvas').boundingBox(),X=box.x+box.width*at[0],Y=box.y+box.height*at[1];await p.mouse.move(X,Y);await p.mouse.down();await p.mouse.move(X+30,Y-20,{steps:3});await p.mouse.move(X-46,Y-34,{steps:8});await wait(120);await shot('drag');await p.mouse.up();const n=await G('s=>[s.sel.x,s.sel.z]');assert(n[0]!==q[0]||n[1]!==q[1],'moved');assert.equal((await hm()).r,await G('s=>s.room.pack()'));
   // لطرف الشاشة: الكاميرا تمشي مع القطعة لين الزاوية البعيدة.
   const a2=await G('s=>s.point(s.sel)'),pan=await G('s=>s.pan()'),R=W<H?.95:.53;await p.mouse.move(box.x+box.width*a2[0],box.y+box.height*a2[1]);await p.mouse.down();await p.mouse.move(box.x+box.width*R,box.y+box.height*a2[1],{steps:6});await p.waitForFunction(x=>document.querySelector('.arcCanvas').state().pan()[0]>x+.5,pan[0]);await p.mouse.up();
   // تجربة بدون شراء ترجع مثل ما كانت، وبعدها الألوان والتكبير.
   const count=await G('s=>s.room.list.length');await item(14).scrollIntoViewIfNeeded();await item(14).tap();await until('s=>s.trial');await p.tap('[data-hm=away]');assert.equal(await G('s=>s.room.list.length'),count);
  }else if(part==='grow'){
   await gold(520,30);await open();await until('s=>s.ready');await wait(300);await p.tap('.hmFix');await p.waitForSelector('.hmTabs');let h;
   await p.tap('[data-tab=paint]');await wait(500);await shot('paint');await p.tap('[data-skin=w1]');assert.equal((await hm()).w,1);await p.tap('[data-skin=f4]');await until('s=>s.trial');assert.equal((await hm()).f,0);await wait(400);await shot('floor');await p.tap('.hmBar .pay');h=await hm();assert.equal(h.f,4);assert.equal(h.c,430);
   let left=430;for(const[k,cost]of[[1,40],[2,80],[3,120]]){await p.tap('[data-tab=grow]');await wait(250);if(k===1)await shot('grow');await p.tap('[data-hm=grow]');left-=cost;assert.equal((await hm()).c,left);assert.equal((await hm()).z,k);await wait(1600);await shot('zone'+k);await p.waitForSelector('.hmGrid',{state:'visible'})}assert.equal(await p.locator('[data-tab=grow]').count(),0);
   await p.tap('[data-hm=done]');await wait(900);await shot('home3');const r=(await hm()).r;await p.tap('#arcBack');await p.waitForSelector('.arcList');await open();await until('s=>s.ready');assert.equal(await G('s=>s.room.pack()'),r);
   // المنصة: يختار سلايم من سلايماته.
   await p.evaluate(()=>{__sg.S.sl=[1,2,3,4,5].map(i=>({n:'x',c:['#ff5fa8','#5ef0bf','#ffd23f'][i%3],t:['fluffy','clear','jelly'][i%3],g:[],seed:i,a:1}))});await go('stand');await p.waitForSelector('.hmPick button');await wait(300);await fits('pick');await shot('pick');await p.tap('[data-pick="1"]');await wait(500);assert.equal((await hm()).s[0].seed,2);await shot('shown')
  }else if(part==='visit'){
   await p.evaluate(()=>{const S=__sg.S;S.isle.zone=2});await p.evaluate(()=>__sg.visit({player:'try-aa11bb',name:'سارة',face:{hd:'bunny',out:'hoodie',col:3},home:{zone:2,decor:63,layout:[5,2,1,3,0,6],paints:['#ff5fa8','#5ef0bf']}}));await until('s=>s.ready');await wait(1300);await fits('visit');await shot('visit');assert.equal(await p.locator('.hmFix').count(),0);assert.equal(await p.locator('.hmWho').textContent(),'سارة');
   const was=await p.evaluate(()=>__sg.S.coins);await p.evaluate(()=>{const s=document.querySelector('.arcCanvas').state(),g=s.box();Object.assign(s.house.p,{x:g.x,z:g.z+.9,y:0})});await p.waitForFunction(n=>__sg.S.coins===n+5,was);await wait(400);await shot('gift');await go('stand');await wait(300);assert.equal(await p.locator('.hmPick').isVisible(),false);await go('bed');await until('s=>s.on');
   assert.equal((await p.evaluate(()=>__sg.S.isle.hm)),undefined);await p.tap('#arcBack');await until('s=>!s.on');await p.tap('#arcBack');await p.waitForFunction(()=>!document.querySelector('.arcCanvas'));
   await p.evaluate(()=>__sg.visit({player:'try-aa11bb',name:'سارة',face:{},home:{zone:2,decor:63}}));await until('s=>s.ready');assert.equal(await G('s=>s.box()'),null)
  }else{
   await open();await p.waitForSelector('#scene');assert(await p.locator('[data-isle=expand]').count());await shot('flat');await p.tap('#worldBack');await p.waitForSelector('.arcList');
   await p.evaluate(()=>__sg.visit({player:'try-aa11bb',name:'سارة',face:{},home:{zone:2,decor:63}}));await p.waitForSelector('#friendHouse')
  }
  assert.deepEqual(errors,[]);console.log('House',size,part,'OK')
 }catch(e){await shot('fail');console.error(errors);throw e}finally{await b.close()}
})().catch(e=>{console.error(e);process.exit(1)});
