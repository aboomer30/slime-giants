// رسم «محلي»: الأماكن، الكشك من داخل ومن برّا، علب السلايم، والكاميرا. رسم بس، بدون قواعد ولا شبكة.
import {isLux,luxArt} from './lux.mjs';
import {growBack,growFront,kioskBack,kioskFront,HALF} from './grow.mjs';
import {dressed,level,trim} from './skin.mjs';
const TAU=Math.PI*2,INK='#33174e';
const el=(c,x,y,rx,ry,f)=>{c.fillStyle=f;c.beginPath();c.ellipse(x,y,Math.max(.1,rx),Math.max(.1,ry),0,0,TAU);c.fill()};
const box=(c,x,y,w,h,r,f,s=0)=>{c.beginPath();c.roundRect?.(x,y,w,h,r);if(f){c.fillStyle=f;c.fill()}if(s){c.strokeStyle=INK;c.lineWidth=s;c.stroke()}};
const poly=(c,f,...p)=>{c.fillStyle=f;c.beginPath();for(let i=0;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);c.closePath();c.fill()};
const rnd=(i,k)=>((Math.sin(i*127.1+k*311.7)*43758.5)%1+1)%1;
const sky=(c,w,h,...cs)=>{const g=c.createLinearGradient(0,0,0,h);cs.forEach((x,i)=>g.addColorStop(i/(cs.length-1),x));c.fillStyle=g;c.fillRect(0,0,w,h)};
const cloud=(c,x,y,r,f='#ffffffe0')=>{for(const [a,b,k] of [[-1.1,.15,.6],[-.4,-.15,.85],[.45,-.05,.75],[1.1,.2,.55]])el(c,x+a*r,y+b*r,r*k,r*k*.8,f)};
const tree=(c,x,y,s,a='#5fbf5a',b='#4aa84d',t='#9a6238')=>{box(c,x-s*.07,y-s*.5,s*.14,s*.52,s*.03,t);for(const [p,q,r,f] of [[-.24,-.62,.26,b],[.24,-.62,.26,b],[0,-.86,.3,a],[-.14,-.7,.24,a],[.15,-.68,.22,a]])el(c,x+p*s,y+q*s,r*s,r*s,f);el(c,x-.1*s,y-.95*s,s*.09,s*.06,'#ffffff40')};
const palm=(c,x,y,s,q=1)=>{c.strokeStyle='#a8703f';c.lineWidth=s*.09;c.lineCap='round';c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+q*s*.05,y-s*.5,x+q*s*.18,y-s*.95);c.stroke();c.strokeStyle='#3fae62';c.lineWidth=s*.1;for(const [a,b] of [[-.55,-.05],[-.42,-.3],[.05,-.42],[.45,-.25],[.55,.05]]){c.beginPath();c.moveTo(x+q*s*.18,y-s*.95);c.quadraticCurveTo(x+q*s*.18+a*s*.6,y-s*1.08+b*s*.5,x+q*s*.18+a*s,y-s*.9+b*s*.5+s*.12);c.stroke()}el(c,x+q*s*.14,y-s*.9,s*.06,s*.06,'#8a5a2b');el(c,x+q*s*.25,y-s*.88,s*.06,s*.06,'#8a5a2b')};

