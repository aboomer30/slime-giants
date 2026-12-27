// رسم أكل مطعم السلايم وشكل المطعم بكل مستوى. بدون شبكة وبدون حفظ.
import {rr,dot,star,face,dark} from './art.mjs';
const TAU=Math.PI*2,INK='#2a1440';
const line=(c,col,w,...p)=>{c.strokeStyle=col;c.lineWidth=w;c.lineCap=c.lineJoin='round';c.beginPath();p.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.stroke()};
const poly=(c,col,...p)=>{c.fillStyle=col;c.beginPath();p.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fill()};
const box=(c,col,x,y,w,h,r=0)=>{c.fillStyle=col;if(r){rr(c,x,y,w,h,r);c.fill()}else c.fillRect(x,y,w,h)};
const fade=(c,y0,y1,...cols)=>{const g=c.createLinearGradient(0,y0,0,y1);cols.forEach((k,i)=>g.addColorStop(i/(cols.length-1),k));return g};

/* ---------- البرقر: طبقات من الجنب. عرض كل طبقة ١٠٠، وقاعها عند ٠ ---------- */
export const LAY={bun:20,beef:17,chick:18,cheese:8,lettuce:12,tomato:11,egg:12,sauce:7,top:40};
const wavy=(c,col,y,h,n,amp,w=54)=>{c.fillStyle=col;c.beginPath();c.moveTo(-w,y-h);c.lineTo(w,y-h);for(let i=0;i<=n;i++){const x=w-2*w*i/n;c.quadraticCurveTo(x+w/n,y+(i%2?amp:-amp*.3),x,y-h*.25)}c.closePath();c.fill()};
const LAYER={
 bun(c){box(c,'#a85f1e',-50,-19,100,20,10);box(c,fade(c,-20,0,'#f2b45c','#d98a35'),-50,-20,100,18,10);box(c,'#ffe6b8',-47,-20,94,5,3)},
 beef(c){box(c,'#3a1c12',-51,-16,102,17,8);box(c,fade(c,-17,0,'#8a4a2b','#5c2c18'),-51,-17,102,15,8);c.fillStyle='#a9623b';for(let i=0;i<9;i++)dot(c,-43+i*11,-12+i%3*3.5,2.6,1.6);c.fillStyle='#ffffff30';rr(c,-44,-15.5,60,3,2);c.fill()},
 chick(c){c.fillStyle='#9c5a12';for(let i=0;i<9;i++)dot(c,-44+i*11,-8,8.5,9);c.fillStyle='#efa02f';for(let i=0;i<9;i++)dot(c,-44+i*11,-9.5,8.2,8);box(c,'#efa02f',-46,-17,92,13,6);c.fillStyle='#ffd27a';for(let i=0;i<12;i++)dot(c,-42+i*7.8,-13+i*5%8,1.9,1.4)},
 cheese(c){poly(c,'#d99a00',[-52,-7],[52,-7],[40,3],[30,-2],[8,9],[-8,-1],[-30,6],[-40,-1]);poly(c,'#ffd02e',[-52,-8],[52,-8],[40,1],[30,-3],[8,7],[-8,-2],[-30,4],[-40,-2]);box(c,'#ffe886',-50,-8,100,2.4)},
 lettuce(c){wavy(c,'#2f8f3e',1,11,10,9,56);wavy(c,'#6fd44f',-1,10,10,8,55);line(c,'#c8f59a',1.6,[-48,-9],[48,-9])},
 tomato(c){for(const x of[-25,25]){box(c,'#a81f1f',x-25,-10,50,11,5);box(c,'#ff5442',x-25,-11,50,9.6,5);box(c,'#ff9a83',x-20,-9.4,40,2.6,1.3)}},
 egg(c){c.fillStyle='#cfc8dd';dot(c,-4,-3,54,6);c.fillStyle='#fff';dot(c,-4,-5,54,6);dot(c,-34,-3,16,6);dot(c,34,-4,18,6);c.fillStyle='#e59a00';dot(c,4,-8,17,7);c.fillStyle='#ffc21a';dot(c,4,-9.5,16.5,7);c.fillStyle='#fff3b8';dot(c,-2,-12.5,5,2)},
 sauce(c){c.fillStyle='#c01f1f';rr(c,-46,-6,92,7,3.5);c.fill();for(const [x,h]of[[-36,9],[-12,5],[14,12],[36,6]]){rr(c,x-5,-6,10,h+5,5);c.fill()}c.fillStyle='#ff4a3a';rr(c,-46,-7,92,5.5,2.7);c.fill();c.fillStyle='#ffb3a8';rr(c,-38,-6.4,40,1.8,1);c.fill()},
 top(c){c.fillStyle='#a85f1e';c.beginPath();c.moveTo(-51,-2);c.bezierCurveTo(-54,-46,54,-46,51,-2);c.quadraticCurveTo(0,6,-51,-2);c.fill();c.fillStyle=fade(c,-38,0,'#ffc873','#e29136');c.beginPath();c.moveTo(-50,-4);c.bezierCurveTo(-52,-46,52,-46,50,-4);c.quadraticCurveTo(0,3,-50,-4);c.fill();c.fillStyle='#fff3cf';for(const [x,y,a]of[[-24,-22,.5],[-6,-30,0],[14,-25,-.4],[30,-16,-.7],[-34,-12,.7],[3,-18,.2]]){c.save();c.translate(x,y);c.rotate(a);dot(c,0,0,3.6,2.1);c.restore()}c.fillStyle='#ffffff55';c.save();c.translate(-20,-31);c.rotate(-.35);dot(c,0,0,13,3.4);c.restore()}
};
export function layer(c,k,x,y,w){c.save();c.translate(x,y);c.scale(w/100,w/100);LAYER[k](c);c.restore()}

