// جهاز مسكّر الرسم المجسم (مثل نمط المنع بالآيفون): الطفل يسمع ويشوف صورة، ويطلع للعبة تشتغل عنده. node tests/no3d.cjs [390x844]. ما يلمس الموقع المنشور.
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),assert=require('node:assert/strict');
const R=path.join(__dirname,'..','dist'),url='https://slime-giants.pages.dev/',SHOT=process.env.SHOT,mime={html:'text/html',mjs:'text/javascript',js:'text/javascript',png:'image/png',mp3:'audio/mpeg'};
const sizes=(process.argv[2]?[process.argv[2]]:['320x568','390x844','820x1180','1180x820','844x390']).map(s=>s.split('x').map(Number));
const PHONE='Mozilla/5.0 (iPhone; CPU iPhone OS 18_6 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.0 Mobile/15E148 Safari/604.1',ROBOT='Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Mobile Safari/537.36';
(async()=>{const browser=await chromium.launch();await Promise.all(sizes.map(async([w,h])=>{
 const tag=`${w}x${h}`,c=await browser.newContext({viewport:{width:w,height:h},hasTouch:true,isMobile:true,locale:'ar-KW',userAgent:w===844?ROBOT:PHONE}),p=await c.newPage(),errors=[],said=[];p.setDefaultTimeout(15000);p.on('pageerror',e=>errors.push(e.message));
 await p.addInitScript(()=>{Object.defineProperty(navigator,'standalone',{value:true});/* من أيقونة الشاشة */const g=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(k,...a){return/webgl/.test(k)?null:g.call(this,k,...a)}});
 await p.routeWebSocket(/.*/,s=>s.close());
 await p.route('**/*',r=>{const u=new URL(r.request().url());if(u.origin!==new URL(url).origin||u.pathname.startsWith('/api/'))return r.abort();const f=path.join(R,u.pathname==='/'?'index.html':u.pathname);if(u.pathname.includes('/say/')){assert(fs.existsSync(f),'صوت ناقص '+f);said.push(path.basename(f,'.mp3'))}return fs.existsSync(f)?r.fulfill({contentType:mime[f.split('.').pop()]||'application/octet-stream',path:f}):r.abort()});
 const click=q=>p.locator(q).first().dispatchEvent('click'),shot=n=>SHOT?p.screenshot({path:`${SHOT}/no3d-${n}-${w}.png`}):0,games=async()=>{await p.evaluate(()=>__sg.show('games'));await p.waitForSelector('.arcList')};
 const card=async(n,go)=>{
  await p.waitForSelector('.no3d svg');await p.waitForTimeout(200);await shot(n);assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false,tag+' عريضة');
  const b=await p.locator('.no3dGo').boundingBox();assert(b&&b.x>=0&&b.x+b.width<=w&&b.y>=0&&b.y+b.height<=h&&b.height>=44,`${tag} ${n} الزر برا الشاشة ${JSON.stringify(b)}`);
  // الشرح مطوي للطفل، وينفتح لولي الأمر وينقرا كله.
  assert.equal(await p.locator('.no3d details p').first().isVisible(),false);await p.locator('.no3d summary').tap();await p.waitForTimeout(150);const last=p.locator('.no3d details p').last();await last.scrollIntoViewIfNeeded();const q=await last.boundingBox();assert(q.y>=0&&q.y+q.height<=h+1,tag+' الشرح مقصوص');assert.equal((await p.textContent('.no3d details')).includes('نمط المنع'),w!==844);await shot(n+'-open');
  await p.locator('.no3dGo').scrollIntoViewIfNeeded();await p.locator('.no3dGo').tap();await p.waitForSelector(go);assert.equal(await p.locator('.no3d,.ob').count(),0,tag+' بقت الشاشة القديمة')};
 await p.goto(url);await p.tap('[data-isle=quick]');await p.waitForSelector('#hub.on');
 // القفز، وبعدها اللعبة البديلة تشتغل صج.
 await games();await click('[data-arc=obby]');await card('obby','#arcade.on #arcGo');assert.equal(await p.textContent('#arcade h2'),'نطّة السلايم');await p.tap('#arcGo');await p.waitForSelector('.arcCanvas');
 // القفز من زر الربع: كان يعلق.
 await games();await p.evaluate(()=>document.querySelector('[data-pals=obby],[data-party=obby]').click());await p.waitForTimeout(600);if(await p.locator('.no3d').count()){await p.locator('.no3d [data-other=""]').tap();await p.waitForSelector('.arcList');assert.equal(await p.locator('.ob').count(),0)}else throw Error(tag+' زر الربع ما وصل للرسالة');
 // المدينة.
 await p.evaluate(()=>__sg.show('hub'));await click('#tiles [data-city]');await card('city','#arcade.on #arcGo');
 // الحلبة والكراج.
 await games();await click('[data-arc=track]');await p.waitForSelector('#arcGo');await click('#carShop');await p.waitForSelector('.v3Shop .no3d');assert.equal(await p.locator('.no3dGo').count(),0);await shot('garage');await p.evaluate(()=>document.querySelector('#carGo').click());await card('track','#arcade.on #arcGo');assert.equal(await p.textContent('#arcade h2'),'سيارة التوصيل');
 // بغرفة الربع ما نطلّعه منها.
 await p.evaluate(()=>{const r=document.createElement('div');r.className='ptBox';r.innerHTML='<i></i>';document.body.append(r);r.firstChild.dispatchEvent(new CustomEvent('no3d',{bubbles:true}))});assert.equal(await p.locator('.ptBox .no3d svg').count(),1);assert.equal(await p.locator('.ptBox .no3d button').count(),0);
 assert.deepEqual(errors,[]);assert(said.includes('no3d'),'بدون صوت');console.log(tag,'no 3D: picture, voice, another game, parent note, pals, city, track, garage OK');await c.close()}));await browser.close()})().catch(e=>{console.error(e.message.slice(0,500));process.exit(1)});