// سدو: خطوط حمر وسود وبيض، ومثلثات بالنص.
const SADU=['#b3262e','#2a1a20','#fff3dc'];
export function sadu(c,x,y,w,h){
 if(!(h>.5))return;
 c.fillStyle=SADU[0];c.fillRect(x,y,w,h);c.fillStyle=SADU[1];c.fillRect(x,y,w,h*.16);c.fillRect(x,y+h*.84,w,h*.16);c.fillStyle='#ffd27a';c.fillRect(x,y+h*.16,w,h*.05);c.fillRect(x,y+h*.79,w,h*.05);
 const n=Math.min(80,Math.max(1,Math.round(w/(h*.6)))),k=w/n;for(let i=0;i<n;i++){poly(c,SADU[2],x+k*(i+.5),y+h*.26,x+k*(i+.94),y+h*.5,x+k*(i+.5),y+h*.74,x+k*(i+.06),y+h*.5);poly(c,SADU[1],x+k*(i+.5),y+h*.38,x+k*(i+.72),y+h*.5,x+k*(i+.5),y+h*.62,x+k*(i+.28),y+h*.5)}
}
// خيمة بيضا بحزام سدو.
export function tentArt(c,X,Y,z){
 const s=Math.max(1,z*.035);c.lineJoin='round';const shape=()=>{c.beginPath();c.moveTo(X-z*.62,Y);c.lineTo(X-z*.6,Y-z*.42);c.lineTo(X-z*.3,Y-z*.68);c.lineTo(X,Y-z*.95);c.lineTo(X+z*.3,Y-z*.68);c.lineTo(X+z*.6,Y-z*.42);c.lineTo(X+z*.62,Y);c.closePath()};
 c.strokeStyle='#8a6a4a';c.lineWidth=s*.7;for(const q of [-1,1]){c.beginPath();c.moveTo(X+q*z*.6,Y-z*.42);c.lineTo(X+q*z*.86,Y);c.stroke()}
 c.save();shape();c.fillStyle='#fff8ea';c.fill();c.clip();sadu(c,X-z*.7,Y-z*.46,z*1.4,z*.17);c.fillStyle='#0000000f';c.fillRect(X,Y-z,z,z);c.restore();shape();c.strokeStyle=INK;c.lineWidth=s;c.stroke();
 poly(c,'#4a2430',X-z*.2,Y,X,Y-z*.36,X+z*.2,Y);poly(c,'#ffc96a',X-z*.09,Y,X,Y-z*.2,X+z*.09,Y);poly(c,SADU[0],X,Y-z*1.2,X+z*.22,Y-z*1.1,X,Y-z*1.02);c.beginPath();c.moveTo(X,Y-z*.95);c.lineTo(X,Y-z*1.2);c.stroke()
}
/* الأماكن: السماء لين H، والأرض تحتها. نفسها خلفية المحل وخلفية التصوير. */
export function placeArt(c,w,h,id,H=h*.5){
 const u=Math.min(w,h*1.3)/100;c.save();c.lineJoin=c.lineCap='round';
 if(id==='sea'){
  sky(c,w,h,'#7ad7ff','#d9f6ff');el(c,w*.82,H*.28,u*8,u*8,'#fff1a8');el(c,w*.82,H*.28,u*6,u*6,'#ffd84a');cloud(c,w*.24,H*.3,u*6);cloud(c,w*.58,H*.16,u*4.5);
  c.fillStyle='#2fb5e0';c.fillRect(0,H*.78,w,h);c.strokeStyle='#ffffff90';c.lineWidth=u*.8;for(let i=0;i<9;i++){const x=w*rnd(i,1),y=H*(.84+rnd(i,2)*.22);c.beginPath();c.arc(x,y,u*3,Math.PI*1.15,Math.PI*1.85);c.stroke()}
  poly(c,'#fff',w*.3,H*.5,w*.3,H*.82,w*.17,H*.82);poly(c,'#ff7ac0',w*.315,H*.56,w*.315,H*.82,w*.4,H*.82);poly(c,'#8a4b2b',w*.15,H*.85,w*.42,H*.85,w*.37,H*.95,w*.2,H*.95);
  c.fillStyle='#ffe6ad';c.beginPath();c.moveTo(0,H*1.12);c.quadraticCurveTo(w*.3,H*1.02,w*.55,H*1.1);c.quadraticCurveTo(w*.8,H*1.17,w,H*1.06);c.lineTo(w,h);c.lineTo(0,h);c.fill();c.strokeStyle='#ffffffd0';c.lineWidth=u*1.6;c.beginPath();c.moveTo(0,H*1.12);c.quadraticCurveTo(w*.3,H*1.02,w*.55,H*1.1);c.quadraticCurveTo(w*.8,H*1.17,w,H*1.06);c.stroke();
  palm(c,w*.07,H*1.3,u*42);palm(c,w*.94,H*1.26,u*34,-1);for(let i=0;i<7;i++)el(c,w*rnd(i,5),H*1.25+(h-H*1.25)*rnd(i,6),u*1.2,u*.8,['#ff8a7a','#fff','#ffb3d0'][i%3])
 }else if(id==='camp'){
  sky(c,w,h,'#1c2a63','#7a4a8c','#ffb27a');for(let i=0;i<34;i++)el(c,w*rnd(i,1),H*.62*rnd(i,2),u*(.25+rnd(i,3)*.4),u*(.25+rnd(i,3)*.4),'#fff');el(c,w*.8,H*.24,u*7,u*7,'#fff3c9');el(c,w*.835,H*.215,u*6.2,u*6.2,'#25306b');
  c.fillStyle='#d99a5a';c.beginPath();c.moveTo(0,H*.92);c.quadraticCurveTo(w*.25,H*.72,w*.52,H*.9);c.quadraticCurveTo(w*.78,H*1.02,w,H*.8);c.lineTo(w,h);c.lineTo(0,h);c.fill();c.fillStyle='#e9b374';c.fillRect(0,H*1.06,w,h);c.beginPath();c.ellipse(w*.4,H*1.08,w*.8,H*.08,0,0,TAU);c.fill();
  for(const [x,s] of [[.2,1],[.8,.8]]){const X=w*x,Y=H*1.1,z=u*26*s;poly(c,'#4a2a22',X-z,Y,X-z*.7,Y-z*.62,X,Y-z*.92,X+z*.7,Y-z*.62,X+z,Y);for(let i=0;i<5;i++)poly(c,i%2?'#fff3dc':'#7a2c2c',X-z*.9+i*z*.36,Y,X-z*.62+i*z*.27,Y-z*.6,X-z*.35+i*z*.27,Y-z*.6,X-z*.54+i*z*.36,Y);poly(c,'#2a1620',X-z*.2,Y,X,Y-z*.5,X+z*.2,Y)}
  const X=w*.5,Y=H*1.16;for(const q of [-1,1]){c.strokeStyle='#6b3d20';c.lineWidth=u*2.4;c.beginPath();c.moveTo(X-q*u*6,Y+u);c.lineTo(X+q*u*6,Y-u);c.stroke()}el(c,X,Y-u*5,u*12,u*10,'#ffb14a33');poly(c,'#ff7a2e',X-u*5,Y,X-u*4,Y-u*7,X-u,Y-u*5,X+u,Y-u*12,X+u*4,Y-u*5,X+u*5,Y);poly(c,'#ffd84a',X-u*2.6,Y,X-u,Y-u*4,X+u*.6,Y-u*7,X+u*2.6,Y)
 }else if(id==='spring'){
  // البر بالربيع: عشب ونوير، صف خيام، ناقة، وطيارة ورق.
  sky(c,w,h,'#7fcdf7','#fdf3d6');el(c,w*.16,H*.26,u*7.5,u*7.5,'#fff1a8');el(c,w*.16,H*.26,u*5.6,u*5.6,'#ffd84a');cloud(c,w*.52,H*.2,u*5);cloud(c,w*.9,H*.36,u*4.4);
  {const X=w*.76,Y=H*.24,z=u*7;c.strokeStyle='#ffffffc0';c.lineWidth=u*.5;c.beginPath();c.moveTo(X,Y+z);c.quadraticCurveTo(X-z*1.4,Y+z*2.6,X-z*.8,H*.92);c.stroke();poly(c,'#ff5f7e',X,Y-z,X+z*.75,Y,X,Y);poly(c,'#ffd23f',X,Y-z,X-z*.75,Y,X,Y);poly(c,'#4aa8ff',X-z*.75,Y,X,Y,X,Y+z);poly(c,'#5fd07a',X+z*.75,Y,X,Y,X,Y+z)}
  c.fillStyle='#e8c98a';c.beginPath();c.moveTo(0,H*.9);c.quadraticCurveTo(w*.3,H*.76,w*.6,H*.9);c.quadraticCurveTo(w*.85,H*.98,w,H*.84);c.lineTo(w,h);c.lineTo(0,h);c.fill();c.fillStyle='#a9d879';c.beginPath();c.moveTo(0,H*1.02);c.quadraticCurveTo(w*.45,H*.92,w,H*1.02);c.lineTo(w,h);c.lineTo(0,h);c.fill();c.fillStyle='#bde58c';c.beginPath();c.ellipse(w*.5,H*1.3,w*.8,H*.2,0,0,TAU);c.fill();c.fillRect(0,H*1.3,w,h);
  for(const [x,y,s] of [[.13,1.08,1],[.87,1.06,.9]])tentArt(c,w*x,H*y,u*30*s);
  // الناقة.
  {const X=w*.5,Y=H*1.0,z=u*9;c.strokeStyle='#c08a4e';c.lineWidth=z*.2;for(const q of [-.55,-.35,.35,.55]){c.beginPath();c.moveTo(X+q*z,Y-z*.8);c.lineTo(X+q*z*1.04,Y);c.stroke()}el(c,X,Y-z,z*.78,z*.42,'#cf9a5c');el(c,X,Y-z*1.36,z*.36,z*.34,'#cf9a5c');c.lineWidth=z*.24;c.strokeStyle='#cf9a5c';c.beginPath();c.moveTo(X+z*.66,Y-z*.98);c.quadraticCurveTo(X+z*1.12,Y-z*.86,X+z*1.12,Y-z*1.62);c.stroke();el(c,X+z*1.26,Y-z*1.68,z*.3,z*.17,'#cf9a5c');el(c,X+z*1.24,Y-z*1.73,z*.05,z*.05,INK);c.lineWidth=z*.08;c.beginPath();c.moveTo(X-z*.74,Y-z);c.lineTo(X-z*.92,Y-z*.5);c.stroke();poly(c,'#c2323a',X-z*.4,Y-z*1.3,X+z*.4,Y-z*1.3,X+z*.46,Y-z*.86,X-z*.46,Y-z*.86);for(let i=0;i<5;i++)poly(c,'#fff3dc',X+(-.36+i*.18)*z,Y-z*1.0,X+(-.27+i*.18)*z,Y-z*1.16,X+(-.18+i*.18)*z,Y-z*1.0)}
  for(let i=0;i<34;i++){const x=w*rnd(i,5),y=H*1.12+(h-H*1.12)*rnd(i,6),r=u*(.8+rnd(i,7)*.5);c.strokeStyle='#6fae4a';c.lineWidth=u*.5;c.beginPath();c.moveTo(x,y);c.lineTo(x,y+r*2.4);c.stroke();for(let k=0;k<5;k++)el(c,x+Math.cos(k*1.257)*r*.8,y+Math.sin(k*1.257)*r*.8,r*.55,r*.55,['#ffd23f','#fff','#c9a8ff'][i%3]);el(c,x,y,r*.45,r*.45,i%3?'#ffb14a':'#ff8a2e')}
 }else if(id==='ramadan'){
  // ليلة رمضان: هلال كبير وبيوت منورة وحبال فوانيس.
  sky(c,w,h,'#0a1240','#28348c','#7a5fd0');for(let i=0;i<34;i++)el(c,w*rnd(i,1),H*.6*rnd(i,2),u*(.25+rnd(i,3)*.35),u*(.25+rnd(i,3)*.35),'#fff');
  {const X=w*.2,Y=H*.3,r=u*8;el(c,X,Y,r*1.5,r*1.5,'#ffe9a022');c.fillStyle='#ffe9a0';c.beginPath();c.arc(X,Y,r,.777,TAU-.777);c.arc(X+r*.42,Y,r*.76,TAU-1.175,1.175,true);c.fill()}
  [[-.03,.26,.42,'#3a3a96'],[.2,.2,.56,'#2f2f82'],[.38,.27,.46,'#41409f'],[.62,.19,.6,'#2f2f82'],[.79,.27,.44,'#3a3a96']].forEach(([x,bw,bh,a],n)=>{const X=w*x,W=w*bw,B=H*1.08,y=B-H*bh;box(c,X,y,W,H*bh+u*2,u,a);for(let i=0;i<5;i++)box(c,X+W*(.03+i*.2),y-u*3,W*.12,u*3.6,u*.6,a);for(const q of [.12,.42,.7])if((n+q*10|0)%3)box(c,X+W*q,y+u*6,W*.17,u*8,u*3,'#ffd98a')});
  c.fillStyle='#8a7bd0';c.fillRect(0,H*1.07,w,h);c.fillStyle='#9d90e0';c.beginPath();c.ellipse(w*.5,H*1.3,w*.7,H*.2,0,0,TAU);c.fill();c.strokeStyle='#ffffff80';c.lineWidth=u*.5;
  c.beginPath();c.moveTo(0,H*.06);c.quadraticCurveTo(w*.5,H*.34,w,H*.08);c.stroke();for(let i=1;i<8;i++){const t=i/8,X=w*t,Y=(1-t)*(1-t)*H*.06+2*t*(1-t)*H*.34+t*t*H*.08,z=u*(i%2?4.4:3.4),q=['#ff5d73','#ffb52e','#5ef0bf','#58b8ff','#c77dff'][i%5];el(c,X,Y+z*1.3,z*1.3,z*1.3,'#ffe58a30');c.lineWidth=u*.4;c.beginPath();c.moveTo(X,Y);c.lineTo(X,Y+z*.4);c.stroke();poly(c,'#e0a02e',X-z*.5,Y+z*.95,X,Y+z*.3,X+z*.5,Y+z*.95);poly(c,q,X-z*.52,Y+z*.95,X+z*.52,Y+z*.95,X+z*.34,Y+z*1.95,X-z*.34,Y+z*1.95);poly(c,'#fff6c4',X-z*.2,Y+z*1.05,X+z*.2,Y+z*1.05,X+z*.13,Y+z*1.85,X-z*.13,Y+z*1.85);box(c,X-z*.4,Y+z*1.9,z*.8,z*.24,z*.06,'#e0a02e')}
 }else if(id==='freej'){
  // الفريج بليلة القرقيعان: بيوت طين وفوانيس وحبل أعلام.
  sky(c,w,h,'#120a3a','#4a2a8a','#c8609f');for(let i=0;i<30;i++)el(c,w*rnd(i,1),H*.5*rnd(i,2),u*(.25+rnd(i,3)*.35),u*(.25+rnd(i,3)*.35),'#fff');el(c,w*.16,H*.2,u*6,u*6,'#fff3c9');el(c,w*.19,H*.18,u*5.4,u*5.4,'#241a5c');
  [[-.04,.3,.62,'#ecc793','#2f8fb0'],[.27,.24,.5,'#f3dfb6','#b5653a'],[.52,.22,.58,'#e5b98a','#3aa676'],[.75,.3,.66,'#f3dfb6','#8a56b8']].forEach(([x,bw,bh,a,d])=>{const X=w*x,W=w*bw,B=H*1.08,y=B-H*bh;box(c,X,y,W,H*bh+u*2,u,a);for(let i=0;i<5;i++)box(c,X+W*(.03+i*.2),y-u*3.4,W*.12,u*4,u*.6,a);for(let i=0;i<6;i++)el(c,X+W*(.09+i*.165),y+u*4.4,u*1,u*1,'#7a4a2b');box(c,X+W*.34,B-u*17,W*.32,u*17,u*1.6,'#fff3da');box(c,X+W*.38,B-u*15.6,W*.24,u*15.6,u*1.2,d);for(const q of [.1,.74]){box(c,X+W*q,y+u*9,W*.16,u*8,u*.8,'#ffe58a');c.fillStyle=d;c.fillRect(X+W*(q+.074),y+u*9,W*.012,u*8)}});
  c.fillStyle='#c79a63';c.fillRect(0,H*1.07,w,h);c.fillStyle='#d8b07a';c.beginPath();c.ellipse(w*.5,H*1.3,w*.7,H*.2,0,0,TAU);c.fill();c.strokeStyle='#ffffff90';c.lineWidth=u*.5;
  for(const [a,b,k] of [[.1,.02,.16],[.3,.06,.22]]){c.beginPath();c.moveTo(0,H*a);c.quadraticCurveTo(w*.5,H*(a+k*1.6),w,H*(a+b));c.stroke();for(let i=1;i<14;i++){const t=i/14,X=w*t,Y=(1-t)*(1-t)*H*a+2*t*(1-t)*H*(a+k*1.6)+t*t*H*(a+b);if(a<.2)poly(c,['#0a8f4d','#ffffff','#d8202f','#17131c'][i%4],X-u*2,Y,X+u*2,Y,X,Y+u*5);else{el(c,X,Y+u*1.6,u*3,u*3,'#ffe58a44');el(c,X,Y+u*1.6,u*1.4,u*1.6,['#ffd23f','#ff9ecb','#8ff0ff'][i%3])}}}
 }else if(id==='city'){
  sky(c,w,h,'#161042','#4a2a8a','#d0569f');for(let i=0;i<30;i++)el(c,w*rnd(i,1),H*.5*rnd(i,2),u*.4,u*.4,'#ffffffc0');
  for(let i=0;i<11;i++){const x=w*(i/10-.05),bw=w*.11,bh=H*(.34+rnd(i,4)*.42),y=H*1.02-bh;box(c,x,y,bw,bh+u*4,u*1.4,['#2b1f66','#3b2a80','#231850'][i%3]);for(let a=0;a<3;a++)for(let b=0;b<Math.floor(bh/(u*6));b++)if(rnd(i*7+a,b)>.35)box(c,x+bw*(.16+a*.27),y+u*(3+b*6),bw*.15,u*3,u*.5,['#ffe27a','#8fe3ff','#ff9fd0'][(i+b)%3])}
  // أبراج الكويت: كور على رماح.
  for(const [x,s] of [[.66,1],[.76,.78]]){const X=w*x,B=H*1.02,z=H*.86*s;poly(c,'#e9f7ff',X-u*2.2,B,X-u*.4,B-z,X+u*.4,B-z,X+u*2.2,B);el(c,X,B-z*.52,u*6.4*s,u*6*s,'#35c3d6');el(c,X-u*1.6*s,B-z*.55,u*2*s,u*1.6*s,'#ffffff80');if(s===1)el(c,X,B-z*.76,u*3.6,u*3.4,'#5fdcea')}
  c.fillStyle='#3a2a70';c.fillRect(0,H,w,h);for(let i=0;i<6;i++)box(c,w*(i/5-.05),H*1.05,w*.1,u*1.2,u*.6,'#ffe27a');c.fillStyle='#4b3a8a';c.fillRect(0,H*1.1,w,h)
 }else if(id==='candy'){
  sky(c,w,h,'#ffc3e6','#fff0d8');cloud(c,w*.2,H*.26,u*7,'#fff');cloud(c,w*.74,H*.18,u*6,'#ffe3f4');c.lineWidth=u*2.4;['#ff6f9f','#ffc14a','#7be08a','#6fc6ff','#b98bff'].forEach((k,i)=>{c.strokeStyle=k;c.beginPath();c.arc(w*.5,H*1.1,w*.42-i*u*2.4,Math.PI,TAU);c.stroke()});
  c.fillStyle='#ff9fc8';c.beginPath();c.moveTo(0,H*.95);for(let i=0;i<6;i++)c.quadraticCurveTo(w*(i+.5)/6,H*(.78+rnd(i,3)*.12),w*(i+1)/6,H*.95);c.lineTo(w,h);c.lineTo(0,h);c.fill();c.fillStyle='#ffd9ec';c.fillRect(0,H*1.06,w,h);c.beginPath();c.ellipse(w*.5,H*1.07,w*.7,H*.07,0,0,TAU);c.fill();
  for(const [x,y,s] of [[.1,1.16,1],[.9,1.12,.85],[.28,1,.55]]){const X=w*x,Y=H*y,z=u*13*s;box(c,X-u*.9,Y-z*2,u*1.8,z*2,u,'#fff');el(c,X,Y-z*2.2,z*1.06,z*1.06,'#b02a78');for(let i=0;i<8;i++){c.fillStyle=i%2?'#fff':['#ff4f93','#7a5cff','#ff8a3c'][Math.round(s*2)%3];c.beginPath();c.moveTo(X,Y-z*2.2);c.arc(X,Y-z*2.2,z,i*TAU/8,(i+1)*TAU/8);c.fill()}}
  for(let i=0;i<16;i++){c.save();c.translate(w*rnd(i,7),H*1.14+(h-H*1.14)*rnd(i,8));c.rotate(i);box(c,-u*1.6,-u*.5,u*3.2,u,u*.5,['#ff4f93','#5fd0ff','#ffd23f','#7ee07f'][i%4]);c.restore()}
 }else if(id==='space'){
  sky(c,w,h,'#0a0626','#2c1a6e','#5a2f94');for(let i=0;i<70;i++)el(c,w*rnd(i,7),H*rnd(i,8),u*(.2+rnd(i,9)*.5),u*(.2+rnd(i,9)*.5),i%5?'#ffffffc0':'#ffe27a');
  el(c,w*.8,H*.3,u*11,u*11,'#ff9f5c');el(c,w*.785,H*.28,u*8.4,u*8.4,'#ffb97e');c.strokeStyle='#ffe0b0';c.lineWidth=u*1.8;c.beginPath();c.ellipse(w*.8,H*.3,u*18,u*4.6,-.3,0,TAU);c.stroke();el(c,w*.16,H*.36,u*7,u*7,'#5fd0ff');el(c,w*.14,H*.33,u*2.4,u*1.8,'#8fe6ff');
  {const X=w*.42,Y=H*.62,z=u*8;poly(c,'#ff4f6d',X-z*.6,Y+z*.6,X-z*1.05,Y+z*1.3,X,Y+z*.9,X+z*1.05,Y+z*1.3,X+z*.6,Y+z*.6);c.fillStyle='#fff';c.beginPath();c.moveTo(X,Y-z*1.7);c.bezierCurveTo(X+z*1.1,Y-z*.6,X+z*.7,Y+z*.6,X+z*.5,Y+z);c.lineTo(X-z*.5,Y+z);c.bezierCurveTo(X-z*.7,Y+z*.6,X-z*1.1,Y-z*.6,X,Y-z*1.7);c.fill();el(c,X,Y-z*.3,z*.36,z*.36,'#35a7ff');poly(c,'#ffb14a',X-z*.35,Y+z*1.05,X,Y+z*2.1,X+z*.35,Y+z*1.05)}
  c.fillStyle='#8d82b8';c.beginPath();c.moveTo(0,H*1.02);c.quadraticCurveTo(w*.5,H*.86,w,H*1.02);c.lineTo(w,h);c.lineTo(0,h);c.fill();for(const [x,y,s] of [[.12,1.1,6],[.42,1.02,3.4],[.86,1.12,7],[.6,1.24,4]]){el(c,w*x,H*y,u*s,u*s*.34,'#6f6499');el(c,w*x,H*y+u*s*.08,u*s*.8,u*s*.22,'#7d72a8')}
 }else if(id==='castle'){
  sky(c,w,h,'#8f7bff','#ffc9ea');cloud(c,w*.14,H*.3,u*6);cloud(c,w*.88,H*.22,u*6);const X=w*.5,B=H*1.06,z=u*34;
  for(const [x,s,k] of [[-.95,.72,'#f3e4ff'],[.95,.72,'#f3e4ff'],[-.5,.98,'#fff3ff'],[.5,.98,'#fff3ff'],[0,1.3,'#fff']]){const bw=z*.36;box(c,X+x*z-bw/2,B-z*s,bw,z*s,u,k);poly(c,x?'#ff7ac0':'#7a5cff',X+x*z-bw*.68,B-z*s,X+x*z,B-z*s-z*.42,X+x*z+bw*.68,B-z*s);el(c,X+x*z,B-z*s*.7,bw*.16,bw*.24,'#7a5cff');c.strokeStyle='#8a78b5';c.lineWidth=u*.6;c.beginPath();c.moveTo(X+x*z,B-z*s-z*.42);c.lineTo(X+x*z,B-z*s-z*.56);c.stroke();poly(c,'#ffd23f',X+x*z,B-z*s-z*.56,X+x*z+z*.13,B-z*s-z*.51,X+x*z,B-z*s-z*.46)}
  box(c,X-z*.95,B-z*.45,z*1.9,z*.46,0,'#ecd9ff');box(c,X-z*.17,B-z*.36,z*.34,z*.4,[z*.17,z*.17,0,0],'#7a4a2b');c.fillStyle='#7fd07a';c.beginPath();c.ellipse(w*.5,H*1.24,w*.9,H*.2,0,0,TAU);c.fill();c.fillRect(0,H*1.2,w,h);poly(c,'#ffe6b8',X-z*.16,H*1.05,X+z*.16,H*1.05,w*.78,h,w*.22,h);
  for(let i=0;i<12;i++)el(c,w*rnd(i,3),H*1.2+(h-H*1.2)*rnd(i,4),u*1.3,u*1.3,['#ff8cc6','#fff','#ffd23f'][i%3])
 }else if(id==='snow'){
  sky(c,w,h,'#8fc4ff','#eef8ff');for(const [x,s,k] of [[.2,1,'#b7d4f2'],[.55,1.25,'#c9e1f7'],[.88,.95,'#b7d4f2']]){const z=H*.6*s;poly(c,k,w*x-z*.85,H*1.02,w*x,H*1.02-z,w*x+z*.85,H*1.02);poly(c,'#fff',w*x-z*.25,H*1.02-z*.7,w*x,H*1.02-z,w*x+z*.25,H*1.02-z*.7,w*x+z*.1,H*1.02-z*.62,w*x,H*1.02-z*.72,w*x-z*.1,H*1.02-z*.62)}
  c.fillStyle='#f6fbff';c.beginPath();c.moveTo(0,H*1.02);c.quadraticCurveTo(w*.3,H*.92,w*.6,H*1.02);c.quadraticCurveTo(w*.82,H*1.08,w,H*.98);c.lineTo(w,h);c.lineTo(0,h);c.fill();
  for(const [x,y,s] of [[.08,1.14,1],[.93,1.1,.85],[.24,1.02,.6]])for(let j=0;j<3;j++){const X=w*x,Y=H*y-j*u*9*s,z=u*(12-j*3)*s;poly(c,'#2f9a72',X-z,Y,X,Y-z*1.3,X+z,Y);poly(c,'#ffffffe8',X-z*.42,Y-z*.76,X,Y-z*1.3,X+z*.42,Y-z*.76,X,Y-z*.6)}
  {const X=w*.76,Y=H*1.2;el(c,X,Y-u*5,u*6.4,u*6,'#fff');el(c,X,Y-u*13,u*4.4,u*4.2,'#fff');el(c,X-u*1.4,Y-u*13.6,u*.6,u*.7,INK);el(c,X+u*1.4,Y-u*13.6,u*.6,u*.7,INK);poly(c,'#ff8a2e',X,Y-u*12.8,X+u*3.4,Y-u*12.1,X,Y-u*11.8);box(c,X-u*3.8,Y-u*10.4,u*7.6,u*1.6,u*.8,'#ff4f6d')}
  for(let i=0;i<40;i++)el(c,w*rnd(i,1),h*rnd(i,2),u*(.4+rnd(i,3)*.6),u*(.4+rnd(i,3)*.6),'#ffffffe0')
 }else{
  // الحديقة
  sky(c,w,h,'#8fd8ff','#e6f8ff');cloud(c,w*.2,H*.32,u*6);cloud(c,w*.8,H*.22,u*7);for(const [x,bw,bh] of [[.0,.13,.8],[.15,.1,.6],[.78,.1,.66],[.89,.14,.86]]){box(c,w*x,H*(1-bh),w*bw,H*bh+u*4,u,'#b9d6ea');for(let a=0;a<2;a++)for(let b=0;b<6;b++)box(c,w*(x+bw*(.16+a*.42)),H*(1-bh)+u*(4+b*8),w*bw*.26,u*4.6,u*.4,'#dff1fb')}
  for(let i=0;i<9;i++)el(c,w*(i/8),H*.98,u*(8+rnd(i,2)*4),u*(7+rnd(i,3)*4),i%2?'#7cc872':'#6bbb66');c.fillStyle='#a5e08a';c.fillRect(0,H,w,h);c.fillStyle='#b6ea9a';c.beginPath();c.ellipse(w*.5,H*1.02,w*.72,H*.05,0,0,TAU);c.fill();
  poly(c,'#f7e7c4',w*.47,H,w*.53,H,w*.74,h,w*.26,h);tree(c,w*.08,H*1.2,u*44);tree(c,w*.93,H*1.17,u*40);tree(c,w*.27,H*1.03,u*22);tree(c,w*.72,H*1.03,u*24);
  for(const x of [.2,.8]){const X=w*x,Y=H*1.13;box(c,X-u*7,Y-u*5,u*14,u*2.2,u*.7,'#c98a50');box(c,X-u*7,Y-u*1.8,u*14,u*2,u*.7,'#b5773f');for(const q of [-1,1])box(c,X+q*u*5.6-u*.6,Y-u*5,u*1.2,u*7,u*.4,'#5d4a86')}
  for(let i=0;i<18;i++){const x=w*rnd(i,5),y=H*1.12+(h-H*1.12)*rnd(i,6);el(c,x,y,u*.9,u*.9,['#ff8cc6','#fff','#ffd23f'][i%3]);el(c,x,y,u*.35,u*.35,'#ffb14a')}
 }
 c.restore()
}

