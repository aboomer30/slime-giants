// Render from the actual game art. Run from the project root with Playwright installed.
const {chromium}=require('playwright'),fs=require('fs');
(async()=>{
 const browser=await chromium.launch();
 try{
 const page=await browser.newPage({viewport:{width:540,height:675},deviceScaleFactor:2});
 const src=fs.readFileSync('index.html','utf8').replace('window.__sg={','window.poster={drawKid,DEF_LOOK,treasureArt};window.__sg={');
 await page.route('https://slime-giants.pages.dev/',r=>r.fulfill({contentType:'text/html',body:src}));
 await page.goto('https://slime-giants.pages.dev/',{waitUntil:'domcontentloaded'});
 await page.evaluate(async()=>{
 const {drawKid,DEF_LOOK,treasureArt}=window.poster;
 document.body.innerHTML=`<style>
 body{width:540px;height:675px;text-align:center;position:relative;overflow:hidden;background:radial-gradient(ellipse at 50% 52%,#c662d2 0%,#73289f 35%,#40196d 60%,#210d49 98%);font-weight:800}
 .ring{width:432px;position:absolute;top:100px;left:54px;height:432px;border-radius:50%;background:repeating-conic-gradient(from 12deg,#ffcded16 0 10deg,transparent 10deg 20deg);mask-image:radial-gradient(circle,#000 23%,transparent 70%)}
 header,h1,h2,footer,.names{position:absolute;width:100%;z-index:2}
 header{top:30px;font-size:25px;color:#76f9d3}h1{font-size:62px;top:82px;color:#fff3b0;text-shadow:0 5px #752456,0 9px #2a0b45}h2{top:160px;font-size:23px}
 svg{position:absolute;top:215px;left:173px;width:194px;height:177px;filter:drop-shadow(0 8px 18px #ffff7755)}
 canvas{position:absolute;left:0;top:0}
 .names{top:494px;display:flex;justify-content:space-evenly;font-size:17px;color:#fff7fb}
 .names span{width:31%}footer{bottom:32px}footer b{font:800 22px system-ui,sans-serif;background:#63f6ca;color:#29164a;display:inline-block;border-radius:31px;padding:11px 32px;box-shadow:0 5px #218987}
 footer p{font-size:19px;margin-bottom:8px;color:#ffe7a0}</style>
 <div class="ring"></div><header>سلايم العمالقة</header><h1>صندوق النجوم</h1><h2>افتح هديتك المجانية كل يوم</h2>
 ${treasureArt}<canvas width="1080" height="1350" style="width:540px;height:675px"></canvas>
 <div class="names"><span>نجوم المدار</span><span>أجنحة الشفق</span><span>مذنّب الفجر</span></div>
 <footer><p>٣ إكسسوارات حصرية ممكن تطلع لك</p><b dir="ltr">slime-giants.pages.dev</b></footer>`;
 const c=document.querySelector('canvas').getContext('2d');c.scale(2,2);
 for(let i=0;i<68;i++){
 const x=11+i*137%518,y=18+i*229%608;if((x>65&&x<477)&&(y<198||y>360||Math.abs(x-270)<103))continue;
 const s=i%4===0?9:i%3===0?5:2;c.fillStyle=['#fff68a','#ffbfe8','#96ffd5','#fff'][i%4];
 c.beginPath();c.moveTo(x,y-s);c.lineTo(x+s*.22,y-s*.22);c.lineTo(x+s,y);c.lineTo(x+s*.22,y+s*.22);c.lineTo(x,y+s);c.lineTo(x-s*.22,y+s*.22);c.lineTo(x-s,y);c.lineTo(x-s*.22,y-s*.22);c.fill()
 }
 for(const [x,s,col,acc,hd,ey] of [[98,166,'#ff8dc4','comet','bunny','happy'],[442,166,'#ffc353','orbit','bear','big'],[270,152,'#5ef0bf','aurora','cat','round']]){
 drawKid(c,x,486,s,1.57,.25,false,col,{...DEF_LOOK,acc,hd,ey})
 }
 await document.fonts.ready
 });
 await page.screenshot({path:'docs/stars.png'});
 }finally{await browser.close()}
})()
