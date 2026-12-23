const {chromium}=require('playwright'),fs=require('fs'),assert=require('assert/strict');
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:390,height:844},hasTouch:true});p.setDefaultTimeout(8000);const errors=[];p.on('pageerror',e=>errors.push(e.message));
try{
 await p.route('http://127.0.0.1:8931/',r=>r.fulfill({contentType:'text/html',body:fs.readFileSync('index.html','utf8').replace('window.__sg={','window.__sg={bfs,gwalk,hasTask,unlockNext,sightRange,draw,')}));
 await p.goto('http://127.0.0.1:8931/',{waitUntil:'domcontentloaded'});
 await p.fill('#accName','test');await p.click('#accMake');await p.click('#avSave');
 const summary=await p.evaluate(()=>{
 const sg=__sg,out={tested:0,locked:0,gates:0,errors:[]};
 for(const mode of ['solo','vs'])for(let i=1;i<=200;i++){
 sg.startLevel(i,mode==='vs'?[]:null,mode);
 const L=sg.LV,m=L.m;
 const dist=()=>sg.bfs(m.W,m.H,...m.st,sg.gwalk);
 if(sg.hasTask(L,3)){
 out.locked++;if(L.locks.length<2)out.errors.push([mode,i,'no internal']);
 while(L.key){const k=L.key;const path=dist();if(path[Math.floor(k.y)*m.W+Math.floor(k.x)]<0)out.errors.push([mode,i,'key out of reach']);
 if(k.pair){out.gates++;if(k.pair.some(([x,y])=>sg.gwalk(x,y)))out.errors.push([mode,i,'open'])}
 sg.unlockNext(L);
 }}
 const d=dist();if(L.sp.some(s=>d[s.x+s.y*m.W]<0))out.errors.push([mode,i,'dig unreachable']);
 sg.draw();out.tested++
 }return out
 });
 console.log(summary);assert.equal(summary.errors.length,0);assert.deepEqual(errors,[]);
 await p.evaluate(()=>__sg.startLevel(41));await p.click('#ov [data-a=start]');await p.click('#lantern');
 assert.ok(await p.evaluate(()=>__sg.sightRange(__sg.LV)<__sg.LV.info.range));await p.waitForTimeout(1120);await p.click('#lantern');assert.ok(await p.evaluate(()=>__sg.sightRange(__sg.LV)===__sg.LV.info.range));console.log('lamp toggle okay');
 await p.evaluate(()=>__sg.startLevel(200));await p.click('#ov [data-a=start]');assert.deepEqual(errors,[]);
 // Neither the small map nor the player may sit where a child's thumbs are.
 for(const [w,h] of [[320,660],[390,844],[844,390],[820,1180],[1180,820]]){
  const c=await b.newContext({viewport:{width:w,height:h},hasTouch:true,isMobile:true}),q=await c.newPage();q.setDefaultTimeout(8000);q.on('pageerror',e=>errors.push(e.message));
  await q.route('http://127.0.0.1:8931/',r=>r.fulfill({contentType:'text/html',body:fs.readFileSync('index.html','utf8').replace('window.__sg={','window.__sg={draw,')}));
  await q.goto('http://127.0.0.1:8931/',{waitUntil:'domcontentloaded'});await q.fill('#accName','test');await q.click('#accMake');await q.click('#avSave');
  const bad=await q.evaluate(async()=>{
   const out=[],box=s=>document.querySelector(s).getBoundingClientRect(),rest=()=>new Promise(r=>setTimeout(r,60));
   for(const n of [1,4,41,120,200]){
    __sg.startLevel(n);await rest();const L=__sg.LV,m=box('#mini'),pads=['#act','#jhint'].map(box),bar=box('#play .hud');
    if(pads.some(a=>m.bottom>a.top&&m.left<a.right&&m.right>a.left)||m.bottom>innerHeight/2)out.push([n,'map near thumbs',m.bottom]);
    if(m.top<bar.bottom-1)out.push([n,'map under the bar',m.top,bar.bottom]);
    for(let y=0;y<L.m.H;y++)for(let x=0;x<L.m.W;x++)if(L.m.g[y][x]===0){
     L.p.x=x+.5;L.p.y=y+.5;__sg.draw();const [X,Y]=L.at;
     if(Y<bar.bottom||Y>pads[0].top+4||X<0||X>innerWidth)out.push([n,x,y,'player hidden',Math.round(X),Math.round(Y)]);
     if(X<m.right&&Y<m.bottom&&!document.querySelector('#mini').classList.contains('see'))out.push([n,x,y,'solid map over player'])
    }
   }return out
  });assert.deepEqual(bad.slice(0,4),[],w+'x'+h);await c.close()
 }
 assert.deepEqual(errors,[]);console.log('small map and player clear of the thumbs');
}finally{await b.close()}})().catch(e=>{console.log(e.message.slice(0,350));process.exit(1)})
