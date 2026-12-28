// صفحة الألعاب بالأقسام: node tests/games.cjs <المقاس>. ما يلمس الموقع المنشور.
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),assert=require('node:assert/strict');
const [size='390x844']=process.argv.slice(2),[W,H]=size.split('x').map(Number),SHOT=process.env.SHOT,url='https://slime-giants.pages.dev/';
(async()=>{const b=await chromium.launch(),errors=[],said=[];const c=await b.newContext({viewport:{width:W,height:H},hasTouch:true,isMobile:true,deviceScaleFactor:SHOT?2:1}),p=await c.newPage();p.setDefaultTimeout(9000);p.on('pageerror',e=>errors.push(e.message));
 await p.route('**/*',r=>{const u=new URL(r.request().url());if(u.origin+'/'!==url)return r.abort();if(u.pathname==='/')return r.fulfill({path:'index.html',contentType:'text/html'});const f='.'+u.pathname;if(/^\/guide\/say\//.test(u.pathname))said.push(path.basename(f,'.mp3'));if(!u.pathname.startsWith('/api/')&&fs.existsSync(f)&&fs.statSync(f).isFile())return r.fulfill({path:f,contentType:/js$/.test(f)?'text/javascript':f.endsWith('mp3')?'audio/mpeg':'application/octet-stream'});return r.abort()});await p.routeWebSocket(/.*/,ws=>ws.close());
 const shot=n=>SHOT&&p.screenshot({path:`${SHOT}/games-${W}-${n}.png`,fullPage:true}),fits=async n=>{assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),n+' too wide');
   const bad=await p.evaluate(()=>[...document.querySelectorAll('#pgPanel button')].filter(e=>{const r=e.getBoundingClientRect();return r.height<44||r.width<44||e.scrollWidth>e.clientWidth+1}).map(e=>e.textContent.trim().slice(0,20)+' '+Math.round(e.getBoundingClientRect().width)+'x'+Math.round(e.getBoundingClientRect().height)));assert.deepEqual(bad,[],n)};
 const ids=()=>p.evaluate(()=>[...document.querySelectorAll('.arcList .duo')].map(d=>d.querySelector('.with').dataset.party)),tab=async k=>{await p.tap(`.gTabs [data-gt=${k}]`);await p.waitForFunction(k=>document.querySelector(`.gTabs [data-gt=${k}]`).getAttribute('aria-selected')==='true',k)};
 try{
  await p.goto(url);await p.tap('[data-isle=quick]');await p.waitForSelector('#hub.on');await p.evaluate(()=>document.querySelector('#gov')?.classList.remove('on'));
  await p.tap('#tiles [data-go=games]');await p.waitForSelector('.gTabs');await fits('you');await shot('you');
  // طفل يديد: لعبة اليوم، ٤ يبدأ فيهم، ولعبتين يجربهم.
  const free=l=>l.filter(k=>!['winter','freej','ramadan'].includes(k)),snow=await p.evaluate(()=>__sg.wint().on);let l=await ids();assert.equal(l.includes('winter'),snow,'season on top');l=free(l);assert.equal(l.length,7);assert.equal(l[1],'obby');assert((await p.textContent('.arcList')).includes('ابدأ'));
  // كل قسم فيه ألعابه، ولا لعبة ناقصة ولا مكررة، وكل واحد له صوت.
  const all=[];for(const k of ['go','fast','think','art','table']){await tab(k);const n=await ids();assert(n.length>=3,k);all.push(...n);await fits(k);await shot(k);await p.waitForTimeout(60);assert(said.includes('gt-'+k),'voice '+k);assert(fs.existsSync('guide/say/gt-'+k+'.mp3'))}
  assert.equal(new Set(all).size,all.length,'no game twice');const g=await p.evaluate(()=>{__sg.show('games','you');return +document.querySelector('.allGames i').textContent});assert.equal(g,all.length);
  await p.tap('.allGames');await p.waitForFunction(()=>!document.querySelector('.allGames'));assert.deepEqual((await ids()).sort(),[...all].sort());await fits('all');
  const known=(await p.evaluate(()=>__sg.pals())).filter(id=>!['freej','ramadan','slime','park'].includes(id)&&(id!=='winter'||snow));for(const id of known)assert(all.includes(id),id+' has no place');
  // اللي يلعبه أكثر يطلع أول، والرجوع من اللعبة يرجعه لنفس القسم.
  await tab('think');await p.tap('.arcList [data-arc=math]');await p.waitForSelector('.smap');await p.tap('#arcBack');await p.waitForSelector('.arcList');assert.equal(await p.getAttribute('.gTabs [data-gt=think]','aria-selected'),'true');
  await p.evaluate(()=>{__sg.rec.length=0;for(const k of ['cook','abc','abc','sea','abc','sea','t7'])__sg.played(k);__sg.show('games','you')});l=free(await ids());assert.deepEqual(l.slice(1,5),['abc','sea','ludo','cook']);assert((await p.textContent('.arcList')).includes('اللي تحبها'));await fits('liked');await shot('liked');
  // لعبة طاولة تنفتح من «لك»، وتنحسب.
  await p.tap('.arcList [data-pg=make][data-val="7"]');await p.waitForSelector('[data-pg=start]');assert.equal(await p.evaluate(()=>__sg.rec.at(-1)),'t7');await p.tap('#sqBack');await p.waitForSelector('.gTabs');
  await p.evaluate(()=>{for(let i=0;i<40;i++)__sg.played('run')});assert.equal(await p.evaluate(()=>__sg.rec.length),24);assert.equal(await p.evaluate(()=>JSON.stringify(__sg.S).includes('"rec"')),false);
  assert.deepEqual(errors,[]);console.log('Games page',size,all.length,'games in 5 groups OK')
 }catch(e){console.error(size,errors,e);process.exitCode=1}finally{await b.close()}})();
