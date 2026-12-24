// يعرض ويبيع من الصفر: ما عنده سلايم، يخلط لمحله، يحطه بالكشك، ويبيعه بضغطة على الزبون. بدون أي اتصال بالخدمة المنشورة.
// node tests/shelf.cjs [390x844]
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),assert=require('assert');
const root=path.join(__dirname,'..','dist'),url='https://slime-giants.pages.dev/';
const mime={html:'text/html',mjs:'text/javascript',js:'text/javascript',mp3:'audio/mpeg',png:'image/png',txt:'text/plain',wasm:'application/wasm',webmanifest:'application/json'};
const sizes=[[320,568],[390,844],[820,1180],[1180,820],[844,390]].filter(s=>!process.argv[2]||process.argv[2]===s.join('x'));
(async()=>{
 const browser=await chromium.launch();
 await Promise.all(sizes.map(async([w,h])=>{
  const ctx=await browser.newContext({viewport:{width:w,height:h},hasTouch:true,isMobile:true,locale:'ar-KW'}),p=await ctx.newPage(),errors=[],clips=new Set,tag=`${w}x${h}`;p.setDefaultTimeout(12000);
  p.on('pageerror',e=>errors.push(e.message+' '+(e.stack||'').split('\n')[1]));
  await p.route('**/*',r=>{const u=new URL(r.request().url());if(u.origin!==new URL(url).origin||u.pathname.startsWith('/api/'))return r.abort();const f=path.join(root,u.pathname==='/'?'index.html':u.pathname);if(u.pathname.includes('/say/')){clips.add(path.basename(f,'.mp3'));assert(fs.existsSync(f),'صوت ناقص '+f)}return fs.existsSync(f)?r.fulfill({contentType:mime[f.split('.').pop()]||'application/octet-stream',body:fs.readFileSync(f)}):r.fulfill({status:404,body:''})});
  const S=(f,a)=>p.evaluate(f,a),tap=q=>p.locator(q).first().dispatchEvent('click'),touch=async q=>{/* الأزرار ترسم نفسها من جديد مع كل زبون */let b=null;for(let i=0;i<20&&!(b=await p.locator(q).first().boundingBox());i++)await p.waitForTimeout(50);await p.touchscreen.tap(b.x+b.width/2,b.y+b.height/2)},coins=()=>S(()=>__sg.S.coins),V=k=>S(k=>__sg.S.fac.v[k],k),yes=()=>tap('.fAsk [data-yes]');
  const fits=async(q,what)=>{for(const b of await p.locator(q).all()){const r=await b.boundingBox()||await b.boundingBox();assert(r&&r.x>=-1&&r.x+r.width<=w+1&&r.y>=-1&&r.y+r.height<=h+1,`${tag} ${what} خارج الشاشة ${JSON.stringify(r)}`);assert(r.width>=43&&r.height>=43,`${tag} ${what} صغير ${JSON.stringify(r)}`)}};
  await p.goto(url);await p.tap('[data-isle=quick]');await p.waitForSelector('#hub.on');
  const L=(t,c,x={})=>({n:'سلايم',c,t,q:100,g:[],a:1,gl:1,w:0,seed:7,...x}),ph=()=>S(()=>document.querySelector('.fMix')?.dataset.ph);
  const cook=async()=>{await tap('[data-pick="g:white"]');for(let i=0;i<80&&await ph()!=='done';i++){const k=await ph();if(k==='add'||k==='bits')await tap('.fGo');else if(k==='color'){await tap('[data-drop]');await p.waitForTimeout(80);await tap('.fGo')}else if(k==='act')await tap('[data-pick^="k:"]');else if(k==='stir'){const r=await p.locator('.fStage canvas').boundingBox();for(let j=0;j<12;j++)await p.touchscreen.tap(r.x+r.width/2,r.y+r.height*.4)}else if(k==='dress')await tap('.fTabs [data-next]');await p.waitForTimeout(220)}assert.equal(await ph(),'done')};
  // قبل الكشك: السلايم الجاهز يروح للمكينة مثل أول.
  await S(s=>{Object.assign(__sg.S,{coins:5000,gems:9,done:7,sl:s});__sg.show('factory')},[L('fluffy','#ffb3dd',{big:20,m:'bear'})]);
  await tap('.fNav [data-room=mine]');await tap('.mBuy');await yes();await p.waitForSelector('.mTub');
  // علبة فاضية وما عنده سلايم صغير: يشوف زر الخلط، مو يطير لمكان ثاني.
  await touch('[data-tub="1"]');await p.waitForSelector('.mShelf.none .new');assert.equal(await p.locator('[data-put]').count(),0);assert.equal(await p.locator('.mTub').count(),4);await fits('.mShelf .new,.mSheet .x','اخلط');await p.waitForTimeout(200);assert(clips.has('v-mix'),tag+' صوت اخلط');
  await touch('.mShelf .new');await p.waitForSelector('[data-pick="g:white"]');await fits('.fJar:not(.lock)','أدوات');await cook();
  await p.waitForTimeout(400);assert(clips.has('v-put'),tag+' صوت حطه بمحلك');assert.deepEqual([await p.locator('[data-toshop]').count(),await p.locator('.fActs button').count()],[1,2]);await fits('.fActs button','خلصت');
  await touch('[data-toshop]');await p.waitForSelector('.mTub');assert.deepEqual(await S(()=>{const v=__sg.S.fac.v;return[v.t.map(t=>!!t),v.q.map(q=>q.s)]}),[[false,true,false,false],[1,1]]);
  // يبيع بضغطة على الزبون نفسه.
  await p.waitForTimeout(1500);await fits('[data-seat]','زبون');{const c=await coins();await touch('[data-seat="0"]');await p.waitForFunction(c=>__sg.S.coins>c,c);assert.equal(await S(()=>__sg.S.fac.v.q.length),1)}
  {const a=await p.locator('.mLeft').boundingBox();for(const t of await p.locator('.mTub').all()){const b=await t.boundingBox();assert(a.y+a.height<=b.y+b.height*.2||a.x>=b.x+b.width||a.x+a.width<=b.x,tag+' الرقم يغطي العلبة')}}
  // من الألبوم أو بعد خلط عادي: زر «بمحلي» موجود، ويروح لأول علبة فاضية.
  await tap('.fNav [data-room=mix]');await p.waitForSelector('[data-pick="g:white"]');await S(()=>{/* بدون طلبية حفلة: إذا صادف السلايم طلبها يطلع زر الحفلة بدل «بمحلي» */const f=__sg.S.fac;if(f.pt){f.pt.z=2;f.pt.d=f.d.d}});await cook();assert.equal(await p.locator('[data-toshop]').count(),1);await tap('[data-toshop]');await p.waitForSelector('.mTub');assert.equal(await S(()=>__sg.S.fac.v.t.filter(Boolean).length),2);
  // مكينة فاضية بدون سلايمات: اللي يخلطه لها يروح لها.
  await S(()=>{__sg.S.sl=__sg.S.sl.filter(s=>s.big);__sg.S.coins=9000});await tap('[data-mroom=mach]');await p.waitForSelector('[data-lot="0"]');if(!await S(()=>__sg.S.fac.m.length)){await tap('[data-lot="0"]');await yes()}await p.waitForTimeout(150);await tap('.fLotB [data-lot="0"]');await p.waitForSelector('[data-pick="g:white"]');await cook();assert.deepEqual([await p.locator('[data-tomach]').count(),await p.locator('[data-toshop]').count()],[1,0]);await tap('[data-tomach]');await p.waitForSelector('[data-lot]');assert(await S(()=>!!__sg.S.fac.m[0].s));
  // السلايم الكبير: زر البيع للعملاق من مكانه.
  await tap('.fNav [data-room=book]');await tap('[data-huge="0"]');await p.waitForSelector('[data-togiant]');await fits('.fActs button','كبير');{const c=await coins();await touch('[data-togiant]');await p.waitForSelector('.fAsk [data-yes]');await yes();await p.waitForFunction(c=>__sg.S.coins>=c+100,c);assert.equal(await S(()=>__sg.S.sl.filter(s=>s.big).length),0)}
  // كل سلايم يكفي ٥ زباين: العلبة تفضى، وما ينحط نفسه مرة ثانية.
  await S(s=>{const S=__sg.S,v=S.fac.v;S.sl=[s];S.fac.d.v=0;v.t=[null,null,null,null];v.q=[]},L('jelly','#ff66aa',{m:'cat'}));await tap('.fNav [data-room=mix]');await tap('.fNav [data-room=mine]');await tap('[data-tub="0"]');await tap('[data-put="0:0"]');await p.waitForFunction(()=>__sg.S.fac.v.t[0]);assert.deepEqual(await S(()=>[__sg.S.fac.v.t[0].p,__sg.S.sl[0].lf]),[5,0]);
  await tap('[data-mroom=shelf]');await p.waitForSelector('[data-put].on');await tap('[data-put]');assert.equal(await S(()=>__sg.S.fac.v.t.filter(Boolean).length),1);await tap('.mSheet [data-shut]');
  for(let i=5;i;i--){await S(i=>{__sg.S.fac.v.q=[{i:300+i,s:0}]},i);await tap('[data-tub="0"]');await p.waitForFunction(n=>(__sg.S.fac.v.t[0]?.p||0)===n,i-1);await p.waitForTimeout(460)}
  await p.waitForTimeout(500);assert(clips.has('v-out'),tag+' صوت خلصت');assert.deepEqual(await S(()=>[__sg.S.fac.v.t[0],__sg.S.sl.length]),[null,1]);await tap('[data-tub="0"]');await p.waitForSelector('.mShelf.none .new');
  for(const k of ['v-mix','v-put','v-sell'])assert(clips.has(k),`${tag} ${k} ${[...clips]}`);
  assert.deepEqual(errors,[]);console.log(tag,'empty shelf, mix for my shop, put it, sell by touching the customer, machine, giant, five customers a slime OK');await ctx.close()
 }));await browser.close()
})().catch(e=>{console.error(e.message.slice(0,600),(e.stack||'').match(/shelf\.cjs:\d+/)?.[0]);process.exit(1)});
