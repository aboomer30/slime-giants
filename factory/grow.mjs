// المحل كل ما يكبر، من برّا ومن داخل. رسم بس، بدون قواعد ولا شبكة. ألوان كل مستوى بملف skin.mjs.
// نفس وحدة lux.mjs: عرض المحل ١، والأرض صفر، وفوق بالسالب. الكشك كل مستوى مبنى ثاني، والمحلات الفخمة تتغير مادتها وينضاف لها.
import {K,trim} from './skin.mjs';
import {B,P,E,line,gem,dome,shard,bricks,slimey,cane,RAIN,L,INK} from './lux.mjs';
const TAU=Math.PI*2;
// نص العرض والطول بكل مستوى، عشان المحل الكبير يدخل بمكانه كامل.
export const HALF=[0,.6,.88,1.07,1.07,1.08],HIGH=[0,1.2,1.26,1.34,1.68,1.9];
// نص عرض المبنى بروحه، بدون الشجر واللمبات اللي حوله.
export const WIDE=[0,.57,.74,.88,.88,.88];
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
  back(c,l){if(l===3||l===4)for(const q of [-1,1]){pole(c,q*1,0,.3,.02,trim(l));E(c,q*1,-.36,.1,.1,'#5fbf5a',L);E(c,q*1.03,-.4,.04,.03,'#ffffff50')}},
  front(c,l){
   if(l===2)for(const q of [-1,1]){lamp(c,q*.7,.52);bulbs(c,q*.7,-.52,q*.5,-.72,.02,4);pot(c,q*.8,.06,q<0?'#ff8cc6':'#ffd23f')}
   if(l>2)for(const q of [-1,1]){lamp(c,q*.9,.56);if(l<5)pot(c,q*.9,.05,'#ff8cc6')}
   if(l>4){for(const q of [-1,1]){B(c,q*.98-.075,-.16,.15,.16,.02,'#fff6d0');gem(c,q*.98,-.08,.04,q<0?'#ff5f9e':'#5ef0bf',L*.6);slimey(c,q*.98,-.165,.075,q<0?'#ff8cc6':'#8fe3ff');crown(c,q*.98,-.245,.045)}stars(c,[-.45,-1.68,.055],[.47,-1.72,.06],[-.98,-.62,.04],[1,-.7,.045])}}},
 truck:{
  back(c,l){
   if(l>2){for(const x of [-.9,-.68]){E(c,x,-.075,.075,.075,INK);E(c,x,-.075,.04,.04,'#dfe6f2')}line(c,INK,.03,[-.62,-.13],[-.48,-.13]);B(c,-.99,-.6,.4,.5,.06,'#8fe3ff');B(c,-.94,-.5,.3,.18,.02,'#4a6f9a');for(let i=0;i<4;i++)P(c,i%2?'#fff':'#ffd23f',[[-.96+i*.085,-.54],[-.875+i*.085,-.54],[-.88+i*.085,-.44],[-.955+i*.085,-.44]],L*.6);slimey(c,-.79,-.33,.06,'#ffb35c');B(c,-.97,-.31,.36,.04,.015,'#ffd23f',L*.8);E(c,-.79,-.2,.045,.045,'#fff',L*.6)}
   if(l>4){for(const q of [-1,1])P(c,'#fff6b8',[[-.13+q*.06,-1.36],[-.13+q*.5,-1.72],[-.13+q*.3,-1.36]],0);slimey(c,-.13,-1.37,.19,'#8fe04a')}},
  front(c,l){
   if(l>1){for(const q of [-1,1])lamp(c,q*(l>2&&q<0?1.03:.68),.5);bulbs(c,-.48,l>3?-1.2:-.8,.24,l>3?-1.2:-.8,.02,8);if(l<5)flag(c,l>3?.2:.18,l>3?-1.24:-.8,.26,'#5ef0bf')}
   if(l>4){crown(c,-.13,-1.56,.09);for(const [x,y,k] of [[.8,-1.02,'#ff5f7e'],[.95,-.9,'#ffd23f'],[.88,-1.18,'#8fe3ff'],[-.86,-.98,'#a97bff'],[-.98,-.86,'#5ef0bf']]){line(c,INK,.01,[x,y],[x>0?.88:-.86,-.6]);E(c,x,y,.075,.09,k,L);E(c,x-.025,y-.035,.018,.024,'#fff9')}stars(c,[.42,-1.2,.055],[-.58,-1.24,.05])}}},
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

