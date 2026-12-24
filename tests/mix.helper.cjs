// خلطة كاملة بالمصنع بلمسات حقيقية، لكل الفحوصات اللي تحتاج سلايم. وملفات المصنع من المستودع نفسه.
const path=require('path');
exports.files=r=>{const u=new URL(r.request().url());if(!/^\/factory\/[a-z]+\.mjs$/.test(u.pathname))return false;r.fulfill({path:path.join(__dirname,'..',u.pathname),contentType:'text/javascript'});return true};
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
