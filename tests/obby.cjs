// تحدي القفز بالمتصفح: لمس بإصبعين، سقوط ورجوع، فوز، وكل المقاسات. ما يحتاج إنترنت. الأجزاء: touch | stages | worlds | sizes، وبدونها كلهم.
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path'),assert=require('node:assert/strict'),R=path.join(__dirname,'..');
const srv=http.createServer((q,s)=>{const f=path.join(R,decodeURIComponent(q.url.split('?')[0]));if(!f.startsWith(R)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){s.writeHead(404);return s.end()}s.writeHead(200,{'Content-Type':{'.html':'text/html','.mjs':'text/javascript','.js':'text/javascript'}[path.extname(f)]||'text/plain'});fs.createReadStream(f).pipe(s)});
(async()=>{await new Promise(r=>srv.listen(0,'127.0.0.1',r));const base=`http://127.0.0.1:${srv.address().port}`,b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']}),errors=[],outside=[];
try{
 const open=async(w,h)=>{const c=await b.newContext({viewport:{width:w,height:h},hasTouch:true,isMobile:true,deviceScaleFactor:1}),p=await c.newPage();p.setDefaultTimeout(15000);p.on('pageerror',e=>errors.push(e.message));await p.route('https://**',r=>{outside.push(new URL(r.request().url()).host);return r.abort()});await p.goto(base+'/obby/index.html');await p.waitForFunction(()=>window.__obby?.test);return p};
 const p=await open(390,844),cdp=await p.context().newCDPSession(p),touch=(type,...pts)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:pts.map(([id,x,y])=>({id,x,y}))}),me=()=>p.evaluate(()=>{const w=__obby.test.world;return{...w.p,falls:w.falls,node:w.node,save:w.save,got:w.got}});
 const part=process.argv[2],does=k=>!part||part===k;
 if(does('touch')){
 await p.tap('[data-ob=go0]');await p.waitForFunction(()=>document.querySelector('.ob.play'));
 const a=await me();await touch('touchStart',[1,90,700]);await touch('touchMove',[1,90,650]);await p.waitForTimeout(260);const c=await me();assert(c.z<a.z-.3,'stick moves forward');assert(await p.isVisible('.obStick'));
 // الإصبع الثاني يقفز والأول للحين على العصا.
 await touch('touchStart',[1,90,650],[2,310,760]);await p.waitForTimeout(130);const j=await me();assert(j.y>.3&&j.ground===-1,'jump with the second finger');await touch('touchMove',[1,90,648]);
 await p.waitForFunction(()=>__obby.test.world.falls>0||__obby.test.world.node>1,null,{timeout:9000});await touch('touchEnd');assert(!await p.isVisible('.obStick'));console.log('two-finger touch OK');
 // سقوط بعد نقطة الحفظ يرجع لها.
 await p.evaluate(()=>{const w=__obby.test.world,i=w.path.findIndex(o=>o.check),o=w.path[i];w.p.dead=0;Object.assign(w.p,{x:o.x,y:o.y+.3,z:o.z,vx:0,vy:0,vz:0,ground:-1})});await p.waitForFunction(()=>__obby.test.world.save>0);
 await p.evaluate(()=>{__obby.test.world.p.y=-5.5});await p.waitForFunction(()=>{const w=__obby.test.world;return w.falls>0&&!w.p.dead&&w.p.ground===w.save});console.log('checkpoint return OK');
 }
 // اللاعب الآلي يخلص كل مرحلة وتطلع النتيجة.
 for(const n of [...does('stages')?[0,1,2]:[],...does('worlds')?[3,4]:[]]){await p.evaluate(async n=>{const {pilot}=await import('/tests/obby-pilot.mjs'),t=__obby.test;t.play(n);t.pilot(pilot(t.world));for(let k=0;k<80&&!t.world.won;k++)t.frame(.5)},n);assert(await p.evaluate(()=>__obby.test.world.won));await p.waitForSelector('.obCard.on h2');if(process.env.SHOT)await p.screenshot({path:process.env.SHOT+'/win'+n+'.png'});assert.equal(await p.locator('.obStars .on').count()>=2,true);assert.equal(await p.locator(`[data-ob=go${n+1}]`).count(),n<4?1:0)}console.log('all stages finish and show stars');
 await p.context().close();
 if(does('sizes'))for(const [w,h] of [[320,568],[844,390],[820,1180],[1180,820]]){const q=await open(w,h),fits=()=>q.evaluate(()=>[...document.querySelectorAll('.ob button,.obPill,.obHint,.obCard.on>div')].filter(e=>e.offsetParent&&getComputedStyle(e).visibility!=='hidden').map(e=>[e.className||e.dataset.ob,e.getBoundingClientRect()]).filter(([,r])=>r.left<-1||r.right>innerWidth+1||r.top<-1||r.bottom>innerHeight+1).map(([n])=>n));
  assert.deepEqual(await fits(),[],w+' menu');if(process.env.SHOT)await q.screenshot({path:process.env.SHOT+`/menu${w}.png`});await q.tap('[data-ob=go2]');await q.waitForTimeout(250);assert.deepEqual(await fits(),[],w+' play');
  // اللاعب يبين فوق مكان الأصابع.
  const low=await q.evaluate(()=>__obby.test.feet()/innerHeight),top=await q.evaluate(()=>document.querySelector('.obJump').getBoundingClientRect().top/innerHeight);assert(low<Math.min(.8,top+.1),w+' player under thumbs '+low);await q.context().close()}
 assert.deepEqual(errors,[]);assert(outside.every(h=>h==='fonts.googleapis.com'),'outside '+outside);console.log('five sizes fit, no errors');
}finally{await b.close();srv.close()}})().catch(e=>{console.log(e.message.slice(0,500));process.exit(1)});
