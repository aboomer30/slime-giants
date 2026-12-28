// جزيرتي بالمتصفح: node tests/isle.cjs <المقاس> [build|plan|walk|grow|visit]. ما يلمس الموقع المنشور.
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),assert=require('node:assert/strict');
const [size='390x844',part='build']=process.argv.slice(2),[W,H]=size.split('x').map(Number),SHOT=process.env.SHOT,url='https://slime-giants.pages.dev/';
(async()=>{const b=await chromium.launch(),errors=[],said=[];const c=await b.newContext({viewport:{width:W,height:H},hasTouch:true,isMobile:true,deviceScaleFactor:SHOT?2:1}),p=await c.newPage();p.setDefaultTimeout(15000);p.on('pageerror',e=>errors.push(e.message));
 await p.route('**/*',r=>{const u=new URL(r.request().url());if(u.origin+'/'!==url)return r.abort();if(u.pathname==='/')return r.fulfill({path:'index.html',contentType:'text/html'});const f='.'+u.pathname;if(/^\/guide\/say\//.test(u.pathname))said.push(path.basename(f,'.mp3'));if(!u.pathname.startsWith('/api/')&&fs.existsSync(f)&&fs.statSync(f).isFile())return r.fulfill({path:f,contentType:/js$/.test(f)?'text/javascript':f.endsWith('mp3')?'audio/mpeg':'application/octet-stream'});return r.fulfill({status:404,body:''})});
 const shot=n=>SHOT&&p.screenshot({path:`${SHOT}/is-${W}-${n}.png`}),G=(f,x)=>p.evaluate(`(${f})(__sg.game,${JSON.stringify(x??null)})`),until=(f,x)=>p.waitForFunction(`__sg.game&&(${f})(__sg.game,${JSON.stringify(x??null)})`),wait=ms=>p.waitForTimeout(ms),fits=async n=>assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),n+' too wide');
 const seen=async q=>{const r=await p.locator(q).boundingBox();assert(r&&r.x>=-1&&r.y>=-1&&r.x+r.width<=W+1&&r.y+r.height<=H+1,q+' off screen '+JSON.stringify(r));return r};
 const apart=async(...l)=>{const r=[];for(const q of l)r.push([q,await seen(q)]);for(const [a,x] of r)for(const [d,y] of r)assert(a===d||x.x+x.width<=y.x+1||y.x+y.width<=x.x+1||x.y+x.height<=y.y+1||y.y+y.height<=x.y+1,a+' over '+d)};
 const bl=()=>p.evaluate(()=>({...__sg.S.isle.bl,coins:__sg.S.coins})),open=async()=>{await p.evaluate(()=>__sg.show('games'));await p.locator('[data-myisle]').first().scrollIntoViewIfNeeded();await p.locator('[data-myisle]').first().tap();await until('g=>g.isle')},still=()=>until('g=>g.calm()').then(()=>wait(900));
 // يضغط خانة بالشاشة: أعلى وجه المكعب أو الأرض.
 const tap=async(x,y,z)=>{const [a,d]=await G('(g,c)=>g.point(...c)',[x+.5,y,z+.5]);await p.touchscreen.tap(a,d);await wait(120);return[a,d]};
 const drag=async(a,d)=>{await p.mouse.move(...a);await p.mouse.down();await p.mouse.move(...d,{steps:12});await p.mouse.up();await wait(150)};
 try{
  await p.goto(url);await p.tap('[data-isle=quick]');await p.waitForFunction(()=>window.__sg.S);
  if(part==='build'){
   await p.evaluate(()=>__sg.show('games'));await p.locator('[data-myisle]').first().scrollIntoViewIfNeeded();await wait(250);await shot('list');await open();await until('g=>g.mode==="build"');await still();await fits('build');
   await apart('[data-is=walk]','[data-is=wipe]','[data-is=undo]','[data-is=plans]','[data-is=grow]');await apart('.isMoon','.isUp','[data-is=left]','[data-is=near]','[data-is=right]','.isBar');await shot('first');assert(await p.locator('.isHand').isVisible(),'hand');
   // ضغطة تحط مكعب، وضغطة فوقه تحط الثاني فوقه.
   await tap(14,0,12);assert.equal(await G('g=>g.isle.n'),1);assert.equal(await G('g=>g.id(g.isle.get(14,0,12))'),'wood');await still();await p.tap('[data-kind=red]');await tap(14,1,12);assert.equal(await G('g=>g.id(g.isle.get(14,1,12))'),'red');assert(!await p.locator('.isHand').count(),'hand gone');
   // سحبة على الأرض تحط صف، وتبقى على نفس السطح.
   await still();const a=await G('g=>g.point(10.5,0,14.5)'),d=await G('g=>g.point(17.5,0,14.5)');await drag(a,d);const row=await G('g=>Array.from({length:8},(_,i)=>g.isle.get(10+i,0,14)).filter(Boolean).length');assert(row>=6,'row '+row);assert.equal(await G('g=>Array.from({length:8},(_,i)=>g.isle.get(10+i,1,14)).filter(Boolean).length'),0);await shot('row');
   // رجوع خطوة يشيل الصف كله، والممحاة تشيل واحد.
   const n=await G('g=>g.isle.n');await p.tap('[data-is=undo]');assert.equal(await G('g=>g.isle.n'),n-row);await p.tap('[data-is=wipe]');assert.equal(await p.locator('[data-is=wipe]').getAttribute('aria-pressed'),'true');await still();await tap(14,2,12);assert.equal(await G('g=>g.isle.get(14,1,12)'),0);await p.tap('[data-is=undo]');assert.equal(await G('g=>g.id(g.isle.get(14,1,12))'),'red');
   // يلف ويقرّب، وبعدها الضغطة بمكانها الصح.
   await p.tap('[data-is=right]');await still();await p.tap('[data-kind=blue]');await tap(12,0,13);assert.equal(await G('g=>g.id(g.isle.get(12,0,13))'),'blue');await p.tap('[data-is=near]');await still();await shot('far');await p.tap('[data-is=near]');await p.tap('[data-is=near]');await still();
   // بعد ٣٠ مكعب تنفتح أنواع يديدة وياخذ ذهب.
   const was=(await bl()).coins,k=await p.locator('[data-kind]').count();await p.evaluate(()=>{__sg.game.data.n=29});await tap(16,0,12);await wait(200);await p.waitForFunction(k=>document.querySelectorAll('[data-kind]').length>k,k);assert.equal((await bl()).coins,was+20);await shot('new');await wait(1400);
   const s=await bl();assert(s.c.length>5);assert.equal(s.n,30);assert.equal(s.l,1);
   // الباب ينفتح، والطلعة والرجعة تحفظ. وزر الرجوع: من البناء للمشي، ومن المشي للألعاب.
   const m=await G('g=>g.isle.n');await p.tap('#arcBack');assert.equal(await G('g=>g.mode'),'');await p.tap('#arcBack');await p.waitForSelector('.arcList');await open();assert.equal(await G('g=>g.isle.n'),m);assert.equal(await G('g=>g.mode'),'');for(const v of ['g-isle','is-hi','is-new'])assert(said.includes(v),v+' '+said)
  }else if(part==='plan'){
   await open();await until('g=>g.mode==="build"');await p.tap('[data-is=plans]');await until('g=>!g.waiting()');await wait(300);await fits('plans');await seen('.isPlans');assert.equal(await p.locator('.isPlans .lock').count(),5);await shot('plans');await p.tap('[data-plan="4"]');assert(!await G('g=>g.ghost'));
   // سهم الرجوع يسكر الخطط بس.
   await p.tap('#arcBack');assert(await p.locator('.isPlans').isHidden());assert.equal(await G('g=>g.mode'),'build');await p.tap('[data-is=plans]');await p.tap('[data-plan="0"]');await until('g=>g.ghost');await still();await shot('ghost');const coins=(await bl()).coins,all=await G('g=>g.ghost.left.length');
   // الخطة تتحرك لما يضغط الأرض وهي يديدة، وبعدها كل ضغطة تبني قطعة.
   const at=await G('g=>[g.ghost.x,g.ghost.z]');await tap(14,0,W>H?20:20);await wait(300);await still();
   let n=0;for(;n<60&&await G('g=>!!g.ghost');n++){const c=await G('g=>{const l=g.ghost.next();for(const [i] of l){const a=g.point(i%28+.5,Math.floor(i/784)+.5,Math.floor(i/28)%28+.5),h=g.hit(...a);if(h?.also)return a}return null}');if(!c){await p.tap('[data-is=right]');await still();continue}await p.touchscreen.tap(...c);await wait(90);if(n===6)await shot('half')}
   assert(n<60,'plan taps '+n);assert.equal((await bl()).p,1);const day=await p.evaluate(()=>__sg.S.isle.bl.d!==undefined);const s=await bl();assert(s.coins>=coins+25+(day?30:0),'gold '+coins+' '+s.coins);assert(s.n>=all-2,s.n+" "+all);await wait(700);await shot('house');assert(said.includes('is-done'));
   await p.tap('[data-is=plans]');assert.equal(await p.locator('.isPlans .lock').count(),4);await p.tap('#arcBack')
  }else if(part==='walk'){
   await p.evaluate(()=>{__sg.S.isle.bl={c:'',g:0,n:900,p:0,s:0}});await open();await p.evaluate(()=>{const g=__sg.game,l=[];for(let x=11;x<=16;x++)for(let z=9;z<=13;z++){const e=x===11||x===16||z===9||z===13;for(let y=0;y<3;y++)if(e&&!(x===13&&z===13&&y<2))l.push([x,y,z,'brick']);l.push([x,3,z,'wood'])}l.push([13,0,13,'door0'],[13,1,13,'dtop'],[18,0,16,'jump'],[10,0,16,'note'],[8,0,18,'water'],[8,0,19,'water'],[20,0,18,'slime']);g.set(l);g.build(false)});await wait(900);await fits('walk');await seen('.isGo');await seen('.frJump');await seen('.isMoon');await shot('out');
   // يمشي بإصبعه، ويدخل من الباب، والسقف يختفي.
   const r=await p.locator('.arcCanvas').boundingBox(),X=r.x+r.width*.5,Y=r.y+r.height*.62;await p.evaluate(()=>{Object.assign(__sg.game.p,{x:13.5,z:15.6,y:0});__sg.game.yaw=0});await p.mouse.move(X,Y);await p.mouse.down();await p.mouse.move(X,Y-70,{steps:4});await until('g=>g.p.z<12.4');await p.mouse.up();await until('g=>g.cut<14');await wait(700);await shot('in');assert(await G('g=>g.isle.roof(g.p.x,0,g.p.z)'));
   await p.evaluate(()=>{Object.assign(__sg.game.p,{x:13.5,z:16.5,y:0})});await until('g=>g.cut===14');
   // المنطة ترفعه، والموسيقى تدق، والنطة العادية.
   await p.evaluate(()=>{Object.assign(__sg.game.p,{x:18.5,z:16.5,y:1.3,vy:0})});await until('g=>g.p.y>2.5');await p.evaluate(()=>{Object.assign(__sg.game.p,{x:14,z:17,y:0,vy:0})});await wait(200);await p.locator('.frJump').dispatchEvent('pointerdown');await until('g=>g.p.y>.6');await until('g=>g.p.ground');
   // ما يطلع من الجزيرة، والليل ينحفظ.
   await p.evaluate(()=>{__sg.game.yaw=Math.PI});await p.mouse.move(X,Y);await p.mouse.down();await p.mouse.move(X,Y-70,{steps:3});await wait(2600);await p.mouse.up();const q=await G('g=>[g.p.x,g.p.z,g.p.y]');assert(q.every(v=>v>-4&&v<32),'out '+q);
   await p.evaluate(()=>{Object.assign(__sg.game.p,{x:14,z:18,y:0});__sg.game.yaw=.5});await p.tap('.isMoon');await wait(1500);await shot('night');await wait(1300);assert.equal((await bl()).s,1);await p.tap('.isGo');await until('g=>g.mode==="build"');await p.tap('[data-is=walk]');assert.equal(await G('g=>g.mode'),'')
  }else if(part==='grow'){
   await p.evaluate(()=>{__sg.S.coins=100;__sg.S.isle.bl={c:'',g:0,n:5,p:255,s:0}});await open();await until('g=>g.mode==="build"');await p.tap('[data-is=grow]');await wait(200);await shot('ask');await seen('[data-is=paygrow]');await p.tap('[data-is=paygrow]');await wait(200);assert.equal((await bl()).coins,100);assert(said.includes('hm-few'));await p.tap('#arcBack');assert(await p.locator('.isPlans').isHidden());
   await p.evaluate(()=>{__sg.S.coins=900});for(const [k,cost] of [[1,120],[2,250],[3,450]]){const was=(await bl()).coins;await p.tap('[data-is=grow]');await p.tap('[data-is=paygrow]');await until('(g,k)=>g.isle.grow===k',k);assert.equal((await bl()).coins,was-cost);await wait(1300);await shot('size'+k)}assert(await p.locator('[data-is=grow]').isHidden());
   // جزيرة مليانة: ٢٠٠٠ مكعب ما تبطّئ ولا تطلع أخطاء، والحد يوقف.
   await p.evaluate(()=>{const l=[],K=['red','blue','wood','glass','brick','tree'];for(let i=0;i<2000;i++)l.push([(i*7)%28,Math.floor(i/784),Math.floor(i/28)%28,K[i%5]]);__sg.game.set(l)});await wait(1500);await shot('full');assert((await G('g=>g.isle.pack().length'))<6000);await p.tap('[data-is=walk]');await wait(600);await p.tap('#arcBack');await p.waitForSelector('.arcList');const s=await bl();assert.equal(s.g,3);assert(s.c.length>100)
  }else{
   const code=await p.evaluate(async()=>{const m=await import('/play/isle.mjs'),I=new m.Isle('',1);for(const [x,y,z,k] of m.PLANS[0].cells)I.set(m.idx(x+10,y,z+9),k);return I.pack()});await p.evaluate(code=>__sg.isle({player:'try-aa11bb',name:'سارة',face:{hd:'bunny',out:'hoodie',col:3},isle:1,built:{code,grow:1}}),code);await until('g=>g.isle');await wait(1500);await fits('visit');await shot('visit');assert.equal(await G('g=>g.mine||g.may'),false);assert.equal(await p.locator('[data-is=build]').count(),0);assert.equal(await p.locator('.hmWho').textContent(),'سارة');assert((await G('g=>g.isle.n'))>100);
   const was=(await bl()).coins;await p.evaluate(()=>{const g=__sg.game,b=g.gift();Object.assign(g.p,{x:b.x,z:b.z+.9,y:0})});await p.waitForFunction(n=>__sg.S.coins===n+5,was);await wait(400);await shot('gift');assert.equal(await p.evaluate(()=>__sg.S.isle.bl),undefined);await p.tap('#arcBack');await p.waitForFunction(()=>!document.querySelector('.arcCanvas'))
  }
  assert.deepEqual(errors,[]);console.log('Isle',size,part,'OK')
 }catch(e){await shot('fail');console.error(errors);throw e}finally{await b.close()}
})().catch(e=>{console.error(e);process.exit(1)});
