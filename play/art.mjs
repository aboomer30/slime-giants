// رسم مشترك لألعاب التحدي: الأدوات، والإصبع اللي يعلّم، وعوالم نطّة السلايم. بدون شبكة وبدون حفظ.
const TAU=Math.PI*2;
export const HUES=['#5ef0bf','#ff7eb6','#ffd23f','#6fb8ff','#b48bff','#ff9a5c','#8be35f','#ff6b6b','#4fd8e8','#f4a7ff','#fff2b0'];
export const dark=(h,k=.3)=>{const n=parseInt(h.slice(1),16),f=v=>Math.round(v*(1-k));return `rgb(${f(n>>16)},${f(n>>8&255)},${f(n&255)})`};
export function rr(c,x,y,w,h,r){r=Math.min(r,w/2,h/2);c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath()}
export const dot=(c,x,y,rx,ry=rx)=>{c.beginPath();c.ellipse(x,y,Math.max(.1,rx),Math.max(.1,ry),0,0,TAU);c.fill()};
export function star(c,x,y,r,f='#ffd84a'){c.fillStyle=f;c.beginPath();for(let i=0;i<10;i++){const q=i%2?r*.46:r,a=-Math.PI/2+i*Math.PI/5;c.lineTo(x+Math.cos(a)*q,y+Math.sin(a)*q)}c.closePath();c.fill()}
export function face(c,x,y,r,col,t=0,mood=''){
 c.fillStyle=dark(col,.42);dot(c,x,y,r);c.fillStyle=col;dot(c,x,y-r*.04,r*.93,r*.92);
 c.fillStyle='#ffffff70';dot(c,x-r*.34,y-r*.5,r*.27,r*.14);
 const blink=(t+x*.01)%4<.12;c.fillStyle='#2a1440';
 for(const s of [-1,1])dot(c,x+s*r*.32,y+r*.02,r*.105,blink?r*.02:r*.15);
 c.fillStyle='#fff';if(!blink)for(const s of [-1,1])dot(c,x+s*r*.32-r*.03,y-r*.05,r*.04);
 c.fillStyle='#ff6f9e88';for(const s of [-1,1])dot(c,x+s*r*.56,y+r*.24,r*.12,r*.08);
 c.strokeStyle='#2a1440';c.lineWidth=Math.max(1.2,r*.07);c.lineCap='round';c.beginPath();
 if(mood==='wow'){c.fillStyle='#2a1440';dot(c,x,y+r*.34,r*.1,r*.13)}else{c.arc(x,y+r*.2,r*.17,.25,Math.PI-.25);c.stroke()}
}
export function word(c,s,x,y,size,col='#fff',al='center'){c.font=`800 ${size}px 'Baloo Bhaijaan 2',Tahoma,sans-serif`;c.textAlign=al;c.textBaseline='middle';c.fillStyle=col;c.fillText(s,x,y)}
const poly=(c,col,...p)=>{c.fillStyle=col;c.beginPath();p.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fill()};

// يد بيضا تضغط: رأس الإصبع عند x,y و p من ٠ إلى ١ قوة الضغطة. تنفهم بدون كلام.
export function hand(c,x,y,p=0,z=1){
 c.save();c.translate(x,y);
 if(p>.05){c.globalAlpha=p;c.strokeStyle='#ffe26a';c.lineWidth=4;c.beginPath();c.arc(0,0,(14+14*p)*z,0,TAU);c.stroke();c.globalAlpha=1}
 c.scale(z*(1.06-p*.1),z*(1.06-p*.1));c.rotate(-.22);
 const part=k=>{rr(c,-9-k,-3-k,18+2*k,48+2*k,9+k);c.fill();rr(c,-15-k,30-k,48+2*k,36+2*k,15+k);c.fill();for(const [i,h] of [[13,24],[25,29]]){rr(c,i-7-k,h-k,15+2*k,24+2*k,8+k);c.fill()}c.save();c.translate(-13,44);c.rotate(-.7);rr(c,-8-k,-17-k,15+2*k,34+2*k,8+k);c.fill();c.restore()};
 c.fillStyle='#2a1044';part(3.5);c.fillStyle='#fff';part(0);
 c.strokeStyle='#d9cdea';c.lineWidth=2.4;c.lineCap='round';for(const i of [8,20]){c.beginPath();c.moveTo(i,36);c.lineTo(i,47);c.stroke()}
 c.fillStyle='#ff7eb6';rr(c,-13,60,44,12,6);c.fill();c.restore()
}
// ضغطة تتكرر كل s ثانية: ترجع قوة الضغطة، وكم مرّ من آخر وحدة.
export const tapAt=(t,s,at=.5)=>{const k=(t%s)/s,d=Math.abs(k-at);return Math.max(0,1-d*9)};

