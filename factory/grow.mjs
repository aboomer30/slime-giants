// المحل كل ما يكبر: اللي ينضاف حول كل محل من المستوى ٢ لين ٥، من برّا ومن داخل. رسم بس، بدون قواعد ولا شبكة.
// نفس وحدة lux.mjs: عرض المحل ١، والأرض صفر، وفوق بالسالب. والمحل الأصلي ما يتغير، كل شي ينضاف حوله.
import {B,P,E,line,gem,dome,shard,bricks,slimey,cane,RAIN,L,INK} from './lux.mjs';
const TAU=Math.PI*2;
// نص العرض والطول بكل مستوى، عشان المحل الكبير يدخل بمكانه كامل.
export const HALF=[0,.6,.88,1.07,1.07,1.08],HIGH=[0,1.2,1.26,1.34,1.68,1.9];
export const growFit=(W,H,l=1)=>Math.min(W/HALF[l]/2,H/(HIGH[l]+.1));
const pole=(c,x,y,h,w=.02,k='#b9b3d6')=>{line(c,INK,w*2,[x,y],[x,y-h]);line(c,k,w,[x,y],[x,y-h])};
const flag=(c,x,y,h,k,q=1)=>{pole(c,x,y,h,.011,'#fff');P(c,k,[[x,y-h],[x+q*.13,y-h+.042],[x,y-h+.085]],L*.8)};
const bulbs=(c,x,y,X,Y,d,n)=>{const m=[(x+X)/2,Math.max(y,Y)+d*2];c.strokeStyle=INK;c.lineWidth=.01;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(m[0],m[1],X,Y);c.stroke();for(let i=1;i<n;i++){const t=i/n,a=(1-t)*(1-t),b=2*t*(1-t),e=t*t,p=a*x+b*m[0]+e*X,q=a*y+b*m[1]+e*Y+.018;E(c,p,q,.034,.034,'#ffe27a50');E(c,p,q,.017,.02,['#ffe27a','#ff8cc6','#5ef0bf','#8fe3ff'][i%4],L*.45)}};
const lamp=(c,x,h)=>{pole(c,x,0,h,.02,'#6d5a9a');E(c,x,-h-.02,.1,.1,'#ffe27a45');E(c,x,-h-.02,.045,.05,'#ffe88f',L*.8);B(c,x-.045,-.03,.09,.03,.01,'#6d5a9a',L*.7)};
const pot=(c,x,r,k)=>{for(const [a,b] of [[-.6,-1.5],[.6,-1.5],[0,-1.95],[-.25,-1.2],[.3,-1.15]])E(c,x+a*r,b*r,r*.52,r*.52,'#5fbf5a',L*.6);for(const [a,b] of [[-.6,-1.6],[.62,-1.5],[0,-2.05]])E(c,x+a*r,b*r,r*.26,r*.26,k,L*.5);P(c,'#e2774f',[[x-r*.8,-r],[x+r*.8,-r],[x+r*.55,0],[x-r*.55,0]],L*.8);B(c,x-r*.92,-r*1.12,r*1.84,r*.3,r*.1,'#f08a5f',L*.7)};
export const crown=(c,x,y,r)=>{P(c,'#ffd23f',[[x-r*.86,y],[x-r*1.05,y-r*1.05],[x-r*.48,y-r*.55],[x,y-r*1.3],[x+r*.48,y-r*.55],[x+r*1.05,y-r*1.05],[x+r*.86,y]],L*.9);for(const [a,b,k] of [[-1.05,-1.08,'#ff5f9e'],[0,-1.34,'#5ef0bf'],[1.05,-1.08,'#8fe3ff']])E(c,x+a*r,y+b*r,r*.17,r*.17,k,L*.5)};
const star=(c,x,y,r,k='#fff3a8')=>P(c,k,[[x,y-r],[x+r*.28,y-r*.28],[x+r,y],[x+r*.28,y+r*.28],[x,y+r],[x-r*.28,y+r*.28],[x-r,y],[x-r*.28,y-r*.28]],L*.4);
const stars=(c,...p)=>p.forEach(([x,y,r])=>star(c,x,y,r));
const teeth=(c,x,y,w,n,k)=>{const q=w/(n*2-1);for(let i=0;i<n;i++)B(c,x+i*q*2,y-.075,q,.085,.008,k)};
const tower=(c,x,w,h,k,d,roof)=>{B(c,x-w/2,-h,w,h,.01,k);bricks(c,x-w/2+.01,-h+.03,w-.02,h-.06,9,d);for(const y of [-.76,-.36])if(-y<h-.1){B(c,x-.04,y*h-.05,.08,.14,.04,'#43345f',L*.8);E(c,x,y*h+.04,.026,.02,'#ffd98a')}P(c,roof,[[x-w*.66,-h+.01],[x,-h-.28],[x+w*.66,-h+.01]]);P(c,'#fff4',[[x-w*.5,-h],[x-.012,-h-.23],[x-.03,-h]],0);flag(c,x,-h-.27,.13,'#ffd23f')};
const rainbow=(c,y,r)=>{c.lineCap='butt';RAIN.forEach((k,i)=>{c.strokeStyle=k;c.lineWidth=.045;c.beginPath();c.arc(0,y,r-i*.04,Math.PI,TAU);c.stroke()});c.strokeStyle=INK;c.lineWidth=L*.8;for(const q of [r+.022,r-.222]){c.beginPath();c.arc(0,y,q,Math.PI,TAU);c.stroke()}};
const palm=(c,x,h,q)=>{line(c,INK,.062,[x,0],[x+q*.03,-h*.5],[x+q*.02,-h]);line(c,'#b87a46',.036,[x,0],[x+q*.03,-h*.5],[x+q*.02,-h]);const X=x+q*.02;for(const [k,w] of [[INK,.062],['#3fae62',.036]]){c.strokeStyle=k;c.lineWidth=w;c.lineCap='round';for(const [a,b] of [[-.2,.02],[-.15,-.11],[0,-.16],[.15,-.11],[.2,.02]]){c.beginPath();c.moveTo(X,-h);c.quadraticCurveTo(X+a*.6,-h+b-.05,X+a,-h+b+.05);c.stroke()}}for(const a of [-.03,.04])E(c,X+a,-h+.03,.027,.027,'#e2965f',L*.6)};
const ufo=(c,x,y,r,k)=>{c.beginPath();c.moveTo(x-r*.55,y);c.bezierCurveTo(x-r*.55,y-r*1.05,x+r*.55,y-r*1.05,x+r*.55,y);c.closePath();c.fillStyle='#d6f7ff';c.fill();c.strokeStyle=INK;c.lineWidth=L*.8;c.stroke();slimey(c,x,y-r*.1,r*.3,k);E(c,x,y+r*.06,r,r*.28,'#8a7bff',L);for(let i=-1;i<2;i++)E(c,x+i*r*.5,y+r*.14,r*.09,r*.09,'#ffd23f',L*.5);P(c,'#fff6a860',[[x-r*.3,y+r*.3],[x+r*.3,y+r*.3],[x+r*.5,y+r*1.1],[x-r*.5,y+r*1.1]],0)};
const clam=(c,x,r,q)=>{c.beginPath();c.ellipse(x-q*r*.1,-r*.45,r,r*.95,-q*.5,Math.PI,TAU);c.closePath();c.fillStyle='#ffc2d6';c.fill();c.strokeStyle=INK;c.lineWidth=L;c.stroke();for(const a of [-.45,0,.45])line(c,'#ff8fb4',.012,[x+a*r*.3,-r*.5],[x+a*r*1.4-q*r*.2,-r*1.15]);E(c,x,-r*.24,r*1.02,r*.3,'#ff9ec0',L);E(c,x,-r*.42,r*.72,r*.16,'#7a3a5c',L*.6);E(c,x,-r*.62,r*.33,r*.33,'#fff6fb',L*.8);E(c,x-r*.1,-r*.73,r*.1,r*.08,'#fff')};
const lolly=(c,x,h,r,k)=>{pole(c,x,0,h,.02,'#fff');E(c,x,-h-r*.6,r,r,k,L);c.strokeStyle='#fff';c.lineWidth=r*.2;c.beginPath();for(let a=0;a<11;a+=.3)c.lineTo(x+Math.cos(a)*a*r*.077,-h-r*.6+Math.sin(a)*a*r*.077);c.stroke()};

