// بيت الأسرار: القواعد. غرف ورا بعض، كل غرفة لغز بالصور وبابها مقفول. ما فيه خسارة، والحل يبقى محفوظ لين تطلع.
// كل غرفة تقدمها «بتات» تزيد بس (mask)، فإذا لعبوا مع بعض ينجمع شغلهم كلهم بدون ما أحد يمسح شغل الثاني.
// tests/secret.mjs يلعب كل المراحل.
export const W=9,D=9.6,GAP=1.9,BODY=.34,SPEED=4.5,WALL=.5,HOLD=.36,SURE=.85,ROOMS=5,PTS=20;
export const KIND={k:'key',h:'hold',p:'pics',t:'tune',g:'path',s:'sort',z:'shade',c:'count'};
// ثلاثين مرحلة: كل كلمة غرفة: النوع وصعوبته، وd غرفة ظلمة، وm يحفظ الصورة.
export const MAP=['k1','h1','s1 k1','p1 h1','t1 k2','g1 s1','c1 p1 h1','s2 t1','h2 g1','c1 p2 k3',
 'z1 t2','k2d h2','g2 s2 c2','p2 z1 h2','t2m k3 g2','c2 h3 p2','z2 p3 k3','g2m s3 t2','h3 c2d z2','p3 t3m k4 h2',
 'z2 g3 c3','h3 s3 t3','k4d p3 z3','g3m c3 h4','t3m p4 k4','s4 c3d k5 h3','g3m h4 z3','p4 t4m c4 k4d','k5d g4m h4 s4','h4 z4 t4m g4m k5'].map(s=>s.split(' '));
