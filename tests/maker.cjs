// ابنِ مرحلتك بالمتصفح: node tests/maker.cjs build | build2 | room | game | scan. الغرف تحتاج الخدمة المحلية 8784. ما يلمس الموقع المنشور.
const {chromium}=require('playwright'),WS=require('ws'),fs=require('fs'),os=require('os'),path=require('path'),assert=require('node:assert/strict'),jsQR=require('jsqr'),{PNG}=require('pngjs');
const more=process.argv[2]==='build2',part=more?'build':process.argv[2]||'build',SHOT=process.env.SHOT,url='https://slime-giants.pages.dev/',lab='made'+Date.now(),GL=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'],reel=path.join(os.tmpdir(),'sg-map-'+process.pid+'.y4m');
const BLANK='<!DOCTYPE html><html lang="ar" dir="rtl"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><style>html,body{margin:0;height:100%}</style><div id="obby"></div></html>';
function film(shot){const png=PNG.sync.read(shot),W=1280,H=960,y=Buffer.alloc(W*H,70),c=Buffer.alloc(W*H/2,128),k=700/png.width;for(let j=0;j<700;j++)for(let i=0;i<700;i++){const q=(Math.min(png.height-1,Math.floor(j/k))*png.width+Math.floor(i/k))*4;y[(120+j)*W+290+i]=Math.round(16+.859*(.299*png.data[q]+.587*png.data[q+1]+.114*png.data[q+2]))}const frame=Buffer.concat([Buffer.from('FRAME\n'),y,c]);fs.writeFileSync(reel,Buffer.concat([Buffer.from(`YUV4MPEG2 W${W} H${H} F10:1 Ip A1:1 C420\n`),...Array(4).fill(frame)]))}
const read=shot=>{const p=PNG.sync.read(shot);return jsQR(new Uint8ClampedArray(p.data),p.width,p.height)?.data};
(async()=>{const b=await chromium.launch({args:GL}),errors=[],asked=[],voices=[];let cam;
 const open=async(on,w,h,at='blank')=>{const c=await on.newContext({viewport:{width:w,height:h},hasTouch:true,isMobile:true,deviceScaleFactor:1}),p=await c.newPage();p.setDefaultTimeout(12000);p.on('pageerror',e=>errors.push(e.message));if(!SHOT)await p.addInitScript(()=>Object.defineProperty(window,'devicePixelRatio',{value:.15}));
  await p.route('**/*',r=>{const u=new URL(r.request().url());if(u.origin+'/'!==url)return r.abort();if(u.pathname==='/blank')return r.fulfill({body:BLANK,contentType:'text/html'});if(u.pathname==='/')return r.fulfill({path:'index.html',contentType:'text/html'});const f='.'+u.pathname;if(/^\/guide\/say\//.test(u.pathname))voices.push(path.basename(f,'.mp3'));
   if((/^\/(obby|play|plaza|tests|factory|guide\/say)\/[\w.-]+$/.test(u.pathname)||/^\/(qr\.js|scan\.js|scan\.wasm)$/.test(u.pathname))&&fs.existsSync(f))return r.fulfill({path:f,contentType:/js$/.test(f)?'text/javascript':f.endsWith('wasm')?'application/wasm':f.endsWith('mp3')?'audio/mpeg':'application/octet-stream'});if(u.pathname.startsWith('/api/'))asked.push(u.pathname);return r.abort()});
  await p.routeWebSocket(/\/api\/race$/,ws=>{const o=new WS(`ws://127.0.0.1:8784/api/race?lab=${lab}`),wait=[];o.on('open',()=>wait.splice(0).forEach(m=>o.send(m)));o.on('message',m=>ws.send(String(m)));o.on('close',()=>ws.close().catch(()=>{}));o.on('error',()=>{});ws.onMessage(m=>o.readyState===1?o.send(m):wait.push(m));ws.onClose(()=>o.close())});
  await p.goto(url+at);if(at==='blank')await p.evaluate(async i=>{const {openObby}=await import('/obby/obby.mjs');window.said=[];window.__obby=openObby(document.getElementById('obby'),{muted:true,voice:k=>k&&said.push(k),onFinish:()=>(window.paid=(window.paid||0)+1,['+10 ذهب']),friends:{url:'wss://slime-giants.pages.dev/api/race',nick:['نورة','فهد','لولو'][i],hello:async()=>({device:String(i).repeat(16)})}})},(open.n=(open.n??-1)+1)%3);return p};
 const shot=(p,n)=>SHOT&&p.screenshot({path:`${SHOT}/maker-${n}.png`}),tap=(p,k)=>p.tap(k),bit=(p,k)=>p.tap(`[data-bit=${k}]`),go=(p,k)=>p.tap(`[data-mk=${k}]`),bits=p=>p.evaluate(()=>(window.__obby||__sg.game).test.maker.bits.join('')),text=p=>p.textContent('.obCard>div');
 const fits=p=>p.evaluate(()=>[...document.querySelectorAll('.ob button,.obPill,.obCard.on>div')].filter(e=>e.offsetParent&&getComputedStyle(e).visibility!=='hidden').map(e=>[e.dataset.mk||e.dataset.bit||e.dataset.ob||e.className,e.getBoundingClientRect()]).filter(([,r])=>r.left<-1||r.right>innerWidth+1||r.top<-1||r.bottom>innerHeight+1).map(([n])=>n));
 // اللاعب الآلي يخلص المرحلة بنفس أزرار اللاعب.
 const win=p=>p.evaluate(async()=>{const {pilot}=await import('/tests/obby-pilot.mjs'),t=(window.__obby||__sg.game).test;t.pilot(pilot(t.world));for(let k=0;k<120&&!t.world.won;k++){t.frame(.5);if(k%10===9)await new Promise(r=>setTimeout(r))}t.pilot(null);return t.world.won});
try{
 if(part==='build'){
  const one=async([w,h])=>{
   const p=await open(b,w,h);await tap(p,'[data-ob=mine]');assert.deepEqual(await fits(p),[],w+' list');assert.equal(await p.locator('.obDel').count(),0);await tap(p,'[data-ob=slot0]');await p.waitForSelector('.ob.make');assert.deepEqual(await fits(p),[],w+' builder');
   // كل زر قد إصبع طفل، وما يغطي القطعة اللي توها انحطت.
   const small=await p.evaluate(()=>[...document.querySelectorAll('.obMake button')].filter(e=>{const r=e.getBoundingClientRect();return r.width<40||r.height<44}).map(e=>e.dataset.mk||e.dataset.bit));assert.deepEqual(small,[],w+' small buttons');
   // فاضية: التجربة والأسهم ما تسوي شي.
   for(const k of ['play','share','undo','left','up'])await go(p,k);assert(await p.isVisible('.obMakeBits'));assert.equal(await bits(p),'');
   await bit(p,'a');await bit(p,'d');await go(p,'right');await go(p,'right');await bit(p,'g');await go(p,'left');await go(p,'up');assert.equal(await bits(p),'a5d6g7');await go(p,'down');await go(p,'down');assert.equal(await bits(p),'a5d6g1');await go(p,'right');
   await p.waitForTimeout(700);const seen=await p.evaluate(()=>{const t=__obby.test,box=document.querySelector('.obMakeBox').getBoundingClientRect();return{feet:t.feet(),panel:box.top,top:document.querySelector('.obMakeTop').getBoundingClientRect().bottom}});assert(seen.feet<seen.panel-8&&seen.feet>seen.top+40,w+' last piece hidden '+JSON.stringify(seen));await shot(p,w+'-three');
   for(const k of 'bcefh')await bit(p,k);assert.equal(await bits(p),'a5d6g2b5c5e5f5h5');await go(p,'undo');await go(p,'sky');await p.waitForTimeout(300);await shot(p,w+'-many');
   await go(p,'play');await p.waitForSelector('.ob.play:not(.make)');assert(await win(p),w+' own stage');await p.waitForSelector('.obCard.on [data-ob=edit]');await p.waitForTimeout(550);assert.deepEqual(await fits(p),[],w+' result');await shot(p,w+'-won');assert.equal(await p.evaluate(()=>window.paid),undefined,'made stages give no gold');
   await tap(p,'[data-ob=edit]');await p.waitForSelector('.ob.make');assert.equal(await bits(p),'a5d6g2b5c5e5f5');await go(p,'play');await p.waitForSelector('.ob.play');await tap(p,'.obTop [data-ob=home]');await p.waitForSelector('.ob.make');await go(p,'exit');await p.waitForSelector('.obDel');assert.deepEqual(await fits(p),[],w+' saved list');await shot(p,w+'-list');return p};
  // build صغير وبالعرض ومعه الحدود، وbuild2 باقي المقاسات.
  if(more){await one([390,844]);await one([820,1180]);await one([1180,820]);console.log('phone and iPad sizes OK');return process.exitCode=0}
  await one([844,390]);const p=await one([320,568]);
  // الامتلاء، والحفظ بعد إعادة الفتح، والمسح يحتاج ضغطتين.
  await tap(p,'[data-ob=slot1]');for(let i=0;i<17;i++)await bit(p,'abcdefgh'[i%8]);assert.equal((await bits(p)).length,30);assert((await p.evaluate(()=>said)).includes('b-full'));for(const k of ['b-open','b-move','b-try','b-more'])assert((await p.evaluate(()=>said)).includes(k),k);
  await go(p,'share');await p.waitForSelector('[data-ob=host]');await tap(p,'[data-ob=edit]');await go(p,'exit');const kept=await p.evaluate(()=>JSON.parse(localStorage.getItem('sg-obby-maps')));assert.equal(kept[0],'sa5d6g2b5c5e5f5');assert.equal(kept[1].length,31);assert.equal(kept[2],'');
  await tap(p,'[data-ob=del1]');assert.equal(await p.locator('.obDel').count(),2);await tap(p,'[data-ob=del1]');assert.equal(await p.locator('.obDel').count(),1);
  // حفظ مخرب أو قديم ما يوقف اللعبة.
  await p.evaluate(()=>localStorage.setItem('sg-obby-maps','["da5a5a5x",{"a":1},"da9a9a9"]'));await tap(p,'[data-ob=menu]');await tap(p,'[data-ob=mine]');assert.equal(await p.locator('.obDel').count(),1);console.log('small and sideways: tap, arrows, undo, sky, play to the end, save, delete, limits OK')
 }
 if(part==='room'){
  const [a,k]=await Promise.all([open(b,390,844),open(b,820,1180)]);await tap(a,'[data-ob=mine]');await tap(a,'[data-ob=slot0]');for(const x of 'ace')await bit(a,x);await go(a,'left');await go(a,'share');await tap(a,'[data-ob=host]');await a.waitForSelector('.obCode');const code=await a.textContent('.obCode'),made='da5c5e4';
  await a.waitForFunction(m=>__obby.test.race.room.map===m,made);await tap(k,'[data-ob=pals]');await k.fill('.obCard input',code);for(const p of [a,k])await p.waitForFunction(()=>__obby.test.pals.size===1);await k.waitForFunction(m=>__obby.test.world.stage.made===m,made);assert.match(await text(k),/بناها واحد منكم/);assert.equal(await k.locator('.obOne svg').count(),1);
  assert.equal(await a.locator('.obPick [aria-pressed=true]').count(),1);assert.equal(await a.locator('.obPick .obMap[aria-pressed=true]').count(),1);for(const p of [a,k])assert.deepEqual(await fits(p),[]);await shot(a,'host');await shot(k,'guest');
  // يغير لمرحلة جاهزة ويرجع لمرحلته.
  await tap(a,'[data-ob=pick1]');await k.waitForFunction(()=>!__obby.test.world.stage.made&&/معمل/.test(document.querySelector('.obCard').textContent));await tap(a,'[data-ob=my0]');await k.waitForFunction(()=>__obby.test.world.stage.made);
  await tap(a,'[data-ob=begin]');for(const p of [a,k])await p.waitForFunction(()=>__obby.test.race.on&&__obby.test.race.said===-1);await k.waitForTimeout(300);await shot(k,'race');for(const [p,slip] of [[a,0],[k,.4]])await p.evaluate(async slip=>{const {pilot}=await import('/tests/obby-pilot.mjs');__obby.test.pilot(pilot(__obby.test.world,{slip}))},slip);
  for(const p of [a,k])await p.waitForFunction(()=>__obby.test.race.room.phase==='result',null,{timeout:40000});const places=await a.evaluate(()=>__obby.test.race.room.players.map(p=>p.place).sort().join());assert.equal(places,'1,2');assert.equal(await a.evaluate(()=>window.paid),undefined);await shot(a,'places');
  // مرحلة جاهزة بعدها تعطي ذهبها عادي، والطلعة ترجع للقائمة.
  await tap(a,'[data-ob=out]');await a.waitForSelector('[data-ob=mine]');console.log('built stage raced by two from one button OK')
 }
 if(part==='game'){
  // لاعب بحساب: تنحفظ مع حسابه، وترجع بعد إعادة الفتح، وما تزيد الذهب.
  const p=await open(b,390,844,'');await tap(p,'[data-isle=quick]');await p.waitForSelector('#hub.on');await p.evaluate(()=>__sg.show('games'));await tap(p,'[data-arc=obby]');await p.waitForSelector('.ob h1');await tap(p,'[data-ob=mine]');assert(await p.isVisible('[data-ob=peek]'));await tap(p,'[data-ob=slot2]');for(const x of 'dbh')await bit(p,x);const gold=await p.evaluate(()=>__sg.S.coins);
  assert.deepEqual(await p.evaluate(()=>__sg.S.maps),['','','dd5b5h5']);await go(p,'play');assert(await win(p));await p.waitForSelector('[data-ob=give]');await p.waitForTimeout(550);assert.equal(await p.evaluate(()=>__sg.S.coins),gold);
  await tap(p,'[data-ob=give]');await p.waitForSelector('.obQr canvas');await p.waitForTimeout(150);assert.deepEqual(await fits(p),[]);assert.equal(read(await p.locator('.obQr canvas').screenshot()),url+'#map=dd5b5h5');await shot(p,'give');
  await p.waitForFunction(()=>Object.keys(localStorage).some(k=>(localStorage.getItem(k)||'').includes('dd5b5h5')));await p.reload();await p.waitForFunction(()=>window.__sg?.S?.maps?.[2]==='dd5b5h5'||document.querySelector('[data-acc],#acc.on'));
  assert(['b-build','b-open','b-d','b-move','b-try','b-share'].every(k=>voices.includes(k)),'voices '+voices);
  // الضيف بدون حساب يفتح رابط المرحلة ويلعبها على طول. والرابط الغلط ما يفتح شي غريب.
  const g=await open(b,820,1180,'#map=na5e5c4');await g.waitForFunction(()=>window.__sg?.game?.test?.world.stage.made==='na5e5c4'&&document.querySelector('.ob.play'));assert.equal(new URL(g.url()).hash,'');assert(await win(g));await g.waitForSelector('[data-ob=again]');assert.equal(await g.locator('[data-ob=give],[data-ob=edit]').count(),0);
  const bad=await open(b,390,844,'#map=zz99zz99');await bad.waitForTimeout(700);assert.equal(await bad.locator('.ob.play').count(),0);console.log('saved with the player, no gold, code and link play for a guest OK')
 }
 if(part==='scan'){
  const a=await open(b,390,844,'#games'),made='sa5b6c4d5e5f9h5a1b2c3a5a5a5a5a5';await a.evaluate(m=>localStorage.setItem('sg-obby-maps',JSON.stringify([m])),made);await tap(a,'[data-arc=obby]');await a.waitForSelector('.ob h1');await tap(a,'[data-ob=mine]');await tap(a,'[data-ob=slot0]');await go(a,'share');await a.waitForSelector('.obQr canvas');await a.waitForTimeout(200);film(await a.locator('.obQr canvas').screenshot());
  cam=await chromium.launch({args:[...GL,'--use-fake-ui-for-media-stream','--use-fake-device-for-media-stream','--use-file-for-fake-video-capture='+reel]});
  const k=await open(cam,820,1180,'#games');await tap(k,'[data-arc=obby]');await k.waitForSelector('.ob h1');await tap(k,'[data-ob=mine]');await tap(k,'[data-ob=peek]');await k.waitForFunction(m=>__sg.game.test.world.stage.made===m&&document.querySelector('.ob.play'),made);assert.equal(await k.isVisible('#gov.on'),false);assert(await k.evaluate(()=>!document.querySelector('#scanCam')?.srcObject?.getTracks().some(t=>t.readyState==='live')));
  // كود مرحلة بمكان كود غرفة: رسالة بدون دخول.
  await tap(k,'.obTop [data-ob=home]');await k.waitForSelector('[data-ob=menu]');await tap(k,'[data-ob=menu]');await tap(k,'[data-ob=pals]');await tap(k,'[data-ob=scan]');await k.waitForSelector('#scanNote:has-text("مو كود غرفة")');console.log('longest stage code scanned by the camera, camera closed, wrong code explained OK')
 }
 assert.deepEqual(errors,[]);assert.deepEqual(asked,[])
}catch(e){console.log(part,errors.slice(0,4));throw e}finally{await cam?.close();await b.close();fs.rmSync(reel,{force:true})}process.exit(0)})().catch(e=>{console.log(part,e.stack.slice(0,900));process.exit(1)});
