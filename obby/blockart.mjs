// رسم المكعبات: صورة وحدة لكل النقشات، ومجسم واحد مدموج للجزيرة كلها، والأشياء المرسومة (شجر وباب وفانوس) بنسخ.
import {T} from './kit.mjs';
import {KINDS,G,H,at,ROOF,idx} from '../play/isle.mjs';
const PI=Math.PI,TAU=PI*2,W=128,IN=112,PAD=8,COLS=8,ROWS=4;
const TOPS={grass:'grassTop'},NAMES=[...KINDS.filter(k=>'cgwr'.includes(k.shape)&&k.shape&&!/roof[123]/.test(k.id)).map(k=>k.id),'grassTop'],slot=id=>NAMES.indexOf(id);
const seed=s=>()=>{s=s*16807%2147483647;return s/2147483647};
function edge(c,a=.3){c.strokeStyle=`rgba(36,16,56,${a})`;c.lineWidth=7;c.strokeRect(2,2,IN-4,IN-4);c.strokeStyle='#ffffff70';c.lineWidth=5;c.beginPath();c.moveTo(9,IN-14);c.lineTo(9,9);c.lineTo(IN-14,9);c.stroke()}
const star=(c,x,y,r)=>{c.beginPath();for(let k=0;k<10;k++){const a=k/10*TAU-PI/2,q=k%2?r*.45:r;c.lineTo(x+Math.cos(a)*q,y+Math.sin(a)*q)}c.closePath();c.fill()};
const DRAW={
 grass(c){c.fillStyle='#a9703f';c.fillRect(0,0,IN,IN);const r=seed(7);c.fillStyle='#8f5a30';for(let i=0;i<12;i++){c.beginPath();c.arc(r()*IN,44+r()*60,3+r()*4,0,TAU);c.fill()}c.fillStyle='#6fd36a';c.beginPath();c.moveTo(0,0);c.lineTo(IN,0);c.lineTo(IN,30);for(let i=7;i>=0;i--)c.quadraticCurveTo((i+.5)*16,i%2?46:30,i*16,32);c.fill()},
 grassTop(c){c.fillStyle='#74d86d';c.fillRect(0,0,IN,IN);const r=seed(3);for(let i=0;i<16;i++){c.strokeStyle=i%2?'#58c05a':'#93ea86';c.lineWidth=4;const x=10+r()*92,y=16+r()*88;c.beginPath();c.moveTo(x-4,y-7);c.lineTo(x,y);c.lineTo(x+4,y-7);c.stroke()}},
 wood(c){c.fillStyle='#dc9a55';c.fillRect(0,0,IN,IN);for(let i=0;i<4;i++){c.fillStyle=i%2?'#e2a35f':'#d08c49';c.fillRect(i*28,0,28,IN)}c.fillStyle='#a5652f';for(let i=1;i<4;i++)c.fillRect(i*28-2,0,4,IN);c.strokeStyle='#b97538';c.lineWidth=3;for(const [x,y] of [[14,30],[42,78],[70,24],[98,66]]){c.beginPath();c.ellipse(x,y,5,13,0,0,TAU);c.stroke()}c.fillStyle='#7d4a22';for(let i=0;i<4;i++)for(const y of [8,IN-12]){c.beginPath();c.arc(i*28+14,y,3,0,TAU);c.fill()}},
 brick(c){c.fillStyle='#f4c9b4';c.fillRect(0,0,IN,IN);for(let j=0;j<4;j++)for(let i=-1;i<3;i++){c.fillStyle=(i+j)%3?'#dd6150':'#c94f41';c.beginPath();c.roundRect(i*56+(j%2?28:0)+3,j*28+3,50,22,5);c.fill()}},
 stone(c){c.fillStyle='#8f96ad';c.fillRect(0,0,IN,IN);for(const [x,y,w,h,q] of [[4,4,62,48,0],[70,4,38,30,1],[70,38,38,38,0],[4,56,40,52,1],[48,56,18,24,0],[48,84,60,24,1],[70,80,38,2,0]]){c.fillStyle=q?'#b7bed2':'#a5adc4';c.beginPath();c.roundRect(x,y,w,h,8);c.fill()}},
 sand(c){c.fillStyle='#f5d99c';c.fillRect(0,0,IN,IN);const r=seed(11);for(let i=0;i<34;i++){c.fillStyle=i%2?'#e3bf78':'#fff0c4';c.beginPath();c.arc(r()*IN,r()*IN,2+r()*2,0,TAU);c.fill()}},
 glass(c){c.fillStyle='#c9f3ff66';c.fillRect(0,0,IN,IN);c.strokeStyle='#ffffff';c.lineWidth=12;c.strokeRect(6,6,IN-12,IN-12);c.lineWidth=9;c.beginPath();c.moveTo(28,58);c.lineTo(58,28);c.moveTo(34,80);c.lineTo(80,34);c.stroke()},
 water(c){c.fillStyle='#45b9ff';c.fillRect(0,0,IN,IN);c.strokeStyle='#a6e6ff';c.lineWidth=7;c.lineCap='round';for(const [x,y] of [[14,30],[60,54],[20,84]]){c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+10,y-11,x+20,y);c.quadraticCurveTo(x+30,y+11,x+40,y);c.stroke()}},
 lamp(c){const g=c.createRadialGradient(56,56,8,56,56,74);g.addColorStop(0,'#fffbe0');g.addColorStop(.6,'#ffe27a');g.addColorStop(1,'#ffc03a');c.fillStyle=g;c.fillRect(0,0,IN,IN)},
 candy(c){c.fillStyle='#fff6fb';c.fillRect(0,0,IN,IN);c.fillStyle='#ff7fbe';for(let i=-2;i<4;i++){c.beginPath();c.moveTo(i*56,0);c.lineTo(i*56+28,0);c.lineTo(i*56+28+IN,IN);c.lineTo(i*56+IN,IN);c.fill()}},
 rainbow(c){['#ff5d73','#ff9f45','#ffe14d','#5fe08a','#58b8ff','#a678ff'].forEach((q,i)=>{c.fillStyle=q;c.fillRect(0,i*IN/6,IN,IN/6+1)})},
 gold(c){c.fillStyle='#ffc832';c.fillRect(0,0,IN,IN);c.fillStyle='#ffe98a';c.beginPath();c.moveTo(0,70);c.lineTo(70,0);c.lineTo(94,0);c.lineTo(0,94);c.fill();c.fillStyle='#fff6c4';star(c,78,76,18)},
 note(c){c.fillStyle='#b994ff';c.fillRect(0,0,IN,IN);c.fillStyle='#fff';for(const x of [38,72]){c.beginPath();c.ellipse(x,78,12,9,-.3,0,TAU);c.fill();c.fillRect(x+7,32,5,46)}c.fillRect(45,28,39,10)},
 jump(c){c.fillStyle='#4be3b0';c.fillRect(0,0,IN,IN);c.fillStyle='#fff';for(const y of [22,54]){c.beginPath();c.moveTo(56,y);c.lineTo(86,y+30);c.lineTo(68,y+30);c.lineTo(56,y+18);c.lineTo(44,y+30);c.lineTo(26,y+30);c.fill()}},
 choco(c){c.fillStyle='#7a4526';c.fillRect(0,0,IN,IN);for(const x of [8,60])for(const y of [8,60]){c.fillStyle='#9c6038';c.beginPath();c.roundRect(x,y,44,44,8);c.fill();c.fillStyle='#ffffff35';c.fillRect(x+7,y+6,24,5)}},
 night(c){const g=c.createLinearGradient(0,0,IN,IN);g.addColorStop(0,'#1f1a66');g.addColorStop(1,'#6a3fb0');c.fillStyle=g;c.fillRect(0,0,IN,IN);const r=seed(5);for(let i=0;i<9;i++){c.fillStyle=i%2?'#ffe99a':'#ffffff';star(c,12+r()*88,12+r()*88,5+r()*8)}},
 roof0(c){c.fillStyle='#e8473c';c.fillRect(0,0,IN,IN);for(let j=0;j<4;j++)for(let i=-1;i<4;i++){const x=i*37+(j%2?18:0),y=j*28;c.fillStyle=(i+j)%2?'#ff6a58':'#f4574a';c.beginPath();c.roundRect(x+1,y-10,35,36,[0,0,17,17]);c.fill();c.strokeStyle='#a82c28';c.lineWidth=4;c.stroke()}}
};
const plain=col=>c=>{c.fillStyle=col;c.fillRect(0,0,IN,IN);const g=c.createLinearGradient(0,0,0,IN);g.addColorStop(0,'#ffffff38');g.addColorStop(1,'#24103826');c.fillStyle=g;c.fillRect(0,0,IN,IN);c.fillStyle='#ffffff4a';c.beginPath();c.arc(56,56,27,0,TAU);c.fill();c.fillStyle=col;c.beginPath();c.arc(56,58,26,0,TAU);c.fill()};
// صورة النقشات: كل نقشة حولها حافة منها عشان ما تختلط الألوان من بعيد.
export function atlas(kit){return kit.geo('isAtlas',()=>{
 const cv=document.createElement('canvas');cv.width=COLS*W;cv.height=ROWS*W;const c=cv.getContext('2d'),t=document.createElement('canvas');t.width=t.height=IN;const q=t.getContext('2d');
 NAMES.forEach((id,i)=>{q.clearRect(0,0,IN,IN);const k=KINDS[at(id)];(DRAW[id]||plain(k.c))(q);if(!['water','glass'].includes(id))edge(q,['lamp','rainbow'].includes(id)?.2:.3);const x=i%COLS*W,y=Math.floor(i/COLS)*W;for(const [a,b] of [[0,0],[W-IN,0],[0,W-IN],[W-IN,W-IN],[PAD,0],[PAD,W-IN],[0,PAD],[W-IN,PAD]]){c.save();c.beginPath();c.rect(x,y,W,W);c.clip();c.clearRect(x+PAD,y+PAD,IN,IN);c.drawImage(t,x+a,y+b);c.restore()}c.clearRect(x+PAD,y+PAD,IN,IN);c.drawImage(t,x+PAD,y+PAD)});
 const m=new T.CanvasTexture(cv);m.colorSpace=T.SRGBColorSpace;m.anisotropy=4;return m})}
