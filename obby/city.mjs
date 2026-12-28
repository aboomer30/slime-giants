// مدينة السلايم: ساحة مفتوحة، وكل بيت فيها باب للعبة. المكان والرسم هني، والحركة بـworld.mjs.
import {hilalGeo} from './kid.mjs';
const PI=Math.PI,TAU=PI*2,EDGE=19.5,RING=15.6,PAD=RING-3.9;
const disc=(x,y,z,r,o)=>({kind:'disc',x,y,z,r,w:r*2,d:r*2,...o}),spot=(a,r)=>({x:Math.sin(a)*r,z:Math.cos(a)*r});
// أول باب قدام اللاعب، والباقي يمين ويسار. مكان الباب الناقص هو مدخل المدينة.
export const DOORS=[
 ['jump','تحدي القفز',0,'#ff7fbe','#fff0f7'],['arcade','صالة الألعاب',1,'#7b6bff','#efeaff'],['giants','بيت العمالقة',-1,'#99ce61','#f3e2cf'],['wear','محل اللبس',2,'#ff5d73','#ffeee6'],
 ['lab','مصنع السلايم',-2,'#2fd0a5','#e6fff6'],['trader','التاجر',3,'#ffb52e','#fff6dc'],['ludo','اللودو',-3,'#3fa9ff','#e8f5ff']
].map(([id,name,k,c,wall])=>{const a=PI-k*.84;return{id,name,c,wall,a:a+PI,...spot(a,RING),pad:spot(a,PAD)}});
// سيارة المحل واقفة قدام اللاعب، ودايرتها تفتح لعبة التوصيل. مكانها بين طريقين، عشان ما تسد أي باب.
DOORS.push({id:'arc:car',name:'سيارة التوصيل',car:true,c:'#ff7a3d',wall:'#fff7ea',a:2.43,x:3.4,z:5.6,top:2.9,pad:{x:1.8,z:7.6}});
// صندوق الكنز: دايرته تفتح كنز اليوم.
DOORS.push({id:'arc:hunt',name:'كنز اليوم',chest:true,c:'#ffb52e',wall:'#a9683a',a:.3,x:-2.9,z:4.1,top:2.4,pad:{x:-2.1,z:6.6}});
const TREES=[.42,-.42,1.26,-1.26,2.1,-2.1,2.86,-2.86].map((k,i)=>({...spot(PI-k,i<6?16.4:17.4),s:1+(i%3)*.16}));
// نطاطة بالنص، ودرج جزر يطلع لفوق المدينة.
const STEPS=[0,1,2,3,4].map(i=>{const p=spot(PI*.75-i*1.05,4.5);return disc(p.x,3.3+i*.95,p.z,1.45)});
export const CITY={name:'مدينة السلايم',sky:'day',free:true,spawn:[0,0,9.6],path:[disc(0,0,0,EDGE,{island:1,bare:1,color:'#6fd39a'}),disc(0,.35,0,2.1,{spring:1}),...STEPS,disc(0,8.6,0,1.9,{color:'#ffd23f'})],
 solids:[...DOORS.map(d=>({x:d.x,z:d.z,a:d.a,...(d.car?{w:1.7,d:2.9,h:1.7,prop:1}:d.chest?{w:1.9,d:1.5,h:1.3,prop:1}:{w:5.2,d:3.8,h:4})})),...TREES.map(t=>({x:t.x,z:t.z,a:0,w:.7,d:.7,h:3}))]};
// موسم الشتاء: خيمة سدو ونار وشاص ورجل ثلج، والثلج ينزل، وبابها يفتح صفحة الموسم.
const CAMP={id:'camp',name:'موسم الشتاء',camp:true,c:'#c2323a',wall:'#fff3dc',a:.5,x:-6.38,z:-11.67,top:3.9,pad:{x:-4.55,z:-8.34}};
// موسم فبراير: بيت من الفريج بفوانيس وعلمين، وبابه يفتح لعبة الموسم.
const FEB={id:'arc:freej',name:'فريج فبراير',feb:true,c:'#8e2f8a',wall:'#f3dfb6',a:-.5,x:6.38,z:-11.67,top:3.9,pad:{x:4.55,z:-8.34}};
// موسم رمضان: فانوس كبير بباب، وحبال فوانيس فوق المدينة، والسما غروب.
const RAM={id:'arc:ramadan',name:'رمضان والعيد',ram:true,c:'#5a4fd0',wall:'#ffb52e',a:-1.26,x:12.66,z:-4.07,top:5,pad:{x:9.05,z:-2.9}};
// مكان الشاص ورجل الثلج جنب الخيمة.
const SHAS={x:3.55,z:-.35,a:-.2},SNOW={x:-2.3,z:1.2,a:.15},beside=q=>({x:CAMP.x+Math.cos(CAMP.a)*q.x+Math.sin(CAMP.a)*q.z,z:CAMP.z-Math.sin(CAMP.a)*q.x+Math.cos(CAMP.a)*q.z});
export function season(camp,feb,ram){for(const [on,D] of [[camp,CAMP],[feb,FEB],[ram,RAM]])if(on&&!DOORS.includes(D)){DOORS.splice(D===CAMP?8:DOORS.length,0,D);CITY.solids.push({x:D.x,z:D.z,a:D.a,w:3.9,d:2.6,h:2.8,season:1});if(D===CAMP)for(const [q,w,l,h] of [[SHAS,1.7,3.3,1.7],[SNOW,1.2,1.2,1.9]]){const p=beside(q);CITY.solids.push({x:p.x,z:p.z,a:CAMP.a+q.a,w,d:l,h,season:1,prop:1})}}if(ram)CITY.sky='sunset'}
export const doorAt=p=>p.y>.6?-1:DOORS.findIndex(d=>Math.hypot(p.x-d.pad.x,p.z-d.pad.z)<1.35);

