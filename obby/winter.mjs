// موسم الشتاء مجسم: حرب الثلج، والكشتة من الطريق لين لقط الفقع. الرسم واللمس بس، والقواعد بـplay/winter.mjs.
import {T,makeKit,makeView,makeStick} from './kit.mjs';
import {makePet} from './kid.mjs';
import {picOf} from './homeart.mjs';
import {artM,makeShas,makeTent,makeFire,makeCamel,makeFalcon,makeJerboa} from './camp.mjs';
import {Winter,TRIP,TOGETHER,HALF,PILES,HOLES,HEAP,FIRE,CAMPT,TRUCK,LOADS,PLACE,GRILL,READY,TENT,DIG,ROAD,dune} from '../play/winter.mjs';
import {makeMusic} from '../play/music.mjs';
import {hud as topBar} from '../play/arcade.mjs';
const PI=Math.PI,TAU=PI*2,INK='#24103c',clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),two=f=>[-1,1].map(f),mix=(a,b,k)=>a+(b-a)*k,rnd=(i,s=1)=>{const v=Math.sin(i*127.1+s*311.7)*43758.5;return v-Math.floor(v)};
const GLOW=['#ffd23f','#5ef0bf','#ff9ecb','#8fe3ff'],JOY=['#ffd23f','#ff5d9e','#5ef0bf','#8fe3ff','#b79bff'],HATS=['#ff5d73','#3fa9ff','#5fc04a','#b678ff'];
// ثلج، عصر، غروب، ليل، فجر، ضحى.
const MOOD=[{sky:['#4f9bee','#bfe4ff','#f4fbff'],sun:1.35,fill:1.65,sc:'#ffffff',fc:'#ffffff',gc:'#a9c8f5'},{sky:['#3f8fe0','#ffe0a8','#ffe9c4'],sun:1.6,fill:1.5,sc:'#fff0cc',fc:'#ffffff',gc:'#f0b878'},{sky:['#5b3fa8','#ff8f6b','#ffd79a'],sun:1.35,fill:1.4,sc:'#ffd0a0',fc:'#ffe4dc',gc:'#c98a7a'},{sky:['#060b2c','#16246a','#4a58b8'],sun:.5,fill:.95,sc:'#a9bcff',fc:'#7f92ff',gc:'#4a4a9a'},{sky:['#4a5fc0','#ffb08a','#ffe6b8'],sun:1.2,fill:1.35,sc:'#ffdcb0',fc:'#fff0ea',gc:'#d9a07a'},{sky:['#3f9bf0','#b5e4ff','#fff3d6'],sun:1.6,fill:1.55,sc:'#fff4dd',fc:'#ffffff',gc:'#e8bd84'}];
const ICON={s:'❄️',d:'🚙',c:'⛺',n:'🌙',f:'🌅'};
/* ---------- أرض الثلج ---------- */
function snowLand(kit,to){
 const {mesh,lined,toon,flat,ball,cone,slab}=kit,low=kit.low(),G=new T.Group,st=new T.Group;to.add(G);G.add(st);
 mesh(kit.geo('wnGround',()=>new T.CircleGeometry(150,40).rotateX(-PI/2)),toon('#eef6ff'),G,0,0,-10);kit.many(kit.geo('wnPatch',()=>new T.CircleGeometry(1,18).rotateX(-PI/2)),flat('#ffffff'),Array.from({length:26},(_,i)=>[(rnd(i)*2-1)*15,.012,6-rnd(i,2)*42,.7+rnd(i,3)*1.7,1,.4+rnd(i,4)*.8]),G);
 for(const h of HOLES){lined(low.ball,toon('#ffffff'),st,h.x,.02,h.z+.72,1.2,.62,.7,.03);lined(low.ball,toon('#f4faff'),st,h.x-.85,0,h.z+.6,.55,.36,.5,.03)}
 // سور ثلج على الجنبين، ونخل عليه ثلج، وبيت ثلج بالآخر.
 for(let i=0;i<13;i++)two(s=>lined(low.ball,toon(i%2?'#ffffff':'#e8f3ff'),st,s*(8.300+rnd(i,s+3)*.5),.15,5.500-i*2.300,1.300,.95+rnd(i,7)*.5,1.500,.03));
 for(let i=0;i<9;i++)two(s=>{const x=s*(10.500+rnd(i,s+9)*4),z=4-i*3.600,h=3.200+rnd(i,s+5)*1.500;const k=lined(low.tube,toon('#9a6238'),st,x,h/2,z,.24,h,.24,.03);k.rotation.z=s*.05;for(let q=0;q<6;q++){const a=q/6*TAU,l=lined(low.ball,toon('#5fae7a'),st,x+Math.cos(a)*.95,h+.02,z+Math.sin(a)*.95,.95,.1,.3,.02);l.rotation.set(0,-a,-.35);const w=mesh(low.ball,toon('#ffffff'),st,x+Math.cos(a)*.85,h+.14,z+Math.sin(a)*.85,.8,.09,.24);w.rotation.set(0,-a,-.35)}mesh(low.ball,toon('#ffffff'),st,x,h+.2,z,.5,.3,.5)});
 lined(ball,toon('#dcefff'),st,0,0,-26,4.200,3.600,4,.04);for(let r=1;r<4;r++)for(let i=0;i<10;i++){const a=(i+(r%2)*.5)/10*PI,y=r*.9,q=Math.sqrt(Math.max(0,1-(y/3.600)**2));mesh(low.slab(.95,.1,.5,.1,.03),toon('#ffffff'),st,Math.cos(a)*4.150*q,y+.2,-26+Math.sin(a)*3.950*q).rotation.y=PI/2-a}lined(low.slab(2.400,1.600,2.100,.8,.1),toon('#bfe0fa'),st,0,2.050,-21.700);mesh(low.slab(1.500,.2,1.650,.6,.05),flat('#24406e'),st,0,1.650,-20.850);
 kit.bake(st);
 const heaps=PILES.map(p=>{const g=new T.Group;g.position.set(p.x,0,p.z);G.add(g);const ring=mesh(kit.geo('wnRing',()=>new T.RingGeometry(.88,1,34).rotateX(-PI/2)),flat('#3fa9ff',{transparent:true,opacity:.85,depthWrite:false}),g,0,.04,0,1.350);ring.renderOrder=1;kit.shadow(g,2.200);const b=[[-.38,.24,.2],[.38,.24,.2],[0,.24,-.34],[0,.24,.42],[-.16,.6,.02],[.2,.62,.06]].map(([x,y,z])=>lined(low.ball,toon('#ffffff'),g,x,y,z,.3,.3,.3,.035));return{g,b,ring}});
 // الثلج ينزل من السما.
 const N=90,fl=new T.InstancedMesh(low.small,flat('#ffffff'),N),M=new T.Matrix4;fl.frustumCulled=false;G.add(fl);
 return{G,heaps,snow(t,cx,cz){for(let i=0;i<N;i++){const y=9.500-((t*(1.100+rnd(i,2)*.9)+rnd(i,3)*11)%10.500),s=.045+rnd(i,4)*.05;M.makeScale(s,s,s);M.setPosition(cx+(rnd(i)*2-1)*10+Math.sin(t*.8+i)*.4,y,cz+3-rnd(i,5)*20);fl.setMatrixAt(i,M)}fl.instanceMatrix.needsUpdate=true}}
}
function foeModel(kit,to,i,big){
 const {mesh,lined,toon,flat,cone}=kit,low=kit.low(),g=new T.Group,b=new T.Group,w=toon('#ffffff'),hat=toon(HATS[i]);to.add(g);g.add(b);const face=(y,z,s)=>{two(q=>{mesh(low.small,flat(INK),b,q*.2*s,y,z,.075*s,.1*s,.05);const r=mesh(low.slab(.24,.05,.05,.02,.01),flat(INK),b,q*.21*s,y+.2*s,z-.02);r.rotation.z=q*.4});const c=lined(cone,toon('#ff8a2e'),b,0,y-.12*s,z+.14*s,.08*s,.34*s,.08*s,.02);c.rotation.x=PI/2;const m=mesh(new T.TorusGeometry(.12*s,.026,6,12,PI),flat(INK),b,0,y-.28*s,z-.02)};
 if(big){lined(low.ball,w,b,0,.8,0,.98,.86,.92,.035);lined(low.ball,w,b,0,2,0,.7,.66,.66,.035);face(2.080,.62,1.250);lined(low.tube,toon('#3a3050'),b,0,2.600,0,.62,.08,.62,.02);lined(low.tube,toon('#3a3050'),b,0,2.900,0,.4,.56,.4,.03);mesh(low.tube,toon('#ff5d73'),b,0,2.700,0,.42,.13,.42);const s=lined(new T.TorusGeometry(.52,.14,8,18).rotateX(PI/2),hat,b,0,1.520,0,1,1,1,.04);for(let k=0;k<3;k++)mesh(low.small,flat(INK),b,0,1.200-k*.32,.86+(k===1?.05:0),.07)}
 else{lined(low.ball,w,b,0,.6,0,.62,.56,.56,.035);face(.68,.52,1);lined(low.ball,hat,b,0,.98,-.02,.46,.3,.44,.03);mesh(low.tube,toon('#ffffff'),b,0,.92,0,.475,.1,.455);mesh(low.ball,toon('#ffffff'),b,0,1.300,-.02,.13)}
 two(s=>{const a=mesh(low.tube,toon('#7a4a2b'),b,s*(big?1.200:.72),big?1.350:.75,0,.045,big?.95:.5,.045);a.rotation.z=s*-1});kit.bake(b);g.visible=false;return{g,b}
}
/* ---------- البر: أرض مستوية للمخيم، وطعوس تمشي للطريق ---------- */
function sandLand(kit,to){
 const {mesh,lined,toon,flat}=kit,low=kit.low(),G=new T.Group,flatG=new T.Group,road=new T.Group;to.add(G);G.add(flatG,road);
 mesh(kit.geo('wnSand',()=>new T.CircleGeometry(150,40).rotateX(-PI/2)),toon('#efc98d'),flatG,0,0,-10);kit.many(kit.geo('wnPatch',()=>new T.CircleGeometry(1,18).rotateX(-PI/2)),toon('#fbe2b4'),Array.from({length:24},(_,i)=>[(rnd(i)*2-1)*14,.012,6-rnd(i,2)*36,.8+rnd(i,3)*1.800,1,.25+rnd(i,4)*.5]),flatG);
 const st=new T.Group;flatG.add(st);for(let i=0;i<16;i++)mesh(low.ball,toon(i%2?'#e6b974':'#f3d09a'),st,(rnd(i)*2-1)*62,-1,-30-rnd(i,2)*42,11+rnd(i,3)*11,3+rnd(i,4)*4,7);
 // عرفج حوالين المكان.
 const bush=(to,x,z,s)=>{for(let k=0;k<7;k++){const a=k/7*TAU,m=mesh(low.cone,toon(k%2?'#8aa64a':'#6f8f3e'),to,x+Math.cos(a)*.22*s,.26*s,z+Math.sin(a)*.22*s,.09*s,.62*s,.09*s);m.rotation.set(Math.sin(a)*.6,0,-Math.cos(a)*.6)}};
 for(let i=0;i<20;i++){const s=i%2?1:-1;bush(st,s*(7.600+rnd(i,2)*5),5-i*1.500,1+rnd(i,3)*.7)}for(let i=0;i<8;i++)lined(low.ball,toon('#c9a06a'),st,(i%2?1:-1)*(7.300+rnd(i,8)*6),.1,4-i*3.400,.4,.28,.34,.03);kit.bake(st);
 // الطريق: شبكة رمل ترتفع وتنزل مع المسافة.
 const W=16,L=54,X=2.600,Z=2.200,geo=new T.PlaneGeometry(1,1,W,L).rotateX(-PI/2),pos=geo.attributes.position,nor=geo.attributes.normal,col=new Float32Array(pos.count*3),A=new T.Color('#efc98d'),B=new T.Color('#fbe3b4'),C=new T.Color;geo.setAttribute('color',new T.BufferAttribute(col,3));const land=new T.Mesh(geo,new T.MeshToonMaterial({vertexColors:true,gradientMap:kit.steps}));land.frustumCulled=false;road.add(land);
 const H=(x,d)=>{const a=Math.max(0,Math.abs(x)-6);return dune(d)*(1-Math.min(.5,a*.05))+a*.34*(1+.8*Math.sin(d/11+x*.25))+Math.max(0,a-7)*.25};
 const bed=new T.Group,O=new T.Group;bush(O,0,0,1);const bushes=kit.herd(O,26,road);
 return{G,flatG,road,H,move(d){const base=Math.floor(d/Z)*Z;let n=0;for(let j=0;j<=L;j++)for(let i=0;i<=W;i++,n++){const x=(i-W/2)*X*(1+Math.abs(i-W/2)*.05),D=base-6*Z+(L-j)*Z*1,h=H(x,D),e=.6;pos.setXYZ(n,x,h,-(D-d));const nx=(H(x-e,D)-H(x+e,D))/(2*e),nz=(H(x,D+e)-H(x,D-e))/(2*e),l=Math.hypot(nx,1,nz);nor.setXYZ(n,nx/l,1/l,nz/l);C.copy(A).lerp(B,clamp(h*.32+((Math.round(D/Z)%3===0)?.25:0),0,1));col[n*3]=C.r;col[n*3+1]=C.g;col[n*3+2]=C.b}pos.needsUpdate=nor.needsUpdate=geo.attributes.color.needsUpdate=true;
  for(let i=0;i<26;i++){const span=100,D=Math.floor((d-10-i*span/26)/span+1)*span+i*span/26,s=i%2?1:-1,x=s*(6.300+rnd(i,Math.floor(D/span)+1)*7);bushes.put(i,x,H(x,D)-.05,-(D-d),1.100+rnd(i,6)*.8,i)}}}
}
export function openWinter(host,ctx){
 const P=ctx.party,mode=ctx.level|0,scale=P?P.len/TOGETHER.reduce((a,p)=>a+p[1],0):1,parts=P?TOGETHER.map(([k,n])=>[k,n*scale]):mode===2?TRIP:[['s',75]],kit=makeKit(),top=topBar(host,ctx),slot=P?P.slot:0;
 const g=new Winter({parts,own:P?P.rand(20+slot):Math.random,x:P?(slot-1.500)*1.100:0});g.slot=slot;let wait=P?0:1.300,fin=-1;
 const game={g,hint:()=>g.hint(),get wait(){return wait},get fin(){return fin},get radio(){return radio.on},get tune(){return radio.tune}},view=makeView(host,kit,{label:'موسم الشتاء',sky:'day',fog:[45,120],fov:[58,48,44],state:()=>game});if(!view)return{stop(){}};
 const {scene,cam,hud}=view,{mesh,lined,toon,flat,geo,ball,small,cone,tube}=kit,low=kit.low(),quad=geo('scQ',()=>new T.PlaneGeometry(1,1)),radio=makeMusic(()=>ctx.audio?.());
 const has=k=>parts.some(p=>p[0]===k),trip=has('d'),snow=has('s')?snowLand(kit,scene):null,sand=trip?sandLand(kit,scene):null;
 const dome=scene.children.find(o=>o.renderOrder===-2).material.uniforms,sun=scene.children.find(o=>o.isDirectionalLight),fillL=scene.children.find(o=>o.isHemisphereLight),col=new T.Color;
 const mood=(a,b,k)=>{const A=MOOD[a],B=MOOD[b],set=(o,f)=>o.set(f(A)).lerp(col.set(f(B)),k);['a','b','c'].forEach((q,i)=>set(dome[q].value,m=>m.sky[i]));scene.fog.color.copy(dome.c.value);set(sun.color,m=>m.sc);set(fillL.color,m=>m.fc);set(fillL.groundColor,m=>m.gc);sun.intensity=mix(A.sun,B.sun,k);fillL.intensity=mix(A.fill,B.fill,k)};
 const board=(m,x,y,z,s)=>{const o=mesh(quad,m,scene,x,y,z,s);o.renderOrder=4;return o},ringG=geo('wnRing',()=>new T.RingGeometry(.88,1,34).rotateX(-PI/2)),mark=(c,o=.9)=>{const r=mesh(ringG,flat(c,{transparent:true,opacity:o,depthWrite:false}),scene,0,-9,0);r.renderOrder=1;return r};
 /* ---------- حرب الثلج ---------- */
 const foes=snow?Array.from({length:4},(_,i)=>[foeModel(kit,scene,i,false),foeModel(kit,scene,i,true)]):[],aims=snow?Array.from({length:4},()=>mark('#ff4f6d')):[],shots=snow?Array.from({length:14},()=>({m:lined(low.ball,toon('#ffffff'),scene,0,-9,0,.22,.22,.22,.035),s:kit.shadow(scene,.6)})):[],flakes=snow?Array.from({length:34},()=>board(artM(kit,'flake'),0,-9,0,.6)):[];
 const peng=snow&&(()=>{const o=new T.Group,b=new T.Group,q=toon('#ffc21a',{emissive:'#5a3a00'});scene.add(o);o.add(b);lined(low.ball,q,b,0,.62,0,.46,.6,.42,.035);mesh(low.ball,toon('#fffaf0'),b,0,.54,.14,.33,.45,.32);two(s=>{mesh(low.small,flat(INK),b,s*.15,.88,.36,.06);const f=lined(low.ball,q,b,s*.5,.6,0,.1,.34,.2,.02);f.rotation.z=s*.6;lined(low.ball,toon('#ff8a2e'),b,s*.2,.06,.14,.16,.07,.22,.02)});const k=mesh(cone,toon('#ff8a2e'),b,0,.76,.46,.09,.2,.07);k.rotation.x=PI/2;kit.shadow(o,1.200);o.visible=false;return{o,b}})();
 /* ---------- المخيم ---------- */
 const camp=trip&&(()=>{
  const G=new T.Group;scene.add(G);const tent=makeTent(kit,G),fire=makeFire(kit,G),shas=makeShas(kit,G);tent.g.rotation.y=.35;const shade=kit.shadow(tent.g,5.600);kit.shadow(shas.g,5);
  const rug=new T.Group;G.add(rug);mesh(low.slab(3.600,1.700,.06,.1,.02),toon('#b3262e'),rug,0,.07,0);for(const z of [-.62,.62])mesh(low.slab(3.600,.16,.065,.03,.02),toon('#17131c'),rug,0,.075,z);for(let i=0;i<6;i++){const m=mesh(low.slab(.4,.4,.07,.03,.02),toon(i%2?'#ffb52e':'#fff3dc'),rug,-1.400+i*.56,.08,0);m.rotation.y=PI/4}
  const pot=new T.Group;rug.add(pot);lined(low.ball,toon('#ffd23f'),pot,1.150,.3,0,.2,.2,.2,.02);lined(low.cone,toon('#ffd23f'),pot,1.150,.56,0,.13,.26,.13,.02);const sp=mesh(low.tube,toon('#ffd23f'),pot,1.380,.36,0,.035,.26,.035);sp.rotation.z=-.8;for(const x of [-1.150,-.8])lined(low.tube,toon('#8fe3ff'),pot,x,.18,.1,.09,.18,.09,.015);
  const seat=new T.Group;rug.add(seat);two(s=>{lined(low.slab(.7,1.500,.36,.14,.1),toon(s>0?'#3a7fd0':'#ff8a2e'),seat,s*2.350,.38,0,1,1,1,.02);mesh(low.slab(.72,.5,.38,.05,.03),toon('#fff3dc'),seat,s*2.350,.385,0)});
  // الوكر والصقر.
  const perch=new T.Group;G.add(perch);lined(low.tube,toon('#8a5a34'),perch,0,.55,0,.06,1.100,.06,.02);lined(low.tube,toon('#5fc04a'),perch,0,1.120,0,.24,.12,.24,.02);const falcon=makeFalcon(kit,G);
  const load=['tent','wood','pot','rug','water','food'].map((k,i)=>{const m=mesh(quad,artM(kit,k),shas.bed,(i%3-1)*.55,.5+(i>2?.35:0),-.2+(i>2?-.4:0),.8);m.renderOrder=3;return m});
  const at=(part)=>{const f=part==='f';tent.g.position.set(f?-6:CAMPT.x,0,f?1.600:CAMPT.z);tent.g.rotation.y=f?.7:.35;shas.g.position.set(f?6:TRUCK.x,0,f?1.400:TRUCK.z);shas.g.rotation.y=f?PI-.5:PI*.82;fire.g.position.set(f?-2.700:FIRE.x,0,f?4.300:FIRE.z);const q=f?TENT:PLACE.rug;rug.position.set(q.x,0,q.z);perch.position.set(f?2.900:1.200,0,f?4:-7.400)};
  return{G,tent,shade,fire,shas,rug,seat,perch,falcon,load,at}})();
 const twigs=trip?Array.from({length:9},()=>board(artM(kit,'wood'),0,-9,0,.8)):[],grill=trip?GRILL.map((q,i)=>{const o=new T.Group;o.position.set(q.x,0,q.z);scene.add(o);lined(low.tube,toon('#5a4a5f'),o,0,.3,0,.05,.6,.05,.02);lined(low.tube,toon('#4a4458'),o,0,.6,0,.44,.16,.44,.02);mesh(low.tube,flat('#ff7a2e'),o,0,.66,0,.36,.08,.36);for(let k=-1;k<2;k++)mesh(low.slab(.04,.04,.7,.01,.005),toon('#2b2433'),o,k*.17,.72,0);const m=artM(kit,'kebab').clone(),p=mesh(quad,m,o,0,1.250,0,1);p.renderOrder=4;const r=mark('#ffd23f');r.position.set(0,.05,0);o.add(r);const st=mesh(quad,picOf(kit,'⭐'),o,.42,1.750,0,.42);st.renderOrder=5;return{o,m,p,r,st}}):[];
 const fall=trip&&{m:board(picOf(kit,'🌟'),0,-9,0,1.200),r:mark('#ffe58a',.7)};
 const sky=trip&&(()=>{const G=new T.Group;scene.add(G);const l=[];for(let i=0;i<230;i++){const a=-PI*(.08+rnd(i)*.84),e=.035+rnd(i,2)**2*1.100,R=250,s=.4+rnd(i,3)**3*1.100;l.push([Math.cos(a)*Math.cos(e)*R,Math.sin(e)*R,Math.sin(a)*Math.cos(e)*R,s])}const st=kit.many(low.small,flat('#ffffff',{fog:false}),l,G);st.frustumCulled=false;const moon=mesh(geo('wnDisc',()=>new T.CircleGeometry(1,32)),flat('#fff6d8',{fog:false}),G,27,34,-228,10),sunD=mesh(geo('wnDisc',()=>new T.CircleGeometry(1,32)),flat('#ffd98a',{fog:false}),scene,-14,4,-105,7);for(const m of [moon,sunD])m.renderOrder=-1;return{G,moon,sunD}})();
 /* ---------- الطريق ---------- */
 const roadPics=trip?Array.from({length:16},()=>board(artM(kit,'wood'),0,-9,0,1.500)):[],roadShade=trip?roadPics.map(()=>kit.shadow(scene,1.200)):[],camels=trip?[0,1].map(()=>makeCamel(kit,scene)):[],soft=trip?[0,1,2].map(()=>{const o=new T.Group;scene.add(o);const m=mesh(geo('wnPatch',()=>new T.CircleGeometry(1,18).rotateX(-PI/2)),toon('#c98f4a'),o,0,.1,0,1.700,1,1.900);mesh(geo('wnPatch'),toon('#b57a38'),o,.2,.12,.1,1.050,1,1.200);for(let i=0;i<4;i++)mesh(low.small,toon('#8a5a2e'),o,Math.sin(i*2.2)*.9,.16,Math.cos(i*2.2)*.9,.13,.07,.13);return o}):[];
 /* ---------- الفقع ---------- */
 const spots=trip?Array.from({length:12},()=>{const o=new T.Group;scene.add(o);mesh(geo('wnPatch',()=>new T.CircleGeometry(1,18).rotateX(-PI/2)),toon('#d9a765'),o,0,.03,0,.78,1,.62).renderOrder=1;const q=lined(low.ball,toon('#e3b476'),o,0,.02,0,.5,.26,.42,.03),t=lined(low.ball,toon('#e9c79a'),o,0,.2,0,.3,.25,.28,.035),k=[-.6,.5,1.700].map(a=>{const m=mesh(low.slab(.34,.05,.03,.01,.005),flat('#7a4a20'),o,Math.cos(a)*.42,.17,Math.sin(a)*.3+.12);m.rotation.y=-a;return m}),r=mesh(ringG,flat('#ffffff',{transparent:true,opacity:.95,depthWrite:false}),o,0,.05,0,.9);r.renderOrder=2;return{o,q,t,k,r}}):[],truf=[toon('#e9c79a'),toon('#d99a55'),toon('#ffc21a',{emissive:'#6a4400'})];
 const jerboa=trip&&makeJerboa(kit,scene),jring=trip&&kit.shadow(jerboa.g,1),cloud=trip&&(()=>{const o=new T.Group,b=new T.Group;scene.add(o);o.add(b);b.position.y=5.200;[[-.9,0,.75],[0,.25,1.050],[.95,0,.8],[.3,-.1,.9]].forEach(([x,y,r])=>lined(low.ball,toon('#c4d3ea'),b,x,y,0,r,r*.72,r*.8,.04));two(s=>mesh(low.small,flat(INK),b,s*.22,-.02,.86,.08,.11,.05));const m=mesh(new T.TorusGeometry(.12,.025,6,12,PI),flat(INK),b,0,-.2,.86);m.rotation.z=PI;const sh=mesh(geo('wnDisc2',()=>new T.CircleGeometry(1,26).rotateX(-PI/2)),flat('#8a6a5a',{transparent:true,opacity:.24,depthWrite:false}),o,0,.03,0,2.500,1,2.700);sh.renderOrder=1;const drops=new T.InstancedMesh(low.tube,flat('#5ec1ff'),26);drops.frustumCulled=false;o.add(drops);return{o,b,drops,up:0}})(),M=new T.Matrix4;
 /* ---------- الشاشة ---------- */
 hud.classList.add('fr','hm','fb','wn');hud.innerHTML=`<div class="v3Say" aria-live="polite"></div><b class="fbTime" hidden></b>${trip?'<button class="wnRadio" aria-label="الموسيقى" aria-pressed="true" hidden>📻</button>':''}<i class="wnFade"></i>`;
 const $=q=>hud.querySelector(q),say=$('.v3Say'),clock=$('.fbTime'),fade=$('.wnFade'),knob=$('.wnRadio'),stick=makeStick(view);let sayT=0,told={},over=false,sent=-9,lastS='',cx=0,cz=0,cy=0,idle=0,joy=0,shake=0,stopped=false,first=true,help=9,seen='',partT=0,loud=true,honk=0,bagPop=0,digT=0,camT=0;
 // الراديو هو نفس خيار الموسيقى اللي تحت زر السماعة.
 const tune=v=>{if(v===loud)return;loud=v;knob?.setAttribute('aria-pressed',v);knob?.classList.toggle('off',!v)};tune(ctx.music?.()??true);
 if(knob)knob.onclick=()=>{if(!ctx.flipMusic)return tune(!loud);ctx.flipMusic(knob);tune(ctx.music());ctx.sound('tick')};
 const tell=(h,s=1.100)=>{say.innerHTML=h;say.classList.remove('on');void say.offsetWidth;say.classList.add('on');sayT=s},voice=(k,once)=>{if(once&&told[k])return;told[k]=1;ctx.say?.(k)};
 const floats=[],rise=(m0,x,y,z,s=.8)=>{const m=mesh(quad,typeof m0==='string'?picOf(kit,m0):m0,scene,x,y,z,s);m.renderOrder=6;floats.push({m,t:0,s,x,y,z})},boom=(x,y,z,n,c,o)=>view.burst(x,y,z,n,c,{up:6,spread:4,life:.9,size:.15,...o});
 const W=['#ffffff','#dcefff','#bfe4ff'];
 function on(k,a,b){
  const p=g.p;
  if(k==='part'){voice('wn-'+a);tell({s:'⛄',d:'👈 🚙 👉',c:'⛺',n:'🌙🔥',f:'🌅'}[a],1.600);help=7;joy=a==='s'||a==='c'?0:1;if(!first){fade.classList.remove('go');void fade.offsetWidth;fade.classList.add('go')}if(a==='f')ctx.sound('bell')}
  else if(k==='load')ctx.tone(380+a*70);
  else if(k==='shoot')ctx.tone(620);
  else if(k==='foe'){if(a)voice('wn-big',true)}
  else if(k==='throw')ctx.tone(210);
  else if(k==='splat'){boom(a,.8,b,10,W,{up:3.500,spread:3,size:.13,life:.6});ctx.sound('plop')}
  else if(k==='ouch'||k==='friendly'){ctx.sound('catch');shake=.18;tell('⛄😆',.9);boom(p.x,1.200,p.z,22,W)}
  else if(k==='pal'){ctx.sound('bell');rise('😆',a,2.200,b,1)}
  else if(k==='down'){ctx.sound(a.big?'win':'bell');boom(a.x,a.big?1.600:.8,a.z,a.big?44:18,[...W,HATS[a.who]]);if(a.big){joy=.7;rise('⛄',a.x,2.600,a.z,1.500)}}
  else if(k==='flake'){ctx.tone(560+g.n.flake%8*55);boom(a.x,.7,a.z,4,['#fff','#8fe3ff'],{up:3,spread:1.600})}
  else if(k==='peng'){ctx.tone(700);tell('🐧✨',1);voice('wn-peng',true)}
  else if(k==='gold'){ctx.sound('win');joy=.8;boom(a.x,1,a.z,34,['#ffd23f','#fff6c4','#fff']);rise('🐧',a.x,1.800,a.z,1.400)}
  // الطريق
  else if(k==='thing'){ctx.sound('plop');ctx.tone(430+g.n.thing%8*50);boom(p.x,cy+2,0,7,['#ffd23f','#fff'],{up:4,spread:2});bagPop=.4}
  else if(k==='stuck'){if(a.k==='camel'){honk=.8;ctx.tone(320);ctx.tone(400);tell('🐪❤️',1);voice('wn-camel',true)}else{ctx.sound('catch');tell('😅',1);voice('wn-stuck',true)}shake=.15}
  // المخيم
  else if(k==='take'){ctx.sound('plop');ctx.tone(460)}
  else if(k==='put'){const q=PLACE[a];ctx.sound('bell');ctx.tone(330+b*45);boom(q.x,1.200,q.z,18,['#ffd23f','#fff3dc','#ff9f45']);camT=.5}
  else if(k==='twig'){ctx.tone(520);boom(a.x,.5,a.z,5,['#e8b878','#fff'],{up:3,spread:1.600})}
  else if(k==='built'){if(a){ctx.sound('win');joy=2;tell('⛺🔥',1.600);voice('wn-built');boom(FIRE.x,1.500,FIRE.z,40,['#ff7a2e','#ffb52e','#fff0a0'],{up:8})}}
  // السهرة
  else if(k==='ready')ctx.tone(660);
  else if(k==='yum'){const q=GRILL[b];ctx.sound('bell');rise('😋',q.x,2,q.z,1);boom(q.x,1.300,q.z,14,['#ffd23f','#ff9f45','#fff']);joy=.5}
  else if(k==='burnt'){const q=GRILL[a];boom(q.x,1.300,q.z,12,['#5a5060','#8d8399'],{up:3,spread:1.200,g:-2,life:1.100});ctx.tone(170)}
  else if(k==='fall'){ctx.tone(880);voice('wn-star',true)}
  else if(k==='star'){ctx.sound('win');joy=.8;boom(a.x,1,a.z,34,['#ffe58a','#fff','#8fe3ff']);rise('🌟',a.x,1.600,a.z,1.300)}
  // الفقع
  else if(k==='digging')ctx.sound('walk');
  else if(k==='dug'){ctx.sound(a.k===2?'win':'plop');ctx.tone(420+g.bag.length*60);boom(a.x,.5,a.z,a.k===2?30:12,a.k===2?['#ffd23f','#fff6c4']:['#e3b476','#c98f4a']);rise(artM(kit,'truffle'),a.x,1.200,a.z,[.8,1.150,1.300][a.k]);bagPop=.4}
  else if(k==='full'){ctx.sound('bell');tell('🧺 👉 ⛺',1.200);voice('wn-full',true)}
  else if(k==='home'){ctx.sound('win');joy=.8;boom(TENT.x,1.200,TENT.z,b?40:20,JOY);a.slice(0,6).forEach((q,i)=>rise(artM(kit,'truffle'),TENT.x-1+i*.4,1+i%2*.4,TENT.z,.7))}
  else if(k==='jar'){ctx.tone(740);tell('🐭',.9);voice('wn-jar',true)}
  else if(k==='scare'){ctx.sound('win');boom(a.x,.8,a.z,20,['#e8bd84','#ffd23f','#fff']);joy=.4}
  else if(k==='ate'){ctx.sound('catch');rise('😋',a.x,1.600,a.z,1)}
  else if(k==='tea'){ctx.sound('win');joy=1;boom((a.x+p.x)/2,1.800,(a.z+p.z)/2,30,JOY);rise('☕',(a.x+p.x)/2,2.400,(a.z+p.z)/2,1.400);voice('wn-tea',true)}
  else if(k==='end'){joy=9;if(P){ctx.sound('win');tell('🎉',2)}else fin=0}
 }
 /* ---------- الناس ---------- */
 const cast=(s,look,ring)=>{const o=new T.Group,b=new T.Group;scene.add(o);o.add(b);const f=kit.kid(look,b);if(ring){const r=mesh(geo('who',()=>new T.RingGeometry(.5,.66,30).rotateX(-PI/2)),flat(GLOW[s],{transparent:true,opacity:.9,depthWrite:false}),o,0,.05,0);r.renderOrder=1}const shade=kit.shadow(o,1.200);
  const load=new T.Group;load.position.set(0,1.750,0);b.add(load);const pic=mesh(quad,artM(kit,'wood'),o,0,2.250,0,1.050);pic.renderOrder=5;pic.visible=false;const balls=snow?Array.from({length:5},(_,i)=>lined(low.ball,toon('#ffffff'),load,(i%3-1)*.27+(i>2?.14:0),i>2?.27:.04,0,.15,.15,.15,.03)):[],basket=new T.Group;if(trip){load.add(basket);lined(low.tube,toon('#c98f4a'),basket,0,0,0,.42,.26,.42,.03);mesh(low.tube,toon('#e8bd84'),basket,0,.14,0,.4,.05,.4)}const bag=trip?Array.from({length:6},(_,i)=>lined(low.ball,truf[0],basket,Math.sin(i*1.050)*.2*(i<5?1:0),.2+(i>3?.14:0),Math.cos(i*1.050)*.2,.15,.13,.14,.03)):[];
  // كورة الثلج اللي تلبسه إذا انضرب.
  const ice=snow?lined(low.ball,toon('#f2f9ff'),o,0,.62,0,.72,.68,.72,.03):null;if(ice)ice.visible=false;
  const pet=new T.Group;if(!ring||s===slot){scene.add(pet);makePet(T,kit,look.pet?look:{...look,pet:'#4fe6d2'},pet);kit.shadow(pet,.8)}return{g:o,b,f,load,pic,balls,basket,bag,ice,pet,shade,car:null,x:0,z:1.600,a:PI,v:0,px:-1,pz:2.400,pa:0,part:''}};
 const me=cast(slot,ctx.look,!!P),pals=new Map,arrow=lined(cone,flat('#ffd23f'),scene,0,-9,0,.32,.6,.32,.05),spot=mark('#ffd23f');arrow.rotation.x=PI;if(trip)me.car=makeShas(kit,scene);
 const hear=()=>{g.peers=P.peers().map(p=>{const o=pals.get(p.slot)||pals.set(p.slot,cast(p.slot,p.look,true)).get(p.slot),d=p.mv&&Winter.read(p.mv.d);if(d)o.to=d;return{slot:p.slot,off:p.off,...(o.to||{part:parts[0][0],x:(p.slot-1.500)*1.100,z:2,d:0,a:PI,has:0,carry:'',stun:false,shot:null,at:0})}})};
 view.step=real=>{
  if((sayT-=real)<=0)say.classList.remove('on');joy=Math.max(0,joy-real);honk=Math.max(0,honk-real);bagPop=Math.max(0,bagPop-real);if(P)hear();if(P&&P.time()<0)return;if(wait>0){wait-=real;return}
  if(fin>=0){const was=fin;fin+=real;if(was===0){ctx.sound('win');tell('🎉',2);for(let i=0;i<4;i++)setTimeout(()=>{if(!stopped)boom(g.p.x-3+i*2,4.500,g.p.z-3,30,JOY,{up:3,spread:6,size:.2})},i*220)}if(fin>1.900&&!over){over=true;ctx.done({score:g.score,won:true})}return}
  if(P&&P.time()>=P.len){if(!over){over=true;g.step(.001,{},on,P.len);P.score(g.score);P.done()}return}if(g.over)return;
  const r=game.auto?.(g)||stick.read();if(P)g.step(real,r,on,P.time());else for(let left=real;left>1e-4&&!g.over;left-=1/45)g.step(Math.min(left,1/45),r,on);
  idle=Math.hypot(r.x,r.z)>.1?0:idle+real;help-=real;
  top.score(g.score);if(P){P.score(g.score);const d=g.pack(),now=P.time(),s=d.join();if(now-sent>(s===lastS?1:.16)){P.move(d);sent=now;lastS=s}}
  const left=Math.ceil(g.left()),k=g.now(),h=ICON[k]+' '+left;clock.hidden=false;if(clock.textContent!==h)clock.textContent=h;clock.classList.toggle('hurry',left<=5&&k!=='c');if(knob)knob.hidden=k==='s'
 };
 const face=(m,q)=>{if(q)m.quaternion.copy(q.getWorldQuaternion(new T.Quaternion)).invert().multiply(cam.quaternion);else m.quaternion.copy(cam.quaternion)};
 function pose(q,s,dt,t,self,part){
  if(self){q.x=s.x;q.z=s.z;q.a=s.a;q.v=s.v}else{const jump=q.part!==s.part,e=jump?1:1-Math.exp(-dt*9),lx=q.x,lz=q.z,z=part==='d'?-(s.d-g.d):s.z;q.part=s.part;q.x+=(s.x-lx)*e;q.z+=(z-lz)*e;q.v+=((jump?0:Math.hypot(q.x-lx,q.z-lz)/Math.max(dt,.004))-q.v)*Math.min(1,dt*10);q.a+=Math.atan2(Math.sin(s.a-q.a),Math.cos(s.a-q.a))*e}
  const drive=part==='d',run=drive?0:Math.min(1,q.v/4),stun=self?g.stun>0:s.stun,n=self?(part==='s'?g.balls:part==='f'?g.bag.length:0):s.has,carry=self?g.carry:s.carry,happy=self&&joy>0&&run<.2&&!n&&!carry&&!drive;
  q.f.legs.forEach(l=>l.visible=!drive);if(q.shade)q.shade.visible=!drive;if(q.car)q.car.g.visible=drive;
  if(drive){q.car??=makeShas(kit,scene);const D=self?g.d:s.d,z=self?0:q.z,y=self?cy:dune(D),sl=Math.atan2(dune(D+1.500)-dune(D-1.500),3),turn=q.a,c=q.car,hop=self&&g.stuck>0?Math.sin(t*40)*.05:0;c.g.position.set(q.x,y,z);c.g.rotation.set(sl,PI+turn,0,'YXZ');c.run(dt,self&&g.stuck>0?16:self?g.p.v:12,-turn,t);const up=c.seat.position.y+c.body.position.y;q.g.position.set(q.x-Math.sin(PI+turn)*.05,y+up*Math.cos(sl)+hop,z+up*Math.sin(sl)*1);q.g.rotation.set(sl,PI+turn,0,'YXZ');kit.cheer(q.f,0,0,0);q.f.arms.forEach((a,i)=>{a.rotation.x=-1.200;a.rotation.z=0});if(self&&joy>0&&g.stuck<=0)kit.cheer(q.f,1,t,0);q.f.tick(t,self?.5:.4)}
  else{q.g.rotation.order='XYZ';q.g.rotation.set(0,happy?0:q.a,0);q.g.position.set(q.x,run>.1?Math.abs(Math.sin(t*11))*.07:happy?Math.abs(Math.sin(t*8))*.35:0,q.z);if(happy)kit.cheer(q.f,1,t,0);else{kit.cheer(q.f,0,0,0);kit.stride(q.f,t,run);
    // عند النار يصفق على دقة الموسيقى، واللي شايل يرفع إيده.
    if(part==='n'&&run<.1&&loud&&radio.on){const c=Math.abs(Math.sin(t*3.456));q.f.arms.forEach((a,i)=>{a.rotation.x=-1.450;a.rotation.z=(i?-1:1)*(.15+c*.4)})}else if(carry||part==='f'&&n)q.f.arms.forEach((a,i)=>{a.rotation.x=-2.900;a.rotation.z=(i?1:-1)*.12})}q.f.tick(t,run)}
  q.load.rotation.z=Math.sin(t*7)*.05*run;q.balls.forEach((m,i)=>m.visible=part==='s'&&i<n);q.basket.visible=part==='f'&&n>0;q.basket.scale.setScalar(1+(self?bagPop*.5:0));q.bag.forEach((m,i)=>{m.visible=i<n;if(self&&i<n)m.material=truf[g.bag[i]]||truf[0]});q.pic.visible=!!carry&&part==='c';if(q.pic.visible){q.pic.material=artM(kit,carry);q.pic.position.y=2.350+Math.sin(t*6)*.05;face(q.pic,q.g)}
  if(q.ice){q.ice.visible=!!stun;if(stun){q.g.rotation.z=Math.sin(t*26)*.12;q.ice.scale.set(.76,.72,.76)}else q.g.rotation.z=0}
  if(q.pet.parent){if(drive){q.pet.position.set(q.x+Math.sin(q.a)*1.300,(self?cy:0)+1.150,1.400);q.pet.rotation.y=PI+q.a;q.pet.scale.setScalar(.9);q.px=q.x;q.pz=2.400}else{q.pet.scale.setScalar(1);const tx=q.x-Math.sin(q.a)*.7-.75*(q.x>0?1:-1),tz=q.z-Math.cos(q.a)*.7+.3,d=Math.hypot(tx-q.px,tz-q.pz),e=d>6?1:1-Math.exp(-dt*5);if(d>.1){q.pa=Math.atan2(tx-q.px,tz-q.pz);q.px+=(tx-q.px)*e;q.pz+=(tz-q.pz)*e}q.pet.position.set(q.px,d>.15?Math.abs(Math.sin(t*10))*.16:0,q.pz);q.pet.rotation.y=q.pa}}
 }
 view.draw=(dt,t)=>{
  const p=g.p,part=g.now(),u=g.part01(),S=part==='s',D=part==='d',C=part==='c',N=part==='n',F=part==='f',base=C||N||F,jump=part!==seen;seen=part;partT=jump?0:partT+dt;
  if(S)mood(0,0,0);else if(D)mood(1,2,u*.5);else if(C)mood(2,3,u*u*.75);else if(N)mood(3,3,0);else mood(4,5,clamp(u*2.200,0,1));
  if(snow)snow.G.visible=S;if(sand){sand.G.visible=!S;sand.flatG.visible=base;sand.road.visible=D}
  if(D){cy=dune(g.d);sand.move(g.d)}if(ctx.music)tune(ctx.music());radio.play(!S&&loud&&!g.over&&wait<=0&&(P?P.time()>=0:true),N?'night':F?'dawn':'day',N?'dawn':F?'':'night');radio.step();
  pose(me,p,dt,t,true,part);const seenP=new Set;g.peers.forEach(s=>{const q=pals.get(s.slot),ok=!s.off&&s.part===part;seenP.add(s.slot);q.g.visible=ok;if(ok)pose(q,s,dt,t,false,part);else if(q.car)q.car.g.visible=false});for(const [s,q] of pals)if(!seenP.has(s)){q.g.visible=false;if(q.car)q.car.g.visible=false}
  /* حرب الثلج */
  if(snow){snow.snow(t,cx,cz);const used=new Set;for(const f of g.foes){let i=f.id%4;while(used.has(i))i=(i+1)%4;used.add(i);foes[i].on=f}foes.forEach((q,i)=>{const f=S&&used.has(i)?q.on:null;q.forEach((m,b)=>{m.g.visible=!!f&&+f.big===b;if(!m.g.visible)return;const e=f.up*f.up*(3-2*f.up),lift=mix(f.big?-2.600:-1.300,0,e);m.g.position.set(f.x,lift+Math.abs(Math.sin(t*4+f.id))*.08,f.z);m.g.rotation.y=Math.atan2(p.x-f.x,p.z-f.z);m.b.rotation.x=f.aim<.35?-.3+(.35-f.aim)*1.600:0;m.b.rotation.z=f.hurt>0?Math.sin(t*50)*.18:0;m.b.scale.setScalar(1-f.hurt*.3)})});
   snow.heaps.forEach((h,i)=>{const n=Math.ceil(g.heap[i]);h.b.forEach((b,k)=>b.visible=k<n);h.ring.material.opacity=.85;h.ring.scale.setScalar(1.350+(g.balls<2?Math.sin(t*6)*.1:0))});
   let ai=0;shots.forEach((q,i)=>{const s=S?g.shots[i]:null;q.m.visible=q.s.visible=!!s;if(!s)return;const k=clamp(s.t/s.T,0,1),d=Math.hypot(s.x1-s.x0,s.z1-s.z0),x=mix(s.x0,s.x1,k),z=mix(s.z0,s.z1,k);q.m.position.set(x,mix(s.foe?(s.big?2:1.100):1.300,.7,k)+Math.sin(k*PI)*(.5+d*.13),z);q.m.scale.setScalar(s.foe?(s.big?.42:.3):.24);q.s.position.set(x,.03,z);if(s.foe&&ai<4){const a=aims[ai++];a.visible=true;a.position.set(s.x1,.05,s.z1);a.scale.setScalar(.75*(1.350-k*.35))}});for(;ai<4;ai++)aims[ai].visible=false;
   flakes.forEach((m,i)=>{const s=S?g.bits[i]:null;m.visible=!!s&&s.t>0;if(!m.visible)return;const k=clamp(s.t/.45,0,1);m.position.set(mix(s.x0,s.x,k),.5+Math.sin(k*PI)*1.600+(k>=1?Math.abs(Math.sin(t*3+s.id))*.16:0),mix(s.z0,s.z,k));m.scale.setScalar(s.t>6.500?.35+Math.abs(Math.sin(t*9))*.3:.68);face(m)});
   const w=S?g.peng:null;peng.o.visible=!!w;if(w){peng.o.position.set(w.x,0,w.z);peng.o.rotation.y=w.s*PI/2;peng.b.rotation.x=1.050;peng.b.position.set(0,.35+Math.abs(Math.sin(t*7))*.12,-.4);if(Math.random()<dt*14)boom(w.x-w.s*.6,.3,w.z,2,['#ffd23f','#fff'],{up:1.500,spread:1,life:.5})}}
  /* الكشتة */
  if(trip){sky.G.visible=N||C&&u>.45;sky.sunD.visible=F||D;sky.sunD.position.set(F?-6:30,F?mix(3,14,Math.min(1,u*6)):16-u*8,-105);if(sky.G.visible)sky.G.position.copy(cam.position);
   camp.G.visible=base;if(base){if(jump)camp.at(part);const m=C?g.total():LOADS.length,lit=C?g.ready||m>=LOADS.length:true,tents=LOADS.slice(0,m).filter(k=>k==='tent').length;camp.tent.set(tents,m>8);camp.shade.visible=tents>0;camp.rug.visible=m>3;camp.seat.visible=m>7;camp.fire.set({wood:m>4,coal:m>5,pot:m>6,more:m>9,lit});camp.fire.tick(t);camT=Math.max(0,camT-dt);camp.tent.g.scale.setScalar(1+Math.sin(camT*18)*camT*.08);camp.shas.run(0,0,0,t);camp.load.forEach((q,i)=>{q.visible=C&&i<LOADS.length-m;face(q,camp.shas.bed)});
    const f=camp.falcon,best=F&&[...g.spots].filter(s=>s.t>.3).sort((a,b)=>b.k-a.k||Math.hypot(a.x-p.x,a.z-p.z)-Math.hypot(b.x-p.x,b.z-p.z))[0];if(best&&best.k){const a=t*2,e=1-Math.exp(-dt*2.500);f.g.position.lerp(new T.Vector3(best.x+Math.cos(a)*1.300,3.100,best.z+Math.sin(a)*1.300),e);f.g.rotation.set(0,-a,.25);f.fly(t)}else{const q=camp.perch.position,to=new T.Vector3(q.x,1.400,q.z),d=f.g.position.distanceTo(to);if(jump)f.g.position.copy(to);else f.g.position.lerp(to,1-Math.exp(-dt*2.500));if(d>.5){f.g.rotation.set(0,Math.atan2(to.x-f.g.position.x,to.z-f.g.position.z),0);f.fly(t)}else{f.g.rotation.set(0,Math.sin(t*.7)*.5,0);f.rest(t)}}}
   twigs.forEach((m,i)=>{const s=C?g.twigs[i]:null;m.visible=!!s;if(s){m.position.set(s.x,.42+Math.sin(t*3+i)*.04,s.z);m.scale.setScalar(.72);face(m)}});
   grill.forEach((q,i)=>{q.o.visible=N;if(!N)return;const s=g.grill[i],on=s.t>0,ok=s.t>=s.at&&s.t<s.at+READY,bad=s.t>=s.at+READY;q.p.visible=on;q.r.visible=on&&!bad;q.st.visible=ok;if(!on)return;q.m.map=artM(kit,s.k).map;q.m.color.set(bad?'#3a2c30':ok?'#ffffff':'#c9958a');const k=ok?1:clamp(s.t/s.at,.1,1);q.r.scale.setScalar(ok?1.050+Math.sin(t*8)*.08:.35+k*.65);q.r.material=flat(ok?'#ffd23f':'#ffffff',{transparent:true,opacity:.9,depthWrite:false});q.p.scale.setScalar(ok?1.250+Math.sin(t*8)*.08:.95);q.p.position.y=1.200+(ok?Math.abs(Math.sin(t*4))*.12:0);face(q.p);q.st.scale.setScalar(.42+Math.sin(t*9)*.06);face(q.st)});
   const s=N?g.fall:null;fall.m.visible=fall.r.visible=!!s;if(s){const k=clamp((s.t+.7)/.7,0,1);fall.m.position.set(mix(s.x+9,s.x,k),mix(15,.9,k)+(k>=1?Math.sin(t*4)*.12:0),mix(s.z-8,s.z,k));fall.m.scale.setScalar(1.200+Math.sin(t*7)*.1);face(fall.m);fall.r.position.set(s.x,.05,s.z);fall.r.scale.setScalar(.9+Math.sin(t*6)*.08);if(k<1)boom(fall.m.position.x,fall.m.position.y,fall.m.position.z,2,['#ffe58a','#fff'],{up:.5,spread:.6,life:.7,g:1})}
   /* الطريق */
   let ri=0,ci=0,si=0;if(D)for(const o of g.road){const z=-(o.d-g.d),y=dune(o.d);if(z<-72)continue;if(o.k==='camel'){if(ci<2){const c=camels[ci++];c.g.visible=true;c.g.position.set(o.x,y,z);c.g.rotation.y=o.id%2?PI/2:-PI/2;c.tick(t,o.hit?0:.8)}}else if(o.k==='sand'){if(si<3){const c=soft[si++];c.visible=true;c.position.set(o.x,y+.06,z);c.rotation.x=Math.atan2(dune(o.d+1)-dune(o.d-1),2)}}else if(ri<16){const m=roadPics[ri],h=roadShade[ri++];m.visible=h.visible=true;m.material=artM(kit,o.k);m.position.set(o.x,y+1.150+Math.sin(t*4+o.id)*.12,z);m.scale.setScalar(1.450);face(m);h.position.set(o.x,y+.08,z)}}for(;ri<16;ri++)roadPics[ri].visible=roadShade[ri].visible=false;for(;ci<2;ci++)camels[ci].g.visible=false;for(;si<3;si++)soft[si].visible=false;if(D&&(g.stuck>0||g.p.v>9)&&!ctx.reduce&&Math.random()<dt*(g.stuck>0?60:16))two(q=>boom(p.x+q*.9,cy+.3,2,1,['#f3d09a','#e6b974'],{up:g.stuck>0?5:2.200,spread:1.400,size:.22,life:.6}));
   /* الفقع */
   spots.forEach((q,i)=>{const s=F?g.spots[i]:null;q.o.visible=!!s;if(!s)return;const e=Math.min(1,s.t*2),k=clamp(s.dug,0,1),z=[.85,1.250,1.150][s.k];q.o.position.set(s.x,0,s.z);q.o.scale.setScalar(Math.max(.02,e)*z*(s.t>14.500?.7+Math.abs(Math.sin(t*8))*.3:1));q.o.rotation.z=k?Math.sin(t*34)*.06:0;q.t.material=truf[s.k];q.t.position.y=.18+k*.42;q.q.scale.y=.26*(1-k*.7);q.r.visible=k>0||s.k===2;q.r.scale.setScalar(k>0?.55+k*.5:.9+Math.sin(t*6)*.08);q.r.material=flat(s.k===2?'#ffd23f':'#ffffff',{transparent:true,opacity:.95,depthWrite:false});if(s.k===2&&Math.random()<dt*5)boom(s.x,.6,s.z,1,['#fff6c4','#ffd23f'],{up:2,spread:.8,life:.6})});
   const j=F?g.jar:null;jerboa.g.visible=!!j;if(j){const v=!j.run&&j.eat>0?.12:1;jerboa.g.position.set(j.x,0,j.z);jerboa.g.rotation.y=j.a;jerboa.g.scale.setScalar(1.150);jerboa.tick(t,v)}
   cloud.o.visible=F;if(F){cloud.o.position.set(g.cloud.x,0,g.cloud.z);const hide=g.p.z<g.cloud.z+1.500&&g.p.z>g.cloud.z-9&&Math.abs(g.p.x-g.cloud.x)<4.500;cloud.up+=((hide?1:0)-cloud.up)*(1-Math.exp(-5*dt));cloud.b.position.y=5.200+cloud.up*2.600+Math.sin(t*1.500)*.15;cloud.b.scale.setScalar(1-cloud.up*.62);for(let i=0;i<26;i++){const y=4.700-((t*7+rnd(i,3)*4.700)%4.700);M.makeScale(.022,.3,.022);M.setPosition((rnd(i)*2-1)*1.700,y,(rnd(i,2)*2-1)*1.500);cloud.drops.setMatrixAt(i,M)}cloud.drops.instanceMatrix.needsUpdate=true}}
  /* السهم */
  const h=!g.over&&!D&&(help>0||idle>3||C||F&&g.bag.length>=6)?g.hint():null;arrow.visible=!!h&&h.k!=='flake'&&!h.near;spot.visible=arrow.visible&&(h.k==='truck'||h.k==='put'||h.k==='tent');if(arrow.visible){const y=h.k==='truck'?3.500:h.k==='put'?g.carry==='tent'||g.carry==='lamp'?3.400:2.300:h.k==='foe'?2.300:h.k==='tent'?2.100:2.300;arrow.position.set(h.x,y+Math.sin(t*5)*.18,h.z);arrow.rotation.y=t*2;if(spot.visible){spot.position.set(h.x,.06,h.z);spot.scale.setScalar((h.k==='truck'?2:h.k==='tent'?1.750:PLACE[g.carry]===CAMPT?2:1.400)+Math.sin(t*5)*.08)}}
  for(let i=floats.length-1;i>=0;i--){const f=floats[i];f.t+=dt;f.m.position.set(f.x,f.y+f.t*1.400,f.z);f.m.scale.setScalar(f.s*Math.min(1,f.t*7)*Math.min(1,(1.200-f.t)*4));face(f.m);if(f.t>1.180){f.m.removeFromParent();floats.splice(i,1)}}
  /* الكاميرا */
  const tall=view.wide<.8,mid=view.wide<1.200,up=(tall?9.600:mid?9:7.400)*(N?.68:1),back=(tall?8:mid?8:7.600)+(N?1:0),ahead=(tall?2.700:2.600)+(N?4.600:0),k=first||jump?1:1-Math.exp(-dt*5);first=false;shake=Math.max(0,shake-dt);const jt=ctx.reduce?0:shake*.4,sx=Math.sin(t*60)*jt;cx+=(p.x*(D?.55:tall?.66:.42)-cx)*k;cz+=((D?0:p.z)-cz)*k;
  if(D){const y=(first||jump?cy:cy);cam.position.set(cx+sx,y*.6+(tall?7:mid?6:5.200),tall?11:mid?10:8.800);cam.lookAt(cx*1.050,y*.6+(tall?.6:.9),tall?-6:-7)}
  else{const lead=P?-P.time():wait,i=ctx.reduce?0:F?clamp(1.900-partT,0,1):clamp(lead/1.200,0,1),e=i*i*(3-2*i);cam.position.set(cx+sx,mix(up,4.200,e),cz+back+e*2);cam.lookAt(cx,mix(N?1.500:0,2.200,e),mix(cz-ahead,-16,e))}cam.updateMatrixWorld()
 };
 view.go();
 return{game,view,boost(){help=6},stop(){stopped=true;radio.stop();stick.stop();view.stop()}}
}