export const HIDE=8,FACES=[['🍎','🍌','🍇','🍓','🥕','🌽'],['🐱','🐰','🐸','🦁','🐼','🐥'],['⭐','🌙','☀️','🌈','☁️','⚡'],['🚗','🚀','⛵','🚲','🎈','🚂']],SHADES=['🍎','🌙','⭐','🐟','🔑','👑','🦋','🚗','🍦','☂️'],THINGS=6;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),span=n=>Array.from({length:n},(_,i)=>i);
const mixed=(r,l)=>{const a=[...l];for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
/* ---------- بناء الغرف: x يمين ويسار من النص، وv كم بعيد عن بابها ---------- */
const WALLS_=[[-3.7,1.9],[-3.7,3.9],[-3.7,5.9],[-3.7,7.9],[3.7,1.9],[3.7,3.9],[3.7,5.9],[3.7,7.9]],MID=[[-1.7,5],[1.7,5]];
const MAKE={
 key(o,lv,r){
  const n=[3,4,5,6,8][lv-1],locks=[1,1,1,2,3][lv-1],spots=mixed(r,n>6?[...WALLS_,...MID]:mixed(r,WALLS_).slice(0,n-1).concat([MID[Math.floor(r()*2)]])).slice(0,n);
  // بآخر المراحل نفس الشكل بألوان مختلفة، فينتبه للون.
  const kinds=lv>4?(a=>span(n).map(i=>a[i>>1]))(mixed(r,span(HIDE))):mixed(r,span(HIDE)).slice(0,n),cols=mixed(r,span(6));
  o.things=spots.map(([x,v],i)=>({x,v,k:kinds[i],c:cols[lv>4?(i&1)*3+(i>>1)%3:i%6],key:-1}));mixed(r,span(n)).slice(0,locks).forEach((i,j)=>{o.things[i].key=j});
  o.clue=lv>1;o.n=locks;o.solids=o.things.map(t=>({x:t.x,v:t.v,w:1,d:1}))
 },
 hold(o,lv,r,P){
  const two=P?P.n>2:false,plan=P?[[1],[two?2:1]]:[[[1]],[[1],[1]],[[2],[1]],[[1],[2]]][lv-1],cols=mixed(r,span(5)),at=plan.length>1?[3.4,6.5]:[5];
  o.gates=[];o.plates=[];o.levers=[];let from=0;
  plan.forEach(([need],g)=>{
   const v=at[g],mid=g?5.6:(from+v)/2+.25,side=r()<.5?-1:1,xs=mixed(r,[-3.2,-1.5,1.5,3.2]).sort((a,b)=>need>1?Math.sign(a)*side-Math.sign(b)*side:0);
   for(let i=0;i<need;i++)o.plates.push({x:xs[i],v:mid,c:cols[g],g});
   // زر لونه غير: ما يفتح شي.
   if(!P&&lv>1&&(g||lv>2))o.plates.push({x:xs[need],v:mid,c:cols[3+g],g:-1});
   o.gates.push({v,c:cols[g],need});o.levers.push({x:side*2.6,v:v+(g||plan.length<2?1.7:.95),c:cols[g]});from=v
  });
  o.crate=!P&&plan.some(([n])=>n>1)?{x:-Math.sign(o.plates[0].x)*3.4,v:1.1}:null;o.n=plan.length;
  o.solids=o.gates.flatMap((g,i)=>[...[-1,1].map(s=>({x:s*(W/2+GAP/2)/2,v:g.v,w:W/2-GAP/2,d:.3})),{x:0,v:g.v,w:GAP,d:.3,gate:i}])
 },
 pics(o,lv,r,P){
  const n=[2,3,4,5][lv-1],m=[3,3,4,5][lv-1],set=FACES[Math.floor(r()*FACES.length)],faces=mixed(r,set).slice(0,m);o.faces=faces;
  o.pillars=span(n).map(i=>{const want=Math.floor(r()*m);return{x:(i-(n-1)/2)*(n>4?1.62:1.8),v:5.2,want,now:(want+1+Math.floor(r()*(m-1)))%m}});
  // بأول المراحل الصورة الصح تثبت بروحها.
  o.lock=lv<3||!!P;o.n=n;o.solids=o.pillars.map(p=>({x:p.x,v:p.v,w:.95,d:.95}))
 },
 tune(o,lv,r){
  const n=[3,4,5,6][lv-1],len=[3,4,5,6][lv-1],spots={3:[[-2.6,5],[0,5],[2.6,5]],4:[[-2,3.5],[2,3.5],[-2,6.5],[2,6.5]],5:[[-2.7,3.2],[2.7,3.2],[0,4.9],[-2.7,6.6],[2.7,6.6]],6:[[-2.8,3.4],[0,3.4],[2.8,3.4],[-2.8,6.4],[0,6.4],[2.8,6.4]]}[n],cols=mixed(r,span(6));
  o.pads=spots.map(([x,v],i)=>({x,v,c:cols[i]}));o.seq=[];for(let i=0;i<len;i++){let k;do k=Math.floor(r()*n);while(k===o.seq[i-1]||i===2&&n>2&&k===o.seq[0]);o.seq.push(k)}o.n=len;o.solids=[]
 },
 path(o,lv,r){
  const cols=5,rows=[4,4,5,5][lv-1],turns=[1,2,3,5][lv-1];o.g={x0:-3.75,v0:1.7,w:1.5,h:1.4,cols,rows};let best;
  // درب متصل من تحت لفوق، ويلف على قد الصعوبة.
  for(let k=0;k<60;k++){const way=[];let c=Math.floor(r()*cols),bends=0;for(let q=0;q<rows;q++){way.push([c,q]);if(q<rows-1&&r()<.75){const dir=c===0?1:c===cols-1?-1:r()<.5?-1:1,go=1+Math.floor(r()*(lv>2?3:2));for(let i=0;i<go&&c+dir>=0&&c+dir<cols;i++){c+=dir;way.push([c,q])}bends++}}const gap=Math.abs(way.length-rows-turns);if(!best||gap<best.gap)best={way,gap};if(!gap)break}
  o.way=best.way;o.safe=new Set(o.way.map(([c,q])=>c+q*cols));o.n=1;o.solids=[]
 },
 sort(o,lv,r,P,shade){
  const n=[2,3,4,5][lv-1],odd=lv>3?1:0,ids=mixed(r,span(shade?SHADES.length:6)).slice(0,Math.min(n+odd,shade?9:6)),bowls=mixed(r,[[-2.7,8.2],[2.7,8.2],[-3.7,6],[3.7,6],[-3.7,3.6],[3.7,3.6]].slice(0,Math.max(2,n+(n&1)))).slice(0,n),spots=mixed(r,[[-1.9,2.2],[0,2.6],[1.9,2.2],[-1.6,4.2],[1.6,4.2],[0,5],[-1.4,6.2],[1.4,6.2]]);
  o.goals=bowls.map(([x,v],i)=>({x,v,id:ids[i]}));o.items=ids.map((id,i)=>({x:spots[i][0],v:spots[i][1],id,to:i<n?i:-1}));o.shade=!!shade;o.n=n;o.solids=[]
 },
 shade(o,lv,r,P){MAKE.sort(o,lv,r,P,true)},
 count(o,lv,r){
  const [lo,hi]=[[2,4],[3,6],[4,8],[5,9]][lv-1],q=[1,1,2,2][lv-1],kinds=mixed(r,span(THINGS)).slice(0,[1,2,2,3][lv-1]),cells=[];for(let a=0;a<7;a++)for(let b=0;b<6;b++)cells.push([(a-3)*1.18+(r()-.5)*.4,1.5+b*.88+(r()-.5)*.3]);const free=mixed(r,cells);o.toys=[];o.asks=[];
  kinds.forEach((k,i)=>{const n=lo+Math.floor(r()*(hi-lo+1));for(let j=0;j<n;j++){const [x,v]=free.pop();o.toys.push({x,v,k,s:r()})}if(i<q){const s=new Set([n]);while(s.size<3)s.add(clamp(n+(1+Math.floor(r()*2))*(r()<.5?-1:1),1,10));o.asks.push({k,n,opts:[...s].sort((a,b)=>a-b)})}});
  o.pads=[-2.6,0,2.6].map(x=>({x,v:7.6}));o.n=q;o.solids=[]
 }
};
export function makeRoom(spec,r,P=null){const o={spec,k:KIND[spec[0]],lv:+spec[1]||1,dark:spec.includes('d'),memo:spec.includes('m')};MAKE[o.k](o,o.lv,r,P);return o}
// غرف الربع: كل ثاني غرفة لازم واحد يوقف على الزر والثاني يعبر.
const TEAM=[['k2','s2','p1'],['h1'],['c2','z2','t2'],['h1'],['p2','g2','k3'],['h1'],['s3','c3','z3']];
export const teamSpec=(i,r)=>{const l=TEAM[i%TEAM.length];return l[Math.floor(r()*l.length)]};
export const bits=n=>(1<<n)-1,share=(j,n)=>Math.floor(PTS*(j+1)/n)-Math.floor(PTS*j/n);

export class Secret{
 // rng(i): أرقام الغرفة i، نفسها عند الكل. party: {slot,order}
 constructor({list=null,rng,party=null}){
  this.list=list;this.rng=rng;this.party=party;this.rooms=[];this.at=0;this.mask=0;this.bad=0;this.miss=0;this.score=0;this.t=0;this.idle=0;this.over=false;this.end=list?list.length:1e9;
  const i=party?party.order.indexOf(party.slot):0,n=party?party.order.length:1;this.p={x:(i-(n-1)/2)*.95,z:-1,a:Math.PI,v:0,fall:0,y:0};this.carry=-1;this.pet={x:this.p.x+.8,z:-.8,on:-1,way:null};this.crate=null;this.peers=[];this.dw={id:'',t:0,done:false};this.wait=[];this.mine={at:0,mask:0};this.enter()
 }
 room(i){if(i>=this.end)return null;return this.rooms[i]??=((r)=>{const o=makeRoom(this.list?this.list[i]:teamSpec(i,r),r,this.party?{n:this.party.order.length}:null);o.i=i;o.open=new Set;o.lit=new Set;return o})(this.rng(i))}
 get now(){return this.room(this.at)}
 get solo(){return !this.party||!this.peers.some(p=>!p.off)}
 z(v,i=this.at){return -i*D-v}
 has(i,r=this.at){return r<this.at||r===this.at&&!!(this.mask>>i&1)}
 enter(){const o=this.now;this.dw={id:'',t:0,done:false};this.mask=0;this.miss=0;this.idle=0;this.carry=-1;this.pet.on=-1;this.pet.way=null;this.crate=o?.crate?{x:o.crate.x,z:this.z(o.crate.v),on:-1}:null;this.where=''}
 /* ---------- اللي يوقف الطريق ---------- */
 blocks(z){
  const out=[],i=clamp(Math.floor(-z/D),0,Math.min(this.at+1,this.end));
  for(const j of [i,i+1])out.push(...[-1,1].map(s=>({x:s*(W/2+GAP/2)/2,z:-j*D,w:W/2-GAP/2,d:WALL})),...(j===0||j>this.at?[{x:0,z:-j*D,w:GAP,d:WALL}]:[]));
  for(const j of [i-1,i,i+1]){const o=j>=0&&j<=this.at?this.room(j):null;if(o)for(const s of o.solids)if(s.gate===undefined||!this.opened(s.gate,j))out.push({x:s.x,z:-j*D-s.v,w:s.w,d:s.d})}
  // صندوق الكنز.
  if(this.at===this.end)out.push({x:0,z:-this.end*D-5.6,w:1.7,d:1.1});
  return out
 }
 push(p,b=this.blocks(p.z)){p.x=clamp(p.x,-W/2+BODY,W/2-BODY);for(let k=0;k<3;k++){let hit=false;for(const s of b){const dx=p.x-s.x,dz=p.z-s.z,qx=s.w/2+BODY-Math.abs(dx),qz=s.d/2+BODY-Math.abs(dz);if(qx<=1e-4||qz<=1e-4)continue;hit=true;if(qx<qz)p.x+=Math.sign(dx||1)*qx;else p.z+=Math.sign(dz||1)*qz}if(!hit)break}}
 // المربعات اللي تطيح.
 cell(x,z,o=this.now,i=this.at){if(o?.k!=='path')return null;const v=-z-i*D,g=o.g,c=Math.floor((x-g.x0)/g.w),q=Math.floor((v-g.v0)/g.h);return v<g.v0||v>=g.v0+g.rows*g.h?null:{c,q,ok:c>=0&&c<g.cols&&o.safe.has(c+q*g.cols)}}
 deep(x,z){const o=this.now;if(o?.k!=='path'||this.mask)return false;const m=.2;return ![[0,0],[m,0],[-m,0],[0,m],[0,-m]].some(([a,b])=>{const q=this.cell(x+a,z+b);return !q||q.ok})}
 /* ---------- البوابات والأزرار ---------- */
 on(pl,i=this.at){const z=-i*D-pl.v,near=(o,r=.72)=>Math.hypot(o.x-pl.x,o.z-z)<r;let n=0;if(near(this.p)&&!this.p.fall)n++;for(const q of this.peers)if(!q.off&&near(q))n++;if(this.solo&&this.pet.on>=0&&near(this.pet,.5))n++;if(this.crate&&!this.crate.held&&near(this.crate,.8))n++;return n>0}
 opened(g,i=this.at){if(i<this.at||this.has(g,i))return true;const o=this.room(i),G=o.gates[g];return o.plates.filter(p=>p.g===g&&this.on(p,i)).length>=this.need(G)}
 // إذا الربع أقل من المطلوب، يكفي اللي موجود.
 need(G){return this.party?Math.max(1,Math.min(G.need,this.peers.filter(p=>!p.off).length||1)):G.need}
 zone(v,o=this.now){return o.gates?o.gates.filter(g=>v>g.v).length:0}
 /* ---------- الحل ---------- */
 mark(j,on){if(this.has(j))return;this.mask|=1<<j;this.idle=0;this.miss=0;if(this.party){this.wait.push({at:this.at,j,t:.6,n:share(j,this.now.n)});if(this.mine.at!==this.at)this.mine={at:this.at,mask:0};this.mine.mask|=1<<j}this.check(on)}
 // حلّوه اثنين بنفس اللحظة: ينحسب لواحد بس، اللي رقمه أصغر.
 claim(slot,at,mask){if(slot<this.party.slot)this.wait=this.wait.filter(w=>w.at!==at||!(mask>>w.j&1))}
 check(on){const o=this.now;if(!o||this.mask!==bits(o.n))return;const i=this.at;this.at++;if(!this.party)this.score=this.at;this.enter();if(o.k==='path')this.p.fall=0;on('solve',i)}
 // شغل الربع: الغرفة الأبعد تمشي عند الكل، ونفس الغرفة ينجمع.
 merge(at,mask,on){if(this.over)return;while(at>this.at&&this.now){const i=this.at,o=this.now;this.at++;this.enter();on('solve',i,o)}if(at===this.at&&mask&~this.mask){this.mask|=mask&bits(this.now.n);on('mate',this.mask);this.check(on)}}
 wrong(on,what){this.bad++;this.miss++;on('wrong',what)}
 /* ---------- الزر الكبير: شنو يسوي الحين ---------- */
 near(){
  const o=this.now,p=this.p;if(p.fall||this.over)return null;if(!o)return null;const at=(x,v)=>{const a=x-p.x,b=this.z(v)-p.z,d=Math.hypot(a,b);return d>1.5?9:d-.4*(a*Math.sin(p.a)+b*Math.cos(p.a))/(d||1)};let best=null,far=2;
  if(o.k==='key')o.things.forEach((t,i)=>{const d=at(t.x,t.v);if(d<far&&!o.open.has(i)&&!(t.key>=0&&this.has(t.key))){far=d;best={do:'open',i,x:t.x,z:this.z(t.v)}}});
  if(o.k==='pics')o.pillars.forEach((t,i)=>{const d=at(t.x,t.v);if(d<far&&!this.has(i)){far=d;best={do:'turn',i,x:t.x,z:this.z(t.v)}}});
  if(o.crate&&this.crate){const c=this.crate;if(c.held)best={do:'put',x:p.x,z:p.z};else{const d=Math.hypot(p.x-c.x,p.z-c.z);if(d<1.3)best={do:'lift',x:c.x,z:c.z}}}
  if((o.k==='sort'||o.k==='shade')&&this.carry>=0)best={do:'drop',x:p.x,z:p.z};
  return best
 }
 act(on){
  const a=this.near(),o=this.now;if(!a)return null;this.idle=0;
  if(a.do==='open'){const t=o.things[a.i];o.open.add(a.i);on(t.key>=0?'key':'empty',a.i);if(t.key>=0)this.mark(t.key,on);else if(o.clue)this.wrong(on,'empty')}
  if(a.do==='turn'){const t=o.pillars[a.i];t.now=(t.now+1)%o.faces.length;on('turn',a.i);if(o.lock){if(t.now===t.want){on('pic',a.i);this.mark(a.i,on)}}else if(o.pillars.every(q=>q.now===q.want)){for(let j=0;j<o.n-1;j++)this.mask|=1<<j;this.mark(o.n-1,on)}}
  if(a.do==='lift'){this.crate.held=true;this.crate.on=-1;on('take')}
  // الصندوق ينحط على أقرب زر، وإلا قدامه.
  if(a.do==='put'){const c=this.crate,p=this.p,z=this.zone(-p.z-this.at*D),i=o.plates.findIndex(q=>Math.hypot(q.x-p.x,this.z(q.v)-p.z)<1.25&&this.zone(q.v)===z);c.held=false;if(i>=0){c.x=o.plates[i].x;c.z=this.z(o.plates[i].v);c.on=i}else{c.x=p.x;c.z=p.z;c.on=-1}on('put',i)}
  if(a.do==='drop'){this.carry=-1;this.free=.8;on('put',-1)}
  return a
 }
 // الرفيق: يروح لأقرب زر ويقعد عليه، وإذا انضغط مرة ثانية يرجع.
 get helper(){return this.solo&&this.now?.k==='hold'}
 send(on){
  const o=this.now,p=this.p;if(!this.helper||p.fall)return false;this.idle=0;if(this.pet.on>=0){this.pet.on=-1;this.pet.way=null;on('back');return true}
  const z=this.zone(-p.z-this.at*D);let best=-1,far=1e9;o.plates.forEach((q,i)=>{if(this.zone(q.v)!==z||this.crate?.on===i&&!this.crate.held)return;const d=Math.hypot(q.x-p.x,this.z(q.v)-p.z);if(d<far){far=d;best=i}});if(best<0)return false;
  this.pet.on=best;this.pet.way=null;on('sent',best);return true
 }
 /* ---------- كل لحظة ---------- */
 step(dt,input,on=()=>{}){
  const p=this.p;this.t+=dt;if(this.wait.length)this.wait=this.wait.filter(w=>(w.t-=dt)>0||(this.score+=w.n,false));if(this.over){p.v=0;return}this.idle+=dt;
  if(p.fall>0){p.fall-=dt;p.v=0;p.y=-Math.min(2.6,(.75-p.fall)*5);if(p.fall<=0){const o=this.now;p.fall=0;p.y=0;p.x=o?.way?o.g.x0+(o.way[0][0]+.5)*o.g.w:0;p.z=this.z(.95);p.a=Math.PI;on('back2')}return}
  const go=Math.min(1,Math.hypot(input.x,input.z));p.v=0;const b=this.blocks(p.z);
  if(go>.12){const v=SPEED*go,n=Math.hypot(input.x,input.z);p.x+=input.x/n*v*dt;p.z+=input.z/n*v*dt;p.v=v;const a=Math.atan2(input.x,input.z);p.a+=Math.atan2(Math.sin(a-p.a),Math.cos(a-p.a))*(1-Math.exp(-dt*14))}
  this.push(p,b);if(this.free>0)this.free-=dt;
  const c=this.crate;if(c?.held){c.x=p.x;c.z=p.z}
  this.walkPet(dt);
  const o=this.now,v=-p.z-this.at*D;
  // وصل الكنز.
  if(!o){if(v>3.6&&Math.abs(p.x)<1.9){this.over=true;on('chest')}return}
  if(v<0)return;const w=this.where;if(w!=='in'&&v>.55){this.where='in';this.idle=0;on('room',this.at)}
  const spot=this.spot(o,v),d=this.dw;if(spot!==d.id){d.id=spot;d.t=0;d.done=false}else if(spot)d.t+=dt;
  if(spot&&!d.done&&d.t>(this.fits(o,spot)?HOLD:SURE)){d.done=true;this.press(o,spot,on);if(this.now!==o)return}
  if(o.k==='path'){
   const q=this.cell(p.x,p.z);if(q?.ok){const id=q.c+q.q*o.g.cols;if(!o.lit.has(id)){o.lit.add(id);this.idle=0;on('tile',id)}}
   if(this.deep(p.x,p.z)){p.fall=.75;on('fall',q);this.wrong(on,'fall')}else if(!this.mask&&v>o.g.v0+o.g.rows*o.g.h+.25)this.mark(0,on)
  }
  if((o.k==='sort'||o.k==='shade')&&this.carry<0&&!(this.free>0)){const i=o.items.findIndex((t,i)=>!(t.to>=0&&this.has(t.to))&&!this.taken(i)&&Math.hypot(t.x-p.x,this.z(t.v)-p.z)<.75);if(i>=0){this.carry=i;this.idle=0;on('take',i)}}
  if(o.k==='hold')o.levers.forEach((l,j)=>{if(this.now===o&&!this.has(j)&&Math.hypot(l.x-p.x,this.z(l.v)-p.z)<.85){on('lever',j);this.pet.on=-1;this.pet.way=null;this.mark(j,on)}})
 }
 taken(i){return this.peers.some(q=>!q.off&&q.at===this.at&&q.carry===i)}
 // على أي زر واقف: لازم يوقف شوي، فإذا مر عليه بس ما ينحسب. والغلط يحتاج يوقف أكثر.
 spot(o,v){
  const p=this.p,on=(l,r)=>l.findIndex(q=>Math.hypot(q.x-p.x,q.v-v)<r);
  if(o.k==='tune'){const i=on(o.pads,.8);return i<0?'':'t'+i}
  if(o.k==='count'){const i=on(o.pads,.85);return i<0?'':'c'+i}
  if((o.k==='sort'||o.k==='shade')&&this.carry>=0){const i=on(o.goals,1);return i<0||this.has(i)?'':'g'+i+'.'+this.carry}
  return''
 }
 get asked(){const o=this.now;let j=0;while(j<o.n-1&&this.has(j))j++;return j}
 fits(o,s){const i=parseInt(s.slice(1),10),q=o.asks?.[this.asked];return s[0]==='t'?o.seq[this.asked]===i:s[0]==='c'?q.opts[i]===q.n:o.items[this.carry].to===i}
 press(o,s,on){
  const i=parseInt(s.slice(1),10);
  if(s[0]==='t'){const j=this.asked;if(o.seq[j]===i){on('pad',i);this.mark(j,on)}else{this.wrong(on,s);if(o.lv>2&&!this.party&&this.mask){this.mask=0;on('again')}}}
  if(s[0]==='c'){const j=this.asked,q=o.asks[j];if(q.opts[i]===q.n){on('right',i);this.mark(j,on);this.dw.id=''}else this.wrong(on,s)}
  if(s[0]==='g'){const t=o.items[this.carry];if(t.to===i){this.carry=-1;on('placed',i);this.mark(i,on)}else this.wrong(on,s)}
 }
 walkPet(dt){
  const q=this.pet,p=this.p,o=this.now;let tx,tz,stop=0;
  if(q.on>=0&&o?.plates){tx=o.plates[q.on].x;tz=this.z(o.plates[q.on].v)}else{const d=Math.hypot(p.x-q.x,p.z-q.z);if(d>5||p.fall){if(!p.fall&&d>5){q.x=p.x+.5;q.z=p.z+.7;this.push(q)}q.v=0;return}tx=p.x;tz=p.z;stop=1.15}
  const d=Math.hypot(tx-q.x,tz-q.z);q.v=0;if(d<=stop+.04)return;let gx=tx,gz=tz;if(q.on>=0){q.way??=this.route(q,{x:tx,z:tz});const w=q.way?.find(w=>!w.ok);if(w){gx=w.x;gz=w.z;if(Math.hypot(w.x-q.x,w.z-q.z)<.25)w.ok=1}}
  const l=Math.hypot(gx-q.x,gz-q.z)||1,s=Math.min(l,(q.on>=0?5.4:Math.min(5,2+d*1.4))*dt);q.x+=(gx-q.x)/l*s;q.z+=(gz-q.z)/l*s;q.v=s/dt;q.a=Math.atan2(gx-q.x,gz-q.z);if(q.on<0)this.push(q)
 }
 /* ---------- الدرب: للرفيق وللسهم وللاختبار ---------- */
 route(a,b,g=.3){
  const lo=Math.min(a.z,b.z)-1.2,hi=Math.max(a.z,b.z)+1.2,nx=Math.round(W/g),nz=Math.ceil((hi-lo)/g),bl=[...new Map([a.z,b.z,(a.z+b.z)/2].flatMap(z=>this.blocks(z)).map(s=>[[s.x,s.z].join(),s])).values()],pad=BODY-.04;
  const X=i=>-W/2+(i+.5)*g,Z=k=>lo+(k+.5)*g,ok=(x,z)=>Math.abs(x)<W/2-pad&&!bl.some(s=>Math.abs(x-s.x)<s.w/2+pad&&Math.abs(z-s.z)<s.d/2+pad)&&!this.risky(x,z),id=q=>clamp(Math.floor((q.x+W/2)/g),0,nx-1)+clamp(Math.floor((q.z-lo)/g),0,nz-1)*nx,s=id(a),e=id(b),from=new Map([[s,-1]]),L=[s];
  let last=s,far=1e9;for(let h=0;h<L.length;h++){const k=L[h],x=k%nx,z=Math.floor(k/nx),d=Math.hypot(X(x)-b.x,Z(z)-b.z);if(d<far){far=d;last=k}if(k===e)break;for(const [i,j] of [[1,0],[-1,0],[0,1],[0,-1]]){const u=x+i,w=z+j,n=u+w*nx;if(u<0||w<0||u>=nx||w>=nz||from.has(n)||!ok(X(u),Z(w)))continue;from.set(n,k);L.push(n)}}
  const out=[];for(let k=last;k!==s&&k>=0;k=from.get(k))out.push({x:X(k%nx),z:Z(Math.floor(k/nx))});return out.reverse()
 }
 risky(x,z){const q=this.mask?null:this.cell(x,z);if(!q)return false;const g=this.now.g,v=-z-this.at*D,fx=(x-g.x0)/g.w-q.c,fv=(v-g.v0)/g.h-q.q;return !q.ok||[[fx<.16,-1,0],[fx>.84,1,0],[fv<.16,0,-1],[fv>.84,0,1]].some(([t,a,b])=>t&&q.q+b>=0&&q.q+b<g.rows&&!this.now.safe.has(q.c+a+(q.q+b)*g.cols)&&!(q.c+a<0||q.c+a>=g.cols))}
 /* ---------- وين الخطوة الجاية ---------- */
 hint(){
  const o=this.now,p=this.p,v=-p.z-this.at*D,to=(x,w,act='',r=.25)=>({x,z:this.z(w),act,r});if(!o)return to(0,4.2);if(v<.5)return to(0,.95);
  if(o.k==='key'){const i=o.things.findIndex(t=>t.key>=0&&!this.has(t.key)),t=o.things[i];return{...to(t.x,t.v,'do',1.25),i}}
  if(o.k==='pics'){const i=o.pillars.findIndex((t,i)=>!this.has(i)&&t.now!==t.want),t=o.pillars[Math.max(0,i)];return{...to(t.x,t.v-1,'do',.35),i:Math.max(0,i)}}
  if(o.k==='tune'){const q=o.pads[o.seq[this.asked]];return this.dw.id===('t'+o.seq[this.asked])&&this.dw.done?to(q.x+(q.x>0?-1.2:1.2),q.v-1.1):to(q.x,q.v,'wait')}
  if(o.k==='count'){const q=o.asks[this.asked],i=q.opts.indexOf(q.n);return this.dw.id==='c'+i&&this.dw.done?to(o.pads[i].x,5.9):to(o.pads[i].x,o.pads[i].v,'wait')}
  if(o.k==='path'){const g=o.g;if(v>g.v0+g.rows*g.h-.05)return to(p.x,g.v0+g.rows*g.h+.7);const at=this.cell(p.x,p.z),k=at?.ok?o.way.findIndex(([c,q])=>c===at.c&&q===at.q):-1,n=o.way[k+1];return at&&k===o.way.length-1?to(p.x,g.v0+g.rows*g.h+.6):n?to(g.x0+(n[0]+.5)*g.w,g.v0+(n[1]+.5)*g.h):to(p.x,8.8)}
  if(o.k==='sort'||o.k==='shade'){if(this.carry>=0){const t=o.items[this.carry];return t.to<0||this.has(t.to)?{x:p.x,z:p.z,act:'do',r:9}:to(o.goals[t.to].x,o.goals[t.to].v,'wait')}const l=o.items.map((t,i)=>({t,i,d:Math.hypot(t.x-p.x,t.v-v)})).filter(({t,i})=>t.to>=0&&!this.has(t.to)&&!this.taken(i)).sort((a,b)=>a.d-b.d)[0];return l?to(l.t.x,l.t.v):to(0,6)}
  // الأزرار: نعبي الأزرار، وبعدها نعبر للي ورا.
  const g=this.asked,l=o.levers[g],pl=o.plates.map((q,i)=>({...q,i})).filter(q=>q.g===g),z=this.zone(v);
  if(this.party&&!this.solo){const all=[this.party.slot,...this.peers.filter(q=>!q.off).map(q=>q.slot)].sort((a,b)=>a-b),me=(all.indexOf(this.party.slot)+g)%all.length,need=this.need(o.gates[g]);if(me<need)return to(pl[me].x,pl[me].v,'stay');return this.opened(g)||z>g?to(l.x,l.v):to(0,o.gates[g].v-.9)}
  if(z>g)return to(l.x,l.v);const c=this.crate;
  if(o.gates[g].need>1){const q=pl[1];if(c.held)return to(q.x,q.v,'do',.3);if(c.on!==q.i)return{x:c.x,z:c.z,act:'do',r:.9}}
  const q=pl[0];if(this.pet.on!==q.i)return this.pet.on>=0?{x:p.x,z:p.z,act:'pet',r:9}:to(q.x,q.v,'pet',.3);
  return this.opened(g)?to(l.x,l.v):to(0,o.gates[g].v-1)
 }
 // مكاني للربع: تسع أرقام، وآخر رقمين اللي حليته أنا.
 pack(){const p=this.p;return[Math.round(p.x*50),Math.round(p.z*50),Math.round(p.a*100)%629,this.at,this.mask,p.fall?1:0,this.carry+1,this.mine.at,this.mine.mask]}
 static read(d){if(!Array.isArray(d)||d.length!==9||!d.every(Number.isInteger)||d[3]<0||d[3]>60||d[4]<0||d[4]>255)return null;return{x:clamp(d[0]/50,-W/2,W/2),z:clamp(d[1]/50,-60*D,1),a:d[2]/100,at:d[3],mask:d[4],fall:d[5]===1,carry:d[6]-1,own:[d[7],d[8]]}}
}