const uvOf=id=>{const i=slot(id),x=(i%COLS*W+PAD)/(COLS*W),y=1-(Math.floor(i/COLS)*W+PAD)/(ROWS*W);return[x,y,IN/(COLS*W),IN/(ROWS*W)]};
// كل وجه: اتجاهه، وزواياه الأربع، والجهتين اللي حوله لحساب الظل.
const FACES=[[[1,0,0],[[1,0,1],[1,0,0],[1,1,0],[1,1,1]]],[[-1,0,0],[[0,0,0],[0,0,1],[0,1,1],[0,1,0]]],[[0,1,0],[[0,1,1],[1,1,1],[1,1,0],[0,1,0]]],[[0,-1,0],[[0,0,0],[1,0,0],[1,0,1],[0,0,1]]],[[0,0,1],[[0,0,1],[1,0,1],[1,1,1],[0,1,1]]],[[0,0,-1],[[1,0,0],[0,0,0],[0,1,0],[1,1,0]]]],UV=[[0,0],[1,0],[1,1],[0,1]],SHADE=[1,.8,.66,.54];
const LIT=new Set(KINDS.map((k,i)=>k.glow||k.id==='lantern'?i:-1).filter(i=>i>0));
export const materials=kit=>({solid:kit.geo('isSolid',()=>new T.MeshToonMaterial({map:atlas(kit),vertexColors:true,gradientMap:kit.steps})),clear:kit.geo('isClear',()=>new T.MeshBasicMaterial({map:atlas(kit),vertexColors:true,transparent:true,depthWrite:false,side:T.DoubleSide})),water:kit.geo('isWater',()=>new T.MeshBasicMaterial({map:atlas(kit),vertexColors:true,transparent:true,opacity:.72,depthWrite:false})),glow:kit.geo('isGlow',()=>new T.MeshBasicMaterial({map:atlas(kit),vertexColors:true}))});
// مجسم الجزيرة: الوجوه اللي تنشاف بس. cut: اللي فوقه مخفي (لما يكون داخل البيت). night: اللمبات تنور اللي حولها.
export function buildBlocks(kit,I,{cut=H,night=false,floor=true}={}){
 const M=materials(kit),S={solid:[[],[],[],[],[]],clear:[[],[],[],[],[]],water:[[],[],[],[],[]],glow:[[],[],[],[],[]]},b=I.b,full=(x,y,z)=>{if(y<0)return floor;if(y>=cut||!I.in(x,y,z))return false;const k=b[idx(x,y,z)];return k>0&&KINDS[k].shape==='c'},lamps=[];
 if(night)for(let i=0;i<b.length;i++)if(LIT.has(b[i])){const y=Math.floor(i/G/G);if(y<cut)lamps.push([i%G+.5,y+.5,Math.floor(i/G)%G+.5])}
 // حول اللمبة أنور من باقي الليل.
 const light=(x,y,z,s)=>{if(!night||!lamps.length)return[s,s,s];let n=0;for(const l of lamps){const d=Math.abs(l[0]-x)+Math.abs(l[1]-y)+Math.abs(l[2]-z);if(d<6)n=Math.max(n,1-d/6)}return[s*(1+n*2.1),s*(1+n*1.55),s*(1+n*.7)]};
 const add=(q,pts,n,uv,tex,cols)=>{const[P,N,U,C,X]=q,o=P.length/3,[ux,uy,uw,uh]=tex;pts.forEach((p,i)=>{P.push(...p);N.push(...n);U.push(ux+uv[i][0]*uw,uy-uh+uv[i][1]*uh);C.push(...cols[i])});if(pts.length===3)X.push(o,o+1,o+2);else if(cols[0][1]+cols[2][1]<cols[1][1]+cols[3][1])X.push(o+1,o+2,o+3,o+1,o+3,o);else X.push(o,o+1,o+2,o,o+2,o+3)};
 for(let y=0;y<Math.min(H,cut);y++)for(let z=0;z<G;z++)for(let x=0;x<G;x++){
  const k=b[idx(x,y,z)];if(!k)continue;const K=KINDS[k],s=K.shape;if(!'cgwr'.includes(s))continue;
  if(s==='r'){const r=K.turn,rot=([a,e,c])=>{for(let i=0;i<r;i++)[a,c]=[c,1-a];return[x+a,y+e,z+c]},nr=([a,e,c])=>{for(let i=0;i<r;i++)[a,c]=[c,-a];return[a,e,c]},tex=uvOf('roof0'),n=nr([0,.7071,.7071]),c1=i=>light(x+.5,y+.5,z+.5,i);
   add(S.solid,[[0,0,1],[1,0,1],[1,1,0],[0,1,0]].map(rot),n,UV,tex,Array(4).fill(c1(1.06)));add(S.solid,[[1,0,1],[1,0,0],[1,1,0]].map(rot),nr([1,0,0]),[[0,0],[1,0],[1,1]],uvOf('white'),Array(3).fill(c1(.95)));add(S.solid,[[0,0,0],[0,0,1],[0,1,0]].map(rot),nr([-1,0,0]),[[0,0],[1,0],[0,1]],uvOf('white'),Array(3).fill(c1(.95)));
   const [bx,,bz]=nr([0,0,-1]);if(!full(x+bx,y,z+bz))add(S.solid,[[1,0,0],[0,0,0],[0,1,0],[1,1,0]].map(rot),nr([0,0,-1]),UV,uvOf('white'),Array(4).fill(c1(.95)));if(!full(x,y-1,z))add(S.solid,[[0,0,0],[1,0,0],[1,0,1],[0,0,1]].map(rot),[0,-1,0],UV,uvOf('wood'),Array(4).fill(c1(.7)));continue}
  const q=s==='g'?S.clear:s==='w'?S.water:K.glow?S.glow:S.solid;
  for(const [n,pts] of FACES){
   const X=x+n[0],Y=y+n[1],Z=z+n[2];if(full(X,Y,Z)||s!=='c'&&I.get(X,Y,Z)===k&&Y<cut)continue;if(s==='w'&&n[1]<0)continue;
   const tex=uvOf(TOPS[K.id]&&n[1]>0?TOPS[K.id]:TOPS[K.id]&&n[1]<0?'sand':K.id),cols=pts.map(p=>{
    let o=0;if(s==='c'&&!K.glow){const d=[0,1,2].filter(i=>!n[i]).map(i=>{const v=[0,0,0];v[i]=p[i]?1:-1;return v}),A=full(X+d[0][0],Y+d[0][1],Z+d[0][2]),B=full(X+d[1][0],Y+d[1][1],Z+d[1][2]),C=full(X+d[0][0]+d[1][0],Y+d[0][1]+d[1][1],Z+d[0][2]+d[1][2]);o=A&&B?3:A+B+C}
    return K.glow?[1,1,1]:light(x+p[0],y+p[1],z+p[2],SHADE[o])});
   add(q,pts.map(p=>[x+p[0],y+(s==='w'&&p[1]&&I.get(x,y+1,z)!==k?.86:p[1]),z+p[2]]),n,UV,tex,cols)
  }
 }
 const g=new T.Group;for(const [name,[P,N,U,C,X]] of Object.entries(S)){if(!X.length)continue;const o=new T.BufferGeometry;o.setAttribute('position',new T.Float32BufferAttribute(P,3));o.setAttribute('normal',new T.Float32BufferAttribute(N,3));o.setAttribute('uv',new T.Float32BufferAttribute(U,2));o.setAttribute('color',new T.Float32BufferAttribute(C,3));o.setIndex(X);const m=new T.Mesh(o,M[name]);m.renderOrder={solid:0,glow:0,water:2,clear:3}[name];g.add(m)}
 g.userData.faces=S.solid[4].length/6;return g
}
/* ---------- الأشياء المرسومة ---------- */
export const PROPS=['flower','tree','palm','fence','slime','flag','lantern','door'];
export function propOf(kit,id){
 const g=new T.Group,{mesh,lined,toon,flat,ball,small,cone,tube,pill,slab}=kit.low?{...kit,...kit.low()}:kit;
 ({
  flower(){mesh(tube,toon('#3fae5a'),g,0,.2,0,.035,.42,.035);for(let i=0;i<5;i++){const a=i/5*TAU;lined(small,toon('#ff7fbe'),g,Math.cos(a)*.14,.46+Math.sin(a)*.14,0,.1,.1,.06,.02)}mesh(small,toon('#ffd23f'),g,0,.46,.04,.09,.09,.06);for(const s of [-1,1]){const l=mesh(small,toon('#4fd06a'),g,s*.13,.14,0,.13,.05,.07);l.rotation.z=s*.5}},
  tree(){lined(tube,toon('#a5623a'),g,0,.5,0,.17,1,.17);lined(ball,toon('#3fbf6a'),g,0,1.55,0,.68,.62,.68);lined(ball,toon('#58d67c'),g,.26,2.05,.1,.42,.38,.42);for(const [x,y,z] of [[.4,1.5,.45],[-.45,1.7,.38],[-.1,1.25,.62],[.1,1.9,.5]])mesh(small,toon('#ff4f62'),g,x,y,z,.1)},
  palm(){for(let i=0;i<5;i++)lined(tube,toon(i%2?'#c98a50':'#b5763e'),g,i*i*.018,.28+i*.54,0,.15-i*.012,.56,.15-i*.012,.02);for(let i=0;i<7;i++){const a=i/7*TAU,q=new T.Group;q.position.set(.3,2.86,0);q.rotation.y=a;g.add(q);const l=lined(small,toon(i%2?'#4fc862':'#3aac52'),q,.62,-.08,0,.7,.06,.2,.02);l.rotation.z=-.34}for(const s of [-1,1])lined(small,toon('#7a4526'),g,.3+s*.16,2.66,.14,.13,.13,.13,.02)},
  fence(){for(const x of [-.32,0,.32]){lined(slab(.2,.12,.86,.03,.03),toon('#fff4e4'),g,x,.88,0);const t=mesh(cone,toon('#fff4e4'),g,x,.94,0,.11,.16,.07);t.rotation.y=PI/4}for(const y of [.32,.66])mesh(slab(1,.08,.12,.02,.02),toon('#ffd9ec'),g,0,y,-.05)},
  slime(){lined(ball,toon('#ffffff'),g,0,.27,0,.36,.29,.34,.03);for(const s of [-1,1]){mesh(small,flat('#24103c'),g,s*.12,.33,.29,.05,.075,.04)}const m=mesh(new T.TorusGeometry(.05,.014,5,10,PI),flat('#24103c'),g,0,.22,.335);m.rotation.z=PI},
  flag(){lined(tube,toon('#fff4e4'),g,-.3,.7,0,.045,1.4,.045,.015);mesh(small,toon('#ffd23f'),g,-.3,1.42,0,.08);lined(slab(.62,.05,.42,.04,.02),toon('#ff4f62'),g,.03,1.34,0,1,1,1,.02);mesh(kit.star,toon('#ffd23f'),g,.02,1.13,.05,.12)},
  lantern(){mesh(tube,toon('#8a5a24'),g,0,.05,0,.2,.08,.2);lined(tube,flat('#ffcf4a'),g,0,.36,0,.17,.5,.17,.02);for(let i=0;i<6;i++){const a=i/6*TAU;mesh(tube,toon('#c04a8a'),g,Math.cos(a)*.18,.36,Math.sin(a)*.18,.02,.52,.02)}lined(cone,toon('#c04a8a'),g,0,.74,0,.24,.26,.24,.02);const r=mesh(new T.TorusGeometry(.07,.02,6,14),toon('#ffd23f'),g,0,.93,0);r.rotation.y=.4},
  // الباب من مفصله، عشان ينفتح.
  door(){lined(slab(.92,.12,1.92,.06,.04),toon('#a5623a'),g,.46,1.94,0);for(const y of [.56,1.36])mesh(slab(.6,.05,.58,.05,.02),toon('#c98450'),g,.46,y+.29,.06);for(const y of [.56,1.36])mesh(slab(.6,.05,.58,.05,.02),toon('#c98450'),g,.46,y+.29,-.06);for(const s of [-1,1])mesh(small,toon('#ffd23f'),g,.8,.98,s*.11,.07)}
 })[id]?.();return g
}
// نسخ كثيرة من شي واحد، تكبر على قد العدد.
export function propSet(kit,to,id){let herd=null,cap=0,used=0;return{
 fit(n){if(n>cap){if(herd)for(const q of herd.sets){q.removeFromParent();q.geometry.dispose();q.dispose()}cap=Math.max(12,Math.ceil(n*1.5));herd=kit.herd(propOf(kit,id),cap,to)}for(let i=n;i<used;i++)herd.put(i,0,-60,0,0);used=n;return herd},
 get herd(){return herd}}}
