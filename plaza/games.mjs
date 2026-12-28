// ألعاب غرفة الربع. نفس القائمة للخدمة وللعبة.
// ثواني كل لعبة وقت.
export const TIMED={boss:75,slime:90,run:60,stack:60,math:60,merge:90,blocks:90,ice:100,sort:120,car:75,sea:75,beat:60,track:90,seek:45,diff:90,ball:90,show:60,park:100,hunt:90,fair:150,cook:100,abc:60,house:100,secret:150,freej:100,isle:240,pet:60,draw:48,jobs:150,pens:121,ramadan:100,winter:140};
// غميضة: الوقت هذا لكل دور، وكل واحد يدوّر مرة.
// عرض الأزياء: وقت اللبس، وبعده ١١ ثانية لكل واحد على المسرح.
// «جزيرتي»: يبنون مع بعض لين يخلص الوقت، وكلهم الأول. ما تخلص بدري مثل ألعاب الفريق.
export const isJoy=g=>g==='isle';
// ارسم وخمّن: الوقت لكل دور، والاثنين يرسم كل واحد مرتين.
export const drawTurns=n=>n===2?4:n;
export const span=(g,n)=>TIMED[g]*(g==='seek'?n:g==='draw'?drawTurns(n):1)+(g==='show'?11*n:0);
// وصل خط النهاية: نتيجته من هالرقم وفوق، فتخلص الجولة أول ما يوصلون كلهم.
export const FIN=5000;
// «اغلبوا العملاق»: الفريق كله ضد عملاق واحد. صحته على قد عدد اللاعبين وطول الجولة، وكل ضرباتهم تنجمع.
export const GIANT=2100;
export const giantHP=(n,len=TIMED.boss)=>Math.round(GIANT*Math.max(1,n)*len/TIMED.boss);
// «سلايم الربع»: كل ضغطة ١٠، والبوكس يخلص من مجموعهم. الألعاب اللي كلهم فيها فريق واحد لها هدف مشترك.
// «مطعم السلايم»: كل صحن ينطبخ ١٠ وينقدّم ١٠، والهدف أربع زباين لكل لاعب.
export const POUR=900,FEED=80,isTeam=g=>g==='boss'||g==='slime'||g==='cook'||g==='secret'||g==='jobs';
// «بيت الأسرار»: كل غرفة ٢٠، وخمس غرف للكل مهما كان عددهم، لأنهم يمشون مع بعض.
// «مدينة المهن»: كل بلاغ ٢٠، وثلاث بلاغات لكل لاعب.
export const goal=(g,n,len)=>g==='jobs'?20*Math.max(1,Math.round(3*Math.max(1,n)*(len||TIMED.jobs)/TIMED.jobs)):g==='secret'?20*Math.max(2,Math.round(5*(len||TIMED.secret)/TIMED.secret)):g==='cook'?20*Math.max(1,Math.round(FEED/20*Math.max(1,n)*(len||TIMED.cook)/TIMED.cook)):g==='slime'?Math.round(POUR*Math.max(1,n)*(len||TIMED.slime)/TIMED.slime):giantHP(n,len||TIMED.boss);
// ترتيبها مثل أرقام tables.mjs.
export const TABLED=['fruit','tune','hide','spy','swap','tag','city','ludo','cards'];
export const isGame=g=>typeof g==='string'&&(Object.hasOwn(TIMED,g)||TABLED.includes(g)||g==='obby');
// ألعاب انضافت بعدين: كل لعبة والعلامة اللي ترسلها النسخة اللي تعرفها.
export const NEWER={slime:'pour',car:'car',sea:'sea',beat:'sea',track:'tr6',seek:'trk',diff:'dif',ball:'bal',show:'shw',park:'prk',hunt:'hnt',fair:'far',cook:'cok',abc:'abc',house:'hos',secret:'sec',freej:'frj',isle:'isl',pet:'pet',draw:'drw',jobs:'job',pens:'pen',ramadan:'ram',winter:'win'};
// ألعاب يشوفون فيها بعض وهم يتحركون: كل واحد يرسل مكانه أرقام بس، وهذا أكثر عدد للأرقام.
export const MOVES={track:7,seek:7,ball:16,show:11,park:16,hunt:5,fair:8,cook:6,house:16,secret:9,freej:4,isle:50,pet:2,draw:50,jobs:7,pens:8,ramadan:4,winter:5};