/* ---------- البيتزا: من فوق ---------- */
const BIT={
 salami(c){c.fillStyle='#8f1f1f';dot(c,0,1,11,11);c.fillStyle='#e2473a';dot(c,0,0,10.4,10.4);c.fillStyle='#ffb0a0';for(const [x,y]of[[-4,-3],[4,-4],[0,3],[-5,4],[6,3]])dot(c,x,y,1.6)},
 olive(c){c.fillStyle='#19122b';dot(c,0,0,8.4,8.4);c.fillStyle='#57487a';dot(c,-1,-1.4,6.6,6);c.fillStyle='#ffe07a';dot(c,0,0,3.3,3.3)},
 mush(c){c.fillStyle='#8d755a';c.beginPath();c.arc(0,-1,10.6,Math.PI,0);c.lineTo(4.6,2);c.lineTo(5.4,10);c.lineTo(-5.4,10);c.lineTo(-4.6,2);c.closePath();c.fill();c.fillStyle='#fbeeda';c.beginPath();c.arc(0,-1.4,9,Math.PI,0);c.lineTo(3.4,1);c.lineTo(4,8.6);c.lineTo(-4,8.6);c.lineTo(-3.4,1);c.closePath();c.fill();c.fillStyle='#c7ab86';dot(c,0,-4,5.4,1.6)},
 pepper(c){c.strokeStyle='#1f7a34';c.lineWidth=5.4;c.beginPath();for(let i=0;i<=24;i++){const a=i/24*TAU,r=8.4+1.7*Math.cos(a*4);c.lineTo(Math.cos(a)*r,Math.sin(a)*r)}c.closePath();c.stroke();c.strokeStyle='#5fd45a';c.lineWidth=3;c.stroke()},
 corn(c){for(const [x,y]of[[-5,-3],[4,-5],[0,3],[7,3],[-7,5]]){c.fillStyle='#c98a00';dot(c,x,y+.8,4,3.8);c.fillStyle='#ffd93b';dot(c,x,y,3.7,3.4);c.fillStyle='#fff5b8';dot(c,x-1,y-1.2,1.3,.9)}}
};
const bit=(c,k,x,y,z,a=0)=>{c.save();c.translate(x,y);c.scale(z,z);c.rotate(a);BIT[k](c);c.restore()};
// مكان كل قطعة ثابت، فالصورة واللي بالصحن نفس الشي.
export const spotAt=i=>{const a=i*2.39996+.6,r=.2+.44*Math.sqrt(((i*5)%8+.5)/8);return[Math.cos(a)*r,Math.sin(a)*r]};
export function pizza(c,x,y,r,got,brown=0){
 c.save();c.translate(x,y);c.fillStyle='#8f5a20';dot(c,0,r*.05,r);c.fillStyle=brown>.85?'#c98436':brown?'#e6a752':'#f6d9a2';dot(c,0,0,r);c.fillStyle='#ffffff40';dot(c,-r*.2,-r*.72,r*.5,r*.12);
 c.fillStyle=brown?'#f2c987':'#fbe8c4';dot(c,0,0,r*.84);
 if(got.includes('red')){c.fillStyle='#c4261d';dot(c,0,0,r*.81);c.fillStyle='#ee4a34';dot(c,0,-r*.02,r*.78)}
 if(got.includes('melt')){c.fillStyle=brown>.85?'#f0b43a':'#ffdd66';c.beginPath();for(let i=0;i<=40;i++){const a=i/40*TAU,q=r*(.7+.05*Math.sin(a*7)+.03*Math.sin(a*11+1));c.lineTo(Math.cos(a)*q,Math.sin(a)*q)}c.closePath();c.fill();c.fillStyle='#fff3b3';for(let i=0;i<7;i++)dot(c,Math.cos(i*2.1)*r*.45,Math.sin(i*2.1)*r*.45,r*.09,r*.045);if(brown){c.fillStyle='#c9782a80';for(let i=0;i<8;i++)dot(c,Math.cos(i*1.7+.5)*r*.52,Math.sin(i*1.7+.5)*r*.52,r*.05*(.6+brown))}}
 got.filter(k=>BIT[k]).forEach((k,i)=>{const [a,b]=spotAt(i);bit(c,k,a*r,b*r,r/46,i)});c.restore()
}

