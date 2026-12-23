// مصنع السلايم والرئيسية الجديدة: لعب كامل باللمس، حفظ، وقياسات تلفون وآيباد. بدون أي اتصال بالخدمة المنشورة.
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),assert=require('assert');
const root=path.join(__dirname,'..','dist'),url='https://slime-giants.pages.dev/';
const mime={html:'text/html',mjs:'text/javascript',js:'text/javascript',mp3:'audio/mpeg',png:'image/png',txt:'text/plain',wasm:'application/wasm',webmanifest:'application/json'};
const sizes=[[320,568],[390,844],[820,1180],[1180,820],[844,390]].filter(s=>!process.argv[2]||process.argv[2]===s.join('x'));
(async()=>{
 const browser=await chromium.launch();
 await Promise.all(sizes.map(async([w,h])=>{
  const ctx=await browser.newContext({viewport:{width:w,height:h},hasTouch:true,isMobile:true,locale:'ar-KW'}),p=await ctx.newPage(),errors=[],clips=new Set;p.setDefaultTimeout(12000);
  p.on('pageerror',e=>errors.push(e.message));
  await p.route('**/*',r=>{const u=new URL(r.request().url());if(u.origin!==new URL(url).origin||u.pathname.startsWith('/api/'))return r.abort();const f=path.join(root,u.pathname==='/'?'index.html':u.pathname);if(u.pathname.includes('/say/'))clips.add(path.basename(f,'.mp3'));return fs.existsSync(f)?r.fulfill({contentType:mime[f.split('.').pop()]||'application/octet-stream',body:fs.readFileSync(f)}):r.fulfill({status:404,body:''})});
  const tag=`${w}x${h}`,S=f=>p.evaluate(f),tap=q=>p.locator(q).first().dispatchEvent('click');
  // كل زر ظاهر لازم يكون داخل الشاشة وكبير للإصبع.
  const fits=async(q,what)=>{for(const b of await p.locator(q).all()){const r=await b.boundingBox()||await b.boundingBox();/* الصفحة تجدد نفسها كل شوي */assert(r&&r.x>=-1&&r.x+r.width<=w+1&&r.y>=-1&&r.y+r.height<=h+1,`${tag} ${what} خارج الشاشة ${JSON.stringify(r)}`);assert(r.width>=43&&r.height>=43,`${tag} ${what} صغير ${JSON.stringify(r)}`)}};
  // نعد الأصوات اللي اشتغلت فعلاً ومو صامتة.
  await p.addInitScript(()=>{window.spoken=0;const start=AudioBufferSourceNode.prototype.start;AudioBufferSourceNode.prototype.start=function(...a){if(this.buffer?.duration>.6&&this.context.state==='running'&&this.buffer.getChannelData(0).some(n=>Math.abs(n)>.05))window.spoken++;return start.apply(this,a)}});
  await p.goto(url);await p.tap('[data-isle=quick]');await p.waitForSelector('#hub.on');
  // الرئيسية: زر لعب واحد وست صور، والمكرر راح.
  assert.equal(await p.locator('#tiles button').count(),6);assert.equal(await p.locator('#hub .newHero').count(),1);
  for(const q of ['#dock','.fastLane','#toLab','#fastStage'])assert.equal(await p.locator(q).count(),0,q);
  // مشتريات قديمة: خلطة ما خلصت، سلايم على الرف، مكونات عنده، ومادة من البيت.
  await S(()=>{const s=__sg.S,L=(t,n)=>({n,c:'#ff66aa',t,q:80,g:[],a:1,gl:0,w:0,seed:5});Object.assign(s,{coins:200,gems:5,done:7});s.sl=[L('clear','قديم')];s.shop.sh=[L('butter','عالرف')];s.inMix={s:L('jelly','ناقص'),gems:0};s.inv.g_glow=1;s.inv.gl_moon=2;s.pend={L:3}});
  // الصفحات القديمة كلها تفتح المصنع.
  for(const [old,room] of [['coll','book'],['shop','mix'],['craft','mix'],['myshop','mix']]){await S(`__sg.show('${old}')`);await p.waitForSelector(`#factory.on [data-room=${room}][aria-selected=true]`)}
  await S(()=>__sg.show('hub'));await tap('#tiles [data-go=factory]');await p.waitForSelector('.fJars.k');
  let st=await S(()=>({sl:__sg.S.sl.map(x=>x.n).sort(),sh:__sg.S.shop.sh.length,mix:!!__sg.S.inMix}));
  assert.deepEqual([st.sl,st.sh,st.mix],[['عالرف','قديم','ناقص'].sort(),0,false],'السلايمات القديمة ترجع كلها');
  assert(await p.locator('[data-kind=glow]:not(.lock)').count(),'النوع اللي اشترى مادته مفتوح');assert(await p.locator('[data-kind=pearl].lock').count());
  await fits('.fJar','نوع');await fits('.fNav button','غرفة');
  // شراء نوع: لا تاخذ شي، صح تخصم السعر.
  const coins=()=>S(()=>__sg.S.coins);const c0=await coins();
  await tap('[data-kind=stretchy]');await p.waitForSelector('.fAsk');await fits('.fAsk .two button','تأكيد');await tap('.fAsk [data-no]');assert.equal(await coins(),c0);
  await tap('[data-kind=stretchy]');await tap('.fAsk [data-yes]');assert.equal(await coins(),c0-20);assert(await p.locator('[data-kind=stretchy]:not(.lock)').count());
  // خلطة كاملة: فلفي، أزرق وأصفر، نجوم، ومادة البيت.
  await tap('[data-kind=fluffy]');await p.waitForSelector('.fJars.c');await fits('.fTray button','لون');
  await tap('[data-drop=b]');await tap('[data-drop=y]');await tap('[data-next]');await p.waitForSelector('.fJars.b');await fits('.fTray button','زينة');
  await tap('[data-bit=gl_star]');await tap('[data-house]');await tap('[data-next]');await p.waitForSelector('.fStir',{state:'attached'});
  const before=await S(()=>({n:__sg.S.sl.length,tot:__sg.S.tot,coins:__sg.S.coins,gems:__sg.S.gems}));
  const stir=async()=>{const b=await p.locator('.fStage canvas').boundingBox(),x=b.x+b.width/2,y=b.y+b.height*.4;await p.mouse.move(x+30,y);await p.mouse.down();for(let i=0;i<260&&!await p.locator('.fActs').count();i++)await p.mouse.move(x+Math.cos(i/2)*b.width*.2,y+Math.sin(i/2)*b.height*.14);await p.mouse.up();await p.waitForSelector('.fActs')};
  await stir();await fits('.fActs button','بعد الخلط');
  st=await S(()=>({s:__sg.S.sl[0],n:__sg.S.sl.length,tot:__sg.S.tot,coins:__sg.S.coins,gems:__sg.S.gems,pend:__sg.S.pend}));
  assert.equal(st.n,before.n+1);assert.equal(st.tot,before.tot+1);assert.equal(st.s.t,'fluffy');assert.equal(st.s.l,3,'مادة البيت مسجلة');assert.equal(st.pend,null);
  const rgb=[1,3,5].map(i=>parseInt(st.s.c.slice(i,i+2),16));assert(rgb[1]>rgb[0]&&rgb[1]>rgb[2],'أزرق وأصفر يصير أخضر: '+st.s.c);
  assert(st.coins>=before.coins+20&&st.gems>before.gems,'ذهب وجوهرة مادة البيت');
  // المط باللمس ما يعلّق.
  {const b=await p.locator('.fStage canvas').boundingBox();await p.mouse.move(b.x+b.width/2,b.y+b.height*.55);await p.mouse.down();await p.mouse.move(b.x+b.width*.8,b.y+b.height*.3,{steps:5});await p.mouse.up()}
  // البيع: السلايم يطلع من مجموعته والذهب يدخل.
  const sold=await S(()=>[__sg.S.sold||0,__sg.S.sl.length,__sg.S.coins]);await tap('[data-sell]');await p.waitForSelector('.fJars.k');
  st=await S(()=>[__sg.S.sold||0,__sg.S.sl.length,__sg.S.coins,__sg.S.fac.d.c]);assert.equal(st[0],sold[0]+1);assert.equal(st[1],sold[1]-1);assert(st[2]>=sold[2]+2&&st[2]<=sold[2]+15);assert.equal(st[3],1);
  // المكاين: تحط سلايم، تستنى، وتجمع.
  await tap('[data-room=mach]');await p.waitForSelector('.fLots');await tap('.fLot [data-lot="0"]');await p.waitForSelector('.fAsk [data-p]');await tap('.fAsk [data-p="0"]');
  await S(()=>{__sg.S.fac.m[0].at-=35*6e4});await tap('[data-room=book]');await tap('[data-room=mach]');const g=await coins();await tap('.fLotB [data-lot="0"]');assert.equal(await coins(),g+3,'٣٥ دقيقة = ٣ علب');
  await fits('.fLot:first-child button','مكينة');
  await tap('[data-room=book]');await p.waitForSelector('.fShelf');assert.equal(await p.locator('[data-try]').count(),12);assert.equal(await p.locator('[data-secret]').count(),8);
  assert.equal(await S(()=>document.documentElement.scrollWidth),w,'بدون سحب بالعرض');
  await S(()=>new Promise(r=>setTimeout(r,300)));
  assert(await S(()=>window.spoken)>=3,'الأصوات ما اشتغلت');
  // زر الصورة بالرئيسية ينطق اسمه بلمسة حقيقية، وكتم الصوت يسكته.
  await tap('.fBack');await p.waitForSelector('#hub.on');let said=await S(()=>window.spoken);await p.tap('#tiles [data-go=closet]');await p.waitForFunction(n=>window.spoken>n,said);assert(clips.has('look'));await tap('#lookBack');
  await p.waitForSelector('#hub.on');await tap('#sound');await p.waitForTimeout(150);said=await S(()=>window.spoken);await p.tap('#tiles [data-go=closet]');await p.waitForTimeout(500);assert.equal(await S(()=>window.spoken),said,'مكتوم');await tap('#lookBack');await tap('#sound');await tap('#tiles [data-go=factory]');await p.waitForSelector('.fNav');
  assert(clips.has('f-kind')&&clips.has('f-stir'),'الأصوات انطلبت: '+[...clips]);
  // هداياي: كل الجاهز بمكان واحد، والنقطة بالرئيسية تنقص.
  await tap('.fBack');await p.waitForSelector('#hub.on');const dot=+await p.locator('#giftDot').textContent();assert(dot>=2,'نقطة الهدايا');
  await tap('#tiles [data-tr=open-eggs]');await p.waitForSelector('.picks.ready');await tap('.picks.ready [data-tr=surprise]');for(let i=0;i<3;i++)await p.click('#giftTap',{force:true});await p.waitForSelector('.giftGot');await tap('#gov [data-close]');assert.equal(await p.locator('.picks.ready [data-tr=surprise]').count(),0);
  await tap('.picks.ready [data-tr=star]');await tap('#gov [data-close]');await tap('#worldBack');await p.waitForSelector('#hub.on');assert.equal(+await p.locator('#giftDot').textContent(),dot-2);
  // شكلي ← رفيقي ← رجوع ← رجوع يوصل للرئيسية.
  await tap('#tiles [data-go=closet]');await tap('[data-lookt=pets]');await p.waitForSelector('.petTop');assert.equal(await p.locator('.beasts>*').count(),24);await tap('#worldBack');await p.waitForSelector('#closet.on');await tap('#lookBack');await p.waitForSelector('#hub.on');
  await tap('#tiles [data-club=open]');await p.waitForSelector('.picks');assert.equal(await p.locator('.picks button').count(),6);
  // يرجع بعد التحديث وكل شي محفوظ.
  const keep=await S(()=>JSON.stringify([__sg.S.fac.u,__sg.S.fac.n,__sg.S.fac.m.length,__sg.S.sl.length]));await p.reload();await p.waitForFunction(()=>window.__sg?.S?.fac);assert.equal(await S(()=>JSON.stringify([__sg.S.fac.u,__sg.S.fac.n,__sg.S.fac.m.length,__sg.S.sl.length])),keep);
  assert.deepEqual(errors,[]);console.log(tag,'OK');await ctx.close()
 }));await browser.close()
})().catch(e=>{console.error(e);process.exit(1)});
