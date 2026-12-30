// مصنع السلايم: كل شي بالصورة. غراء، إضافة، لون، زينة، منشط، حرّك بإصبعك، شكّله، العب فيه، وبيعه. والمتجر يبيع الأدوات.
// القواعد والأسعار بـrules.mjs، وصور الأدوات بـart.mjs، والحفظ عند الصفحة.
import {KINDS,DROPS,BITS,SHELF,CROWD,LOTS,UPS,HOLD,JARS,lerp,newWish,fits,pay,stock,nextIn,left,collect,jarPay,midnight,kindOf,thing,brew,recipe,owns,gain,seeCard,BIGNAME,BIGGEM,rankBig,giantPay,giantUp,servLeft,feast,feastFor,feastPut,CAMP,FEB,RAM,seasonal,bigCost,napOver,STAR,LUX,CUTS,partPrice,partsDone,buildCut,buildLeft,goalUp,work,swirl,swirlAt} from './rules.mjs';
import {INGS,FIX,ODD,ODDN,judge,outcome,learn,oops,roomFor,wet} from './brew.mjs';
import {FLASK,BADPIC,badArt,labCss} from './lab.mjs';
import {openBig,bigCss,boxPic,spoonArt,TUB} from './big.mjs';
import {openMine,mineCss,KIO} from './mine.mjs';
import {openStreet,streetCss} from './street.mjs';
import {openFarm,farmCss,SPROUT} from './farm.mjs';
import {farmHot} from './plant.mjs';
import {openFeast,feastCss,feastKid} from './feast.mjs';
import {openFeel,feelOf,popsOf} from './feel.mjs';
import {awning,stallArt,placeArt,photoArt} from './stall.mjs';
import {pic,FLOW,BLOBS,MIXED,bowlBack,bowlFront,roomArt} from './art.mjs';
const TAU=Math.PI*2,clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const CSS=`
.fac{position:relative;display:flex;flex-direction:column;height:100dvh;overflow:hidden;background:linear-gradient(#5b35a0,#2b1247 70%);touch-action:manipulation;user-select:none;-webkit-user-select:none}
.fac button{touch-action:manipulation}
.fac .fTop{display:flex;align-items:center;gap:7px;padding:calc(8px + env(safe-area-inset-top)) max(10px,env(safe-area-inset-right)) 8px max(10px,env(safe-area-inset-left))}
.fac .fBack{width:48px;height:48px;border-radius:16px;background:#47266f;display:grid;place-items:center;flex:none}.fac .fBack svg{width:26px}
.fac .fNav{display:flex;gap:6px;flex:1;justify-content:center;min-width:0}.fac .fTop .gems{margin-inline-start:auto}
.fac .fNav button{position:relative;flex:0 1 96px;min-width:0;height:52px;border-radius:17px;background:#3a2362;display:grid;place-items:center;font-size:24px;line-height:1}
.fac .fNav small{font-size:12px;font-weight:800;color:#e7dbff}.fac .fNav [aria-selected=true]{background:#ffd23f}.fac .fNav [aria-selected=true] small{color:#33174e}
.fac .fNav i{position:absolute;top:-4px;inset-inline-end:-3px;width:16px;height:16px;border-radius:50%;background:#ff4a8c;border:2px solid #fff}
.fac .fLine{display:flex;gap:8px;padding:2px 10px 4px;justify-content:center}
.fac .fCust{position:relative;flex:1 1 0;max-width:190px;height:104px;border-radius:20px;background:#ffffff1c;border:3px solid transparent;padding:0;transition:transform .2s}
.fac .fCust canvas{width:100%;height:100%;display:block}.fac .fCust.on{background:#ffffff38;border-color:#ffd23f}.fac .fCust.vip{background:#ffd23f3d;border-color:#ffd23f}
.fac .fCust.yes{animation:fHop .5s infinite alternate}.fac .fCust b{position:absolute;bottom:3px;inset-inline-end:6px;background:#1f0a36;color:#ffd23f;border-radius:99px;font-size:14px;padding:0 8px}
.fac .fStage{position:relative;flex:1;min-height:120px}.fac .fStage canvas{position:absolute;inset:0;width:100%;height:100%;touch-action:none}
.fac .fRound{position:absolute;top:6px;width:48px;height:48px;border-radius:50%;background:#1f0a36b0;font-size:23px;line-height:1;z-index:2}.fac .fWipe,.fac .fBow{inset-inline-end:10px}.fac .fSay{inset-inline-start:10px}
.fac .fDots{position:absolute;bottom:4px;left:50%;transform:translateX(-50%);display:flex;gap:6px;background:#1f0a36a8;border-radius:99px;padding:4px 8px;pointer-events:none}
.fac .fDots span{width:30px;height:30px;border-radius:50%;display:grid;place-items:center;font-size:17px;opacity:.45}.fac .fDots svg{height:23px;width:23px}.fac .fDots .on{background:#ffd23f;opacity:1}.fac .fDots .ok{background:#5ef0bf;opacity:1}
.fac .fTray{padding:10px 10px calc(12px + env(safe-area-inset-bottom));background:#1f0a36;border-radius:26px 26px 0 0;min-height:172px;display:flex;gap:8px;align-items:center;justify-content:center}
.fac .fJars{display:grid;grid-auto-rows:max-content;gap:7px;flex:1;max-width:760px;min-width:0;grid-template-columns:repeat(var(--n,4),minmax(0,1fr));max-height:min(36dvh,330px);overflow-y:auto;padding:3px;scrollbar-width:none}.fac .fJars.c{--n:5}
.fac .fJar{position:relative;display:grid;grid-template-columns:minmax(0,1fr);justify-items:center;align-content:center;min-height:72px;border-radius:17px;background:#4a2b78;padding:3px 1px;font-weight:800;font-size:clamp(11px,3vw,15px);line-height:1.2;color:#fff;border:3px solid transparent;min-width:0}
.fac .fJar canvas,.fac .fJar>svg{width:100%;height:50px;display:block}.fac .fJar.pick{min-height:82px}.fac .fJar.lock>svg,.fac .fJar.lock canvas{opacity:.5}.fac .fJar.go2shop{background:#ffd23f;color:#33174e;font-size:14px}.fac .fJar.go2shop i{font-style:normal;font-size:34px;line-height:1.25}.fac .fJar em{position:absolute;top:0;inset-inline-start:2px;font-style:normal;font-size:16px}.fac .fJar.on{border-color:#5ef0bf;background:#5f3a96}
.fac .fJar span{max-width:100%;overflow:hidden;white-space:nowrap;line-height:1.5}.fac .fJar.lock{background:#2f1a50}.fac .fJar.lock span{color:#ffd23f}.fac .c .fJar{min-height:112px;font-size:15px}.fac .c .fJar svg{width:54px;max-width:92%;height:64px}
.fac .fJar.house{background:#ffd23f;color:#33174e}.fac .fJar.house svg{height:46px;width:46px}
.fac .fTray.dress{flex-direction:column;gap:7px;align-items:stretch}.fac .fTray.dress .fJars{flex:none;width:100%;margin:auto;max-height:min(27dvh,300px)}.fac .fTabs{display:flex;gap:7px;width:100%;max-width:760px;margin:auto}.fac .fTabs button{flex:1;min-width:0;height:54px;border-radius:17px;background:#47266f;color:#fff;font-weight:800;font-size:14px;display:flex;align-items:center;justify-content:center;gap:5px}.fac .fTabs i{font-style:normal;font-size:25px;line-height:1}.fac .fTabs [aria-selected=true]{background:#ffd23f;color:#33174e}.fac .fTabs .ok{background:#5ef0bf;color:#123;flex:1.15}.fac .fTabs svg{width:34px}.fac .fTabs button{min-width:0}@media(max-width:430px){.fac .fTabs{gap:5px}.fac .fTabs button{gap:2px;font-size:13px;flex-direction:column;line-height:1.05}.fac .fTabs i{font-size:22px}}
.fac .fTray.dress.pens{justify-content:center;gap:10px}.fac .fTray.pens :is(.fTabs,.fPens){margin-block:0}.fac .fPens{display:grid;grid-template-columns:repeat(10,1fr);gap:6px;width:100%;max-width:640px;margin:auto}.fac .fPens button{height:46px;min-width:0;border-radius:15px;background:#4a2b78;border:3px solid transparent;font-size:24px;display:grid;place-items:center}.fac .fPens [data-pen]{background:var(--c);border-color:#ffffff55}.fac .fPens .on{border-color:#ffd23f;box-shadow:0 0 0 2px #33174e,0 0 0 5px #ffd23f}.fac .fPens.two{grid-template-columns:repeat(6,1fr)}.fac .fPens.two .on{box-shadow:none}.fac .fPens u{width:var(--z);height:var(--z);border-radius:50%;background:#fff}.fac .fPens .off{opacity:.45;filter:grayscale(1)}@media(max-width:560px),(max-height:480px){.fac .fPens{grid-template-columns:repeat(5,1fr)}}@media(max-height:480px){.fac .fPens{gap:4px}.fac .fPens button{height:44px}}
.fac .fTool{position:absolute;z-index:4;pointer-events:none;transform:rotate(150deg);animation:fTool .95s ease-in-out both;filter:drop-shadow(0 6px 4px #0007)}.fac .fTool svg{width:100%;height:100%;display:block}
.fac .fRecipe{position:absolute;right:2%;width:55%;bottom:5px;height:27%;display:flex;gap:2px;justify-content:center;align-items:center;pointer-events:none}.fac .fRecipe svg,.fac .fRecipe canvas{height:100%;width:0;flex:1 1 0;min-width:0;max-width:26px;object-fit:contain}.fac .fRecipe u{flex:0 1 16px;min-width:0;aspect-ratio:1;border-radius:50%;border:2px solid #33174e}
.fac .gemp{direction:ltr}.fac .fChips{display:flex;gap:7px;padding:4px 12px 8px;overflow-x:auto;scrollbar-width:none;flex:none}.fac .fChips button{flex:1 0 66px;height:72px;border-radius:18px;background:#1f0a36b8;color:#fff;font-weight:800;font-size:13px;display:grid;justify-items:center;align-content:center;gap:1px}.fac .fChips svg,.fac .fChips canvas{width:44px;height:40px}.fac .fChips [aria-selected=true]{background:#ffd23f;color:#33174e}
.fac .fShop{display:grid;grid-template-columns:repeat(auto-fill,minmax(104px,1fr));gap:10px;max-width:980px;margin:auto}.fac .fShop button{position:relative;border-radius:22px;background:#1f0a36b0;border:3px solid transparent;color:#fff;font-weight:800;font-size:15px;padding:8px 4px;display:grid;justify-items:center;gap:3px;align-content:space-between;min-height:142px}.fac .fShop svg,.fac .fShop canvas{width:100%;height:80px;display:block}.fac .fShop .on{border-color:#ffd23f}.fac .fShop .mine{background:#1c6b59c9}.fac .fShop b{border-radius:99px;padding:2px 11px;background:#33174e;color:#ffd23f;font-size:16px}.fac .fShop .mine b{background:#5ef0bf;color:#123}.fac .fShop .cant b{opacity:.62}
.fac .fActs .toshop i{font-size:44px}.fac .fActs .toshop .ic{height:44px;width:52px}.fac .hint{animation:fHint .7s infinite alternate;border-color:#ffd23f!important}
.fac .fGo{flex:none;width:72px;height:72px;border-radius:50%;background:#5ef0bf;color:#123;font-size:36px;line-height:1;box-shadow:0 6px 0 #1f9f76;display:grid;place-items:center}
.fac .fGo svg{width:38px}
.fac .fActs{display:flex;gap:10px;flex:1;max-width:620px}.fac .fActs button{position:relative;flex:1;min-width:0;height:128px;border-radius:24px;background:#5ef0bf;color:#1f0a36;font-weight:800;font-size:17px;display:grid;place-items:center;align-content:center;gap:2px;box-shadow:0 6px 0 #1f9f76}
.fac .fActs button:nth-child(2){background:#8fe3ff;box-shadow:0 6px 0 #3f9cc0}.fac .fActs button:last-child{background:#ffd23f;box-shadow:0 6px 0 #c99a10}.fac .fActs i{font-style:normal;font-size:44px;line-height:1.1}.fac .fActs canvas{width:84px;height:78px}
.fac .gold{direction:ltr;display:inline-flex;align-items:center;gap:4px}.fac .gold::before{content:'';width:17px;height:17px;border-radius:50%;background:#ffd23f;box-shadow:inset -3px -3px 0 #d99a00,0 0 0 1.5px #7a5200}
.fac .fHand{position:absolute;z-index:9;font-size:46px;line-height:1;pointer-events:none;filter:drop-shadow(0 3px 2px #0008);animation:fTap .8s infinite;transition:left .25s,top .25s}
.fac .fStir{position:absolute;left:50%;top:34%;margin:-20px 0 0 -26px;font-size:56px;line-height:1;pointer-events:none;filter:drop-shadow(0 3px 3px #0008);animation:fSpin 1.7s linear infinite;z-index:3}.fac .fTray:empty{display:none}
.fac .fRoom{flex:1;overflow-y:auto;padding:6px 12px calc(20px + env(safe-area-inset-bottom));-webkit-overflow-scrolling:touch}
.fac .fLots{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;max-width:860px;margin:auto}
.fac .fLot{position:relative;border-radius:24px;background:#ffffff1a;padding:6px;display:grid;gap:6px}.fac .fLot>button:first-child{display:block;width:100%;border-radius:18px;background:none;padding:0}
.fac .fLot canvas{width:100%;height:clamp(150px,25dvh,250px);display:block}.fac .fLot.shut canvas{opacity:.35}.fac .fLotB{display:flex;gap:6px}.fac .fLotB button{flex:1;min-width:0;min-height:50px;border-radius:15px;background:#47266f;font-weight:800;font-size:17px;display:flex;align-items:center;justify-content:center;gap:5px}
.fac .fLotB .fWait{flex-direction:column;gap:0;background:#1f0a36b8;color:#fff;font-size:18px;line-height:1.25}.fac .fWait b{direction:ltr;font-variant-numeric:tabular-nums;color:#ffd23f}.fac .fWait u{text-decoration:none;display:flex;align-items:center;gap:4px;font-size:15px}.fac .fMax{position:absolute;top:8px;inset-inline-start:8px;font-size:28px;line-height:46px}.fac .fUpTo{direction:ltr;display:flex;align-items:center;gap:8px;justify-content:center}
.fac .fLot .fUp,.fac .fLot .fSwap{position:absolute;top:8px;min-width:46px;height:46px;border-radius:23px;font-size:20px;font-weight:800;display:flex;align-items:center;justify-content:center;gap:3px;z-index:1}.fac .fLot .fUp{inset-inline-start:8px;background:#ffd23f;color:#33174e;padding:0 9px;font-size:16px}.fac .fLot .fSwap{inset-inline-end:8px;background:#47266f}
.fac .fLotB .go{background:#5ef0bf;color:#1f0a36}.fac .fLotB button:disabled{opacity:.45}
.fac{isolation:isolate}.fac .fSky{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:-1}.fac.fWall :is(.fLot,.fShelf button,.fShelf div){background-color:#1f0a3699}.fac.fWall .fCust{background:#1f0a3680}.fac.fWall .fLot.shut canvas{opacity:.6}.fac.fWall h3{background:#1f0a36b8;border-radius:14px;padding:4px 12px;width:max-content}.fac .fAsk .fill{position:relative;background:linear-gradient(100deg,#ff4f93,#ff8a4c)!important}.fac .fAsk .fill i{position:absolute;top:2px;right:8px;font-style:normal;font-size:30px;font-weight:900;color:#fff}.fac .fAsk svg{height:130px}.fac .fAsk .two svg{height:auto}.fac .fAsk>div>b{font-size:22px}.fac .fAsk .gemp{font-size:30px}
.fac h3{font-size:19px;color:#ffd23f;margin:12px 4px 6px;display:flex;gap:8px;align-items:center}
.fac .fShelf{display:grid;grid-template-columns:repeat(auto-fill,minmax(82px,1fr));gap:8px}.fac .fShelf button,.fac .fShelf div{position:relative;border-radius:17px;background:#ffffff1c;padding:5px 2px;display:grid;justify-items:center;font-weight:800;font-size:13px;min-height:78px;align-content:center}
.fac .fShelf canvas{width:100%;height:54px}.fac .fShelf .ph{height:92px}.fac .fShelf .dim canvas{filter:brightness(0);opacity:.45}.fac .fShelf em{font-style:normal;font-size:17px;display:flex;align-items:center;gap:2px}.fac .fShelf .got{background:#5ef0bf33}
.fac .fAsk{position:absolute;inset:0;z-index:12;background:#12061fc9;display:grid;place-items:center;padding:18px}.fac .fAsk>div{background:#47266f;border-radius:30px;padding:18px;display:grid;justify-items:center;gap:12px;width:min(330px,100%)}
.fac .fAsk canvas{width:170px;height:120px}.fac .fAsk .price{font-size:30px;font-weight:800;color:#ffd23f}.fac .fAsk .price::before{width:28px;height:28px}.fac .fAsk .two{display:flex;gap:14px}.fac .fAsk .two button{width:104px;height:82px;border-radius:24px;font-size:40px;background:#5ef0bf;color:#123;display:grid;place-items:center}.fac .fAsk .two .no{background:#ff6b87}.fac .fAsk .two button:disabled{filter:grayscale(1);opacity:.5}.fac .fAsk .two svg{width:42px}
.fac .fFly{position:absolute;z-index:11;width:24px;height:24px;border-radius:50%;background:#ffd23f;box-shadow:inset -4px -4px 0 #d99a00;pointer-events:none}
.fac .fBig{direction:ltr;position:absolute;z-index:10;left:50%;top:32%;transform:translate(-50%,-50%);font-size:52px;font-weight:800;color:#ffd23f;text-shadow:0 4px 0 #1f0a36,0 0 14px #1f0a36;pointer-events:none;white-space:nowrap}
@keyframes fTool{0%{transform:translate(120px,40px) rotate(20deg) scale(.7);opacity:0}22%{transform:rotate(150deg);opacity:1}50%{transform:rotate(156deg) scale(.94,1.05)}80%{transform:rotate(150deg);opacity:1}100%{transform:translate(120px,-30px) rotate(60deg) scale(.7);opacity:0}}@keyframes fHop{to{transform:translateY(-7px)}}@keyframes fHint{to{transform:scale(1.07)}}@keyframes fTap{50%{transform:translateY(-12px) scale(1.08)}}@keyframes fSpin{from{transform:rotate(0) translateX(52px) rotate(0)}to{transform:rotate(360deg) translateX(52px) rotate(-360deg)}}
@media(max-height:620px){.fac .fCust{height:82px}.fac .fTray{min-height:148px;padding-top:7px}.fac .fJar,.fac .fJar.pick{min-height:66px}.fac .fJar canvas,.fac .fJar>svg{height:38px}.fac .c .fJar{min-height:98px}.fac .fActs button{height:108px}}
@media(max-width:699px) and (max-aspect-ratio:1/1){.fac .fTop{flex-wrap:wrap;padding-bottom:5px}.fac .fNav{order:5;flex:1 0 100%}.fac .fNav button{flex:1 1 0;height:50px}}
@media(max-height:680px) and (max-aspect-ratio:1/1){.fac .fMix[data-ph=dress] :is(.fLine,.fDots){display:none}}
@media(max-width:350px){.fac .fNav small{font-size:11px}.fac .fGo{width:52px;height:52px}.fac .fJars{gap:5px}.fac .fTray{padding-inline:8px}.fac .fActs i{font-size:36px}.fac .fActs button{font-size:15px}.fac .fActs canvas{width:70px;height:66px}}
@media(min-width:700px){.fac .fCust{height:150px;max-width:240px}.fac .fJar,.fac .fJar.pick{min-height:112px;font-size:17px}.fac .fJar canvas,.fac .fJar>svg{height:74px}.fac .fJar.go2shop{font-size:18px}.fac .fJar.go2shop i{font-size:48px}.fac .fTabs button{height:66px;font-size:19px}.fac .fTabs i{font-size:32px}.fac .fChips button{height:92px;font-size:16px}.fac .fChips svg,.fac .fChips canvas{width:60px;height:56px}.fac .fShop{grid-template-columns:repeat(auto-fill,minmax(150px,1fr))}.fac .fShop button{min-height:190px;font-size:18px}.fac .fShop svg,.fac .fShop canvas{height:116px}.fac .fShop b{font-size:20px}.fac .fRecipe u{flex-basis:25px}.fac .fRecipe svg,.fac .fRecipe canvas{max-width:42px}.fac .fJar em{font-size:24px}.fac .c .fJar{min-height:150px}.fac .c .fJar svg{width:84px;height:96px}.fac .fTray{min-height:236px}.fac .fGo{width:96px;height:96px}.fac .fActs button{height:170px;font-size:22px}.fac .fActs i{font-size:64px}.fac .fActs canvas{width:130px;height:110px}.fac .fDots span{width:44px;height:44px;font-size:24px}.fac .fDots svg{height:33px;width:33px}.fac .fShelf{grid-template-columns:repeat(auto-fill,minmax(120px,1fr))}.fac .fShelf canvas{height:80px}.fac .fShelf .ph{height:130px}.fac .fNav button{height:62px;flex-basis:150px;font-size:28px}.fac .fNav small{font-size:15px}}
@media(min-aspect-ratio:1/1){.fac .fMix{display:grid!important;grid-template-columns:1.1fr 1fr;grid-template-rows:auto 1fr;min-height:0}.fac .fLine{grid-column:2}.fac .fStage{grid-row:1/3;grid-column:1}.fac .fJars{max-height:min(62dvh,560px)}.fac .fTray:empty{display:flex}.fac .fTray{grid-column:2;border-radius:26px 0 0 0;align-content:center;flex-wrap:wrap}.fac .fLots{grid-template-columns:repeat(4,minmax(0,1fr))}}
@media(max-height:480px){.fac .fTop{padding-block:5px 4px}.fac .fNav button{height:46px;font-size:18px}.fac .fNav small{font-size:11px}.fac .fCust{height:78px}.fac .fTray{min-height:0;padding:6px}.fac .fJars{gap:5px;max-height:none}.fac .fTray{overflow-y:auto}.fac .fTray.dress{justify-content:flex-start}.fac .fTabs button{height:46px;font-size:13px}.fac .fJar,.fac .fJar.pick{min-height:68px;font-size:12px}.fac .fJar canvas,.fac .fJar>svg{height:38px}.fac .fJar.go2shop i{font-size:26px}.fac .fChips button{height:54px;font-size:12px}.fac .fChips svg,.fac .fChips canvas{height:30px}.fac .fJar em{font-size:15px}.fac .c .fJar{min-height:110px}.fac .c .fJar svg{width:44px;height:52px}.fac .fGo{width:64px;height:64px}.fac .fActs button{height:120px;font-size:16px}.fac .fActs i{font-size:40px}.fac .fActs canvas{width:80px;height:74px}.fac .fDots span{width:28px;height:28px;font-size:15px}.fac .fLot canvas{height:150px}.fac .fAsk>div{padding:10px;gap:6px}.fac .fAsk canvas{height:90px}}
@media(prefers-reduced-motion:reduce){.fac *{animation:none!important}}`;
const OK='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 13l5 5L20 6" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>',NO='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round"/></svg>';
const dropSvg=c=>`<svg viewBox="0 0 40 48" aria-hidden="true"><path d="M20 3C30 17 36 24 36 32a16 14 0 0 1-32 0C4 24 10 17 20 3Z" fill="${c}" stroke="#fff" stroke-width="2.500"/><ellipse cx="13" cy="31" rx="3.500" ry="6" fill="#fff" opacity=".6" transform="rotate(20 13 31)"/></svg>`;
const TABS=[['mix','🥣','اخلط'],['big',TUB,'كبير'],['shop','🛒','المتجر'],['mine',KIO,'محلي'],['farm',SPROUT,'المزرعة'],['book','📖','ألبومي']],STEPS=[['glue',pic('g','white')],['add',pic('a','clay')],['color','💧'],['bits','⭐'],['act',pic('k','norm')],['stir','🥄'],['dress','🎀']];
const AISLES=[['x','بوكسات','b30'],['i','المختبر','honey'],['s','ملاعق','star'],['g','غراء','white'],['a','إضافات','clay'],['k','منشط','norm'],['m','أشكال','cat'],['e','وجوه','cool'],['h','راسه','tiara'],['b','زينة','gl_bfly'],['w','أوعية','cat'],['r','المكان','candy'],['lux','محلات','fort'],['c','المظلة','pink'],['p','خلفيات','sea']],DRESS=[['m','🐱','شكل'],['e','😎','وجه'],['h','🍒','راسه'],['d','✏️','ارسم']],LTABS=[['g',pic('g','white'),'غراء'],['i',pic('i','honey'),'مقادير'],['k',pic('k','norm'),'منشط'],['d','🎨','ألوان'],['b','⭐','زينة']],PENCOLS=['أسود','أبيض','أحمر','برتقالي','أصفر','أخضر','أزرق','بنفسجي','وردي','قوس قزح'],pen={c:0,w:1};
// كل نوع له إحساس باللمس: قساوة، وتهدئة، وطول المط.

