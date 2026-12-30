// مصنع السلايم والرئيسية الجديدة: لعب كامل باللمس، حفظ، وقياسات تلفون وآيباد. بدون أي اتصال بالخدمة المنشورة.
const {stir}=require('./mix.helper.cjs'),{chromium}=require('playwright'),fs=require('fs'),path=require('path'),assert=require('assert');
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
  await p.addInitScript(()=>{window.spoken=0;const dec=BaseAudioContext.prototype.decodeAudioData,voice=new WeakSet();BaseAudioContext.prototype.decodeAudioData=async function(...a){const b=await dec.apply(this,a);voice.add(b);return b};const start=AudioBufferSourceNode.prototype.start;AudioBufferSourceNode.prototype.start=function(...a){if(this.buffer&&voice.has(this.buffer)&&this.context.state==='running'&&this.buffer.getChannelData(0).some(n=>Math.abs(n)>.05))window.spoken++;return start.apply(this,a)}});
  await p.goto(url);await p.tap('[data-isle=quick]');await p.waitForSelector('#hub.on');
  // الرئيسية: زر لعب واحد وست صور، والمكرر راح.
  assert.equal(await p.locator('#tiles button').count(),6);assert.equal(await p.locator('#hub .newHero').count(),1);
  for(const q of ['#dock','.fastLane','#toLab','#fastStage'])assert.equal(await p.locator(q).count(),0,q);
  // مشتريات قديمة: خلطة ما خلصت، سلايم على الرف، مكونات عنده، ومادة من البيت.
  await S(()=>{const s=__sg.S,L=(t,n)=>({n,c:'#ff66aa',t,q:80,g:[],a:1,gl:0,w:0,seed:5});Object.assign(s,{coins:200,gems:5,done:7});s.sl=[L('clear','قديم')];s.shop.sh=[L('butter','عالرف')];s.inMix={s:L('jelly','ناقص'),gems:0};s.inv.g_glow=1;s.inv.gl_moon=2;s.pend={L:3}});
  // الصفحات القديمة كلها تفتح المصنع.
  for(const [old,room] of [['coll','book'],['shop','shop'],['craft','mix'],['myshop','mix']]){await S(`__sg.show('${old}')`);await p.waitForSelector(`#factory.on [data-room=${room}][aria-selected=true]`)}
  await S(()=>__sg.show('hub'));await p.locator('#payRow').scrollIntoViewIfNeeded();await fits('#payRow button:not([hidden])','المتجر بالرئيسية');await tap('#payRow [data-go=shop]');await p.waitForSelector('[data-aisle]');await tap('.fBack');await p.waitForSelector('#hub.on');await tap('#tiles [data-go=factory]');await p.waitForSelector('[data-pick="g:white"]');
  let st=await S(()=>({sl:__sg.S.sl.map(x=>x.n).sort(),sh:__sg.S.shop.sh.length,mix:!!__sg.S.inMix}));
  assert.deepEqual([st.sl,st.sh,st.mix],[['عالرف','قديم','ناقص'].sort(),0,false],'السلايمات القديمة ترجع كلها');
  assert(await p.locator('[data-pick="g:glow"]:not(.lock)').count(),'الغراء اللي اشترى مادته مفتوح');assert(await p.locator('[data-pick="g:pearl"].lock').count());
  await fits('.fJar','غراء');await fits('.fNav button','غرفة');
  // شراء نوع: لا تاخذ شي، صح تخصم السعر.
  const coins=()=>S(()=>__sg.S.coins);const c0=await coins();
  await tap('[data-pick="g:pearl"]');await p.waitForSelector('.fAsk');await fits('.fAsk .two button','تأكيد');await tap('.fAsk [data-no]');assert.equal(await coins(),c0);
  await tap('[data-pick="g:pearl"]');await tap('.fAsk [data-yes]');assert.equal(await coins(),c0-45);assert(await p.locator('[data-pick="g:pearl"]:not(.lock)').count());
  // المتجر: كل قسم يفتح وأغراضه كبيرة للإصبع، والجواهر تخصم جواهر، واللي ما يكفيه يطلع له زر تعبئة.
  await tap('[data-room=shop]');await p.waitForSelector('[data-aisle]');const gems=()=>S(()=>__sg.S.gems);let seen=0;
  // بموسم المخيم تزيد أغراضه.
  const camp=await p.locator('[data-aisle=camp]').count()?{h:3,c:1,p:1}:{};for(const [k,base] of [['x',5],['s',5],['g',11],['a',9],['k',5],['i',18],['m',19],['e',13],['h',15],['b',0],['w',6],['r',6],['lux',8],['c',8],['p',8]]){await tap(`[data-aisle=${k}]`);await p.waitForSelector(`[data-item^="${k==='lux'?'c':k}:"]`);const n=base&&base+(camp[k]||0),c=await p.locator('[data-item]').count();assert(n?c===n:c>=8,`${tag} ${k} ${c}`);seen+=c;for(const b of (await p.locator('[data-item]').all()).slice(0,3)){const r=await b.boundingBox();assert(r&&r.x>=-1&&r.x+r.width<=w+1&&r.width>=80&&r.height>=80,`${tag} غرض ${k} ${JSON.stringify(r)}`)}}
  await S(()=>{__sg.S.gems=9;__sg.S.coins=500});await tap('[data-aisle=m]');await tap('[data-item="m:gem"]');await tap('.fAsk [data-yes]');assert.deepEqual([await gems(),await coins()],[1,500]);
  await tap('[data-item="m:cat"]');await tap('.fAsk [data-yes]');assert.equal(await coins(),410);await tap('[data-item="m:cat"]');await p.waitForSelector('.fTabs');assert.equal(await coins(),410,'اللي عنده ما ينشرى مرتين، ويوديه يلبسه سلايمه');await tap('[data-room=shop]');await p.waitForSelector('[data-aisle=m][aria-selected=true]');
  await tap('[data-item="m:dragon"]');await p.waitForSelector('.fAsk [data-tr=open-pay]');assert.equal(await p.locator('.fAsk [data-yes]').count(),0);await tap('.fAsk [data-no]');assert.deepEqual([await gems(),await coins()],[1,410]);
  await tap('[data-aisle=w]');await tap('[data-item="w:cat"]');await tap('.fAsk [data-yes]');assert.equal(await S(()=>__sg.S.fac.bw),'cat');await tap('[data-item="w:pink"]');assert.equal(await S(()=>__sg.S.fac.bw),'pink');assert.equal(await coins(),260);
  // يرجع للي كان يلبسه، ويبدأ خلطة جديدة.
  await tap('[data-room=mix]');await p.waitForSelector('.fTabs');await tap('.fTabs [data-next]');await tap('[data-again]');await p.waitForSelector('[data-pick="g:white"]');
  // خلطة كاملة: غراء أبيض، رغوة، أزرق وأصفر، نجوم، مادة البيت، ومنشط.
  await tap('[data-pick="g:white"]');await p.waitForSelector('[data-pick="a:foam"]');await fits('.fTray button','إضافة');await tap('[data-pick="a:foam"]');await p.waitForSelector('.fJars.c');await fits('.fTray button','لون');
  await tap('[data-drop=b]');await tap('[data-drop=y]');await tap('[data-next]');await p.waitForSelector('[data-pick^="b:"]');await fits('.fTray button','زينة');
  await tap('[data-pick="b:gl_star"]');await tap('[data-house]');await tap('[data-next]');await p.waitForSelector('[data-pick="k:norm"]');await fits('.fTray button','منشط');await tap('[data-pick="k:norm"]');
  const before=await S(()=>({n:__sg.S.sl.length,tot:__sg.S.tot,coins:__sg.S.coins,gems:__sg.S.gems}));
  await stir(p);
  // السلايم محفوظ من أول ما يخلص الخلط، والشكل والوجه والتاج ينحفظون عليه وهو يلبسه.
  assert.equal(await S(()=>__sg.S.sl.length),before.n+1);await fits('.fTabs button','تلبيس');await tap('[data-pick="m:cat"]');await tap('[data-dress=e]');await tap('[data-pick="e:joy"]');
  assert.deepEqual(await S(()=>[__sg.S.sl[0].m,__sg.S.sl[0].e,__sg.S.sl.length]),['cat','joy',before.n+1]);await fits('.fTray .fJar:nth-child(-n+3)','وجه');
  // السلايم كله داخل مكانه حتى بأطول شكل.
  assert(await S(()=>{const c=document.querySelector('.fStage canvas'),d=c.getContext('2d').getImageData(0,0,c.width,2).data;let n=0;for(let i=3;i<d.length;i+=4)if(d[i]>250)n++;return n<c.width}),'راس السلايم مقصوص');
  await tap('.fTabs [data-next]');await p.waitForSelector('.fActs');await fits('.fActs button','بعد الخلط');
  st=await S(()=>({s:__sg.S.sl[0],n:__sg.S.sl.length,tot:__sg.S.tot,coins:__sg.S.coins,gems:__sg.S.gems,pend:__sg.S.pend}));
  assert.equal(st.n,before.n+1);assert.equal(st.tot,before.tot+1);assert.equal(st.s.t,'fluffy');assert.equal(st.s.l,3,'مادة البيت مسجلة');assert.equal(st.pend,null);
  const rgb=[1,3,5].map(i=>parseInt(st.s.c.slice(i,i+2),16));assert(rgb[1]>rgb[0]&&rgb[1]>rgb[2],'أزرق وأصفر يصير أخضر: '+st.s.c);
  assert(st.coins>=before.coins+20&&st.gems>before.gems,'ذهب وجوهرة مادة البيت');
  // المط باللمس ما يعلّق.
  {const b=await p.locator('.fStage canvas').boundingBox();await p.mouse.move(b.x+b.width/2,b.y+b.height*.55);await p.mouse.down();await p.mouse.move(b.x+b.width*.8,b.y+b.height*.3,{steps:5});await p.mouse.up()}
  // البيع: السلايم يطلع من مجموعته والذهب يدخل.
  const sold=await S(()=>[__sg.S.sold||0,__sg.S.sl.length,__sg.S.coins]);await tap('[data-sell]');await p.waitForSelector('[data-pick="g:white"]');
  st=await S(()=>[__sg.S.sold||0,__sg.S.sl.length,__sg.S.coins,__sg.S.fac.d.c]);assert.equal(st[0],sold[0]+1);assert.equal(st[1],sold[1]-1);assert(st[2]>=sold[2]+2&&st[2]<=sold[2]+15);assert.equal(st[3],1);
  // المكاين: تحط سلايم، تستنى، وتجمع.
  await tap('[data-room=mine]');await tap('[data-mroom=mach]');await p.waitForSelector('.fLots');await tap('.fLot [data-lot="0"]');await p.waitForSelector('.fAsk [data-p]');await tap('.fAsk [data-p="0"]');
  await S(()=>{__sg.S.fac.m[0].at-=35*6e4});await tap('[data-room=book]');await tap('[data-room=mine]');await tap('[data-mroom=mach]');const g=await coins();await tap('.fLotB [data-lot="0"]');assert.equal(await coins(),g+3,'٣٥ دقيقة = ٣ علب');
  await fits('.fLot:first-child button','مكينة');
  await tap('[data-room=book]');await p.waitForSelector('.fShelf');assert.equal(await p.locator('[data-try]').count(),12);assert.equal(await p.locator('[data-secret]').count(),8);
  assert.equal(await S(()=>document.documentElement.scrollWidth),w,'بدون سحب بالعرض');
  await S(()=>new Promise(r=>setTimeout(r,300)));
  assert(await S(()=>window.spoken)>=3,'الأصوات ما اشتغلت');
  // زر الصورة بالرئيسية ينطق اسمه بلمسة حقيقية، وكتم الصوت يسكته.
  // الألبوم ← المكاين ← محلي ← الخلط ← المتجر ← الرئيسية: خطوة خطوة.
  for(const k of ['mach','mine','mix','shop']){await tap('.fBack');await p.waitForFunction(k=>__sg.fac?.test.room===k,k)}
  await tap('.fBack');await p.waitForSelector('#hub.on');let said=await S(()=>window.spoken);await p.tap('#tiles [data-go=closet]');await p.waitForFunction(n=>window.spoken>n,said);assert(clips.has('look'));await tap('#lookBack');
  await p.waitForSelector('#hub.on');await tap('#sound');await p.waitForTimeout(150);said=await S(()=>window.spoken);await p.tap('#tiles [data-go=closet]');await p.waitForTimeout(500);assert.equal(await S(()=>window.spoken),said,'مكتوم');await tap('#lookBack');await tap('#sound');await tap('#tiles [data-go=factory]');await p.waitForSelector('.fNav');
  assert(['f-glue','f-stir','f-dress','m-foam','f-shop'].every(k=>clips.has(k))&&!clips.has('.mp3')&&!clips.has(''),'الأصوات انطلبت: '+[...clips]);
  // هداياي: كل الجاهز بمكان واحد، والنقطة بالرئيسية تنقص.
  await tap('.fBack');await p.waitForSelector('#hub.on');const dot=+await p.locator('#giftDot').textContent();assert(dot>=2,'نقطة الهدايا');
  await tap('#tiles [data-tr=open-eggs]');await p.waitForSelector('.picks.ready');await tap('.picks.ready [data-tr=surprise]');for(let i=0;i<3;i++)await p.click('#giftTap',{force:true});await p.waitForSelector('.giftGot');await tap('#gov [data-close]');assert.equal(await p.locator('.picks.ready [data-tr=surprise]').count(),0);
  await tap('.picks.ready [data-tr=star]');await tap('#gov [data-close]');await tap('#worldBack');await p.waitForSelector('#hub.on');assert.equal(+await p.locator('#giftDot').textContent(),dot-2);
  // شكلي ← رفيقي ← رجوع ← رجوع يوصل للرئيسية.
  await tap('#tiles [data-go=closet]');await tap('[data-lookt=pets]');await p.waitForSelector('.petTop');assert.equal(await p.locator('.beasts>*').count(),24);await tap('#worldBack');await p.waitForSelector('#closet.on');await tap('#lookBack');await p.waitForSelector('#hub.on');
  await tap('#tiles [data-club=open]');await p.waitForSelector('.picks');assert.equal(await p.locator('.picks button').count(),6);
  // يرجع بعد التحديث وكل شي محفوظ.
  const keep=await S(()=>JSON.stringify([__sg.S.fac.u,__sg.S.fac.o,__sg.S.fac.bw,__sg.S.fac.n,__sg.S.fac.m.length,__sg.S.sl.length]));await p.reload();await p.waitForFunction(()=>window.__sg?.S?.fac);assert.equal(await S(()=>JSON.stringify([__sg.S.fac.u,__sg.S.fac.o,__sg.S.fac.bw,__sg.S.fac.n,__sg.S.fac.m.length,__sg.S.sl.length])),keep);
  assert.deepEqual(errors,[]);console.log(tag,'OK');await ctx.close()
 }));await browser.close()
})().catch(e=>{console.error(e);process.exit(1)});