/* ---------- عوالم نطّة السلايم: بر، بحر، مدينة، فضاء ---------- */
export const WORLDS=[
 {k:'bar',art:'🏜️',top:'#f7d28d',body:'#dc9d50',deep:'#b9763a',pad:'#ff5d6c'},
 {k:'sea',art:'🌊',top:'#ffe7ad',body:'#d9b173',deep:'#a67f4d',pad:'#ff8fd0'},
 {k:'city',art:'🏙️',top:'#f1ecfa',body:'#7b759f',deep:'#575179',pad:'#3fb4ff'},
 {k:'space',art:'🚀',top:'#e4e1f6',body:'#a9a4cc',deep:'#7b75a5',pad:'#7dffcf'}];
export const WORLD=3400,worldAt=x=>Math.max(0,Math.floor(x/WORLD))%WORLDS.length;
const sky=(c,W,G,a,b)=>{const g=c.createLinearGradient(0,0,0,G);g.addColorStop(0,a);g.addColorStop(1,b);c.fillStyle=g;c.fillRect(-9,0,W+18,G+2)};
// يكرر الرسمة على عرض الشاشة بسرعة k من سرعة الركض، ويعطي كل وحدة رقم ثابت.
function along(x,k,gap,W,draw){const o=x*k,a=Math.floor((o-gap)/gap),b=Math.ceil((o+W+gap)/gap);for(let i=a;i<=b;i++)draw(i*gap-o,((i%97)+97)%97)}
const cactus=(c,x,y,h,w)=>{c.fillStyle='#1f7a4c';rr(c,x-w/2,y-h,w,h,w/2);c.fill();rr(c,x-w*1.15,y-h*.68,w*.55,h*.34,w*.27);c.fill();rr(c,x-w*1.15,y-h*.44,w*.9,w*.5,w*.25);c.fill();rr(c,x+w*.6,y-h*.8,w*.55,h*.34,w*.27);c.fill();rr(c,x+w*.25,y-h*.55,w*.9,w*.5,w*.25);c.fill();c.fillStyle='#37b173';rr(c,x-w*.28,y-h+3,w*.34,h-6,w*.17);c.fill()};
function camel(c,x,y,z){c.fillStyle='#b97a3c';c.save();c.translate(x,y);c.scale(z,z);for(const i of [-15,-8,8,15])c.fillRect(i-2,-14,4,14);dot(c,0,-20,22,10);dot(c,-3,-29,9,9);poly(c,'#b97a3c',[16,-24],[27,-42],[33,-40],[23,-16]);dot(c,33,-42,8,5);c.restore()}
const BACK={
 bar(c,W,H,G,x,t){
  sky(c,W,G,'#ffb765','#fff1cf');c.fillStyle='#fff6d6';dot(c,W*.78,G*.24,34);c.fillStyle='#ffffff55';dot(c,W*.78,G*.24,46);
  along(x,.07,230,W,(a,i)=>{const y=G*(.16+i%4*.11);if(i%3===1){const k=Math.sin(t*1.3+i)*9;c.strokeStyle='#ffffffb0';c.lineWidth=1.5;c.beginPath();c.moveTo(a+k,y+16);c.quadraticCurveTo(a-14,y+60,a+18,y+104);c.stroke();poly(c,'#ff5d8f',[a+k,y-22],[a+k+16,y],[a+k,y+22],[a+k-16,y]);poly(c,'#ffd23f',[a+k,y-22],[a+k+16,y],[a+k,y])}else{c.fillStyle='#ffffff90';dot(c,a,y,36,11);dot(c,a+16,y-8,20,12)}});
  along(x,.12,260,W,(a,i)=>{c.fillStyle='#f6cf93';dot(c,a,G+10,190,G*.22+i%3*14)});
  along(x,.26,330,W,(a,i)=>{if(i%3===1)camel(c,a+20,G-G*.1,1.05);else if(i%3===0){const y=G-G*.06;poly(c,'#7a2333',[a-58,y],[a,y-54],[a+58,y]);poly(c,'#b8283f',[a-44,y],[a,y-54],[a+44,y]);c.fillStyle='#fff4dd';for(let k=-3;k<4;k++)c.fillRect(a+k*11-2,y-12,4,8);poly(c,'#3a1020',[a-11,y],[a,y-28],[a+11,y])}});
  along(x,.32,280,W,(a,i)=>{c.fillStyle='#eebb74';dot(c,a+90,G+14,170,46+i%2*16)});
  along(x,.55,210,W,(a,i)=>{if(i%2)cactus(c,a+40,G+2,34+i%3*8,11)})
 },
 sea(c,W,H,G,x,t){
  sky(c,W,G,'#57d3f0','#1a75bd');for(let i=0;i<5;i++){const a=((i*150-x*.05)%(W+200)+W+200)%(W+200)-100;c.globalAlpha=.1+.04*Math.sin(t+i);poly(c,'#ffffff',[a,0],[a+44,0],[a-30,G],[a-120,G]);c.globalAlpha=1}
  along(x,.18,230,W,(a,i)=>{const y=G*(.2+i%5*.12)+Math.sin(t*1.4+i)*8,col=['#ffb14d','#ff8fb8','#b9f0ff','#ffe26a'][i%4];for(let k=0;k<3;k++){const u=a+k*24,v=y+(k%2)*15;poly(c,col,[u+10,v],[u+21,v-8],[u+21,v+8]);c.fillStyle=col;dot(c,u,v,12,7);c.fillStyle='#17335c';dot(c,u-6,v-1,1.7)}});
  along(x,.3,190,W,(a,i)=>{c.fillStyle='#1c86b8';dot(c,a,G+16,90,58+i%3*18)});
  along(x,.6,120,W,(a,i)=>{const h=34+i%4*16;c.strokeStyle=i%2?'#2ec48d':'#58d873';c.lineWidth=8;c.lineCap='round';for(const k of [0,14]){c.beginPath();c.moveTo(a+k,G+4);c.quadraticCurveTo(a+k+Math.sin(t*2+i)*12,G-h*.5,a+k+Math.sin(t*2+i+1)*15,G-h+k);c.stroke()}});
  c.strokeStyle='#ffffff90';c.lineWidth=2;for(let i=0;i<9;i++){const y=G-((t*34+i*73)%(G+20));c.beginPath();c.arc(((i*83-x*.4)%(W+40)+W+40)%(W+40)-20+Math.sin(t*2+i)*6,y,3+i%3*2,0,TAU);c.stroke()}
 },
 city(c,W,H,G,x,t){
  sky(c,W,G,'#74c9ff','#e9f8ff');c.fillStyle='#fff3b0';dot(c,W*.82,G*.17,27);
  along(x,.1,170,W,(a,i)=>{c.fillStyle='#ffffffb0';const y=G*(.14+i%4*.08);dot(c,a,y,34,12);dot(c,a+18,y-8,20,13)});
  along(x,.2,74,W,(a,i)=>{const h=G*(.24+(i*7%5)*.055);c.fillStyle='#b3cdf0';c.fillRect(a,G-h,66,h);if(i%9===4){c.fillStyle='#9fbfe8';c.fillRect(a+29,G-h-90,8,90);c.fillStyle='#7ba6dd';dot(c,a+33,G-h-44,22,20);dot(c,a+33,G-h-86,11,10)}});
  along(x,.45,118,W,(a,i)=>{const h=G*(.17+(i*5%4)*.05),col=['#ff9fc0','#ffd27a','#9be8c8','#b9a7ff','#8fd0ff'][i%5];c.fillStyle=dark(col,.18);rr(c,a,G-h,96,h+8,8);c.fill();c.fillStyle=col;rr(c,a,G-h,88,h+8,8);c.fill();c.fillStyle='#ffffffb8';for(let u=0;u<3;u++)for(let v=0;v<Math.floor((h-16)/26);v++){rr(c,a+11+u*25,G-h+12+v*26,15,15,4);c.fill()}});
  along(x,.7,240,W,(a,i)=>{c.fillStyle='#7a5135';c.fillRect(a-3,G-26,6,28);c.fillStyle='#2f9d63';dot(c,a,G-42,21,22);c.fillStyle='#54c97f';dot(c,a-5,G-48,14,13)})
 },
 space(c,W,H,G,x,t){
  sky(c,W,G,'#0d0730','#4a2a92');for(let i=0;i<34;i++){const a=((i*67-x*.04)%(W+20)+W+20)%(W+20)-10,q=.5+.5*Math.sin(t*2+i);c.fillStyle=`rgba(255,255,255,${.35+.5*q})`;dot(c,a,(i*53)%(G*.85),1+i%3*.7)}
  along(x,.08,300,W,(a,i)=>{const y=G*(.18+i%3*.13),col=['#ff9a5c','#5ec8ff','#b48bff','#ff7eb6'][i%4],r=26+i%3*9;c.fillStyle=dark(col,.35);dot(c,a,y,r);c.fillStyle=col;dot(c,a-3,y-3,r*.9);c.fillStyle='#ffffff40';dot(c,a-r*.3,y-r*.35,r*.35,r*.2);if(i%2){c.strokeStyle='#ffe9a8';c.lineWidth=5;c.beginPath();c.ellipse(a,y,r*1.65,r*.42,-.25,0,TAU);c.stroke()}});
  along(x,.24,420,W,(a,i)=>{const y=G*.42+Math.sin(t+i)*14;c.save();c.translate(a+120,y);c.rotate(.5);poly(c,'#ff9a3c',[-7,24],[0,42+Math.sin(t*20)*6],[7,24]);c.fillStyle='#f4f1ff';dot(c,0,0,13,28);c.fillStyle='#ff5d8f';dot(c,0,-20,8,9);c.fillStyle='#6fb8ff';dot(c,0,-4,6);poly(c,'#ff5d8f',[-11,10],[-21,28],[-7,22]);poly(c,'#ff5d8f',[11,10],[21,28],[7,22]);c.restore()});
  along(x,.4,230,W,(a,i)=>{c.fillStyle='#6d5bb0';dot(c,a,G+14,120,38+i%3*13)})
 }};
