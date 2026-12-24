// زر التحديث: يعلّم بالنسخة الجديدة، يحفظ، يعيد الفتح على نفس الحساب، وما يعيد الفتح بدون نت.
const {chromium}=require('playwright'),fs=require('fs'),assert=require('node:assert/strict'),{execFileSync}=require('child_process');
const url='https://slime-giants.pages.dev/';
(async()=>{execFileSync('sh',['scripts/build.sh']);const built=fs.readFileSync('dist/index.html','utf8'),v=fs.readFileSync('dist/version.txt','utf8').trim();
 assert.match(v,/^\d+-\d+$/);assert.equal(built.replace(`const VER='${v}'`,"const VER='dev'"),fs.readFileSync('index.html','utf8'));
 const b=await chromium.launch(),errors=[];
 try{for(const [w,h] of [[320,660],[390,844],[820,1180]]){
  let now=v,page=v,offline=false,asked=0,loads=0;const c=await b.newContext({viewport:{width:w,height:h},hasTouch:true,isMobile:true,deviceScaleFactor:2}),p=await c.newPage();p.setDefaultTimeout(9000);p.on('pageerror',e=>errors.push(e.message));
  await p.route('**/*',r=>{const u=r.request().url().split('#')[0];if(u===url){loads++;return r.fulfill({body:built.replace(`const VER='${v}'`,`const VER='${page}'`),contentType:'text/html'})}if(u===url+'version.txt'){asked++;return offline?r.abort():r.fulfill({body:now+'\n',contentType:'text/plain'})}return r.abort()});
  await p.goto(url);await p.click('[data-isle=quick]');await p.waitForSelector('#hub.on');
  // حساب ثاني برمز سري: التحديث يرجّع نفس اللاعب بدون ما يختار.
  await p.click('#hub .mechip');await p.waitForSelector('#me.on');await p.click('#meSwitch');await p.click('[data-am=new]');await p.fill('#accName','second');await p.click('#accMake');await p.click('#avSave');await p.evaluate(()=>__sg.show('me'));await p.click('#meEdit');await p.fill('#edPin','1234');await p.click('#edSave');await p.evaluate(()=>__sg.show('hub'));
  await p.evaluate(()=>{Object.assign(__sg.S,{name:'عبدالرحمن',coins:12450,gems:620});__sg.show('hub')});await p.waitForTimeout(200);
  assert(await p.isVisible('#fresh'));assert.equal(await p.locator('#fresh.new').count(),0);assert(asked>0);
  const m=await p.evaluate(()=>{const q=[...document.querySelectorAll('#hub .bar>*')].filter(e=>e.offsetWidth).map(e=>[e.id||e.className,e.getBoundingClientRect()]);return{out:q.filter(([,r])=>r.left<-1||r.right>innerWidth+1).map(([n])=>n),hit:q.some(([,a],i)=>q.some(([,b],j)=>j>i&&a.left<b.right-1&&b.left<a.right-1)),scroll:document.documentElement.scrollWidth>innerWidth+1,row:document.querySelector('#hub .bar').offsetHeight,order:q.map(([n])=>n)}});
  assert.deepEqual([m.out,m.hit,m.scroll],[[],false,false],w+JSON.stringify(m));assert.equal(m.order[m.order.indexOf('fresh')+1],'gems');assert(m.row<75);
  if(process.env.SHOT)await p.screenshot({path:process.env.SHOT+`/up${w}.png`});
  // بدون نت: يبقى مكانه ويقول السبب.
  offline=true;let was=loads;await p.click('#fresh');await p.waitForSelector('#gtoast:has-text("تأكد من النت")');assert.equal(loads,was);assert.equal(await p.locator('#fresh.go').count(),0);offline=false;
  // نسخة جديدة: يعلّم أول ما يرجع اللاعب بعد خمس دقايق.
  now='999-1';await p.evaluate(()=>{const d=Date.now;Date.now=()=>d()+400000;__sg.show('hub')});await p.waitForSelector('#fresh.new');await p.waitForSelector('#gtoast:has-text("نزل تحديث جديد")');if(process.env.SHOT)await p.screenshot({path:process.env.SHOT+`/upnew${w}.png`});
  await p.evaluate(()=>{const d=Date.now;Date.now=()=>d()-400000});page=now;was=loads;await p.click('#fresh');await p.waitForSelector('#gtoast:has-text("تم التحديث")');assert.equal(loads,was+1);
  assert(await p.isVisible('#hub.on'));assert.deepEqual(await p.evaluate(()=>[__sg.S.coins,__sg.S.gems]),[12450,620]);assert.equal(await p.locator('#fresh.new').count(),0);
  // إعادة فتح عادية بعدها ترجع تطلب اختيار الحساب.
  await p.reload();await p.waitForSelector('#acc.on');await c.close()}
 assert.deepEqual(errors,[]);console.log('update button OK on three sizes')}finally{await b.close()}
})().catch(e=>{console.log(e.message.slice(0,700));process.exit(1)});
