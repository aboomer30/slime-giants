// طلبية الحفلة من أولها لآخرها: ٣ سلايمات بالخلط، ورق، شريطة، يعطيه، ويفتح هديته. وبعدها ترجع باجر. بدون أي اتصال بالخدمة المنشورة.
// node tests/feast.cjs [390x844]   SHOT=مجلد للصور
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),assert=require('assert');
const root=path.join(__dirname,'..','dist'),url='https://slime-giants.pages.dev/',SHOT=process.env.SHOT;
const mime={html:'text/html',mjs:'text/javascript',js:'text/javascript',mp3:'audio/mpeg',png:'image/png',txt:'text/plain'};
const sizes=[[320,568],[390,844],[820,1180],[844,390],[1180,820]].filter(s=>!process.argv[2]||process.argv[2]===s.join('x'));
(async()=>{
 const browser=await chromium.launch();
 await Promise.all(sizes.map(async([w,h])=>{
  const ctx=await browser.newContext({viewport:{width:w,height:h},hasTouch:true,isMobile:true,locale:'ar-KW'}),p=await ctx.newPage(),errors=[],clips=new Set,tag=`${w}x${h}`;p.setDefaultTimeout(12000);p.on('pageerror',e=>errors.push(e.message+' '+(e.stack||'').split('\n')[1]));
  await p.route('**/*',r=>{const u=new URL(r.request().url());if(u.origin!==new URL(url).origin||u.pathname.startsWith('/api/'))return r.abort();const f=path.join(root,u.pathname==='/'?'index.html':u.pathname);if(u.pathname.includes('/say/')){clips.add(path.basename(f,'.mp3'));assert(fs.existsSync(f),'صوت ناقص '+f)}return fs.existsSync(f)?r.fulfill({contentType:mime[f.split('.').pop()]||'application/octet-stream',body:fs.readFileSync(f)}):r.fulfill({status:404,body:''})});
  const S=(f,a)=>p.evaluate(f,a),tap=q=>p.locator(q).first().dispatchEvent('click'),wait=t=>p.waitForTimeout(t),shot=n=>SHOT&&p.screenshot({path:`${SHOT}/feast-${n}-${w}.png`}),ph=()=>S(()=>document.querySelector('.fMix')?.dataset.ph);
  const touch=async q=>{let b=null;for(let i=0;i<20&&!(b=await p.locator(q).first().boundingBox());i++)await wait(50);await p.touchscreen.tap(b.x+b.width/2,b.y+b.height/2)};
  const fits=async(q,what)=>{assert(await p.locator(q).count(),what);for(const b of await p.locator(q).all()){const r=await b.boundingBox();assert(r&&r.x>=-1&&r.x+r.width<=w+1&&r.y>=-1&&r.y+r.height<=h+1,`${tag} ${what} خارج الشاشة ${JSON.stringify(r)}`);assert(r.width>=43&&r.height>=43,`${tag} ${what} صغير ${JSON.stringify(r)}`)}};
  const mode=()=>S(()=>__sg.fac.test.feast?.mode),pt=()=>S(()=>JSON.parse(JSON.stringify(__sg.S.fac.pt||null)));
  await p.goto(url);await p.tap('[data-isle=quick]');await p.waitForSelector('#hub.on');
  // طفل جديد ما باع شي: ما فيه حفلة للحين.
  await S(()=>__sg.show('factory'));await p.waitForSelector('[data-pick="g:white"]');assert(await p.locator('.fFeast').isHidden(),'جديد بدون حفلة');assert.equal(await pt(),null);
  await S(()=>{Object.assign(__sg.S,{coins:50,gems:2,sl:[]});__sg.S.fac.n=9;__sg.show('hub');document.querySelector('#facDot').hidden});await S(()=>__sg.show('factory'));await p.waitForSelector('.fFeast:not([hidden])');await wait(400);await fits('.fFeast,.fSay','زر الحفلة');
  {const a=await p.locator('.fFeast').boundingBox(),b=await p.locator('.fSay').boundingBox();assert(a.y>=b.y+b.height,'فوق بعض')}await shot('0mix');
  let q=(await pt()).q;assert.equal(q.length,3);assert.equal(new Set(q.map(x=>x.t)).size,3,'ثلاث أنواع');
  await touch('.fFeast');await p.waitForSelector('.pWish');await wait(500);await fits('.pWish,.pStage .fSay','طلبات');assert(clips.has('pt-hi'));await shot('1hi');
  // يخلط اللي بالطلب بالضبط: الزبون طفل العيد بس.
  const cook=async x=>{assert.deepEqual(await S(()=>[...document.querySelectorAll('[data-guest]')].map(b=>b.dataset.want)),[x.t],'زبون واحد');let left=x.d.split(''),did=0;
   for(let i=0;i<120&&await ph()!=='done';i++){const k=await ph(),hint=(await S(()=>document.querySelector('.fJars .hint')?.dataset.pick))||'';
    if(k==='glue')await tap(`[data-pick="${hint}"]`);else if(k==='add')await tap(hint?`[data-pick="${hint}"]`:'.fGo');else if(k==='color'){if(left.length)await tap(`[data-drop="${left.shift()}"]`);else await tap('.fGo')}else if(k==='bits'){if(x.g&&!did++)await tap(`[data-pick="b:${x.g}"]`);else await tap('.fGo')}else if(k==='act')await tap('[data-pick^="k:"]');else if(k==='stir'){const r=await p.locator('.fStage canvas').boundingBox();for(let j=0;j<12;j++)await p.touchscreen.tap(r.x+r.width/2,r.y+r.height*.4)}else if(k==='dress'){if(x.m&&did<9){did=9;await tap(`[data-pick="m:${x.m}"]`)}else await tap('.fTabs [data-next]')}await wait(190)}assert.equal(await ph(),'done')};
  await touch('[data-wish="0"]');await p.waitForSelector('[data-pick^="g:"]');if(w===390)await shot('2cook');await cook(q[0]);await wait(300);assert(clips.has('pt-put'),'صوت حطه');await p.waitForSelector('[data-tocake]');await fits('.fActs button','خلصت');await shot('3done');
  const sl=await S(()=>__sg.S.sl.length);await touch('[data-tocake]');await p.waitForSelector('.pWish.ok');assert.deepEqual([await S(()=>__sg.S.sl.length),(await pt()).s.map(Boolean),await S(()=>__sg.S.coins)],[sl-1,[true,false,false],await S(()=>__sg.S.coins)]);
  // سلايم ما يناسب: ما فيه زر حفلة. واللي عنده جاهز ينحط بضغطة، والناقص ما ينقبل.
  await S(x=>{const F=__sg.fac.test;__sg.S.sl=[{n:'س',t:x.t,f:'zz',c:'#123456',q:100,g:[],a:1,gl:1,w:0,seed:3}]},q[1]);await tap('.fNav [data-room=mix]');await tap('.fFeast');await p.waitForSelector('.pWish');assert.equal(await p.locator('.pWish.have').count(),0,'لون غلط');
  await S(async x=>{const R=await import('/factory/rules.mjs'),mk=(q,seed)=>({n:'س',t:q.t,f:R.family(q.d),c:R.mix(q.d)||'#ffffff',b:q.g?[q.g]:[],m:q.m,q:100,g:[],a:1,gl:1,w:0,seed});__sg.S.sl=[{...mk(x[1],5),lf:2},mk(x[2],6)]},q);await tap('.fNav [data-room=mix]');await tap('.fFeast');await p.waitForSelector('.pWish.have');assert.deepEqual(await S(()=>[...document.querySelectorAll('.pWish.have')].map(b=>b.dataset.wish)),['2'],'الناقص ما ينقبل');
  await touch('[data-wish="2"]');await p.waitForFunction(()=>document.querySelectorAll('.pWish.ok').length===2);await wait(250);await shot('4two');
  await S(()=>{delete __sg.S.sl[0].lf});await tap('.fNav [data-room=mix]');await tap('.fFeast');await touch('[data-wish="1"]');await p.waitForSelector('[data-paper]');await wait(300);await fits('.pTray button','ورق');assert(clips.has('pt-wrap'));await shot('5paper');
  // يطلع ويرجع بالنص: مكانه محفوظ.
  await touch('[data-paper=stars]');await p.waitForSelector('[data-ribbon]');await wait(300);await fits('.pTray button','شريطة');await shot('6bow');await tap('.fNav [data-room=book]');await tap('.fNav [data-room=mix]');await tap('.fFeast');await p.waitForSelector('[data-ribbon]');
  await touch('[data-ribbon="1"]');await p.waitForSelector('[data-hand1]');await wait(450);await fits('.pTray button','عطه');await shot('7give');
  const c0=await S(()=>[__sg.S.coins,__sg.S.gems,__sg.S.tr.eg.length]);await touch('[data-hand1]');await wait(1500);await shot('8open');await p.waitForSelector('[data-prize]');assert(clips.has('pt-yay')&&clips.has('pt-gift'));assert.deepEqual(await S(()=>[__sg.S.coins,__sg.S.gems,__sg.S.tr.eg.length]),c0,'قبل ما يفتح هديته');await wait(400);await shot('9gift');
  await touch('[data-prize]');await p.waitForSelector('.pEnd');await wait(900);const c1=await S(()=>[__sg.S.coins,__sg.S.gems,__sg.S.tr.eg.length]);assert.deepEqual(c1.map((x,i)=>x-c0[i]),[75,1,1],'الهدية');await fits('.pEnd,.pTray button','النهاية');await shot('10end');
  // نفس اليوم خلصت، وبكرة حفلة جديدة.
  await tap('.pTray [data-room=mix]');await p.waitForSelector('[data-pick^="g:"]');assert(await p.locator('.fFeast').isHidden(),'خلصت اليوم');assert.equal((await pt()).n,1);
  const next=await S(async()=>{const R=await import('/factory/rules.mjs'),f=R.clean(JSON.parse(JSON.stringify(__sg.S.fac)),Date.now(),__sg.S.fac.d.d+1),n=R.feast(f,{kinds:['classic','fluffy','clear'],bits:['gl_star'],moulds:[]});return[R.feastDue(__sg.S.fac),R.feastDue(f),n.z,n.s,n.n]});assert.deepEqual(next,[false,true,0,[0,0,0],1]);
  assert.deepEqual(errors,[]);await ctx.close();console.log(tag,'party: 3 slimes, paper, ribbon, gift +75, back tomorrow OK')
 }));await browser.close()
})().catch(e=>{console.log(e.message.slice(0,600),(e.stack||'').match(/feast\.cjs:\d+/)?.[0]);process.exit(1)});
