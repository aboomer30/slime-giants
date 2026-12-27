// مدينة الملاهي بالشاشة: يمشي، يدخل كل لعبة من دايرتها، يلعبها صج، التذاكر، المحل، والهدايا. node tests/fair.cjs [390x844] [a|b]. ما يلمس الموقع المنشور.
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),assert=require('node:assert/strict');
const R=path.join(__dirname,'..','dist'),url='https://slime-giants.pages.dev/',mime={html:'text/html',mjs:'text/javascript',js:'text/javascript',png:'image/png',mp3:'audio/mpeg'};
const [w,h]=(process.argv[2]||'390x844').split('x').map(Number),part=process.argv[3]||'',tag=`${w}x${h}`,A=part!=='b',B=part!=='a',IDS=['wheel','horse','bump','ship','drop','train','duck','cans','bell','shop'];
(async()=>{const browser=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']}),c=await browser.newContext({viewport:{width:w,height:h},hasTouch:true,isMobile:true,deviceScaleFactor:1}),p=await c.newPage(),errors=[],said=new Set;p.setDefaultTimeout(15000);p.on('pageerror',e=>errors.push(e.message));
 try{
 await p.addInitScript(()=>Object.defineProperty(window,'devicePixelRatio',{value:.3}));await p.routeWebSocket(/.*/,s=>s.close());
 await p.route('**/*',r=>{const u=new URL(r.request().url());if(u.origin!==new URL(url).origin||u.pathname.startsWith('/api/'))return r.abort();const f=path.join(R,u.pathname==='/'?'index.html':u.pathname);if(u.pathname.includes('/say/')){assert(fs.existsSync(f),'صوت ناقص '+f);said.add(path.basename(f,'.mp3'))}return fs.existsSync(f)?r.fulfill({contentType:mime[f.split('.').pop()]||'application/octet-stream',path:f}):r.fulfill({status:404,body:''})});
 const S=(f,a)=>p.evaluate(f,a),G=(f,x)=>p.evaluate(`(${f})(document.querySelector('.arcCanvas').state(),${JSON.stringify(x??null)})`),when=(f,o)=>p.waitForFunction(`(()=>{const g=document.querySelector('.arcCanvas')?.state?.();return g&&(${f})(g)})()`,null,o),save=()=>S(()=>JSON.parse(JSON.stringify(__sg.S.tr.arc.fair||{}))),coins=()=>S(()=>__sg.S.coins),wide=()=>S(()=>document.documentElement.scrollWidth<=innerWidth),stars=n=>{let k=0;for(;n;n&=n-1)k++;return k};
 // زر ثابت، داخل الشاشة، كبير، وما عليه شي.
 const press=async(q,least=43)=>{await p.waitForFunction(q=>{const e=document.querySelector(q);if(!e)return false;const r=e.getBoundingClientRect(),k=[r.x,r.y,r.width].join();const same=e.__k===k;e.__k=k;return same&&r.width},q,{polling:120});const r=await p.locator(q).first().boundingBox();assert(r&&r.x>=-1&&r.x+r.width<=w+1&&r.y>=-1&&r.y+r.height<=h+1,tag+' '+q+JSON.stringify(r));assert(Math.min(r.width,r.height)>=least,tag+' صغير '+q+JSON.stringify(r));const x=r.x+r.width/2,y=r.y+r.height/2;assert.equal(await S(([q,x,y])=>!!document.elementFromPoint(x,y)?.closest(q),[q,x,y]),true,'مغطى '+q+' '+tag);await p.touchscreen.tap(x,y)};
 // يوقف بدايرة اللعبة وتنفتح بروحها.
 const into=async id=>{const i=IDS.indexOf(id);await G('async(g,i)=>{const {SPOTS}=await import("/play/fair.mjs");Object.assign(g.p,{x:SPOTS[i].pad.x*.98,z:SPOTS[i].pad.z,v:0});g.armed=true}',i);await when(id==='shop'?'g=>g.shop':`g=>g.ride?.id==="${id}"`);if(id!=='shop')assert.equal(await p.locator('.frGot').isVisible(),true)},end=async id=>{const b=await save(),i=IDS.indexOf(id);await G('g=>{const r=g.ride;r.t=r.id==="cans"?71:Math.max(r.t,r.len+(r.id==="train"?1:0));if(r.id==="drop"){r.round=2;r.phase="rest";r.p=2}if(r.id==="bell"){r.left=0;r.over=true}r.busy=0;if(r.id==="ship")r.got=Math.min(r.got,8)}');await when('g=>!g.ride');const a=await save();assert(a.tk>(b.tk||0),id+' تذاكر');assert(a.dm>>i&1,id+' ختم');assert.equal(await p.locator('.frOut').isVisible(),false);return a};
 // إصبع التعليم يأشر على الشي الصح: نضغط مكانه.
 const point=async()=>{await p.waitForSelector('.frTip:not([hidden])');const q=await S(()=>{const t=document.querySelector('.frTip'),b=document.querySelector('.arcCanvas').getBoundingClientRect();return{x:b.x+b.width*parseFloat(t.style.left)/100,y:b.y+b.height*parseFloat(t.style.top)/100}});assert(q.x>0&&q.x<w&&q.y>40&&q.y<h,tag+' الإصبع برا الشاشة '+JSON.stringify(q));await p.touchscreen.tap(q.x,q.y)},hit=()=>p.locator('.frAct').dispatchEvent('pointerdown'),hot=()=>S(()=>new Promise(ok=>{const e=document.querySelector('.frAct'),f=()=>{if(e.classList.contains('hot')){e.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,cancelable:true}));ok()}else requestAnimationFrame(f)};f()}));
 await p.goto(url);await p.tap('[data-isle=quick]');await p.waitForSelector('#hub.on');await S(()=>{__sg.S.tour=9;__sg.show('games')});
 // بالقائمة: المدينة وحدة، والقطار داخلها (إلا إذا هو تحدي اليوم).
 const daily=await S(()=>!!document.querySelector('.arcList [data-arc=park]')?.closest('.today'));assert.equal(await p.locator('.arcList [data-arc=fair]').count(),1);assert.equal(await p.locator('.arcList [data-arc=park]').count(),daily?1:0,'القطار مكرر');
 await p.locator('.arcList [data-arc=fair]').dispatchEvent('click');await p.waitForSelector('.frPic svg');assert.equal(await p.locator('.frStamps i').count(),9);assert.equal(await wide(),true);{const r=await p.locator('#arcGo').boundingBox();assert(r.y+r.height<=h,tag+' زر البداية يبين '+JSON.stringify(r))}await press('#arcGo');await when('g=>g.world');await p.waitForTimeout(500);
 // ولا شي يغطي الطفل، والعداد داخل الشاشة.
 {const b=await p.locator('.arcCanvas').boundingBox(),x=b.x+b.width/2,y=b.y+b.height*.6;for(const q of ['.frTix','.frCard']){const r=await p.locator(q).boundingBox();assert(r.x>=0&&r.x+r.width<=w&&r.y>=b.y-1,q);assert(!(r.x<x+30&&r.x+r.width>x-30&&r.y<y+40&&r.y+r.height>y-40),tag+' يغطي اللاعب '+q)}const [a,d]=[await p.locator('.frTix').boundingBox(),await p.locator('.frCard').boundingBox()];assert(d.x+d.width<=a.x+1||a.x+a.width<=d.x+1,'فوق بعض')}
 if(A){
  // يمشي بإصبعه من البوابة للشارع.
  {const b=await p.locator('.arcCanvas').boundingBox(),x=b.x+b.width*.4,y=b.y+b.height*.7;await p.mouse.move(x,y);await p.mouse.down();await p.mouse.move(x,y-60,{steps:3});await when('g=>g.p.z<22.5');await p.mouse.up();await p.waitForTimeout(150);assert(said.has('fr-hi'))}
  // البط: يضغط البطة اللي يأشر عليها الإصبع.
  await into('duck');await press('.frOut',50);await when('g=>!g.ride');assert.equal(stars((await save()).dm||0),0,'طلع قبل لا يلعب');await p.waitForTimeout(700);assert.equal(await G('g=>!!g.ride'),false,'رجع دخل بروحه');
  await into('duck');await point();await when('g=>g.ride.got>0');assert.equal(await p.locator('.frTip').isVisible(),false);await end('duck');assert(said.has('fr-duck'));
  await into('cans');await point();await when('g=>g.ride.got>=1');await end('cans');
  await into('wheel');await point();await when('g=>g.ride.got>0');{const y=await G('g=>g.world.wheel.at(g.ride.cab,g.clock()).y');assert(y<22)}await end('wheel');
  // الحلقة: يمد إيده لما توصله.
  await into('horse');await press('.frAct',80);await p.waitForTimeout(420);await hot();await when('g=>g.ride.got>=1');await end('horse');assert(!said.has('fr-card'));
  // السيارات: العصا تمشيها.
  await into('bump');assert.equal(await p.locator('.frAct').isVisible(),false);{const x=await G('g=>g.ride.me.x');await p.keyboard.down('ArrowRight');await when(`g=>Math.abs(g.ride.me.x-${x})>1.2`);await p.keyboard.up('ArrowRight')}const g0=await coins();await end('bump');
  // خمس ألعاب: هدية اليوم.
  await p.waitForFunction(()=>/🎁/.test(document.querySelector('.v3Say').textContent),null,{timeout:6000});assert(await coins()-g0>=30);assert(said.has('fr-card'));assert.equal(await p.locator('.frCard .on').count(),6);assert.equal((await save()).sm,1+2+4+64+128);
  // المحل: يشتري بالتذاكر، يلبسها، والغالي ما ينشرى.
  await S(()=>{__sg.S.tr.arc.fair.tk=20});await into('shop');assert.equal(await p.locator('.frShop [data-toy]').count(),12);assert.equal(await p.locator('.frShop .can').count(),6);const g1=await coins();await press('[data-toy="0"]');assert.deepEqual(await S(()=>{const {tk,toy,on}=__sg.S.tr.arc.fair;return[tk,toy,on]}),[14,1,1]);assert.equal(await coins(),g1,'المحل ما ياخذ ذهب');await p.waitForTimeout(350);await press('[data-toy="11"]');assert.equal((await save()).tk,14);await p.waitForTimeout(200);assert(said.has('fr-few'));await press('[data-toy="0"]');assert.equal((await save()).on,0);await press('[data-toy="0"]');assert.equal((await save()).on,1);assert.equal(await wide(),true);await press('.frBye');await when('g=>!g.shop');assert.equal(await p.locator('.frShop').isVisible(),false)
 }
 if(B){
  await S(()=>{const a=__sg.S.tr.arc;a.fair={...a.fair,sm:1+2+4+64+128}});
  // السفينة: يدفعها فوق.
  await into('ship');for(let i=1;i<3;i++){await hot();await when(`g=>g.ride.got===${i}`)}await end('ship');
  // البرج: الأحمر ينزله، وبعدها يرفع إيده.
  await into('drop');await G('g=>{g.ride.p=9}');await when('g=>g.ride.phase==="top"');await press('.frAct',80);await when('g=>g.ride.phase==="fall"');await hit();await when('g=>g.ride.got>0');assert.equal(await G('g=>g.ride.up'),true);await end('drop');
  // المطرقة: على الأخضر يرن الجرس.
  await into('bell');await p.waitForSelector('.frBar');await hot();await when('g=>g.ride.rings>0');await end('bell');
  // القطار: ثلاث كاميرات، وإيدينه ترتفع وتبين بكلها. وبعد التاسعة هدية كل الألعاب.
  await S(()=>{const a=__sg.S.tr.arc;a.park={w:2,my:['sabcab.......','d............','r............']}});await into('train');await G('g=>{g.ride.t=g.ride.stars0[0].at-.9}');await hot();await when('g=>g.ride.got>0');for(let i=0;i<3;i++){await press('.pkEye');await p.waitForTimeout(120)}
  const gems=await S(()=>__sg.S.gems??__sg.S.gem),g0=await coins();await end('train');await p.waitForFunction(()=>/💎/.test(document.querySelector('.v3Say').textContent),null,{timeout:6000});assert(await coins()-g0>=50);assert(said.has('fr-all'));assert.equal((await save()).sm,511);assert.equal((await save()).full,2);void gems;
  // عند المحطة: يبني قطاره، ويرجع للمدينة.
  await p.waitForSelector('.frFix:not([hidden])');await press('.frFix');await p.waitForSelector('.pkPlaces');assert.equal(await p.locator('.arcCanvas').count(),0);await p.locator('.pkCard [data-arc=fair]').scrollIntoViewIfNeeded();await press('.pkCard [data-arc=fair]');await p.waitForSelector('.frStamps');assert.equal(await p.locator('.frStamps .on').count(),9);await p.waitForTimeout(500);await press('#arcGo');await when('g=>g.world');assert.match(await G('g=>g.world.train.line.ring'),/^abcab\.+$/,'قطاره بالمدينة')
 }
 await S(()=>__sg.show('hub'));await p.waitForTimeout(200);assert.equal(await p.locator('.arcCanvas').count(),0);
 for(const k of A?['g-fair','fr-hi','fr-wheel','fr-horse','fr-bump','fr-cans','fr-shop']:['fr-ship','fr-drop','fr-train','fr-bell'])assert(said.has(k),k);
 assert.deepEqual(errors,[]);console.log(tag,part,'theme park: walking, rides, tickets, shop, gifts OK')
 }finally{await browser.close()}})().catch(e=>{console.error(tag,part,String(e.stack||e.message).slice(0,900));process.exit(1)});
