// متجر موسم الشتاء: أغراضه تبين بوقتها بس، والخيمة لكشكه، وباب الخيمة بالمدينة يفتح صفحة الموسم. node tests/camp.cjs [320x568 | 390x844 | 820x1180 | 844x390]
// يقرا dist، وما يلمس الموقع المنشور.
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),assert=require('node:assert/strict'),R=path.join(__dirname,'../dist'),SHOT=process.env.SHOT,url='https://slime-giants.pages.dev/',[W,H]=(process.argv[2]||'390x844').split('x').map(Number);
const mime={html:'text/html',mjs:'text/javascript',js:'text/javascript',mp3:'audio/mpeg',png:'image/png',wasm:'application/wasm'};
(async()=>{const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']}),errors=[];
 const open=async date=>{const p=await (await b.newContext({viewport:{width:W,height:H},hasTouch:true,isMobile:true,deviceScaleFactor:1})).newPage();p.setDefaultTimeout(20000);p.on('pageerror',e=>errors.push(e.message));p.said=[];
  await p.clock.setFixedTime(new Date(date));await p.route('**/*',r=>{const u=new URL(r.request().url());if(u.pathname.startsWith('/guide/say/'))p.said.push(path.basename(u.pathname,'.mp3'));if(u.origin!==new URL(url).origin||u.pathname.startsWith('/api/'))return r.abort();const f=path.join(R,u.pathname==='/'?'index.html':u.pathname);return fs.existsSync(f)?r.fulfill({contentType:mime[f.split('.').pop()]||'text/plain',body:fs.readFileSync(f)}):r.fulfill({status:404,body:''})});
  await p.goto(url);await p.tap('[data-isle=quick]');await p.waitForSelector('#hub.on');await p.evaluate(()=>{__sg.S.coins=3000;__sg.S.gems=5});return p};
 const shot=(p,n)=>SHOT&&p.waitForTimeout(400).then(()=>p.screenshot({path:`${SHOT}/camp-${n}${W}.png`})),inside=p=>p.evaluate(()=>[...document.querySelectorAll('.fShop button,.fChips [aria-selected=true]')].map(e=>e.getBoundingClientRect()).filter(r=>r.left<-1||r.right>innerWidth+1).length),dry=(p,sel)=>p.evaluate(sel=>[...document.querySelectorAll(sel)].filter(c=>{const d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;return!d.some((v,i)=>i%4===3&&v)}).length,sel);
try{
 // بالموسم: أول خانة بالمتجر، وفيها ست قطع لبس وخمس أغراض.
 const p=await open('2026-12-24T12:00:00');await p.evaluate(()=>__sg.show('shop'));await p.waitForSelector('.fShop');assert.equal(await p.getAttribute('.fChips button >> nth=0','data-aisle'),'camp');await p.tap('[data-aisle=camp]');await p.waitForSelector('[data-cloth]');
 assert.equal(await p.locator('.fShop [data-cloth]').count(),6);assert.equal(await p.locator('.fShop [data-item]').count(),5);assert.equal(await inside(p),0);assert.equal(await dry(p,'.fShop canvas'),0,'empty picture');await p.waitForTimeout(200);assert(p.said.includes('cm-hi'),p.said.join());await shot(p,'shop');
 // اللبس يفتح الدولاب وهو مجربه، ويشتريه ويلبسه.
 await p.tap('[data-cloth="o:farwa"]');await p.waitForSelector('#closet.on');assert.match(await p.textContent('#clInfo'),/فروة/);assert.equal(await p.getAttribute('[data-clt=camp]','class'),'tab on');assert.equal(await p.locator('#lookBody .item').count(),11);await shot(p,'closet');
 const at=await p.evaluate(()=>[...document.querySelectorAll('#lookBody .item')].findIndex(x=>x.querySelector('b').textContent==='فروة'));await p.locator('#lookBody .item').nth(at).locator('[data-buy2]').tap();
 assert.deepEqual(await p.evaluate(()=>[__sg.S.coins,__sg.S.own['o:farwa'],__sg.S.look.out]),[2850,1,'farwa']);
 // اللي عنده يلبسه من المتجر بضغطة.
 await p.evaluate(()=>{__sg.S.look.out='hoodie';__sg.show('camp')});await p.waitForSelector('[data-cloth="o:farwa"].mine');await p.tap('[data-cloth="o:farwa"]');await p.waitForSelector('#closet.on');assert.equal(await p.evaluate(()=>__sg.S.look.out),'farwa');
 // الخيمة لكشكه: بدون كشك يوديه يفتحه، ومع كشك تتركب.
 await p.evaluate(()=>__sg.show('camp'));await p.tap('[data-item="c:tent"]');await p.waitForFunction(()=>__sg.fac.test.room==='mine');assert.equal(await p.evaluate(()=>__sg.S.coins),2850);
 await p.evaluate(()=>{__sg.S.fac.v.k=1;__sg.show('hub');__sg.show('camp')});for(const [k,left] of [['c:tent',2450],['p:spring',1950]]){await p.tap(`[data-item="${k}"]`);await p.waitForSelector('.fAsk [data-yes]');/* لمسة قديمة ما تدفع */await p.waitForTimeout(300);await p.tap('.fAsk [data-yes]');await p.waitForSelector(`[data-item="${k}"].on`);assert.equal(await p.evaluate(()=>__sg.S.coins),left)}
 assert.deepEqual(await p.evaluate(()=>[__sg.S.fac.v.st,__sg.S.fac.v.pl]),['tent','spring']);await p.evaluate(()=>{__sg.show('hub');__sg.show('factory')});await p.tap('[data-room=mine]');await p.waitForTimeout(700);await shot(p,'kiosk');
 // المدينة: الخيمة باب ويفتح أغراض المخيم.
 await p.evaluate(()=>document.querySelector('[data-city]')?.click()??0);await p.waitForFunction(()=>__sg.game?.test.town);const door=await p.evaluate(async()=>{const {DOORS}=await import('/obby/city.mjs'),i=DOORS.findIndex(d=>d.id==='camp'),t=__sg.game.test,d=DOORS[i];
  // قدام الخيمة وعينه عليها.
  Object.assign(t.world.p,{x:d.pad.x*.45,z:d.pad.z*.45,y:0});return[i,DOORS.length]});assert.deepEqual(door,[8,10]);
 await p.evaluate(async()=>{const {DOORS}=await import('/obby/city.mjs'),t=__sg.game.test,d=DOORS[8];t.pilot(()=>[d.pad.x-t.world.p.x,d.pad.z-t.world.p.z,false])});await p.waitForSelector('.wnCard #rmShop');await p.tap('#rmShop');await p.waitForSelector('[data-cloth]');assert.equal(await p.getAttribute('[data-aisle=camp]','aria-selected'),'true');
 // بالصيف: ما تبين للبيع، واللي عنده تبقى عنده ويقدر يستخدمها.
 const q=await open('2027-07-01T12:00:00');await q.evaluate(()=>{__sg.S.own['h:shemagh']=1;__sg.show('shop')});await q.waitForSelector('.fShop');assert.equal(await q.locator('[data-aisle=camp],[data-cloth]').count(),0);
 for(const [k,id] of [['c','tent'],['p','spring'],['h','tea'],['h','marsh'],['h','snowman']]){await q.tap(`[data-aisle=${k}]`);await q.waitForSelector(`[data-item^="${k}:"]`);assert.equal(await q.locator(`[data-item="${k}:${id}"]`).count(),0,id)}
 await q.evaluate(()=>{const F=__sg.S.fac;F.o.push('h:tea');F.v.k=1});await q.tap('[data-aisle=b]');await q.tap('[data-aisle=h]');await q.waitForSelector('[data-item="h:tea"].mine');
 await q.evaluate(()=>__sg.show('closet'));await q.tap('#lookTabs [data-lookt=new]');assert.equal(await q.locator('[data-clt=camp]').count(),0);assert(!(await q.textContent('#lookBody')).includes('فروة'));await q.tap('#lookTabs [data-lookt=mine]');await q.waitForSelector('#lookBody .opt');assert((await q.textContent('#lookBody')).includes('شماغ أحمر'));
 // المتجر من باب المدينة بالصيف يفتح عادي.
 await q.evaluate(()=>__sg.show('camp'));await q.waitForSelector('[data-aisle=c][aria-selected=true]');
 assert.deepEqual(errors,[]);console.log(`camp ${W}x${H}: PASS`)
}finally{await b.close()}})().catch(e=>{console.error(e);process.exit(1)});
