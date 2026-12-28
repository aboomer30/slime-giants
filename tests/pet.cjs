// الرفيق يكبر، والشخصيات تنفتح باللعب، ومفاجأة وحدة كل يوم. بدون شبكة: node tests/pet.cjs ، والصور بـSHOT=مجلد
const {chromium}=require('playwright'),fs=require('fs'),assert=require('node:assert/strict');const url='https://slime-giants.pages.dev/',SHOT=process.env.SHOT;
(async()=>{const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']}),errors=[];
const open=async(w,h)=>{const c=await b.newContext({viewport:{width:w,height:h},hasTouch:true,isMobile:true,deviceScaleFactor:1}),p=await c.newPage();p.setDefaultTimeout(9000);p.on('pageerror',e=>errors.push(e.message));await p.route('**/*',r=>{const u=new URL(r.request().url());if(u.origin+'/'!==url)return r.abort();if(u.pathname==='/')return r.fulfill({path:'index.html',contentType:'text/html'});const f='.'+u.pathname;return/^\/(obby|play|plaza|factory)\/[\w.-]+$/.test(u.pathname)&&fs.existsSync(f)?r.fulfill({path:f,contentType:'text/javascript'}):r.abort()});await p.goto(url);await p.tap('[data-isle=quick]');await p.waitForSelector('#hub.on');return p};
const S=p=>p.evaluate(()=>JSON.parse(JSON.stringify(__sg.S))),shut=p=>p.evaluate(()=>document.querySelector('#gov').classList.remove('on')),pets=async p=>{await p.evaluate(()=>__sg.show('closet'));await p.tap('#lookTabs [data-lookt=pets]');await p.waitForSelector('#myPet')},shot=(p,n)=>SHOT&&p.screenshot({path:`${SHOT}/pet-${n}.png`});
try{await Promise.all([async()=>{
 const p=await open(390,844);await p.evaluate(()=>{__sg.S.coins=100;__sg.S.isle.day.care=false});await pets(p);
 // الأكل صار بحديقة رفيقي. الجهاز اللي ما يرسم مجسم تبقى له تفاحة وحدة باليوم، وخمس بسكوتات بذهب اللعب، وما تنقص ذهب زيادة.
 assert.deepEqual((await S(p)).tr.gx,{});assert(!await p.locator('[data-isle=care]').count());await p.evaluate(()=>{document.body.appendChild(document.createElement('div')).dispatchEvent(new CustomEvent('no3d',{bubbles:true}));__sg.show('hub')});await pets(p);assert(!await p.locator('.petTop [data-mypet]').count());await p.tap('[data-isle=care]');let s=await S(p);assert.equal(s.tr.gx[0],3);assert(await p.locator('[data-isle=care]').isDisabled());
 for(let i=0;i<5;i++){await p.tap('[data-isle=snack]');await p.waitForTimeout(60);await shut(p)}s=await S(p);assert.equal(s.tr.gx[0],13);assert(await p.locator('[data-isle=snack]').isDisabled());
 // كبر من فستق الصغير للحجم الثاني: احتفال مرة وحدة، وذهب صغير.
 assert.equal(s.coins,100-50+15);await shot(p,'page');
 // كل رفيق له كبره، والمكتوب ما يمشي على غيره.
 await p.evaluate(()=>{const t=__sg.S.tr;t.cr=Array(24).fill(0);t.cr[4]=1});await pets(p);await p.locator('[data-tr=bud-4]').tap();s=await S(p);assert.equal(s.tr.bud,4);assert.equal(s.tr.gx[9]||0,0);assert.equal(await p.locator('.petSizes .on').count(),1);await p.context().close();
 console.log('apple, biscuits, one growing size each OK')},
async()=>{
 // حساب قديم: كبر الرفيق ينتقل مثل ما هو، ما يصغر.
 const p=await open(820,1180);await p.evaluate(()=>{const s=__sg.S;s.isle.xp=17;delete s.tr.gx;delete s.isle.day.snack});await pets(p);assert.equal(await p.evaluate(()=>[...document.querySelectorAll('.petSizes span')].findIndex(e=>e.className==='on')),3);let s=await S(p);assert.deepEqual(s.tr.gx,{0:40,1:40,2:40,3:40,4:40});
 // الشخصيات: مقفولة وتوديك للعبتها، وتنفتح بروحها مرة وحدة.
 await p.tap('#worldBack');await p.waitForSelector('#closet.on');await p.tap('#lookTabs [data-lookt=hero]');assert.equal(await p.locator('.hero1').count(),8);assert.equal(await p.locator('.hero1.on').count(),0);await shot(p,'heroes');
 await p.locator('.hero1').nth(1).tap();await p.waitForSelector('.arcList');
 await p.evaluate(()=>{__sg.S.done=4;__sg.S.tot=6;__sg.show('hub')});await p.waitForSelector('#wearNow');assert.match(await p.textContent('#gov'),/أرنوب.*مشرومة/s);await p.tap('#wearNow');await p.waitForSelector('#closet.on');s=await S(p);assert.equal(s.look.out,'bunny');assert(s.own['o:mush']);
 await p.tap('#lookTabs [data-lookt=hero]');assert.equal(await p.locator('.hero1.on').count(),2);await p.tap('[data-hero="2"]');assert.equal((await S(p)).look.out,'mush');assert.equal(await p.locator('.hero1.me').count(),1);
 // ما تنباع: بصفحة «جديد» تودي لصفحة الشخصيات بدل الشراء.
 await p.tap('#lookTabs [data-lookt=new]');assert.equal(await p.locator('[data-from=play]').count(),6);assert.equal(await p.locator('.item:has([data-from=play]) [data-buy2]').count(),0);await p.locator('[data-from=play]').first().dispatchEvent('click');assert.equal(await p.locator('.hero1').count(),8);
 await p.evaluate(()=>__sg.show('hub'));await p.waitForTimeout(200);assert.equal(await p.locator('#gov.on').count(),0,'ما يعيد الاحتفال');await p.context().close();console.log('old size kept, eight characters open by playing only OK')},
async()=>{
 // مفاجأة اليوم: ما تطلع للاعب الجديد، ثلاث ضغطات، ومرة باليوم.
 const p=await open(320,568);assert(await p.locator('#dayGift').isHidden());await p.evaluate(()=>{__sg.S.done=1;Math.random=()=>.7;__sg.show('hub')});let s=await S(p);await p.tap('#dayGift');assert.equal(await p.locator('.giftDots i').count(),3);
 for(let i=0;i<3;i++)await p.click('#giftTap',{force:true});await p.waitForSelector('.giftGot');assert.equal(await p.locator('.giftGot span').count(),2);await shot(p,'gift');const n=await S(p);assert.equal(n.gems,s.gems+3);assert.equal(n.coins,s.coins+15);assert.equal(n.box.count,1);assert.equal(n.tr.sc.n,(s.tr.sc.n||0)+1);
 await p.tap('#gov [data-close]');assert(await p.locator('#dayGift').isHidden());await p.reload();await p.waitForTimeout(500);if(await p.locator('#hub.on').count())assert(await p.locator('#dayGift').isHidden());await p.context().close();console.log('one surprise a day, three taps OK')},
async()=>{
 // نفس اللبس والرفيق بالمجسم.
 const p=await open(500,500),n=await p.evaluate(async()=>{const {openObby}=await import('/obby/obby.mjs');let n=0;for(const look of [...['tuft','mush','butter'].map(ear=>({ear,hood:true})),{pat:'tiger'},{pat:'hearts'},...['cat','tail','bear','bunny','unicorn','dragon','wings','bee','crown','stars',''].map((petk,i)=>({petk,pet:'#ff8c4d',grow:i%5}))]){const d=document.createElement('div');document.body.append(d);const g=openObby(d,{look});if(!g.test)throw Error(JSON.stringify(look));g.close();d.remove();n++}return n});assert.equal(n,16);console.log('new shapes build in 3D OK')}].map(f=>f()));assert.deepEqual(errors,[])}finally{if(errors.length)console.log(errors.slice(0,4));await b.close()}
})().catch(e=>{console.log(e.message.slice(0,900),(e.stack||'').match(/pet\.cjs:\d+/)?.[0]);process.exit(1)});
