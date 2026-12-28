// جزيرتي: قواعد البناء بالمكعبات. الجزيرة شبكة ثابتة ٢٨×٢٨×١٤، واللي ينبني عليه مربع بنصها يكبر مع التكبير، فما يتحرك شي من مكانه.
// الرسم بـobby/isle.mjs. ما فيه كتابة ولا أسماء: مكعبات بس.
export const G=28,H=14,MAX=2600,LONG=6000,SIZE=[16,20,24,28],GROW=[120,250,450];
// shape: c مكعب، g شفاف، w ماي، r سقف مايل (٤ جهات)، d باب، p شي مرسوم. tall: كم خانة يسد فوقه.
const row=(id,shape,c,o={})=>({id,shape,c,solid:!'wdt'.includes(shape),...o});
// الترتيب ثابت لأنه ينحفظ: الزيادة بالآخر بس. الصفر هوا.
export const KINDS=[{id:'air',shape:'',c:'',solid:false},
 row('grass','c','#6fd36a'),row('wood','c','#d9944e'),row('brick','c','#d9604a'),row('stone','c','#a9b0c4'),row('red','c','#ff4f62'),row('yellow','c','#ffd23f'),row('blue','c','#3fa2ff'),row('white','c','#fbf7ff'),row('green','c','#2fbf71'),row('pink','c','#ff8ccb'),
 row('orange','c','#ff9238'),row('purple','c','#9a63f2'),row('black','c','#3b3350'),row('sand','c','#f3d694'),row('glass','g','#bff0ff'),row('lamp','c','#ffe680',{glow:1}),row('candy','c','#ff9ecb'),row('rainbow','c','#a6e06a'),row('gold','c','#ffc21f'),row('note','c','#c9a2ff'),
 row('jump','c','#5ef0bf'),row('water','w','#4fc3ff'),row('choco','c','#8a5230'),row('night','c','#33277a',{glow:1}),
 row('roof0','r','#ff5a4a',{turn:0}),row('roof1','r','#ff5a4a',{turn:1}),row('roof2','r','#ff5a4a',{turn:2}),row('roof3','r','#ff5a4a',{turn:3}),
 row('door0','d','#a5623a',{turn:0}),row('door1','d','#a5623a',{turn:1}),row('dtop','t','#a5623a'),
 row('flower','p','#ff7fbe',{solid:false}),row('tree','p','#3fbf6a',{tall:2}),row('palm','p','#58c86a',{tall:3}),row('fence','p','#fff4e4'),row('slime','p','#5ef0bf',{solid:false}),row('flag','p','#ff4f62',{solid:false}),row('lantern','p','#ffb52e',{solid:false})
];
export const at=id=>KINDS.findIndex(k=>k.id===id),ROOF=at('roof0'),DOOR=at('door0'),DTOP=at('dtop'),WATER=at('water'),JUMP=at('jump'),NOTE=at('note'),SLIME=at('slime'),LAMP=at('lamp'),LANTERN=at('lantern'),GLASS=at('glass');
// اللي يختاره الطفل: كل ما بنى أكثر انفتح له أكثر.
export const NEED=[0,30,80,160,280,450,700,1000],OPEN=[['wood','brick','red','yellow','blue','white','grass','glass','roof0','door0','flower','tree'],['green','pink','lamp'],['orange','purple','water','fence'],['jump','palm','black'],['slime','stone','sand'],['note','candy','lantern'],['rainbow','choco','flag'],['gold','night']];
export const level=n=>NEED.filter(x=>n>=x).length-1,palette=n=>OPEN.slice(0,level(n)+1).flat();
const AB='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_',clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export const CODE=/^[\w-]{0,6000}$/;
export const idx=(x,y,z)=>(y*G+z)*G+x,cell=i=>[i%G,Math.floor(i/G/G),Math.floor(i/G)%G];
// لفة ربع دائرة للسقف والباب.
export const spin=(k,r)=>{const q=KINDS[k];return q.shape==='r'?ROOF+(q.turn+r)%4:q.shape==='d'?DOOR+(q.turn+r)%2:k};
export class Isle{
 constructor(code='',grow=0){this.b=new Uint8Array(G*G*H);this.n=0;this.grow=clamp(grow|0,0,3);this.unpack(code)}
 get size(){return SIZE[this.grow]}get off(){return(G-this.size)/2}
 in(x,y,z){return x>=0&&z>=0&&y>=0&&x<G&&z<G&&y<H}
 mine(x,y,z){const o=this.off;return y>=0&&y<H&&x>=o&&z>=o&&x<G-o&&z<G-o}
 get(x,y,z){return this.in(x,y,z)?this.b[idx(x,y,z)]:0}
 set(i,k){const was=this.b[i];if(was===k)return was;this.n+=(k?1:0)-(was?1:0);this.b[i]=k;return was}
 // شنو يتغير إذا حط هالمكعب هني؟ قايمة [خانة، نوع]، أو لا شي إذا ما يصير.
 put(x,y,z,k,yaw=0){
  if(!KINDS[k]||!k||k===DTOP||!this.mine(x,y,z)||this.get(x,y,z)||this.n>=MAX)return null;const s=KINDS[k].shape;
  if(s==='r'||s==='d'){const r=((Math.round(yaw/(Math.PI/2))%4)+4)%4;k=s==='r'?ROOF+r:DOOR+r%2}
  if(s==='d'){if(y+1>=H||this.get(x,y+1,z))return null;return[[idx(x,y,z),k],[idx(x,y+1,z),DTOP]]}
  return[[idx(x,y,z),k]]
 }
 wipe(x,y,z){
  const k=this.get(x,y,z);if(!k||!this.mine(x,y,z))return null;const l=[[idx(x,y,z),0]];
  if(KINDS[k].shape==='d'&&this.get(x,y+1,z)===DTOP)l.push([idx(x,y+1,z),0]);if(k===DTOP&&KINDS[this.get(x,y-1,z)].shape==='d')l.push([idx(x,y-1,z),0]);return l
 }
 // ينحفظ بالتكرار: نوع وكم مرة ورا بعض. أكبر من الحد ما ينبني زيادة.
 pack(){let s='';const b=this.b;let end=b.length;while(end&&!b[end-1])end--;for(let i=0;i<end;){let j=i+1;while(j<end&&b[j]===b[i]&&j-i<2048)j++;const n=j-i-1;s+=AB[b[i]]+(n<32?AB[n]:AB[32+(n>>6)]+AB[n&63]);i=j}return s}
 unpack(s){
  this.b.fill(0);this.n=0;if(typeof s!=='string'||!CODE.test(s))return this;
  for(let i=0,p=0;p+1<s.length&&i<this.b.length;){const k=AB.indexOf(s[p++]);let n=AB.indexOf(s[p++]);if(n>=32){if(p>=s.length)break;n=(n-32)*64+AB.indexOf(s[p++])}for(n++;n--&&i<this.b.length;i++)if(k&&KINDS[k]&&this.n<MAX){this.b[i]=k;this.n++}}
  return this
 }
 // نفس الشي بأرقام للغرفة: كل رقم نوع وكم مرة.
 runs(){const l=[],b=this.b;let end=b.length;while(end&&!b[end-1])end--;for(let i=0;i<end;){let j=i+1;while(j<end&&b[j]===b[i]&&j-i<1999)j++;l.push(b[i]*2000+j-i);i=j}return l}
 fromRuns(l){this.b.fill(0);this.n=0;let i=0;for(const v of l){const k=Math.floor(v/2000);let n=v%2000;for(;n-->0&&i<this.b.length;i++)if(k&&KINDS[k]&&this.n<MAX){this.b[i]=k;this.n++}}return this}
 /* ---------- المشي ---------- */
 // ارتفاع اللي يوقف عليه داخل الخانة عند هالنقطة: المكعب كامل، والسقف مايل.
 high(k,u,v){const q=KINDS[k];if(!q.solid)return 0;if(q.shape!=='r')return 1;return[1-v,1-u,v,u][q.turn]}
 // الشجرة تسد الخانات اللي فوقها.
 solid(x,y,z){const k=this.get(x,y,z);if(KINDS[k].solid)return k;for(let d=1;d<3;d++){const q=KINDS[this.get(x,y-d,z)];if(q.tall>d)return this.get(x,y-d,z)}return 0}
 // أعلى شي يصدمه الجسم بهالمكان، أو -١.
 bump(x,y,z,r=BODY,h=TALL){
  let top=-1;for(let a=Math.floor(x-r);a<=Math.floor(x+r);a++)for(let c=Math.floor(z-r);c<=Math.floor(z+r);c++)for(let e=Math.max(0,Math.floor(y));e<=Math.floor(y+h-1e-4)&&e<H;e++){const k=this.solid(a,e,c);if(!k)continue;const t=e+this.high(k,clamp(x-a,0,1),clamp(z-c,0,1));if(t>y+1e-3&&t>top)top=t}
  return top
 }
 // الأرض اللي تحته.
 floor(x,y,z,r=BODY){
  let top=0;for(let a=Math.floor(x-r);a<=Math.floor(x+r);a++)for(let c=Math.floor(z-r);c<=Math.floor(z+r);c++)for(let e=Math.min(H-1,Math.floor(y+.02));e>=0;e--){const k=this.solid(a,e,c);if(!k)continue;const t=e+this.high(k,clamp(x-a,0,1),clamp(z-c,0,1));if(t<=y+.02){if(t>top)top=t;break}}
  return top
 }
 // تحت سقف؟ أول مكعب فوق راسه.
 roof(x,y,z){for(let e=Math.floor(y+1.3);e<H;e++){const k=this.get(Math.floor(x),e,Math.floor(z));if(KINDS[k].solid&&!KINDS[k].tall)return e}return 0}
 // شعاع من الكاميرا: أول خانة فيها شي (أو من القايمة also)، أو الأرض. cut: اللي فوقه مخفي.
 ray(ox,oy,oz,dx,dy,dz,{cut=H,also=null,far=120}={}){
  let x=Math.floor(ox),y=Math.floor(oy),z=Math.floor(oz),n=[0,0,0],t=0;const sx=Math.sign(dx),sy=Math.sign(dy),sz=Math.sign(dz),ax=Math.abs(1/dx),ay=Math.abs(1/dy),az=Math.abs(1/dz);
  let tx=dx?(dx>0?x+1-ox:ox-x)*ax:1e9,ty=dy?(dy>0?y+1-oy:oy-y)*ay:1e9,tz=dz?(dz>0?z+1-oz:oz-z)*az:1e9;
  for(let i=0;i<260&&t<far;i++){
   if(y<0){const q=-oy/dy;return{ground:true,x:Math.floor(ox+dx*q),y:-1,z:Math.floor(oz+dz*q),n:[0,1,0],t:q}}
   if(y<cut&&this.in(x,y,z)){if(also?.has(idx(x,y,z)))return{x,y,z,n,t,also:true,k:this.get(x,y,z)};if(this.get(x,y,z))return{x,y,z,n,t,k:this.get(x,y,z)}}
   if(tx<ty&&tx<tz){x+=sx;t=tx;tx+=ax;n=[-sx,0,0]}else if(ty<tz){y+=sy;t=ty;ty+=ay;n=[0,-sy,0]}else{z+=sz;t=tz;tz+=az;n=[0,0,-sz]}
   if(dy>=0&&y>H+30)break
  }
  return null
 }
}
export const BODY=.27,TALL=1.35,SPEED=4.6,HOP=8.2,STEP=7.1,PAD=13.6,FALL=22;
export class Walker{
 constructor(isle,x=G/2,z=G/2+isle.size/2-1){this.isle=isle;Object.assign(this,{x,z,y:isle.floor(x,H,z),vy:0,a:Math.PI,v:0,air:0,ground:true,pad:-1});this.free()}
 // محشور داخل مكعب (انحط عليه مثلاً): يطلع فوقه.
 free(){for(let i=0;i<H+2;i++){const t=this.isle.bump(this.x,this.y,this.z);if(t<0)return i>0;this.y=t}return true}
 jump(){if(this.air>1)return false;const flip=this.air===1;this.vy=flip?HOP*.92:HOP;this.air++;this.ground=false;return flip?'flip':'hop'}
 slide(nx,nz){
  const I=this.isle,t=I.bump(nx,this.y,nz);if(t<0){this.x=nx;this.z=nz;return true}
  const up=t-this.y;if(up<.42&&I.bump(nx,t,nz)<0){this.x=nx;this.z=nz;this.y=t;return true}
  // درجة: ينط عليها بروحه.
  if(this.ground&&up<=1.02&&I.bump(nx,t+.01,nz)<0&&I.bump(this.x,t+.01,this.z)<0){this.vy=STEP;this.ground=false;this.auto=true}
  return false
 }
 step(dt,mx,mz,on=()=>{}){
  const I=this.isle,go=Math.min(1,Math.hypot(mx,mz)),wet=I.get(Math.floor(this.x),Math.floor(this.y+.35),Math.floor(this.z))===WATER;this.v=0;
  if(go>.12){
   const v=SPEED*go*(wet?.65:1),l=Math.hypot(mx,mz),a=Math.atan2(mx,mz),ox=this.x,oz=this.z,lim=I.off-1.1;
   const nx=clamp(this.x+mx/l*v*dt,lim,G-lim),nz=clamp(this.z+mz/l*v*dt,lim,G-lim);this.slide(nx,this.z);this.slide(this.x,nz);
   this.v=Math.hypot(this.x-ox,this.z-oz)/dt;this.a+=Math.atan2(Math.sin(a-this.a),Math.cos(a-this.a))*(1-Math.exp(-dt*14))
  }
  if(wet){this.vy+=((I.get(Math.floor(this.x),Math.floor(this.y+1.05),Math.floor(this.z))===WATER?2.6:-.2)-this.vy)*Math.min(1,dt*5);this.air=0;this.wet=true}else{this.vy=Math.max(-26,this.vy-FALL*dt);this.wet=false}
  const was=this.ground,down=I.floor(this.x,this.y,this.z);let y=this.y+this.vy*dt;
  if(this.vy<=0&&(y<=down||was&&!wet&&this.y-down<.42)){
   const hard=this.vy;y=down;this.vy=0;this.ground=true;this.air=0;this.auto=false;
   const k=I.get(Math.floor(this.x),Math.ceil(down)-1,Math.floor(this.z)),i=idx(Math.floor(this.x),Math.max(0,Math.ceil(down)-1),Math.floor(this.z));
   if(k===JUMP&&down%1===0){this.vy=PAD;this.ground=false;this.air=1;on('pad')}
   else if(k===NOTE){if(this.pad!==i)on('note',i)}else if(!was&&hard<-9)on('land');this.pad=k===NOTE?i:-1
  }else{this.ground=false;if(!was||this.vy>0||this.y-down>.42)this.pad=-1;if(this.vy>0&&I.bump(this.x,y,this.z)>=0){this.vy=0;y=this.y}}
  this.y=y;if(!this.air&&!this.ground&&!wet&&!this.auto)this.air=1;
  const k=I.get(Math.floor(this.x),Math.floor(this.y+.3),Math.floor(this.z)),s=k===SLIME?idx(Math.floor(this.x),Math.floor(this.y+.3),Math.floor(this.z)):-1;if(s>=0&&this.hug!==s)on('slime',s);this.hug=s
 }
}

