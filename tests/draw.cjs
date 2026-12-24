// ارسم سلايمك: الرسم بالإصبع، القلم والتراجع والوجه، ينحفظ على الجهاز بس، وما يطلع بالحساب ولا عند الربع. node tests/draw.cjs [390x844]
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),assert=require('node:assert/strict');
const R=path.join(__dirname,'..','dist'),url='https://slime-giants.pages.dev/',SHOT=process.env.SHOT,mime={html:'text/html',mjs:'text/javascript',js:'text/javascript',png:'image/png',mp3:'audio/mpeg',txt:'text/plain',wasm:'application/wasm',webmanifest:'application/json'};
const sizes=[[320,568],[390,844],[820,1180],[1180,820],[844,390]].filter(s=>!process.argv[2]||process.argv[2]===s.join('x'));
(async()=>{const b=await chromium.launch(),errors=[];
 await Promise.all(sizes.map(async([w,h])=>{
  const tag=w+'x'+h,ctx=await b.newContext({viewport:{width:w,height:h},hasTouch:true,isMobile:true,locale:'ar-KW'}),p=await ctx.newPage(),sent=[],said=new Set;p.setDefaultTimeout(9000);p.on('pageerror',e=>errors.push(tag+' '+e.message));
  await p.route('**/*',r=>{const u=new URL(r.request().url());if(u.origin!==new URL(url).origin||u.pathname.startsWith('/api/')){sent.push(r.request().postData()||'');return r.abort()}const q=path.join(R,u.pathname==='/'?'index.html':u.pathname);if(u.pathname.includes('/say/')){assert(fs.existsSync(q),'صوت ناقص '+q);said.add(path.basename(q,'.mp3'))}return fs.existsSync(q)?r.fulfill({contentType:mime[q.split('.').pop()]||'application/octet-stream',path:q}):r.abort()});
  const shot=async n=>SHOT&&p.screenshot({path:`${SHOT}/draw-${n}-${w}.png`}),tap=q=>p.locator(q).first().dispatchEvent('click'),S=(f,a)=>p.evaluate(f,a),art=()=>S(()=>{const k=Object.keys(localStorage).find(k=>k.startsWith('sg-art-'));return k?JSON.parse(localStorage[k]):null});
  await p.goto(url);await p.tap('[data-isle=quick]');await p.waitForSelector('#hub.on');
  await S(()=>{const s=__sg.S;Object.assign(s,{coins:900,gems:9,done:7});s.sl=[1,2,3].map(i=>({n:'س'+i,c:['#7be0c0','#ff9ecb','#8fc8ff'][i-1],t:'classic',q:90,g:[],a:1,gl:0,w:0,seed:i}));__sg.show('shop')});
  const cat=async()=>{await tap('[data-room=shop]');await tap('[data-aisle=m]');await tap('[data-item="m:cat"]');if(await p.locator('.fAsk [data-yes]').count())await tap('.fAsk [data-yes]')};
  await cat();await cat();await p.waitForSelector('.fTabs');await tap('[data-dress=d]');await p.waitForSelector('.fPens');await p.waitForSelector('.fStir');
  for(const x of await p.locator('.fPens button,.fTabs button').all()){const r=await x.boundingBox();assert(r.x>=0&&r.x+r.width<=w+1&&r.y+r.height<=h+1&&r.height>=43&&r.width>=36,tag+' زر '+JSON.stringify(r))}
  await p.waitForTimeout(500);const q=await p.locator('.fStage canvas').first().boundingBox(),X=q.x+q.width/2,Y=q.y+q.height*.62,z=Math.min(q.width,q.height)*.2;
  const line=async(...pts)=>{const cdp=await ctx.newCDPSession(p),P=([x,y])=>[{x:X+x*z,y:Y+y*z}];await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:P(pts[0])});for(let i=1;i<pts.length;i++)for(let k=1;k<7;k++)await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:P([0,1].map(j=>pts[i-1][j]+(pts[i][j]-pts[i-1][j])*k/6))});await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await cdp.detach()};
  await line([-.6,.1],[-.2,.5],[.3,.5],[.6,.1]);assert.equal(await p.locator('.fStir').count(),0);let a=await art(),id=Object.keys(a)[0];assert(id&&a[id].s.length===1&&a[id].s[0].length>10,'الخط انحفظ');
  await tap('[data-smile]');await tap('[data-pen="9"]');await tap('[data-nib="2"]');await line([-1,-.7],[0,-1.1],[1,-.7]);await tap('[data-pen="2"]');await tap('[data-nib="1"]');await line([-.4,-.3],[-.4,-.3]);await line([.4,-.3],[.4,-.3]);await tap('[data-pen="6"]');await line([0,.9],[.5,1]);
  a=await art();assert.equal(a[id].s.length,5);assert.equal(a[id].f,0,'الوجه اختفى');assert.equal(a[id].s[1][0],9);await p.waitForTimeout(200);await shot('pens');
  await tap('[data-undo]');assert.equal((await art())[id].s.length,4);
  // الحساب فيه رقم الرسمة بس، والبطاقة اللي يشوفونها الربع ما فيها شي منها.
  const keep=await S(()=>{const s=__sg.S.sl.find(x=>x.dr);return{dr:s?.dr,all:JSON.stringify(__sg.S)}});assert.equal(String(keep.dr),id);assert(!keep.all.includes(JSON.stringify(a[id].s[0]).slice(1,30)),'الرسم مو بالحساب');
  const seen=await S(async()=>{const m=await import('/factory/rules.mjs');return m.seeSlime(__sg.S.sl.find(x=>x.dr))});assert(!('dr' in seen),'الربع ما يشوفونها');
  await tap('[data-next]');await p.waitForSelector('.fActs');await p.waitForTimeout(700);await shot('done');
  // بعد ما يسكر ويفتح: الرسم باقي. وإذا راح السلايم تنشال رسمته لما يرسم وحدة يديدة.
  await p.reload();await p.waitForSelector('#hub.on');assert.equal((await art())[id].s.length,4);await p.waitForSelector('#gov.on',{timeout:4000}).catch(()=>{});await S(()=>document.querySelector('#gov').classList.remove('on'));// شخصية يديدة
  await S(()=>{__sg.S.sl=__sg.S.sl.filter(x=>!x.dr);__sg.show('shop')});await cat();await p.waitForSelector('.fTabs');await tap('[data-dress=d]');await p.waitForSelector('.fPens');await p.waitForTimeout(400);await line([-.3,0],[.3,.2]);a=await art();assert(!a[id]&&Object.keys(a).length===1,'القديمة انشالت');
  await tap('[data-wash]');assert.equal(Object.values(await art())[0].s.length,0);
  assert(said.has('f-draw'));assert(!sent.some(x=>/"s":\[\[\d/.test(x)),'ما انرسل شي');await ctx.close();console.log(tag,'draw on the slime with a finger, kept on this device only OK')
 }));
 assert.deepEqual(errors,[]);await b.close()})().catch(e=>{console.error(e.message.slice(0,700),(e.stack||'').match(/draw\.cjs:\d+/g)?.slice(0,3));process.exit(1)});
