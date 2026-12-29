// تحدي القفز: الرسم والتحكم. القوانين كلها بـworld.mjs.
import * as T from './three.module.min.js';
import {World,STAGES,at,fistAt,FIST,DT,SEA,hill,along} from './world.mjs';
import {extras,LOOKS} from './extra.mjs';
import {makeKid,makePet,haunt} from './kid.mjs';
import {Steps,openSteps,between,HZ,fast} from '../play/ghost.mjs';
import {madeStage,isMade,split,DRAFT,MOST,LEAST} from './maker.mjs';
import {PANEL,CSS as MAKE,mapArt,skyFace,hammer} from './build.mjs';
import {CSS as KIDS,NEED,page as kidsPage,made as madePic,swap as swapPic} from './kids.mjs';
import {CITY,DOORS,doorAt,buildCity,season} from './city.mjs';
import {makeLink,Track,pack,digits,COLORS,PHRASES,WHY} from './friends.mjs';
const PI=Math.PI,TAU=PI*2,mix=(a,b,k)=>a+(b-a)*k,ease=(r,dt)=>1-Math.exp(-r*dt),turn=(a,b)=>Math.atan2(Math.sin(b-a),Math.cos(b-a));
// اللي بغرفة ودخل باب لعبة ثانية: اتصاله يبقى لين يرجع للمدينة، ٢٠ دقيقة بالكثير.
let held=null,lastDoor=-1;
if(globalThis.document){document.addEventListener('visibilitychange',()=>held?.link.look(!document.hidden));addEventListener('pagehide',()=>held?.link.look(false))}
const LOOK={
 day:{top:'#2f9fe0',mid:'#9be3f2',low:'#fff0cf',sea:['#1c7fd0','#5cc9f7'],base:'#e39a5d',under:'#b56c3d',ice:['#ff7fbe','#fff4f8','#ffd23f','#b79bff'],isle:'#ff7fbe',light:1.5,fill:1.55},
 sunset:{top:'#57279c',mid:'#ff7d9d',low:'#ffd596',sea:['#a81f77','#ff79bb'],base:'#8a4bd0',under:'#5b2a96',ice:['#fff3df','#5ef0bf','#ffd23f','#8fe3ff'],isle:'#fff3df',light:1.45,fill:1.45},
 night:{top:'#0f0628',mid:'#3b1c7c',low:'#8c4fe0',sea:['#b8321f','#ff9a3d'],base:'#8a5533',under:'#54301b',ice:['#99ce61','#c99a6b','#b79bff'],isle:'#99ce61',light:1.25,fill:1.35},...LOOKS
};
const ICON={
 home:'<path d="M4 11 12 4l8 7v9h-5v-6H9v6H4z"/>',talk:'<path d="M5 4h14a3 3 0 0 1 3 3v7a3 3 0 0 1-3 3h-7l-5 4v-4H5a3 3 0 0 1-3-3V7a3 3 0 0 1 3-3z"/>',again:'<path d="M12 5a7 7 0 1 1-6.7 5h2.3A4.8 4.8 0 1 0 12 7.2V10L7 6l5-4z"/>',
 pals:'<circle cx="8.500" cy="8" r="4"/><path d="M1.500 20a7 7 0 0 1 14 0z"/><circle cx="17" cy="9.500" r="3"/><path d="M17 14a5.500 5.500 0 0 1 5.500 6h-5a9 9 0 0 0-2.300-5.700A5 5 0 0 1 17 14z"/>',
 on:'<path d="M4 9h4l5-4v14l-5-4H4zM15.5 8.5a5 5 0 0 1 0 7M18 6a8.5 8.5 0 0 1 0 12" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>',
 off:'<path d="M4 9h4l5-4v14l-5-4H4zM16 9.5l5 5M21 9.5l-5 5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',star:'<path d="m12 2.5 2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.3l-5.9 3.3 1.3-6.6L2.500 9.400l6.600-.8z"/>'
};
const icon=n=>`<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">${ICON[n]}</svg>`;
const CSS=`
.ob{position:fixed;inset:0;z-index:15;overflow:hidden;background:#2b1247;color:#fff6fb;font:600 17px/1.5 'Baloo Bhaijaan 2',system-ui,sans-serif;direction:rtl;touch-action:none;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none}
.ob *{box-sizing:border-box}.ob canvas{position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:none}
.ob button{font:inherit;color:inherit;border:0;cursor:pointer;touch-action:manipulation}.ob button:focus-visible{outline:3px solid #fff;outline-offset:3px}
.obTop{position:absolute;top:0;left:0;right:0;display:flex;align-items:center;gap:8px;padding:calc(10px + env(safe-area-inset-top)) 12px 0;pointer-events:none}
.obTop>*{pointer-events:auto}.obPill{background:#1f0a36d9;border-radius:14px;min-height:44px;display:flex;align-items:center;gap:7px;padding:0 13px;font-weight:800;white-space:nowrap}
.obPill i{width:18px;height:18px;border-radius:50%;background:#ffd23f;box-shadow:inset 0 0 0 3px #e79f13}.obIcon{width:44px;height:44px;border-radius:14px;background:#1f0a36d9;display:grid;place-items:center;padding:0;flex:none}.obIcon svg{width:24px}
.obGap{flex:1}.obWay{position:absolute;left:12px;right:12px;top:calc(62px + env(safe-area-inset-top));height:8px;border-radius:9px;background:#1f0a3699;overflow:hidden;pointer-events:none}.obWay b{display:block;height:100%;width:0;border-radius:9px;background:#5ef0bf;transition:width .3s}
.obTip{position:absolute;top:calc(82px + env(safe-area-inset-top));left:50%;transform:translateX(-50%);width:max-content;max-width:calc(100% - 28px);background:#1f0a36e6;border:2px solid #fff;color:#ffe37a;border-radius:20px;padding:6px 16px;font-weight:800;text-align:center;opacity:0;transition:opacity .25s;pointer-events:none}.obTip.on{opacity:1}
.obJump{position:absolute;right:calc(18px + env(safe-area-inset-right));bottom:calc(26px + env(safe-area-inset-bottom));width:118px;height:118px;border-radius:50%;background:#ff4fa3;box-shadow:0 7px 0 #b8246f;font-weight:800!important;font-size:22px!important;color:#260a35!important;touch-action:none!important}.obJump::after{content:'';position:absolute;inset:-22px;border-radius:50%}.obJump.on{transform:translateY(5px);box-shadow:0 2px 0 #b8246f}
.obStick,.obHint{position:absolute;width:126px;height:126px;border-radius:50%;pointer-events:none}.obStick{display:none;background:#ffffff26;border:3px solid #ffffff80;transform:translate(-50%,-50%)}.obStick b{position:absolute;left:50%;top:50%;width:54px;height:54px;margin:-27px;border-radius:50%;background:#5ef0bf}
.obHint{left:calc(18px + env(safe-area-inset-left));bottom:calc(24px + env(safe-area-inset-bottom));border:3px dashed #ffffff80;display:grid;place-items:center;text-align:center;font-size:15px;line-height:1.25;padding:10px}
.obCard{position:absolute;inset:0;display:none;align-items:center;justify-content:center;padding:calc(16px + env(safe-area-inset-top)) 16px calc(16px + env(safe-area-inset-bottom));overflow:auto;touch-action:pan-y}.obCard.on{display:flex}.obCard>div{width:min(430px,100%);margin:auto;background:#2b1247f0;border-radius:28px;padding:20px;text-align:center}
.obCard h1,.obCard h2{margin:0;color:#ffd23f;font-weight:800;line-height:1.1;font-size:clamp(34px,9vw,46px)}.obCard h2{font-size:32px}.obCard p{margin:8px 0 14px;font-weight:600;color:#e9daf8}
.obBig{display:block;width:100%;min-height:58px;border-radius:20px;background:#5ef0bf;color:#1f0a36!important;font-weight:800!important;font-size:21px!important;box-shadow:0 5px 0 #1f9b77;margin-bottom:14px}.obPick{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}.obPick button,.obLess{min-height:52px;border-radius:16px;background:#47266f;font-weight:700!important;font-size:15px!important;line-height:1.2!important;padding:6px 4px}.obWorlds{grid-template-columns:repeat(5,1fr)}.obWorlds em{font-size:34px!important}.obWorlds span{display:none}.obWorlds button{padding:5px 1px!important;align-self:stretch}.obPick em{display:block;font-style:normal;font-size:27px;line-height:1.15}.obPick i{display:block;font-style:normal;color:#ffd23f;font-size:14px;line-height:1}.obLess{width:100%;font-size:17px!important}
.obGain{white-space:pre-line;background:#47266f;border-radius:16px;padding:7px 10px;color:#ffe37a!important;font-weight:800!important}.obGain[hidden]{display:none}.obStars{display:flex;justify-content:center;gap:6px;margin:10px 0 2px;color:#5a3a85}.obStars svg{width:58px}.obStars .on{color:#ffd23f}.obStars span{display:block;font-size:13px;color:#e9daf8;font-weight:600;line-height:1.2}
.obWay i{position:absolute;top:-4px;width:16px;height:16px;margin-inline-start:-8px;border-radius:50%;border:3px solid #1f0a36;transition:inset-inline-start .3s}.ob.race .obWay{overflow:visible}.ob.race .obWay b{background:#ffffff40}.ob.race [data-ob=again]{display:none}.ob:not(.race) [data-ob=talk]{display:none}
.obCount{position:absolute;inset:0;display:none;place-items:center;font-weight:800;font-size:clamp(90px,28vw,170px);line-height:1;color:#ffd23f;-webkit-text-stroke:10px #241038;paint-order:stroke fill;pointer-events:none;padding-bottom:22vh}.obCount.on{display:grid}
.obSay{position:absolute;top:calc(80px + env(safe-area-inset-top));left:12px;right:12px;display:none;grid-template-columns:repeat(4,1fr);gap:8px;max-width:520px;margin:auto;z-index:1}.obSay.on{display:grid}.obSay button{min-height:48px;border-radius:14px;background:#fff6fb;color:#241038;font-weight:800;font-size:15px;padding:0 4px}
.obDoor{display:flex;align-items:center;justify-content:center;gap:16px;margin-top:8px}.obDoor small{color:#d9c3f2;font-weight:600}.ob .obQr{background:#fff;border-radius:14px;padding:4px;width:108px;height:108px;flex:none}.obQr canvas{position:static!important;width:100%!important;height:100%!important;image-rendering:pixelated;touch-action:auto!important}.ob .obQr.big{width:min(260px,70vw,52vh);height:min(260px,70vw,52vh);margin:10px auto;padding:6px}.obCard .obOr{margin:4px 0 10px}.obCode{direction:ltr;font-size:52px;font-weight:800;line-height:1.1;letter-spacing:3px;color:#fff}.obCrew{list-style:none;margin:10px 0;padding:0;display:grid;grid-template-columns:1fr 1fr;gap:8px;text-align:start}.obCrew li{display:flex;align-items:center;gap:8px;min-height:48px;border-radius:14px;background:#47266f;padding:4px 10px;font-weight:700;min-width:0;line-height:1.2}.obCrew li>i{flex:none;width:18px;height:18px;border-radius:50%}.obCrew li span{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.obCrew small{display:block;font-size:13px;font-weight:600;color:#d9c3f2}.obCrew li.off{opacity:.55}.obCrew li.empty{background:none;border:2px dashed #6d4a99;color:#c9b0e6;justify-content:center;font-weight:600}.obCrew li button{flex:none;min-width:44px;min-height:40px;border-radius:12px;background:#6b2550;font-size:13px;font-weight:700;padding:0 8px}
.obCrew.done{grid-template-columns:1fr}.obCard .obNote{margin:8px 0;color:#ffe37a;font-weight:700}.obCard .obNote:empty{display:none}.obCard input::placeholder{color:#8a7a9c;font-size:22px}.obCard input{width:100%;min-height:58px;border-radius:18px;border:3px solid #fff;background:#fff;color:#241038;font:800 30px 'Baloo Bhaijaan 2',system-ui,sans-serif;text-align:center;margin:4px 0 12px;user-select:text;-webkit-user-select:text}.obPick button[aria-pressed=true]{background:#ffd23f;color:#241038!important}.obBig:disabled{background:#6d4a99;color:#d9c3f2!important;box-shadow:none}.obTwo{display:grid;grid-auto-flow:column;grid-auto-columns:1fr;gap:8px;margin-top:10px}.obPal{background:#ffd23f;box-shadow:0 5px 0 #c08a12}.obGhost{background:#d9c6ff;box-shadow:0 5px 0 #8f6bff}
.ob:not(.play) .obSay,.ob:not(.play) .obJump,.ob:not(.play) .obHint,.ob:not(.play) .obTop,.ob:not(.play) .obWay,.ob:not(.play) .obTip{visibility:hidden}
.ob.city .obWay,.ob.city [data-ob=again],.ob.city [data-gold],.ob:not(.city) [data-ob=crowd]{display:none}.obTop [data-ob=crowd]{background:#ffd23f;color:#241038;padding:0 12px}.obTop [data-ob=crowd] svg{width:24px}.ob.city .obTip{top:calc(66px + env(safe-area-inset-top))}.obGames button{min-height:74px}.obGames i{font-size:26px;line-height:1.2;color:#fff}
.obWorlds i{letter-spacing:-1px}@media(min-width:640px) and (min-height:501px){.obWorlds span{display:block;font-size:14px}}@media(max-width:350px){.obWorlds em{font-size:29px!important}.obWorlds{gap:5px}}
@media(max-width:350px){.ob.city .obTop [data-name]{display:none}}
@media(max-width:430px){.obTop{gap:6px;padding-inline:10px}.ob:not(.city) .obTop [data-name],.ob.city.race .obTop [data-name]{display:none}}
.obCard.menu>div{margin:auto auto 0}@media(min-aspect-ratio:1/1){.obCard.menu{justify-content:flex-start}.obCard.menu>div{margin:auto 0;width:min(400px,52%)}}
@media(max-height:500px){.obTip{top:calc(66px + env(safe-area-inset-top))}.obJump{width:98px;height:98px;bottom:16px}.obHint{width:104px;height:104px;bottom:14px}.obStars svg{width:40px}.obCard>div{width:min(560px,100%);padding:14px 18px}}
@media(prefers-reduced-motion:reduce){.ob *{transition:none!important}}`;

