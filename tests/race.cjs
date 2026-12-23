// اللعب مع الربع: أجهزة كثيرة بغرفة وحدة. يحتاج wrangler dev tests/plaza-worker.mjs على 8784. ما يلمس الموقع المنشور.
// node tests/race.cjs room | start | finish | leave   — كل جزء بروحه، والرسم بدقة صغيرة إلا مع SHOT.
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path'),assert=require('node:assert/strict'),R=path.join(__dirname,'..'),SHOT=process.env.SHOT,part=process.argv[2]||'room';
const BLANK='<!DOCTYPE html><html lang="ar" dir="rtl"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><style>html,body{margin:0;height:100%}</style><div id="obby"></div></html>';
const srv=http.createServer((q,s)=>{if(q.url==='/blank'){s.writeHead(200,{'Content-Type':'text/html'});return s.end(BLANK)}const f=path.join(R,decodeURIComponent(q.url.split('?')[0]));if(!f.startsWith(R)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){s.writeHead(404);return s.end()}s.writeHead(200,{'Content-Type':{'.html':'text/html','.mjs':'text/javascript','.js':'text/javascript'}[path.extname(f)]||'application/octet-stream'});s.end(fs.readFileSync(f))});
const LOOKS=[{},{skin:'#c58b5e',hood:false,hair:'#241038',cloth:'#ff4fa3',long:true,pet:'#ff8fd0'},{cloth:'#4b7bff',head:'bear',pat:'stars',pet:'#ffd23f'},{cloth:'#ff9f45',head:'bunny',hat:'crown',pet:'#b79bff'}],SIZES=[[390,844],[320,568],[820,1180],[844,390]],NAMES=['نورة','فهد','لولو',''];
(async()=>{await new Promise(r=>srv.listen(0,'127.0.0.1',r));const base=`http://127.0.0.1:${srv.address().port}`,url=`ws://127.0.0.1:8784/api/race?lab=${part}${Date.now()}`,errors=[],b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
try{
 const open=async i=>{const [w,h]=SIZES[i],c=await b.newContext({viewport:{width:w,height:h},hasTouch:true,isMobile:true,deviceScaleFactor:1}),p=await c.newPage();p.setDefaultTimeout(12000);p.on('pageerror',e=>errors.push(i+': '+e.message));await p.route('https://**',r=>r.abort());await p.goto(base+'/blank');
  await p.evaluate(async([url,look,nick,i,tiny])=>{if(tiny)Object.defineProperty(window,'devicePixelRatio',{value:.12});const {openObby}=await import('/obby/obby.mjs');window.__obby=openObby(document.getElementById('obby'),{look,muted:true,onFinish:()=>(window.finished=(window.finished||0)+1,['+10 ذهب']),friends:{url,nick,onNick:n=>window.nick=n,hello:async()=>({device:String(i).repeat(16)})}})},[url,LOOKS[i],NAMES[i],i,!SHOT]);return p};
 const text=p=>p.textContent('.obCard>div'),fits=p=>p.evaluate(()=>[...document.querySelectorAll('.ob button,.obPill,.obCrew li,.obCode')].filter(e=>e.offsetParent&&getComputedStyle(e).visibility!=='hidden').map(e=>[e.textContent.slice(0,14),e.getBoundingClientRect()]).filter(([,r])=>r.left<-1||r.right>innerWidth+1).map(x=>x[0]));
 const shot=async(p,n)=>SHOT&&p.screenshot({path:`${SHOT}/race-${n}.png`}),tap=(p,k)=>p.evaluate(k=>document.querySelector(`[data-ob=${k}]`).click(),k);
 const make=async p=>{await tap(p,'pals');await tap(p,'open');await p.waitForSelector('.obCode');return(await p.textContent('.obCode')).replace(/\D/g,'')},join=async(p,code)=>{await tap(p,'pals');await tap(p,'code');await p.fill('.obCard input',code);await tap(p,'enter')};
 const crowd=async n=>{const all=await Promise.all(Array.from({length:n},(_,i)=>open(i))),code=await make(all[0]);await Promise.all(all.slice(1).map(p=>join(p,code)));for(const p of all)await p.waitForFunction(n=>__obby.test.pals.size===n,n-1);return{all,code}},begun=ps=>Promise.all(ps.map(p=>p.waitForFunction(()=>__obby.test.race.on&&__obby.test.race.said===-1)));
 const land=(p,back=0)=>p.evaluate(back=>{const w=__obby.test.world,o=w.path.at(-1-back);Object.assign(w.p,{x:o.x,y:o.y+.2,z:o.z,vx:0,vy:0,vz:0,ground:-1})},back);

 if(part==='room'){
  const [a,k]=await Promise.all([open(0),open(1)]);await a.tap('[data-ob=pals]');await a.tap('[data-ob=open]');await a.waitForSelector('.obCode');const code=(await a.textContent('.obCode')).replace(/\D/g,'');assert.equal(code.length,6);assert(await a.isDisabled('[data-ob=begin]'));assert.match(await text(a),/نورة/);
  // رقم ناقص، رقم غلط، وبعده الصح بأرقام عربية.
  await k.tap('[data-ob=pals]');await k.tap('[data-ob=code]');await k.fill('.obCard input','123');await k.tap('[data-ob=enter]');assert.match(await k.textContent('.obNote'),/6/);await k.fill('.obCard input','999999');await k.tap('[data-ob=enter]');await k.waitForFunction(()=>/ما لقينا/.test(document.querySelector('.obNote').textContent));
  await k.fill('.obCard input',[...code].map(d=>'٠١٢٣٤٥٦٧٨٩'[d]).join(''));await k.tap('[data-ob=enter]');await k.waitForSelector('.obCode');await a.waitForFunction(()=>__obby.test.pals.size===1);assert(!await a.isDisabled('[data-ob=begin]'));assert.equal(await k.locator('[data-ob=begin]').count(),0);
  const [c,d]=await Promise.all([open(2),open(3)]);await join(c,code);await join(d,code);const all=[a,k,c,d];for(const p of all)await p.waitForFunction(()=>__obby.test.pals.size===3);await a.waitForTimeout(500);for(const [i,p] of all.entries()){assert.deepEqual(await fits(p),[],'lobby '+i);await shot(p,'lobby'+i)}
  // اللقب يتغير عند الكل.
  await tap(d,'name');await d.fill('.obCard input','رقمي 5');await tap(d,'named');await d.waitForFunction(()=>/أرقام/.test(document.querySelector('.obNote').textContent));await d.waitForTimeout(950);await d.fill('.obCard input','بدر');await tap(d,'named');await d.waitForSelector('.obCode');assert.equal(await d.evaluate(()=>nick),'بدر');await a.waitForFunction(()=>/بدر/.test(document.querySelector('.obCard').textContent));
  await tap(a,'pick1');await d.waitForFunction(()=>/معمل الحلاوة/.test(document.querySelector('.obCard').textContent));console.log('room by number, four devices, wrong numbers, nickname, stage OK')
 }
 if(part==='start'){
  const {all}=await crowd(3),[a,k,c]=all;await tap(a,'begin');for(const p of all)await p.waitForSelector('.ob.play .obCount.on');await shot(a,'count');
  // العد: محد يتحرك قبل «يلا»، ونفس وقت المنصات عند الكل.
  if(!SHOT){const z=await a.evaluate(()=>__obby.test.world.p.z);await a.keyboard.down('ArrowUp');await a.waitForTimeout(400);assert.equal(await a.evaluate(()=>__obby.test.world.p.z),z,'moved during the countdown');await a.keyboard.up('ArrowUp')}await begun(all);
  const times=await Promise.all(all.map(p=>p.evaluate(()=>__obby.test.world.t-(performance.now()-__obby.test.race.zero)/1000-10)));assert(times.every(t=>Math.abs(t)<.7),'clock '+times);
  for(const [i,p] of all.entries())await p.evaluate(async i=>{const {pilot}=await import('/tests/obby-pilot.mjs');__obby.test.pilot(pilot(__obby.test.world,{slip:i*.1}))},i);
  await a.waitForFunction(()=>[...__obby.test.pals.values()].some(f=>f.track.node>1));await shot(a,'run0');await shot(c,'run2');for(const [i,p] of all.entries())assert.deepEqual(await fits(p),[],'race '+i);
  await tap(k,'talk');await k.waitForTimeout(80);assert.deepEqual(await fits(k),[],'phrases');await shot(k,'talk');await tap(k,'say3');await a.waitForFunction(()=>[...__obby.test.pals.values()].some(f=>f.say));await shot(a,'bubble');
  // مكان صاحبي عندي قريب من مكانه الحقيقي.
  const id=await k.evaluate(()=>__obby.test.race.room.me);let gap=99;for(let i=0;i<10;i++){const [real,seen]=await Promise.all([k.evaluate(()=>{const p=__obby.test.world.p;return[p.x,p.y,p.z]}),a.evaluate(id=>__obby.test.pals.get(id).g.position.toArray(),id)]);gap=Math.min(gap,Math.hypot(...real.map((v,j)=>v-seen[j])));await a.waitForTimeout(100)}assert(gap<3,'friend drawn '+gap+' away');
  // تلفون انقفل ورجع بنص السباق.
  await c.evaluate(()=>__obby.test.link.look(false));await a.waitForFunction(()=>__obby.test.race.room.players.some(p=>p.off));await c.evaluate(()=>__obby.test.link.look(true));await a.waitForFunction(()=>!__obby.test.race.room.players.some(p=>p.off));
  console.log('countdown, shared clock, phrases, positions (nearest gap '+gap.toFixed(2)+' m) and locked phone OK')
 }
 if(part==='finish'){
  const {all}=await crowd(3),[a,k,c]=all;await tap(a,'begin');await begun(all);await a.waitForTimeout(6000);
  // الأول يوصل، والباقين للحين يركضون.
  await land(k);await k.waitForFunction(()=>__obby.test.race.ended&&document.querySelector('.obCrew.done'));await a.waitForFunction(()=>/وصل أول واحد/.test(document.querySelector('.obTip').textContent));await shot(k,'wait');assert.match(await text(k),/وصلت!/);assert.match(await text(k),/للحين يركض/);assert.equal(await k.evaluate(()=>__obby.test.race.room.players.find(p=>p.id===__obby.test.race.room.me).place),1);
  await land(c);await c.waitForFunction(()=>__obby.test.race.ended);await land(a);await Promise.all(all.map(p=>p.waitForFunction(()=>__obby.test.race.room.phase==='result'&&/سباق ثاني|يبدأ السباق/.test(document.querySelector('.obCard').textContent))));
  const order=await Promise.all(all.map(p=>p.evaluate(()=>__obby.test.race.room.players.map(q=>q.nick+q.place).join())));assert.equal(new Set(order).size,1);assert.match(order[0],/نورة3/);assert.match(order[0],/فهد1/);assert.match(order[0],/لولو2/);await a.waitForTimeout(1600);assert.deepEqual(await Promise.all(all.map(p=>p.evaluate(()=>finished))),[1,1,1]);assert.match(await text(k),/أنت الأول/);assert.match(await text(a),/الأول: فهد/);assert.match(await text(a),/\+10 ذهب/);
  for(const [i,p] of all.entries()){assert.deepEqual(await fits(p),[],'result '+i);await shot(p,'result'+i)}
  // سباق ثاني يبدأ نظيف.
  await tap(a,'begin');await begun(all);assert(await k.evaluate(()=>!__obby.test.world.won&&__obby.test.world.node===0&&!__obby.test.race.ended));console.log('places, waiting list, same order everywhere, one reward each, second race OK')
 }
 if(part==='leave'){
  const {all,code}=await crowd(3),[a,k,c]=all;await tap(a,'out');await a.waitForSelector('[data-ob=go0]');assert.equal(await a.evaluate(()=>__obby.test.pals.size),0);await k.waitForFunction(()=>__obby.test.pals.size===1&&document.querySelector('[data-ob=begin]')||__obby.test.race.room.host!==__obby.test.race.room.me);
  const host=await k.locator('[data-ob=begin]').count()?k:c,guest=host===k?c:k;await tap(host,'begin');await begun([k,c]);
  // متأخر يدخل بنص السباق وينتظر، واللي يطلع يلعب بروحه عادي.
  await join(a,code);await a.waitForFunction(()=>/السباق الجاي/.test(document.querySelector('.obNote')?.textContent));await tap(guest,'home');assert.match(await text(guest),/تطلع من السباق/);await tap(guest,'stay');await guest.waitForSelector('.ob.play');await tap(host,'home');await tap(host,'finish');await host.waitForFunction(()=>__obby.test.race.room.phase==='result');
  await tap(guest,'out');await tap(guest,'go0');await guest.waitForSelector('.ob.play:not(.race)');assert(await guest.isVisible('[data-ob=again]'));assert(!await guest.isVisible('[data-ob=talk]'));
  // صاحب الغرفة يطلّع لاعب، ولازم يأكد.
  await host.waitForFunction(()=>document.querySelectorAll('[data-ob=kick]').length===1);await tap(host,'kick');assert.match(await host.textContent('[data-ob=kick]'),/متأكد/);await tap(host,'kick');await a.waitForFunction(()=>/طلّعك/.test(document.querySelector('.obNote')?.textContent));console.log('host handover, late joiner, leaving, solo again and removal OK')
 }
 assert.deepEqual(errors,[])
}catch(e){console.log(part,errors.slice(0,5));throw e}finally{await b.close();srv.close()}})().catch(e=>{console.log(part,e.stack.slice(0,900));process.exit(1)});