/* ---------- الخطط الجاهزة: صورة، والطفل يكملها بإصبعه ---------- */
function plan(id,e,f){const m=new Map,K=Object.fromEntries(KINDS.map((k,i)=>[k.id,i])),P={
  set(x,y,z,k){k?m.set(x+','+y+','+z,[x,y,z,K[k]]):m.delete(x+','+y+','+z)},
  box(x,y,z,w,h,d,k){for(let a=0;a<w;a++)for(let b=0;b<h;b++)for(let c=0;c<d;c++)P.set(x+a,y+b,z+c,k)},
  walls(x,y,z,w,h,d,k){for(let b=0;b<h;b++)for(let a=0;a<w;a++)for(let c=0;c<d;c++)if(!a||!c||a===w-1||c===d-1)P.set(x+a,y+b,z+c,k)},
  door(x,y,z,k='door0'){P.set(x,y,z,k);P.set(x,y+1,z,'dtop')}};f(P);
 const l=[...m.values()].sort((a,b)=>a[1]-b[1]||a[2]-b[2]||a[0]-b[0]);return{id,e,cells:l,w:1+Math.max(...l.map(c=>c[0])),h:1+Math.max(...l.map(c=>c[1])),d:1+Math.max(...l.map(c=>c[2]))}}
// الواجهة دايم على z الكبير: من جهة الطفل. roof0 عالي من ورا، roof2 عالي من قدام.
export const PLANS=[
 plan('house','🏠',P=>{P.box(0,0,0,7,1,6,'wood');P.walls(0,1,0,7,3,6,'white');for(const x of [0,6])for(const z of [0,5])P.box(x,1,z,1,3,1,'red');P.door(3,1,5);for(const x of [1,5])P.set(x,2,5,'glass');for(const z of [2,3])for(const x of [0,6])P.set(x,2,z,'glass');P.set(3,2,0,'glass');
  for(let i=0;i<3;i++)for(let x=0;x<7;x++){P.set(x,4+i,i,'roof2');P.set(x,4+i,5-i,'roof0');if(x===0||x===6)for(let z=i+1;z<5-i;z++)P.set(x,4+i,z,'white')}P.set(3,3,1,'lamp');P.set(1,1,1,'slime')}),
 plan('slime','🫠',P=>{const c=[4,4],r=[4.5,4.6,4.4,3.9,3.1,1.8];r.forEach((q,y)=>{for(let x=0;x<9;x++)for(let z=0;z<9;z++)if(Math.hypot(x-c[0],(z-c[1])*1.12)<q-.1)P.set(x,y,z,'green')});for(let y=0;y<5;y++)for(let x=1;x<8;x++)for(let z=1;z<7;z++)if(Math.hypot(x-4,(z-4)*1.12)<r[y]-1.6)P.set(x,y,z,'');
  for(const x of [2,5]){for(const a of [0,1])for(const y of [2,3]){let z=8;while(z>4&&!P.has?.(x+a,y,z)&&Math.hypot(x+a-4,(z-4)*1.12)>=r[y]-.1)z--;P.set(x+a,y,z,'white')}}for(const [x,q] of [[3,3],[5,5]]){let z=8;while(z>4&&Math.hypot(q-4,(z-4)*1.12)>=r[2]-.1)z--;P.set(x,2,z,'black')}P.set(4,6,4,'flower')}),
 plan('boat','⛵',P=>{for(let x=1;x<9;x++)for(let z=0;z<4;z++)if(x<8||z>0&&z<3)P.set(x,0,z,'wood');for(let x=0;x<10;x++)for(const z of [0,3])if(x<9)P.set(x,1,z,'wood');for(const z of [1,2]){P.set(0,1,z,'wood');P.set(9,1,z,'wood')}for(const z of [0,3])P.set(0,2,z,'yellow');P.box(0,2,1,1,1,2,'yellow');P.set(10,2,1,'yellow');P.set(10,2,2,'yellow');P.set(9,2,1,'yellow');P.set(9,2,2,'yellow');
  for(let y=1;y<7;y++)P.set(4,y,1,'wood');for(let y=3;y<6;y++)for(let x=5;x<5+(6-y)*1+1;x++)P.set(x,y,1,'white');P.set(4,7,1,'flag');P.set(2,1,2,'slime')}),
 plan('rocket','🚀',P=>{const T=(y,k)=>{for(let x=1;x<4;x++)for(let z=1;z<4;z++)if(x!==2||z!==2)P.set(x,y,z,k)};P.box(1,0,1,3,1,3,'black');for(let y=1;y<6;y++)T(y,y===3?'blue':'white');P.door(2,1,3);P.set(2,4,3,'glass');P.box(1,6,1,3,1,3,'red');P.set(2,7,2,'red');P.set(1,7,2,'roof3');P.set(3,7,2,'roof1');P.set(2,7,1,'roof2');P.set(2,7,3,'roof0');P.set(2,8,2,'lamp');for(const [x,z] of [[0,2],[4,2],[2,0]]){P.set(x,0,z,'red');P.set(x,1,z,'red')}}),
 plan('car','🚗',P=>{for(const x of [1,6])for(const z of [0,3])P.set(x,0,z,'black');P.box(0,1,0,8,1,4,'red');P.box(2,2,0,4,1,4,'glass');P.box(2,3,0,4,1,4,'red');for(const z of [0,3])P.set(0,1,z,'lamp');P.box(3,2,1,2,1,2,'');P.set(3,2,1,'slime')}),
 plan('play','🛝',P=>{P.box(0,0,0,3,3,3,'yellow');P.box(0,0,1,2,2,2,'');P.set(0,3,0,'fence');P.set(1,3,0,'fence');P.set(2,3,0,'fence');P.set(0,3,1,'fence');for(let i=0;i<3;i++){P.box(1,0,3+i,1,2-i,1,'blue');P.set(1,2-i,3+i,'roof0')}P.box(4,0,0,4,1,4,'white');P.box(5,0,1,2,1,2,'water');P.set(4,0,6,'jump');P.set(6,0,6,'jump');P.set(0,0,7,'flower');P.set(2,0,7,'flower')}),
 plan('tower','🗼',P=>{P.box(0,0,0,5,1,5,'stone');for(let y=1;y<9;y++)P.walls(1,y,1,3,1,3,y%4<2?'red':'white');P.door(2,1,3);P.set(2,1,2,'jump');P.box(0,9,0,5,1,5,'white');P.set(2,9,2,'');for(let i=0;i<5;i++)for(const [x,z] of [[i,0],[i,4],[0,i],[4,i]])P.set(x,10,z,'fence');for(const x of [1,3])for(const z of [1,3])P.set(x,10,z,'yellow');P.box(1,11,1,3,1,3,'lamp');P.set(2,12,2,'flag')}),
 plan('castle','🏰',P=>{P.walls(1,0,1,9,4,8,'stone');for(let x=1;x<10;x+=2)for(const z of [1,8])P.set(x,4,z,'stone');for(let z=3;z<8;z+=2)for(const x of [1,9])P.set(x,4,z,'stone');for(const x of [0,9])for(const z of [0,8]){P.box(x,0,z,2,6,2,'purple');P.set(x,6,z,'yellow');P.set(x+1,6,z+1,'yellow');P.set(x+1,6,z,'flag')}
  P.set(5,0,8,'');P.set(5,1,8,'');P.door(5,0,8);for(const x of [3,7])P.set(x,1,8,'glass');P.box(4,0,3,3,1,1,'red');P.box(4,1,3,3,1,1,'gold');P.set(5,1,3,'slime');P.set(2,3,2,'lamp');P.set(8,3,2,'lamp')})
];
// يلف الخطة ربع لفة كل مرة.
export function turned(p,r){r=((r%4)+4)%4;let l=p.cells,w=p.w,d=p.d;for(let i=0;i<r;i++){l=l.map(([x,y,z,k])=>[z,y,w-1-x,spin(k,1)]);[w,d]=[d,w]}return{cells:l,w,d,h:p.h}}
// الخطة على الجزيرة: وين تنحط، وكم باقي، والقطعة الجاية.
export class Ghost{
 constructor(isle,n,x,z,r=0){this.isle=isle;this.n=n;this.r=r;this.set(x,z)}
 set(x,z){this.x=x;this.z=z;const t=turned(PLANS[this.n],this.r);this.w=t.w;this.d=t.d;this.cells=t.cells.map(([a,b,c,k])=>[idx(x+a,b,z+c),k]).sort((a,b)=>a[0]-b[0]);this.bit=Math.max(3,Math.ceil(this.cells.length/20));return this}
 // مكان فاضي: كله داخل الأرض وما فيه شي تحته.
 static fits(isle,n,x,z,r){const t=turned(PLANS[n],r),o=isle.off;if(x<o||z<o||x+t.w>G-o||z+t.d>G-o)return false;return t.cells.every(([a,b,c])=>!isle.get(x+a,b,z+c))}
 static find(isle,n,cx,cz,r=0){
  let best=null,far=1e9;const t=turned(PLANS[n],r),o=isle.off;for(let x=o;x+t.w<=G-o;x++)for(let z=o;z+t.d<=G-o;z++){const q=(x+t.w/2-cx)**2+(z+t.d/2-cz)**2;if(q<far&&Ghost.fits(isle,n,x,z,r)){far=q;best=[x,z]}}
  return best&&new Ghost(isle,n,best[0],best[1],r)
 }
 get left(){return this.cells.filter(([i,k])=>this.isle.b[i]!==k)}
 get fresh(){return this.cells.every(([i])=>!this.isle.b[i])}
 // اللي ينبني بالضغطة الجاية: من تحت لفوق، والباب مع راسه.
 next(){const l=this.left,q=l.slice(0,this.bit);for(const [i,k] of [...q]){const up=i+G*G;if(KINDS[k].shape==='d'&&!q.some(c=>c[0]===up)){const t=l.find(c=>c[0]===up);if(t)q.push(t)}}return q}
}

