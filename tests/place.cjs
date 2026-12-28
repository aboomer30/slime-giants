// الرجوع لنفس المكان: الطفل ينزل بالصفحة، يدخل لعبة ويطلع، فيلقى الصفحة على نفس الارتفاع ونفس البطاقة تحت إصبعه.
// node tests/place.cjs [390x844]   حساب على الجهاز بس، والخدمة وأي اتصال برّا مقفول.
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),assert=require('node:assert/strict');
const dist=path.join(__dirname,'..','dist'),url='https://slime-giants.pages.dev/',mime={html:'text/html',mjs:'text/javascript',js:'text/javascript',mp3:'audio/mpeg',png:'image/png'};
const sizes=[[320,692],[390,844],[820,1180],[844,390]].filter(s=>!process.argv[2]||process.argv[2]===s.join('x'));
(async()=>{
 const browser=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 try{for(const[w,h]of sizes){
  const tag=`${w}x${h}`,ctx=await browser.newContext({viewport:{width:w,height:h},hasTouch:true,isMobile:true,reducedMotion:'reduce',locale:'ar-KW'}),p=await ctx.newPage(),errors=[];let n=0;p.setDefaultTimeout(20000);p.on('pageerror',e=>errors.push(e.message));await p.routeWebSocket(/.*/,s=>s.close());
  await p.route('**/*',r=>{const u=new URL(r.request().url());if(u.origin+'/'!==url||u.pathname.startsWith('/api/'))return r.abort();const f=path.join(dist,u.pathname==='/'?'index.html':u.pathname);return fs.existsSync(f)?r.fulfill({contentType:mime[f.split('.').pop()]||'application/octet-stream',body:fs.readFileSync(f)}):r.fulfill({status:404,body:''})});
  const S=(f,a)=>p.evaluate(f,a),is=k=>p.waitForFunction(k=>__sg.at===k,k),shut=()=>S(()=>document.querySelector('#gov').classList.remove('on')),tops=q=>S(q=>{const r=document.querySelector(q)?.getBoundingClientRect();return r?{x:r.left,y:r.top}:null},q);
  // ينزل لين تصير البطاقة بنص الشاشة، يدخلها، يطلع، ويتأكد إنها بمكانها.
  const trip=async(q,leave,min=1)=>{await shut();await S(q=>document.querySelector(q).scrollIntoView({block:'center',behavior:'instant'}),q);await p.waitForTimeout(60);const a=await tops(q),y=await S(()=>scrollY);assert(y>=min||w>700,`${tag} ${q}: الصفحة ما نزلت (${y})`);await p.locator(q).first().tap();await p.waitForTimeout(150);await leave();await p.waitForTimeout(250);await shut();
   const b=await tops(q),z=await S(()=>scrollY);assert(b,`${tag} ${q}: البطاقة اختفت`);assert(Math.abs(b.y-a.y)<26&&Math.abs(b.x-a.x)<3,`${tag} ${q}: كانت ${Math.round(a.y)} وصارت ${Math.round(b.y)} (الصفحة ${y} ← ${z})`);n++};
  const arc=async()=>{await p.waitForSelector('#arcade.on');await p.tap('#arcBack')};
  await p.goto(url);await p.tap('[data-isle=quick]');await is('hub');await S(()=>{Object.assign(__sg.S,{coins:5000,gems:90,done:9,tour:9});for(const id of ['merge','diff','sort','run','merge','diff'])__sg.played(id);__sg.show('hub')});
  // «لك»: اللي يحبها، وجرّب، وآخر بطاقة. الترتيب ما يتغير وهو داخل طالع.
  await S(()=>__sg.show('games'));await S(()=>{document.querySelector('[data-gt=you]').click()});const list=()=>S(()=>[...document.querySelectorAll('.arcList .duo>button:first-child')].map(b=>b.dataset.arc||Object.keys(b.dataset)[0])),before=await list(),flat=[...new Set(before)].filter(id=>/^(merge|diff|sort|run|stack|ice|blocks|math|ball|sea|pens|abc)$/.test(id));
  for(const id of flat){await trip(`#plaza [data-arc=${id}]`,async()=>{await is('arc '+id);await p.waitForSelector('#arcGo');await p.tap('#arcGo');await p.waitForFunction(()=>__sg.game||document.querySelector('#arcHost canvas'));await p.waitForTimeout(250);await S(()=>document.querySelector('#arcBack').click());await is('arc '+id);await p.waitForSelector('#arcGo');await arc();await is('games')});assert.deepEqual(await list(),before,tag+' الترتيب تغير')}
  // «كل الألعاب»: بطاقة بعيدة تحت، ولعبة مجسمة، وطاولة، ومع الربع، والموسم.
  await p.locator('.allGames').tap();await p.waitForFunction(()=>document.querySelectorAll('#plaza [data-arc]').length>12);
  await trip('#plaza [data-arc=show]',async()=>{await is('arc show');await arc();await is('games')},200);
  await trip('#plaza [data-mypet]',async()=>{await is('pet');await p.waitForFunction(()=>__sg.game);await p.waitForTimeout(300);await S(()=>document.querySelector('#arcBack').click());await is('games')},200);
  await trip('#plaza [data-pg=make][data-val="2"]',async()=>{await p.waitForFunction(()=>!document.querySelector('.arcList'));await p.waitForTimeout(400);await p.locator('#sqBack').tap();await p.waitForSelector('.arcList')},200);
  await trip('#plaza [data-party=cook]',async()=>{await is('party');await p.tap('#ptBack');await is('games')},200);
  // يرجع للقايمة من زر «كل الألعاب» داخل اللعبة: نفس المكان بعد.
  await trip('#plaza [data-arc=beat]',async()=>{await is('arc beat');await S(()=>{const b=document.createElement('button');b.dataset.other='';document.body.append(b);b.click();b.remove()});await is('games')},200);
  // يمرر بإصبعه بعد الرجوع: ما نسحبه.
  await S(()=>scrollTo(0,50));await p.waitForTimeout(400);assert.equal(await S(()=>scrollY),50);
  // من الرئيسية يدخل من جديد: يبدأ من فوق، بـ«لك»، والترتيب يتجدد.
  await p.locator('#sqBack').tap();await is('hub');await p.locator('#tiles [data-go=games]').dispatchEvent('click');await is('games');await p.waitForTimeout(300);assert.equal(await S(()=>scrollY),0);assert.equal(await p.getAttribute('[data-gt=you]','aria-selected'),'true');
  // الرئيسية نفسها، ومراحل العمالقة، والمتجر.
  await S(()=>document.querySelector('#sqBack').click());await is('hub');const low=await S(()=>document.documentElement.scrollHeight-innerHeight);if(low>40)await trip('#tiles [data-go=closet]',async()=>{await is('closet');await p.tap('#lookBack');await is('hub')},0);
  await S(()=>document.querySelector('#hub').insertAdjacentHTML('beforeend','<button id="tAtlas" data-isle="atlas">خ</button>'));await S(()=>document.querySelector('#tAtlas').click());await is('atlas');await p.waitForTimeout(200);const far=await S(()=>{scrollTo(0,1e6);return scrollY});if(far>50){await S(()=>__sg.startLevel(1));await p.waitForSelector('#play.on');await S(()=>document.querySelector('#ov [data-a=back]').click());await is('atlas');await p.waitForTimeout(200);assert(Math.abs(await S(()=>scrollY)-far)<3,tag+' مراحل العمالقة');n++}
  await S(()=>__sg.show('shop'));await is('factory shop');await p.waitForSelector('.fShop');await p.waitForTimeout(200);const deep=await S(()=>{const b=document.querySelector('.scr.on .fRoom');b.scrollTop=1e6;return b.scrollTop});if(deep>20){await S(()=>__sg.show('closet'));await is('closet');await p.tap('#lookBack');await is('factory shop');await p.waitForTimeout(400);const got=await S(()=>document.querySelector('.scr.on .fRoom').scrollTop);assert(Math.abs(got-deep)<3,`${tag} المتجر ${deep} ← ${got}`);n++}
  assert.deepEqual(errors,[]);await ctx.close();console.log(tag,n,'رجعة لنفس المكان OK')
 }}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});