/* ---------- الآيس كريم ---------- */
export const TASTE={berry:['#ff8fbd','#ff5c9a'],van:['#fff1c4','#ffdc86'],choc:['#9a5c3b','#6b3a22'],pist:['#b7e88a','#7fc24e']};
const scoop=(c,k,x,y,r)=>{const [a,b]=TASTE[k];c.fillStyle=b;dot(c,x,y+r*.08,r*1.02,r);for(let i=0;i<6;i++)dot(c,x-r*.85+i*r*.34,y+r*(.62+(i%2)*.14),r*.24,r*.26);c.fillStyle=a;dot(c,x,y,r,r*.95);for(let i=0;i<6;i++)dot(c,x-r*.8+i*r*.32,y+r*(.54+(i%2)*.12),r*.21,r*.22);c.fillStyle='#ffffff80';c.save();c.translate(x-r*.38,y-r*.5);c.rotate(-.5);dot(c,0,0,r*.3,r*.13);c.restore();c.fillStyle=b;for(const [p,q]of[[.3,-.2],[.05,.2],[.55,.15],[-.45,.1]])dot(c,x+r*p,y+r*q,r*.06)};
const cone=(c,x,y,w)=>{const h=w*1.35;poly(c,'#a8651f',[x-w/2-2,y-h],[x+w/2+2,y-h],[x+2,y+2],[x-2,y+2]);poly(c,'#eeb35a',[x-w/2,y-h],[x+w/2,y-h],[x,y]);c.save();c.beginPath();c.moveTo(x-w/2,y-h);c.lineTo(x+w/2,y-h);c.lineTo(x,y);c.clip();for(let i=-4;i<6;i++){line(c,'#c98232',w*.035,[x-w+i*w*.22,y-h],[x+i*w*.22,y]);line(c,'#c98232',w*.035,[x+w-i*w*.22,y-h],[x-i*w*.22,y])}c.restore();box(c,'#d99844',x-w/2-3,y-h-3,w+6,w*.16,3)};
const cup=(c,x,y,w)=>{const h=w*.72;poly(c,'#1f86c9',[x-w*.62,y-h],[x+w*.62,y-h],[x+w*.42,y+2],[x-w*.42,y+2]);poly(c,'#5cc4ff',[x-w*.6,y-h],[x+w*.6,y-h],[x+w*.4,y],[x-w*.4,y]);for(const i of[-1,0,1])poly(c,'#ffffffb0',[x+i*w*.36-w*.07,y-h],[x+i*w*.36+w*.07,y-h],[x+i*w*.25+w*.05,y],[x+i*w*.25-w*.05,y]);box(c,'#fff',x-w*.65,y-h-3,w*1.3,w*.12,3)};
const cherry=(c,x,y,r)=>{line(c,'#4c8f2f',r*.2,[x,y-r*.6],[x+r*.5,y-r*1.9],[x+r*1.1,y-r*2.2]);c.fillStyle='#8f0f2b';dot(c,x,y+r*.08,r);c.fillStyle='#ff2f56';dot(c,x,y,r*.94);c.fillStyle='#ffd0da';dot(c,x-r*.35,y-r*.35,r*.24,r*.17)};
const sprinkles=(c,x,y,r)=>{for(let i=0;i<13;i++){const a=Math.PI+i/12*Math.PI,q=r*(.35+(i*7%5)*.13);c.save();c.translate(x+Math.cos(a)*q,y+Math.sin(a)*q*.92);c.rotate(i*1.3);box(c,['#ff4f8a','#5ef0bf','#ffd23f','#6fb8ff','#ff8a3d'][i%5],-r*.13,-r*.045,r*.26,r*.09,r*.04);c.restore()}};

