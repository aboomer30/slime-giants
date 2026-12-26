// محلات الربع: الشارع، زيارة المحل، القلب، والزباين اللي تجيبهم القلوب. حسابات وهمية وقاعدة بالذاكرة، بدون أي خدمة برّا.
// node tests/street.cjs [390x844]   SHOT=مجلد للصور
const {chromium}=require('playwright'),{DatabaseSync}=require('node:sqlite'),fs=require('fs'),path=require('path'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const root=path.join(__dirname,'..'),dist=path.join(root,'dist'),url='https://slime-giants.pages.dev/',SHOT=process.env.SHOT;
const mime={html:'text/html',mjs:'text/javascript',js:'text/javascript',mp3:'audio/mpeg',png:'image/png',txt:'text/plain'};
const sizes=[[320,568],[390,844],[820,1180],[1180,820],[844,390]].filter(s=>!process.argv[2]||process.argv[2]===s.join('x'));
(async()=>{
 const worker=(await import('data:text/javascript;base64,'+fs.readFileSync(path.join(root,'_worker.js')).toString('base64'))).default,browser=await chromium.launch();
 try{await Promise.all(sizes.map(async([w,h])=>{
  const tag=`${w}x${h}`,db=new DatabaseSync(':memory:');db.exec(fs.readFileSync(path.join(root,'schema.sql'),'utf8'));
  const prepare=(q,args=[])=>{const st=db.prepare(q);return{bind:(...a)=>prepare(q,a),run:()=>st.run(...args),first:()=>st.get(...args),all:()=>({results:st.all(...args)})}},env={GIFTS:{prepare,batch:jobs=>jobs.map(x=>x.run())}};
  const send=(route,body)=>worker.fetch(new Request(url.slice(0,-1)+route,{method:'POST',headers:{Origin:url.slice(0,-1),'Content-Type':'application/json','Content-Length':String(Buffer.byteLength(body))},body}),env);
  const make=async(nick,shop)=>{const auth=crypto.randomBytes(32).toString('hex'),k=n=>crypto.randomBytes(n).toString('hex');for(const [r,d] of [['save',{rev:0,body:k(64),op:k(16)}],['panel',{rev:1,stats:{done:1,made:1,sold:0,coins:1,gems:0,items:[]},received:[]}]])assert.equal((await send('/api/cloud/'+r,JSON.stringify({auth,...d}))).status,200);
   const call=async(action,d={})=>{const r=await send('/api/cloud/crew',JSON.stringify({auth,action,home:{shop},...d}));return{status:r.status,...await r.json().catch(()=>({}))}},face={b:'round',ey:'round',hd:'cat',mo:'smile',hn:'',out:'hoodie',hat:'',acc:'',sk:1,hc:2,col:3};assert.equal((await call('on',{card:{nick,face}})).status,200);return{player:(await call('list')).id,call}};
  const L=(t,c,x={})=>({t,c,seed:7,g:[['gl_star','#ffffff',0]],...x}),{weekOf}=await import(path.join(root,'factory/rules.mjs')),week=weekOf(Math.floor((Date.now()+108e5)/864e5)),one=await make('فستق',{k:3,st:'royal',l:4,w:week,n:12,pl:'sea',t:[L('jelly','#ff5c8a',{m:'cat',e:'joy'}),L('glitter','#8b5cff',{m:'heart'}),null,L('butter','#ffd23f',{m:'star',h:['bow']})],b:L('fluffy','#5fd0ff',{big:100,m:'bear',e:'joy'})}),two=await make('توت',{k:1,st:'mint',w:week,n:30,pl:'park',t:[L('clear','#5ef0bf'),null,null,null],b:null}),three=await make('لوز');
  const ctx=await browser.newContext({viewport:{width:w,height:h},hasTouch:true,isMobile:true,reducedMotion:'reduce',locale:'ar-KW'}),p=await ctx.newPage(),errors=[],clips=new Set;let net=true;p.setDefaultTimeout(12000);p.on('pageerror',e=>errors.push(e.message));p.on('dialog',d=>d.accept());
  await p.route('**/*',async r=>{const u=new URL(r.request().url());if(u.origin+'/'!==url)return r.abort();if(u.pathname.startsWith('/api/')){if(!net)return r.abort();const x=await send(u.pathname,r.request().postData()||'{}');return r.fulfill({status:x.status,contentType:'application/json',body:await x.text()})}
   const f=path.join(dist,u.pathname==='/'?'index.html':u.pathname);if(u.pathname.includes('/say/')){clips.add(path.basename(f,'.mp3'));assert(fs.existsSync(f),'صوت ناقص '+f)}return fs.existsSync(f)?r.fulfill({contentType:mime[f.split('.').pop()]||'application/octet-stream',body:fs.readFileSync(f)}):r.fulfill({status:404,body:''})});
  const S=(f,a)=>p.evaluate(f,a),tap=q=>p.locator(q).first().dispatchEvent('click'),shot=async n=>{if(SHOT)await p.screenshot({path:`${SHOT}/${w}-${n}.png`});assert(await S(()=>document.documentElement.scrollWidth<=innerWidth),tag+' '+n+' عريض')};
  const fits=async(q,what)=>{const all=await p.locator(q).all();assert(all.length,tag+' '+what+' ناقص');for(const b of all){const r=await b.boundingBox();assert(r&&r.x>=-1&&r.x+r.width<=w+1&&r.y>=-1&&r.y+r.height<=h+1,`${tag} ${what} خارج الشاشة ${JSON.stringify(r)}`);assert(r.width>=43&&r.height>=43,`${tag} ${what} صغير ${JSON.stringify(r)}`)}};
  await p.goto(url);await p.tap('[data-isle=quick]');await p.waitForFunction(()=>window.__sg?.S);
  // بدون حساب وبدون ربع: صورة وزر «ضيف»، ومحلي يفتح عادي.
  await S(()=>{__sg.S.coins=5000;__sg.S.tour=9;__sg.show('street')});await p.waitForSelector('[data-addpal]');await fits('.sNone button','زر');await shot('none');await tap('.mBack');await p.waitForSelector('.mStreet');await fits('.mStreet','زر الشارع');
  await S(()=>__sg.show('me'));await S(()=>document.querySelectorAll('.meFold').forEach(d=>d.open=true));await tap('#linkCloud');await p.fill('#regName','street-kid');await tap('#createCloud');await p.waitForSelector('#meSince bdi');const id=(await p.innerText('#meSince bdi')).trim();
  // يوافقون الأهل، ويضيف اثنين من ثلاثة: الثالث ما عنده محل فما يطلع بالشارع.
  await S(()=>__sg.show('hub'));await p.locator('#hub [data-club=open]:visible').first().dispatchEvent('click');await tap('[data-club=on]');await p.waitForSelector('[data-paladd]');
  const me=db.prepare("SELECT player FROM crew WHERE enabled=1 AND player NOT IN(?,?,?)").get(one.player,two.player,three.player).player;assert(id.includes(me)||me.length===10);
  for(const f of [one,two,three]){const [a,b]=[me,f.player].sort();db.prepare('INSERT INTO bonds(a,b,sender,accepted) VALUES(?,?,?,1)').run(a,b,me)}
  await S(()=>__sg.show('street'));await p.waitForSelector('.sCard[data-visit]');assert.equal(await p.locator('.sCard[data-visit]').count(),2);assert.equal(await p.locator('.sCard.me').count(),1);await p.waitForTimeout(250);await shot('town');
  // كأس الأسبوع: الأكثر بيع أول، والميداليات للي باع بس، ونجوم المحل الفخم تبين. وأسبوع قديم ما ينحسب.
  assert.deepEqual(await S(()=>[...document.querySelectorAll('.sCard')].map(b=>[b.querySelector('span').textContent.trim(),b.querySelector('.sMed')?.textContent||'',b.querySelector('.sStar')?.textContent||''])).then(l=>l.slice(0,2).concat([l[2].slice(1)])),[['توت','🥇',''],['فستق','🥈','⭐⭐⭐⭐⭐ 4'],['','']]);assert.equal(await p.locator('.sCup').count(),1);
  db.prepare("UPDATE crew SET home=json_set(home,'$.shop.w',?) WHERE player=?").run(week-1,two.player);await S(()=>__sg.show('hub'));await S(()=>__sg.show('street'));await p.waitForSelector('.sCard[data-visit]');await p.waitForFunction(()=>document.querySelector('.sCard span').textContent.trim()==='فستق');assert.equal(await p.locator('.sMed').count(),0,'واحد بس باع: بدون ميدالية');
  // الزيارة والقلب: مرة باليوم، ويوصل صاحبه.
  const at=await S(n=>[...document.querySelectorAll('.sCard[data-visit]')].find(b=>b.textContent.includes(n)).dataset.visit,'فستق');await tap(`[data-visit="${at}"]`);await p.waitForSelector('[data-love].hint');await fits('.mBar button','زر الزيارة');await p.waitForTimeout(300);await shot('visit');
  assert.match(await p.innerText('.sName'),/فستق/);await tap('[data-love]');await p.waitForSelector('[data-love].done');await p.waitForTimeout(350);await shot('heart');await p.waitForFunction(()=>/1/.test(document.querySelector('.sName em').textContent));assert.equal(db.prepare('SELECT n FROM hearts WHERE target=? AND sender=?').get(one.player,me).n,1);
  await tap('[data-love]');await p.waitForTimeout(200);assert.equal(db.prepare('SELECT n FROM hearts WHERE target=?').get(one.player).n,1);assert.equal((await one.call('pulse')).loves,1);
  const box=await p.locator('.mStage canvas').boundingBox();await p.touchscreen.tap(box.x+box.width/2,box.y+box.height*.9);
  await tap('[data-next]');await p.waitForSelector('[data-love].hint');assert.match(await p.innerText('.sName'),/توت/);
  // النت راح: القلب يرجع مثل ما كان، بدون حساب غلط.
  net=false;await tap('[data-love]');await p.waitForSelector('[data-love]:not(.done)');await p.waitForFunction(()=>/0/.test(document.querySelector('.sName em').textContent));net=true;assert.equal(db.prepare('SELECT count(*) n FROM hearts WHERE target=?').get(two.player).n,0);
  // محل خربان من الخادم ما يطيّح الصفحة.
  db.prepare("UPDATE crew SET home=json_set(home,'$.shop',json(?)) WHERE player=?").run(JSON.stringify({k:2,st:'zz',pl:5,t:[{c:'#ff0000',t:'zz'},7],b:{c:1}}),two.player);await tap('.mBar [data-street]');await p.waitForSelector('.sCard[data-visit]');assert.equal(await p.locator('.sCard[data-visit]').count(),2);
  // محلي مفتوح، وصلته ٣ قلوب: يجونه ٣ زباين مرة وحدة، والرقم يبين.
  await tap('.sCard.me');await p.waitForSelector('[data-kiosk]');await tap('[data-kiosk]');await p.waitForFunction(()=>__sg.S.fac.v.k===1||document.querySelector('.fAsk [data-yes]'));if(await S(()=>!__sg.S.fac.v.k))await tap('.fAsk [data-yes]');await p.waitForFunction(()=>__sg.S.fac.v.k===1);
  await S(()=>{__sg.S.fac.v.t[0]={c:'#ff5c8a',t:'jelly',g:[],seed:3,m:'cat'}});
  for(const f of [one,two,three])assert.equal((await f.call('heart',{to:me})).status,200);await S(()=>{__sg.S.fac.v.q=[]});await tap('.fNav [data-room=book]');await S(()=>__sg.show('street'));await p.waitForSelector('.sCard.me');assert.match(await p.innerText('.sCard.me em'),/3/);await S(()=>{__sg.S.fac.v.q=[]});await tap('.sCard.me');await p.waitForSelector('.mStreet u');
  assert.match(await p.innerText('.mStreet u'),/3/);const v=await S(()=>JSON.parse(JSON.stringify({q:__sg.S.fac.v.q.length,hs:__sg.S.fac.v.hs,h:__sg.S.fac.d.h})));assert.deepEqual([v.hs,v.h,v.q>=3],[3,3,true],tag+JSON.stringify(v));await p.waitForTimeout(900);await shot('loved');await fits('.mStreet','زر الشارع');
  // نفس القلوب ما تنحسب مرتين، وشغلي يوصل للربع مثل ما هو.
  await S(()=>__sg.show('street'));await p.waitForSelector('.sCard.me');await tap('.sCard.me');await p.waitForSelector('.mStreet u');assert.equal(await S(()=>__sg.S.fac.d.h),3);assert.equal((await one.call('list')).friends[0].home.shop.k,1);
  // من صفحة ربعي: زر محله يفتح الشارع عنده.
  await S(()=>__sg.show('hub'));await p.locator('#hub [data-club=open]:visible').first().dispatchEvent('click');await p.waitForSelector(`[data-club=shop][data-peer="${one.player}"]`);await shot('friends');await tap(`[data-club=shop][data-peer="${one.player}"]`);await p.waitForSelector('.sName');assert.match(await p.innerText('.sName'),/فستق/);
  await tap('.mBar [data-party]');await p.waitForSelector('[data-pt=open]');for(const k of ['v-nopal','v-street','v-visit','v-heart','v-hearts'])assert(clips.has(k),tag+' صوت '+k);
  assert.deepEqual(errors,[]);await ctx.close();console.log(tag,'friends street: visit, one heart a day, customers from hearts, no net, bad data OK')
 }))}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});
