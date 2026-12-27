// تحدّى صاحبك: طفلين بالمتصفح، والخادم بالذاكرة. node tests/duels.cjs [320x692|390x844|844x390|820x1180] [run|stage|track|obby|strip]. ما يلمس الموقع المنشور.
const {chromium}=require('playwright'),{DatabaseSync}=require('node:sqlite'),fs=require('fs'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const [W,H]=(process.argv[2]||'390x844').split('x').map(Number),part=process.argv[3]||'run',SHOT=process.env.SHOT,url='https://slime-giants.pages.dev/';
(async()=>{
 const db=new DatabaseSync(':memory:');db.exec(fs.readFileSync('schema.sql','utf8'));
 function prepare(q,args=[]){const st=db.prepare(q);return{bind:(...a)=>prepare(q,a),run:()=>st.run(...args),first:()=>st.get(...args),all:()=>({results:st.all(...args)})}}
 const env={GIFTS:{prepare,batch:jobs=>jobs.map(x=>x.run())}},worker=(await import('data:text/javascript;base64,'+fs.readFileSync('_worker.js').toString('base64'))).default,G=await import('../play/ghost.mjs');
 const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']}),errors=[],sockets=[];
 const open=async name=>{
  const c=await b.newContext({viewport:{width:W,height:H},hasTouch:true,isMobile:true,deviceScaleFactor:1,reducedMotion:'reduce'}),p=await c.newPage();p.voices=[];p.calls=[];p.setDefaultTimeout(25000);p.on('pageerror',e=>errors.push(e.message));p.on('dialog',d=>d.accept());if(!SHOT)await p.addInitScript(()=>Object.defineProperty(window,'devicePixelRatio',{value:.15}));
  await p.routeWebSocket(/.*/,s=>{sockets.push(s.url())});
  await p.route('**/*',async r=>{const u=new URL(r.request().url()),f='dist'+(u.pathname==='/'?'/index.html':u.pathname);if(u.origin+'/'!==url)return r.abort();
   if(u.pathname.startsWith('/api/')){const post=r.request().postData()||'';if(/crew/.test(u.pathname))p.calls.push(JSON.parse(post).action);const x=await worker.fetch(new Request(u.href,{method:'POST',headers:{Origin:url.slice(0,-1),'Content-Type':'application/json','Content-Length':String(Buffer.byteLength(post))},body:post}),env);return r.fulfill({status:x.status,contentType:'application/json',body:await x.text()})}
   const m=/^\/guide\/say\/([\w-]+)\.mp3$/.exec(u.pathname);if(m)p.voices.push(m[1]);if(u.pathname==='/obby-pilot')return r.fulfill({path:'tests/obby-pilot.mjs',contentType:'text/javascript'});return fs.existsSync(f)&&fs.statSync(f).isFile()?r.fulfill({path:f,contentType:/js$/.test(f)?'text/javascript':/html$/.test(f)?'text/html':/mp3$/.test(f)?'audio/mpeg':'application/octet-stream'}):r.fulfill({status:404,body:''})});
  await p.goto(url,{waitUntil:'domcontentloaded'});await p.tap('[data-isle=quick]');await p.waitForSelector('#hub.on');
  await p.tap('#hub .mechip');await p.waitForSelector('#meBody [data-go=hub]');await p.evaluate(()=>document.querySelectorAll('.meFold').forEach(d=>d.open=true));await p.tap('#linkCloud');await p.fill('#regName',name);await p.tap('#createCloud');await p.waitForSelector('#meSince bdi');p.id=await p.innerText('#meSince bdi');
  await p.tap('#meBody [data-go=hub]');await p.waitForSelector('#hub.on');return p};
 const shot=async(p,n)=>{if(SHOT)await p.screenshot({path:`${SHOT}/du-${W}-${n}.png`})},tap=async(p,s)=>{const l=p.locator(s).first();await l.scrollIntoViewIfNeeded();await l.tap()},rest=p=>p.waitForTimeout(620),got=()=>db.prepare('SELECT game,stage,seed,score,length(path) len,result FROM duels').all();
 // كل زر قد إصبع طفل، وداخل الشاشة.
 const fits=async(p,box,n)=>assert.deepEqual(await p.evaluate(q=>[...document.querySelectorAll(q+' button')].filter(e=>e.offsetParent).map(e=>[e.id||e.className||e.textContent,e.getBoundingClientRect()]).filter(([,r])=>r.left<-1||r.right>innerWidth+1||r.width<40||r.height<40).map(([k])=>k).concat(document.documentElement.scrollWidth>innerWidth+1?['wide']:[]),box),[],n);
 try{
  const [a,k]=[await open('نورة'),await open('فهد')];
  // الربع: موافقة الأهل من أول تحدي عند الأول، والثاني من صفحة ربعي.
  const on=async p=>{await tap(p,'#hub [data-club=open]:visible');await tap(p,'[data-club=on]');await p.waitForSelector('[data-paladd]');await tap(p,'#worldBack');await p.waitForSelector('#hub.on')};await on(k);
  // جولة لاعب آلي: ينط قبل كل عائق، ويوقف بعد كم متر.
  const run=async(p,far,fast=5)=>{await p.waitForFunction(()=>document.querySelector('#arcBox .arcCanvas')?.state?.()?.jump);
   await p.evaluate(([far,fast])=>{const cv=document.querySelector('#arcBox .arcCanvas'),g=cv.state(),hop=()=>['pointerdown','pointerup'].forEach(k=>cv.dispatchEvent(new PointerEvent(k,{bubbles:true,clientX:innerWidth/2,clientY:innerHeight/2,pointerId:1}))),step=g.step.bind(g);
    g.step=(dt,on)=>{for(let k=0;k<fast*2&&!g.over;k++){if(!far||g.x<far*20){const q=g.items.find(q=>!q.off&&['puddle','box','tall'].includes(q.t)&&q.x+q.w>g.x);const d=q?q.x-g.x:1e4;if(q&&g.ground&&d<g.speed*.24)hop();else if(q&&q.t==='tall'&&g.jumps===1&&g.v>-120&&d<g.speed*.2)hop()}step(dt/2,on)}};hop()},[far,fast])};
  const over=(p,q='.arcCard.end')=>p.waitForSelector(q,{timeout:90000});
  const send=async(p,first=true)=>{await rest(p);await fits(p,'.arcCard.end','end card');await tap(p,'[data-daring]');if(first){await tap(p,'#palsYes');await p.waitForSelector('.palAdd');db.prepare('INSERT INTO bonds(a,b,sender,accepted) VALUES(?,?,?,1)').run(...[a.id,k.id].sort(),a.id);await p.waitForSelector('.palGot canvas',{timeout:15000});await tap(p,'#gov [data-close]')}await p.waitForSelector('.duPick [data-to]');await fits(p,'#gov','picker');await shot(p,'who');await tap(p,'.duPick [data-to]');await p.waitForSelector('.duPick .sent');await tap(p,'#gov [data-close]')};
  const inbox=async p=>{await p.evaluate(()=>__sg.show('hub'));await p.waitForSelector('#hub [data-duel]');await fits(p,'#hub .duelSlot','strip')};
  const game=async p=>{if(part==='run'||part==='strip'){await p.evaluate(()=>__sg.arc('run',true,0));await run(p,60)}
   if(part==='stage'){await p.evaluate(()=>__sg.arc('run',true,1));await tap(p,'.arcGoal');await run(p,0)}
   if(part==='track'){await p.evaluate(()=>__sg.arc('track',true,1));await race(p,.4)}
   if(part==='obby'){await p.evaluate(()=>__sg.arc('obby'));await p.waitForSelector('.ob [data-ob=go0]');await tap(p,'.ob [data-ob=go0]');await jump(p)}};
  const race=async(p,skill)=>{await p.waitForFunction(()=>document.querySelector('.v3Lap'),null,{timeout:30000});await p.waitForFunction(()=>document.querySelector('#arcBox canvas')?.state?.()?.me);await p.evaluate(s=>{const r=document.querySelector('#arcBox canvas').state(),step=r.step.bind(r);let real=0;r.step=(dt,on)=>{for(let i=0;i<14&&!r.over;i++){if(r.t>0&&i===0)r.steer(s);step(dt,on)}}},skill)};
  const jump=async p=>{await p.waitForSelector('.ob.play');return p.evaluate(async()=>{const {pilot}=await import('/obby-pilot'),t=__sg.game.test;t.pilot(pilot(t.world));for(let k=0;k<200&&!t.world.won;k++){t.frame(.25);if(k%4===3)await new Promise(r=>setTimeout(r))}t.pilot(null);return t.world.won})};
  await game(a);
  if(part==='obby'){await a.waitForSelector('[data-ob=dare]');await rest(a);await shot(a,'obby-end');await tap(a,'[data-ob=dare]');await tap(a,'#palsYes');await a.waitForSelector('.palAdd');db.prepare('INSERT INTO bonds(a,b,sender,accepted) VALUES(?,?,?,1)').run(...[a.id,k.id].sort(),a.id);await a.waitForSelector('.palGot canvas',{timeout:15000});await tap(a,'#gov [data-close]');await tap(a,'.duPick [data-to]');await a.waitForSelector('.duPick .sent');await tap(a,'#gov [data-close]')}
  else{await over(a);await shot(a,part+'-end');await send(a)}
  assert(['du-send','du-who','du-sent'].every(v=>a.voices.includes(v)),a.voices.join());const [d]=got();assert.equal(d.game,{stage:'run',strip:'run'}[part]||part);assert(d.score>0&&d.len>=6&&d.len<G.MOST,JSON.stringify(d));if(part==='stage')assert.equal(d.stage,1);console.log('sent',JSON.stringify(d));
  // عند صاحبه: الشريط بالرئيسية وبقايمة الألعاب، وضغطة وحدة تدخله اللعبة والشبح جنبه.
  await inbox(k);assert.match(await k.innerText('#hub [data-duel]'),/نورة/);assert(k.voices.includes('du-in'));await shot(k,'strip');
  if(part==='strip'){
   await k.evaluate(()=>__sg.show('games'));await k.waitForSelector('#plaza [data-duel]');await shot(k,'strip-games');await tap(k,'#plaza [data-noduel]');await k.waitForFunction(()=>!document.querySelector('[data-duel]'));await k.evaluate(()=>__sg.show('hub'));assert.equal(await k.locator('[data-duel]').count(),0);assert.equal(got().length,1,'«مو الحين» ما يمسح التحدي');
   // راح من الخادم: الشريط يختفي بروحه.
   db.exec('DELETE FROM duels');await k.reload();await k.waitForSelector('#hub.on');await k.waitForTimeout(500);assert.equal(await k.locator('[data-duel]').count(),0)
  }else{
   await tap(k,'#hub [data-duel]');assert.equal(await k.locator('.arcCard.end').count(),0);
   const play=async(good,fast)=>{if(part==='run')await run(k,good?95:30,fast);if(part==='stage'){await tap(k,'.arcGoal');await run(k,0)}if(part==='track')await race(k,good?.4:6);if(part==='obby')await jump(k)};
   if(part==='run'){// يخسر أول، ويعيد ويفوز.
    await k.waitForFunction(()=>document.querySelector('#arcBox .arcCanvas')?.state?.()?.jump);await k.waitForTimeout(300);await shot(k,'run-start');await play(false,1);await k.waitForTimeout(1800);await shot(k,'run-ghost');await k.waitForSelector('#duAgain',{timeout:30000});await rest(k);await fits(k,'#gov','lose card');await shot(k,'lose');assert.equal(got()[0].result,null,'الخسارة ما تنحسب لين يقول خلاص');assert(k.voices.includes('du-lose'));await tap(k,'#duAgain');await k.waitForTimeout(300)
   }
   if(part==='track'){await k.waitForFunction(()=>document.querySelector('.v3Lap'),null,{timeout:30000});if(SHOT){await k.waitForTimeout(6500);await shot(k,'track-ghost')}}
   if(part==='obby'){await k.waitForSelector('.ob.play');await k.evaluate(()=>{const t=__sg.game.test;t.frame(2.2)});await k.waitForTimeout(200);await shot(k,'obby-ghost');assert.equal(await k.evaluate(()=>__sg.game.test.ghost?.g.visible),true);const far=await k.evaluate(()=>{const g=__sg.game.test.ghost.g.position,a=g.clone();__sg.game.test.frame(1);return a.distanceTo(g)});assert(far>1,'الشبح واقف '+far)}
   await play(true);await k.waitForSelector('.duVs',{timeout:90000});await rest(k);await fits(k,'#gov','win card');await shot(k,'win');const mine=await k.evaluate(()=>!!document.querySelector('#duReply'));
   if(!mine)await tap(k,'#duStop');else assert.match(await k.innerText('#gov .trNews'),/20/);
   await k.waitForTimeout(400);const r=got()[0];assert(r.result>0);assert.equal(mine,r.result>=r.score);if(part==='run')assert(mine,'سبق صاحبه');console.log('played',r.score,r.result,mine?'won':'lost');
   if(mine){await tap(k,'#duReply');await k.waitForFunction(()=>!document.querySelector('#gov.on'));assert.equal(got().length,2,'الرد راح')}
   // الأول يشوف النتيجة مرة وحدة، والرد بعدها.
   await inbox(a);assert.match(await a.innerText('#hub [data-duel]'),/فهد/);assert(a.voices.includes('du-back'));await shot(a,'back-strip');await tap(a,'#hub [data-duel]');await a.waitForSelector('.duVs');await rest(a);await fits(a,'#gov','answer card');await shot(a,'answer');await a.waitForTimeout(200);assert.equal(got().filter(x=>x.result!==null).length,0,'النتيجة انمسحت بعد ما انشافت');
   await tap(a,'#gov [data-close]');if(mine){await a.waitForSelector('#hub [data-duel]');assert.match(await a.innerText('#hub [data-duel]'),/يتحداك/)}else assert.equal(await a.locator('#hub [data-duel]').count(),0)
  }
  assert.deepEqual(errors,[]);assert.deepEqual(sockets,[]);console.log('duels',W+'x'+H,part,'OK')
 }catch(e){console.error(e,errors);process.exitCode=1}
 await b.close()
})();
