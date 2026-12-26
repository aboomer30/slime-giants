// محلي: يفتح الكشك، يبيع، يصور فيزدحم المكان، يفتح كشك ثاني، يوظف، ويبيع للعملاق. بدون أي اتصال بالخدمة المنشورة.
// node tests/mine.cjs [390x844]
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),assert=require('assert');
const root=path.join(__dirname,'..','dist'),url='https://slime-giants.pages.dev/';
const mime={html:'text/html',mjs:'text/javascript',js:'text/javascript',mp3:'audio/mpeg',png:'image/png',txt:'text/plain',wasm:'application/wasm',webmanifest:'application/json'};
const sizes=[[320,568],[390,844],[820,1180],[1180,820],[844,390]].filter(s=>!process.argv[2]||process.argv[2]===s.join('x'));
(async()=>{
 const browser=await chromium.launch();
 await Promise.all(sizes.map(async([w,h])=>{
  const ctx=await browser.newContext({viewport:{width:w,height:h},hasTouch:true,isMobile:true,locale:'ar-KW'}),p=await ctx.newPage(),errors=[],clips=new Set,tag=`${w}x${h}`;p.setDefaultTimeout(12000);
  p.on('pageerror',e=>errors.push(e.message));
  await p.route('**/*',r=>{const u=new URL(r.request().url());if(u.origin!==new URL(url).origin||u.pathname.startsWith('/api/'))return r.abort();const f=path.join(root,u.pathname==='/'?'index.html':u.pathname);if(u.pathname.includes('/say/')){clips.add(path.basename(f,'.mp3'));assert(fs.existsSync(f),'صوت ناقص '+f)}return fs.existsSync(f)?r.fulfill({contentType:mime[f.split('.').pop()]||'application/octet-stream',body:fs.readFileSync(f)}):r.fulfill({status:404,body:''})});
  const S=(f,a)=>p.evaluate(f,a),tap=q=>p.locator(q).first().dispatchEvent('click'),touch=async q=>{/* الأزرار ترسم نفسها من جديد مع كل زبون */let b=null;for(let i=0;i<20&&!(b=await p.locator(q).first().boundingBox());i++)await p.waitForTimeout(50);await p.touchscreen.tap(b.x+b.width/2,b.y+b.height/2)},coins=()=>S(()=>__sg.S.coins),V=k=>S(k=>__sg.S.fac.v[k],k),yes=()=>tap('.fAsk [data-yes]');
  const fits=async(q,what)=>{for(const b of await p.locator(q).all()){const r=await b.boundingBox()||await b.boundingBox();assert(r&&r.x>=-1&&r.x+r.width<=w+1&&r.y>=-1&&r.y+r.height<=h+1,`${tag} ${what} خارج الشاشة ${JSON.stringify(r)}`);assert(r.width>=43&&r.height>=43,`${tag} ${what} صغير ${JSON.stringify(r)}`)}};
  await p.goto(url);await p.tap('[data-isle=quick]');await p.waitForSelector('#hub.on');
  await S(()=>{const s=__sg.S,L=(t,c,x={})=>({n:'سلايم',c,t,q:100,g:[],a:1,gl:1,w:0,seed:7,...x});Object.assign(s,{coins:300,gems:9,done:7});s.sl=[L('jelly','#ff66aa',{m:'cat'}),L('fluffy','#9fe0ff'),L('butter','#ffe06a',{h:['tiara']}),L('classic','#7ee07f'),L('glitter','#c58bff'),L('fluffy','#ffb3dd',{big:20,m:'bear'})];__sg.show('factory')});
  await p.waitForSelector('.fNav [data-room=mine]');await fits('.fNav button','تبويب');
  // الكشك بألف: اللي ما يكفيه يشوف كم باقي وزر التعبئة، وما ينخصم شي.
  await touch('.fNav [data-room=mine]');await p.waitForSelector('.mBuy');await fits('.mBuy,.mBar button','قبل الكشك');assert.equal(await p.locator('.mSave').count(),1);await touch('.mBuy');await p.waitForSelector('.fAsk [data-tr=open-pay]');await tap('.fAsk [data-no]');assert.deepEqual([await coins(),await V('k')],[300,0]);
  // المظلة من المتجر قبل الكشك ترجعه يفتح محله.
  await tap('[data-room=shop]');await tap('[data-aisle=c]');await tap('[data-item="c:pink"]');await p.waitForSelector('.mBuy');assert.equal(await p.locator('.fAsk').count(),0);
  await S(()=>{__sg.S.coins=20000});await tap('.mBuy');await yes();await p.waitForSelector('.mTub');assert.equal(await coins(),19000);assert.deepEqual(await S(()=>{const v=__sg.S.fac.v;return[v.k,v.t.filter(Boolean).length,v.q.length,v.t.some(s=>s?.big)]}),[1,4,3,false]);await fits('.mTub,.mBar button,.mHit','المحل');
  // يبيع بلمسة على العلبة: ينقص زبون ويزيد ذهب، والسلايم باقي عنده.
  await p.waitForTimeout(1500);{const i=await S(()=>__sg.S.fac.v.q[0].s),n=await S(()=>__sg.S.sl.length);await touch(`[data-tub="${i}"]`);await p.waitForFunction(()=>__sg.S.coins>19000);const g=await coins()-19000;assert(g>=5&&g<=8,String(g));assert.equal(await S(()=>__sg.S.fac.d.v),1);assert.equal(await S(()=>__sg.S.sl.length),n)}
  // علبة ما أحد يبيها: ما يصير شي.
  {const c=await coins();const j=await S(()=>[0,1,2,3].find(i=>!__sg.S.fac.v.q.slice(0,3).some(q=>q.s===i)));if(j!==undefined){await tap(`[data-tub="${j}"]`);await p.waitForTimeout(300);assert.equal(await coins(),c)}}
  // يغيّر اللي بالعلبة. السلايم الكبير ما يدخل علبة صغيرة.
  // «ضيف»: يختار سلايم، وإذا العلب مليانة يختار العلبة. اللي على الطاولة عليه صح.
  await touch('[data-mroom=shelf]');await p.waitForSelector('.mShelf');assert.deepEqual([await p.locator('[data-put]').count(),await p.locator('[data-put].on').count(),await p.locator('.mShelf .new').count()],[5,4,1]);await fits('[data-put],.mShelf .new','سلايمات');await tap('[data-put="-1:4"]');await p.waitForSelector('.mTub.edit');assert.equal(await S(()=>__sg.S.fac.v.t.some(t=>t.t==='glitter')),false);await tap('[data-tub="3"]');assert.equal(await S(()=>__sg.S.fac.v.t[3].t),'glitter');assert.equal(await p.locator('.mSheet,.mTub.edit').count(),0);
  // التصوير: خلفية بـ٥٠٠ مرة وحدة، يختار السلايمات، ويجونه زباين لين يمتلئ المكان.
  await touch('[data-mroom=shoot]');await p.waitForSelector('.mShut');await fits('.mShut,[data-spot=park]','تصوير');let c=await coins();await tap('[data-spot=sea]');await yes();assert.equal(await coins(),c-500);await tap('[data-spot=park]');await tap('[data-spot=sea]');assert.equal(await coins(),c-500);
  for(let i=0;i<5;i++)await tap(`[data-star="${i}"]`);const stars=await p.locator('[data-star][aria-pressed=true]').count();assert(stars>=1&&stars<=3,String(stars));
  {const b=await p.locator('.mStage canvas').boundingBox();await p.mouse.move(b.x+b.width*.5,b.y+b.height*.75);await p.mouse.down();await p.mouse.move(b.x+b.width*.2,b.y+b.height*.75,{steps:4});await p.mouse.up()}
  await touch('.mShut');await p.waitForSelector('.mPic button');await fits('.mPic button','تمام');await touch('.mPic button');await p.waitForSelector('.mTub');assert.deepEqual(await S(()=>{const v=__sg.S.fac.v;return[v.q.length,v.pics.length,v.pics[0].p,__sg.S.fac.d.s]}),[5,1,'sea',1]);
  await p.waitForSelector('[data-mroom=kiosk].hint',{timeout:6000});assert.equal(await p.locator('.mBar .ready:not([data-mroom=kiosk])').count(),0);
  // صورة ثانية بنفس اليوم تنحفظ بالألبوم بس.
  await tap('[data-mroom=shoot]');await tap('.mShut');await tap('.mPic button');await p.waitForSelector('.mTub');assert.deepEqual(await S(()=>[__sg.S.fac.v.pics.length,__sg.S.fac.d.s]),[2,1]);
  // كشك ثاني، مظلة، وموظفين. كل موظف ينشرى مرة.
  await touch('[data-mroom=kiosk]');await p.waitForSelector('.mSheet [data-kiosk]');c=await coins();await tap('.mSheet [data-kiosk]');await yes();assert.deepEqual([await coins(),await V('k')],[c-1000,2]);await tap('[data-mroom=kiosk]');await tap('[data-fit="c:pink"]');await yes();assert.deepEqual([await coins(),await V('st')],[c-1150,'pink']);assert.equal(await p.locator('.mSheet').count(),0);
  for(const [j,n] of [['sell',1000],['shot',2500],['mix',5000]]){c=await coins();await tap('[data-mroom=jobs]');await p.waitForSelector(`[data-job=${j}]`);await fits('[data-job]','موظفين');await tap(`[data-job=${j}]`);assert.equal(+await p.locator('.fAsk .price').textContent(),n);await yes();const d=c-await coins();assert(d<=n&&d>n-30,`${j} ${d}`)}
  await tap('[data-mroom=jobs]');await tap('[data-job=sell]');assert.equal(await p.locator('.fAsk').count(),0);await tap('.mSheet [data-shut]');assert.equal(await p.locator('.mBar .ready:not([data-mroom=kiosk])').count(),1,'المصور يزيد صورة');
  // البايع يبيع بروحه.
  {const v=await S(()=>__sg.S.fac.d.v);await p.waitForFunction(v=>__sg.S.fac.d.v>v,v,{timeout:14000})}
  // العملاق: يشوف السلايم وسعره، «لا» ما تبيع، و«صح» تبيع مرة باليوم.
  await touch('[data-giant]');await p.waitForSelector('[data-huge2]');await tap('[data-huge2="0"]');await p.waitForSelector('.fAsk [data-yes]');await fits('.fAsk .two button','العملاق');await tap('.fAsk [data-no]');assert.equal(await S(()=>__sg.S.sl.filter(s=>s.big).length),1);await tap('[data-huge2="0"]');c=await coins();await yes();const got=await coins()-c;assert(got>=270&&got<=290,String(got));assert.equal(await S(()=>__sg.S.sl.filter(s=>s.big).length),0);await p.waitForFunction(()=>!document.querySelector('[data-giant]'));
  // يطلع ويرجع: الذهب المتجمع ينتظره، وكل شي محفوظ.
  await S(()=>{const v=__sg.S.fac.v;v.ex-=2*36e5;v.at-=2*36e5});await tap('[data-room=mix]');await tap('.fNav [data-room=mine]');await p.waitForSelector('.mTill');await fits('.mTill','الدرج');c=await coins();const till=await V('till');assert(till>=32);await touch('.mTill');assert(await coins()>=c+till);assert.equal(await V('till'),0);
  await p.waitForTimeout(900);const keep=await S(()=>{const F=__sg.S.fac;return[F.v.k,F.v.st,F.v.pl,F.v.pics.length,F.o2.length,F.d.s,F.d.z]});await p.reload();await p.waitForSelector('#entry.on,#hub.on,[data-isle=quick]');if(!await p.locator('#hub.on').count())await p.tap('[data-isle=quick]');await p.waitForSelector('#hub.on');if(await p.locator('#gov.on [data-close]').count())await tap('#gov.on [data-close]');
  await S(()=>__sg.show('factory'));await tap('.fNav [data-room=mine]');await p.waitForSelector('.mTub');assert.deepEqual(await S(()=>{const F=__sg.S.fac;return[F.v.k,F.v.st,F.v.pl,F.v.pics.length,F.o2.length,F.d.s,F.d.z]}),keep);
  // المكاين داخل محلي، والصور بالألبوم.
  await touch('[data-mroom=mach]');await p.waitForSelector('.fLots');await fits('.mBack','رجوع');await touch('.mBack');await p.waitForSelector('.mTub');await tap('[data-room=book]');await p.waitForSelector('[data-photo="1"]');await tap('[data-photo="0"]');await p.waitForSelector('.mPic');await tap('.mPic button');assert.equal(await p.locator('.mPic').count(),0);
  // بلا ولا سلايم: يطلع له زر الخلط، ومنه يخلط لمحله.
  await S(()=>{__sg.S.sl=[];__sg.S.fac.v.t=[null,null,null,null];__sg.S.fac.v.q=[]});await tap('.fNav [data-room=mine]');await tap('[data-tub="0"]');await tap('.mShelf.none .new');await p.waitForSelector('[data-pick^="g:"]');
  assert.equal(await S(()=>document.documentElement.scrollWidth),w);
  for(const k of ['v-open','v-snap','v-full','v-job','v-giant2','v-yum'])assert(clips.has(k),`${tag} ${k} ${[...clips]}`);
  assert.deepEqual(errors,[]);console.log(tag,'shop: kiosk, sales, photo crowd, second kiosk, staff, giant, till, save OK');await ctx.close()
 }));
 await browser.close();process.exit(0)
})().catch(e=>{console.error(e);process.exit(1)});