/* كل محل: وش ينضاف ورا، ووش ينضاف قدام. l هو المستوى، وكل مستوى يبقى فيه اللي قبله. */
const MORE={
 stall:{
  back(c,l,aw){
   if(l>3){B(c,-.36,-1.42,.72,.6,.02,'#fff3e0');for(const x of [-.2,.2]){B(c,x-.075,-1.27,.15,.2,.03,'#8fe3ff');line(c,INK,L*.8,[x,-1.27],[x,-1.07]);B(c,x-.095,-1.08,.19,.045,.015,'#e2965f',L*.8)}aw?.(-.42,-1.52,.84,.2)}
   if(l>4){slimey(c,0,-1.5,.17,'#7ee07f');crown(c,0,-1.655,.085)}
   if(l>2){pole(c,.86,0,.74,.02,'#fff');for(let i=0;i<4;i++)P(c,i%2?'#fff':'#ff6fae',[[.64+i*.11,-.6],[.86,-.84],[.75+i*.11,-.6]],L*.7)}},
  front(c,l){
   if(l>1){for(const q of [-1,1]){lamp(c,q*.62,.62);bulbs(c,q*.62,-.6,q*.5,-.76,.03,4)}pot(c,-.74,.07,'#ff8cc6');pot(c,.745,.07,'#ffd23f')}
   if(l>2){B(c,.72,-.25,.28,.04,.02,'#e2965f');pole(c,.86,0,.22,.02,'#c97b4a');slimey(c,.86,-.25,.062,'#8fe3ff');B(c,-.99,-.21,.18,.04,.012,'#e2965f',L*.8);B(c,-.99,-.12,.18,.035,.012,'#c97b4a',L*.8);for(const x of [-.97,-.83])line(c,INK,.022,[x,-.1],[x,0])}
   if(l>4)stars(c,[-.5,-1.55,.05],[.5,-1.6,.06],[-.74,-1.1,.045],[.78,-1.12,.05])}},
 truck:{
  back(c,l){
   if(l>2){for(const x of [-.9,-.68]){E(c,x,-.075,.075,.075,INK);E(c,x,-.075,.04,.04,'#dfe6f2')}line(c,INK,.03,[-.62,-.13],[-.48,-.13]);B(c,-.99,-.6,.4,.5,.06,'#8fe3ff');B(c,-.94,-.5,.3,.18,.02,'#4a6f9a');for(let i=0;i<4;i++)P(c,i%2?'#fff':'#ffd23f',[[-.96+i*.085,-.54],[-.875+i*.085,-.54],[-.88+i*.085,-.44],[-.955+i*.085,-.44]],L*.6);slimey(c,-.79,-.33,.06,'#ffb35c');B(c,-.97,-.31,.36,.04,.015,'#ffd23f',L*.8);E(c,-.79,-.2,.045,.045,'#fff',L*.6)}
   if(l>3){pole(c,-.13,-.98,.42,.018,'#fff');for(let i=0;i<4;i++)P(c,i%2?'#fff':'#5ef0bf',[[-.37+i*.12,-1.3],[-.13,-1.5],[-.25+i*.12,-1.3]],L*.7);slimey(c,-.28,-1.04,.07,'#ff8cc6');slimey(c,.02,-1.04,.07,'#ffd23f')}},
  front(c,l){
   if(l>1){for(const q of [-1,1])lamp(c,q*(l>2&&q<0?1.03:.68),.5);bulbs(c,-.48,-.8,.24,-.8,.02,8);flag(c,.18,-.8,.26,'#5ef0bf')}
   if(l>3){B(c,-.46,-1.03,.7,.04,.015,'#ffd23f');for(let i=0;i<8;i++)line(c,INK,.014,[-.44+i*.094,-1.03],[-.44+i*.094,-1.12]);B(c,-.46,-1.14,.7,.028,.012,'#ff8cc6',L*.8)}
   if(l>4){slimey(c,-.13,-1.52,.1,'#8fe04a');crown(c,-.13,-1.62,.06);for(const [x,y,k] of [[.8,-1.02,'#ff5f7e'],[.95,-.9,'#ffd23f'],[.88,-1.18,'#8fe3ff'],[-.86,-.98,'#a97bff'],[-.98,-.86,'#5ef0bf']]){line(c,INK,.01,[x,y],[x>0?.88:-.86,-.6]);E(c,x,y,.075,.09,k,L);E(c,x-.025,y-.035,.018,.024,'#fff9')}stars(c,[.42,-1.2,.055],[-.58,-1.24,.05])}}},
 sweet:{
  back(c,l){
   if(l>4)rainbow(c,-.2,1.02);
   if(l>3){B(c,-.27,-1.3,.54,.5,.03,'#ffd9ec');c.fillStyle='#fff';c.beginPath();c.moveTo(-.28,-1.31);c.lineTo(.28,-1.31);for(let i=4;i>=0;i--)c.quadraticCurveTo(-.28+.112*(i+.5),-1.31+(i%2?.2:.12),-.28+.112*i,-1.25);c.closePath();c.fill();c.strokeStyle=INK;c.lineWidth=L;c.stroke();B(c,-.18,-1.49,.36,.19,.03,'#ff9fc8');for(const x of [-.1,0,.1]){B(c,x-.014,-1.6,.028,.11,.01,'#8fe3ff',L*.6);E(c,x,-1.63,.016,.028,'#ffb14a',L*.5)}}
   if(l>2){B(c,-1,-.42,.34,.42,.02,'#d98b4a');P(c,'#8fe3ff',[[-1.05,-.4],[-.83,-.68],[-.61,-.4]]);B(c,-.88,-.2,.1,.2,.05,'#6b3a24',L*.8);for(const x of [-.95,-.71])E(c,x,-.29,.034,.034,'#ffe27a',L*.7);E(c,-.83,-.7,.035,.035,'#ff4a6e',L*.8);lolly(c,.76,.44,.12,'#5ef0bf');lolly(c,.93,.28,.1,'#ffd23f')}},
  front(c,l){
   if(l>1)for(const q of [-1,1]){cane(c,q*.63-.026,-.4,.052,.4,L*.9);c.strokeStyle=INK;c.lineCap='round';for(const [k,w] of [[INK,.075],['#fff',.045]]){c.strokeStyle=k;c.lineWidth=w;c.beginPath();c.arc(q*.63-q*.07,-.4,.07,q>0?-Math.PI:-Math.PI*.98,0);c.stroke()}for(const [x,k] of [[.54,'#5ef0bf'],[.73,'#ff8cc6']]){c.beginPath();c.arc(q*x,0,.05,Math.PI,TAU);c.closePath();c.fillStyle=k;c.fill();c.strokeStyle=INK;c.lineWidth=L*.8;c.stroke()}}
   if(l>4){crown(c,0,-1.67,.085);stars(c,[-.5,-1.42,.05],[.52,-1.44,.055])}}},
 tree:{
  back(c,l){
   if(l>4)rainbow(c,-.3,1.02);
   if(l>3){for(const [x,y,r] of [[-.2,-1.12,.16],[.2,-1.12,.16],[0,-1.2,.2]])E(c,x,y,r,r,'#4aa84d',L);B(c,-.17,-1.42,.34,.3,.02,'#e2965f');B(c,-.055,-1.33,.11,.13,.05,'#ffe27a',L*.8);P(c,'#ff7a6b',[[-.24,-1.4],[0,-1.62],[.24,-1.4]])}
   if(l>2){for(const [x,y,r] of [[.72,-.72,.15],[.95,-.72,.14],[.83,-.86,.16]])E(c,x,y,r,r,'#57b553',L);P(c,'#9a6238',[[.73,0],[.77,-.12],[.77,-.62],[.9,-.62],[.9,-.12],[.94,0]]);B(c,.69,-.66,.29,.26,.02,'#e2965f');B(c,.79,-.56,.09,.16,.04,'#4a2a18',L*.8);P(c,'#ffd23f',[[.64,-.64],[.835,-.84],[1.03,-.64]]);c.strokeStyle=INK;c.lineWidth=.02;c.beginPath();c.moveTo(.42,-.42);c.quadraticCurveTo(.56,-.3,.72,-.42);c.stroke();for(let i=0;i<5;i++)B(c,.43+i*.056,-.4+Math.sin((i+.5)/5*Math.PI)*.055,.04,.025,.006,'#e2965f',L*.6)}
   if(l>1){line(c,INK,.075,[-.3,-.6],[-.74,-.64]);line(c,'#9a6238',.045,[-.3,-.6],[-.74,-.64]);for(const [x,y] of [[-.74,-.68],[-.62,-.74]])E(c,x,y,.08,.07,'#5fbf5a',L*.8)}},
  front(c,l){
   if(l>1){for(const x of [-.71,-.55])line(c,INK,.012,[x,-.62],[x,-.2]);B(c,-.75,-.22,.24,.035,.012,'#ff8cc6',L*.8);slimey(c,-.63,-.225,.058,'#8fe3ff');for(const [x,r,k] of [[.5,.05,'#ff5f7e'],[.6,.036,'#ffd23f']]){B(c,x-r*.35,-r*1.1,r*.7,r*1.1,.01,'#fff3dc',L*.7);c.beginPath();c.arc(x,-r,r,Math.PI,TAU);c.closePath();c.fillStyle=k;c.fill();c.strokeStyle=INK;c.lineWidth=L*.8;c.stroke()}}
   if(l>3){for(const [k,w] of [[INK,.11],['#ffd23f',.075]]){c.strokeStyle=k;c.lineWidth=w;c.lineCap='round';c.beginPath();c.moveTo(-.4,-.32);c.bezierCurveTo(-.62,-.3,-.66,-.06,-1,-.04);c.stroke()}}
   if(l>4){crown(c,0,-1.6,.085);for(const [x,y,k] of [[-.55,-1.18,'#ff8cc6'],[.5,-1.2,'#8fe3ff']])for(const q of [-1,1])E(c,x+q*.035,y,.036,.046,k,L*.6)}}},
 fort:{
  back(c,l){
   if(l>3){B(c,-.23,-1.36,.46,.9,.01,'#cfc9e8');bricks(c,-.22,-1.32,.44,.5,10,'#b5add4');teeth(c,-.25,-1.36,.5,4,'#cfc9e8');for(const x of [-.11,.11]){B(c,x-.05,-1.22,.1,.17,.05,'#43345f',L*.8);E(c,x,-1.11,.032,.022,'#ffd98a')}if(l<5)flag(c,0,-1.4,.24,'#ff5f9e')}
   // التنين الصغير: صديق القلعة.
   if(l>4){for(const q of [-1,1])P(c,'#4cc98a',[[-.6+q*.1,-1.02],[-.6+q*.38,-1.4],[-.6+q*.3,-1.14],[-.6+q*.42,-1.1],[-.6+q*.12,-.9]]);B(c,-.7,-1.14,.2,.4,.09,'#5ef0a0');for(const q of [-1,1])P(c,'#ffd23f',[[-.6+q*.06,-1.36],[-.6+q*.12,-1.5],[-.6+q*.14,-1.32]],L*.8);E(c,-.6,-1.24,.17,.15,'#5ef0a0',L);E(c,-.6,-1.17,.12,.07,'#b8ffd8',L*.6);for(const q of [-1,1]){E(c,-.6+q*.07,-1.28,.034,.042,'#fff',L*.6);E(c,-.6+q*.07,-1.275,.016,.022,INK);E(c,-.6+q*.04,-1.185,.009,.009,INK)}c.strokeStyle=INK;c.lineWidth=.012;c.beginPath();c.arc(-.6,-1.17,.045,.3,Math.PI-.3);c.stroke()}
   for(const q of [-1,1]){if(l>1){const w=l>2?.44:.3,x=q>0?.46:-.46-w;B(c,x,-.4,w,.4,.01,'#b9b3d6');bricks(c,x+.02,-.37,w-.04,.34,7,'#a097c4');teeth(c,x,-.4,w,l>2?4:3,'#b9b3d6')}if(l>2)tower(c,q*.88,.24,.86,'#a79fcb','#918ab8',q<0?'#5ef0bf':'#ff8cc6')}},
  front(c,l){
   if(l>1)for(const q of [-1,1]){const x=q*.62;line(c,INK,.034,[x,-.16],[x,-.26]);E(c,x,-.31,.075,.085,'#ffb14a45');P(c,'#ff8a2e',[[x-.035,-.26],[x-.03,-.32],[x,-.39],[x+.03,-.32],[x+.035,-.26]],L*.7);E(c,x,-.285,.014,.024,'#ffe27a')}
   if(l>3){E(c,0,.035,.98,.062,'#5fc7f0',L);for(const [x,w] of [[-.7,.1],[-.38,.08],[.42,.1],[.74,.07]])line(c,'#ffffffc0',.012,[x-w,.035],[x+w,.035]);P(c,'#d9945a',[[-.12,-.045],[.12,-.045],[.15,.1],[-.15,.1]]);for(const y of [-.005,.045])line(c,'#a8683c',.012,[-.128,y],[.128,y])}
   if(l>4){crown(c,0,-1.44,.12);stars(c,[.4,-1.42,.055],[.62,-1.2,.045],[-.98,-1.42,.05])}}},
 royal:{
  back(c,l){
   if(l>3){B(c,-.3,-.95,.6,.6,.01,'#ffe9b8');dome(c,0,-.86,.33,'#ffdf80')}
   for(const q of [-1,1]){if(l>2){B(c,q*.68-.18,-.3,.36,.3,.01,'#fff3d6');B(c,q*.68-.19,-.335,.38,.045,.012,'#ffc93d',L*.8);B(c,q*.9-.11,-.56,.22,.56,.01,'#ffeec2');dome(c,q*.9,-.55,.13,'#ff9ec8');B(c,q*.9-.045,-.42,.09,.17,.045,'#6e2442',L*.8);B(c,q*.9-.13,-.585,.26,.045,.01,'#ffc93d',L*.8)}}},
  front(c,l){
   if(l>1)for(const q of [-1,1])palm(c,q*.66,.52,q);
   if(l>3){P(c,'#e0355f',[[-.11,-.01],[.11,-.01],[.19,.1],[-.19,.1]]);for(const q of [-1,1])line(c,'#ffd23f',.016,[q*.095,-.005],[q*.165,.095]);for(const q of [-1,1]){E(c,q*.36,.045,.13,.036,'#5fc7f0',L);line(c,'#d6f7ff',.018,[q*.36,.03],[q*.36,-.07]);for(const a of [-1,1])line(c,'#d6f7ff',.014,[q*.36,-.07],[q*.36+a*.05,-.04],[q*.36+a*.06,.02])}}
   if(l>4){crown(c,0,-1.62,.13);for(const [x,y,k] of [[-.52,-1.22,'#ff5f9e'],[.52,-1.22,'#5ef0bf'],[-.86,-1.08,'#8fe3ff'],[.86,-1.08,'#a97bff']])gem(c,x,y,.055,k);stars(c,[-.36,-1.5,.05],[.36,-1.5,.05])}}},
 shell:{
  back(c,l){
   if(l>4){c.lineCap='round';for(const [k,w] of [[INK,.13],['#b98aff',.095]]){c.strokeStyle=k;c.lineWidth=w;for(const q of [-1,1])for(const [a,b,d] of [[.5,-1.3,-.95],[.62,-1.05,-.72]]){c.beginPath();c.moveTo(q*.15,-1.1);c.quadraticCurveTo(q*a,b-.1,q*(a+.06),d);c.stroke()}}E(c,0,-1.32,.27,.28,'#b98aff',L);for(const q of [-1,1]){E(c,q*.095,-1.3,.05,.062,'#fff',L*.7);E(c,q*.095,-1.29,.024,.032,INK);E(c,q*.18,-1.21,.035,.022,'#ff8cc6')}c.strokeStyle=INK;c.lineWidth=.016;c.beginPath();c.arc(0,-1.24,.06,.25,Math.PI-.25);c.stroke();crown(c,0,-1.56,.12)}
   if(l>3)for(const q of [-1,1]){c.beginPath();c.moveTo(q*.3,0);c.lineTo(q*.36,-.62);c.quadraticCurveTo(q*.74,-.92,q*1.02,-.5);c.quadraticCurveTo(q*.82,-.56,q*.84,-.36);c.quadraticCurveTo(q*.88,-.12,q*1.06,0);c.closePath();c.fillStyle='#5fc7f0';c.fill();c.strokeStyle=INK;c.lineWidth=L;c.stroke();c.strokeStyle='#ffffffc0';c.lineWidth=.022;c.beginPath();c.moveTo(q*.44,-.58);c.quadraticCurveTo(q*.72,-.76,q*.9,-.54);c.stroke()}},
  front(c,l){
   if(l>1)for(const q of [-1,1]){for(const [x,h,k] of [[.6,.3,'#3fae7a'],[.67,.42,'#5fd08f'],[.74,.26,'#3fae7a']])for(const [K,w] of [[INK,.05],[k,.028]]){c.strokeStyle=K;c.lineWidth=w;c.lineCap='round';c.beginPath();c.moveTo(q*x,0);c.bezierCurveTo(q*(x+.05),-h*.35,q*(x-.05),-h*.7,q*(x+.02),-h);c.stroke()}const x=q*.52;P(c,'#ffb14a',Array.from({length:10},(_,i)=>{const a=-Math.PI/2+i*TAU/10,r=i%2?.028:.066;return[x+Math.cos(a)*r,-.03+Math.sin(a)*r]}),L*.7)}
   if(l>2)for(const q of [-1,1])clam(c,q*.88,.15,q);
   if(l>3){c.save();c.translate(.72,-1.02);c.rotate(-.25);c.beginPath();c.moveTo(-.24,.09);c.bezierCurveTo(-.16,-.14,.1,-.17,.2,0);c.lineTo(.29,.035);c.lineTo(.2,.06);c.bezierCurveTo(.06,.03,-.08,.03,-.17,.14);c.lineTo(-.2,.24);c.lineTo(-.24,.15);c.lineTo(-.34,.15);c.closePath();c.fillStyle='#6fb8f0';c.fill();c.strokeStyle=INK;c.lineWidth=L;c.stroke();P(c,'#4a98d8',[[-.03,-.09],[-.08,-.2],[.06,-.1]],L*.8);E(c,.14,-.02,.014,.018,INK);c.restore();for(const [x,y] of [[.5,-.8],[.95,-.82],[.9,-.72]])E(c,x,y,.022,.028,'#bfefff',L*.6)}}},
 ufo:{
  back(c,l){
   if(l>4){E(c,.02,-1.38,.3,.3,'#ff9f5c',L);E(c,-.05,-1.44,.2,.18,'#ffb97e');c.strokeStyle=INK;c.lineWidth=.07;c.beginPath();c.ellipse(.02,-1.38,.5,.11,-.2,0,TAU);c.stroke();c.strokeStyle='#ffe0b0';c.lineWidth=.042;c.stroke();c.save();c.beginPath();c.rect(-.4,-1.8,.9,.41);c.clip();E(c,.02,-1.38,.3,.3,'#ff9f5c',L);E(c,-.05,-1.46,.2,.16,'#ffb97e');c.restore()}
   if(l>3){const x=-.84;P(c,'#ff4f6d',[[x-.09,-.16],[x-.2,.0],[x-.07,-.05]]);P(c,'#ff4f6d',[[x+.09,-.16],[x+.2,.0],[x+.07,-.05]]);c.beginPath();c.moveTo(x,-.86);c.bezierCurveTo(x+.17,-.62,x+.14,-.24,x+.09,-.05);c.lineTo(x-.09,-.05);c.bezierCurveTo(x-.14,-.24,x-.17,-.62,x,-.86);c.closePath();c.fillStyle='#fff';c.fill();c.strokeStyle=INK;c.lineWidth=L;c.stroke();P(c,'#ff4f6d',[[x-.082,-.7],[x,-.87],[x+.082,-.7]]);E(c,x,-.48,.056,.056,'#8fe3ff',L);B(c,x-.12,-.24,.24,.05,.01,'#ffd23f',L*.8)}},
  front(c,l){
   if(l>1){for(const q of [-1,1]){const x=q*.66;pole(c,x,0,.36,.02,'#b9b3d6');c.save();c.translate(x,-.4);c.rotate(q*.6);c.beginPath();c.ellipse(0,0,.12,.07,0,0,Math.PI);c.closePath();c.fillStyle='#dfe6f2';c.fill();c.strokeStyle=INK;c.lineWidth=L;c.stroke();line(c,INK,.016,[0,0],[0,-.08]);E(c,0,-.09,.022,.022,'#ff5f9e',L*.6);c.restore()}for(let i=0;i<9;i++)E(c,-.56+i*.14,.03,.026,.017,['#5ef0ff','#ff8cc6','#ffd23f'][i%3],L*.5)}
   if(l>2){ufo(c,.84,-.86,.18,'#ff8cc6');if(l<4)ufo(c,-.84,-.8,.18,'#7ee07f');else ufo(c,-.62,-1.12,.15,'#7ee07f')}
   if(l>3){E(c,.86,-.1,.13,.1,'#8a7bff',L);slimey(c,.86,-.16,.1,'#5ef0bf');for(const q of [-1,1]){line(c,INK,.014,[.86+q*.04,-.26],[.86+q*.07,-.34]);E(c,.86+q*.07,-.35,.018,.018,'#ffd23f',L*.5)}}
   if(l>4)stars(c,[-.36,-1.62,.055],[.6,-1.5,.06],[.9,-1.24,.045],[-.92,-1.4,.045])}},
 crystal:{
  back(c,l){
   if(l>4){c.save();for(let i=0;i<9;i++){const a=Math.PI*(1.06+i*.11);P(c,i%2?'#fff6a848':'#ffffff38',[[Math.cos(a-.09)*.16,-1.5+Math.sin(a-.09)*.16],[Math.cos(a)*.42,-1.5+Math.sin(a)*.36],[Math.cos(a+.09)*.16,-1.5+Math.sin(a+.09)*.16]],0)}c.restore()}
   if(l>3){shard(c,-.33,.24,1.22,'#5ef0d0','#35c9ac');shard(c,.34,.24,1.3,'#ffd98a','#f5b94a');shard(c,.02,.3,1.42,'#d9c8ff','#b79cff')}
   for(const q of [-1,1]){if(l>1){shard(c,q*.6,.16,.6,q>0?'#8fe3ff':'#ff9ed8',q>0?'#5cc3ef':'#ee6fb8');shard(c,q*.72,.12,.38,'#c59bff','#9f6cf0')}if(l>2){shard(c,q*.88,.18,.78,q>0?'#c59bff':'#7fd0ff',q>0?'#9f6cf0':'#4aa4ee');shard(c,q*.99,.1,.42,'#ff9ed8','#ee6fb8')}}},
  front(c,l){
   if(l>1)for(const q of [-1,1])gem(c,q*.6,-.05,.055,'#ffd23f');
   if(l>2)for(const q of [-1,1]){shard(c,q*.8,.1,.24,'#5ef0d0','#35c9ac');gem(c,q*.92,-.05,.045,'#ff5f9e')}
   if(l>3){E(c,0,.045,.5,.045,'#d9f6ff',L);for(let i=0;i<5;i++)gem(c,-.36+i*.18,.035,.036,['#5ef0bf','#ff5f9e','#ffd23f','#4aa8ff','#a97bff'][i],L*.5)}
   if(l>4){gem(c,0,-1.62,.15,'#8fe3ff',L);crown(c,0,-1.75,.085);stars(c,[-.44,-1.5,.055],[.46,-1.54,.055],[-.72,-1.05,.045],[.74,-1.1,.045])}}}
};
export const growBack=(c,id,l,aw)=>l>1&&(MORE[id]||MORE.stall).back(c,l,aw),growFront=(c,id,l)=>l>1&&(MORE[id]||MORE.stall).front(c,l);