/* الكشك: ٢ كوخ مصبوغ، ٣ محل رخام بواجهة زجاج، ٤ دورين بذهب، ٥ قصر. a لون المظلة، وaw يرسم مظلة، وsg يرسم اللوحة. */
const col=(c,x,h,f,t,w=.07)=>{B(c,x-w/2,-h,w,h,.01,f);for(const q of [-.22,.22])line(c,'#00000018',.01,[x+q*w,-h+.06],[x+q*w,-.08]);B(c,x-w*.8,-h,w*1.6,.05,.012,t,L*.8);B(c,x-w*.8,-.055,w*1.6,.055,.012,t,L*.8)};
const shop=(c,l,a)=>{ // واجهة الدور الأول للمستوى ٣ وفوق
 const [W,V,T]=[['#f7f9ff','#d3ddf3'],['#efe5ff','#d3bdf8'],['#ffe99a','#f3c64a']][l-3].concat(trim(l));
 B(c,-.78,-.95,1.56,.95,.01,W);for(let i=0;i<7;i++)line(c,V,.012,[-.74+i*.235,-.93],[-.66+i*.235,-.78],[-.7+i*.235,-.6]);
 for(const q of [-1,1]){B(c,q*.545-.165,-.74,.33,.5,l>3?.16:.03,T);B(c,q*.545-.135,-.71,.27,.44,l>3?.13:.02,'#bfefff',L*.8);for(const [y,k,m] of [[-.5,'#ff8cc6','#ffd23f'],[-.29,'#5ef0bf','#a97bff']]){slimey(c,q*.545-.06,y,.05,k);slimey(c,q*.545+.06,y,.05,m);B(c,q*.545-.135,y+.005,.27,.03,.005,T,L*.6)}P(c,'#ffffff70',[[q*.545-.11,-.68],[q*.545-.05,-.68],[q*.545-.11,-.52]],0);B(c,q*.545-.17,-.2,.34,.16,.02,V,L*.8);l>3?gem(c,q*.545,-.12,.04,q<0?'#ff5f9e':'#5ef0bf',L*.6):P(c,a,[[q*.545,-.18],[q*.545+.07,-.12],[q*.545,-.06],[q*.545-.07,-.12]],L*.6)}
 B(c,-.31,-.84,.62,.56,.2,'#43345f')};
const till=(c,l,a,b,aw)=>{const [W,T]=[['#f7f9ff'],['#efe5ff'],['#ffe99a']][l-3].concat(trim(l));
 B(c,-.33,-.3,.66,.3,.02,W);for(let i=0;i<4;i++){const x=-.225+i*.15;l>3?(B(c,x-.055,-.23,.11,.17,.02,a,L*.7),l>4?gem(c,x,-.145,.034,['#5ef0bf','#ffd23f','#ff5f9e','#8fe3ff'][i],L*.5):E(c,x,-.145,.02,.02,'#ffd23f',L*.5)):P(c,i%2?b:a,[[x,-.24],[x+.065,-.145],[x,-.05],[x-.065,-.145]],L*.6)}B(c,-.37,-.365,.74,.07,.03,T);
 for(const q of [-1,1]){col(c,q*.365,.9,l>4?'#ffd23f':'#ffffff',T);col(c,q*.745,.9,l>4?'#ffd23f':'#ffffff',T);aw(q*.555-.17,-.86,.34,.14);if(l>4)for(const y of [-.68,-.46])gem(c,q*.365,y,.024,y<-.6?'#ff5f9e':'#5ef0bf',L*.45)}
 aw(-.36,-.88,.72,.2);B(c,-.85,-1,1.7,.075,.02,l>3?'#ffc93d':a);if(l>3)for(let i=0;i<9;i++)E(c,-.76+i*.19,-.962,.018,.018,i%2?'#fff':a,L*.4)};
