// عدة الرسم المجسم المشتركة: حلبة السباق والغميضة. نفس شكل المدينة: حدود غامقة وألوان ناعمة.
import * as T from './three.module.min.js';
import {makeKid} from './kid.mjs';
const PI=Math.PI,TAU=PI*2,two=f=>[-1,1].map(f);
export {T};
// سلايم مجسم بلون وعلامة فوق راسه: لاعب الكورة، والحكم، والجمهور.
function makeSlime(kit,to,col,kind){
 const {mesh,lined,toon,flat,ball,small,cone,tube,pill}=kit,g=new T.Group,b=new T.Group,m=toon(col),gold=toon('#ffd23f'),green=toon('#3fae5a'),white=toon('#fffaf2');to.add(g);g.add(b);b.position.y=.58;
 lined(ball,m,b,0,0,0,.56,.5,.5,.035);mesh(ball,toon('#ffffff',{transparent:true,opacity:.5}),b,-.2,.24,.3,.1,.07,.05);
 two(s=>{mesh(small,flat('#fff'),b,s*.19,.08,.41,.13,.16,.1);mesh(small,flat('#24103c'),b,s*.19,.08,.49,.07,.1,.05);mesh(small,toon('#ff9ab5'),b,s*.35,-.08,.36,.07,.045,.04)});const s=mesh(new T.TorusGeometry(.08,.02,6,14,PI),flat('#24103c'),b,0,-.08,.47);s.rotation.z=PI;
 const feet=two(s=>lined(ball,toon('#5a2c86'),g,s*.24,.12,.06,.17,.12,.24,.02)),top=new T.Group;b.add(top);top.position.y=.46;
 if(kind==='leaf')two(s=>{const l=lined(ball,green,top,s*.16,.16,0,.2,.07,.11,.02);l.rotation.z=s*.6});
 else if(kind==='bee'){two(s=>{const a=mesh(tube,flat('#24103c'),top,s*.14,.14,0,.02,.3,.02);a.rotation.z=-s*.4;mesh(small,flat('#24103c'),top,s*.21,.3,0,.07)});for(const y of [-.36,-.62])mesh(tube,flat('#24103c'),top,0,y,-.02,.545-(y<-.5?.02:0),.1,.49)}
 else if(kind==='fin'){const f=lined(cone,toon('#1f8fd0'),top,0,.14,-.08,.08,.5,.3,.02);f.rotation.x=-.3;two(s=>{const x=lined(cone,toon('#1f8fd0'),b,s*.6,0,-.05,.2,.32,.07,.02);x.rotation.z=-s*1.5})}
 else if(kind==='berry'){for(let i=0;i<5;i++){const a=i/5*TAU,l=mesh(cone,green,top,Math.cos(a)*.16,.05,Math.sin(a)*.16,.1,.3,.05);l.rotation.z=-Math.cos(a)*1.1;l.rotation.x=Math.sin(a)*1.1}for(let i=0;i<9;i++)mesh(small,gold,b,Math.sin(i*2.4)*.46,Math.cos(i*1.7)*.26,Math.abs(Math.cos(i*2.4))*.36+.06,.028,.045,.028)}
 else if(kind==='cactus'){two(s=>{lined(pill,m,b,s*.62,.12,0,.1,.16,.1,.02)});const f=mesh(ball,toon('#ff7fbe'),top,0,.1,0,.15,.1,.15);mesh(small,gold,f,0,.8,0,.4);for(let i=0;i<10;i++){const q=mesh(cone,white,b,Math.sin(i*2.4)*.5,Math.cos(i*1.9)*.3,Math.cos(i*2.4)*.44,.02,.12,.02);q.lookAt(9*Math.sin(i*2.4),1,9*Math.cos(i*2.4))}}
 else if(kind==='ice')for(const [x,h] of [[-.2,.34],[0,.56],[.2,.34]]){const q=lined(cone,toon('#e8fbff'),top,x,h/2-.04,0,.12,h,.12,.02);q.rotation.z=-x}
 else if(kind==='moon'){const q=mesh(new T.TorusGeometry(.2,.07,8,18,PI*1.25),toon('#fff3a8'),top,0,.26,0);q.rotation.z=1.9;top.userData.spin=1}
 else if(kind==='flame')for(const [x,h,c] of [[-.16,.4,'#ff5d3a'],[.16,.4,'#ff5d3a'],[0,.62,'#ffb52e']])lined(cone,toon(c),top,x,h/2-.06,0,.15,h,.13,.02);
 else if(kind==='robot'){mesh(tube,toon('#5a6a86'),top,0,.14,0,.03,.26,.03);mesh(small,toon('#ff5d73',{emissive:'#a01030'}),top,0,.3,0,.1);two(s=>{const e=lined(tube,toon('#5a6a86'),b,s*.56,.05,0,.14,.12,.14,.02);e.rotation.z=PI/2})}
 else if(kind==='crown'){lined(tube,gold,top,0,.06,0,.25,.14,.25,.02);for(let i=0;i<5;i++){const a=i/5*TAU;mesh(cone,gold,top,Math.cos(a)*.2,.24,Math.sin(a)*.2,.08,.24,.08)}}
 else{lined(ball,toon('#fff'),top,0,.02,0,.34,.12,.34,.02);lined(ball,m,top,0,.16,0,.1)}
 return{g,tick(t,run,o={}){const j=o.happy?Math.abs(Math.sin(t*9))*.5:run*Math.abs(Math.sin(t*10))*.16;b.position.y=.58+j;b.scale.set(1-j*.12,1+Math.sin(t*(run?20:3))*(run?.05:.03),1);b.rotation.x=run*.14;feet.forEach((f,i)=>{f.position.z=.06+Math.sin(t*14+i*PI)*.24*run;f.position.y=.12+Math.max(0,Math.cos(t*14+i*PI))*.12*run+(o.happy?j*.6:0)});if(top.userData.spin)top.rotation.y=t*1.5}}
}
export function makeKit(){
 const steps=new T.DataTexture(new Uint8Array([118,190,255]),3,1,T.RedFormat);steps.needsUpdate=true;
 const mats=new Map(),toon=(c,o)=>{const k=c+JSON.stringify(o||0);if(!mats.has(k))mats.set(k,new T.MeshToonMaterial({color:c,gradientMap:steps,...o}));return mats.get(k)},flat=(c,o)=>{const k='f'+c+JSON.stringify(o||0);if(!mats.has(k))mats.set(k,new T.MeshBasicMaterial({color:c,...o}));return mats.get(k)};
 const ink=flat('#241038',{side:T.BackSide}),geos=new Map(),geo=(k,f)=>{if(!geos.has(k))geos.set(k,f());return geos.get(k)};
 const ball=geo('ball',()=>new T.SphereGeometry(1,24,18)),small=geo('small',()=>new T.SphereGeometry(1,12,9)),pill=geo('pill',()=>new T.CapsuleGeometry(1,1,6,14)),cone=geo('cone',()=>new T.ConeGeometry(1,1,18)),tube=geo('tube',()=>new T.CylinderGeometry(1,1,1,18));
 const slab=(w,d,h,r,b=.12,c=8,e=3)=>geo(['slab',w,d,h,r,b,c].join(),()=>{
  const s=new T.Shape(),x=w/2-b,y=d/2-b,q=Math.min(r,x,y);b=Math.min(b,h/2-.01);
  s.moveTo(-x+q,-y);s.lineTo(x-q,-y);s.quadraticCurveTo(x,-y,x,-y+q);s.lineTo(x,y-q);s.quadraticCurveTo(x,y,x-q,y);s.lineTo(-x+q,y);s.quadraticCurveTo(-x,y,-x,y-q);s.lineTo(-x,-y+q);s.quadraticCurveTo(-x,-y,-x+q,-y);
  const g=new T.ExtrudeGeometry(s,{depth:h-2*b,bevelThickness:b,bevelSize:b,bevelSegments:e,curveSegments:c});g.rotateX(-PI/2);g.translate(0,-(h-b),0);return g});
 const puck=(r,h,b=.12,n=5,c=40)=>geo(['puck',r,h,b,c].join(),()=>{const p=[];p.push(new T.Vector2(0,-h));for(let i=0;i<=n;i++){const a=-PI/2+i/n*PI/2;p.push(new T.Vector2(r-b+Math.cos(a)*b,-h+b+Math.sin(a)*b))}for(let i=0;i<=n;i++){const a=i/n*PI/2;p.push(new T.Vector2(r-b+Math.cos(a)*b,-b+Math.sin(a)*b))}p.push(new T.Vector2(0,0));return new T.LatheGeometry(p,c)});
 const mesh=(g,m,to,x=0,y=0,z=0,sx=1,sy=sx,sz=sx)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);o.scale.set(sx,sy,sz);to.add(o);return o};
 const lined=(g,m,to,x,y,z,sx=1,sy=sx,sz=sx,line=.035)=>{const o=mesh(g,m,to,x,y,z,sx,sy,sz);const k=mesh(g,ink,o);k.scale.set(1+line/sx,1+line/sy,1+line/sz);return o};
 const paint=(k,w,h,f)=>geo('t'+k,()=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;return t});
 const stripes=paint('stripes',64,64,(c,w)=>{c.fillStyle='#fff7ee';c.fillRect(0,0,w,w);c.fillStyle='#ff3f7f';for(let i=-1;i<2;i++){c.beginPath();c.moveTo(i*w,0);c.lineTo(i*w+w/2,0);c.lineTo(i*w+w*1.5,w);c.lineTo(i*w+w,w);c.fill()}});
 const swirl=paint('swirl',256,256,(c,w)=>{c.fillStyle='#fff4e4';c.fillRect(0,0,w,w);for(let k=0;k<6;k++){c.fillStyle=k%2?'#ff5b98':'#ffd23f';c.beginPath();c.moveTo(w/2,w/2);for(let i=0;i<=40;i++){const r=i/40*w*.72,a=k/6*TAU+i/40*2.4;c.lineTo(w/2+Math.cos(a)*r,w/2+Math.sin(a)*r)}for(let i=40;i>=0;i--){const r=i/40*w*.72,a=(k+.55)/6*TAU+i/40*2.4;c.lineTo(w/2+Math.cos(a)*r,w/2+Math.sin(a)*r)}c.fill()}});
 const blob=paint('blob',64,64,(c,w)=>{const g=c.createRadialGradient(32,32,4,32,32,31);g.addColorStop(0,'#1b0830cc');g.addColorStop(.7,'#1b083088');g.addColorStop(1,'#1b083000');c.fillStyle=g;c.fillRect(0,0,w,w)});
 const star=geo('bigStar',()=>{const s=new T.Shape();for(let k=0;k<10;k++){const a=k/10*TAU+PI/2,q=k%2?.45:1;s[k?'lineTo':'moveTo'](Math.cos(a)*q,Math.sin(a)*q)}return new T.ExtrudeGeometry(s,{depth:.24,bevelThickness:.1,bevelSize:.1,bevelSegments:2}).translate(0,0,-.12)});
 const shadeMat=new T.MeshBasicMaterial({map:blob,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4}),shadow=(to,r=1)=>mesh(geo('shade',()=>new T.CircleGeometry(.5,24).rotateX(-PI/2)),shadeMat,to,0,.02,0,r,1,r);
 const M=new T.Matrix4(),Q=new T.Quaternion(),E=new T.Euler,V=new T.Vector3(),W=new T.Vector3();
 // نسخ كثيرة من شكل واحد بضربة وحدة: [x,y,z,sx,sy,sz,دوران].
 const many=(g,m,list,to)=>{const o=new T.InstancedMesh(g,m,list.length);list.forEach(([x,y,z,sx=1,sy=sx,sz=sx,ry=0],i)=>{o.setMatrixAt(i,M.compose(V.set(x,y,z),Q.setFromEuler(E.set(0,ry,0)),W.set(sx,sy,sz)))});to.add(o);return o};
 const kit={T,steps,toon,flat,ink,geo,ball,small,pill,cone,tube,slab,puck,mesh,lined,paint,stripes,swirl,blob,star,shadow,many,giant:()=>new T.Group};
 kit.kid=(look,to)=>makeKid(T,kit,look,to);kit.slime=(to,col,kind,low)=>makeSlime(low?{...kit,...kit.low()}:kit,to,col,kind);
 // نفس الأشكال بمثلثات أقل: للزحمة والبعيد.
 kit.low=()=>({slab:(w,d,h,r,b)=>slab(w,d,h,r,b,2,1),puck:(r,h,b)=>puck(r,h,b,1,r>3?32:20),small:geo('ball6',()=>new T.SphereGeometry(1,9,7)),ball:geo('ball8',()=>new T.SphereGeometry(1,14,10)),tube:geo('tube8',()=>new T.CylinderGeometry(1,1,1,12)),cone:geo('cone8',()=>new T.ConeGeometry(1,1,12)),pill:geo('pill8',()=>new T.CapsuleGeometry(1,1,3,10))});
 // يدمج القطع الثابتة بقطعة وحدة: كل الألوان بضربة رسم وحدة، والحدود بضربة. اللي عليه رسمة أو يلمع يبقى بمادته.
 kit.bake=g=>{
  g.updateMatrixWorld(true);const inv=new T.Matrix4().copy(g.matrixWorld).invert(),m=new T.Matrix4,at=new T.Matrix4,n3=new T.Matrix3,v=new T.Vector3,sets=new Map;
  g.traverse(o=>{if(!o.isMesh)return;const a=o.material,k=a===ink?ink:a.map||a.transparent||a.side!==T.FrontSide||a.isShaderMaterial||a.emissive?.getHex()?a:'all';(sets.get(k)||sets.set(k,[]).get(k)).push(o)});
  const out=[...sets].map(([k,list])=>{
   const pos=[],nor=[],uv=[],col=[],idx=[],all=k==='all',map=!all&&k.map;
   for(const o of list){const G=o.geometry,p=G.attributes.position,q=G.attributes.normal,u=G.attributes.uv,c=o.material.color;for(let z=0;z<(o.isInstancedMesh?o.count:1);z++){
    m.multiplyMatrices(inv,o.matrixWorld);if(o.isInstancedMesh){o.getMatrixAt(z,at);m.multiply(at)}n3.getNormalMatrix(m);const b=pos.length/3;
    for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).applyMatrix4(m);pos.push(v.x,v.y,v.z);v.fromBufferAttribute(q,i).applyMatrix3(n3).normalize();nor.push(v.x,v.y,v.z);if(map)uv.push(u.getX(i),u.getY(i));if(all)col.push(c.r,c.g,c.b)}
    if(G.index)for(let i=0;i<G.index.count;i++)idx.push(b+G.index.getX(i));else for(let i=0;i<p.count;i++)idx.push(b+i)}}
   const G=new T.BufferGeometry,put=(name,a,n)=>a.length&&G.setAttribute(name,new T.Float32BufferAttribute(a,n));put('position',pos,3);put('normal',nor,3);put('uv',uv,2);put('color',col,3);G.setIndex(idx);
   if(all&&!mats.has('all'))mats.set('all',new T.MeshToonMaterial({vertexColors:true,gradientMap:steps}));return new T.Mesh(G,all?mats.get('all'):k)});
  g.clear();for(const o of out)g.add(o);return g
 };
 // قطيع: شكل واحد مدموج ومنه نسخ كثيرة تتحرك.
 kit.herd=(g,n,to)=>{kit.bake(g);const O=new T.Object3D,C=new T.Color,sets=g.children.map(o=>{const q=new T.InstancedMesh(o.geometry,o.material,n);q.frustumCulled=false;to.add(q);return q});
  const herd={sets,put(i,x,y,z,s=1,ry=0,rx=0,rz=0){O.position.set(x,y,z);O.rotation.set(rx,ry,rz);O.scale.setScalar(s||.0001);O.updateMatrix();for(const q of sets){q.setMatrixAt(i,O.matrix);q.instanceMatrix.needsUpdate=true}},dye(i,c){for(const q of sets)if(q.material!==ink){q.setColorAt(i,C.set(c));q.instanceColor.needsUpdate=true}},show(on){for(const q of sets)q.visible=on}};for(let i=0;i<n;i++)herd.put(i,0,-60,0,0);return herd};
 // مشية: رجل قدام ويد ورا.
 kit.stride=(f,t,run)=>{f.legs.forEach((l,i)=>l.rotation.x=Math.sin(t*13+i*PI)*run*.95);f.arms.forEach((a,i)=>{a.rotation.x=Math.sin(t*13+i*PI+PI)*run*.9;a.rotation.z=(i?1:-1)*.25})};
 // إيده فوق: الراس كبير، فالإيد تطول وتنفتح على الجنبين عشان تبين من قدام ومن الجنب. on من صفر لين واحد.
 kit.cheer=(f,on,t=0,rest=-1.1)=>f.arms.forEach((a,i)=>{const s=i?1:-1,h=a.children[1];a.userData.hy??=h.scale.y;a.rotation.x=rest*(1-on);a.rotation.z=s*(.12+on*(2.28+Math.sin(t*14+i)*.13));a.scale.set(1+on*.45,1+on*1.75,1+on*.45);h.scale.y=a.userData.hy*(1-on*.47)});
 // نشيل شكل تبدّل، ونخلي الأشكال المشتركة.
 kit.drop=g=>{const keep=new Set(geos.values());g.removeFromParent();g.traverse(o=>{if(o.isMesh&&!keep.has(o.geometry))o.geometry.dispose()})};
 kit.free=()=>{for(const g of geos.values())g.dispose?.();for(const m of mats.values())m.dispose();steps.dispose()};
 return kit
}
// عصا المشي: تطلع وين ما يحط إصبعه، ومعاها الأسهم بالكيبورد.
export function makeStick({box,hud}){
 const stick=document.createElement('div'),J={id:null,x:0,y:0,dx:0,dy:0},keys={};stick.className='hkStick';stick.innerHTML='<b></b>';hud.append(stick);const knob=stick.firstChild;
 const down=e=>{if(J.id!==null||e.target.closest('button'))return;J.id=e.pointerId;try{box.setPointerCapture(J.id)}catch{}e.preventDefault();const r=box.getBoundingClientRect();J.x=e.clientX;J.y=e.clientY;stick.style.cssText=`display:block;left:${e.clientX-r.left}px;top:${e.clientY-r.top}px`;knob.style.transform=''},
  move=e=>{if(e.pointerId!==J.id)return;const a=e.clientX-J.x,b=e.clientY-J.y,d=Math.hypot(a,b)||1,k=Math.min(1,d/46);J.dx=a/d*k;J.dy=b/d*k;knob.style.transform=`translate(${J.dx*42}px,${J.dy*42}px)`},up=e=>{if(e.pointerId!==J.id)return;J.id=null;J.dx=J.dy=0;stick.style.display='none'};
 box.addEventListener('pointerdown',down);box.addEventListener('pointermove',move);box.addEventListener('pointerup',up);box.addEventListener('pointercancel',up);
 const key=e=>{if(/^Arrow/.test(e.key)){keys[e.key]=e.type==='keydown'?1:0;e.preventDefault()}};addEventListener('keydown',key);addEventListener('keyup',key);
 return{read(){const x=J.dx+(keys.ArrowRight||0)-(keys.ArrowLeft||0),z=J.dy+(keys.ArrowDown||0)-(keys.ArrowUp||0),l=Math.max(1,Math.hypot(x,z));return{x:x/l,z:z/l}},stop(){removeEventListener('keydown',key);removeEventListener('keyup',key)}}
}
const SKIES={day:['#3f9bf0','#9fdcff','#fff1d6'],sunset:['#5b3fa8','#ff8f6b','#ffe0a3'],galaxy:['#120a3a','#4a2a9a','#ff7fc4'],snow:['#6fb4f5','#c9e8ff','#fbf6ff'],sea:['#1f86e0','#7fdcf5','#e6fff4'],candy:['#7ec8ff','#ffc9ec','#fff3d6']};
// المشهد: كاميرا وسما وإضاءة ورذاذ، ويتأقلم مع المقاس وسرعة الجهاز.
export function makeView(host,kit,{label='',sky='day',fog=[70,190],state,fov=[72,60,54],high}={}){
 const {mesh,small}=kit,box=document.createElement('div');box.className='v3';box.innerHTML='<canvas class="arcCanvas"></canvas><div class="v3Hud"></div>';host.append(box);
 const cv=box.firstChild;cv.setAttribute('aria-label',label);cv.state=state;let gl;
 try{gl=new T.WebGLRenderer({canvas:cv,antialias:true,powerPreference:'high-performance'})}catch{box.innerHTML='<p class="v3No">📵</p>';box.dispatchEvent(new CustomEvent('no3d',{bubbles:true}));return null}
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(60,1,.1,420),sun=new T.DirectionalLight('#fff4dd',1.5),fill=new T.HemisphereLight('#ffffff',sky==='galaxy'?'#7a5bff':'#b48bff',1.5),[a,b,c]=SKIES[sky];sun.position.set(6,14,9);scene.add(sun,fill);scene.fog=new T.Fog(sky==='galaxy'?'#4a2a9a':c,...fog);
 const dome=mesh(new T.SphereGeometry(320,24,16),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,fog:false,uniforms:{a:{value:new T.Color(a)},b:{value:new T.Color(b)},c:{value:new T.Color(c)}},vertexShader:'varying vec3 v;void main(){v=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform vec3 a,b,c;varying vec3 v;void main(){float h=normalize(v).y;vec3 k=mix(c,b,smoothstep(-.04,.2,h));k=mix(k,a,smoothstep(.16,.75,h));gl_FragColor=vec4(k,1.);\n#include <colorspace_fragment>\n}'}),scene);dome.renderOrder=-2;
 const N=80,bits=new T.InstancedMesh(small,new T.MeshBasicMaterial({color:'#ffffff'}),N),dust=Array.from({length:N},()=>({life:0})),M=new T.Matrix4,Q=new T.Quaternion,V=new T.Vector3,W=new T.Vector3,C=new T.Color;bits.frustumCulled=false;scene.add(bits);let bit=0;
 let dpr=Math.min(2,devicePixelRatio||1),raf=0,last=0,alive=true,slow=0,frames=0,wide=0;
 const view={box,cv,gl,scene,cam,hud:box.lastChild,time:0,step:null,draw:null,zoom:0,
  burst(x,y,z,n,cols,o={}){for(let i=0;i<n;i++){const d=dust[bit],a=Math.random()*TAU,s=(o.spread??2.4)*(.4+Math.random()*.7);Object.assign(d,{x,y,z,vx:Math.cos(a)*s,vz:Math.sin(a)*s,vy:(o.up??2.5)*(.5+Math.random()*.7),life:o.life??.6,full:o.life??.6,size:(o.size??.1)*(.6+Math.random()*.8),g:o.g??8});bits.setColorAt(bit,C.set(cols[i%cols.length]));bit=(bit+1)%N}if(bits.instanceColor)bits.instanceColor.needsUpdate=true},
  size(){
   const r=box.parentNode.getBoundingClientRect(),w=Math.max(200,Math.min(r.width||innerWidth,1120)),low=innerHeight<500,h=high?high(w):Math.max(low?180:300,innerHeight-Math.max(0,box.getBoundingClientRect().top)-(low?8:14));
   box.style.width=w+'px';box.style.height=h+'px';gl.setPixelRatio(dpr);gl.setSize(w,h,false);cam.aspect=w/h;wide=cam.aspect;view.base=wide<.8?fov[0]:wide<1.2?fov[1]:fov[2];cam.fov=view.base+view.zoom;cam.updateProjectionMatrix()},
  get wide(){return wide},
  // صورة من اللي قدامه الحين، بنسبة غلاف مجلة.
  snap(w=300,h=400,from=cam){gl.render(scene,from);const c=document.createElement('canvas');c.width=w;c.height=h;const W=cv.width,H=cv.height,z=Math.min(W/w,H/h);c.getContext('2d').drawImage(cv,(W-w*z)/2,(H-h*z)/2,w*z,h*z,0,0,w,h);return c.toDataURL('image/jpeg',.82)},
  stop(){alive=false;cancelAnimationFrame(raf);removeEventListener('resize',view.size);scene.traverse(o=>{if(o.isInstancedMesh)o.dispose();else if(o.isMesh)o.geometry.dispose()});kit.free();gl.dispose();gl.forceContextLoss();box.remove()},
  go(){
   view.size();addEventListener('resize',view.size);const loop=ms=>{
    if(!alive)return;raf=requestAnimationFrame(loop);const real=Math.min(.3,(ms-(last||ms))/1000);last=ms;if(document.hidden)return;view.time+=real;
    // جهاز ضعيف: نقلل الدقة شوي بدل ما تقطّع.
    if(++frames>40){slow+=((real>.024?1:0)-slow)*.03;if(slow>.6&&dpr>1){dpr=Math.max(1,dpr*.8);slow=0;frames=0;view.size()}}
    view.step?.(real);if(!alive)return;
    for(let i=0;i<N;i++){const d=dust[i];if(d.life>0){d.life-=real;d.vy-=d.g*real;d.x+=d.vx*real;d.y+=d.vy*real;d.z+=d.vz*real}const k=d.life>0?d.size*Math.min(1,d.life/d.full*2):.0001;bits.setMatrixAt(i,M.compose(V.set(d.x||0,d.y||-99,d.z||0),Q,W.set(k,k,k)))}bits.instanceMatrix.needsUpdate=true;
    if(Math.abs(cam.fov-view.base-view.zoom)>.05){cam.fov=view.base+view.zoom;cam.updateProjectionMatrix()}
    view.draw?.(real,view.time);dome.position.copy(cam.position);gl.render(scene,cam)
   };raf=requestAnimationFrame(loop)}
 };
 return view
}
