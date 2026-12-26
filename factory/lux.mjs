// رسم المحلات الفخمة: من برّا، ومن داخل، وموقع البنا. كل محل له شكل مو لون. رسم بس، بدون قواعد ولا شبكة.
import {K,Kd,level} from './skin.mjs';
const TAU=Math.PI*2;
export const INK='#33174e',L=.017;
const rnd=(i,k)=>((Math.sin(i*127.1+k*311.7)*43758.5)%1+1)%1;
// الرسم من برّا بوحدة وحدة: عرض المحل ١، والأرض صفر، وفوق بالسالب.
const st=(c,s)=>{if(s){c.strokeStyle=INK;c.lineWidth=s;c.stroke()}};
export const B=(c,x,y,w,h,r,f,s=L)=>{c.beginPath();c.roundRect?.(x,y,w,h,r);c.fillStyle=K(f);c.fill();st(c,s)};
export const P=(c,f,p,s=L)=>{c.beginPath();p.forEach(q=>c.lineTo(q[0],q[1]));c.closePath();c.fillStyle=K(f);c.fill();st(c,s)};
export const E=(c,x,y,rx,ry,f,s=0)=>{c.beginPath();c.ellipse(x,y,Math.max(1e-4,rx),Math.max(1e-4,ry),0,0,TAU);c.fillStyle=K(f);c.fill();st(c,s)};
export const line=(c,k,w,...p)=>{c.strokeStyle=K(k);c.lineWidth=w;c.beginPath();p.forEach((q,i)=>i?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1]));c.stroke()};
export const gem=(c,x,y,r,f,s=L*.7)=>{P(c,f,[[x-r,y-r*.25],[x-r*.55,y-r*.8],[x+r*.55,y-r*.8],[x+r,y-r*.25],[x,y+r]],s);P(c,'#ffffff80',[[x-r*.55,y-r*.8],[x,y-r*.8],[x-r*.2,y-r*.2],[x-r,y-r*.25]],0)};
export const RAIN=['#ff5f7e','#ff9f3c','#ffd23f','#5fd07a','#4aa8ff','#a97bff'];
// عمود حلاوة: خطوط مايلة داخل مستطيل.
export const cane=(c,x,y,w,h,s,a='#fff',b='#ff4a6e')=>{c.save();c.beginPath();c.roundRect?.(x,y,w,h,w*.45);c.fillStyle=a;c.fill();c.clip();c.strokeStyle=K(b);c.lineWidth=w*.42;for(let q=y-w;q<y+h+w*2;q+=w*1.05){c.beginPath();c.moveTo(x-w*.2,q+w);c.lineTo(x+w*1.2,q-w*.1);c.stroke()}c.restore();c.beginPath();c.roundRect?.(x,y,w,h,w*.45);st(c,s)};
export const dome=(c,x,y,r,f)=>{c.beginPath();c.moveTo(x-r*.72,y);c.bezierCurveTo(x-r*1.55,y-r*.7,x-r*.55,y-r*1.3,x,y-r*2.05);c.bezierCurveTo(x+r*.55,y-r*1.3,x+r*1.55,y-r*.7,x+r*.72,y);c.closePath();c.fillStyle=Kd(f);c.fill();st(c,L);c.strokeStyle='#fff8';c.lineWidth=r*.13;c.lineCap='round';c.beginPath();c.moveTo(x-r*.72,y-r*.4);c.quadraticCurveTo(x-r*.6,y-r*.95,x-r*.24,y-r*1.3);c.stroke();E(c,x,y-r*2.16,r*.15,r*.15,'#fff0a8',L*.8)};
export const shard=(c,x,w,h,f,g,y=0)=>{P(c,f,[[x-w/2,y],[x-w/2,y-h*.76],[x,y-h],[x+w/2,y-h*.76],[x+w/2,y]]);P(c,g,[[x+w*.08,y],[x+w*.08,y-h*.7],[x,y-h],[x+w/2,y-h*.76],[x+w/2,y]],0);line(c,'#ffffffc0',L*1.1,[x-w*.28,y-h*.2],[x-w*.28,y-h*.66])};
export const bricks=(c,x,y,w,h,n,k)=>{for(let i=0;i<n;i++)B(c,x+w*(.06+rnd(i,3)*.74),y+h*(.08+rnd(i,7)*.8),w*.14,h*.045,.008,k,0)};
export const slimey=(c,x,y,r,f)=>{c.beginPath();c.moveTo(x-r,y);c.bezierCurveTo(x-r*1.05,y-r*1.35,x+r*1.05,y-r*1.35,x+r,y);c.quadraticCurveTo(x+r*.72,y+r*.34,x+r*.45,y+r*.05);c.quadraticCurveTo(x+r*.18,y+r*.5,x-r*.1,y+r*.06);c.quadraticCurveTo(x-r*.5,y+r*.3,x-r,y);c.closePath();c.fillStyle=K(f);c.fill();st(c,L);for(const q of [-1,1])E(c,x+q*r*.33,y-r*.42,r*.11,r*.14,INK);c.strokeStyle=INK;c.lineWidth=r*.08;c.lineCap='round';c.beginPath();c.arc(x,y-r*.32,r*.17,.2,Math.PI-.2);c.stroke();E(c,x-r*.42,y-r*.78,r*.17,r*.09,'#fff9')};