export function openFactory(root,api,start='mix'){
 const legacy=(k,x)=>{if(k==='b')return api.have(x.id);const q=kindOf(x.k);return q.adds.length?q.adds.some(api.have):api.have(q.base)};
 if(!document.getElementById('facCss')){const s=document.createElement('style');s.id='facCss';s.textContent=CSS+bigCss+mineCss+streetCss+feastCss+farmCss+labCss;document.head.append(s)}
 const el=document.createElement('div');el.className='fac';root.append(el);
 el.innerHTML=`<div class="fTop"><button class="fBack" aria-label="رجوع"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="3.500" stroke-linecap="round" stroke-linejoin="round"/></svg></button><nav class="fNav" role="tablist">${TABS.map(([k,i,n])=>`<button role="tab" data-room="${k}">${i}<small>${n}</small></button>`).join('')}</nav><button class="sndBtn" data-sndpop aria-label="الصوت" aria-expanded="false"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z"/><path class="w" d="M15.5 8.500a5 5 0 0 1 0 7M18 6a8.500 8.500 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="1.800" stroke-linecap="round"/><path class="x" d="M16 9.500l5 5M21 9.500l-5 5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg></button><button class="gems fGem" data-gems data-tr="open-pay"></button><button class="coins fGold" data-coins data-tr="open-pay"></button></div><div class="fBody" style="display:contents"></div>`;
 const $=q=>el.querySelector(q),body=$('.fBody'),f=()=>api.f(),own=(k,id)=>owns(f(),k,id,legacy),open=()=>({kinds:KINDS.filter(k=>{const [g,a]=recipe(k.id);return own('g',g)&&(!a||own('a',a))}).map(k=>k.id),bits:BITS.filter(b=>own('b',b.id)).map(b=>b.id),moulds:SHELF.m.slice(1).filter(m=>own('m',m.id)).map(m=>m.id),swirl:api.slimes().some(s=>s.sw)});
 let begun=false,bowed=false,palFrom='',steps=api.steps||[],room='mix',ph='glue',R=null,aisle='x',dress='m',bigRoom=null,mineRoom=null,street=null,farmRoom=null,feastRoom=null,feastAt=-1,friend=api.friend||'',flow=null,hue=0,sky=null,made=null,old=false,sel=0,raf=0,last=0,tm=0,dead=false,busy=0,idle=0,timers=[],spun=0,view=null,slimeCol='#ffffff',want='#ffffff',fill=0,fillTo=0,stirA=0,touch=null,fx=[],body2=null,pop=0,nextGuest=0,vipGone=0,pot=[],labTab='g',bad=null,swLv=0;
 const later=(ms,fn)=>{const t=setTimeout(()=>{timers=timers.filter(x=>x!==t);if(!dead)fn()},ms);timers.push(t)};
 const fit=cv=>{const d=Math.min(2,devicePixelRatio||1),w=cv.clientWidth,h=cv.clientHeight;cv.width=Math.round(w*d);cv.height=Math.round(h*d);const c=cv.getContext('2d');c.setTransform(d,0,0,d,0,0);return[c,w,h]};
 const say=(k,force)=>{if(force||f().w<3)api.say(k)},gold=n=>`<span class="gold">${n}</span>`;
 const coins=()=>{$('.fGold').textContent=api.coins();$('.fGem').textContent=api.gems()};

 /* الزباين */
 // يخلط للحفلة: الزبون هو طفل العيد وطلبه بس.
 const party=()=>feast(f(),open()),guests=()=>{if(dest==='party'&&party()&&!f().pt.z&&!f().pt.s[feastAt])return[{...f().pt.q[feastAt],i:f().pt.i,fe:1}];const v=api.vip();return[...(v?[{...v,vip:1}]:[]),...f().q].slice(0,CROWD)};
 function crowd(){let ch=false;const now=Date.now();while(f().q.length<CROWD&&(f().q.length<1||now>=nextGuest)){f().q.push(newWish(f(),open()));nextGuest=now+2500;ch=true}return ch}
 function line(){
  const host=$('.fLine');if(!host)return;if(R?.lab&&!['done','dress'].includes(ph))return labLine(host);const g=guests();sel=clamp(sel,0,Math.max(0,g.length-1));
  host.innerHTML=g.map((q,i)=>`<button class="fCust${q.vip||q.fe?' vip':''}${ph!=='done'&&i===sel?' on':''}${ph==='done'&&made&&fits(made,q)?' yes':''}" data-guest="${i}" data-want="${q.t}" aria-label="زبون يبي سلايم ${api.name(q.t)}"><canvas></canvas>${cook(q)}${q.vip?'<b>🎁</b>':q.fe?'<b>🎂</b>':''}</button>`).join('');
  host.querySelectorAll('.fCust>canvas').forEach((cv,i)=>{if(!cv.clientWidth)return;const [c,w,h]=fit(cv);guestArt(c,w,h,g[i])});paint(host)
 }
 function guestArt(c,w,h,q){
  const kid=Math.min(h*.86,w*.62);q.fe?feastKid(api,c,w*.24,h-5,kid*.86,q.i):api.kid(c,w*.24,h-5,kid,q);
  const x=w*.42,bw=w*.56,bh=h*.9;c.fillStyle='#fff';c.beginPath();c.roundRect?.(x,h*.04,bw,bh,16);c.fill();c.beginPath();c.moveTo(x+3,h*.4);c.lineTo(x-9,h*.52);c.lineTo(x+3,h*.6);c.fill();
  c.save();c.translate(x+2,h*.08);api.draw(c,bw-4,h*.57,api.look({t:q.t,d:q.d||'',g:q.g?[q.g]:[],m:q.m,sw:q.w?swirl(q.d||'',0):''}),0,true);c.restore()
 }
 // تحت السلايم: شلون ينعمل، بنفس صور الأدوات.
 const cook=q=>{const [g,a]=recipe(q.t);return`<span class="fRecipe">${g!=='white'||!a?pic('g',g):''}${a?pic('a',a):''}${[...(q.d||'')].map(d=>`<u style="background:${DROPS.find(x=>x.id===d).c}"></u>`).join('')}${q.g?`<canvas width="64" height="64" data-bitc="${q.g}"></canvas>`:''}</span>`};
 function bitArt(c,id,x,y,r){const it=api.item(id);if(it.shape==='dot'){for(let i=0;i<7;i++){const a=i*TAU/6;c.fillStyle=it.rb?`hsl(${i*51},90%,60%)`:it.c;c.strokeStyle='#33174e55';c.lineWidth=1;c.beginPath();c.arc(x+(i<6?Math.cos(a)*r*.7:0),y+(i<6?Math.sin(a)*r*.7:0),r*.27,0,TAU);c.fill();c.stroke()}}else api.shape(c,it.shape,x,y,r,it.c==='#ffffff'||it.c==='#fff5fb'?'#a9d8ff':it.c)}

 /* المختبر: يحط اللي يبيه بأي ترتيب، ويخلط. تضبط تنكتب بدفتره، وتخرب يصلحها. */
 const LORDER=SHELF.g.map(g=>g.id),mixed=()=>outcome(R.lab,LORDER,brew),preview=sw=>{const o=R.lab?mixed():{t:kindNow(),d:R.d,g:R.g,u:R.u,x:R.x,k:R.k},s=api.look({...o,sw});if(o.tint)s.c=o.tint;return s};
 const potPic=x=>x[0]==='d'?dropSvg(DROPS.find(d=>d.id===x[2]).c):x[0]==='b'?`<canvas width="64" height="64" data-bitc="${x.slice(2)}"></canvas>`:pic(x[0],x.slice(2));
 function labStart(){bowed=false;R={u:'',x:'',d:'',g:[],k:'',house:false,lab:pot};made=null;old=false;bad=null;ph='lab';fill=0;spun=0;slimeCol=want='#ffffff';body2=null;fx=[];flow=null;hue=0;labTab=pot.some(x=>x[0]==='g')?'i':'g';labSync();line();tray();api.say('lb-hi')}
 // الوعاء يبين اللي فيه: لونه وكثره.
 function labSync(){const o=mixed(),a=pot.filter(x=>x[0]==='a').at(-1);R.u=pot.some(x=>x[0]==='g')?o.u:'';R.x=a?a.slice(2):'';R.d=o.d;R.g=o.g;R.k='';fillTo=pot.length?Math.min(1,.34+.09*pot.length):0;want=R.u||R.d||o.tint?R.d||o.tint?preview('').c:FLOW[R.u]:pot.length?'#cdeeff':'#ffffff'}
 function labLine(host){
  if(ph==='bad'){host.innerHTML=`<div class="lbBad" role="status"><b>سلايم خربان!</b><span>${BADPIC[bad]} ${ODDN[bad]}</span></div>`;return}
  host.innerHTML=`<div class="lbPot">${pot.length?pot.map((x,i)=>`<button data-unpot="${i}" aria-label="شيله">${potPic(x)}${ph==='lab'?`<i>${NO}</i>`:''}</button>`).join(''):'<b>اخترع سلايم من عندك</b>'}</div>`;paint(host);const p=host.firstChild;p.scrollLeft=-1e4
 }
 const wetMark=(k,id)=>{const n=wet([k+':'+id]);return n?`<em class="wt">${n>0?'💧':'🧱'}${Math.abs(n)}</em>`:''},potN=v=>pot.filter(x=>x===v).length;
 function labTray(host){
  host.className='fTray dress';const tabs=`<div class="fTabs" role="tablist">${LTABS.map(([k,i,n])=>`<button role="tab" data-lab="${k}" aria-selected="${k===labTab}" aria-label="${n}"><i>${i}</i></button>`).join('')}<button class="ok${pot.length>2?' hint':''}" data-next aria-label="اخلط" ${pot.length?'':'disabled'}><i>🥣</i></button></div>`;
  if(labTab==='d'){host.innerHTML=tabs+`<div class="fJars c">${DROPS.map(d=>`<button class="fJar" data-drop="${d.id}">${dropSvg(d.c)}<span>${d.n}</span>${potN('d:'+d.id)?`<b class="nn">${potN('d:'+d.id)}</b>`:''}</button>`).join('')}</div>`;return}
  const all=(labTab==='i'?['i','a']:[labTab]).flatMap(k=>SHELF[k].filter(x=>sale(k,x)).map(x=>[k,x])),mine=all.filter(([k,x])=>own(k,x.id)),lock=all.filter(([k,x])=>!own(k,x.id)),cap=mine.length<6?8:mine.length<9?12:mine.length+3-mine.length%4,more=lock.slice(0,Math.max(0,cap-mine.length-1));
  host.innerHTML=tabs+`<div class="fJars" style="--n:4">${[...mine,...more].map(([k,x])=>{const ok=own(k,x.id),n=potN(k+':'+x.id);return`<button class="fJar pick${ok?'':' lock'}${n?' on':''}" data-pick="${k}:${x.id}">${cell(k,x.id)}${ok?wetMark(k,x.id):'<em>🔒</em>'}<span>${ok?named(k,x):cost(x)}</span>${n?`<b class="nn">${n}</b>`:''}</button>`}).join('')}${lock.length?`<button class="fJar pick go2shop" data-aisle="${labTab}" aria-label="المتجر"><i>🛒</i><span>المتجر</span></button>`:''}</div>`;
  if(innerWidth>innerHeight&&innerHeight>480||innerWidth>699)host.querySelector('.fJars').style.setProperty('--n',Math.min(6,Math.ceil((mine.length+more.length+1)/2)));
  if(!pot.length)host.querySelector('.fJar:not(.lock)').classList.add('hint')
 }
 function labAdd(k,id){
  if(!roomFor(pot,k)){api.sound('squish');const p=$('.lbPot');p?.animate?.([{transform:'translateX(-7px)'},{transform:'translateX(7px)'},{transform:'none'}],{duration:220});return}
  const v=k+':'+id,put=()=>{pot.push(v);labSync();ph='lab';line();tray()};hand(null);if(k==='d'){pour(DROPS.find(x=>x.id===id).c,9);return put()}if(k==='b'){api.sound('plop');return put()}tip(k,id,put)
 }
 // الخلطة خربت: يبين شكلها وليش، وتحتها الأغراض اللي تصلحها.
 function ruin(k){
  bad=k;R.sw='';const g=oops(f(),k);if(g.gold)api.earn(g.gold);if(g.gem)api.gem(g.gem);api.save();coins();ph='bad';pop=1;fx=[];api.sound('catch');line();tray();
  if(g.gold)later(700,()=>{big(g.gem?'💎 +'+g.gem:'😂 +'+g.gold+' 🪙');rain(g.gold,$('.fStage'))});api.say('lb-'+k)
 }
 function badTray(host){
  const w=wet(pot),fix=FIX[bad].map(v=>v.split(':')).filter(([k,id])=>own(k,id)).slice(0,3),bar=['run','hard'].includes(bad);
  host.innerHTML=`<div class="lbFix">${bar?`<div class="lbBar" role="img" aria-label="${ODDN[bad]}">🧱<div><i style="--p:${50+clamp(w,-7,7)/7*46}%"></i></div>💧</div>`:''}<div class="fJars" style="--n:${fix.length+1}">${fix.map(([k,id],i)=>`<button class="fJar pick${i?'':' hint'}" data-pick="${k}:${id}">${pic(k,id)}${wetMark(k,id)}<span>${thing(k,id).n}</span></button>`).join('')}<button class="fJar pick" data-wipe aria-label="من جديد"><i style="font-style:normal;font-size:38px;line-height:1.3">🧹</i><span>من جديد</span></button></div></div>`
 }
 // يزيد اللي يصلح. الوعاء مليان؟ يشيل آخر مقدار من نوع اللي خربها.
 function labFix(k,id){
  if(!roomFor(pot,k)){const w=wet(pot),i=pot.findLastIndex(x=>bad==='boom'?/^i:(soda|vinegar)$/.test(x):bad==='stink'?/^i:(egg|milk)$/.test(x):bad==='soup'?x[0]!=='g':'gkia'.includes(x[0])&&(w>0?wet([x])>0:wet([x])<0)&&(x[0]!=='g'||potN(x)>1));if(i>=0)pot.splice(i,1)}
  $('.lbBar i')?.style.setProperty('--p',50+clamp(wet([...pot,k+':'+id]),-7,7)/7*46+'%');pop=0;tip(k,id,()=>{pot.push(k+':'+id);labSync();fill=fillTo;bad=null;spun=.5;R.sw='';step('stir');line();api.say(judge(pot).bad?'f-stir':'lb-fix')})
 }
 function labBook(){
  const B=f().lb,d=document.createElement('div');d.className='fAsk lbSheet';d.innerHTML=`<div role="dialog" aria-label="وصفاتي"><div class="lbTop">📒 وصفاتي <button class="no" data-no aria-label="سكّر">${NO}</button></div><div class="lbList">${B.r.map((q,i)=>`<button data-redo="${i}" aria-label="سوّها مرة ثانية"><canvas data-slime="${i}"></canvas><b>${'⭐'.repeat(q[1])}</b><span>${q[0].split(',').map(potPic).join('')}</span></button>`).join('')||`<button data-no>${FLASK}<b>اخترع!</b></button>`}</div><div class="lbOdd">${ODD.map((k,i)=>`<div class="${B.o&1<<i?'':'dim'}"><canvas data-odd="${k}"></canvas>${B.o&1<<i?ODDN[k]:'؟'}</div>`).join('')}</div></div>`;el.append(d);paint(d);
  d.querySelectorAll('[data-slime]').forEach(cv=>{const [c,w,h]=fit(cv),q=B.r[+cv.dataset.slime],o=outcome(q[0].split(','),LORDER,brew),s=api.look({...o,sw:q[2]});if(o.tint)s.c=o.tint;api.draw(c,w,h,s,0,true)});d.querySelectorAll('[data-odd]').forEach(cv=>{const [c,w,h]=fit(cv);badArt(c,cv.dataset.odd,w/2,h*.55,Math.min(w*.32,h*.42),1)});
  d.onclick=e=>{const b=e.target.closest('[data-redo]');if(b){pot=B.r[+b.dataset.redo][0].split(',').filter(x=>x[0]==='d'||own(x[0],x.slice(2)));d.remove();labStart();api.sound('win')}else if(e.target===d||e.target.closest('[data-no]'))d.remove()};api.sound('plop')
 }
 // زر المموّج ينفتح بعد شوية تحريك، وصورته تتغير كل ما اختلط أكثر.
 function swirlArt(){const b=$('[data-swirl]');if(!b)return;const n=spun<.16?0:swirlAt(spun);$('.swB i u').style.width=spun*100+'%';if(n===swLv&&swLv)return;const first=n&&!swLv;b.disabled=!n;b.classList.toggle('up',!!n);swLv=n;const [c,w,h]=fit(b.querySelector('canvas'));api.draw(c,w,h,preview(swirl(R.d,n?spun:0)),0,true);if(first){api.sound('bell');if(f().w<8)api.say('f-swirl')}}

 /* الخلط */
 function reset(){bowed=false;R={u:'',x:'',d:'',g:[],k:'',house:false};made=null;old=false;ph='glue';fill=fillTo=0;spun=0;slimeCol=want='#ffffff';body2=null;fx=[];flow=null;hue=0;line();tray();say('f-glue')}
 const kindNow=()=>brew(R.u,R.x),colorNow=()=>R.d?api.look({t:kindNow(),d:R.d,g:[]}).c:FLOW[R.u]||'#ffffff';
 // صورة أي غرض: الأدوات رسم جاهز، والباقي ينرسم بالكانفس. السلايم اللي قدامه يجرب عليه الشكل والوجه.
 const cell=(k,id)=>'gaki'.includes(k)?pic(k,id):`<canvas data-art="${k}:${id}"></canvas>`,model=()=>made||{t:'classic',c:'#ff7ac0',g:[],a:1,gl:1,seed:7};
 function picture(c,w,h,k,id){
  if(k==='b')for(const [x,y,r] of [[.3,.5,.3],[.55,.35,.24],[.72,.66,.27]])bitArt(c,id,w*.5+(x-.5)*Math.min(h,w*.8)*1.7,h*y,Math.min(h,w*.8)*r);
  else if(k==='m')api.draw(c,w,h,{...model(),m:id,h:[]},0,true);
  else if(k==='e'){const {m,h:_,g,x,...s}=model();c.save();c.beginPath();c.roundRect?.(w*.06,0,w*.88,h,14);c.clip();api.paint(c,{...s,e:id},w/2,h*.66,Math.min(w*.6,h*.86));c.restore()}
  else if(k==='h')api.top(c,id,w/2,h/2,Math.min(w,h)*.96);
  else if(k==='w'){const Z=Math.min(w/2.6,h/1.72);bowlBack(c,w/2,h*.4,Z,id);bowlFront(c,w/2,h*.4,Z,id)}
  else if(k==='x')boxPic(c,w,h,id);
  else if(k==='s')spoonArt(c,w*.5-h*.3,h*.76,h*.92,id,.72);
  else if(k==='c')STAR[id]?stallArt(c,w/2,h*.98,Math.min(w*.8,h*.84),id,getComputedStyle(el).fontFamily):/* لون المظلة بس، عشان ما ينحسب محل ثاني */awning(c,w*.08,h*.16,w*.84,h*.7,id,6,2);
  else if(k==='p'){c.save();c.beginPath();c.roundRect?.(w*.04,0,w*.92,h,12);c.clip();placeArt(c,w,h,id,h*.56);c.restore()}
  else if(k==='r'){c.save();c.beginPath();c.roundRect?.(w*.04,0,w*.92,h,12);c.clip();roomArt(c,w,h,id);c.restore()}
 }
 // كل الكانفسات الصغيرة داخل عنصر.
 const paint=host=>host.querySelectorAll('canvas[data-art],canvas[data-bitc]').forEach(cv=>{if(cv.dataset.bitc)return bitArt(cv.getContext('2d'),cv.dataset.bitc,32,32,26);const [c,w,h]=fit(cv),[k,id]=cv.dataset.art.split(':');picture(c,w,h,k,id)});
 const cost=x=>x.gp?`<span class="gemp">💎 ${x.gp}</span>`:gold(x.p),named=(k,x)=>k==='b'?api.item(x.id).s:x.n;
 // أغراض الموسم تبين بوقتها، أو إذا هي عنده.
 const campSaid={};const sale=(k,x)=>[true,api.camp,api.feb,api.ram][seasonal(k,x.id)]||own(k,x.id);
 // الصينية: كل اللي عنده، وكم غرض مقفل، وآخر خانة باب المتجر.
 function shelf(k,on,hint,first=''){
  const all=SHELF[k].filter(x=>sale(k,x)),mine=all.filter(x=>own(k,x.id)),lock=all.filter(x=>!own(k,x.id)),n=mine.length+(first?1:0),cap=n<6?8:n<9?10:12,more=lock.slice(0,Math.max(0,cap-n-1)),cells=n+more.length+(lock.length?1:0);
  return`<div class="fJars" style="--n:${cap/2>cells?cells:cap/2}">${first}${[...mine,...more].map(x=>{const ok=mine.includes(x);return`<button class="fJar pick${ok?'':' lock'}${ok&&on.includes(x.id)?' on':''}${ok&&hint===x.id?' hint':''}" data-pick="${k}:${x.id}">${cell(k,x.id)}${ok?'':'<em>🔒</em>'}<span>${ok?named(k,x):cost(x)}</span></button>`}).join('')}${lock.length?`<button class="fJar pick go2shop" data-aisle="${k}" aria-label="المتجر"><i>🛒</i><span>المتجر</span></button>`:''}</div>`
 }
 function tray(){
  const host=$('.fTray');if(!host)return;const q=guests()[sel],[ng,na]=q?recipe(q.t):['',''];idle=0;hand(null);$('.fStir')?.remove();host.className='fTray'+(ph==='dress'?' dress':'');host.parentNode.dataset.ph=ph;host.parentNode.toggleAttribute('data-big',!!made?.big&&(ph==='dress'||ph==='done'));
  const at=STEPS.findIndex(s=>s[0]===ph);$('.fDots').innerHTML=at<0?'':STEPS.map(([k,i],j)=>`<span class="${j<at?'ok':j===at?'on':''}">${i}</span>`).join('')+(dest==='mine'||dest==='party'?`<span class="${ph==='done'?'on':''}">${dest==='party'?'🎂':KIO}</span>`:'');$('.fDots').hidden=at<0;$('.fWipe').hidden=['glue','dress','done'].includes(ph);$('.fBow').hidden=ph!=='done';feastBtn();$('.fInv').hidden=ph!=='glue';$('.fInv').classList.toggle('hint',!f().lb.n&&!f().lb.o&&f().w>1);$('.lbBook').hidden=ph!=='lab';$('.lbBook u').textContent=f().lb.r.length||'';if(ph!=='lab')$('.lbBook').classList.remove('new');
  if(R?.lab&&['lab','stir','bad','wait'].includes(ph)){$('.fDots').hidden=true;$('.fWipe').hidden=ph!=='lab'||!pot.length;$('.fFeast').hidden=true}
  const go=`<button class="fGo" data-next aria-label="كمّل">${OK}</button>`;
  if(ph==='glue')host.innerHTML=shelf('g',[],ng);
  else if(ph==='add'){host.innerHTML=shelf('a',[],na)+go;if(!na)$('.fGo').classList.add('hint')}
  else if(ph==='color'){
   host.innerHTML=`<div class="fJars c">${DROPS.map(d=>`<button class="fJar" data-drop="${d.id}">${dropSvg(d.c)}<span>${d.n}</span></button>`).join('')}</div>${go}`;hintColor()
  }else if(ph==='bits'){
   const h=api.house(),want=q?.g&&!R.g.includes(q.g)?q.g:'';
   host.innerHTML=shelf('b',R.g,want,h?`<button class="fJar pick house${R.house?' on':''}" data-house>${h.svg}<span>${h.n}</span></button>`:'')+go;if(!want)$('.fGo').classList.add('hint')
  }else if(ph==='act')host.innerHTML=shelf('k',[],'norm');
  else if(ph==='dress'){
   if(dress==='d')return draw(host);
   const on={m:[made.m||'blob'],e:[made.e||'smile'],h:made.h||[]}[dress],want=q?.m&&(made.m||'blob')!==q.m&&fits(made,{...q,m:''})?q.m:'';
   host.innerHTML=tabs()+shelf(dress,on,dress==='m'?want:'');if(!want)host.querySelector('.ok').classList.add('hint')
  }else if(ph==='lab')labTray(host);else if(ph==='bad')badTray(host);
  else if(ph==='stir'){
   // يمين: يوقف الحين ويطلع مموّج. يسار: وين وصل الخلط الكامل.
   host.innerHTML='<div class="swTwo"><button class="swB" data-swirl disabled aria-label="خلّه مموّج"><canvas></canvas><b>🌀 مموّج</b></button><div class="swB"><canvas></canvas><b>🥄 مخلوط</b><i><u></u></i></div></div>';swLv=0;swirlArt();const [c,w,h]=fit(host.querySelectorAll('canvas')[1]);api.draw(c,w,h,preview(''),0,true);$('.fStage').insertAdjacentHTML('beforeend','<div class="fStir" aria-hidden="true">👆</div>')}
  else if(ph==='done'){
   const store=f().v.k&&dest!=='mach'&&servLeft(made),mega=made.big&&!made.pal&&giantUp(f()),cake=dest!=='mine'&&party()?feastFor(f(),made):-1,g=made.big||dest==='mine'||dest==='party'?[]:guests(),best=g.map((q,i)=>({q,i,n:q.vip?0:pay(f(),made,q,api.boost)})).filter(x=>!x.q.vip).sort((a,b)=>b.n-a.n)[0];
   host.innerHTML=`<div class="fActs">${best?`<button data-sell="${best.i}" aria-label="بيعه"><canvas></canvas>${gold('+'+best.n)}</button>`:''}${made.big?(mega?`<button class="toshop hint" data-togiant aria-label="بيعه للعملاق"><i>${KIO}</i>${gold('+'+giantPay(made.big))}</button>`:'<button data-room="book" aria-label="ألبومي"><i>📖</i>ألبومي</button>')+'<button data-room="big" aria-label="سلايم كبير ثاني"><i>'+TUB+'</i>كبير</button>':cake>=0?`<button class="tocake hint" data-tocake="${cake}" aria-label="حطه بالحفلة"><i>🎂</i>الحفلة</button>`:store?`<button class="toshop${dest==='mine'?' hint':''}" data-toshop aria-label="حطه بمحلي"><i>${KIO}</i>بمحلي</button>`:'<button data-tomach aria-label="حطه بالمكينة"><i>⚙️</i>المكينة</button>'}<button data-again aria-label="سلايم جديد"><i>🥣</i>جديد</button></div>`;
   const cv=host.querySelector('canvas');if(cv){const [c,w,h]=fit(cv);api.kid(c,w/2,h-3,h*.92,best.q)}
  }
  paint(host)
 }
 const tabs=()=>`<div class="fTabs" role="tablist">${DRESS.map(([k,i,n])=>`<button role="tab" data-dress="${k}" aria-selected="${k===dress}" aria-label="${n}"><i>${i}</i><span>${n}</span></button>`).join('')}<button class="ok" data-next aria-label="خلصت">${OK}</button></div>`;
 // ارسم سلايمك: ألوان، ثلاث أقلام، تراجع، ممسحة، والوجه يطلع أو يختفي. الرسم بالإصبع على السلايم نفسه.
 function draw(host){
  const a=api.art.of(made),n=a?.s.length||0;host.classList.add('pens');
  host.innerHTML=tabs()+`<div class="fPens">${api.art.colors.map((c,i)=>`<button data-pen="${i}" class="${i===pen.c?'on':''}" aria-label="${PENCOLS[i]}" style="--c:${c==='rb'?'conic-gradient(#ff3b5c,#ffd21f,#35c96a,#2f8dff,#9b4dff,#ff3b5c)':c}"></button>`).join('')}</div><div class="fPens two">${api.art.sizes.map((w,i)=>`<button data-nib="${i}" class="${i===pen.w?'on':''}" aria-label="${['قلم رفيع','قلم وسط','قلم عريض'][i]}"><u style="--z:${[9,17,28][i]}px"></u></button>`).join('')}<button data-undo aria-label="تراجع" ${n?'':'disabled'}>↩️</button><button data-wash aria-label="امسح الرسم" ${n?'':'disabled'}>🧽</button><button data-smile aria-label="الوجه" class="${a&&!a.f?'off':'on'}">🙂</button></div>`;
  if(!n&&!$('.fStir'))$('.fStage').insertAdjacentHTML('beforeend','<div class="fStir" aria-hidden="true">👆</div>')
 }
 let line1=null;
 function ink(x,y,start){
  if(Math.hypot(x,y)>1.75)return;const a=api.art.of(made)||api.art.fresh(made),X=Math.round(x*100),Y=Math.round(y*100);
  if(start||!line1){if(a.s.length>=60){api.sound('tick');return}line1=[pen.c,pen.w,X,Y];a.s.push(line1);return}
  const n=line1.length;if(Math.hypot(X-line1[n-2],Y-line1[n-1])<4)return;line1.push(X,Y);if(line1.length>160&&a.s.length<60){line1=[pen.c,pen.w,X,Y];a.s.push(line1)}
 }
 const inked=()=>{line1=null;if(!api.art.save())api.sound('catch');api.save();if(ph==='dress'&&dress==='d'){const n=api.art.of(made)?.s.length;el.querySelectorAll('[data-undo],[data-wash]').forEach(b=>b.disabled=!n)}};
 function hintColor(){
  const q=guests()[sel];if(!q?.d)return $('.fGo')?.classList.add('hint');
  const need=q.d.split(''),have=R.d.split('');for(const h of have){const i=need.indexOf(h);if(i>=0)need.splice(i,1)}
  el.querySelectorAll('[data-drop]').forEach(b=>b.classList.toggle('hint',b.dataset.drop===need[0]));$('.fGo')?.classList.toggle('hint',!need.length)
 }
 // زر الحفلة: ثلاث نقاط تقول كم سلايم جهز، ويهتز أول ما تجي حفلة جديدة.
 function feastBtn(){const b=$('.fFeast'),p=party();if(!b)return;b.hidden=!p||p.z===2;if(b.hidden)return;b.classList.toggle('hint',!p.o||!!p.z||p.s.every(Boolean));b.innerHTML=`🎂<u>${p.s.map(s=>`<i class="${s?'on':''}"></i>`).join('')}</u>`}
 function toCake(i){const s=made;if(!feastPut(f(),i,s))return api.sound('squish');api.sell(s,0);api.save();R=null;made=null;dest='';api.sound('win');show('feast')}
 function pour(c,n=16){for(let i=0;i<n;i++)fx.push({k:'drop',x:(Math.random()-.5)*.16,y:-1.25-i*.09,vy:1.9,r:.035+Math.random()*.05,c,t:0});api.sound('plop')}
 // الأداة تنقلب فوق الوعاء وينزل اللي فيها: خيط غراء، كومة رغوة، قطعة صلصال، حبيبات فوم، أو قطرات منشط.
 function tip(k,id,then){
  ph='wait';hand(null);const st=$('.fStage'),H=Math.min(geo.Z*1.02,geo.Y*.92,150),d=document.createElement('div');d.className='fTool';d.innerHTML=pic(k,id);d.style.cssText=`width:${H*64/76}px;height:${H}px;left:${geo.X-H*.2-H*32/76}px;top:${Math.max(0,geo.Y-geo.Z*.16-H*.98)}px`;st.append(d);
  const kind=k==='g'?'stream':k==='k'?'act':BLOBS[id][0];flow={k:kind,c:k==='g'?FLOW[id]:k==='k'?{norm:'#35a7ff',bub:'#7fe9ff',star:'#ffe14d',hue:'',gold:'#ffcf2e'}[id]:BLOBS[id][1],t:-.24,n:0};
  api.sound('plop');later(980,()=>{d.remove();flow=null;then()})
 }
 // اللي ينزل من الأداة، قطعة قطعة.
 function drip(dt){
  if(!flow)return;const was=flow.t;flow.t+=dt;if(flow.t<0||flow.t>.56||flow.k==='stream')return;const every=flow.k==='lump'?.18:flow.k==='act'?.17:.035;
  if(Math.floor(flow.t/every)===Math.floor(was/every)&&was>=0)return;flow.n++;const many=flow.k==='act'||flow.k==='lump';
  fx.push({k:flow.k,x:(Math.random()-.5)*(many?.12:.34),y:-.62,vy:.9,r:{puff:.13,lump:.2,bead:.055,dust:.03,cube:.075,slice:.09,ring:.075,act:.085}[flow.k]*(.8+Math.random()*.4),c:flow.c||MIXED[flow.n%5],a:Math.random()*6,t:0});
  if(many||flow.n%5===0)api.tone(420+Math.random()*260)
 }
 function step(to,voice){ph=to;if(to==='dress')dress='m';tray();if(to==='glue')line();if(voice)say(voice)}
 function next(){
  if(ph==='add')step('color','f-color');else if(ph==='color')step('bits','f-bits');else if(ph==='bits')step('act','f-act');
  else if(ph==='dress'){bowed=false;ph='done';api.save();api.sound('win');pop=.6;tray();line();if(!old)dest==='party'&&feastFor(f(),made)>=0?api.say('pt-put'):say(dest==='mine'&&!made.big?'v-put':guests().some(q=>fits(made,q))?'f-sell':'f-play');else playSay()}
 }
 function finish(){
  let L=null;if(R.lab){const j=judge(R.lab);if(j.bad)return ruin(j.bad);const o=mixed();L=learn(f(),R.lab,R.sw||'');if(L.gold)api.earn(L.gold);if(L.fresh)api.did('lab');Object.assign(R,o,{house:false})}
  if(R.sw)api.did('swirl');const got=api.make({t:R.t||kindNow(),d:R.d,g:R.g,house:R.house,u:R.u,x:R.x,k:R.k,sw:R.sw||'',tint:R.tint||''});made=got.s;f().w=Math.min(99,f().w+1);faster();api.save();pop=1;body2=null;api.sound('win');coins();
  for(let i=0;i<34;i++)fx.push({k:'star',x:0,y:0,vx:(Math.random()-.5)*3.2,vy:-1.2-Math.random()*1.9,r:.04+Math.random()*.05,c:['#ffd23f','#5ef0bf','#ff8cc6','#8fe3ff'][i%4],t:0});
  step('dress');line();const vip=got.vip;if(got.coins)big('+'+got.coins+' 🪙');else if(got.fresh)big('💎');
  if(L){later(got.coins||got.fresh?1100:60,()=>{big('⭐'.repeat(L.stars)+(L.gold?' +'+L.gold+' 🪙':''));if(L.gold)rain(L.gold,$('.fStage'));$('.lbBook')?.classList.toggle('new',L.fresh)});pot=[]}
  if(vip){vipGone=1;later(500,()=>{big('🎁');rain(12,$('.fLine'));coins();line()});say('f-sold',true)}else if(L)api.say(L.fresh?'lb-new':'lb-again');else if(R.sw&&f().w<9)api.say('f-swirly');else say('f-dress')
 }
 // يلبّس السلايم: شكل، وجه، وأغراض فوقه (لين ٣). يتغير قدامه على طول.
 function wear(k,id){
  if(k==='h'){const h=made.h||[],i=h.indexOf(id);if(i>=0)h.splice(i,1);else{if(h.length>2)h.shift();h.push(id)}if(h.length)made.h=h;else delete made.h}
  else{const none=k==='m'?'blob':'smile';if(id===none)delete made[k];else made[k]=id}
  api.sound('squish');if(body2)poke(body2,0,-.6,k==='m'?6:3);api.save();line();tray()
 }
 function pickTool(k,id){
  if(ph==='lab')return labAdd(k,id);if(ph==='bad')return labFix(k,id);
  if(k==='a'&&id&&f().w<12)api.say('m-'+id);
  if(k==='g'){if(ph!=='glue')return;R.u=id;fillTo=.55;want=slimeCol=FLOW[id];return tip('g',id,()=>step('add','f-add'))}
  if(k==='a'){if(ph!=='add')return;R.x=id;fillTo=.7;return tip('a',id,()=>{want=colorNow();step('color','f-color')})}
  if(k==='k'){if(ph!=='act')return;R.k=id;return tip('k',id,()=>{for(let i=0;i<10;i++)fx.push({k:'star',x:(Math.random()-.5)*.8,y:0,vx:(Math.random()-.5)*1.4,vy:-1-Math.random(),r:.03+Math.random()*.03,c:'#fff3a8',t:.5});step('stir','f-stir')})}
  if(k==='b'){const i=R.g.indexOf(id);if(i>=0)R.g.splice(i,1);else{if(R.g.length>1)R.g.shift();R.g.push(id)}fillTo=Math.min(1,fillTo+.05);api.sound('plop');return tray()}
  if(k==='w'||k==='r'){f()[k==='w'?'bw':'rm']=id;api.save();api.sound('win');backdrop();return show(room)}
  if(made)wear(k,id)
 }
 // شراء أي غرض من أي مكان: نفس النافذة، ذهب أو جواهر.
 const buy=(k,id,then)=>{const x=thing(k,id);ask((c,w,h)=>picture(c,w,h,k,id),x.p,()=>{gain(f(),k,id);then()},{gem:x.gp,html:'gaki'.includes(k)?pic(k,id):'',name:named(k,x)})};
 function sell(i){
  const g=guests(),q=g[i];if(!q||!made||made.big||q.vip||busy)return;const n=pay(f(),made,q,api.boost),yes=fits(made,q);busy=1;f().q.splice(f().q.indexOf(q),1);f().d.c++;f().n++;if(!f().q.length)f().q.push(newWish(f(),open()));nextGuest=Date.now()+1200;
  api.sell(made,n);api.save();api.sound(yes?'win':'mix');rain(n,$('.fTray'));big((yes?'😍 ':'🙂 ')+'+'+n);say('f-sold');later(900,()=>{busy=0;sel=0;crowd();reset()})
 }
 // ذهب يطير لفوق عند الرصيد.
 function rain(n,from){
  if(!from)return coins();
  const a=from.getBoundingClientRect(),b=$('.fGold').getBoundingClientRect(),o=el.getBoundingClientRect();
  for(let i=0;i<Math.min(10,n);i++){const d=document.createElement('i');d.className='fFly';el.append(d);const x=a.left+a.width*(.3+Math.random()*.4)-o.left,y=a.top+a.height*.4-o.top;const an=d.animate?.([{transform:`translate(${x}px,${y}px) scale(1.3)`},{transform:`translate(${x+(Math.random()-.5)*90}px,${y-70}px) scale(1.3)`,offset:.35},{transform:`translate(${b.left-o.left+8}px,${b.top-o.top+6}px) scale(.7)`}],{duration:640+i*55,easing:'ease-in'});d.style.left=d.style.top=0;if(an)an.onfinish=()=>{d.remove();coins();if(!dead)api.tone(700+i*45)};else d.remove()}
  later(700,coins)
 }
 function big(t){const d=document.createElement('div');d.className='fBig';d.textContent=t;d.innerHTML=d.innerHTML.replace('🪙','<sg-coin role="img" aria-label="ذهب"></sg-coin>');el.append(d);const a=d.animate?.([{opacity:0,transform:'translate(-50%,-20%) scale(.4)'},{opacity:1,transform:'translate(-50%,-50%) scale(1.1)',offset:.25},{opacity:1,transform:'translate(-50%,-60%) scale(1)',offset:.75},{opacity:0,transform:'translate(-50%,-110%)'}],{duration:1300});later(1300,()=>d.remove());return d}
 function hand(t){let h=$('.fHand');if(!t){h?.remove();return}const a=t.getBoundingClientRect(),o=el.getBoundingClientRect();if(!h){h=document.createElement('div');h.className='fHand';h.textContent='👆';el.append(h)}h.style.left=clamp(a.left-o.left+a.width/2-22,0,o.width-50)+'px';h.style.top=Math.min(a.top-o.top+a.height*.62,o.height-52)+'px'}
 // نافذة شراء بالصورة: السعر، صح، وغلط. إذا ما يكفي يطلع زر التعبئة.
 function ask(paintIt,price,yes,{gem=0,html='',name=''}={}){
  const d=document.createElement('div'),can=gem?api.gems()>=gem:api.coins()>=price;d.className='fAsk';d.innerHTML=`<div role="dialog" aria-label="تشتريه؟">${html||'<canvas></canvas>'}${name?`<b>${name}</b>`:''}<b class="price${gem?' gemp':' gold'}">${gem?'💎 '+gem:price}</b><div class="two">${can?`<button data-yes aria-label="اشتره">${OK}</button>`:'<button class="fill" data-tr="open-pay" aria-label="تعبئة">💎<i>+</i></button>'}<button class="no" data-no aria-label="لا">${NO}</button></div></div>`;el.append(d);
  const cv=d.querySelector('canvas');if(cv){const [c,w,h]=fit(cv);paintIt(c,w,h)}if(!can)api.say('f-gold');const t0=performance.now();
  d.onclick=e=>{if(e.isTrusted&&performance.now()-t0<250)return;/* لمسة قديمة ما تدفع */if(e.target.closest('[data-yes]')){d.remove();if(api.spend(gem||price,!!gem)){yes();api.save();coins();api.sound('win');big('🎉')}}else if(e.target===d||e.target.closest('[data-no],[data-tr]'))d.remove()}
 }

 /* سلايم ينمط: ٣٠ نقطة على الحافة، كل وحدة مربوطة بمكانها وباللي جنبها. */
 const N=30,feel=openFeel(api.audio);
 function soft(s){
  return{s,p:Array.from({length:N},()=>({x:0,y:0,vx:0,vy:0,mx:0,my:0})),grab:new Map,feel:feelOf(s.t),bubs:popsOf(s)?[[-.58,.02,.14],[.57,-.02,.15],[-.3,-.34,.13],[.27,-.36,.15],[-.02,-.52,.1],[-.66,.34,.1],[.64,.33,.11]].map(([x,y,r])=>({x,y,r,at:tm-9})):[],used:0}
 }
 const rest=i=>{const a=i/N*TAU,s=Math.sin(a);return[Math.cos(a)*(s>0?1:.94),s*(s>0?.5:.86)]};
 function wobble(B,dt){
  const [k,damp,far,keep]=B.feel,P=B.p,n=Math.max(1,Math.ceil(dt*120)),h=dt/n;
  for(let q=0;q<n;q++){
   const T=P.map(()=>[0,0]);for(const g of B.grab.values()){const gx=clamp(g.x-g.sx,-far,far),gy=clamp(g.y-g.sy,-far,far),d=Math.hypot(gx,gy);
    // المطاطي: الطرف اللي صوب الإصبع يروح معاه كله، والباقي مكانه.
    if(B.s.t==='stretchy'&&d>.05){for(let i=0;i<N;i++){const [a,b]=rest(i),u=Math.max(0,(a*gx+b*gy)/d/(Math.hypot(a,b)||1)),w=.18*g.w[i]+.9*u**1.6;T[i][0]+=gx*w;T[i][1]+=gy*w}}
    else for(let i=0;i<N;i++){T[i][0]+=gx*g.w[i];T[i][1]+=gy*g.w[i]}}
   // الزبدة والغيمة والثلج: مكان الإصبع يبقى شوي وبعدين يرجع.
   if(keep)P.forEach((p,i)=>{let w=0;for(const g of B.grab.values())w=Math.max(w,g.w[i]);const u=w>.05?2.6*h:.34*h;p.mx+=((w>.05?p.x*keep:0)-p.mx)*u;p.my+=((w>.05?p.y*keep:0)-p.my)*u;T[i][0]+=p.mx*(1-w);T[i][1]+=p.my*(1-w)});
   const F=P.map((p,i)=>{const a=P[(i+1)%N],b=P[(i+N-1)%N];return[k*(T[i][0]-p.x)+k*.9*((a.x+b.x)/2-p.x)-damp*p.vx,k*(T[i][1]-p.y)+k*.9*((a.y+b.y)/2-p.y)-damp*p.vy]});
   P.forEach((p,i)=>{p.vx+=F[i][0]*h;p.vy+=F[i][1]*h;p.x+=p.vx*h;p.y+=p.vy*h})
  }
 }
 const poke=(B,x,y,v)=>B.p.forEach((p,i)=>{const [a,b]=rest(i),d=Math.hypot(a-x,b-y)||.2;p.vx+=a*v*.6/d*.6;p.vy+=(b<0?1:-.2)*v*.7*Math.exp(-d)});
 // المط ينتقل لأي شكل: كل نقطة تاخذ إزاحة أقرب مكان على الحافة، والوسط يتحرك أقل.
 function slimeArt(c,B,X,Y,Z,t){
  const mx=B.p.reduce((a,p)=>a+p.x,0)/N,my=B.p.reduce((a,p)=>a+p.y,0)/N;
  const def=(x,y)=>{const vy=y+.18,u=Math.min(1,Math.hypot(x,vy)/.8),q=((Math.atan2(vy,x)/TAU*N)%N+N)%N,i=Math.floor(q),k=q-i,A=B.p[i%N],D=B.p[(i+1)%N];return[mx+(A.x+(D.x-A.x)*k-mx)*u,my+(A.y+(D.y-A.y)*k-my)*u]};
  const glow=B.s.t==='glow'&&B.grab.size;if(glow){const g=c.createRadialGradient(X,Y,0,X,Y,Z*1.9);g.addColorStop(0,B.s.c+'cc');g.addColorStop(1,B.s.c+'00');c.fillStyle=g;c.fillRect(X-Z*2,Y-Z*2,Z*4,Z*4)}
  api.paint(c,hue?{...B.s,c:api.spin(B.s.c,hue)}:B.s,X,Y,Z,t,{def,held:B.grab.size>0});
  // فقاعات تنفقع بالإصبع وترجع تكبر.
  for(const q of B.bubs){const g=clamp((tm-q.at)/1.2,0,1);if(g<=0)continue;const [ox,oy]=def(q.x,q.y),r=Z*q.r*g*(1+.05*Math.sin(tm*3+q.x*9)),x=X+(q.x+ox)*Z,y=Y+(q.y+oy)*Z;c.fillStyle='#ffffff3d';c.strokeStyle='#ffffffe0';c.lineWidth=Math.max(1.5,r*.12);c.beginPath();c.arc(x,y,r,0,TAU);c.fill();c.stroke();c.fillStyle='#ffffffe0';c.beginPath();c.ellipse(x-r*.35,y-r*.4,r*.26,r*.15,-.7,0,TAU);c.fill()}
 }

 /* الوعاء */
 function bowlArt(c,X,Y,Z,t,dt){
  fill+=(fillTo-fill)*Math.min(1,dt*5);slimeCol=slimeCol===want?want:lerp(slimeCol,want,Math.min(1,dt*6));
  const rx=Z*1.12,ry=Z*.36,l=.35+fill*.6;
  bowlBack(c,X,Y,Z,f().bw);
  if(fill>.02){
   c.save();c.beginPath();c.ellipse(X,Y+Z*.03,rx*.92,ry*.86,0,0,TAU);c.clip();c.fillStyle=lerp(slimeCol,'#24103c',.18);c.beginPath();c.ellipse(X,Y+Z*(.22-.16*fill),rx*l,ry*l,0,0,TAU);c.fill();c.fillStyle=slimeCol;c.beginPath();c.ellipse(X,Y+Z*(.18-.16*fill),rx*l*.97,ry*l*.92,0,0,TAU);c.fill();
   // قبل الخلط: كل لون بقعة بروحها. مع التحريك تختفي وتصير لون واحد.
   const k=1-spun;if(R.d&&k>0)[...R.d].forEach((d,i)=>{const a=stirA*1.3+i*TAU/R.d.length;c.globalAlpha=k*.95;if(spun<.04){c.fillStyle=DROPS.find(x=>x.id===d).c;c.beginPath();c.ellipse(X+Math.cos(a)*rx*.42,Y+Z*.05+Math.sin(a)*ry*.42,rx*.27,ry*.3,0,0,TAU);c.fill();return}
    c.strokeStyle=DROPS.find(x=>x.id===d).c;c.lineCap='round';for(let j=0;j<3;j++){c.lineWidth=Z*(.2-.05*j)*(.45+.55*k);c.beginPath();c.ellipse(X,Y+Z*.05,rx*(.26+j*.24),ry*(.26+j*.24),0,a+j*2.1,a+j*2.1+.7+spun*2.2);c.stroke()}});c.globalAlpha=1;
   // الإضافة تبين فوق الغراء، ومع التحريك تذوب فيه.
   if(R.x&&ph!=='wait'){const [kd,kc]=BLOBS[R.x],n={puff:5,lump:3,stream:0,dust:16}[kd]??12;c.globalAlpha=['puff','lump','dust'].includes(kd)?Math.max(0,1-spun*1.15):1;for(let i=0;i<n;i++){const a=stirA*.9+i*TAU/n+i,q=.18+((i*29)%10)/18;bitOf(c,{k:kd,c:kc||MIXED[i%5],a:i},X+Math.cos(a)*rx*q,Y+Z*.05+Math.sin(a)*ry*q,Z*({puff:.2,lump:.17,dust:.035}[kd]||.07))}c.globalAlpha=1}
   if(['glit','gold','galaxy','rainbow'].includes(R.u))for(let i=0;i<14;i++){const a=stirA*.7+i*1.7,q=.15+((i*41)%10)/14;c.globalAlpha=.4+.6*Math.abs(Math.sin(t*3+i));api.shape(c,'spark',X+Math.cos(a)*rx*q,Y+Z*.05+Math.sin(a)*ry*q,Z*.06,R.u==='rainbow'?MIXED[i%5]:'#fff');c.globalAlpha=1}
   c.strokeStyle='#ffffff70';c.lineWidth=Z*.035;c.lineCap='round';for(let i=0;i<3;i++){const a=stirA+i*2.1;c.beginPath();c.ellipse(X,Y+Z*.05,rx*(.24+i*.2),ry*(.24+i*.2),0,a,a+1.5+spun);c.stroke()}
   R.g.forEach((id,k)=>{for(let i=0;i<7;i++){const a=stirA*(1.1-k*.2)+i*.9+k*.4,q=.3+((i*37+k*13)%10)/17;bitOne(c,id,X+Math.cos(a)*rx*q,Y+Z*.05+Math.sin(a)*ry*q,Z*.085,i)}});c.restore()
  }
  if(ph==='stir'){ // الملعقة تتبع الإصبع، والحلقة الخضرا تقول كم باقي.
   const a=touch?Math.atan2((touch.y-Y)/.36,touch.x-X):stirA*1.2,q=touch?Math.min(.72,Math.hypot(touch.x-X,(touch.y-Y)/.36)/rx):.5,sx=X+Math.cos(a)*rx*q,sy=Y+Math.sin(a)*ry*q;c.strokeStyle='#33174e';c.lineWidth=Z*.17;c.lineCap='round';c.beginPath();c.moveTo(sx,sy);c.lineTo(sx+Z*.42,sy-Z*1.02);c.stroke();c.strokeStyle='#ffb35c';c.lineWidth=Z*.1;c.stroke()
  }
  bowlFront(c,X,Y,Z,f().bw);
  if(ph==='stir'){c.lineWidth=Z*.11;c.lineCap='round';c.strokeStyle='#1f0a3699';c.beginPath();c.ellipse(X,Y+Z*.3,Z*1.42,Z*1.06,0,0,TAU);c.stroke();c.strokeStyle='#5ef0bf';c.beginPath();c.ellipse(X,Y+Z*.3,Z*1.42,Z*1.06,0,-Math.PI/2,-Math.PI/2+TAU*Math.max(.001,spun));c.stroke()}
 }
 function bitOne(c,id,x,y,r,i){const it=api.item(id);if(it.shape==='dot'){c.fillStyle=it.rb?`hsl(${i*51},90%,60%)`:it.c;c.beginPath();c.arc(x,y,r*.45,0,TAU);c.fill()}else api.shape(c,it.shape,x,y,r,it.c)}
 // قطعة وحدة من اللي ينزل من الأدوات.
 function bitOf(c,q,x,y,r){
  c.strokeStyle='#33174e';c.lineWidth=Math.max(1,r*.12);c.fillStyle=q.c;c.beginPath();
  if(q.k==='puff'){for(const [a,b,k] of [[-.6,.1,.6],[.6,.1,.6],[0,-.35,.75],[0,.3,.7]]){c.moveTo(x+a*r+k*r,y+b*r);c.arc(x+a*r,y+b*r,k*r,0,TAU)}c.fill();c.strokeStyle='#b8d2f5';c.beginPath();c.arc(x-r*.2,y-r*.2,r*.4,3.4,5.6);c.stroke();return}
  if(q.k==='lump'){c.ellipse(x,y,r*1.1,r*.8,q.a%1-.5,0,TAU);c.fill();c.stroke();c.fillStyle='#ffffff80';c.beginPath();c.ellipse(x-r*.35,y-r*.3,r*.3,r*.14,-.5,0,TAU);c.fill();return}
  if(q.k==='cube'){c.save();c.translate(x,y);c.rotate(q.a);c.roundRect?.(-r,-r,r*2,r*2,r*.4);c.fill();c.stroke();c.fillStyle='#ffffff90';c.fillRect(-r*.6,-r*.6,r*.8,r*.4);c.restore();return}
  if(q.k==='ring'){c.arc(x,y,r*.8,0,TAU);c.lineWidth=r*.95;c.stroke();c.strokeStyle=q.c;c.lineWidth=r*.62;c.stroke();return}
  if(q.k==='slice'){c.arc(x,y,r,0,TAU);c.fill();c.stroke();c.fillStyle='#ffffffb0';c.beginPath();c.arc(x,y,r*.72,0,TAU);c.fill();c.strokeStyle=q.c;c.beginPath();for(let i=0;i<3;i++){c.moveTo(x+Math.cos(i*1.05+q.a)*r*.7,y+Math.sin(i*1.05+q.a)*r*.7);c.lineTo(x-Math.cos(i*1.05+q.a)*r*.7,y-Math.sin(i*1.05+q.a)*r*.7)}c.stroke();return}
  if(q.k==='act'){c.moveTo(x,y-r*1.6);c.quadraticCurveTo(x+r*1.3,y+r*.2,x,y+r);c.quadraticCurveTo(x-r*1.3,y+r*.2,x,y-r*1.6);c.fill();c.lineWidth=Math.max(1.5,r*.18);c.stroke();return}
  if(q.k==='bub'){c.arc(x,y,r,0,TAU);c.fillStyle='#ffffff38';c.fill();c.strokeStyle='#ffffffd0';c.lineWidth=Math.max(1.2,r*.13);c.stroke();c.fillStyle='#ffffffd0';c.beginPath();c.arc(x-r*.35,y-r*.35,r*.2,0,TAU);c.fill();return}
  c.arc(x,y,r,0,TAU);c.fill();if(q.k==='bead'){c.stroke();c.fillStyle='#ffffffb0';c.beginPath();c.arc(x-r*.3,y-r*.3,r*.3,0,TAU);c.fill()}
 }
 // خيط الغراء النازل: يبدأ من راس القنينة ويوصل الوعاء.
 function streamArt(c){
  const {X,Y,Z}=geo,k=clamp(flow.t/.16,0,1),e=clamp((flow.t-.5)/.14,0,1),y0=Y-Z*.34,y1=Y+Z*.02,a=y0+(y1-y0)*e,b=y0+(y1-y0)*k;if(flow.t<0||a>=b)return;
  c.lineCap='round';for(const [w,col] of [[.15,'#33174e'],[.115,flow.c]]){c.strokeStyle=col;c.lineWidth=Z*w;c.beginPath();c.moveTo(X,a);c.quadraticCurveTo(X+Math.sin(flow.t*22)*Z*.05,(a+b)/2,X,b);c.stroke()}
 }
 // خلفية المكان اللي مختاره: تنرسم مرة لكل مقاس وتنحفظ صورة.
 function backdrop(){
  const w=el.clientWidth,h=el.clientHeight,id=f().rm;if(sky?.id===id&&sky.w===w&&sky.h===h)return;sky?.cv.remove();sky=null;el.classList.toggle('fWall',id!=='base');if(id==='base'||!w)return;
  const cv=document.createElement('canvas');cv.className='fSky';cv.width=w;cv.height=h;roomArt(cv.getContext('2d'),w,h,id);el.prepend(cv);sky={id,w,h,cv}
 }
 let geo={X:0,Y:0,Z:1};
 function frame(ms){
  raf=requestAnimationFrame(frame);if(document.hidden||room!=='mix'||!view){last=ms;return}
  const dt=Math.min(.05,(ms-(last||ms))/1000);last=ms;tm+=dt;idle+=dt;let [c,w,h]=view;const cv=c.canvas;if(cv.clientWidth!==w||cv.clientHeight!==h){view=fit(cv);[c,w,h]=view}
  c.clearRect(0,0,w,h);
  drip(dt);
  if((ph==='done'||ph==='dress')&&made){
   body2??=soft(made);const Z=Math.min(w*.36,(h*.95-(ph==='dress'?26:0))/(api.tall(made)+.68))*(made.big?.84+.04*rankBig(made.big):1);geo={X:w/2+(made.big?Math.min(Z*.16,w*.06):0),Y:h*.95-Z*.6-(ph==='dress'?26:0),Z};if(pop>0){pop=Math.max(0,pop-dt*1.8);if(pop===0)poke(body2,0,-.6,5)}
   wobble(body2,dt);const g=c.createRadialGradient(w/2,h*.5,0,w/2,h*.5,Z*2);g.addColorStop(0,'#ffffff40');g.addColorStop(1,'#ffffff00');c.fillStyle=g;c.fillRect(0,0,w,h);
   if(!api.reduce&&!old){c.save();c.translate(w/2,geo.Y-Z*.3);c.rotate(tm*.25);c.fillStyle='#ffffff17';for(let i=0;i<10;i++){c.rotate(TAU/10);c.beginPath();c.moveTo(0,0);c.lineTo(-Z*.28,-Z*2.6);c.lineTo(Z*.28,-Z*2.6);c.fill()}c.restore()}
   if(made.big){const k=Z*manH(made.big);api.me(c,Math.max(k*.34,geo.X-Z*1.12),Math.min(h-6,geo.Y+Z*.3),k,tm)}
   const e=1-pop;slimeArt(c,body2,geo.X,geo.Y,Z*Math.max(.05,e<1?1.15*Math.sin(e*Math.PI*.62):1),tm)
  }else if(ph==='bad'&&bad&&!flow){pop=Math.max(0,pop-dt*1.8);const Z=Math.min(w*.3,h*.42),e=1-pop;geo={X:w/2,Y:h*.6,Z};badArt(c,bad,w/2,h*.6,Z*Math.max(.05,e<1?1.15*Math.sin(e*Math.PI*.62):1),tm,preview('').c)
  }else if(R){
   const Z=Math.min(w*(ph==='stir'?.31:.34),h*(ph==='stir'?.36:.38));geo={X:w/2,Y:h*(ph==='stir'?.38:.42),Z};if(ph!=='stir')stirA+=dt*.5;bowlArt(c,geo.X,geo.Y,Z,tm,dt);if(flow?.k==='stream')streamArt(c)
  }
  for(const q of fx){q.t+=dt;if(q.k==='bub'){q.y+=q.vy*dt;q.x+=Math.sin(q.t*5+q.a)*dt*.12}else if(q.k==='ring'){}else if(q.k==='air'){q.x+=q.vx*dt;q.y+=q.vy*dt;q.vx*=1-dt*1.5}else if(q.k!=='star'){q.vy+=dt*5;q.x+=(q.vx||0)*dt;q.y+=q.vy*dt;if(q.y>(q.fl??.02))q.t=9}else{q.vy+=dt*3.4;q.x+=q.vx*dt;q.y+=q.vy*dt}
   if(q.t>1.6||q.y<-1.3&&q.k==='drop')continue;if(q.k==='ring'){const e=q.t/.3;if(e<1){c.globalAlpha=1-e;c.strokeStyle='#ffffff';c.lineWidth=geo.Z*.03;for(let i=0;i<8;i++){const a=i*TAU/8,r=geo.Z*q.r*(1+e*.7);c.beginPath();c.moveTo(geo.X+q.x*geo.Z+Math.cos(a)*r,geo.Y+q.y*geo.Z+Math.sin(a)*r);c.lineTo(geo.X+q.x*geo.Z+Math.cos(a)*r*1.25,geo.Y+q.y*geo.Z+Math.sin(a)*r*1.25);c.stroke()}}continue}
   c.globalAlpha=q.k==='star'||q.k==='bub'||q.k==='air'?clamp((q.k==='air'?1.1:1.6)-q.t,0,1):1;if(q.k==='air'){const r=q.r*geo.Z*(1+q.t);c.fillStyle=q.c;c.globalAlpha*=.75;c.beginPath();c.arc(geo.X+q.x*geo.Z,geo.Y+q.y*geo.Z,r,0,TAU);c.fill()}else if(q.k==='star')api.shape(c,q.sh||'star',geo.X+q.x*geo.Z,geo.Y+q.y*geo.Z,q.r*geo.Z*2,q.c);else if(q.k==='drop'){c.fillStyle=q.c;c.beginPath();c.ellipse(geo.X+q.x*geo.Z,geo.Y+q.y*geo.Z,q.r*geo.Z,q.r*geo.Z*1.6,0,0,TAU);c.fill()}else bitOf(c,q,geo.X+q.x*geo.Z,geo.Y+q.y*geo.Z,q.r*geo.Z)}
  c.globalAlpha=1;if(fx.length)fx=fx.filter(q=>q.t<1.6);
  // سلايم من سلايماتي: يد تعلّمه يضغط، والمطاطي يدين تمطه.
  if(ph==='done'&&old&&body2&&!body2.used&&idle>.8&&!$('.fAsk')){const {X,Y,Z}=geo,q=made.t==='stretchy'?.35+.3*(1-Math.cos(tm*2.4)):0;c.font=`${Math.min(58,Z*.42)}px sans-serif`;c.textAlign='center';c.textBaseline='top';for(const i of q?[-1,1]:[0])c.fillText('👆',X+i*q*Z,Y-Z*.05+(q?0:Math.abs(Math.sin(tm*3))*Z*.2))}
  // أول مرات اليد تبين بسرعة، وبعدها بس إذا وقف الطفل محتار.
  if(!$('.fHand')&&!busy&&idle>(f().w<3?1.1:6)&&!['stir','wait'].includes(ph)&&!$('.fAsk')){const slow=idle>(f().w<3?4:9),t=ph==='done'?(slow||dest==='mine'||dest==='party'?$('.fActs .hint')||$('[data-sell]')||$('[data-again]'):null):ph==='dress'?(slow?$('.fTray .hint'):null):$('.fTray .hint')||$('.fTray .fJar:not(.lock)');if(t&&!t.matches('.toshop'))hand(t)}
 }
 function pt(e){const r=view[0].canvas.getBoundingClientRect();return{x:e.clientX-r.left,y:e.clientY-r.top}}
 function stirBy(d){if(ph!=='stir'||busy)return;const was=spun;spun=Math.min(1,spun+d);stirA+=d*22;if(Math.floor(spun*14)>Math.floor(was*14))api.tone(260+spun*420);swirlArt();if(spun>=1){busy=1;later(260,()=>{busy=0;finish()})}}
 // المنشط الخاص يبين باللمس: فقاعات، نجوم، لون يتغير، أو ذهب.
 function sparkle(x,y,n){
  const k=made?.ac;if(!k)return;if(k==='hue'){hue=(hue+n*9)%360;return}
  for(let i=0;i<n;i++)fx.push(k==='bub'?{k:'bub',x:x+(Math.random()-.5)*.5,y:y-.1,vy:-.7-Math.random()*.6,r:.05+Math.random()*.09,a:Math.random()*6,t:0}:{k:'star',x,y,vx:(Math.random()-.5)*2.4,vy:-.8-Math.random()*1.5,r:.04+Math.random()*.05,c:k==='gold'?i%2?'#ffd23f':'#fff3a8':['#ffd23f','#ff8cc6','#8fe3ff','#5ef0bf'][i%4],t:.3})
 }
 // اللي يطير من السلايم باللمس: حبات، ثلج، رغوة، لمعة، أو قطرات من لونه.
 function bits(x,y,n){
  const k=made?.t,r=Math.random,ink=hue?api.spin(made.c,hue):made.c;if(api.reduce||fx.length>70||k==='butter'||k==='clear')return;
  for(let i=0;i<n;i++){const o={x:x+(r()-.5)*.25,y,vx:(r()-.5)*2.6,t:.2};
   fx.push(k==='crunchy'?{...o,k:'bead',vy:-1.2-r()*1.3,r:.045+r()*.03,c:MIXED[Math.floor(r()*5)],a:i,fl:.62}:k==='fluffy'||k==='cloud'?{...o,k:'air',vx:o.vx*.35,vy:-.25-r()*.4,r:.05+r()*.06,c:lerp(ink,'#ffffff',.55)}:k==='snow'?{...o,k:'star',sh:'flake',vy:-.7-r(),r:.035+r()*.03,c:'#ffffff'}
    :['glitter','pearl','glow'].includes(k)?{...o,k:'star',sh:'spark',vy:-.8-r()*1.2,r:.03+r()*.04,c:k==='glow'?lerp(ink,'#ffffff',.4):['#ffffff','#fff3a8','#ffd0ef','#c9f4ff'][i%4]}:{...o,k:'drop',vy:-1-r()*1.1,r:.022+r()*.03,c:ink,fl:.6})}
 }
 // فقاعة تحت الإصبع تنفقع. إذا فقع الكل يحتفل.
 function pops(x,y){
  const B=body2,q=B?.bubs.find(q=>tm-q.at>.7&&Math.hypot(q.x-x,q.y-y)<q.r+.09);if(!q)return false;
  q.at=tm+2.6;feel.sing(made.t,'pop');fx.push({k:'ring',x:q.x,y:q.y,r:q.r,t:0});if(B.bubs.every(q=>q.at>tm)){api.sound('bell');for(let i=0;i<14;i++)fx.push({k:'star',x:0,y:-.3,vx:(Math.random()-.5)*3.4,vy:-1.4-Math.random()*1.4,r:.05,c:['#ffd23f','#ff8cc6','#8fe3ff','#5ef0bf'][i%4],t:0})}return true
 }
 const playLine=()=>made?.t==='stretchy'?'f-two':made&&popsOf(made)?'f-pop':'f-feel',playSay=()=>say(playLine());
 function stageEvents(cv){
  cv.addEventListener('pointerdown',e=>{idle=0;try{cv.setPointerCapture(e.pointerId)}catch{}const p=pt(e);if(ph==='stir'){touch=p;$('.fStir')?.remove();stirBy(.03)}else if(ph==='dress'&&dress==='d'){if(touch)return;touch={id:e.pointerId};$('.fStir')?.remove();ink((p.x-geo.X)/geo.Z,(p.y-geo.Y)/geo.Z,true)}else if((ph==='done'||ph==='dress')&&body2){hand(null);const x=(p.x-geo.X)/geo.Z,y=(p.y-geo.Y)/geo.Z;if(Math.hypot(x,y)>1.7)return;body2.used=1;pops(x,y)||feel.sing(made.t,'poke');poke(body2,x,y,3.2);sparkle(x,y,8);bits(x,y,6);body2.grab.set(e.pointerId,{sx:x,sy:y,x,y,w:body2.p.map((_,i)=>{const [a,b]=rest(i);return Math.exp(-((a-x)**2+(b-y)**2)/.42)})})}});
  cv.addEventListener('pointermove',e=>{const p=pt(e);if(ph==='stir'&&touch){stirBy(Math.min(.05,Math.hypot(p.x-touch.x,p.y-touch.y)/(geo.Z*17)));touch=p;idle=0}else if(ph==='dress'&&dress==='d'){if(touch?.id===e.pointerId){idle=0;for(const q of e.getCoalescedEvents?.()||[e]){const r=pt(q);ink((r.x-geo.X)/geo.Z,(r.y-geo.Y)/geo.Z)}}}else{const g=body2?.grab.get(e.pointerId);if(g){const x=(p.x-geo.X)/geo.Z,y=(p.y-geo.Y)/geo.Z;if(Math.hypot(x-(g.lx??g.sx),y-(g.ly??g.sy))>.12){g.lx=x;g.ly=y;sparkle(x,y,2);pops(x,y)||feel.sing(made.t,'drag',Math.hypot(x-g.sx,y-g.sy)/body2.feel[2]);if(Math.random()<.5)bits(x,y,1)}g.x=x;g.y=y;idle=0}}});
  const up=e=>{if(ph==='stir')touch=null;else if(touch?.id===e.pointerId){touch=null;inked();return}const g=body2?.grab.get(e.pointerId);if(g){body2.grab.delete(e.pointerId);if(made&&Math.hypot(g.x-g.sx,g.y-g.sy)>.35)feel.sing(made.t,'snap')}};
  for(const k of ['pointerup','pointercancel','lostpointercapture'])cv.addEventListener(k,up)
 }

 /* الغرف */
 /* الرجوع خطوة وحدة: كل غرفة تذكر اللي قبلها، والخلط نفسه يرجع خطوة خطوة. إذا خلص الدرب يطلع من المصنع للمكان اللي جا منه. */
 // mix:s = يشوف سلايم من سلايماته، مو يخلط.
 const keyOf=k=>k==='camp'?'shop':k==='mix:s'?k:k.split(':')[0];
 const at=()=>room==='mix'?R&&old?'mix:s':room:room==='shop'?'shop:'+aisle:room==='street'?street?.at?`street:${street.at}`:room:room==='farm'&&farmRoom?.test.mode==='pal'?palFrom:room;
 function enter(p,up=true){
  const [k,x='']=p.split(':');if(k==='camp'||k==='shop'&&x){const a=k==='camp'?'camp':x;aisle=a==='camp'&&!api.camp||a==='feb'&&!api.feb||a==='ram'&&!api.ram?'c':a;return show('shop',up)}
  if(k==='lab'){R=null;show('mix',up);return labStart()}
  if(k==='street')friend=x||friend;if(k==='mix'&&!!x!==!!old)R=null;show(k,up)
 }
 function stepBack(){
  const top=[...el.querySelectorAll('.fAsk,.mSheet,.mPic')].at(-1);if(top)return top.remove();
  if(room==='mix'&&mixBack()||room==='big'&&bigRoom?.back()||room==='mine'&&mineRoom?.back()||room==='street'&&street?.back()||room==='farm'&&farmRoom?.back())return api.sound('plop');
  if(room==='farm'&&farmRoom?.test.mode==='pal')return enter(palFrom);
  placing=null;dest='';const p=steps.pop();p?enter(p):api.back()
 }
 function mixBack(){
  if(ph==='wait')return true;
  if(ph==='lab'){R=null;reset();return true}if(R?.lab&&(ph==='stir'||ph==='bad'||ph==='dress'&&!old&&!bowed)){labStart();return true}
  if(ph==='dress'&&(old||bowed)){bowed=false;ph='done';tray();line();return true}
  if(ph==='done'&&!old&&made){step('dress','f-dress');return true}
  if(ph==='add'||ph==='dress'&&R.k){reset();return true}
  if(ph==='color'){R.x=R.d='';fillTo=.55;want=FLOW[R.u];step('add','f-add');return true}
  if(ph==='bits'){R.d='';R.g=[];fillTo=.7;want=colorNow();step('color','f-color');return true}
  if(ph==='act'){step('bits','f-bits');return true}
  if(ph==='stir'){R.k='';spun=0;touch=null;step('act','f-act');return true}
  return false
 }
 function show(k,up=false){
  if(begun&&!up){const was=at(),to=k==='mix'&&R&&old?'mix:s':k;if(keyOf(was)!==to){const i=steps.findIndex(x=>keyOf(x)===to);if(i>=0)steps.splice(i,1);const j=steps.findIndex(x=>keyOf(x)===keyOf(was));if(j>=0)steps.splice(j,1);steps.push(was)}}
  begun=true;room=k;hand(null);view=null;bigRoom?.stop();mineRoom?.stop();street?.stop();farmRoom?.stop();feastRoom?.stop();el.querySelectorAll('.fNav [data-room]').forEach(b=>b.setAttribute('aria-selected',b.dataset.room===(k==='mach'||k==='street'?'mine':k==='feast'?'mix':k)));coins();
  if(k==='mix'){
   body.innerHTML='<div class="fMix" style="flex:1;display:flex;flex-direction:column;min-height:0"><div class="fLine"></div><div class="fStage"><canvas aria-label="وعاء السلايم"></canvas><button class="fRound fSay" data-say aria-label="اسمع الشرح">🔊</button><button class="fRound fWipe" data-wipe aria-label="ابدأ من جديد">🧹</button><button class="fRound fBow" data-bow aria-label="غيّر شكله" hidden>🎀</button><button class="fRound fFeast" data-feast aria-label="طلبية الحفلة" hidden>🎂</button><button class="fInv" data-invent hidden aria-label="اخترع سلايم من عندك">'+FLASK+'اخترع</button><button class="fRound lbBook" data-lbook aria-label="وصفاتي" hidden>📒<u></u></button><div class="fDots"></div></div><div class="fTray"></div></div>';
   view=fit($('.fStage canvas'));stageEvents($('.fStage canvas'));crowd();if(!R)reset();else{line();tray()}
  }else if(k==='feast')feast1().open();else if(k==='big'){if(placing)placing=null;big1().show()}else if(k==='mach')machines();else if(k==='farm')farm1().open();else if(k==='street'){placing=null;(street??=openStreet({el,farm(o){palFrom=at();street.stop();room='farm';farm1().guest(o)},body,api,fit,KIO,mine:()=>seeCard(api.card()),day:()=>f().d.d})).open(friend);friend=''}else if(k==='mine'){placing=null;shopRoom().open()}else if(k==='shop'){shop();say('f-shop')}else book();
  backdrop();
  badge()
 }
 // غرفة أكبر سلايم: ترجع السلايم جاهز، وتلبيسه واللعب فيه نفس الباقي.
 const faster=()=>{if(buildCut(f(),CUTS.mix))later(1500,()=>big('🏗️ -'+CUTS.mix/6e4+' ⏳'))};
 const big1=()=>bigRoom??=openBig({el,body,api,show,f,own,gold,fit,paint,hand,later,coins,big,shelf,dropSvg,OK,NO,bit:bitOne,gain:(k,id)=>gain(f(),k,id),look:o=>api.look(o),glues:()=>SHELF.g.filter(g=>own('g',g.id)).map(g=>g.id),
  finish(o){const got=api.make({...o,x:o.t==='fluffy'?'foam':'',k:'',big:o.n,name:BIGNAME[rankBig(o.n)],gem:f().bt&1<<rankBig(o.n)?0:BIGGEM[rankBig(o.n)]});f().bt|=1<<rankBig(o.n);faster();made=got.s;old=false;R={u:o.u,x:'',d:o.d,g:o.g,k:'',house:false};api.save();pop=1;body2=null;hue=0;ph='dress';dress='m';show('mix');api.sound('win');big(got.gems?'💎 +'+got.gems:'🎉');for(let i=0;i<40;i++)fx.push({k:'star',x:0,y:0,vx:(Math.random()-.5)*3.4,vy:-1.2-Math.random()*2,r:.04+Math.random()*.06,c:['#ffd23f','#5ef0bf','#ff8cc6','#8fe3ff'][i%4],t:0});api.say('b-wow')}});
 // محلي: الكشك والزباين والتصوير والموظفين. الخلّاط يشغّل المكاين ويجمع علبها بالدرج.
 const shopRoom=()=>mineRoom??=openMine({el,body,api,f,own,sale,gold,cost,fit,hand,later,coins,ask,rain,picture,huge,hugeArt,show,OK,NO,TUB,cook(to,i=-1){dest=to;destAt=i;R=null;show('mix')},gain:(k,id)=>gain(f(),k,id),kidOf:api.guest,
  jars(){let n=0;for(const m of f().m)n+=collect(f(),m,Date.now());return n},
  float(t,x,y,cv){if(!cv)return;const d=big(t),a=cv.getBoundingClientRect(),o=el.getBoundingClientRect();d.style.left=clamp(a.left-o.left+x,60,o.width-60)+'px';d.style.top=Math.max(70,a.top-o.top+y)+'px'}});
 // المزرعة: السلايم النادر يطلع جاهز ويتلبس وينباع مثل الباقي.
 const farm1=()=>farmRoom??=openFarm({el,body,api,f,fit,gold,later,coins,big,ask,finish(r,fresh){const got=api.make({t:r.t,d:'',g:[],u:'white',x:'',k:'',rr:r.id,c:r.c,name:r.n,gem:fresh?1:0});faster();made=got.s;old=false;R={u:'white',x:'',d:'',g:[],k:'',house:false};api.save();pop=1;body2=null;hue=0;ph='dress';dress='m';show('mix');api.sound('win');big(got.gems?'💎 +'+got.gems:'✨');for(let i=0;i<40;i++)fx.push({k:'star',x:0,y:0,vx:(Math.random()-.5)*3.4,vy:-1.2-Math.random()*2,r:.04+Math.random()*.06,c:['#ffd23f','#5ef0bf','#ff8cc6','#8fe3ff'][i%4],t:0});api.say('rr-'+r.id);later(2300,()=>ph==='dress'&&made===got.s&&api.say('fa-rare'))}});
 const feast1=()=>feastRoom??=openFeast({el,body,api,open,fit,hand,later,rain,coins,big,gold,cook,paint,show,OK,mix(i){dest='party';feastAt=i;R=null;show('mix')}});
 function badge(){const now=Date.now(),n=f().m.some(m=>stock(f(),m,now)>=Math.min(HOLD[m.l],Math.max(1,left(f())))&&stock(f(),m,now)>0),b=$('.fNav [data-room=mine]');b.querySelector('i')?.remove();if((n||f().v.till||napOver(f(),now)||goalUp(f())||work(f())&&!buildLeft(f(),now))&&!['mach','mine','street'].includes(room))b.append(document.createElement('i'));const g=$('.fNav [data-room=farm]');g.querySelector('i')?.remove();if(room!=='farm'&&farmHot(f().fm,now))g.append(document.createElement('i'))}
 /* المتجر: كل قسم صورة، وكل غرض بسعره. اللي عنده عليه صح. */
 function shop(){
  const F=f(),worn=k=>k==='w'?F.bw:k==='r'?F.rm:k==='s'?F.sp:k==='c'?F.v.st||'mint':k==='p'?F.v.pl||'park':'',camp=['camp','feb','ram'].includes(aisle),luxe=aisle==='lux',next=x=>partPrice(x.id,partsDone(F,x.id)),all=camp?({feb:FEB,ram:RAM}[aisle]||CAMP).map(([k,id])=>({...thing(k,id),sec:k})):luxe?LUX.map(x=>({...x,sec:'c'})):SHELF[aisle].filter(x=>sale(aisle,x)&&!(aisle==='c'&&STAR[x.id])).map(x=>({...x,sec:aisle})),rank=x=>own(x.sec,x.id)?1e6:x.gp?5e5+x.gp:x.p;if(camp&&!campSaid[aisle]){campSaid[aisle]=1;api.say({feb:'fb-shop',ram:'rm-shop'}[aisle]||'cm-hi')}
  body.innerHTML=`<div class="fChips" role="tablist">${[...api.ram?[['ram','رمضان','fanous']]:[],...api.feb?[['feb','فبراير','lolly']]:[],...api.camp?[['camp','الشتاء','tent']]:[],...AISLES].map(([k,n,id])=>`<button role="tab" data-aisle="${k}" aria-selected="${k===aisle}">${cell(k==='feb'||k==='ram'?'h':k==='camp'||k==='lux'?'c':k,id)}${n}</button>`).join('')}<button data-look="new" data-go="closet">👕<br>ملابس</button></div><div class="fRoom"><div class="fShop">${camp?api.campWear(aisle).map((x,i)=>`<button data-cloth="${x.k}" class="${x.own?'mine':api.coins()>=x.p?'':'cant'}"><canvas data-kid="${i}"></canvas><span>${x.n}</span><b>${x.own?'✓':gold(x.p)}</b></button>`).join(''):''}${(camp?all:[...all].sort((a,b)=>rank(a)-rank(b))).map(x=>{const ok=own(x.sec,x.id),on=worn(x.sec)===x.id,can=x.gp?api.gems()>=(luxe?next(x):x.gp):api.coins()>=(x.sec==='x'?bigCost(F,x.id):luxe?next(x):x.p);return`<button data-item="${x.sec}:${x.id}" class="${ok?'mine':can?'':'cant'}${on?' on':''}">${cell(x.sec,x.id)}<span>${named(x.sec,x)}</span><b>${ok?'✓':x.sec==='x'?gold(bigCost(F,x.id)):luxe?(partsDone(F,x.id)?'🧱'.repeat(partsDone(F,x.id))+' ':'')+cost(x.gp?{gp:next(x)}:{p:next(x)}):cost(x)}</b></button>`}).join('')}</div></div>`;
  paint(body);if(camp){const all=api.campWear(aisle);body.querySelectorAll('[data-kid]').forEach(cv=>{const [c,w,h]=fit(cv);api.dressed(c,w/2,h-3,h*.82,all[+cv.dataset.kid].k)})}body.querySelector('.fChips [aria-selected=true]')?.scrollIntoView({block:'nearest',inline:'center'})
 }
 function item(k,id){
  // المظلة والخلفية للكشك: اللي ما عنده كشك يروح يفتحه أول.
  if('cp'.includes(k)){if(!f().v.k){api.sound('plop');return show('mine')}if(k==='c'&&STAR[id]){api.sound('plop');show('mine');return shopRoom().site(id)}const use=()=>{f().v[k==='c'?'st':'pl']=id;api.save();api.sound('win');shop()};return own(k,id)?use():buy(k,id,use)}
  // البوكس ما ينشرى لحاله: نافذة وحدة فيها الغراء والمعلقة بسعرهم الكامل، وصح تبدي الخلط على طول.
  if(k==='x'){api.sound('plop');show('big');return big1().ask(id)}
  if(!own(k,id))return buy(k,id,()=>{if(k==='w'||k==='r')pickTool(k,id);else{if(k==='s')f().sp=id;shop()}});
  if(k==='w'||k==='r')return pickTool(k,id);
  if(k==='s'){f().sp=id;api.save();api.sound('win');return shop()}
  // عنده: يوديه يستخدمه على طول.
  api.sound('plop');if('meh'.includes(k)){const s=made||mine()[0];if(s){made=s;old=true;R??={};body2=null;show('mix');step('dress');dress=k;return tray()}}
  if(k==='i'){R=null;made=null;show('mix');return labStart()}
  R=null;made=null;show('mix')
 }
 let placing=null,tally='',dest='',destAt=-1;
 function machines(){
  const now=Date.now(),F=f();
  body.innerHTML=`<div class="fRoom"><button class="mBack" data-room="mine" aria-label="محلي">${KIO}</button><div class="fLots">${LOTS.map((p,i)=>{const m=F.m[i],n=stock(F,m,now),next=i===F.m.length;return`<div class="fLot${m?'':' shut'}"><button data-lot="${i}" aria-label="${!m?'مكينة مقفلة':m.s?'اجمع الذهب':'حط سلايم'}"><canvas data-mach="${i}"></canvas></button><div class="fLotB">${!m?`<button class="go" data-lot="${i}" ${next?'':'disabled'}>🔒 ${gold(p)}</button>`:placing?`<button class="go" data-lot="${i}">👇</button>`:!m.s?`<button class="go" data-lot="${i}">➕</button>`:n?`<button class="go hint" data-lot="${i}">${gold('+'+n*jarPay(m))}</button>`:`<button class="fWait" data-lot="${i}" aria-label="تسوي ذهب، ارجع لها بعد شوي"><b data-t="${i}"></b><u>⬅️ ${gold('+'+jarPay(m))}</u></button>`}</div>${m?.s&&!placing?`${m.l<2?`<button class="fUp" data-up="${i}" aria-label="كبّر المكينة">⬆️${gold(UPS[m.l])}</button>`:`<b class="fMax" aria-label="أحسن مكينة">👑</b>`}<button class="fSwap" data-swap="${i}" aria-label="غيّر السلايم">🔄</button>`:''}</div>`}).join('')}</div></div>`;
  const cvs=[...body.querySelectorAll('[data-mach]')].map(cv=>[...fit(cv),+cv.dataset.mach]);let prev=0;const run=ms=>{if(dead||room!=='mach'||!body.contains(cvs[0][0].canvas))return;requestAnimationFrame(run);if(ms-prev<33)return;prev=ms;for(const [c,w,h,i] of cvs)machArt(c,w,h,F.m[i],api.reduce?0:ms/1000)};run(100);
  ticks();if(placing)say('f-mach',true);else if(F.m.some(m=>stock(F,m,now)))say('f-jars');else if(F.m.some(m=>m.s))say('f-mach3')
 }
 // كم باقي على العلبة الجاية. وإذا خلصت علب اليوم: كم باقي لين باجر.
 const mmss=t=>{const s=Math.max(0,Math.ceil(t/1e3)),p=x=>String(x).padStart(2,'0'),h=Math.floor(s/3600);return(h?h+':'+p(Math.floor(s/60)%60):Math.floor(s/60))+':'+p(s%60)};
 function ticks(){const F=f(),now=Date.now();for(const b of body.querySelectorAll('[data-t]')){const m=F.m[+b.dataset.t];b.textContent=left(F)?'⏳ '+mmss(nextIn(m,now)):'😴 '+mmss(midnight(now))}}
 function machArt(c,w,h,m,t){
  c.clearRect(0,0,w,h);const F=f(),now=Date.now(),z=Math.min(w/150,h/176),n=stock(F,m,now),nap=m?.s&&!left(F),run=m?.s&&n<HOLD[m.l]&&!nap;c.save();c.translate(w/2,h*.6);c.scale(z,z);const box=(x,y,a,b,r,col)=>{c.fillStyle=col;c.beginPath();c.roundRect?.(x,y,a,b,r);c.fill()},line=()=>{c.strokeStyle='#24103c';c.lineWidth=3.500;c.stroke()};
  const top=['#ff8cc6','#8fe3ff','#ffd23f'][m?.l||0],j=run?Math.sin(t*22)*.8:0;
  box(-66,48,132,16,8,'#24103c');box(-63,51,126,10,5,'#8a78b5');for(let i=0;i<7;i++){c.fillStyle='#5d4a86';c.beginPath();c.arc(-54+i*18,56,4,0,TAU);c.fill()}
  c.translate(j,0);c.beginPath();c.moveTo(-34,-66);c.lineTo(34,-66);c.lineTo(20,-42);c.lineTo(-20,-42);c.closePath();c.fillStyle='#e9e3f5';c.fill();line();
  box(-48,-42,96,76,20,top);line();box(-34,-30,68,46,14,'#2a1548');
  if(m?.s){c.save();c.beginPath();c.roundRect?.(-34,-30,68,46,14);c.clip();c.translate(-36,-38);api.draw(c,72,58,m.s,t,true);c.restore()}else if(m){c.fillStyle='#ffd23f';c.font='800 40px sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText('+',0,-6+Math.sin(t*4)*3)}
  if(m?.s){const k=run?1-nextIn(m,now)/[6e5,48e4,36e4][m.l]:1;c.fillStyle='#24103c';c.beginPath();c.roundRect?.(-28,5,56,8,4);c.fill();c.fillStyle='#5ef0bf';c.beginPath();c.roundRect?.(-28,5,56*k,8,4);c.fill()}
  c.save();c.translate(50,-32);c.rotate(run?t*2:0);c.fillStyle='#c9bce6';for(let i=0;i<8;i++){c.rotate(TAU/8);c.fillRect(-3,-17,6,8)}c.beginPath();c.arc(0,0,12,0,TAU);c.fill();c.fillStyle='#5d4a86';c.beginPath();c.arc(0,0,5,0,TAU);c.fill();c.restore();c.translate(-j,0);
  for(let i=0;i<Math.min(6,n);i++){const x=-52+i*20.500;box(x-8,31,17,20,5,'#ffffffd9');box(x-6,38,13,11,4,m.s.c);box(x-8,28,17,5,2,'#ffd23f')}
  if(n>6||nap){c.font='800 20px sans-serif';c.textAlign='center';c.fillStyle='#fff';c.fillText(nap?'😴':'×'+n,nap?-48:52,nap?-52:26)}
  c.restore()
 }
 const huge=()=>api.slimes().filter(s=>s.big).sort((a,b)=>b.big-a.big),mine=()=>api.slimes().filter(s=>!s.big).slice(0,24);
 function book(){
  const F=f(),list=mine(),sec=api.secrets(),H=huge();
  body.innerHTML=`<div class="fRoom"><h3>${TUB} أكبر سلايماتي ${H.length||''}</h3><div class="bShelf">${H.map((s,i)=>`<button data-huge="${i}" aria-label="العب بـ${s.n.replace(/["<>&]/g,'')} ${+s.big}"><canvas></canvas><i class="bTag">×${+s.big}</i></button>`).join('')||'<button data-room="big" style="font-size:44px" aria-label="سو سلايم كبير">'+TUB+'</button>'}</div>${F.v.pics.length?`<h3>📸 صوري</h3><div class="fShelf">${F.v.pics.map((_,i)=>`<button data-photo="${i}" aria-label="صورة ${i+1}"><canvas class="b ph"></canvas></button>`).join('')}</div>`:''}<h3>🫙 سلايماتي ${api.slimes().length-H.length||''}</h3><div class="fShelf">${list.map((s,i)=>`<button data-mine="${i}" aria-label="العب بـ${s.n.replace(/["<>&]/g,'')}"><canvas></canvas></button>`).join('')||`<button data-room="mix" style="font-size:34px">🥣</button>`}</div>
  <h3>🏅 الأنواع</h3><div class="fShelf">${KINDS.map((k,i)=>`<button data-try="${k.id}" class="${F.k&1<<i?'got':''}"><canvas></canvas><em>${k.pic}${F.k&1<<i?'✅':open().kinds.includes(k.id)?'':'🔒'}</em>${api.name(k.id)}</button>`).join('')}</div>
  <h3>🤫 السرية</h3><div class="fShelf">${sec.map(s=>`<button data-secret="${s.t}" class="${s.got?'got':'dim'}"><canvas></canvas><em>${kindOf(s.t).pic}${[...s.d].map(x=>`<i style="width:14px;height:14px;border-radius:50%;background:${DROPS.find(d=>d.id===x).c};border:1.5px solid #fff"></i>`).join('')}<canvas class="b" style="width:22px;height:22px;filter:none;opacity:1"></canvas></em></button>`).join('')}</div></div>`;
  const all=[...list,...KINDS.map(k=>api.sample(k.id)),...sec.map(s=>s.paint)];body.querySelectorAll('.fShelf canvas:not(.b)').forEach((cv,i)=>{const [c,w,h]=fit(cv);api.draw(c,w,h,all[i],0,true)});
  body.querySelectorAll('[data-huge] canvas').forEach((cv,i)=>{const [c,w,h]=fit(cv),s=H[i];hugeArt(c,w,h,s)});
  body.querySelectorAll('.ph').forEach((cv,i)=>{const [c,w,h]=fit(cv);photoArt(c,w/2,h/2,Math.min(w*.86,h*.82),F.v.pics[i],(c,s,x,y,Z)=>api.paint(c,s,x,y,Z,0),i%2?.04:-.04)});
  body.querySelectorAll('canvas.b:not(.ph)').forEach((cv,i)=>{const [c,w,h]=fit(cv);bitArt(c,sec[i].g,w/2,h/2,w*.45)})
 }
 // السلايم الكبير وجنبه شخصية اللاعب: كل ما كبر السلايم، بانت أصغر منه.
 const manH=n=>[1.75,1.5,1.25,1,.78][Math.max(0,rankBig(n))];
 function hugeArt(c,w,h,s){const Z=Math.min(w*.36,h*.9/(api.tall(s)+.66)),k=Z*manH(s.big)*.8;api.me(c,Math.max(k*.3,w*.6-Z*1.16),h*.96,k);c.save();c.translate(w*.6-w/2,0);api.paint(c,s,w/2,h*.97-Z*.64,Z,0);c.restore()}
 function pick(i){
  const list=mine();if(!list.length){placing=null;dest='mach';return show('mix')}
  const d=document.createElement('div');d.className='fAsk';d.innerHTML=`<div style="max-height:80%;overflow:auto"><div class="fShelf" style="width:100%">${list.map((_,j)=>`<button data-p="${j}"><canvas style="width:100%;height:54px"></canvas></button>`).join('')}</div><div class="two"><button class="no" data-no aria-label="سكّر">${NO}</button></div></div>`;el.append(d);d.querySelectorAll('canvas').forEach((cv,j)=>{const [c,w,h]=fit(cv);api.draw(c,w,h,list[j],0,true)});
  d.onclick=e=>{const b=e.target.closest('[data-p]');if(b){put(i,list[+b.dataset.p]);d.remove()}else if(e.target===d||e.target.closest('[data-no]'))d.remove()}
 }
 function put(i,s){const m=f().m[i],n=collect(f(),m,Date.now());if(n)api.earn(n);m.s=JSON.parse(JSON.stringify({c:s.c,t:s.t,g:s.g||[],gl:s.gl,a:s.a,w:s.w,seed:s.seed,m:s.m,e:s.e,h:s.h,gk:s.gk,x:s.x,dy:s.dy,rr:s.rr,sw:s.sw}));m.at=Date.now();placing=null;api.save();api.sound('win');coins();if(room==='mach')machines()}
 function lot(i){
  const F=f(),m=F.m[i];
  if(!m){if(i!==F.m.length)return;return ask((c,w,h)=>machArt(c,w,h,{l:0},0),LOTS[i],()=>{F.m.push({l:0,s:null,at:Date.now()});machines()})}
  if(placing)return put(i,placing);if(!m.s)return pick(i);
  const n=collect(F,m,Date.now());if(!n){api.sound('squish');return api.say('f-mach3')}
  api.earn(n);api.save();api.sound('win');rain(n,body.querySelector(`[data-mach="${i}"]`));big('+'+n);machines()
 }
 el.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b||b.closest('.fAsk')||busy)return;const d=b.dataset;idle=0;
  if(b.classList.contains('fBack'))return stepBack();
  if(d.room){if(d.room==='mix'&&room==='mix'){if(dest==='party'){dest='';line();if(ph!=='wait')tray()}return}placing=null;dest='';return show(d.room)}
  if(room==='street'&&street?.click(d)||room==='farm'&&farmRoom?.click(d))return;if(room==='feast'&&feastRoom?.click(d))return;if('feast'in d){api.sound('plop');return show('feast')}if(d.tocake)return toCake(+d.tocake);if('car'in d){api.sound('plop');return api.car()}if('street'in d){api.sound('plop');return show('street')}
  if(room==='big'&&bigRoom?.click(d)||room==='mine'&&mineRoom?.click(d))return;
  if('say'in d)return say({glue:'f-glue',add:'f-add',color:'f-color',bits:'f-bits',act:'f-act',stir:'f-stir',dress:'f-dress',done:playLine(),lab:'lb-hi',bad:'lb-'+bad}[ph]||'f-stir',true);
  if('invent'in d){api.sound('bell');return labStart()}if('lbook'in d)return labBook();if(d.lab){labTab=d.lab;api.sound('plop');return tray()}
  if(d.unpot){if(ph==='lab'){pot.splice(+d.unpot,1);api.sound('squish');labSync();line();tray()}return}
  if('swirl'in d){if(ph!=='stir'||busy||spun<.16)return;R.sw=swirl(R.d,spun);busy=1;touch=null;api.sound('win');later(160,()=>{busy=0;finish()});return}
  if('wipe'in d){if(ph==='wait')return;api.sound('mix');if(R?.lab){pot=[];return labStart()}return reset()}
  if(d.guest){if(ph==='done'){const q=guests()[+d.guest];return q?.vip?0:q?.fe?toCake(feastAt):sell(+d.guest)}sel=+d.guest;line();return tray()}
  if(d.cloth){api.sound('plop');return api.closet(d.cloth)}
  if(d.aisle){aisle=d.aisle==='d'?'b':d.aisle;return room==='shop'?shop():show('shop')}
  if(d.item)return item(...d.item.split(':'));
  if(d.pick){const [k,id]=d.pick.split(':');if(own(k,id))return pickTool(k,id);return buy(k,id,()=>{if(room==='big')return bigRoom.tray();tray();if('meh'.includes(k))wear(k,id)})}
  if(d.dress){dress=d.dress;touch=null;api.sound('plop');tray();if(dress==='d')say('f-draw');return}
  if(d.pen||d.nib){if(d.pen)pen.c=+d.pen;else pen.w=+d.nib;api.sound('plop');return tray()}
  if('undo'in d||'wash'in d){const a=api.art.of(made);if(a){'wash'in d?a.s.length=0:a.s.pop();api.sound('squish');inked();tray()}return}
  if('smile'in d){const a=api.art.of(made)||api.art.fresh(made);a.f=a.f?0:1;api.sound('plop');inked();return tray()}
  if('bow'in d){bowed=true;return step('dress','f-dress')}
  if(d.drop&&ph==='lab')return labAdd('d',d.drop);
  if(d.drop){if(ph!=='color'||R.d.length>2)return;R.d+=d.drop;fillTo=Math.min(1,fillTo+.15);want=colorNow();pour(DROPS.find(x=>x.id===d.drop).c,11);hand(null);if(R.d.length>2){ph='wait';return later(620,()=>step('bits','f-bits'))}return hintColor()}
  if('house'in d){R.house=!R.house;api.sound('plop');return tray()}
  if('next'in d&&ph==='lab'){if(pot.length){fill=fillTo;spun=0;touch=null;step('stir','f-stir');line()}return}
  if('next'in d)return next();
  if(d.sell)return sell(+d.sell);
  if('again'in d)return R?.lab?labStart():reset();
  if('toshop'in d){const s=made,i=destAt;R=null;dest='';show('mine');return shopRoom().place(s,f().v.t[i]?-1:i)}
  if('togiant'in d){const s=made;R=null;dest='';show('mine');return shopRoom().giant(s)}
  if('tomach'in d){dest='';const F=f(),i=F.m.findIndex(m=>!m.s);if(i>=0){put(i,made);R=null;return show('mach')}placing=made;R=null;return show('mach')}
  if(d.up){const i=+d.up,m=f().m[i];return ask((c,w,h)=>machArt(c,w,h,{...m,l:m.l+1},0),UPS[m.l],()=>{const n=collect(f(),m,Date.now());if(n)api.earn(n);m.l++;m.at=Date.now();machines()},{name:`<span class="fUpTo">${gold('+'+jarPay(m))} ➡️ ${gold('+'+(jarPay(m)+1))}</span>`})}
  if(d.swap)return pick(+d.swap);if(d.lot)return lot(+d.lot);
  if(d.photo)return shopRoom().photo(f().v.pics[+d.photo]);
  if(d.mine||d.huge){made=d.huge?huge()[+d.huge]:mine()[+d.mine];old=true;R={u:'white',x:'',d:'',g:[],k:'',house:false};hue=0;ph='done';pop=0;body2=null;show('mix');return playSay()}
  if(d.try||d.secret){R=null;show('mix');const [g,a]=recipe(d.try||d.secret);if(!own('g',g)||a&&!own('a',a)){aisle=own('g',g)?'a':'g';return show('shop')}const t=$(`[data-pick="g:${g}"]`);if(t)hand(t)}
 });
 const beat=setInterval(()=>{if(dead||document.hidden)return;if(room==='mix'){if(!busy&&!['done','dress'].includes(ph)&&crowd()){line();api.saveHere();if(ph==='color'&&!$('.fAsk'))hintColor()}}else if(room==='mach'&&!$('.fAsk')&&!placing){const now=Date.now(),s=f().m.map(m=>stock(f(),m,now)).join();if(s!==tally){tally=s;machines()}else ticks()}else if(room==='mine')mineRoom?.tick();else if(room==='farm')farmRoom?.tick();badge()},1000);
 f().k|=KINDS.reduce((a,k,i)=>a|(api.slimes().some(s=>s.t===k.id)?1<<i:0),0);
 enter(start,false);raf=requestAnimationFrame(frame);
 return{at,close(){dead=true;bigRoom?.close();mineRoom?.close();street?.close();farmRoom?.close();feastRoom?.close();cancelAnimationFrame(raf);clearInterval(beat);timers.forEach(clearTimeout);el.remove()},
  test:{get bad(){return bad},get big(){return bigRoom?.test},get mine(){return mineRoom?.test},get street(){return street?.test},get farm(){return farmRoom?.test},get feast(){return feastRoom?.test},get ph(){return ph},get R(){return R},get made(){return made},get room(){return room},get spun(){return spun},guests,body:()=>body2,feel,stir:stirBy,get geo(){return geo}}}
}
