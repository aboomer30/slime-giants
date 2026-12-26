// رسم مزرعة السلايم: الزرع بكل مرحلة، الثمار، ومبنى المزرعة اللي يتغير بكل مستوى. رسم بس، بدون قواعد ولا شبكة.
import {B,P,E,line,gem,dome,bricks,slimey,RAIN,L,INK} from './lux.mjs';
import {crown} from './grow.mjs';
const TAU=Math.PI*2,GREEN='#4fbf5a',DEEP='#2f9a4a';
// كل ثمرة برسمة ثابتة بنصف قطر واحد حول الصفر.
const leafy=(c,x,y,a,r,k=GREEN)=>{c.save();c.translate(x,y);c.rotate(a);c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(r*.45,-r*.5,0,-r);c.quadraticCurveTo(-r*.45,-r*.5,0,0);c.fillStyle=k;c.fill();c.strokeStyle=INK;c.lineWidth=.06;c.stroke();c.restore()};
const FRUIT={
 berry(c){c.beginPath();c.moveTo(0,1);c.bezierCurveTo(-1.15,.35,-1.05,-.75,-.4,-.7);c.quadraticCurveTo(0,-.55,.4,-.7);c.bezierCurveTo(1.05,-.75,1.15,.35,0,1);c.fillStyle='#ff3d5e';c.fill();c.strokeStyle=INK;c.lineWidth=.11;c.stroke();E(c,-.42,-.18,.13,.22,'#ffffff80');for(const [x,y] of [[-.1,-.2],[.35,-.25],[-.35,.25],[.12,.2],[.45,.18],[-.08,.58]])E(c,x,y,.05,.085,'#ffe27a');for(const a of [-1.15,-.55,0,.55,1.15])leafy(c,0,-.6,a,.55)},
 corn(c){c.save();c.beginPath();c.ellipse(0,-.05,.5,.95,0,0,TAU);c.fillStyle='#ffd12e';c.fill();c.strokeStyle=INK;c.lineWidth=.11;c.stroke();c.clip();for(let j=0;j<7;j++)for(let i=-1;i<2;i++)E(c,i*.3+(j%2?.13:0),-.85+j*.27,.13,.12,j%3?'#ffe98a':'#ffb21f',.025);c.restore();for(const q of [-1,1]){c.beginPath();c.moveTo(0,1);c.bezierCurveTo(q*1.1,.9,q*.95,-.15,q*.62,-.42);c.quadraticCurveTo(q*.55,.45,0,1);c.fillStyle=q<0?GREEN:DEEP;c.fill();c.strokeStyle=INK;c.lineWidth=.1;c.stroke()}},
 melon(c){c.beginPath();c.arc(0,-.35,1,.08,Math.PI-.08);c.closePath();c.fillStyle='#2f9a4a';c.fill();c.strokeStyle=INK;c.lineWidth=.12;c.stroke();c.beginPath();c.arc(0,-.35,.83,.06,Math.PI-.06);c.closePath();c.fillStyle='#eaffd0';c.fill();c.beginPath();c.arc(0,-.35,.71,.05,Math.PI-.05);c.closePath();c.fillStyle='#ff5064';c.fill();for(const [x,y] of [[-.35,-.12],[0,.02],[.35,-.12],[-.18,.22],[.2,.22]])E(c,x,y,.055,.09,INK)},
 sun(c){for(let i=0;i<12;i++){c.save();c.rotate(i*TAU/12);c.beginPath();c.ellipse(0,-.7,.2,.36,0,0,TAU);c.fillStyle=i%2?'#ffb21f':'#ffd83b';c.fill();c.strokeStyle=INK;c.lineWidth=.07;c.stroke();c.restore()}E(c,0,0,.5,.5,'#8a4b22',.09);for(let i=0;i<10;i++)E(c,Math.cos(i*2.4)*.034*i,Math.sin(i*2.4)*.034*i,.05,.05,'#d98a3f')},
 dew(c){for(let i=0;i<5;i++){c.save();c.rotate(i*TAU/5);c.beginPath();c.moveTo(0,0);c.bezierCurveTo(-.62,-.45,-.32,-1.02,0,-1);c.bezierCurveTo(.32,-1.02,.62,-.45,0,0);c.fillStyle=i%2?'#7fd8ff':'#4fb8ff';c.fill();c.strokeStyle=INK;c.lineWidth=.08;c.stroke();c.restore()}c.beginPath();c.moveTo(0,-.42);c.bezierCurveTo(.16,-.12,.32,.02,.26,.2);c.arc(0,.16,.26,.1,Math.PI-.1);c.bezierCurveTo(-.32,.02,-.16,-.12,0,-.42);c.fillStyle='#e8fbff';c.fill();c.strokeStyle=INK;c.lineWidth=.07;c.stroke();E(c,-.08,.12,.05,.09,'#fff')},
 cotton(c){line(c,INK,.24,[0,1],[0,.1]);line(c,'#fff3e0',.12,[0,1],[0,.1]);const b=[[-.42,.1,.4,'#8fd8ff'],[.42,.08,.4,'#ff9fd8'],[-.3,-.42,.42,'#ff9fd8'],[.3,-.46,.42,'#8fd8ff'],[0,-.1,.48,'#ffc4ea'],[0,-.72,.3,'#ffc4ea']];for(const q of b)E(c,q[0],q[1],q[2]+.06,q[2]+.06,INK);for(const q of b)E(c,q[0],q[1],q[2],q[2],q[3]);E(c,-.2,-.5,.14,.09,'#ffffffa0');E(c,.2,-.05,.12,.07,'#ffffffa0')},
 star(c){c.beginPath();for(let i=0;i<10;i++){const r=i%2?.46:1,a=-Math.PI/2+i*Math.PI/5;c.lineTo(Math.cos(a)*r,Math.sin(a)*r)}c.closePath();c.lineJoin='round';c.strokeStyle=INK;c.lineWidth=.3;c.stroke();c.fillStyle=c.strokeStyle='#ffd83b';c.lineWidth=.13;c.stroke();c.fill();E(c,-.2,-.02,.07,.12,INK);E(c,.2,-.02,.07,.12,INK);c.beginPath();c.arc(0,.12,.16,.2,Math.PI-.2);c.strokeStyle=INK;c.lineWidth=.06;c.stroke();E(c,-.3,-.34,.12,.07,'#ffffffb0')},
 moon(c){for(let i=0;i<7;i++){c.save();c.rotate(i*TAU/7);c.beginPath();c.ellipse(0,-.66,.27,.36,0,0,TAU);c.fillStyle=i%2?'#b7adff':'#8f86ff';c.fill();c.strokeStyle=INK;c.lineWidth=.07;c.stroke();c.restore()}E(c,0,0,.52,.52,'#2a2170',.08);c.save();c.rotate(-.5);c.beginPath();c.arc(.08,0,.4,-Math.PI/2,Math.PI/2,true);c.ellipse(.08,0,.12,.4,0,Math.PI/2,Math.PI*1.5);c.closePath();c.fillStyle='#fff3a8';c.fill();c.restore();E(c,.24,-.2,.05,.05,'#fff');E(c,.2,.2,.035,.035,'#fff')}
};
export function fruitArt(c,id,x,y,r,rot=0){if(!FRUIT[id])return;c.save();c.translate(x,y);c.rotate(rot);c.scale(r,r);c.lineCap=c.lineJoin='round';FRUIT[id](c);c.restore()}
// الزرعة على الأرض: g من ٠ لين ١، وs عرض القطعة. sway ميلان الهوا.
const TREE=['star','cotton'];
export function plantArt(c,id,x,y,s,g,sway=0,t=0){
 c.save();c.translate(x,y);c.scale(s,s);c.lineCap=c.lineJoin='round';const S=(x1,y1,x2,y2,w,k)=>{c.strokeStyle=INK;c.lineWidth=w+.035;c.beginPath();c.moveTo(x1,y1);c.quadraticCurveTo(x1,(y1+y2)/2,x2,y2);c.stroke();c.strokeStyle=k;c.lineWidth=w;c.stroke()},
  leaf=(px,py,a,r,k)=>{c.save();c.translate(px,py);c.scale(r,r);leafy(c,0,0,a,1,k);c.restore()};
 if(g<.12){E(c,0,-.02,.07,.05,'#c98a4a',.02)}
 else if(g<.4){const h=.1+g*.32;S(0,0,sway*.3,-h,.035,GREEN);leaf(sway*.3,-h+.02,-1,.17);leaf(sway*.3,-h+.02,1,.17,DEEP)}
 else{
  const k=Math.min(1,(g-.3)/.7),done=g>=1,H=(id==='melon'?.2:id==='berry'?.3:.56)*(.55+.45*k),R=(done?1:.3+k*.35),X=sway*(.5+H);
  if(id==='melon'){for(const q of [-1,1]){S(0,-.02,q*.26,-.1,.03,GREEN);leaf(q*.2,-.08,q*.7,.2,q<0?GREEN:DEEP);leaf(q*.34,-.06,q*1.3,.16)}const r=.27*R;E(c,0,-r*.86,r*1.12,r,'#3aa94e',.03);c.save();c.beginPath();c.ellipse(0,-r*.86,r*1.1,r*.98,0,0,TAU);c.clip();for(const q of [-.7,-.25,.25,.7]){c.strokeStyle='#1f7a3a';c.lineWidth=r*.2;c.beginPath();c.ellipse(0,-r*.86,Math.abs(q)*r*1.1,r*1.05,0,q<0?Math.PI/2:-Math.PI/2,q<0?Math.PI*1.5:Math.PI/2);c.stroke()}c.restore();E(c,-r*.4,-r*1.25,r*.22,r*.13,'#ffffff90')}
  else if(id==='berry'){for(const [a,r,q] of [[-1.25,.24,GREEN],[1.25,.24,DEEP],[-.7,.3,DEEP],[.7,.3,GREEN],[0,.32,GREEN]])leaf(X*.4,-.06,a,r*(.7+k*.3),q);for(const [fx,fy] of k>.4?[[-.21,-.13],[.2,-.15],[0,-.25]]:[[0,-.2]])if(done)fruitArt(c,'berry',fx+X*.5,fy,.13);else E(c,fx,fy,.045+k*.03,.045+k*.03,k>.6?'#ffb0a0':'#fff',.02)}
  else if(TREE.includes(id)){const w=id==='star'?'#7a5ad0':'#b87a46';S(0,0,X,-H,.075,w);if(id==='star'){for(const [a,b,r] of [[-.2,.0,.17],[.2,.0,.17],[0,-.14,.2]])E(c,X+a*(.6+k*.4),-H+b,r*(.6+k*.4),r*(.6+k*.4),'#3f7fd0',.03);for(const [a,b,r] of [[-.22,-.02,.12],[.21,.0,.12],[0,-.2,.14]])fruitArt(c,'star',X+a,-H+b,r*R,done?Math.sin(t*2+a*9)*.15:0)}
   else{for(const q of [-1,1])S(X*.6,-H*.62,X+q*.2,-H*.92,.045,w);for(const [a,b,r] of [[-.22,-.0,.15],[.22,-.0,.15],[0,-.14,.19]])E(c,X+a,-H+b,r*R+.012,r*R+.012,INK);for(const [a,b,r,z] of [[-.22,0,.15,'#8fd8ff'],[.22,0,.15,'#ff9fd8'],[0,-.14,.19,'#ffc4ea']]){E(c,X+a,-H+b,r*R,r*R,done?z:'#d9f0d0');E(c,X+a-r*.3*R,-H+b-r*.35*R,r*.3*R,r*.2*R,'#ffffffa0')}}}
  else{S(0,0,X,-H,.055,GREEN);leaf(X*.35,-H*.32,-1.05,.24*(.6+k*.4));leaf(X*.45,-H*.45,1.05,.24*(.6+k*.4),DEEP);if(id==='corn')for(const q of [-1,1])leaf(X*.7,-H*.7,q*.55,.26*(.6+k*.4),q<0?DEEP:GREEN);fruitArt(c,id,X,-H-(id==='corn'?.02:.06),(id==='corn'?.24:.25)*R,done?Math.sin(t*1.7)*.06:0)}
 }
 c.restore()
}
// حوض الزرع: مادته تتغير بالمستوى. (x,y) نص الأرض من تحت.
const BED=[0,['#8a5a3a','#6b4028','#a8734a'],['#d99a5f','#7a4a2c','#f0c08a'],['#e07a5a','#6b3c2a','#ffb08f'],['#eef2ff','#5f3a2a','#ffffff'],['#ffd23f','#5a3222','#fff0a0']];
export function bedArt(c,x,y,w,l,wet=true){
 const h=w*.3,[side,soil,top]=BED[l],k=Math.max(1.5,w*.022);c.lineWidth=k;c.strokeStyle=INK;c.lineJoin='round';c.fillStyle='#1f5a3440';c.beginPath();c.ellipse(x,y+h*.42,w*.54,h*.34,0,0,TAU);c.fill();
 if(l===1){c.fillStyle=side;c.beginPath();c.ellipse(x,y+h*.1,w*.5,h*.6,0,0,TAU);c.fill();c.stroke();c.fillStyle=wet?soil:'#b98a5a';c.beginPath();c.ellipse(x,y,w*.42,h*.42,0,0,TAU);c.fill()}
 else{const r=l>3?w*.12:w*.05;c.fillStyle=side;c.beginPath();c.roundRect?.(x-w*.5,y-h*.42,w,h*1.1,r);c.fill();c.stroke();
  if(l===2){c.strokeStyle='#33174e60';c.beginPath();for(const q of [-.25,0,.25]){c.moveTo(x+w*q,y+h*.28);c.lineTo(x+w*q,y+h*.66)}c.stroke()}
  if(l===3){c.fillStyle=top;for(let i=0;i<4;i++){c.beginPath();c.roundRect?.(x-w*.46+i*w*.235,y+h*.34,w*.2,h*.22,w*.02);c.fill()}}
  if(l===4){c.fillStyle='#7ab8ff';for(let i=0;i<5;i++){c.beginPath();c.arc(x-w*.36+i*w*.18,y+h*.47,w*.028,0,TAU);c.fill()}}
  if(l===5)for(let i=0;i<4;i++){c.fillStyle=['#ff5f9e','#5ef0bf','#4aa8ff','#a97bff'][i];c.beginPath();c.arc(x-w*.33+i*w*.22,y+h*.47,w*.036,0,TAU);c.fill();c.lineWidth=k*.7;c.strokeStyle=INK;c.stroke()}
  c.lineWidth=k;c.strokeStyle=INK;c.fillStyle=top;c.beginPath();c.roundRect?.(x-w*.5,y-h*.46,w,h*.78,r);c.fill();c.stroke();c.fillStyle=wet?soil:'#b98a5a';c.beginPath();c.roundRect?.(x-w*.43,y-h*.33,w*.86,h*.52,r*.8);c.fill()}
 c.strokeStyle=wet?'#00000030':'#7a5230';c.lineWidth=k*.8;c.beginPath();for(const q of wet?[-.2,.05,.24]:[-.24,-.05,.16]){c.moveTo(x+w*q,y-h*.1);c.lineTo(x+w*(q+.08),y+(wet?-h*.06:h*.08))}c.stroke()
}
/* المباني، بوحدة عرضها ١ والأرض صفر. */
const door=(c,x,w,h,k)=>{B(c,x-w/2,-h,w,h,.02,k);line(c,INK,.012,[x-w/2,-h],[x+w/2,0]);line(c,INK,.012,[x+w/2,-h],[x-w/2,0])};
const HOUSE=[0,
 c=>{B(c,-.3,-.34,.6,.34,.01,'#b98a5a');for(const q of [-.15,0,.15])line(c,'#33174e50',.01,[q,-.34],[q,0]);P(c,'#8a5a3a',[[-.38,-.32],[-.02,-.56],[.38,-.32]]);line(c,'#d9b48a',.02,[-.2,-.42],[-.05,-.52]);B(c,-.09,-.22,.18,.22,.01,'#6b4028');E(c,.05,-.1,.012,.012,'#ffd23f')},
 c=>{B(c,-.36,-.42,.72,.42,.01,'#e0474f');P(c,'#e0474f',[[-.36,-.42],[-.25,-.62],[0,-.72],[.25,-.62],[.36,-.42]]);c.strokeStyle='#fff';c.lineWidth=.028;c.lineJoin='round';c.beginPath();for(const [x,y] of [[-.4,-.4],[-.27,-.63],[0,-.75],[.27,-.63],[.4,-.4]])c.lineTo(x,y);c.stroke();door(c,0,.26,.28,'#fff3e0');B(c,-.08,-.56,.16,.13,.02,'#ffe27a');for(const q of [-.26,.26])B(c,q-.05,-.3,.1,.1,.015,'#d6f7ff')},
 c=>{const w=.9;c.save();c.scale(w,w);HOUSE[2](c);c.restore()},
 c=>{B(c,-.46,-.34,.92,.34,.02,'#c8f5ff');c.beginPath();c.arc(0,-.34,.46,Math.PI,0);c.closePath();c.fillStyle='#d9fbffd0';c.fill();c.strokeStyle='#fff';c.lineWidth=.05;c.stroke();c.strokeStyle='#5fb8a0';c.lineWidth=.02;for(const q of [-.46,-.23,0,.23,.46]){c.beginPath();c.moveTo(q,0);c.quadraticCurveTo(q,-.6,q*.25,-.8);c.stroke()}line(c,'#5fb8a0',.024,[-.46,-.34],[.46,-.34]);for(const [x,k] of [[-.34,'#ff8cc6'],[-.12,'#ffd23f'],[.13,'#ff8cc6'],[.34,'#a97bff']]){line(c,'#3fae62',.02,[x,0],[x,-.16]);E(c,x,-.2,.05,.05,k,.01)}B(c,-.09,-.24,.18,.24,.09,'#5fb8a0');E(c,0,-.85,.045,.045,'#ffd23f',.012)},
 c=>{for(const q of [-1,1]){B(c,q*.42-.12,-.42,.24,.42,.01,'#ffe98a');dome(c,q*.42,-.42,.13,'#ff5f9e');B(c,q*.42-.04,-.32,.08,.13,.04,'#7a4be0')}B(c,-.34,-.5,.68,.5,.01,'#fff3c0');dome(c,0,-.5,.24,'#ffc93d');B(c,-.34,-.52,.68,.05,.01,'#ffc93d');B(c,-.11,-.3,.22,.3,.11,'#7a4be0');E(c,.06,-.13,.015,.015,'#ffd23f');for(const q of [-.23,.23])B(c,q-.05,-.36,.1,.15,.05,'#8fe3ff');gem(c,0,-.42,.05,'#5ef0bf');crown(c,0,-1,.07)}
];
const fence=(c,x,X,y,h,l)=>{const k=[0,'#a8734a','#ffffff','#e8b38a','#dfe8ff','#ffc93d'][l],n=Math.max(2,Math.round((X-x)/(h*.8))),d=(X-x)/n;c.lineWidth=Math.max(1.2,h*.07);c.strokeStyle=INK;c.fillStyle=k;for(const q of [.35,.68]){c.beginPath();c.rect(x,y-h*q-h*.06,X-x,h*.13);c.fill();c.stroke()}for(let i=0;i<=n;i++){const a=x+i*d,w=h*.2;c.beginPath();if(l===1)c.rect(a-w*.4,y-h*(.86+.12*(i%2)),w*.8,h*.9);else if(l<4){c.moveTo(a-w/2,y);c.lineTo(a-w/2,y-h*.8);c.lineTo(a,y-h);c.lineTo(a+w/2,y-h*.8);c.lineTo(a+w/2,y)}else{c.rect(a-w/2,y-h*.86,w,h*.86);c.moveTo(a+w*.55,y-h);c.arc(a,y-h,w*.55,0,TAU)}c.closePath();c.fill();c.stroke()}};
const cloudy=(c,x,y,r)=>{c.fillStyle='#ffffffe0';for(const [a,b,k] of [[-.9,.1,.6],[0,-.2,.85],[.9,.1,.62],[.3,.2,.7],[-.4,.2,.7]]){c.beginPath();c.arc(x+a*r,y+b*r,k*r,0,TAU);c.fill()}};
const at=(c,x,y,s,f)=>{c.save();c.translate(x,y);c.scale(s,s);c.lineJoin=c.lineCap='round';f(c);c.restore()};
// الخلفية الثابتة: سما، تلال، المبنى واللي حوله. H خط الأرض.
export function farmBack(c,w,h,H,l){
 const g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,['','#8fd6ff','#7fd0ff','#6cc8ff','#5cc0ff','#7ab8ff'][l]);g.addColorStop(1,['','#e6f7e0','#e0f8ff','#e8fbff','#eafcff','#ffe8f4'][l]);c.fillStyle=g;c.fillRect(0,0,w,H+2);
 const wide=w>h*1.1,Z=Math.min(w*(wide?.24:.42),H*(l>4?.66:.8)),X=w*(wide?.5:.46);
 if(l===5){c.lineCap='butt';RAIN.forEach((k,i)=>{c.strokeStyle=k+'b0';c.lineWidth=Z*.055;c.beginPath();c.arc(X,H,Z*(1.32-i*.055),Math.PI,TAU);c.stroke()})}
 c.fillStyle='#fff6c0';c.beginPath();c.arc(w*.88,H*.24,Math.min(w,H)*.1,0,TAU);c.fill();cloudy(c,w*.16,H*.24,H*.09);cloudy(c,w*.68,H*.16,H*.07);
 c.fillStyle=['','#a8cf7a','#8fd67f','#7fd68a','#74dc8f','#7fe5a0'][l];c.beginPath();c.moveTo(0,H);c.quadraticCurveTo(w*.22,H*.5,w*.5,H*.86);c.quadraticCurveTo(w*.8,H*.46,w,H*.8);c.lineTo(w,H);c.fill();
 const G=c.createLinearGradient(0,H-4,0,h);G.addColorStop(0,['','#a9c96a','#7fce6a','#6fce6e','#63cf74','#5fd68a'][l]);G.addColorStop(1,['','#7f9f45','#4fa850','#3f9f55','#349a58','#2f9f68'][l]);c.fillStyle=G;c.fillRect(0,H-2,w,h-H+2);
 // شجر ورا.
 const tree=(x,s,k)=>at(c,x,H+2,s,c=>{B(c,-.05,-.4,.1,.4,.01,'#a8734a');for(const [a,b,r] of [[-.18,-.5,.2],[.18,-.5,.2],[0,-.7,.24]])E(c,a,b,r,r,k,L);if(l>1)for(const [a,b] of [[-.2,-.48],[.14,-.6],[.0,-.78]])E(c,a,b,.035,.035,l>3?'#ffd23f':'#ff5f6e',.008)});
 tree(w*.06,Z*.72,'#5fb55a');if(l>1)tree(w*(wide?.27:.94),Z*.6,'#4fae62');if(wide)tree(w*.93,Z*.66,'#5fb55a');
 fence(c,-4,w+4,H+Z*.02,Z*.17,l);
 at(c,X,H+Z*.03,Z*(l===3?.95:1),c=>{(HOUSE[l]||HOUSE[1])(c)});
 if(l>=3&&l<5)at(c,X-Z*(l===4?.76:.66),H+Z*.03,Z*.95,mill);
 if(l===4)at(c,X+Z*(wide?.95:.8),H+Z*.03,Z*.55,HOUSE[2]);
 // بركة وبط من المستوى ٣.
 if(l>=3){const x=w*(wide?.76:.84),y=H+Z*.13,r=Z*.2;c.fillStyle='#4fb8ff';c.strokeStyle='#ffffffb0';c.lineWidth=2.5;c.beginPath();c.ellipse(x,y,r*1.2,r*.36,0,0,TAU);c.fill();c.stroke();for(const [a,b,q] of [[-.4,0,1],[.45,.05,-1]])at(c,x+a*r,y+b*r,r*.34,c=>{E(c,0,-.25,.5,.32,'#ffe14d',.07);E(c,q*.38,-.62,.26,.26,'#ffe14d',.07);P(c,'#ff9a1f',[[q*.6,-.66],[q*.92,-.56],[q*.6,-.48]],.05);E(c,q*.44,-.68,.05,.06,INK)})}
 // زهور وعشب على الأرض.
 const n=l*7;for(let i=0;i<n;i++){const x=((i*137+31)%1000)/1000*w,y=H+Z*.22+((i*271+90)%1000)/1000*(h-H-Z*.22),r=Math.max(2.5,w*.0075);c.strokeStyle='#2f8a4680';c.lineWidth=1.6;c.beginPath();c.moveTo(x,y+r*2);c.lineTo(x,y);c.stroke();if(l>1&&i%2===0){for(let k=0;k<5;k++){c.fillStyle=['#ff8cc6','#fff','#ffd23f','#b79bff'][i%4];c.beginPath();c.arc(x+Math.cos(k*1.26)*r,y+Math.sin(k*1.26)*r,r*.7,0,TAU);c.fill()}c.fillStyle='#ffb21f';c.beginPath();c.arc(x,y,r*.6,0,TAU);c.fill()}}
 return{X,Z,wide}
}
// الطاحونة بدون مراوح، والمراوح تنرسم متحركة فوقها.
const mill=c=>{P(c,'#fff3e0',[[-.15,0],[-.1,-.62],[.1,-.62],[.15,0]]);bricks(c,-.1,-.58,.2,.5,6,'#e8cba8');P(c,'#e0474f',[[-.14,-.6],[0,-.8],[.14,-.6]]);B(c,-.045,-.16,.09,.16,.04,'#7a4a2c');E(c,0,-.38,.035,.04,'#8fe3ff',.01)};
export function farmFx(c,w,h,H,l,G,t){
 const {X,Z,wide}=G;
 if(l>=3&&l<5)at(c,X-Z*(l===4?.76:.66),H+Z*.03-Z*.6,Z*.95,c=>{c.rotate(t*.7);for(let i=0;i<4;i++){c.rotate(TAU/4);line(c,INK,.028,[0,0],[0,-.36]);P(c,i%2?'#ffffff':'#ffd9e6',[[0,-.08],[.1,-.1],[.1,-.36],[0,-.36]],.01)}E(c,0,0,.035,.035,'#ffd23f',.01)});
 // الفزاعة سلايم من المستوى ٢.
 if(l>=2){const x=w*(wide?.36:l>2&&l<5?.68:.2),y=H+Z*.18,j=Math.sin(t*2)*.04;at(c,x,y,Z*.34,c=>{line(c,INK,.09,[0,0],[0,-.7]);line(c,'#a8734a',.05,[0,0],[0,-.7]);line(c,INK,.09,[-.42,-.46+j],[.42,-.46-j]);line(c,'#a8734a',.05,[-.42,-.46+j],[.42,-.46-j]);c.rotate(j);slimey(c,0,-.62,.27,'#5ef0bf');P(c,'#ffb21f',[[-.36,-.86],[.36,-.86],[.2,-.95],[.13,-1.18],[-.13,-1.18],[-.2,-.95]],.025);line(c,'#e0474f',.05,[-.17,-.95],[.17,-.95])})}
 // فراشات.
 for(let i=0;i<Math.min(3,l);i++){const x=w*(.2+.3*i)+Math.sin(t*.7+i*2)*w*.12,y=H+(h-H)*(.18+.2*i)+Math.sin(t*1.3+i)*14,r=Math.max(5,w*.012),f=Math.abs(Math.sin(t*9+i));c.fillStyle=['#ff8cc6','#ffd23f','#8fe3ff'][i];for(const q of [-1,1]){c.beginPath();c.ellipse(x+q*r*.7*f,y,r*.75*f+.6,r,q*.4,0,TAU);c.fill()}c.fillStyle=INK;c.fillRect(x-.8,y-r*.8,1.6,r*1.6)}
}
// كم عمود يخلي القطع أكبر شي بالمساحة، والصف الأخير بالنص.
export function layBeds(n,x,y,w,h){let best=null;for(let k=2;k<=6;k++){const r=Math.ceil(n/k),s=Math.min(w/k,h/r/.98);if(!best||s>best.s+.5)best={k,r,s}}const {k,r,s}=best,dy=h/r;return{s:s*.86,at:Array.from({length:n},(_,i)=>{const row=Math.floor(i/k),m=Math.min(k,n-row*k);return{x:x+w/2+(i%k-(m-1)/2)*Math.min(w/k,s*1.35),y:y+dy*row+Math.min(dy,s*1.15)*.78+Math.max(0,dy-s*1.15)/2}})}}
export const CAN='<svg class="ic" viewBox="0 0 44 38" aria-hidden="true"><path d="M31 15q8-1 9 6t-8 8" fill="none" stroke="#33174e" stroke-width="6"/><path d="M31 15q8-1 9 6t-8 8" fill="none" stroke="#8fe3ff" stroke-width="2.500"/><path d="M14 24 5 10" stroke="#33174e" stroke-width="7" stroke-linecap="round"/><path d="M14 24 5 10" stroke="#4aa8ff" stroke-width="3.500" stroke-linecap="round"/><path d="M12 14H33V34H12Z" fill="#4aa8ff" stroke="#33174e" stroke-width="2.500" stroke-linejoin="round"/><path d="M2 12 9 5" stroke="#33174e" stroke-width="5" stroke-linecap="round"/><path d="M17 18V30" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".7"/></svg>';
export const SPROUT='<svg class="ic" viewBox="0 0 44 38" aria-hidden="true"><path d="M22 33V17" stroke="#33174e" stroke-width="6.500" stroke-linecap="round"/><path d="M22 20C8 21 5 12 5 5 17 4 23 10 22 20ZM22 17C22 8 29 3 39 4 40 14 33 19 22 17Z" fill="#5fd07a" stroke="#33174e" stroke-width="2.500" stroke-linejoin="round"/><path d="M22 33V17" stroke="#4fbf5a" stroke-width="3" stroke-linecap="round"/><path d="M8 34Q22 25 36 34Z" fill="#a8663a" stroke="#33174e" stroke-width="2.500" stroke-linejoin="round"/></svg>';
export const POT='<svg class="ic" viewBox="0 0 44 38" aria-hidden="true"><path d="M5 13H39Q40 34 22 35 4 34 5 13Z" fill="#6b4bb0" stroke="#33174e" stroke-width="2.500" stroke-linejoin="round"/><ellipse cx="22" cy="13" rx="18" ry="6" fill="#5ef0bf" stroke="#33174e" stroke-width="2.500"/><circle cx="15" cy="12" r="2.500" fill="#fff"/><circle cx="25" cy="14" r="2" fill="#fff"/><circle cx="29" cy="5" r="3" fill="#5ef0bf" stroke="#33174e" stroke-width="2"/></svg>';
