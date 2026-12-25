// عدة الرسم المجسم المشتركة: حلبة السباق والغميضة. نفس شكل المدينة: حدود غامقة وألوان ناعمة.
import * as T from './three.module.min.js';
import {makeKid} from './kid.mjs';
const PI=Math.PI,TAU=PI*2;
export {T};
export function makeKit(){
 const steps=new T.DataTexture(new Uint8Array([118,190,255]),3,1,T.RedFormat);steps.needsUpdate=true;
 const mats=new Map(),toon=(c,o)=>{const k=c+JSON.stringify(o||0);if(!mats.has(k))mats.set(k,new T.MeshToonMaterial({color:c,gradientMap:steps,...o}));return mats.get(k)},flat=(c,o)=>{const k='f'+c+JSON.stringify(o||0);if(!mats.has(k))mats.set(k,new T.MeshBasicMaterial({color:c,...o}));return mats.get(k)};
 const ink=flat('#241038',{side:T.BackSide}),geos=new Map(),geo=(k,f)=>{if(!geos.has(k))geos.set(k,f());return geos.get(k)};
 const ball=geo('ball',()=>new T.SphereGeometry(1,24,18)),small=geo('small',()=>new T.SphereGeometry(1,12,9)),pill=geo('pill',()=>new T.CapsuleGeometry(1,1,6,14)),cone=geo('cone',()=>new T.ConeGeometry(1,1,18)),tube=geo('tube',()=>new T.CylinderGeometry(1,1,1,18));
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
 const star=geo('bigStar',()=>{const s=new T.Shape();for(let k=0;k<10;k++){const a=k/10*TAU+PI/2,q=k%2?.45:1;s[k?'lineTo':'moveTo'](Math.cos(a)*q,Math.sin(a)*q)}return new T.ExtrudeGeometry(s,{depth:.24,bevelThickness:.1,bevelSize:.1,bevelSegments:2}).translate(0,0,-.12)});
 const shadeMat=new T.MeshBasicMaterial({map:blob,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4}),shadow=(to,r=1)=>mesh(geo('shade',()=>new T.CircleGeometry(.5,24).rotateX(-PI/2)),shadeMat,to,0,.02,0,r,1,r);
 const M=new T.Matrix4(),Q=new T.Quaternion(),E=new T.Euler,V=new T.Vector3(),W=new T.Vector3();
 // نسخ كثيرة من شكل واحد بضربة وحدة: [x,y,z,sx,sy,sz,دوران].
 const many=(g,m,list,to)=>{const o=new T.InstancedMesh(g,m,list.length);list.forEach(([x,y,z,sx=1,sy=sx,sz=sx,ry=0],i)=>{o.setMatrixAt(i,M.compose(V.set(x,y,z),Q.setFromEuler(E.set(0,ry,0)),W.set(sx,sy,sz)))});to.add(o);return o};
 const kit={T,steps,toon,flat,ink,geo,ball,small,pill,cone,tube,slab,puck,mesh,lined,paint,stripes,swirl,blob,star,shadow,many,giant:()=>new T.Group};
 kit.kid=(look,to)=>makeKid(T,kit,look,to);
 kit.free=()=>{for(const g of geos.values())g.dispose?.();for(const m of mats.values())m.dispose();steps.dispose()};
 return kit
}
const SKIES={day:['#3f9bf0','#9fdcff','#fff1d6'],sunset:['#5b3fa8','#ff8f6b','#ffe0a3'],galaxy:['#120a3a','#4a2a9a','#ff7fc4']};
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
