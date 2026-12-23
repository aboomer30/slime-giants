const {chromium}=require('playwright'),fs=require('fs'),assert=require('assert/strict');
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:390,height:844},hasTouch:true});p.setDefaultTimeout(8000);const errors=[];p.on('pageerror',e=>errors.push(e.message));
try{
 await p.route('http://127.0.0.1:8931/',r=>r.fulfill({contentType:'text/html',body:fs.readFileSync('index.html','utf8').replace('window.__sg={','window.__sg={bfs,gwalk,hasTask,unlockNext,sightRange,draw,')}));
 await p.goto('http://127.0.0.1:8931/',{waitUntil:'domcontentloaded'});
 await p.click('#nameAcc summary');await p.fill('#accName','test');await p.click('#accMake');await p.click('#avSave');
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
}finally{await b.close()}})().catch(e=>{console.log(e.message.slice(0,350));process.exit(1)})