/* الكشك: لونين للمظلة، ولون الخشب. */
const LOOK={mint:['#2f9a72','#fff7ec','#d9945a'],pink:['#ff6fae','#fff3f9','#e8a06a'],sky:['#3f9cf0','#f1f9ff','#d9945a'],sun:['#ffc02e','#fffbe8','#c98a50'],rainbow:['','#fff','#e8a06a'],galaxy:['#3b1f8f','#8a5bff','#5a3a9a'],gold:['#e0a100','#fff0a8','#b87a10'],ice:['#7fd6f5','#f3fcff','#8fc4e8'],tent:['#b3262e','#fff3dc','#a8683c'],truck:['#ff5f9e','#fff3f9','#ffd23f'],sweet:['#ff8cc6','#fff8ee','#c47a3a'],tree:['#5fbf5a','#fff7ec','#8f5a30'],fort:['#8a5bff','#eeeaff','#857cb0'],royal:['#e0355f','#fff6dc','#ffc93d'],shell:['#ff9ec0','#fff3f9','#5fbfe0'],ufo:['#8a7bff','#e9e5ff','#5a4fd0'],crystal:['#c59bff','#f3ecff','#8d6cf0']};
const RAIN=['#ff5f7e','#ff9f3c','#ffd23f','#5fd07a','#4aa8ff','#a97bff'];
// مظلة سيارة السلايم تتغير مع مستواها، والكشك لون مظلته من اختيار الطفل.
const VAN=[,,['#1f8fe0','#fff'],['#ff5fae','#fff3f9'],['#ffd23f','#fff6dc'],['#7a4bff','#fff6d0']];
const two=id=>id==='truck'&&VAN[level()]||LOOK[id]||LOOK.mint;
export const cloth=id=>[id==='rainbow'?'#a97bff':(LOOK[id]||LOOK.mint)[0],(LOOK[id]||LOOK.mint)[1]];
const stripe=(id,i)=>id==='rainbow'&&i%2===0?RAIN[(i/2)%6]:two(id)[i%2];
export function awning(c,x,y,w,h,id,n=9,s=2){
 const k=w/n,d=h*.34;c.lineJoin='round';
 for(let i=0;i<n;i++){const a=x+i*k,p=w*.06,q=t=>x+p+(t-x)*(w-2*p)/w;c.fillStyle=stripe(id,i);c.beginPath();c.moveTo(q(a),y);c.lineTo(q(a+k),y);c.lineTo(a+k,y+h-d);c.arc(a+k/2,y+h-d,k/2,0,Math.PI);c.closePath();c.fill();c.fillStyle='#00000018';c.beginPath();c.moveTo(a,y+h-d);c.lineTo(a+k,y+h-d);c.arc(a+k/2,y+h-d,k/2,0,Math.PI);c.fill();c.strokeStyle=INK;c.lineWidth=s;c.beginPath();c.moveTo(a+k,y+h-d);c.arc(a+k/2,y+h-d,k/2,0,Math.PI);c.stroke()}
 if(id==='galaxy'||id==='gold')for(let i=0;i<n*3;i++)el(c,x+w*(.06+rnd(i,2)*.88),y+(h-d)*rnd(i,3),s*(.5+rnd(i,4)*.6),s*(.5+rnd(i,4)*.6),'#fff');
 if(id==='tent'){c.save();c.beginPath();c.moveTo(x+w*.06,y);c.lineTo(x+w*.94,y);c.lineTo(x+w,y+h-d);c.lineTo(x,y+h-d);c.clip();sadu(c,x,y+(h-d)*.2,w,(h-d)*.62);c.restore()}
 c.strokeStyle=INK;c.lineWidth=s;c.beginPath();c.moveTo(x+w*.06,y);c.lineTo(x+w*.94,y);c.moveTo(x+w*.06,y);c.lineTo(x,y+h-d);c.moveTo(x+w*.94,y);c.lineTo(x+w,y+h-d);c.stroke()
}
// اللوحة المضوية: «سلايم» بألوان، ونقط ضو حولها.
export function sign(c,x,y,w,h,font,id,s=2,t=0){
 const g=LOOK[id]||LOOK.mint,r=h*.42;box(c,x-w/2,y-h/2,w,h,r,level()>1?trim(level()):g[2],s);box(c,x-w/2+h*.13,y-h/2+h*.13,w-h*.26,h*.74,r*.8,'#fff8ec');
 const drip=(X,q,k)=>{c.fillStyle=k;c.beginPath();c.moveTo(X,y-h*.37);c.lineTo(X+q*h*.95,y-h*.37);c.quadraticCurveTo(X+q*h*.86,y-h*.12,X+q*h*.7,y-h*.2);c.quadraticCurveTo(X+q*h*.6,y+h*.1,X+q*h*.48,y-h*.1);c.quadraticCurveTo(X+q*h*.36,y+h*.26,X+q*h*.22,y);c.quadraticCurveTo(X+q*h*.06,y+h*.06,X,y-h*.05);c.fill()};
 c.save();c.beginPath();c.roundRect?.(x-w/2+h*.13,y-h/2+h*.13,w-h*.26,h*.74,r*.8);c.clip();if(w>h*3){drip(x-w/2+h*.13,1,'#7ee07f');drip(x+w/2-h*.13,-1,'#ff8cc6')}c.restore();
 const m=Math.max(6,Math.round(w/(h*.32)));for(let i=0;i<m;i++)for(const q of [-1,1]){const on=(i+Math.floor(t*3))%2;el(c,x-w/2+h*.32+(w-h*.64)*i/(m-1),y+q*h*.435,h*.045,h*.045,on?'#fff6b8':'#ffd23f')}
 c.font=`900 ${Math.round(h*.6)}px ${font}`;c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';const v=c.createLinearGradient(x-h,0,x+h,0);['#a05cff','#35a7ff','#3fc76f','#ffb000','#ff4f93'].forEach((k,i)=>v.addColorStop(i/4,k));c.strokeStyle=INK;c.lineWidth=h*.12;c.strokeText('سلايم',x,y+h*.02);c.fillStyle=v;c.fillText('سلايم',x,y+h*.02)
}
// ستارة سدو مربوطة على كل صوب، ولمبات فوق.
export function drapes(c,x,y,w,h,s){
 for(const q of [0,1]){c.save();c.translate(x+q*w,y);if(q)c.scale(-1,1);const f=()=>{c.beginPath();c.moveTo(0,0);c.lineTo(w*.26,0);c.quadraticCurveTo(w*.22,h*.5,w*.06,h*.62);c.lineTo(w*.1,h);c.lineTo(0,h);c.closePath()};f();c.fillStyle=SADU[0];c.fill();c.save();c.clip();for(let i=0;i<4;i++){c.fillStyle=SADU[i%2?1:2];c.beginPath();c.moveTo(w*(.05+i*.06),0);c.lineTo(w*(.075+i*.06),0);c.quadraticCurveTo(w*(.06+i*.045),h*.5,w*(.02+i*.012),h*.64);c.lineTo(w*(.01+i*.012),h*.64);c.fill()}c.fillStyle='#ffd27a';c.fillRect(0,h*.58,w*.2,h*.07);c.restore();f();c.strokeStyle=INK;c.lineWidth=s;c.stroke();c.restore()}
 const n=9;c.strokeStyle='#5a3a2a';c.lineWidth=s*.6;c.beginPath();c.moveTo(x+w*.2,y);c.quadraticCurveTo(x+w*.5,y+h*.3,x+w*.8,y);c.stroke();for(let i=1;i<n;i++){const t=i/n,X=x+w*(.2+.6*t),Y=y+h*.6*t*(1-t);el(c,X,Y+s*1.6,s*2.6,s*2.6,'#ffe27a44');el(c,X,Y+s*1.6,s*1.3,s*1.6,'#ffe27a')}
}
// كشك كامل من برّا: للشراء، وللأكشاك الثانية بالحديقة، ولصورة الشكل بالمتجر.
// l المستوى من ١ لين ٥ (HALF وHIGH بملف grow.mjs قياسه). bare: المبنى بس بدون اللي حوله، للأكشاك الثانية بالحديقة.
export function stallArt(c,x,y,W,id,font,who,l=1,bare=false){dressed(id,l,()=>stallAt(c,x,y,W,id,font,who,l,bare))}
function stallAt(c,x,y,W,id,font,who,l,bare){
 const more=l>1&&!bare?(c,f)=>{if(f)return growFront(c,id,l);c.fillStyle='#0002';c.beginPath();c.ellipse(0,0,HALF[l],.05,0,0,TAU);c.fill();growBack(c,id,l)}:null;
 if(isLux(id))return luxArt(c,x,y,W,id,who,(a,b,d,e,s)=>sign(c,a,b,d,e,font,id,s),(a,b,d,e)=>awning(c,a,b,d,e,id,7,Math.max(1,W*.014)),more);
 if(l>1){const [a,b]=cloth(id),unit=f=>{c.save();c.translate(x,y);c.scale(W,W);c.lineJoin='round';f();c.restore()};unit(()=>{more?.(c,0);kioskBack(c,l,a)});who?.(c,x,y-W*.2,W*.5);unit(()=>{const px=f=>(a,b,d,e)=>{c.save();c.scale(1/W,1/W);f(a*W,b*W,d*W,e*W);c.restore()},s=Math.max(1,W*.014);kioskFront(c,l,a,b,px((X,Y,w,h)=>awning(c,X,Y,w,h,id,Math.max(4,Math.round(w/W*9)),s)),px((X,Y,w,h)=>sign(c,X,Y,w,h,font,id,s)));more?.(c,1)});return}
 const H=W*1.02,g=LOOK[id]||LOOK.mint,s=Math.max(1,W*.018),X=x-W/2;c.save();c.lineJoin='round';el(c,x,y,W*.56,W*.05,'#0003');
 if(id==='tent')for(const [q,k] of [[-.26,.98],[.26,.98],[0,1.12]]){c.beginPath();c.moveTo(x+q*W-W*.3,y-H*.78);c.lineTo(x+q*W,y-H*k);c.lineTo(x+q*W+W*.3,y-H*.78);c.closePath();c.fillStyle=q?'#8f1f27':'#fff3dc';c.fill();c.strokeStyle=INK;c.lineWidth=s;c.stroke()}
 box(c,X+W*.08,y-H*.74,W*.84,H*.42,0,'#7a4a3a');for(const q of [.08,.86])box(c,X+W*q,y-H*.78,W*.06,H*.78,0,g[2],s);
 who?.(c,x,y-H*.2,W*.5);if(id==='tent')drapes(c,X+W*.1,y-H*.62,W*.8,H*.3,s);
 box(c,X+W*.02,y-H*.36,W*.96,H*.08,W*.02,g[2],s);box(c,X+W*.06,y-H*.29,W*.88,H*.29,W*.02,'#fff3e0',s);for(let i=0;i<5;i++){c.fillStyle=stripe(id,i*2);c.globalAlpha=.85;c.fillRect(X+W*(.1+i*.17),y-H*.26,W*.1,H*.23);c.globalAlpha=1}
 awning(c,X-W*.02,y-H*.8,W*1.04,H*.24,id,8,s);sign(c,x,y-H*.87,W*.74,H*.2,font,id,s);c.restore()
}
// علبة شفافة فيها السلايم، على الطاولة.
export function tubArt(c,x,y,w,draw,on,plus=true){
 const h=w*.78,s=Math.max(1.5,w*.035),X=x-w/2;c.save();c.lineJoin='round';el(c,x,y,w*.5,w*.07,'#0003');const body=()=>{c.beginPath();c.moveTo(X+w*.02,y-h);c.lineTo(X+w*.98,y-h);c.lineTo(X+w*.88,y-h*.06);c.quadraticCurveTo(X+w*.87,y,X+w*.8,y);c.lineTo(X+w*.2,y);c.quadraticCurveTo(X+w*.13,y,X+w*.12,y-h*.06);c.closePath()};
 body();c.fillStyle=draw?'#ffffffb8':'#ffffff55';c.fill();if(draw){c.save();body();c.clip();draw(c,x,y-h*.04,w*.98);c.restore();c.fillStyle='#ffffff50';c.beginPath();c.moveTo(X+w*.1,y-h*.88);c.lineTo(X+w*.18,y-h*.88);c.lineTo(X+w*.23,y-h*.16);c.lineTo(X+w*.17,y-h*.16);c.fill()}
 body();c.strokeStyle=INK;c.lineWidth=s;c.stroke();box(c,X-w*.02,y-h*1.07,w*1.04,h*.15,h*.07,on?'#ffd23f':'#fff',s);
 if(!draw&&plus){c.strokeStyle=INK;c.lineWidth=w*.09;c.lineCap='round';c.beginPath();c.moveTo(x-w*.15,y-h*.46);c.lineTo(x+w*.15,y-h*.46);c.moveTo(x,y-h*.46-w*.15);c.lineTo(x,y-h*.46+w*.15);c.stroke()}c.restore()
}
export function cameraArt(c,x,y,s,legs=0){
 c.save();c.lineJoin='round';const L=Math.max(1.5,s*.05);if(legs){c.strokeStyle=INK;c.lineWidth=s*.09;for(const q of [-.45,0,.45]){c.beginPath();c.moveTo(x,y+s*.3);c.lineTo(x+q*s,y+s*.3+legs);c.stroke()}}
 box(c,x-s*.22,y-s*.48,s*.44,s*.24,s*.06,'#5d4a86',L);box(c,x-s*.55,y-s*.32,s*1.1,s*.72,s*.14,'#ff6fae',L);el(c,x,y+s*.05,s*.29,s*.29,INK);el(c,x,y+s*.05,s*.23,s*.23,'#8fe3ff');el(c,x,y+s*.05,s*.14,s*.14,'#2f6fd0');el(c,x-s*.07,y-s*.03,s*.06,s*.05,'#fff');el(c,x+s*.4,y-s*.17,s*.07,s*.07,'#ffd23f');c.restore()
}
// صورة مطبوعة بإطار أبيض: المكان والسلايمات اللي فيها.
export function photoArt(c,x,y,w,pic,paint,tilt=0){
 const h=w*1.14;c.save();c.translate(x,y);c.rotate(tilt);el(c,0,h*.52,w*.46,w*.03,'#0003');box(c,-w/2,-h/2,w,h,w*.04,'#fff',Math.max(1,w*.016));c.beginPath();c.rect(-w*.43,-h/2+w*.07,w*.86,w*.86);c.clip();c.translate(-w*.43,-h/2+w*.07);sceneArt(c,w*.86,w*.86,pic,paint);c.restore()
}
export const shotZ=(n,w,h)=>Math.min(w*[.33,.33,.235,.19][n],h*.3);
export function sceneArt(c,w,h,pic,paint,t=0){
 placeArt(c,w,h,pic.p,h*.5);const n=pic.s.length,Z=shotZ(n,w,h);el(c,w/2,h*.93,w*.46,h*.07,'#0002');
 pic.s.map((s,i)=>({s,x:pic.x?.[i]??(i+1)/(n+1),i})).forEach(({s,x,i})=>paint(c,s,w*x,h*.9-Z*.45-(i%2)*h*.02,Z*(s.big?1.22:1),t+i))
}
