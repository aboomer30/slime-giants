// المالك يخلي العيال ربع من لوحته: قاعدة بيانات بالذاكرة، بدون أي اتصال بالخدمة المنشورة.
// الاستخدام: node tests/mates.cjs [عرضxطول] [مجلد الصور]
const {chromium}=require('playwright'),{DatabaseSync}=require('node:sqlite'),fs=require('fs'),assert=require('node:assert/strict'),crypto=require('crypto');
const url='https://slime-giants.pages.dev/',[W,H]=(process.argv[2]||'390x844').split('x').map(Number),out=process.argv[3];
(async()=>{
 const db=new DatabaseSync(':memory:');db.exec(fs.readFileSync('schema.sql','utf8'));
 const wrap=q=>({bind:(...a)=>({first:()=>db.prepare(q).get(...a),run:()=>db.prepare(q).run(...a),all:()=>({results:db.prepare(q).all(...a)})}),first:()=>db.prepare(q).get(),run:()=>db.prepare(q).run(),all:()=>({results:db.prepare(q).all()})});
 const env={GIFTS:{prepare:wrap,batch:async jobs=>jobs.map(j=>j.run())}},worker=(await import('data:text/javascript;base64,'+fs.readFileSync('_worker.js').toString('base64'))).default;
 const secret=crypto.randomBytes(32).toString('hex'),sha=x=>crypto.createHash('sha256').update(x).digest('hex');db.prepare('INSERT INTO admins(device) VALUES(?)').run(sha('device:'+secret));
 const call=async(path,data,cookie='')=>{const post=JSON.stringify(data);return worker.fetch(new Request(url+'api/'+path,{method:'POST',headers:{Origin:url.slice(0,-1),'Content-Type':'application/json','Content-Length':String(Buffer.byteLength(post)),cookie},body:post}),env)};
 const boss=async(d,status=200)=>{const r=await call('friends',d,'__Host-sgOwner='+secret);assert.equal(r.status,status,JSON.stringify(d));return r.json()};
 const b=await chromium.launch(),errors=[];
 const page=async(admin,name)=>{
  const ctx=await b.newContext({viewport:{width:W,height:H},hasTouch:true,isMobile:true,locale:'ar-KW'});if(admin)await ctx.addCookies([{name:'__Host-sgOwner',url,value:secret,secure:true,httpOnly:true,sameSite:'Strict'}]);
  const p=await ctx.newPage();p.setDefaultTimeout(9000);p.on('pageerror',e=>errors.push(e.message));await p.addLocatorHandler(p.locator('#gov.on #wearNow'),()=>p.evaluate(()=>document.querySelector('#gov').classList.remove('on')));
  await p.route('**/*',async r=>{const q=r.request(),u=q.url().split('#')[0];if(u===url||u===url+'admin')return r.fulfill({path:u===url?'index.html':'admin.html',contentType:'text/html'});if(!u.startsWith(url+'api/')||q.method()!=='POST')return r.abort();
   const x=await call(u.slice((url+'api/').length),q.postDataJSON(),(await ctx.cookies(url)).map(c=>c.name+'='+c.value).join('; '));return r.fulfill({status:x.status,contentType:'application/json',body:await x.text()})});
  await p.goto(url+(admin?'admin':''),{waitUntil:'domcontentloaded'});
  if(name){await p.fill('#accName',name);await p.click('#accMake');await p.click('#avSave');await p.waitForSelector('#hub.on');await p.waitForFunction(()=>__sg.S._sync?.rev&&!__sg.S._sync.dirty);
   for(let i=0;i<40&&!db.prepare('SELECT 1 FROM player_profiles p JOIN names n USING(account) WHERE n.name=?').get(name);i++)await p.waitForTimeout(150)}return p};
 try{
  const kids=await Promise.all(['نجمة','قمر','شمس'].map(n=>page(false,n))),id=n=>db.prepare('SELECT player FROM player_profiles JOIN names USING(account) WHERE name=?').get(n).player,[A,B,C]=['نجمة','قمر','شمس'].map(id),count=()=>db.prepare('SELECT count(*) AS n FROM bonds WHERE accepted=1').get().n;
  // الخدمة: للمالك بس، وما تقبل غلط.
  assert.equal((await call('friends',{})).status,403);assert.equal((await call('friends',{op:'link',players:[A,B]})).status,403);
  for(const bad of [[A],[A,A],[A,'x'],'x',Array(25).fill(A).map((v,i)=>String(i).padStart(10,'0'))])await boss({op:'link',players:bad},400);await boss({op:'link',players:[A,'0000000000']},409);await boss({op:'x'},400);await boss({op:'unlink',a:A},400);assert.equal(count(),0);
  // اللوحة: يختار اثنين ويضغط.
  const o=await page(true);const asks=[];o.on('dialog',d=>{asks.push(d.message());d.accept()});const chip=n=>o.locator('#mateRows button',{hasText:n});
  await chip('شمس').waitFor();assert.equal(await o.isDisabled('#mateGo'),true);await chip('نجمة').click();assert.equal(await o.isDisabled('#mateGo'),true);assert.equal(await o.locator('.mate.pal').count(),0);await chip('قمر').click();assert.equal(await chip('قمر').getAttribute('aria-pressed'),'true');
  if(out){await o.locator('#mates').scrollIntoViewIfNeeded();await o.screenshot({path:out+'/mates-'+W+'.png'})}
  await o.click('#mateGo');await o.waitForSelector('#mateNote:has-text("صاروا ربع")');assert.equal(count(),1);assert.equal(await o.innerText('#pairCount'),'1');assert.deepEqual(asks,[]);assert.equal(await o.evaluate(()=>document.documentElement.scrollWidth-innerWidth),0);
  // اختار واحد: ربعه من قبل عليهم علامة، وإذا كلهم ربع الزر يقول. والمسح ينظف الاختيار.
  await chip('نجمة').click();assert.deepEqual(await o.locator('.mate.pal').allInnerTexts().then(l=>l.length),1);await chip('قمر').click();assert.equal(await o.isDisabled('#mateGo'),true);assert.match(await o.innerText('#mateGo'),/من قبل/);await o.click('#mateNone');assert.equal(await o.locator('.mate[aria-pressed=true]').count(),0);
  // عند الطفل: «ربعي» تتفعل بروحها، ويشوف ربيعه، ويزور بيته حتى لو ربيعه ما فتح اللعبة بعد.
  const [a,k]=kids;await a.reload({waitUntil:'domcontentloaded'});if(await a.locator('[data-acc]').count())await a.locator('[data-acc]').first().click();await a.waitForFunction(()=>__sg.S?.isle?.social===true);
  await a.evaluate(()=>document.querySelector('#tiles [data-club=open]').click());await a.waitForSelector('.friendCard [data-club=visit]');assert.equal(await a.locator('article.friendCard').count(),1);await a.click('.friendCard [data-club=visit]');await a.waitForSelector('#friendHouse');await a.waitForTimeout(250);assert(!/ما تمت/.test(await a.evaluate(()=>[...document.querySelectorAll('#gtoast,#ptoast')].map(e=>e.textContent).join())),'house');assert(await a.evaluate(()=>{const c=document.querySelector('#friendHouse'),d=c.getContext('2d').getImageData(0,0,c.width,c.height).data,s=new Set();for(let i=0;i<d.length;i+=3996)s.add(d[i]>>5<<6|d[i+1]>>5<<3|d[i+2]>>5);return s.size>12}),'empty house');await a.click('#gov [data-close]');
  if(out)await a.screenshot({path:out+'/mates-kid-'+W+'.png'});assert(!/مؤسس|الإدارة/.test(await a.innerText('#worldBody')));
  // الثالث كان مسكر الربع: يسأل المالك أول، والحظر يبقى حظر.
  db.prepare('INSERT INTO crew(player,enabled) VALUES(?,0)').run(C);assert.deepEqual(await boss({op:'link',players:[A,C]}),{off:[C]});assert.equal(count(),1);db.prepare('INSERT INTO plaza_blocks(actor,peer) VALUES(?,?)').run(C,B);
  for(const n of ['نجمة','قمر','شمس'])await chip(n).click();assert.match(await o.innerText('#mateGo'),/3 كلهم.*2 يديدة/);await o.click('#mateGo');await o.waitForSelector('#mateNote:has-text("حاظر")');assert.equal(asks.length,1);assert.match(asks[0],/شمس.*مسكرة/);assert.equal(count(),2);
  assert.equal(db.prepare('SELECT enabled FROM crew WHERE player=?').get(C).enabled,1);await boss({op:'link',players:[A,B]});assert.equal(count(),2);
  await o.locator('#mates > details').evaluate(d=>d.open=true);assert.equal(await o.locator('#pairRows article').count(),3);const row=o.locator('#pairRows article',{has:o.locator('b',{hasText:'شمس'})});await row.locator('summary').click();await row.locator('button').click();await o.waitForSelector('#mateNote:has-text("انفصلوا")');assert.equal(count(),1);assert.equal(await o.locator('#pairRows article').count(),2);
  // مراحل العيال باللوحة: الاسم ورابط اللعب، والإخفاء يشيلها عن الكل ويرجعها.
  const put=db.prepare("INSERT INTO kid_maps(player,code,nick,face,day) VALUES(?,?,?,'{}',1)");put.run(A,'da5b5c5d5h5','لقب');put.run(B,'na5b5c5d5h5','');await o.click('#checkMaps');await o.waitForSelector('#mapRows article');assert.equal(await o.locator('#mapRows article').count(),2);const lv=o.locator('#mapRows article',{hasText:'نجمة'});assert.match(await lv.innerText(),/لقبه لقب/);assert.equal(await lv.locator('a').getAttribute('href'),'/#map=da5b5c5d5h5');
  if(out){await o.locator('#kidmaps').scrollIntoViewIfNeeded();await o.screenshot({path:out+'/kidmaps-'+W+'.png'})}
  await lv.locator('button').click();await o.locator('#mapRows article',{hasText:'مخفية'}).waitFor();assert.equal(db.prepare('SELECT hidden FROM kid_maps WHERE player=?').get(A).hidden,1);await lv.locator('button').click();await o.waitForFunction(()=>!/مخفية/.test(document.querySelector('#mapRows').textContent));assert.equal(await o.evaluate(()=>document.documentElement.scrollWidth-innerWidth),0);
  assert.deepEqual(errors,[]);console.log(W+'x'+H,'owner links friends, child sees them, refusal, blocks and undo OK')
 }finally{await b.close()}
})().catch(e=>{console.error(e.message.slice(0,600),e.stack.split('\n').filter(l=>l.includes('mates.cjs:')).slice(0,2));process.exit(1)});
