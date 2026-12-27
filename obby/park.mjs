// ملاهي السلايم: الطفل يبني السكة قطعة قطعة، ويركب القطار من داخل. القواعد بـplay/coaster.mjs.
import {T,makeKit,makeView} from './kit.mjs';
import {KINDS,SLOTS,SIZE,BASE,PARKS,GAP,NEED,HANDS,BUILD,READY,TRAINS,ground,track,ride,wishes,happy,starsOf,openKinds,points10,mineAt,pack,read,together} from '../play/coaster.mjs';
import {ART,NAME,TINT,TRAIN,GUEST,guest} from '../play/coasterart.mjs';
import {span} from '../plaza/games.mjs';
const PI=Math.PI,TAU=PI*2,clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),two=f=>[-1,1].map(f),soft=t=>{t=clamp(t,0,1);return t*t*(3-2*t)},RAIN=['#ff5d73','#ff9f45','#ffe14d','#5fe08a','#58b8ff','#a678ff'],GAUGE=2.9;
export{GAUGE};
const LAND={candy:{top:'#8fe08a',side:'#ff9ecb',path:'#ffe3f1',dots:['#ff7fbe','#ffffff','#ffe14d']},desert:{top:'#f3c57c',side:'#b56c3d',path:'#ffe6b0',dots:['#d99a4e','#8fbf5a','#ffffff']},space:{top:'#5a3bb0',side:'#2b1a5c',path:'#8f6bff',dots:['#8fe3ff','#ff7fc4','#ffe14d']}};
const side=q=>[q.d[1]*q.u[2]-q.d[2]*q.u[1],q.d[2]*q.u[0]-q.d[0]*q.u[2],q.d[0]*q.u[1]-q.d[1]*q.u[0]];
// سكة: أنابيب تمشي مع النقاط. tubes: [جنب، فوق، سماكة].
function sweep(list,tubes,cut,M=7){
 const pos=[],nor=[],idx=[];
 for(const [ox,oy,rad] of tubes){const b=pos.length/3;list.forEach(q=>{const r=side(q);for(let m=0;m<M;m++){const a=m/M*TAU,c=Math.cos(a),s=Math.sin(a);for(let k=0;k<3;k++){pos.push(q.p[k]+r[k]*(ox+c*rad)+q.u[k]*(oy+s*rad));nor.push(r[k]*c+q.u[k]*s)}}});
  for(let i=0;i<list.length-1;i++){if(cut&&list[i].t>cut[0]&&list[i].t<cut[1])continue;for(let m=0;m<M;m++){const n=(m+1)%M,p=b+i*M;idx.push(p+m,p+M+m,p+n,p+n,p+M+m,p+M+n)}}}
 const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(nor,3));g.setIndex(idx);return g
}
// شكل يلف فوق السكة: سقف النفق.
function arch(list,R){
 const pos=[],idx=[],M=14;list.forEach(q=>{const r=side(q);for(let m=0;m<=M;m++){const a=-.5+m/M*(PI+1),c=Math.cos(a)*R,s=Math.sin(a)*R+1.3;for(let k=0;k<3;k++)pos.push(q.p[k]+r[k]*c+q.u[k]*s)}});
 for(let i=0;i<list.length-1;i++)for(let m=0;m<M;m++){const p=i*(M+1)+m;idx.push(p,p+1,p+M+1,p+1,p+M+2,p+M+1)}
 const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();return g
}
const V=()=>new T.Vector3,X=V(),Y=V(),Z=V(),M4=new T.Matrix4;
export const turnTo=(o,q)=>{const r=side(q);o.quaternion.setFromRotationMatrix(M4.makeBasis(X.set(-r[0],-r[1],-r[2]),Y.set(...q.u),Z.set(...q.d)));return o};
// قطعة وحدة: سكتها وعواميدها وزينتها.
export function buildPiece(kit,to,n,slot,k,list,M=7){
 const {mesh,lined,toon,flat,ball,small,cone,tube,pill,geo,slab,puck}=kit,g=new T.Group,col=TINT[k],ticks=[],cut=k==='g'?GAP:null,near=t=>list.reduce((a,q)=>Math.abs(q.t-t)<Math.abs(a.t-t)?q:a),put=(t,h=0,s=0)=>{const q=near(t),r=side(q),o=new T.Group;o.position.set(...q.p.map((v,i)=>v+q.u[i]*h+r[i]*s));turnTo(o,q);g.add(o);return o},stand=(t,out=0,y=0)=>{const q=near(t),b=ground(n)((slot+t)*SIZE),l=Math.hypot(b.x,b.z),o=new T.Group;o.position.set(q.p[0]+b.x/l*out,y,q.p[2]+b.z/l*out);o.rotation.y=Math.atan2(b.x,b.z);g.add(o);return o};
 to.add(g);const rails=[[-.62,0,.12],[.62,0,.12],[0,-.46,.2]];
 mesh(sweep(list,rails,cut,M),toon(col),g);mesh(sweep(list,rails.map(([x,y,r])=>[x,y,r+.055]),cut,M),kit.ink,g);
 // خشبات وعواميد.
 const inst=(shape,mat,l)=>{const o=new T.InstancedMesh(shape,mat,Math.max(1,l.length));l.forEach((m,i)=>o.setMatrixAt(i,m));o.count=l.length;g.add(o);return o},tie=geo('tie',()=>new T.BoxGeometry(1.7,.13,.36)),ties=[],posts=[];
 list.forEach((q,i)=>{if(i%3===1&&!(cut&&q.t>cut[0]-.01&&q.t<cut[1]+.01)){const o=new T.Object3D;o.position.set(...q.p.map((v,j)=>v-q.u[j]*.16));turnTo(o,q);o.updateMatrix();ties.push(o.matrix.clone())}if(i%15===7&&q.u[1]>.55&&q.p[1]>1.4&&!(cut&&q.t>cut[0]-.03&&q.t<cut[1]+.03)){const h=q.p[1]-.5;posts.push(new T.Matrix4().compose(V().set(q.p[0],h/2,q.p[2]),new T.Quaternion,V().set(.17,h,.17)))}});
 if(k==='j')RAIN.forEach((c,i)=>{const m=ties.filter((_,j)=>j%6===i);inst(tie,toon(c),m)});else inst(tie,toon(k==='.'?'#8d6bd1':'#fff4e4'),ties);inst(tube,toon('#6a4bb5'),posts);
 if(k==='a'){const f=put(.5,.3,1.5);mesh(tube,toon('#fff6fb'),f,0,1.4,0,.08,2.8,.08);const l=lined(slab(1.5,.12,.9,.05,.03),toon('#ffe14d'),f,-.8,2.6,0,1,1,1,.05);ticks.push(t=>{l.rotation.y=Math.sin(t*4)*.3});inst(geo('chev',()=>new T.ConeGeometry(.34,.5,3).rotateX(PI/2)),flat('#ffe14d'),list.filter((q,i)=>i%4===0&&q.t<.44&&q.t>.05).map(q=>{const o=new T.Object3D;o.position.set(...q.p.map((v,j)=>v+q.u[j]*.02));turnTo(o,q);o.updateMatrix();return o.matrix.clone()}))}
 if(k==='b'){const b=ground(n)((slot+.5)*SIZE),s=lined(kit.star,toon('#ffe14d'),g,b.x,BASE+7,b.z,2,2,2,.08);ticks.push(t=>{s.rotation.y=t*1.6})}
 if(k==='c')for(const [i,t] of [.28,.5,.72].entries()){const b=ground(n)((slot+t)*SIZE),o=new T.Group;o.position.set(b.x,BASE+2.7,b.z);o.rotation.y=Math.atan2(b.dx,b.dz);g.add(o);lined(geo('hoop',()=>new T.TorusGeometry(5,.34,8,36)),toon(['#ffe14d','#8fe3ff','#ffe14d'][i]),o,0,0,0,1,1,1,.02);ticks.push(t=>{o.rotation.z=t*.8*(i%2?-1:1)})}
 if(k==='d'){const o=stand(.5,6);o.scale.setScalar(2.2);const f=kit.slime(o,'#5fe08a','leaf');ticks.push(t=>f.tick(t,0,{happy:true}))}
 if(k==='e'){const l=list.filter(q=>q.t>.1&&q.t<.9),shell=mesh(arch(l,3.3),new T.MeshToonMaterial({color:col,gradientMap:kit.steps,side:T.DoubleSide}),g);shell.name='tunnel';
  for(const t of [.1,.9]){const o=put(t,1.3);lined(geo('mouth',()=>new T.TorusGeometry(3.4,.5,10,30)),toon('#ff7fbe'),o,0,0,0,1,1,1,.03);const f=t<.5?-1:1;two(s=>{const e=lined(ball,flat('#ffffff'),o,s*1.25,3.8,0,.95,1.05,.9,.07);mesh(small,flat('#24103c'),e,0,-.1,f*.82,.5,.56,.3)});for(const s of [-1,-.33,.33,1])mesh(cone,flat('#ffffff'),o,s*1.7,2.95-Math.abs(s)*.75,f*.1,.32,.6,.2).rotation.z=PI}
  kit.many(small,flat('#fff3a8'),l.flatMap((q,i)=>i%4?[]:two(s=>{const r=side(q),a=PI/2+s*(.5+(i%8)*.09);return[0,1,2].map(j=>q.p[j]+r[j]*Math.cos(a)*3.1+q.u[j]*(Math.sin(a)*3.1+1.3)).concat(.13)})),g)}
 if(k==='f'){const b=ground(n)((slot+.75)*SIZE),o=new T.Group;o.position.set(b.x,0,b.z);o.rotation.y=Math.atan2(b.dx,b.dz);g.add(o);lined(puck(1,.4,.1),toon('#fff6fb'),o,0,.3,0,5,1,8.4,.06);const w=mesh(geo('water',()=>new T.CircleGeometry(1,32).rotateX(-PI/2)),toon('#4cc3ff'),o,0,.36,0,4.6,1,8),r=[0,1].map(()=>mesh(geo('ripple',()=>new T.RingGeometry(.9,1,32).rotateX(-PI/2)),flat('#ffffff',{transparent:true,opacity:.6}),o,0,.4,0));ticks.push(t=>r.forEach((x,i)=>{const z=(t*.4+i*.5)%1;x.scale.set(1+z*3.4,1,1+z*6.6);x.visible=z<.96}));for(const s of [-1,1]){const d=lined(ball,toon('#ffe14d'),o,s*3.4,.8,3,.7,.55,.9,.04);lined(ball,toon('#ffe14d'),d,0,1.1,.5,.6,.7,.5,.05);mesh(cone,toon('#ff8a3c'),d,0,1,1.2,.25,.6,.2).rotation.x=PI/2;ticks.push(t=>{d.position.y=.8+Math.sin(t*2+s)*.12})}}
 if(k==='g'){const o=put(.5,1.2),r=lined(geo('fire',()=>new T.TorusGeometry(3.3,.34,10,34)),toon('#ff5d3a'),o,0,0,0,1,1,1,.03),fl=Array.from({length:14},(_,i)=>{const a=i/14*TAU,c=mesh(cone,flat(i%2?'#ffb52e':'#ff5d3a'),o,Math.cos(a)*3.8,Math.sin(a)*3.8,0,.42,1.3,.42);c.rotation.z=a-PI/2;return c});ticks.push(t=>fl.forEach((c,i)=>c.scale.y=1.1+Math.sin(t*13+i*2)*.4));for(const t of [GAP[0]-.01,GAP[1]+.01])two(s=>lined(small,toon('#ffe14d'),put(t,0,s*.62),0,0,0,.26))}
 if(k==='h'){inst(geo('arrow',()=>{const s=new T.Shape([[-.5,-.35],[0,.15],[.5,-.35],[.5,.05],[0,.55],[-.5,.05]].map(p=>new T.Vector2(...p)));return new T.ShapeGeometry(s).rotateX(-PI/2).rotateY(PI)}),flat('#ffe14d',{side:T.DoubleSide}),list.filter((q,i)=>i%5===2&&q.t>.06&&q.t<.94).map(q=>{const o=new T.Object3D;o.position.set(...q.p.map((v,j)=>v+q.u[j]*.1));turnTo(o,q);o.updateMatrix();return o.matrix.clone()}));
  two(s=>{const o=put(.5,1.1,s*3.4),b=new T.Group;o.add(b);b.rotation.x=PI/2;lined(tube,toon('#ff4fa3'),b,0,0,0,.75,3.4,.75,.05);lined(cone,toon('#fff6fb'),b,0,2.4,0,.75,1.4,.75,.05);two(z=>lined(slab(.16,.9,1.1,.05,.03),toon('#a678ff'),b,z*.9,-1,0,1,1,1,.05));const f=mesh(cone,flat('#ffb52e'),b,0,-2.4,0,.55,1.6,.55);f.rotation.z=PI;ticks.push(t=>{f.scale.y=1.5+Math.sin(t*22+s)*.5;b.position.y=Math.sin(t*2+s)*.15})})}
 if(k==='i'){const o=stand(.5,9.5);o.rotation.y+=PI;o.scale.setScalar(8);const f=kit.slime(o,'#8fd14a','leaf'),arm=new T.Group;o.add(arm);arm.position.set(0,.62,.3);const a=lined(pill,toon('#8fd14a'),arm,0,.45,.05,.13,.34,.13,.012),h=lined(ball,toon('#8fd14a'),arm,0,.95,.05,.22,.2,.2,.014);let slap=0;ticks.push((t,dt,at)=>{const near=at&&Math.hypot(at[0]-o.position.x,at[2]-o.position.z)<24;slap+=((near?1:0)-slap)*Math.min(1,dt*(near?5:2));f.tick(t,0,{happy:false});f.g.rotation.x=slap*.22;arm.rotation.x=-.5+slap*(1.35+Math.sin(t*10)*.12);arm.rotation.z=(1-slap)*.9})}
 if(k==='j'){RAIN.forEach((c,i)=>mesh(sweep(list,[[(i-2.5)*.56,-.95,.32]],null,M),toon(c),g));for(const t of [.07,.93])for(let i=0;i<6;i++){const o=stand(t,(i-2.5)*1.3,1.2+(i%3)*.6);mesh(ball,toon('#ffffff'),o,0,0,(i%2-.5)*1.6,1.5,1.2,1.4)}}
 return{g,k,drop:0,tick(t,dt,at){for(const f of ticks)f(t,dt,at)}}
}
// الأرض: جزيرة، ودولاب هوا بالنص، ودوارة، وبالونات، وزينة كل مكان.
function buildLand(kit,to,n){
 const {mesh,lined,toon,flat,ball,small,cone,tube,geo,slab,puck,many,paint}=kit,p=PARKS[n],L=LAND[p.id],moving=[],at=ground(n),far=(s,o)=>{const b=at(s),l=Math.hypot(b.x,b.z);return[b.x+b.x/l*o,b.z+b.z/l*o]};
 mesh(new T.CylinderGeometry(96,96,.2,64),new T.MeshToonMaterial({gradientMap:kit.steps,map:paint('land'+n,1024,1024,(c,w)=>{c.fillStyle=L.top;c.fillRect(0,0,w,w);c.strokeStyle=L.path;c.lineJoin='round';c.lineWidth=74;c.beginPath();for(let i=0;i<=120;i++){const b=at(i/120*(SLOTS+1)*SIZE);c.lineTo(w/2+b.x/96*w/2,w/2+b.z/96*w/2)}c.stroke();c.fillStyle=L.path;c.beginPath();c.arc(w/2,w/2,w*.17,0,TAU);c.fill();for(let i=0;i<260;i++){c.fillStyle=L.dots[i%3];c.beginPath();c.arc((i*397)%w,(i*619)%w,2.5+i%3,0,TAU);c.fill()}})}),to,0,-.1,0);
 mesh(new T.CylinderGeometry(96,70,22,64,1,true),toon(L.side),to,0,-11.1,0);
 // دولاب الهوا.
 const w=new T.Group;to.add(w);w.position.set(0,17,0);w.rotation.y=.5;const hub=new T.Group;w.add(hub);for(const z of [-1.3,1.3]){const r=mesh(geo('big',()=>new T.TorusGeometry(13,.34,8,48)),toon(z<0?'#ff7fbe':'#ffe14d'),hub,0,0,z);for(let i=0;i<8;i++){const b=mesh(tube,toon('#fff6fb'),hub,0,0,z,.14,26,.14);b.rotation.z=i/8*PI;if(i>3)b.visible=false}}
 lined(ball,toon('#ffb52e'),hub,0,0,0,1.7,1.7,2.1,.08);const O=new T.Object3D,C=new T.Color,flock=(list,parent)=>list.map(([shape,x,y,z,sx,sy,sz,cols,line=0,n=10])=>{const make=(m,e)=>{const q=new T.InstancedMesh(shape,m,n);q.frustumCulled=false;parent.add(q);q.userData.fit=[x,y,z,sx+e,sy+e,sz+e];return q},q=make(toon('#ffffff'),0);for(let i=0;i<n;i++)q.setColorAt(i,C.set(cols[i%cols.length]));return line?[q,make(kit.ink,line)]:[q]}).flat(),fly=(set,i,x,y,z,ry=0)=>{for(const q of set){const [a,b,c,d,e,f]=q.userData.fit;O.position.set(x+a,y+b,z+c);O.scale.set(d,e,f);O.rotation.set(0,ry,0);O.updateMatrix();q.setMatrixAt(i,O.matrix);q.instanceMatrix.needsUpdate=true}};
 const cabs=flock([[slab(2.5,2.3,1.5,.5,.2),0,-1.5,0,1,1,1,RAIN,.05],[ball,0,-1,0,.75,.7,.7,GUEST.map(q=>q[0]),.05],[small,-.25,-.9,.66,.09,.14,.06,['#24103c']],[small,.25,-.9,.66,.09,.14,.06,['#24103c']],[cone,0,.9,0,1.7,.9,1.7,[...RAIN].reverse(),.06]],w);
 two(s=>{const a=lined(tube,toon('#8d5bd6'),w,s*4.4,-8.6,-2.2,.42,18.6,.42,.06);a.rotation.z=s*.49;const b=lined(tube,toon('#8d5bd6'),w,s*4.4,-8.6,2.2,.42,18.6,.42,.06);b.rotation.z=s*.49});
 moving.push(t=>{hub.rotation.z=t*.16;for(let i=0;i<10;i++){const a=i/10*TAU+t*.16;fly(cabs,i,Math.cos(a)*13,Math.sin(a)*13,0)}});
 // دوارة، وخيمة، وبالونات.
 const r=new T.Group;to.add(r);r.position.set(-22,0,20);lined(puck(6,.8,.2),toon('#ff7fbe'),r,0,.8,0,1,1,1,.05);const roof=lined(cone,new T.MeshToonMaterial({map:kit.swirl,gradientMap:kit.steps}),r,0,7.6,0,6.8,3.4,6.8,.12);lined(tube,toon('#ffe14d'),r,0,3.6,0,.8,5.6,.8,.05);const riders=Array.from({length:4},(_,i)=>{const g=new T.Group;r.add(g);mesh(tube,toon('#fff6fb'),g,0,3.4,0,.09,5.4,.09);const b=new T.Group;g.add(b);b.scale.setScalar(1.7);lined(ball,toon(GUEST[i+3][0]),b,0,.55,0,.55,.5,.5,.035);two(s=>mesh(small,flat('#24103c'),b,s*.18,.64,.46,.07,.11,.05));return{g,b}});
 moving.push(t=>{roof.rotation.y=t*.5;riders.forEach((q,i)=>{const a=i/4*TAU+t*.5;q.g.position.set(Math.cos(a)*4.4,0,Math.sin(a)*4.4);q.g.rotation.y=-a;q.b.position.y=1.5+Math.sin(t*2+i*2)*.6;})});
 const air=flock([[ball,0,0,0,4,4.6,4,RAIN,.12,5],[slab(1.9,1.9,1.4,.3,.15),0,-6.2,0,1,1,1,['#b56c3d'],0,5],[tube,0,-5,0,.7,1.8,.7,['#ffe8c8'],0,5]],to);moving.push(t=>{for(let i=0;i<5;i++){const a=i/5*TAU+t*.012;fly(air,i,Math.cos(a)*(84+i*5),30+i*5+Math.sin(t*.5+i)*2,Math.sin(a)*(84+i*5))}});
 // شجر على الجهتين بعيد عن السكة.
 const spots=[];for(let s=0;s<(SLOTS+1)*SIZE;s+=9)for(const o of (s/9)%3?[-17-((s/9)%3)*5]:[27,-19]){const [x,z]=far(s+(o>0?0:4),o+(s*7%5));if(Math.hypot(x+22,z-20)>10&&Math.hypot(x,z)>14&&Math.hypot(x,z)<92)spots.push([x,z,.8+(s*13%7)/12])}
 if(p.id==='candy'){const a=spots.filter((_,i)=>i%2),b=spots.filter((_,i)=>!(i%2));many(tube,toon('#fff6fb'),a.map(([x,z,k])=>[x,2.4*k,z,.22,4.8*k,.22]),to);const g=geo('lolly',()=>new T.CylinderGeometry(1.7,1.7,.6,24).rotateX(PI/2));many(g,new T.MeshToonMaterial({map:kit.swirl,gradientMap:kit.steps}),a.map(([x,z,k],i)=>[x,5.6*k,z,k,k,k,i]),to);many(tube,toon('#b56c3d'),b.map(([x,z,k])=>[x,1.2*k,z,.4,2.4*k,.4]),to);many(geo('puff',()=>new T.SphereGeometry(1,16,11)),toon('#ff9ecb'),b.flatMap(([x,z,k])=>[[x,3.6*k,z,2.1*k,1.8*k,2.1*k],[x+1*k,4.9*k,z,1.4*k],[x-.9*k,4.7*k,z+.5,1.2*k]]),to)}
 else if(p.id==='desert'){const a=spots.filter((_,i)=>i%3),b=spots.filter((_,i)=>!(i%3));many(tube,toon('#a8672f'),a.map(([x,z,k])=>[x,2.8*k,z,.35,5.6*k,.35]),to);const leaf=geo('palm',()=>{const m=new T.ConeGeometry(.5,3.4,4);m.translate(0,1.7,0);m.scale(1,1,.3);m.rotateZ(PI/2+.35);return m});many(leaf,toon('#4faf5a'),a.flatMap(([x,z,k])=>Array.from({length:7},(_,i)=>[x,5.6*k,z,k,k,k,i/7*TAU])),to);const tent=geo('tent',()=>new T.ConeGeometry(2.8,3.2,4).rotateY(PI/4));for(const [q,c] of [[0,'#d9483b'],[1,'#fff0d8']])many(tent,toon(c),b.filter((_,i)=>i%2===q).map(([x,z,k],i)=>[x,1.6,z,k,k,k,i]),to)}
 else{const g=geo('gem',()=>new T.OctahedronGeometry(1.2).scale(1,2,1));['#8fe3ff','#ff7fc4','#ffe14d'].forEach((c,q)=>many(g,toon(c,{emissive:c,emissiveIntensity:.35}),spots.filter((_,i)=>i%3===q).map(([x,z,k],i)=>[x,2*k,z,k,k,k,i]),to));[['#ffb52e',14,[-120,60,-90]],['#8fe3ff',9,[110,80,-60]],['#ff7fbe',11,[60,70,130]]].forEach(([c,r,v],i)=>{const o=mesh(ball,toon(c,{fog:false}),to,...v,r);if(i!==1)mesh(geo('halo',()=>new T.TorusGeometry(1.5,.09,6,48)),toon('#fff3a8',{fog:false}),o,0,0,0,1,1,1).rotation.x=1.2})}
 return{tick(t){for(const f of moving)f(t)}}
}
// المحطة: رصيف وسقف ولوحة.
export function buildStop(kit,to,n){
 const {lined,mesh,toon,flat,tube,slab,paint}=kit,b=ground(n)(SIZE/2),o=new T.Group;to.add(o);o.position.set(b.x,0,b.z);o.rotation.y=Math.atan2(b.dx,b.dz);
 for(const s of [-1,1]){lined(slab(3.6,17,2.9,.6,.15),toon('#fff4fb'),o,s*3.5,2.9,0,1,1,1,.05);mesh(slab(.5,16.6,.2,.1,.05),toon('#ffd23f'),o,s*2,3.02,0);for(const z of [-6.5,6.5])lined(tube,toon('#ff7fbe'),o,s*4.6,6,z,.22,6.4,.22,.05)}
 lined(slab(11,16,.9,1.2,.3),toon('#a678ff'),o,0,9.9,0,1,1,1,.05);const pic=paint('stop',512,256,(c,w,h)=>{c.fillStyle='#ff4fa3';c.fillRect(0,0,w,h);c.strokeStyle='#ffe14d';c.lineWidth=20;c.strokeRect(10,10,w-20,h-20);c.font='150px "Apple Color Emoji","Noto Color Emoji",sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillStyle='#24103c';c.fillText('⭐🎢⭐',w/2,h/2+8)});
 for(const f of [-1,1]){const m=mesh(new T.PlaneGeometry(6.4,3.2),new T.MeshBasicMaterial({map:pic}),o,0,11.6,f*7.9);if(f<0)m.rotation.y=PI}
 return{o,spot:i=>[-3.6,2.95,-3+i*3]}
}
export function makeCar(kit,to,i,kind){
 const {lined,mesh,toon,flat,ball,small,cone,tube,slab}=kit,g=new T.Group,c=[['#ff7fbe','#ffb52e','#5fe08a','#58b8ff'],['#4fc870','#7fd84a','#4fc870','#7fd84a'],['#ff5d73','#fff6fb','#ff5d73','#fff6fb']][kind][i],seat=new T.Group,ticks=[];to.add(g);g.add(seat);seat.position.set(0,.5,-.15);
 lined(slab(1.9,2.5,.95,.4,.12),toon(c),g,0,1.05,0,1,1,1,.05);mesh(slab(1.4,1.5,.2,.3,.05),toon('#5a2c86'),g,0,1.1,-.1);lined(slab(1.7,.4,1.3,.15,.08),toon('#5a2c86'),g,0,2,-1.05,1,1,1,.04);two(s=>two(z=>{const w=mesh(tube,toon('#ffe14d'),g,s*.85,.12,z*.8,.3,.22,.3);w.rotation.z=PI/2}));
 const bar=lined(tube,toon('#ffe14d'),g,0,1.55,.72,.07,1.5,.07,.02);bar.rotation.z=PI/2;
 if(!i){const f=new T.Group;g.add(f);f.position.set(0,.75,1.35);if(kind===2){const n=lined(cone,toon('#ff5d73'),f,0,.05,.85,.85,1.9,.7,.05);n.rotation.x=PI/2;lined(ball,toon('#8fe3ff'),f,0,.62,.2,.42,.3,.5,.04)}
  else{lined(ball,toon(c),f,0,.05,.1,.98,.72,.85,.05);two(s=>{const e=lined(ball,flat('#ffffff'),f,s*.42,.55,.5,.3,.34,.26,.04);mesh(small,flat('#24103c'),e,0,.05,.8,.5,.55,.4)});const m=mesh(new T.TorusGeometry(.32,.05,6,16,PI),flat('#24103c'),f,0,.05,.93);m.rotation.z=PI;if(kind===1){two(s=>{const h=lined(cone,toon('#ffe14d'),f,s*.55,.95,-.1,.16,.7,.16,.03);h.rotation.z=-s*.35});two(s=>mesh(cone,flat('#fff'),f,s*.2,-.18,.9,.08,.2,.06).rotation.z=PI)}}}
 if(kind===1)for(const z of [-.7,.2])two(s=>{const q=lined(cone,toon('#ffe14d'),g,s*1,1.05,z,.12,.5,.3,.03);q.rotation.z=-s*1.2});
 if(kind===2&&i===3){const f=mesh(cone,flat('#ffb52e'),g,0,.7,-2.1,.5,1.6,.5);f.rotation.x=-PI/2;ticks.push(t=>f.scale.y=1.4+Math.sin(t*25)*.4)}
 return{g,seat,tick(t){for(const f of ticks)f(t)}}
}
// إيدي قدام عيني وأنا راكب.
export function makePaws(kit,to,look){
 const g=new T.Group;to.add(g);const hand=two(()=>{const a=new T.Group;g.add(a);kit.lined(kit.pill,kit.toon(look.cloth),a,0,-.36,0,.085,.24,.085,.02);kit.lined(kit.ball,kit.toon(look.skin),a,0,.06,0,.125,.12,.125,.02);return a});
 return{g,tick(on,t,dt){hand.forEach((a,i)=>{const s=i?1:-1,z=on?1:0;a.userData.z=(a.userData.z??0)+(z-(a.userData.z??0))*Math.min(1,dt*14);const h=a.userData.z;a.position.set(s*(.4+h*.26),1.66+h*1.12+(on?Math.sin(t*16+i)*.04:0),.86+h*.34);a.rotation.set(.9-h*.9,0,-s*h*.2)})}}
}
// كاميرا الراكب: صفر من عيني، وواحد قدام وجهي، واثنين من الجنب. تكتب المكان والنظرة بـs.
export const rig=()=>({pos:V(),look:V(),up:V(),zoom:0,side:null,n:null,mode:-1});
export function aim(s,{mode,line,head,seat,car,wide,v,shake=0,t,dt}){
 const q=line.place(head-(seat-1.2)*GAUGE),e=(o,x,y,z)=>o.set(x,y,z).applyQuaternion(car.quaternion).add(car.position);if(s.mode!==mode){s.mode=mode;s.side=null}
 if(mode===2){const b=car.position,l=Math.hypot(b.x,b.z),f=wide<.8?5.8:6.6;s.pos.set(b.x+b.x/l*f+q.d[0]*4.8,b.y+3.3,b.z+b.z/l*f+q.d[2]*4.8);s.side??=s.pos.clone();s.pos.copy(s.side.lerp(s.pos,1-Math.exp(-dt*9)));s.up.set(0,1,0);s.look.set(b.x-q.d[0]*.6,b.y+1.7,b.z-q.d[2]*.6);s.zoom=6;return s}
 const f=line.place(head-(seat-1.2)*GAUGE+5.5),n=V().set(...q.u).lerp(V().set(...f.u),.4).normalize();s.n??=n.clone();s.up.copy(s.n.lerp(n,1-Math.exp(-dt*12)).normalize());
 const j=shake>0?Math.sin(t*50)*.08*shake:Math.sin(t*37)*.012*v/14;
 if(mode===0){e(s.pos,j,2.72,-.8);s.look.set(...f.p).addScaledVector(s.up,1.7);s.zoom=clamp((v-10)*.9,0,18)}
 else{const far=wide>1?1.3:1;e(s.pos,j,3*far+(seat?.8:0),3.9*far);e(s.look,0,1.7,-.8);s.zoom=4}
 return s
}
export function openPark(host,ctx){
 const P=ctx.party,me=P?P.slot:0,rnd=P?.rand,place=P?Math.floor(P.rand(5)()*3):clamp(ctx.theme|0,0,2),A=ctx.park,crew=P?[P.slot,...P.peers().map(p=>p.slot)].sort((a,b)=>a-b):[0],mine=crew.indexOf(me),N=crew.length,k=P?P.len/span('park',N):1,open=P?[...KINDS]:openKinds(A.w),list=P?[]:A.wish(),own=A.code(place,!!P),boss=crew[0];
 const g={place,phase:P&&P.time()<0?'wait':'build',t:0,ring:P&&me!==boss?Array(SLOTS).fill('.'):[...own.slice(1)],train:Math.max(0,TRAINS.indexOf(own[0])),slot:0,ready:false,skip:0,hands:0,handsAt:-9,got:0,seen:0,view:ctx.reduce?2:0,list,open,mine,N,over:false};
 const canEdit=i=>!P||mineAt(i,mine,N),shownRing=()=>P?together(crew.map(s=>s===me?{ring:g.ring}:g.mates?.find(m=>m.slot===s)?.d)):g.ring.join('');
 const kit=makeKit(),view=makeView(host,kit,{label:'ملاهي السلايم',sky:PARKS[place].sky,fog:[130,330],fov:[62,52,46],state:()=>g});if(!view)return{stop(){}};
 const {scene,cam,hud,box}=view,land=buildLand(kit,scene,place),stop=buildStop(kit,scene,place),pieces=[];let line=null,trip=null;
 // ما نعيد بناء إلا القطعة اللي تغيرت.
 const lay=first=>{const ring=shownRing();if(line?.ring===ring)return;line=track(place,ring);g.line=line;for(let j=0;j<=SLOTS;j++){const kd=j?ring[j-1]:'.';if(pieces[j]?.k===kd)continue;if(pieces[j])kit.drop(pieces[j].g);const l=[];line.at.forEach((q,i)=>{if(q.j===j)l.push(q)});const e=line.at[(line.at.indexOf(l.at(-1))+1)%line.N];l.push({...e,t:1});pieces[j]=buildPiece(kit,scene,place,j,kd,l);if(!first){pieces[j].drop=1;fresh=j}}};let fresh=0;
 g.mates=[];const mates=()=>P?P.peers().map(p=>({slot:p.slot,off:p.off,look:p.look,d:read(p.mv?.d)})):[];lay(true);
 // القطار: مقعدي، والزباين أو الربع وراي.
 const cars=[0,1,2,3].map(i=>makeCar(kit,scene,i,P?(place+1)%3:g.train)),seat=Math.max(0,mine),folk=[],sit=(o,look)=>{const b=new T.Group;o.seat.add(b);b.position.y=.52;b.scale.setScalar(1.05);const f=kit.kid(look,b);f.legs.forEach(l=>l.visible=false);return{f,b}},my=sit(cars[seat],ctx.look);
 if(P)for(const p of P.peers()){const i=crew.indexOf(p.slot);if(i>=0&&i<4)folk.push({slot:p.slot,...sit(cars[i],p.look),at:-9,n:0})}
 // إيدي قدام عيني وأنا راكب.
 const paws=makePaws(kit,cars[seat].g,ctx.look),eye=rig();
 const guests=P?[]:list.map((w,i)=>{const o=new T.Group;stop.o.add(o);o.scale.setScalar(1.25);const f=kit.slime(o,...GUEST[(A.w*3+i)%GUEST.length]);return{o,f,w,i}});
 // نجوم الطريق، وسهم المكان.
 const stars=kit.many(kit.star,kit.toon('#ffe14d',{emissive:'#b07a00'}),Array(SLOTS*3).fill([0,-50,0,.4]),scene);stars.frustumCulled=false;const arrow=new T.Group;scene.add(arrow);const tip=kit.lined(kit.cone,kit.toon('#ffe14d'),arrow,0,0,0,1.5,2.6,1.5,.08);tip.rotation.x=PI;
 const glow=kit.mesh(new T.RingGeometry(.86,1,40).rotateX(-PI/2),kit.flat('#ffffff',{transparent:true,opacity:.75}),scene);
 const gi=i=>(A.w*3+i)%GUEST.length;
 hud.innerHTML=`<div class="pkWish">${list.map((w,i)=>`<button data-wish="${i}" aria-label="زبون يبي ${w.map(x=>NAME[x]).join(' و')}"><i>${guest(gi(i))}</i><span>${w.map(x=>ART[x]).join('')}</span></button>`).join('')}</div><b class="pkTime" hidden></b><b class="pkStars" hidden></b><button class="pkEye" hidden aria-label="غيّر المنظر">🎥</button><div class="v3Say" aria-live="polite"></div>
 <div class="pkPanel"><div class="pkMap"><button data-step="-1" aria-label="المكان اللي قبل">◀</button><div>${Array.from({length:SLOTS},(_,i)=>`<button data-slot="${i}" aria-label="مكان ${i+1}"></button>`).join('')}</div><button data-step="1" aria-label="المكان اللي بعد">▶</button></div>
 <div class="pkBits">${[...KINDS].map(x=>`<button data-bit="${x}" class="${open.includes(x)?'':'lock'}" aria-label="${NAME[x]}">${ART[x]}${open.includes(x)?'':`<i>🔒<b>${NEED[x]-A.w}😍</b></i>`}</button>`).join('')}</div>
 <div class="pkGo${P?' two':''}"><button data-do="none" aria-label="شيل القطعة">🧽</button>${P?'':`<button data-do="train" aria-label="غيّر القطار">${TRAIN[g.train]}</button>`}<button data-do="ride" aria-label="اركب القطار">🎢<b>▶</b></button></div></div><button class="pkHands" hidden aria-label="ارفع إيدك">🙌</button>`;
 const $=q=>hud.querySelector(q),panel=$('.pkPanel'),say=$('.v3Say'),handB=$('.pkHands'),dots=[...hud.querySelectorAll('[data-slot]')],bits=[...hud.querySelectorAll('[data-bit]')];
 let sayT=0,gone=false,told={},sent=-9,last='',shown='',chain=0,shake=0,camP=null,camL=V(),wet=0,nextStar=0,count=9,yell=-1;
 const tell=(h,s=1.4)=>{say.innerHTML=h;say.classList.remove('on');void say.offsetWidth;say.classList.add('on');sayT=s},voice=(x,once=true)=>{if(once&&told[x])return;told[x]=1;ctx.say?.(x)};
 const board=()=>{const ring=shownRing();dots.forEach((d,i)=>{const x=ring[i];d.style.setProperty('--c',TINT[x]);d.className=(i===g.slot?'on ':'')+(canEdit(i)?'':'far ')+(x==='.'?'':'full')});bits.forEach(b=>b.classList.toggle('on',b.dataset.bit===ring[g.slot]));hud.querySelectorAll('[data-wish]').forEach((b,i)=>{const ok=happy(ring,list[i]);if(ok&&!b.classList.contains('ok')&&g.built)ctx.sound('bell');b.classList.toggle('ok',ok);b.querySelector('i').innerHTML=guest(gi(i),ok)});$('[data-do=ride]').classList.toggle('hot',P?ring.replaceAll('.','').length>5:!!list.length&&starsOf(ring,list)===3&&list.every(w=>happy(ring,w)))};
 const go=(i,step=0)=>{let j=(i+SLOTS)%SLOTS;for(let z=0;z<SLOTS&&!canEdit(j);z++)j=(j+(step||1)+SLOTS)%SLOTS;g.slot=j;board()};
 const save=()=>{if(!P)A.save(place,TRAINS[g.train]+g.ring.join(''))};
 function place1(x){
  if(g.phase!=='build'||g.ready||!canEdit(g.slot)||P&&g.end-g.t<.5)return;if(!open.includes(x)&&x!=='.'){const b=$(`[data-bit="${x}"]`);b.classList.remove('no');void b.offsetWidth;b.classList.add('no');ctx.tone(200);return voice('pk-lock',false)}
  g.built=true;const was=g.ring[g.slot];g.ring[g.slot]=x;lay();save();ctx.sound(x==='.'?'squish':'boing');if(x!=='.'&&x!==was)voice('pk-'+x);
  // يروح بروحه للمكان الفاضي اللي بعده.
  if(x!=='.'){const j=g.slot;setTimeout(()=>{if(gone||g.phase!=='build'||g.slot!==j)return;const ring=shownRing();for(let z=1;z<SLOTS;z++){const i=(j+z)%SLOTS;if(canEdit(i)&&(P?g.ring[i]:ring[i])==='.')return go(i)}},P?500:1150)}
  board()
 }
 function ride1(){if(g.phase!=='build'||g.ready)return;g.ready=true;ctx.sound('bell');if(P){panel.classList.add('done');tell('⏳',9)}else begin()}
 // الرجوع وهو راكب: يرجع للبناء، مو يطلع من اللعبة كلها.
 const back=e=>{if(P||gone||g.phase==='build')return;e.preventDefault();ctx.again?.()};document.addEventListener('gameback',back);
 function begin(){g.phase='ready';g.t0=0;panel.hidden=true;hud.classList.add('ride');hud.classList.remove('build');sayT=0;count=9;lay();trip=ride(line);g.trip=trip;g.rate=P?Math.max(1,trip.time/Math.max(5,P.len-1.2-g.end-READY*k)):1;g.hold=HANDS*g.rate;voice('pk-ride');drawStars();if(!P)guests.forEach(q=>{q.ok=happy(line.ring,q.w)});
  // اللي طلبه موجود يركب وراي، والباقي ينطر بالمحطة.
  let c=1;for(const q of guests)if(q.ok){cars[c++].seat.add(q.o);q.o.position.set(0,.45,0);q.o.rotation.set(0,0,0);q.o.scale.setScalar(1.15);q.in=true}}
 const spin=new T.Object3D;function drawStars(t=0){trip.stars.forEach((q,i)=>{const w=line.place(trip.from+q.s),y=3.7;spin.position.set(...w.p.map((v,j)=>v+w.u[j]*y));spin.rotation.set(0,t*3+i,0);spin.scale.setScalar(q.hit||q.at*1<g.now-1?.0001:.5);spin.updateMatrix();stars.setMatrixAt(i,spin.matrix)});stars.count=trip.stars.length;stars.instanceMatrix.needsUpdate=true}
 function raise(){if(g.phase!=='ride'||g.now-g.handsAt<g.hold*.75)return;g.handsAt=g.now;g.hands++;ctx.tone(740);handB.classList.remove('hot')}
 const click=e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;if(d.bit)place1(d.bit);else if(d.slot){if(canEdit(+d.slot)){go(+d.slot);ctx.tone(500)}}else if(d.step){go(g.slot+ +d.step,+d.step);ctx.tone(480)}else if(d.do==='none')place1('.');else if(d.do==='ride')ride1();else if(d.do==='train'){g.train=(g.train+1)%Math.max(1,A.trains);b.innerHTML=TRAIN[g.train];save();swap();ctx.sound('plop')}else if(b.matches('.pkEye')){g.view=(g.view+1)%3;camP=null;ctx.tone(520)}
  else if(d.wish){const w=list[+d.wish],x=w.find(x=>!happy(shownRing(),[x]))||w.at(-1),q=$(`[data-bit="${x}"]`);voice('pk-want',false);q.classList.remove('hm');void q.offsetWidth;q.classList.add('hm')}};
 // قطار ثاني: نشيل العربات ونحط اليديدة، والراكب ينتقل معاه.
 function swap(){cars.forEach((c,i)=>{const n=makeCar(kit,scene,i,g.train);for(const o of [...c.seat.children])n.seat.add(o);if(i===seat)n.g.add(paws.g);kit.drop(c.g);cars[i]=n})}
 hud.addEventListener('pointerdown',e=>{if(e.target.closest('.pkHands')){e.preventDefault();e.stopPropagation();raise()}else if(e.target.closest('button,.pkPanel'))e.stopPropagation()});hud.addEventListener('click',click);
 // لمسة على الأرض: أقرب مكان. ووقت الركوب أي لمسة ترفع إيده.
 const spots=Array.from({length:SLOTS},(_,i)=>{const b=ground(place)((i+1.5)*SIZE);return V().set(b.x,5,b.z)}),tap=e=>{if(e.target.closest('button,.pkPanel'))return;if(g.phase==='ride')return raise();if(g.phase!=='build')return;const r=view.cv.getBoundingClientRect(),q=V();let b=-1,f=110;spots.forEach((s,i)=>{q.copy(s).project(cam);if(q.z>1||!canEdit(i))return;const d=Math.hypot((q.x+1)/2*r.width-(e.clientX-r.left),(1-q.y)/2*r.height-(e.clientY-r.top));if(d<f){f=d;b=i}});if(b>=0&&b!==g.slot){go(b);ctx.tone(500)}};box.addEventListener('pointerdown',tap);
 const key=e=>{if(e.key===' '&&g.phase==='ride'){raise();e.preventDefault()}else if(g.phase==='build'&&['ArrowLeft','ArrowRight'].includes(e.key))go(g.slot+(e.key==='ArrowRight'?1:-1),e.key==='ArrowRight'?1:-1)};addEventListener('keydown',key);
 hud.classList.add('build');g.slot=Math.max(0,shownRing().indexOf('.'));go(g.slot);voice(P?'pk-share':'pk-build');if(P)$('.pkTime').hidden=false;
 function catchStars(){
  while(nextStar<trip.stars.length&&trip.stars[nextStar].at<=g.now){const q=trip.stars[nextStar++];if(g.now-g.handsAt<=g.hold){q.hit=1;g.got++;const w=line.place(trip.from+q.s);view.burst(...w.p.map((v,j)=>v+w.u[j]*3),7,['#ffe14d','#ffffff'],{up:3,spread:4,size:.14});ctx.tone(780+(g.got%8)*50);if(P)P.score(g.got,true)}}
  $('.pkStars').textContent=`⭐ ${g.got}`;const n=trip.stars[nextStar],w=n?n.at-g.now:9;handB.classList.toggle('hot',w<1.1*g.rate&&w>-.1&&g.now-g.handsAt>g.hold*.75);handB.classList.toggle('up',g.now-g.handsAt<g.hold)
 }
 view.step=real=>{
  g.mates=mates();if((sayT-=real)<=0)say.classList.remove('on');if(P)g.t=P.time();else g.t+=real;
  if(g.phase==='wait'&&g.t>=0){g.phase='build';board()}
  if(P&&g.phase!=='wait'){const list=g.mates;let end=BUILD*k;if(!g.skip&&g.ready&&g.phase==='build'&&list.every(m=>m.off||m.d?.ready)&&list.every(m=>m.off||m.slot>me))g.skip=Math.round((g.t+.8)*100);for(const x of [g.skip,...list.map(m=>m.d?.skip||0)])if(x)end=Math.min(end,x/100);if(g.phase==='build'){g.end=end;lay();const s=shownRing();if(s!==g.old){g.old=s;board()}const l=Math.ceil(end-g.t);if(shown!==l){shown=l;$('.pkTime').textContent=l;$('.pkTime').classList.toggle('hurry',l<=10)}if(l<=0){g.ready=true;$('.pkTime').hidden=true;begin()}}}
  if(g.phase==='ready'){g.t0=P?g.t-g.end:g.t0+real;const l=Math.ceil((READY*k-g.t0)/(.8*k));if(l!==count&&l>0){count=l;tell(['🟢','🟡','🔴'][l-1]||'',.8);ctx.tone(440)}if(g.t0>=READY*k){g.phase='ride';$('.pkStars').hidden=$('.pkEye').hidden=handB.hidden=false;tell('🎢',.8);ctx.sound('win');ctx.tone(880)}}
  if(g.phase==='ride'){
   g.now=P?(g.t-g.end-READY*k)*g.rate:(g.now||0)+real;const q=line.place(trip.s(g.now)),kd=q.j?line.ring[q.j-1]:'.',v=trip.v(g.now);g.at=q;g.v=v;catchStars();
   if(!told['pk-hands']&&trip.stars[0]&&trip.stars[0].at-g.now<2.6)voice('pk-hands');
   if(kd==='a'&&q.t<.42&&(chain-=real)<0){chain=.15;ctx.tone(210)}if(q.j!==yell){yell=q.j;if(kd==='i'){ctx.sound('boo');shake=1.4}if(kd==='h')ctx.sound('chase');if(kd==='e')ctx.sound('plop')}
   if(kd==='f'&&q.t>.7&&q.t<.8&&!q.w&&wet<=0){wet=1.6;ctx.sound('squish');view.burst(...q.p,34,['#8fe3ff','#ffffff','#4cc3ff'],{up:9,spread:8,size:.3,life:1});if(g.view===0)drops()}
   if(kd==='h'&&q.t>.1)view.burst(...line.place(trip.s(g.now)-GAUGE*3.6).p.map((x,i)=>i===1?x+.6:x),1,['#ffb52e','#ff5d3a'],{up:1,spread:1,size:.35,life:.4});
   if(g.now>=trip.time){g.phase='end';g.te=0;handB.hidden=true;$('.pkEye').hidden=true;ctx.sound('win')}
  }wet-=real;shake=Math.max(0,shake-real);
  if(g.phase==='end'){g.te+=real;if(!P&&g.te>.3){const s=starsOf(line.ring,list);voice(s===3&&guests.every(q=>q.ok)?'pk-wow':'pk-good')}if(!g.over&&g.te>(P?.3:3.2)){g.over=true;if(P){P.score(g.got,true);P.done()}else{const n=guests.filter(q=>q.ok).length;ctx.done({score:points10(g.got,n),stars:Math.max(1,n),happy:guests.map(q=>q.ok),wish:list,faces:list.map((_,i)=>gi(i)),got:g.got,all:trip.stars.length,place,ring:line.ring})}}}
  if(P&&g.t>-.4){const d=pack({...g,look:0}),s=d.join();if(g.t-sent>(s===last?1:.16)){P.move(d);sent=g.t;last=s}}
 };
 // قطرات على الشاشة بعد الماي.
 function drops(){const d=document.createElement('div');d.className='pkDrops';d.innerHTML=Array.from({length:7},(_,i)=>`<i style="left:${(i*37+9)%92}%;top:${(i*53+7)%80}%;--d:${i*.05}s">💧</i>`).join('');hud.append(d);setTimeout(()=>d.remove(),1500)}
 const up=V(),look=V(),pos=V(),flatUp=V().set(0,1,0);
 view.draw=(dt,t)=>{
  land.tick(t);const tall=view.wide<.8,riding=g.phase==='ride'||g.phase==='end'||g.phase==='ready',head=riding?g.phase==='ready'?trip.from:g.phase==='end'?trip.from+line.L:trip.s(g.now):line.where(0,.5);
  for(let i=0;i<4;i++){const q=line.place(head-(i-1.2)*GAUGE);cars[i].g.position.set(...q.p.map((v,j)=>v+q.u[j]*.1));turnTo(cars[i].g,q);cars[i].tick(t)}
  pieces.forEach(p=>{if(p.drop>0){p.drop=Math.max(0,p.drop-dt*2.4);const z=p.drop;p.g.position.y=z*z*16+Math.abs(Math.sin(z*7))*z*1.5;if(!p.drop)view.burst(...line.place(line.where(pieces.indexOf(p),.5)).p,14,['#ffffff',TINT[p.k]],{up:4,spread:7,size:.24})}p.tick(t,dt,riding?cars[0].g.position.toArray():null)});
  // الركاب.
  const lift=(f,on)=>{f.up=(f.up||0)+((on?1:0)-(f.up||0))*Math.min(1,dt*14);kit.cheer(f,f.up,t)},on=g.now-g.handsAt<g.hold&&g.phase==='ride'||g.phase==='end';my.f.tick(t,0);lift(my.f,on);
  for(const q of folk){const d=g.mates.find(m=>m.slot===q.slot)?.d;if(d&&d.hands!==q.n){if(d.hands>q.n)q.at=t;q.n=d.hands}q.f.tick(t+q.slot,0);lift(q.f,t-q.at<HANDS||g.phase==='end')}
  guests.forEach((q,i)=>{const joy=q.ok&&(g.phase==='end'||g.phase==='ride'&&Math.abs(g.at?.d[1]||0)>.35);q.f.tick(t+i,0,{happy:joy});if(!q.in){q.o.position.set(...stop.spot(i));q.o.rotation.y=PI/2}});
  const inside=g.view===0&&g.phase==='ride';my.b.visible=!inside;paws.g.visible=inside;if(inside)paws.tick(on,t,dt);
  if(riding&&trip&&g.phase!=='end')drawStars(t);else stars.count=0;
  arrow.visible=glow.visible=g.phase==='build'||g.phase==='wait';view.zoom=0;
  if(!riding){
   const b=ground(place)((g.slot+1.5)*SIZE),l=Math.hypot(b.x,b.z),ox=b.x/l,oz=b.z/l,top=Math.max(...['a'].includes(line.ring[g.slot])?[19]:['b'].includes(line.ring[g.slot])?[17]:['j','g'].includes(line.ring[g.slot])?[14]:line.ring[g.slot]==='.'?[4]:[9]);
   arrow.position.set(b.x,top+3+Math.sin(t*5)*.7,b.z);arrow.rotation.y=t*2;glow.position.set(b.x,.12,b.z);glow.scale.setScalar(8+Math.sin(t*4)*.5);
   const phi=tall?.72:.35,D=tall?39:36,H=tall?24:19,cx=ox*Math.cos(phi)-b.dx*Math.sin(phi),cz=oz*Math.cos(phi)-b.dz*Math.sin(phi);pos.set(b.x+cx*D,H,b.z+cz*D);look.set(b.x,6,b.z);
   if(!camP){camP=pos.clone();camL.copy(look)}camP.lerp(pos,1-Math.exp(-dt*4));camL.lerp(look,1-Math.exp(-dt*5));cam.up.copy(flatUp);cam.position.copy(camP);cam.lookAt(camL);
   const A1=1000*view.wide,sx=tall?0:.22,sy=tall?.2:0;cam.setViewOffset(A1,1000,sx*A1,sy*1000,A1,1000)
  }else{
   if(cam.view?.enabled)cam.clearViewOffset();const c=cars[seat].g;
   if(g.phase!=='ride'){const b=stop.o,a=g.phase==='end'?g.te*.25:g.t0*.25;pos.set(1.6-a,5.7,(tall?17:12.5)-a*2).applyQuaternion(b.quaternion).add(b.position);look.copy(c.position);look.y+=2;cam.up.copy(flatUp);cam.position.copy(pos);cam.lookAt(look);camP=null}
   else{aim(eye,{mode:g.view,line,head,seat,car:c,wide:view.wide,v:g.v,shake,t,dt});cam.up.copy(eye.up);cam.position.copy(eye.pos);cam.lookAt(eye.look);view.zoom=eye.zoom}
  }
 };
 view.go();
 return{game:g,view,place:place1,ride:ride1,raise,stop(){gone=true;document.removeEventListener('gameback',back);removeEventListener('keydown',key);view.stop()}}
}
