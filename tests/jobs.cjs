// «مدينة المهن» باللمس: node tests/jobs.cjs fire|care|find|grow 390x844 [مجلد الصور]
const {chromium}=require('playwright'),fs=require('fs'),assert=require('assert/strict'),{resolve}=require('path');
const [W,H]=(process.argv[3]||'390x844').split('x').map(Number),out=process.argv[4]||process.env.SHOT,part=process.argv[2],html=fs.readFileSync(resolve(process.env.LEVEL_HTML||'index.html'),'utf8'),url='https://slime-giants.pages.dev/';
(async()=>{
 const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']}),c=await b.newContext({viewport:{width:W,height:H},hasTouch:true,isMobile:true}),p=await c.newPage(),errors=[];p.setDefaultTimeout(25000);p.on('pageerror',e=>errors.push(e.message));p.on('dialog',d=>{errors.push('dialog');d.dismiss()});
 try{
  await p.route('**/*',r=>{const u=new URL(r.request().url());if(u.origin+'/'!==url)return r.abort();if(u.pathname==='/')return r.fulfill({body:html,contentType:'text/html'});const f='dist'+u.pathname;if(!u.pathname.startsWith('/api/')&&fs.existsSync(f)&&fs.statSync(f).isFile())return r.fulfill({path:f,contentType:/js$/.test(f)?'text/javascript':f.endsWith('mp3')?'audio/mpeg':'application/octet-stream'});return r.abort()});await p.routeWebSocket(/.*/,w=>w.close());
  await p.goto(url);await p.tap('[data-isle=quick]');await p.waitForFunction(()=>window.__sg.S);await p.evaluate(()=>{document.querySelector('#gov').classList.remove('on');__sg.S.tr;__sg.show('games')});
  const shot=n=>out&&p.screenshot({path:`${out}/jobs-${n}-${W}x${H}.png`}),state=f=>p.evaluate(`(()=>{const s=document.querySelector('.arcCanvas').state(),g=s.g;return (${f})(s,g)})()`),until=f=>p.waitForFunction(`(()=>{const s=document.querySelector('.arcCanvas')?.state?.(),g=s?.g;return !!g&&(${f})(s,g)})()`).catch(async e=>{throw Error(f+' '+JSON.stringify(await state((s,g)=>[g.t,g.state,g.i,g.p,s.still()]).catch(()=>0)))}),fits=async(q,n)=>{for(const r of await p.locator(q).evaluateAll(l=>l.filter(e=>e.offsetParent).map(e=>{const r=e.getBoundingClientRect();return[r.left,r.top,r.right,r.bottom,r.width,r.height]})))assert(r[0]>=-1&&r[2]<=W+1&&r[1]>=-1&&r[3]<=H+1&&r[4]>=44&&r[5]>=44,n+' '+r.map(Math.round))};
  // البطاقة بصفحة الألعاب، وصفحة الاختيار بصور السيارات.
  await p.evaluate(()=>__sg.arc('jobs'));await p.waitForFunction(()=>[...document.querySelectorAll('.jbCars img')].filter(i=>i.naturalWidth>100).length===3);await fits('[data-job]','المهن');await shot('pick');
  const spot=async f=>await state(f),wait=ms=>p.waitForTimeout(ms),gold=()=>p.evaluate(()=>__sg.S.coins),before=await gold();
  const play=async(k,pic)=>{
   /* أول بيت مكانه عشوائي، وتجربة العصا ممكن توصّله بروحها. */await until(pic?(s,g)=>/drive|act/.test(g.state)&&!g.over:(s,g)=>g.state==='drive'&&!g.over);await state((s,g)=>{if(g.state!=='drive')return;const q=s.home();s.go(q.px,q.pz)});await until((s,g)=>g.state==='act');await until(s=>s.still());const n=await state((s,g)=>g.i);
   if(k===0){
    if(pic)await shot('fire');const all=await state((s,g)=>g.call.flames.map(f=>f.i));
    for(const i of all){const q=await p.evaluate(i=>{const s=document.querySelector('.arcCanvas').state();return s.g.state==='act'?s.flame(i):null},i);if(!q)break;assert(q[0]>4&&q[0]<W-4&&q[1]>60&&q[1]<H-4,'النار برا الشاشة '+q);const hit=await p.evaluate(([x,y])=>document.elementFromPoint(x,y)?.closest('.v3')?1:0,q);assert(hit,'النار تحت زر');await p.mouse.move(...q);await p.mouse.down();await p.waitForFunction(i=>{const g=document.querySelector('.arcCanvas')?.state().g;return !g||!g.calls[g.i]?.flames||g.state!=='act'||g.call.flames.find(f=>f.i===i)?.h<=0},i);if(pic&&i===all[0])await shot('water');await p.mouse.up()}
   }
   if(k===1){
    const m=await p.locator('.v3').boundingBox();if(pic)await shot('heart');
    for(let round=0;round<3;round++){
     for(let i=0;i<3;i++)await p.touchscreen.tap(m.x+m.width/2,m.y+m.height*.45);await p.waitForSelector('.jbTray:not([hidden]) button');await fits('.jbTray button','الأدوات');if(pic&&!round)await shot('tools');
     const ill=await state((s,g)=>g.sick.ill),bad=await p.$$eval('.jbTray button',(l,ill)=>l.map(b=>+b.dataset.give).find(i=>i!==ill),ill);if(pic&&!round){await p.tap(`[data-give="${bad}"]`);await p.waitForSelector(`[data-give="${bad}"]:disabled`);assert.equal(await state((s,g)=>g.taps),1)}
     // سحب الأداة للمريض مثل الضغط.
     const r=await p.locator(`[data-give="${ill}"]`).boundingBox();await p.mouse.move(r.x+r.width/2,r.y+r.height/2);await p.mouse.down();await p.mouse.move(m.x+m.width/2,m.y+m.height*.45,{steps:3});await p.mouse.up();await p.waitForFunction(n=>{const g=document.querySelector('.arcCanvas')?.state().g;return !g||g.i!==n||g.state!=='act'||g.sick?.beats===0},n);if(await state((s,g)=>g.state)!=='act')break;await wait(1500)
    }
   }
   if(k===2){
    if(pic)await shot('photo');await until((s,g)=>g.state==='seek');assert(await p.isVisible('.jbCard img'));
    if(pic){await state((s,g)=>{const q=s.spots[g.call.kids[1].s];s.go(q.x,q.z)});await wait(600);assert.equal(await state((s,g)=>g.state),'seek','الغلط ما يوقف');await shot('seek')}
    await state((s,g)=>{const q=s.spots[g.call.kids[0].s];s.go(q.x,q.z)});await until((s,g)=>g.state==='home');if(pic){await wait(500);await shot('found')}await state((s,g)=>{const q=s.home();s.go(q.px,q.pz)})
   }
   await p.waitForFunction(n=>{const g=document.querySelector('.arcCanvas')?.state().g;return !g||g.done.has(n)},n);if(pic){await wait(700);await shot('done'+k)}
   await p.waitForFunction(n=>{const g=document.querySelector('.arcCanvas')?.state?.().g;return !g||g.i!==n||g.over},n)
  };
  if(part!=='grow'){const k=['fire','care','find'].indexOf(part);
   await p.waitForSelector(`[data-job="${k}"]`);await p.tap(`[data-job="${k}"]`);await until((s,g)=>g.t>.4);assert.equal(await state((s,g)=>g.job),k);assert.equal(await state(s=>s.car().k),k);if(!k)await shot('drive');
   // العصا تحرك السيارة صوب الإصبع.
   if(k===1){const m=await p.locator('.v3').boundingBox(),x=await state((s,g)=>g.p.x);await p.mouse.move(m.x+m.width/2,m.y+m.height*.7);await p.mouse.down();await p.mouse.move(m.x+m.width/2+50,m.y+m.height*.7,{steps:4});await until(new Function('return (s,g)=>g.p.x>'+(x+1.5))());await p.mouse.up()}
   for(let i=0;i<3;i++)await play(k,!i);await p.waitForSelector('.arcCard.end .jbNew img');await p.waitForFunction(()=>document.querySelector('.jbNew img').naturalWidth>100);assert.equal(await p.locator('.arcStars .on').count()>=1,true);await wait(700);if(!k)await shot('end');
   assert.deepEqual(await p.evaluate(()=>__sg.S.tr.arc.jobs.j),[0,1,2].map(i=>+(i===k)));assert(await gold()>before,'ياخذ ذهب');await wait(400);await p.tap('.arcCard [data-arc=jobs]');await p.waitForSelector('.jbCars')
  }else{
  // السيارة تكبر بعد ثاني دوام، والرجوع يرجع لصفحة الاختيار.
  await p.evaluate(()=>{(__sg.S.tr.arc.jobs={}).j=[1,9,14]});await p.evaluate(()=>__sg.arc('jobs'));await p.waitForFunction(()=>document.querySelectorAll('.jbPips .on').length===1+4+5);await wait(900);await shot('grown');
  await p.tap('[data-job="0"]');await until((s,g)=>g.t>.3);await p.tap('#arcBack');await p.waitForSelector('.jbCars');await p.tap('[data-job="0"]');await until((s,g)=>g.t>.3);await p.evaluate(()=>{const s=document.querySelector('.arcCanvas').state(),g=s.g;g.done.add(0).add(1);g.i=2;g.state='cheer';g.wait=0;g.score=260});await p.waitForSelector('.jbNew.up');assert.equal(await p.locator('.jbPips .on').count(),2);await wait(900);await shot('up')}
  assert.deepEqual(errors,[]);console.log(`jobs ${part} ${W}x${H} OK`)
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exit(1)});
