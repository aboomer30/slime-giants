// المختبر والسلايم المموّج وشغل اليوم: لعب كامل باللمس على كل المقاسات. بدون أي اتصال بالخدمة المنشورة.
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),assert=require('assert');
const root=path.join(__dirname,'..','dist'),url='https://slime-giants.pages.dev/',mime={html:'text/html',mjs:'text/javascript',js:'text/javascript',mp3:'audio/mpeg',png:'image/png',txt:'text/plain'};
const sizes=[[320,692],[390,844],[820,1180],[844,390]].filter(s=>!process.argv[2]||process.argv[2]===s.join('x'));
(async()=>{
 const browser=await chromium.launch();
 await Promise.all(sizes.map(async([w,h])=>{
  const ctx=await browser.newContext({viewport:{width:w,height:h},hasTouch:true,isMobile:true,locale:'ar-KW'}),p=await ctx.newPage(),errors=[],clips=new Set,lost=new Set;p.setDefaultTimeout(12000);p.on('pageerror',e=>errors.push(e.message));
  await p.routeWebSocket(/.*/,s=>s.close());
  await p.route('**/*',r=>{const u=new URL(r.request().url());if(u.origin!==new URL(url).origin||u.pathname.startsWith('/api/'))return r.abort();const f=path.join(root,u.pathname==='/'?'index.html':u.pathname),ok=fs.existsSync(f);if(u.pathname.includes('/say/'))(ok?clips:lost).add(path.basename(f,'.mp3'));return ok?r.fulfill({contentType:mime[f.split('.').pop()]||'application/octet-stream',body:fs.readFileSync(f)}):r.fulfill({status:404,body:''})});
  const tag=`${w}x${h}`,S=(f,a)=>p.evaluate(f,a),tap=q=>p.locator(q).first().dispatchEvent('click'),ph=k=>p.waitForFunction(k=>__sg.fac?.test.ph===k,k);
  const fits=async(q,what,min=43)=>{const L=await p.locator(q).all();assert(L.length,what);for(const b of L){const r=await b.boundingBox();assert(r&&r.x>=-1&&r.x+r.width<=w+1&&r.y>=-1&&r.y+r.height<=h+1,`${tag} ${what} خارج الشاشة ${JSON.stringify(r)}`);assert(r.width>=min&&r.height>=min,`${tag} ${what} صغير ${JSON.stringify(r)}`)}};
  const pot=()=>p.locator('[data-unpot]').count(),add=async v=>{const n=await pot();await tap(`[data-lab=${v[0]==='a'?'i':v[0]}]`);await tap(v[0]==='d'?`[data-drop=${v[2]}]`:`[data-pick="${v}"]:not(.lock)`);await p.waitForFunction(n=>document.querySelectorAll('[data-unpot]').length===n,n+1)};
  // يحرك بإصبعه لين النسبة المطلوبة.
  const stir=async to=>{const b=await p.locator('.fStage canvas').boundingBox(),x=b.x+b.width/2,y=b.y+b.height*.4;await p.mouse.move(x+30,y);await p.mouse.down();for(let i=0;i<400&&await S(t=>__sg.fac.test.ph==='stir'&&__sg.fac.test.spun<t,to);i++)await p.mouse.move(x+Math.cos(i/2)*b.width*.2,y+Math.sin(i/2)*b.height*.14);await p.mouse.up()};
  const mixit=async(list,to=2)=>{for(const v of list)await add(v);await tap('.fTabs [data-next]');await ph('stir');await stir(to)};
  await p.goto(url);await p.tap('[data-isle=quick]');await p.waitForSelector('#hub.on');
  await S(()=>{const s=__sg.S;s.coins=1000;s.gems=5;s.isle??={};s.isle.day=undefined;__sg.show('hub')});
  // شغل اليوم من غير محل: ثلاث مهمات بـ٢٠ و٣٠ و٥٠، وما فيه شي يبي محل.
  await p.locator('#payRow').scrollIntoViewIfNeeded();await fits('#payRow button:not([hidden])','أزرار الرئيسية');
  await p.tap('#gigBtn');await p.waitForSelector('.gigs');assert.equal(await p.locator('.gig').count(),4);
  const job=await S(()=>__sg.S.isle.day.j);assert(job.length===3&&!job.some(k=>['photo1','serve5','serve12','feast1'].includes(k)),job.join());
  assert.deepEqual((await p.locator('.gig em').allInnerTexts()).map(x=>+x.replace(/\D/g,'')),[20,30,50,1]);for(const g of await p.locator('.gig').all()){const r=await g.boundingBox();assert(r.x>=0&&r.x+r.width<=w&&r.height>=43)}
  // كل يوم من ٦٠ يوم، بمحل وبدونه: ثلاث مهمات بعدادات مختلفة، والتوصيل والتصوير والمحل يطلعون.
  const all=await S(()=>{const real=Date.now,out=[];for(const k of [0,1])for(let d=0;d<60;d++){Date.now=()=>real()+d*864e5;__sg.S.fac=k?{v:{k:1}}:undefined;__sg.S.isle.day={tag:Math.floor((Date.now()+10800000)/86400000)};out.push([k,__sg.jobs()])}Date.now=real;__sg.S.fac=undefined;__sg.S.isle.day=undefined;return out});
  for(const [k,j] of all){assert(j.length===3&&new Set(j.map(x=>x.replace(/\d/g,''))).size===3,j.join());if(!k)assert(!j.some(x=>/photo|serve|feast/.test(x)))}for(const x of ['photo1','drop3','serve5','serve12','lab1','escape1','feast1','swirl1','mix2'])assert(all.some(q=>q[1].includes(x)),x);
  // يوم معروف: مموّج، وصفة، وهروب.
  await S(()=>{const d=Math.floor((Date.now()+10800000)/86400000);__sg.S.isle.day={tag:d,j:['swirl1','lab1','drop3']}});await tap('#gov [data-close]');await S(()=>__sg.show('hub'));await p.tap('#gigBtn');await tap('[data-gig="go-1"]');
  // المهمة تودّيه للمختبر على طول.
  await ph('lab');await p.waitForSelector('.lbPot');assert(await p.locator('.fTabs [data-next]').isDisabled());await fits('.fTabs button','أقسام المختبر');await fits('.lbBook','الدفتر');
  // يحط ويشيل، وزر الرجوع خطوة وحدة.
  await add('g:white');await add('i:salt');await tap('[data-unpot="1"]');assert.equal(await pot(),1);
  for(const k of ['g','i','k','d','b']){await tap(`[data-lab=${k}]`);const r=await p.locator('.fTray .fJar').first().boundingBox();assert(r.width>=43&&r.height>=43&&r.x>=0&&r.x+r.width<=w+1&&r.y+r.height<=h+1,tag+k+JSON.stringify(r))}
  // ناقصه منشط: يخرب، ويطلع مكتوب «سلايم خربان»، وأول زر يصلحه.
  await tap('.fTabs [data-next]');await ph('stir');await fits('.swTwo>*','المموّج');assert(await p.locator('[data-swirl]').isDisabled());await stir(2);await ph('bad');
  assert.match(await p.locator('.lbBad').innerText(),/سلايم خربان/);await fits('.lbFix button','الإصلاح');assert.equal(await S(()=>__sg.S.sl.length),0);assert.equal(await S(()=>__sg.S.coins),1005);
  await tap('.fJar.hint');await ph('stir');await stir(.62);
  // يوقف قبل لا يختلط: مموّج.
  await tap('[data-swirl]:not(:disabled)');await ph('dress');let s=await S(()=>({s:__sg.S.sl[0],lb:__sg.S.fac.lb,c:__sg.S.coins,d:__sg.S.isle.day}));
  assert.match(s.s.sw,/^2$/);assert.deepEqual(s.lb.r,[['g:white,k:norm',3,'2']]);assert.equal(s.c,1015);assert.deepEqual([s.d.lab,s.d.swirl,s.d.mix],[1,1,1]);
  // كورة بدون وجه: مثل صورة الطلب.
  await tap('[data-pick="m:ball"]');await tap('[data-dress=e]');await tap('[data-pick="e:none"]');assert.deepEqual(await S(()=>[__sg.S.sl[0].m,__sg.S.sl[0].e]),['ball','none']);
  await tap('.fTabs [data-next]');await p.waitForSelector('.fActs');await tap('[data-again]');await ph('lab');assert.equal(await pot(),0,'وعاء يديد');
  // كل أنواع الخراب، وكل واحد يتسجل بالدفتر، والخامس جوهرتين.
  await S(()=>{for(const i of ['soda','vinegar','egg','milk'])__sg.S.fac.o2.push('i:'+i)});const gems=await S(()=>__sg.S.gems);
  for(const [k,l] of Object.entries({boom:['g:white','i:soda','i:vinegar'],stink:['g:white','i:egg','i:milk'],hard:['g:white','k:norm','k:norm','k:norm'],soup:['i:water']})){for(const v of l)await add(v);await tap('.fTabs [data-next]');await ph('stir');for(let i=0;i<200&&await S(()=>__sg.fac.test.ph==='stir');i++)await S(()=>__sg.fac.test.stir(.5));await ph('bad');assert.equal(await S(()=>__sg.fac.test.bad),k);await tap('.lbFix [data-wipe]');await ph('lab')}
  assert.deepEqual(await S(()=>[__sg.S.fac.lb.o,__sg.S.gems]),[31,gems+2]);
  // الوعاء ما يعبي أكثر من ٨.
  for(let i=0;i<8;i++)await add('i:water');await tap('[data-lab=i]');await tap('[data-pick="i:water"]');await p.waitForTimeout(250);assert.equal(await pot(),8);await tap('.fWipe');assert.equal(await pot(),0);
  // الدفتر: يعيد الوصفة بضغطة.
  await tap('[data-lbook]');await p.waitForSelector('.lbSheet');assert.equal(await p.locator('.lbOdd div:not(.dim)').count(),5);await tap('[data-redo="0"]');await ph('lab');assert.equal(await pot(),2);const c0=await S(()=>__sg.S.coins);
  await tap('.fTabs [data-next]');await ph('stir');await stir(2);await ph('dress');assert.equal(await S(()=>__sg.S.coins),c0,'المكررة ما عليها ذهب');assert(!await S(()=>__sg.S.sl[0].sw));assert.equal(await S(()=>__sg.S.fac.lb.r.length),1);
  // الرجوع: التلبيس ← المختبر ← الخلط العادي ← الرئيسية.
  await tap('.fBack');await ph('lab');await tap('.fBack');await ph('glue');await fits('.fInv','اخترع');await tap('.fBack');await p.waitForSelector('#hub.on');
  // المهمات خلصت: النقطة تبين، وياخذ ٢٠ و٣٠، والتوصيل باقي.
  assert.equal(await p.locator('#gigDot').textContent(),'2');await p.tap('#gigBtn');const g0=await S(()=>__sg.S.coins);for(const n of [20,50]){await tap('.gig.go');await p.waitForFunction(n=>__sg.S.coins===n,g0+n)}assert.equal(await p.locator('.gig.go').count(),0);assert.equal(await p.locator('.gig.ok').count(),2);
  // التوصيل: ٣ طلبات تخلص المهمة، وعليها بقشيش مرة وحدة باليوم.
  await tap('[data-gig="go-2"]');await p.waitForSelector('#arcade.on');const c1=await S(()=>__sg.S.coins),got=await S(()=>{const a=__sg.S.coins;__sg.arcEnd('car',{score:200,n:4,stars:0});const b=__sg.S.coins;__sg.arcEnd('car',{score:200,n:9,stars:0});return[b-a,__sg.S.coins-b,__sg.S.isle.day.drop]});assert.deepEqual(got,[10,0,13]);
  await S(()=>__sg.show('hub'));await p.tap('#gigBtn');await tap('.gig.go');await p.waitForFunction(n=>__sg.S.coins===n,c1+60);const g1=await S(()=>__sg.S.gems);await tap('.gig.all.go');await p.waitForFunction(n=>__sg.S.gems===n,g1+1);assert.equal(await p.locator('#gigDot').textContent(),'✓');
  assert(await p.locator('.gig.go').count()===0);await tap('#gov [data-close]');
  // بقشيش الكشك والصورة.
  await p.reload();await p.waitForFunction(()=>window.__sg?.S?.fac);assert.deepEqual(await S(()=>[__sg.S.fac.lb.r.length,__sg.S.fac.lb.o,__sg.S.sl[1].sw,__sg.S.sl[1].m]),[1,31,'2','ball'],'كل شي محفوظ');
  assert.equal(await S(()=>document.documentElement.scrollWidth),w);for(const k of ['gig','gig-pay','gig-all','j-lab1','lb-hi','lb-run','lb-fix','lb-new'])assert(clips.has(k),'صوت '+k);assert.deepEqual([...lost].filter(Boolean),[]);assert.deepEqual(errors,[]);console.log(tag,'OK');await ctx.close()
 }));await browser.close()
})().catch(e=>{console.error(e);process.exit(1)});
