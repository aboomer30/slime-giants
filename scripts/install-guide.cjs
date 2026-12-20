// Render two illustrated phone-size instructions from the game's own icon.
const {chromium}=require('playwright'),qr=require('qrcode'),fs=require('node:fs'),assert=require('node:assert/strict');
const link='https://slime-giants.pages.dev/';
const icon='data:image/png;base64,'+fs.readFileSync('island-512.png').toString('base64');
const svg=(body,s=36)=>`<svg width="${s}" height="${s}" viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;
const share=svg('<path d="M13 15H8Q5 15 5 18V34Q5 37 8 37H32Q35 37 35 34V18Q35 15 32 15H27M20 25V3M12 11L20 3L28 11"/>',32);
const plus=svg('<rect x="4" y="4" width="32" height="32" rx="6"/><path d="M20 11V29M11 20H29"/>',27);
const dots=svg('<path d="M20 7v.01M20 20v.01M20 33v.01" stroke-width="6"/>',30);
const safari=svg('<circle cx="20" cy="20" r="18" fill="#078fff" stroke="none"/><circle cx="20" cy="20" r="15" stroke-dasharray=".1 2.4" stroke="#f6ffff" stroke-width="1.6"/><path fill="#ff4145" stroke="none" d="M33 7L22.4 22.4L17.6 17.6Z"/><path fill="#fff" stroke="none" d="M7 33L22.4 22.4L17.6 17.6Z"/>',53);
const chrome=svg('<g stroke="none"><circle cx="20" cy="20" r="18" fill="#f6bc20"/><path d="M4 11A18 18 0 0 1 36 11H20L12 24Z" fill="#f04d49"/><path d="M4 11A18 18 0 0 0 20 38L28 24L13 25Z" fill="#28a165"/><circle cx="20" cy="20" r="8" stroke="white" stroke-width="2" fill="#3881ee"/></g>',53);
const down=svg('<path d="M20 3V26M12 18L20 26L28 18M6 28V35H34V28"/>',25);
const sparkle=svg('<path fill="currentColor" stroke="none" d="M20 0Q22 18 40 20Q22 22 20 40Q18 22 0 20Q18 18 20 0"/>',30);
const css=`
*{box-sizing:border-box}body{margin:0;font-family:-apple-system,"SF Arabic","Geeza Pro",Arial,sans-serif;color:#fff7df;background:#29124c}
main{overflow:hidden;width:540px;height:960px;padding:22px 21px;position:relative;background:radial-gradient(ellipse at 5% 8%,#703d9a,transparent 47%),linear-gradient(155deg,#34155d,#190e36 80%)}
h1,h2,p{margin:0}header{height:146px;display:flex;align-items:center;justify-content:space-between;padding:0 10px 15px}
.tag{font-size:18px;font-weight:800;background:#69efc6;color:#23123b;padding:4px 15px;border-radius:25px;display:inline-block}
h1{font-size:40px;font-weight:900;line-height:1.34;letter-spacing:-.6px}header p{font-weight:700;color:#ffdd77;font-size:22px}
.logo{position:relative;width:110px;height:110px;transform:rotate(-7deg);margin-left:6px}
.logo img{width:100%;border-radius:26%;border:3px solid #fff8d9;box-shadow:0 7px 0 #1e1037}
.logo svg{position:absolute;color:#ffda65;right:-19px;top:-13px}.logo svg+svg{color:#68fada;top:87px;right:98px;width:22px}
section{display:grid;grid-template-columns:1fr 232px;align-items:center;gap:11px;height:149px;margin-bottom:13px;background:#fff9ec;border-radius:24px;box-shadow:0 5px #100a2a;padding:12px 15px 12px 11px;color:#2c184b}
section h2{font-size:22px;font-weight:800;line-height:1.32;display:flex;align-items:center;gap:7px}
section p{font-size:18.5px;font-weight:560;line-height:1.44;color:#4e3968;margin:6px 1px 0}
.num{border-radius:50%;background:#492472;color:#fff2a0;min-width:31px;height:31px;display:grid;place-items:center;font-size:21px;font-weight:bold}
figure{margin:0;background:#e7ddf9;border-radius:17px;min-height:122px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:5px;padding:6px;color:#252033;position:relative}
figure>div{width:100%;background:white;display:flex;align-items:center;justify-content:space-between;padding:9px;border-radius:13px;gap:4px;font-size:14px;font-weight:650;line-height:1.24}
.address{font:600 14px Arial;justify-content:center;padding:9px 2px;direction:ltr}
figure svg{flex:none}section:nth-of-type(3) figure>div{font-size:13.5px;gap:2px;padding:4px 3px;justify-content:space-evenly}section:nth-of-type(3) svg{width:22px}
.hit{border:3px solid #ff5182;box-shadow:0 0 0 3px #ff578021;padding:6px;border-radius:12px;display:inline-flex;align-items:center;justify-content:center;gap:6px;background:white}
.bar{color:#2275ea;justify-content:space-around;font-size:27px;direction:ltr;border-radius:17px;padding:7px 1px}
figcaption{font-size:14px;font-weight:700;line-height:1.1;color:#412768}
.dim{opacity:.54;font-weight:500;font-size:14px;padding:3px 9px}
.phone{background:linear-gradient(110deg,#fe7296,#7d5edc 65%,#389bd4)}
.phone img{width:57px;height:57px;border-radius:24%;box-shadow:0 3px 9px #0c062456}
.phone b{font-size:16px;text-shadow:0 1px 4px #160a45;color:white}
.add{font-size:17px;color:#1261bd;padding:3px 9px}
.toggle{border-radius:18px;width:43px;background:#24bd71;display:flex;padding:3px;direction:ltr}
.toggle:after{content:"";border-radius:50%;background:white;width:19px;height:19px}
.bottom{height:119px;display:flex;justify-content:space-between;align-items:center;padding:7px 7px 0;gap:12px}
.code{width:102px;height:102px;border-radius:14px}
.bottom h2{color:#7af9d4;font-size:21px}.bottom p{font-size:17px;line-height:1.35;margin-top:5px}
.link{direction:ltr;text-align:right;color:#ffda71;font:bold 19px Arial;margin-top:6px}
`;
function page(android,code){
 const a=android;
 const step=(num,title,note,body)=>`<section><article><h2><span class="num">${num}</span>${title}</h2><p>${note}</p></article><figure>${body}</figure></section>`;
 return `<!doctype html><html lang="ar" dir="rtl"><meta charset="utf-8"><style>${css}</style><main>
 <header><div><div class="tag">${a?'أندرويد  ·  Chrome':'آيفون  ·  Safari'}</div><h1>سلايم العمالقة</h1><p>خلّ اللعبة على شاشتك الرئيسية</p></div><div class="logo"><img src="${icon}">${sparkle}${sparkle}</div></header>
 ${step('١','افتح الرابط','افتح رابط اللعبة في '+(a?'كروم':'سفاري')+'. إذا فتح داخل واتساب، افتحه بالمتصفح.',(a?chrome:safari)+'<div class="address">slime-giants.pages.dev</div>')}
 ${step('٢',a?'افتح القائمة':'اضغط «مشاركة»',a?'اضغط على الثلاث نقاط يمّ عنوان الموقع.':'إذا ما شفت السهم، افتح قائمة الصفحة واختَر «مشاركة».', a?
 '<div class="bar"><span class="hit">'+dots+'</span><span style="font:15px Arial;color:#353249">slime-giants.pages…</span></div><figcaption>المزيد</figcaption>':
 '<div class="bar">‹　›<span class="hit">'+share+'</span>▢　⋯</div><figcaption>مربع وسهم لفوق</figcaption>')}
 ${step('٣',a?'اختَر التثبيت':'اختَر الإضافة',''+(a?'اختَر «التثبيت وإنشاء اختصار». في بعض الأجهزة يظهر خيار الشاشة الرئيسية.':'اضغط «إضافة إلى الشاشة الرئيسية». إذا ما ظهرت، اضغط «تعديل الإجراءات».'),a?
 '<div class="hit">'+down+' التثبيت وإنشاء اختصار</div><figcaption>أو</figcaption><div>'+plus+'إضافة إلى الشاشة الرئيسية</div>':
 '<div class="dim">إضافة إشارة مرجعية　☆</div><div class="hit">'+plus+'إضافة إلى الشاشة الرئيسية</div><div class="dim">تعديل الإجراءات</div>')}
 ${step('٤',a?'أكّد التثبيت':'اضغط «إضافة»',a?'اضغط «تثبيت» أو «إنشاء اختصار»، ثم أكّد الإضافة.':'شغّل «فتح كتطبيق ويب» إذا ظهر لك، ثم اضغط «إضافة».',a?
 '<div><img src="'+icon+'" style="width:35px;border-radius:9px">سلايم العمالقة</div><div><span class="hit add">تثبيت</span>إلغاء</div>':
 '<div><span class="hit add">إضافة</span>سلايم العمالقة</div><div>فتح كتطبيق ويب<i class="toggle"></i></div>')}
 <div class="bottom"><div><h2>خلاص، اضغط على الأيقونة والعب!</h2><p>افتح الرابط أو امسح الرمز من جهاز ثاني.</p><div class="link">slime-giants.pages.dev</div></div><img class="code" src="${code}"></div>
 </main></html>`
}
(async()=>{
 const code=await qr.toDataURL(link,{width:480,margin:4,color:{dark:'#291442',light:'#ffffff'},errorCorrectionLevel:'M'});
 const browser=await chromium.launch({timeout:90000});
 try{
  const p=await browser.newPage({viewport:{width:540,height:960},deviceScaleFactor:2});
  for(const platform of ['iphone','android']){
   await p.setContent(page(platform==='android',code));await p.evaluate(()=>document.fonts.ready);
   const tooLarge=await p.evaluate(()=>[...document.querySelectorAll('article,figure')].filter(n=>n.offsetHeight>138||n.scrollWidth>n.offsetWidth+2).map(n=>n.innerText));
   assert.deepEqual(tooLarge,[],platform+JSON.stringify(tooLarge));
   await p.screenshot({path:'docs/install-'+platform+'.png'});
   if(process.env.PREVIEWS)await p.screenshot({path:process.env.PREVIEWS+'/'+platform+'.png',scale:'css'})
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