const KIOSK={
 2:{back(c,a){B(c,.24,-1.2,.13,.3,.01,'#f08a5f');B(c,.22,-1.23,.17,.05,.015,'#fff7ec');for(const [x,y,r] of [[.33,-1.29,.028],[.37,-1.36,.036]])E(c,x,y,r,r,'#ffffffd0',L*.4);B(c,-.52,-.86,1.04,.86,.02,'#fff7ec');for(let i=0;i<4;i++)line(c,'#ecdcc4',.012,[-.5,-.72+i*.19],[.5,-.72+i*.19]);for(const q of [-1,1])B(c,q*.485-.035,-.86,.07,.86,.01,a);B(c,-.36,-.82,.72,.5,.03,'#7a4a3a')},
  front(c,a,b,aw,sg){B(c,-.46,-.3,.92,.3,.02,'#fff7ec');for(let r=0;r<2;r++)for(let i=0;i<7-r;i++){c.beginPath();c.arc(-.39+(i+r*.5)*.13,-.24+r*.11,.058,0,Math.PI);c.closePath();c.fillStyle=(i+r)%2?b:a;c.fill();c.strokeStyle=INK;c.lineWidth=L*.6;c.stroke()}B(c,-.55,-.37,1.1,.075,.03,'#fff');for(const q of [-1,1])for(let i=0;i<3;i++){E(c,q*(.36+i*.065),-.395,.032,.032,['#ff8cc6','#ffd23f','#a97bff'][i],L*.5);E(c,q*(.36+i*.065),-.395,.011,.011,'#fff')}
   aw(-.44,-.8,.88,.2);P(c,a,[[-.68,-.78],[0,-1.24],[.68,-.78]]);c.save();c.beginPath();c.moveTo(-.68,-.78);c.lineTo(0,-1.24);c.lineTo(.68,-.78);c.closePath();c.clip();for(let r=0;r<4;r++)for(let i=0;i<13;i++){c.beginPath();c.arc(-.66+(i+(r%2)*.5)*.11,-.88-r*.09,.055,0,Math.PI);c.strokeStyle='#ffffff70';c.lineWidth=.014;c.stroke()}c.restore();line(c,INK,.062,[-.7,-.77],[0,-1.245],[.7,-.77]);line(c,'#fff',.034,[-.7,-.77],[0,-1.245],[.7,-.77]);sg(0,-.92,.66,.19);E(c,0,-1.12,.052,.052,'#ffe27a',L*.8)}},
 3:{back(c,a){for(let i=0;i<12;i++)B(c,-.76+i*.134,-1.1,.045,.13,.015,'#fff',L*.7);B(c,-.81,-1.13,1.62,.045,.015,'#dfe8ff');for(const [x,k] of [[-.62,'#ff8cc6'],[.62,'#8fe3ff']])slimey(c,x,-1.13,.09,k);shop(c,3,a);B(c,-.85,-.05,1.7,.06,.01,'#dfe8ff')},
  front(c,a,b,aw,sg){till(c,3,a,b,aw);sg(0,-1.08,.92,.22)}},
 4:{back(c,a){for(const q of [-1,1])flag(c,q*.52,-1.6,.13,a,q);P(c,a,[[-.7,-1.4],[-.54,-1.66],[.54,-1.66],[.7,-1.4]]);for(let i=0;i<5;i++)line(c,'#ffffff60',.014,[-.44+i*.22,-1.64],[-.54+i*.27,-1.43]);B(c,-.58,-1.69,1.16,.045,.015,'#ffc93d',L*.8);B(c,-.6,-1.42,1.2,.5,.01,'#f7f0ff');for(const x of [-.38,0,.38]){B(c,x-.115,-1.35,.23,.33,.115,'#ffc93d');B(c,x-.088,-1.32,.176,.3,.088,'#ffe9a0',L*.7);line(c,'#ffc93d',.014,[x,-1.32],[x,-1.02])}slimey(c,-.38,-1.08,.075,'#7ee07f');slimey(c,.38,-1.08,.075,'#ff8cc6');B(c,-.73,-1.44,1.46,.055,.02,'#ffc93d');shop(c,4,a);B(c,-.85,-.05,1.7,.06,.01,'#ffc93d')},
  front(c,a,b,aw,sg){for(let i=0;i<14;i++)line(c,'#ffc93d',.018,[-.58+i*.089,-1.12],[-.58+i*.089,-1]);line(c,INK,.034,[-.64,-1.13],[.64,-1.13]);line(c,'#ffc93d',.02,[-.64,-1.13],[.64,-1.13]);till(c,4,a,b,aw);sg(0,-1.02,.86,.2)}},
 5:{back(c,a){for(const q of [-1,1]){B(c,q*.62-.17,-1.34,.34,.45,.01,'#ffe99a');B(c,q*.62-.07,-1.26,.14,.24,.07,'#6a2a7a',L*.8);E(c,q*.62,-1.1,.045,.03,'#ffe27a');B(c,q*.62-.2,-1.37,.4,.05,.015,'#ffc93d',L*.8);dome(c,q*.62,-1.36,.17,a)}B(c,-.4,-1.42,.8,.5,.01,'#fff6d0');for(const x of [-.22,0,.22]){B(c,x-.075,-1.33,.15,.26,.075,'#6a2a7a',L*.8);E(c,x,-1.15,.05,.035,'#ffe27a')}B(c,-.44,-1.45,.88,.06,.02,'#ffc93d');slimey(c,0,-1.45,.29,'#7ee07f');crown(c,0,-1.725,.115);shop(c,5,a);B(c,-.86,-.05,1.72,.06,.01,'#ffc93d')},
  front(c,a,b,aw,sg){till(c,5,a,b,aw);for(let i=0;i<5;i++)gem(c,-.32+i*.16,-.03,.026,['#5ef0bf','#ff5f9e','#8fe3ff','#a97bff','#ffd23f'][i],L*.45);sg(0,-1.03,.9,.21);P(c,'#e0355f',[[-.13,.005],[.13,.005],[.24,.1],[-.24,.1]]);for(const q of [-1,1])line(c,'#ffd23f',.018,[q*.112,.01],[q*.208,.094])}}
};
export const kioskBack=(c,l,a)=>KIOSK[l].back(c,a),kioskFront=(c,l,...x)=>KIOSK[l].front(c,...x);

