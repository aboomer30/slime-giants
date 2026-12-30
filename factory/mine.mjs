// «محلي»: اللاعب واقف داخل كشكه، والزباين يجونه. يحط سلايماته بالعلب، يصورها، يبيع، ويوظف ويكبر.
// القواعد والأسعار بـrules.mjs، والرسم بـstall.mjs، والأدوات المشتركة تجي من المصنع.
import {KIOSK,MAXK,JOBS,STALLS,PLACES,shopTick,serve,snap,snapReady,shopRest,shopOpen,firstTubs,lure,hired,giantUp,giantPay,slim,thing,shopRoom,hearts,shelve,servLeft,onShelf,twin,SERV,LURE,EXTRA,HEARTS,BACK,napLeft,midnight,giantFed,STAR,LUX,STEPS,CUTS,partPrice,partsDone,partTime,buildLeft,buildCost,buildStart,buildCut,buildHit,buildDone,hitWait,goalUp,goalAt,goalTake,backs,work,worn,lvl,perks,lureOf,king,growPrice,growTime,growStart,growDone,GROW,MAXL,STALL,PERK,tipOf,photoTip} from './rules.mjs';
import {growFit,growInside,growPlace,growSign,kioskInside,crown,HALF,HIGH,WIDE} from './grow.mjs';
import {dressed,CLOTH} from './skin.mjs';
import {isLux,luxInside,luxFx,siteArt,SHOWN,HAMMER} from './lux.mjs';
import {placeArt,awning,sign,cloth,drapes,stallArt,tubArt,cameraArt,photoArt,shotZ} from './stall.mjs';
import {bowlBack,bowlFront} from './art.mjs';
const TAU=Math.PI*2,INK='#33174e',clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const CAM='<svg class="ic" viewBox="0 0 44 38" aria-hidden="true"><rect x="15" y="3" width="14" height="9" rx="3" fill="#5d4a86" stroke="#33174e" stroke-width="2.500"/><rect x="3" y="9" width="38" height="26" rx="6" fill="#ff6fae" stroke="#33174e" stroke-width="2.500"/><circle cx="22" cy="22" r="9.500" fill="#33174e"/><circle cx="22" cy="22" r="7" fill="#8fe3ff"/><circle cx="19.500" cy="19.500" r="2.200" fill="#fff"/><circle cx="36" cy="14.500" r="2.200" fill="#ffd23f"/></svg>';
export const KIO='<svg class="ic" viewBox="0 0 44 38" aria-hidden="true"><path d="M7 16H37V35H7Z" fill="#fff3e0" stroke="#33174e" stroke-width="2.500" stroke-linejoin="round"/><path d="M6 5H38L42 15Q38.500 20 34.800 15.500 31 20 27.200 15.500 23.500 20 19.800 15.500 16 20 12.400 15.500 7 20 2 15Z" fill="#ff6fae" stroke="#33174e" stroke-width="2.500" stroke-linejoin="round"/><path d="M14 6 12.500 15M23 6V15M32 6 33.500 15" stroke="#fff" stroke-width="3"/><rect x="5" y="24" width="34" height="5" rx="2" fill="#e2965f" stroke="#33174e" stroke-width="2"/></svg>';
const TUBI='<svg class="ic" viewBox="0 0 44 38" aria-hidden="true"><path d="M6 9H38L34 35H10Z" fill="#e8f7ff" stroke="#33174e" stroke-width="2.500" stroke-linejoin="round"/><path d="M9 20Q22 10 35 20L33 33.500H11Z" fill="#7ee07f"/><rect x="3" y="4" width="38" height="7" rx="3.500" fill="#ffd23f" stroke="#33174e" stroke-width="2.500"/><circle cx="34" cy="27" r="9.500" fill="#ff4a8c" stroke="#fff" stroke-width="2.200"/><path d="M34 22V32M29 27H39" stroke="#fff" stroke-width="3.200" stroke-linecap="round"/></svg>';
export const mineCss=`
.fac .ic{height:1em;width:1.2em;display:block}.fac .fNav button:has(.ic){justify-items:center}
.fac .mWrap{flex:1;min-height:0;display:flex;flex-direction:column}.fac .mStage{position:relative;flex:1;min-height:0;overflow:hidden}.fac .mStage canvas{position:absolute;inset:0;width:100%;height:100%;touch-action:none}
.fac .mTub,.fac .mHit{position:absolute;background:none;border-radius:18px;padding:0;min-width:44px;min-height:44px}.fac .mTub.edit{animation:mShake .32s infinite alternate;border:3px dashed #ffd23f}
.fac .mHit b{position:absolute;left:50%;top:-6px;transform:translateX(-50%);direction:ltr;background:#ffd23f;color:#33174e;border:2.5px solid #33174e;border-radius:99px;padding:2px 10px;font-size:18px;font-weight:900;white-space:nowrap;animation:fHop .5s infinite alternate}
.fac .mTill{position:absolute;z-index:5;min-width:64px;height:58px;border-radius:20px;background:#5ef0bf;color:#123;font-size:22px;font-weight:900;display:flex;align-items:center;gap:6px;padding:0 13px;box-shadow:0 5px 0 #1f9f76;direction:ltr;animation:fHop .6s infinite alternate}.fac .mTill svg{height:34px;width:34px}
.fac .mRest{position:absolute;z-index:4;transform:translate(-50%,-100%);left:50%;width:max-content;max-width:calc(100% - 28px);border-radius:22px;background:#1f0a36e6;color:#fff;padding:7px 10px 9px;display:grid;gap:6px;justify-items:center}.fac .mRest p{margin:0;display:flex;align-items:center;gap:8px;font-size:26px;line-height:1.1}.fac .mRest b,.fac .mNap b{direction:ltr;font-variant-numeric:tabular-nums;font-weight:900}.fac .mRest b{color:#ffd23f}.fac .mRest.till p{justify-self:start}.fac .mRest div{display:flex;gap:7px;justify-content:center}.fac .mRest button{min-width:58px;min-height:62px;border-radius:17px;background:#5ef0bf;color:#123;font-weight:900;font-size:14px;line-height:1.15;display:grid;justify-items:center;align-content:center;gap:1px;padding:4px 6px}.fac .mRest i{font-style:normal;font-size:27px;line-height:1}.fac .mRest i svg{width:31px;height:29px;display:block}.fac .mRest u{text-decoration:none;direction:ltr}.fac .mRest .gold{font-size:12px}
.fac .mNap{position:absolute;z-index:3;min-height:44px;border-radius:99px;background:#1f0a36d9;color:#fff;font-size:15px;padding:0 11px;display:flex;align-items:center;gap:5px}
.fac .mNap.slim{flex-direction:column;gap:0;padding:3px 5px 5px;border-radius:18px;font-size:22px;line-height:1.1}.fac .mNap.slim b{font-size:12px}
.fac .mLeft{position:absolute;inset-inline-end:6px;z-index:2;transform:translateY(-100%);border-radius:99px;background:#1f0a36c9;color:#fff;font-weight:900;font-size:14px;line-height:1.2;padding:3px 9px;direction:ltr;pointer-events:none}
.fac .mBar{flex:none;display:flex;gap:7px;padding:9px 10px calc(10px + env(safe-area-inset-bottom));background:#1f0a36;border-radius:22px 22px 0 0;justify-content:center}
.fac .mBar button{position:relative;flex:1 1 0;min-width:0;max-width:130px;height:74px;border-radius:19px;background:#47266f;color:#fff;font-weight:800;font-size:13px;display:grid;justify-items:center;align-content:center;gap:3px;font-size:clamp(11px,3.3vw,15px)}.fac .mBar i{font-style:normal;font-size:33px;line-height:1.05}.fac .mBar .shoot{background:#ffd23f;color:#33174e}.fac .mBar .on{background:#5ef0bf;color:#123}.fac .mBar u{display:none;position:absolute;top:-9px;left:50%;transform:translateX(-50%);direction:ltr;text-decoration:none;white-space:nowrap;background:#ff4a8c;color:#fff;border:2.5px solid #fff;border-radius:99px;padding:0 8px;font-size:14px}.fac .mBar .ready u{display:block}.fac .mBack{width:74px;height:56px;border-radius:18px;background:#ffd23f;display:grid;place-items:center;margin:0 auto 10px;font-size:34px}
.fac .mBuy{position:absolute;left:50%;bottom:14px;transform:translateX(-50%);min-width:210px;height:80px;border-radius:26px;background:#5ef0bf;color:#123;font-weight:900;font-size:27px;display:flex;align-items:center;justify-content:center;gap:12px;box-shadow:0 7px 0 #1f9f76}.fac .mBuy .ic{height:48px;width:56px}
.fac .mSave{position:absolute;left:12%;right:12%;bottom:108px;height:20px;border-radius:99px;background:#1f0a36c0;border:3px solid #fff;overflow:hidden}.fac .mSave::after{content:'';display:block;height:100%;width:calc(var(--p)*100%);background:linear-gradient(90deg,#ffd23f,#5ef0bf);margin-inline-end:auto;border-radius:99px}
.fac .mSheet h3{margin:16px 4px 8px;font-size:19px;color:#ffd23f;display:flex;align-items:center;gap:8px}.fac .mSheet h3:first-of-type{margin-top:12px}.fac .mSheet h3 bdi{background:#1f0a36;border-radius:99px;padding:1px 11px;color:#fff;font-size:16px}.fac .mGrid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px}.fac .mGrid button,.fac .mGrid div{border-radius:18px;background:#1f0a36b0;border:3px solid transparent;color:#fff;font-weight:800;font-size:14px;padding:6px 3px;display:grid;justify-items:center;align-content:space-between;gap:3px;min-height:104px}.fac .mGrid canvas{width:100%;height:58px;display:block}.fac .mKs div,.fac .mGrid .mine{background:#1c6b59c9}.fac .mKs .shut{background:#1f0a3680}.fac .mKs .shut canvas{filter:grayscale(1);opacity:.35}.fac .mKs button{background:#5a7d2f;border-color:#ffd23f}.fac .mGrid .on{border-color:#ffd23f}.fac .mGrid b,.fac .mGrid em{font-style:normal;font-size:15px}.fac .mGrid u{text-decoration:none;direction:ltr}
.fac .mLux{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:9px}.fac .mLux button{border-radius:20px;background:linear-gradient(#4b2a78,#2a1245);border:3px solid #ffffff26;color:#fff;font-weight:900;font-size:16px;padding:6px 4px 8px;display:grid;justify-items:center;gap:3px}.fac .mLux canvas{width:100%;height:118px;display:block}.fac .mLux .can{border-color:#5ef0bf}.fac .mLux .mine{background:#1c6b59c9}.fac .mLux .on{border-color:#ffd23f}.fac .mLux em{font-style:normal;font-size:14px;line-height:1}.fac .mLux u,.fac .mPerk{text-decoration:none;direction:ltr;display:flex;align-items:center;gap:3px}.fac .mLux u{font-size:14px;color:#c9ffe9}.fac .mLux s{text-decoration:none;font-size:13px}.fac .mLux b{display:flex;align-items:center;gap:5px;border-radius:99px;background:#1f0a36;padding:2px 11px}
.fac .mSite{clear:both;display:grid;gap:9px;max-width:640px;margin:auto}.fac .mLot{position:relative;border-radius:22px;overflow:hidden}.fac .mLot canvas{display:block;width:100%;height:min(46dvh,340px,100dvh - 365px);touch-action:manipulation}.fac .mLot b{position:absolute;top:8px;border-radius:99px;background:#1f0a36c9;color:#fff;padding:3px 11px;font-size:16px}.fac .mStars{right:8px}.fac .mPerk{left:8px}
.fac .mPips{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}.fac .mPips span{border-radius:16px;background:#1f0a3680;color:#fff;font-weight:900;font-size:16px;display:flex;align-items:center;justify-content:center;gap:6px;min-height:44px;opacity:.6}.fac .mPips span span{display:flex;gap:4px;opacity:1;background:none;min-height:0;outline:0}.fac .mPips i{font-style:normal;font-size:23px}.fac .mPips .on{opacity:1;outline:3px solid #ffd23f}.fac .mPips .ok{opacity:1;background:#1c6b59c9}
.fac .mLvl{right:8px;background:#ffd23f!important;color:#33174e!important;border:3px solid #33174e;font-size:20px!important;direction:ltr}.fac .mLot button{position:absolute;bottom:8px;min-width:52px;height:52px;border-radius:17px;background:#1f0a36d9;color:#fff;font-size:28px;display:grid;grid-auto-flow:column;place-items:center;gap:4px;padding:0 9px}.fac .mLot .mAllS{left:8px}.fac .mLot .mWear{right:8px;background:#5ef0bf;color:#123;font-weight:900}
@media(min-height:481px){.fac .up .x{position:absolute!important;float:none!important;top:22px!important;left:20px}.fac .up .mLot canvas{height:min(46dvh,340px,86dvh - 278px)}}
.fac .mUps{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:7px}.fac .mUps button{position:relative;border-radius:17px;background:#1f0a3690;border:3px solid transparent;color:#fff;font-weight:900;font-size:15px;min-height:76px;padding:9px 2px 5px;display:grid;justify-items:center;align-content:center;gap:2px}.fac .mUps i{font-style:normal;font-size:28px;line-height:1.05;opacity:.6}.fac .mUps u{text-decoration:none;direction:ltr;white-space:nowrap;opacity:.75;display:flex;align-items:center;gap:2px}.fac .mUps em{position:absolute;top:-7px;right:-3px;min-width:25px;height:25px;border-radius:99px;background:#5f3a96;border:2px solid #33174e;font-style:normal;font-size:14px;line-height:21px}.fac .mUps .ok{background:#1c6b59c9}.fac .mUps .on{border-color:#ffd23f}.fac .mUps :is(.ok,.on) :is(i,u){opacity:1}.fac .mUps .on em{background:#ffd23f;color:#33174e}.fac .mUps .ok em{background:none;border:0;font-size:18px}
.fac .mActs .need{background:#1f0a36;color:#fff}.fac .mActs .need :is(.gold,.gemp){font-size:15px}
.fac .mAll{display:flex;flex-wrap:wrap;gap:6px;justify-content:center;direction:ltr}.fac .mAll button{border-radius:99px;background:#1c6b59c9;color:#fff;font-weight:900;font-size:15px;min-height:44px;padding:0 11px;display:flex;align-items:center;gap:4px}
.fac .mMine button:only-child{grid-column:1/-1}.fac .mMine button:only-child canvas{height:150px}.fac .mMine em{letter-spacing:2px;font-size:15px;color:#5ef0bf}.fac .mMine em s{color:#ffffff40}
.fac .mClock{margin:0;display:flex;justify-content:center;align-items:center;gap:10px;font-size:32px;line-height:1.1}.fac .mClock b{direction:ltr;font-variant-numeric:tabular-nums;color:#ffd23f}.fac .mLoad{height:18px;border-radius:99px;background:#1f0a36;border:3px solid #fff;overflow:hidden}.fac .mLoad i{display:block;height:100%;width:calc(var(--p)*100%);background:linear-gradient(90deg,#ffd23f,#5ef0bf);border-radius:99px}
.fac .mActs{display:flex;gap:8px;justify-content:center}.fac .mActs button{flex:1 1 0;min-width:0;max-width:150px;min-height:72px;border-radius:20px;background:#5ef0bf;color:#123;font-weight:900;font-size:15px;display:grid;justify-items:center;align-content:center;gap:2px}.fac .mActs i{font-style:normal;font-size:31px;line-height:1}.fac .mActs i svg{width:38px;height:33px;display:block}.fac .mActs u{text-decoration:none;direction:ltr;white-space:nowrap}.fac .mActs .rest{background:#5f3a96;color:#fff}.fac .mActs .fast{background:#ffd23f}.fac .mActs .fill{background:linear-gradient(135deg,#ff5f9e,#ff8a5c);color:#fff}.fac .mActs .go{max-width:330px;font-size:26px;display:flex;align-items:center;justify-content:center;gap:12px}.fac .mActs .go svg{height:36px;width:42px}.fac .mZap{font-style:normal;font-size:70px;line-height:1.2;display:block}
.fac .mGift{position:absolute;z-index:3;right:6px;width:52px;height:52px;transform:translateY(-100%);border-radius:50%;padding:0;display:grid;place-items:center;background:conic-gradient(#ffd23f calc(var(--p)*1turn),#1f0a36c9 0)}.fac .mGift i{font-style:normal;font-size:24px;width:40px;height:40px;border-radius:50%;background:#33174e;display:grid;place-items:center}.fac .mGift.up{animation:mHopY .5s infinite alternate}.fac .mGift.up i{background:#ff4a8c}@keyframes mHopY{to{transform:translateY(-118%) scale(1.12)}}
.fac .mBar .mB{direction:ltr;font-variant-numeric:tabular-nums;color:#ffd23f}.fac .mBar u svg{height:19px;width:22px}
.fac .mSheet{position:absolute;inset:0;z-index:11;background:#12061fc9;display:flex;align-items:flex-end}.fac .mSheet>div{width:100%;max-height:86%;overflow-y:auto;background:#33174e;border-radius:28px 28px 0 0;padding:14px 12px calc(20px + env(safe-area-inset-bottom));position:relative}.fac .mSheet .x{position:sticky;top:0;float:left;width:52px;height:52px;border-radius:50%;background:#ff6b87;z-index:2;display:grid;place-items:center;color:#33174e}.fac .mSheet .x svg{width:28px}
.fac .mJobs{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:9px;max-width:760px;margin:10px auto;clear:both}.fac .mJobs button{border-radius:22px;background:#1f0a36b0;border:3px solid transparent;color:#fff;font-weight:800;font-size:16px;padding:8px 4px;display:grid;justify-items:center;gap:4px}.fac .mJobs canvas{width:100%;height:clamp(110px,18dvh,190px)}.fac .mJobs b{border-radius:99px;padding:2px 11px;background:#33174e;color:#ffd23f}.fac .mJobs .mine{background:#1c6b59c9}.fac .mJobs .mine b{background:#5ef0bf;color:#123}
.fac .mShelf{display:grid;grid-template-columns:repeat(auto-fill,minmax(92px,1fr));gap:9px;clear:both;max-width:900px;margin:10px auto}.fac .mShelf button{position:relative;border-radius:18px;background:#ffffff1c;min-height:92px;padding:4px}.fac .mShelf canvas{width:100%;height:78px;display:block}.fac .mShelf .new{background:#ffd23f;color:#33174e;font-weight:900;font-size:17px;display:grid;place-items:center;align-content:center;gap:2px}.fac .mShelf .new i{font-style:normal;font-size:44px;line-height:1.1}.fac .mShelf.none{grid-template-columns:minmax(0,300px);justify-content:center}.fac .mShelf.none .new{min-height:128px;font-size:22px}.fac .mShelf.none .new i{font-size:62px;display:flex;align-items:center;gap:12px;direction:rtl}.fac .mShelf .on{outline:4px solid #5ef0bf;outline-offset:-4px}.fac .mShelf .on::after{content:'✓';position:absolute;top:5px;inset-inline-start:5px;width:26px;height:26px;border-radius:50%;background:#5ef0bf;color:#123;font-weight:900;font-size:17px;line-height:26px}.fac .mShelf b{display:inline-block;border-radius:99px;padding:2px 10px;background:#33174e;color:#ffd23f}
.fac .mStrip{display:flex;gap:8px;overflow-x:auto;scrollbar-width:none;padding:3px 10px}.fac .mStrip button{position:relative;flex:0 0 74px;height:66px;border-radius:16px;overflow:hidden;background:#47266f;border:4px solid transparent;padding:0}.fac .mStrip canvas{width:100%;height:100%;display:block}.fac .mStrip [aria-pressed=true]{border-color:#5ef0bf}.fac .mStrip .lock canvas{opacity:.55}.fac .mStrip b{position:absolute;inset:auto 0 0;background:#33174ed9;color:#ffd23f;font-size:14px;font-weight:900;padding:1px;display:flex;justify-content:center}
.fac .mStudio{background:#1f0a36;border-radius:24px 24px 0 0;padding:9px 0 calc(10px + env(safe-area-inset-bottom));display:grid;gap:7px;flex:none}.fac .mShut{justify-self:center;width:86px;height:86px;border-radius:50%;background:#fff;border:7px solid #ff6fae;font-size:46px;display:grid;place-items:center;box-shadow:0 5px 0 #b02a78}.fac .mShut:active{transform:translateY(4px)}
.fac .mFlash{position:absolute;inset:0;background:#fff;z-index:13;pointer-events:none;animation:mFlash .5s forwards}.fac .mPic{position:absolute;inset:0;z-index:12;background:#12061fd9;display:grid;place-items:center;align-content:center;gap:12px}.fac .mPic canvas{width:min(78vw,52dvh);height:min(90vw,60dvh);animation:mDrop .6s cubic-bezier(.3,1.5,.5,1)}.fac .mPic button{width:112px;height:80px;border-radius:26px;background:#5ef0bf;color:#123;display:grid;place-items:center}.fac .mPic svg{width:46px}
@keyframes mFlash{to{opacity:0}}@keyframes mDrop{from{transform:translateY(-70%) rotate(-14deg);opacity:0}}@keyframes mShake{from{transform:rotate(-2deg)}to{transform:rotate(2deg)}}
@media(min-width:700px){.fac .mUps button{min-height:104px;font-size:20px}.fac .mUps i{font-size:38px}.fac .mAll button{font-size:19px}.fac .mMine button:only-child{grid-column:auto}.fac .mLux{grid-template-columns:repeat(4,minmax(0,1fr))}.fac .mLux button{font-size:19px}.fac .mLux canvas{height:150px}.fac .mGift{width:66px;height:66px}.fac .mGift i{width:52px;height:52px;font-size:32px}.fac .mActs button{min-height:92px;font-size:19px}.fac .mActs i{font-size:40px}.fac .mGrid button,.fac .mGrid div{min-height:150px;font-size:18px}.fac .mGrid canvas{height:92px}.fac .mGrid b,.fac .mGrid em{font-size:19px}.fac .mRest p{font-size:38px}.fac .mRest button{min-width:88px;min-height:88px;font-size:19px}.fac .mRest i{font-size:40px}.fac .mRest i svg{width:46px;height:42px}.fac .mRest .gold{font-size:16px}.fac .mNap{font-size:20px;min-height:52px}.fac .mBar button{height:96px;font-size:18px;max-width:170px}.fac .mBar i{font-size:44px}.fac .mShelf{grid-template-columns:repeat(auto-fill,minmax(132px,1fr))}.fac .mShelf canvas{height:110px}.fac .mStrip button{flex-basis:112px;height:92px}.fac .mStrip{justify-content:safe center}.fac .mShut{width:112px;height:112px;font-size:60px}.fac .mTill{height:72px;font-size:27px}.fac .mJobs button{font-size:20px}}
@media(min-aspect-ratio:1/1){.fac .mWrap{flex-direction:row}.fac .mBar{flex-direction:column;border-radius:0 24px 24px 0;width:112px;padding:8px}.fac .mBar button{width:100%;max-width:none;flex:1 1 0;height:auto;max-height:110px}.fac .mStudio{width:min(38%,380px);border-radius:0 24px 24px 0;align-content:center;grid-template-columns:minmax(0,1fr)}.fac .mStrip{flex-wrap:wrap;overflow-y:auto;max-height:34dvh}}
@media(max-height:480px){.fac .mMine button:only-child canvas{height:84px}.fac .mUps button{min-height:58px;font-size:13px}.fac .mUps i{font-size:21px}.fac .mAll button{font-size:13px;min-height:34px;padding:0 8px}.fac .mSite{grid-template-columns:1.05fr 1fr;max-width:none;align-items:center;gap:7px 12px}.fac .mLot{grid-row:1/9}.fac .mLot canvas{height:min(68dvh,300px)}.fac .mLux canvas{height:104px}.fac .mActs button{min-height:62px}.fac .mGift{width:46px;height:46px}.fac .mGift i{width:35px;height:35px;font-size:20px}.fac .mBar{width:84px;gap:5px;padding:5px}.fac .mBar button{font-size:11px;border-radius:14px;gap:0}.fac .mBar i{font-size:24px}.fac .mShut{width:66px;height:66px;font-size:34px}.fac .mStrip button{flex-basis:62px;height:50px}.fac .mBuy{height:62px;font-size:22px}.fac .mSave{bottom:86px}.fac .mJobs canvas{height:104px}}`;
// شكل كل موظف ثابت، وكل واحد بيده شي يدل على شغله.
const CREW={sell:{look:{b:'round',sk:2,ey:'happy',hd:'',hc:0,mo:'smile',hn:'skin',out:'hoodie',hat:'cap',acc:''},col:'#3fb984'},shot:{look:{b:'round',sk:1,ey:'happy',hd:'',hc:3,mo:'smile',hn:'skin',out:'pajama',hat:'beanie',acc:''},col:'#4aa8ff'},mix:{look:{b:'round',sk:3,ey:'happy',hd:'',hc:1,mo:'smile',hn:'skin',out:'chef',hat:'chef',acc:''},col:'#fff'}};