/* من داخل: كل مستوى يزيد شي. ٢ لمبات، ٣ فوانيس وزرع، ٤ حافة ذهب للطاولة، ٥ نجوم وتاج. g نفس luxInside. */
export function growInside(k,g,l){
 const {w,h,CT,top,aw,s}=g,O=(x,y,r,f,q=0,ry=r)=>{k.beginPath();k.ellipse(x,y,r,ry,0,0,TAU);k.fillStyle=f;k.fill();if(q){k.strokeStyle=INK;k.lineWidth=q;k.stroke()}},H=h-CT,u=Math.min(w,h*1.4);k.save();k.lineJoin=k.lineCap='round';
 if(l>3){const y=CT+H*.86;k.fillStyle='#ffd23f';k.fillRect(0,y,w,H*.05);k.fillStyle='#fff6b8';k.fillRect(0,y,w,H*.015);line(k,INK,s*.7,[0,y+H*.05],[w,y+H*.05]);const n=Math.round(w/70)+4;for(let i=0;i<n;i++)gem(k,w*(i+.5)/n,y+H*.095,H*.045,['#5ef0bf','#ff5f9e','#8fe3ff','#a97bff'][i%4],s*.5)}
 if(l>2)for(const q of [0,1]){const x=q?w-u*.055:u*.055,y=top+aw+(CT-top-aw)*.56,r=u*.032;line(k,INK,s*1.2,[x,y-r*2.4],[x,y-r]);O(x,y,r*2.1,'#ffe27a38');k.beginPath();k.roundRect?.(x-r*.8,y-r,r*1.6,r*2.1,r*.4);k.fillStyle='#ffe88f';k.fill();k.strokeStyle=INK;k.lineWidth=s*.8;k.stroke();P(k,'#ffb35c',[[x-r,y-r],[x,y-r*1.8],[x+r,y-r]],s*.8)}
 if(l>1){const n=Math.max(8,Math.round(w/44)),y=top+aw*.98,d=(CT-top)*.07;k.strokeStyle=INK;k.lineWidth=Math.max(1.4,s*.5);for(let a=0;a<2;a++){k.beginPath();k.moveTo(w*a/2,y);k.quadraticCurveTo(w*(a+.5)/2,y+d*2,w*(a+1)/2,y);k.stroke()}const r=Math.max(3.4,u*.0125);for(let i=0;i<n;i++){const t=(i+.5)/n*2%1,X=w*(i+.5)/n,Y=y+d*4*t*(1-t)+r;O(X,Y,r*2.3,'#ffe27a40');O(X,Y,r,['#ffe27a','#ff8cc6','#5ef0bf','#8fe3ff'][i%4],Math.max(1,s*.45),r*1.2)}}
 k.restore()
}
// التاج والنجوم على اللوحة، فوق كل شي. x,y نص اللوحة.
export function growSign(k,x,y,W,H,l,t){if(l<5)return;const u=H;k.save();for(const q of [-1,1]){const z=u*(.2+.05*Math.sin(t*4+q));P(k,'#ffd23f',Array.from({length:10},(_,i)=>{const a=-Math.PI/2+i*TAU/10,r=i%2?z*.95:z*2;return[x+q*W*.41+Math.cos(a)*r,y+H*.46+Math.sin(a)*r]}),Math.max(1.5,u*.05))}k.restore()}