// صندوق خشب بحزام ذهب، ويرجع غطاه عشان ينفتح.
export function buildChest({mesh,lined,toon,flat,slab,tube,small},b){
 lined(slab(1.7,1.2,.75,.16,.07),toon('#a9683a'),b,0,.75,0,1,1,1,.035);for(const x of [-.6,.6])mesh(slab(.2,1.26,.78,.05,.03),toon('#ffd23f'),b,x,.765,0);mesh(slab(1.45,.95,.08,.1,.03),toon('#ffd23f',{emissive:'#a06a00'}),b,0,.78,0);
 for(const [x,z,c] of [[-.4,.1,'#ff5d73'],[.1,-.15,'#5ef0bf'],[.45,.15,'#8fe3ff']])mesh(small,toon(c),b,x,.82,z,.15);
 const lid=new b.constructor;lid.position.set(0,.78,-.58);b.add(lid);lined(slab(1.7,1.2,.4,.16,.16),toon('#c07a45'),lid,0,.42,.58,1,1,1,.035);for(const x of [-.6,.6])mesh(slab(.2,1.26,.44,.05,.1),toon('#ffd23f'),lid,x,.44,.58);lined(slab(.3,.12,.36,.06,.03),toon('#ffe98a'),lid,0,.24,1.2,1,1,1,.03);mesh(small,flat('#241038'),lid,0,.08,1.28,.05,.08,.03);return lid
}
export function buildCity(T,{mesh,lined,toon,flat,slab,puck,ball,small,tube,cone,geo,paint,steps,stripes,swirl,giant,quiet},to){
 const shops=[],moving=[],group=(p,x=0,y=0,z=0)=>{const g=new T.Group();g.position.set(x,y,z);p.add(g);return g},M=new T.Matrix4(),Q=new T.Quaternion(),V=new T.Vector3(),W=new T.Vector3(),two=f=>[-1,1].map(f);
 const many=(g,m,list)=>{const o=new T.InstancedMesh(g,m,list.length);list.forEach(([x,y,z,sx,sy,sz],i)=>{M.compose(V.set(x,y,z),Q.identity(),W.set(sx,sy??sx,sz??sx));o.setMatrixAt(i,M)});to.add(o);return o};
 // الأرض مرسومة بصورة وحدة: عشب، وساحة، وطريق لكل باب.
 const floor=paint('cityFloor',1024,1024,(c,S)=>{
  const at=v=>(v/EDGE+1)/2*S,len=v=>v/EDGE/2*S,dot=(x,z,r,f)=>{c.fillStyle=f;c.beginPath();c.arc(at(x),at(z),len(r),0,TAU);c.fill()};
  c.fillStyle='#7fdca6';c.fillRect(0,0,S,S);for(let i=0;i<46;i++){const a=i*2.4,r=4+i*.33;dot(Math.sin(a)*r,Math.cos(a)*r,.7+(i%4)*.35,'#8ce6b2')}
  const road=(w,f)=>{c.strokeStyle=f;c.lineWidth=len(w);c.lineCap='round';for(const p of [...DOORS.map(d=>d.pad),{x:0,z:13}]){c.beginPath();c.moveTo(S/2,S/2);c.lineTo(at(p.x),at(p.z));c.stroke()}};
  road(2.9,'#e7c58f');dot(0,0,6.9,'#e7c58f');road(2.4,'#fff0d2');dot(0,0,6.6,'#fff0d2');c.strokeStyle='#f3d9ab';c.lineWidth=len(.14);for(const r of [3.2,4.9]){c.beginPath();c.arc(S/2,S/2,len(r),0,TAU);c.stroke()}
  if(!quiet)for(const d of DOORS){dot(d.pad.x,d.pad.z,1.75,'#241038');dot(d.pad.x,d.pad.z,1.62,d.c);dot(d.pad.x,d.pad.z,1.3,'#ffffff')}
  for(let i=0;i<90;i++){const a=i*2.399,r=7.8+(i*7%43)/4,x=Math.sin(a)*r,z=Math.cos(a)*r;if(r<18.6&&DOORS.every(d=>Math.abs(Math.sin(a-Math.atan2(d.x,d.z))*r)>1.9||Math.cos(a-Math.atan2(d.x,d.z))<0)&&(Math.abs(x)>1.9||z<0)){for(let k=0;k<5;k++)dot(x+Math.cos(k*1.257)*.13,z+Math.sin(k*1.257)*.13,.09,['#ff9ecb','#fff6cf','#c9a8ff'][i%3]);dot(x,z,.08,'#ffd23f')}}
 });
 mesh(geo('cityTop',()=>new T.CircleGeometry(EDGE-.25,72).rotateX(-PI/2)),geo('cityTopMat',()=>{floor.anisotropy=8;return new T.MeshToonMaterial({map:floor,gradientMap:steps,polygonOffset:true,polygonOffsetFactor:-2})}),to,0,.01,0);
 // أشجار سلايم بشبكتين.
 many(tube,toon('#a9683a'),TREES.map(t=>[t.x,1*t.s,t.z,.2,2*t.s,.2]));const tops=TREES.flatMap((t,i)=>[[0,2.7,0,1.15],[.7,2.2,.25,.75],[-.65,2.25,-.2,.8]].map(([x,y,z,r])=>[t.x+x*t.s,y*t.s,t.z+z*t.s,r*t.s]));
 const puff=geo('puff',()=>new T.SphereGeometry(1,16,12));many(puff,flat('#241038',{side:T.BackSide}),tops.map(([x,y,z,r])=>[x,y,z,r+.05]));const leaf=many(puff,geo('leafMat',()=>new T.MeshToonMaterial({gradientMap:steps})),tops),col=new T.Color();tops.forEach((_,i)=>leaf.setColorAt(i,col.set(['#ff8fc4','#5ef0bf','#b79bff'][Math.floor(i/3)%3])));
 // أشكال مشتركة.
 const arch=geo('arch',()=>{const s=new T.Shape();s.moveTo(-1,0);s.lineTo(1,0);s.lineTo(1,1.25);s.absarc(0,1.25,1,0,PI);s.lineTo(-1,0);return new T.ExtrudeGeometry(s,{depth:.16,bevelEnabled:false,curveSegments:16})}),round=geo('round',()=>new T.CircleGeometry(1,30)),pads=geo('padRing',()=>new T.RingGeometry(1.36,1.62,36).rotateX(-PI/2));
 const star=geo('bigStar',()=>{const s=new T.Shape();for(let k=0;k<10;k++){const a=k/10*TAU+PI/2,q=k%2?.45:1;s[k?'lineTo':'moveTo'](Math.cos(a)*q,Math.sin(a)*q)}return new T.ExtrudeGeometry(s,{depth:.24,bevelThickness:.1,bevelSize:.1,bevelSegments:2}).translate(0,0,-.12)});
 const sign=(text,c)=>geo('sign'+text,()=>{const t=paint('signArt'+text,512,120,x=>{x.fillStyle='#241038';x.beginPath();x.roundRect?.(2,2,508,116,44);x.fill();x.fillStyle=c;x.beginPath();x.roundRect?.(12,12,488,96,36);x.fill();x.font="800 66px 'Baloo Bhaijaan 2',system-ui,sans-serif";x.direction='rtl';x.textAlign='center';x.textBaseline='middle';x.lineJoin='round';x.lineWidth=14;x.strokeStyle='#241038';x.strokeText(text,256,64);x.fillStyle='#ffffff';x.fillText(text,256,64)});return new T.MeshBasicMaterial({map:t,transparent:true})});
 // فوق كل بيت علامة لعبته.
 const TOP={
  jump(t){[['#ffd23f',-1.5,.35],['#5ef0bf',-.1,.95],['#8fe3ff',1.3,1.55]].forEach(([c,x,y])=>{lined(puck(.85,.5),toon(c),t,x,y,0,1,1,1,.05)});const s=lined(star,toon('#ffd23f',{emissive:'#8a5a00'}),t,1.3,2.6,0,.62,.62,.62,.05);moving.push(k=>{s.rotation.y=k*1.6;s.position.y=2.6+Math.sin(k*2.4)*.14})},
  arcade(t){lined(puck(1.35,.5),toon('#ffd23f'),t,0,.5,0,1,1,1,.05);const g=group(t,-.25,.5);lined(tube,toon('#fff6fb'),g,0,.75,0,.14,1.5,.14);lined(ball,toon('#ff4f6d'),g,0,1.75,0,.58);mesh(ball,toon('#5ef0bf'),t,.75,.55,.5,.24,.14,.24);mesh(ball,toon('#8fe3ff'),t,.95,.55,-.1,.24,.14,.24);moving.push(k=>{g.rotation.z=Math.sin(k*1.9)*.32;g.rotation.x=Math.cos(k*1.3)*.2})},
  giants(t){giant('mud',t,.58).position.set(0,-1.5,-1.1)},
  wear(t){const s=geo('shirt',()=>{const s=new T.Shape();[[-.4,.9],[-1.25,.5],[-.95,-.12],[-.62,.05],[-.62,-.95],[.62,-.95],[.62,.05],[.95,-.12],[1.25,.5],[.4,.9]].forEach(([x,y],i)=>s[i?'lineTo':'moveTo'](x,y));s.quadraticCurveTo(0,.5,-.4,.9);return new T.ExtrudeGeometry(s,{depth:.3,bevelThickness:.1,bevelSize:.08,bevelSegments:2}).translate(0,0,-.15)}),g=group(t,0,1.6);lined(s,toon('#8fe3ff'),g,0,0,0,1.25,1.25,1.25,.06);for(const z of [-.34,.34])mesh(star,toon('#ffd23f'),g,0,-.05,z,.36,.36,.3);moving.push(k=>{g.rotation.y=Math.sin(k*.9)*.7;g.position.y=1.6+Math.sin(k*2)*.1})},
  lab(t){lined(cone,toon('#2fd0a5'),t,0,.95,0,1.35,1.9,1.35,.06);lined(tube,toon('#eafff8'),t,0,1.85,0,.42,1,.42);lined(tube,toon('#eafff8'),t,0,2.35,0,.56,.16,.56);const b=[0,1,2].map(i=>mesh(small,toon(['#5ef0bf','#ffd23f','#ff9ecb'][i]),t,0,2,0,.2));moving.push(k=>b.forEach((m,i)=>{const p=(k*.4+i/3)%1;m.position.set(Math.sin(k*2+i*2)*.3,2.4+p*1.9,0);m.scale.setScalar(.24*Math.sin(p*PI)+.001)}))},
  trader(t){const m=geo('tentMat',()=>{const x=stripes.clone();x.repeat.set(6,1);x.needsUpdate=true;return new T.MeshToonMaterial({map:x,gradientMap:steps})});mesh(cone,flat('#241038',{side:T.BackSide}),t,0,.95,0,3.12,2.1,2.5);mesh(cone,m,t,0,.95,0,3,2,2.4);const g=lined(geo('gem',()=>new T.OctahedronGeometry(1)),toon('#7ef3ff',{emissive:'#17607a'}),t,0,2.75,0,.6,.75,.6,.06);moving.push(k=>{g.rotation.y=k*1.4;g.position.y=2.75+Math.sin(k*2)*.12})},
  ludo(t){const g=group(t,0,1.5),q=.36;lined(slab(1.8,1.8,1.8,.34,.2),toon('#fffaf2'),g,0,.9,0,1,1,1,.04);const pips=[[0,.91,0],[q,.0,.91],[-q,0,.91],[.91,q,q],[.91,0,0],[.91,-q,-q],[-.91,q,q],[-.91,q,-q],[-.91,-q,q],[-.91,-q,-q],[q,q,-.91],[-q,-q,-.91],[0,0,-.91]];for(const [x,y,z] of pips)mesh(small,toon(Math.abs(y)>.9?'#ff4f6d':'#241038'),g,x,y,z,.15);moving.push(k=>{g.rotation.set(Math.sin(k*.7)*.35,k*.6,Math.cos(k*.8)*.3);g.position.y=1.5+Math.abs(Math.sin(k*1.5))*.3})}
 };
 DOORS.forEach((d,i)=>{
  // مدينة المهن: الساحة فاضية للسيارات.
  if(quiet==='jobs'&&(d.car||d.chest))return;
  // بيوت المواسم بالمدينة نفسها بس: الغميضة والكنز والمهن مكانهم واحد عند كل الربع.
  if(quiet&&(d.camp||d.feb||d.ram))return;
  const g=group(to,d.x,0,d.z),b=group(g);g.rotation.y=d.a;
  const ring=mesh(pads,flat(d.c),to,d.pad.x,.02,d.pad.z);ring.visible=!quiet;if(!quiet)moving.push(t=>{const k=(t*.6+i*.13)%1;ring.position.y=.03+k*.5;ring.scale.setScalar(1-k*.25)});
  if(d.chest){
   // وقت البحث: حوض ورد بدل الصندوق، عشان ما يحسبه الكنز.
   if(quiet==='hunt'){lined(slab(1.8,1.3,.6,.2,.08),toon('#b9753f'),b,0,.6,0,1,1,1,.035);mesh(slab(1.5,1,.1,.15,.03),toon('#5a3420'),b,0,.64,0);for(let k=0;k<5;k++){const x=-.55+k*.28,z=k%2?.2:-.2;mesh(tube,toon('#3fae5a'),b,x,.85,z,.04,.5,.04);mesh(small,toon(['#ff7fbe','#ffd23f','#8fe3ff'][k%3]),b,x,1.14,z,.17,.13,.17)}return}
   const lid=buildChest({mesh,lined,toon,flat,slab,tube,small},b),shine=mesh(geo('glow',()=>new T.CircleGeometry(1,30).rotateX(-PI/2)),flat('#ffe26a',{transparent:true,opacity:.5,depthWrite:false}),g,0,.03,0,1.7);moving.push(t=>{lid.rotation.x=-.5-Math.sin(t*2)*.18;shine.scale.setScalar(1.6+Math.sin(t*2)*.15)});
   const board=mesh(geo('carSign',()=>new T.PlaneGeometry(2.3,.54)),sign(d.name,d.c),to,d.x,2.6,d.z);moving.push(t=>{board.position.y=2.6+Math.sin(t*2)*.08});return
  }
  if(d.car){
   two(s=>two(k=>{const w=lined(tube,toon('#3a2a55'),b,s*.78,.34,k*.92,.34,.26,.34);w.rotation.z=PI/2;mesh(small,flat('#fff7ea'),b,s*.93,.34,k*.92,.13)}));
   lined(slab(1.6,2.9,.72,.42,.16),toon(d.c),b,0,1.06,0,1,1,1,.03);lined(slab(1.34,1.05,.62,.3,.12),toon('#bfeaff'),b,0,1.62,.28,1,1,1,.03);lined(slab(1.44,1.15,.14,.34,.05),toon(d.c),b,0,1.76,.28,1,1,1,.03);
   two(s=>mesh(small,flat('#fff3b0'),b,s*.5,.78,1.44,.17,.17,.08));
   const jar=group(b,0,1.06,-.82);lined(ball,toon('#5ef0bf'),jar,0,.36,0,.52,.42,.46,.04);two(s=>mesh(small,flat('#241038'),jar,s*.19,.42,-.44,.06,.08,.04));moving.push(t=>{const h=Math.abs(Math.sin(t*3));jar.scale.set(1.06-h*.1,.9+h*.18,1.06-h*.1);b.position.y=Math.abs(Math.sin(t*9))*.025});
   const board=mesh(geo('carSign',()=>new T.PlaneGeometry(2.3,.54)),sign(d.name,d.c),to,d.x,2.75,d.z);moving.push(t=>{board.position.y=2.75+Math.sin(t*2)*.08});return
  }
  if(d.camp){
   // خيمة بيضا بحزام سدو، ونار جنبها وسلايمات متدفية.
   const tent=geo('campTent',()=>{const s=new T.Shape();[[-1.95,0],[-1.95,1.75],[-1,2.45],[0,3.1],[1,2.45],[1.95,1.75],[1.95,0]].forEach(([x,y],i)=>s[i?'lineTo':'moveTo'](x,y));return new T.ExtrudeGeometry(s,{depth:2.6,bevelEnabled:false}).translate(0,0,-1.3)}),flap=geo('campFlap',()=>new T.ShapeGeometry(new T.Shape([[-.85,0],[0,1.55],[.85,0]].map(([x,y])=>new T.Vector2(x,y)))));
   const band=geo('saduMat',()=>new T.MeshBasicMaterial({map:paint('sadu',512,64,c=>{c.fillStyle='#b3262e';c.fillRect(0,0,512,64);c.fillStyle='#2a1a20';c.fillRect(0,0,512,9);c.fillRect(0,55,512,9);c.fillStyle='#ffd27a';c.fillRect(0,9,512,3);c.fillRect(0,52,512,3);for(let i=0;i<16;i++)for(const [f,q] of [['#fff3dc',1],['#2a1a20',.45]]){c.fillStyle=f;c.beginPath();c.moveTo(i*32+16,32-18*q);c.lineTo(i*32+16+14*q,32);c.lineTo(i*32+16,32+18*q);c.lineTo(i*32+16-14*q,32);c.fill()}})}));
   mesh(tent,flat('#241038',{side:T.BackSide}),b,0,-.03,0,1.03,1.03,1.04);mesh(tent,toon(d.wall),b);mesh(geo('saduFront',()=>new T.PlaneGeometry(3.9,.62)),band,b,0,1.42,1.32);two(s=>{const p=mesh(geo('saduSide',()=>new T.PlaneGeometry(2.6,.62)),band,b,s*1.97,1.42,0);p.rotation.y=s*PI/2});
   mesh(flap,flat('#3a1420'),b,0,0,1.33);mesh(flap,flat('#ffc96a'),b,0,0,1.34,.55,.62,1);
   const pole=mesh(tube,toon('#8a5a34'),b,0,3.45,0,.05,.9,.05),flag=mesh(geo('campFlag',()=>new T.ShapeGeometry(new T.Shape([[0,0],[.75,.22],[0,.45]].map(([x,y])=>new T.Vector2(x,y))))),flat('#b3262e',{side:T.DoubleSide}),b,.04,3.45,0);moving.push(t=>flag.rotation.y=Math.sin(t*3)*.35);
   two(s=>two(z=>{const r=mesh(tube,toon('#c9a06a'),b,s*2.3,.85,z*1.1,.025,1.9,.025);r.rotation.z=s*.38}));
   const car=group(g,SHAS.x,0,SHAS.z),cream=toon('#f3e2bd'),dk=toon('#33254d');car.rotation.y=SHAS.a;two(s=>two(k=>{const w=lined(tube,dk,car,s*.78,.4,k*1.02,.4,.3,.4,.03);w.rotation.z=PI/2;mesh(small,toon('#c9d3e6'),car,s*.94,.4,k*1.02,.17)}));
   lined(slab(1.5,3.2,.5,.16,.08),cream,car,0,1,0,1,1,1,.025);lined(slab(1.42,1.05,.4,.14,.08),cream,car,0,1.36,1,1,1,1,.02);mesh(slab(1.52,3.21,.08,.05,.02),toon('#b3262e'),car,0,.82,0);mesh(slab(1.24,1.35,.06,.05,.02),toon('#5a4030'),car,0,1.03,-.85);const gl=mesh(slab(1.24,.06,.5,.08,.02),toon('#bfe9ff',{transparent:true,opacity:.6}),car,0,1.85,.44);gl.rotation.x=-.25;
   two(s=>{mesh(tube,dk,car,s*.64,1.55,-.36,.05,1.15,.05);mesh(small,flat('#fff6c4'),car,s*.5,1.12,1.6,.15,.15,.07)});mesh(tube,dk,car,0,2.1,-.36,.05,1.33,.05).rotation.z=PI/2;for(let i=-1;i<2;i++)mesh(small,flat('#ffe58a'),car,i*.38,2.2,-.34,.13,.13,.09);const lg=toon('#8a5a34');[[-.3,1.12],[.3,1.12],[0,1.33]].forEach(([x,y])=>{const l=mesh(tube,lg,car,x,y,-.95,.17,.95,.17);l.rotation.x=PI/2});
   const sm=group(g,SNOW.x,0,SNOW.z),wh=toon('#ffffff'),ink=flat('#241038');sm.rotation.y=SNOW.a;lined(ball,wh,sm,0,.62,0,.72,.64,.7,.035);lined(ball,wh,sm,0,1.5,0,.5,.47,.48,.03);mesh(tube,toon('#ff4f6d'),sm,0,1.12,0,.46,.17,.46);two(s=>{mesh(small,ink,sm,s*.17,1.6,.44,.06,.08,.04);const a=mesh(tube,toon('#7a4a2b'),sm,s*.86,1,0,.035,.75,.035);a.rotation.z=-s*1.05});const nose=mesh(cone,toon('#ff8a2b'),sm,0,1.48,.62,.07,.34,.07);nose.rotation.x=PI/2;for(const y of [.84,.56])mesh(small,ink,sm,0,y,.69,.06);lined(tube,toon('#2f86d6'),sm,0,1.93,0,.44,.16,.44,.02);lined(ball,toon('#2f86d6'),sm,0,2,0,.38,.33,.38,.02);mesh(small,toon('#ffd23f'),sm,0,2.38,0,.12);moving.push(t=>{sm.rotation.z=Math.sin(t*2)*.05});
   const fire=group(g,2.55,0,2.6);mesh(geo('glow',()=>new T.CircleGeometry(1,30).rotateX(-PI/2)),flat('#ffb14a',{transparent:true,opacity:.28,depthWrite:false}),fire,0,.03,0,1.25);[0,1.05,2.1].forEach(a=>{const l=mesh(tube,toon('#7a4a2b'),fire,0,.12,0,.1,.95,.1);l.rotation.set(PI/2,0,a)});
   [['#ff6a2b',.34,.95],['#ffb02e',.24,.7],['#fff0a0',.13,.42]].forEach(([c,r,h],i)=>{const f=mesh(cone,flat(c),fire,0,.2+h/2,i*.05,r,h,r);moving.push(t=>{f.scale.y=h*(1+Math.sin(t*11+i*2)*.13);f.rotation.z=Math.sin(t*7+i)*.07})});
   [['#5ef0bf',-.95,.55],['#ff9ecb',.95,.5]].forEach(([c,x,z],i)=>{const s=group(fire,x,0,z);s.rotation.y=-Math.sign(x)*.5;lined(ball,toon(c),s,0,.26,0,.34,.28,.33,.03);two(q=>mesh(small,flat('#241038'),s,q*.11,.32,.3,.04,.055,.025));const st=mesh(tube,toon('#9a6238'),s,-Math.sign(x)*.32,.42,.1,.02,.6,.02);st.rotation.z=Math.sign(x)*1.1;mesh(ball,toon('#fffaf0'),s,-Math.sign(x)*.6,.55,.1,.1,.08,.08);moving.push(t=>{const h=Math.abs(Math.sin(t*2.4+i));s.scale.set(1.05-h*.08,.92+h*.12,1.05-h*.08)})});
   const board=mesh(geo('carSign',()=>new T.PlaneGeometry(2.3,.54)),sign('❄️ '+d.name,'#1f7fd0'),g,0,3.95,.6);moving.push(t=>{board.position.y=3.95+Math.sin(t*2)*.08});return
  }
  if(d.ram){
   const hex=geo('ramHex',()=>new T.CylinderGeometry(1,1,1,6).rotateY(PI/6)),gold=toon('#e0a02e'),glow=flat('#ffb347'),moonG=geo('ramMoon',()=>hilalGeo(T).rotateZ(PI/2));
   lined(hex,gold,b,0,.18,0,1.95,.36,1.95,.025);mesh(hex,glow,b,0,1.6,0,1.5,2.5,1.5);for(let i=0;i<6;i++){const a=(i+.5)/6*TAU-PI/6+PI/6,x=Math.sin(a)*1.5,z=Math.cos(a)*1.5;mesh(tube,gold,b,x,1.6,z,.13,2.5,.13);const f=(i/6)*TAU,w=mesh(ball,flat(['#ff5d73','#5ef0bf','#58b8ff'][i%3]),b,Math.sin(f)*1.24,1.75,Math.cos(f)*1.24,.42,.42,.12);w.rotation.y=f;if(!i)w.visible=false}
   lined(hex,gold,b,0,2.95,0,1.8,.28,1.8,.025);lined(ball,gold,b,0,3.05,0,1.35,1.15,1.35,.03);mesh(tube,gold,b,0,4.3,0,.08,.4,.08);
   mesh(arch,flat('#241038'),b,0,0,1.33,.74,.98,1);mesh(arch,flat('#fff2b0'),b,0,0,1.35,.62,.9,1);
   const m=lined(moonG,flat('#ffe27a'),b,0,4.95,0,.55,.55,.55,.05);moving.push(t=>{m.rotation.y=Math.sin(t*1.2)*.7;glow.color.setHSL(.09,1,.62+Math.sin(t*3)*.04)});
   const board=mesh(geo('ramSign',()=>new T.PlaneGeometry(2.6,.61)),sign('🌙 '+d.name,d.c),g,0,5.9,.6);moving.push(t=>{board.position.y=5.95+Math.sin(t*2)*.08});return
  }
  if(d.feb){
   const w=toon(d.wall),wood=toon('#2f8fb0'),dark=toon('#7a4a2b'),lampM=flat('#ffe58a');lined(slab(3.9,2.4,2.7,.14,.08),w,b,0,2.7,0,1,1,1,.02);for(let k=0;k<5;k++)mesh(slab(.5,.5,.34,.06,.05),w,b,-1.7+k*.85,3,.92);for(let k=0;k<6;k++){const m=mesh(tube,dark,b,-1.6+k*.64,2.32,1.28,.07,.4,.07);m.rotation.x=PI/2}
   mesh(slab(1.6,.2,2.05,.1,.05),toon('#fff6e0'),b,0,2.05,1.16);const leaf=group(b,-.6,0,1.24);mesh(slab(1.2,.12,1.8,.05,.03),wood,leaf,.6,1.8,0);for(const y of [.5,1.1])for(const x of [.35,.85])mesh(slab(.36,.05,.42,.04,.02),toon('#fff6e0'),leaf,x,y+.3,.07);moving.push(t=>{leaf.rotation.y=-Math.max(0,Math.sin(t*1.3))*.55});mesh(slab(1.2,.06,1.8,.05,.02),lampM,b,0,1.8,1.17);
   two(s=>{const l=group(b,s*1.42,1.75,1.4);mesh(cone,dark,l,0,.28,0,.2,.18,.2);mesh(tube,lampM,l,0,.02,0,.14,.36,.14);mesh(tube,dark,l,0,-.2,0,.17,.06,.17);moving.push(t=>{l.rotation.z=Math.sin(t*2+s)*.12});
    mesh(tube,toon('#c99a5a'),b,s*1.7,3.7,-.4,.045,2,.045);const f=mesh(geo('febFlagG',()=>new T.PlaneGeometry(1.3,.66,6,1).translate(.65,0,0)),geo('febFlagM',()=>new T.MeshBasicMaterial({side:T.DoubleSide,map:paint('febFlag',240,120,(c,w=240,h=120)=>{['#0a8f4d','#ffffff','#d8202f'].forEach((q,i)=>{c.fillStyle=q;c.fillRect(0,h*i/3,w,h/3+1)});c.fillStyle='#17131c';c.beginPath();c.moveTo(0,0);c.lineTo(w/4,h/3);c.lineTo(w/4,h*2/3);c.lineTo(0,h);c.fill()})})),b,s*1.7,4.35,-.4);moving.push(t=>{f.rotation.y=Math.sin(t*2.6+s)*.4})});
   const pop=group(b,0,3.1,0);mesh(tube,toon('#fff'),pop,0,.35,0,.05,.9,.05);const disc=lined(ball,geo('whirl',()=>new T.MeshBasicMaterial({map:swirl})),pop,0,1.15,0,.52,.52,.16,.05);moving.push(t=>{disc.rotation.y=Math.sin(t*1.4)*.5;pop.scale.setScalar(1+Math.sin(t*3)*.04)});
   const board=mesh(geo('febSign',()=>new T.PlaneGeometry(2.6,.61)),sign('🍬 '+d.name,d.c),g,0,5.15,.6);moving.push(t=>{board.position.y=5.15+Math.sin(t*2)*.08});return
  }
  lined(slab(5.2,3.8,3.2,.7,.22),toon(d.wall),b,0,3.2,0,1,1,1,.018);lined(slab(5.9,4.5,.62,.95,.26),toon(d.c),b,0,3.75,0,1,1,1,.014);
  const n=11,drip=new T.InstancedMesh(small,toon(d.c),n);for(let k=0;k<n;k++){const l=.2+(k*37%10)*.035;M.compose(V.set(-2.6+k*.52,3.2-l,2.08),Q.identity(),W.set(.19,l+.12,.17));drip.setMatrixAt(k,M)}b.add(drip);
  mesh(arch,flat('#241038'),b,0,0,1.86,1.3,1.16,1);mesh(arch,toon(d.c),b,0,0,1.9,1.22,1.12,1);mesh(arch,flat('#3a1468'),b,0,0,1.96);
  const whirl=mesh(round,geo('whirl',()=>new T.MeshBasicMaterial({map:swirl})),b,0,1.12,2.14,.82);moving.push(t=>whirl.rotation.z=-t*1.5);
  two(s=>{mesh(round,flat('#241038'),b,s*1.92,1.75,1.92,.5);mesh(round,flat('#fff3b0'),b,s*1.92,1.75,1.94,.41)});
  mesh(geo('signFace',()=>new T.PlaneGeometry(4.3,1.01)),sign(d.name,d.c),b,0,3.28,2.36);
  TOP[d.id](group(b,0,3.75));
  shops.push({b,x:d.x,z:d.z,low:0})
 });
 // حبال رمضان من نص المدينة للبيوت: نور صغير وفوانيس ملونة. كلها فوق الراس.
 if(!quiet&&DOORS.includes(RAM)){const hex=geo('ramHex',()=>new T.CylinderGeometry(1,1,1,6).rotateY(PI/6)),C=['#ff5d73','#ffb52e','#5ef0bf','#58b8ff','#c77dff'],dots=[[],[],[]],body=[[],[],[],[],[]],cap=[],put=(g,m,l,s)=>{const o=new T.InstancedMesh(g,m,l.length);l.forEach(([x,y,z],i)=>{M.compose(V.set(x,y,z),Q.identity(),W.set(...s));o.setMatrixAt(i,M)});o.frustumCulled=false;to.add(o)};
  for(let i=0;i<8;i++){const a=PI-.42-i*TAU/8,at=u=>[Math.sin(a)*(1.7+u*12.2),9.2-u*3.6-Math.sin(u*PI)*.9,Math.cos(a)*(1.7+u*12.2)];for(let k=1;k<18;k++)dots[k%3].push(at(k/18));[.72,.92].forEach((u,k)=>{const [x,y,z]=at(u);body[(i+k)%5].push([x,y-.62,z]);cap.push([x,y-.27,z],[x,y-.97,z])})}
  // وفانوسين على الأرض عند كل باب.
  DOORS.forEach((d,i)=>{if(d.car||d.chest||d.ram)return;const X=d.pad.x-d.x,Z=d.pad.z-d.z,q=Math.hypot(X,Z),fx=X/q,fz=Z/q;two(s=>{const x=d.x+fx*1.9+fz*s*1.75,z=d.z+fz*1.9-fx*s*1.75;body[(i*2+(s>0))%5].push([x,.42,z]);cap.push([x,.08,z],[x,.77,z],[x,.86,z])})});
  dots.forEach((l,i)=>put(small,flat(['#ffe27a','#ff9ecb','#8ff0ff'][i]),l,[.1,.1,.1]));body.forEach((l,i)=>put(hex,flat(C[i]),l,[.26,.6,.26]));put(hex,toon('#e0a02e'),cap,[.3,.12,.3]);
  const m=mesh(geo('ramMoon',()=>hilalGeo(T).rotateZ(PI/2)),flat('#fff0b0'),to,26,34,-92,8);m.rotation.set(0,0,-1.2)}
 // الثلج ينزل على المدينة بالشتاء. وإذا رمضان مفتوح، السما للفوانيس.
 if(!quiet&&DOORS.includes(CAMP)&&!DOORS.includes(RAM)){const N=90,fl=new T.InstancedMesh(small,flat('#ffffff'),N),r=(i,s)=>{const v=Math.sin(i*127.1+s*311.7)*43758.5;return v-Math.floor(v)};fl.frustumCulled=false;to.add(fl);moving.push(t=>{for(let i=0;i<N;i++){const s=.05+r(i,4)*.06;M.compose(V.set((r(i,1)*2-1)*17+Math.sin(t*.8+i)*.5,13-(t*(1.1+r(i,2)*.9)+r(i,3)*13)%13,(r(i,5)*2-1)*17),Q.identity(),W.set(s,s,s));fl.setMatrixAt(i,M)}fl.instanceMatrix.needsUpdate=true})}
 // سلايمات المدينة تتمشى حوالين الساحة.
 ['#ff9ecb','#ffd23f','#8fe3ff','#b79bff','#ff9f45'].forEach((c,i)=>{const g=group(to);lined(ball,toon(c),g,0,.28,0,.36,.29,.35,.03);two(s=>mesh(small,flat('#241038'),g,s*.12,.33,.31,.04,.055,.025));const r=8.1+(i%3)*.8,v=(i%2?-1:1)*(.1+i*.012);
  moving.push(t=>{const a=i*1.26+t*v,h=Math.abs(Math.sin(t*4+i));g.position.set(Math.sin(a)*r,h*.3,Math.cos(a)*r);g.scale.set(1.08-h*.12,.88+h*.16,1.08-h*.12);g.rotation.y=a+(v>0?PI/2:-PI/2)})});
 const crown=lined(star,toon('#ffd23f',{emissive:'#8a5a00'}),to,0,10.9,0,.8,.8,.8,.06);moving.push(t=>{crown.rotation.y=t*1.5;crown.position.y=10.9+Math.sin(t*2)*.15});
 const load=mesh(round.clone().rotateX(-PI/2),new T.MeshBasicMaterial({color:'#5ef0bf',transparent:true,opacity:.9,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3}),to,0,.025,0);load.visible=false;
 return{
  fill(i,k){load.visible=i>=0&&k>0;if(load.visible){load.position.x=DOORS[i].pad.x;load.position.z=DOORS[i].pad.z;load.scale.setScalar(1.3*Math.min(1,k))}},
  // البيت اللي بين الكاميرا واللاعب ينبسط مثل السلايم، ويرجع أول ما يبتعد.
  tick(t,dt,p,cam){
   for(const f of moving)f(t);const dx=p.x-cam.x,dz=p.z-cam.z,l=dx*dx+dz*dz||1;
   for(const s of shops){const k=Math.max(0,Math.min(1,((s.x-cam.x)*dx+(s.z-cam.z)*dz)/l)),near=Math.hypot(cam.x+dx*k-s.x,cam.z+dz*k-s.z)<3.5&&Math.hypot(cam.x-s.x,cam.z-s.z)<Math.sqrt(l)+3;s.low+=((near?1:0)-s.low)*(1-Math.exp(-12*dt));s.b.scale.y=1-s.low*.95;s.b.visible=s.low<.8}
  }
 }
}