export function openMine(K){
 const {el,body,api,f,own}=K,$=q=>el.querySelector(q),font=()=>getComputedStyle(el).fontFamily,F=()=>f(),v=()=>f().v,style=()=>v().st||'mint',place=()=>v().pl||'park';
 let raf=0,cv=null,c,w,h,last=0,tm=0,dead=false,G=null,back=null,mid=null,front=null,sprites=new Map,folk=new Map,fx=[],hold=null,view='',flash=0,sellIn=0,busy=0,told=0,pic=null,drag=-1,inn=false;
 const layer=(W,H,paint)=>{const d=Math.min(2,devicePixelRatio||1),x=document.createElement('canvas');x.width=Math.round(W*d);x.height=Math.round(H*d);const k=x.getContext('2d');k.setTransform(d,0,0,d,0,0);paint(k);return x};
 const crew=(c,id,x,y,z,t=0)=>{const q=CREW[id];api.person(c,x,y,z,q.look,q.col,t)};
 const now=()=>Date.now(),clock=t=>{const s=Math.max(0,Math.ceil(t/1e3)),p=x=>String(x).padStart(2,'0');return`${Math.floor(s/3600)}:${p(Math.floor(s/60)%60)}:${p(s%60)}`};
const short=t=>clock(t).replace(/^0:/,'');
 // نايمين: يرجعون بعد شوي، أو باجر.
 const rests=()=>v().k>0&&!v().q.length&&!shopRest(F()),napSay=()=>napLeft(F(),now())<midnight(now())?'v-nap':'v-tom';
 const clocks=()=>{const a=$('.mRest b'),b=$('.mNap b');if(a)a.textContent=clock(napLeft(F(),now()));if(b)b.textContent=clock(midnight(now()));const k=$('.mB');if(k)k.textContent=short(buildLeft(F(),now()))};

 /* مقاسات المنظر. من برّا: المحل كامل من السطح لين الأرض، والأكشاك الزيادة جنبه كاملة، والطاولة قدامه. ومن داخل: بزر الباب. */
 function geo(){return inn?inside():outside()}
 function outside(){
  const wide=w>h*1.15,l=lvl(F(),worn(F())),n=v().k-1,CT=h*(wide?.68:.72),cw=h-CT,tw=Math.min(w*(wide?.135:.212),cw*.98),Z=Math.min(h*(wide?.24:.22),w*.34),gy=CT-h*(wide?.045:.06),fit=(W,H)=>growFit(W,H,l);
  // عرض المبنى بروحه بدون اللمبات والشجر: منه نعرف وين يوقف الكشك اللي جنبه.
  const half=WIDE[l],W=Math.min(fit(w*(wide?.56:.98),gy-6),l<2?w*.52:l<3?w*.46:w,n&&!wide?w*.326/half:w),side=w/2-HALF[l]*W,room=wide?Math.min(h*.2,side*.44,W*half*.62):w*.08,row=wide&&side>room*4.5,e=room/half,X=wide?[.5+(HALF[l]*W+side/2)/w,.5-(HALF[l]*W+(row?side*.27:side/2))/w,.5-(HALF[l]*W+(row?side*.76:side/2))/w]:[.913,.087,.087];
  return{wide,CT,tw,Z,HZ:h*(wide?.4:.44),top:0,aw:0,shop:{x:w/2,y:gy,W},big:{x:w*(wide?.86:.83),y:gy-h*(wide?.02:.05),z:h*(wide?.5:.36)},tubs:tubsAt(CT,cw,tw),
   seats:[[.5,.035,1],[.2,.012,.88],[.8,.012,.88],[.35,-.012,.72],[.65,-.012,.72],[.07,-.02,.68],[.93,-.02,.68],[.42,-.035,.6],[.58,-.035,.6]].map(([x,y,s])=>({x:w/2+(x-.5)*Math.min(w,h*1.5),y:CT+h*y,z:Z*s})),
   stalls:[[0,0],[1,0],[2,row?0:-.17]].map(([i,y])=>({x:w*X[i],y:gy+h*(.012+y),W:e}))}
 }
 const tubsAt=(CT,cw,tw)=>[0,1,2,3].map(i=>({x:w/2+(i-1.5)*tw*1.12,y:CT+cw*.5+tw*.36}));
 function inside(){
  const l=lvl(F(),worn(F())),wide=w>h*1.15,CT=h*(wide?.68:.72),sg=Math.min(h*.115,w*(wide?.09:.155)),aw=h*(wide?.17:.13),cw=h-CT,tw=Math.min(w*(wide?.135:.212),cw*.98),Z=Math.min(h*.31,w*.5);
  return{big:{x:w*(wide?.78:.72),y:CT-h*(wide?.1:.25),z:h*(wide?.44:.35)},wide,CT,sg,aw,tw,Z,HZ:h*.44,top:sg*.62,tubs:tubsAt(CT,cw,tw),
   seats:[[.5,.035,1],[.27,-.005,.8],[.73,-.005,.8],[.41,-.055,.63],[.61,-.06,.62],[.2,-.085,.54],[.8,-.085,.54],[.51,-.1,.5],[.33,-.11,.47]].map(([x,y,s])=>({x:w/2+(x-.5)*Math.min(w,h*1.5),y:CT+h*y,z:Z*s})),
   stalls:(l<3?[[.2,1.2,1],[.8,1.2,1],[.36,1.07,.62]]:[[.7,1.24,.9],[.3,1.24,.9],[.5,1.06,.5]]).map(([x,y,s])=>({x:w*x,y:h*.44*y,W:Math.min(w*.25,h*.24)*s/(WIDE[l]*1.7)}))}
 }
 function layers(){
  G=geo();if(!inn)return facade();const {CT,sg,aw,HZ,top}=G,s=Math.max(2,Math.min(w,h)*.006),id=style(),l=lvl(F(),worn(F())),lux=isLux(id),[ca,cb]=cloth(id),cl=lux?CLOTH[id][l-1]:ca;
  back=layer(w,h,k=>{placeArt(k,w,h,place(),HZ);growPlace(k,{w,h,HZ,CT},l,cl);G.stalls.slice(0,v().k-1).forEach((q,i)=>stallArt(k,q.x,q.y,l<2?q.W:Math.min(q.W*.92,q.W*1.7/HIGH[l]),id,font(),(c,x,y,z)=>K.kidOf(c,x,y+z*.3,z,i+7),l,true))});
  table(false)
 }
 function table(only){
  const {CT,sg,aw,top}=G,s=Math.max(2,Math.min(w,h)*.006),id=style(),l=lvl(F(),worn(F())),lux=isLux(id),[ca,cb]=cloth(id),cl=lux?CLOTH[id][l-1]:ca;
  front=layer(w,h,k=>dressed(id,l,()=>{
   // من برّا: الطاولة بس، بدون عمدان ولا سقف.
   if(only){k.beginPath();k.rect(0,CT-s,w,h);k.clip()}
   const wood={galaxy:['#5a3a9a','#472c80'],gold:['#f0b92e','#c98f10'],ice:['#b9e4fa','#8fc4e8'],tent:['#c08048','#96602f']}[id]||['#e2965f','#c97b4a'],pw=Math.max(10,w*.035);
   if(lux)luxInside(k,{w,h,CT,top,aw,s},id,(k,x,y,W,H)=>awning(k,x,y,W,H,id,Math.max(9,Math.round(w/46)),s));
   else{if(l>1)kioskInside(k,{w,h,CT,top,s},l,ca,cb);else{for(const x of [pw*.5,w-pw*1.5]){k.fillStyle=wood[1];k.strokeStyle=INK;k.lineWidth=s;k.beginPath();k.rect(x,top,pw,CT-top+4);k.fill();k.stroke()}
   k.fillStyle=wood[0];k.fillRect(0,CT,w,h-CT);k.fillStyle='#ffffff38';k.fillRect(0,CT,w,(h-CT)*.07);k.fillStyle=wood[1];k.fillRect(0,CT+(h-CT)*.86,w,h);k.strokeStyle=INK;k.lineWidth=s;k.beginPath();k.moveTo(0,CT);k.lineTo(w,CT);k.moveTo(0,CT+(h-CT)*.86);k.lineTo(w,CT+(h-CT)*.86);k.stroke();
   k.strokeStyle='#00000014';k.lineWidth=2;for(let i=0;i<6;i++){k.beginPath();k.moveTo(w*(.03+i*.17),CT+(h-CT)*(.2+i%3*.2));k.lineTo(w*(.16+i*.17),CT+(h-CT)*(.2+i%3*.2));k.stroke()}}
   if(!only){awning(k,-w*.03,top,w*1.06,aw,id,Math.max(9,Math.round(w/46)),s);if(id==='tent')drapes(k,pw*1.4,top+aw*.74,w-pw*2.8,(CT-top)*.42,s)}}
   growInside(k,{w,h,CT,top,aw,s,tubs:G.tubs,tw:G.tw},l,cl);
   // آخر صورة صورها معلقة على العمود.
   const p=v().pics[0];if(p&&!only){const z=Math.min(w*.17,h*.15);photoArt(k,G.wide?w*.1:z*.68,top+aw+z*.74,z,p,(c,s,x,y,Z)=>api.paint(c,s,x,y,Z,0),-.07)}
  }))
 }
 // المحل من برّا: هو قدامه كامل، والطفل واقف بشباكه، والأكشاك الزيادة بنفس مستواه.
 function facade(){
  const {CT,HZ,shop,stalls}=G,id=style(),l=lvl(F(),worn(F()));cv.dataset.shop=JSON.stringify([l,shop.x,shop.y,shop.W,...stalls.slice(0,v().k-1).map(q=>[q.x,q.y,q.W])]);const cl=isLux(id)?CLOTH[id][l-1]:cloth(id)[0];
  back=layer(w,h,k=>{placeArt(k,w,h,place(),HZ);growPlace(k,{w,h,HZ,CT},l,cl,true)});
  mid=layer(w,h,k=>{stallArt(k,shop.x,shop.y,shop.W,id,font(),(c,x,y,z)=>api.me(c,x,y+z*.12,z,0),l);
   stalls.slice(0,v().k-1).reverse().forEach((q,i)=>stallArt(k,q.x,q.y,q.W,id,font(),(c,x,y,z)=>K.kidOf(c,x,y+z*.3,z,i+7),l,true))});
  table(true)
 }
 // الشخصيات تنرسم مرة وتنحفظ صورة: المكان يزدحم والجهاز يبقى خفيف.
 function sprite(key,z,paint){let s=sprites.get(key);if(!s||s.z<z*.75){s={z,cv:layer(z*1.7,z*1.8,k=>paint(k,z*.85,z*1.62,z))};sprites.set(key,s);if(sprites.size>40)sprites.delete(sprites.keys().next().value)}return s}
 const stamp=(s,x,y,z,sx=1,sy=1)=>{const W=z*1.7,H=z*1.8;c.drawImage(s.cv,x-W/2*sx,y-H*.9*sy,W*sx,H*sy)};
 function bubble(x,y,r,paint){c.fillStyle='#fff';c.strokeStyle=INK;c.lineWidth=2.5;c.beginPath();c.ellipse(x,y,r*1.12,r,0,0,TAU);c.fill();c.stroke();c.beginPath();c.moveTo(x-r*.35,y+r*.86);c.lineTo(x-r*.75,y+r*1.42);c.lineTo(x+r*.1,y+r*.96);c.fill();c.beginPath();c.moveTo(x-r*.37,y+r*.93);c.lineTo(x-r*.75,y+r*1.42);c.lineTo(x+r*.08,y+r*1);c.stroke();paint()}
 const bub=z=>inn?Math.min(z*.24,w*.095):Math.min(Math.max(z*.27,h*.05),w*.085);
 const draw=(s,x,y,Z,t=0)=>api.paint(c,s,x,y,Z,t);

 function frame(ms){
  if(dead||!cv||!body.contains(cv)){raf=0;return}raf=requestAnimationFrame(frame);if(document.hidden){last=ms;return}
  if(ms-last<24)return;const dt=Math.min(.06,(ms-(last||ms))/1000);last=ms;tm+=dt;
  if(cv.clientWidth!==w||cv.clientHeight!==h){[c,w,h]=K.fit(cv);sprites.clear();if(view==='shop'){layers();spots()}}
  if(view==='shop')scene(dt);else if(view==='studio')studioArt();else if(view==='lot')lotArt()
 }
 function scene(dt){
  const {CT,seats}=G,q=v().q;c.clearRect(0,0,w,h);c.drawImage(back,0,0,w,h);
  if(giantUp(F())){const {x,y,z}=G.big,s=sprite('giant',z,(k,X,Y,Z)=>api.giant(k,X,Y,Z));stamp(s,x,y,z,1,1+.012*Math.sin(tm*2))}
  else if(giantFed(F())){const {x,y,z}=G.big;stamp(sprite('gnap',z,(k,X,Y,Z)=>api.giant(k,X,Y,Z,'sleep')),x,y,z,1,1+.02*Math.sin(tm*1.1))}
  if(!inn&&mid)c.drawImage(mid,0,0,w,h);
  if(hired(F(),'shot')){const z=G.Z*.66,x=w*(G.wide?.2:.11),y=CT-h*(G.wide?.03:.115);stamp(sprite('shot',z,(k,X,Y,Z)=>crew(k,'shot',X,Y,Z)),x,y,z);cameraArt(c,x+z*.4,y-z*(G.wide?.48:.58),z*.3,G.wide?z*.3:0);if(tm%7<.12){c.fillStyle='#ffffffb0';c.beginPath();c.arc(x+z*.5,y-z*.55,z*.6,0,TAU);c.fill()}}
  // كل زبون يمشي لمكانه، والقريب ينرسم فوق البعيد.
  const live=new Set(q.map(x=>x.i));for(const [i,p] of folk)if(!live.has(i)&&!p.out)folk.delete(i);
  q.forEach((x,j)=>{const t=seats[Math.min(j,seats.length-1)];let p=folk.get(x.i);if(!p){p={x:Math.random()<.5?-G.Z:w+G.Z,y:t.y,z:t.z,q:x};folk.set(x.i,p)}p.j=j;const k=Math.min(1,dt*4.5),mv=Math.abs(t.x-p.x)>4;p.x+=clamp((t.x-p.x)*k,-w*dt*1.1,w*dt*1.1);p.y+=(t.y-p.y)*k;p.z+=(t.z-p.z)*k;p.hop=mv?Math.abs(Math.sin(tm*11+j))*p.z*.07:Math.abs(Math.sin(tm*2.2+j*1.3))*p.z*.012});
  for(const [i,p] of folk)if(p.out){p.out+=dt;p.hop=Math.abs(Math.sin(p.out*9))*p.z*.16;if(p.out>.7)p.x+=(p.dir*w*.9)*dt;if(p.out>2){folk.delete(i)}}
  const all=[...folk.values()].sort((a,b)=>a.y-b.y);
  for(const p of all){stamp(sprite(p.q.i,p.z,(k,X,Y,Z)=>K.kidOf(k,X,Y,Z,p.q.i)),p.x,p.y-p.hop,p.z);if(p.out&&p.s)draw(p.s,p.x,p.y-p.hop-p.z*.36,p.z*.2)}
  // الزبون الملكي: تاج على راسه، وإذا هو قدام التاج فوق طلبه. ويدفع ٣ أضعاف.
  const tiara=(x,y,z)=>{c.save();c.translate(x,y);c.scale(z,z);crown(c,0,0,.15);c.restore()};for(const p of all)if(!p.out&&p.j>2&&king(F(),p.q))tiara(p.x,p.y-p.hop-p.z*.9,p.z);
  c.drawImage(front,0,0,w,h);const lv=lvl(F(),worn(F()));if(inn){dressed(style(),lv,()=>sign(c,w/2,G.sg*.56+2,Math.min(w*.62,G.sg*4.6),G.sg,font(),style(),2.5,tm));growSign(c,w/2,G.sg*.56+2,Math.min(w*.62,G.sg*4.6),G.sg,lv,tm);if(isLux(style()))luxFx(c,{w,h,CT,top:G.top,aw:G.aw},style(),tm)}
  if(hired(F(),'sell')){const z=G.Z*.72,x=w*(G.wide?.09:.1),y=CT+h*.05;stamp(sprite('sell',z,(k,X,Y,Z)=>crew(k,'sell',X,Y,Z)),x,y,z,1,1+.02*Math.sin(tm*4))}
  if(hired(F(),'mix')){const z=G.Z*.72,x=w*(G.wide?.91:.89),y=CT+h*.05,b=z*.17;stamp(sprite('mix',z,(k,X,Y,Z)=>crew(k,'mix',X,Y,Z)),x,y,z);const X=x-z*.06,Y=y-z*.12;bowlBack(c,X,Y,b,'pink');c.fillStyle='#7ee07f';c.beginPath();c.ellipse(X,Y+b*.06,b*.95,b*.26,0,0,TAU);c.fill();const a=Math.sin(tm*5)*b*.5;c.strokeStyle=INK;c.lineCap='round';c.lineWidth=b*.26;c.beginPath();c.moveTo(X+a,Y);c.lineTo(X+a*.4+b*.3,Y-b*1.3);c.stroke();c.strokeStyle='#ffb35c';c.lineWidth=b*.15;c.stroke();bowlFront(c,X,Y,b,'pink')}
  // العلب على الطاولة: سلايماته.
  G.tubs.forEach((t,i)=>{const s=v().t[i],k=busyTub===i?1+.1*Math.sin(tm*30):1,p=s?s.p??SERV:0,z=s?.52+.48*p/SERV:1;tubArt(c,t.x,t.y,G.tw*k,s?(c,x,y,W)=>api.paint(c,s,x,y-W*.26*z,W*(s.m?.36:.47)*z,tm+i):null,q.slice(0,3).some(x=>x.s===i));
   // كم زبون باقي بالعلبة: نقطة لكل واحد.
   if(s)for(let j=0;j<SERV;j++){c.beginPath();c.arc(t.x+(j-2)*G.tw*.17,t.y+G.tw*.12,G.tw*.062,0,TAU);c.fillStyle=j<p?'#5ef0bf':'#0004';c.fill();c.strokeStyle=INK;c.lineWidth=Math.max(1.2,G.tw*.018);c.stroke()}});
  // سلايم بيده يدور له علبة.
  if(hold){const r=Math.min(h*.13,w*.2),y=CT-r*1.5+Math.sin(tm*4)*5;c.fillStyle='#ffffffe0';c.strokeStyle='#ffd23f';c.lineWidth=5;c.beginPath();c.arc(w/2,y,r,0,TAU);c.fill();c.stroke();draw(hold,w/2,y+r*.2,r*.62,tm)}
  // اللي يبيه الزبون: نفس السلايم فوق راسه.
  for(const p of all)if(!p.out&&p.j<3){const s=v().t[p.q.s];const r=bub(p.z),x=clamp(p.x+r*.75,r*1.2,w-r*1.2),y=p.y-p.z*.93-r*1.25;bubble(x,y,r,()=>{if(s)return draw(s,x,y+r*.24,r*.66);c.font=`${r}px sans-serif`;c.textAlign='center';c.textBaseline='middle';c.fillText('🥣',x,y+r*.06)});if(king(F(),p.q))tiara(x,y-r*.86,r*3.6+r*.2*Math.sin(tm*5))}
  if(giantUp(F())){const r=h*.042,x=inn?Math.min(G.big.x+G.big.z*.36,w-r*2.6):w-r*1.35,y=Math.max(inn?G.top+G.aw+r*1.2:low()+r*1.15,G.big.y-G.big.z*.9);bubble(x,y,r,()=>{c.font=`900 ${r}px sans-serif`;c.textAlign='center';c.textBaseline='middle';c.save();c.translate(x-r*.62,y-r*.5);c.scale(r/32,r/32);c.drawImage(TUBPIC(),0,0,44*.95,34*.95);c.restore()})}
  for(const p of fx){p.t+=dt;if(p.k==='fly'){const k=Math.min(1,p.t/.34),x=p.x+(p.tx-p.x)*k,y=p.y+(p.ty-p.y)*k-Math.sin(k*Math.PI)*h*.09;tubArt(c,x,y,G.tw*(1-.45*k),(c,X,Y,W)=>api.paint(c,p.s,X,Y-W*.26,W*.44,0));continue}p.vy+=h*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;c.globalAlpha=clamp(1.2-p.t,0,1);api.shape(c,p.k,p.x,p.y,p.r,p.c);c.globalAlpha=1}
  fx=fx.filter(p=>p.t<(p.k==='fly'?.34:1.2));
  // البايع يبيع بروحه وهو واقف.
  if(hired(F(),'sell')&&!busy&&!hold&&q.length&&!$('.fAsk,.mSheet')&&(sellIn+=dt)>6){sellIn=0;const j=q.slice(0,3).findIndex(x=>v().t[x.s]);if(j>=0)give(q[j].s,true,j)}
 }
 let busyTub=-1,tubPic=null;const TUBPIC=()=>{if(!tubPic){tubPic=new Image;tubPic.src='data:image/svg+xml,'+encodeURIComponent(K.TUB.replace('<svg','<svg xmlns="http://www.w3.org/2000/svg" width="88" height="68"'))}return tubPic};

 /* قبل ما يشتري: أرض فاضية وصورة الكشك اللي بيصير له. */
 function lotArt(){
  const H=h*.46;if(!back||back.k!=='lot'+w+h){back=layer(w,h,k=>{placeArt(k,w,h,'park',H)});back.k='lot'+w+h}c.drawImage(back,0,0,w,h);const W=Math.min(w*.66,h*.5),y=h*(w>h||h<420?.63:.72);c.save();c.globalAlpha=.55+.18*Math.sin(tm*2.4);stallArt(c,w*.54,y,W,'mint',font());c.restore();c.strokeStyle='#ffd23f';c.lineWidth=4;c.setLineDash([12,9]);c.lineDashOffset=-tm*22;c.beginPath();c.roundRect?.(w*.54-W*.6,y-W*1.08,W*1.2,W*1.14,22);c.stroke();c.setLineDash([]);
  api.me(c,Math.max(W*.24,w*.54-W*.74),y+h*.03,W*.52,tm)
 }

 /* الشاشات */
 const BAR=()=>[['shoot',CAM,'صوّر'],['shelf',TUBI,'ضيف'],['jobs','👷','موظفين'],['kiosk',...KBTN()],['mach','⚙️','المكاين']];
 // وقت البنا: زر الكشك يصير ورشة وعليها الوقت. وإذا ذهبه يكفي جزء من محل فخم، تطلع عليه مطرقة.
 const KBTN=()=>work(F())?['🏗️','<b class="mB"></b>']:[KIO,'كبّر'],rich=(id,cost)=>(thing('c',id)?.gp?api.gems():api.coins())>=cost,
  // محلاته: الكشك أول، وبعده الفخمة اللي كملها. وأي واحد يكفيه ذهبه يكبر.
  shops=()=>[STALL,...LUX.map(x=>x.id)].filter(id=>lvl(F(),id)),canGrow=id=>{const l=lvl(F(),id);return l>0&&l<MAXL&&rich(id,growPrice(id,l))},able=x=>{const n=partsDone(F(),x.id);return n<STEPS&&(x.gp?api.gems():api.coins())>=partPrice(x.id,n)};
 function kbtn(){const b=$('.mBar [data-mroom=kiosk]');if(!b)return;const [i,n]=KBTN();b.innerHTML=`<i>${i}</i>${n}<u>${HAMMER}</u>`;b.classList.toggle('ready',!work(F())&&(shops().some(canGrow)||LUX.some(able)));clocks()}
 const DOOR=()=>`<button class="mStreet mDoor" data-door aria-label="${inn?'اطلع وشوف محلك':'ادخل محلك'}">${inn?KIO:'🚪'}</button>`;
 // آخر الأزرار الدايرية من فوق، عشان ما يركب شي على شي.
 const low=()=>innerHeight<=480?54:innerWidth>=700?150:118;
 const STREET=()=>`<button class="mStreet" data-street aria-label="محلات ربعي">👫${api.loves()?`<u>❤️${api.loves()}</u>`:''}</button><button class="mStreet mCar" data-car aria-label="سيارة التوصيل">🚗</button>`;
 function open(quiet){
  stop();const V=v();let love=0;for(const t of V.t)if(t){const s=api.slimes().find(s=>!s.big&&twin(s,t));if(s&&s.lf===undefined)s.lf=0}if(shopOpen(F())){const L=api.loves();if(L<V.hs)V.hs=L;else if(L>V.hs)love=hearts(F(),L)[0]}view=V.k?'shop':'lot';hold=null;busyTub=-1;folk.clear();fx=[];
  if(view==='lot'){
   body.innerHTML=`<div class="mWrap"><div class="mStage"><canvas aria-label="مكان محلك"></canvas><button class="fRound fSay" data-say aria-label="اسمع الشرح">🔊</button>${STREET()}${api.coins()<KIOSK?`<div class="mSave" style="--p:${Math.min(1,api.coins()/KIOSK)}"></div>`:''}<button class="mBuy" data-kiosk aria-label="افتح كشك">${KIO}${K.gold(KIOSK)}</button></div><div class="mBar"><button data-mroom="mach"><i>⚙️</i>المكاين</button></div></div>`;api.say('v-open')
  }else{
   tick(true);body.innerHTML=`<div class="mWrap"><div class="mStage"><canvas aria-label="محلي"></canvas><button class="fRound fSay" data-say aria-label="اسمع الشرح">🔊</button>${DOOR()}${STREET()}<div class="mSpots"></div></div><div class="mBar">${BAR().map(([k,i,n])=>`<button data-mroom="${k}" class="${k==='shoot'?'shoot':''}"><i>${i}</i>${n}${k==='shoot'?`<u>+${lureOf(F())} 🏃</u>`:''}</button>`).join('')}</div></div>`;
   if(love){quiet=true;api.saveHere();K.later(500,()=>{if(!cv)return;K.float('❤️ +'+love,w/2,h*.36,cv);api.sound('win');api.say('v-hearts');for(let i=0;i<18;i++)fx.push({k:'heart',x:w*(.2+Math.random()*.6),y:h*.55,vx:(Math.random()-.5)*w*.4,vy:-h*(.3+Math.random()*.4),r:8+Math.random()*10,c:'#ff5f9e',t:0})})}
   if(!quiet)api.say(!shopOpen(F())?'v-shelf':giantUp(F())&&V.gs!==F().d.d?(V.gs=F().d.d,'v-giant'):V.q.length?'v-sell':snapReady(F())?'v-photo':rests()?napSay():'v-sell')
  }
  cv=$('.mStage canvas');[c,w,h]=K.fit(cv);sprites.clear();back=null;if(view==='shop'){layers();spots();kbtn();K.later(450,()=>cv&&view==='shop'&&!$('.fAsk,.mSheet,.mPic')&&built())}ring();last=0;raf=requestAnimationFrame(frame);hint()
 }
 // زر التصوير يلمع إذا الصورة تجيب زباين، ويطلع عليه عددهم.
 function ring(){const b=$('.mBar .shoot');if(!b)return;const on=snapReady(F());b.querySelector('u').textContent=`+${lureOf(F())} 🏃`;b.classList.toggle('ready',on);b.classList.toggle('hint',on&&v().q.length<3)}
 // أزرار شفافة فوق العلب والأكشاك والعملاق: اللمس يوصل للي يشوفه الطفل.
 function spots(){
  const host=$('.mSpots');if(!host)return;const {tubs,tw,stalls}=G,/* شاشة قصيرة: الأزرار بصف واحد فوق عشان ما تغطيهم لوحة الراحة */tight=!inn&&!G.wide&&G.CT<320&&rests(),px=(x,y,W,H)=>`left:${x}px;top:${y}px;width:${W}px;height:${H}px`,V=v();
  host.innerHTML=tubs.map((t,i)=>`<button class="mTub${hold?' edit':''}" data-tub="${i}" style="${px(t.x-tw/2,t.y-tw*.86,tw,tw*.92)}" aria-label="${V.t[i]?'سلايم '+(i+1):'علبة فاضية'}"></button>`).join('')+
   (giantUp(F())?`<button class="mHit" data-giant style="${px(G.big.x-G.big.z*.36,G.big.y-G.big.z*.95,Math.min(G.big.z*.72,w-2-G.big.x+G.big.z*.36),G.big.z*.6)}" aria-label="الزبون العملاق"></button>`:'')+
   stalls.slice(0,V.k-1).map((q,i)=>`<button class="mHit" data-till="${i}" style="${px(q.x-q.W/2,q.y-q.W*.9,q.W,q.W*.9)}" aria-label="كشك ${i+2}"></button>`).join('')+
   // الزبون نفسه ينضغط: ياخذ اللي يبيه.
   [1,2,0].filter(j=>V.q[j]).map(j=>{const s=G.seats[j],r=bub(s.z),y=Math.max(G.top+G.aw,s.y-s.z*.93-r*2.3),W=Math.max(48,s.z*.68),x=clamp(s.x-W/2,2,w-W-2);return`<button class="mHit" data-seat="${j}" style="${px(x,y,W,G.CT-y)}" aria-label="بيع للزبون"></button>`}).join('')+
   (V.till?`<button class="mTill" style="${inn?`left:${G.wide?w*.05:66}px;top:${G.top+G.aw+10}px`:G.wide?'left:136px;top:8px':'left:64px;top:6px'}" data-till aria-label="خذ الذهب">💰 ${K.gold('+'+V.till)}</button>`:'')+`<div class="mLeft" style="top:${G.CT}px" aria-label="زباين باقين اليوم">👥 ${shopRest(F())}</div>`+
   (goalAt(F())?`<button class="mGift${goalUp(F())?' up':''}" data-daybox style="${inn?`top:${G.CT-(hired(F(),'mix')&&!G.wide?58:30)}px`:`right:auto;left:${tight&&!V.till?64:6}px;top:${tight&&!V.till?58:low()+(innerHeight<=480?52:innerWidth>=700?74:62)}px`};--p:${Math.min(1,F().d.v/goalAt(F())[0])}" aria-label="صندوق المحل"><i>🎁</i></button>`:'')+
   (giantFed(F())&&!giantUp(F())?`<button class="mNap${inn||G.wide?'':' slim'}" data-asleep style="right:${inn&&G.wide?w*.05:tight?64:8}px;top:${inn?G.top+G.aw+8:tight?6:low()+4}px" aria-label="العملاق نايم لين باجر">😴 <b></b></button>`:'')+
   // نايمين: متى يرجعون، وكل زر يجيب زباين الحين أو ذهب.
   (rests()?`<div class="mRest${V.till?' till':''}" style="top:${G.CT-8}px${G.wide?';left:46%':''}"><p>😴 ⏳ <b></b></p><div>${snapReady(F())?`<button data-mroom="shoot" aria-label="صوّر ويجونك زباين"><i>${CAM}</i><u>+${lureOf(F())} 🏃</u></button>`:''}${F().d.h<HEARTS?'<button data-street aria-label="قلوب ربعك تجيب زباين"><i>❤️</i><u>+1 🏃</u></button>':''}${V.k<MAXK?`<button data-kiosk aria-label="كشك ثاني يجيب زباين"><i>${KIO}</i><u>+${EXTRA} 🏃</u>${K.gold(KIOSK)}</button>`:''}<button data-room="mix" aria-label="اخلط وبيع للزباين الثانين"><i>🥣</i><sg-coin></sg-coin></button></div></div>`:'');clocks()
 }
 // أول مرة أو محتار: اليد تدله على اللي بعده.
 function hint(){K.hand(null);if(view!=='shop')return;const V=v(),i=V.t.findIndex(x=>!x);if(hold)K.later(300,()=>hold&&$('.mTub')&&K.hand($('.mTub')));else if(!shopOpen(F())&&i>=0)K.later(700,()=>$(`[data-tub="${i}"]`)&&K.hand($(`[data-tub="${i}"]`)));else if(V.q.length&&F().vs<3)K.later(1400,()=>{const b=v().q[0]&&$(`[data-tub="${v().q[0].s}"]`);if(b&&!$('.mSheet,.fAsk'))K.hand(b)})}
 // البيع: العلبة تطير للزبون، يفرح، ويدفع.
 function give(i,auto,at=-1){
  const V=v(),j=at>=0?at:V.q.slice(0,3).findIndex(x=>x.s===i);K.hand(null);
  if(!V.t[i])return picker(i);
  if(j<0){if(!V.q.length){api.sound('squish');return api.say(shopRest(F())||snapReady(F())?'v-photo':napSay())}busyTub=i;api.sound('squish');K.later(280,()=>busyTub=-1);return}
  const x=V.q[j],p=folk.get(x.i),s=V.t[i],royal=king(F(),x),n=serve(F(),j,now());if(!n)return;const tip=tipOf(F(),s);if(tip){api.earn(tip);K.later(auto?900:760,()=>{if(!cv||!G)return;K.float('💝 +'+tip,p?p.x:w/2,(p?p.y-p.z*.5:h*.5),cv);K.rain(tip,cv);api.sound('bell');if(F().vs<40)api.say('v-tip')})}api.did('serve');busy++;F().vs=Math.min(99,(F().vs||0)+1);api.earn(n);api.saveHere();api.sound('plop');sellIn=0;
  if(p&&G){fx.push({k:'fly',x:G.tubs[i].x,y:G.tubs[i].y,tx:p.x,ty:p.y-p.z*.3,s,t:0});K.later(330,()=>{p.s=s;p.out=.01;p.dir=p.x>w/2?1:-1;for(let k=0;k<7;k++)fx.push({k:'heart',x:p.x+(Math.random()-.5)*p.z*.5,y:p.y-p.z*.8,vx:(Math.random()-.5)*w*.5,vy:-h*(.25+Math.random()*.2),r:p.z*.1,c:'#ff5f9e',t:0});api.sound('win');K.float((royal?'👑 +':'+')+n,p.x,p.y-p.z*1.1,cv);if(royal){K.rain(n,cv);api.say('v-king')}K.coins()})}
  if(work(F())&&!auto)K.later(300,()=>K.float('🏗️ -2 ⏳',w*.5,h*.3,cv));
  K.later(420,()=>{busy--;spots();ring();kbtn();if(!v().t[i]){if(G)K.float('🥣',G.tubs[i].x,G.tubs[i].y-G.tw*.6,cv);api.say('v-out');hint()}else if(!v().q.length&&!shopRest(F())&&!told){told=1;api.say(napSay())}else if(!auto)hint()})
 }
 function tick(first){if(!first&&!busy&&!hold&&built())return;const V=v(),a=V.q.length,b=V.till,r=F().d.r;shopTick(F(),now());if(F().d.r>r){told=0;api.saveHere();if(!first){spots();if(V.q.length){K.float('🏃🏃🏃',w/2,h*.4,cv);api.sound('win');api.say('v-come')}}}else if(!first)clocks();if(hired(F(),'mix')){const n=K.jars();if(n)V.till+=n}if(!first&&(V.q.length!==a||V.till!==b)&&!busy){spots();api.saveHere()}if(!first)ring()}

 /* النوافذ */
 // listed: صفحة المحل الواحد انفتحت من قايمة المحلات، فزرها يرجّع للقايمة مو يسكّر.
 let listed=false;const ARROW='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="3.500" stroke-linecap="round" stroke-linejoin="round"/></svg>';
 function sheet(html,cls=''){$('.mSheet')?.remove();K.hand(null);const d=document.createElement('div'),up=listed&&/mSite/.test(html);d.className='mSheet '+cls;d.innerHTML=`<div role="dialog"><button class="x" data-shut aria-label="${up?'رجوع':'سكّر'}">${up?ARROW:K.NO}</button>${html}</div>`;el.append(d);d.addEventListener('click',e=>{if(e.target!==d&&!e.target.closest('[data-shut]'))return;e.stopPropagation();if(up&&e.target.closest('.x'))return kiosk();shut();hint()});return d}
 const shut=()=>{listed=false;$('.mSheet')?.remove()};
 // سلايماته الصغار، واللي على الطاولة عليه صح. ومن نفس المكان يخلط واحد جديد لمحله.
 const small=()=>api.slimes().filter(s=>!s.big&&(servLeft(s)||onShelf(F(),s)>=0)).slice(0,40);
 // يحطه بالعلبة: أول وحدة فاضية. وإذا كلهم مليانين يختار العلبة بيده.
 function place1(s,i=-1){
  const V=v();if(onShelf(F(),s)>=0||!servLeft(s))return api.sound('squish');if(i<0)i=V.t.findIndex(t=>!t);
  if(i<0){hold=s;shut();spots();hint();api.sound('plop');return api.say('v-tub')}
  shelve(F(),i,s,now(),api.slimes());hold=null;busyTub=i;K.later(420,()=>busyTub=-1);api.save();api.sound('win');shut();$('[data-mroom=shelf]')?.classList.remove('on');spots();ring();hint();
  if(G)for(let k=0;k<12;k++)fx.push({k:'star',x:G.tubs[i].x+(Math.random()-.5)*G.tw,y:G.tubs[i].y-G.tw*.5,vx:(Math.random()-.5)*w*.5,vy:-h*(.2+Math.random()*.25),r:6+Math.random()*8,c:['#ffd23f','#5ef0bf','#ff8cc6'][k%3],t:0});
  api.say(V.q.length?'v-sell':shopRest(F())||snapReady(F())?'v-photo':napSay())
 }
 function picker(i){
  const all=small(),none=!all.length,on=s=>onShelf(F(),s)>=0;
  const d=sheet(`<div class="mShelf${none?' none':''}">${all.map((s,j)=>`<button data-put="${i}:${j}" class="${on(s)?'on':''}" aria-label="حط ${s.n.replace(/["<>&]/g,'')}"><canvas></canvas></button>`).join('')}<button class="new${none?' hint':''}" data-cook="${i}" aria-label="اخلط سلايم لمحلك"><i>🥣${none?'<span>⬅️</span>'+KIO:''}</i>اخلط سلايم</button></div>`);api.say(none?'v-mix':'v-pick');d.querySelectorAll('canvas').forEach((x,j)=>{const [k,W,H]=K.fit(x);api.draw(k,W,H,all[j],0,true)})
 }
 function jobs(){
  const d=sheet(`<div class="mJobs">${JOBS.map(j=>`<button data-job="${j.id}" class="${hired(F(),j.id)?'mine':''}" aria-label="${j.n}"><canvas></canvas>${j.n}<b>${hired(F(),j.id)?'✓':K.gold(j.p)}</b></button>`).join('')}</div>`);d.querySelectorAll('canvas').forEach((x,i)=>{const [k,W,H]=K.fit(x);jobArt(k,W,H,JOBS[i].id)});api.say('v-job')
 }
 function jobArt(k,W,H,id){const z=Math.min(H*.74,W*.95);crew(k,id,W/2,H*.97,z);if(id==='shot')cameraArt(k,W/2+z*.36,H*.6,z*.34,0);else if(id==='sell'){tubArt(k,W/2+z*.36,H*.92,z*.42,(c,x,y,Q)=>{c.fillStyle='#ff7ac0';c.beginPath();c.ellipse(x,y-Q*.2,Q*.42,Q*.28,0,0,TAU);c.fill()})}else{const b=z*.2,X=W/2+z*.34,Y=H*.7;bowlBack(k,X,Y,b,'pink');k.strokeStyle=INK;k.lineCap='round';k.lineWidth=b*.28;k.beginPath();k.moveTo(X,Y);k.lineTo(X+b*.5,Y-b*1.5);k.stroke();k.strokeStyle='#ffb35c';k.lineWidth=b*.16;k.stroke();bowlFront(k,X,Y,b,'pink')}}
 /* المحل الفخم: موقع بنا بثلاث أجزاء. يدفع حق الجزء، والوقت يقصر بالبيع والخلط والمطرقة، أو يخلصه بالذهب. */
 const price=(n,gem)=>gem?`<span class="gemp">💎 ${n}</span>`:K.gold(n),perk=x=>x.gp?`😴➡️ +${STAR[x.id]} 🏃`:`🏃 +${STAR[x.id]} <sg-coin></sg-coin>`,stars=id=>'⭐'.repeat(STAR[id]);
 let knock=0,spark=[],siteOf='';
 // ثلاث حالات مشتركة بين البنا والتطوير: ينبني الحين، يبني غيره، وما يكفيه ذهبه.
 const hurry=()=>`<p class="mClock"><span>⏳</span><b></b></p><div class="mLoad"><i></i></div><div class="mActs"><button data-knock aria-label="دق بالمطرقة"><i>${HAMMER}</i><u></u></button><button data-shut aria-label="كل زبون يقصّر الوقت"><i>🏃</i><u>-${CUTS.sell/6e4} ⏳</u></button><button data-room="mix" aria-label="كل سلايم تخلطه يقصّر الوقت"><i>🥣</i><u>-${CUTS.mix/6e4} ⏳</u></button><button class="fast" data-fast aria-label="خلّصه الحين بالذهب"><i>⚡</i><u></u></button></div>`,
  other=b=>`<div class="mActs"><button class="go" data-site="${b.i}" aria-label="كمّل اللي تبنيه أول"><i>🏗️</i> <b class="mB"></b> ⬅️</button></div>`,
  poor=(cost,gem)=>`<div class="mLoad" style="--p:${Math.min(1,(gem?api.gems():api.coins())/cost)}"><i></i></div><div class="mActs"><button class="need" disabled aria-label="السعر"><i>🔒</i>${price(cost,gem)}</button><button data-room="mix" aria-label="اخلط وبيع واجمع ذهب"><i>🥣</i><u><sg-coin></sg-coin></u></button>${v().q.length?'<button data-shut aria-label="بيع لزباينك"><i>🏃</i><u><sg-coin></sg-coin></u></button>':''}<button class="fill" data-tr="open-pay" aria-label="تعبئة"><i>💎</i><u>+</u></button></div>`;
 // المميزات بالصور: كل وحدة صورة ورقم، وإذا ضغطها الطفل يسمعها.
 const PK={n:['🏃',n=>`+${PERK.n*n}`,'زباين أكثر كل يوم'],p:['<sg-coin></sg-coin>',n=>`+${PERK.p*n}`,'ذهب أكثر من كل زبون'],s:['📸',n=>`+${PERK.s*n} 🏃`,'الصورة تجيب زباين أكثر'],z:['😴',n=>`-${PERK.z*n} ⏳`,'الزباين يرجعون أسرع'],g:['🎁',n=>`+${PERK.g*n} <sg-coin></sg-coin>`,'هدية الصندوق أكبر'],r:['👑',()=>`×${PERK.r} <sg-coin></sg-coin>`,'زبون ملكي يدفع ثلاث مرات']};
 const dots=l=>'●'.repeat(l)+`<s>${'●'.repeat(MAXL-l)}</s>`,look=id=>id===STALL?STAR[style()]?'mint':style():id;
 // صفحة التطوير: محله الحين صغير على اليمين، سهم، والمحل اليديد كبير يلمع. وأربع مميزات بالترتيب، وتحتها كل اللي عنده من كل محلاته.
 function grow(id,cheer=false){
  const V=v(),l=lvl(F(),id),max=l>=MAXL,up=Math.min(MAXL,l+1),b=work(F()),on=V.g?.i===id&&!V.b,gem=!!thing('c',id)?.gp,cost=growPrice(id,l),all=perks(F());siteOf=id;knock=0;
  const d=sheet(`<div class="mSite"><div class="mLot"><canvas></canvas><b class="mLvl" aria-label="المستوى">${l}${max?' 👑':` ⬆️ ${up}`}</b><button class="mAllS" data-mroom="shops" aria-label="كل المحلات">🏘️</button>${worn(F())===id?'':`<button class="mWear" data-wear="${id}" aria-label="خله محلي">${KIO}✓</button>`}</div>
   <div class="mUps">${[...GROW[id]].map((k,i)=>`<button data-perk="${k}" class="${i+2<=l?'ok':i+2===up?'on':''}" aria-label="${PK[k][2]}"><em>${i+2<=l?'✅':i+2}</em><i>${PK[k][0]}</i><u>${PK[k][1](1)}</u></button>`).join('')}</div>${
   max?`<div class="mActs"><button class="go" data-shut aria-label="تمام">👑 ${K.OK}</button></div>`:on?hurry():b?other(b):
   rich(id,cost)?`<div class="mActs"><button class="go hint" data-grow="${id}" aria-label="كبّر المحل">⬆️ ${price(cost,gem)}</button></div>`:poor(cost,gem)}
   ${Object.values(all).some(Boolean)?`<div class="mAll" aria-label="كل مميزاتك">${Object.keys(PK).filter(k=>all[k]).map(k=>`<button data-perk="${k}" aria-label="${PK[k][2]}">${PK[k][0]} ${PK[k][1](all[k])}</button>`).join('')}</div>`:''}</div>`,'up');
  const cs=d.querySelector('.mLot canvas'),[k,W,H]=K.fit(cs),Z=growFit(W*.86,H*.88,up),gy=H*.91,box=[2.5,2.15,2],pic=n=>layer(Z*box[0],Z*box[1],k=>stallArt(k,Z*box[0]/2,Z*box[2],Z,look(id),font(),null,n)),base=pic(l),next=max?base:pic(up),Zn=growFit(W*.6,H*.86,up)/Z,Zc=growFit(W*.29,H*.5,l)/Z,put=(p,x,y,q)=>k.drawImage(p,x-Z*box[0]/2*q,y-Z*box[2]*q,Z*box[0]*q,Z*box[1]*q),bg=layer(W,H,k=>placeArt(k,W,H,place(),H*.5));let t=0,was=0;spark=[];
  if(cheer)for(let i=0;i<54;i++)spark.push({x:W/2+(Math.random()-.5)*Z*1.8,y:gy-Z*Math.random()*1.2,vx:(Math.random()-.5)*W*.8,vy:-H*(.4+Math.random()*.8),r:5+Math.random()*8,c:['#ffd23f','#5ef0bf','#ff8cc6','#8fe3ff'][i%4],k:i%2?'star':'heart',t:0});
  cs.onpointerdown=e=>{if(v().g?.i===id)bang(e.offsetX,e.offsetY)};d.lot={W,H,Z,gy};
  const loop=ms=>{if(dead||!cs.isConnected)return;requestAnimationFrame(loop);if(document.hidden||ms-was<30)return;const dt=Math.min(.06,(ms-(was||ms))/1000);was=ms;t+=dt;k.clearRect(0,0,W,H);k.drawImage(bg,0,0,W,H);
   const g=v().g?.i===id,p=g?clamp(1-buildLeft(F(),now())/growTime(id,l),0,1):0,opt={half:HALF[up],high:HIGH[up],box,ghost:.26};
   // وهو يبني: المحل اليديد يطلع من تحت لفوق. وقبلها: محلك الحين، سهم، واليديد. وبعد ما يخلص يشوفه كبير ٣ ثواني.
   const e=max?0:cheer?clamp((t-2.8)*1.6,0,1):1,m=(a,b)=>a+(b-a)*e*e*(3-2*e);if(g)siteArt(k,W/2,gy,Z,id,next,.08+.88*p,t,g,opt);
   else{if(e){const x=m(-W*.4,W*.36),y=gy+Math.sin(t*2.6)*H*.006,r=W*.42,G=k.createRadialGradient(x,gy-H*.36,r*.1,x,gy-H*.36,r);G.addColorStop(0,'#fff6a8e0');G.addColorStop(1,'#fff6a800');k.fillStyle=G;k.fillRect(x-r,gy-H*.36-r,r*2,r*2);put(next,x,y,Zn)}
    put(base,m(W/2,W*.835),m(gy,H*(worn(F())===id?.78:.7)),m(1,Zc));
    if(e===1){const x=W*.7-Math.abs(Math.sin(t*3))*W*.02,y=H*.42,r=W*.062;k.beginPath();for(const [a,b] of [[-1,0],[.1,-1],[.1,-.45],[1,-.45],[1,.45],[.1,.45],[.1,1]])k.lineTo(x+a*r,y+b*r);k.closePath();k.lineJoin='round';k.fillStyle='#ffd23f';k.fill();k.strokeStyle=INK;k.lineWidth=3;k.stroke();for(const [a,b,c] of [[.12,.24,0],[.58,.2,2],[.08,.6,4]])api.shape(k,'star',W*a,H*b,W*.022*(1+.35*Math.sin(t*4+c)),'#fff')}}
   const z=Math.min(H*.3,W*.17);const X0=66+z*.5,X1=W-(worn(F())===id?8:74)-z*.5;if(g)for(const q of [-1,1]){const X=q<0?X0:X1,a=Math.abs(Math.sin(t*5+q));crew(k,q<0?'sell':'shot',X,H*.97-a*z*.05,z,t);mallet(k,X-q*z*.3,H*.97-z*.42,z,q,a)}
   else api.me(k,e===1?W*.7:X0,H*.97-(cheer||max?Math.abs(Math.sin(t*5))*z*.14:0),z,t);
   sparks(k,dt,H)};requestAnimationFrame(loop);
  siteClock();clocks();api.say(cheer==='new'?'v-built':cheer?'v-up2':on||b?'v-build':max?'v-built':rich(id,cost)?'v-up':'f-gold')
 }
 const mallet=(k,x,y,z,q,a)=>{k.save();k.translate(x,y);k.scale(-q,1);k.rotate(-.9+a*1.2);k.fillStyle='#e2965f';k.strokeStyle=INK;k.lineWidth=2;k.beginPath();k.rect(-z*.035,-z*.36,z*.07,z*.4);k.fill();k.stroke();k.fillStyle='#b9c4dc';k.beginPath();k.roundRect?.(-z*.14,-z*.46,z*.28,z*.15,3);k.fill();k.stroke();k.restore()};
 const sparks=(k,dt,H)=>{for(const s of spark){s.t+=dt;s.vy+=H*1.4*dt;s.x+=s.vx*dt;s.y+=s.vy*dt;k.globalAlpha=clamp(1.4-s.t,0,1);api.shape(k,s.k,s.x,s.y,s.r,s.c)}k.globalAlpha=1;spark=spark.filter(s=>s.t<1.4)};
 function site(id=work(F())?.i,cheer=false){
  if(lvl(F(),id))return grow(id,cheer);
  const V=v(),busyB=work(F()),x=thing('c',id),n=partsDone(F(),id),on=V.b?.i===id,cost=partPrice(id,n),can=able(x);siteOf=id;knock=0;
  const d=sheet(`<div class="mSite"><div class="mLot"><canvas></canvas><b class="mStars">${stars(id)}</b><b class="mPerk">${perk(x)}</b></div><div class="mPips">${['🧱','🪵','🎨'].map((p,i)=>`<span class="${i<n?'ok':i===n?'on':''}"><i>${i<n?'✅':p}</i>${i<n?'':price(partPrice(id,i),x.gp)}</span>`).join('')}</div>${
   on?hurry():
   busyB?other(busyB):
   can?`<div class="mActs"><button class="go hint" data-part="${id}" aria-label="ابنِ الجزء">${HAMMER}${price(cost,x.gp)}</button></div>`:
   poor(cost,x.gp)}</div>`);
  const cs=d.querySelector('.mLot canvas'),[k,W,H]=K.fit(cs),Z=Math.min(W*.55,H*.76),gy=H*.9,pic=layer(Z*1.3,Z*1.35,k=>stallArt(k,Z*.65,Z*1.25,Z,id,font())),bg=layer(W,H,k=>placeArt(k,W,H,place(),H*.5));let t=0,was=0;spark=[];
  if(cheer)for(let i=0;i<46;i++)spark.push({x:W/2+(Math.random()-.5)*Z,y:gy-Z*Math.random(),vx:(Math.random()-.5)*W*.8,vy:-H*(.4+Math.random()*.8),r:5+Math.random()*8,c:['#ffd23f','#5ef0bf','#ff8cc6','#8fe3ff'][i%4],k:i%2?'star':'heart',t:0});
  cs.onpointerdown=e=>{if(v().b?.i===id)bang(e.offsetX,e.offsetY)};d.lot={W,H,Z,gy};
  const loop=ms=>{if(dead||!cs.isConnected)return;requestAnimationFrame(loop);if(document.hidden||ms-was<30)return;const dt=Math.min(.06,(ms-(was||ms))/1000);was=ms;t+=dt;k.clearRect(0,0,W,H);k.drawImage(bg,0,0,W,H);
   const m=partsDone(F(),id),b=v().b?.i===id,p=b?clamp(1-buildLeft(F(),now())/partTime(id,m),0,1):0,part=m>=STEPS?1:SHOWN[m]+(SHOWN[m+1]-SHOWN[m])*p*.92;siteArt(k,W/2,gy,Z,id,pic,part,t,b);
   if(b)for(const q of [-1,1]){const z=Z*.34,X=W/2+q*Z*.76,a=Math.abs(Math.sin(t*5+q));crew(k,q<0?'sell':'shot',X,gy+Z*.03-a*z*.05,z,t);mallet(k,X-q*z*.3,gy-z*.42,z,q,a)}
   else api.me(k,W/2-Z*(m>=STEPS?.76:.82),gy+Z*.03-(m>=STEPS?Math.abs(Math.sin(t*5))*Z*.06:0),Z*.36,t);
   sparks(k,dt,H)};requestAnimationFrame(loop);
  siteClock();clocks();api.say(cheer?n>=STEPS?'v-built':'v-part':n>=STEPS?'v-built':on||busyB?'v-build':can?'v-lux':'f-gold')
 }
 // خمس دقات بالمطرقة = ٥ دقايق أقل، وبعدها يرتاح دقيقتين.
 function bang(x,y){
  if(!work(F())||hitWait(F(),now()))return api.sound('squish');const L=$('.mSheet')?.lot;x??=L.W/2+(Math.random()-.5)*L.Z*.7;y??=L.gy-L.Z*(.1+Math.random()*.5);for(let i=0;i<7;i++)spark.push({x,y,vx:(Math.random()-.5)*L.W*.7,vy:-L.H*(.2+Math.random()*.5),r:4+Math.random()*6,c:i%2?'#ffd23f':'#fff6b8',k:'star',t:.5});
  api.sound('plop');if(++knock>=5){knock=0;if(buildHit(F(),now())){api.saveHere();api.sound('win');K.float('-'+CUTS.hit/6e4+' ⏳',L.W/2,L.H*.4,$('.mLot canvas'));if(built())return}}siteClock()
 }
 function siteClock(){
  const s=$('.mSite');if(!s||!work(F())||!s.querySelector('.mClock'))return;const L=buildLeft(F(),now()),full=v().b?partTime(siteOf,partsDone(F(),siteOf)):growTime(siteOf,lvl(F(),siteOf)),wait=hitWait(F(),now()),k=s.querySelector('[data-knock]');s.querySelector('.mClock b').textContent=short(L);s.querySelector('.mLoad').style.setProperty('--p',clamp(1-L/full,0,1));
  k.classList.toggle('rest',wait>0);k.classList.toggle('hint',!wait);k.querySelector('u').innerHTML=wait?short(wait):knock?'●'.repeat(knock)+'○'.repeat(5-knock):`-${CUTS.hit/6e4} ⏳`;s.querySelector('[data-fast] u').innerHTML=K.gold(buildCost(F(),now()))
 }
 // خلص الجزء: فرحة، والجزء اللي بعده قدامه. وبعد الثالث يوقف المحل اليديد مكانه.
 function built(){const r=buildDone(F(),now())||growDone(F(),now());if(!r)return false;api.save();api.sound('win');if((r.l||r.n>=STEPS)&&view==='shop'){sprites.clear();layers();spots();ring()}kbtn();site(r.id,r.l?'up':'new');return true}
 function pay(id){const x=thing('c',id),n=partsDone(F(),id);if(work(F())||n>=STEPS||!api.spend(partPrice(id,n),!!x.gp))return;buildStart(F(),id,now());api.save();K.coins();api.sound('win');kbtn();site(id)}
 function payUp(id){const l=lvl(F(),id);if(!l||l>=MAXL||work(F())||!api.spend(growPrice(id,l),!!thing('c',id)?.gp))return;growStart(F(),id,now());api.save();K.coins();api.sound('win');kbtn();site(id)}
 function gift(){
  const g=goalTake(F());if(!g){api.sound('squish');return api.say('v-gift2')}if(g[1])api.earn(g[1]);if(g[2])api.gem(g[2]);api.save();api.sound('win');K.float('🎁 +'+[g[1]&&g[1]+'🪙',g[2]&&g[2]+' 💎'].filter(Boolean).join(' +'),w/2,h*.4,cv);if(g[1])K.rain(g[1],cv);K.coins();for(let i=0;i<26;i++)fx.push({k:'star',x:w*.85,y:G.CT-40,vx:-(Math.random())*w,vy:-h*(.3+Math.random()*.5),r:7+Math.random()*9,c:['#ffd23f','#5ef0bf','#ff8cc6'][i%3],t:0});api.say('v-gift');spots()
 }
 // محلاته أول وكل واحد وصل كم، وبعدها الفخمة اللي ما بناها، والأكشاك الزيادة، ولون المظلة، والمكان. اللون والمكان حق نفس المحل، مو محلات ثانية.
 function kiosk(){
  listed=false;
  const V=v(),B=work(F()),own1=shops().sort((a,b)=>(b===worn(F()))-(a===worn(F()))),lux=LUX.filter(x=>!lvl(F(),x.id)),item=(k,x,on)=>{const ok=own(k,x.id);return`<button data-fit="${k}:${x.id}" class="${ok?'mine':''}${on?' on':''}" aria-label="${x.n}"><canvas data-g="${k}:${x.id}"></canvas><b>${ok?'✓':K.cost(x)}</b></button>`};
  const d=sheet(`<h3>⬆️ كبّر محلك</h3><div class="mLux mMine" style="clear:both">${own1.map(id=>{const l=lvl(F(),id),b=B?.i===id,k=GROW[id][l-1];return`<button data-site="${id}" class="mine${id===worn(F())?' on':''}${canGrow(id)&&!B?' can':''}" aria-label="${id===STALL?'كشكي':thing('c',id).n} مستوى ${l}"><canvas data-g="M:${id}"></canvas><em>${dots(l)}</em>${k?`<u>${PK[k][0]} ${PK[k][1](1)}</u>`:''}<b>${b?'🏗️ <span class="mB"></span>':k?`⬆️ ${price(growPrice(id,l),thing('c',id)?.gp)}`:'👑'}</b></button>`}).join('')}</div>
   <h3>➕ أكشاك زيادة <bdi>${V.k}/${MAXK}</bdi></h3><div class="mGrid mKs">${Array.from({length:MAXK},(_,i)=>i<V.k?`<div><canvas data-g="k"></canvas><em>✅</em></div>`:i===V.k?`<button data-kiosk aria-label="افتح كشك ثاني"><canvas data-g="k"></canvas><u>+${EXTRA} 🏃</u><b>${K.gold(KIOSK)}</b></button>`:'<div class="shut"><canvas data-g="k"></canvas><em>🔒</em></div>').join('')}</div>
   ${lux.length?`<h3>🏰 محلات فخمة</h3><div class="mLux mNew">${lux.map(x=>{const n=partsDone(F(),x.id),b=B?.i===x.id;return`<button data-site="${x.id}" class="${able(x)&&!B?'can':''}" aria-label="${x.n}"><canvas data-g="L:${x.id}"></canvas><em>${stars(x.id)}</em><u>${perk(x)}</u><b>${b?'🏗️ <span class="mB"></span>':`${n?`<s>${'🧱'.repeat(n)}</s>`:''}${price(partPrice(x.id,n),x.gp)}`}</b></button>`}).join('')}</div>`:''}
   <h3>🎨 لون المظلة</h3><div class="mGrid">${STALLS.filter(x=>!STAR[x.id]&&K.sale('c',x)).map(x=>item('c',x,x.id===style())).join('')}</div>
   <h3>🌳 المكان</h3><div class="mGrid">${PLACES.filter(x=>K.sale('p',x)).map(x=>item('p',x,x.id===place())).join('')}</div>`);api.say('v-grow');
  d.querySelectorAll('canvas').forEach(x=>{const [k,W,H]=K.fit(x),[a,b]=x.dataset.g.split(':');if(a==='M')stallArt(k,W/2,H*.95,growFit(W*.96,H*.94,lvl(F(),b)),look(b),font(),null,lvl(F(),b));else if(a==='k'){const l=lvl(F(),worn(F()));stallArt(k,W/2,H*.97,Math.min(W*.46/WIDE[l],H*.94/HIGH[l]),style(),font(),null,l,true)}else if(a==='L')stallArt(k,W/2,H*.96,Math.min(W*.8,H*.78),b,font());else K.picture(k,W,H,a,b)});clocks()
 }
 function giant(){
  const all=K.huge().filter(s=>!s.pal);if(!all.length){api.say('v-giant');return K.show('big')}
  const d=sheet(`<div class="mShelf" style="grid-template-columns:repeat(auto-fill,minmax(140px,1fr))">${all.map((s,j)=>`<button data-huge2="${j}" aria-label="بيعه للعملاق"><canvas style="height:104px"></canvas><b>${K.gold('+'+giantPay(s.big))}</b></button>`).join('')}</div>`);d.querySelectorAll('canvas').forEach((x,j)=>{const [k,W,H]=K.fit(x);K.hugeArt(k,W,H,all[j])});api.say('v-giant2')
 }
 // ما ينباع إلا بعد ما تشوفه وتقول صح: السلايم يروح مع العملاق.
 function deal(s){
  const n=giantPay(s.big),d=document.createElement('div');d.className='fAsk';d.innerHTML=`<div role="dialog" aria-label="تبيعه للعملاق؟"><canvas style="width:230px;height:150px"></canvas><b class="price gold">+${n}</b><div class="two"><button data-yes aria-label="بيعه">${K.OK}</button><button class="no" data-no aria-label="لا">${K.NO}</button></div></div>`;el.append(d);{const [k,W,H]=K.fit(d.querySelector('canvas'));K.hugeArt(k,W,H,s)}
  d.onclick=e=>{if(e.target.closest('[data-yes]')){d.remove();if(!giantUp(F()))return;F().d.z=1;api.sell(s,n);api.save();shut();api.sound('win');for(let i=0;i<40;i++)fx.push({k:i%3?'star':'heart',x:w*.75+(Math.random()-.5)*w*.3,y:h*.4,vx:(Math.random()-.5)*w,vy:-h*(.2+Math.random()*.4),r:8+Math.random()*10,c:['#ffd23f','#ff5f9e','#5ef0bf'][i%3],t:0});K.float('😍 +'+n,w/2,h*.4,cv);K.rain(n,cv);api.say('v-yum');K.later(300,spots)}else if(e.target===d||e.target.closest('[data-no]'))d.remove()}
 }
 function buyKiosk(){if(v().k)api.say('v-more');K.ask((k,W,H)=>stallArt(k,W/2,H*.97,Math.min(W*.8,H*.86),style(),font()),KIOSK,()=>{const V=v();V.k++;if(V.k===1){V.t=firstTubs(api.slimes());V.at=V.ex=now();lure(F(),3)}else{V.ex=now();lure(F(),3)}shut();K.float('🎉',w/2,h*.4,cv);api.save();open()},{name:'كشك'})}

 /* الاستوديو: المكان، السلايمات، وكبسة. */
 function studio(){
  if(!v().t.some(Boolean)&&!api.slimes().length)return picker(-1);
  stop();view='studio';pic={p:place(),s:v().t.filter(Boolean).slice(0,2).map(slim),x:[]};if(!pic.s.length&&api.slimes()[0])pic.s=[slim(api.slimes()[0])];
  body.innerHTML=`<div class="mWrap"><div class="mStage"><canvas aria-label="التصوير"></canvas><button class="fRound fSay" data-say aria-label="اسمع الشرح">🔊</button></div><div class="mStudio"><div class="mStrip" data-places></div><div class="mStrip" data-slimes></div><button class="mShut hint" data-shut2 aria-label="صوّر">${CAM}</button></div></div>`;
  cv=$('.mStage canvas');[c,w,h]=K.fit(cv);strips();back=null;api.say('v-snap');
  const near=e=>{const r=cv.getBoundingClientRect(),x=(e.clientX-r.left)/w,n=pic.s.length;let b=0;pic.s.forEach((_,i)=>{if(Math.abs((pic.x[i]??(i+1)/(n+1))-x)<Math.abs((pic.x[b]??(b+1)/(n+1))-x))b=i});return[b,x]};
  cv.onpointerdown=e=>{try{cv.setPointerCapture(e.pointerId)}catch{}drag=near(e)[0];api.sound('squish')};cv.onpointermove=e=>{if(drag<0)return;const n=pic.s.length;for(let i=0;i<n;i++)pic.x[i]??=(i+1)/(n+1);pic.x[drag]=clamp(near(e)[1],.12,.88)};cv.onpointerup=cv.onpointercancel=()=>drag=-1;
  last=0;raf=requestAnimationFrame(frame)
 }
 function strips(){
  const list=api.slimes().slice(0,24),same=(a,b)=>a.seed===b.seed&&a.c===b.c&&a.t===b.t,p=$('[data-places]'),s=$('[data-slimes]');
  const spots=PLACES.filter(x=>K.sale('p',x));p.innerHTML=spots.map(x=>`<button data-spot="${x.id}" class="${own('p',x.id)?'':'lock'}" aria-pressed="${pic.p===x.id}" aria-label="${x.n}"><canvas></canvas>${own('p',x.id)?'':`<b>${K.cost(x)}</b>`}</button>`).join('');p.querySelectorAll('canvas').forEach((x,i)=>{const [k,W,H]=K.fit(x);placeArt(k,W,H,spots[i].id)});
  s.innerHTML=list.map((x,i)=>`<button data-star="${i}" aria-pressed="${pic.s.some(y=>same(x,y))}" aria-label="${x.n.replace(/["<>&]/g,'')}"><canvas></canvas></button>`).join('');s.querySelectorAll('canvas').forEach((x,i)=>{const [k,W,H]=K.fit(x);api.draw(k,W,H,list[i],0,true)});studio.list=list;studio.same=same
 }
 function studioArt(){if(!back||back.k!==pic.p+w+h){back=layer(w,h,k=>placeArt(k,w,h,pic.p,h*.5));back.k=pic.p+w+h}c.drawImage(back,0,0,w,h);const n=pic.s.length,Z=shotZ(n,w,h);c.fillStyle='#0002';c.beginPath();c.ellipse(w/2,h*.93,w*.46,h*.07,0,0,TAU);c.fill();
  pic.s.forEach((s,i)=>api.paint(c,s,w*(pic.x[i]??(i+1)/(n+1)),h*.9-Z*.45-(i%2)*h*.02,Z*(s.big?1.22:1),tm+i));
  const q=Math.min(w,h)*.09;c.strokeStyle='#fff';c.lineWidth=5;c.lineCap='round';for(const [x,y,a,b] of [[14,14,1,1],[w-14,14,-1,1],[14,h-14,1,-1],[w-14,h-14,-1,-1]]){c.beginPath();c.moveTo(x+a*q,y);c.lineTo(x,y);c.lineTo(x,y+b*q);c.stroke()}}
 function shoot(){
  if($('.mPic'))return;const shot={p:pic.p,s:pic.s.map(slim),x:pic.s.map((_,i)=>+(pic.x[i]??(i+1)/(pic.s.length+1)).toFixed(2))},V=v();V.pics.unshift(shot);V.pics.length=Math.min(V.pics.length,12);const n=snap(F(),now()),tip=photoTip(F(),shot.s.length);if(tip)api.earn(tip);api.did('photo');api.save();api.sound('win');
  const fl=document.createElement('div');fl.className='mFlash';el.append(fl);setTimeout(()=>fl.remove(),520);show1(shot,()=>{open(!!n||!!tip);if(tip)K.later(n?1300:200,()=>{if(!cv)return;K.float('💝 +'+tip+' 🪙',w/2,h*.4,cv);K.rain(tip,cv);api.sound('bell');if(!n)api.say('v-tip')});if(n){K.float('🏃🏃🏃',w/2,h*.4,cv);const full=v().k<MAXK&&v().q.length>=shopRoom(F());api.say(full?'v-full':'v-come');if(full)K.later(2600,()=>$('[data-mroom=kiosk]')?.classList.add('hint'))}})
 }
 // صورة مكبرة: بعد التصوير، ومن الألبوم.
 function show1(p,then){const d=document.createElement('div');d.className='mPic';d.innerHTML=`<canvas></canvas><button aria-label="تمام">${K.OK}</button>`;el.append(d);const [k,W,H]=K.fit(d.querySelector('canvas'));photoArt(k,W/2,H/2,Math.min(W*.94,H/1.2),p,(c,s,x,y,Z)=>api.paint(c,s,x,y,Z,0),-.03);d.onclick=e=>{if(e.target===d||e.target.closest('button')){e.stopPropagation();d.remove();then?.()}}}

 function stop(){cancelAnimationFrame(raf);raf=0;K.hand(null);shut();cv=null}
 function click(d){
  if('kiosk'in d){buyKiosk();return true}
  if('door'in d){inn=!inn;api.sound('boing');open(true);return true}
  if(d.mroom){api.sound('plop');const k=d.mroom;if(k==='mach')K.show('mach');else if(k==='shoot')studio();else if(k==='jobs')jobs();else if(k==='kiosk')work(F())?site():kiosk();else if(k==='shops')kiosk();else if(hold){hold=null;spots();hint()}else picker(-1);return true}
  if(d.tub){const i=+d.tub;if(hold)place1(hold,i);else give(i);return true}
  if(d.seat){const q=v().q[+d.seat];if(q&&!hold)give(q.s,false,+d.seat);return true}
  if(d.cook){K.cook('mine',+d.cook);return true}
  if(d.put){const [i,j]=d.put.split(':').map(Number),s=small()[j];if(s)place1(s,i);return true}
  if('giant'in d){giant();return true}
  if(d.site){api.sound('plop');listed=!!$('.mMine');site(d.site);return true}
  if(d.part){pay(d.part);return true}
  if(d.grow){payUp(d.grow);return true}
  if(d.perk){api.sound('plop');api.say('u-'+d.perk);return true}
  if(d.wear){v().st=d.wear===STALL?'':d.wear;api.save();api.sound('win');shut();sprites.clear();layers();spots();return true}
  if('knock'in d){bang();return true}
  if('fast'in d){K.ask(null,buildCost(F(),now()),()=>{if(!work(F()))return;buildCut(F(),buildLeft(F(),now()));built()},{html:'<i class="mZap">⚡🏗️</i>'});return true}
  if('daybox'in d){gift();return true}
  if('asleep'in d){api.sound('squish');api.say('v-giant3');return true}
  if(d.huge2){const s=K.huge().filter(s=>!s.pal)[+d.huge2];if(s&&giantUp(F()))deal(s);return true}
  if('till'in d){const V=v(),n=V.till;if(!n){api.sound('squish');return true}V.till=0;api.earn(n);api.save();api.sound('win');K.rain(n,cv);K.float('+'+n,w/2,h*.45,cv);spots();return true}
  if(d.job){const j=thing('j',d.job);if(hired(F(),j.id)){api.sound('squish');return true}K.ask((k,W,H)=>jobArt(k,W,H,j.id),j.p,()=>{K.gain('j',j.id);sprites.clear();shut();spots();ring()},{name:j.n});return true}
  if(d.fit){const [k,id]=d.fit.split(':'),x=thing(k,id),wear=()=>{v()[k==='c'?'st':'pl']=id;api.save();shut();sprites.clear();layers();spots()};if(own(k,id)){api.sound('win');wear()}else K.ask((a,W,H)=>K.picture(a,W,H,k,id),x.p,()=>{K.gain(k,id);wear()},{gem:x.gp,name:x.n});return true}
  if(d.spot){const x=thing('p',d.spot),use=()=>{pic.p=x.id;strips()};if(own('p',x.id)){api.sound('plop');use()}else K.ask((a,W,H)=>K.picture(a,W,H,'p',x.id),x.p,()=>{K.gain('p',x.id);use()},{gem:x.gp,name:x.n});return true}
  if(d.star){const s=studio.list[+d.star],i=pic.s.findIndex(y=>studio.same(s,y));if(i>=0){if(pic.s.length>1)pic.s.splice(i,1)}else{if(pic.s.length>2)pic.s.shift();pic.s.push(slim(s))}pic.x=[];api.sound('plop');strips();return true}
  if('shut2'in d){shoot();return true}
  if('say'in d){api.say(view==='lot'?'v-open':view==='studio'?'v-snap':!shopOpen(F())?'v-shelf':v().q.length?'v-sell':shopRest(F())||snapReady(F())?'v-photo':napSay());return true}
  return false
 }
 // خطوة ورا داخل المحل: التصوير يرجع للمحل، ومن داخل يطلع برّا، واللي بيده سلايم يرجّعه.
 function up(){if(view==='studio'||inn){if(view!=='studio')inn=false;open(true);return true}if(hold){hold=null;spots();hint();return true}return false}
 return{open,back:up,studio,stop,click,place:place1,giant:deal,site(id){if(v().k)site(id)},tick(){if(view!=='shop'||!cv||!body.contains(cv)||$('.fAsk'))return;if($('.mSite')){if(work(F())&&buildLeft(F(),now())<=0)built();else{siteClock();clocks()}}else if($('.mSheet'))clocks();else tick()},photo:show1,close(){dead=true;stop()},test:{get view(){return view},get G(){return G},get busy(){return busy},folk}}
}
