// كل الألعاب مع الربع بالمتصفح: node tests/party.cjs play | new | track | seek | ball | show | park | hunt | table | host | routes | sizes | wide | four | scan.
// يحتاج الخدمة المحلية 8784 مع --var RACE_FAST:6 (وseek وball وshow وpark وhunt يحتاجون 2). ما يلمس الموقع المنشور.
const {chromium}=require('playwright'),WS=require('ws'),fs=require('fs'),os=require('os'),path=require('path'),assert=require('node:assert/strict'),{PNG}=require('pngjs');
const part=process.argv[2]||'play',SHOT=process.env.SHOT,url='https://slime-giants.pages.dev/',lab='party'+part+Date.now(),GL=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'],reel=path.join(os.tmpdir(),'sg-party-'+process.pid+'.y4m');
function film(shot){const png=PNG.sync.read(shot),W=1280,H=960,y=Buffer.alloc(W*H,70),c=Buffer.alloc(W*H/2,128),k=700/png.width;for(let j=0;j<700;j++)for(let i=0;i<700;i++){const q=(Math.min(png.height-1,Math.floor(j/k))*png.width+Math.floor(i/k))*4;y[(120+j)*W+290+i]=Math.round(16+.859*(.299*png.data[q]+.587*png.data[q+1]+.114*png.data[q+2]))}const frame=Buffer.concat([Buffer.from('FRAME\n'),y,c]);fs.writeFileSync(reel,Buffer.concat([Buffer.from(`YUV4MPEG2 W${W} H${H} F10:1 Ip A1:1 C420\n`),...Array(4).fill(frame)]))}
(async()=>{const b=await chromium.launch({args:GL}),errors=[],asked=[],voices=[];let cam;
 const open=async(w,h,{hash='',player=true,on=b}={})=>{const c=await on.newContext({viewport:{width:w,height:h},hasTouch:true,isMobile:true,deviceScaleFactor:1}),p=await c.newPage();p.setDefaultTimeout(9000);p.on('pageerror',e=>errors.push(e.message));if(!SHOT)await p.addInitScript(()=>Object.defineProperty(window,'devicePixelRatio',{value:.3}));
  await p.route('**/*',r=>{const u=new URL(r.request().url());if(u.origin+'/'!==url)return r.abort();if(u.pathname==='/')return r.fulfill({path:'index.html',contentType:'text/html'});const f='.'+u.pathname;if(/^\/guide\/say\//.test(u.pathname))voices.push(path.basename(f,'.mp3'));
   if(u.pathname.startsWith('/api/')){asked.push(u.pathname);return r.abort()}if(fs.existsSync(f)&&fs.statSync(f).isFile())return r.fulfill({path:f,contentType:/js$/.test(f)?'text/javascript':f.endsWith('wasm')?'application/wasm':f.endsWith('mp3')?'audio/mpeg':'application/octet-stream'});return r.abort()});
  await p.routeWebSocket(/\/api\/race$/,ws=>{const o=p.sock=new WS(`ws://127.0.0.1:8784/api/race?lab=${lab}`),wait=[];o.on('open',()=>wait.splice(0).forEach(m=>o.send(m)));o.on('message',m=>ws.send(String(m)));o.on('close',()=>ws.close().catch(()=>{}));o.on('error',()=>{});ws.onMessage(m=>o.readyState===1?o.send(m):wait.push(m));ws.onClose(()=>o.close())});
  await p.goto(url+hash);if(player){await p.tap('[data-isle=quick]');await p.waitForFunction(()=>window.__sg.S)}if(!hash){await p.evaluate(()=>__sg.show('games'));await p.waitForSelector('.palsTop')}return p};
 const tap=(p,k)=>p.tap(k),shot=(p,n)=>SHOT&&p.screenshot({path:`${SHOT}/party-${n}.png`}),count=(p,k)=>p.locator(k).count(),coins=p=>p.evaluate(()=>__sg.S?.coins);
 const host=async(p,sel='.palsTop')=>{await tap(p,sel);await tap(p,'[data-pt=open]');await p.waitForSelector('.ptCode');return p.textContent('.ptCode')},enter=async(p,code)=>{await tap(p,'.palsTop');await p.fill('#ptHost input',code);await p.waitForSelector('.ptCrew')};
 const pick=async(p,g)=>{await p.waitForSelector('[data-pt=pick],[data-g]');if(await count(p,'[data-pt=pick]'))await tap(p,'[data-pt=pick]');await tap(p,`[data-g=${g}]`);await p.waitForSelector('.ptGame')},begin=async(p,all,sel)=>{await p.waitForSelector('[data-pt=go]:enabled');await tap(p,'[data-pt=go]');await Promise.all(all.map(q=>q.waitForSelector(sel)))};
 const wide=async(p,n)=>assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),n+' too wide');
 try{
  if(part==='play'){
   // ولد عنده حساب يفتح من زر اللعبة نفسها، وضيف يدخل بالرقم العربي.
   const [a,c,d]=await Promise.all([open(390,844),open(820,1180,{player:false}),open(320,568)]);assert.equal(await count(a,'[data-party]'),29);const code=await host(a,'[data-party=merge]');assert(/^\d{4}$/.test(code));assert(await a.isDisabled('[data-pt=go]'));await a.waitForSelector('.ptQr canvas');
   await tap(c,'.palsTop');await c.fill('#ptHost input',code.replace(/\d/g,n=>'٠١٢٣٤٥٦٧٨٩'[n]));await c.waitForSelector('.ptCrew');await enter(d,code);await a.waitForFunction(()=>document.querySelectorAll('.ptCrew canvas').length===3);assert.equal(await count(c,'[data-pt=go]'),0);assert.equal(await count(c,'[data-pt=kick]'),0);assert((await c.textContent('.ptGame')).includes('دمج السلايم'));
   await tap(c,'[data-pt=say][data-n="6"]');await a.waitForSelector('.ptPop');
   const gold=await coins(a);await begin(a,[a,c,d],'.arcCanvas');await a.waitForTimeout(900);
   // قبل العد ما ينلعب.
   const drop=async(p,x)=>{const q=await p.locator('.arcCanvas').boundingBox();await p.touchscreen.tap(q.x+q.width*x,q.y+q.height*.3)};await drop(a,.5);await a.waitForTimeout(2700);
   for(let i=0;i<7;i++){await drop(a,.5);if(i<4)await drop(c,i%2?.8:.2);await a.waitForTimeout(560)}
   const top=await a.evaluate(()=>[...document.querySelectorAll('.ptOne b')].map(e=>+e.textContent.replace(/\D/g,'')));assert(top[0]>0);assert.equal(top[2],0);await c.waitForFunction(n=>+document.querySelector('.ptOne b').textContent.replace(/\D/g,'')>=n,top[0]);
   await tap(c,'[data-pt=fx]');await a.waitForSelector('.ptSplat');assert(await c.isDisabled('[data-pt=fx]'));await shot(a,'play');
   await Promise.all([a,c,d].map(p=>p.waitForSelector('.ptCrew strong',{timeout:20000})));const res=await a.evaluate(()=>[...document.querySelectorAll('.ptCrew strong')].map(e=>+e.textContent));assert.deepEqual(res,[...res].sort((x,y)=>y-x));assert.deepEqual(res,await d.evaluate(()=>[...document.querySelectorAll('.ptCrew strong')].map(e=>+e.textContent)));assert((await a.textContent('.ptCard h3')).includes('أنت الأول'));
   assert.equal(await coins(a)-gold,18);assert((await c.textContent('.ptGain')).includes('حسابك'));assert.equal(await count(d,'.ptGain'),0);console.log('Merge together: same start, live scores, splash, order and gold OK');
   // جولة ثانية بنفس الغرفة، ولعبة الأرقام كل واحد بعمره.
   await a.waitForTimeout(600);await pick(a,'math');await c.waitForSelector('.ptAges');await tap(c,'[data-pt=age][data-n="2"]');await tap(a,'[data-pt=age][data-n="0"]');await begin(a,[a,c],'.arcA');await a.waitForTimeout(3700);await a.locator('.arcA button').first().tap();
   await a.waitForSelector('.ptCrew strong',{timeout:20000});console.log('Next game in the same room, ages picked by each player OK')
  }
  if(part==='table'){
   const [a,c]=await Promise.all([open(390,844),open(820,1180)]),code=await host(a,'[data-party=ludo]');await enter(c,code);await begin(a,[a,c],'.ludoBoard');assert.equal(await count(a,'.seatPic'),2);assert.equal(await count(a,'#ptTable [data-pg=start],#ptTable [data-pg=leave],#ptTable [data-pg=friendsLudo]'),0);
   await tap(a,'.ludoRoll');await c.waitForSelector('.ludoLog span');await tap(c,'[data-pt=say][data-n="4"]');await a.waitForSelector('.seatPic~.ptPop,.guestSeat .ptPop');
   // متأخر يدخل ونحن نلعب: ينتظر وما يخرب.
   const late=await open(320,568,{player:false});await enter(late,code);assert((await late.textContent('.ptNote')).includes('الجولة الجاية'));assert.equal(await count(a,'.seatPic'),2);
   await tap(a,'#ptBack');await a.waitForSelector('.ptOver');await tap(a,'[data-pt=stay]');assert(await a.isVisible('.ludoBoard'));await tap(a,'#ptBack');await tap(a,'[data-pt=stop]');await late.waitForSelector('.ptWait');
   // الورق مع الثلاثة وبوت.
   await pick(a,'cards');await tap(a,'[data-pt=bots]');await begin(a,[a,c,late],'.paintHand');assert.equal(await count(late,'.seatPic'),4);assert.equal(await count(late,'.paintHand .paintCard'),5);
   for(let i=0;i<4;i++){for(const p of [a,c,late]){const k=p.locator('.paintHand button:enabled,.paintCenter button:enabled').first();if(await k.count()&&await p.locator('.mySeat.lit').count()){await k.tap();await p.waitForTimeout(150);if(await count(p,'.paintChoice button'))await p.locator('.paintChoice button').first().tap()}}await a.waitForTimeout(120)}
   await a.waitForSelector('.ptSay');await tap(a,'#ptBack');await tap(a,'[data-pt=stop]');console.log('Ludo and cards on two and three devices, late friend, bots, stop OK');
   // قطار الفواكه للآخر، والنتيجة والذهب.
   await pick(a,'fruit');if(await a.getAttribute('[data-pt=bots]','aria-pressed')==='true')await tap(a,'[data-pt=bots]');const gold=await coins(c);await begin(a,[a,c,late],'.cart');
   for(const p of [a,c,late])for(let j=0;j<6;j++){const f=await p.innerText('.cart');await p.locator('.pgGrid button').filter({hasText:f}).tap();await p.waitForTimeout(90)}
   await Promise.all([a,c,late].map(p=>p.waitForSelector('[data-pt=ask]')));assert((await c.textContent('.ptCard h3')).includes('كفو عليكم'));assert.equal(await coins(c)-gold,18);assert.equal(await a.evaluate(()=>document.querySelector('#pgPanel').parentElement.id),'sqLive');
   // بعد الغرفة، اللعب مع البوتات بروحك يشتغل مثل أول.
   await tap(a,'[data-pt=ask]');await tap(a,'[data-pt=out]');await a.waitForSelector('[data-pt=open]');await tap(a,'#ptBack');await a.waitForSelector('.pgList');await tap(a,'[data-pg=make][data-val="0"]');await a.waitForSelector('#plaza .cart');console.log('Fruit train finished together, gold, and solo tables afterwards OK')
  }
  if(part==='host'){
   const [a,c,d]=await Promise.all([open(390,844),open(390,844),open(390,844,{player:false})]),code=await host(a);await Promise.all([enter(c,code),enter(d,code)]);await a.waitForFunction(()=>document.querySelectorAll('.ptCrew canvas').length===3);
   // اللقب، وطلّع لاعب بضغطتين.
   await tap(c,'[data-pt=name]');await c.fill('#ptHost input','نورة');await tap(c,'[data-pt=named]');await a.waitForSelector('.ptCrew li:has-text("نورة")');assert.equal(await c.evaluate(()=>__sg.S.plazaNick),'نورة');
   const kick=a.locator('.ptCrew li',{hasNotText:'نورة'}).locator('[data-pt=kick]');await kick.tap();assert.equal(await count(a,'.ptCrew canvas'),3);await kick.tap();await d.waitForSelector('.ptNote:has-text("طلّعك")');
   // مافيا المدينة لين تخلص، اثنين وأربع بوتات.
   await pick(a,'city');await begin(a,[a,c],'.city.night');assert.equal(await count(a,'.home'),6);
   for(let j=0;j<60&&!(await a.isVisible('.pgEnd'))&&!(await count(a,'.ptCrew'));j++)for(const p of [a,c]){const k=p.locator('#ptTable [data-pg=play]:enabled');if(await k.count())await k.first().tap({timeout:600}).catch(()=>{})}
   await a.waitForSelector('.ptCrew',{timeout:8000});await c.waitForSelector('.ptCrew');console.log('Nickname, removing a player, mafia with bots to the end OK');
   // صاحب الغرفة يطلع بنص اللعب: الثاني يصير صاحبها. وانقطاع النت يرجع بروحه.
   await a.waitForTimeout(600);await pick(a,'stack');await begin(a,[a,c],'.arcCanvas');await a.waitForTimeout(3700);c.sock.terminate();await a.waitForSelector('.ptOne.off');await a.waitForFunction(()=>!document.querySelector('.ptOne.off'));
   await tap(a,'#ptBack');await tap(a,'[data-pt=out]');await c.waitForSelector('[data-pt=pick]',{timeout:20000});await a.waitForSelector('[data-pt=open]');console.log('Connection drop during a game and host leaving OK')
  }
  if(part==='routes'){
   // رابط الدعوة يدخل على طول، ورقم غلط يعطي رسالة.
   const a=await open(390,844),code=await host(a),g=await open(820,1180,{hash:'#play='+code,player:false});await g.waitForSelector('.ptCrew');assert.equal(new URL(g.url()).hash,'');const w=await open(390,844);await tap(w,'.palsTop');await w.fill('#ptHost input',code==='1111'?'2222':'1111');await w.waitForSelector('.ptNote:has-text("ما لقينا")');
   // من غرفة الألعاب لتحدي القفز، وراجعين للعبة ثانية بنفس الغرفة.
   await tap(a,'[data-g=obby]');await Promise.all([a,g].map(p=>p.waitForSelector('.ob .obCrew li:not(.empty) >> nth=1')));await tap(a,'[data-ob=begin]');await g.waitForSelector('.ob.play');assert.equal(await g.evaluate(()=>__sg.game.test.race.room.kin),true);await tap(g,'.obTop [data-ob=home]');await tap(g,'[data-ob=stay]');await tap(a,'.obTop [data-ob=home]');await tap(a,'[data-ob=finish]');await a.waitForSelector('[data-ob=games]');await tap(a,'[data-ob=games]');await Promise.all([a,g].map(p=>p.waitForSelector('#ptHost .ptCrew')));assert.equal(await count(g,'.ob'),0);
   await pick(a,'run');await begin(a,[a,g],'.arcCanvas');console.log('Invite link, wrong number, jump game and back in one room OK');
   // رقم غرفة ألعاب انكتب بتحدي القفز، ورقم تحدي القفز انكتب هني.
   await tap(w,'#ptBack');await tap(w,'[data-party=obby]');await w.waitForSelector('.ob .obCard input');await w.fill('.obCard input',code);await w.waitForSelector('#ptHost .ptCrew');assert.equal(await count(w,'.ob'),0);
   const j=await open(390,844);await tap(j,'[data-party=obby]');await tap(j,'[data-ob=open]');await j.waitForSelector('.obCode');const other=await j.textContent('.obCode'),k=await open(390,844,{player:false});await tap(k,'.palsTop');await k.fill('#ptHost input',other);await k.waitForSelector('.ob .obCrew li:not(.empty) >> nth=1');console.log('One number box finds every kind of room OK')
  }
  if(part==='sizes'||part==='wide'){
   const sizes=part==='sizes'?[[320,568],[390,844]]:[[844,390],[820,1180],[1180,820]],ps=await Promise.all(sizes.map(([w,h])=>open(w,h))),a=ps[0],code=await (async()=>{for(const [i,p] of ps.entries()){await wide(p,'games '+sizes[i]);const small=await p.evaluate(()=>[...document.querySelectorAll('[data-party]')].filter(e=>{const r=e.getBoundingClientRect();return r.width<44||r.height<44}).length);assert.equal(small,0)}return host(a)})();
   for(const p of ps.slice(1))await enter(p,code);const each=async n=>{for(const [i,p] of ps.entries()){await wide(p,n+' '+sizes[i]);await shot(p,sizes[i].join('x')+'-'+n)}};await each('lobby');
   for(const g of ['diff','sort','ice','blocks','stack']){await pick(a,g);await each('ready');await begin(a,ps,'.arcCanvas');await a.waitForTimeout(300);for(const [i,p] of ps.entries()){const out=await p.evaluate(()=>{const r=[...document.querySelectorAll('.arcCanvas,.arcFoot button,.ptTop')].map(e=>e.getBoundingClientRect());return r.filter(r=>r.bottom>innerHeight+1||r.right>innerWidth+1||r.left<-1).length});assert.equal(out,0,g+' outside '+sizes[i])}await shot(a,sizes[0].join('x')+'-'+g);await tap(a,'#ptBack');await tap(a,'[data-pt=stop]');await a.waitForSelector('[data-pt=pick]')}
   for(const g of ['ludo','cards','tag','swap','hide','spy']){await pick(a,g);await begin(a,ps,'#ptTable .seatPic');await a.waitForTimeout(150);await each(g);await tap(a,'#ptBack');await tap(a,'[data-pt=stop]');await a.waitForSelector('[data-pt=pick]')}
   console.log('Every screen fits',sizes.join(' '),'OK')
  }
  if(part==='new'){
   // صيد البحر وإيقاع السلايم مع الربع: نفس السمك ونفس الأغنية عند الاثنين، وصيد اللي عنده حساب يدخل ألبومه.
   const [a,c]=await Promise.all([open(390,844),open(1180,820)]),code=await host(a,'[data-party=sea]');await enter(c,code);await begin(a,[a,c],'.arcCanvas');
   const cast=async(p,y)=>{const q=await p.locator('.arcCanvas').boundingBox();await p.touchscreen.tap(q.x+q.width*(.3+Math.random()*.4),q.y+q.height*y)};await a.waitForTimeout(3700);for(let i=0;i<6;i++){await cast(a,.42);if(i<3)await cast(c,.5);await a.waitForTimeout(900)}await shot(a,'sea');await shot(c,'sea-wide');
   const got=await a.evaluate(()=>document.querySelector('.arcCanvas').state().got.reduce((x,y)=>x+y,0));await Promise.all([a,c].map(p=>p.waitForSelector('.ptCrew strong',{timeout:20000})));const album=await a.evaluate(()=>__sg.S.tr.arc.sea.f.reduce((x,y)=>x+y,0));assert(album>=got,'الألبوم '+album+' '+got);console.log('Fishing together, the catch goes to the album OK');
   await a.waitForTimeout(600);await pick(a,'beat');await begin(a,[a,c],'.arcCanvas');await a.waitForTimeout(3600);const song=p=>p.evaluate(()=>document.querySelector('.arcCanvas').state().notes.map(n=>[n.t.toFixed(2),n.d]).join(';'));const both=await Promise.all([song(a),song(c)]),[x,y]=both.map(s=>s.split(';'));assert(x.filter(n=>y.includes(n)).length>2,'نفس الأغنية');
   await a.evaluate(()=>{const f=setInterval(()=>{const g=document.querySelector('.arcCanvas')?.state();if(!g)return clearInterval(f);const q=g.notes.find(n=>!n.s);if(q&&q.t-g.t<.04)g.hit(q.lane)},8)});await a.waitForTimeout(2600);await shot(a,'beat');await shot(c,'beat-wide');await Promise.all([a,c].map(p=>p.waitForSelector('.ptCrew strong',{timeout:20000})));assert((await a.textContent('.ptCard h3')).includes('أنت الأول'));console.log('Rhythm together, one song for both and live scores OK')
  }
  if(part==='diff'){
   // وين الاختلاف مع الربع: نفس الصور عند الاثنين، وكل اختلاف بنقطة، والصورة الياية تطلع بروحها.
   const [a,c]=await Promise.all([open(390,844),open(844,390)]),code=await host(a,'[data-party=diff]');await enter(c,code);await begin(a,[a,c],'.arcCanvas');
   const see=p=>p.evaluate(()=>{const g=document.querySelector('.arcCanvas').state();return JSON.parse(JSON.stringify(g))}),find=async(p,only)=>{const g=await see(p),q=await p.locator('.arcCanvas').boundingBox(),k=q.width/(q.width>q.height*1.2?640:360);for(const d of g.m.diffs.slice(0,only))await p.touchscreen.tap(q.x+(g.at[1][0]+d.u*g.w)*k,q.y+(g.at[1][1]+d.v*g.h)*k);return g.m};
   await a.waitForTimeout(3700);const [x,y]=await Promise.all([see(a),see(c)]);assert.deepEqual(x.m,y.m,'نفس الصور');await shot(a,'diff');await shot(c,'diff-wide');
   const first=await find(a);await find(c,1);await a.waitForFunction(l=>document.querySelector('.arcCanvas')?.state().m.level===l,first.level+1);const next=await see(a);assert.equal(next.found.length,0);await find(a,2);
   await Promise.all([a,c].map(p=>p.waitForSelector('.ptCrew strong',{timeout:20000})));const n=first.diffs.length+2;assert((await a.textContent('.ptCard h3')).includes('أنت الأول'));assert.deepEqual((await a.locator('.ptCrew strong').allTextContents()).map(t=>+t.replace(/[^0-9٠-٩]/g,'').replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d))),[n,1]);await shot(a,'diff-end');console.log('Spot the difference together: same pictures, a point for each find, next picture by itself OK')
  }
  if(part==='track'){
   // حلبة السباق مع الربع: كل واحد يشوف سيارة الثاني تمشي، وأول ما يوصلون كلهم تخلص الجولة.
   const [a,c]=await Promise.all([open(390,844),open(1180,820)]),code=await host(a,'[data-party=track]');await enter(c,code);await a.evaluate(()=>{const A=__sg.S.tr.arc;A.track={n:0,w:0,g:{o:['c10','t5'],c:10,w:0,t:5}}});await begin(a,[a,c],'.arcCanvas');
   const see=p=>p.evaluate(()=>{const g=document.querySelector('.arcCanvas').state();return{n:g.n,me:g.me.s,t:g.t,pal:g.others.map(o=>[o.s,o.x,o.v]),items:g.items.map(i=>i.k+i.s.toFixed(1)).join()}});await a.waitForFunction(()=>document.querySelector('.arcCanvas').state().t>2.5,null,{timeout:20000});const [x,y]=await Promise.all([see(a),see(c)]);assert.equal(x.n,y.n,'نفس الحلبة');assert.equal(x.items,y.items,'نفس الأغراض');assert.equal(x.pal.length,1);assert(y.pal[0][0]>4&&Math.abs(y.pal[0][0]-x.me)<16,'سيارة الثاني بمكانها '+JSON.stringify([x.me,y.pal]));await shot(a,'track');await shot(c,'track-wide');
   await a.evaluate(()=>{const g=document.querySelector('.arcCanvas').state();g.me.s=g.goal-12});await c.waitForFunction(()=>document.querySelector('.arcCanvas').state().others[0].fin>0,null,{timeout:12000});await c.evaluate(()=>{const g=document.querySelector('.arcCanvas').state();g.me.s=g.goal-8});const at=Date.now();
   await Promise.all([a,c].map(p=>p.waitForSelector('.ptCrew strong',{timeout:20000})));assert(Date.now()-at<5500,'خلصت أول ما وصلوا');assert((await a.textContent('.ptCard h3')).includes('أنت الأول'));assert(!(await c.textContent('.ptCard h3')).includes('أنت الأول'));await shot(a,'track-end');console.log('Racing together: same track, live cars, ends when all arrive OK')
  }
  if(part==='seek'){
   // غميضة بالمدينة: كل واحد دوره، والمخبّى ما يبين عند اللي يدوّر، وأول ما ينلقى يعرفون الاثنين.
   const ps=await Promise.all([open(390,844),open(1180,820)]),[a,c]=ps,code=await host(a,'[data-party=seek]');await enter(c,code);await begin(a,ps,'.arcCanvas');const G=(p,f,x)=>p.evaluate(`(${f})(document.querySelector('.arcCanvas').state(),${JSON.stringify(x??null)})`),names=['a','c'];
   for(let n=0;n<2;n++){
    await Promise.all(ps.map(p=>p.waitForFunction(n=>{/* بعد العد */const g=document.querySelector('.arcCanvas')?.state();return g?.round===n&&g.t>0},n,{timeout:20000})));const who=await Promise.all(ps.map(p=>G(p,'g=>g.state')));assert.deepEqual([...who].sort(),[0,3]);const S=ps[who.indexOf(3)],H=ps[who.indexOf(0)],tag=names[who.indexOf(3)];
    // يمشي بإصبعه ويدخل أقرب مكان.
    const q=await H.locator('.arcCanvas').boundingBox(),drag=async(p,q,x,z,done)=>{await p.mouse.move(q.x+q.width/2,q.y+q.height*.75);await p.mouse.down();await p.mouse.move(q.x+q.width/2+x*50,q.y+q.height*.75+z*50,{steps:2});/* لين يوصل، مثل الطفل */await p.waitForFunction(k=>{const g=document.querySelector('.arcCanvas').state();return k==='in'?g.state===1:g.caught>0},done,{timeout:3500});await p.mouse.up()};
    const spot=await G(H,'g=>{const k=g.slimes.includes(3)?4:3;g.p.x=k===3?5.4:-5.4;g.p.z=1.2;return k}');if(!n)await a.waitForTimeout(250);await shot(H,'seek-hide'+n);await shot(S,'seek-shut'+n);await drag(H,q,spot===3?1:-1,0,'in');assert.deepEqual(await G(H,'g=>[g.state,g.spot]'),[1,spot],'دخل المكان');await shot(H,'seek-in'+n);
    await S.waitForFunction(()=>document.querySelector('.arcCanvas').state().seeking,null,{timeout:9000});assert.equal(await S.locator('.hkShut.on').count(),0);await G(S,'(g,k)=>{g.p.x=k===3?4.6:-4.6;g.p.z=1.2}',spot);await S.waitForTimeout(250);await shot(S,'seek-go'+n);await drag(S,await S.locator('.arcCanvas').boundingBox(),spot===3?1:-1,0,'found');await H.waitForFunction(()=>document.querySelector('.arcCanvas').state().state===2,null,{timeout:4000});assert.equal(await G(S,'g=>g.caught>0'),true);await shot(S,'seek-found'+n);await shot(H,'seek-caught'+n)
   }
   await Promise.all(ps.map(p=>p.waitForSelector('.ptCrew strong',{timeout:20000})));await shot(a,'seek-end');console.log('Hide and seek: turns, hiding, finding and an early finish OK')
  }
  if(part==='park'){
   // ملاهي مع الربع: كل واحد يبني أماكنه، والسكة وحدة عند الكل، ويركبون نفس القطار.
   const ps=await Promise.all([open(390,844),open(1180,820)]),[a,c]=ps;await a.evaluate(()=>{const m='sabcdefghij..';__sg.S.tr.arc.park={w:0,my:[m,m,m]}});const code=await host(a,'[data-party=park]');await enter(c,code);await begin(a,ps,'.arcCanvas');const G=(p,f,x)=>p.evaluate(`(${f})(document.querySelector('.arcCanvas').state(),${JSON.stringify(x??null)})`),wait=(p,f,t=20000)=>p.waitForFunction(`(()=>{const g=document.querySelector('.arcCanvas')?.state?.();return g&&(${f})(g)})()`,null,{timeout:t});
   await Promise.all(ps.map(p=>wait(p,'g=>g.phase==="build"&&g.line.ring==="abcdefghij.."')));assert.equal(await G(a,'g=>g.place'),await G(c,'g=>g.place'));assert.equal(await c.locator('.pkBits .lock').count(),0,'مع الربع كل القطع مفتوحة');
   const slot=await Promise.all(ps.map(p=>G(p,'g=>[g.mine,g.slot]')));assert.deepEqual(slot.map(s=>s[1]%2),slot.map(s=>s[0]));assert.deepEqual(slot.map(s=>s[0]).sort(),[0,1]);const i0=slot[0][0],i1=slot[1][0];
   await a.locator(`[data-slot="${i1}"]`).dispatchEvent('click');assert.equal((await G(a,'g=>g.slot'))%2,i0,'أماكن غيره ما تنفتح له');
   for(const [p,i,k] of [[a,i0,'h'],[c,i1,'j']]){await p.locator(`[data-slot="${i}"]`).dispatchEvent('click');await p.locator(`[data-bit="${k}"]`).dispatchEvent('click')}
   await Promise.all(ps.map(p=>wait(p,`g=>g.line.ring[${i0}]==="h"&&g.line.ring[${i1}]==="j"&&g.line.ring.slice(2)==="cdefghij.."`,6000)));await shot(a,'park-build');await shot(c,'park-build-pad');
   await a.locator('[data-do=ride]').dispatchEvent('click');await a.waitForTimeout(500);assert.equal(await G(a,'g=>g.phase'),'build','ينطر الثاني');await c.locator('[data-do=ride]').dispatchEvent('click');await Promise.all(ps.map(p=>wait(p,'g=>g.phase==="ready"',5000)));assert(await G(a,'g=>g.t<g.end+3&&g.end<20'),'بدوا قبل الوقت');assert.equal(await G(a,'g=>g.line.ring'),await G(c,'g=>g.line.ring'));assert.equal(await G(a,'g=>g.end'),await G(c,'g=>g.end'));
   await Promise.all(ps.map(p=>wait(p,'g=>g.phase==="ride"&&g.now>.5',9000)));{const [x,y]=await Promise.all(ps.map(p=>G(p,'g=>[g.now,g.t]')));assert(Math.abs((x[0]-y[0])-(x[1]-y[1])*(await G(a,'g=>g.rate')))<.3,'نفس مكان القطار')}
   // الأول بس يرفع إيده، والثاني يشوفه.
   for(let i=0;i<4;i++){await a.locator('.pkHands').dispatchEvent('pointerdown');await a.waitForTimeout(700)}await wait(c,'g=>g.mates[0].d.hands>0',4000);await shot(a,'park-ride');await c.locator('.pkEye').dispatchEvent('click');await c.waitForTimeout(300);await shot(c,'park-ride-pad');
   await Promise.all(ps.map(p=>p.waitForSelector('.ptCrew strong',{timeout:45000})));const l=await Promise.all(ps.map(p=>p.locator('.ptCrew strong').allTextContents()));assert.deepEqual([...l[0]].sort(),[...l[1]].sort());const n=l[0].map(t=>+t.replace(/\D/g,'')).sort((x,y)=>x-y);assert(n[0]===0&&n[1]>0,'نجوم اللي رفع إيده بس: '+l[0]);for(const k of ['pk-share','pk-ride'])assert(voices.includes(k),k);assert.deepEqual(await a.evaluate(()=>JSON.parse(JSON.stringify(__sg.S.tr.arc.park))),{w:0,my:['sabcdefghij..','sabcdefghij..','sabcdefghij..']},'قطاره بالبيت ما يتغير');await shot(a,'park-end');console.log('Theme park together: one shared track, own places, same train, stars on both OK')
  }
  if(part==='hunt'){
   // كنز مع الربع: نفس المدينة ومعالمها، وكل واحد صوره بترتيب غير، والأكثر يفوز. والجسر مفتوح.
   const ps=await Promise.all([open(390,844),open(1180,820)]),[a,c]=ps,code=await host(a,'[data-party=hunt]');await enter(c,code);await begin(a,ps,'.arcCanvas');const G=(p,f,x)=>p.evaluate(`(${f})(document.querySelector('.arcCanvas').state(),${JSON.stringify(x??null)})`),wait=(p,f,t=20000)=>p.waitForFunction(`(()=>{const g=document.querySelector('.arcCanvas')?.state?.();return g&&(${f})(g)})()`,null,{timeout:t});
   await Promise.all(ps.map(p=>wait(p,'g=>g.t>.2')));const [x,y]=await Promise.all(ps.map(p=>G(p,'g=>[g.marks.map(m=>m.k+m.c+m.h.x.toFixed(1)).join(),g.list.map(m=>m.i).join(),g.isle]')));assert.equal(x[0],y[0],'نفس المدينة');assert.notEqual(x[1],y[1],'ترتيب غير');assert(x[2]&&y[2]);await a.waitForSelector('.hnPic.big');await shot(a,'hunt-pic');
   for(let i=0;i<2;i++){await G(a,'g=>{const m=g.goal;Object.assign(g.p,{x:m.h.x,z:m.h.z+.3})}');await a.waitForTimeout(250);await a.locator('.hnDig').dispatchEvent('pointerdown');await wait(a,`g=>g.got===${i+1}`,6000)}
   await G(c,'(g,q)=>{Object.assign(g.p,{x:q.x+1.2,z:q.z+1.2})}',await G(a,'g=>({x:g.p.x,z:g.p.z})'));await c.waitForTimeout(400);await shot(c,'hunt-pad');await shot(a,'hunt-two');assert.match(await a.textContent('.hnBag'),/2/);assert(await a.locator('.hnTime').isVisible());
   await Promise.all(ps.map(p=>p.waitForSelector('.ptCrew strong',{timeout:60000})));const l=await Promise.all(ps.map(p=>p.locator('.ptCrew strong').allTextContents()));assert.deepEqual([...l[0]].sort(),[...l[1]].sort());assert.deepEqual(l[0].map(t=>+t.replace(/\D/g,'')),[2,0]);assert((await a.textContent('.ptCard h3')).includes('أنت الأول'));assert.equal(await a.evaluate(()=>__sg.S.tr.arc.hunt?.f||0),0,'كنز اليوم باقي له');for(const k of ['hn-pals','hn-piece'])assert(voices.includes(k),k);await shot(a,'hunt-end');console.log('Treasure hunt with friends: same town, own pictures, most finds wins OK')
  }
  if(part==='show'){
   // عرض مع الربع: نفس الموضوع، ما يشوفون لبس بعض إلا على المسرح، وكل واحد يعطي الثاني نجوم.
   const ps=await Promise.all([open(390,844),open(1180,820)]),[a,c]=ps,code=await host(a,'[data-party=show]');await enter(c,code);await begin(a,ps,'.arcCanvas');const G=(p,f,x)=>p.evaluate(`(${f})(document.querySelector('.arcCanvas').state(),${JSON.stringify(x??null)})`),wait=(p,f,t=20000)=>p.waitForFunction(`(()=>{const g=document.querySelector('.arcCanvas')?.state?.();return g&&(${f})(g)})()`,null,{timeout:t});
   await Promise.all(ps.map(p=>wait(p,'g=>g.phase==="dress"&&g.t>.3')));assert.equal(await G(a,'g=>g.theme'),await G(c,'g=>g.theme'));assert.equal(await G(a,'g=>g.order.join()'),await G(c,'g=>g.order.join()'));
   const fit=await Promise.all(ps.map(p=>p.evaluate(async()=>{const m=await import('/play/show.mjs'),g=document.querySelector('.arcCanvas').state();return g.racks[0].findIndex(x=>m.THEMES[g.theme].o.includes(x.id)&&x.id!==g.look[0])})));for(const [i,p] of ps.entries())await p.locator(`.rwRack [data-i="${fit[i]}"]`).dispatchEvent('click');await shot(a,'show-dress');
   // الأول يخلص وينتظر، ولما يخلص الثاني يبدون قبل الوقت.
   await a.locator('.rwGo').dispatchEvent('click');await c.waitForSelector('.rwFriends .ok',{timeout:4000});assert.equal(await G(a,'g=>g.phase'),'dress');await c.locator('.rwGo').dispatchEvent('click');await Promise.all(ps.map(p=>wait(p,'g=>g.phase==="walk"',5000)));assert(await G(a,'g=>g.t')<25,'بدوا قبل الوقت');
   for(const turn of [0,1]){
    await Promise.all(ps.map(p=>wait(p,`g=>g.at?.at==="walk"&&g.at.i===${turn}&&g.at.t>1.5`,9000)));const star=await G(a,'g=>g.order[g.at.i]'),on=await G(a,'g=>g.me')===star?a:c,by=on===a?c:a;
    assert.equal(await on.locator('.rwVote').isVisible(),false,'ما يصوت لنفسه');await by.waitForSelector('.rwVote:visible',{timeout:3000});await by.locator(`[data-vote="${turn?1:3}"]`).tap();await wait(on,'g=>g.at.t>3.1',5000);await on.locator('[data-pose="2"]').dispatchEvent('click');await by.waitForTimeout(260);await shot(on,'show-on'+turn);await shot(by,'show-by'+turn)
   }
   await Promise.all(ps.map(p=>p.waitForSelector('.ptCrew strong',{timeout:30000})));const l=await Promise.all(ps.map(p=>p.locator('.ptCrew strong').allTextContents()));assert.deepEqual([...l[0]].sort(),[...l[1]].sort());const n=l[0].map(t=>+t.replace(/\D/g,'')).sort();assert.deepEqual(n,[2,4],'٣ أو ١ من الربع، وقطعة مناسبة: '+l[0]);for(const k of ['sh-walk','sh-pose','sh-vote'])assert(voices.includes(k),k);await shot(a,'show-end');console.log('Fashion show together: same theme, ready early, votes, same stars on both OK')
  }
  if(part==='ball'){
   // كورة مع الربع: كل واحد يهجم لفوق عنده، نفس الكورة ونفس النتيجة، واللي يدخل قول يفرح والثاني يعرف.
   const ps=await Promise.all([open(390,844),open(1180,820)]),[a,c]=ps,code=await host(a,'[data-party=ball]');await enter(c,code);await begin(a,ps,'.arcCanvas');const G=(p,f,x)=>p.evaluate(`(${f})(document.querySelector('.arcCanvas').state(),${JSON.stringify(x??null)})`);
   await Promise.all(ps.map(p=>p.waitForFunction(()=>document.querySelector('.arcCanvas')?.state()?.t>.4,null,{timeout:20000})));const see=g=>JSON.stringify(g.all.map(q=>[q.slot,q.team]));assert.equal(await G(a,see),await G(c,see),'نفس الفرق');const [ta,tc]=await Promise.all(ps.map(p=>G(p,'g=>g.team')));assert.notEqual(ta,tc);
   // يمشي لفوق بإصبعه: يقرب من قوله، والثاني يشوفه يتحرك.
   const q=await a.locator('.arcCanvas').boundingBox(),z0=await G(a,'g=>g.p.z');await a.mouse.move(q.x+q.width*.35,q.y+q.height*.7);await a.mouse.down();await a.mouse.move(q.x+q.width*.35,q.y+q.height*.7-60,{steps:2});await a.waitForTimeout(450);await a.mouse.up();const z1=await G(a,'g=>g.p.z');assert((z1-z0)*(ta?1:-1)>.8,`فوق ${z0} ${z1}`);await c.waitForFunction(([s,z])=>Math.abs(document.querySelector('.arcCanvas').state().all.find(q=>q.slot===s).z-z)<2.2,[await G(a,'g=>g.me'),z1],{timeout:3000});
   for(const [n,p,o] of [[0,a,c],[1,c,a]]){
    await Promise.all(ps.map(x=>x.waitForFunction(n=>{const g=document.querySelector('.arcCanvas').state();return !g.cheer&&g.total===n},n,{timeout:9000})));
    // الحارس يمكن يصدها، فيعيد لين تدخل.
    for(let k=0;k<5&&await G(p,'g=>g.total')===n;k++){for(const x of ps)await G(x,'(g,s)=>{for(const q of g.all)if(q.mine&&q!==g.p){q.cool=2;if(q.z*s>0)q.x=-4}}',await G(p,'g=>g.team?1:-1'));
     await G(p,'g=>{const s=g.team?1:-1;Object.assign(g.p,{x:2,z:s*7.6,a:g.team?0:Math.PI,held:0});g.h=-1;g.touch(g.p,()=>{});Object.assign(g.b,{x:2,z:s*8.6,y:0,vx:0,vz:0})}');await p.waitForSelector('.bkKick.mine');await p.tap('.bkKick');await p.waitForFunction(n=>document.querySelector('.arcCanvas').state().total===n+1,n,{timeout:1500}).catch(()=>{})}
    await Promise.all(ps.map(x=>x.waitForFunction(n=>document.querySelector('.arcCanvas').state().total===n+1,n,{timeout:3000})));await p.waitForTimeout(200);await shot(p,'ball-goal'+n);await shot(o,'ball-oh'+n);assert.equal(await G(a,'g=>g.score.join()'),await G(c,'g=>g.score.join()'))
   }
   await Promise.all(ps.map(p=>p.waitForSelector('.ptCrew strong',{timeout:55000})));const [sa,sc]=await Promise.all(ps.map(p=>p.locator('.ptCrew strong').allTextContents()));assert.deepEqual([...sa].sort(),[...sc].sort());const t=await a.textContent('.ptCard h3'),u=await c.textContent('.ptCard h3');assert(/تعادل|فزتوا|قرّبتوا/.test(t)&&/تعادل|فزتوا|قرّبتوا/.test(u)&&(t.includes('تعادل')===u.includes('تعادل')),t+u);for(const k of ['bk-go','bk-goal','bk-oh'])assert(voices.includes(k),k);await shot(a,'ball-end');console.log('Football together: same teams, moving friend, goals and score the same on both OK')
  }
  if(part==='four'){
   // أربع أجهزة بمقاسات مختلفة، والخامس ما يدخل.
   const ps=await Promise.all([[320,568],[390,844],[820,1180],[844,390]].map(([w,h],i)=>open(w,h,{player:i<2}))),[a]=ps,code=await host(a);for(const p of ps.slice(1))await enter(p,code);await a.waitForFunction(()=>document.querySelectorAll('.ptCrew canvas').length===4);
   const five=await open(390,844);await tap(five,'.palsTop');await five.fill('#ptHost input',code);await five.waitForSelector('.ptNote:not(:empty)');await five.waitForTimeout(500);assert.equal(await count(five,'.ptCrew'),0);
   await pick(a,'tune');assert.equal(await count(a,'[data-pt=bots]:enabled'),0);await begin(a,ps,'#ptTable .seatPic');for(const p of ps){assert.equal(await count(p,'.seatPic'),4);await wide(p,'tune')}await a.waitForFunction(()=>document.querySelector('#ptTable [data-pg=play]:not([disabled])'),null,{timeout:12000});for(const p of ps)await p.locator('#ptTable [data-pg=play]:enabled').first().tap();await shot(ps[1],'tune');assert.equal(await count(a,'#ptTable'),1);
   await tap(a,'#ptBack');await tap(a,'[data-pt=stop]');await a.waitForSelector('[data-pt=pick]');await pick(a,'merge');await begin(a,ps,'.arcCanvas');for(const p of ps)assert.equal(await count(p,'.ptOne'),4);await Promise.all(ps.map(p=>p.waitForSelector('.ptCrew strong',{timeout:25000})));console.log('Four devices, fifth stays out, rhythm game and a timed round OK')
  }
  if(part==='scan'){
   const a=await open(390,844);const code=await host(a);await tap(a,'[data-pt=big]');await a.waitForSelector('.ptQr.huge canvas');await a.waitForTimeout(200);film(await a.locator('.ptQr.huge canvas').screenshot());
   cam=await chromium.launch({args:[...GL,'--use-fake-ui-for-media-stream','--use-fake-device-for-media-stream','--use-file-for-fake-video-capture='+reel]});
   const [k,o]=await Promise.all([open(820,1180,{on:cam}),open(390,844,{on:cam})]);await tap(k,'.palsTop');await tap(k,'[data-pt=scan]');await k.waitForSelector('.ptCrew');assert.equal(await k.isVisible('#gov.on'),false);await a.waitForFunction(()=>document.querySelectorAll('.ptCrew canvas').length===2);
   // نفس الكود من كاميرا تحدي القفز يوديه لغرفته.
   await tap(o,'[data-party=obby]');await tap(o,'[data-ob=scan]');await o.waitForSelector('#ptHost .ptCrew');console.log('Camera joins the room from both places',code.length,'digits OK')
  }
  assert.deepEqual(errors,[]);assert.deepEqual(asked.filter(u=>!/^\/api\/(gifts|market|vault|social|season|race|rank)/.test(u)),[])
 }catch(e){console.log(part,errors.slice(0,4));if(SHOT)for(const [i,p] of b.contexts().flatMap(c=>c.pages()).entries())await p.screenshot({path:`${SHOT}/fail-${part}-${i}.png`}).catch(()=>{});throw e}finally{await cam?.close();await b.close();fs.rmSync(reel,{force:true})}process.exit(0)})().catch(e=>{console.log(part,e.stack.slice(0,900));process.exit(1)});
