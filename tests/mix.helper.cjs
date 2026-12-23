// خلطة كاملة بالمصنع بلمسات حقيقية، لكل الفحوصات اللي تحتاج سلايم. وملفات المصنع من المستودع نفسه.
const path=require('path');
exports.files=r=>{const u=new URL(r.request().url());if(!/^\/factory\/[a-z]+\.mjs$/.test(u.pathname))return false;r.fulfill({path:path.join(__dirname,'..',u.pathname),contentType:'text/javascript'});return true};
exports.mix=async(p,{kind='classic',drops='',bits=[],house=false}={})=>{
 const tap=q=>p.locator(q).first().dispatchEvent('click');
 if(!await p.locator('.fJars.k').count()&&await p.locator('[data-again]').count())await tap('[data-again]');
 await p.waitForSelector('.fJars.k');await tap(`[data-kind=${kind}]:not(.lock)`);await p.waitForSelector('.fJars.c');for(const d of drops)await tap(`[data-drop=${d}]`);
 if(drops.length<3)await tap('[data-next]');await p.waitForSelector('.fJars.b');for(const b of bits)await tap(`[data-bit=${b}]:not(.lock)`);if(house)await tap('[data-house]');await tap('[data-next]');
 const b=await p.locator('.fStage canvas').boundingBox(),x=b.x+b.width/2,y=b.y+b.height*.4;await p.mouse.move(x+30,y);await p.mouse.down();
 for(let i=0;i<300&&!await p.locator('.fActs').count();i++)await p.mouse.move(x+Math.cos(i/2)*b.width*.2,y+Math.sin(i/2)*b.height*.14);
 await p.mouse.up();await p.waitForSelector('.fActs')
};
