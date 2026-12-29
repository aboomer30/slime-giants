// موسيقى الألعاب: كل لعبة تشغل مقطوعتها بس وهي شغالة، وتوطي وقت الكلام، وتوقف مع مفتاح الموسيقى وإذا خلصت أو طلع. node tests/score.cjs 390x844 [a|b|c]
const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('fs');
const [W,H]=(process.argv[2]||'390x844').split('x').map(Number),part=process.argv[3]||'',url='https://slime-giants.pages.dev/';
(async()=>{const b=await chromium.launch(),errors=[],asked=[];try{
 const c=await b.newContext({viewport:{width:W,height:H},hasTouch:true,isMobile:true,reducedMotion:'reduce'}),p=await c.newPage();p.setDefaultTimeout(25000);p.on('pageerror',e=>errors.push(e.message));await p.routeWebSocket(/.*/,s=>s.close());
 await p.route('**/*',r=>{const u=new URL(r.request().url()),f='dist'+(u.pathname==='/'?'/index.html':u.pathname);if(u.origin+'/'!==url||u.pathname.startsWith('/api/'))return r.abort();if(u.pathname.startsWith('/play/music/'))asked.push(u.pathname.slice(12,-4));return fs.existsSync(f)&&fs.statSync(f).isFile()?r.fulfill({path:f,contentType:/js$/.test(f)?'text/javascript':f.endsWith('mp3')?'audio/mpeg':f.endsWith('html')?'text/html':'application/octet-stream'}):r.fulfill({status:404,body:''})});
 // loops: مصادر الموسيقى الشغالة. low: آخر وطي طلبته.
 await p.addInitScript(()=>{window.loops=new Set;const s=AudioBufferSourceNode.prototype.start,q=AudioBufferSourceNode.prototype.stop;AudioBufferSourceNode.prototype.start=function(...a){if(this.loop){loops.add(this);this.addEventListener('ended',()=>loops.delete(this))}return s.apply(this,a)};window.lows=[];const t=AudioParam.prototype.setTargetAtTime;AudioParam.prototype.setTargetAtTime=function(v,...a){lows.push(v);return t.call(this,v,...a)}});
 const tune=v=>p.waitForFunction(v=>__sg.tune===v&&loops.size===(v?1:0),v),wait=ms=>p.waitForTimeout(ms),sw=k=>p.evaluate(k=>document.querySelector(`#sndPop [data-snd=${k}]`).click(),k),hub=()=>p.evaluate(()=>__sg.show('hub'));
 const go=async id=>{await p.evaluate(id=>__sg.arc(id),id);await p.locator('#arcGo').tap()};
 await p.goto(url);if(await p.isVisible('[data-isle=quick]'))await p.tap('[data-isle=quick]');await p.waitForSelector('#hub.on');await wait(400);assert.deepEqual(asked,[],'ما يحمّل موسيقى قبل ما يحتاجها');
 const OPEN={house:()=>__sg.visit(),isle:()=>__sg.isle(),pet:()=>__sg.pet(),obby:()=>__sg.arc('obby')};
 const run=async l=>{for(const [id,t] of l){if(OPEN[id])await p.evaluate(OPEN[id]);else await go(id);try{await tune(t)}catch{throw Error(id+' '+JSON.stringify(await p.evaluate(()=>[__sg.tune,loops.size])))}await hub();await tune('')}};
 if(!part||part==='a')await run([['track','race'],['car','race'],['fair','fair'],['park','fair'],['show','show']]);
 if(!part||part==='b')await run([['sea','sea'],['hunt','sea'],['house','home'],['isle','home'],['pet','home'],['obby','city']]);
 if(!part||part==='c'){
  // اللي بدون موسيقى: ولا حتى يتحمّل شي.
  for(const id of ['merge','diff','beat','stack']){const n=asked.length;await go(id);await p.waitForSelector('.arcOn .arcCanvas, .arcOn #arcBox>*');await wait(700);assert.equal(await p.evaluate(()=>loops.size),0,id);assert.equal(asked.length,n,id);await hub()}
  await go('sea');await tune('sea');
  // كلام البنت: الموسيقى توطي وترجع.
  await wait(2500);await p.evaluate(()=>{lows.length=0;document.body.insertAdjacentHTML('beforeend','<button id="zz" data-voice="g-sea"></button>');zz.click()});await p.waitForFunction(()=>lows.includes(.35));await p.waitForFunction(()=>lows.at(-1)===1);
  // المفتاح: توقف وترجع، بدون ما تتحمّل مرة ثانية. والصوت كله بعد.
  await sw('music');await tune('');await sw('music');await tune('sea');await sw('all');await tune('');await sw('all');await tune('sea');assert.equal(asked.filter(x=>x==='sea').length,1);
  // قفل الشاشة: تسكت على طول، وترجع إذا رجع.
  const hide=v=>p.evaluate(v=>{Object.defineProperty(document,'hidden',{configurable:true,get:()=>v});document.dispatchEvent(new Event('visibilitychange'))},v);await hide(true);await p.waitForFunction(()=>loops.size===0,null,{timeout:900});await hide(false);await tune('sea');
  // خلصت اللعبة: تسكت وقت النتيجة. وإذا عادها ترجع.
  await hub();await go('track');await tune('race');await p.waitForFunction(()=>{const g=document.querySelector('.arcCanvas').state();if(!(g.t>1))return false;g.me.s=Math.max(g.me.s,g.goal-8);return true},null,{timeout:40000});await p.waitForSelector('#arcHost .arcCard.end');await tune('');await wait(600);await p.locator('#arcAgain').tap();await tune('race');
  // مقفولة من قبل: ما تتحمّل أصلاً.
  await hub();await tune('');await sw('music');const n=asked.length;await go('track');await p.waitForSelector('.arcCanvas');await wait(1200);assert.equal(asked.length,n);assert.equal(await p.evaluate(()=>loops.size),0)
 }
 assert.deepEqual(errors,[]);console.log(`Score ${W}x${H} ${part||'all'}: every game its own piece, softer while talking, switch, hidden page and end OK`)
}catch(e){console.error(String(e.stack).split('\n').filter(l=>!/node:/.test(l)).slice(0,6).join('\n').slice(0,900),errors);process.exitCode=1}finally{await b.close()}})();
