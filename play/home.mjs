// بيتي المجسم: القواعد. البيت مربعات نص متر، و(٠،٠) الزاوية اللي ورا على اليسار، فإذا كبر البيت يبقى كل شي بمكانه.
export const CELL=.5,MAX=30,SIZE=[[20,16,0],[24,18,0],[26,18,16],[28,20,20]],STANDS=[3,4,5,6],GROW=[40,80,120];
// kind: s ينحط على الأرض ويوقف الطريق، r ينداس عليه، k بالسقف. use: شنو يصير إذا ضغط عليه.
const row=(id,n,c,g,w,d,kind,use,gift)=>({id,n,c,g,w,d,kind,use,gift:!!gift});
// الترتيب ثابت لأنه ينحفظ: الزيادة بالآخر بس. أول ستة هم أثاث البيت القديم بنفس أسعاره.
export const ITEMS=[
 row('rug','سجادة الورود',25,0,7,5,'r',''),row('sofa','كنبة التوت',60,0,6,3,'s','sit'),row('tree','شجرة الليمون',45,0,3,3,'s','shake'),row('moon','مصباح القمر',85,0,2,2,'s','light'),row('sky','نجوم السقف',35,0,0,0,'k',''),row('fish','حوض الأسماك',120,0,5,2,'s','feed'),
 row('bed','السرير',0,0,4,6,'s','sleep',1),row('stand','منصة السلايم',0,0,2,2,'s','slime',1),row('plant','الوردة',20,0,2,2,'s','shake'),row('tv','التلفزيون',150,0,5,2,'s','tv'),row('piano','البيانو',200,0,5,3,'s','keys'),row('drums','الطبول',170,0,5,4,'s','pads'),
 row('tramp','النطاطة',180,0,6,6,'s','bounce'),row('slide','الزحليقة',220,0,3,8,'s','slide'),row('swing','المرجيحة',160,0,6,4,'s','swing'),row('pool','حوض الكور',240,0,7,6,'s','balls'),row('teddy','الدبدوب',90,0,3,3,'s','hug'),row('disco','أرض الرقص',300,0,6,6,'r','dance'),
 row('kennel','بيت الرفيق',70,0,4,4,'s','nap'),row('train','قطار البيت',190,0,8,8,'r','ride'),row('cake','طاولة الكيك',50,0,4,4,'s','cake'),row('fridge','الثلاجة',110,0,3,2,'s','snack'),row('bath','حوض الصابون',130,0,6,3,'s','bath'),row('tent','الخيمة',130,0,4,4,'s','hide'),
 row('scope','المنظار',140,0,3,3,'s','scope'),row('lava','مصباح الفقاعات',55,0,2,2,'s','light'),row('horse','حصان النجوم',0,10,3,5,'s','rock'),row('rocket','الصاروخ',0,18,4,4,'s','fly'),row('throne','كرسي الملك',0,25,4,4,'s','sit'),row('choco','نافورة الشوكولاتة',0,12,4,4,'s','treat')
];
export const at=id=>ITEMS.findIndex(q=>q.id===id),BED=at('bed'),STAND=at('stand'),SKY=at('sky');
// ألوان الجدار والأرض: أول ثلاثة ببلاش، والباقي بالذهب.
export const WALLS=[['خطوط',0],['سما وغيم',0],['ورد',0],['نجوم الليل',60],['قوس قزح',90],['غابة',120]],FLOORS=[['خشب',0],['مربعات',0],['بساط وردي',0],['رخام',60],['حلاو',90],['بحر',120]];
const AB='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_',clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export const CODE=/^(?:[\w-]{3}[0-3]){0,30}$/;
const hit=(a,b)=>a.x<b.x+b.w&&b.x<a.x+a.w&&a.z<b.z+b.d&&b.z<a.z+a.d;
export class Room{
 constructor({z=0,r='',f=0,w=0}={}){this.zone=clamp(z|0,0,3);this.floor=FLOORS[f]?f|0:0;this.wall=WALLS[w]?w|0:0;this.list=[];this.unpack(r)}
 get W(){return SIZE[this.zone][0]}get D(){return SIZE[this.zone][1]}get G(){return SIZE[this.zone][2]}
 // العرض كله: البيت، وجدار بينه وبين الحديقة، والحديقة.
 get all(){return this.G?this.W+1+this.G:this.W}
 get stands(){return STANDS[this.zone]}
 foot(q){const I=ITEMS[q.k],o=q.r%2;return{x:q.x,z:q.z,w:o?I.d:I.w,d:o?I.w:I.d}}
 get mat(){return{x:this.W/2-2,z:this.D-3,w:4,d:3}}
 // ينحط هني؟ داخل البيت أو داخل الحديقة، وما يركب على غيره، وما يسد الباب ولا القوس.
 ok(q,skip=null){
  const I=ITEMS[q.k];if(!I)return false;if(I.kind==='k')return true;const f=this.foot(q),out=f.x>this.W;
  if(!Number.isInteger(q.x)||!Number.isInteger(q.z)||f.x<0||f.z<0||f.z+f.d>this.D||(out?f.x+f.w>this.all:f.x+f.w>this.W))return false;
  if(I.kind==='s'&&(hit(f,this.mat)||this.G&&hit(f,{x:this.W-2,z:this.D/2-2,w:5,d:4})))return false;
  return!this.list.some(o=>o!==skip&&ITEMS[o.k].kind===I.kind&&hit(f,this.foot(o)))
 }
 count(k){return this.list.filter(q=>q.k===k).length}
 can(k){return!!ITEMS[k]&&this.list.length<MAX&&this.count(k)<(k===STAND?this.stands:1)}
 // أقرب مكان فاضي من المكان المطلوب.
 spot(k,x=this.W/2,z=this.D/2,skip=null,r=0){
  let best=null,far=1e9;if(ITEMS[k].kind==='k')return{k,x:0,z:0,r:0};
  for(let a=0;a<this.all;a++)for(let b=0;b<this.D;b++){const q={k,x:a,z:b,r},f=this.foot(q),d=(f.x+f.w/2-x)**2+(f.z+f.d/2-z)**2;if(d<far&&this.ok(q,skip)){far=d;best=q}}
  return best
 }
 // الجديد: أول شي بالنص، وإذا زحمة نلفه.
 put(k,x,z){if(!this.can(k))return null;const q=this.spot(k,x,z)||this.spot(k,x,z,null,1);if(q)this.list.push(q);return q}
 move(q,x,z){const was=[q.x,q.z];q.x=Math.round(x);q.z=Math.round(z);if(this.ok(q,q))return true;[q.x,q.z]=was;return false}
 turn(q){const f=this.foot(q),cx=f.x+f.w/2,cz=f.z+f.d/2,was={...q};q.r=(q.r+1)%4;const n=this.foot(q);q.x=Math.round(cx-n.w/2);q.z=Math.round(cz-n.d/2);if(this.ok(q,q))return true;const s=this.spot(q.k,cx,cz,q,q.r);if(s&&(s.x-was.x)**2+(s.z-was.z)**2<50){q.x=s.x;q.z=s.z;return true}Object.assign(q,was);return false}
 away(q){const i=this.list.indexOf(q);if(i>=0)this.list.splice(i,1);return i>=0}
 pack(){return this.list.map(q=>AB[q.k]+AB[q.x]+AB[q.z]+q.r).join('')}
 // اللي مو مفهوم أو ما له مكان ينشال، والباقي يبقى.
 unpack(s){
  this.list=[];if(typeof s!=='string'||!CODE.test(s))return this;
  for(let i=0;i<s.length;i+=4){const[k,x,z]=[0,1,2].map(j=>AB.indexOf(s[i+j])),q={k,x,z,r:+s[i+3]};if(this.can(k)&&this.ok(q))this.list.push(q)}
  return this
 }
 /* المكان بالمتر: نص البيت (٠،٠)، والحديقة على اليمين. */
 mx(x){return(x-this.W/2)*CELL}mz(z){return(z-this.D/2)*CELL}cx(x){return x/CELL+this.W/2}cz(z){return z/CELL+this.D/2}
 mid(q){const f=this.foot(q);return{x:this.mx(f.x+f.w/2),z:this.mz(f.z+f.d/2),w:f.w*CELL,d:f.d*CELL,a:q.r*Math.PI/2}}
 // قريب من القطعة ومن قدامها: وين يوقف قبل ما يستخدمها.
 walls(){const w=this.W*CELL/2,d=this.D*CELL/2,l=[];if(this.G){const x=w+.25,o=1.6;l.push({x,z:-(d+o)/2,w:.5,d:d-o},{x,z:(d+o)/2,w:.5,d:d-o})}return l}
 solids(){return[...this.walls(),...this.list.filter(q=>ITEMS[q.k].kind==='s').map(q=>{const m=this.mid(q);return{x:m.x,z:m.z,w:m.w-.12,d:m.d-.12,q}})]}
}
// بيت قديم أو ما انفتح للحين: نرتب له أثاثه اللي شراه بمكانه القديم تقريباً.
export function fromOld(h={}){
 const z=clamp(h.zone|0,0,3),R=new Room({z}),old=[[8,9],[8,0],[0,0],[14,0],[0,0],[13,5]],owned=(h.decor|0)&63;
 R.list.push(...[{k:BED,x:0,z:R.D-7,r:0}].filter(q=>R.ok(q)));
 for(let k=0;k<6;k++)if(owned&1<<k){const n=(h.layout?.[k]|0)-1,[x,y]=n>=0?[(n%3+.5)*R.W/3,(Math.floor(n/3)+.5)*R.D/3]:[old[k][0]+ITEMS[k].w/2,old[k][1]+ITEMS[k].d/2];R.put(k,x,y)}
 for(let i=0;i<R.stands;i++)R.put(STAND,R.W-1,1+i*3);
 return R
}
// للصورة القديمة المسطحة بالساحات: أي قطع من الستة الأوائل محطوطة، وبأي مربع من تسعة.
export function toOld(R){let decor=0;const layout=[0,0,0,0,0,0];for(const q of R.list)if(q.k<6){decor|=1<<q.k;if(ITEMS[q.k].kind!=='k'){const f=R.foot(q);layout[q.k]=1+clamp(Math.floor((f.z+f.d/2)/R.D*3),0,2)*3+clamp(Math.floor((f.x+f.w/2)/R.W*3),0,2)}}return{decor,layout}}

