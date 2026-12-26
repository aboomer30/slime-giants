// عرض الأزياء: غرفة اللبس، والمسرح، والحكام. القواعد بـplay/show.mjs، والقطع كلها من خزانة اللعبة.
import {T,makeKit,makeView} from './kit.mjs';
import {THEMES,KINDS,DRESS,WALK,IN,POSE,PICS,fits,judge,starsOf,points,rack,span,when,path,pack,read,received} from '../play/show.mjs';
const PI=Math.PI,TAU=PI*2,clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),ar=n=>Number(n).toLocaleString('en'),two=f=>[-1,1].map(f);
const TAB=['👗','🎩','🎒'],POSES=['👋','💃','🤸','😎'],FACE=['🙂','😍','🤩'],ROOM=60,DESK=-60;
const emoji=(c,e,x,y,z,r=0)=>{c.save();c.translate(x,y);c.rotate(r);c.font=z+'px "Apple Color Emoji","Noto Color Emoji",sans-serif';c.fillStyle='#24103c';c.textAlign='center';c.textBaseline='middle';c.fillText(e,0,0);c.restore()};
// خلفية الموضوع: لونين وصوره كبار وصغار.
const back=(kit,q)=>kit.paint('back'+q.id,1024,576,(c,w,h)=>{
 const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,q.col[0]);g.addColorStop(1,q.col[1]);c.fillStyle=g;c.fillRect(0,0,w,h);
 for(let i=0;i<20;i++){c.fillStyle='#ffffff14';c.beginPath();c.moveTo(w/2,h*.58);c.arc(w/2,h*.58,w,i/10*PI,(i+.5)/10*PI);c.fill()}
 for(let i=0;i<26;i++){const x=(i*397)%w,y=(i*211)%h;if(Math.abs(x-w/2)>150||y<h*.2){c.globalAlpha=.5;emoji(c,q.art[i%5],x,y,34+(i%3)*14,(i%5-2)*.2);c.globalAlpha=1}}
 emoji(c,q.e,w/2,h*.3,200);for(const [i,x,y,z] of [[0,w*.13,h*.6,150],[1,w*.87,h*.6,150],[2,w*.355,h*.5,104],[3,w*.645,h*.5,104],[4,w*.25,h*.2,96],[2,w*.75,h*.2,96]])emoji(c,q.art[i],x,y,z,(x<w/2?-1:1)*.12);
});
function buildStage(kit,to,q){
 const {mesh,lined,toon,flat,slab,ball,small,tube,cone,geo,many,puck}=kit,move=[],[c1,c2]=q.col;
 // المسرح والممشى.
 lined(slab(22,9,1.2,.6,.2),toon('#5a3b9c'),to,0,-.05,-9.5,1,1,1,.05);lined(slab(3.6,13,1.2,.5,.16),toon('#fff4fb'),to,0,0,0,1,1,1,.05);mesh(slab(2.6,12.4,.2,.4,.08),toon(c1),to,0,.03,0);
 mesh(new T.PlaneGeometry(120,120).rotateX(-PI/2),toon('#3a2470'),to,0,-1.2,0);
 const bulbs=[0,1].map(k=>many(small,flat(k?'#ffd23f':'#ffffff'),Array.from({length:22},(_,i)=>i).filter(i=>i%2===k).map(i=>[(i<11?-1:1)*1.62,.07,-6+(i%11)*1.18,.1]),to));
 // الخلفية وإطارها، وستارتين تنفتحون.
 mesh(new T.PlaneGeometry(17,9.6),new T.MeshBasicMaterial({map:back(kit,q),fog:false}),to,0,4.7,-13.4);for(const s of [-1,1])lined(tube,toon('#ffd23f'),to,s*8.8,4.6,-13.2,.3,9.8,.3);lined(slab(18.4,.7,1.1,.3,.1),toon('#ffd23f'),to,0,10.2,-13);
 const fold=kit.paint('fold'+c2,256,16,(c,w,h)=>{for(let x=0;x<w;x++){c.fillStyle='#'+new T.Color(c2).offsetHSL(0,0,Math.sin(x/w*TAU*5)*.09).getHexString();c.fillRect(x,0,1,h)}}),cur=two(s=>{const m=mesh(new T.PlaneGeometry(8.6,9.6),new T.MeshToonMaterial({map:fold,gradientMap:kit.steps,side:T.DoubleSide}),to,s*4.3,4.7,-9.6);return m});
 // أنوار مسرح تتحرك.
 const beam=new T.ConeGeometry(1,1,24,1,true).translate(0,-.5,0),beams=[-1,0,1].map(i=>{const m=mesh(beam,new T.MeshBasicMaterial({color:i?q.dust[0]:'#ffffff',transparent:true,opacity:.13,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending}),to,i*4.4,9.4,-7,2.3,12,2.3);lined(tube,toon('#24103c'),to,i*4.4,9.5,-7,.45,.6,.45);return m});
 // الجمهور على الجهتين.
 const seats=[];for(const s of [-1,1])for(let r=0;r<3;r++)for(let i=0;i<8;i++)seats.push({x:s*(2.7+r*1.2),y:-.55+r*.45,z:-5+i*1.5+(r%2)*.7,s});for(let r=0;r<3;r++)lined(slab(1.3,13,.6,.2,.08),toon(['#8d5bd6','#7a4bc4','#6a3db2'][r]),to,-(2.7+r*1.2),-.72+r*.45,.5),lined(slab(1.3,13,.6,.2,.08),toon(['#8d5bd6','#7a4bc4','#6a3db2'][r]),to,2.7+r*1.2,-.72+r*.45,.5);
 const crowd=['#ff9ecb','#ffd23f','#8fe3ff','#5ef0bf'].map((c,k)=>{const l=seats.filter((_,i)=>i%4===k),g=new T.Group;to.add(g);many(ball,toon(c),l.map(p=>[p.x,p.y+.36,p.z,.42,.38,.42]),g);many(small,flat('#24103c'),l.flatMap(p=>[-1,1].map(e=>[p.x-p.s*.38,p.y+.44,p.z+e*.14,.045,.08,.05])),g);return g});
 const flashes=mesh(kit.star,flat('#ffffff'),to,0,-9,0,.4);let ft=0;
 return{tick(t,dt,{open,joy}){
  cur.forEach((m,i)=>{const s=i?1:-1;m.scale.x=1-open*.72;m.position.x=s*(4.3+open*3.1)});beams.forEach((b,i)=>{b.rotation.z=Math.sin(t*.9+i*2)*.35;b.rotation.x=-.45+Math.cos(t*.7+i)*.15});
  bulbs[0].visible=Math.sin(t*7)>-.2;bulbs[1].visible=Math.sin(t*7)<.2;crowd.forEach((g,i)=>g.position.y=Math.abs(Math.sin(t*(joy?9:3)+i*1.3))*(joy?.4:.08));
  if((ft-=dt)<0){ft=joy?.16:.6;const p=seats[Math.floor(Math.random()*seats.length)];flashes.position.set(p.x-p.s*.4,p.y+.9,p.z);flashes.scale.setScalar(.34)}flashes.scale.multiplyScalar(Math.exp(-dt*9));
  for(const f of move)f(t)}}
}
// غرفة اللبس: منصة تلف، ومراية بلمبات، وعلّاقة ملابس.
function buildRoom(kit,to,q){
 const {mesh,lined,toon,flat,slab,puck,ball,small,tube,cone,many}=kit;
 mesh(new T.PlaneGeometry(40,24),new T.MeshBasicMaterial({map:kit.paint('wall'+q.id,512,512,(c,w,h)=>{for(let i=0;i<8;i++){c.fillStyle=i%2?'#ffd9ee':'#ffc7e5';c.fillRect(i*64,0,64,h)}for(let i=0;i<12;i++){c.globalAlpha=.55;emoji(c,[q.e,...q.art][i%6],(i%4)*128+64,Math.floor(i/4)*170+80+(i%2)*30,54,(i%3-1)*.2)}})}),to,0,6,-5);
 mesh(new T.PlaneGeometry(40,24).rotateX(-PI/2),toon('#c79bff'),to,0,-.62,4);
 lined(puck(1.5,.6,.14),toon('#fff4fb'),to,0,0,0,1,1,1,.04);mesh(puck(1.15,.1,.04),toon(q.col[0]),to,0,.06,0);many(small,flat('#ffd23f'),Array.from({length:16},(_,i)=>[Math.cos(i/16*TAU)*1.34,.05,Math.sin(i/16*TAU)*1.34,.07]),to);
 lined(slab(3.4,.3,4.3,1,.1),toon('#ffd23f'),to,0,3.9,-2.9,1,1,1,.05);mesh(slab(2.8,.3,3.8,.9,.06),flat('#d9f4ff'),to,0,3.66,-2.76);const lamp=[0,1].map(k=>many(small,flat(k?'#fff6c4':'#ffffff'),Array.from({length:16},(_,i)=>i).filter(i=>i%2===k).map(i=>i<14?[(i<7?-1:1)*1.55,-.2+(i%7)*.62,-2.6,.13]:[(i-14.500)*1.2,3.72,-2.6,.13]),to));
 for(const s of [-1,1]){const x=s*4;for(const e of [-1,1])lined(tube,toon('#8a5a24'),to,x+e*1.2,1,-2.4,.07,3.4,.07,.02);const b=lined(tube,toon('#8a5a24'),to,x,2.6,-2.4,.06,2.6,.06,.02);b.rotation.z=PI/2;for(let i=0;i<5;i++){const c=['#ff8cc6','#ffd23f','#8fe3ff','#5ef0bf','#b79bff'][(i+(s>0?2:0))%5];lined(cone,toon(c),to,x-.95+i*.47,1.65,-2.4,.3,1.5,.14,.02)}}
 return{tick(t){lamp[0].visible=Math.sin(t*4)>-.3;lamp[1].visible=Math.sin(t*4)<.3}}
}
// ثلاث حكام، كل واحد لوحته لقطعة: اللبس والقبعة والزينة.
function buildDesk(kit,to,q){
 const {mesh,lined,toon,slab,paint}=kit;mesh(new T.PlaneGeometry(40,22),new T.MeshBasicMaterial({map:back(kit,q)}),to,0,5,-5);mesh(new T.PlaneGeometry(40,24).rotateX(-PI/2),toon('#5a3b9c'),to,0,-1,2);
 lined(slab(5.7,1.3,1.7,.3,.12),toon('#ffd23f'),to,0,.7,1.1,1,1,1,.05);mesh(slab(5.3,.2,1.3,.2,.05),toon(q.col[0]),to,0,.5,1.8);
 const sign=(k,n)=>paint('sign'+k+n,256,256,(c,w)=>{c.fillStyle=n===3?'#ffe26a':'#ffffff';c.fillRect(0,0,w,w);c.strokeStyle='#24103c';c.lineWidth=14;c.strokeRect(7,7,w-14,w-14);emoji(c,TAB[k],w/2,86,110);for(let i=0;i<n;i++)emoji(c,'⭐',w/2+(i-(n-1)/2)*72,190,64)});
 const men=['#ff9ecb','#8fe3ff','#b79bff'].map((c,i)=>{const g=new T.Group;to.add(g);g.position.set((i-1)*1.75,.6,-.1);g.scale.setScalar(1.45);const f=kit.slime(g,c,['berry','ice','crown'][i]),s=new T.Group;to.add(s);s.position.set((i-1)*1.75,-.15,2.05);const p=mesh(slab(1.62,.12,1.62,.2,.05),toon('#24103c'),s,0,.81,0),m=mesh(new T.PlaneGeometry(1.5,1.5),new T.MeshBasicMaterial({color:'#ffffff'}),s,0,0,.09);s.scale.setScalar(.001);return{f,s,m,at:-1}});
 return{show(i,n){men[i].m.material.map=sign(i,n);men[i].m.material.needsUpdate=true;men[i].at=0;men[i].n=n},tick(t,dt){for(const o of men){o.f.tick(t,0,{happy:o.at>=0&&o.at<1.6&&o.n===3});if(o.at>=0){o.at+=dt;const k=Math.min(1,o.at*3.4);o.s.scale.setScalar(Math.max(.001,k*(1+Math.sin(k*PI)*.25)))}}}}
}
export function openShow(host,ctx){
 const P=ctx.party,W=ctx.wear,keys=W.keys,rnd=P?P.rand:(n=>{const r=(ctx.seed??Math.random())*1e6+n;let s=r|0;return()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}});
 const theme=P?Math.floor(P.rand(5)()*THEMES.length):clamp(ctx.theme|0,0,THEMES.length-1),q=THEMES[theme],me=P?P.slot:0,order=P?[P.slot,...P.peers().map(p=>p.slot)].sort((a,b)=>a-b):[0];if(P){const k=Math.floor(P.rand(6)()*order.length);order.push(...order.splice(0,k))}
 const N=order.length,k=P?P.len/span(N):1,racks=rack(theme,W.own,W.free,rnd(20+me)),mine=x=>W.own[KINDS.indexOf(x[0])].includes(x.slice(2));
 const g={theme,t:P?0:-2.6,phase:'intro',look:[W.own[0].includes('hoodie')?'hoodie':racks[0][0].id,'',''],ready:false,votes:[0,0,0,0],pose:0,poses:0,skip:0,racks,order,me,at:null,judged:0,tab:0,over:false,sum:0};
 const kit=makeKit(),view=makeView(host,kit,{label:'عرض الأزياء',sky:'galaxy',fog:[40,110],fov:[46,40,36],state:()=>g});if(!view)return{stop(){}};
 const {scene,cam,hud,box}=view,at=x=>{const o=new T.Group;o.position.x=x;scene.add(o);return o},stage=buildStage(kit,at(0),q),room=buildRoom(kit,at(ROOM),q),desk=P?null:buildDesk(kit,at(DESK),q);
 // كل لاعب جسم واحد ينلبس من يديد إذا تغيّر لبسه.
 const cast={},dressUp=(slot,look,x)=>{const o=cast[slot]||={g:new T.Group,key:''},id=look.join();if(!o.g.parent){scene.add(o.g);o.sh=kit.shadow(o.g,1.5)}if(o.key!==id){if(o.b)kit.drop(o.b);o.b=new T.Group;o.g.add(o.b);const p=slot===me?null:P?.peers().find(p=>p.slot===slot);o.f=kit.kid(W.look3({...(slot===me?W.base:p?.face),out:look[0]||'hoodie',hat:look[1],acc:look[2]},slot===me?null:p?.face?.col),o.b);o.key=id}return o};
 hud.innerHTML=`<button class="rwTheme" aria-label="الموضوع"><i>${q.e}</i></button><b class="rwTime"></b><div class="rwCard"><i>${q.e}</i><span>${q.art.slice(0,3).join('')}</span></div><div class="v3Say" aria-live="polite"></div>
 <div class="rwPanel"><div class="rwTabs">${TAB.map((e,i)=>`<button data-tab="${i}" aria-label="${['لبس','قبعة','زينة'][i]}">${e}</button>`).join('')}<button class="rwGo" aria-label="خلصت، على المسرح">👠<b>▶</b></button></div><div class="rwRack"></div></div>
 <div class="rwRow rwPoses" hidden>${POSES.map((e,i)=>`<button data-pose="${i}" aria-label="حركة ${i+1}">${e}</button>`).join('')}</div><div class="rwRow rwVote" hidden>${FACE.map((e,i)=>`<button data-vote="${i+1}" aria-label="${i+1} نجوم"><i>${e}</i><span>${'⭐'.repeat(i+1)}</span></button>`).join('')}</div><div class="rwFriends"></div><i class="rwFlash"></i>`;
 const $=s=>hud.querySelector(s),panel=$('.rwPanel'),rackEl=$('.rwRack'),say=$('.v3Say'),flash=$('.rwFlash');let sayT=0,gone=false,spin=0,advance=0,turn=0,sent=-9,last='',lastPose=-9,pic='',cut=0,deskT=0,told={},joy=0,shown='',frame='';
 const tell=(h,s=1.4)=>{say.innerHTML=h;say.classList.remove('on');void say.offsetWidth;say.classList.add('on');sayT=s},voice=(x,once=true)=>{if(once&&told[x])return;told[x]=1;ctx.say?.(x)};
 const wearing=()=>({...W.base,out:g.look[0]||'hoodie',hat:g.look[1],acc:g.look[2]});
 function tabs(){const f=fits(theme,g.look);hud.querySelectorAll('[data-tab]').forEach((b,i)=>{b.classList.toggle('on',i===g.tab);b.classList.toggle('ok',f[i])});$('.rwGo').classList.toggle('hot',f.every(Boolean)||f.filter(Boolean).length>1&&g.look.every(Boolean))}
 function paint(){
  rackEl.innerHTML=racks[g.tab].map((x,i)=>`<button data-i="${i}" class="${g.look[g.tab]===x.id?'on':''}" aria-pressed="${g.look[g.tab]===x.id}"><canvas></canvas>${x.own?'<i>💚</i>':''}</button>`).join('');rackEl.scrollTo(0,0);
  rackEl.querySelectorAll('canvas').forEach((c,i)=>W.draw(c,{...W.base,out:'hoodie',hat:'',acc:'',[['out','hat','acc'][g.tab]]:racks[g.tab][i].id},g.tab));tabs()
 }
 function choose(i){
  const x=racks[g.tab][i],n=g.tab;if(!x||g.ready||g.phase!=='dress')return;const same=g.look[n]===x.id;g.look[n]=same?n?'':'hoodie':x.id;spin=1;advance=0;rackEl.querySelectorAll('button').forEach((b,j)=>{const on=racks[n][j].id===g.look[n];b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)});
  if(!same&&THEMES[theme][KINDS[n]].includes(x.id)){ctx.sound('win');view.burst(ROOM,1.4,.6,26,q.dust,{up:4,spread:3,size:.13});const y=document.createElement('i');y.className='rwYay';y.textContent=q.e;hud.append(y);setTimeout(()=>y.remove(),1000);if(!told['tab'+n]){told['tab'+n]=1;advance=1.3}}
  else{ctx.tone(same?300:380);if(!same){const b=$('.rwTheme');b.classList.remove('hm');void b.offsetWidth;b.classList.add('hm')}}tabs()
 }
 function ready(){if(g.ready||g.phase!=='dress')return;g.ready=true;ctx.sound('bell');panel.classList.add('done');if(P)tell('⏳',9);else begin()}
 function begin(){g.phase='walk';g.w=0;panel.hidden=true;hud.classList.remove('dress','hurry');hud.classList.add('walk');sayT=0;voice('sh-walk')}
 function strike(i){if(g.phase!=='walk'||order[g.at?.i??0]!==me)return;const now=view.time;if(now-lastPose<.7||path(g.at.t).s<1||path(g.at.t).back)return;lastPose=now;g.pose=i;g.poses++;g.posed=now;ctx.tone(600+i*90);snap()}
 // فلاش الكاميرا ناعم، وآخر صورة تصير غلاف المجلة.
 function snap(){joy=1.2;if(!ctx.reduce){flash.classList.remove('on');void flash.offsetWidth;flash.classList.add('on')}ctx.sound('squish');if(!P)cut=view.time+.28}
 hud.addEventListener('pointerdown',e=>e.stopPropagation());
 hud.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;if(d.i)choose(+d.i);else if(d.tab){g.tab=+d.tab;advance=0;ctx.tone(500);paint()}else if(b.matches('.rwGo'))ready();else if(b.matches('.rwTheme'))voice('sh-'+q.id,false);else if(d.pose)strike(+d.pose);else if(d.vote){const s=order[g.at?.i];if(s===undefined||s===me)return;g.votes[s]=+d.vote;ctx.sound('bell');joy=1.5;$('.rwVote').querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===b))}});
 const key=e=>{const n='1234'.indexOf(e.key);if(n>=0&&g.phase==='walk')strike(n)};addEventListener('keydown',key);
 const mates=()=>P?P.peers().map(p=>({slot:p.slot,off:p.off,d:read(p.mv?.d,keys)})):[];
 const total=list=>N>1?received(me,list.map(m=>m.d))+fits(theme,g.look).filter(Boolean).length:0;
 view.step=real=>{
  const list=mates();if(P)g.t=P.time();else if(g.phase==='intro'||g.phase==='dress')g.t+=real;
  if((sayT-=real)<=0)say.classList.remove('on');joy=Math.max(0,joy-real);
  if(g.phase==='intro'){voice('sh-'+q.id);if(g.t>=0){g.phase='dress';$('.rwCard').remove();hud.classList.add('dress');paint()}}
  // كلهم جاهزين: نبدأ العرض على طول، وأصغر رقم يعلّم الباقين.
  let dress=DRESS*k;
  if(P&&g.phase!=='intro'){if(!g.skip&&g.ready&&g.phase==='dress'&&list.every(m=>m.off||m.d?.ready)&&list.every(m=>m.off||m.slot>me))g.skip=Math.round((g.t+.8)*100);for(const x of [g.skip,...list.map(m=>m.d?.skip||0)])if(x)dress=Math.min(dress,x/100)}
  if(g.phase==='dress'){
   if(advance>0&&(advance-=real)<=0){const n=[1,2,0].map(d=>(g.tab+d)%3).find(i=>!fits(theme,g.look)[i]);if(n!==undefined&&n!==g.tab){g.tab=n;paint()}}
   const l=Math.ceil(dress-g.t);if(l<=0){g.ready=true;begin()}else if(shown!==l){shown=l;$('.rwTime').textContent=ar(l);hud.classList.toggle('hurry',l<=10);if(l<=3)ctx.tone(440)}
   if(P){const h=list.map(m=>`<i class="${m.d?.ready?'ok':''}">${m.d?.ready?'✅':'👗'}</i>`).join('');if($('.rwFriends').dataset.h!==h){$('.rwFriends').dataset.h=h;$('.rwFriends').innerHTML=h}}
  }
  if(g.phase==='walk'){
   if(P)g.at=when(g.t,dress,N,k);else{g.w+=real;g.at=when(g.w,0,1)}
   if(g.at.at==='walk'){
    const s=order[g.at.i],mine1=s===me,w=g.at.t;if(turn!==g.at.i+1){turn=g.at.i+1;$('.rwVote').querySelectorAll('button').forEach(x=>x.classList.remove('on'));ctx.sound('bell');joy=2;if(!mine1)voice('sh-vote')}
    $('.rwPoses').hidden=!mine1||w<IN-.2||w>IN+POSE+.2;$('.rwVote').hidden=mine1||w<1.2||w>WALK-1.4;if(mine1&&w>IN&&w<IN+.5)voice('sh-pose');
    // نجوم صاحب الدور تبين بآخر دوره.
    if(P&&w>IN+POSE+1.4&&told['sum'+turn]===undefined){told['sum'+turn]=1;const d=mine1?null:list.find(m=>m.slot===s)?.d,look=mine1?g.look:d?.look||['','',''],n=(mine1?received(me,list.map(m=>m.d)):list.filter(m=>m.slot!==s).reduce((n,m)=>n+(m.d?.votes[s]||2),0)+(g.votes[s]||2))+fits(theme,look).filter(Boolean).length;tell('⭐ '+ar(n),1.8);joy=2;ctx.sound('win')}
    if(P&&mine1&&w>WALK-1.2)P.score(total(list),true)
   }else if(P){if(!g.over){g.over=true;P.score(total(list),true);setTimeout(()=>{if(!gone){P.score(total(mates()),true);P.done()}},500)}}
   else{g.phase='desk';deskT=0;hud.classList.remove('walk');$('.rwPoses').hidden=true}
  }
  if(g.phase==='desk'){deskT+=real;const n=judge(theme,g.look);while(g.judged<3&&deskT>.9+g.judged*.95){desk.show(g.judged,n[g.judged]);ctx.tone(n[g.judged]===3?880:520);if(n[g.judged]===3){ctx.sound('win');view.burst(DESK+(g.judged-1)*1.75,1.2,2.4,16,q.dust,{up:4,spread:3})}g.judged++}
   const st=starsOf(theme,g.look);if(g.judged===3&&deskT>3.4)voice(st===3?'sh-wow':'sh-good');if(!g.over&&deskT>5.2){g.over=true;ctx.done({score:points(theme,g.look,mine,g.poses),stars:st,theme,look:[...g.look],pic})}}
  if(P&&g.t>-.4){const d=pack({...g,keys}),s=d.join(),now=g.t;if(now-sent>(s===last?1:.16)){P.move(d);sent=now;last=s}}
 };
 view.draw=(dt,t)=>{
  const dressing=g.phase==='intro'||g.phase==='dress',tall=view.wide<.8,me1=dressUp(me,g.look);spin=Math.max(0,spin-dt*1.9);
  for(const s in cast)cast[s].g.visible=false;let open=0;
  const cast1=(o,x,z,a,run)=>{o.g.visible=true;o.g.position.set(x,run?Math.abs(Math.sin(t*9))*.06:0,z);o.g.rotation.set(0,a,0);o.b.position.y=0;o.b.rotation.set(0,0,0);o.f.tick(t,run);kit.stride(o.f,t*.75,run)};
  if(dressing){
   cast1(me1,ROOM,0,Math.sin(t*.8)*.35+(1-Math.cos(spin*PI))*PI,0);me1.g.position.y=.07;me1.b.scale.set(1,1+Math.sin(t*3)*.012,1);room.tick(t);if(g.ready)me1.f.arms.forEach((a,i)=>a.rotation.z=(i?1:-1)*(2.4+Math.sin(t*9)*.3));
   const f=g.phase==='dress'?tall?'0,.23':'.23,0':'0,0';if(frame!==f+view.wide){frame=f+view.wide;const [x,y]=f.split(',').map(Number),A=1000*view.wide;cam.setViewOffset(A,1000,x*A,y*1000,A,1000)}
   const d=tall?7.6:view.wide<1.2?6.8:6.2;cam.position.set(ROOM+Math.sin(t*.3)*.25,1.9,d);cam.lookAt(ROOM,1.02,0)
  }else{
   if(frame){frame='';cam.clearViewOffset()}
   if(g.phase==='walk'&&g.at?.at==='walk'){
    const s=order[g.at.i],w=g.at.t,z=path(w),m=s===me?null:mates().find(m=>m.slot===s)?.d,look=s===me?g.look:m?.look||['hoodie','',''],o=dressUp(s,look[0]?look:['hoodie',look[1],look[2]]);open=clamp(Math.min(w*1.6,(WALK-w)*1.4),0,1);
    cast1(o,0,-9+z.s*13.2,z.back*PI,z.run);o.g.position.y+=.05;
    if(m&&m.poses!==o.n){if(o.n!==undefined&&m.poses>o.n){o.at=t;joy=1.2;ctx.sound('squish')}o.n=m.poses}const p0=s===me?g.posed:o.at,p=t-(p0??-9),kind=s===me?g.pose:m?.pose;
    if(!z.run&&p<1.1){const e=Math.min(1,p/.9),up=Math.sin(Math.min(1,p/.8)*PI);
     if(kind===0){o.f.arms[1].rotation.z=2.5+Math.sin(t*12)*.45;o.b.rotation.z=-.08}
     else if(kind===1){o.b.rotation.y=(1-Math.cos(e*PI))*PI;o.f.arms.forEach((a,i)=>a.rotation.z=(i?1:-1)*1.7)}
     else if(kind===2){o.b.position.y=up*1.15;o.b.rotation.x=0;o.f.arms.forEach((a,i)=>a.rotation.z=(i?1:-1)*2.7);o.f.legs.forEach((l,i)=>l.rotation.x=(i?1:-1)*.8*up)}
     else{o.b.rotation.z=.16*up;o.b.rotation.y=-.45*up;o.f.arms[0].rotation.z=-1.1;o.f.arms[1].rotation.z=2.2;o.f.arms[1].rotation.x=-.5}}
    else if(!z.run){o.f.arms.forEach((a,i)=>a.rotation.z=(i?1:-1)*(.3+Math.sin(t*3)*.08))}
    const zz=-9+z.s*13.2,close=z.s,D=(tall?10.5:8.6)-close*(tall?4.6:3.2);cam.position.set(Math.sin(t*.35)*.9*(1-close*.6),2.7-close*.75,Math.max(zz,-7)+D);cam.lookAt(0,1.55-close*.45,zz-(1-close)*1.5)
   }else if(g.phase==='desk'){const D=tall?15.5:view.wide<1.2?10.6:9.4,win=g.judged===3&&starsOf(theme,g.look)===3;cam.position.set(DESK+Math.sin(t*.4)*.4,2.9,D);cam.lookAt(DESK,tall?-.1:.55,0);desk.tick(t,dt);
    cast1(me1,DESK+(tall?0:3.9),tall?9:3.2,tall?PI+Math.sin(t*2)*.12:-.5,0);me1.g.position.y=-1+(win?Math.abs(Math.sin(t*7))*.45:0);if(win)me1.f.arms.forEach((a,i)=>a.rotation.z=(i?1:-1)*(2.5+Math.sin(t*9)*.3))}
   else{cam.position.set(0,3,9);cam.lookAt(0,2.4,-9)}
   if(joy>0&&Math.random()<.3)view.burst((Math.random()-.5)*5,5.5,(g.at?.t>IN?3.5:-6)+Math.random()*-3,1,q.dust,{up:0,spread:1,life:2,size:.12,g:2.4})
  }
  if(!dressing&&g.phase!=='desk')stage.tick(t,dt,{open,joy:joy>0});if(cut&&t>cut){cut=0;pic=view.snap()}
 };
 view.go();
 return{game:g,view,choose,ready,strike,stop(){gone=true;removeEventListener('keydown',key);view.stop()}}
}