/* كل محل: اللي ورا صاحبه، ومكانه، واللي قدامه، ومكان اللوحة، وطوله. */
const SHOP={
 truck:{h:1,sign:[-.13,-.9,.62,.16],up:[-.13,-1.29,.66,.17],who:[-.13,-.2,.44],awn:[-.46,-.67,.66,.15],
  back(c){if(level()>3){B(c,-.5,-1.24,.76,.5,.07,'#ff8cc6');B(c,-.52,-.85,.8,.05,.02,'#ffd23f');for(let i=0;i<3;i++){B(c,-.44+i*.225,-1.15,.19,.24,.04,'#fff0a8');slimey(c,-.345+i*.225,-.925,.06,['#7ee07f','#ff8cc6','#8fe3ff'][i])}}B(c,-.5,-.82,.76,.72,.08,'#ff8cc6');B(c,-.43,-.62,.6,.34,.02,'#7a4a3a')},
  front(c){P(c,'#ff5f9e',[[.24,-.64],[.37,-.64],[.5,-.38],[.5,-.1],[.24,-.1]]);P(c,'#bfefff',[[.28,-.59],[.355,-.59],[.45,-.38],[.28,-.38]],L*.8);B(c,-.5,-.31,.76,.21,.03,'#fff3f9');c.fillStyle=K('#8fe04a');c.beginPath();c.moveTo(-.49,-.3);for(let i=0;i<6;i++)c.quadraticCurveTo(-.49+.123*(i+.5),-.3+(.17-.06*(i%2)),-.49+.123*(i+1),-.265);c.lineTo(.25,-.3);c.fill();B(c,-.47,-.345,.68,.05,.02,'#ffd23f');slimey(c,.36,-.64,.1,'#7ee07f');for(const x of [-.28,.3]){E(c,x,-.09,.1,.09,INK);E(c,x,-.09,.055,.05,'#dfe6f2');E(c,x,-.09,.018,.018,INK)}B(c,.42,-.17,.1,.055,.02,'#dfe6f2',L*.8);E(c,.465,-.25,.035,.035,'#fff2a8',L*.8)}},
 sweet:{h:1.1,sign:[0,-.68,.56,.15],who:[0,-.18,.42],
  back(c){for(const [x,k] of [[-.5,'#ff8cc6'],[.5,'#8fe3ff']]){line(c,INK,.034,[x,0],[x,-.4]);line(c,'#fff',.018,[x,0],[x,-.4]);E(c,x,-.44,.085,.085,k,L);c.strokeStyle='#fff';c.lineWidth=.02;c.beginPath();for(let a=0;a<11;a+=.3)c.lineTo(x+Math.cos(a)*a*.0065,-.44+Math.sin(a)*a*.0065);c.stroke()}B(c,-.4,-.62,.8,.62,.03,'#d98b4a');B(c,-.27,-.58,.54,.34,.03,'#6b3a24')},
  front(c){B(c,-.4,-.3,.8,.3,.02,'#d98b4a');for(let i=0;i<7;i++){E(c,-.3+i*.1,-.035,.034,.034,RAIN[i%6],L*.6);E(c,-.31+i*.1,-.05,.01,.008,'#fff')}c.strokeStyle='#fff';c.lineWidth=.02;c.lineCap='round';c.beginPath();for(let i=0;i<=24;i++)c.lineTo(-.33+i*.0275,-.17+Math.sin(i*1.3)*.03);c.stroke();cane(c,-.44,-.62,.075,.62,L);cane(c,.365,-.62,.075,.62,L);B(c,-.48,-.345,.96,.06,.03,'#fff8ee');
   P(c,'#ff8cc6',[[-.56,-.58],[-.06,-1.05],[.06,-1.05],[.56,-.58]]);c.fillStyle='#fff';c.beginPath();c.moveTo(-.56,-.6);c.lineTo(-.49,-.67);c.lineTo(.49,-.67);c.lineTo(.56,-.6);for(let i=9;i>=0;i--){const x=-.56+i*.112;c.quadraticCurveTo(x+.056,-.6+(i%3?.11:.17),x,-.59)}c.closePath();c.fill();st(c,L);
   for(const [x,y,i] of [[-.2,-.82,0],[.02,-.92,2],[.22,-.83,3],[-.06,-.8,4]])E(c,x,y,.032,.032,RAIN[i],L*.7);E(c,0,-1.07,.05,.05,'#ff4a6e',L);E(c,-.015,-1.085,.014,.011,'#fff')}},
 tree:{h:1.14,sign:[0,-.7,.54,.15],who:[0,-.2,.38],
  back(c){for(const [x,y,r,k] of [[-.32,-.66,.22,'#4aa84d'],[.32,-.66,.22,'#4aa84d'],[-.18,-.88,.21,'#5fbf5a'],[.19,-.87,.21,'#57b553'],[0,-.95,.18,'#7ed06f'],[0,-.72,.27,'#5fbf5a']])E(c,x,y,r,r,k,L);for(const [x,y,r,k] of [[-.32,-.66,.19,'#4aa84d'],[.32,-.66,.19,'#4aa84d'],[-.18,-.86,.19,'#5fbf5a'],[.18,-.85,.19,'#57b553'],[0,-.74,.26,'#5fbf5a']])E(c,x,y,r,r,k);for(const [x,y] of [[-.36,-.73],[.38,-.7],[-.2,-.97],[.22,-.95],[-.06,-1.02],[.3,-.55],[-.28,-.55]]){E(c,x,y,.03,.03,'#ff5f7e',L*.6);E(c,x-.01,y-.01,.009,.007,'#fff')}
   P(c,'#9a6238',[[-.34,0],[-.25,-.12],[-.235,-.58],[.235,-.58],[.25,-.12],[.34,0]]);E(c,0,-.4,.19,.19,'#4a2a18',L)},
  front(c){P(c,'#9a6238',[[-.34,0],[-.25,-.12],[-.24,-.27],[.24,-.27],[.25,-.12],[.34,0]]);for(const [x,y] of [[-.13,-.2],[.02,-.16],[.13,-.21],[-.05,-.07]])line(c,'#7a4a28',.014,[x,y],[x+.015,y+.08]);B(c,-.4,-.325,.8,.065,.03,'#e2965f');for(const x of [.31,.4])line(c,INK,.03,[x,-.29],[x,0]);for(const x of [.31,.4])line(c,'#e2965f',.016,[x,-.29],[x,0]);for(let i=0;i<4;i++)line(c,'#c97b4a',.02,[.31,-.05-i*.065],[.4,-.05-i*.065]);
   for(const x of [-.33,.33]){line(c,INK,.009,[x,-.52],[x,-.46]);E(c,x,-.42,.07,.07,'#ffe27a50');B(c,x-.026,-.46,.052,.075,.018,'#ffe27a',L*.7)}}},
 fort:{h:1.14,sign:[0,-.73,.5,.15],who:[0,-.18,.42],
  back(c){B(c,-.34,-.68,.68,.68,0,'#b9b3d6');for(let i=0;i<5;i++)B(c,-.34+i*.145,-.76,.1,.1,.01,'#b9b3d6');B(c,-.21,-.6,.42,.42,.2,'#43345f')},
  front(c){B(c,-.34,-.29,.68,.29,0,'#b9b3d6');bricks(c,-.32,-.27,.64,.26,9,'#a097c4');
   for(const q of [-1,1]){const x=q*.42;B(c,x-.12,-.74,.24,.74,.01,'#a79fcb');bricks(c,x-.11,-.7,.22,.66,8,'#918ab8');B(c,x-.045,-.56,.09,.15,.045,'#43345f',L*.8);E(c,x,-.46,.03,.02,'#ffd98a');P(c,q<0?'#ff5f7e':'#8a5bff',[[x-.155,-.73],[x,-1],[x+.155,-.73]]);P(c,'#fff4',[[x-.12,-.74],[x-.015,-.95],[x-.03,-.74]],0);line(c,INK,.014,[x,-.99],[x,-1.12]);P(c,'#ffd23f',[[x,-1.12],[x+.1,-1.085],[x,-1.05]],L*.7)}
   B(c,-.31,-.335,.62,.06,.02,'#8a7fb8');P(c,'#5ef0bf',[[-.075,-.22],[.075,-.22],[.075,-.12],[0,-.04],[-.075,-.12]]);slimey(c,0,-.11,.038,'#ff8cc6')}},
 royal:{h:1.15,sign:[0,-.655,.5,.15],who:[0,-.18,.42],
  back(c){dome(c,0,-.72,.2,'#ffc93d');for(const q of [-1,1]){B(c,q*.42-.085,-.68,.17,.68,.01,'#ffeec2');dome(c,q*.42,-.67,.105,'#ffc93d')}B(c,-.34,-.74,.68,.74,.02,'#fff8e6');B(c,-.24,-.58,.48,.42,.2,'#6e2442')},
  front(c){for(const q of [-1,1]){c.beginPath();c.moveTo(q*.24,-.56);c.quadraticCurveTo(q*.06,-.5,q*.2,-.3);c.lineTo(q*.24,-.3);c.closePath();c.fillStyle=K('#e0355f');c.fill();st(c,L*.8);B(c,q*.42-.04,-.5,.08,.14,.04,'#6e2442',L*.8)}
   B(c,-.34,-.29,.68,.29,0,'#fff8e6');for(let i=0;i<4;i++){B(c,-.3+i*.16,-.23,.12,.17,.02,'#ffeec2',L*.6);gem(c,-.24+i*.16,-.14,.034,['#5ef0bf','#ff5f9e','#8a5bff','#4aa8ff'][i],L*.5)}B(c,-.52,-.04,1.04,.05,.01,'#ffc93d');B(c,-.44,-.34,.88,.06,.02,'#ffc93d');B(c,-.36,-.755,.72,.045,.01,'#ffc93d')}},
 shell:{h:1.06,sign:[0,-.66,.54,.15],who:[0,-.18,.42],
  back(c){for(let i=0;i<9;i++){const a=Math.PI*(1.02+i*.107),b=Math.PI*(1.02+(i+1)*.107),m=(a+b)/2,R=.6,x=t=>Math.cos(t)*R*.88,y=t=>-.34+Math.sin(t)*R;c.beginPath();c.moveTo(0,-.3);c.lineTo(x(a),y(a));c.quadraticCurveTo(Math.cos(m)*R*1.06,-.34+Math.sin(m)*R*1.17,x(b),y(b));c.closePath();c.fillStyle=K(i%2?'#ffc2d6':'#ff9ec0');c.fill();st(c,L)}B(c,-.38,-.6,.76,.6,.1,'#aeeaff');B(c,-.27,-.56,.54,.36,.12,'#2f6fa8')},
  front(c){for(const q of [-1,1]){c.save();c.translate(q*.47,0);c.scale(q,1);c.lineCap='round';for(const [k,w] of [[INK,.075],['#ff7a6b',.045]]){line(c,k,w,[0,0],[0,-.24],[.05,-.36]);line(c,k,w,[0,-.12],[-.09,-.24],[-.09,-.3]);line(c,k,w,[0,-.18],[.08,-.24])}c.restore()}
   B(c,-.4,-.29,.8,.29,.05,'#7fd6f5');c.strokeStyle='#fff';c.lineWidth=.018;for(const y of [-.2,-.1]){c.beginPath();for(let i=0;i<8;i++)c.arc(-.34+i*.097,y,.048,Math.PI,0,i%2>0);c.stroke()}B(c,-.45,-.345,.9,.06,.03,'#fff0c8');for(let i=0;i<7;i++)E(c,-.36+i*.12,-.315,.018,.018,'#fff',L*.5);E(c,0,-1,.055,.055,'#fff6fb',L);E(c,-.018,-1.02,.018,.013,'#fff')}},
 ufo:{h:1.08,sign:[0,-.25,.44,.13],who:[0,-.5,.36],
  back(c){c.beginPath();c.moveTo(-.3,-.52);c.bezierCurveTo(-.3,-1.04,.3,-1.04,.3,-.52);c.closePath();c.fillStyle='#d6f7ff';c.fill();st(c,L);line(c,INK,.018,[0,-.91],[0,-1.03]);E(c,0,-1.045,.034,.034,'#ff5f9e',L)},
  front(c){c.lineCap='round';line(c,'#ffffffd0',.03,[-.2,-.62],[-.17,-.76]);for(const q of [-1,1]){line(c,INK,.05,[q*.32,-.36],[q*.42,-.03]);line(c,'#b9b3d6',.026,[q*.32,-.36],[q*.42,-.03]);E(c,q*.43,-.02,.06,.022,'#8a7fb8',L)}
   P(c,'#fff6a870',[[-.2,-.36],[.2,-.36],[.31,0],[-.31,0]],0);E(c,0,-.4,.36,.1,'#4a3fc0',L);E(c,0,-.49,.52,.13,'#8a7bff',L);E(c,0,-.525,.4,.07,'#b3a8ff');for(let i=0;i<7;i++){const a=Math.PI*(.1+i*.133);E(c,Math.cos(a)*.44,-.475+Math.sin(a)*.085,.027,.027,['#ffd23f','#ff8cc6','#5ef0bf'][i%3],L*.7)}
   if(level()>3){E(c,0,-.74,.31,.07,'#4a3fc0',L);E(c,0,-.77,.33,.065,'#8a7bff',L);for(let i=0;i<5;i++){const a=Math.PI*(.14+i*.18);E(c,Math.cos(a)*.28,-.765+Math.sin(a)*.045,.02,.018,['#ff5f9e','#5ef0ff','#ffd23f'][i%3],L*.5)}}
   B(c,-.26,-.12,.52,.12,.02,'#3b3270');for(let i=0;i<4;i++)B(c,-.22+i*.12,-.085,.08,.035,.017,['#5ef0bf','#ffd23f','#ff8cc6','#8fe3ff'][i],0);B(c,-.31,-.165,.62,.055,.027,'#5ef0bf')}},
 crystal:{h:1.12,sign:[0,-.63,.5,.15],who:[0,-.18,.42],
  back(c){shard(c,-.38,.2,.74,'#8fe3ff','#5cc3ef');shard(c,.39,.2,.8,'#c59bff','#9f6cf0');shard(c,-.2,.24,.96,'#ff9ed8','#ee6fb8');shard(c,.2,.25,1.1,'#7fd0ff','#4aa4ee');shard(c,0,.26,.9,'#cdb9ff','#a583f5');B(c,-.23,-.57,.46,.4,.12,'#3a2470')},
  front(c){B(c,-.36,-.29,.72,.29,.03,'#a98bff');P(c,'#c3adff',[[-.35,-.28],[-.1,-.28],[-.24,-.01],[-.35,-.01]],0);P(c,'#8d6cf0',[[.12,-.28],[.35,-.28],[.35,-.01],[.2,-.01]],0);gem(c,0,-.13,.075,'#5ef0ff');B(c,-.41,-.345,.82,.06,.03,'#f1e8ff');shard(c,-.46,.13,.34,'#c59bff','#9f6cf0');shard(c,.47,.13,.38,'#ff9ed8','#ee6fb8');shard(c,-.35,.08,.2,'#8fe3ff','#5cc3ef')}}
};
export const isLux=id=>Object.hasOwn(SHOP,id),luxTall=id=>SHOP[id].h;
// كامل من برّا. اللوحة والمظلة من ملف الكشك، عشان نفس الخط ونفس الشكل.
export function luxArt(c,x,y,W,id,who,sign,awning,more){
 const q=SHOP[id],unit=f=>{c.save();c.translate(x,y);c.scale(W,W);c.lineJoin='round';f(c);c.restore()};
 unit(c=>{more?.(c,0);E(c,0,0,.56,.045,'#0003');q.back(c)});who?.(c,x+q.who[0]*W,y+q.who[1]*W,W*q.who[2]);unit(q.front);
 if(q.awn){const [a,b,d,e]=q.awn;awning(x+a*W,y+b*W,d*W,e*W)}const [a,b,d,e]=level()>3&&q.up||q.sign;sign(x+a*W,y+b*W,d*W,e*W,Math.max(.8,W*.012));if(more)unit(c=>more(c,1))
}