/* ---------- الحركة ---------- */
export const BODY=.32,SPEED=4.4,HOP=5.6,FALL=17;
export class House{
 constructor(room,{slot=0,order=[0]}={}){this.slot=slot;this.order=order;this.use(room);const i=Math.max(0,order.indexOf(slot));this.p={x:(i-(order.length-1)/2)*.9,z:room.D*CELL/2-.7,a:Math.PI,y:0,vy:0,v:0};this.on=null}
 use(room){this.room=room;this.solid=room.solids();if(this.p)this.free()}
 free(){const p=this.p;for(let i=0;i<6&&this.push();i++);if(this.push(true)){const[x,z]=this.clear(p.x,p.z);p.x=x;p.z=z}}
 // يطلعه من الجدران والأثاث. test: بس يشوف إذا هو داخل شي.
 push(test=false){
  const p=this.p,R=this.room,w=R.W*CELL/2,d=R.D*CELL/2,right=R.G?R.mx(R.all):w;let any=false;const x=p.x,z=p.z;p.x=clamp(p.x,-w+BODY,right-BODY);p.z=clamp(p.z,-d+BODY,d-BODY);
  for(const s of this.solid){const dx=p.x-s.x,dz=p.z-s.z,qx=s.w/2+BODY-Math.abs(dx),qz=s.d/2+BODY-Math.abs(dz);if(qx<=1e-4||qz<=1e-4||s.q&&p.y>.75)continue;any=true;if(test)break;if(qx<qz)p.x+=Math.sign(dx||1)*qx;else p.z+=Math.sign(dz||1)*qz}
  if(test){p.x=x;p.z=z}return any
 }
 inside(x,z,pad=BODY){const R=this.room,w=R.W*CELL/2,d=R.D*CELL/2;return x>-w+pad&&x<(R.G?R.mx(R.all):w)-pad&&Math.abs(z)<d-pad&&!this.solid.some(s=>Math.abs(x-s.x)<s.w/2+pad&&Math.abs(z-s.z)<s.d/2+pad)}
 clear(x,z){let best=[0,this.room.D*CELL/2-.7],far=1e9;for(let a=.5;a<this.room.all;a++)for(let b=.5;b<this.room.D;b++){const u=this.room.mx(a),v=this.room.mz(b),k=(u-x)**2+(v-z)**2;if(k<far&&this.inside(u,v)){far=k;best=[u,v]}}return best}
 // أقرب شي ينلعب فيه.
 near(reach=1.15){let best=null,far=reach;if(this.on||this.p.y>.05)return null;for(const q of this.room.list){const I=ITEMS[q.k];if(!I.use)continue;const m=this.room.mid(q),dx=Math.max(0,Math.abs(this.p.x-m.x)-m.w/2),dz=Math.max(0,Math.abs(this.p.z-m.z)-m.d/2),d=Math.hypot(dx,dz)+(I.kind==='r'?.35:0);if(d<far){far=d;best=q}}return best}
 enter(q){this.on={q,id:ITEMS[q.k].id,use:ITEMS[q.k].use,t:0,n:0};this.p.v=0;this.p.y=this.p.vy=0}
 leave(){const o=this.on;if(!o)return;this.on=null;const m=this.room.mid(o.q),a=m.a,[x,z]=ITEMS[o.q.k].kind==='r'&&this.inside(this.p.x,this.p.z)?[this.p.x,this.p.z]:this.clear(m.x+Math.sin(a)*(m.w+m.d)/3,m.z+Math.cos(a)*(m.w+m.d)/3);this.p.x=x;this.p.z=z;this.p.a=a}
 hop(){const p=this.p;if(this.on)return false;if(p.y<=0){p.vy=HOP;p.y=1e-3;p.air=1;return'hop'}if(p.air===1){p.vy=HOP*.92;p.air=2;return'flip'}return false}
 step(dt,input){
  const p=this.p;if(this.on){this.on.t+=dt;p.v=0;return}
  const px=p.x,pz=p.z;
  const go=Math.min(1,Math.hypot(input.x,input.z));p.v=0;
  if(go>.12){const v=SPEED*go,n=Math.hypot(input.x,input.z);p.x+=input.x/n*v*dt;p.z+=input.z/n*v*dt;p.v=v;const a=Math.atan2(input.x,input.z);p.a+=Math.atan2(Math.sin(a-p.a),Math.cos(a-p.a))*(1-Math.exp(-dt*14))}
  if(p.y>0||p.vy){p.vy-=FALL*dt;p.y+=p.vy*dt;if(p.y<=0){p.y=p.vy=0;p.air=0;this.free()}}
  // بين قطعتين متلاصقتين: يوقف مكانه بدل ما ينحشر.
  for(let i=0;i<3&&this.push();i++);if(p.y<=.75&&this.push(true)){p.x=px;p.z=pz;if(this.push(true))this.free()}
 }
 // مكاني للربع: وين أنا، وشنو أستخدم، وكم سلايم لقيت، وجزء من ترتيب البيت إذا البيت بيتي.
 pack(score,got,part=[]){const p=this.p,o=this.on;return[Math.round(p.x*50),Math.round(p.z*50),Math.round(p.a*100)%629,o?this.room.list.indexOf(o.q)+1:0,o?Math.round(o.t*10)%9999:Math.round(p.y*50),got,...part]}
 static read(d){if(!Array.isArray(d)||d.length<6||!d.every(Number.isInteger))return null;return{x:clamp(d[0]/50,-12,22),z:clamp(d[1]/50,-8,8),a:d[2]/100,on:clamp(d[3],0,MAX)-1,y:d[3]?0:clamp(d[4]/50,0,3),t:d[3]?Math.abs(d[4])/10:0,got:d[5],part:d.slice(6)}}
}

