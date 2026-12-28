// أغراض البر المجسمة: الشاص، خيمة السدو، النار، الجمل، الصقر، والجربوع. تستخدمها الكشتة ومدينة السلايم.
import {T} from './kit.mjs';
const PI=Math.PI,TAU=PI*2,INK='#24103c',two=f=>[-1,1].map(f);
/* ---------- صور الأغراض ---------- */
const disc=(c,x,y,a,b,q)=>{c.fillStyle=q;c.beginPath();c.ellipse(x,y,a,b,0,0,TAU);c.fill()},poly=(c,q,...p)=>{c.fillStyle=q;c.beginPath();for(let i=0;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);c.closePath();c.stroke();c.fill()},rr=(c,q,x,y,w,h,r)=>{c.fillStyle=q;c.beginPath();c.roundRect(x,y,w,h,r);c.stroke();c.fill()};
export const ART={
 tent(c){poly(c,'#fff3dc',-46,34,-34,-6,0,-36,34,-6,46,34);poly(c,'#b3262e',-37,2,-34,-8,34,-8,37,2);poly(c,'#ffc96a',-14,34,0,4,14,34)},
 rug(c){rr(c,'#b3262e',-46,-20,92,44,6);c.fillStyle='#17131c';c.fillRect(-46,-10,92,6);c.fillRect(-46,10,92,6);c.fillStyle='#fff3dc';for(let i=0;i<6;i++){c.beginPath();c.moveTo(-40+i*16,2);c.lineTo(-32+i*16,-6);c.lineTo(-24+i*16,2);c.lineTo(-32+i*16,10);c.fill()}},
 seat(c){rr(c,'#3a7fd0',-44,-14,40,40,8);rr(c,'#ff8a2e',4,-14,40,40,8);c.fillStyle='#fff3dc';for(const x of [-24,24]){c.beginPath();c.moveTo(x-12,6);c.lineTo(x,-6);c.lineTo(x+12,6);c.lineTo(x,18);c.fill()}},
 wood(c){for(const [x,y] of [[-20,14],[20,14],[0,-14]]){rr(c,'#8a5a34',x-30,y-13,60,26,13);disc(c,x+18,y,12,12,INK);disc(c,x+18,y,9.500,9.500,'#e8b878');c.strokeStyle='#8a5a34';c.lineWidth=2;c.beginPath();c.arc(x+18,y,5,0,TAU);c.stroke();c.strokeStyle=INK;c.lineWidth=5}},
 coal(c){rr(c,'#d9b98a',-32,-30,64,64,12);poly(c,'#d9b98a',-26,-30,-14,-44,14,-44,26,-30);for(const [x,y,r] of [[-10,6,11],[10,8,12],[0,-8,10]]){disc(c,x,y,r,r*.85,'#2b2433');disc(c,x-3,y-3,3,2,'#8d8399')}},
 pot(c){rr(c,'#8d98ad',-34,-8,68,42,14);rr(c,'#b9c3d6',-40,-18,80,14,7);rr(c,'#5a6478',-8,-32,16,14,6);c.lineWidth=6;c.beginPath();c.arc(-42,10,9,1.500,4.800);c.stroke();c.beginPath();c.arc(42,10,9,-1.700,1.600);c.stroke()},
 lamp(c){rr(c,'#d9a02e',-24,26,48,12,5);rr(c,'#fff2a8',-18,-14,36,40,9);rr(c,'#d9a02e',-24,-24,48,12,6);disc(c,0,6,9,13,'#ff9f45');c.lineWidth=5;c.beginPath();c.arc(0,-26,14,PI,0);c.stroke()},
 food(c){rr(c,'#e33d3d',-42,-8,84,42,9);rr(c,'#fffaf0',-46,-24,92,20,9);rr(c,'#ffd23f',-10,-8,20,12,4)},
 water(c){rr(c,'#4fc0ff',-24,-16,48,54,12);rr(c,'#1f7fd0',-12,-36,24,16,5);disc(c,-8,10,5,14,'#ffffffa0')},
 kebab(c){c.lineWidth=7;c.strokeStyle='#8a5a34';c.beginPath();c.moveTo(-46,34);c.lineTo(46,-38);c.stroke();c.strokeStyle=INK;c.lineWidth=5;for(const [x,y,q] of [[-24,18,'#b5552e'],[-6,3,'#ff6b4a'],[12,-11,'#b5552e'],[29,-25,'#5fc04a']]){c.save();c.translate(x,y);c.rotate(-.66);rr(c,q,-11,-15,21,30,8);c.restore()}},
 marsh(c){c.lineWidth=7;c.strokeStyle='#8a5a34';c.beginPath();c.moveTo(-44,40);c.lineTo(8,-4);c.stroke();c.strokeStyle=INK;c.lineWidth=5;c.save();c.translate(12,-10);c.rotate(-.7);rr(c,'#fffaf0',-24,-19,48,38,13);c.fillStyle='#ffd9e6';c.beginPath();c.roundRect(-18,3,36,12,6);c.fill();c.restore()},
 corn(c){c.save();c.rotate(.5);rr(c,'#ffd23f',-16,-42,32,66,16);c.fillStyle='#e8a51a';for(let y=-32;y<18;y+=9)for(const x of [-8,0,8]){c.beginPath();c.arc(x,y,2.500,0,TAU);c.fill()}poly(c,'#5fc04a',-20,-4,-4,40,0,16);poly(c,'#4aa93a',20,-4,4,40,0,16);c.restore()},
 wing(c){c.save();c.rotate(-.6);rr(c,'#fff6e4',-46,-6,34,12,6);disc(c,-46,-7,8,8,INK);disc(c,-46,7,8,8,INK);disc(c,-46,-7,5.500,5.500,'#fff6e4');disc(c,-46,7,5.500,5.500,'#fff6e4');disc(c,10,0,35,27,INK);disc(c,10,0,31,23,'#c9702a');disc(c,2,-9,12,5,'#e8a25a');c.restore()},
 flake(c){c.lineWidth=17;const L=()=>{for(let i=0;i<3;i++){c.save();c.rotate(i*PI/3);c.beginPath();c.moveTo(0,-42);c.lineTo(0,42);for(const s of [-1,1]){c.moveTo(-12,s*36);c.lineTo(0,s*24);c.lineTo(12,s*36)}c.stroke();c.restore()}};L();c.lineWidth=8;c.strokeStyle='#6fd0ff';L()},
 truffle(c){disc(c,0,4,38,32,INK);disc(c,0,4,34,28,'#d9b184');disc(c,-10,-4,14,9,'#efd0a8');for(const [x,y] of [[14,10],[-6,18],[20,-6],[-22,10]])disc(c,x,y,4,3,'#a97b4c')}
};
export const artM=(kit,k)=>kit.geo('cpA'+k,()=>new T.MeshBasicMaterial({transparent:true,depthWrite:false,map:kit.paint('cpT'+k,128,128,c=>{c.translate(64,64);c.lineJoin='round';c.lineCap='round';c.lineWidth=5;c.strokeStyle=INK;ART[k](c)})}));
const sadu=kit=>kit.geo('cpSaduM',()=>new T.MeshToonMaterial({gradientMap:kit.steps,map:kit.paint('cpSadu',128,64,(c,w,h)=>{c.fillStyle='#b3262e';c.fillRect(0,0,w,h);c.fillStyle='#17131c';c.fillRect(0,0,w,9);c.fillRect(0,h-9,w,9);c.fillStyle='#fff3dc';for(let i=0;i<4;i++){c.beginPath();c.moveTo(i*32,32);c.lineTo(i*32+16,16);c.lineTo(i*32+32,32);c.lineTo(i*32+16,48);c.fill()}c.fillStyle='#ffb52e';for(let i=0;i<4;i++){c.beginPath();c.moveTo(i*32+8,32);c.lineTo(i*32+16,24);c.lineTo(i*32+24,32);c.lineTo(i*32+16,40);c.fill()}})}));
/* ---------- الشاص: مكشوف عشان يبين الطفل، وصندوقه ورا ---------- */
export function makeShas(kit,to){
 const {mesh,lined,toon,flat,slab,tube,small,ball}=kit,g=new T.Group,frame=new T.Group,body=new T.Group,low=kit.low(),cream=toon('#f3e2bd'),dark=toon('#33254d'),steel=toon('#c9d3e6'),wheels=[];to.add(g);g.add(frame);frame.add(body);
 lined(low.slab(1.9,4.3,.34,.2,.08),toon('#6b5a4a'),body,0,.86,0,1,1,1,.02);
 // المكينة قدام، والكبينة، والصندوق.
 lined(low.slab(1.78,1.35,.62,.16,.1),cream,body,0,1.42,1.42,1,1,1,.025);lined(low.slab(1.86,1.5,.5,.14,.08),cream,body,0,1.3,.1,1,1,1,.025);mesh(low.slab(1.9,1.52,.12,.1,.04),toon('#8a5a34'),body,0,1.02,.1);
 lined(low.slab(1.9,1.72,.16,.08,.05),cream,body,0,1,-1.36,1,1,1,.02);two(s=>lined(low.slab(.12,1.72,.5,.05,.04),cream,body,s*.9,1.42,-1.36,1,1,1,.02));for(const z of [-2.2,-.54])lined(low.slab(1.9,.12,.5,.05,.04),cream,body,0,1.42,z,1,1,1,.02);two(s=>mesh(low.slab(.14,3.9,.09,.03,.03),toon('#b3262e'),body,s*.93,1.18,-.1));
 // الوجه: شبك وليتات مدورة ودعامية.
 mesh(low.slab(1.2,.08,.36,.06,.03),dark,body,0,1.34,2.12);for(let i=-2;i<3;i++)mesh(low.slab(.07,.1,.3,.02,.02),steel,body,i*.22,1.32,2.14);two(s=>{const l=lined(tube,flat('#fff6c4'),body,s*.72,1.18,2.12,.17,.1,.17,.03);l.rotation.x=PI/2});lined(low.slab(2.05,.2,.2,.06,.05),steel,body,0,.86,2.24,1,1,1,.02);
 // الجامة وقوس الليتات فوق.
 const glass=mesh(low.slab(1.6,.06,.62,.12,.02),toon('#bfe9ff',{transparent:true,opacity:.5}),body,0,1.98,.82);glass.rotation.x=-.28;two(s=>lined(tube,dark,body,s*.84,1.9,-.56,.06,1.2,.06,.02));const bar=lined(tube,dark,body,0,2.48,-.56,.06,1.74,.06,.02);bar.rotation.z=PI/2;for(let i=-1.500;i<2;i++){const l=lined(ball,flat('#ffe58a'),body,i*.4,2.62,-.52,.14,.14,.1,.02);l.position.z+=.04}
 const seat=new T.Group;seat.position.set(0,1.18,-.05);frame.add(seat);mesh(low.slab(1.4,.3,.6,.1,.05),toon('#8a3f2a'),body,0,1.72,-.4);
 two(s=>[1.42,-1.36].forEach((z,i)=>{const q=new T.Group;q.position.set(s*.98,.56,z);g.add(q);const spin=new T.Group;q.add(spin);const r=lined(tube,dark,spin,0,0,0,.56,.42,.56,.03);r.rotation.z=PI/2;const h=mesh(tube,steel,spin,s*.2,0,0,.27,.08,.27);h.rotation.z=PI/2;for(let k=0;k<6;k++){const a=k/6*TAU,m=mesh(low.small,flat('#8d98ad'),spin,s*.25,Math.cos(a)*.16,Math.sin(a)*.16,.045);m.visible=true}lined(low.slab(.5,1.42,.14,.1,.05),toon('#d9c59a'),body,s*.96,1.24,z,1,1,1,.02);wheels.push({q,spin,front:!i})}));
 const spare=lined(tube,dark,body,0,1.32,-2.34,.46,.2,.46,.03);spare.rotation.x=PI/2;mesh(tube,steel,body,0,1.32,-2.45,.2,.04,.2).rotation.x=PI/2;
 const bed=new T.Group;bed.position.set(0,1.06,-1.36);frame.add(bed);kit.bake(body);for(const w of wheels)kit.bake(w.spin);
 return{g,body:frame,seat,bed,run(dt,v,turn,t){for(const w of wheels){w.spin.rotation.x+=v*dt/.56;if(w.front)w.q.rotation.y=turn*.7}frame.position.y=Math.sin(t*26)*.018*Math.min(1,v/6);frame.rotation.z=-turn*.12}}
}
/* ---------- خيمة تكبر قطعة قطعة: عواميد، قماش، ستارة ---------- */
export function makeTent(kit,to){
 const {mesh,lined,toon,flat}=kit,low=kit.low(),g=new T.Group,stage=[0,1,2].map(()=>{const s=new T.Group;g.add(s);return s}),lights=new T.Group;to.add(g);g.add(lights);
 const wood=toon('#8a5a34');for(const x of [-1.700,0,1.700])for(const z of [-1.200,1.200]){const h=x?1.75:2.6;lined(low.tube,wood,stage[0],x,h/2,z,.07,h,.07,.02)}for(const z of [-1.200,1.200])two(s=>{const b=mesh(low.tube,wood,stage[0],s*.85,2.18,z,.05,1.9,.05);b.rotation.z=s*-1.11});
 // السقف جملونين، والجوانب سدو.
 const cloth=toon('#fff3dc',{side:T.DoubleSide}),roof=kit.geo('cpRoof',()=>{const G=new T.BufferGeometry,p=[];const q=(a,b,c,d)=>p.push(...a,...b,...c,...a,...c,...d);two(s=>{const A=[s*2.250,1.52,-1.75],B=[s*2.250,1.52,1.75],C=[0,2.78,1.75],D=[0,2.78,-1.75];s>0?q(A,D,C,B):q(A,B,C,D)});G.setAttribute('position',new T.Float32BufferAttribute(p,3));G.computeVertexNormals();return G});
 mesh(roof,cloth,stage[1]);const ink=mesh(roof,kit.ink,stage[1],0,-.05,0,1.04,1.02,1.04);ink.renderOrder=-1;two(s=>{const m=mesh(kit.geo('cpHem',()=>new T.PlaneGeometry(3.5,.34)),sadu(kit),stage[1],s*2.23,1.5,0);m.rotation.y=s*PI/2;mesh(kit.geo('cpBall',()=>new T.SphereGeometry(1,10,8)),toon('#ffd23f'),stage[1],0,2.86,s*1.7,.12)});
 const back=mesh(kit.geo('cpGable',()=>{const s=new T.Shape;s.moveTo(-2,0);s.lineTo(2,0);s.lineTo(2,1.55);s.lineTo(0,2.66);s.lineTo(-2,1.55);return new T.ShapeGeometry(s)}),toon('#e8cfa0',{side:T.DoubleSide}),stage[2],0,0,-1.6);back.position.y=.02;two(s=>{const m=mesh(kit.geo('cpWall',()=>new T.PlaneGeometry(3.2,1.55)),toon('#f3dfb8',{side:T.DoubleSide}),stage[2],s*2,.78,0);m.rotation.y=s*PI/2;const w=mesh(kit.geo('cpBand',()=>new T.PlaneGeometry(3.2,.5)),sadu(kit),stage[2],s*2.03,.6,0);w.rotation.y=s*PI/2;const c=lined(low.pill,toon('#b3262e'),stage[2],s*1.62,.82,1.6,.24,.5,.13,.02);c.rotation.z=s*.1;mesh(low.tube,toon('#ffd23f'),stage[2],s*1.6,.62,1.6,.27,.09,.16)});mesh(low.slab(3.7,3,.05,.1,.02),sadu(kit),stage[2],0,.06,0);
 for(let i=0;i<9;i++){const u=i/8,x=-2.250+u*4.5;mesh(low.small,flat(['#ffd23f','#ff9f45','#ffe58a'][i%3]),lights,x,1.52+(1-Math.abs(u-.5)*2)*1.26-.08,1.82,.1)}
 stage.forEach(kit.bake);
 return{g,stage,lights,set(n,lamp){stage.forEach((s,i)=>s.visible=i<n);lights.visible=!!lamp&&n>1}}
}
/* ---------- النار: حطب وفحم وقدر، ولهب يتراقص ---------- */
export function makeFire(kit,to){
 const {mesh,lined,toon,flat,cone}=kit,low=kit.low(),g=new T.Group,wood=new T.Group,more=new T.Group,coal=new T.Group,pot=new T.Group,fire=new T.Group;to.add(g);g.add(wood,more,coal,pot,fire);
 for(let i=0;i<8;i++){const a=i/8*TAU;lined(low.small,toon(i%2?'#a89a94':'#8f827d'),g,Math.cos(a)*.72,.12,Math.sin(a)*.72,.2,.16,.18,.02).rotation.y=a}
 const log=(to,x,z,ry,rx=0,y=.2)=>{const m=lined(low.tube,toon('#7a4a2b'),to,x,y,z,.1,1,.1,.02);m.rotation.set(PI/2+rx,0,ry);return m};log(wood,0,0,.5);log(wood,0,0,-.6);log(wood,0,0,1.6,0,.32);log(more,.1,0,.9,.1,.42);log(more,-.1,0,-1,.1,.42);
 for(let i=0;i<7;i++)mesh(low.small,i%3?toon('#2b2433'):flat('#ff7a2e'),coal,Math.sin(i*2.1)*.34,.14,Math.cos(i*2.1)*.3,.13);
 for(let i=0;i<3;i++){const a=i/3*TAU+.5,m=mesh(low.tube,toon('#4a4458'),pot,Math.cos(a)*.45,.85,Math.sin(a)*.45,.035,1.8,.035);m.rotation.set(Math.sin(a)*-.5,0,Math.cos(a)*.5)}lined(low.ball,toon('#8d98ad'),pot,0,.98,0,.34,.27,.34,.03);mesh(low.tube,toon('#b9c3d6'),pot,0,1.14,0,.32,.06,.32);
 [wood,more,coal,pot].forEach(kit.bake);const fl=[['#ff7a2e',.34,.95],['#ffb52e',.24,.72],['#fff0a0',.14,.46]].map(([c,r,h])=>mesh(cone,flat(c),fire,0,h/2+.12,0,r,h,r)),glow=mesh(kit.geo('cpGlow',()=>new T.CircleGeometry(1,28).rotateX(-PI/2)),flat('#ffb04a',{transparent:true,opacity:.3,depthWrite:false}),g,0,.04,0,3);glow.renderOrder=1;
 return{g,wood,more,coal,pot,fire,glow,set(o){wood.visible=!!o.wood;more.visible=!!o.more;coal.visible=!!o.coal;pot.visible=!!o.pot;fire.visible=glow.visible=!!o.lit},tick(t){if(!fire.visible)return;fl.forEach((m,i)=>{m.scale.y=[.95,.72,.46][i]*(1+Math.sin(t*(9+i*3)+i)*.16);m.position.x=Math.sin(t*(7+i)+i)*.04;m.position.y=m.scale.y/2+.12});glow.scale.setScalar(3+Math.sin(t*8)*.12)}}
}
/* ---------- حيوانات البر ---------- */
export function makeCamel(kit,to){
 const {mesh,lined,toon,flat}=kit,low=kit.low(),g=new T.Group,c=toon('#d9a25e'),legs=[];to.add(g);lined(low.ball,c,g,0,1.5,0,.62,.55,.95,.03);lined(low.ball,c,g,0,2.02,-.05,.36,.42,.42,.03);mesh(low.slab(1.1,.7,.1,.1,.03),sadu(kit),g,0,2.04,.42);
 const neck=new T.Group;neck.position.set(0,1.55,.85);g.add(neck);const n=lined(low.pill,c,neck,0,.45,.25,.2,.46,.2,.02);n.rotation.x=.55;lined(low.ball,c,neck,0,1.12,.62,.25,.24,.38,.03);two(s=>{mesh(low.small,flat('#fff'),neck,s*.17,1.2,.76,.085);mesh(low.small,flat(INK),neck,s*.19,1.2,.82,.05);mesh(low.ball,c,neck,s*.2,1.34,.4,.07,.1,.05)});mesh(low.small,toon('#b07a3e'),neck,0,1.04,.96,.13,.09,.08);
 for(const [x,z] of [[-.34,.55],[.34,.55],[-.34,-.55],[.34,-.55]]){const l=new T.Group;l.position.set(x,1.3,z);g.add(l);lined(low.tube,c,l,0,-.62,0,.12,1.24,.12,.02);mesh(low.ball,toon('#8a5a34'),l,0,-1.22,.05,.17,.09,.2);legs.push(l)}
 return{g,neck,tick(t,v=1){legs.forEach((l,i)=>l.rotation.x=Math.sin(t*4+(i%3?PI:0))*.4*v);neck.rotation.x=Math.sin(t*2)*.08}}
}
export function makeFalcon(kit,to){
 const {mesh,lined,toon,flat,cone}=kit,low=kit.low(),g=new T.Group,b=toon('#7a5236'),w=toon('#f6e4c8');to.add(g);lined(low.ball,b,g,0,0,0,.24,.25,.42,.025);mesh(low.ball,w,g,0,-.08,.1,.19,.18,.3);lined(low.ball,b,g,0,.2,.34,.19,.19,.2,.02);mesh(low.ball,w,g,0,.13,.42,.13,.1,.12);const k=mesh(cone,toon('#ffb52e'),g,0,.15,.56,.06,.14,.05);k.rotation.x=1.9;two(s=>{mesh(low.small,flat('#ffd23f'),g,s*.1,.25,.48,.05);mesh(low.small,flat(INK),g,s*.11,.25,.515,.03)});
 const tail=mesh(low.slab(.3,.5,.05,.06,.02),b,g,0,.02,-.55),wing=two(s=>{const q=new T.Group;q.position.set(s*.18,.08,0);g.add(q);const m=lined(low.slab(.95,.42,.06,.18,.02),b,q,s*.5,0,-.04,1,1,1,.02);mesh(low.slab(.5,.16,.065,.08,.02),w,q,s*.55,.004,-.2);return q});
 return{g,tail,fly(t){wing.forEach((q,i)=>{const s=i?1:-1;q.scale.x=1;q.rotation.z=s*Math.sin(t*5)*.38;q.rotation.y=0})},rest(t){wing.forEach((q,i)=>{const s=i?1:-1;q.scale.x=.55;q.rotation.z=-s*.95;q.rotation.y=s*.5});g.rotation.z=Math.sin(t*1.5)*.05}}
}
export function makeJerboa(kit,to){
 const {mesh,lined,toon,flat,tube}=kit,low=kit.low(),g=new T.Group,b=new T.Group,c=toon('#e8bd84'),pink=toon('#ffb9b0');to.add(g);g.add(b);lined(low.ball,c,b,0,.42,0,.3,.32,.36,.03);mesh(low.ball,toon('#fff6e4'),b,0,.34,.14,.2,.22,.24);lined(low.ball,c,b,0,.74,.22,.24,.22,.25,.025);two(s=>{const e=lined(low.pill,c,b,s*.15,1.12,.12,.09,.17,.05,.02);e.rotation.z=-s*.22;const p=mesh(low.pill,pink,b,s*.15,1.12,.165,.05,.14,.02);p.rotation.z=-s*.22;mesh(low.small,flat(INK),b,s*.13,.8,.42,.055);mesh(low.small,flat('#fff'),b,s*.12,.82,.47,.02);const l=lined(low.ball,c,g,s*.2,.1,.06,.1,.08,.26,.02);l.userData.s=s;mesh(low.small,c,b,s*.14,.42,.32,.05,.1,.05)});mesh(low.small,toon('#ff8fa6'),b,0,.73,.47,.05,.04,.04);
 const tail=new T.Group;tail.position.set(0,.3,-.3);b.add(tail);const q=mesh(tube,c,tail,0,.12,-.42,.03,.9,.03);q.rotation.x=-1.25;lined(low.ball,toon('#3a2c22'),tail,0,.27,-.86,.1,.1,.16,.02);
 return{g,tick(t,v){const h=Math.abs(Math.sin(t*8))*v;b.position.y=h*.7;b.rotation.x=-h*.3;tail.rotation.x=Math.sin(t*8)*.3*v}}
}
