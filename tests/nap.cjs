// وقت اللعب اللي يحدده ولي الأمر. بدون شبكة: node tests/nap.cjs ، والصور بـSHOT=مجلد
const {chromium}=require('playwright'),fs=require('fs'),assert=require('node:assert/strict');const url='https://slime-giants.pages.dev/',SHOT=process.env.SHOT,T0=Date.parse('2026-12-20T14:00:00+03:00');
(async()=>{const b=await chromium.launch(),errors=[];
const open=async(w,h)=>{const c=await b.newContext({viewport:{width:w,height:h},hasTouch:true,isMobile:true,deviceScaleFactor:1}),p=await c.newPage();p.setDefaultTimeout(9000);p.on('pageerror',e=>errors.push(e.message));await p.clock.install({time:T0});
 await p.route('**/*',r=>{const u=new URL(r.request().url());if(u.origin+'/'!==url)return r.abort();if(u.pathname==='/')return r.fulfill({path:'index.html',contentType:'text/html'});const f='.'+u.pathname;return !u.pathname.startsWith('/api/')&&/js$/.test(f)&&fs.existsSync(f)?r.fulfill({path:f,contentType:'text/javascript'}):r.abort()});
 await p.goto(url);await p.tap('[data-isle=quick]');await p.waitForSelector('#hub.on');return p};
const pt=p=>p.evaluate(()=>JSON.parse(JSON.stringify(__sg.S.pt??null))),asleep=p=>p.locator('#nap.on').count(),shot=(p,n)=>SHOT&&p.screenshot({path:`${SHOT}/nap-${n}.png`});
const pad=async(p,code)=>{for(const k of code)await p.tap(`#gov [data-key="${k}"]`);await p.clock.runFor(400)};
// يلعب: يلمس الشاشة كل دقيقة، والوقت يمشي.
const play=async(p,min)=>{for(let i=0;i<min;i++){await p.evaluate(()=>dispatchEvent(new Event('pointerdown')));await p.clock.runFor(60000)}};
const limit=async(p,m,code='2580')=>{await p.evaluate(()=>__sg.show('me'));await p.tap('#me [data-nap=open]');await p.tap(`#gov [data-nap=m${m}]`);await pad(p,code);assert.match(await p.textContent('#gov'),new RegExp(code))},home=p=>p.evaluate(()=>{document.querySelector('#gov').classList.remove('on');__sg.show('hub')});
const jobs={
 async day(){const p=await open(390,844);assert.equal(await pt(p),null);
  await p.evaluate(()=>__sg.show('me'));await p.tap('#me [data-nap=open]');await shot(p,'choose');await p.tap('#gov [data-nap=m30]');await shot(p,'pad');await pad(p,'2580');await shot(p,'set');const s=await pt(p);assert.equal(s.m,30);assert(!JSON.stringify(s).includes('2580'),'الرمز ما ينحفظ مكشوف');await home(p);
  await play(p,19);assert(await p.locator('#napHint').isHidden());await play(p,2);assert(await p.locator('#napHint').isVisible());assert.match(await p.textContent('#napHint'),/باقي (9|10) دقايق/);await shot(p,'hint');
  // محد يلعب: الوقت يوقف بعد ٣ دقايق.
  const used=()=>p.evaluate(()=>{const i=Object.keys(localStorage).find(k=>/^sg-nap-/.test(k)&&!/dev|try/.test(k));return JSON.parse(localStorage[i]).s});await p.clock.runFor(600000);const a=await used();await p.clock.runFor(600000);assert(Math.abs(await used()-a)<2);assert.equal(await asleep(p),0);
  await play(p,9);assert.equal(await asleep(p),1);await shot(p,'sleep');assert.equal(await p.locator('#nap [data-nap=switch]').count(),0);
  // إعادة فتح اللعبة ما تصحيه.
  await p.reload();await p.waitForSelector('#nap.on');
  // رمز غلط، وبعد خمس مرات ينتظر دقيقة.
  await p.tap('#nap [data-nap=open]');await pad(p,'1111');assert.match(await p.textContent('.napErr'),/مو صح/);for(let i=0;i<4;i++)await pad(p,'1112');await pad(p,'2580');assert.match(await p.textContent('.napErr'),/انتظر/);assert.equal(await asleep(p),1);await p.clock.runFor(61000);
  await pad(p,'2580');await shot(p,'menu');await p.tap('#gov [data-nap=x15]');await p.clock.runFor(1500);assert.equal(await asleep(p),0);await home(p);await play(p,14);assert.equal(await asleep(p),0);await play(p,2);assert.equal(await asleep(p),1);
  // باجر يصحى بروحه، بعد ٥ الفجر مو بنص الليل.
  await p.clock.setSystemTime(Date.parse('2026-12-21T01:00:00+03:00'));await p.clock.runFor(2000);assert.equal(await asleep(p),1);await p.clock.setSystemTime(Date.parse('2026-12-21T07:00:00+03:00'));await p.clock.runFor(2000);assert.equal(await asleep(p),0);await play(p,28);assert.equal(await asleep(p),0);await play(p,3);assert.equal(await asleep(p),1);
  // مفتوح اليوم، وبعدين بدون حد.
  await p.tap('#nap [data-nap=open]');await pad(p,'2580');await p.tap('#gov [data-nap=x1440]');await home(p);await play(p,40);assert.equal(await asleep(p),0);await p.evaluate(()=>__sg.show('me'));await p.tap('#me [data-nap=open]');await pad(p,'2580');await p.tap('#gov [data-nap=m0]');await p.evaluate(()=>document.querySelector('#gov').classList.remove('on'));assert.match(await p.textContent('#me [data-nap=open]'),/بدون حد/);
  await p.context().close();console.log('limit, idle time, wrong code, more time, next morning OK')},
 async round(){const p=await open(820,1180);await limit(p,30);await home(p);await p.evaluate(()=>{__sg.S.pt.u.by.ipad2=1770});await play(p,0);
  // الجولة اللي بدت تخلص أول، بعدها ينام. واللي ما تخلص حدها ٥ دقايق.
  await p.evaluate(()=>__sg.show('games'));await p.tap('[data-arc=stack]');await p.tap('#arcFree');await p.waitForSelector('.arcCanvas');for(let i=0;i<9;i++)await p.clock.runFor(4000);assert.equal(await p.evaluate(()=>document.body.classList.contains('arcOn')),true);assert.equal(await asleep(p),0);await p.clock.setSystemTime(await p.evaluate(()=>Date.now())+301000);await p.clock.runFor(2000);assert.equal(await asleep(p),1);assert.equal(await p.evaluate(()=>document.body.classList.contains('arcOn')),false);await shot(p,'pad820');
  // أخوه بنفس الجهاز ما يتأثر، وحساب جديد ينفتح للتحايل ينام.
  await p.evaluate(()=>{const k=Object.keys(localStorage).find(k=>{try{return Array.isArray(JSON.parse(localStorage[k]).list)}catch{return false}}),a=JSON.parse(localStorage[k]);a.list.push({...a.list[0],id:'old1',name:'سارة',created:1});a.list.push({...a.list[0],id:'new1',name:'جديد',created:Date.now()+1000});localStorage[k]=JSON.stringify(a)});await p.reload();await p.waitForSelector('#acc.on');assert.equal(await asleep(p),0);
  await p.getByText('سارة').first().tap();await p.waitForSelector('#hub.on');await p.clock.runFor(6000);assert.equal(await asleep(p),0);assert.equal(await pt(p),null);
  await p.evaluate(()=>__sg.show('me'));await p.tap('#meSwitch');await p.getByText('جديد',{exact:true}).first().tap();await p.waitForSelector('#nap.on');await p.tap('#nap [data-nap=switch]');await p.waitForSelector('#acc.on');assert.equal(await asleep(p),0);await p.getByText('جديد',{exact:true}).first().tap();await p.waitForSelector('#nap.on');
  await p.tap('#nap [data-nap=open]');await pad(p,'2580');await p.clock.runFor(1200);assert.equal(await asleep(p),0);await p.context().close();console.log('round ends first, siblings free, a new account does not dodge it OK')},
 async forgot(){const p=await open(320,568);await limit(p,60);await p.tap('#gov [data-close]');await p.tap('#me [data-nap=open]');await shot(p,'pad320');const over=await p.evaluate(()=>{const c=document.querySelector('#gov .card').getBoundingClientRect();return c.left<0||c.right>innerWidth});assert(!over);
  await p.tap('[data-nap=forgot]');await p.tap('[data-nap=ask]');assert.match(await p.textContent('#gov'),/24 ساعة/);await p.clock.setSystemTime(T0+864e5+6e5);await p.tap('#gov [data-close]');await p.tap('#me [data-nap=open]');await p.tap('[data-nap=forgot]');await pad(p,'7391');assert.match(await p.textContent('#gov'),/7391/);const s=await pt(p);assert.equal(s.m,60);assert(!s.f);
  // جهاز ثاني لنفس الحساب: وقته ينحسب معاه.
  await home(p);await p.evaluate(()=>{const u=__sg.S.pt.u;u.by.ipad2=3590});await play(p,1);assert.equal(await asleep(p),1);await shot(p,'sleep320');
  // بيانات خربانة ما توقف اللعبة.
  await p.evaluate(()=>{const k=Object.keys(localStorage).find(k=>/"pt":/.test(localStorage[k])),j=JSON.parse(localStorage[k]);j.pt={m:'x',k:7};localStorage[k]=JSON.stringify(j)});await p.reload();await p.waitForSelector('#hub.on');assert.equal(await pt(p),null);await p.context().close();console.log('forgotten code, second device, broken data OK')},
 async wide(){const p=await open(844,390);await limit(p,30);await home(p);await play(p,31);await shot(p,'sleep844');const r=await p.evaluate(()=>[...document.querySelectorAll('#nap svg,#nap h2,#nap button')].every(e=>{const r=e.getBoundingClientRect();return r.top>=0&&r.bottom<=innerHeight}));assert(r,'كلها داخل الشاشة');await p.tap('#nap [data-nap=open]');await shot(p,'pad844');await p.context().close();console.log('sideways phone OK')}};
try{const pick=process.argv[2];await Promise.all(Object.entries(jobs).filter(([k])=>!pick||k===pick).map(([,f])=>f()));assert.deepEqual(errors,[]);process.exit(0)}finally{if(errors.length)console.log(errors.slice(0,4))}
})().catch(e=>{console.log(e.message.slice(0,700),(e.stack||'').match(/nap\.cjs:\d+:\d+/g)?.slice(0,3).join(' '));process.exit(1)});