/* ---------- البيت مع الربع: ندوّر السلايمات الصغار ---------- */
// بيت صاحب الغرفة ينرسل قطعة قطعة: [رقم الجزء، كم جزء، أربع أرقام]. كل قطعة أثاث برقمين.
export function parcels(R,tints=[]){
 const n=[R.zone*1000+R.floor*10+R.wall,...tints.slice(0,6).map(c=>c|0)];while(n.length<7)n.push(0);for(const q of R.list)n.push(q.k*4+q.r,q.x*64+q.z);
 const list=[],all=Math.ceil(n.length/8);for(let i=0;i<all;i++)list.push([i,all,...n.slice(i*8,i*8+8)]);return list
}
export class Mail{
 constructor(){this.got=[];this.all=0}
 add(p){if(!Array.isArray(p)||p.length<3||p[1]<1||p[1]>9||p[0]<0||p[0]>=p[1])return null;if(this.done)return null;this.all=p[1];this.got[p[0]]=p.slice(2);for(let i=0;i<this.all;i++)if(!this.got[i])return null;this.done=true;
  const n=this.got.flat(),h=n[0],R=new Room({z:Math.floor(h/1000),f:Math.floor(h/10)%100,w:h%10});for(let i=7;i+1<n.length;i+=2){const q={k:n[i]>>2,r:n[i]&3,x:n[i+1]>>6,z:n[i+1]&63};if(R.can(q.k)&&R.ok(q))R.list.push(q)}
  return{room:R,tints:n.slice(1,7)}}
}
// السلايمات تطلع بنفس الأماكن وبنفس الترتيب عند الكل، والأول اللي يلمسها ياخذها.
export const OUT=4,TOUCH=.85,PAY=10;
export class Hunt{
 constructor(house,rand){const free=[];for(let a=1;a<house.room.all;a++)for(let b=1;b<house.room.D;b++){const x=house.room.mx(a),z=house.room.mz(b);if(house.inside(x,z,.45)&&Math.hypot(x,z-house.room.D*CELL/2)>2)free.push([x,z])}
  // كل وحدة بعيدة عن اللي قبلها، والأحسن تكون لازقة بالأثاث كأنها متخبية.
  this.spots=[];for(let i=0;i<240;i++){let best=[0,0],top=-1;for(let k=0;k<6;k++){const f=free[Math.floor(rand()*free.length)];if(!f)continue;const far=Math.min(4,...this.spots.slice(1-OUT).map(q=>Math.hypot(q[0]-f[0],q[1]-f[1]))),v=far+(house.inside(f[0],f[1],.95)?0:1.2);if(v>top){top=v;best=f}}this.spots.push(best)}
  this.gone=new Set;this.mine=0}
 get out(){const l=[];for(let i=0;l.length<OUT&&i<this.spots.length;i++)if(!this.gone.has(i))l.push(i);return l}
 touch(p){for(const i of this.out){const[x,z]=this.spots[i];if(p.y<1&&Math.hypot(p.x-x,p.z-z)<TOUCH){this.gone.add(i);this.mine++;this.seq=[...(this.seq||[]),i].slice(-2);return i}}return-1}
 // آخر اثنين أخذتهم برقم واحد، عشان يختفون عند ربعي.
 code(){const s=this.seq||[];return s.length?(s.at(-1)+1)*250+(s.length>1?s[0]+1:0):0}
 hear(n){for(const i of[Math.floor(n/250)-1,n%250-1])if(i>=0&&i<this.spots.length)this.gone.add(i)}
}
