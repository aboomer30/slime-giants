// ضربات الجزاء باللمس: node tests/pens.cjs shoot|keep|cup 390x844 [مجلد الصور]. يحتاج dist (sh scripts/build.sh).
const {chromium}=require('playwright'),fs=require('fs'),assert=require('assert/strict'),{resolve}=require('path');
const [W,H]=(process.argv[3]||'390x844').split('x').map(Number),out=process.argv[4]||process.env.SHOT,part=process.argv[2],html=fs.readFileSync(resolve('index.html'),'utf8'),url='https://slime-giants.pages.dev/';
(async()=>{
 const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']}),c=await b.newContext({viewport:{width:W,height:H},hasTouch:true,isMobile:true}),p=await c.newPage(),errors=[];p.setDefaultTimeout(30000);p.on('pageerror',e=>errors.push(e.message));
 try{
  await p.route('**/*',r=>{const u=new URL(r.request().url());if(u.origin+'/'!==url)return r.abort();if(u.pathname==='/')return r.fulfill({body:html,contentType:'text/html'});const f='dist'+u.pathname;if(!u.pathname.startsWith('/api/')&&fs.existsSync(f)&&fs.statSync(f).isFile())return r.fulfill({path:f});return r.abort()});
  await p.goto(url);await p.tap('[data-isle=quick]');await p.waitForFunction(()=>window.__sg.S);await p.evaluate(()=>{document.querySelector('#gov').classList.remove('on');__sg.S.tr;__sg.show('games')});
  const shot=n=>out&&p.screenshot({path:`${out}/pens-${n}-${W}x${H}.png`}),G=(f,x)=>p.evaluate(`(${f})(document.querySelector('.arcCanvas').state(),${JSON.stringify(x)??'null'})`),until=(f,t=30000)=>p.waitForFunction(`(()=>{const s=document.querySelector('.arcCanvas')?.state?.();return !!s&&(${f})(s.g)})()`,null,{timeout:t,polling:30}),wait=ms=>p.waitForTimeout(ms);
  const start=async(w=0,l=0)=>{await p.evaluate(([w,l])=>{__sg.S.tr.arc.pens={w,l};__sg.arc('pens')},[w,l]);await p.waitForFunction(()=>[...document.querySelectorAll('.pnShelf img,.pnLad img')].filter(i=>i.naturalWidth>100).length===6);await shot('page'+w);const wide=await p.evaluate(()=>document.documentElement.scrollWidth);assert(wide<=W+1,'عرض الصفحة '+wide);await p.tap('#arcGo');await until('g=>g.t>.2')};
  // يحط إصبعه على مكان بالقول ويشيله: تنشات هناك.
  const hold=async(x,y)=>{const q=await G('(s,q)=>s.at(q[0],q[1])',[x,y]);assert(q[0]>4&&q[0]<W-4&&q[1]>50&&q[1]<H-4,'الزاوية برا الشاشة '+q);return q};
  const kick=async(x,y)=>{await until('g=>g.over||g.mine&&g.phase==="aim"');if(await G('s=>s.g.over'))return;const q=await hold(x,y);await p.mouse.move(...q);await p.mouse.down();await wait(120);await p.mouse.up();await until('g=>g.phase!=="aim"')};
  if(part==='shoot'){
   await start();await wait(1500);assert.equal(await p.locator('.pnHand.shoot').count(),1,'اليد تعلّم');
   const spot=await G('s=>s.at(0,.3,8)');assert(spot[1]<H+4&&spot[1]>H*.5,'الكورة تبين '+spot);for(const x of [-2.3,2.3])for(const y of [.4,2.1])await hold(x,y);
   // من فوق القول: الدايرة عند الإصبع.
   let q=await hold(1.8,1.5);await p.mouse.move(...q);await p.mouse.down();await wait(200);const a=await G('s=>({...s.g.aim})');assert(Math.abs(a.x-1.8)<.12&&Math.abs(a.y-1.62)<.15,JSON.stringify(a));await shot('aim');q=await hold(-2,.7);await p.mouse.move(...q,{steps:4});await wait(100);assert((await G('s=>s.g.aim.x'))<-1.8);assert.equal(await G('s=>s.g.phase'),'aim','ما تنشات لين يشيل إصبعه');await p.mouse.up();await until('g=>g.phase==="fly"||g.phase==="show"');assert((await G('s=>s.g.shot.x'))<-1.8);
   await until('g=>g.phase==="show"');await wait(350);await shot('shot');assert.equal(await p.locator('.pnRow').first().locator('.in,.no').count(),1);
   await until('g=>g.n===2&&g.phase==="aim"');
   // ضغطة من تحت بدون سحب ما تشوت، والسحب من تحت يشوت.
   const low=[W/2,H*.86];await p.mouse.move(...low);await p.mouse.down();await wait(60);await p.mouse.up();await wait(250);assert.equal(await G('s=>s.g.phase'),'aim','الضغطة تحت ما تشوت');
   await p.mouse.move(...low);await p.mouse.down();await p.mouse.move(low[0]+W*.16,low[1]-H*.05,{steps:5});await wait(80);const d=await G('s=>({...s.g.aim})');assert(d.x>.5&&d.y>1,JSON.stringify(d));await p.mouse.up();await until('g=>g.phase!=="aim"');
   assert.equal(await p.locator('.pnHand.shoot').count(),0,'اليد تختفي بعد ما يعرف')
  }
  if(part==='keep'){
   await start(1);await kick(-2,.6);await until('g=>!g.mine&&g.phase==="ready"&&(g.wait=6)');await wait(150);assert.equal(await p.locator('.pnHand.keep').count(),1);
   // القفازات تلحق الإصبع، من تحت القول بعد عشان إصبعه ما يغطيها.
   const y=(await G('s=>s.at(0,0,-.7)'))[1]+Math.min(90,(H-(await G('s=>s.at(0,0,-.7)'))[1])*.6),l=(await G('s=>s.at(-2,1,-.7)'))[0],r=(await G('s=>s.at(2,1,-.7)'))[0];await p.mouse.move(W/2,y);await p.mouse.down();await p.mouse.move(l,y,{steps:3});await wait(350);const a=await G('s=>s.g.hand.x');await p.mouse.move(r,y,{steps:3});await wait(500);const z=await G('s=>s.g.hand.x');assert(Math.abs(a)>1.5&&Math.abs(z)>1.5&&a*z<0,'القفازات '+a+' '+z);
   const screen=await G('s=>s.at(s.g.hand.x,s.g.hand.y,-.7)');assert(Math.abs(screen[0]-r)<40,'القفازات عند الإصبع '+screen+' '+r);await shot('keep');await p.mouse.up();await G('s=>{s.g.wait=0}');
   let saved=0,shown=0;for(let i=0;i<4&&!saved;i++){await kick(2,.6);await until('g=>g.over||!g.mine&&g.phase==="fly"');if(await G('s=>s.g.over'))break;await p.mouse.move(W/2,y);await p.mouse.down();for(let k=0;k<14;k++){const q=await G('s=>s.g.mine||s.g.phase!=="fly"?null:s.at(s.g.shot.x,s.g.shot.y-.3,-.7)');if(!q)break;await p.mouse.move(Math.max(4,Math.min(W-4,q[0])),y);await wait(40)}await until('g=>g.phase==="show"');if(await G('s=>s.g.result==="save"'))saved++;if(saved&&!shown++){await wait(150);await shot('save')}await p.mouse.up()}
   assert(saved,'ما صد ولا وحدة')
  }
  if(part==='cup'){
   // آخر مباراة بالكاس: يفوز فيها ويرفع الكاس، وينحفظ وينفتح شكل جديد.
   const w=+(process.env.WINS||5);await start(w);const c0=await p.evaluate(()=>[__sg.S.coins,__sg.S.gems]);
   for(let i=0;i<9;i++){await until('g=>g.over||g.mine&&g.phase==="aim"');if(await G('s=>s.g.over'))break;const q=await G('s=>{const g=s.g;return g.hand.x>0?-2.1:2.1}');await kick(q,.45);if(i===0){await wait(700);await shot('night')}await until('g=>g.over||!g.mine&&g.phase==="fly"');if(await G('s=>s.g.over'))break;await G('s=>{s.g.goal={x:s.g.shot.x,y:s.g.shot.y};s.g.hand={x:s.g.shot.x,y:s.g.shot.y}}')}
   await until('g=>g.over');const [mine,his]=await G('s=>s.g.score');assert(mine>his,mine+'-'+his);await wait(1500);await shot('lift');await p.waitForSelector('.arcCard.end .pnShelf img',{timeout:20000});await wait(700);await shot('end'+w);
   assert.equal(await p.evaluate(()=>__sg.S.tr.arc.pens.w),w+1);const n=Math.floor((w+1)/3);assert.equal(await p.locator('.pnShelf .on').count(),Math.min(5,n));assert((await p.textContent('.arcCard h3')).includes('الكاس'));const c1=await p.evaluate(()=>[__sg.S.coins,__sg.S.gems]);assert(c1[0]>=c0[0]+(w<15?60:0),c1.join());assert.equal(c1[1],c0[1]+(w<15?1:0));
   assert((await p.textContent('#arcAgain')).includes('الجاية'));assert((await p.evaluate(()=>document.documentElement.scrollWidth))<=W+1);await p.tap('#arcAgain');await until('g=>g.t>.2');
   // الخسارة ما ترجّعه من البداية، بس تسهّل عليه.
   await G('s=>{s.g.score=[0,4];s.g.pips=[Array(5).fill(false),Array(5).fill(true)];s.g.n=9;s.g.phase="show";s.g.u=2}');await p.waitForSelector('.arcCard.end .pnShelf img',{timeout:20000});assert.deepEqual(await p.evaluate(()=>{const A=__sg.S.tr.arc.pens;return[A.w,A.l]}),[w+1,1])
  }
  assert.deepEqual(errors,[]);console.log('Penalties',part,`${W}x${H}`,'OK')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exit(1)});
