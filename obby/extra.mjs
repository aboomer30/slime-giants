// رسم الشي اليديد بتحدي القفز: المدفع والمنطاد والزحليقة ونوافير اللافا، وعالم البركان وبلاد الحلاو. القوانين بـworld.mjs.
import {hill,jetAt,JET,SEA} from './world.mjs';
const PI=Math.PI,TAU=PI*2,mix=(a,b,k)=>a+(b-a)*k,ease=(r,dt)=>1-Math.exp(-r*dt);
export const LOOKS={
 lava:{top:'#2a0f2e',mid:'#a8323a',low:'#ffa257',sea:['#c2200a','#ff8a1f'],foam:'#ffe98a',base:'#5a3a4a',under:'#33202c',ice:['#8fe3ff','#fff4f8','#b79bff','#5ef0bf'],isle:'#5ef0bf',light:1.35,fill:1.45},
 candy:{top:'#6cc4ff',mid:'#ffbfe4',low:'#fff1f8',sea:['#6b3418','#9a5a30'],foam:'#ffe2bd',base:'#e8a866',under:'#b97a40',ice:['#ff8fc6','#fff6fb','#ffe37a','#9df0d6'],isle:'#ffa6d6',light:1.5,fill:1.6}
};
const BOW=['#ff5b7f','#ff9f45','#ffe14d','#5ef0a5','#5fc3f5','#b48bff'];
export function extras(T,kit){
 const {mesh,lined,toon,flat,slab,puck,ball,small,tube,cone,geo,paint,steps,stripes,swirl}=kit,ink=flat('#241038',{side:T.BackSide}),group=(to,x=0,y=0,z=0)=>{const g=new T.Group();g.position.set(x,y,z);to.add(g);return g};
 // ---------- الزحليقة: قوس قزح يمشي، وحوافها بيض ----------
 const bow=()=>geo('bowMat',()=>{const m=paint('bow',192,128,(c,w,h)=>{BOW.forEach((f,i)=>{c.fillStyle=f;c.fillRect(i*w/6,0,w/6+1,h)});c.fillStyle='#ffffffb0';c.beginPath();for(const [x,y] of [[96,8],[150,52],[150,84],[96,40],[42,84],[42,52]])c.lineTo(x,y);c.fill()});return new T.MeshToonMaterial({map:m,gradientMap:steps,side:T.DoubleSide})});
 function slide(o,to){
  const N=40,k=['slide',o.w,o.d,...o.slide].join(),row=i=>{const s=i/N;return[hill(o,s),o.d/2-s*o.d]},w=o.w/2;
  const deck=geo(k,()=>{const p=[],u=[],x=[];for(let i=0;i<=N;i++){const [y,z]=row(i);p.push(-w,y,z,w,y,z);u.push(0,i/N*o.d/3,1,i/N*o.d/3)}for(let i=0;i<N;i++){const a=i*2;x.push(a,a+1,a+2,a+1,a+3,a+2)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.setIndex(x);g.computeVertexNormals();return g});
  mesh(deck,bow(),to);const under=mesh(deck,toon('#8f6bff',{side:T.DoubleSide}),to,0,-.3,0);under.scale.set(1,1,1);
  const rail=(s,r)=>geo(k+s+r,()=>new T.TubeGeometry(new T.CatmullRomCurve3(Array.from({length:N/2+1},(_,i)=>{const [y,z]=row(i*2);return new T.Vector3(s*w,y,z)})),N,r,10));
  for(const s of [-1,1]){mesh(rail(s,.24),toon('#fff6fb'),to);mesh(rail(s,.285),ink,to);for(const i of [0,N]){const [y,z]=row(i);lined(ball,toon('#ffd23f'),to,s*w,y,z,.36)}}
  const [y,z]=row(N*.3);for(const s of [-1,1]){const h=y+o.y-SEA+2;const m=mesh(tube,geo('poleMat',()=>{const t=stripes.clone();t.repeat.set(1,5);t.needsUpdate=true;return new T.MeshToonMaterial({map:t,gradientMap:steps})}),to,s*(w-.2),y-h/2-.2,z,.24,h,.24);m.renderOrder=0}
 }
 // ---------- المدفع: يوقف لما يدخل اللاعب، ويميل للمكان اللي بيوديه ----------
 const barrel=()=>geo('barrel',()=>new T.LatheGeometry([[.3,-.55],[.62,-.42],[.74,-.1],[.72,.55],[.66,.95],[.82,1],[.86,1.12],[.82,1.24],[.62,1.24],[.6,1],[.6,.1],[0,.1]].map(([x,y])=>new T.Vector2(x,y)),28));
 function gun(o,next,to){
  const g=group(to,0,.62,0),body=group(g),b=toon('#7a5be0',{side:T.DoubleSide});g.rotation.y=next?Math.atan2(next.x-o.x,next.z-o.z):PI;
  for(const s of [-1,1]){const w=lined(tube,toon('#ff7fbe'),g,s*.84,-.12,0,.5,.22,.5);w.rotation.z=PI/2;mesh(small,flat('#ffd23f'),g,s*.98,-.12,0,.17);lined(slab(.2,1.5,.5,.09,.05),toon('#e39a5d'),g,s*.62,.05,-.1)}
  mesh(barrel(),b,body);const l=mesh(barrel(),ink,body);l.scale.set(1.05,1.03,1.05);for(const y of [-.05,.6])mesh(geo('gunRing',()=>new T.TorusGeometry(.75,.07,8,28).rotateX(PI/2)),toon('#ffd23f'),body,0,y,0,y<0?1:.97);
  mesh(geo('gunStar',()=>{const s=new T.Shape();for(let k=0;k<10;k++){const a=k/10*TAU+PI/2,q=k%2?.13:.28;s[k?'lineTo':'moveTo'](Math.cos(a)*q,Math.sin(a)*q)}return new T.ShapeGeometry(s)}),flat('#fff6cf',{side:T.DoubleSide}),body,0,.28,-.76).rotation.y=PI;
  const spark=mesh(small,flat('#ffd23f'),g,0,-.1,-.95,.16);let tilt=.7,kick=0;
  return{kick(){kick=1},tick(time,dt,load){const want=load>0?load>.3?0:.35:.7;tilt=mix(tilt,want,ease(9,dt));kick*=Math.exp(-dt*6);body.rotation.x=tilt+(load>0?Math.sin(time*60)*.03:0);const s=1+Math.sin(kick*12)*kick*.25,q=load>0?1+Math.sin(time*40)*.03:1;body.scale.set(q/s,s,q/s);spark.scale.setScalar(load>0?.16+Math.abs(Math.sin(time*31))*.2:.08+Math.abs(Math.sin(time*5))*.05)}}
 }
 // ---------- المنطاد: سلة وبالون مخطط. لما يركبه اللاعب يصير البالون شفاف عشان يشوف دربه ----------
 function balloon(o,to){
  const skin=k=>geo('air'+k,()=>new T.MeshToonMaterial({map:paint('gores',256,32,(c,w,h)=>{for(let i=0;i<12;i++){c.fillStyle=['#ff5b9b','#ffe37a','#5ef0bf','#8fe3ff'][i%4];c.fillRect(i*w/12,0,w/12+1,h)}}),gradientMap:steps,...(k?{transparent:true,opacity:.3,depthWrite:false}:{})})),weave=geo('weaveMat',()=>{const t=paint('weave',64,32,(c,w,h)=>{c.fillStyle='#c98b4f';c.fillRect(0,0,w,h);c.fillStyle='#a56a35';for(let y=0;y<4;y++)for(let x=0;x<8;x++)if((x+y)%2)c.fillRect(x*8,y*8,8,8)});t.repeat.set(6,1);return new T.MeshToonMaterial({map:t,gradientMap:steps,side:T.DoubleSide})});
  const r=o.r;mesh(puck(r,.3,.1),toon('#c98b4f'),to,0,0,0);mesh(geo('cage',()=>new T.CylinderGeometry(1,.94,1,28,1,true)),weave,to,0,.26,0,r+.04,.62,r+.04);for(const [y,c] of [[.6,'#ffd23f'],[-.08,'#8a5a30']])mesh(geo('hoop',()=>new T.TorusGeometry(1,.055,8,32).rotateX(PI/2)),toon(c),to,0,y,0,r+.05,1.6,r+.05);
  const top=group(to),env=mesh(geo('envelope',()=>new T.LatheGeometry([[.32,-1.35],[.5,-1.15],[.86,-.55],[1,.1],[.93,.55],[.7,.9],[.36,1.08],[0,1.13]].map(([x,y])=>new T.Vector2(x,y)),32)),skin(0),top,0,5.7,0,2.15),line=mesh(env.geometry,ink,env);line.scale.set(1.025,1.02,1.025);const rope=[];for(let i=0;i<4;i++){const a=i/4*TAU+PI/4,x=Math.cos(a),z=Math.sin(a),l=mesh(tube,toon('#fff6fb'),top,x*r*.8,1.7,z*r*.8,.035,2.4,.035);l.rotation.set(-z*.32,0,x*.32);rope.push(l)}
  const fire=mesh(cone,flat('#ffb52e'),top,0,2.75,0,.2,.5,.2);let on=0;
  return{tick(time,dt,riding){on=mix(on,riding?1:0,ease(8,dt));const v=on>.5;if(line.visible===v){line.visible=!v;env.material=skin(v?1:0)}top.rotation.z=Math.sin(time*1.1+o.x)*.035;env.rotation.y=time*.25;fire.scale.set(.2,(riding?.75:.35)+Math.abs(Math.sin(time*17))*.2,.2)}}
 }
 // ---------- نافورة اللافا: حفرة تبقبق، دايرة حمرا إنذار، وعمود ----------
 function jet(o,[x,z,s],to){
  const g=group(to,x,o.y,z);lined(geo('jetRim',()=>new T.TorusGeometry(JET.r,.13,8,26).rotateX(PI/2)),toon('#5a3a4a'),g,0,.05,0,1,1,1,.03);mesh(puck(JET.r,.1,.03),flat('#ff6a1a'),g,0,.06,0);
  const mark=mesh(geo('jetMark',()=>new T.RingGeometry(JET.r+.1,JET.r+.42,30).rotateX(-PI/2)),new T.MeshBasicMaterial({color:'#ffe14d',transparent:true,opacity:0,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3}),g,0,.03,0),col=group(g);
  mesh(tube,flat('#ff5a14'),col,0,.5,0,JET.r*.92,1,JET.r*.92);mesh(tube,flat('#ffd23f'),col,0,.5,0,JET.r*.5,1.02,JET.r*.5);const crown=group(g),bub=[0,1,2].map(i=>mesh(small,flat(i%2?'#ffd23f':'#ff8a1f'),g,Math.cos(i*2.1)*.3,.1,Math.sin(i*2.1)*.3,.16));for(let i=0;i<6;i++)mesh(small,flat(i%2?'#ffd23f':'#ff5a14'),crown,Math.cos(i*1.05)*.5,(i%3)*.12,Math.sin(i*1.05)*.5,.34);
  return{tick(t,time){const j=jetAt(s,t),h=j.h*JET.h*(1+Math.sin(time*30)*.03);col.visible=crown.visible=j.h>.02;col.scale.set(1+Math.sin(time*24)*.05,Math.max(.01,h),1);crown.position.y=h;crown.rotation.y=time*6;mark.material.opacity=j.mode==='warn'?.55+.4*Math.sin(time*18):j.mode==='wait'?0:.8;const b=j.mode==='warn'?1:.45;bub.forEach((m,i)=>{m.position.y=.1+Math.abs(Math.sin(time*(j.mode==='warn'?9:2.6)+i*2))*b*.5;m.scale.setScalar(.09+b*.1)})}}
 }
 // ---------- المناظر ----------
 // أماكن حول الدرب وبعيدة عنه: يمين ويسار كل شوي.
 const around=(path,made,r,n,gap)=>{const near=(x,z,d)=>path.some(o=>Math.hypot(o.x-x,o.z-z)<d||o.lift&&Math.hypot(o.x+o.lift[0]-x,o.z+o.lift[2]-z)<d||o.slide&&Math.abs(o.x-x)<d&&Math.abs(o.z-z)<o.d/2+d),out=[];
  for(let i=0;i<n;i++){const s=i%2?1:-1,e=made?null:path[Math.min(path.length-1,Math.floor(i/n*path.length))],a=r()*TAU,b=r(),c=r(),x=made?s*(13+b*15):e.x+Math.cos(a)*(gap+4+b*13),z=made?6-i*(118/n):e.z+Math.sin(a)*(gap+4+b*13);if(!near(x,z,gap)&&!out.some(q=>Math.hypot(q.x-x,q.z-z)<6))out.push({x,z,k:c,i})}return{out,near}};
 function volcano(path,made,r,look,to){
  const {out,near}=around(path,made,r,20,8.5),ticks=[],spots=made?[[-27,-34],[27,-34],[-36,-62],[36,-62],[-46,-20],[46,-20]].filter(([x,z])=>!near(x,z,19)).slice(0,1):[[15.5,-41],[-24,-34]];
  for(const [n,[x,z]] of spots.entries()){
   const g=group(to,x,SEA-1,z),R=n?9:11.5,H=n?13:19,rough=geo('hillV'+n,()=>{const p=[];for(let i=0;i<=8;i++){const s=i/8;p.push(new T.Vector2(mix(R,R*.27,s**.62),s*H))}const q=new T.LatheGeometry(p,18),a=q.attributes.position;for(let i=0;i<a.count;i++){const an=Math.atan2(a.getZ(i),a.getX(i)),b=1+Math.sin(an*5)*.05+Math.sin(an*9+a.getY(i))*.025;a.setX(i,a.getX(i)*b);a.setZ(i,a.getZ(i)*b)}q.computeVertexNormals();return q});
   mesh(rough,toon('#6a3a48',{side:T.DoubleSide}),g);const rim=mesh(geo('craterRim',()=>new T.TorusGeometry(1,.16,8,24).rotateX(PI/2)),toon('#4a2836'),g,0,H,0,R*.285);const glow=mesh(puck(1,.1,.03),flat('#ffb52e'),g,0,H-.1,0,R*.27,1,R*.27);
   for(let k=0;k<6;k++){const a=k/6*TAU+.4,l=.35+((k*7)%5)*.11,pts=Array.from({length:7},(_,i)=>{const s=1-i/6*l,q=mix(R,R*.27,s**.62)*(1+Math.sin(a*5)*.05)+.12,b=a+Math.sin(i*1.3+k)*.07;return new T.Vector3(Math.cos(b)*q,s*H+.05,Math.sin(b)*q)});mesh(geo('flow'+n+k,()=>new T.TubeGeometry(new T.CatmullRomCurve3(pts),18,.3+(k%3)*.14,8)),flat(k%2?'#ff6a1a':'#ff8a1f'),g);mesh(small,flat('#ffd23f'),g,...pts[6].toArray(),.55+(k%3)*.15)}
   const puffs=Array.from({length:7},(_,i)=>mesh(ball,toon(i%2?'#8a5a6a':'#a87a84',{transparent:true,opacity:.9}),g,0,H,0)),bombs=Array.from({length:4},(_,i)=>lined(ball,flat(i%2?'#ff8a1f':'#ffd23f'),g,0,H,0,.45,.45,.45,.08));
   ticks.push(time=>{puffs.forEach((m,i)=>{const s=(time*.13+i/7)%1;m.position.set(Math.sin(i*2.4+s*2)*s*3.4,H+s*11,Math.cos(i*3.1)*s*2.4);m.scale.setScalar(.7+Math.sin(s*PI)*2.5)});bombs.forEach((m,i)=>{const s=(time*.36+i/4+n*.1)%1,a=i*1.9+Math.floor(time*.36+i/4+n*.1)*2.3,d=s*(R+2);m.position.set(Math.cos(a)*d,H+s*17-s*s*(17+H),Math.sin(a)*d);m.visible=m.position.y>.6});glow.scale.y=1+Math.sin(time*3)*.4})
  }
  for(const {x,z,k,i} of out){if(spots.some(([a,b])=>Math.hypot(a-x,b-z)<15))continue;const h=2.4+k*3.4;const g=group(to,x,SEA-.6,z);lined(geo('rock',()=>new T.DodecahedronGeometry(1,1)),toon('#4a2f3c'),g,0,h*.3,0,h*.8,h*.72,h*.7,.06).rotation.y=k*6;mesh(small,flat('#ff7a1f'),g,0,h*.96,0,h*.36,h*.12,h*.32);if(i%3===0)for(let j=0;j<3;j++){const c=mesh(cone,toon(['#5ef0bf','#8fe3ff','#b79bff'][(i+j)%3],{emissive:'#1d3a5a'}),g,(j-1)*h*.3,h*1.05,(j%2)*.4,h*.13,h*(.55+j*.12),h*.13);c.rotation.z=(1-j)*.25}}
  // شرر يطلع من اللافا.
  const N=46,sp=new T.InstancedMesh(small,flat('#ffd23f'),N),M=new T.Matrix4(),P=Array.from({length:N},()=>[r()*TAU,4+r()*26,r(),.05+r()*.09]);sp.frustumCulled=false;to.add(sp);
  ticks.push((time,p)=>{P.forEach(([a,d,o,s],i)=>{const k=(time*.12+o)%1;M.makeScale(s*(1-k),s*(1-k),s*(1-k));M.setPosition(p.x+Math.cos(a)*d+Math.sin(time+i)*.6,SEA+k*15,p.z+Math.sin(a)*d);sp.setMatrixAt(i,M)});sp.instanceMatrix.needsUpdate=true});
  return(time,p)=>{for(const f of ticks)f(time,p)}
 }
 function sweets(path,made,r,look,to){
  const {out}=around(path,made,r,24,8),spin=[],lol=()=>geo('lol',()=>new T.MeshToonMaterial({map:swirl,gradientMap:steps}));
  const cane=()=>geo('caneMat',()=>{const t=stripes.clone();t.repeat.set(7,1);t.needsUpdate=true;return new T.MeshToonMaterial({map:t,gradientMap:steps})}),hook=()=>geo('hook',()=>new T.TubeGeometry(new T.CatmullRomCurve3([[0,-9],[0,-4],[0,2],[0,5],[.5,6.6],[1.8,7.3],[3.1,6.6],[3.5,5]].map(([x,y])=>new T.Vector3(x,y,0))),44,.42,12));
  for(const {x,z,k,i} of out){
   const g=group(to,x,SEA,z),q=i%6;g.rotation.y=k*.8-.4;
   if(q===0){const h=8+k*5;mesh(tube,toon('#fff6ee'),g,0,h/2,0,.32,h,.32);const l=lined(tube,lol(),g,0,h+2.2,0,2.7,.8,2.7,.04);l.rotation.x=PI/2;spin.push(l)}
   else if(q===1){const c=lined(hook(),cane(),g,0,9,0,1,1,1,0);c.scale.setScalar(.85+k*.35)}
   else if(q===2){// آيس كريم
    const h=6+k*2;mesh(cone,geo('waffleMat',()=>{const t=paint('waffle',64,64,(c,w)=>{c.fillStyle='#e8a866';c.fillRect(0,0,w,w);c.strokeStyle='#b97a40';c.lineWidth=5;for(let j=-1;j<3;j++){c.beginPath();c.moveTo(j*32,0);c.lineTo(j*32+64,64);c.moveTo(j*32+64,0);c.lineTo(j*32,64);c.stroke()}});t.repeat.set(6,4);return new T.MeshToonMaterial({map:t,gradientMap:steps})}),g,0,h*.5,0,1.9,h,1.9).rotation.x=PI;['#ff8fc6','#fff6fb','#9df0d6'].forEach((c,j)=>lined(ball,toon(c),g,0,h+.8+j*1.7,0,2.1-j*.45,1.7-j*.3,2.1-j*.45,.06));mesh(small,toon('#ff3f5f'),g,0,h+6,0,.5)}
   else if(q===3){// دونات واقفة
    const d=group(g,0,3.2+k*1.5,0);d.rotation.y=k*2-1;lined(geo('donut',()=>new T.TorusGeometry(2.6,1.15,14,34)),toon('#e8a866'),d,0,0,0,1,1,1,.03);mesh(geo('icing',()=>new T.TorusGeometry(2.6,1.2,14,34,TAU)),toon(['#ff8fc6','#b79bff','#fff6fb'][i%3]),d,0,0,.14,.99,.99,.98);for(let j=0;j<14;j++){const a=j/14*TAU,m=mesh(slab(.16,.55,.14,.06,.05),flat(BOW[j%6]),d,Math.cos(a)*(2.5+(j%3)*.35),Math.sin(a)*(2.5+(j%3)*.35),1.3);m.rotation.z=j*1.7}}
   else if(q===4){// شجرة غزل البنات
    const h=5+k*3,c=toon(i%4?'#ffb3dc':'#bfe6ff');mesh(tube,toon('#fff6ee'),g,0,h/2,0,.3,h,.3);for(const [a,b,s] of [[0,1,2.3],[-1.7,0,1.6],[1.7,.1,1.6],[.3,2.4,1.5]])mesh(ball,c,g,a,h+b,0,s,s*.85,s)}
   else{// كب كيك
    lined(geo('cup',()=>new T.CylinderGeometry(2.3,1.7,2.6,18)),toon('#5fc3f5'),g,0,1.2,0,1,1,1,.03);for(let j=0;j<3;j++)lined(ball,toon(j%2?'#fff6fb':'#ff8fc6'),g,0,3+j*1.05,0,2.5-j*.7,1,2.5-j*.7,.05);mesh(small,toon('#ff3f5f'),g,0,5.9,0,.5)}
  }
  return time=>{for(const [i,l] of spin.entries())l.rotation.y=time*.5+i}
 }
 return{slide,gun,balloon,jet,volcano,sweets,flow(dt){const m=bow().map;if(m)m.offset.y=(m.offset.y+dt*.9)%1}}
}
