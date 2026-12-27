// عالم البركان وبلاد الحلاو، والمدفع والمنطاد والزحليقة، على الشاشة. node tests/worlds.cjs <المقاس> [lava|candy|build]
// يلعب بنفس أزرار اللاعب. SHOT=مجلد يحفظ صور.
const {chromium}=require('playwright'),fs=require('fs'),assert=require('node:assert/strict');const url='https://slime-giants.pages.dev/',[w,h]=(process.argv[2]||'390x844').split('x').map(Number),part=process.argv[3]||'lava',SHOT=process.env.SHOT;
const BLANK='<!DOCTYPE html><html lang="ar" dir="rtl"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><style>html,body{margin:0;height:100%}</style><div id="obby"></div></html>';
(async()=>{const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']}),errors=[];
try{
 const c=await b.newContext({viewport:{width:w,height:h},hasTouch:true,isMobile:true,deviceScaleFactor:1}),p=await c.newPage();p.setDefaultTimeout(15000);p.on('pageerror',e=>errors.push(e.message));if(!SHOT)await p.addInitScript(()=>Object.defineProperty(window,'devicePixelRatio',{value:.15}));
 await p.route('**/*',r=>{const u=new URL(r.request().url());if(u.pathname==='/blank')return r.fulfill({body:BLANK,contentType:'text/html'});const f='.'+u.pathname;return u.origin+'/'===url&&/^\/(obby|play|tests)\/[\w.-]+$/.test(u.pathname)&&fs.existsSync(f)?r.fulfill({path:f,contentType:'text/javascript'}):r.abort()});
 await p.goto(url+'blank');await p.evaluate(async()=>{const {openObby}=await import('/obby/obby.mjs');window.said=[];window.__obby=openObby(document.getElementById('obby'),{muted:true,voice:k=>k&&said.push(k),stars:()=>'32001',onFinish:()=>['+10 ذهب']})});
 const shot=n=>SHOT&&p.screenshot({path:`${SHOT}/${part}-${w}-${n}.png`});
 if(part==='build'){
  await shot('menu');const off=await p.evaluate(()=>[...document.querySelectorAll('.obPick button')].filter(e=>{const r=e.getBoundingClientRect();return r.left<0||r.right>innerWidth||r.height<48}).length);assert.equal(await p.locator('.obPick button').count(),5);assert.equal(off,0);
  await p.tap('[data-ob=mine]');await p.tap('[data-ob=slot0]');await p.waitForSelector('.ob.make');
  const seen=()=>p.evaluate(()=>{const t=__obby.test,box=document.querySelector('.obMakeBox').getBoundingClientRect();return{feet:t.feet(),panel:box.top,top:document.querySelector('.obMakeTop').getBoundingClientRect().bottom}});
  await p.tap('[data-bit=a]');
  for(const [k,sky] of [['i','v'],['j','c'],['k','d'],['i','s']]){
   await p.tap(`[data-bit=${k}]`);await p.waitForTimeout(900);const s=await seen();assert(s.feet<s.panel-8&&s.feet>s.top+20,k+' hidden '+JSON.stringify(s));await shot('piece-'+k+sky);
   if(k==='j'){const y=()=>p.evaluate(()=>__obby.test.world.p.y),a=await y();let up=a;for(let i=0;i<12;i++){await p.waitForTimeout(200);up=Math.max(up,await y())}assert(up>a+1,'the balloon does not show its ride');await shot('ride')}
   for(let i=0;i<5&&await p.evaluate(()=>__obby.test.maker.sky)!==sky;i++)await p.tap('[data-mk=sky]')}
  // خمس عوالم، وترجع لأولها.
  const seenSky=[];for(let i=0;i<5;i++){seenSky.push(await p.evaluate(()=>__obby.test.maker.sky));await p.tap('[data-mk=sky]')}assert.equal(new Set(seenSky).size,5);
  await p.tap('[data-mk=play]');await p.waitForSelector('.ob.play:not(.make)')
 }else{const n=part==='lava'?3:4;await p.evaluate(n=>__obby.test.play(n),n);assert.equal(await p.textContent('.ob [data-name]'),n+1+'. '+(n===3?'جبل البركان':'بلاد الحلاو'))}
 await p.evaluate(async()=>{const {pilot}=await import('/tests/obby-pilot.mjs'),t=__obby.test;t.pilot(pilot(t.world))});
 // يمشي نص ثانية كل مرة، ويصور أول ما يدخل كل شي يديد.
 const got=new Set();for(let k=0;k<260;k++){
  const s=await p.evaluate(()=>{const t=__obby.test,w=t.world,o=w.path[w.p.ground];t.frame(.2);return{won:w.won,fly:!!w.p.fly&&w.p.fly.s>.3,load:w.p.load>0&&w.p.load<.6,air:!!o?.lift&&o.k>.45,sled:!!o?.slide&&w.p.z<o.z,jet:!!o?.jets,node:w.node}});
  for(const q of ['fly','load','air','sled','jet'])if(s[q]&&!got.has(q)){got.add(q);await shot(q)}if([5,9].includes(s.node)&&!got.has(s.node)){got.add(s.node);await shot('node'+s.node)}
  if(s.won)break;if(k%8===7)await p.waitForTimeout(1)}
 assert(await p.evaluate(()=>__obby.test.world.won),'did not finish');for(const q of {lava:['fly','load','jet'],candy:['fly','air','sled'],build:['fly','air','sled']}[part])assert(got.has(q),'never saw '+q);
 await p.evaluate(()=>{for(let i=0;i<8;i++)__obby.test.frame(.3)});await shot('won');
 assert.deepEqual(errors,[]);console.log('New jump worlds',w+'x'+h,part,'OK')
}finally{if(errors.length)console.log(errors.slice(0,4));await b.close()}
})().catch(e=>{console.log(e.message.slice(0,700),(e.stack||'').match(/worlds\.cjs:\d+/)?.[0]);process.exit(1)});