/* ---------- البناء مع الربع ---------- */
// كل خانة ياخذها آخر واحد غيّرها، فالترتيب ما يهم وما يضيع شي إذا طاح النت شوي.
// ممنوع: صاحبي ما يمسح ولا يغيّر اللي بنيته قبل اللعب.
export const EDITS=6,BACK=3,BASE=22,WIDE=5+3+EDITS*2+BACK*2+2+BASE;
export class Crew{
 constructor(isle,{slot=0,owner=true}={}){this.isle=isle;this.slot=slot;this.owner=owner;this.keep=isle.b.slice();this.at=new Map;this.log=[];this.seen=0;this.spin=0;this.host=null}
 // قاعدة الجزيرة من صاحبها.
 begin(host){this.host=host;this.keep=this.isle.b.slice()}
 may(i,slot){return!this.keep[i]||slot===this.host}
 apply(i,k,t,slot){
  if(!Number.isInteger(i)||i<0||i>=G*G*H||!KINDS[k]||!this.isle.mine(...cell(i))||!this.may(i,slot))return false;
  const was=this.at.get(i),v=t*8+slot;if(was!==undefined&&was>=v)return false;this.at.set(i,v);return this.isle.set(i,k)!==k
 }
 mine(l,time){const t=clamp(Math.floor(time*4),0,1249);return l.filter(([i,k])=>{if(!this.may(i,this.slot))return false;const was=this.at.get(i),q=was===undefined?t:Math.max(t,Math.floor(was/8)+1);this.apply(i,k,q,this.slot);this.log.push([i,k*1250+Math.min(1249,q)]);return true}).length}
 // آخر تغييراتي، ومعاها شوي من القديمة بالدور للي فاته شي.
 pack(){const l=this.log,fresh=l.slice(this.seen,this.seen+EDITS);this.seen+=fresh.length;const old=[];for(let i=0;i<BACK&&l.length;i++)old.push(l[this.spin++%l.length]);const out=[...fresh,...old].flat();return[fresh.length+old.length,...out]}
 get busy(){return this.seen<this.log.length}
 hear(l,slot){let any=0;for(let i=0;i+1<l.length;i+=2)if(this.apply(l[i],Math.floor(l[i+1]/1250),l[i+1]%1250,slot))any++;return any}
}
// القاعدة تنرسل بأجزاء: [رقم الجزء، كم جزء، أرقام].
export function parcels(isle){const n=[isle.grow,...isle.runs()],all=Math.ceil(n.length/BASE);return Array.from({length:all},(_,i)=>[i,all,...n.slice(i*BASE,i*BASE+BASE)])}
export class Mail{constructor(){this.got=[]}add(p){if(!Array.isArray(p)||p.length<3||p[1]<1||p[1]>400||p[0]<0||p[0]>=p[1]||this.done)return null;this.got[p[0]]=p.slice(2);for(let i=0;i<p[1];i++)if(!this.got[i])return null;this.done=true;const n=this.got.slice(0,p[1]).flat(),I=new Isle('',n[0]);I.fromRuns(n.slice(1));return I}}