/* ---------- العصير ---------- */
export const JUICE={orange:'#ff9a1f',straw:'#ff4d6d',kiwi:'#8fce3a',melon:'#ff6b81',mango:'#ffc02e',blue:'#6f6bff'};
export const fruit=(c,k,x,y,r)=>{c.save();c.translate(x,y);c.scale(r/20,r/20);
 if(k==='orange'){c.fillStyle='#d96a00';dot(c,0,1,20);c.fillStyle='#ffa62e';dot(c,0,0,19);c.fillStyle='#fff0cf';dot(c,0,0,15.5);c.fillStyle='#ff9a1f';for(let i=0;i<8;i++){c.save();c.rotate(i*TAU/8);c.beginPath();c.moveTo(0,-2);c.lineTo(4.6,-12.6);c.quadraticCurveTo(0,-15.6,-4.6,-12.6);c.closePath();c.fill();c.restore()}}
 else if(k==='straw'){c.fillStyle='#b3122f';c.beginPath();c.moveTo(0,20);c.bezierCurveTo(-26,2,-18,-15,0,-11);c.bezierCurveTo(18,-15,26,2,0,20);c.fill();c.fillStyle='#ff4560';c.beginPath();c.moveTo(0,17.5);c.bezierCurveTo(-23,1,-16,-14,0,-10);c.bezierCurveTo(16,-14,23,1,0,17.5);c.fill();c.fillStyle='#ffe48a';for(const [a,b]of[[-8,-3],[0,-1],[8,-3],[-5,5],[5,5],[0,11]])dot(c,a,b,1.3,1.9);for(let i=0;i<5;i++){c.save();c.translate(0,-11);c.rotate(-1.2+i*.6);poly(c,'#4fb53a',[-3.4,0],[0,-10],[3.4,0]);c.restore()}}
 else if(k==='kiwi'){c.fillStyle='#6d4a22';dot(c,0,0,20,18.5);c.fillStyle='#8fd13c';dot(c,0,0,17.4,16);c.fillStyle='#eef9c9';dot(c,0,0,6.4,5.6);c.fillStyle='#22301a';for(let i=0;i<11;i++){const a=i/11*TAU;dot(c,Math.cos(a)*10,Math.sin(a)*9,1.3,2)}}
 else if(k==='melon'){c.fillStyle='#1f7a34';c.beginPath();c.arc(0,-8,24,.12,Math.PI-.12);c.closePath();c.fill();c.fillStyle='#e9ffd9';c.beginPath();c.arc(0,-8,20.4,.12,Math.PI-.12);c.closePath();c.fill();c.fillStyle='#ff5a6e';c.beginPath();c.arc(0,-8,17.6,.12,Math.PI-.12);c.closePath();c.fill();c.fillStyle='#2a1420';for(const [a,b]of[[-8,-2],[0,-3],[8,-2],[-4,4],[4,4]])dot(c,a,b,1.4,2.2)}
 else if(k==='mango'){c.save();c.rotate(-.5);c.fillStyle='#d97a00';dot(c,0,1,20,14.5);c.fillStyle='#ffb52e';dot(c,0,0,19,13.6);c.fillStyle='#ff6f4a90';dot(c,8,-3,9,8);c.fillStyle='#fff0b8';dot(c,-7,-5,6,3);c.restore();poly(c,'#4fb53a',[8,-13],[20,-20],[16,-8])}
 else for(const [a,b]of[[-8,-5],[8,-6],[0,7]]){c.fillStyle='#2f2b9c';dot(c,a,b+1,10.4);c.fillStyle='#6f6bff';dot(c,a,b,9.8);c.fillStyle='#2f2b9c';star(c,a,b-2,4.4,'#2f2b9c');c.fillStyle='#d6d4ff';dot(c,a-4,b-4,2,1.4)}
 c.restore()};
export function glass(c,x,y,h,steps,fill=0,mark=0){
 const w=h*.62,at=v=>w*(.38+.12*v),top=y-h,shape=(v0,v1)=>{c.beginPath();c.moveTo(x-at(v0),y-h*v0);c.lineTo(x-at(v1),y-h*v1);c.lineTo(x+at(v1),y-h*v1);c.lineTo(x+at(v0),y-h*v0);c.closePath()};
 line(c,'#ff5d9a',h*.055,[x+w*.12,y-h*.2],[x+w*.3,top-h*.2],[x+w*.52,top-h*.24]);
 c.fillStyle='#ffffff38';shape(0,1);c.fill();
 if(fill>0&&steps.length){const g=c.createLinearGradient(0,y,0,y-h*Math.max(.3,fill));g.addColorStop(0,JUICE[steps[0]]);g.addColorStop(1,JUICE[steps[1]||steps[0]]);c.fillStyle=g;shape(.03,fill);c.fill();c.fillStyle='#ffffff70';dot(c,x,y-h*fill,at(fill),h*.03);c.fillStyle='#ffffff60';for(let i=0;i<4;i++)dot(c,x-w*.2+i*w*.13,y-h*fill*(.3+.15*i),h*.018)}
 c.strokeStyle='#ffffffd0';c.lineWidth=h*.035;c.lineJoin='round';shape(0,1);c.stroke();c.fillStyle='#ffffff50';c.save();c.translate(x-w*.3,y-h*.55);c.rotate(-.08);rr(c,0,-h*.3,h*.05,h*.55,h*.025);c.fill();c.restore();
 if(mark){line(c,'#2a1440',h*.05,[x-at(mark)-h*.09,y-h*mark],[x+at(mark)+h*.09,y-h*mark]);line(c,'#5ef0a0',h*.028,[x-at(mark)-h*.09,y-h*mark],[x+at(mark)+h*.09,y-h*mark]);poly(c,'#5ef0a0',[x-at(mark)-h*.1,y-h*mark],[x-at(mark)-h*.24,y-h*mark-h*.07],[x-at(mark)-h*.24,y-h*mark+h*.07])}
}