// maps مكان حفظ مراحل الطفل {get,set}، وvoice يشغّل صوت الرفيق.
// look من الخزانة، stars نص فيه نجوم كل مرحلة، وonFinish ترجع أسطر الجوائز.
export function openObby(root,{look:wear={},stars=()=>'',muted=null,onSound=null,onHome=null,onFinish=null,onDare=null,friends=null,city=null,maps=null,voice=null,kids=null}={}){
 if(!document.getElementById('obCss')){const s=document.createElement('style');s.id='obCss';s.textContent=CSS+MAKE+KIDS;document.head.append(s)}
 root.className='ob';root.innerHTML=`<canvas aria-label="تحدي القفز"></canvas>
 <div class="obTop"><button class="obIcon" data-ob="home" aria-label="القائمة">${icon('home')}</button><span class="obPill" data-name></span><span class="obGap"></span><span class="obPill" data-gold><i></i><span data-coins dir="ltr"></span></span><button class="obPill" data-ob="crowd" aria-label="ربعك">${icon('pals')}<span data-crowd>ربعك</span></button><button class="obIcon" data-ob="talk" aria-label="عبارات">${icon('talk')}</button><button class="obIcon" data-ob="again" aria-label="من البداية">${icon('again')}</button><button class="obIcon" data-ob="sound" aria-label="الصوت"></button></div>
 <div class="obWay"><b></b></div><div class="obTip" role="status"></div><div class="obHint">اسحب هني عشان تمشي</div><div class="obStick"><b></b></div><button class="obJump">اقفز</button><div class="obSay">${PHRASES.map((p,i)=>`<button data-ob="say${i}">${p}</button>`).join('')}</div><div class="obCount" aria-live="assertive"></div><div class="obMake">${PANEL}</div><div class="obCard"><div></div></div>`;
 const $=q=>root.querySelector(q),cv=$('canvas'),stop=new AbortController(),on=(el,ev,fn,o)=>el.addEventListener(ev,fn,{signal:stop.signal,...o});
 let gl;try{gl=new T.WebGLRenderer({canvas:cv,antialias:true,powerPreference:'high-performance'})}catch{$('.obCard').classList.add('on');$('.obCard>div').innerHTML='<p>📵</p>';$('.obCard>div').dispatchEvent(new CustomEvent('no3d',{bubbles:true}));return{dead:true,close(){stop.abort();root.innerHTML=''}}}
 let dpr=Math.min(2,devicePixelRatio||1);

 // ---------- مواد وأشكال مشتركة ----------
 const steps=new T.DataTexture(new Uint8Array([118,190,255]),3,1,T.RedFormat);steps.needsUpdate=true;
 const mats=new Map(),toon=(c,o)=>{const k=c+JSON.stringify(o||0);if(!mats.has(k))mats.set(k,new T.MeshToonMaterial({color:c,gradientMap:steps,...o}));return mats.get(k)},flat=(c,o)=>{const k='f'+c+JSON.stringify(o||0);if(!mats.has(k))mats.set(k,new T.MeshBasicMaterial({color:c,...o}));return mats.get(k)};
 const ink=flat('#241038',{side:T.BackSide}),geos=new Map(),geo=(k,f)=>{if(!geos.has(k))geos.set(k,f());return geos.get(k)};
 const ball=geo('ball',()=>new T.SphereGeometry(1,24,18)),small=geo('small',()=>new T.SphereGeometry(1,12,9)),pill=geo('pill',()=>new T.CapsuleGeometry(1,1,6,14)),cone=geo('cone',()=>new T.ConeGeometry(1,1,18)),tube=geo('tube',()=>new T.CylinderGeometry(1,1,1,18));
 // بلاطة بحواف مدوّرة، سطحها عند صفر.
 const slab=(w,d,h,r,b=.12)=>geo(['slab',w,d,h,r,b].join(),()=>{
  const s=new T.Shape(),x=w/2-b,y=d/2-b,q=Math.min(r,x,y);b=Math.min(b,h/2-.01);
  s.moveTo(-x+q,-y);s.lineTo(x-q,-y);s.quadraticCurveTo(x,-y,x,-y+q);s.lineTo(x,y-q);s.quadraticCurveTo(x,y,x-q,y);s.lineTo(-x+q,y);s.quadraticCurveTo(-x,y,-x,y-q);s.lineTo(-x,-y+q);s.quadraticCurveTo(-x,-y,-x+q,-y);
  const g=new T.ExtrudeGeometry(s,{depth:h-2*b,bevelThickness:b,bevelSize:b,bevelSegments:3,curveSegments:8});g.rotateX(-PI/2);g.translate(0,-(h-b),0);return g});
 const puck=(r,h,b=.12)=>geo(['puck',r,h,b].join(),()=>{const p=[];p.push(new T.Vector2(0,-h));for(let i=0;i<=5;i++){const a=-PI/2+i/5*PI/2;p.push(new T.Vector2(r-b+Math.cos(a)*b,-h+b+Math.sin(a)*b))}for(let i=0;i<=5;i++){const a=i/5*PI/2;p.push(new T.Vector2(r-b+Math.cos(a)*b,-b+Math.sin(a)*b))}p.push(new T.Vector2(0,0));return new T.LatheGeometry(p,40)});
 const mesh=(g,m,to,x=0,y=0,z=0,sx=1,sy=sx,sz=sx)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);o.scale.set(sx,sy,sz);to.add(o);return o};
 const lined=(g,m,to,x,y,z,sx,sy=sx,sz=sx,line=.035)=>{const o=mesh(g,m,to,x,y,z,sx,sy,sz);const k=mesh(g,ink,o);k.scale.set(1+line/sx,1+line/sy,1+line/sz);return o};
 const paint=(k,w,h,f)=>geo('t'+k,()=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;return t});
 const stripes=paint('stripes',64,64,(c,w)=>{c.fillStyle='#fff7ee';c.fillRect(0,0,w,w);c.fillStyle='#ff3f7f';for(let i=-1;i<2;i++){c.beginPath();c.moveTo(i*w,0);c.lineTo(i*w+w/2,0);c.lineTo(i*w+w*1.5,w);c.lineTo(i*w+w,w);c.fill()}});
 const swirl=paint('swirl',256,256,(c,w)=>{c.fillStyle='#fff4e4';c.fillRect(0,0,w,w);for(let k=0;k<6;k++){c.fillStyle=k%2?'#ff5b98':'#ffd23f';c.beginPath();c.moveTo(w/2,w/2);for(let i=0;i<=40;i++){const r=i/40*w*.72,a=k/6*TAU+i/40*2.4;c.lineTo(w/2+Math.cos(a)*r,w/2+Math.sin(a)*r)}for(let i=40;i>=0;i--){const r=i/40*w*.72,a=(k+.55)/6*TAU+i/40*2.4;c.lineTo(w/2+Math.cos(a)*r,w/2+Math.sin(a)*r)}c.fill()}});
 const blob=paint('blob',64,64,(c,w)=>{const g=c.createRadialGradient(32,32,4,32,32,31);g.addColorStop(0,'#1b0830cc');g.addColorStop(.7,'#1b083088');g.addColorStop(1,'#1b083000');c.fillStyle=g;c.fillRect(0,0,w,w)});

 const scene=new T.Scene(),cam=new T.PerspectiveCamera(60,1,.1,320),sun=new T.DirectionalLight('#fff4dd',1.5),fill=new T.HemisphereLight('#ffffff','#b48bff',1.5);
 sun.position.set(6,14,9);scene.add(sun,fill);
 const skyMat=new T.ShaderMaterial({side:T.BackSide,depthWrite:false,fog:false,uniforms:{a:{value:new T.Color()},b:{value:new T.Color()},c:{value:new T.Color()}},vertexShader:'varying vec3 v;void main(){v=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform vec3 a,b,c;varying vec3 v;void main(){float h=normalize(v).y;vec3 k=mix(c,b,smoothstep(-.04,.2,h));k=mix(k,a,smoothstep(.16,.75,h));gl_FragColor=vec4(k,1.);\n#include <colorspace_fragment>\n}'});
 const sky=mesh(new T.SphereGeometry(240,24,16),skyMat,scene);sky.renderOrder=-2;
 const seaMat=new T.ShaderMaterial({uniforms:{t:{value:0},a:{value:new T.Color()},b:{value:new T.Color()},c:{value:new T.Color()},f:{value:new T.Color()}},vertexShader:'uniform float t;varying vec3 w;void main(){vec4 q=modelMatrix*vec4(position,1.);q.y+=sin(q.x*.33+t)*.28+sin(q.z*.4-t*1.2)*.28;w=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}',
  fragmentShader:'uniform float t;uniform vec3 a,b,c,f;varying vec3 w;void main(){float k=sin(w.x*.55+sin(w.z*.4+t*.7)*1.5)+sin(w.z*.6+sin(w.x*.35-t*.6)*1.6);vec3 m=mix(a,b,smoothstep(-1.4,1.1,k));m=mix(m,f,smoothstep(1.62,1.7,k)*.65);float d=length(w-cameraPosition);gl_FragColor=vec4(mix(m,c,smoothstep(38.,125.,d)),1.);\n#include <colorspace_fragment>\n}'});
 const sea=mesh(new T.PlaneGeometry(300,300,70,70).rotateX(-PI/2),seaMat,scene,0,SEA-.4,0);

 // ---------- الشخصية: نفس بطل اللعبة ولبس القطوة ----------
 const kid=new T.Group(),bodyG=new T.Group();scene.add(kid);kid.add(bodyG);
 const dark=flat('#241038'),{legs,arms,head,eyes,tail,pet:petColor,petk,grow,tick}=makeKid(T,{mesh,lined,toon,flat,paint,steps,ball,small,pill,cone,tube},wear,bodyG);
 const pet=new T.Group();scene.add(pet);const petKit={mesh,lined,toon,flat,ball,small,cone,tube};makePet(T,petKit,{pet:petColor,petk,grow},pet);
 const shade=mesh(new T.CircleGeometry(.5,24).rotateX(-PI/2),new T.MeshBasicMaterial({map:blob,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4}),scene),petShade=mesh(shade.geometry,shade.material,scene);
 const ring=mesh(new T.RingGeometry(.42,.5,30).rotateX(-PI/2),new T.MeshBasicMaterial({color:'#ffffff',transparent:true,opacity:.75,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-5}),scene);

 // رذاذ ولمعات، كلها بشبكة وحدة.
 const N=90,bits=new T.InstancedMesh(small,new T.MeshBasicMaterial({color:'#ffffff'}),N),dust=Array.from({length:N},()=>({life:0})),M=new T.Matrix4(),Q=new T.Quaternion(),V=new T.Vector3(),W=new T.Vector3(),C=new T.Color();bits.frustumCulled=false;scene.add(bits);let bit=0;
 const burst=(x,y,z,n,cols,o={})=>{for(let i=0;i<n;i++){const d=dust[bit],a=Math.random()*TAU,s=(o.spread??2.4)*(.4+Math.random()*.7);Object.assign(d,{x,y,z,vx:Math.cos(a)*s,vz:Math.sin(a)*s,vy:(o.up??2.5)*(.5+Math.random()*.7),life:o.life??.6,full:o.life??.6,size:(o.size??.1)*(.6+Math.random()*.8),g:o.g??8});bits.setColorAt(bit,C.set(cols[i%cols.length]));bit=(bit+1)%N}if(bits.instanceColor)bits.instanceColor.needsUpdate=true};

 // ---------- بناء المرحلة ----------
 const X=extras(T,{mesh,lined,toon,flat,slab,puck,ball,small,tube,cone,geo,paint,steps,stripes,swirl});let view=null;
 let w=null,no=0,stage=null,parts=[],coins=[],giants=[],look=LOOK.day,flags=[],gate=null,town=false,place=null;
 function giant(kind,to,k=1){
  const g=new T.Group(),e=[];to.add(g);g.scale.setScalar(k);
  if(kind==='mud'){
   const a=toon('#8a5533'),d=toon('#6a3f25'),l=toon('#c08a58');
   lined(slab(5,3.6,4.6,.9,.5),d,g,0,1.4,0,1,1,1,.02);lined(slab(6.4,4.6,5,1.2,.6),a,g,0,6,0,1,1,1,.02);mesh(slab(5.9,4.1,.5,1,.2),l,g,0,6.12,0);
   for(let i=0;i<6;i++){const s=mesh(cone,toon(i%2?'#99ce61':'#7db54b'),g,-2.2+i*.88,6.7+(i%2)*.25,.3-(i%3)*.5,.55,1.4+(i%2)*.5,.55);s.rotation.z=(i-2.5)*-.12}
   mesh(ball,toon('#5ef0bf',{emissive:'#1d8a6a'}),g,0,-.6,1.75,.75,.75,.4);
   for(const s of [-1,1]){mesh(ball,flat('#fff9ee'),g,s*1.35,3.9,2.1,.95,1.05,.5);e.push(mesh(ball,dark,g,s*1.35,3.9,2.5,.42,.5,.22));const b=mesh(slab(1.9,.5,.45,.2,.1),d,g,s*1.4,5.25,2.5);b.rotation.z=s*.22}
   const m=mesh(geo('mouth',()=>new T.TorusGeometry(.7,.13,8,20,PI)),dark,g,0,2.2,2.36);m.rotation.z=PI;
  }else{
   const a=toon('#c98b5b'),l=toon('#f3cfa4');lined(ball,a,g,0,0,0,4.2,4.4,3.6,.12);mesh(ball,l,g,0,-.2,1.3,2.9,3.2,2.6);lined(ball,a,g,0,6,0,3.4,3,3,.12);
   for(const s of [-1,1]){lined(ball,a,g,s*2.6,8.3,0,1.2,1.2,.8,.1);mesh(ball,toon('#ff9ecb'),g,s*2.6,8.3,.45,.75,.75,.5);lined(ball,a,g,s*4,1.4,1.3,1.2,2.2,1.2,.1);mesh(ball,flat('#fff9ee'),g,s*1.2,6.5,2.55,.66,.75,.35);e.push(mesh(ball,dark,g,s*1.2,6.5,2.85,.32,.4,.16));mesh(ball,toon('#ff9ab5'),g,s*2.1,5.4,2.35,.5,.3,.3)}
   mesh(ball,l,g,0,5.2,2.4,1.25,.95,.9);mesh(ball,dark,g,0,5.65,3.2,.38,.26,.2);
  }
  giants.push({g,eyes:e.map(m=>({m,x:m.position.x,y:m.position.y}))});return g
 }
 function clear(){if(stage){scene.remove(stage);stage.traverse(o=>{if(o.isInstancedMesh)o.dispose()})}stage=new T.Group();scene.add(stage);parts=[];coins=[];giants=[];flags=[];gate=null;place=null;view=null}
 const rand=n=>()=>((n=Math.imul(n^n>>>15,1|n)+0x6D2B79F5|0)>>>0)/4294967296;
 function platform(o,i,r){
  const g=new T.Group(),box=o.kind==='box',h=o.island?1.6:1,ice=o.island?look.isle:look.ice[i%look.ice.length],inner=new T.Group();g.add(inner);stage.add(g);
  if(o.slide){X.slide(o,inner);parts.push({o,i,g,inner,shake:0,bob:0});return}
  if(o.lift){parts.push({o,i,g,inner,shake:0,bob:0,air:X.balloon(o,inner)});return}
  const top=o.color||(o.fade?'#ffe37a':o.spring?'#ff4fa3':o.gun?'#ffd23f':ice);
  mesh(box?slab(o.w-.16,o.d-.16,h,o.island?1.4:.45):puck(o.r-.08,h),toon(look.base),inner,0,-.04,0);
  mesh(box?slab(o.w,o.d,.34,o.island?1.5:.5,.14):puck(o.r,.34,.14),toon(top),inner);
  if(o.island){mesh(cone,toon(look.under),inner,0,-h-1.4,0,Math.min(o.w,o.d)*.42,3,Math.min(o.w,o.d)*.42).rotation.x=PI}
  // تنقيط السلايم من الحافة.
  const pts=[],put=(x,z)=>pts.push([x,z]);
  if(box){for(let x=-o.w/2+.45;x<=o.w/2-.4;x+=.52)put(x,o.d/2-.12),put(x,-o.d/2+.12);for(let z=-o.d/2+.6;z<=o.d/2-.5;z+=.52)put(o.w/2-.12,z),put(-o.w/2+.12,z)}else for(let a=0;a<TAU-.01;a+=TAU/Math.round(o.r*(o.bare?4:11)))put(Math.cos(a)*(o.r-.12),Math.sin(a)*(o.r-.12));
  const d=new T.InstancedMesh(small,toon(top),pts.length);pts.forEach(([x,z],k)=>{const l=.2+r()*r()*.5;M.compose(V.set(x,-.13-l,z),Q.identity(),W.set(.17,l,.17));d.setMatrixAt(k,M)});inner.add(d);
  const part={o,i,g,inner,shake:0,bob:0};if(o.gun)part.gun=X.gun(o,w.path[i+1],inner);if(o.jets)part.jets=o.jets.map(j=>X.jet(o,j,stage));
  if(o.fade)for(const s of [-1,1]){const c=mesh(slab(.12,1.3,.05,.05,.02),toon('#d59a1c'),inner,s*.4,.03,s*.2);c.rotation.y=s*.7}
  if(o.spring){part.pad=mesh(puck(o.r*.72,.3,.12),toon('#ffd23f'),inner,0,.24,0);mesh(puck(o.r*.4,.1,.04),toon('#ff4fa3'),part.pad,0,.05,0)}
  if(o.spin){const [l]=o.spin;part.bar=new T.Group();g.add(part.bar);const m=geo('barMat'+l,()=>{const t=stripes.clone();t.repeat.set(1,l*1.3);t.needsUpdate=true;return new T.MeshToonMaterial({map:t,gradientMap:steps})}),b=mesh(tube,m,part.bar,0,.5,0,.2,l*2,.2);b.rotation.z=PI/2;for(const s of [-1,1])lined(ball,toon('#ffd23f'),part.bar,s*l,.5,0,.3);lined(tube,toon('#ffd23f'),g,0,.42,0,.34,.86,.34);lined(ball,toon('#ff4fa3'),g,0,.95,0,.36)}
  if(o.check){const f=new T.Group();f.position.set(o.w/2-.7,0,o.d/2-.7);inner.add(f);mesh(tube,toon('#fff6fb'),f,0,1.1,0,.06,2.2,.06);mesh(ball,toon('#ffd23f'),f,0,2.25,0,.14);const c=mesh(slab(1.1,.1,.7,.05,.04),toon('#cfc3dd').clone(),f,-.6,2.05,0);flags.push({i,f,c,up:0})}
  if(o.goal){
   gate=new T.Group();g.add(gate);const m=toon('#5ef0bf');lined(geo('gate',()=>new T.TorusGeometry(1.65,.3,14,40,PI)),m,gate,0,.9,0,1,1,1,.02);for(const s of [-1,1]){lined(tube,m,gate,s*1.65,.45,0,.3,.95,.3);lined(ball,m,gate,s*1.65,0,0,.52,.24,.52)}
   for(let k=0;k<7;k++){const a=.35+k*.41;mesh(small,m,gate,Math.cos(a)*1.42,.72+Math.sin(a)*1.42,0,.13,.3+(k%3)*.13,.13)}
   gate.star=lined(geo('gateStar',()=>{const s=new T.Shape();for(let k=0;k<10;k++){const a=k/10*TAU+PI/2,q=k%2?.3:.68;s[k?'lineTo':'moveTo'](Math.cos(a)*q,Math.sin(a)*q)}return new T.ExtrudeGeometry(s,{depth:.16,bevelThickness:.08,bevelSize:.08,bevelSegments:2}).translate(0,0,-.08)}),toon('#ffd23f',{emissive:'#8a5a00'}),gate,0,3.45,0,1,1,1,.05);
   const n=w.path[i-1];gate.rotation.y=Math.atan2(n.x-o.x,n.z-o.z)
  }
  if(o.island&&!o.check&&!o.bare){[[-.4,-.36],[.4,-.36],[-.4,.36]].slice(0,o.goal?2:3).forEach(([a,b],k)=>{const c=['#ffd23f','#8fe3ff','#ff7fbe'][k];lined(ball,toon(c),inner,a*o.w,.02,b*o.d,.42+k*.06,.5+k*.08,.42+k*.06,.03)})}
  for(const [x,z,s] of o.fists||[]){
   const f=new T.Group();stage.add(f);lined(slab(FIST.w,FIST.w,FIST.h,.7,.3),toon('#8a5533'),f,0,FIST.h,0,1,1,1,.02);for(let k=0;k<3;k++)mesh(ball,toon('#6a3f25'),f,-.8+k*.8,.42,FIST.w/2-.12,.34,.36,.24);
   const arm=lined(tube,toon('#6a3f25'),stage,0,0,0,.62,1,.62,.04),mark=mesh(geo('fistMark',()=>new T.PlaneGeometry(FIST.w,FIST.w).rotateX(-PI/2)),new T.MeshBasicMaterial({color:'#ff2d55',transparent:true,opacity:0,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3}),stage,x,o.y+.02,z);
   (part.fists||(part.fists=[])).push({f,arm,mark,x,z,s,from:null})
  }
  if(o.giant){const [x,z,a]=o.giant,b=giant('mud',stage,1.05);b.position.set(x,o.y-1.6,z);b.rotation.y=a;if(w.stage.made)mesh(tube,toon(look.under),stage,x,(o.y+SEA-6)/2,z,3.3,o.y+4-SEA-3,3.3);b.updateMatrixWorld();part.fists.forEach((f,k)=>{const j=(k?1:-1)*2.9;f.from=b.localToWorld(new T.Vector3(j,.1,.9));lined(ball,toon('#8a5533'),b,j,.1,.6,1.05,1.05,1.05,.1)})}
  parts.push(part)
 }
 const starGeo=geo('coinStar',()=>{const s=new T.Shape();for(let k=0;k<10;k++){const a=k/10*TAU+PI/2,q=k%2?.09:.2;s[k?'lineTo':'moveTo'](Math.cos(a)*q,Math.sin(a)*q)}return new T.ShapeGeometry(s)}),coinGeo=geo('coin',()=>new T.CylinderGeometry(.34,.34,.09,24).rotateX(PI/2));
 function scenery(kind,r){
  const made=!!w.stage.made,mid=made?{x:0,z:-40}:w.path[Math.floor(w.path.length/2)],end=made?{x:0,z:-80}:w.path.at(-1),near=(x,z,d)=>w.path.some(o=>Math.hypot(o.x-x,o.z-z)<d);
  if(kind!=='night'){
   const n=70,c=new T.InstancedMesh(small,flat({day:'#ffffff',lava:'#6a3044',candy:'#ffe0f2'}[kind]||'#ffe3d2',{fog:false}),n);let k=0;while(k<n){const a=r()*TAU,d=70+r()*70,x=end.x/2+Math.cos(a)*d,z=end.z/2+Math.sin(a)*d,y=9+r()*26,s=2.4+r()*2.4;for(let j=0;j<5&&k<n;j++,k++){M.compose(V.set(x+(j-2)*s*.85,y+(j%2)*s*.3,z+(r()-.5)*s),Q.identity(),W.setScalar(s*(j===2?1.15:.75)).multiply(new T.Vector3(1,.72,1)));c.setMatrixAt(k,M)}}stage.add(c)
  }else{const p=new Float32Array(900);for(let i=0;i<300;i++){const a=r()*TAU,h=.12+r()*.85,q=Math.sqrt(1-h*h);p.set([Math.cos(a)*q*200,h*200,Math.sin(a)*q*200],i*3)}const g=geo('night'+made,()=>new T.BufferGeometry().setAttribute('position',new T.BufferAttribute(p,3))),s=new T.Points(g,geo('nightMat',()=>new T.PointsMaterial({color:'#fff3c4',size:2.2,sizeAttenuation:false,fog:false})));stage.add(s);mesh(ball,flat('#fff0c2',{fog:false}),stage,60,62,-150,11)}
  if(kind==='lava'||kind==='candy'){view=X[kind==='lava'?'volcano':'sweets'](w.path,made,r,look,stage);return}
  // حول مرحلة الطفل: نفس المناظر، على طول الطريق وبعيد عنه.
  if(made){for(let i=0;i<14;i++){const s=2+r()*2.4,x=(i%2?1:-1)*(13+r()*13),z=4-i*8.5,h=9+r()*7,q=-Math.atan2(-x,8);if(near(x,z,9))continue;if(kind==='sunset'){mesh(tube,toon('#fff6ee'),stage,x,SEA+h/2,z,.42,h,.42);const l=mesh(tube,geo('lol',()=>new T.MeshToonMaterial({map:swirl,gradientMap:steps})),stage,x,SEA+h+2.6,z,3.4,.9,3.4);l.rotation.set(PI/2,0,q);giants.push({lolly:l})}else{mesh(ball,toon(look.under),stage,x,SEA-.6,z,s*1.5,s,s*1.5);mesh(ball,toon(look.ice[i%look.ice.length]),stage,x,SEA+s*.35,z,s*1.25,s*.75,s*1.25)}}
   if(kind==='day')for(const [x,z,k,a] of [[-23,-26,1.6,.9],[27,-58,1.3,-1]])if(!near(x,z,12)){const g=giant('teddy',stage,k);g.position.set(x,-3,z);g.rotation.y=a}return}
  if(kind==='day'){const g=giant('teddy',stage,1.7);g.position.set(-21,-3,-36);g.rotation.y=.9;const b=giant('teddy',stage,1.1);b.position.set(33,-3,-28);b.rotation.y=-1}
  // جزر وحلاوة بعيدة تعطي عمق.
  for(let i=0;i<9;i++){const a=i/9*TAU+.3,d=24+r()*18,x=mid.x+Math.cos(a)*d,z=mid.z+Math.sin(a)*d;if(near(x,z,11)||kind==='day'&&Math.hypot(x+21,z+36)<14)continue;
   if(kind==='sunset'){const h=9+r()*9;mesh(tube,toon('#fff6ee'),stage,x,SEA+h/2,z,.42,h,.42);const l=mesh(tube,geo('lol',()=>new T.MeshToonMaterial({map:swirl,gradientMap:steps})),stage,x,SEA+h+2.6,z,3.4,.9,3.4);l.rotation.set(PI/2,0,0);l.rotation.z=-Math.atan2(mid.x-x,mid.z-z);giants.push({lolly:l,s:r()*9})}
   else{const s=2+r()*2.6;mesh(ball,toon(look.under),stage,x,SEA-.6,z,s*1.5,s,s*1.5);mesh(ball,toon(look.ice[i%look.ice.length]),stage,x,SEA+s*.35,z,s*1.25,s*.75,s*1.25)}}
 }
 function load(n){
  no=n;town=n==='city';root.classList.toggle('city',town);const made=town?null:madeStage(n);w=new World(town?CITY:made||n);look=LOOK[w.stage.sky];clear();const r=rand((town?7:made?3:n)*97+5);
  skyMat.uniforms.a.value.set(look.top);skyMat.uniforms.b.value.set(look.mid);skyMat.uniforms.c.value.set(look.low);seaMat.uniforms.a.value.set(look.sea[0]);seaMat.uniforms.b.value.set(look.sea[1]);seaMat.uniforms.c.value.set(look.low);seaMat.uniforms.f.value.set(look.foam||'#ffffff');
  scene.fog=new T.Fog(look.low,45,150);sun.intensity=look.light;fill.intensity=look.fill;
  w.path.forEach((o,i)=>platform(o,i,r));scenery(w.stage.sky,r);if(town)place=buildCity(T,{mesh,lined,toon,flat,slab,puck,ball,small,tube,cone,geo,paint,steps,stripes,swirl,giant},stage);
  for(const c of w.coins){const g=new T.Group();lined(coinGeo,toon('#ffd23f',{emissive:'#7a4b00'}),g,0,0,0,1,1,1,.05);for(const s of [-1,1]){const k=mesh(starGeo,flat('#fff6cf'),g,0,0,s*.052);if(s<0)k.rotation.y=PI}stage.add(g);coins.push({c,g,pop:0})}
  yaw=w.heading()??PI;drag=0;camY=0;seat=null;tape=!town&&!made&&!race?.on?new Steps():null;if(spook&&(n!==spook.v.stage||race))unhaunt();petAt.set(-.8,0,1.8);$('[data-name]').textContent=town?CITY.name:made?tried?.kid?'🌍 '+tried.kid.nick:'🔨 '+w.stage.name:`${n+1}. ${w.stage.name}`;shown='';tipFor=-1;hud()
 }

 // ---------- أصوات قصيرة ----------
 let ac=null,quiet=muted??false;if(muted===null)try{quiet=localStorage.getItem('sg-obby-quiet')==='1'}catch{}
 const tone=(f,to,len,type='sine',v=.12,wait=0)=>{if(quiet||!ac)return;const t=ac.currentTime+wait,o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(Math.max(30,to),t+len);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+.012);g.gain.exponentialRampToValueAtTime(.0001,t+len);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+len+.02)};
 const wake=()=>{try{ac||(ac=new (window.AudioContext||window.webkitAudioContext)());if(ac.state!=='running')ac.resume().catch(()=>{})}catch{}};
 const SFX={jump:()=>tone(300,620,.16,'triangle'),boost:()=>{tone(240,900,.24,'sine',.16);tone(480,1300,.2,'triangle',.07,.04)},land:()=>tone(170,80,.09,'sine',.14),coin:()=>{tone(880,990,.07,'square',.04);tone(1320,1400,.13,'square',.04,.06)},spring:()=>tone(180,760,.32,'triangle',.18),crack:()=>tone(420,240,.1,'square',.03),gone:()=>tone(260,70,.25,'sawtooth',.04),hit:()=>tone(200,90,.18,'square',.07),slam:()=>{const d=Math.hypot(w.p.x-cue.x,w.p.z-cue.z);if(d<14)tone(110,36,.3,'sine',.3*(1-d/16))},squash:()=>tone(160,40,.34,'sawtooth',.12),splash:()=>{tone(500,90,.32,'sine',.16);tone(220,60,.3,'triangle',.1,.06)},check:()=>[523,659,784].forEach((f,i)=>tone(f,f,.16,'triangle',.11,i*.09)),win:()=>[523,659,784,1047,1319].forEach((f,i)=>tone(f,f,.24,'triangle',.13,i*.11)),back:()=>tone(330,520,.12,'triangle',.07),
  load:()=>{tone(180,620,.85,'triangle',.1);for(let i=0;i<6;i++)tone(900,700,.04,'square',.03,i*.14)},fire:()=>{tone(150,38,.42,'sine',.32);tone(900,240,.3,'triangle',.1);tone(300,1200,.7,'sine',.05,.08)},lift:()=>{tone(220,440,1,'sine',.1);tone(330,660,1,'triangle',.05,.1)},slide:()=>{tone(420,1100,.45,'triangle',.09);tone(1100,320,.8,'triangle',.09,.45)},jet:e=>{const d=Math.hypot(w.p.x-e.x,w.p.z-e.z);if(d<13)tone(90,300,.3,'sawtooth',.07*(1-d/14))},burn:()=>{tone(620,90,.35,'sawtooth',.08);tone(240,60,.3,'sine',.14)}};
 let cue={x:0,z:0};

 // ---------- التحكم ----------
 const keys={},J={id:null,x:0,y:0,dx:0,dy:0},D={id:null,x:0};let lobby=false,press=false,yaw=PI,drag=0,idle=0,playing=false,camY=0,seat=null,shown='',tipFor=-1;const petAt=new T.Vector3(),stick=$('.obStick'),knob=$('.obStick b'),jump=$('.obJump');
 on(cv,'pointerdown',e=>{if(!playing)return;wake();try{cv.setPointerCapture(e.pointerId)}catch{}
  if(e.clientX<innerWidth*.55&&J.id===null){J.id=e.pointerId;J.x=e.clientX;J.y=e.clientY;J.dx=J.dy=0;stick.style.cssText=`display:block;left:${e.clientX}px;top:${e.clientY}px`;knob.style.transform='';$('.obHint').style.display='none'}
  else if(D.id===null){D.id=e.pointerId;D.x=e.clientX}});
 on(cv,'pointermove',e=>{if(e.pointerId===J.id){const a=e.clientX-J.x,b=e.clientY-J.y,d=Math.hypot(a,b)||1,k=Math.min(1,d/50);J.dx=a/d*k;J.dy=b/d*k;knob.style.transform=`translate(${J.dx*46}px,${J.dy*46}px)`}else if(e.pointerId===D.id){drag-=(e.clientX-D.x)*.007;D.x=e.clientX;idle=1.4}});
 const lift=e=>{if(e.pointerId===J.id){J.id=null;J.dx=J.dy=0;stick.style.display='none'}if(e.pointerId===D.id)D.id=null};on(cv,'pointerup',lift);on(cv,'pointercancel',lift);
 on(jump,'pointerdown',e=>{e.preventDefault();wake();press=true;jump.classList.add('on');try{jump.setPointerCapture(e.pointerId)}catch{}});for(const v of ['pointerup','pointercancel','lostpointercapture'])on(jump,v,()=>jump.classList.remove('on'));
 const KEY={ArrowUp:'u',KeyW:'u',ArrowDown:'d',KeyS:'d',ArrowLeft:'l',KeyA:'l',ArrowRight:'r',KeyD:'r'};
 on(window,'keydown',e=>{if(!playing)return;if(e.code==='Space'){if(!e.repeat){press=true;wake()}e.preventDefault()}else if(KEY[e.code]){keys[KEY[e.code]]=1;e.preventDefault()}});on(window,'keyup',e=>{if(KEY[e.code])keys[KEY[e.code]]=0});on(window,'blur',()=>{for(const k in keys)keys[k]=0;J.id=null;J.dx=J.dy=0;stick.style.display='none'});
 on(document,'gesturestart',e=>e.preventDefault());on(root,'contextmenu',e=>e.preventDefault());on(document,'visibilitychange',()=>{last=0;link?.look(!document.hidden)});on(window,'pagehide',()=>link?.look(false));

 // ---------- الواجهة ----------
 const say=t=>{const e=$('.obTip');if(t)e.textContent=t;e.classList.toggle('on',!!t)};
 function hud(){if(town)return;const s=w.got+' / '+w.coins.length;if(s!==shown){shown=s;$('[data-coins]').textContent=s}$('.obWay b').style.width=w.node/(w.path.length-1)*100+'%';if(tipFor!==w.node){tipFor=w.node;clearTimeout(hud.t);say(w.path[w.node].tip||'');if(w.path[w.node].tip)hud.t=setTimeout(()=>say(''),6500)}}
 const sound=()=>{$('[data-ob=sound]').innerHTML=icon(quiet?'off':'on');$('[data-ob=sound]').setAttribute('aria-pressed',String(!quiet))};
 function card(html,home){root.classList.toggle('play',!html);$('.obCard').classList.remove('kids');$('.obCard').classList.toggle('menu',!!home||w?.won);lobby=!!home;playing=!html;$('.obCard').classList.toggle('on',!!html);if(html)$('.obCard>div').innerHTML=html}
 // المراحل اللي بناها العيال تنفتح من القايمة أو من «مراحلي»: نرجع للي جينا منها.
 let kidsFrom='',ended=null;
 function menu(){kidsFrom='';race=null;tried=null;closeMaker();root.classList.remove('race');load(0);const back=held||city?.open;card(`<h1>تحدي القفز</h1><p class="obSub">نط فوق الجزر، ولا تطيح بالسلايم!</p><button class="obBig" data-ob="go0">العب</button><div class="${friends&&!held?'obDuo':''}">${friends&&!held?'<button class="obBig obPal" data-ob="pals">👫 العب مع ربعك</button>':''}<button class="obBig obMine" data-ob="mine" data-say="b-build">${hammer} ابنِ مرحلتك</button></div>${kids&&!held?'<button class="obBig obSky" data-ob="kids">🌍 مراحل العيال</button>':''}<div class="obPick obWorlds">${STAGES.map((s,i)=>`<button data-ob="go${i}" data-say="s-${i}" aria-label="${s.name}"><em>${s.pic}</em><span>${s.name}</span>${+stars()[i]?`<i aria-label="${stars()[i]} نجوم">${'★'.repeat(+stars()[i])}</i>`:''}</button>`).join('')}</div>${back?'<button class="obLess" data-ob="city" style="margin-top:10px">ارجع للمدينة</button>':onHome?'<button class="obLess" data-ob="leave" style="margin-top:10px">رجوع</button>':''}`,true)}
 // شبح صاحبي بالمرحلة: جسمه يشف ويمشي مثل ما مشى. والمراحل الأصلية بس تتسجل.
 let tape=null,dare=null,spook=null;
 function unhaunt(){if(!spook)return;unlabel(spook.tag);scene.remove(spook.g);spook.free();spook=null}
 function hauntBy(v){unhaunt();const g=new T.Group(),body=new T.Group();g.add(body);scene.add(g);const parts=makeKid(T,{mesh,lined,toon,flat,paint,steps,ball,small,pill,cone,tube},v.look||{},body),free=haunt(g);const tag=label('👻 '+(v.nick||''),'#d9c6ff');tag.position.y=1.95;g.add(tag);spook={v,g,body,parts,free,tag,list:openSteps(v.path),at:[0,0,0]}}
 function drift(dt){
  const s=spook,p=between(s.list,w.clock)||[0,0,0],end=w.clock>=(s.list.length-1)/HZ,d=[0,1,2].map(i=>(p[i]-s.at[i])/Math.max(.004,dt)),run=end?0:Math.min(1,Math.hypot(d[0],d[2])/6),air=!end&&Math.abs(d[1])>1.2;s.at=p;s.g.visible=!lobby&&no===s.v.stage;
  if(run>.1)s.body.rotation.y+=turn(s.body.rotation.y,Math.atan2(d[0],d[2]))*ease(12,dt);s.g.position.set(p[0]+(w.clock<1.2?.9*(1-w.clock/1.2):0),p[1],p[2]);const st=time*13;s.parts.legs.forEach((l,i)=>l.rotation.x=air?(i?.7:-.5):Math.sin(st+i*PI)*run*.95);s.parts.arms.forEach((a,i)=>{const q=i?1:-1;a.rotation.x=air||end?0:Math.sin(st+i*PI+PI)*run*.9;a.rotation.z=mix(a.rotation.z,end?q*(2.3+Math.sin(time*9)*.4):air?q*2.1:q*.25,ease(16,dt))});s.body.position.y=end?Math.abs(Math.sin(time*7))*.32:0;s.parts.tick(time,run)
 }
 const starRow=(all,clean)=>`<div class="obStars">${[[1,'وصلت'],[all,'كل الذهب'],[clean,'بدون طيحة']].map(([y,t])=>`<div class="${y?'on':''}">${icon('star')}<span>${t}</span></div>`).join('')}</div>`;
 function result(){
  const all=w.got===w.coins.length,clean=!w.falls,s=Math.round(w.clock);if(w.stage.made)return madeResult(starRow(all,clean),s);
  const end=no===STAGES.length-1,mine=tape&&{game:'obby',stage:no,seed:0,score:fast(w.clock),path:tape.s},gain=onFinish?.({stage:no,stars:1+all+clean,seconds:s,tape:mine})||[];dare=mine;
  card(`<h2>${end?'خلصت التحدي!':'وصلت!'}</h2>${starRow(all,clean)}<p>الذهب ${w.got} من ${w.coins.length} · الوقت ${Math.floor(s/60)}:${String(s%60).padStart(2,'0')} · الطيحات ${w.falls}</p><p class="obGain"></p>${end?'':`<button class="obBig" data-ob="go${no+1}">المرحلة الجاية</button>`}${mine&&onDare?'<button class="obBig obGhost" data-ob="dare" data-say="du-send">👻 تحدّى صاحبك</button>':''}${end?`<button class="obBig" data-ob="go${no}">عيدها</button><button class="obLess" data-ob="home">رجوع</button>`:`<div class="obTwo"><button class="obLess" data-ob="go${no}">عيدها</button><button class="obLess" data-ob="home">رجوع</button></div>`}`);
  const g=$('.obGain');g.innerHTML=coined(gain);g.hidden=!gain.length;settle()
 }
 // ضغطة «اقفز» الأخيرة ما تضغط زر البطاقة.
 const settle=()=>{const c=$('.obCard');c.inert=true;setTimeout(()=>c.inert=false,500)};
 on(root,'click',e=>{const b=e.target.closest('[data-ob]');if(!b)return;wake();if(b.dataset.say)speak(b.dataset.say);const a=b.dataset.ob;if(PAL[a.replace(/\d$/,'')])PAL[a.replace(/\d$/,'')](b,+a.at(-1));else if(a.startsWith('go')){load(+a[2]);card('')}else if(a==='dare'){if(dare)onDare(dare)}else if(a==='home'){if(town)askLeave();else if(race?.on)askOut();else if(tried)tried.kid||tried.all?gallery():tried.slot<0?mine():build(tried.slot);else menu()}else if(a==='again'){load(no);card('')}else if(a==='leave')onHome?.();else if(a==='sound'){if(onSound)return onSound(b);quiet=!quiet;try{localStorage.setItem('sg-obby-quiet',quiet?'1':'0')}catch{}sound()}});

 // ---------- اللعب مع الربع ----------
 let race=null,link=null,pals=new Map(),myNick=friends?.nick||'',note='',sentAt=0,sentAs='',doneAt=0,sharing=false;
 const coined=l=>l.map(esc).join('\n').replaceAll('🪙','<sg-coin role="img" aria-label="ذهب"></sg-coin>'),esc=t=>String(t).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt()+';'),mineIn=r=>r.players.find(p=>p.id===r.me),clockNow=()=>(performance.now()-race.zero)/1000,WAIT=10;
 const face=v=>[...root.querySelectorAll('.obCard .obNote')].forEach(e=>e.textContent=v);
 function connect(t,d){
  if(held){clearTimeout(held.late);held.link.close();held=null}note='نوصلك بالغرفة…';face(note);link||(link=makeLink({url:friends.url,hello:async()=>({look:wear,maps:2,pour:1,...await friends.hello(),nick:myNick}),heard:news}));link.enter(t,d)
 }
 let asked='',opened=false;const join=code=>{if(/^\d{4}$/.test(code)&&!race)connect('enter',{code:asked=code})};
 on(root,'input',e=>{if(!e.target.matches('.obCard input[inputmode=numeric]'))return;const v=e.target.value=digits(e.target.value);if(v.length===4){e.target.blur();join(v)}});
 // باركود الغرفة: ينرسم مرة لكل رقم.
 function qr(){const box=$('.obQr'),code=race?.room.code;if(!box||!friends.draw)return;if(race.qr?.code===code){box.append(race.qr.art);return}const art=document.createElement('canvas'),r=race;friends.draw(art,code).then(()=>{r.qr={code,art};if(race===r&&$('.obQr'))$('.obQr').append(art)}).catch(()=>{})}
 // صاحب الغرفة يختار، والباقي يشوفون. نفس البطاقة قبل السباق وبعده.
 const PAL={
  // صفحة وحدة: افتح غرفة، أو امسح الكود، أو اكتب ٤ أرقام وتدخل بروحها.
  pals(b,n,again){if(link){link.leave();friends.onRoom?.(null)}clearPals();race=null;note='';card(`<h2>العب مع ربعك</h2>${again?`<button class="obBig" data-ob="rejoin" data-code="${again}">ارجع لغرفة ${again}</button>`:'<button class="obBig" data-ob="open">افتح غرفة</button>'}<p class="obOr">أو ادخل عند صاحبك</p>${friends.scan?'<button class="obBig obPal" data-ob="scan">📷 امسح الكود</button>':''}<input inputmode="numeric" autocomplete="off" maxlength="4" placeholder="اكتب الرقم" aria-label="رقم الغرفة، 4 أرقام" dir="ltr"><p class="obNote"></p><button class="obLess" data-ob="${town?'walk':'home'}">رجوع</button>`,true)},
  open(){opened=true;connect('open',town?{city:true}:{})},rejoin(b){connect('enter',{code:b.dataset.code})},scan(){friends.scan(join)},
  // الكود كبير عشان تلفون صاحبك يمسحه من بعيد.
  big(){race.away='big';card(`<h2>خلّ ربعك يمسحونه</h2><div class="obQr big"></div><div class="obCode">${race.room.code}</div><p>من «العب مع ربعك» يضغطون «امسح الكود».</p><button class="obBig" data-ob="back">تم</button>`,true);qr()},
  share(){const text=`تعال نلعب ${race.room.city?'بمدينة السلايم':'تحدي القفز'} بسلايم العمالقة. رقم الغرفة: ${race.room.code}`,url=friends.link?.(race.room.code);(navigator.share?navigator.share(url?{text,url}:{text}):navigator.clipboard.writeText(url?text+'\n'+url:text).then(()=>face('نسخنا الدعوة، أرسلها لربعك.'))).catch(()=>{})},
  pick(b,n){link.put('stage',{n})},my(b,n){link.put('stage',{map:saved()[n]})},begin(){link.put('go')},games(){link.put('games')},finish(){link.put('stop');card('')},
  kick(b){if(b.dataset.sure)return link.put('remove',{id:b.dataset.id});b.dataset.sure=1;b.textContent='متأكد؟'},
  name(){card(`<h2>لقبك</h2><p>يشوفه ربعك بالغرفة. لا تكتب اسمك الكامل.</p><input maxlength="12" autocomplete="off" aria-label="لقبك" value="${esc(mineIn(race.room).nick)}"><button class="obBig" data-ob="named">حفظ</button><p class="obNote"></p><button class="obLess" data-ob="back">رجوع</button>`,true);race.away=true},
  named(){const v=$('.obCard input').value.trim();race.naming=v;link.put('nick',{nick:v})},
  back(){race.away=false;if(town)cityCard();else roomCard()},stay(){card('')},out(){link.leave();friends.onRoom?.(null);clearPals();if(!town)return menu();race=null;crowd();card('')},
  // المدينة: الأبواب والربع.
  crowd(){if(race){race.open='room';cityCard()}else PAL.pals()},walk(){if(race)race.open=false;card('')},city(){enterCity(lastDoor)},solo(){park(1);menu()},
  talk(){$('.obSay').classList.toggle('on')},say(b,n){$('.obSay').classList.remove('on');link?.put('quick',{n})}
 };
 function askOut(){const me=race.room.host===race.room.me;card(`<h2>تطلع من السباق؟</h2><p>السباق ما يوقف وانت هني.</p><button class="obBig" data-ob="stay">كمل السباق</button>${me?'<button class="obLess" data-ob="finish">خلّص السباق للكل</button>':''}<button class="obLess" data-ob="${race.room.city?'city':'out'}" style="margin-top:8px">${race.room.city?'ارجع للمدينة':'اطلع من الغرفة'}</button>`)}
 const timed=ms=>`${Math.floor(ms/60000)}:${String(Math.floor(ms/1000)%60).padStart(2,'0')}`;
 function roomCard(){
  const r=race.room,host=r.host===r.me,done=r.phase==='result'||race.on,ready=r.players.filter(p=>!p.off&&(!r.city||!p.in||p.in===99)).length>1,rows=done?[...r.players].sort((a,b)=>(a.place||9)-(b.place||9)):r.players;
  const row=p=>`<li class="${p.off?'off':''}"><i style="background:${COLORS[p.slot]}"></i><span>${done&&p.place?p.place+'. ':''}${esc(p.nick)}${p.id===r.me?' (أنت)':''}${p.off?'<small>انقطع، ننتظره</small>':done&&p.on?`<small>${p.place?timed(p.ms):r.phase==='race'?'للحين يركض':'ما كمّل'}</small>`:p.id===r.host?'<small>صاحب الغرفة</small>':''}</span>${host&&!race.on&&p.id!==r.me?`<button data-ob="kick" data-id="${p.id}">طلّعه</button>`:''}</li>`;
  const first=done&&rows[0]?.place?rows[0]:null,title=race.on?'وصلت!':first?(first.id===r.me?'أنت الأول!':`الأول: ${esc(first.nick)}`):done?'خلص السباق':'غرفتكم';
  card(`<h2>${title}</h2>${done?'':`<div class="obDoor">${friends.draw?'<button class="obQr" data-ob="big" aria-label="كبّر الكود"></button>':''}<div><small>رقم الغرفة</small><div class="obCode">${r.code}</div></div></div>`}<ul class="obCrew ${done?'done':''}">${rows.map(row).join('')}${done?'':'<li class="empty">مكان فاضي</li>'.repeat(4-r.players.length)}</ul><p class="obNote"></p>${r.city?`${race.gain?.length?`<p class="obGain">${coined(race.gain)}</p>`:''}${race.on?'':`<button class="obBig obPal" data-ob="begin" ${ready?'':'disabled'}>سباق ثاني</button>`}<button class="obBig" data-ob="city">ارجع للمدينة</button>`:race.on?'':`${done&&race.gain?.length?`<p class="obGain">${coined(race.gain)}</p>`:''}
   ${host?`${pick()}<button class="obBig" data-ob="begin" style="margin-top:12px" ${ready?'':'disabled'}>${ready?done?'سباق ثاني':'ابدأ السباق':'ننتظر ربعك'}</button>${r.kin?'<button class="obBig obPal" data-ob="games">🎮 لعبة ثانية</button>':''}`:`${r.map?`<div class="obPick obOne"><div class="obMap">${mapArt(r.map)}</div></div>`:''}<p>المرحلة: ${r.map?'🔨 بناها واحد منكم':STAGES[r.stage].name}<br>صاحب الغرفة يبدأ السباق.</p>`}
   ${done?`<p>رقم الغرفة <b dir="ltr">${r.code}</b></p>`:''}<div class="obTwo">${done?'':'<button class="obLess" data-ob="share">أرسل الدعوة</button>'}<button class="obLess" data-ob="name">غيّر لقبك</button><button class="obLess" data-ob="out">اطلع</button></div>`}`,!race.on);
  face(note);qr()
 }
 function news(d){
  if(stop.signal.aborted)return;
  // غرفة ربع: صاحبها رجع يختار لعبة ثانية، أو الرقم أصلاً لغرفة ألعاب.
  if(d.t==='room'&&d.party&&friends.onParty){const l=link;link=null;return friends.onParty(l,d)}
  if(!race&&d.t==='error'&&d.go==='play'&&friends.onPlay)return friends.onPlay(asked);
  if(d.t==='room'){const was=race?.room;note='';friends.onRoom?.(d,opened);opened=false;if(!isMade(d.map))d.map='';if(race?.lost){race.lost=false;say('')}if(!race)race={on:false};race.room=d;root.classList.add('race');crewList(d);if(want){link.put('stage',{map:want});want=''}
   if(race.naming!==undefined&&mineIn(d).nick===race.naming){myNick=race.naming;friends.onNick?.(myNick);delete race.naming;race.away=false}
   if(race.away==='big'&&was&&d.players.length>was.players.length)race.away=false;
   if(d.city&&!was){enterCity();if(d.players.length>1)tell('دخلت المدينة عند ربعك')}
   if(d.phase==='race'&&mineIn(d).on&&race.round!==d.round){race.round=d.round;race.zero=performance.now()-d.since;startRace(d)}
   else if(d.phase!=='race'&&race.on)endRace();
   else if(!d.city&&d.phase==='lobby'&&was&&(was.phase!=='lobby'||was.stage!==d.stage||was.map!==d.map)||!d.city&&!was){load(d.map||d.stage);standing()}
   // أي تغيير بالغرفة: نرسل مكاننا مرة، عشان اللي توه دخل يشوفنا على طول.
   if(town){sentAs='';crowd(was);if(mineIn(d).in)link.put('in',{n:0});if(!was&&d.players.length<2)race.open='room';if(!race.away)({room:cityCard,jump:jumpCard})[race.open]?.();return}
   if(d.phase==='race'&&!mineIn(d).on)note='السباق شغّال. تدخل معاهم بالسباق الجاي.';
   if(d.left>0&&race.on&&!w.won&&!race.hurry){race.hurry=true;say('وصل أول واحد! باقي لك دقيقة');clearTimeout(hud.t);hud.t=setTimeout(()=>say(''),4000)}
   if(!race.away&&(!race.on||race.ended))roomCard();if(race.on)dots();return}
  if(d.t==='p'){const f=[...pals.values()].find(f=>f.slot===d.i&&(!race?.room.city||(town?!f.in:f.in===99)));f?.track.add(d.d,performance.now());return}
  if(d.t==='quick'){const f=pals.get(d.id);if(f)bubble(f,PHRASES[d.n]);else if(d.id===race?.room.me){say(PHRASES[d.n]);clearTimeout(hud.t);hud.t=setTimeout(()=>say(''),1600)}tone(700,900,.09,'triangle',.06);return}
  if(d.t==='lost'){if(race){race.lost=true;if(race.on)say('نرجّع الاتصال…');else face('نرجّع الاتصال…')}return}
  want='';if(d.t==='end'){const code=['expired','net'].includes(d.reason)?race?.room.code:'';PAL.pals(null,0,code);return face(WHY[d.reason]||WHY.net)}
  note='';const box=$('.obCard input[inputmode=numeric]');if(box)box.value='';face(WHY[d.reason]||WHY.net)
 }
 // شخصيات الربع: تنبني مرة لكل لاعب.
 function label(text,color){
  const c=document.createElement('canvas'),x=c.getContext('2d'),font="800 40px 'Baloo Bhaijaan 2',system-ui,sans-serif";x.font=font;const wide=Math.ceil(x.measureText(text).width)+44;c.width=wide;c.height=64;x.font=font;x.direction='rtl';x.textAlign='center';x.textBaseline='middle';x.fillStyle=color;x.beginPath();x.roundRect?.(2,2,wide-4,60,26);x.fill();x.fillStyle='#241038';x.fillText(text,wide/2,35);
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;const s=new T.Sprite(new T.SpriteMaterial({map:t,transparent:true,depthTest:false,fog:false}));s.scale.set(wide/64*.42,.42,1);s.renderOrder=5;return s
 }
 const unlabel=s=>{s.parent?.remove(s);s.material.map.dispose();s.material.dispose()};
 function bubble(f,text){if(f.say)unlabel(f.say);f.say=label(text,'#ffffff');f.say.scale.multiplyScalar(1.25);f.sayFor=2.6;f.g.add(f.say)}
 function crewList(r){
  for(const [id,f] of pals)if(!r.players.some(p=>p.id===id))dropPal(id,f);
  for(const p of r.players){if(p.id===r.me)continue;let f=pals.get(p.id);
   if(!f){const g=new T.Group(),body=new T.Group();g.add(body);scene.add(g);const parts=makeKid(T,{mesh,lined,toon,flat,paint,steps,ball,small,pill,cone,tube},p.look||{},body);f={g,body,parts,track:new Track(),blink:1+Math.random()*3};
    f.shade=mesh(shade.geometry,shade.material,scene);f.pet=new T.Group();scene.add(f.pet);makePet(T,petKit,parts,f.pet);pals.set(p.id,f)}
   if(f.in!==p.in){f.in=p.in;f.track=new Track()}f.slot=p.slot;f.off=p.off;f.on=p.on;if(f.nick!==p.nick){if(f.tag)unlabel(f.tag);f.nick=p.nick;f.tag=label(p.nick,COLORS[p.slot]);f.g.add(f.tag)}}
 }
 function dropPal(id,f){if(f.say)unlabel(f.say);if(f.tag)unlabel(f.tag);scene.remove(f.g,f.shade,f.pet);pals.delete(id)}
 function clearPals(){for(const [id,f] of pals)dropPal(id,f);root.classList.remove('race');$('.obSay').classList.remove('on');$('.obCount').classList.remove('on')}
 // قبل السباق: كلهم واقفين جنب بعض على أول جزيرة.
 function standing(){for(const f of pals.values()){f.track=new Track();f.spot=null}}
 function dots(){const r=race.room,box=$('.obWay');for(const p of r.players){let e=box.querySelector(`[data-dot="${p.id}"]`);if(!e){e=document.createElement('i');e.dataset.dot=p.id;box.append(e)}e.style.background=COLORS[p.slot];const at=p.id===r.me?w.node:pals.get(p.id)?.track.node||0;e.style.insetInlineStart=at/(w.path.length-1)*100+'%';e.hidden=!p.on}for(const e of box.querySelectorAll('i'))if(!r.players.some(p=>p.id===e.dataset.dot))e.remove()}
 function startRace(d){
  if(town){for(const k in keys)keys[k]=0;J.id=null;J.dx=J.dy=0;stick.style.display='none'}  tried=null;closeMaker();load(d.map||d.stage);standing();const me=mineIn(d);w.p.x=(me.slot-1.5)*1.3;w.t=WAIT+clockNow();Object.assign(race,{on:true,ended:false,away:false,hurry:false,gain:null,said:0});sentAt=0;sentAs='';doneAt=0;card('');dots()
 }
 function endRace(){race.on=false;$('.obCount').classList.remove('on');say('');race.away=false;if(!race.ended){for(const k in keys)keys[k]=0;J.id=null;J.dx=J.dy=0;stick.style.display='none'}
  const me=mineIn(race.room);tone(me?.place===1?784:523,me?.place===1?1047:659,.3,'triangle',.12)}
 // وصلت: نبلغ الغرفة لين تأكد، والبطاقة تتحدث مع وصول الباقين.
 function arrived(){race.gain=w.stage.made?[]:onFinish?.({stage:no,stars:1+(w.got===w.coins.length)+!w.falls,seconds:Math.round(w.clock)})||[];const r=race;setTimeout(()=>{if(race!==r||stop.signal.aborted)return;r.ended=true;roomCard()},1500)}
 // كل إطار بالسباق: العد، والوقت المشترك، ونرسل مكاني.
 function shared(){
  const t=clockNow(),to=WAIT+t,d=to-w.t,c=$('.obCount');if(Math.abs(d)>.5)w.sync(to);else w.sync(w.t+Math.max(-.004,Math.min(.004,d*.1)));
  const left=t<0?Math.ceil(-t):t<.9?0:-1;if(left!==race.said){race.said=left;c.classList.toggle('on',left>=0&&left<=3);c.textContent=left>0?left:'يلا!';if(left>0&&left<=3)tone(440,440,.12,'square',.05);if(left===0){tone(880,900,.3,'square',.06);w.clock=0;w.falls=0}}
  const now=performance.now();if(t>=0&&now-sentAt>=125){const m=pack(w),s=m.slice(1).join();if(s!==sentAs||now-sentAt>2500){if(link.put('p',{d:m})){sentAs=s;sentAt=now}}}
  if(w.won&&!mineIn(race.room).place&&now-doneAt>600){doneAt=now;link.put('done')}
  if(!(frames%10))dots()
 }
 function crew(dt){
  if(!race)return;const now=performance.now(),r=race.room,busy=f=>town?f.in||f.off||!f.track.q.length:r.city&&f.in!==99;let k=0;
  for(const f of pals.values()){
   // داخل لعبة ثانية: اسمه فوق بيتها. ومن غاب ما يبين.
   const gone=!!busy(f);f.body.visible=!gone;if(gone){const d=town&&!f.off&&DOORS[f.in-1];f.g.visible=!!d;f.pet.visible=f.shade.visible=false;if(d){f.g.position.set(d.x+Math.cos(d.a)*(f.slot-1.5)*1.7,(d.top||5.4)+(f.slot%2)*.5,d.z-Math.sin(d.a)*(f.slot-1.5)*1.7);f.tag.position.y=1.95;f.tag.visible=true}continue}
   const s=f.track.get(w,now),me=mineIn(r)?.slot??0;let v=s;
   if(!s){const side=((f.slot-me+4)%4);v={x:race.on?(f.slot-1.5)*1.3:w.p.x+[0,1.05,-1.05,.55][side],y:0,z:race.on?1.2:w.p.z-[0,.3,.3,1.5][side],face:race.on?PI:yaw+PI,vx:0,vy:0,vz:0,air:false}}
   const hide=v.dead&&(f.gone=(f.gone||0)+dt)>.22||race.on&&!f.on;if(!v.dead)f.gone=0;f.g.visible=f.pet.visible=!hide;f.g.position.set(v.x,v.y,v.z);
   const run=Math.min(1,Math.hypot(v.vx,v.vz)/6),won=race.on&&r.players.find(p=>p.slot===f.slot)?.place;f.body.rotation.y+=turn(f.body.rotation.y,won&&w.won&&!v.air?yaw:v.face)*ease(14,dt);
   const st=time*13+f.slot,P=f.parts;P.legs.forEach((l,i)=>l.rotation.x=v.air?(i?.7:-.5):Math.sin(st+i*PI)*run*.95);P.arms.forEach((a,i)=>{const q=i?1:-1;a.rotation.x=v.air||won?0:Math.sin(st+i*PI+PI)*run*.9;a.rotation.z=mix(a.rotation.z,won?q*(2.3+Math.sin(time*9)*.4):v.air?q*2.1:f.sayFor>0&&i?2.4+Math.sin(time*8)*.4:q*.25,ease(16,dt))});
   f.body.position.y=won&&!v.air?Math.abs(Math.sin(time*7))*.32:Math.abs(Math.sin(st))*run*.05;f.body.rotation.x=0;P.tail.rotation.y=Math.sin(time*5+f.slot)*.35;P.tick(time,run);f.blink-=dt;if(f.blink<0)f.blink=2+Math.random()*2.5;P.eyes.forEach(e=>e.scale.y=f.blink<.12?.008:e.userData.tall);
   f.tag.position.y=1.95;if(f.say){f.say.position.y=2.5;if((f.sayFor-=dt)<=0){unlabel(f.say);f.say=null}}
   // السلايم مالته.
   const bx=v.x-Math.sin(v.face)*.35-Math.cos(v.face)*.85,bz=v.z-Math.cos(v.face)*.35+Math.sin(v.face)*.85;if(v.slime&&!f.slid)f.ride=.4;f.slid=v.slime;if((f.ride=(f.ride||0)-dt)>0){f.pet.position.set(v.x,v.y-.32,v.z);f.pet.scale.set(1.5,.62,1.5)}else{W.set(bx,v.y+Math.abs(Math.sin(time*6+f.slot))*.15,bz);if(f.pet.position.distanceTo(W)>6)f.pet.position.copy(W);f.pet.position.lerp(W,ease(7,dt));f.pet.scale.setScalar(1)}f.pet.rotation.y=f.body.rotation.y;
   const fl=w.floor(v.x,v.y+.1,v.z);f.shade.visible=!hide&&fl!==null;if(fl!==null){f.shade.position.set(v.x,fl+.013+(k++)*.002,v.z);f.shade.scale.setScalar(Math.max(.45,1-(v.y-fl)*.12)*1.25)}
   // اللي قريب من الكاميرا ما يغطي الشاشة.
   if(cam.position.distanceTo(f.g.position)<2.6)f.g.visible=f.pet.visible=false;f.tag.visible=town||!lobbyFar(v)
  }
 }
 // ---------- ابنِ مرحلتك ----------
 // كل ضغطة على صورة تحط قطعة قدام اللاعب، والأسهم تحركها. خط النهاية يلحق آخر قطعة بروحه.
 let mk=null,tried=null,want='';const heardOf=new Set(),speak=k=>voice?.(k);
 const bank=maps||{get(){try{return JSON.parse(localStorage.getItem('sg-obby-maps'))}catch{}},set(v){try{localStorage.setItem('sg-obby-maps',JSON.stringify(v))}catch{}}};
 const saved=()=>{const v=bank.get();return[0,1,2].map(i=>typeof v?.[i]==='string'&&v[i].length>1&&DRAFT.test(v[i])?v[i]:'')},keep=(i,c)=>{const v=saved();v[i]=c.length>1?c:'';bank.set(v)};
 function closeMaker(){if(!mk)return;mk=null;root.classList.remove('make');size()}
 function mine(){
  kidsFrom='mine';closeMaker();tried=null;const m=saved();load(m.find(isMade)||0);
  card(`<h1>مراحلي</h1><div class="obMaps">${m.map((c,i)=>`<div><button class="obMap" data-ob="slot${i}" aria-label="${c?'مرحلتي '+(i+1):'مرحلة جديدة'}">${c?mapArt(c):'➕'}</button>${c?`<button class="obDel" data-ob="del${i}" aria-label="امسحها">✕</button>`:''}</div>`).join('')}</div>${kids?'<button class="obBig obSky" data-ob="kids">🌍 مراحل العيال</button>':''}${friends?.scanMap?'<button class="obBig obPal" data-ob="peek">📷 العب مرحلة صاحبك</button>':''}<button class="obLess" data-ob="menu">رجوع</button>`,true)
 }
 function build(slot){
  const c=saved()[slot];mk={slot,sky:c[0]||'d',bits:split(c),hop:1,from:null,at:null};tried=null;race=null;
  root.classList.remove('play','race');$('.obCard').classList.remove('on','menu');lobby=playing=false;root.classList.add('make');lay();size();speak('b-open')
 }
 const text=()=>mk.sky+mk.bits.join('');
 // نبني الطريق من جديد، والقطع اللي تغير مكانها تنزلق بدل ما تنط.
 function lay(add){
  const t=w.t,old=parts.map(q=>q.o),n=mk.bits.length,here=mk.from?{x:w.p.x,y:w.p.y,z:w.p.z}:null,was=mk.was??n;load(text());w.t=t;yaw=PI;
  if(here){const last=parts[n],goal=parts[n+1],o=old[was+1],g=goal.o;if(o)goal.slip=new T.Vector3(o.x-g.x,o.y-g.y,o.z-g.z);if(add)last.grow=0;else if(was===n&&n){const l=old[n],q=last.o;last.slip=new T.Vector3(l.x-q.x,l.y-q.y,l.z-q.z)}mk.from=here;mk.hop=0}else mk.from={x:0,y:0,z:0};
  mk.was=n;{const o=w.path[n];petAt.set(o.x+.8,o.y,o.z)}if(here)petAt.set(here.x+.8,here.y,here.z);
  const box=$('.obMake'),dim=(k,v)=>box.querySelector(`[data-mk=${k}]`).classList.toggle('dim',v),flagAt=mk.bits.map(b=>b[0]).lastIndexOf('h');
  box.querySelector('[data-mkn]').textContent=n+' / '+MOST;box.querySelector('[data-mk=sky]').textContent=skyFace[mk.sky];dim('undo',!n);dim('play',n<LEAST);dim('share',n<LEAST);for(const k in GO)dim(k,!pushed(k));
  box.querySelector('.obMakeBits').classList.toggle('full',n>=MOST);for(const e of box.querySelectorAll('.hint'))e.classList.remove('hint');
  (n?n-flagAt>5&&n<MOST?box.querySelector('[data-bit=h]'):null:box.querySelector('[data-bit=a]'))?.classList.add('hint')
 }
 const GO={left:[-1,0],right:[1,0],up:[0,1],down:[0,-1]};
 // مكان القطعة بعد السهم، أو لا شي إذا ما يفرق.
 function pushed(k){
  const b=mk.bits.at(-1);if(!b)return'';const n=+b[1]-1,s=n%3-1+GO[k][0],l=Math.floor(n/3)-1+GO[k][1];if(Math.abs(s)>1||Math.abs(l)>1)return'';
  const next=b[0]+((l+1)*3+s+2),a=w.path.at(-2),c=madeStage(mk.sky+[...mk.bits.slice(0,-1),next].join('')).path.at(-2);return a.x===c.x&&a.y===c.y?'':next
 }
 const nope=e=>{e.classList.remove('no');void e.offsetWidth;e.classList.add('no');tone(200,150,.12,'square',.04)};
 on(root,'click',e=>{
  const b=mk&&e.target.closest('[data-bit],[data-mk]');if(!b)return;wake();const k=b.dataset.bit,a=b.dataset.mk,n=mk.bits.length;
  if(k){
   if(n>=MOST){nope(b);return speak('b-full')}
   mk.bits.push(k+'5');lay(true);SFX.spring();speak(n===1?'b-move':n===2?'b-try':heardOf.has(k)?'':'b-'+k);if(n!==1&&n!==2)heardOf.add(k)
  }else if(GO[a]){const v=pushed(a);if(!v)return nope(b);mk.bits[n-1]=v;lay();SFX.jump()}
  else if(a==='undo'){if(!n)return nope(b);mk.bits.pop();lay();SFX.gone()}
  else if(a==='sky'){mk.sky={d:'s',s:'n',n:'v',v:'c',c:'d'}[mk.sky];lay();SFX.coin()}
  else if(a==='exit')return mine();
  else{if(n<LEAST){nope($('.obMakeBits'));return speak('b-more')}const slot=mk.slot,code=text();closeMaker();tried={slot,code};ended=null;if(a==='share')return share();load(code);card('');return}
  keep(mk.slot,text())
 });
 function madeResult(stars,s){
  ended=[stars,s];
  const time=`<p>الوقت ${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}</p>`,k=tried?.kid;if(k)return kidResult(k,stars);
  const own=tried?.slot>=0,gain=own&&kids?.gift(tried.code)||[],big=own&&split(tried.code).length>=NEED,out=own&&kids?.mine()===tried.code;
  card(`<h2>كفو! وصلت</h2>${stars}${gain.length?`<p class="obGain">${coined(gain)}</p>`:time}${own&&kids?out?'<button class="obBig obSky" data-ob="kids">🌍 ✅ مراحل العيال</button>':big?'<button class="obBig obSky hint" data-ob="pub">🌍 حطها للكل</button>':`<p class="obNote">🌍 ${NEED} قطع وتصير للكل</p>`:''}${own?'<button class="obBig obPal" data-ob="give">👫 خل ربعك يلعبونها</button>':''}<div class="obDuo"><button class="obBig" data-ob="again">🔁 عيدها</button>${own?`<button class="obBig obMine" data-ob="edit">${hammer} كمّل البناء</button>`:'<button class="obBig obMine" data-ob="mine">🔨 مراحلي</button>'}</div>`);if(big&&kids&&!out)speak('k-pub');settle()
 }
 // بغرفة مع بعض، أو كود يمسحه صاحبه ويلعبها بروحه. الكود فيه الطريق بس، بدون اسم ولا حساب.
 function share(){
  card(`<h2>خل ربعك يلعبونها</h2>${friends&&!held?'<button class="obBig obPal" data-ob="host" style="margin-top:12px">👫 العبوها مع بعض</button><p class="obNote"></p>':''}${friends?.draw?'<p class="obOr">أو صاحبك يمسح هذا من «مراحلي» 📷</p><div class="obQr big"></div>':''}<button class="obLess" data-ob="unshare">رجوع</button>`,true);
  const box=$('.obQr'),art=document.createElement('canvas');if(box)friends.draw(art,tried.code,'map').then(()=>box.append(art)).catch(()=>{});speak('b-share')
 }
 function visit(code){closeMaker();tried={slot:-1,code};load(code);card('')}
 Object.assign(PAL,{mine,menu,unshare(){ended?madeResult(...ended):build(tried.slot)},up(){kidsFrom==='mine'?mine():menu()},slot(b,n){build(n)},del(b,n){if(!b.classList.contains('sure')){b.classList.add('sure');b.textContent='🗑';return}keep(n,'');mine()},edit(){tried.slot<0?mine():build(tried.slot)},give:share,host(){want=tried.code;connect('open',{})},peek(){friends.scanMap(visit)}});
 // ---------- مراحل العيال ----------
 // كل طفل له مرحلة وحدة عند الكل، باسمه ووجهه. يلعبها غيره ويحط لها قلب.
 let shown1=null,kidTurn=0;
 const faces=me=>root.querySelectorAll('.obCard [data-face]').forEach(c=>kids.face(c,c.dataset.face==='me'?me:shown1.maps[+c.dataset.face]));
 async function gallery(){
  closeMaker();race=null;tried=null;root.classList.remove('race');if(!kids.ok())return kids.join();
  const turn=++kidTurn;card('<h1>🌍 مراحل العيال</h1><p class="obWait" style="font-size:44px">⏳</p><button class="obLess" data-ob="up">رجوع</button>',true);let x;
  try{x=await kids.list()}catch{x=null}if(turn!==kidTurn||!$('.obWait'))return;
  if(!x)return card('<h1>🌍 مراحل العيال</h1><p>📶 ما فيه إنترنت الحين</p><button class="obBig" data-ob="kids">🔁 جرّب مرة ثانية</button><button class="obLess" data-ob="up">رجوع</button>',true);
  shown1=x;const me=kids.me();card(kidsPage(x,me.nick),true);$('.obCard').classList.add('kids');faces(me);speak('k-open')
 }
 function playKid(k){
  closeMaker();tried={slot:-1,code:k.code,kid:k};load(k.code);card('');clearTimeout(hud.t);say('مرحلة '+k.nick);hud.t=setTimeout(()=>say(''),3000);
  kids.play(k.player).then(x=>Object.assign(k,x,{played:1}),()=>{})
 }
 // اللي بعدها: أول وحدة ما لعبها، وإذا لعبهم كلهم اللي بعدها بالترتيب.
 const nextKid=k=>{const l=shown1?.maps||[],i=l.indexOf(k),turn=l.slice(i+1).concat(l.slice(0,Math.max(0,i)));return turn.find(m=>!m.played)||turn[0]};
 function kidResult(k,stars){
  const more=nextKid(k);card(`<h2>كفو! وصلت</h2>${stars}<p>🌍 مرحلة ${esc(k.nick)}</p><button class="obBig obHeart${k.loved?' on':''}" data-ob="heart" aria-label="حط قلب">${k.loved?'💖':'❤️'}</button>${more?'<button class="obBig" data-ob="nextkid">المرحلة اللي بعدها</button>':''}<div class="obDuo">${friends&&!held?'<button class="obBig obPal" data-ob="host">👫 العبوها مع بعض</button>':'<button class="obBig obPal" data-ob="again">🔁 عيدها</button>'}<button class="obBig obSky" data-ob="kids">🌍 المراحل</button></div><p class="obNote"></p>`);settle()
 }
 async function publish(b){
  const code=tried?.code;if(!code||!kids.ok())return kids.join();if(b)b.disabled=true;
  try{await kids.put(code)}catch(e){if(b)b.disabled=false;if(!$('.obNote'))$('.obCard>div').insertAdjacentHTML('beforeend','<p class="obNote"></p>');return face(e?.message==='429'?'بدلتها وايد اليوم. باجر تقدر':'📶 ما فيه إنترنت الحين')}
  if(tried?.code!==code||!$('.obCard.on'))return;const me=kids.me();SFX.win();card(`<h2>🎉 صارت للكل!</h2>${madePic(code,me.nick)}<button class="obBig obSky" data-ob="kids">🌍 مراحل العيال</button><button class="obLess" data-ob="edit">${hammer} كمّل البناء</button>`,true);faces(me);speak('k-done')
 }
 Object.assign(PAL,{kids:gallery,kid(b){const k=shown1?.maps[+b.dataset.i];if(k)playKid(k)},myown(){const c=shown1.mine.code,i=saved().indexOf(c);closeMaker();tried={slot:i,code:c,all:1};load(c);card('')},nextkid(){const k=nextKid(tried?.kid);k?playKid(k):gallery()},
  heart(b){const k=tried?.kid;if(!k||k.loved)return;k.loved=1;b.textContent='💖';b.classList.add('on');SFX.check();burst(w.p.x,w.p.y+1.6,w.p.z,26,['#ff5b9b','#ffd23f','#ffffff'],{up:4,size:.2,life:1});kids.heart(k.player).then(x=>Object.assign(k,x),()=>{k.loved=0;if(b.isConnected){b.textContent='❤️';b.classList.remove('on');face('📶 ما فيه إنترنت الحين')}})},
  pub(b){const old=kids.mine();if(!old||old===tried.code||!kids.ok())return publish(b);card(`<h2>🌍 لك مرحلة وحدة</h2>${swapPic(old,tried.code)}<button class="obBig obSky" data-ob="pubnew">✅ بدّلها</button><button class="obLess" data-ob="edit">لا، خل القديمة</button><p class="obNote"></p>`,true)},pubnew:publish,
  async unpub(b){if(!b.classList.contains('sure')){b.classList.add('sure');b.textContent='🗑';return}b.disabled=true;try{await kids.drop();gallery()}catch{b.disabled=false;b.classList.remove('sure');b.textContent='✕'}}});
 // اللاعب واقف على آخر قطعة، وينط لكل قطعة جديدة.
 function standBy(dt){
  const n=mk.bits.length,o=w.path[n],p=w.p,f=mk.from;w.t+=dt;press=false;if(o.lift&&mk.hop>=1){mk.up??=w.t;o.k=.5-.5*Math.cos((w.t-mk.up)*.9)}else mk.up=null;const a={...at(o,w.t)},z=a.z+(n?o.slide?o.d*.17:o.spin||o.fists?o.d/2-.8:o.gun?1.3:0:1.2);if(o.slide)a.y+=hill(o,along(o,z));
  if(mk.hop<1){mk.hop=Math.min(1,mk.hop+dt*2.6);if(mk.hop===1){squash=.25;SFX.land();burst(a.x,a.y+.1,z,8,['#ffffff'],{up:1,size:.09,life:.35})}}
  const k=mk.hop;p.x=mix(f.x,a.x,k);p.z=mix(f.z,z,k);p.y=mix(f.y,a.y+(o.spring?.2:0),k)+Math.sin(k*PI)*1.7;p.vx=p.vy=p.vz=0;p.face=0;p.ground=k<1?-1:n;w.node=n
 }
 function overlook(dt){
  const o=w.path[mk.bits.length],tall=cam.aspect<.8,wide=o.gun?5:o.lift||o.slide?3.5:0;V.set(o.x,o.y+(o.lift?1.6:0),o.z-2.2-wide*.8);if(mk.at)mk.at.lerp(V,ease(5,dt));else mk.at=V.clone();const d=(tall?17:12.5)+wide;
  cam.position.set(mk.at.x+d*.3,mk.at.y+d*.72,mk.at.z+d);cam.lookAt(mk.at)
 }
 // ---------- مدينة السلايم ----------
 let filled=0,near=-1,armed=false,topped=false;
 const tell=(t,ms=3500)=>{clearTimeout(hud.t);say(t);hud.t=setTimeout(()=>say(''),ms)};
 const crowd=was=>{const n=race?race.room.players.filter(p=>!p.off).length:0;$('[data-crowd]').textContent=n?n+' من 4':'ربعك';if(was&&race&&n>was.players.filter(p=>!p.off).length){const p=race.room.players.find(p=>!was.players.some(q=>q.id===p.id));if(p&&playing)tell(p.nick+' دخل المدينة')}};
 function enterCity(at=-1){
  $('.obCount').classList.remove('on');clearTimeout(hud.t);say('');
  if(held){const h=held;held=null;clearTimeout(h.late);link=h.link;link.listen(news);race={on:false,room:h.room};root.classList.add('race')}
  if(race){Object.assign(race,{on:false,ended:false,away:false,open:false,gain:null});link.put('in',{n:0});crewList(race.room)}
  load('city');standing();crowd();filled=0;near=-1;armed=topped=false;sentAt=0;sentAs='';const d=DOORS[at];
  // كل واحد يبدأ بمكانه، عشان ما يوقفون فوق بعض.
  const side=race?((mineIn(race.room)?.slot??1.5)-1.5)*1.3:0;w.p.x=side;petAt.set(side,0,w.p.z+1);
  if(d){const k=.76;Object.assign(w.p,{x:d.pad.x*k+Math.cos(d.a)*side,z:d.pad.z*k-Math.sin(d.a)*side,face:d.a});yaw=d.a;petAt.set(w.p.x,0,w.p.z)}
  card('');if(!d)tell('امش للدايرة اللي عند أي باب وتدخل اللعبة',7000)
 }
 // داخل لعبة: الاتصال يبقى، وربعي يشوفون اسمي فوق بيتها.
 function park(n){
  if(!race)return;const l=link,h=held={link:l,room:race.room};l.put('in',{n});
  l.listen(d=>{if(d.t==='room'){friends.onRoom?.(d);h.room=d;if(mineIn(d).in!==n)l.put('in',{n})}if(d.t==='end'){clearTimeout(h.late);friends.onRoom?.(null);if(held===h)held=null}});
  h.late=setTimeout(()=>{if(held===h)held=null;friends.onRoom?.(null);l.close()},1200000);race=null;link=null;clearPals()
 }
 // المراحل الجاهزة، ومراحل الطفل اللي بناها بصورها. والمختارة إذا بناها غيره.
 const pick=()=>{const {stage:n,map}=race.room,own=saved(),tile=(c,ob)=>`<button class="obMap" ${ob} aria-label="مرحلة بنيتوها" aria-pressed="${c===map}">${mapArt(c)}</button>`;return`<div class="obPick">${STAGES.map((s,i)=>`<button data-ob="pick${i}" aria-pressed="${!map&&i===n}"><em>${s.pic}</em>${s.name}</button>`).join('')}${own.map((c,i)=>isMade(c)?tile(c,`data-ob="my${i}"`):'').join('')}${map&&!own.includes(map)?tile(map,'disabled'):''}</div>`};
 function cityCard(){
  const r=race.room,host=r.host===r.me;race.open='room';
  card(`<h2>ربعك بالمدينة</h2><div class="obDoor">${friends.draw?'<button class="obQr" data-ob="big" aria-label="كبّر الكود"></button>':''}<div><small>رقم الدخول</small><div class="obCode">${r.code}</div></div></div><ul class="obCrew">${r.players.map(p=>`<li class="${p.off?'off':''}"><i style="background:${COLORS[p.slot]}"></i><span>${esc(p.nick)}${p.id===r.me?' (أنت)':''}${p.off?'<small>انقطع، ننتظره</small>':p.in?`<small>${p.in===99?'بالسباق':DOORS[p.in-1]?.name||'يلعب'}</small>`:''}</span>${host&&p.id!==r.me?`<button data-ob="kick" data-id="${p.id}">طلّعه</button>`:''}</li>`).join('')}${'<li class="empty">مكان فاضي</li>'.repeat(4-r.players.length)}</ul><p class="obNote"></p><button class="obBig" data-ob="walk">يلا للمدينة</button><div class="obTwo"><button class="obLess" data-ob="share">أرسل الدعوة</button><button class="obLess" data-ob="name">غيّر لقبك</button><button class="obLess" data-ob="out">اطلع</button></div>`,true);face(note);qr()
 }
 function jumpCard(){
  if(!race?.room.players.some(p=>p.id!==race.room.me&&!p.off&&!p.in))return PAL.solo();
  race.open='jump';card(`<h2>تحدي القفز</h2><p>كل اللي بالمدينة يتسابقون معاك.</p>${pick()}<button class="obBig" data-ob="begin" style="margin-top:12px">سباق مع ربعك</button><div class="obTwo"><button class="obLess" data-ob="solo">العب بروحك</button><button class="obLess" data-ob="walk">رجوع</button></div>`,true)
 }
 function askLeave(){if(!race)return onHome?.();card('<h2>تطلع من المدينة؟</h2><p>ربعك يبقون فيها، وتقدر ترجع لهم برقم الدخول.</p><button class="obBig" data-ob="walk">كمّل اللعب</button><button class="obLess" data-ob="leave">اطلع</button>',true)}
 function openDoor(i){
  const d=DOORS[i];lastDoor=i;SFX.win();
  if(d.id==='jump')return jumpCard();
  if(d.id==='arcade')return card(`<h2>صالة الألعاب</h2><div class="obPick obGames">${(city?.games||[]).map(([id,art,n])=>`<button data-door="arc:${id}"><i>${art}</i>${n}</button>`).join('')}</div><button class="obLess" data-ob="walk" style="margin-top:10px">رجوع</button>`,true);
  park(i+1);city?.onDoor?.(d.id)
 }
 on(root,'click',e=>{const b=e.target.closest('[data-door]');if(b){park(lastDoor+1);city.onDoor(b.dataset.door)}});
 // يوقف بالدايرة ثانية وحدة ويدخل. بدون زر، عشان الصغار.
 let rest={x:0,z:0};
 function doors(dt){
  const i=playing?doorAt(w.p):-1;if(playing&&i<0)armed=true;
  if(i!==near){near=i;if(armed){clearTimeout(hud.t);say(i<0?'':`تدخل: ${DOORS[i].name}`)}}
  // دايرة السيارة والصندوق على الدرب: ما تفتح للي مار، بس للي يوقف فيها.
  if((DOORS[i]?.car||DOORS[i]?.chest)&&Math.hypot(w.p.x-rest.x,w.p.z-rest.z)>.8){rest={x:w.p.x,z:w.p.z};filled=0}
  filled=i<0||!armed?0:filled+dt/1.1;place.fill(i,filled);if(filled>=1){filled=0;armed=false;place.fill(-1,0);say('');openDoor(i)}
  if(w.p.ground===w.path.length-1&&!topped){topped=true;SFX.win();tell('وصلت فوق المدينة!');for(let k=0;k<3;k++)burst(w.p.x+k-1,w.p.y+1.5,w.p.z,14,['#ffd23f','#ff4fa3','#5ef0bf','#8fe3ff'],{up:6,spread:4,size:.13,life:1.4,g:7})}
 }
 // مكاني لربعي: وأنا أمشي ٧ مرات بالثانية، وواقف مرة كل ٢٥ ثانية.
 function stroll(){const now=performance.now();if(now-sentAt<140||mineIn(race.room).in)return;const m=pack(w),s=m.slice(1).join();if((s!==sentAs||now-sentAt>25000)&&link.put('p',{d:m})){sentAs=s;sentAt=now}}

 // بعد الفوز الكاميرا تلف حولك، ومع الربع تتمايل قدامكم بس عشان يبينون كلهم.
 const wonSpin=()=>race?PI+Math.sin((time-wonAt)*.5)*.3:(time-wonAt)*.5;
 const lobbyFar=v=>Math.hypot(v.x-w.p.x,v.z-w.p.z)>45;

 // ---------- الحركة والرسم ----------
 let raf=0,last=0,left=0,time=0,squash=0,boosting=0,wonAt=0,slow=0,frames=0,blink=2,auto=null;
 function heard(e){
  if(e.name==='slam')cue=e;SFX[e.name]?.(e);
  if(e.name==='fire'){parts[e.i].gun?.kick();jolt=.22;burst(e.x,e.y+.9,e.z,20,['#ffffff','#ffd23f','#ff9f45'],{up:4,spread:3.6,size:.24,life:.8,g:3})}
  if(e.name==='burn')burst(e.x,e.y+.5,e.z,18,['#ffd23f','#ff6a1a','#4a2f3c'],{up:5,spread:3,size:.17,life:.8});
  if(e.name==='land'){squash=Math.min(.32,-e.hard*.018);burst(e.x,e.y+.08,e.z,6,['#ffffff'],{up:1,size:.09,life:.35})}
  if(e.name==='boost'){boosting=.4;burst(e.x,e.y,e.z,10,[petColor,'#ffffff'],{up:.6,size:.12})}
  if(e.name==='coin')burst(e.x,e.y,e.z,9,['#ffd23f','#fff6cf'],{up:3,size:.08});
  if(e.name==='splash')burst(e.x,SEA+.2,e.z,22,look.sea,{up:8,spread:3.4,size:.24,life:.9,g:14});
  if(e.name==='slam'){const d=Math.hypot(w.p.x-e.x,w.p.z-e.z);if(d<12)jolt=.32*(1-d/12);burst(e.x,e.y+.1,e.z,14,['#c99a6b','#8a5533'],{up:3,spread:5,size:.16})}
  if(e.name==='hit'||e.name==='squash')burst(e.x,e.y+.6,e.z,10,['#ffd23f','#ff4fa3'],{up:3,size:.1});
  if(e.name==='crack')parts[e.i].shake=1;if(e.name==='spring')parts[e.i].bob=1;
  if(e.name==='check'){const f=flags.find(f=>f.i===e.i);f.up=1;f.c.material.color.set('#5ef0bf');say('انحفظ مكانك هني');clearTimeout(hud.t);hud.t=setTimeout(()=>{const t=w.path[w.node].tip;say(t||'');if(t)hud.t=setTimeout(()=>say(''),6500)},1500);tipFor=w.node}
  if(e.name==='back'){petAt.set(w.p.x-.7,w.p.y,w.p.z+.5);seat=null}
  if(e.name==='win'){wonAt=time;for(let i=0;i<4;i++)burst(e.x+(i-1.5),e.y+3,e.z,14,['#ffd23f','#ff4fa3','#5ef0bf','#8fe3ff'],{up:6,spread:4,size:.13,life:1.5,g:7});if(race){arrived();return}setTimeout(()=>{if(w.won&&playing&&!stop.signal.aborted)result()},2100)}
 }
 let jolt=0,crane=0;const eye=new T.Vector3(),aim=new T.Vector3();
 function size(){const W0=root.clientWidth||innerWidth,H0=root.clientHeight||innerHeight;gl.setPixelRatio(dpr);gl.setSize(W0,H0,false);cam.aspect=W0/H0;cam.fov=cam.aspect<.8?66:cam.aspect<1.2?58:52;cam.setViewOffset(W0,H0,0,mk?$('.obMakeBox').offsetHeight/2-H0*.03:H0*(H0<500?.03:.07),W0,H0);cam.updateProjectionMatrix()}
 on(window,'resize',size);
 function step(dt){
  if(mk)return standBy(dt);
  const held=race?.on&&clockNow()<0;let mx=0,mz=0,jp=press&&playing&&!held;press=false;
  if(held){}else if(auto&&playing){const a=auto(dt);mx=a[0];mz=a[1];jp=a[2]}
  else if(playing&&!w.won){const x=J.dx+((keys.r||0)-(keys.l||0)),y=J.dy+((keys.d||0)-(keys.u||0)),a=yaw+drag,s=Math.sin(a),c=Math.cos(a);mx=-y*s-x*c;mz=-y*c+x*s}
  if(w.won){const o=w.path.at(-1),side=race?((mineIn(race.room)?.slot??1.5)-1.5)*1.15:0,fwd=race?-1.6:0,x=o.x-Math.cos(yaw)*side-Math.sin(yaw)*fwd-w.p.x,z=o.z+Math.sin(yaw)*side-Math.cos(yaw)*fwd-w.p.z,d=Math.hypot(x,z);if(d>.15){mx=x/d*.5;mz=z/d*.5}}
  w.step(dt,mx,mz,jp);if(tape&&playing)tape.put(w.clock,w.p.x,w.p.y,w.p.z);for(const e of w.events)heard(e);w.events.length=0
 }
 function draw(dt){
  const p=w.p,t=w.t;time+=dt;
  for(const q of parts){const a=at(q.o,t),s=w.tiles[q.i];q.shake=s.left>0?1:0;q.bob*=Math.exp(-dt*5);
   q.drop=s.gone>0?Math.min(1,(q.drop||0)+dt*3):Math.max(0,(q.drop||0)-dt*4);q.g.position.set(a.x+q.shake*Math.sin(time*60)*.05,a.y,a.z);if(q.slip){q.g.position.add(q.slip);q.slip.multiplyScalar(Math.exp(-dt*11));if(q.slip.length()<.01)q.slip=null}if(q.grow<1){q.grow=Math.min(1,q.grow+dt*3.6);q.g.scale.setScalar(Math.max(.01,1-(1-q.grow)**2*Math.cos(q.grow*7)))}q.inner.position.y=-q.drop*5-(p.ground===q.i&&!q.o.island?.05:0);q.inner.scale.setScalar(Math.max(.001,1-q.drop));
   // جزر المدينة الطايرة تطلع لما يقرب من النطاطة أو ينط، عشان ما تغطي البيوت.
   if(town&&q.i>1){const up=p.y>2,k=up||Math.hypot(p.x,p.z)<5&&Math.hypot(cam.position.x-q.o.x,cam.position.z-q.o.z)>6.5;q.pop=mix(q.pop??0,k?1:0,ease(9,dt));q.g.visible=q.pop>.03;q.g.scale.setScalar(q.pop)}
   if(q.pad)q.pad.scale.y=1+Math.sin(q.bob*18)*q.bob*1.4+Math.sin(time*3)*.08;if(q.bar)q.bar.rotation.y=-t*q.o.spin[1];q.gun?.tick(time,dt,p.ground===q.i?p.load:0);q.air?.tick(time,dt,p.ground===q.i&&!lobby&&!mk);if(q.jets)for(const j of q.jets)j.tick(t,time);
   for(const f of q.fists||[]){const k=fistAt(f.s,t),y=q.o.y+k.y,x=f.x+(k.mode==='warn'?Math.sin(time*46)*.07:0);f.f.position.set(x,y,f.z);f.f.visible=Math.hypot(cam.position.x-f.x,cam.position.z-f.z)>4.6;f.arm.visible=f.f.visible&&(f.x-p.x)*Math.sin(yaw)+(f.z-p.z)*Math.cos(yaw)>-1.5;f.mark.material.opacity=k.mode==='warn'?.3+.25*Math.sin(time*18):k.mode==='slam'?.6:0;
    aim.set(x,y+FIST.h*.55,f.z);W.copy(f.from).sub(aim).normalize();aim.addScaledVector(W,1.15);V.copy(aim).add(f.from).multiplyScalar(.5);f.arm.position.copy(V);W.copy(aim).sub(f.from);const l=W.length();f.arm.scale.y=l;f.arm.quaternion.setFromUnitVectors(eye.set(0,1,0),W.divideScalar(l))}
  }
  X.flow(dt);view?.(time,p);
  for(const k of coins){if(k.c.got){k.pop+=dt*4;k.g.visible=k.pop<1;k.g.position.y+=dt*4;k.g.scale.setScalar(1-k.pop*.7);k.g.rotation.y+=dt*20;continue}const o=w.path[k.c.on],a=k.c.f?o:at(o,t);k.g.visible=w.tiles[k.c.on].gone<=0;k.g.position.set(a.x+k.c.dx,a.y+k.c.dy+.85+Math.sin(time*2.6+k.c.dx+k.c.on)*.1,a.z+k.c.dz);k.g.rotation.y=time*2.4+k.c.on}
  for(const f of flags){f.c.rotation.y=Math.sin(time*3)*.18;f.c.position.y=mix(f.c.position.y,f.up?2.05:1.15,ease(6,dt))}
  if(gate?.star){gate.star.rotation.y=time*1.6;gate.star.position.y=3.45+Math.sin(time*2)*.12}
  for(const g of giants){if(g.lolly){g.lolly.rotation.y+=dt*.25;continue}g.g.position.y+=Math.sin(time*1.2+g.g.position.x)*.0025;V.set(p.x,p.y+1,p.z);g.g.worldToLocal(V);for(const e of g.eyes){const a=Math.atan2(V.x-e.x,Math.max(1,V.z)),b=Math.atan2(V.y-e.y,Math.hypot(V.x,V.z));e.m.position.x=e.x+Math.sin(a)*.34;e.m.position.y=e.y+Math.sin(b)*.36}}
  // الشخصية
  const run=Math.min(1,Math.hypot(p.vx,p.vz)/6),air=p.ground<0,won=w.won&&!air;squash*=Math.exp(-dt*11);boosting=Math.max(0,boosting-dt);kid.visible=!p.dead||p.dead>.55;kid.position.set(p.x,p.y,p.z);kid.rotation.y+=turn(kid.rotation.y,won?yaw+PI+wonSpin():lobby?yaw+PI+Math.sin(time*.7)*.35:p.face)*ease(14,dt);
  // بالزحليقة يقعد ويرفع يدينه، ومن المدفع يطير على بطنه.
  const on=w.path[p.ground],sit=!mk&&!won&&!!on?.slide&&along(on,p.z)<.86,fly=!!p.fly;const st=time*13,wave=lobby?Math.sin(time*7)*.45:0,sw=won||sit?0:run*(air?.25:1);legs.forEach((l,i)=>l.rotation.x=sit?-1.35:fly?(i?.16:-.16)*Math.sin(time*16):air?(i?.7:-.5):Math.sin(st+i*PI)*sw*.95);arms.forEach((a,i)=>{const s=i?1:-1;a.rotation.x=air||won||sit?0:Math.sin(st+i*PI+PI)*sw*.9;a.rotation.z=mix(a.rotation.z,lobby&&i?2.5+wave:won||sit?s*(2.3+Math.sin(time*9)*.4):fly?s*2.75:air?s*2.1:s*.25,ease(16,dt))});
  bodyG.position.y=won?Math.abs(Math.sin(time*7))*.32:sit?-.2:Math.abs(Math.sin(st))*sw*.05;bodyG.rotation.x=mix(bodyG.rotation.x,won?0:sit?-.22:fly?1.2:run*(air?.05:.13),fly||sit||bodyG.rotation.x>.2?ease(13,dt):1);if(fly&&frames%3===0)burst(p.x,p.y+.5,p.z,1,['#ffffff'],{up:.2,spread:.3,size:.2,life:.6,g:0});const sy=p.dead?.25:(1-squash)*(air?1+Math.min(.13,Math.abs(p.vy)*.011):1+Math.sin(time*3)*.012);bodyG.scale.set(1/Math.sqrt(sy),sy,1/Math.sqrt(sy));tail.rotation.y=Math.sin(time*5)*.35;head.rotation.z=Math.sin(st)*sw*.05;
  blink-=dt;if(blink<0)blink=2+Math.random()*2.5;eyes.forEach(e=>e.scale.y=blink<.12?.008:e.userData.tall);tick(time,run);
  // السلايم رفيقك: يلحقك، ويصير تحتك بنطة السلايم.
  if(boosting>0){petAt.set(p.x,p.y-.32,p.z);pet.scale.set(1.5,.62,1.5)}else{const bx=p.x-Math.sin(p.face)*.35-Math.cos(p.face)*.85,bz=p.z-Math.cos(p.face)*.35+Math.sin(p.face)*.85;W.set(bx,air?p.y+.1:p.y,bz);const under=w.floor(bx,p.y+.4,bz);if(!air&&(under===null||under<p.y-.5))W.set(p.x-Math.sin(p.face)*.3,p.y,p.z-Math.cos(p.face)*.3+.02);petAt.lerp(W,ease(7,dt));const h=Math.abs(Math.sin(time*6))*(.15+run*.25);pet.scale.set(1+h*.12,1-h*.1+.05,1+h*.12);pet.userData.h=h}
  pet.position.copy(petAt);pet.position.y+=boosting>0?0:pet.userData.h||0;pet.rotation.y+=turn(pet.rotation.y,p.face)*ease(8,dt);pet.visible=kid.visible;
  const fl=w.floor(p.x,p.y,p.z),show=fl!==null&&kid.visible;shade.visible=ring.visible=show;if(show){const d=p.y-fl,k=Math.max(.45,1-d*.12);shade.position.set(p.x,fl+.015,p.z);shade.scale.setScalar(k*1.25);ring.position.set(p.x,fl+.025,p.z);ring.scale.setScalar(k);ring.visible=d>.35}
  const pf=w.floor(petAt.x,petAt.y+.4,petAt.z);petShade.visible=pf!==null&&pet.visible;if(pf!==null){petShade.position.set(petAt.x,pf+.012,petAt.z);petShade.scale.setScalar(.75)}
  let live=0;dust.forEach((d,i)=>{if(d.life>0){d.life-=dt;d.vy-=d.g*dt;d.x+=d.vx*dt;d.y+=d.vy*dt;d.z+=d.vz*dt;live++}const s=d.life>0?d.size*Math.min(1,d.life/d.full*1.6):0;M.compose(V.set(d.x||0,d.y||-99,d.z||0),Q.identity(),W.setScalar(s||1e-4));bits.setMatrixAt(i,M)});bits.visible=live>0;bits.instanceMatrix.needsUpdate=true;crew(dt);if(spook)drift(dt);
  // الكاميرا تلف مع الطريق بروحها، والسحب يمين يلفها لحظة.
  const h=w.heading();if(h!==null&&!won)yaw+=turn(yaw,h)*ease(1.7,dt);if(D.id===null){idle-=dt;if(idle<0)drag*=Math.exp(-dt*2.2)}
  // بالمدينة: السحب يلف الكاميرا وتبقى، وبعدها تلحق اتجاه المشي شوي شوي.
  if(town){yaw+=drag;drag=0;const d=turn(yaw,p.face);if(playing&&D.id===null&&idle<0&&run>.3&&Math.abs(d)<2.4)yaw+=d*ease(1.1,dt)*run;place.tick(time,dt,p,cam.position);doors(dt)}
  crane=mix(crane,sit&&!lobby?1:0,ease(5,dt));
  const spin=won?wonSpin():lobby?Math.sin(time*.3)*.12:0,a=yaw+drag+spin,tall=cam.aspect<.8,dist=won?6:lobby?tall?5.6:4.8:(tall?8.6:8.2)-crane*2.6,up=won?2.6:lobby?1.7:(tall?5:4.4)+crane*3.4,aside=lobby||won&&!playing,low=aside&&tall?-1.15:0,side=aside&&!tall?1.15:0;camY=mix(camY,air&&p.y>camY-.5?Math.max(camY,p.y-1.6):p.y,ease(air?5:7,dt));
  if(seat===null){camY=p.y;seat=1;eye.set(0,0,0);camAt.set(p.x-Math.sin(a)*dist,camY+up,p.z-Math.cos(a)*dist)}
  eye.set(p.x-Math.sin(a)*dist,camY+up,p.z-Math.cos(a)*dist);camAt.lerp(eye,ease(p.dead?2:9,dt));jolt*=Math.exp(-dt*8);cam.position.copy(camAt);cam.position.y+=Math.sin(time*55)*jolt;const f=won||lobby?0:2.4;cam.lookAt(p.x+Math.sin(a)*f-Math.cos(a)*side,camY+(won||lobby?.9:.7)+low,p.z+Math.cos(a)*f+Math.sin(a)*side);
  if(mk)overlook(dt);sky.position.copy(cam.position);sea.position.x=Math.round(p.x);sea.position.z=Math.round(p.z);seaMat.uniforms.t.value=time;
  gl.render(scene,cam)
 }
 const camAt=new T.Vector3();
 function loop(ms){
  raf=requestAnimationFrame(loop);const real=last?(ms-last)/1000:DT;last=ms;const dt=Math.min(race?.on?.12:.05,real);left+=dt;if(race?.on)shared();else if(town&&race)stroll();while(left>=DT){step(DT);left-=DT}draw(dt);if(playing)hud();
  // إذا الجهاز يتعب نخفف الدقة قبل السلاسة.
  if(real<.2){slow=mix(slow,real,.03);if(++frames>120&&slow>1/42&&dpr>1){dpr=Math.max(1,dpr-.35);frames=0;slow=0;size()}}
 }
 cv.addEventListener('webglcontextlost',e=>{e.preventDefault();cancelAnimationFrame(raf);card('<h2>وقفت الصورة</h2><p>سكّر الصفحة وافتحها مرة ثانية.</p>')},{signal:stop.signal});
 season(city?.camp,city?.feb,city?.ram);sound();size();if(city?.open)enterCity(lastDoor);else menu();raf=requestAnimationFrame(loop);
 return{hush(v){quiet=v;sound()},versus(v){if(!STAGES[v.stage])return false;hauntBy(v);load(v.stage);card('');return true},join(code){PAL.pals();join(code)},adopt(l,r){PAL.pals();link=l;l.listen(news);news(r)},visit(code){if(isMade(code))visit(code)},close(){if(link){link.close();friends?.onRoom?.(null)}cancelAnimationFrame(raf);stop.abort();clearTimeout(hud.t);ac?.close().catch(()=>{});gl.dispose();gl.forceContextLoss();root.innerHTML='';root.className=''},
  test:{get world(){return w},get ghost(){return spook},get maker(){return mk},build(n){build(n)},get memory(){return{...gl.info.memory}},get race(){return race},get link(){return link},get pals(){return pals},get town(){return town},get held(){return held},get yaw(){return yaw},get near(){return near},door(i){openDoor(i)},aim(a){yaw=a;seat=null},play(n,pilot){load(n);card('');auto=pilot||null},pilot(p){auto=p},get info(){return{dpr,calls:gl.info.render.calls,triangles:gl.info.render.triangles,ms:slow*1000}},feet(){V.set(w.p.x,w.p.y,w.p.z).project(cam);return(1-V.y)/2*root.clientHeight},frame(sec){for(let i=0;i<sec/DT;i++){step(DT);if(i%3===0)draw(DT*3)}}}}
}
