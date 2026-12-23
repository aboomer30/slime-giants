// تحدي القفز: الرسم والتحكم. القوانين كلها بـworld.mjs.
import * as T from './three.module.min.js';
import {World,STAGES,at,fistAt,FIST,DT,SEA} from './world.mjs';
const PI=Math.PI,TAU=PI*2,mix=(a,b,k)=>a+(b-a)*k,ease=(r,dt)=>1-Math.exp(-r*dt),turn=(a,b)=>Math.atan2(Math.sin(b-a),Math.cos(b-a));
const LOOK={
 day:{top:'#2f9fe0',mid:'#9be3f2',low:'#fff0cf',sea:['#1c7fd0','#5cc9f7'],base:'#e39a5d',under:'#b56c3d',ice:['#ff7fbe','#fff4f8','#ffd23f','#b79bff'],isle:'#ff7fbe',light:1.5,fill:1.55},
 sunset:{top:'#57279c',mid:'#ff7d9d',low:'#ffd596',sea:['#a81f77','#ff79bb'],base:'#8a4bd0',under:'#5b2a96',ice:['#fff3df','#5ef0bf','#ffd23f','#8fe3ff'],isle:'#fff3df',light:1.45,fill:1.45},
 night:{top:'#0f0628',mid:'#3b1c7c',low:'#8c4fe0',sea:['#b8321f','#ff9a3d'],base:'#8a5533',under:'#54301b',ice:['#99ce61','#c99a6b','#b79bff'],isle:'#99ce61',light:1.25,fill:1.35}
};
const ICON={
 home:'<path d="M4 11 12 4l8 7v9h-5v-6H9v6H4z"/>',again:'<path d="M12 5a7 7 0 1 1-6.7 5h2.3A4.8 4.8 0 1 0 12 7.2V10L7 6l5-4z"/>',
 on:'<path d="M4 9h4l5-4v14l-5-4H4zM15.5 8.5a5 5 0 0 1 0 7M18 6a8.5 8.5 0 0 1 0 12" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>',
 off:'<path d="M4 9h4l5-4v14l-5-4H4zM16 9.5l5 5M21 9.5l-5 5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',star:'<path d="m12 2.5 2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.3l-5.9 3.3 1.3-6.6L2.500 9.400l6.600-.8z"/>'
};
const icon=n=>`<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">${ICON[n]}</svg>`;
const CSS=`
.ob{position:fixed;inset:0;overflow:hidden;background:#2b1247;color:#fff6fb;font:600 17px/1.5 'Baloo Bhaijaan 2',system-ui,sans-serif;direction:rtl;touch-action:none;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none}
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
.obBig{display:block;width:100%;min-height:58px;border-radius:20px;background:#5ef0bf;color:#1f0a36!important;font-weight:800!important;font-size:21px!important;box-shadow:0 5px 0 #1f9b77;margin-bottom:14px}.obPick{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}.obPick button,.obLess{min-height:52px;border-radius:16px;background:#47266f;font-weight:700!important;font-size:15px!important;line-height:1.2!important;padding:6px 4px}.obLess{width:100%;font-size:17px!important}
.obStars{display:flex;justify-content:center;gap:6px;margin:10px 0 2px;color:#5a3a85}.obStars svg{width:58px}.obStars .on{color:#ffd23f}.obStars span{display:block;font-size:13px;color:#e9daf8;font-weight:600;line-height:1.2}
.ob:not(.play) .obJump,.ob:not(.play) .obHint,.ob:not(.play) .obTop,.ob:not(.play) .obWay,.ob:not(.play) .obTip{visibility:hidden}
@media(max-width:430px){.obTop{gap:6px;padding-inline:10px}.obTop [data-name]{display:none}}
.obCard.menu>div{margin:auto auto 0}@media(min-aspect-ratio:1/1){.obCard.menu{justify-content:flex-start}.obCard.menu>div{margin:auto 0;width:min(400px,52%)}}
@media(max-height:500px){.obTip{top:calc(66px + env(safe-area-inset-top))}.obJump{width:98px;height:98px;bottom:16px}.obHint{width:104px;height:104px;bottom:14px}.obStars svg{width:40px}.obCard>div{width:min(560px,100%);padding:14px 18px}}
@media(prefers-reduced-motion:reduce){.ob *{transition:none!important}}`;

