// خلطة كاملة بالمصنع بلمسات حقيقية، لكل الفحوصات اللي تحتاج سلايم. وملفات المصنع من المستودع نفسه.
const path=require('path');
exports.files=r=>{const u=new URL(r.request().url());if(!/^\/(factory|obby|play|plaza|vendor)\/[\w.-]+\.m?js$/.test(u.pathname))return false;r.fulfill({path:path.join(__dirname,'..',u.pathname),contentType:'text/javascript'});return true};
// كل نوع: الغراء والإضافة اللي يطلع منها، نفس recipe بالقواعد.
const RECIPE={classic:['white'],clear:['clear'],jelly:['jelly'],glitter:['glit'],pearl:['pearl'],glow:['glow'],fluffy:['white','foam'],butter:['white','clay'],crunchy:['white','beads'],stretchy:['white','lotion'],snow:['white','snow'],cloud:['white','cloud']};
exports.stir=async p=>{
 await p.waitForSelector('.fStir',{state:'attached'});const b=await p.locator('.fStage canvas').boundingBox(),x=b.x+b.width/2,y=b.y+b.height*.4;await p.mouse.move(x+30,y);await p.mouse.down();
 for(let i=0;i<300&&!await p.locator('.fTabs').count();i++)await p.mouse.move(x+Math.cos(i/2)*b.width*.2,y+Math.sin(i/2)*b.height*.14);
 await p.mouse.up();await p.waitForSelector('.fTabs')
};
exports.mix=async(p,{kind='classic',drops='',bits=[],house=false,act='norm',glue='',add}={})=>{
 const tap=q=>p.locator(q).first().dispatchEvent('click'),[g,a='']=RECIPE[kind],into=add??a;
 if(!await p.locator('[data-pick^="g:"]').count()&&await p.locator('[data-again]').count())await tap('[data-again]');
 await p.waitForSelector('[data-pick^="g:"]');await tap(`[data-pick="g:${glue||g}"]:not(.lock)`);await p.waitForSelector('[data-pick^="a:"]');await tap(into?`[data-pick="a:${into}"]:not(.lock)`:'[data-next]');
 await p.waitForSelector('.fJars.c');for(const d of drops)await tap(`[data-drop=${d}]`);
 if(drops.length<3)await tap('[data-next]');await p.waitForSelector('[data-pick^="b:"]');for(const b of bits)await tap(`[data-pick="b:${b}"]:not(.lock)`);if(house)await tap('[data-house]');await tap('[data-next]');
 await p.waitForSelector('[data-pick^="k:"]');await tap(`[data-pick="k:${act}"]:not(.lock)`);await exports.stir(p);await tap('.fTabs [data-next]');await p.waitForSelector('.fActs')
};
// أكبر سلايم كامل باللمس: عصر، لون، زينة، رغوة، خلط، منشط، وسحب. until توقف عند خطوة.
exports.big=async(p,{drops='rb',bit='gl_star',until=''}={})=>{
 const at=()=>p.evaluate(()=>__sg.S.fac.big?.s||''),tap=q=>p.locator(q).first().dispatchEvent('click'),leave=async s=>{for(let i=0;i<260&&await at()===s;i++)await p.waitForTimeout(100)};
 const press=async()=>{await p.waitForSelector('[data-press]:not(:disabled)');const b=await p.locator('[data-press]').boundingBox();await p.mouse.move(b.x+b.width/2,b.y+b.height/2);await p.mouse.down()};
 const stir=async stop=>{const b=await p.locator('.bMix .fStage canvas').boundingBox(),x=b.x+b.width/2,y=b.y+b.height*.55;await p.mouse.move(x,y);await p.mouse.down();for(let i=0;i<500&&!await stop();i++)await p.mouse.move(x+Math.cos(i/2)*b.width*.2,y+Math.sin(i/2)*b.height*.1);await p.mouse.up()};
 for(let g=0;g<40;g++){const s=await at();if(!s||s===until)return s;
  if(s==='glue'||s==='foam'){await press();await leave(s);await p.mouse.up()}
  else if(s==='color'){await p.waitForSelector('[data-bdrop]');for(const d of drops)await tap(`[data-bdrop=${d}]`);if(drops.length<3)await tap('[data-bnext]');await leave(s)}
  else if(s==='bits'){await p.waitForSelector('[data-pick^="b:"]');if(bit)await tap(`[data-pick="b:${bit}"]:not(.lock)`);await tap('[data-bnext]');await leave(s)}
  else if(s==='stir'){await stir(async()=>await at()!==s)}
  else if(s==='act'){await press();await p.mouse.up();const was=await p.evaluate(()=>__sg.S.fac.big.p);await stir(async()=>await p.evaluate(w=>__sg.S.fac.big?.p!==w,was));if(await p.evaluate(()=>__sg.S.fac.big.p)>=1)await leave(s)}
  else{const b=await p.locator('.bMix .fStage canvas').boundingBox(),x=b.x+b.width/2;await p.mouse.move(x,b.y+b.height*.75);await p.mouse.down();await p.mouse.move(x,b.y+b.height*.05,{steps:12});await p.mouse.up();await p.waitForSelector('.fTabs')}
 }
};
