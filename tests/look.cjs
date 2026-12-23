// صفحة «شكلي»: لبسي، لبس جديد، وجهي. بدون شبكة: node tests/look.cjs ، والصور بـSHOT=مجلد
const {chromium}=require('playwright'),assert=require('node:assert/strict');const url='https://slime-giants.pages.dev/';
(async()=>{const b=await chromium.launch(),errors=[];const SHOT=process.env.SHOT;
const open=async(w,h)=>{const c=await b.newContext({viewport:{width:w,height:h},hasTouch:true,isMobile:true,deviceScaleFactor:SHOT?2:1}),p=await c.newPage();p.setDefaultTimeout(9000);p.on('pageerror',e=>errors.push(e.message));await p.route('**/*',r=>{const u=new URL(r.request().url());return u.origin+'/'===url&&u.pathname==='/'?r.fulfill({path:'index.html',contentType:'text/html'}):r.abort()});await p.goto(url);return p};
const quick=async p=>{await p.tap('[data-isle=quick]');await p.waitForSelector('#hub.on')},look=p=>p.evaluate(()=>({...__sg.S.look,own:Object.keys(__sg.S.own||{}),coins:__sg.S.coins,gems:__sg.S.gems})),set=(p,v)=>p.evaluate(v=>{Object.assign(__sg.S,v)},v),shot=async(p,n)=>SHOT&&p.screenshot({path:`${SHOT}/look-${n}.png`});
const fits=p=>p.evaluate(()=>[...document.querySelectorAll('#closet button')].filter(e=>e.offsetParent&&!e.closest('.tabs')).filter(e=>{const r=e.getBoundingClientRect();return r.left<-1||r.right>innerWidth+1||r.height<40}).map(e=>e.textContent.slice(0,20)+' '+Math.round(e.getBoundingClientRect().height)));
try{
 await Promise.all([async()=>{
  // اللي انشرى من التاجر: أول القائمة، وينلبس وينشال بضغطة.
  const p=await open(390,760);await quick(p);await set(p,{own:{'h:cap':1,'a:bubbles':1},coins:173,gems:54});await p.evaluate(()=>__sg.show('me'));await shot(p,'me');assert.equal(await p.locator('#meHero button').count(),1);await p.tap('#meLook');await p.waitForSelector('#closet.on');
  assert.deepEqual(await p.locator('#lookBody .opt span').allTextContents(),['فقاعات البحر','كاب','هودي']);await p.tap('#lookBody .opt >> nth=0');assert.equal((await look(p)).acc,'bubbles');await shot(p,'mine');await p.tap('#lookBody .opt >> nth=1');assert.equal((await look(p)).hat,'cap');await p.tap('#lookBody .opt >> nth=0');assert.equal((await look(p)).acc,'');assert.equal((await look(p)).hat,'cap');
  // الهودي ما ينشال، واللون ينحفظ على الحساب والبطاقة.
  await p.tap('#lookBody .opt >> nth=2');assert.equal((await look(p)).out,'hoodie');await p.tap('[data-col="1"]');assert(await p.locator('[data-col="1"].on').count());await p.tap('#lookBack');await p.waitForSelector('#me.on');assert.equal(await p.evaluate(()=>document.querySelector('#meHero').style.backgroundColor),'rgb(255, 79, 163)');
  // لبس جديد: تجربة بدون شراء، وشراء ينلبس، والمشترى يختفي من البيع ويصير أول أغراضي.
  await p.tap('#meAv');await p.tap('#lookTabs [data-lookt=new]');const n=await p.locator('.item').count(),was=await look(p);await shot(p,'new');assert.equal(await p.locator('.item >> nth=0').locator('[data-buy2]').count(),1);await p.tap('.pic >> nth=0');assert.match(await p.textContent('#clInfo'),/تجرّب/);assert.deepEqual(await look(p),was);await p.tap('[data-buy2] >> nth=0');const now=await look(p);assert.equal(now.own.length,was.own.length+1);assert(now.coins<was.coins||now.gems<was.gems);assert.notEqual(now.out,'hoodie');assert.equal(await p.locator('.item').count(),n-1);
  await p.tap('#lookTabs [data-lookt=mine]');assert(await p.locator('#lookBody .opt.on >> nth=0').count());assert.equal('o:'+now.out,now.own.at(-1));
  // اختيار لون يلبّس الهودي عشان يبين.
  await p.tap('[data-col="4"]');assert.equal((await look(p)).out,'hoodie');
  // وجهي ينحفظ بروحه.
  await p.tap('#lookTabs [data-lookt=face]');await p.tap('[data-avt=hd]');await p.tap('[data-avo=bunny]');assert.equal((await look(p)).hd,'bunny');await shot(p,'face');await p.tap('#lookBack');await p.waitForSelector('#me.on');await p.reload();await p.waitForSelector('#hub.on, #me.on, #acc.on');console.log('own things first, one tap to wear, colour, try, buy and face OK')
 },async()=>{
  // حساب جديد: الوجه أول، وزر واحد للعب.
  const p=await open(320,568);await p.fill('#accName','تجربة');await p.click('#accMake');await p.waitForSelector('#closet.on');assert(await p.isVisible('[data-avt=b]'));assert(await p.isVisible('#avSave'));await shot(p,'first');await p.tap('[data-avo=tall]');await p.tap('#avSave');await p.waitForSelector('#hub.on');assert.equal((await look(p)).b,'tall');
  await p.evaluate(()=>__sg.show('closet'));assert(await p.isHidden('#avSave'));assert(await p.isVisible('#lookBody [data-lookt=new]'));await p.tap('#lookBack');await p.waitForSelector('#hub.on');
  // حركة مشتراة، وغرض ما يكفي رصيده.
  await set(p,{coins:60,gems:0});await p.evaluate(()=>__sg.show('closet'));await p.tap('#lookTabs [data-lookt=new]');await p.tap('[data-clt=emo]');await p.tap('[data-buy2] >> nth=0');await p.tap('[data-clt=hat]');assert(await p.locator('[data-wish]').count());await p.tap('#lookTabs [data-lookt=mine]');assert.equal(await p.locator('[data-move]').count(),2);await p.tap('[data-move] >> nth=1');
  // جائزة صندوق النجوم: زر «البسه الحين» يلبّسها ويوريه مكانها. و«بعدين» يخليها محفوظة بدون لبس.
  await p.evaluate(()=>{__sg.show('shop');Math.random=()=>.9});await p.tap('#boxInfo');await p.tap('#openBox');await p.tap('#wearNow');await p.waitForSelector('#closet.on');assert.equal((await look(p)).acc,'orbit');assert.equal(await p.textContent('#lookBody .opt span'),'نجوم المدار');
  await p.evaluate(()=>{__sg.S.coins=100;__sg.show('shop');Math.random=()=>.97});await p.tap('#boxInfo');await p.tap('#openBox');await p.waitForSelector('#wearNow');await p.tap('#gov [data-close]');const last=await look(p);assert.equal(last.acc,'orbit');assert(last.own.includes('a:aurora'));console.log('new player, moves and wishes OK')
 },async()=>{
  const p=await open(320,568);await quick(p);await set(p,{own:{'o:princess':1,'h:crown':1,'a:bubbles':1,'e:dance':1},coins:900,gems:9});
  for(const [w,h] of [[320,568],[390,844],[820,1180],[1180,820],[844,390],[568,320]]){await p.setViewportSize({width:w,height:h});for(const t of ['mine','new','face']){await p.evaluate(()=>{__sg.show('hub');__sg.show('closet')});await p.tap(`#lookTabs [data-lookt=${t}]`);assert.deepEqual(await fits(p),[],w+' '+t);
   // الشخصية تبقى قدامه وهو ينزل، وما تغطي أكثر من الشاشة.
   await p.evaluate(()=>scrollTo(0,400));await p.waitForTimeout(60);const r=await p.evaluate(()=>{const a=document.querySelector('#clPrev').getBoundingClientRect(),q=document.querySelector('.lookTop').getBoundingClientRect(),l=matchMedia('(orientation:landscape) and (min-width:560px)').matches;return{seen:a.top>=50&&a.bottom<=innerHeight,left:l?1:(innerHeight-q.bottom)/innerHeight,wide:document.documentElement.scrollWidth<=innerWidth+1}});assert(r.seen&&r.left>.4&&r.wide,JSON.stringify([w,h,t,r]));if(t==='new')assert(await p.evaluate(()=>{const[a,b]=document.querySelectorAll('.item');return a.offsetTop===b.offsetTop}),'two in a row '+w);if(t!=='face')await shot(p,t+'-'+w)}}console.log('six screen sizes OK')
 }].map(f=>f()));assert.deepEqual(errors,[])
}catch(e){console.log(errors.slice(0,4));throw e}finally{await b.close()}})().catch(e=>{console.log(e.stack.slice(0,900));process.exit(1)});