/* ===== من داخل ===== */
const JEWEL=['#5ef0bf','#ff5f9e','#8fe3ff','#ffb52e','#a97bff'];
const pen=(k,s)=>({R:(x,y,W,H,r,f,l=s)=>{k.beginPath();k.roundRect?.(x,y,W,H,r);k.fillStyle=f;k.fill();if(l){k.strokeStyle=INK;k.lineWidth=l;k.stroke()}},O:(x,y,r,f,l=0,ry=r)=>{k.beginPath();k.ellipse(x,y,r,ry,0,0,TAU);k.fillStyle=f;k.fill();if(l){k.strokeStyle=INK;k.lineWidth=l;k.stroke()}}});
// عمدان الكشك وطاولته: ٢ خشب أبيض مصبوغ، ٣ رخام، ٤ ليلكي وذهب، ٥ ذهب وجواهر. a لون المظلة وb الثاني.
export function kioskInside(k,g,l,a,b){
 const {w,h,CT,top,s}=g,{R,O}=pen(k,s),H=h-CT,pw=pillar(g,l),T=trim(l);k.save();k.lineJoin='round';
 const [A,D]=[['#fffaf0',a],['#f7f9ff','#cfdaf2'],['#efe5ff','#c9b0f5'],['#ffe07a','#f0ae1c']][l-2];
 for(const x of [0,w-pw]){const y=top,Y=CT-top+4;R(x,y,pw,Y,0,l>4?'#ffd23f':l>3?'#f7f0ff':'#ffffff');
  if(l===2)for(let i=0;i<7;i++){k.save();k.beginPath();k.rect(x,y,pw,Y);k.clip();P(k,a,[[x,y+Y*(i+.5)/7],[x+pw,y+Y*i/7],[x+pw,y+Y*(i+.42)/7],[x,y+Y*(i+.92)/7]],0);k.restore()}
  else for(const q of [.26,.5,.74])line(k,l>4?'#e8a91a':'#d3ddf3',s*1.2,[x+pw*q,y],[x+pw*q,y+Y]);
  k.strokeStyle=INK;k.lineWidth=s;k.strokeRect(x,y,pw,Y)}
 k.fillStyle=A;k.fillRect(0,CT,w,H);
 if(l===2){const n=Math.max(7,Math.round(w/52)),r=w/n/2;for(let q=0;q<3;q++)for(let i=-1;i<=n;i++){k.beginPath();k.arc((i+.5+(q%2)*.5)*r*2,CT+H*(.3+q*.17),r*.94,0,Math.PI);k.closePath();k.fillStyle=(i+q)%2?a:b;k.globalAlpha=.55;k.fill();k.globalAlpha=1}}
 else if(l===3){k.strokeStyle='#d3ddf3';k.lineWidth=s*1.3;for(let i=0;i<6;i++){k.beginPath();k.moveTo(w*(i+.1)/6,CT+H*.12);k.bezierCurveTo(w*(i+.7)/6,CT+H*.35,w*(i+.1)/6,CT+H*.55,w*(i+.95)/6,CT+H*.84);k.stroke()}}
 k.fillStyle='#ffffff60';k.fillRect(0,CT,w,H*.06);k.fillStyle=D;k.fillRect(0,CT+H*.86,w,H);line(k,INK,s,[0,CT],[w,CT]);line(k,INK,s,[0,CT+H*.86],[w,CT+H*.86]);k.restore()
}
export const pillar=({w,h},l)=>Math.max(l>2?22:16,Math.min(w,h*1.6)*(l>2?.066:.05));
// اللي ينضاف من داخل لكل المحلات. cl لون القماش. ٢ شرشف ولمبات، ٣ تيجان عمدان وستاير وصواني، ٤ ذهب وثريا، ٥ جواهر وتماثيل.
export function growInside(k,g,l,cl){
 if(l<2)return;const {w,h,CT,top,aw,s,tubs=[],tw=0}=g,{R,O}=pen(k,s),H=h-CT,u=Math.min(w,h*1.4),pw=pillar(g,3),T=trim(l),n=Math.max(8,Math.round(w/46));k.save();k.lineJoin=k.lineCap='round';
 // ستاير مخمل مربوطة على الصوبين.
 if(l>2)for(const q of [0,1]){k.save();k.translate(q?w:0,top+aw*.62);if(q)k.scale(-1,1);const X=Math.min(w*.25,u*.3),Y=(CT-top-aw)*(l>3?.86:.62),f=()=>{k.beginPath();k.moveTo(pw*.5,0);k.lineTo(X,0);k.bezierCurveTo(X*.98,Y*.4,pw*1.5,Y*.5,pw*1.15,Y*.66);k.quadraticCurveTo(pw*1.9,Y*.85,pw*1.7,Y);k.lineTo(pw*.5,Y);k.closePath()};f();k.fillStyle=cl;k.fill();k.save();k.clip();for(let i=1;i<4;i++){k.strokeStyle=i%2?'#00000026':'#ffffff3c';k.lineWidth=X*.07;k.beginPath();k.moveTo(X*i*.26,0);k.quadraticCurveTo(X*i*.2,Y*.45,pw*(.7+i*.13),Y*.68);k.stroke()}k.fillStyle=T;k.fillRect(0,Y-Math.max(4,s*2),X,Y);k.restore();f();k.strokeStyle=INK;k.lineWidth=s;k.stroke();R(pw*.45,Y*.61,pw*.95,Y*.085,3,T,s*.8);if(l>3)O(pw*1.05,Y*.79,pw*.2,'#ffd23f',s*.7,pw*.3);k.restore()}
 // تاج وقاعدة لكل عمود.
 if(l>2)for(const x of [0,w-pw]){R(x-3,top+aw*.82,pw+6,pw*.42,3,T);R(x-3,CT-pw*.46,pw+6,pw*.46,3,T);if(l>4)for(let i=0;i<5;i++)gem(k,x+pw/2,top+aw*1.5+(CT-top-aw*1.9)*i/4.6,pw*.27,JEWEL[i],s*.6)}
 // حافة الطاولة: شرشف، بعده ألواح مبروزة.
 if(l<4){const r=w/n/2;for(let i=0;i<n;i++){k.beginPath();k.arc((i+.5)*r*2,CT+H*.05,r,0,Math.PI);k.closePath();k.fillStyle=i%2?'#fff':cl;k.fill();k.strokeStyle=INK;k.lineWidth=s*.7;k.stroke();if(l>2)O((i+.5)*r*2,CT+H*.05+r*.55,r*.2,i%2?cl:'#dfe8ff',s*.4)}}
 else{const m=w>h*1.15?8:5,W=w/m;for(let i=0;i<m;i++){R(W*i+W*.08,CT+H*.2,W*.84,H*.58,H*.06,cl,s*.8);k.beginPath();k.roundRect?.(W*i+W*.14,CT+H*.255,W*.72,H*.47,H*.05);k.strokeStyle='#ffd23f';k.lineWidth=s*1.4;k.stroke();if(l>4)for(const q of [.14,.86])gem(k,W*(i+q),CT+H*.7,H*.04,JEWEL[i%5],s*.4)}}
 R(-9,CT-1,w+18,H*(l>2?.105:.06),0,l>4?'#ffd23f':T,s*.9);k.fillStyle='#ffffffa0';k.fillRect(0,CT+s*.6,w,H*.022);if(l>4)for(let i=0;i<n;i++)gem(k,w*(i+.5)/n,CT+H*.055,H*.038,JEWEL[i%5],s*.45);
 if(l>2){const y=CT+H*.86,m=Math.round(w/64)+4;k.fillStyle=T;k.fillRect(0,y,w,H*.15);line(k,INK,s*.8,[0,y],[w,y]);for(let i=0;i<m;i++)l>3?gem(k,w*(i+.5)/m,y+H*.07,H*.045,JEWEL[i%5],s*.5):P(k,i%2?'#fff':cl,[[w*(i+.5)/m,y+H*.02],[w*(i+.95)/m,y+H*.07],[w*(i+.5)/m,y+H*.12],[w*(i+.05)/m,y+H*.07]],s*.5)}
 // صينية تحت كل علبة.
 if(l>2)for(const t of tubs){O(t.x,t.y+tw*.03,tw*.53,l>3?'#e09a10':'#a9b8da',s*.8,tw*.095);O(t.x,t.y,tw*.53,T,s*.8,tw*.09)}
 // لمبات، ومن المستوى ٤ ثريا.
 {const y=top+aw*.98,d=(CT-top)*.07;k.strokeStyle=l>3?'#ffc93d':INK;k.lineWidth=Math.max(1.4,s*.5);for(let a=0;a<2;a++){k.beginPath();k.moveTo(w*a/2,y);k.quadraticCurveTo(w*(a+.5)/2,y+d*2,w*(a+1)/2,y);k.stroke()}const r=Math.max(3.4,u*.0125);for(let i=0;i<n;i++){const t=(i+.5)/n*2%1,X=w*(i+.5)/n,Y=y+d*4*t*(1-t)+r;O(X,Y,r*2.3,'#ffe27a40');l>3?gem(k,X,Y,r*1.35,JEWEL[i%5],Math.max(1,s*.4)):O(X,Y,r,['#ffe27a','#ff8cc6','#5ef0bf','#8fe3ff'][i%4],Math.max(1,s*.45),r*1.2)}}
 if(l>3){const far=w>h*1.15,x=w*(far?.335:.42),y=top+aw,z=u*(l>4?.105:.08)*(far?.5:1);line(k,INK,s*1.4,[x,y-aw*.2],[x,y+z*.5]);O(x,y+z*1.1,z*1.7,'#ffe27a22');for(const [r,Y,m] of l>4?[[1.25,.62,5],[.75,1.25,3]]:[[1.1,.7,4]]){O(x,y+z*Y,z*r,'#ffd23f',s*.8,z*r*.2);for(let i=0;i<m;i++){const X=x+(m>1?(i/(m-1)*2-1):0)*z*r*.92;R(X-z*.07,y+z*(Y-.36),z*.14,z*.32,2,'#fff',s*.5);O(X,y+z*(Y-.46),z*.09,'#ffb52e',s*.4,z*.15);gem(k,X,y+z*(Y+.36),z*.13,l>4?JEWEL[i%5]:'#d6f7ff',s*.4)}}}
 k.restore()
}
// الساحة قدام المحل، ورا الزباين: ٢ ممر حجر وزهور، ٣ بلاط وأنوار، ٤ سجادة وحبال ذهب، ٥ أرض ذهب وتماثيل سلايم.
export function growPlace(k,{w,h,HZ,CT},l,cl,bare=false){
 if(l<2)return;const s=Math.max(2,Math.min(w,h)*.006),{R,O}=pen(k,s),y=HZ*1.05,Y=CT+4,D=Y-y,u=Math.min(w,h*1.3)/100,X=(t,q)=>w/2+q*w*(.3+t*.42),T=trim(l);k.save();k.lineJoin=k.lineCap='round';
 if(l===2){for(let r=0;r<5;r++)for(let i=0;i<4;i++){const t=(r+.5)/5;O(w/2+(i-1.5+(r%2)*.4)*w*(.075+t*.06),y+D*t,w*(.032+t*.024),i%2?'#e8d9c4':'#f6ebda',s*.35,D*.06)}
  for(const q of [-1,1])for(let i=0;i<4;i++){const x=w/2+q*w*(.3+i*.06),z=u*7;R(x-z*.2,y+D*.14-z,z*.4,z*1.15,z*.18,'#fff',s*.6);if(i<3){R(q>0?x:x-w*.06,y+D*.14-z*.66,w*.06,z*.18,1,'#fff',s*.5)}}}
 else{const A=l>4?'#ffe58a':l>3?'#f4ebff':'#f7f9ff',B2=l>4?'#ffc93d':l>3?'#dcc8fb':'#c9d6f2',R0=5,C0=8;for(let r=0;r<R0;r++){const a=Math.pow(r/R0,1.35),b=Math.pow((r+1)/R0,1.35);for(let i=0;i<C0;i++){const f=(t,j)=>w/2+(j/C0-.5)*w*(.86+t*.6);P(k,(i+r)%2?A:B2,[[f(a,i),y+D*a],[f(a,i+1),y+D*a],[f(b,i+1),y+D*b],[f(b,i),y+D*b]],0)}}line(k,INK,s*.7,[w*.07,y],[w*.93,y]);if(bare)return k.restore();
  if(l>3){P(k,cl,[[w*.43,y],[w*.57,y],[w*.72,Y],[w*.28,Y]],s*.7);for(const q of [-1,1])line(k,'#ffd23f',s*1.7,[w/2+q*w*.055,y],[w/2+q*w*.19,Y]);for(const q of [-1,1]){const pts=[[.1,.115],[.42,.19],[.9,.3]].map(([t,d])=>[w/2+q*w*d,y+D*t,u*(5+t*4)]);for(let i=0;i<2;i++){const [a,b,c]=pts[i],[d,e,f]=pts[i+1];for(const [K2,W2] of [[INK,s*2.2],['#e0355f',s*1.3]]){k.strokeStyle=K2;k.lineWidth=W2;k.beginPath();k.moveTo(a,b-c);k.quadraticCurveTo((a+d)/2,Math.max(b-c,e-f)+u*4,d,e-f);k.stroke()}}for(const [a,b,c] of pts){line(k,INK,s*2.4,[a,b],[a,b-c]);line(k,'#ffd23f',s*1.3,[a,b],[a,b-c]);O(a,b-c-s,s*1.8,'#ffd23f',s*.6);O(a,b,s*2.6,'#ffd23f',s*.6,s*1.2)}}}
  if(l===3||l===4)for(const q of [-1,1]){const x=w/2+q*w*.36,z=u*26;line(k,INK,s*2.8,[x,y+D*.2],[x,y+D*.2-z]);line(k,T,s*1.5,[x,y+D*.2],[x,y+D*.2-z]);O(x,y+D*.2-z-u*2,u*6,'#ffe27a48');O(x,y+D*.2-z-u*2,u*2.8,'#fff0a8',s*.7);R(x-u*2.4,y+D*.2-u,u*4.8,u*2,2,T,s*.6)}
  if(l>4)for(const q of [-1,1]){const x=w/2+q*w*(w>h*1.15?.3:.355),z=u*(w>h*1.15?9:8.5),b=y+D*.24;O(x,b-z*2,z*1.9,'#fff6a838');R(x-z*.75,b-z*1.05,z*1.5,z*1.05,3,'#fff6d0',s*.8);R(x-z*.9,b-z*1.2,z*1.8,z*.24,2,'#ffc93d',s*.7);gem(k,x,b-z*.5,z*.28,q<0?'#ff5f9e':'#5ef0bf',s*.5);k.save();k.translate(x,b-z*1.2);k.scale(z,z);slimey(k,0,0,.72,'#ffd23f');crown(k,0,-.78,.36);k.restore()}}
 k.restore()
}
// طرفين اللوحة: ٣ جوهرتين، ٤ أكبر وبإطار ذهب، ٥ نجوم تلمع وتاج. x,y نص اللوحة.
export function growSign(k,x,y,W,H,l,t){if(l<3)return;k.save();for(const q of [-1,1]){if(l<5)gem(k,x+q*W*.5,y,H*(l>3?.3:.22),l>3?(q<0?'#ff5f9e':'#5ef0bf'):'#8fe3ff',Math.max(1.5,H*.045));else{const z=H*(.2+.05*Math.sin(t*4+q));P(k,'#ffd23f',Array.from({length:10},(_,i)=>{const a=-Math.PI/2+i*TAU/10,r=i%2?z*.95:z*2;return[x+q*W*.45+Math.cos(a)*r,y+H*.3+Math.sin(a)*r]}),Math.max(1.5,H*.05))}}k.restore()}