/* من داخل: العمدان والطاولة والسقف. g فيه w,h وحافة الطاولة CT وأول السقف top وطوله aw وسمك الخط s. */
const WOODS={truck:['#eef2fa','#c9d3e6'],sweet:['#e09a58','#c47a3a'],tree:['#b87a46','#8f5a30'],fort:['#a79fcb','#857cb0'],royal:['#fff6e0','#ffc93d'],shell:['#8fdcf5','#5fbfe0'],ufo:['#453a8a','#2f2766'],crystal:['#b79cff','#8d6cf0']};
export function luxInside(k,g,id,awning){
 const {w,h,CT,top,aw,s}=g,[A,D]=WOODS[id].map(K),pw=Math.max(18,Math.min(w,h*1.6)*.06),R=(x,y,W,H,r,f,l=s)=>{k.beginPath();k.roundRect?.(x,y,W,H,r);k.fillStyle=K(f);k.fill();if(l){k.strokeStyle=INK;k.lineWidth=l;k.stroke()}},O=(x,y,r,f,l=0,ry=r)=>{k.beginPath();k.ellipse(x,y,r,ry,0,0,TAU);k.fillStyle=K(f);k.fill();if(l){k.strokeStyle=INK;k.lineWidth=l;k.stroke()}},Q=(f,p,l=s)=>P(k,f,p,l);
 k.save();k.lineJoin='round';
 for(const x of [0,w-pw]){const y=top,H=CT-top+4;
  if(id==='sweet')cane(k,x+1,y,pw-2,H,s);
  else if(id==='truck'){R(x,y,pw,H,4,'#ff8cc6');for(let i=1;i<7;i++)O(x+pw/2,y+H*i/7,pw*.16,'#fff2a8',s*.6)}
  else if(id==='tree'){R(x,y,pw,H,6,'#9a6238');for(let i=0;i<6;i++)line(k,'#7a4a28',s*.9,[x+pw*(.25+rnd(i,2)*.5),y+H*i/6+8],[x+pw*(.25+rnd(i,2)*.5),y+H*i/6+H*.09]);for(let i=0;i<4;i++)O(x+pw*(i%2?.1:.9),y+H*(.3+i*.17),pw*.28,'#5fbf5a',s*.7,pw*.17)}
  else if(id==='fort'){R(x,y,pw,H,0,'#b9b3d6');for(let i=1;i<9;i++){line(k,'#8f87b8',s*.7,[x,y+H*i/9],[x+pw,y+H*i/9]);line(k,'#8f87b8',s*.7,[x+pw*(i%2?.35:.65),y+H*i/9],[x+pw*(i%2?.35:.65),y+H*(i+1)/9])}k.strokeStyle=INK;k.lineWidth=s;k.strokeRect(x,y,pw,H)}
  else if(id==='royal'){R(x+pw*.12,y,pw*.76,H,2,'#fff8e6');for(const q of [.36,.62])line(k,'#ecd9a8',s,[x+pw*q,y+pw],[x+pw*q,y+H-pw*.6]);R(x,y+aw*.8,pw,pw*.42,3,'#ffc93d');R(x,y+H-pw*.5,pw,pw*.5,3,'#ffc93d')}
  else if(id==='shell'){R(x+pw*.08,y,pw*.84,H,pw*.4,'#ff9a8a');for(let i=0;i<9;i++)O(x+pw*(.3+rnd(i,1)*.4),y+H*(i+.5)/9,pw*(.07+rnd(i,4)*.07),'#ffd0c6')}
  else if(id==='ufo'){R(x,y,pw,H,5,'#5a4fd0');R(x+pw*.36,y+pw*.4,pw*.28,H-pw*.8,pw*.14,'#5ef0ff',s*.6)}
  else{Q('#b79cff',[[x,y],[x+pw,y],[x+pw,y+H],[x,y+H]]);for(let i=0;i<4;i++)P(k,i%2?'#8fe3ff':'#ff9ed8',[[x,y+H*(i+.3)/4],[x+pw,y+H*i/4],[x+pw,y+H*(i+.55)/4],[x,y+H*(i+.75)/4]],0);k.strokeStyle=INK;k.lineWidth=s;k.strokeRect(x,y,pw,H)}
 }
 // الطاولة: نفس المكان ونفس الطول، ونقشتها تختلف.
 const H=h-CT;k.fillStyle=A;k.fillRect(0,CT,w,H);
 if(id==='truck'){k.fillStyle=K('#ff8cc6');k.fillRect(0,CT+H*.62,w,H*.12)}
 else if(id==='sweet')for(let i=0;i<22;i++)O(w*((i*.618+.05)%1),CT+H*(.16+rnd(i,2)*.62),Math.max(3,w*.008),RAIN[i%6],s*.4);
 else if(id==='tree')for(let i=0;i<3;i++){k.strokeStyle='#8f5a3080';k.lineWidth=s;for(const r of [.3,.6,.9]){k.beginPath();k.ellipse(w*(.17+i*.33),CT+H*.46,w*.1*r,H*.24*r,0,0,TAU);k.stroke()}}
 else if(id==='fort')for(let r=0;r<4;r++)for(let i=0;i<6;i++){k.strokeStyle=K('#857cb0');k.lineWidth=s*.8;k.strokeRect(w*(i-(r%2)*.5)/5,CT+H*(.09+r*.2),w/5,H*.2)}
 else if(id==='royal'){k.strokeStyle='#e6d2a0';k.lineWidth=s;for(let i=0;i<5;i++){k.beginPath();k.moveTo(w*i/5,CT+H*.15);k.bezierCurveTo(w*(i+.4)/5,CT+H*.4,w*(i+.2)/5,CT+H*.6,w*(i+.9)/5,CT+H*.8);k.stroke()}}
 else if(id==='shell'){k.strokeStyle='#ffffffb0';k.lineWidth=s*1.2;for(let r=0;r<3;r++){k.beginPath();for(let x=0;x<=w+20;x+=w/40)k.lineTo(x,CT+H*(.24+r*.22)+Math.sin(x/w*26+r)*H*.03);k.stroke()}}
 else if(id==='ufo')for(let r=0;r<2;r++)line(k,r?'#ff8cc6':'#5ef0ff',s*1.4,[0,CT+H*(.2+r*.5)],[w*.3,CT+H*(.2+r*.5)],[w*.34,CT+H*(.28+r*.5)],[w*.66,CT+H*(.28+r*.5)],[w*.7,CT+H*(.2+r*.5)],[w,CT+H*(.2+r*.5)]);
 else for(let i=0;i<7;i++)P(k,i%2?'#ffffff30':'#8fe3ff50',[[w*i/7,CT],[w*(i+1)/7,CT],[w*(i+.6)/7,CT+H*.86],[w*(i+.1)/7,CT+H*.86]],0);
 k.fillStyle='#ffffff45';k.fillRect(0,CT,w,H*.07);k.fillStyle=D;k.fillRect(0,CT+H*.86,w,H);line(k,INK,s,[0,CT],[w,CT]);line(k,INK,s,[0,CT+H*.86],[w,CT+H*.86]);
 // السقف.
 const n=Math.max(7,Math.round(w/58));
 if(id==='truck'){R(-6,top-4,w+12,aw*.55,10,'#ff5f9e');awning(k,-w*.02,top+aw*.44,w*1.04,aw*.62);for(let i=0;i<n*2;i++)O(w*(i+.5)/(n*2),top+aw*.24,Math.max(3,aw*.055),'#fff2a8',s*.5)}
 else if(id==='sweet'){R(-6,top-4,w+12,aw*.5,0,'#ff8cc6');k.beginPath();k.moveTo(-6,top+aw*.3);const m=n+3,q=(w+12)/m;for(let i=0;i<m;i++){const x=-6+i*q,d=aw*(.45+rnd(i,5)*.52);k.lineTo(x+q*.08,top+d);k.arc(x+q*.5,top+d,q*.42,Math.PI,0,true);k.lineTo(x+q,top+aw*.42)}k.lineTo(w+6,top+aw*.3);k.closePath();k.fillStyle='#fff';k.fill();k.strokeStyle=INK;k.lineWidth=s;k.stroke();for(let i=0;i<n;i++)O(w*(i+.5)/n,top+aw*.17,aw*.12,RAIN[i%6],s*.8)}
 else if(id==='tree'){for(let r=0;r<2;r++)for(let i=0;i<=n;i++)O(w*(i+(r?0:.5))/n,top+aw*(r?.18:.42),aw*(.36+rnd(i,r)*.12),['#4aa84d','#5fbf5a','#7ed06f'][(i+r)%3],s*.8);for(let i=0;i<n;i+=2)O(w*(i+.6)/n,top+aw*.34,aw*.08,'#ff5f7e',s*.5);for(const x of [.18,.82]){line(k,INK,s,[w*x,top+aw*.6],[w*x,top+aw*1.05]);O(w*x,top+aw*1.28,aw*.4,'#ffe27a40');R(w*x-aw*.13,top+aw*1.05,aw*.26,aw*.36,aw*.08,'#ffe27a')}}
 else if(id==='fort'){R(-6,top-4,w+12,aw*.62,0,'#b9b3d6');for(let i=0;i<n*2;i++)line(k,'#8f87b8',s*.7,[w*i/(n*2),top+(i%2?0:aw*.3)],[w*i/(n*2),top+(i%2?aw*.3:aw*.58)]);line(k,'#8f87b8',s*.7,[0,top+aw*.3],[w,top+aw*.3]);for(let i=0;i<n+2;i++)Q(['#ff5f7e','#ffd23f','#8a5bff','#5ef0bf'][i%4],[[w*i/(n+2)+2,top+aw*.6],[w*(i+1)/(n+2)-2,top+aw*.6],[w*(i+.5)/(n+2),top+aw*1.08]],s*.8)}
 else if(id==='royal'){const m=5;for(let i=0;i<m;i++){k.beginPath();k.moveTo(w*i/m,top);k.lineTo(w*(i+1)/m,top);k.quadraticCurveTo(w*(i+.5)/m,top+aw*1.75,w*i/m,top);k.closePath();k.fillStyle=K(i%2?'#c92a52':'#e0355f');k.fill();k.strokeStyle='#ffc93d';k.lineWidth=s*2.2;k.stroke();k.strokeStyle=INK;k.lineWidth=s*.6;k.stroke()}for(let i=1;i<m;i++){R(w*i/m-aw*.07,top+aw*.4,aw*.14,aw*.4,3,'#ffc93d',s*.7);O(w*i/m,top+aw*.4,aw*.11,'#fff0a8',s*.7)}R(-6,top-4,w+12,aw*.42,0,'#ffc93d');for(let i=0;i<n;i++)gem(k,w*(i+.5)/n,top+aw*.2,aw*.13,['#5ef0bf','#ff5f9e','#8a5bff','#4aa8ff'][i%4],s*.6)}
 else if(id==='shell'){const m=n+1;for(let i=0;i<m;i++){const x=w*(i+.5)/m,r=w/m*.56;k.beginPath();k.moveTo(x-r,top+aw*.2);k.bezierCurveTo(x-r*1.1,top+aw*1.2,x+r*1.1,top+aw*1.2,x+r,top+aw*.2);k.closePath();k.fillStyle=K(i%2?'#ffc2d6':'#ff9ec0');k.fill();k.strokeStyle=INK;k.lineWidth=s;k.stroke();for(const q of [-.5,0,.5])line(k,'#ffffffa0',s,[x+q*r*.4,top+aw*.25],[x+q*r*1.1,top+aw*.8])}R(-6,top-4,w+12,aw*.36,0,'#fff0c8');for(let i=0;i<=m;i++)O(w*i/m,top+aw*.32,aw*.13,'#fff6fb',s*.8)}
 else if(id==='ufo'){k.beginPath();k.moveTo(-6,top-4);k.lineTo(w+6,top-4);k.lineTo(w+6,top+aw*.35);k.quadraticCurveTo(w/2,top+aw*1.35,-6,top+aw*.35);k.closePath();k.fillStyle=K('#8a7bff');k.fill();k.strokeStyle=INK;k.lineWidth=s;k.stroke();R(-6,top-4,w+12,aw*.26,0,'#5a4fd0')}
 else{for(let i=0;i<n*2;i++){const x=w*(i+.5)/(n*2),W=w/(n*2),d=aw*(.55+rnd(i,3)*.65),c=['#8fe3ff','#c59bff','#ff9ed8','#7fd0ff'][i%4];Q(c,[[x-W*.56,top],[x+W*.56,top],[x+W*.4,top+d*.6],[x,top+d],[x-W*.4,top+d*.6]],s*.8);P(k,'#ffffff70',[[x-W*.4,top+4],[x-W*.05,top+4],[x-W*.1,top+d*.6],[x-W*.3,top+d*.55]],0)}R(-6,top-4,w+12,aw*.24,0,'#8d6cf0')}
 k.restore()
}
// حركة خفيفة فوق المحل: كل محل له حركته.
export function luxFx(c,g,id,t){
 const {w,h,CT,top,aw}=g,r=Math.max(2.5,Math.min(w,h)*.009);
 if(id==='truck'||id==='ufo'){const n=id==='ufo'?11:Math.max(7,Math.round(w/58))*2;for(let i=0;i<n;i++){const x=w*(i+.5)/n,y=id==='ufo'?top+aw*.35+Math.sin((i+.5)/n*Math.PI)*aw*.42:top+aw*.24,on=(i+Math.floor(t*4))%3;E(c,x,y,id==='ufo'?r*1.5:r*.9,id==='ufo'?r*1.5:r*.9,on?'#fff6b8':['#ffd23f','#ff8cc6','#5ef0bf'][i%3])}return}
 for(let i=0;i<11;i++){const a=(i*.618+.09)%1,v=.05+rnd(i,2)*.05,k=(t*v+rnd(i,3))%1,up=id==='shell',y=top+aw+(CT-top-aw)*(up?1-k:k),x=w*a+Math.sin(t*1.2+i)*w*.02;c.globalAlpha=Math.min(1,k*6,(1-k)*6)*.9;
  if(id==='shell'){c.strokeStyle='#fff';c.lineWidth=r*.4;c.beginPath();c.arc(x,y,r*(1+rnd(i,4)),0,TAU);c.stroke()}
  else if(id==='sweet'){c.save();c.translate(x,y);c.rotate(t+i);B(c,-r*1.2,-r*.4,r*2.4,r*.8,r*.4,RAIN[i%6],0);c.restore()}
  else if(id==='tree')i%2?E(c,x,y,r*1.6,r*.8,'#7ed06f'):E(c,x,y,r*.8,r*.8,Math.sin(t*4+i)>0?'#fff6a8':'#ffe27a80');
  else if(id==='fort')E(c,x,y,r*.9,r*.9,['#ff5f7e','#ffd23f','#8a5bff'][i%3]);
  else{const z=r*(1.1+Math.sin(t*5+i*2)*.7);P(c,id==='royal'?'#ffe27a':'#ffffff',[[x,y-z*1.7],[x+z*.4,y-z*.4],[x+z*1.7,y],[x+z*.4,y+z*.4],[x,y+z*1.7],[x-z*.4,y+z*.4],[x-z*1.7,y],[x-z*.4,y-z*.4]],0)}}c.globalAlpha=1
}
/* موقع البنا: المحل باهت، واللي انبنى منه واضح من تحت لفوق، والسقالة حوله. pic كانفس فيه المحل كامل. */
export const SHOWN=[0,.36,.7,1];
// والتطوير نفس الشي: base المحل الحين، وpic المحل بعد ما يكبر، وhalf وhigh قياسه، وbox قياس الصورة.
export function siteArt(c,x,y,W,id,pic,part,t,busy,{half=.57,high=0,box=[1.3,1.35,1.25],ghost=.2}={}){
 const H=(high||SHOP[id].h)*W,top=y-H*part,l=Math.max(1.2,W*.012),put=p=>c.drawImage(p,x-W*box[0]/2,y-W*box[2],W*box[0],W*box[1]);c.save();c.lineJoin=c.lineCap='round';
 if(part<1){c.globalAlpha=ghost;put(pic);c.globalAlpha=1}
 c.save();c.beginPath();c.rect(x-W*2,top,W*4,H*2);c.clip();put(pic);c.restore();
 if(part<1){const Y=Math.min(y-W*.16,top-W*.03);for(const q of [-half-.05,.07-half,half-.07,half+.05])for(const [k,z] of [[INK,3],['#ffb35c',1.6]])line(c,k,l*z,[x+q*W,y],[x+q*W,Y-W*.1]);for(let i=1;y-i*W*.3>Y-W*.02;i++)for(const q of [-1,1])for(const [k,z] of [[INK,3.4],['#e2965f',2]])line(c,k,l*z,[x+q*W*(half-.11),y-i*W*.3],[x+q*W*(half+.1),y-i*W*.3]);for(const [k,z] of [[INK,5],['#e2965f',3.2]])line(c,k,l*z,[x-W*(half+.11),Y],[x+W*(half+.11),Y]);
  for(const [a,b] of [[0,0],[1,0],[2,0],[.5,1],[1.5,1],[1,2]])B(c,x-W*.44+a*W*.095,y+W*.05-b*W*.05,W*.09,W*.046,W*.008,'#e0714a',l*.8);for(const q of [.34,.5]){P(c,'#ff8a2f',[[x+q*W-W*.045,y+W*.095],[x+q*W,y-W*.03],[x+q*W+W*.045,y+W*.095]],l*.8);line(c,'#fff',l*1.6,[x+q*W-W*.02,y+W*.045],[x+q*W+W*.02,y+W*.045])}
  if(busy)for(let i=0;i<4;i++){const k=(t*1.1+i*.25)%1;c.globalAlpha=(1-k)*.55;E(c,x+Math.sin(i*2.3+Math.floor(t*1.1+i*.25))*W*.4,Y-k*W*.12,W*(.02+k*.04),W*(.02+k*.04),'#fff')}c.globalAlpha=1}
 c.restore()
}
export const HAMMER='<svg class="ic" viewBox="0 0 44 38" aria-hidden="true"><path d="M20 15 25 20 12 35Q8 38 5 34 3 31 7 28Z" fill="#e2965f" stroke="#33174e" stroke-width="2.500" stroke-linejoin="round"/><path d="M14 9 22 2 40 15 38 23 31 24 27 18 21 21Z" fill="#b9c4dc" stroke="#33174e" stroke-width="2.500" stroke-linejoin="round"/></svg>';