/* ---------- الأكل كله: x الوسط، y القاع، z الطول ---------- */
// got: اللي انحط. full: صورة الطلب كاملة.
export function dish(c,rec,got,x,y,z,o={}){
 if(rec.food==='burger'){
  const all=['bun',...rec.steps],tall=all.reduce((n,k)=>n+LAY[k],0)+(o.gap||0)*(all.length-1),k=Math.min(z*.95/100,z/Math.max(o.fit||0,tall));let h=y;
  c.fillStyle='#0003';dot(c,x,y,56*k,6*k);['bun',...got].forEach((q,i,l)=>{const up=o.drop&&i===l.length-1?o.drop*40*k:0;c.save();c.translate(x,h-up);c.scale(k,k*(o.drop&&i===l.length-1?1:1));LAYER[q](c);c.restore();h-=(LAY[q]+(o.gap||0))*k});return{top:h,k}
 }
 if(rec.food==='pizza'){const r=z*.5;pizza(c,x,y-r,r,got,o.brown??0);return{top:y-z}}
 if(rec.food==='ice'){
  const n=rec.steps.length-2,cn=rec.steps[0]==='cone',hold=got[0]||'',u=z/((cn?1.35:.72)*34+n*27+34),w=34*u,r=19*u,base=y-(cn?w*1.35:w*.72);
  if(!hold){return{top:y-z*.3}}
  const s=got.slice(1).filter(k=>TASTE[k]),t=got.at(-1);if(hold==='cone')cone(c,x,y,w);s.forEach((k,i)=>scoop(c,k,x,base-r*.55-i*r*1.35,r*(1-i*.03)));if(hold==='cup')cup(c,x,y,w);
  const ty=base-r*.55-(s.length-1)*r*1.35;if(t==='cherry')cherry(c,x,ty-r*1.1,r*.42);if(t==='sprink')sprinkles(c,x,ty,r);return{top:ty-r,cx:x}
 }
 const f=got.length;glass(c,x,y,z*.78,f?got:[],o.fill??0,o.mark?rec.line:0);
 if(o.fruit)got.forEach((k,i)=>fruit(c,k,x+(i-(f-1)/2)*z*.3,y-z*.93,z*.15));return{top:y-z}
}
// صورة الطلب الكاملة: نفس اللي لازم يطلع من الطباخ.
export const target=(c,rec,x,y,z,o={})=>dish(c,rec,rec.steps,x,y,z,{brown:.6,fill:rec.line||.7,fruit:true,...o});

/* ---------- صورة كل زر ---------- */
export function icon(c,k,x,y,r,t=0){
 if(k==='tomato'){c.fillStyle='#a81f1f';dot(c,x,y+r*.06,r*.8);c.fillStyle='#ff5442';dot(c,x,y,r*.78);c.fillStyle='#ff9a83';dot(c,x,y,r*.6);for(let i=0;i<5;i++){const a=i*TAU/5-.3;c.save();c.translate(x+Math.cos(a)*r*.36,y+Math.sin(a)*r*.36);c.rotate(a);c.fillStyle='#e8392b';dot(c,0,0,r*.17,r*.13);c.fillStyle='#ffe48a';dot(c,0,0,r*.07,r*.045);c.restore()}}
 else if(k==='sauce')icon(c,'red',x,y,r,t);
 else if(LAYER[k]){const w=r*2,thin=k==='top'?1:k==='beef'||k==='chick'?1.5:2;c.save();c.translate(x,y+LAY[k]*w/200*thin+(k==='cheese'?-r*.12:0));c.scale(w/104,w/104*thin);LAYER[k](c);c.restore()}
 else if(BIT[k])bit(c,k,x,y,r/13);
 else if(k==='red'){c.fillStyle='#8f1410';rr(c,x-r*.5,y-r*.35,r,r*1.2,r*.22);c.fill();c.fillStyle='#ee4a34';rr(c,x-r*.5,y-r*.4,r,r*1.15,r*.22);c.fill();poly(c,'#ee4a34',[x-r*.28,y-r*.36],[x+r*.28,y-r*.36],[x+r*.1,y-r*.95],[x-r*.1,y-r*.95]);c.fillStyle='#fff';dot(c,x,y+r*.18,r*.33);c.fillStyle='#ff4a3a';dot(c,x,y+r*.2,r*.21);poly(c,'#4fb53a',[x-r*.16,y+r*.02],[x,y-r*.1],[x+r*.16,y+r*.02])}
 else if(k==='melt'){poly(c,'#c98a00',[x-r*.9,y+r*.62],[x+r*.9,y+r*.62],[x+r*.9,y-r*.05],[x-r*.55,y-r*.05]);poly(c,'#ffd02e',[x-r*.9,y+r*.55],[x+r*.9,y+r*.55],[x+r*.9,y-r*.1],[x-r*.9,y+r*.1]);poly(c,'#ffe886',[x-r*.9,y+r*.1],[x+r*.9,y-r*.1],[x+r*.35,y-r*.65]);c.fillStyle='#d99a00';dot(c,x-r*.4,y+r*.3,r*.13);dot(c,x+r*.15,y+r*.2,r*.17);dot(c,x+r*.6,y+r*.36,r*.1)}
 else if(TASTE[k])scoop(c,k,x,y-r*.05,r*.78);
 else if(k==='cone')cone(c,x,y+r*.92,r*1.25);else if(k==='cup')cup(c,x,y+r*.6,r*1.4);
 else if(k==='cherry')cherry(c,x-r*.12,y+r*.38,r*.5);
 else if(k==='sprink'){c.fillStyle='#8d5bd6';rr(c,x-r*.42,y-r*.3,r*.84,r*1.15,r*.18);c.fill();c.fillStyle='#fff6fb';rr(c,x-r*.42,y+r*.02,r*.84,r*.55,3);c.fill();c.fillStyle='#ffd23f';rr(c,x-r*.46,y-r*.62,r*.92,r*.36,r*.12);c.fill();sprinkles(c,x,y+r*.5,r*.5);for(let i=0;i<5;i++)box(c,['#ff4f8a','#5ef0bf','#ffd23f','#6fb8ff','#ff8a3d'][i],x-r*.5+i*r*.24,y-r*(.82+i%2*.14),r*.16,r*.08,2)}
 else if(JUICE[k])fruit(c,k,x,y,r*.82);
 else if(k==='oven'){box(c,'#7b2b1a',x-r*.95,y-r*.85,r*1.9,r*1.75,r*.3);c.fillStyle='#c9573a';for(let j=0;j<4;j++)for(let i=0;i<4;i++)box(c,'#c9573a',x-r*.88+i*r*.46-(j%2?r*.1:0),y-r*.78+j*r*.42,r*.4,r*.34,2);c.fillStyle='#24103c';c.beginPath();c.arc(x,y+r*.35,r*.58,Math.PI,0);c.lineTo(x+r*.58,y+r*.8);c.lineTo(x-r*.58,y+r*.8);c.fill();for(const [a,h]of[[-.3,.5],[0,.78],[.3,.55]]){const q=h*(1+.12*Math.sin(t*9+a*20));c.fillStyle='#ff8a1f';c.beginPath();c.moveTo(x+r*(a-.2),y+r*.78);c.quadraticCurveTo(x+r*(a-.1),y+r*(.78-q*.6),x+r*a,y+r*(.78-q));c.quadraticCurveTo(x+r*(a+.16),y+r*(.78-q*.5),x+r*(a+.2),y+r*.78);c.fill();c.fillStyle='#ffe14d';dot(c,x+r*a,y+r*.68,r*.09,r*.13)}}
 else if(k==='pour')glass(c,x,y+r*.8,r*1.5,['orange','straw'],.35+.35*(.5+.5*Math.sin(t*2)))
}

