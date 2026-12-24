// أكبر سلايم: اختيار البوكس، الدفع مرة وحدة، العصر والخلط، والخروج بالنص والرجوع. بدون أي اتصال بالخدمة المنشورة.
// node tests/big.cjs [390x844]
const {big}=require('./mix.helper.cjs'),{chromium}=require('playwright'),fs=require('fs'),path=require('path'),assert=require('assert');
const root=path.join(__dirname,'..','dist'),url='https://slime-giants.pages.dev/';
const mime={html:'text/html',mjs:'text/javascript',js:'text/javascript',mp3:'audio/mpeg',png:'image/png',txt:'text/plain',wasm:'application/wasm',webmanifest:'application/json'};
const sizes=[[320,568,'b10','white'],[390,844,'b20','lava'],[820,1180,'b100','rainbow'],[1180,820,'b50','white'],[844,390,'b30','jelly']].filter(s=>!process.argv[2]||process.argv[2]===s.slice(0,2).join('x'));
(async()=>{
 const browser=await chromium.launch();
 await Promise.all(sizes.map(async([w,h,box,glue])=>{
  const ctx=await browser.newContext({viewport:{width:w,height:h},hasTouch:true,isMobile:true,locale:'ar-KW'}),p=await ctx.newPage(),errors=[],clips=new Set,n=+box.slice(1),tag=`${w}x${h}`;p.setDefaultTimeout(12000);
  p.on('pageerror',e=>errors.push(e.message));
  await p.route('**/*',r=>{const u=new URL(r.request().url());if(u.origin!==new URL(url).origin||u.pathname.startsWith('/api/'))return r.abort();const f=path.join(root,u.pathname==='/'?'index.html':u.pathname);if(u.pathname.includes('/say/')){clips.add(path.basename(f,'.mp3'));assert(fs.existsSync(f),'صوت ناقص '+f)}return fs.existsSync(f)?r.fulfill({contentType:mime[f.split('.').pop()]||'application/octet-stream',body:fs.readFileSync(f)}):r.fulfill({status:404,body:''})});
  const S=(f,a)=>p.evaluate(f,a),tap=q=>p.locator(q).first().dispatchEvent('click');
  const fits=async(q,what)=>{for(const b of await p.locator(q).all()){const r=await b.boundingBox();assert(r&&r.x>=-1&&r.x+r.width<=w+1&&r.y>=-1&&r.y+r.height<=h+1,`${tag} ${what} خارج الشاشة ${JSON.stringify(r)}`);assert(r.width>=43&&r.height>=43,`${tag} ${what} صغير ${JSON.stringify(r)}`)}};
  await p.goto(url);await p.tap('[data-isle=quick]');await p.waitForSelector('#hub.on');
  await S(()=>{Object.assign(__sg.S,{coins:20,gems:5,done:7});__sg.show('factory')});await p.waitForSelector('[data-room=big]');await S(()=>{__sg.S.fac.w=20;__sg.S.fac.o.push('g:lava','g:rainbow')});
  await fits('.fNav button','تبويب');await tap('[data-room=big]');assert.equal(await p.locator('[data-box]').count(),5);
  // ما عنده ذهب: يطلع زر التعبئة بدل الشراء، وما ينخصم شي.
  await tap(`[data-box=${box}]`);await p.waitForSelector('.fAsk [data-tr=open-pay]');assert.equal(await p.locator('.fAsk [data-yes]').count(),0);await fits('.fAsk .two button','نافذة الأغراض');await tap('.fAsk [data-no]');assert.equal(await S(()=>__sg.S.coins),20);
  // البوكس والمعلقة مرة، والأغراض كل خلطة.
  await S(()=>{__sg.S.coins=2000});await tap(`[data-box=${box}]`);if(glue!=='white')await tap(`[data-glue=${glue}]`);const sum=n*10+n*3+40;assert.equal(+await p.locator('.fAsk .price').textContent(),sum);await fits('.fAsk .two button','نافذة الأغراض');await tap('.fAsk [data-yes]');assert.equal(await S(()=>__sg.S.coins),2000-sum);
  assert.deepEqual(await S(()=>[__sg.S.fac.big.b,__sg.S.fac.big.u,__sg.S.fac.big.s,__sg.S.fac.sp,__sg.S.fac.o2]),[box,glue,'glue','wood',['x:'+box,'s:wood']]);
  await p.waitForSelector('[data-press]');await fits('[data-press]','زر العصر');
  // لمسة وحدة = عصرة وحدة، ولمس العلبة نفسها يعصر بعد.
  {const b=await p.locator('[data-press]').boundingBox();await p.touchscreen.tap(b.x+b.width/2,b.y+b.height/2);await p.waitForTimeout(900);assert.equal(await S(()=>__sg.S.fac.big.p),.05,tag);const c=await p.locator('.bMix canvas').boundingBox();await p.touchscreen.tap(c.x+c.width/2,c.y+c.height*.3);await p.waitForTimeout(900);assert.equal(await S(()=>__sg.S.fac.big.p),.1);assert((await p.locator('.bGauge span').textContent()).startsWith(n/10+'/'))}
  await big(p,{until:'foam'});await p.waitForSelector('[data-press].foam');
  // يطلع من المصنع ويسكر اللعبة بالنص: يرجع لنفس الخطوة وما يدفع مرة ثانية.
  const mid=await S(()=>[__sg.S.coins,__sg.S.fac.big.d,__sg.S.fac.big.g.length]);assert.deepEqual(mid,[2000-sum,'rb',1]);await p.waitForTimeout(700);await p.reload();await p.waitForSelector('#entry.on,#hub.on,[data-isle=quick]');if(!await p.locator('#hub.on').count())await p.tap('[data-isle=quick]');await p.waitForSelector('#hub.on');
  // هدية «شخصية جديدة» تطلع بعد الرجوع: يسكرها ويكمل.
  if(await p.locator('#gov.on [data-close]').count())await tap('#gov.on [data-close]');
  await S(()=>__sg.show('factory'));await tap('[data-room=big]');await p.waitForSelector('[data-press].foam');assert.deepEqual(await S(()=>[__sg.S.coins,__sg.S.fac.big.d,__sg.S.fac.big.g.length]),mid);
  const before=await S(()=>[__sg.S.sl.length,__sg.S.gems]);await big(p);await p.waitForSelector('.fTabs');
  const s=await S(()=>__sg.S.sl[0]);assert.equal(s.big,n);assert(s.n.startsWith('سلايم '));assert.equal(s.gk||({fluffy:'white',jelly:'jelly'})[s.t],glue);assert.equal(await S(()=>__sg.S.fac.big),null);assert.equal(await S(()=>__sg.S.sl.length),before[0]+1);
  const gem={10:1,20:2,30:3,50:5,100:10}[n];assert(await S(()=>__sg.S.gems)>=before[1]+gem);assert.equal(await p.locator('.fLine').isVisible(),false);await fits('.fTabs button','تلبيس');
  await tap('.fTabs [data-next]');await p.waitForSelector('.fActs');await fits('.fActs button','بعد السحب');assert.equal(await p.locator('[data-sell],[data-tomach]').count(),0,'الكبير ما ينباع لزبون صغير ولا يدخل المكينة');
  {const b=await p.locator('.fStage canvas').boundingBox();await p.mouse.move(b.x+b.width/2,b.y+b.height*.6);await p.mouse.down();await p.mouse.move(b.x+b.width*.8,b.y+b.height*.3,{steps:5});await p.mouse.up()}
  // الألبوم: قسم لوحده، ويفتح يلعب فيه، وما ينمسح إذا امتلأ الألبوم.
  await tap('[data-room=book]');await p.waitForSelector('[data-huge="0"]');assert.equal((await p.locator('.bTag').first().textContent()).trim(),'×'+n);await tap('[data-huge="0"]');await p.waitForSelector('.fActs');
  await S(()=>{const s=__sg.S.sl[0];__sg.S.sl=[...Array.from({length:299},(_,i)=>({n:'x',c:'#ff66aa',t:'jelly',q:80,g:[],a:1,gl:0,w:0,seed:i})),s]});
  // المرة الثانية بنفس البوكس: الأغراض بس.
  await tap('[data-room=big]');await tap(`[data-box=${box}]`);assert.equal(+await p.locator('.fAsk .price').textContent(),n*10);await tap('.fAsk [data-no]');
  await tap('[data-room=shop]');await tap('[data-aisle=s]');await S(()=>{__sg.S.coins=500});await tap('[data-item="s:gold"]');await tap('.fAsk [data-yes]');assert.equal(await S(()=>__sg.S.fac.sp),'gold');await tap('[data-item="s:wood"]');assert.equal(await S(()=>__sg.S.fac.sp),'wood');
  await tap('[data-room=mix]');if(await p.locator('[data-again]').count())await tap('[data-again]');await require('./mix.helper.cjs').mix(p,{kind:'jelly',drops:'r'});assert.deepEqual(await S(()=>[__sg.S.sl.length,__sg.S.sl.filter(s=>s.big).length]),[300,1],'الألبوم المليان يشيل القديم العادي بس');
  assert.equal(await S(()=>document.documentElement.scrollWidth),w,'بدون سحب بالعرض');for(const k of ['b-box','b-kit','b-foam','b-stir','b-act','b-pull','b-wow'])assert(clips.has(k),tag+' صوت '+k);
  assert.deepEqual(errors,[]);await ctx.close();console.log('OK',tag,box,glue)
 }));await browser.close()
})().catch(e=>{console.error(e);process.exit(1)});