export function openObby(root,{onHome=null,onFinish=null}={}){
 if(!document.getElementById('obCss')){const s=document.createElement('style');s.id='obCss';s.textContent=CSS;document.head.append(s)}
 root.className='ob';root.innerHTML=`<canvas aria-label="تحدي القفز"></canvas>
 <div class="obTop"><button class="obIcon" data-ob="home" aria-label="القائمة">${icon('home')}</button><span class="obPill" data-name></span><span class="obGap"></span><span class="obPill"><i></i><span data-coins dir="ltr"></span></span><button class="obIcon" data-ob="again" aria-label="من البداية">${icon('again')}</button><button class="obIcon" data-ob="sound" aria-label="الصوت"></button></div>
 <div class="obWay"><b></b></div><div class="obTip" role="status"></div><div class="obHint">اسحب هني عشان تمشي</div><div class="obStick"><b></b></div><button class="obJump">اقفز</button><div class="obCard"><div></div></div>`;
 const $=q=>root.querySelector(q),cv=$('canvas'),stop=new AbortController(),on=(el,ev,fn,o)=>el.addEventListener(ev,fn,{signal:stop.signal,...o});
 let gl;try{gl=new T.WebGLRenderer({canvas:cv,antialias:true,powerPreference:'high-performance'})}catch{$('.obCard').classList.add('on');$('.obCard>div').innerHTML='<h2>ما قدرنا نفتحها</h2><p>هالجهاز ما يدعم الرسم المجسم. جرّبها من جهاز ثاني.</p>';return{close(){stop.abort();root.innerHTML=''}}}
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
 const seaMat=new T.ShaderMaterial({uniforms:{t:{value:0},a:{value:new T.Color()},b:{value:new T.Color()},c:{value:new T.Color()}},vertexShader:'uniform float t;varying vec3 w;void main(){vec4 q=modelMatrix*vec4(position,1.);q.y+=sin(q.x*.33+t)*.28+sin(q.z*.4-t*1.2)*.28;w=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}',
  fragmentShader:'uniform float t;uniform vec3 a,b,c;varying vec3 w;void main(){float k=sin(w.x*.55+sin(w.z*.4+t*.7)*1.5)+sin(w.z*.6+sin(w.x*.35-t*.6)*1.6);vec3 m=mix(a,b,smoothstep(-1.4,1.1,k));m=mix(m,vec3(1.),smoothstep(1.62,1.7,k)*.65);float d=length(w-cameraPosition);gl_FragColor=vec4(mix(m,c,smoothstep(38.,125.,d)),1.);\n#include <colorspace_fragment>\n}'});
 const sea=mesh(new T.PlaneGeometry(300,300,70,70).rotateX(-PI/2),seaMat,scene,0,SEA-.4,0);

 // ---------- الشخصية: نفس بطل اللعبة ولبس القطوة ----------
 const kid=new T.Group(),bodyG=new T.Group();scene.add(kid);kid.add(bodyG);
 const mint=toon('#5ef0bf'),deep=toon('#2fc99a'),skin=toon('#ffe0bd'),dark=flat('#241038');
 const legs=[-1,1].map(s=>{const g=new T.Group();g.position.set(s*.13,.27,0);bodyG.add(g);lined(pill,deep,g,0,-.1,0,.085,.085,.085,.02);lined(ball,dark,g,0,-.2,.04,.1,.07,.14,.01);return g});
 lined(pill,mint,bodyG,0,.45,0,.235,.17,.2);mesh(ball,toon('#d9fff0'),bodyG,0,.42,.13,.15,.17,.1);
 const arms=[-1,1].map(s=>{const g=new T.Group();g.position.set(s*.24,.58,0);bodyG.add(g);lined(pill,mint,g,s*.03,-.12,0,.07,.09,.07,.02);lined(ball,skin,g,s*.04,-.27,0,.075,.075,.075,.02);return g});
 const head=new T.Group();head.position.set(0,.98,0);bodyG.add(head);lined(ball,mint,head,0,0,0,.41,.38,.38);
 for(const s of [-1,1]){const e=lined(cone,mint,head,s*.25,.37,-.02,.14,.3,.1,.03);e.rotation.z=-s*.32;const i=mesh(cone,toon('#ff9ecb'),head,s*.25,.36,.045,.075,.18,.05);i.rotation.z=-s*.32}
 mesh(ball,skin,head,0,-.03,.17,.31,.27,.235);
 const eyes=[-1,1].map(s=>{const e=mesh(small,dark,head,s*.115,0,.385,.042,.056,.025);mesh(small,flat('#ffffff'),e,.3,.4,.7,.32,.28,.3);mesh(small,toon('#ff9ab5'),head,s*.2,-.1,.33,.05,.032,.02);return e});
 const grin=mesh(new T.TorusGeometry(.055,.014,6,14,PI),dark,head,0,-.07,.402);grin.rotation.z=PI;
 const tail=new T.Group();tail.position.set(0,.36,-.2);bodyG.add(tail);{const c=new T.CatmullRomCurve3([[0,0,0],[0,.02,-.2],[0,.16,-.34],[0,.38,-.34],[0,.5,-.24]].map(a=>new T.Vector3(...a)));mesh(new T.TubeGeometry(c,18,.055,8),mint,tail);mesh(ball,toon('#d9fff0'),tail,0,.5,-.24,.075)}
 const pet=new T.Group();scene.add(pet);const jelly=lined(ball,toon('#4fe6d2'),pet,0,.2,0,.27,.21,.26,.025);for(const s of [-1,1]){mesh(small,dark,pet,s*.09,.23,.235,.03,.042,.02);mesh(small,toon('#ff9ab5'),pet,s*.15,.17,.215,.03,.02,.015)}
 {const l=mesh(ball,toon('#99ce61'),pet,.06,.45,0,.1,.035,.055);l.rotation.z=.5;mesh(tube,toon('#5a9b3a'),pet,0,.41,0,.014,.07,.014)}
 const shade=mesh(new T.CircleGeometry(.5,24).rotateX(-PI/2),new T.MeshBasicMaterial({map:blob,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4}),scene),petShade=mesh(shade.geometry,shade.material,scene);
 const ring=mesh(new T.RingGeometry(.42,.5,30).rotateX(-PI/2),new T.MeshBasicMaterial({color:'#ffffff',transparent:true,opacity:.75,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-5}),scene);

 // رذاذ ولمعات، كلها بشبكة وحدة.
 const N=90,bits=new T.InstancedMesh(small,new T.MeshBasicMaterial({color:'#ffffff'}),N),dust=Array.from({length:N},()=>({life:0})),M=new T.Matrix4(),Q=new T.Quaternion(),V=new T.Vector3(),W=new T.Vector3(),C=new T.Color();bits.frustumCulled=false;scene.add(bits);let bit=0;
 const burst=(x,y,z,n,cols,o={})=>{for(let i=0;i<n;i++){const d=dust[bit],a=Math.random()*TAU,s=(o.spread??2.4)*(.4+Math.random()*.7);Object.assign(d,{x,y,z,vx:Math.cos(a)*s,vz:Math.sin(a)*s,vy:(o.up??2.5)*(.5+Math.random()*.7),life:o.life??.6,full:o.life??.6,size:(o.size??.1)*(.6+Math.random()*.8),g:o.g??8});bits.setColorAt(bit,C.set(cols[i%cols.length]));bit=(bit+1)%N}if(bits.instanceColor)bits.instanceColor.needsUpdate=true};

 // ---------- بناء المرحلة ----------
 let w=null,no=0,stage=null,parts=[],coins=[],giants=[],look=LOOK.day,flags=[],gate=null;
 function giant(kind,to,k=1){
  const g=new T.Group(),e=[];to.add(g);g.scale.setScalar(k);
  if(kind==='mud'){
   const a=toon('#8a5533'),d=toon('#6a3f25'),l=toon('#c08a58');
   lined(slab(5,3.6,4.6,.9,.5),d,g,0,1.4,0,1,1,1,.02);lined(slab(6.4,4.6,5,1.2,.6),a,g,0,6,0,1,1,1,.02);mesh(slab(5.9,4.1,.5,1,.2),l,g,0,6.12,0);
   for(let i=0;i<6;i++){const s=mesh(cone,toon(i%2?'#99ce61':'#7db54b'),g,-2.2+i*.88,6.7+(i%2)*.25,.3-(i%3)*.5,.55,1.4+(i%2)*.5,.55);s.rotation.z=(i-2.5)*-.12}
   mesh(ball,toon('#5ef0bf',{emissive:'#1d8a6a'}),g,0,-.6,1.75,.75,.75,.4);
   for(const s of [-1,1]){mesh(ball,flat('#fff9ee'),g,s*1.35,3.9,2.1,.95,1.05,.5);e.push(mesh(ball,dark,g,s*1.35,3.9,2.5,.42,.5,.22));const b=mesh(slab(1.9,.5,.45,.2,.1),d,g,s*1.4,5.25,2.5);b.rotation.z=s*.22}
   const m=mesh(new T.TorusGeometry(.7,.13,8,20,PI),dark,g,0,2.2,2.36);m.rotation.z=PI;
  }else{
   const a=toon('#c98b5b'),l=toon('#f3cfa4');lined(ball,a,g,0,0,0,4.2,4.4,3.6,.12);mesh(ball,l,g,0,-.2,1.3,2.9,3.2,2.6);lined(ball,a,g,0,6,0,3.4,3,3,.12);
   for(const s of [-1,1]){lined(ball,a,g,s*2.6,8.3,0,1.2,1.2,.8,.1);mesh(ball,toon('#ff9ecb'),g,s*2.6,8.3,.45,.75,.75,.5);lined(ball,a,g,s*4,1.4,1.3,1.2,2.2,1.2,.1);mesh(ball,flat('#fff9ee'),g,s*1.2,6.5,2.55,.66,.75,.35);e.push(mesh(ball,dark,g,s*1.2,6.5,2.85,.32,.4,.16));mesh(ball,toon('#ff9ab5'),g,s*2.1,5.4,2.35,.5,.3,.3)}
   mesh(ball,l,g,0,5.2,2.4,1.25,.95,.9);mesh(ball,dark,g,0,5.65,3.2,.38,.26,.2);
  }
  giants.push({g,eyes:e.map(m=>({m,x:m.position.x,y:m.position.y}))});return g
 }
 function clear(){if(stage){scene.remove(stage);stage.traverse(o=>{if(o.isInstancedMesh)o.dispose()})}stage=new T.Group();scene.add(stage);parts=[];coins=[];giants=[];flags=[];gate=null}
 const rand=n=>()=>((n=Math.imul(n^n>>>15,1|n)+0x6D2B79F5|0)>>>0)/4294967296;
 function platform(o,i,r){
  const g=new T.Group(),box=o.kind==='box',h=o.island?1.6:1,ice=o.island?look.isle:look.ice[i%look.ice.length],inner=new T.Group();g.add(inner);stage.add(g);
  const top=o.fade?'#ffe37a':o.spring?'#ff4fa3':ice;
  mesh(box?slab(o.w-.16,o.d-.16,h,o.island?1.4:.45):puck(o.r-.08,h),toon(look.base),inner,0,-.04,0);
  mesh(box?slab(o.w,o.d,.34,o.island?1.5:.5,.14):puck(o.r,.34,.14),toon(top),inner);
  if(o.island){mesh(cone,toon(look.under),inner,0,-h-1.4,0,Math.min(o.w,o.d)*.42,3,Math.min(o.w,o.d)*.42).rotation.x=PI}
  // تنقيط السلايم من الحافة.
  const pts=[],put=(x,z)=>pts.push([x,z]);
  if(box){for(let x=-o.w/2+.45;x<=o.w/2-.4;x+=.52)put(x,o.d/2-.12),put(x,-o.d/2+.12);for(let z=-o.d/2+.6;z<=o.d/2-.5;z+=.52)put(o.w/2-.12,z),put(-o.w/2+.12,z)}else for(let a=0;a<TAU-.01;a+=TAU/Math.round(o.r*11))put(Math.cos(a)*(o.r-.12),Math.sin(a)*(o.r-.12));
  const d=new T.InstancedMesh(small,toon(top),pts.length);pts.forEach(([x,z],k)=>{const l=.2+r()*r()*.5;M.compose(V.set(x,-.13-l,z),Q.identity(),W.set(.17,l,.17));d.setMatrixAt(k,M)});inner.add(d);
  const part={o,i,g,inner,shake:0,bob:0};
  if(o.fade)for(const s of [-1,1]){const c=mesh(slab(.12,1.3,.05,.05,.02),toon('#d59a1c'),inner,s*.4,.03,s*.2);c.rotation.y=s*.7}
  if(o.spring){part.pad=mesh(puck(o.r*.72,.3,.12),toon('#ffd23f'),inner,0,.24,0);mesh(puck(o.r*.4,.1,.04),toon('#ff4fa3'),part.pad,0,.05,0)}
  if(o.spin){const [l]=o.spin;part.bar=new T.Group();g.add(part.bar);const m=geo('barMat'+l,()=>{const t=stripes.clone();t.repeat.set(1,l*1.3);t.needsUpdate=true;return new T.MeshToonMaterial({map:t,gradientMap:steps})}),b=mesh(tube,m,part.bar,0,.5,0,.2,l*2,.2);b.rotation.z=PI/2;for(const s of [-1,1])lined(ball,toon('#ffd23f'),part.bar,s*l,.5,0,.3);lined(tube,toon('#ffd23f'),g,0,.42,0,.34,.86,.34);lined(ball,toon('#ff4fa3'),g,0,.95,0,.36)}
  if(o.check){const f=new T.Group();f.position.set(o.w/2-.7,0,o.d/2-.7);inner.add(f);mesh(tube,toon('#fff6fb'),f,0,1.1,0,.06,2.2,.06);mesh(ball,toon('#ffd23f'),f,0,2.25,0,.14);const c=mesh(slab(1.1,.1,.7,.05,.04),toon('#cfc3dd').clone(),f,-.6,2.05,0);flags.push({i,f,c,up:0})}
  if(o.goal){
   gate=new T.Group();g.add(gate);const m=toon('#5ef0bf');lined(new T.TorusGeometry(1.65,.3,14,40,PI),m,gate,0,.9,0,1,1,1,.02);for(const s of [-1,1]){lined(tube,m,gate,s*1.65,.45,0,.3,.95,.3);lined(ball,m,gate,s*1.65,0,0,.52,.24,.52)}
   for(let k=0;k<7;k++){const a=.35+k*.41;mesh(small,m,gate,Math.cos(a)*1.42,.72+Math.sin(a)*1.42,0,.13,.3+(k%3)*.13,.13)}
   const s=new T.Shape();for(let k=0;k<10;k++){const a=k/10*TAU+PI/2,q=k%2?.3:.68;s[k?'lineTo':'moveTo'](Math.cos(a)*q,Math.sin(a)*q)}gate.star=lined(new T.ExtrudeGeometry(s,{depth:.16,bevelThickness:.08,bevelSize:.08,bevelSegments:2}).translate(0,0,-.08),toon('#ffd23f',{emissive:'#8a5a00'}),gate,0,3.45,0,1,1,1,.05);
   const n=w.path[i-1];gate.rotation.y=Math.atan2(n.x-o.x,n.z-o.z)
  }
  if(o.island&&!o.check){[[-.4,-.36],[.4,-.36],[-.4,.36]].slice(0,o.goal?2:3).forEach(([a,b],k)=>{const c=['#ffd23f','#8fe3ff','#ff7fbe'][k];lined(ball,toon(c),inner,a*o.w,.02,b*o.d,.42+k*.06,.5+k*.08,.42+k*.06,.03)})}
  for(const [x,z,s] of o.fists||[]){
   const f=new T.Group();stage.add(f);lined(slab(FIST.w,FIST.w,FIST.h,.7,.3),toon('#8a5533'),f,0,FIST.h,0,1,1,1,.02);for(let k=0;k<3;k++)mesh(ball,toon('#6a3f25'),f,-.8+k*.8,.42,FIST.w/2-.12,.34,.36,.24);
   const arm=lined(tube,toon('#6a3f25'),stage,0,0,0,.62,1,.62,.04),mark=mesh(new T.PlaneGeometry(FIST.w,FIST.w).rotateX(-PI/2),new T.MeshBasicMaterial({color:'#ff2d55',transparent:true,opacity:0,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3}),stage,x,o.y+.02,z);
   (part.fists||(part.fists=[])).push({f,arm,mark,x,z,s,from:null})
  }
  if(o.giant){const [x,z,a]=o.giant,b=giant('mud',stage,1.05);b.position.set(x,o.y-1.6,z);b.rotation.y=a;b.updateMatrixWorld();part.fists.forEach((f,k)=>{const j=(k?1:-1)*2.9;f.from=b.localToWorld(new T.Vector3(j,.1,.9));lined(ball,toon('#8a5533'),b,j,.1,.6,1.05,1.05,1.05,.1)})}
  parts.push(part)
 }
 const starGeo=geo('coinStar',()=>{const s=new T.Shape();for(let k=0;k<10;k++){const a=k/10*TAU+PI/2,q=k%2?.09:.2;s[k?'lineTo':'moveTo'](Math.cos(a)*q,Math.sin(a)*q)}return new T.ShapeGeometry(s)}),coinGeo=geo('coin',()=>new T.CylinderGeometry(.34,.34,.09,24).rotateX(PI/2));
 function scenery(kind,r){
  const mid=w.path[Math.floor(w.path.length/2)],end=w.path.at(-1);
  if(kind!=='night'){
   const n=70,c=new T.InstancedMesh(small,flat(kind==='day'?'#ffffff':'#ffe3d2',{fog:false}),n);let k=0;while(k<n){const a=r()*TAU,d=70+r()*70,x=end.x/2+Math.cos(a)*d,z=end.z/2+Math.sin(a)*d,y=9+r()*26,s=2.4+r()*2.4;for(let j=0;j<5&&k<n;j++,k++){M.compose(V.set(x+(j-2)*s*.85,y+(j%2)*s*.3,z+(r()-.5)*s),Q.identity(),W.setScalar(s*(j===2?1.15:.75)).multiply(new T.Vector3(1,.72,1)));c.setMatrixAt(k,M)}}stage.add(c)
  }else{const p=new Float32Array(900);for(let i=0;i<300;i++){const a=r()*TAU,h=.12+r()*.85,q=Math.sqrt(1-h*h);p.set([Math.cos(a)*q*200,h*200,Math.sin(a)*q*200],i*3)}const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));const s=new T.Points(g,new T.PointsMaterial({color:'#fff3c4',size:2.2,sizeAttenuation:false,fog:false}));stage.add(s);mesh(ball,flat('#fff0c2',{fog:false}),stage,60,62,-150,11)}
  if(kind==='day'){const g=giant('teddy',stage,1.7);g.position.set(-21,-3,-36);g.rotation.y=.9;const b=giant('teddy',stage,1.1);b.position.set(33,-3,-28);b.rotation.y=-1}
  // جزر وحلاوة بعيدة تعطي عمق.
  for(let i=0;i<9;i++){const a=i/9*TAU+.3,d=24+r()*18,x=mid.x+Math.cos(a)*d,z=mid.z+Math.sin(a)*d;if(w.path.some(o=>Math.hypot(o.x-x,o.z-z)<11)||kind==='day'&&Math.hypot(x+21,z+36)<14)continue;
   if(kind==='sunset'){const h=9+r()*9;mesh(tube,toon('#fff6ee'),stage,x,SEA+h/2,z,.42,h,.42);const l=mesh(tube,geo('lol',()=>new T.MeshToonMaterial({map:swirl,gradientMap:steps})),stage,x,SEA+h+2.6,z,3.4,.9,3.4);l.rotation.set(PI/2,0,0);l.rotation.z=-Math.atan2(mid.x-x,mid.z-z);giants.push({lolly:l,s:r()*9})}
   else{const s=2+r()*2.6;mesh(ball,toon(look.under),stage,x,SEA-.6,z,s*1.5,s,s*1.5);mesh(ball,toon(look.ice[i%look.ice.length]),stage,x,SEA+s*.35,z,s*1.25,s*.75,s*1.25)}}
 }
 function load(n){
  no=n;w=new World(n);look=LOOK[w.stage.sky];clear();const r=rand(n*97+5);
  skyMat.uniforms.a.value.set(look.top);skyMat.uniforms.b.value.set(look.mid);skyMat.uniforms.c.value.set(look.low);seaMat.uniforms.a.value.set(look.sea[0]);seaMat.uniforms.b.value.set(look.sea[1]);seaMat.uniforms.c.value.set(look.low);
  scene.fog=new T.Fog(look.low,45,150);sun.intensity=look.light;fill.intensity=look.fill;
  w.path.forEach((o,i)=>platform(o,i,r));scenery(w.stage.sky,r);
  for(const c of w.coins){const g=new T.Group();lined(coinGeo,toon('#ffd23f',{emissive:'#7a4b00'}),g,0,0,0,1,1,1,.05);for(const s of [-1,1]){const k=mesh(starGeo,flat('#fff6cf'),g,0,0,s*.052);if(s<0)k.rotation.y=PI}stage.add(g);coins.push({c,g,pop:0})}
  yaw=w.heading();drag=0;camY=0;seat=null;petAt.set(-.8,0,1.8);$('[data-name]').textContent=`${n+1}. ${w.stage.name}`;shown='';tipFor=-1;hud()
 }

 // ---------- أصوات قصيرة ----------
 let ac=null,quiet=false;try{quiet=localStorage.getItem('sg-obby-quiet')==='1'}catch{}
 const tone=(f,to,len,type='sine',v=.12,wait=0)=>{if(quiet||!ac)return;const t=ac.currentTime+wait,o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(Math.max(30,to),t+len);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+.012);g.gain.exponentialRampToValueAtTime(.0001,t+len);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+len+.02)};
 const wake=()=>{try{ac||(ac=new (window.AudioContext||window.webkitAudioContext)());if(ac.state!=='running')ac.resume().catch(()=>{})}catch{}};
 const SFX={jump:()=>tone(300,620,.16,'triangle'),boost:()=>{tone(240,900,.24,'sine',.16);tone(480,1300,.2,'triangle',.07,.04)},land:()=>tone(170,80,.09,'sine',.14),coin:()=>{tone(880,990,.07,'square',.04);tone(1320,1400,.13,'square',.04,.06)},spring:()=>tone(180,760,.32,'triangle',.18),crack:()=>tone(420,240,.1,'square',.03),gone:()=>tone(260,70,.25,'sawtooth',.04),hit:()=>tone(200,90,.18,'square',.07),slam:()=>{const d=Math.hypot(w.p.x-cue.x,w.p.z-cue.z);if(d<14)tone(110,36,.3,'sine',.3*(1-d/16))},squash:()=>tone(160,40,.34,'sawtooth',.12),splash:()=>{tone(500,90,.32,'sine',.16);tone(220,60,.3,'triangle',.1,.06)},check:()=>[523,659,784].forEach((f,i)=>tone(f,f,.16,'triangle',.11,i*.09)),win:()=>[523,659,784,1047,1319].forEach((f,i)=>tone(f,f,.24,'triangle',.13,i*.11)),back:()=>tone(330,520,.12,'triangle',.07)};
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
 on(document,'gesturestart',e=>e.preventDefault());on(root,'contextmenu',e=>e.preventDefault());on(document,'visibilitychange',()=>{last=0});

 // ---------- الواجهة ----------
 const say=t=>{const e=$('.obTip');if(t)e.textContent=t;e.classList.toggle('on',!!t)};
 function hud(){const s=w.got+' / '+w.coins.length;if(s!==shown){shown=s;$('[data-coins]').textContent=s}$('.obWay b').style.width=w.node/(w.path.length-1)*100+'%';if(tipFor!==w.node){tipFor=w.node;clearTimeout(hud.t);say(w.path[w.node].tip||'');if(w.path[w.node].tip)hud.t=setTimeout(()=>say(''),6500)}}
 const sound=()=>{$('[data-ob=sound]').innerHTML=icon(quiet?'off':'on');$('[data-ob=sound]').setAttribute('aria-pressed',String(!quiet))};
 function card(html,home){root.classList.toggle('play',!html);$('.obCard').classList.toggle('menu',!!home||w?.won);lobby=!!home;playing=!html;$('.obCard').classList.toggle('on',!!html);if(html)$('.obCard>div').innerHTML=html}
 function menu(){load(0);card(`<h1>تحدي القفز</h1><p>نط فوق الجزر، ولا تطيح بالسلايم!</p><button class="obBig" data-ob="go0">العب</button><div class="obPick">${STAGES.map((s,i)=>`<button data-ob="go${i}">${i+1}. ${s.name}</button>`).join('')}</div>${onHome?'<button class="obLess" data-ob="leave" style="margin-top:10px">رجوع</button>':''}`,true)}
 function result(){
  const all=w.got===w.coins.length,clean=!w.falls,s=Math.round(w.clock),end=no===STAGES.length-1;
  card(`<h2>${end?'خلصت التحدي!':'وصلت!'}</h2><div class="obStars">${[[1,'وصلت'],[all,'كل الذهب'],[clean,'بدون طيحة']].map(([y,t])=>`<div class="${y?'on':''}">${icon('star')}<span>${t}</span></div>`).join('')}</div><p>الذهب ${w.got} من ${w.coins.length} · الوقت ${Math.floor(s/60)}:${String(s%60).padStart(2,'0')} · الطيحات ${w.falls}</p>${end?'':`<button class="obBig" data-ob="go${no+1}">المرحلة الجاية</button>`}<button class="${end?'obBig':'obLess'}" data-ob="go${no}">عيدها</button>${end?'<button class="obLess" data-ob="home">القائمة</button>':''}`);
  onFinish?.({stage:no,coins:w.got,of:w.coins.length,falls:w.falls,seconds:s})
 }
 on(root,'click',e=>{const b=e.target.closest('[data-ob]');if(!b)return;wake();const a=b.dataset.ob;if(a.startsWith('go')){load(+a[2]);card('')}else if(a==='home')menu();else if(a==='again'){load(no);card('')}else if(a==='leave')onHome?.();else if(a==='sound'){quiet=!quiet;try{localStorage.setItem('sg-obby-quiet',quiet?'1':'0')}catch{}sound()}});

 // ---------- الحركة والرسم ----------
 let raf=0,last=0,left=0,time=0,squash=0,boosting=0,wonAt=0,slow=0,frames=0,blink=2,auto=null;
 function heard(e){
  if(e.name==='slam')cue=e;SFX[e.name]?.();
  if(e.name==='land'){squash=Math.min(.32,-e.hard*.018);burst(e.x,e.y+.08,e.z,6,['#ffffff'],{up:1,size:.09,life:.35})}
  if(e.name==='boost'){boosting=.4;burst(e.x,e.y,e.z,10,['#4fe6d2','#5ef0bf'],{up:.6,size:.12})}
  if(e.name==='coin')burst(e.x,e.y,e.z,9,['#ffd23f','#fff6cf'],{up:3,size:.08});
  if(e.name==='splash')burst(e.x,SEA+.2,e.z,22,look.sea,{up:8,spread:3.4,size:.24,life:.9,g:14});
  if(e.name==='slam'){const d=Math.hypot(w.p.x-e.x,w.p.z-e.z);if(d<12)jolt=.32*(1-d/12);burst(e.x,e.y+.1,e.z,14,['#c99a6b','#8a5533'],{up:3,spread:5,size:.16})}
  if(e.name==='hit'||e.name==='squash')burst(e.x,e.y+.6,e.z,10,['#ffd23f','#ff4fa3'],{up:3,size:.1});
  if(e.name==='crack')parts[e.i].shake=1;if(e.name==='spring')parts[e.i].bob=1;
  if(e.name==='check'){const f=flags.find(f=>f.i===e.i);f.up=1;f.c.material.color.set('#5ef0bf');say('انحفظ مكانك هني');clearTimeout(hud.t);hud.t=setTimeout(()=>{const t=w.path[w.node].tip;say(t||'');if(t)hud.t=setTimeout(()=>say(''),6500)},1500);tipFor=w.node}
  if(e.name==='back'){petAt.set(w.p.x-.7,w.p.y,w.p.z+.5);seat=null}
  if(e.name==='win'){wonAt=time;for(let i=0;i<4;i++)burst(e.x+(i-1.5),e.y+3,e.z,14,['#ffd23f','#ff4fa3','#5ef0bf','#8fe3ff'],{up:6,spread:4,size:.13,life:1.5,g:7});setTimeout(()=>{if(w.won&&playing&&!stop.signal.aborted)result()},2100)}
 }
 let jolt=0;const eye=new T.Vector3(),aim=new T.Vector3();
 function size(){const W0=root.clientWidth||innerWidth,H0=root.clientHeight||innerHeight;gl.setPixelRatio(dpr);gl.setSize(W0,H0,false);cam.aspect=W0/H0;cam.fov=cam.aspect<.8?66:cam.aspect<1.2?58:52;cam.setViewOffset(W0,H0,0,H0*(H0<500?.03:.07),W0,H0);cam.updateProjectionMatrix()}
 on(window,'resize',size);
 function step(dt){
  let mx=0,mz=0,jp=press&&playing;press=false;
  if(auto&&playing){const a=auto(dt);mx=a[0];mz=a[1];jp=a[2]}
  else if(playing&&!w.won){const x=J.dx+((keys.r||0)-(keys.l||0)),y=J.dy+((keys.d||0)-(keys.u||0)),a=yaw+drag,s=Math.sin(a),c=Math.cos(a);mx=-y*s-x*c;mz=-y*c+x*s}
  if(w.won){const o=w.path.at(-1),x=o.x-w.p.x,z=o.z-w.p.z,d=Math.hypot(x,z);if(d>.15){mx=x/d*.5;mz=z/d*.5}}
  w.step(dt,mx,mz,jp);for(const e of w.events)heard(e);w.events.length=0
 }
 function draw(dt){
  const p=w.p,t=w.t;time+=dt;
  for(const q of parts){const a=at(q.o,t),s=w.tiles[q.i];q.shake=s.left>0?1:0;q.bob*=Math.exp(-dt*5);
   q.drop=s.gone>0?Math.min(1,(q.drop||0)+dt*3):Math.max(0,(q.drop||0)-dt*4);q.g.position.set(a.x+q.shake*Math.sin(time*60)*.05,a.y,a.z);q.inner.position.y=-q.drop*5-(p.ground===q.i&&!q.o.island?.05:0);q.inner.scale.setScalar(Math.max(.001,1-q.drop));
   if(q.pad)q.pad.scale.y=1+Math.sin(q.bob*18)*q.bob*1.4+Math.sin(time*3)*.08;if(q.bar)q.bar.rotation.y=-t*q.o.spin[1];
   for(const f of q.fists||[]){const k=fistAt(f.s,t),y=q.o.y+k.y,x=f.x+(k.mode==='warn'?Math.sin(time*46)*.07:0);f.f.position.set(x,y,f.z);f.f.visible=Math.hypot(cam.position.x-f.x,cam.position.z-f.z)>4.6;f.arm.visible=f.f.visible&&(f.x-p.x)*Math.sin(yaw)+(f.z-p.z)*Math.cos(yaw)>-1.5;f.mark.material.opacity=k.mode==='warn'?.3+.25*Math.sin(time*18):k.mode==='slam'?.6:0;
    aim.set(x,y+FIST.h*.55,f.z);W.copy(f.from).sub(aim).normalize();aim.addScaledVector(W,1.15);V.copy(aim).add(f.from).multiplyScalar(.5);f.arm.position.copy(V);W.copy(aim).sub(f.from);const l=W.length();f.arm.scale.y=l;f.arm.quaternion.setFromUnitVectors(eye.set(0,1,0),W.divideScalar(l))}
  }
  for(const k of coins){if(k.c.got){k.pop+=dt*4;k.g.visible=k.pop<1;k.g.position.y+=dt*4;k.g.scale.setScalar(1-k.pop*.7);k.g.rotation.y+=dt*20;continue}const o=w.path[k.c.on],a=at(o,t);k.g.visible=w.tiles[k.c.on].gone<=0;k.g.position.set(a.x+k.c.dx,a.y+.85+Math.sin(time*2.6+k.c.dx+k.c.on)*.1,a.z+k.c.dz);k.g.rotation.y=time*2.4+k.c.on}
  for(const f of flags){f.c.rotation.y=Math.sin(time*3)*.18;f.c.position.y=mix(f.c.position.y,f.up?2.05:1.15,ease(6,dt))}
  if(gate?.star){gate.star.rotation.y=time*1.6;gate.star.position.y=3.45+Math.sin(time*2)*.12}
  for(const g of giants){if(g.lolly){g.lolly.rotation.y+=dt*.25;continue}g.g.position.y+=Math.sin(time*1.2+g.g.position.x)*.0025;V.set(p.x,p.y+1,p.z);g.g.worldToLocal(V);for(const e of g.eyes){const a=Math.atan2(V.x-e.x,Math.max(1,V.z)),b=Math.atan2(V.y-e.y,Math.hypot(V.x,V.z));e.m.position.x=e.x+Math.sin(a)*.34;e.m.position.y=e.y+Math.sin(b)*.36}}
  // الشخصية
  const run=Math.min(1,Math.hypot(p.vx,p.vz)/6),air=p.ground<0,won=w.won&&!air;squash*=Math.exp(-dt*11);boosting=Math.max(0,boosting-dt);kid.visible=!p.dead||p.dead>.55;kid.position.set(p.x,p.y,p.z);kid.rotation.y+=turn(kid.rotation.y,won?yaw+PI+(time-wonAt)*.5:lobby?yaw+PI+Math.sin(time*.7)*.35:p.face)*ease(14,dt);
  const st=time*13,wave=lobby?Math.sin(time*7)*.45:0,sw=won?0:run*(air?.25:1);legs.forEach((l,i)=>l.rotation.x=air?(i?.7:-.5):Math.sin(st+i*PI)*sw*.95);arms.forEach((a,i)=>{const s=i?1:-1;a.rotation.x=air||won?0:Math.sin(st+i*PI+PI)*sw*.9;a.rotation.z=mix(a.rotation.z,lobby&&i?2.5+wave:won?s*(2.3+Math.sin(time*9)*.4):air?s*2.1:s*.25,ease(16,dt))});
  bodyG.position.y=won?Math.abs(Math.sin(time*7))*.32:Math.abs(Math.sin(st))*sw*.05;bodyG.rotation.x=won?0:run*(air?.05:.13);const sy=p.dead?.25:(1-squash)*(air?1+Math.min(.13,Math.abs(p.vy)*.011):1+Math.sin(time*3)*.012);bodyG.scale.set(1/Math.sqrt(sy),sy,1/Math.sqrt(sy));tail.rotation.y=Math.sin(time*5)*.35;head.rotation.z=Math.sin(st)*sw*.05;
  blink-=dt;if(blink<0)blink=2+Math.random()*2.5;eyes.forEach(e=>e.scale.y=blink<.12?.008:.056);
  // السلايم رفيقك: يلحقك، ويصير تحتك بنطة السلايم.
  if(boosting>0){petAt.set(p.x,p.y-.32,p.z);pet.scale.set(1.5,.62,1.5)}else{const bx=p.x-Math.sin(p.face)*.35-Math.cos(p.face)*.85,bz=p.z-Math.cos(p.face)*.35+Math.sin(p.face)*.85;W.set(bx,air?p.y+.1:p.y,bz);const under=w.floor(bx,p.y+.4,bz);if(!air&&(under===null||under<p.y-.5))W.set(p.x-Math.sin(p.face)*.3,p.y,p.z-Math.cos(p.face)*.3+.02);petAt.lerp(W,ease(7,dt));const h=Math.abs(Math.sin(time*6))*(.15+run*.25);pet.scale.set(1+h*.12,1-h*.1+.05,1+h*.12);pet.userData.h=h}
  pet.position.copy(petAt);pet.position.y+=boosting>0?0:pet.userData.h||0;pet.rotation.y+=turn(pet.rotation.y,p.face)*ease(8,dt);pet.visible=kid.visible;
  const fl=w.floor(p.x,p.y,p.z),show=fl!==null&&kid.visible;shade.visible=ring.visible=show;if(show){const d=p.y-fl,k=Math.max(.45,1-d*.12);shade.position.set(p.x,fl+.015,p.z);shade.scale.setScalar(k*1.25);ring.position.set(p.x,fl+.025,p.z);ring.scale.setScalar(k);ring.visible=d>.35}
  const pf=w.floor(petAt.x,petAt.y+.4,petAt.z);petShade.visible=pf!==null&&pet.visible;if(pf!==null){petShade.position.set(petAt.x,pf+.012,petAt.z);petShade.scale.setScalar(.75)}
  let live=0;dust.forEach((d,i)=>{if(d.life>0){d.life-=dt;d.vy-=d.g*dt;d.x+=d.vx*dt;d.y+=d.vy*dt;d.z+=d.vz*dt;live++}const s=d.life>0?d.size*Math.min(1,d.life/d.full*1.6):0;M.compose(V.set(d.x||0,d.y||-99,d.z||0),Q.identity(),W.setScalar(s||1e-4));bits.setMatrixAt(i,M)});bits.visible=live>0;bits.instanceMatrix.needsUpdate=true;
  // الكاميرا تلف مع الطريق بروحها، والسحب يمين يلفها لحظة.
  const h=w.heading();if(h!==null&&!won)yaw+=turn(yaw,h)*ease(1.7,dt);if(D.id===null){idle-=dt;if(idle<0)drag*=Math.exp(-dt*2.2)}
  const spin=won?(time-wonAt)*.5:lobby?Math.sin(time*.3)*.12:0,a=yaw+drag+spin,tall=cam.aspect<.8,dist=won?6:lobby?tall?5.6:4.8:tall?8.6:8.2,up=won?2.6:lobby?1.7:tall?5:4.4,aside=lobby||won&&!playing,low=aside&&tall?-1.15:0,side=aside&&!tall?1.15:0;camY=mix(camY,air&&p.y>camY-.5?Math.max(camY,p.y-1.6):p.y,ease(air?5:7,dt));
  if(seat===null){camY=p.y;seat=1;eye.set(0,0,0);camAt.set(p.x-Math.sin(a)*dist,camY+up,p.z-Math.cos(a)*dist)}
  eye.set(p.x-Math.sin(a)*dist,camY+up,p.z-Math.cos(a)*dist);camAt.lerp(eye,ease(p.dead?2:9,dt));jolt*=Math.exp(-dt*8);cam.position.copy(camAt);cam.position.y+=Math.sin(time*55)*jolt;const f=won||lobby?0:2.4;cam.lookAt(p.x+Math.sin(a)*f-Math.cos(a)*side,camY+(won||lobby?.9:.7)+low,p.z+Math.cos(a)*f+Math.sin(a)*side);
  sky.position.copy(cam.position);sea.position.x=Math.round(p.x);sea.position.z=Math.round(p.z);seaMat.uniforms.t.value=time;
  gl.render(scene,cam)
 }
 const camAt=new T.Vector3();
 function loop(ms){
  raf=requestAnimationFrame(loop);const real=last?(ms-last)/1000:DT;last=ms;const dt=Math.min(.05,real);left+=dt;while(left>=DT){step(DT);left-=DT}draw(dt);if(playing)hud();
  // إذا الجهاز يتعب نخفف الدقة قبل السلاسة.
  if(real<.2){slow=mix(slow,real,.03);if(++frames>120&&slow>1/42&&dpr>1){dpr=Math.max(1,dpr-.35);frames=0;slow=0;size()}}
 }
 cv.addEventListener('webglcontextlost',e=>{e.preventDefault();cancelAnimationFrame(raf);card('<h2>وقفت الصورة</h2><p>سكّر الصفحة وافتحها مرة ثانية.</p>')},{signal:stop.signal});
 sound();size();menu();raf=requestAnimationFrame(loop);
 return{close(){cancelAnimationFrame(raf);stop.abort();clearTimeout(hud.t);ac?.close().catch(()=>{});gl.dispose();root.innerHTML='';root.className=''},
  test:{get world(){return w},play(n,pilot){load(n);card('');auto=pilot||null},pilot(p){auto=p},get info(){return{dpr,calls:gl.info.render.calls,triangles:gl.info.render.triangles,ms:slow*1000}},feet(){V.set(w.p.x,w.p.y,w.p.z).project(cam);return(1-V.y)/2*root.clientHeight},frame(sec){for(let i=0;i<sec/DT;i++){step(DT);if(i%3===0)draw(DT*3)}}}}
}
