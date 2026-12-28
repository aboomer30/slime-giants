// حلبة السباق المجسمة: الطريق والمناظر والسيارات، والسياقة بإصبع واحد. القواعد بـplay/track.mjs.
import {T,makeKit,makeView} from './kit.mjs';
import {haunt} from './kid.mjs';
import {Laps,openLaps,between,fast,secs} from '../play/ghost.mjs';
import {CIRCUITS,rollX,ROAD,SIDE,Race,PAINTS,WHEELS,TOPS,openCar,packCar,FIN} from '../play/track.mjs';
const PI=Math.PI,TAU=PI*2,clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),ar=n=>Number(n).toLocaleString('en'),two=f=>[-1,1].map(f);
export const WHEEL='<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="25" fill="none" stroke="#24103c" stroke-width="13"/><circle cx="32" cy="32" r="25" fill="none" stroke="#fff" stroke-width="7"/><path d="M32 32V56M32 32 9 24M32 32l23-8" stroke="#24103c" stroke-width="11"/><path d="M32 32V56M32 32 9 24M32 32l23-8" stroke="#fff" stroke-width="5"/><circle cx="32" cy="32" r="8" fill="#ff5d73" stroke="#24103c" stroke-width="3"/></svg>';
const RAIN=['#ff5d73','#ff9f45','#ffe14d','#5fe08a','#58b8ff','#a678ff'];
// السيارة: لون وكفرات وشي فوقها من الكراج، وسايقها داخلها.
export function makeCar(kit,to,g){
 const {mesh,lined,toon,flat,slab,ball,small,tube,cone,geo,paint,steps,star}=kit,o=openCar(packCar(g)),car=new T.Group,body=new T.Group;to.add(car);car.add(body);
 const id=PAINTS[o.c][0],col=id==='rainbow'?'#ff8cc6':id==='gold'?'#ffc928':id,coat=id==='rainbow'?geo('coatRain',()=>new T.MeshToonMaterial({gradientMap:steps,map:paint('rain',96,16,c=>RAIN.forEach((q,i)=>{c.fillStyle=q;c.fillRect(i*16,0,16,16)}))})):id==='gold'?toon('#ffc928',{emissive:'#7a4a00'}):toon(col),trim=toon(['#24103c','#9b6bff'].includes(id)?'#ffd23f':'#fff7ea');
 lined(slab(1.42,2.5,.46,.42,.16),coat,body,0,.66,0,1,1,1,.035);lined(slab(1.02,.95,.3,.3,.12),coat,body,0,.86,.82,1,1,1,.03);mesh(slab(.3,2.2,.06,.1,.02),trim,body,0,.89,.1);
 lined(slab(1.7,.42,.2,.16,.08),trim,body,0,.5,1.28,1,1,1,.03);lined(slab(1.62,.46,.12,.16,.05),coat,body,0,1.34,-1.2,1,1,1,.03);two(s=>mesh(tube,toon('#3a2a55'),body,s*.5,1.02,-1.18,.05,.5,.05));
 lined(slab(.92,.24,.72,.2,.08),toon('#3a2a55'),body,0,1.36,-.62,1,1,1,.03);two(s=>{mesh(small,flat('#fff3b0'),body,s*.42,.72,1.42,.14,.12,.08);mesh(small,flat('#ff4f6d'),body,s*.5,.66,-1.26,.13,.1,.05)});
 const w=[];two(s=>[[.86,.36],[-.84,.42]].forEach(([z,r])=>{const q=new T.Group;q.position.set(s*.86,r,z);car.add(q);const spin=new T.Group;q.add(spin);const rub=lined(tube,o.w===3?toon('#241038',{emissive:'#35d0ff'}):toon('#33254d'),spin,0,0,0,r,.34,r,.03);rub.rotation.z=PI/2;
  if(o.w===1){const m=mesh(star,flat('#ffd23f'),spin,s*.18,0,0,r*.62,r*.62,.2);m.rotation.y=PI/2}else if(o.w===2){for(let i=0;i<5;i++)mesh(small,flat('#ff9ecb'),spin,s*.18,Math.sin(i*TAU/5)*r*.42,Math.cos(i*TAU/5)*r*.42,.05,r*.27,r*.27);mesh(small,flat('#ffd23f'),spin,s*.2,0,0,.05,r*.22,r*.22)}else{const m=mesh(tube,o.w===3?flat('#8ff5ff'):trim,spin,0,0,0,r*.55,.37,r*.55);m.rotation.z=PI/2;if(o.w===3){const m2=mesh(tube,flat('#24103c'),spin,0,0,0,r*.32,.385,r*.32);m2.rotation.z=PI/2}for(let i=0;i<3;i++){const b=mesh(tube,toon('#33254d'),spin,s*.19,0,0,.035,r*1,.03);b.rotation.x=i*PI/3}}
  w.push({q,spin,r,front:z>0})}));
 const t=new T.Group;t.position.set(0,1.38,-1.2);t.scale.setScalar(.8);body.add(t);let tick=()=>{};
 if(o.t===1){mesh(tube,toon('#fff7ea'),t,0,.55,0,.035,1.1,.035);const f=mesh(geo('kflag',()=>new T.ShapeGeometry(new T.Shape([[0,0],[-.8,.24],[0,.5]].map(p=>new T.Vector2(...p))))),flat('#ff5d73',{side:T.DoubleSide}),t,0,.58,0);tick=k=>f.rotation.y=PI/2+Math.sin(k*9)*.35}
 if(o.t===2){const j=lined(ball,toon('#5ef0bf'),t,0,.34,0,.42,.36,.38,.03);two(s=>mesh(small,flat('#24103c'),t,s*.15,.4,-.36,.045,.07,.03));tick=k=>{const h=Math.sin(k*8)*.07;j.scale.set(.42-h*.3,.36+h*.3,.38)}}
 if(o.t===3)two(s=>{lined(ball,toon('#fff7ea'),t,s*.42,.42,0,.13,.5,.09,.03).rotation.z=-s*.2;mesh(ball,toon('#ff9ecb'),t,s*.42,.42,.05,.07,.36,.06).rotation.z=-s*.2});
 if(o.t===4){lined(ball,toon('#ffb03a'),t,0,.34,.1,.2,.3,.52,.03);const f=lined(cone,toon('#ff7a3d'),t,0,.34,-.52,.08,.4,.34,.03);f.rotation.x=PI/2;two(s=>{mesh(small,flat('#fff'),t,s*.17,.42,.42,.09);mesh(small,flat('#24103c'),t,s*.22,.42,.46,.05)});tick=k=>f.rotation.y=Math.sin(k*12)*.4}
 if(o.t===5){const g=toon('#ffd23f',{emissive:'#7a4a00'});lined(tube,g,t,0,.2,0,.44,.26,.44,.03);for(let i=0;i<6;i++){const a=i/6*TAU;lined(cone,g,t,Math.cos(a)*.38,.48,Math.sin(a)*.38,.13,.36,.13,.02);mesh(small,flat(['#ff5d73','#5ef0bf','#58b8ff'][i%3]),t,Math.cos(a)*.38,.7,Math.sin(a)*.38,.07)}}
 if(o.t===6)two(s=>{const m=lined(ball,toon('#f4f0ff'),t,s*.44,.1,-.1,.24,.24,.6,.03);mesh(small,toon('#ff5d73'),t,s*.44,.1,.42,.15,.15,.18);const f=mesh(cone,flat('#ffb02e'),t,s*.44,.1,-.85,.16,.6,.16);f.rotation.x=-PI/2;tick=(old=>k=>{old(k);f.scale.y=.5+Math.sin(k*30+s)*.18})(tick);return m});
 if(o.t===7){const g=toon('#ffd23f',{emissive:'#7a4a00'}),c=new T.Group;t.add(c);lined(tube,toon('#7a3f22'),c,0,.1,0,.36,.2,.36,.03);lined(tube,g,c,0,.36,0,.09,.36,.09,.02);lined(geo('bowl',()=>new T.CylinderGeometry(1,.45,1,20)),g,c,0,.86,0,.46,.7,.46,.03);two(s=>{const h=mesh(geo('ear',()=>new T.TorusGeometry(.2,.055,8,18)),g,c,s*.5,.9,0);h.scale.set(1,1.2,1)});mesh(star,flat('#ffffff'),c,0,.88,-.44,.2,.2,.3);mesh(star,flat('#ffffff'),c,0,.88,.44,.2,.2,.3);const s=mesh(star,toon('#fff3a8',{emissive:'#a07a10'}),c,0,1.5,0,.2);tick=k=>{c.rotation.y=Math.sin(k*1.4)*.35;s.rotation.y=k*3}}
 const seat=new T.Group;seat.position.set(0,.66,-.12);body.add(seat);const flame=two(s=>{const f=mesh(cone,flat('#ffb02e'),body,s*.4,.55,-1.7,.2,.9,.2);f.rotation.x=-PI/2;f.visible=false;return f});
 return{car,body,seat,run(dt,k,t){for(const q of w){q.spin.rotation.x+=k.v*dt/q.r;if(q.front)q.q.rotation.y=-k.roll*.9}body.rotation.z=k.roll*.32;body.rotation.x=-(k.boost>0?.07:0)+(k.y>0?-.12:0);body.position.y=Math.sin(t*24+k.i)*.012*Math.min(1,k.v/8);for(const f of flame){f.visible=k.boost>0;if(f.visible)f.scale.y=.7+Math.sin(t*40+f.position.x)*.25}tick(t)}}
}
// سايق سلايم للروبوتات.
function slimeDriver(kit,to,col){const {lined,mesh,toon,flat,ball,small}=kit,g=new T.Group;to.add(g);const b=lined(ball,toon(col),g,0,.42,0,.46,.44,.42,.03);two(s=>{mesh(small,flat('#24103c'),g,s*.16,.5,.38,.055,.085,.04);mesh(small,flat('#fff'),g,s*.16+.02,.53,.415,.022)});mesh(small,flat('#24103c'),g,0,.36,.41,.06,.035,.02);return t=>{const h=Math.sin(t*7+b.id)*.05;b.scale.set(.46-h*.4,.44+h*.5,.42)}}
export function buildTrack(kit,scene,n,items){
 const {mesh,lined,toon,flat,slab,puck,ball,small,tube,cone,geo,paint,steps,star,many}=kit,q=CIRCUITS[n],race=new Race(n,()=>.5,{bots:0}),c=race.c,N=c.N,L=c.L,g=new T.Group;scene.add(g);
 const theme={city:{ground:'#7fdca6',side:'#8ee8b4',road:'#5b4a86',line:'#ffffff',wall:'#ff8cc6'},desert:{ground:'#f0c98a',side:'#f7dba6',road:'#7a5a52',line:'#fff3dc',wall:'#b3262e'},space:{ground:'#2a1a6a',side:'#6f4bd0',road:'#2b2070',line:'#8ff5ff',wall:'#5ef0ff'},snow:{ground:'#e6f2ff',side:'#ffffff',road:'#5f7fb8',line:'#ffffff',wall:'#4fb0e8'},sea:{ground:'#28b4e0',side:'#ffe2a8',road:'#7a5a8c',line:'#fff3dc',wall:'#ff5d73'},candy:{ground:'#ffb3dc',side:'#ffd9ee',road:'#8a4f36',line:'#fff3e2',wall:'#ff5fae'}}[q.id];
 // شريط على طول الحلبة بين عرضين وارتفاعين.
 const ribbon=(a,b,ya,yb,rep)=>{const P=[],U=[],I=[];for(let i=0;i<=N;i++){const s=i/N*L,p=c.place(s,a,ya),r=c.place(s,b,yb);P.push(p.x,p.y,p.z,r.x,r.y,r.z);U.push(0,i/N*Math.round(L/rep),1,i/N*Math.round(L/rep));if(i<N){const k=i*2;I.push(k,k+2,k+1,k+1,k+2,k+3)}}const o=new T.BufferGeometry;o.setAttribute('position',new T.Float32BufferAttribute(P,3));o.setAttribute('uv',new T.Float32BufferAttribute(U,2));o.setIndex(I);o.computeVertexNormals();return o};
 const tex=(k,w,h,f,o={})=>new T.MeshToonMaterial({gradientMap:steps,side:T.DoubleSide,map:paint(k+q.id,w,h,f),...o});
 const road=tex('road',256,256,(x,w)=>{x.fillStyle=theme.road;x.fillRect(0,0,w,w);
   if(q.id==='space')RAIN.forEach((col,i)=>{x.globalAlpha=.5;x.fillStyle=col;x.fillRect(i*w/6,0,w/6+1,w);x.globalAlpha=1});
   x.globalAlpha=.12;x.fillStyle='#fff';for(let i=0;i<60;i++)x.fillRect(i*67%w,i*131%w,5,3);x.globalAlpha=1;x.fillStyle=theme.line;x.fillRect(5,0,8,w);x.fillRect(w-13,0,8,w);x.fillRect(w/2-4,30,8,w/2)});road.map.anisotropy=8;
 g.add(new T.Mesh(ribbon(ROAD,-ROAD,0,0,9),road));
 const curb=tex('curb',16,64,x=>{x.fillStyle='#fff7ea';x.fillRect(0,0,16,64);x.fillStyle=theme.wall;x.fillRect(0,0,16,32)});for(const s of [-1,1]){const a=s*ROAD,b=s*(ROAD+.5);g.add(new T.Mesh(ribbon(Math.max(a,b),Math.min(a,b),.05,.05,2.4),curb))}
 const grass=toon(theme.side,{side:T.DoubleSide});for(const s of [-1,1]){const a=s*(ROAD+.5),b=s*(ROAD+SIDE);g.add(new T.Mesh(ribbon(Math.max(a,b),Math.min(a,b),.02,.02,4),grass))}
 // حاجز ملون، وتحته جانب الطريق.
 const rail=q.id==='desert'?tex('rail',128,32,x=>{x.fillStyle='#b3262e';x.fillRect(0,0,128,32);x.fillStyle='#2a1a20';x.fillRect(0,0,128,4);x.fillRect(0,28,128,4);x.fillStyle='#fff3dc';for(let i=0;i<4;i++){x.beginPath();x.moveTo(i*32+16,5);x.lineTo(i*32+29,16);x.lineTo(i*32+16,27);x.lineTo(i*32+3,16);x.fill()}}):tex('rail',64,64,x=>{x.fillStyle=theme.wall;x.fillRect(0,0,64,64);x.fillStyle='#fff7ea';x.fillRect(0,0,64,32)});
 const W=ROAD+SIDE,wall=(s)=>{const P=[],U=[],I=[];for(let i=0;i<=N;i++){const d=i/N*L,a=c.place(d,s*W,0),b=c.place(d,s*W,.62),u=i/N*Math.round(L/2.6);P.push(a.x,a.y,a.z,b.x,b.y,b.z);U.push(u,0,u,1);if(i<N){const k=i*2;I.push(k,k+2,k+1,k+1,k+2,k+3)}}const o=new T.BufferGeometry;o.setAttribute('position',new T.Float32BufferAttribute(P,3));o.setAttribute('uv',new T.Float32BufferAttribute(U,2));o.setIndex(I);o.computeVertexNormals();return o};
 if(q.id!=='desert')rail.map.center.set(.5,.5),rail.map.rotation=PI/2;for(const s of [-1,1]){g.add(new T.Mesh(wall(s),rail));g.add(new T.Mesh(ribbon(s*W,s*(W-1.2),0,-1.7,6),toon({space:'#3a2690',desert:'#d9a765',snow:'#cfe3f7',sea:'#c98b5b',candy:'#ff8cc6'}[q.id]||'#4fb886',{side:T.DoubleSide})))}
 // خط البداية وقوسه.
 const check=paint('check',64,16,x=>{for(let i=0;i<8;i++)for(let j=0;j<2;j++){x.fillStyle=(i+j)%2?'#24103c':'#fff';x.fillRect(i*8,j*8,8,8)}}),p0=c.place(0),gate=new T.Group;gate.position.set(p0.x,p0.y,p0.z);gate.rotation.y=p0.a;g.add(gate);
 const line=mesh(geo('startLine',()=>new T.PlaneGeometry(ROAD*2,2).rotateX(-PI/2)),flat('#ffffff',{polygonOffset:true,polygonOffsetFactor:-3}),gate,0,.03,0);line.material=new T.MeshBasicMaterial({map:check,polygonOffset:true,polygonOffsetFactor:-3});
 two(s=>{lined(tube,toon('#ffd23f'),gate,s*(ROAD+1.1),2.4,0,.28,5,.28);lined(ball,toon('#ff5d73'),gate,s*(ROAD+1.1),5.1,0,.5)});lined(slab(ROAD*2+2.6,.4,1.2,.3,.1),toon('#ff5d73'),gate,0,5,0,1,1,1,.05);mesh(geo('gateFace',()=>new T.PlaneGeometry(ROAD*2+1.6,.8)),new T.MeshBasicMaterial({map:check}),gate,0,4.4,-.24).rotation.y=PI;
 // المناظر حوالين الحلبة: ما يقرب شي من الطريق.
 const clear=(x,z,r)=>c.pts.every((p,i)=>i%3||Math.hypot(p[0]-x,p[2]-z)>r),spots=[];let k=0;for(let s=6;s<L;s+=6.5)for(const side of [-1,1]){const d=(W+4.2+((k*7)%5)*2.1)*side,p=c.place(s,d);k++;if(clear(p.x,p.z,W+3))spots.push({x:p.x,z:p.z,k,a:p.a,s})}
 const Y=-1.75,move=[];
 if(q.id!=='space'){const land=mesh(new T.CircleGeometry(210,48).rotateX(-PI/2),toon(theme.ground),g,0,Y,0);land.renderOrder=-1;many(geo('patch',()=>new T.CircleGeometry(1,20).rotateX(-PI/2)),flat({city:'#8ee8b4',desert:'#f7dba6',snow:'#f8fcff',sea:'#49cdf0',candy:'#ffc9e8'}[q.id]),Array.from({length:40},(_,i)=>[Math.sin(i*2.4)*(14+i*2.6),Y+.03,Math.cos(i*2.4)*(14+i*2.6),4+i%4*2]),g)}
 if(q.id==='city'){
  const homes=spots.filter(p=>p.k%3===0),trees=spots.filter(p=>p.k%3),cols=['#ff9ecb','#ffd23f','#8fe3ff','#b79bff','#ff9f45'],box=geo('home',()=>new T.BoxGeometry(1,1,1)),win=paint('win',64,64,x=>{x.fillStyle='#fff';x.fillRect(0,0,64,64);x.fillStyle='#8a6bd0';for(let i=0;i<3;i++)for(let j=0;j<3;j++)x.fillRect(8+i*18,10+j*18,11,11)});
  const o=many(box,new T.MeshToonMaterial({gradientMap:steps,map:win}),homes.map(p=>{const h=4+p.k%4*2.2;return[p.x,Y+h/2,p.z,3.6,h,3.6,p.a]}),g);homes.forEach((p,i)=>o.setColorAt(i,new T.Color(cols[i%5])));const r=many(box,toon('#fff7ea'),homes.map(p=>[p.x,Y+4.2+p.k%4*2.2,p.z,4,.5,4,p.a]),g);r.frustumCulled=false;
  many(tube,toon('#a9683a'),trees.map(p=>[p.x,Y+1,p.z,.24,2,.24]),g);const top=many(ball,new T.MeshToonMaterial({gradientMap:steps}),trees.map(p=>[p.x,Y+2.9,p.z,1.3+p.k%3*.25]),g);trees.forEach((p,i)=>top.setColorAt(i,new T.Color(['#ff8fc4','#5ef0bf','#b79bff'][i%3])));
  // أبراج بكور زرقا بنص الحلبة.
  [[-4,2,1],[4.5,-3,.8],[2,6,.6]].forEach(([x,z,h])=>{if(!clear(x,z,W+3))return;mesh(cone,toon('#eef3ff'),g,x,Y+9*h,z,1.1*h,18*h,1.1*h);if(h>.7){lined(ball,toon('#4fb0e8'),g,x,Y+7*h,z,2.5*h,2.5*h,2.5*h,.05);if(h===1)lined(ball,toon('#4fb0e8'),g,x,Y+12*h,z,1.5,1.5,1.5,.05)}});
 }else if(q.id==='desert'){
  const tents=spots.filter(p=>p.k%6===0),palms=spots.filter(p=>p.k%6!==0&&p.k%2),dunes=Array.from({length:22},(_,i)=>({x:Math.sin(i*2.4)*(84+i%5*14),z:Math.cos(i*2.4)*(70+i%5*14),r:12+i%4*5}));
  many(ball,toon('#e9bd78'),dunes.map(d=>[d.x,Y-1,d.z,d.r,d.r*.32,d.r*.8]),g);many(tube,toon('#9a6238'),palms.map(p=>[p.x,Y+2,p.z,.22,4,.22]),g);
  many(ball,toon('#4fb86a'),palms.flatMap(p=>[0,1,2,3,4].map(i=>{const a=i*TAU/5+p.k;return[p.x+Math.cos(a)*.95,Y+4.1,p.z+Math.sin(a)*.95,1.15,.14,.36,-a]})),g);many(small,toon('#c9782e'),palms.flatMap(p=>[0,1,2].map(i=>[p.x+Math.cos(i*2.1)*.3,Y+3.75,p.z+Math.sin(i*2.1)*.3,.2])),g);
  const shape=geo('btent',()=>{const s=new T.Shape([[-2.6,0],[-2.3,1.5],[0,2.9],[2.3,1.5],[2.6,0]].map(p=>new T.Vector2(...p)));return new T.ExtrudeGeometry(s,{depth:3.4,bevelEnabled:false}).translate(0,0,-1.7)});many(shape,toon('#fff3dc'),tents.map(p=>[p.x,Y,p.z,1,1,1,p.a+PI/2]),g);many(shape,toon('#b3262e'),tents.map(p=>[p.x,Y-.02,p.z,1.02,.56,1.02,p.a+PI/2]),g);
  // دعامات الجسر.
  const legs=[];for(let s=0;s<L;s+=9){const p=c.place(s);if(p.y>2.4)for(const x of [-3.4,3.4]){const e=c.place(s,x);if(c.pts.every(u=>Math.abs(u[1]-p.y)<3||Math.hypot(u[0]-e.x,u[2]-e.z)>W+.8))legs.push([e.x,(e.y+Y)/2-.6,e.z,.42,e.y-Y-1,.42])}}if(legs.length)many(tube,toon('#c98b5b'),legs,g);
  // قعدان واقفة تتفرج.
  spots.filter(p=>p.k%8===4).slice(0,7).forEach(p=>{const m=new T.Group,b=toon('#d6a05c');m.position.set(p.x,Y,p.z);m.rotation.y=p.a+PI/2;g.add(m);lined(ball,b,m,0,1.75,0,.62,.55,1,.04);lined(ball,b,m,0,2.3,0,.36,.42,.4,.03);two(s=>two(z=>mesh(tube,b,m,s*.34,.75,z*.6,.11,1.5,.11)));const n=lined(tube,b,m,0,2.3,1.15,.16,1.3,.16,.03);n.rotation.x=.45;const h=lined(ball,b,m,0,2.95,1.55,.24,.24,.4,.03);two(s=>mesh(small,flat('#24103c'),m,s*.2,3.02,1.68,.05));move.push(t=>h.rotation.x=Math.sin(t*1.6+p.k)*.14)});
 }else if(q.id==='snow'){
  // الجبل تحت الطريق: ثلج ينزل من طرف الطريق للأرض.
  for(const s of [-1,1]){const P=[],I=[];for(let i=0;i<=N;i++){const d=i/N*L,a=c.place(d,s*(W-.05),-.02),b=c.place(d,s*(W+2.6+a.y*.12));P.push(a.x,a.y,a.z,b.x,Y,b.z);if(i<N){const k=i*2;I.push(k,k+2,k+1,k+1,k+2,k+3)}}const o=new T.BufferGeometry;o.setAttribute('position',new T.Float32BufferAttribute(P,3));o.setIndex(I);o.computeVertexNormals();g.add(new T.Mesh(o,toon('#dcecfb',{side:T.DoubleSide})))}
  const pines=spots.filter(p=>p.k%7),white=toon('#ffffff'),green=toon('#2f9e8a');
  many(tube,toon('#8a5a3a'),pines.map(p=>[p.x,Y+.5,p.z,.26,1.2,.26]),g);for(const [y,r,h] of [[1.9,1.7,2.1],[3.1,1.3,1.8],[4.2,.9,1.5]]){many(cone,green,pines.map(p=>{const u=.8+p.k%4*.16;return[p.x,Y+y*u,p.z,r*u,h*u,r*u]}),g);many(cone,white,pines.map(p=>{const u=.8+p.k%4*.16;return[p.x,Y+(y+h*.27)*u,p.z,r*.56*u,h*.52*u,r*.56*u]}),g)}
  // جبال بعيدة براس أبيض.
  const hills=Array.from({length:16},(_,i)=>({x:Math.sin(i*TAU/16+.2)*(120+i%3*16),z:Math.cos(i*TAU/16+.2)*(110+i%3*16),h:34+i%4*11}));many(cone,flat('#9cc3ea',{fog:false}),hills.map(m=>[m.x,Y+m.h/2-2,m.z,m.h*.75,m.h,m.h*.75]),g);many(cone,flat('#ffffff',{fog:false}),hills.map(m=>[m.x,Y+m.h*.815-2,m.z,m.h*.28,m.h*.38,m.h*.28]),g);
  // بيوت ثلج ورجال ثلج يلوحون.
  spots.filter(p=>p.k%14===7).slice(0,6).forEach(p=>{const m=new T.Group;m.position.set(p.x,Y,p.z);m.rotation.y=p.a+(p.k%2?-PI/2:PI/2);g.add(m);lined(ball,toon('#f4fbff'),m,0,0,0,2.5,2.3,2.5,.05);const d=lined(tube,toon('#d3e9fb'),m,0,.7,2.1,1,1.6,.9,.04);d.rotation.x=PI/2;d.scale.set(.95,1.6,.95);const h=mesh(tube,flat('#2a3f78'),m,0,.7,2.75,.68,.4,.72);h.rotation.x=PI/2});
  spots.filter(p=>p.k%14===0).slice(0,9).forEach((p,i)=>{const m=new T.Group;m.position.set(p.x,Y,p.z);m.rotation.y=p.a+(p.k%4?PI/2:-PI/2);g.add(m);lined(ball,white,m,0,.95,0,1.1,1,1.1,.04);lined(ball,white,m,0,2.3,0,.78,.72,.78,.04);two(s=>mesh(small,flat('#24103c'),m,s*.25,2.45,.68,.09,.13,.06));const n=mesh(cone,toon('#ff8a2a'),m,0,2.28,.95,.1,.6,.1);n.rotation.x=PI/2;const sc=mesh(tube,toon(['#ff5d73','#ffd23f','#5ef0bf'][i%3]),m,0,1.72,0,.7,.26,.7);sc.scale.y=.26;lined(tube,toon('#33254d'),m,0,3,0,.7,.1,.7,.02);lined(tube,toon('#33254d'),m,0,3.35,0,.46,.7,.46,.02);const arms=two(s=>{const a=new T.Group;a.position.set(s*.8,1.5,0);m.add(a);const b=mesh(tube,toon('#8a5a3a'),a,s*.5,.25,0,.07,1.2,.07);b.rotation.z=-s*1.1;return a});move.push(t=>{arms[0].rotation.z=Math.sin(t*5+i)*.35-.2;m.rotation.z=Math.sin(t*2+i)*.04})});
  // ثلج ينزل حوالين السيارة.
  const F=150,flake=new T.InstancedMesh(small,flat('#ffffff',{fog:false}),F),M=new T.Matrix4,at=Array.from({length:F},(_,i)=>[(i*37.7)%60-30,(i*13.3)%22,(i*23.1)%60-30,.05+i%4*.025]);flake.frustumCulled=false;g.add(flake);move.push((t,cam)=>{if(!cam)return;const w=(v,s)=>((v%s)+s)%s-s/2;at.forEach(([x,y,z,r],i)=>{const X=cam.x+w(x+Math.sin(t+i)*.8-cam.x,60),Z=cam.z+w(z-cam.z,60),H=cam.y+w(y-t*3-cam.y,22);flake.setMatrixAt(i,M.makeScale(r,r,r).setPosition(X,H,Z))});flake.instanceMatrix.needsUpdate=true});
 }else if(q.id==='sea'){
  // أعمدة الجسر بالبحر، وموج يتحرك.
  const legs=[];for(let s=0;s<L;s+=8)for(const x of [-3.6,3.6]){const e=c.place(s,x);if(e.y-Y>1)legs.push([e.x,(e.y+Y)/2-.7,e.z,.34,e.y-Y+.2,.34])}many(tube,toon('#a9683a'),legs,g);many(ball,flat('#d9f7ff'),legs.map(l=>[l[0],Y+.04,l[2],.85,.06,.85]),g);
  const wave=[0,1].map(k=>many(geo('wave',()=>new T.TorusGeometry(1,.07,4,10,PI*.8).rotateX(-PI/2)),flat(k?'#8fe6fb':'#c9f6ff'),Array.from({length:60},(_,i)=>[Math.sin(i*2.4+k)*(12+i*1.7),Y+.06,Math.cos(i*2.4+k)*(10+i*1.6),1.5+i%3*.5,1,1]),g));move.push(t=>wave.forEach((w,k)=>{w.position.x=Math.sin(t*.7+k*2)*1.6;w.position.z=Math.cos(t*.5+k)*.8}));
  // جزر صغيرة عليها نخل.
  const isles=spots.filter(p=>p.k%5===0),wood=toon('#9a6238');many(ball,toon('#ffe2a8'),isles.map(p=>[p.x,Y-.25,p.z,2.9,.95,2.9]),g);many(ball,toon('#6fd39a'),isles.map(p=>[p.x,Y+.2,p.z,1.9,.75,1.9]),g);many(tube,wood,isles.map(p=>[p.x,Y+2.3,p.z,.2,3.4,.2]),g);many(ball,toon('#3fbf74'),isles.flatMap(p=>[0,1,2,3,4].map(i=>{const a=i*TAU/5+p.k;return[p.x+Math.cos(a)*.95,Y+4.05,p.z+Math.sin(a)*.95,1.15,.14,.36,-a]})),g);many(small,toon('#a9683a'),isles.flatMap(p=>[0,1].map(i=>[p.x+Math.cos(i*3)*.28,Y+3.75,p.z+Math.sin(i*3)*.28,.22])),g);
  // أبوام بشراع.
  const sail=geo('sail',()=>new T.ShapeGeometry(new T.Shape([[0,0],[2.9,.5],[.2,4.4]].map(p=>new T.Vector2(...p))))),hull=geo('hull',()=>{const s=new T.Shape([[-2.9,1.15],[-2.1,0],[1.9,0],[3.3,1.5],[2.4,1.1],[-2.2,.95]].map(p=>new T.Vector2(...p)));return new T.ExtrudeGeometry(s,{depth:1.3,bevelEnabled:false}).translate(0,0,-.65)});
  spots.filter(p=>p.k%10===3).slice(0,7).forEach((p,i)=>{const m=new T.Group;m.position.set(p.x,Y-.25,p.z);m.rotation.y=p.a+PI/2+i;g.add(m);lined(hull,wood,m,0,0,0,1,1,1,.05);mesh(slab(4.6,1.36,.12,.1,.03),toon('#fff3dc'),m,-.1,1.05,0);mesh(tube,wood,m,-.2,3.1,0,.09,4.6,.09);mesh(sail,flat(['#fff7ea','#ffd98a','#ffb3c8'][i%3],{side:T.DoubleSide}),m,-.15,1.2,0);move.push(t=>{m.rotation.z=Math.sin(t*1.3+i)*.07;m.position.y=Y-.25+Math.sin(t*1.7+i)*.12})});
  // دلافين تنط جنب الطريق.
  spots.filter(p=>p.k%10===6).slice(0,8).forEach((p,i)=>{const m=new T.Group,b=toon('#4f7fe0');g.add(m);lined(ball,b,m,0,0,0,.52,.5,1.35,.04);mesh(ball,toon('#e8f3ff'),m,0,-.16,.1,.42,.4,1.1);const n=lined(ball,b,m,0,-.04,1.35,.17,.15,.42,.03);n.renderOrder=0;const f=lined(cone,b,m,0,.62,-.05,.12,.62,.32,.02);f.rotation.x=-.5;two(s=>{mesh(small,flat('#24103c'),m,s*.36,.12,.85,.08);const w=mesh(ball,b,m,s*.4,.05,-1.4,.42,.08,.24);w.rotation.y=s*.5});move.push(t=>{const u=(t*.42+i*.37)%1.6,on=u<1;m.visible=on;if(!on)return;const a=u*PI;m.position.set(p.x+Math.sin(p.a)*(u-.5)*7,Y-.7+Math.sin(a)*3.4,p.z+Math.cos(p.a)*(u-.5)*7);m.rotation.set(-Math.cos(a)*1.05,p.a,0,'YXZ')})});
  // فنار.
  if(clear(0,0,W+5)){lined(ball,toon('#ffe2a8'),g,0,Y-.6,0,7,2,7,.05);for(let i=0;i<5;i++)mesh(tube,toon(i%2?'#ffffff':'#ff5d73'),g,0,Y+2.6+i*2.4,0,1.9-i*.2,2.4,1.9-i*.2);lined(tube,toon('#fff3b0',{emissive:'#a07a10'}),g,0,Y+14.4,0,1,1.8,1,.05);lined(cone,toon('#ff5d73'),g,0,Y+16.2,0,1.6,1.9,1.6,.05)}
 }else if(q.id==='candy'){
  const cols=['#ff5fae','#ffd23f','#5ef0bf','#58b8ff','#b77bff'],kind=k=>spots.filter(p=>p.k%5===k),swirl=paint('swirl',128,128,x=>{x.fillStyle='#fff7fb';x.fillRect(0,0,128,128);x.fillStyle='#ff5fae';for(let i=0;i<6;i++){x.beginPath();x.moveTo(64,64);x.arc(64,64,92,i*TAU/6,i*TAU/6+TAU/12);x.fill()}}),stripe=paint('cane',64,64,x=>{x.fillStyle='#fff';x.fillRect(0,0,64,64);x.fillStyle='#ff4f6d';for(let i=-1;i<3;i++){x.beginPath();x.moveTo(0,i*32);x.lineTo(64,i*32+32);x.lineTo(64,i*32+48);x.lineTo(0,i*32+16);x.fill()}});
  // مصاصات.
  const pops=[...kind(1),...kind(4)];many(tube,toon('#ffffff'),pops.map(p=>[p.x,Y+2.2,p.z,.14,4.4,.14]),g);const disc=geo('pop',()=>new T.CylinderGeometry(1,1,1,28).rotateX(PI/2)),pop=many(disc,new T.MeshToonMaterial({gradientMap:steps,map:swirl}),pops.map(p=>[p.x,Y+4.9,p.z,1.6,1.6,.5,p.a]),g);pops.forEach((p,i)=>pop.setColorAt(i,new T.Color(['#ffffff','#fff0a8','#c9f7ff','#d9ffd9'][i%4])));many(disc,kit.ink,pops.map(p=>[p.x,Y+4.9,p.z,1.68,1.68,.58,p.a]),g);
  // عصي حلاو.
  const cane=new T.MeshToonMaterial({gradientMap:steps,map:stripe.clone()});cane.map.wrapS=cane.map.wrapT=T.RepeatWrapping;cane.map.repeat.set(1,3);cane.map.needsUpdate=true;const canes=kind(2);many(tube,cane,canes.map(p=>[p.x,Y+2.3,p.z,.34,4.6,.34]),g);many(geo('hook',()=>new T.TorusGeometry(.9,.34,8,16,PI).translate(.9,0,0)),cane,canes.map(p=>[p.x,Y+4.6,p.z,1,1,1,p.a]),g);
  // كب كيك وآيسكريم.
  const cakes=kind(3);many(geo('cup',()=>new T.CylinderGeometry(1.35,1,1.5,18)),toon('#c98b5b'),cakes.map(p=>[p.x,Y+.75,p.z,1.2,1.1,1.2]),g);for(const [y,r] of [[1.75,1.75],[2.6,1.3],[3.3,.8]]){const m=many(ball,new T.MeshToonMaterial({gradientMap:steps}),cakes.map(p=>[p.x,Y+y,p.z,r,.62,r]),g);cakes.forEach((p,i)=>m.setColorAt(i,new T.Color(cols[i%5])))}many(small,toon('#ff3f5f'),cakes.map(p=>[p.x,Y+4,p.z,.42]),g);
  const ices=kind(0);many(geo('wafer',()=>new T.ConeGeometry(1,1,18).rotateX(PI)),toon('#e8a866'),ices.map(p=>[p.x,Y+1.7,p.z,1.2,3.6,1.2]),g);const sc=many(ball,new T.MeshToonMaterial({gradientMap:steps}),ices.flatMap(p=>[[p.x,Y+3.9,p.z,1.35],[p.x,Y+5.3,p.z,1]]),g);ices.forEach((p,i)=>{sc.setColorAt(i*2,new T.Color(cols[i%5]));sc.setColorAt(i*2+1,new T.Color(cols[(i+2)%5]))});
  // دونات كبيرة يمر الطريق من تحتها، ونهر شوكولاته بالنص.
  for(const s of [L*.3,L*.62]){const p=c.place(s),m=new T.Group;m.position.set(p.x,p.y+.4,p.z);m.rotation.y=p.a;g.add(m);lined(geo('donut',()=>new T.TorusGeometry(1,.17,12,40)),toon('#e8a866'),m,0,0,0,8.2,8.2,7,.02);mesh(geo('icing',()=>new T.TorusGeometry(1,.165,10,40)),toon('#ff8cc6'),m,0,0,-.32,8.2,8.2,6.4);for(let i=0;i<22;i++){const a=i/22*TAU;mesh(small,flat(cols[i%5]),m,Math.cos(a)*8.2,Math.sin(a)*8.2,-1.38,.16,.32,.12).rotation.z=i*1.7}}
  const pool=mesh(geo('pool',()=>new T.CircleGeometry(1,36).rotateX(-PI/2)),toon('#7a3f22'),g,0,Y+.05,0,17,1,14);for(let i=0;i<9;i++){const m=lined(ball,toon(cols[i%5]),g,Math.sin(i*2.4)*(3+i),Y+.1,Math.cos(i*2.4)*(3+i*.8),.8,.5,.8,.04);move.push(t=>m.position.y=Y+.1+Math.sin(t*1.6+i)*.15)}pool.renderOrder=0;
 }else{
  const stars=many(small,flat('#fff6cf'),Array.from({length:260},(_,i)=>{const a=i*2.399,y=Math.sin(i*1.7)*90+20,r=130+i%7*12;return[Math.sin(a)*r,y,Math.cos(a)*r,.35+i%4*.18]}),g);stars.material=new T.MeshBasicMaterial({color:'#fff6cf',fog:false});
  spots.filter(p=>p.k%3===0).forEach((p,i)=>{const m=new T.Group,r=1.3+i%4*.55,col=['#ff8cc6','#5ef0bf','#ffd23f','#58b8ff','#ff8a5c'][i%5];m.position.set(p.x,1+(i*37%9)-3,p.z);g.add(m);lined(ball,toon(col),m,0,0,0,r,r,r,.06);if(i%2){const h=mesh(geo('halo',()=>new T.TorusGeometry(1.7,.16,8,40)),toon('#fff3b0'),m,0,0,0,r*.95,r*.95,r*.3);h.rotation.x=1.2}two(s=>mesh(small,flat('#24103c'),m,s*r*.3,r*.15,-r*.93,.1*r,.15*r,.05));move.push(t=>{m.position.y+=Math.sin(t*1.2+i)*.004;m.lookAt(c.pts[0][0],m.position.y,c.pts[0][2])})});
  spots.filter(p=>p.k%3===1).slice(0,26).forEach((p,i)=>{const m=lined(star,toon('#ffd23f',{emissive:'#7a4a00'}),g,p.x,2+(i*13%8),p.z,.7,.7,.7,.05);move.push(t=>m.rotation.y=t+i)})
 }
 // جمهور سلايمات يصفقون عند البداية.
 for(let i=0;i<14;i++){const s=i%2?-1:1,p=c.place(4+Math.floor(i/2)*2.6,s*(W+1.5)),m=new T.Group;m.position.set(p.x,p.y-.2,p.z);m.rotation.y=p.a+(s>0?PI/2:-PI/2);g.add(m);mesh(puck(.95,1.5),toon(theme.side),m,0,0,0);lined(ball,toon(['#ff9ecb','#ffd23f','#8fe3ff','#5ef0bf','#b79bff'][i%5]),m,0,.42,0,.5,.44,.46,.03);two(q=>mesh(small,flat('#24103c'),m,q*.17,.5,.42,.055,.08,.04));move.push(t=>{m.position.y=p.y-.2+Math.abs(Math.sin(t*5+i*1.3))*.45})}
 // أغراض الطريق.
 const starM=toon('#ffd23f',{emissive:'#8a5a00'}),pads=new T.MeshBasicMaterial({map:paint('chev',64,64,x=>{x.fillStyle='#ff3f9f';x.fillRect(0,0,64,64);x.strokeStyle='#fff';x.lineWidth=11;for(const y of [18,46]){x.beginPath();x.moveTo(12,y-12);x.lineTo(32,y+6);x.lineTo(52,y-12);x.stroke()}}),polygonOffset:true,polygonOffsetFactor:-4}),things=items.map(o=>{
  const p=c.place(o.s,o.x),m=new T.Group;m.position.set(p.x,p.y,p.z);m.rotation.set(p.up,p.a,0,'YXZ');g.add(m);
  if(o.k==='star'){const s=mesh(star,starM,m,0,.95,0,.55);mesh(star,kit.ink,s,0,0,0,1.16,1.16,1.5);move.push(t=>{s.rotation.y=t*3+o.s;s.position.y=.95+Math.sin(t*4+o.s)*.1})}
  else if(o.k==='pad'){const q=mesh(geo('pad',()=>new T.PlaneGeometry(2.8,3.2).rotateX(-PI/2).rotateY(PI)),pads,m,0,.05,0);mesh(slab(3.1,3.5,.06,.4,.02),toon('#24103c'),m,0,.035,0);q.renderOrder=1}
  else if(o.k==='ice'){const s=mesh(geo('icep',()=>new T.CircleGeometry(1,9).rotateX(-PI/2)),toon('#bff1ff',{polygonOffset:true,polygonOffsetFactor:-4}),m,0,.05,0,1.9,1,1.6);mesh(geo('icep'),toon('#24103c',{polygonOffset:true,polygonOffsetFactor:-3}),m,0,.04,0,2.02,1,1.72);s.rotation.y=o.s;for(const [x,z,w] of [[-.6,-.3,.9],[.3,.4,.7],[.7,-.5,.45]]){const l=mesh(slab(1,.12,.02,.05,.005),flat('#ffffff'),m,x,.07,z,w,1,1);l.rotation.y=.6}const f=mesh(cone,toon('#e8fbff'),m,1.5,.35,1,.24,.8,.24);f.rotation.z=.2;mesh(cone,toon('#e8fbff'),m,-1.5,.28,.9,.18,.6,.18)}
  else if(o.k==='bubble'){const s=new T.Group;m.add(s);s.position.y=1.25;const b=mesh(ball,toon('#c9f6ff',{transparent:true,opacity:.42,depthWrite:false}),s,0,0,0,1.3);b.renderOrder=3;const r=mesh(geo('bubR',()=>new T.TorusGeometry(1.3,.05,6,40)),flat('#ffffff'),s,0,0,0);mesh(ball,flat('#ffffff'),s,-.5,.6,-.85,.26,.17,.1);mesh(ball,flat('#ffb3dc'),s,.55,-.5,-.95,.18,.1,.08);const a=mesh(cone,flat('#ff5fae'),s,0,.1,0,.42,.75,.42);a.renderOrder=2;move.push(t=>{s.position.y=1.25+Math.sin(t*2.6+o.s)*.18;s.scale.setScalar(1+Math.sin(t*4+o.s)*.04);r.rotation.y=Math.sin(t+o.s)*.3})}
  else if(o.k==='roll'){const b=lined(ball,new T.MeshToonMaterial({gradientMap:steps,map:paint('gum'+Math.floor(o.s*10%3),128,64,x=>{const l=[['#ff5fae','#fff'],['#58b8ff','#fff'],['#ffd23f','#ff8a2a']][Math.floor(o.s*10%3)];for(let i=0;i<8;i++){x.fillStyle=l[i%2];x.fillRect(i*16,0,16,64)}})}),m,0,.95,0,.95,.95,.95,.05);b.rotation.order='ZYX';m.userData.roll=x=>{b.position.x=o.x-x;b.rotation.z=(x-o.x)/.95};kit.shadow(m,1.8).position.y=.05;m.userData.sh=m.children[m.children.length-1]}
  else if(o.k==='goo'){const s=mesh(ball,toon('#79e34a'),m,0,.02,0,1.25,.16,1.1);mesh(ball,toon('#79e34a'),m,.9,.02,.5,.55,.13,.5);mesh(ball,toon('#79e34a'),m,-.85,.02,-.6,.6,.13,.55);mesh(ball,kit.ink,m,0,0,0,1.36,.1,1.2);two(q=>{mesh(small,flat('#fff'),m,q*.32,.28,-.1,.2);mesh(small,flat('#24103c'),m,q*.32,.36,-.24,.1)});move.push(t=>s.scale.x=1.25+Math.sin(t*3+o.s)*.06)}
  else{const w=geo('ramp',()=>{const s=new T.Shape([[-1.7,0],[1.5,0],[1.5,.85]].map(p=>new T.Vector2(...p)));return new T.ExtrudeGeometry(s,{depth:3.4,bevelEnabled:false}).translate(0,0,-1.7).rotateY(-PI/2)});mesh(w,toon('#ff8a2a'),m,0,0,0);const f=mesh(geo('rampTop',()=>new T.PlaneGeometry(3,3).rotateX(-PI/2).rotateY(PI)),pads,m,0,.47,-.1);f.rotation.x=-.26}
  return m});
 return{g,things,tick(t,at,clock=0){for(const f of move)f(t,at);items.forEach((o,i)=>{const u=things[i].userData;if(u.roll){const x=rollX(o,clock);u.roll(x);u.sh.position.x=o.x-x}})}}
}
const BOTS=[['#8be35f',103],['#ff9ecb',514],['#8fe3ff',122]],GLOW=['#ffd23f','#5ef0bf','#ff9ecb','#8fe3ff'];
const TABS=[['c','🎨',PAINTS],['w','🛞',WHEELS],['t','👑',TOPS]],SHOW={w:['⚫','⭐','🌸','💠'],t:['🚫','🚩','🫙','🐰','🐠','👑','🚀','🏆']},NAMES={c:['أحمر','أزرق','أصفر','نعناعي','وردي','بنفسجي','برتقالي','أسود','أبيض','قوس قزح','ذهبي'],w:['عادية','نجوم','ورود','نيون'],t:['بدون','علم','سلايم','أذاني أرنب','سمكة','تاج','صواريخ','كاس الحلبات']};
// الكراج: السيارة تلف قدامه، يضغط الزينة فيشوفها عليها، وبعدها يشتريها بذهبه.
export function openGarage(host,ctx){
 const kit=makeKit(),box=document.createElement('div');box.className='v3Shop';box.innerHTML='<div class="v3Car"></div><div class="v3Buy"></div><div class="v3Tabs"></div><div class="v3Bits"></div>';host.append(box);
 const at=box.children,view=makeView(at[0],kit,{label:'سيارتك',fov:[34,34,34],high:w=>Math.max(150,Math.min(w*.62,innerHeight*(innerHeight<500?.44:.36)))});let tab='c',shown={...ctx.car},rig=null,hop=0;const wear={...ctx.car};
 if(view){kit.lined(kit.puck(2.5,.5),kit.toon('#b79bff'),view.scene,0,0,0,1,1,1,.02);kit.mesh(kit.puck(2.1,.2),kit.toon('#ffd23f'),view.scene,0,.04,0);kit.mesh(new T.CircleGeometry(60,40).rotateX(-PI/2),kit.toon('#ffa8d2'),view.scene,0,-.5,0);kit.many(kit.star,kit.toon('#ffc4e2'),Array.from({length:14},(_,i)=>[Math.sin(i*2.4)*(6+i*.9),-.42,-4-Math.abs(Math.cos(i*2.4))*(5+i*.8),.7]),view.scene)}
 const build=()=>{if(!view)return;const a=rig?.m.car.rotation.y||0;if(rig)view.scene.remove(rig.m.car);const m=makeCar(kit,view.scene,shown),b=new T.Group;m.seat.add(b);const f=kit.kid(ctx.look,b);f.legs.forEach(l=>l.visible=false);rig={m,f};m.car.rotation.y=a;m.car.position.y=.05;hop=.35};
 const bits=()=>{
  const list=TABS.find(q=>q[0]===tab)[2],[id,price]=[list[shown[tab]][0],list[shown[tab]][1]],own=ctx.has(tab,shown[tab]);
  at[1].innerHTML=own?'':price<0?`<p class="v3Gold" aria-label="خذ المركز الأول بكل الحلبات">🥇 <b>${ar(ctx.golds?.()||0)}/${CIRCUITS.length}</b></p>`:`<button class="big" data-car-buy ${ctx.coins()<price?'disabled':''} aria-label="اشتر ${NAMES[tab][shown[tab]]} بـ${price} ذهب">🛒 <sg-coin></sg-coin> ${ar(price)}</button>`;
  at[2].innerHTML=TABS.map(([k,i],n)=>`<button data-car-tab="${k}" aria-pressed="${k===tab}" aria-label="${['لون السيارة','الكفرات','فوق السيارة'][n]}">${i}</button>`).join('');
  at[3].innerHTML=list.map(([v,p],i)=>`<button data-car-bit="${i}" class="${i===shown[tab]?'at':''}${i===wear[tab]?' on':''}" aria-label="${NAMES[tab][i]}${ctx.has(tab,i)?'':p<0?'، هدية الأول بكل الحلبات':'، '+p+' ذهب'}">${tab==='c'?`<i style="--c:${v==='rainbow'?'linear-gradient(90deg,'+RAIN.join()+')':v==='gold'?'linear-gradient(135deg,#fff0a0,#ffb400 60%,#c98200)':v}"></i>`:`<i class="em">${SHOW[tab][i]}</i>`}${ctx.has(tab,i)?i===wear[tab]?'<u>✓</u>':'':p<0?'<small>🥇×6</small>':`<small><sg-coin></sg-coin>${ar(p)}</small>`}</button>`).join('')
 };
 box.onclick=e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.dataset.carTab){tab=b.dataset.carTab;shown={...wear};ctx.sound('tick')}
  else if(b.dataset.carBit){shown={...wear,[tab]:+b.dataset.carBit};if(ctx.has(tab,shown[tab])){wear[tab]=shown[tab];ctx.wear({...wear})}ctx.sound('tick')}
  else if('carBuy' in b.dataset){if(!ctx.buy(tab,shown[tab]))return;wear[tab]=shown[tab];ctx.wear({...wear});ctx.sound('win');view?.burst(0,1.5,0,40,RAIN,{up:5,spread:4,life:1.1})}
  build();bits()
 };
 if(view){view.draw=(dt,t)=>{hop=Math.max(0,hop-dt);rig.m.car.rotation.y+=dt*.8;rig.m.car.scale.y=1+Math.sin(hop*18)*hop*.35;rig.m.run(dt,{v:3,roll:0,y:0,boost:0,i:0},t);rig.f.tick(t,0);view.cam.position.set(0,3.4,8.6);view.cam.lookAt(0,1.05,0)};build();view.go()}
 bits();return{view,stop(){view?.stop();box.remove()}}
}
export function openRace(host,ctx){
 const P=ctx.party,V=P?null:ctx.versus,rand=P?P.rand(0):ctx.rand||Math.random,n=P?Math.floor(P.rand(1)()*CIRCUITS.length):(V?V.stage:ctx.track.next)%CIRCUITS.length,kit=makeKit();
 const race=new Race(n,rand,{bots:P||V?0:3,wait:P?0:3.4,skill:.91+Math.min(12,ctx.track.wins)*.0085}),me=race.me;if(P)me.x=me.tx=[-1.7,1.7,-1.7,1.7][P.slot];if(P)me.s=P.slot>1?0:1.7;
 const view=makeView(host,kit,{label:'حلبة السباق',sky:CIRCUITS[n].sky,state:()=>race});if(!view)return{stop(){}};
 const {scene,cam,hud}=view,track=buildTrack(kit,scene,n,race.items),c=race.c,cars=[];
 const rig=(k,look,g,kid)=>{const m=makeCar(kit,scene,g),q={k,m,shade:kit.shadow(scene,3.1)};if(kid){const b=new T.Group;m.seat.add(b);b.scale.setScalar(1.02);const f=kit.kid(look,b);f.legs.forEach(l=>l.visible=false);f.arms.forEach((a,i)=>a.rotation.x=-1.15);q.tick=(t,dt)=>{f.tick(t,k.v/PACED);f.head.rotation.z=k.roll*.35;f.head.rotation.y=-k.roll*.5};q.happy=()=>f.arms.forEach(a=>a.rotation.x=-2.8)}else{const f=slimeDriver(kit,m.seat,look);q.tick=t=>f(t)}cars.push(q);return q},PACED=24;
 const mine=rig(me,ctx.look,ctx.track.car,true);race.bots.forEach((b,i)=>rig(b,BOTS[i][0],openCar(BOTS[i][1]),false));
 // شبح صاحبي: سيارته تشف وتمشي مثل ما مشت بالضبط. وأنا يتسجل دربي عشان أقدر أتحداه.
 const laps=P?null:new Laps(),path=V&&openLaps(V.path),spook=path&&{i:9,s:0,x:1.7,v:0,y:0,roll:0,boost:0,fin:0};if(spook){const q=rig(spook,V.look,openCar(V.car||0),true);haunt(q.m.car);q.shade.visible=false;const t=V.tag&&V.tag(kit,T);if(t){t.position.y=3.3;q.m.car.add(t)}race.others=[spook]}
 const chase=dt=>{const g=between(path,race.t),was=spook.s,old=spook.x;if(race.t<0||!g)return;if(race.t>=secs(V.score)){spook.fin||=secs(V.score);spook.s+=spook.v*dt;spook.v*=Math.exp(-dt*.5);return}[spook.s,spook.x,spook.y]=g;spook.x+=3.4*Math.exp(-race.t*.8);spook.v=(spook.s-was)/Math.max(.004,dt);spook.roll+=((spook.x-old)/Math.max(.004,dt)*.05-spook.roll)*Math.min(1,dt*7)};
 // سهم على راسي عشان أعرف سيارتي، ودايرة بلون كل ربعي.
 const arrow=kit.mesh(kit.cone,kit.flat('#ffe26a'),mine.m.car,0,3.1,0,.28,.5,.28);arrow.rotation.x=PI;
 hud.innerHTML=`<div class="v3Top"><b class="v3Lap" dir="ltr"></b><span class="v3Turbo">${'<i>★</i>'.repeat(8)}</span><b class="v3Place"></b></div><div class="v3Say" aria-live="polite"></div><div class="v3Wheel"><u>◀</u><i>${WHEEL}</i><u>▶</u></div>`;
 const $=q=>hud.querySelector(q),lap=$('.v3Lap'),spot=$('.v3Place'),turbo=[...hud.querySelectorAll('.v3Turbo i')],say=$('.v3Say'),wheel=$('.v3Wheel i');let sayT=0,shown='',shake=0,touched=false,idle=0,told=0,ended=false,camX=0,sent=0,hop=0;
 const tell=(h,s=1)=>{say.innerHTML=h;say.classList.remove('on');void say.offsetWidth;say.classList.add('on');sayT=s};
 // إصبع واحد: وين ما يحط إصبعه تروح السيارة.
 const steer=e=>{const r=view.cv.getBoundingClientRect(),f=clamp((e.clientX-r.left)/r.width,0,1);race.steer((f-.5)*2*(ROAD+1)*1.3);wheel.style.setProperty('--x',(f-.5)*100+'%');touched=true};let finger=null;
 const box=view.box,down=e=>{if(finger!==null)return;finger=e.pointerId;try{box.setPointerCapture(finger)}catch{}e.preventDefault();steer(e)},mv=e=>{if(e.pointerId===finger)steer(e)},up=e=>{if(e.pointerId===finger)finger=null};box.addEventListener('pointerdown',down);box.addEventListener('pointermove',mv);box.addEventListener('pointerup',up);box.addEventListener('pointercancel',up);
 const keys={},key=e=>{if(['ArrowLeft','ArrowRight'].includes(e.key)){keys[e.key]=e.type==='keydown';e.preventDefault()}};addEventListener('keydown',key);addEventListener('keyup',key);
 const pals=new Map,peers=()=>{
  const seen=new Set;for(const p of P.peers()){
   seen.add(p.slot);let o=pals.get(p.slot);const g=p.mv?p.mv.d[4]:0;
   if(!o||o.g!==g&&p.mv){if(o){scene.remove(o.q.m.car,o.q.shade);cars.splice(cars.indexOf(o.q),1)}const k=o?.k||{i:p.slot+1,s:p.slot>1?0:1.7,x:[-1.7,1.7,-1.7,1.7][p.slot],v:0,y:0,roll:0,boost:0,fin:0};o={g,k,q:rig(k,p.look,openCar(g),true)};const r=kit.mesh(kit.geo('palRing',()=>new T.RingGeometry(1.75,2.05,32).rotateX(-PI/2)),kit.flat(GLOW[p.slot],{transparent:true,opacity:.8,depthWrite:false,side:T.DoubleSide}),o.q.m.car,0,.06,0);r.renderOrder=1;pals.set(p.slot,o)}
   o.k.fin=p.n>=FIN?P.len-(p.n-FIN)/20:0;if(p.mv){const [s,x,v,y,,b]=p.mv.d,age=Math.min(1.2,(performance.now()-p.mv.at)/1000);o.to={s:s/10+v/10*age,x:x/100,v:v/10,y:y/100};o.k.boost=b&1}
  }
  for(const [s,o] of pals)if(!seen.has(s)){scene.remove(o.q.m.car,o.q.shade);cars.splice(cars.indexOf(o.q),1);pals.delete(s)}
  race.others=[...pals.values()].map(o=>o.k)
 };
 const heard=(k,q,x)=>{
  if(k==='count'){tell(['🟢','🟡','🔴'][q-1]||'',.9);ctx.tone(440)}else if(k==='go'){tell('يلا! 🏁',1);ctx.tone(880)}
  else if(q===me||k==='finish'){
   const at=c.place(me.s,me.x,me.y);
   if(k==='star'){ctx.tone(620+me.stars*50);view.burst(at.x,at.y+1,at.z,6,['#ffd23f','#fff'])}
   else if(k==='turbo'){ctx.sound('win');tell('🚀',.8);view.burst(at.x,at.y+1,at.z,16,['#ffd23f','#ff8a2a','#fff'],{up:4})}
   else if(k==='pad'){ctx.sound('bell');shake=.1}else if(k==='ramp')ctx.tone(760);else if(k==='land'){shake=.18;view.burst(at.x,at.y+.2,at.z,8,['#fff7ea'],{up:1.2})}
   else if(k==='goo'){ctx.sound('squish');shake=.35;view.burst(at.x,at.y+.4,at.z,16,['#79e34a','#c8ff9a'],{up:4});tell('🟢💦',.7)}
   else if(k==='ice'){ctx.tone(980);shake=.12;view.burst(at.x,at.y+.3,at.z,12,['#e8fbff','#8fe3ff','#fff'],{up:2.5});tell('❄️💫',.7)}
   else if(k==='bubble'){ctx.sound('plop');view.burst(at.x,at.y+1.4,at.z,18,['#c9f6ff','#fff','#ffb3dc'],{up:3,spread:4,g:2});tell('🫧',.7)}
   else if(k==='roll'){ctx.sound('boing');shake=.3;view.burst(at.x,at.y+1,at.z,14,['#ff5fae','#fff','#ffd23f'],{up:4});tell('🍬💥',.7)}
   else if(k==='bump'){ctx.tone(180);shake=.15}
   else if(k==='lap'){ctx.sound('bell');tell(Math.floor(me.s/c.L)+1===race.laps?'آخر لفة! 🏁':'🔁 '+ar(Math.floor(me.s/c.L)+1),1.3);if(Math.floor(me.s/c.L)+1===race.laps)ctx.say?.('tk-last')}
   else if(k==='finish'){ctx.sound(q<3?'win':'bell');tell(['🥇','🥈','🥉','🏁'][q-1]||'🏁',3);mine.happy?.();me.told=0;for(let i=0;i<3;i++)view.burst(at.x,at.y+2,at.z,20,RAIN,{up:7,spread:5,life:1.2})}
  }
 };
 view.step=real=>{
  if(P){peers();if(P.time()<0)return paint()}
  if(keys.ArrowLeft!==keys.ArrowRight){race.steer(clamp(me.tx+(keys.ArrowRight?1:-1)*real*13,-ROAD-1,ROAD+1));touched=true}
  for(let left=real;left>1e-4;left-=1/60){race.step(Math.min(left,1/60),heard);if(laps&&race.t>=0&&!me.fin)laps.put(race.t,me.s,me.x,me.y)}
  if(spook)chase(real);
  if(P){for(const o of pals.values())if(o.to){const k=1-Math.exp(-real*7),was=o.k.x;o.k.s+=o.k.v*real;if(Math.abs(o.to.s-o.k.s)>14)o.k.s=o.to.s;o.k.s+=(o.to.s-o.k.s)*k;o.k.x+=(o.to.x-o.k.x)*k;o.k.y+=(o.to.y-o.k.y)*k;o.k.v+=(o.to.v-o.k.v)*k;o.k.roll+=((o.k.x-was)/Math.max(.01,real)*.05-o.k.roll)*k}
   if(race.me.fin&&!me.finAt)me.finAt=P.time();P.score(race.score(P.len-me.finAt));if(me.fin&&!me.told){me.told=1;P.done()}if((sent+=real)>.16){sent=0;P.move([Math.round(me.s*10),Math.round(me.x*100),Math.round(me.v*10),Math.round(me.y*100),packCar(ctx.track.car),me.boost>0?1:0])}}
  else if(race.over&&!ended){ended=true;ctx.done({score:ctx.points(race.place,me.all),place:race.place,picked:me.all,tape:{stage:n,seed:ctx.seed||0,score:fast(me.fin),path:laps.s}})}
  if(!touched&&!P&&race.t>1.5&&(idle+=real)>5&&!told){told=1;ctx.say?.('g-track')}
  paint()
 };
 function paint(){
  const L=clamp(Math.floor(me.s/c.L)+1,1,race.laps),r=race.rank(),all=1+race.bots.length+race.others.length,s=L+'|'+r+'|'+all+'|'+me.stars;if(s!==shown){shown=s;lap.textContent='🏁 '+L+'/'+race.laps;spot.innerHTML=`${['🥇','🥈','🥉','4'][r-1]||r}<small>/${ar(all)}</small>`;turbo.forEach((e,i)=>e.classList.toggle('on',i<me.stars))}
  hud.classList.toggle('teach',!touched&&race.t>-3)
 }
 view.draw=(dt,t)=>{
  track.tick(t,cam.position,race.t);if((sayT-=dt)<=0)say.classList.remove('on');shake=Math.max(0,shake-dt);
  const lapN=Math.floor(me.s/c.L);race.items.forEach((o,i)=>{if(o.k==='star')track.things[i].visible=!me.took.has(((o.s<me.s%c.L-6?1:0)+lapN)*1000+i)});
  for(const q of cars){const k=q.k,p=c.place(k.s,k.x,k.y);q.m.car.position.set(p.x,p.y,p.z);q.m.car.rotation.set(p.up*(k.y>0?.3:1),p.a-k.roll*.55+(k.slow>0?Math.sin(t*22)*.22:0)+(k.slip>0?Math.sin(k.slip*TAU)*.55:0),0,'YXZ');q.m.run(dt,k,t);q.tick(t,dt);const f=c.place(k.s,k.x,.04);q.shade.position.set(f.x,f.y,f.z);if(k.boost>0&&Math.random()<.5){const e=c.place(k.s-1.8,k.x,.5+k.y);view.burst(e.x,e.y,e.z,1,['#ffb02e','#ff6a2b','#fff0a0'],{up:1,spread:1,life:.35,size:.2})}else if(k.off&&k.v>6&&k.y<=0&&Math.random()<.4){const e=c.place(k.s-1.4,k.x,.2);view.burst(e.x,e.y,e.z,1,['#fff7ea'],{up:1.6,spread:1,life:.4,size:.16})}}
  arrow.position.y=3+Math.sin(t*5)*.15;arrow.visible=!race.place;
  const tall=view.wide<.8,back=tall?9.4:view.wide<1.2?8.2:7,up=tall?5.2:3.7;camX+=(me.x*.72-camX)*(1-Math.exp(-dt*6));view.zoom+=((me.boost>0?9:0)-view.zoom)*(1-Math.exp(-dt*5));
  const w=race.t<0&&!P?clamp(-race.t/3,0,1):0,a=c.place(me.s-back-w*5,camX+w*5,up+w*2.4),b=c.place(me.s+(tall?7:8),camX*.55,.9);
  if(race.place){const g=c.place(me.s,me.x,1.2),A=t*.9;cam.position.lerp(new T.Vector3(g.x+Math.cos(A)*6,g.y+2.6,g.z+Math.sin(A)*6),1-Math.exp(-dt*3));cam.lookAt(g.x,g.y,g.z)}
  else{cam.position.set(a.x,a.y+(shake&&!ctx.reduce?Math.sin(t*60)*shake*.5:0),a.z);cam.lookAt(b.x,b.y,b.z)}
 };
 view.go();
 return{race,view,stop(){removeEventListener('keydown',key);removeEventListener('keyup',key);view.stop()}}
}