/* ---------- المطعم من برّا: خمس أشكال ---------- */
const awning=(c,x,y,w,h,a,b,n=8)=>{const s=w/n;for(let i=0;i<n;i++){c.fillStyle=i%2?b:a;c.beginPath();c.moveTo(x+i*s,y);c.lineTo(x+(i+1)*s,y);c.lineTo(x+(i+1)*s,y+h);c.arc(x+(i+.5)*s,y+h,s/2,0,Math.PI);c.closePath();c.fill()}box(c,'#0002',x,y,w,h*.18)};
const pane=(c,x,y,w,h,r=8)=>{box(c,'#5a2f6b',x-4,y-4,w+8,h+8,r+3);box(c,fade(c,y,y+h,'#fff2b8','#ffd27a'),x,y,w,h,r);c.fillStyle='#ffffff70';poly(c,'#ffffff60',[x+w*.12,y+h],[x+w*.42,y],[x+w*.6,y],[x+w*.3,y+h])};
const door=(c,x,y,w,h,col)=>{c.fillStyle='#4a2414';rr(c,x-w/2-4,y-h-4,w+8,h+4,w*.45);c.fill();c.fillStyle=col;rr(c,x-w/2,y-h,w,h,w*.42);c.fill();c.fillStyle='#ffe9a8';dot(c,x,y-h*.64,w*.26);c.fillStyle='#ffd23f';dot(c,x+w*.3,y-h*.34,w*.07)};
const bulbs=(c,x0,x1,y,sag,t,n=9)=>{c.strokeStyle='#5a2f6b';c.lineWidth=2;c.beginPath();c.moveTo(x0,y);c.quadraticCurveTo((x0+x1)/2,y+sag*2,x1,y);c.stroke();for(let i=0;i<=n;i++){const u=i/n,x=x0+(x1-x0)*u,q=y+4*sag*u*(1-u)+4,on=Math.sin(t*4+i*1.9)>-.3;c.fillStyle=on?['#ffe14d','#ff7fbe','#5ef0bf','#8fd8ff'][i%4]:'#8a7a99';dot(c,x,q,3.6)}};
const table=(c,x,y,k=1)=>{box(c,'#8a5a2c',x-2*k,y-20*k,4*k,20*k);c.fillStyle='#fff6fb';dot(c,x,y-20*k,17*k,5*k);line(c,'#8a5a2c',2.5*k,[x,y-20*k],[x,y-52*k]);c.fillStyle='#ff5d73';c.beginPath();c.moveTo(x-23*k,y-46*k);c.quadraticCurveTo(x,y-70*k,x+23*k,y-46*k);c.fill();c.fillStyle='#fff';c.beginPath();c.moveTo(x-8*k,y-46*k);c.quadraticCurveTo(x,y-68*k,x+8*k,y-46*k);c.fill()};
const palm=(c,x,y,k=1)=>{line(c,'#9a6a3a',6*k,[x,y],[x+3*k,y-34*k],[x,y-60*k]);for(let i=0;i<6;i++){c.save();c.translate(x,y-60*k);c.rotate(-Math.PI+i*Math.PI/5+.1);c.fillStyle=i%2?'#3fae5a':'#6fd46a';dot(c,15*k,0,17*k,4.6*k);c.restore()}};
export function place(c,l,w0,h0,t=0){
 const z=Math.min(w0/330,h0/270),W=w0/z,H=h0/z,g=H*.84,X=W/2;c.save();c.scale(z,z);c.fillStyle=fade(c,0,H,...[['#8fdcff','#e6f8ff'],['#9fe6ff','#fff3d6'],['#ffc58f','#fff0d2'],['#5a4bb0','#ff9ecb'],['#2b1f6b','#8a5bd6']][l]);c.fillRect(0,0,W,H);
 if(l>2){for(let i=0;i<22;i++){c.globalAlpha=.4+.6*Math.abs(Math.sin(t+i));c.fillStyle='#fff';dot(c,(i*67+13)%W,(i*41+9)%(H*.5),1.5)}c.globalAlpha=1;c.fillStyle='#fff3a8';dot(c,W*.88,H*.16,15)}else{c.fillStyle='#ffe14d';dot(c,W*.88,H*.17,17);c.fillStyle='#ffffffd0';for(const [a,b]of[[.14,.17],[.6,.1]]){dot(c,W*a,H*b,20,8);dot(c,W*a+13,H*b-6,12,8)}}
 c.fillStyle=l>2?'#4b3a8f':'#a8e08a';for(let i=0;i<6;i++)dot(c,i*W/5,g+4,W*.16,H*.17);box(c,l>2?'#6a55b0':'#7fd07a',0,g-4,W,H);box(c,l>2?'#cdbcf0':'#efe0c4',0,g+8,W,H*.1);
 if(l===0){// عربة صغيرة ومظلة
  c.fillStyle='#0002';dot(c,X,g+13,92,8);line(c,'#8a5a2c',7,[X-62,g-52],[X-62,g-122]);line(c,'#8a5a2c',7,[X+62,g-52],[X+62,g-122]);awning(c,X-84,g-138,168,20,'#ff5d73','#fff');
  box(c,'#c9772f',X-78,g-64,156,56,10);box(c,'#ffb35c',X-78,g-68,156,52,10);box(c,'#fff0d2',X-84,g-74,168,12,6);target(c,{food:'burger',steps:['beef','cheese','lettuce','top']},X,g-22,42);
  for(const x of[X-46,X+46]){c.fillStyle='#5a2f1a';dot(c,x,g-2,17);c.fillStyle='#ffe6b8';dot(c,x,g-2,12);c.fillStyle='#5a2f1a';dot(c,x,g-2,4);for(let i=0;i<3;i++){const a=i*Math.PI/3;line(c,'#5a2f1a',2.5,[x-Math.cos(a)*12,g-2-Math.sin(a)*12],[x+Math.cos(a)*12,g-2+Math.sin(a)*12])}}
  face(c,X,g-92+Math.sin(t*3)*2,17,'#5ef0bf',t)
 }else if(l===1){// محل بيتزا بمدخنة
  box(c,'#b5533a',X+42,g-150,22,40,3);c.fillStyle='#ffffffa0';for(let i=0;i<3;i++)dot(c,X+53+Math.sin(t+i)*5,g-158-i*13-(t*9%13),6+i*2.5);
  box(c,'#d9604a',X-94,g-112,188,114,8);c.fillStyle='#e9806a';for(let j=0;j<6;j++)for(let i=0;i<8;i++)box(c,'#e9806a',X-92+i*24-(j%2?8:0)+(j%2?8:0),g-108+j*18,20,13,2);
  pane(c,X-82,g-72,88,50);face(c,X-56,g-38+Math.sin(t*3)*2,14,'#ffd23f',t);face(c,X-18,g-38+Math.cos(t*3)*2,14,'#ff9ecb',t+1);door(c,X+52,g+2,44,72,'#3fae8a');awning(c,X-100,g-100,200,18,'#3fbf6a','#fff',10);
  c.fillStyle='#5a2f1a';dot(c,X-38,g-132,31);pizza(c,X-38,g-133,28,['red','melt','salami','olive','salami','corn','olive'],.5)
 }else if(l===2){// مطعم وطاولات برّا وآيس كريم كبير فوق
  box(c,'#ff8fb8',X-112,g-122,224,124,14);box(c,'#ffd3e4',X-112,g-122,224,26,14);for(let i=0;i<9;i++)box(c,'#ffffff66',X-104+i*26,g-94,10,96);
  pane(c,X-98,g-72,62,46);pane(c,X+36,g-72,62,46);door(c,X,g+2,46,76,'#6f6bff');awning(c,X-118,g-104,236,18,'#ffd23f','#ff5d9a',12);bulbs(c,X-112,X+112,g-122,7,t);
  target(c,{food:'ice',steps:['cone','berry','van','pist','cherry']},X,g-112,84);table(c,X-128,g+14,.95);table(c,X+128,g+14,.95);face(c,X-67,g-40,13,'#8fe3ff',t);face(c,X+67,g-40,13,'#b7e88a',t+2)
 }else if(l===3){// دورين وبلكونة ونخل
  box(c,'#1f7f9c',X-116,g-104,232,106,8);box(c,'#36b3cf',X-116,g-104,232,100,8);box(c,'#1a6f8a',X-94,g-190,188,86,10);box(c,'#48c9e2',X-94,g-190,188,82,10);
  pane(c,X-82,g-176,46,48);pane(c,X-23,g-176,46,48);pane(c,X+36,g-176,46,48);box(c,'#fff6fb',X-122,g-112,244,9,4);for(let i=0;i<17;i++)box(c,'#fff6fb',X-118+i*14.4,g-128,4,18,2);box(c,'#fff6fb',X-122,g-131,244,5,2);
  face(c,X-62,g-138+Math.sin(t*3)*2,12,'#ff9ecb',t);face(c,X+60,g-138+Math.cos(t*3)*2,12,'#ffd23f',t+1);pane(c,X-104,g-70,60,48);pane(c,X+44,g-70,60,48);door(c,X,g+2,50,78,'#ff7f3f');awning(c,X-120,g-98,240,16,'#ff7f3f','#fff',12);bulbs(c,X-94,X+94,g-190,8,t);
  box(c,'#ffd23f',X-34,g-236,68,46,12);glass(c,X-4,g-196,34,['orange','straw'],.75);palm(c,X-140,g+6);palm(c,X+140,g+6)
 }else{// قصر بأبراج ذهبية وبرقر متوّج
  for(const s of[-1,1]){box(c,'#c79a2a',X+s*108-24,g-160,48,162,6);box(c,'#ffe08a',X+s*108-24,g-160,44,162,6);poly(c,'#ff4f8a',[X+s*108-32,g-160],[X+s*108+32,g-160],[X+s*108,g-208]);line(c,'#fff',3,[X+s*108,g-208],[X+s*108,g-226]);const w=Math.sin(t*4+s)*3;poly(c,'#5ef0bf',[X+s*108,g-226],[X+s*108+20,g-220+w],[X+s*108,g-213]);pane(c,X+s*108-11,g-130,22,34,11);pane(c,X+s*108-11,g-76,22,34,11)}
  box(c,'#d9a93a',X-88,g-138,176,140,4);box(c,'#fff0b8',X-88,g-138,176,136,4);for(let i=0;i<8;i++)box(c,'#fff0b8',X-88+i*23.2,g-150,14,16,2);pane(c,X-70,g-112,36,44,16);pane(c,X+34,g-112,36,44,16);c.fillStyle='#c4265a';poly(c,'#ff4f8a',[X-22,g+2],[X+22,g+2],[X+44,H],[X-44,H]);door(c,X,g+2,52,84,'#8d5bd6');
  for(const s of[-1,1]){c.fillStyle='#ffd23f';for(let i=0;i<3;i++)star(c,X+s*(52+i*14),g-24-i%2*10,6,'#ffb52e')}bulbs(c,X-88,X+88,g-134,9,t,12);target(c,{food:'burger',steps:['beef','cheese','lettuce','tomato','top']},X,g-150,62);poly(c,'#ffd23f',[X-20,g-212],[X-24,g-234],[X-10,g-222],[X,g-240],[X+10,g-222],[X+24,g-234],[X+20,g-212]);c.fillStyle='#ff4f8a';dot(c,X,g-219,3.6)
 }
 c.restore()
}

