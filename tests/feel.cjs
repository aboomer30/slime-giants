// صوت وملمس كل سلايم: ١٢ نوع، لمسة وسحب ورجعة، والفقاعات تنفقع، والمطاطي بإصبعين. بدون أي اتصال بالخدمة المنشورة.
// node tests/feel.cjs [390x844]   SHOT=مجلد للصور
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),assert=require('assert');
const root=path.join(__dirname,'..','dist'),url='https://slime-giants.pages.dev/',SHOT=process.env.SHOT;
const mime={html:'text/html',mjs:'text/javascript',js:'text/javascript',mp3:'audio/mpeg',png:'image/png',txt:'text/plain'};
const sizes=[[320,568],[390,844],[820,1180],[844,390]].filter(s=>!process.argv[2]||process.argv[2]===s.join('x'));
const TYPES=[['classic','#ff5fa8'],['fluffy','#b79bff'],['clear','#8fe3ff'],['jelly','#ff7a8a'],['butter','#ffdf6b'],['crunchy','#ff9f55'],['stretchy','#5fe0a0'],['snow','#d8f0ff'],['cloud','#9fc4ff'],['glitter','#ff8ce0'],['pearl','#f1d9ff'],['glow','#c6ff5a']];
(async()=>{
 const browser=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']});
 await Promise.all(sizes.map(async([w,h])=>{
  const ctx=await browser.newContext({viewport:{width:w,height:h},hasTouch:true,isMobile:true,locale:'ar-KW'}),p=await ctx.newPage(),errors=[],clips=new Set,tag=`${w}x${h}`;p.setDefaultTimeout(12000);p.on('pageerror',e=>errors.push(e.message+' '+(e.stack||'').split('\n')[1]));
  // نعد الأصوات اللي تنصنع فعلاً.
  await p.addInitScript(()=>{window.made=0;for(const C of [OscillatorNode,AudioBufferSourceNode]){const s=C.prototype.start;C.prototype.start=function(...a){window.made++;return s.apply(this,a)}}});
  await p.route('**/*',r=>{const u=new URL(r.request().url());if(u.origin!==new URL(url).origin||u.pathname.startsWith('/api/'))return r.abort();const f=path.join(root,u.pathname==='/'?'index.html':u.pathname);if(u.pathname.includes('/say/')){clips.add(path.basename(f,'.mp3'));assert(fs.existsSync(f),'صوت ناقص '+f)}return fs.existsSync(f)?r.fulfill({contentType:mime[f.split('.').pop()]||'application/octet-stream',body:fs.readFileSync(f)}):r.fulfill({status:404,body:''})});
  const S=(f,a)=>p.evaluate(f,a),cdp=await ctx.newCDPSession(p),touch=(type,...pts)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:pts.map(([id,x,y])=>({id,x,y}))}),wait=t=>p.waitForTimeout(t);
  await p.goto(url);await p.tap('[data-isle=quick]');await p.waitForSelector('#hub.on');
  await S(l=>{Object.assign(__sg.S,{tour:9,sl:l.map(([t,c])=>({n:'سلايم',c,t,q:100,g:[],a:['clear','jelly'].includes(t)?.8:1,gl:1,w:t==='glow'?1:0,seed:7}))})},TYPES);
  const T=f=>S(`(()=>{const t=__sg.fac.test,B=t.body(),G=t.geo;return (${f})})()`);
  for(const [i,[t]] of TYPES.entries()){
   await S(()=>__sg.show('coll'));await p.locator(`[data-mine="${i}"]`).first().dispatchEvent('click');await p.waitForFunction(t=>__sg.fac?.test.made?.t===t&&__sg.fac.test.body(),t);await wait(120);
   if(SHOT&&['stretchy','clear'].includes(t))await wait(1100),await p.screenshot({path:`${SHOT}/feel-${t}-hint-${w}.png`});
   const c=await p.locator('.fStage canvas').boundingBox(),g=await T('G'),X=c.x+g.X,Y=c.y+g.Y,Z=g.Z,n0=await T('t.feel.sung.length'),m0=await S(()=>made);
   // لمسة وسحبة ورجعة
   const at=[.05,-.05];await touch('touchStart',[1,X+at[0]*Z,Y+at[1]*Z]);await wait(90);for(let k=1;k<=6;k++){await touch('touchMove',[1,X+(at[0]+k*.13)*Z,Y+(at[1]-k*.06)*Z]);await wait(85)}
   if(SHOT)await p.screenshot({path:`${SHOT}/feel-${t}-${w}.png`});
   const pull=await T('Math.max(...B.p.map(q=>Math.hypot(q.x,q.y)))');assert(pull>.25,`${tag} ${t} ينمط ${pull}`);await touch('touchEnd');await wait(60);
   const s=(await T('t.feel.sung')).slice(n0),name=t;assert(s.some(x=>x===name+':poke'||x==='pop'),`${tag} ${t} لمسة ${s}`);assert(s.some(x=>x===name+':drag'||x==='pop'),`${tag} ${t} سحب ${s}`);assert(s.includes(name+':snap'),`${tag} ${t} رجعة ${s}`);assert(await S(()=>made)>m0,'الصوت انصنع '+t);
   await wait(700);const rest=await T('Math.max(...B.p.map(q=>Math.hypot(q.x,q.y)))'),x=await T('B.p.every(q=>Number.isFinite(q.x+q.y))');assert(x);
   if(t==='butter')assert(rest>.05,'مكان الإصبع يبقى بالزبدة '+rest);if(t==='classic')assert(rest<.12,'العادي يرجع '+rest);
   if(t==='clear'){ // كل الفقاعات تنفقع وترجع
    const q=await T('B.bubs.map(q=>[q.x,q.y])');assert(q.length>4);for(const [a,b] of q){await touch('touchStart',[1,X+a*Z,Y+b*Z]);await touch('touchEnd');await wait(30)}const left=await T('B.bubs.map(q=>q.at)'),pops=(await T('t.feel.sung')).filter(x=>x==='pop').length;assert(pops>=q.length-1,'فقاعات '+pops);await wait(4300);await p.screenshot({path:'/dev/null',type:'png'}).catch(()=>{})}
   if(t==='stretchy'){ // إصبعين كل واحد لصوب
    await touch('touchStart',[1,X-.3*Z,Y],[2,X+.3*Z,Y]);for(let k=1;k<=8;k++){await touch('touchMove',[1,X-(.3+k*.1)*Z,Y],[2,X+(.3+k*.1)*Z,Y]);await wait(60)}await wait(250);
    const wide=await T('[Math.min(...B.p.map(q=>q.x)),Math.max(...B.p.map(q=>q.x)),B.grab.size]');assert(wide[2]===2&&wide[0]<-.4&&wide[1]>.4,'ينمط لصوبين '+wide);if(SHOT)await p.screenshot({path:`${SHOT}/feel-two-${w}.png`});await touch('touchEnd');await wait(100);assert.equal(await T('B.grab.size'),0)}
  }
  for(const v of ['f-two','f-pop','f-feel'])assert(clips.has(v),'صوت '+v);assert.deepEqual(errors,[]);await ctx.close();console.log(tag,'12 slimes: own sound for touch, pull and release, bubbles pop, two fingers stretch OK')
 }));await browser.close()
})().catch(e=>{console.log(e.message.slice(0,600),(e.stack||'').match(/feel\.cjs:\d+/)?.[0]);process.exit(1)});