const UNDER={
 bar(c,a,y,i){if(i%3===0){c.fillStyle='#f3e3c0';dot(c,a,y,9,6);dot(c,a+15,y,9,6);c.fillRect(a,y-2.5,15,5)}else{c.fillStyle='#ffffff26';rr(c,a,y,40,5,3);c.fill()}},
 sea(c,a,y,i){if(i%3===0)star(c,a,y,11,'#ff9a5c');else if(i%3===1){c.fillStyle='#ffd9ec';c.beginPath();c.arc(a,y,10,Math.PI,0);c.fill();c.strokeStyle='#e59cc4';c.lineWidth=1.5;for(const k of [-5,0,5]){c.beginPath();c.moveTo(a,y);c.lineTo(a+k*1.6,y-8);c.stroke()}}else{c.fillStyle='#ffffff30';dot(c,a,y,14,4)}},
 city(c,a,y,i){c.fillStyle='#ffffff55';rr(c,a,y,38,6,3);c.fill()},
 space(c,a,y,i){c.fillStyle='#00000026';dot(c,a,y,18+i%3*6,6+i%3*2);c.fillStyle='#ffffff30';dot(c,a,y+3,15+i%3*6,4+i%3*2)}};
export function backdrop(c,n,W,H,G,x,t){
 const w=WORLDS[n];BACK[w.k](c,W,H,G,x,t);
 c.fillStyle=w.body;c.fillRect(-9,G,W+18,H-G+9);c.fillStyle=w.deep;c.fillRect(-9,G+(H-G)*.62,W+18,H);c.fillStyle=w.top;c.fillRect(-9,G,W+18,14);
 along(x,1,96,W,(a,i)=>{for(let y=G+34,k=0;y<H-8;y+=38,k++)UNDER[w.k](c,a+(k%2)*46,y,i+k)})
}
// البوابة بين عالمين: الطفل يعدّي منها ويتغيّر المكان.
export function gate(c,x,G,n,t){const w=WORLDS[n];c.lineWidth=17;c.strokeStyle='#2a1044';c.beginPath();c.moveTo(x-44,G+3);c.lineTo(x-44,G-76);c.arc(x,G-76,44,Math.PI,0);c.lineTo(x+44,G+3);c.stroke();c.lineWidth=11;c.strokeStyle=w.pad;c.stroke();c.lineWidth=4;c.strokeStyle='#ffffff90';c.stroke();c.fillStyle='#fff';dot(c,x,G-134,25);word(c,w.art,x,G-133+Math.sin(t*4)*2,28)}
const EYES=(c,x,y,r,t)=>{c.fillStyle='#fff';dot(c,x-r,y,r*.8);dot(c,x+r,y,r*.8);c.fillStyle='#2a1440';const b=t%3<.1?.15:.42;dot(c,x-r,y,r*.42,r*b);dot(c,x+r,y,r*.42,r*b)};
// العوائق: نفس المقاسات بكل العوالم، والشكل يتغيّر. x طرفها اليسار و y الأرض اللي تحتها.
export function obstacle(c,k,n,x,y,w,h,t){
 const z=WORLDS[n].k,m=x+w/2;
 if(k==='puddle'){
  if(z==='bar')for(const i of [-15,0,15]){c.fillStyle='#1f7a4c';dot(c,m+i,y-3,9,9);c.fillStyle='#37b173';dot(c,m+i-2,y-5,6,6);c.fillStyle='#ffe9b0';for(const [a,b] of [[-5,-7],[4,-8],[6,-1]])dot(c,m+i+a,y+b,1.3)}
  else if(z==='sea')for(const i of [-13,13]){c.strokeStyle='#4c1d7a';c.lineWidth=2.6;c.lineCap='round';for(let a=0;a<9;a++){const q=Math.PI+a*Math.PI/8;c.beginPath();c.moveTo(m+i,y);c.lineTo(m+i+Math.cos(q)*15,y+Math.sin(q)*15);c.stroke()}c.fillStyle='#8a3fd0';dot(c,m+i,y-3,9,8);EYES(c,m+i,y-5,2.7,t)}
  else{const a=z==='space'?['#a83a1c','#ff8a4d']:['#7a3fc0','#b77bff'];c.fillStyle=a[0];dot(c,m,y+4,27,9);c.fillStyle=a[1];dot(c,m,y+1,22,6);c.fillStyle='#ffffff70';dot(c,m-8,y-1+Math.sin(t*4)*1.5,5,2)}
 }else if(k==='box'){
  if(z==='bar'||z==='space'){const a=z==='bar'?['#8d6242','#c08a5a','#dcae7e']:['#5b4f8e','#8f83c4','#b9b0e2'];poly(c,a[0],[x-2,y],[x+3,y-22],[x+15,y-h-1],[x+29,y-28],[x+w+2,y]);poly(c,a[1],[x+2,y-2],[x+6,y-20],[x+16,y-h+3],[x+26,y-26],[x+w-3,y-2]);c.fillStyle=a[2];dot(c,x+14,y-24,6,4);EYES(c,m,y-14,3.4,t)}
  else if(z==='sea'){c.fillStyle='#5a3216';rr(c,x-1,y-h,w+2,h,8);c.fill();c.fillStyle='#b5702f';rr(c,x+2,y-h+3,w-4,13,6);c.fill();c.fillStyle='#d48b3f';rr(c,x+2,y-16,w-4,14,3);c.fill();c.fillStyle='#ffd23f';rr(c,m-5,y-21,10,12,3);c.fill();for(const i of [7,16,25])dot(c,x+i,y-18,3)}
  else{c.fillStyle='#70401f';rr(c,x,y-h,w,h,7);c.fill();c.fillStyle='#e8a45c';rr(c,x+3,y-h+2,w-6,h-6,6);c.fill();c.fillStyle='#b5703a';c.fillRect(x+3,y-h+18,w-6,3);EYES(c,m,y-h+11,3.4,t)}
 }else if(k==='tall'){
  if(z==='bar'){cactus(c,m,y,h,14);c.fillStyle='#ff6fae';dot(c,m,y-h,6,5);EYES(c,m,y-h+18,3,t)}
  else if(z==='sea'){c.strokeStyle='#c22f63';c.lineCap='round';const br=(q,l)=>{c.lineWidth=l;c.beginPath();c.moveTo(m,y);c.lineTo(m,y-30);c.lineTo(m+q,y-h+8);c.stroke()};br(-10,11);br(10,11);br(0,11);c.strokeStyle='#ff6f9e';br(-10,6);br(10,6);br(0,6);EYES(c,m,y-24,3,t)}
  else if(z==='space'){poly(c,'#2b9c8b',[m-13,y],[m-15,y-30],[m-3,y-h],[m+11,y-34],[m+13,y]);poly(c,'#7dffe0',[m-9,y-2],[m-10,y-28],[m-3,y-h+6],[m+1,y-2]);EYES(c,m,y-20,3.2,t)}
  else{for(let i=0;i<4;i++){const a=y-i*15;c.fillStyle=i%2?'#fff':'#ff7a2e';poly(c,c.fillStyle,[m-15+i*3,a],[m-12+i*3,a-15],[m+12-i*3,a-15],[m+15-i*3,a])}c.fillStyle='#d4531a';rr(c,x-3,y-6,w+6,7,3);c.fill();EYES(c,m,y-22,3,t)}
 }else{
  const f=Math.sin(t*9)*4,Y=y-13+f*.5;
  if(z==='sea'){c.fillStyle='#d98d1f';dot(c,m,Y,18,16);c.fillStyle='#ffc94d';dot(c,m,Y-1,16,14);c.fillStyle='#fff3cf';dot(c,m,Y+7,11,6);c.strokeStyle='#d98d1f';c.lineWidth=2.4;for(let i=0;i<8;i++){const a=i*TAU/8+.3;c.beginPath();c.moveTo(m+Math.cos(a)*16,Y+Math.sin(a)*14);c.lineTo(m+Math.cos(a)*22,Y+Math.sin(a)*19);c.stroke()}EYES(c,m,Y-3,4.2,t)}
  else if(z==='space'){c.fillStyle='#bff7ffb0';dot(c,m,Y-6,12,13);c.fillStyle='#5fe08a';dot(c,m,Y-7,7,8);EYES(c,m,Y-8,2.6,t);c.fillStyle='#6d6a93';dot(c,m,Y+4,22,8);c.fillStyle='#cfcbe8';dot(c,m,Y+2,20,6);for(const i of [-12,0,12]){c.fillStyle=Math.sin(t*8+i)>0?'#ffe26a':'#ff6b8e';dot(c,m+i,Y+4,2.6)}}
  else if(z==='bar'){const v=Math.sin(t*12)*9;poly(c,'#8a5a30',[m-4,Y],[m+10,Y-16-v],[m+17,Y]);c.fillStyle='#8a5a30';dot(c,m,Y,17,10);c.fillStyle='#c99255';dot(c,m,Y+2,13,7);poly(c,'#ffb52e',[m-16,Y-2],[m-25,Y+2],[m-15,Y+4]);poly(c,'#6e4522',[m-2,Y-2],[m+8,Y-13+v],[m+14,Y-1]);EYES(c,m-8,Y-4,2.8,t)}
  else{c.fillStyle='#ffffffb0';dot(c,x+12,y-26+f,9,12);dot(c,x+24,y-26+f,9,12);face(c,x+17,y-12+f,15,'#ffd23f',t);c.fillStyle='#3a2140';rr(c,x+25,y-20+f,5,15,2);c.fill()}
 }
}
// نطاطة: يدوسها ويطير، والسهم يبين شنو تسوي.
export function spring(c,n,x,y,w,t){const m=x+w/2,col=WORLDS[n].pad,b=Math.sin(t*6)*1.5;c.fillStyle='#2a1044';rr(c,m-15,y-8,30,9,4);c.fill();c.fillStyle=dark(col,.4);dot(c,m,y-10+b,25,10);c.fillStyle=col;dot(c,m,y-13+b,24,9);c.fillStyle='#ffffff80';dot(c,m-8,y-16+b,8,3);c.strokeStyle='#fff';c.lineWidth=4.5;c.lineCap='round';c.lineJoin='round';for(let i=0;i<2;i++){const u=(t*1.6+i*.5)%1;c.globalAlpha=1-u;c.beginPath();c.moveTo(m-10,y-30-u*30);c.lineTo(m,y-40-u*30);c.lineTo(m+10,y-30-u*30);c.stroke()}c.globalAlpha=1}
export function magnet(c,x,y,r,t=0){c.save();c.translate(x,y);c.rotate(Math.sin(t*4)*.16);c.lineCap='butt';for(const [w,col] of [[r*.86,'#2a1044'],[r*.6,'#ff4060']]){c.lineWidth=w;c.strokeStyle=col;c.beginPath();c.moveTo(-r*.62,r*.8);c.lineTo(-r*.62,-r*.1);c.arc(0,-r*.1,r*.62,Math.PI,0);c.lineTo(r*.62,r*.8);c.stroke()}c.fillStyle='#fff';for(const i of [-1,1])c.fillRect(i*r*.62-r*.3,r*.45,r*.6,r*.35);c.restore()}
// سلايم قوس قزح: قنبلة الألوان.
export function rainbow(c,x,y,r,t){const n=6;for(let i=0;i<n;i++){c.fillStyle=HUES[[7,5,2,6,3,4][i]];c.beginPath();c.moveTo(x,y);c.arc(x,y,r,t*1.5+i*TAU/n,t*1.5+(i+1)*TAU/n+.04);c.fill()}c.strokeStyle='#fff';c.lineWidth=Math.max(2,r*.12);c.beginPath();c.arc(x,y,r-1,0,TAU);c.stroke();c.fillStyle='#ffffffd0';dot(c,x,y,r*.6);EYES(c,x,y-r*.08,r*.2,t);c.strokeStyle='#2a1440';c.lineWidth=Math.max(1.4,r*.08);c.lineCap='round';c.beginPath();c.arc(x,y+r*.18,r*.16,.2,Math.PI-.2);c.stroke()}
// اللي يشوفه وهو يعلّي البرج: غيم وطيور ومنطاد، وبعدها قمر وكواكب.
export function heights(c,W,H,cam,t){
 const up=Math.min(1,cam/1500),mix=(a,b)=>{const p=parseInt(a.slice(1),16),q=parseInt(b.slice(1),16),f=s=>Math.round((p>>s&255)+((q>>s&255)-(p>>s&255))*up);return `rgb(${f(16)},${f(8)},${f(0)})`},g=c.createLinearGradient(0,0,0,H);
 g.addColorStop(0,mix('#6db7ff','#0d0730'));g.addColorStop(1,mix('#ffd3ea','#4a2a92'));c.fillStyle=g;c.fillRect(0,0,W,H);
 if(up>.35){c.globalAlpha=Math.min(1,(up-.35)*2.4);for(let i=0;i<26;i++){c.fillStyle='#fff';dot(c,(i*83)%W,((i*97+cam*.12)%H),1+i%3*.7)}c.globalAlpha=1}
 for(let i=0;i<26;i++){
  const y=H-190-i*118+cam*.72;if(y<-70||y>H+70)continue;const x=((i*137)%(W+80))-40+Math.sin(t*.5+i)*14,k=i<11?i%4:4+i%3;
  if(k===0||k===2){c.fillStyle='#ffffffc8';dot(c,x,y,38,14);dot(c,x+20,y-10,23,16);dot(c,x-16,y-7,18,12)}
  else if(k===1){c.strokeStyle='#4a3a6a';c.lineWidth=3;c.lineCap='round';for(const j of [0,26]){const f=Math.sin(t*7+j)*5;c.beginPath();c.moveTo(x+j-10,y-f+j*.4);c.quadraticCurveTo(x+j-4,y-8+j*.4,x+j,y+j*.4);c.quadraticCurveTo(x+j+4,y-8+j*.4,x+j+10,y-f+j*.4);c.stroke()}}
  else if(k===3){c.strokeStyle='#5a3a2a';c.lineWidth=2;c.beginPath();c.moveTo(x-13,y+20);c.lineTo(x-7,y+44);c.moveTo(x+13,y+20);c.lineTo(x+7,y+44);c.stroke();c.fillStyle='#ff6fae';dot(c,x,y,27,30);c.fillStyle='#ffd23f';dot(c,x,y,13,30);c.fillStyle='#a86a34';rr(c,x-9,y+42,18,13,4);c.fill()}
  else if(k===4){c.fillStyle='#fff3c4';dot(c,x,y,30);c.fillStyle='#e8d59a';dot(c,x-9,y-6,7,6);dot(c,x+10,y+9,5,4)}
  else{const col=k===5?'#ff9a5c':'#6fd8ff';c.fillStyle=dark(col,.3);dot(c,x,y,23);c.fillStyle=col;dot(c,x-2,y-2,20);c.strokeStyle='#ffe9a8';c.lineWidth=4;c.beginPath();c.ellipse(x,y,37,9,-.3,0,TAU);c.stroke()}
 }
}
// غرفة لعب: خلفية الألعاب الهادية، فيها حبل أنوار وفقاعات خفيفة.
export function wall(c,W,H,t,a,b){
 const g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,a);g.addColorStop(1,b);c.fillStyle=g;rr(c,0,0,W,H,24);c.fill();
 c.fillStyle='#ffffff0d';for(let i=0;i<14;i++)dot(c,(i*97+Math.sin(t*.4+i)*12)%W,(i*151+Math.cos(t*.3+i)*12)%H,12+i%4*9);
 c.strokeStyle='#ffffff40';c.lineWidth=2;c.beginPath();for(let k=0;k<3;k++){c.moveTo(k*W/3,3);c.quadraticCurveTo((k+.5)*W/3,34,(k+1)*W/3,3)}c.stroke();
 for(let i=0;i<12;i++){const u=(i%4+.5)/4,k=Math.floor(i/4),x=(k+u)*W/3,y=3+31*2*u*(1-u)*1.02,on=.55+.45*Math.sin(t*2.4+i*1.7);c.globalAlpha=.35*on;c.fillStyle=HUES[i%7];dot(c,x,y+6,9);c.globalAlpha=1;dot(c,x,y+6,4.2)}
}
// خلفية زحليقة الثلج: جبال وثلج وبطريق يتفرج.
export function snowy(c,W,H,t){
 const g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,'#5aa9f0');g.addColorStop(1,'#d8f2ff');c.fillStyle=g;c.fillRect(0,0,W,H);
 for(const [x,h,z] of [[40,130,110],[190,170,150],[330,120,120]]){const y=H*.42;poly(c,'#8fb9e8',[x-z,y],[x,y-h],[x+z,y]);poly(c,'#ffffff',[x-z*.3,y-h*.7],[x,y-h],[x+z*.3,y-h*.7],[x+z*.1,y-h*.6],[x-z*.08,y-h*.72])}
 c.fillStyle='#f4fbff';dot(c,W*.2,H,W*.6,H*.6);dot(c,W*.85,H,W*.55,H*.56);c.fillStyle='#ffffffd0';for(let i=0;i<26;i++)dot(c,((i*71+Math.sin(t+i)*14)%W+W)%W,(i*59+t*26)%H,1.6+i%3)
}
export function penguin(c,x,y,z,t){c.save();c.translate(x,y+Math.abs(Math.sin(t*3))*-3);c.scale(z,z);c.fillStyle='#2b3560';dot(c,0,-22,17,22);const f=Math.sin(t*6)*.3;for(const i of [-1,1]){c.save();c.translate(i*15,-26);c.rotate(i*(-.5+f));dot(c,0,8,5,12);c.restore()}c.fillStyle='#fff';dot(c,0,-18,12,16);c.fillStyle='#ffb52e';dot(c,-7,0,7,3);dot(c,7,0,7,3);EYES(c,0,-31,4,t);poly(c,'#ffb52e',[-4,-26],[4,-26],[0,-20]);c.restore()}