/* ---------- داخل المطعم: الجدار والطاولة ---------- */
const WALLS=[['#8fdcff','#c9f0ff','#7fd07a'],['#ffb59a','#ffd9c2','#d9604a'],['#ffc4dc','#ffe6f0','#ff8fb8'],['#8fe6f2','#d6f8fc','#36b3cf'],['#ffe08a','#fff4cf','#d9a93a']];
export function room(c,l,W,H,floor,t){
 const [a,b,d]=WALLS[l];c.fillStyle=fade(c,0,floor,a,b);c.fillRect(0,0,W,floor+4);
 if(l===0){c.fillStyle='#ffe14d';dot(c,W*.86,floor*.2,15);c.fillStyle='#ffffffc0';dot(c,W*.2+Math.sin(t*.3)*8,floor*.2,22,8);dot(c,W*.24+Math.sin(t*.3)*8,floor*.16,13,8);c.fillStyle='#7fd07a';for(let i=0;i<7;i++)dot(c,i*W/6,floor,W*.12,floor*.17)}
 else{for(let i=0;i<Math.ceil(W/40);i++)if(l%2)box(c,'#ffffff30',i*40,0,18,floor);else{c.fillStyle='#ffffff50';dot(c,20+i*40,floor*.3+(i%2)*26,4);dot(c,i*40,floor*.62+(i%2)*18,4)}box(c,d,0,floor-floor*.16,W,floor*.16);if(l>1)bulbs(c,0,W,-2,7,t,12);if(l===4)for(const x of[W*.03,W*.97]){poly(c,'#ff4f8a',[x-16,0],[x+16,0],[x+(x<W/2?20:-4),floor],[x-(x<W/2?-4:20),floor])}}
}
export {fade,box,poly,line,INK,TAU,dark};
