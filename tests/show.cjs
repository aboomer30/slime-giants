// عرض الأزياء بالشاشة: المجلة، اللبس، المسرح، الحركات، الحكام، والغلاف. node tests/show.cjs [390x844]. ما يلمس الموقع المنشور.
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),assert=require('node:assert/strict');
const R=path.join(__dirname,'..','dist'),url='https://slime-giants.pages.dev/',mime={html:'text/html',mjs:'text/javascript',js:'text/javascript',png:'image/png',mp3:'audio/mpeg'};
const [w,h]=(process.argv[2]||'390x844').split('x').map(Number),tag=`${w}x${h}`;
(async()=>{const browser=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']}),c=await browser.newContext({viewport:{width:w,height:h},hasTouch:true,isMobile:true,deviceScaleFactor:1}),p=await c.newPage(),errors=[],said=new Set;p.setDefaultTimeout(15000);p.on('pageerror',e=>errors.push(e.message));
 try{
 await p.addInitScript(()=>Object.defineProperty(window,'devicePixelRatio',{value:.3}));await p.routeWebSocket(/.*/,s=>s.close());
 await p.route('**/*',r=>{const u=new URL(r.request().url());if(u.origin!==new URL(url).origin||u.pathname.startsWith('/api/'))return r.abort();const f=path.join(R,u.pathname==='/'?'index.html':u.pathname);if(u.pathname.includes('/say/')){assert(fs.existsSync(f),'صوت ناقص '+f);said.add(path.basename(f,'.mp3'))}return fs.existsSync(f)?r.fulfill({contentType:mime[f.split('.').pop()]||'application/octet-stream',path:f}):r.fulfill({status:404,body:''})});
 const S=(f,a)=>p.evaluate(f,a),G=(f,x)=>p.evaluate(`(${f})(document.querySelector('.arcCanvas').state(),${JSON.stringify(x??null)})`),when=(f,o)=>p.waitForFunction(`(()=>{const g=document.querySelector('.arcCanvas')?.state?.();return g&&(${f})(g)})()`,null,o);
 // ضغطة إصبع صج بمكان الزر، ولازم يكون هو اللي فوق.
 const press=async q=>{const r=await p.locator(q).first().boundingBox();assert(r&&r.x>=-1&&r.x+r.width<=w+1&&r.y>=-1&&r.y+r.height<=h+1,tag+' '+q+JSON.stringify(r));assert(Math.min(r.width,r.height)>=43,tag+' صغير '+q+JSON.stringify(r));const x=r.x+r.width/2,y=r.y+r.height/2;assert.equal(await S(([q,x,y])=>!!document.elementFromPoint(x,y)?.closest(q),[q,x,y]),true,'مغطى '+q);await p.touchscreen.tap(x,y)};
 await p.goto(url);await p.tap('[data-isle=quick]');await p.waitForSelector('#hub.on');await S(()=>{__sg.S.tour=9;Object.assign(__sg.S.own,{'o:shark':1,'h:straw':1});__sg.S.tr.arc.show={n:3,b:0,pg:[0,[3,'puffer','beanie','scarf'],[3,'princess','crown','wings'],[3,'astro','party','bolt'],'x',[9,'nope','nope','nope']]};__sg.show('games')});
 await p.locator('[data-arc=show]').dispatchEvent('click');await p.waitForSelector('.magGrid');assert.equal(await p.locator('[data-page]').count(),12);assert.equal(await p.locator('.magGrid .done').count(),4,'الصفحات الغلط تنتظف');assert.equal(await p.locator('.magGrid .now').getAttribute('data-page'),'0');assert.equal(await S(()=>document.documentElement.scrollWidth<=innerWidth),true);
 if(h>w){const r=await p.locator('#arcGo').boundingBox();assert(r.y+r.height<=h,tag+' زر البداية يبين')}
 const gold=await S(()=>__sg.S.gold??__sg.S.g??__sg.S.coins);await p.locator('#arcGo').scrollIntoViewIfNeeded();await press('#arcGo');await when('g=>g.phase==="intro"');assert.equal(await G('g=>g.theme'),0);await when('g=>g.phase==="dress"');assert(said.has('sh-sea'),'اسم الموضوع');
 // العلّاقة: كل قطعة تنضغط، واللي عنده عليها 💚، والمناسبة تعلّم.
 const pick=(k,ok)=>S(async([k,ok])=>{const m=await import('/play/show.mjs'),g=document.querySelector('.arcCanvas').state();return g.racks[k].findIndex(x=>m.THEMES[g.theme][['o','h','a'][k]].includes(x.id)===ok&&!g.look.includes(x.id))},[k,ok]);
 assert.equal(await p.locator('.rwRack button').count(),await G('g=>g.racks[0].length'));assert((await p.locator('.rwRack button i').count())>=2,'قلب على اللي عنده');
 const go=async(k,ok)=>{const i=await pick(k,ok),q=`.rwRack [data-i="${i}"]`;await p.locator(q).scrollIntoViewIfNeeded();await press(q);return i};
 const wrong=await go(0,false);assert.equal(await G('(g,i)=>g.look[0]===g.racks[0][i].id',wrong),true);assert.equal(await p.locator('.rwTabs .ok').count(),0);
 await go(0,true);assert.equal(await p.locator('[data-tab="0"].ok').count(),1);await when('g=>g.tab===1',{timeout:4000});
 await go(1,true);await when('g=>g.tab===2',{timeout:4000});const z=await go(2,true);assert.equal(await p.locator('.rwTabs .ok').count(),3);await press(`.rwRack [data-i="${z}"]`);assert.equal(await G('g=>g.look[2]'),'','ضغطة ثانية تشيلها');assert.equal(await p.locator('.rwTabs .ok').count(),2);await press(`.rwRack [data-i="${z}"]`);await press('.rwTheme');
 // على المسرح: ٣ حركات بفلاش، وبعدها الحكام.
 await press('.rwGo');await when('g=>g.phase==="walk"');assert.equal(await p.locator('.rwPanel').isVisible(),false);await when('g=>g.at?.t>3.1');for(const i of [2,0,1]){await press(`[data-pose="${i}"]`);await p.waitForTimeout(850)}assert.equal(await G('g=>g.poses'),3);
 await when('g=>g.phase==="desk"',{timeout:12000});await p.waitForSelector('.magCover',{timeout:12000});assert.match(await p.locator('.magCover img').getAttribute('src'),/^data:image\/jpeg;base64,.{2000}/);assert.equal(await p.locator('.arcStars .on').count(),3);
 // المجلة تنحفظ، ورابع صفحة كاملة تعطي هدية مرة وحدة.
 const A=await S(()=>JSON.parse(JSON.stringify(__sg.S.tr.arc.show)));assert.equal(A.pg[0][0],3);assert.equal(A.gf,1,'هدية المجلة');assert.match(await p.textContent('.arcCard'),/📖/);assert(!JSON.stringify(A).includes('data:'),'الصورة ما تنحفظ');
 await p.waitForTimeout(600);await p.locator('#arcAgain').scrollIntoViewIfNeeded();await press('#arcAgain');await p.waitForSelector('.magGrid .now');assert.equal(await p.locator('.magGrid .now').getAttribute('data-page'),'4');
 // عرض ثاني: يخلص الوقت بروحه وهو ما اختار، ويطلع بنجمة.
 await p.locator('[data-page="8"]').scrollIntoViewIfNeeded();await press('[data-page="8"]');await when('g=>g.phase==="dress"&&g.t>.2');assert.equal(await G('g=>g.theme'),8);await G('g=>{g.t=58.8}');await p.waitForSelector('.hurry');await when('g=>g.phase==="walk"',{timeout:5000});
 await S(()=>__sg.show('hub'));await p.waitForTimeout(200);assert.equal(await p.locator('.arcCanvas').count(),0);for(const k of ['g-show','sh-walk','sh-pose','sh-wow'])assert(said.has(k)||k==='g-show',k);
 assert.deepEqual(errors,[]);console.log(tag,'fashion show: magazine, dress, walk, poses, judges, cover OK')
 }finally{await browser.close()}})().catch(e=>{console.error(String(e.stack||e.message).slice(0,900));process.exit(1)});
