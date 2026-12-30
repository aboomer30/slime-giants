// صور أدوات المصنع: قناني الغراء، الرغوة، الصلصال، الفوم، المنشط، الأوعية وخلفيات المصنع. رسم بس.
const TAU=Math.PI*2,K='#24103c',ln='stroke="#24103c" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"';
const svg=(b,box='0 0 64 76')=>`<svg viewBox="${box}" aria-hidden="true">${b}</svg>`,P=(d,f,x=ln)=>`<path d="${d}" fill="${f}" ${x}/>`,L=(d,c,w=2.6)=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`,B=(x,y,r,f,s=ln)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${s}/>`;
const star=(x,y,r,f)=>{let d='';for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,q=i%2?r*.45:r;d+=(i?'L':'M')+(x+Math.cos(a)*q).toFixed(1)+' '+(y+Math.sin(a)*q).toFixed(1)}return P(d+'Z',f,'')},spark=(x,y,r,f='#fff')=>P(`M${x} ${y-r}Q${x} ${y} ${x+r} ${y}Q${x} ${y} ${x} ${y+r}Q${x} ${y} ${x-r} ${y}Q${x} ${y} ${x} ${y-r}Z`,f,'');
const drop=(x,y,r,f,s='')=>P(`M${x} ${y-r*1.5}C${x+r*.6} ${y-r*.5} ${x+r} ${y} ${x+r} ${y+r*.35}A${r} ${r} 0 0 1 ${x-r} ${y+r*.35}C${x-r} ${y} ${x-r*.6} ${y-r*.5} ${x} ${y-r*1.5}Z`,f,s);
const bow=(x,y,r)=>['#ff3b5c','#ffd21f','#35c96a','#2f8dff'].map((c,i)=>L(`M${x-r+i*2.6} ${y}A${r-i*2.6} ${r-i*2.6} 0 0 1 ${x+r-i*2.6} ${y}`,c,2.8)).join('');
/* الغراء: قنينة عصر بيضا وغطاها مدبب، والصورة على الورقة تقول نوعها. */
const glue=(body,cap,label,mark)=>svg(P('M29 3H35L39 17H25Z',cap)+`<rect x="20" y="17" width="24" height="8" rx="3" fill="${cap}" ${ln}/>`+P('M19 25H45C53 27 56 33 56 39V64C56 70 52 73 47 73H17C12 73 8 70 8 64V39C8 33 11 27 19 25Z',body)+P('M9.400 40H54.600V63H9.400Z',label,'')+L('M8.500 40H55.500M8.500 63H55.500',K,2)+mark+L('M15 33Q16 30 20 29.500','#ffffffd0',3.4));
const GLUE={
 white:()=>glue('#ffffff','#ff8a1f','#2f8dff',drop(32,53,7.5,'#fff')+B(29,54,1.1,K,'')+B(35,54,1.1,K,'')+L('M30 57Q32 59 34 57',K,1.4)),
 clear:()=>glue('#c9f1ff','#2f8dff','#ffffff',B(25,54,5,'#bfeaff','stroke="#2f8dff" stroke-width="2"')+B(37,48,4,'#bfeaff','stroke="#2f8dff" stroke-width="2"')+B(39,58,2.8,'#bfeaff','stroke="#2f8dff" stroke-width="2"')),
 jelly:()=>glue('#ff9fb8','#5fd06a','#fff3d6',P('M20 60C19 47 25 44 32 44C39 44 45 47 44 60Z','#ff5f7e','stroke="#24103c" stroke-width="1.800"')+L('M25 50Q27 47 30 47','#fff',2.2)),
 glit:()=>glue('#ffc2ee','#b35cff','#7a3ad6',spark(24,50,7)+spark(38,56,6,'#ffe27a')+spark(41,46,3.6)+B(30,59,1.3,'#fff','')+spark(16,33,3)+spark(48,34,3.6)),
 pearl:()=>glue('#f6efff','#8fc7ff','#ffd9ec',P('M32 60C20 58 16 50 20 45C28 40 36 40 44 45C48 50 44 58 32 60Z','#fff','stroke="#d06f9f" stroke-width="2"')+L('M32 58V44M32 58L24 46M32 58L40 46','#e79fc2',1.6)+B(32,53,3.6,'#fdf4ff','stroke="#a78bd0" stroke-width="1.500"')),
 glow:()=>glue('#c6ff5a','#6fae1c','#24103c',`<g>${[0,1,2,3,4,5,6,7].map(i=>L(`M${(32+Math.cos(i*TAU/8)*7.5).toFixed(1)} ${(51.5+Math.sin(i*TAU/8)*7.5).toFixed(1)}L${(32+Math.cos(i*TAU/8)*10).toFixed(1)} ${(51.5+Math.sin(i*TAU/8)*10).toFixed(1)}`,'#c6ff5a',2)).join('')}</g>`+B(32,51.5,5,'#eaff9f','')),
 rainbow:()=>glue('#fff','#ff4f93','#e9f7ff',bow(32,58,14)),
 lava:()=>glue('#ff7a2b','#5a1a10','#3a120c',P('M32 43C40 49 42 53 39 57.500C36 62 28 62 25 57.500C23 53 27 52 28 48C30 50 32 48 32 43Z','#ff5a1f','')+P('M32 51C36 54 36 60 32 60C28 60 28 55 32 51Z','#ffe14d','')),
 gold:()=>glue('#ffd23f','#b87900','#fff3b0',P('M20 59L18 46L26 52L32 43L38 52L46 46L44 59Z','#ffc21f','stroke="#a86a00" stroke-width="2" stroke-linejoin="round"')+B(32,55,2,'#ff4f93','')),
 galaxy:()=>glue('#5b35c0','#b98bff','#1a1150',star(21,47,3.4,'#ffe27a')+star(43,57,3,'#ffe27a')+B(32,52,5.5,'#c58bff','')+L('M22 55Q32 59 42 48','#ffb0f0',2.2)+spark(46,33,4)+spark(17,33,3)),
 crystal:()=>glue('#dff7ff','#7fd4ff','#4a5fd0',P('M23 48L27 43.500H37L41 48L32 60Z','#bff3ff','stroke="#fff" stroke-width="1.600" stroke-linejoin="round"')+L('M23 48H41M28 48L32 60L36 48','#fff',1.4)+spark(46,45,3.4))
};
const jar=(inside,lid='#ff8cc6')=>P('M12 24H52V66C52 71 48 73 44 73H20C16 73 12 71 12 66Z','#eafaff')+inside+`<path d="M12 24H52V66C52 71 48 73 44 73H20C16 73 12 71 12 66Z" fill="#ffffff22" ${ln}/><rect x="9" y="14" width="46" height="11" rx="4" fill="${lid}" ${ln}/>`+L('M18 32V58','#ffffffc0',3.6);
const ADD={
 none:()=>svg(B(32,40,20,'#ffffff22','stroke="#ffffff88" stroke-width="4" stroke-dasharray="7 6"')),
 // علبة رغوة وفوقها كومة رغوة.
 foam:()=>svg(P('M20 38H44V68C44 71 42 73 39 73H25C22 73 20 71 20 68Z','#3f9dff')+P('M20 38C20 32 25 30 28 30H36C39 30 44 32 44 38Z','#dfe8f7')+`<rect x="28" y="23" width="8" height="7" rx="2" fill="#24103c"/>`+P('M12 24C5 24 4 15 11 13C10 5 20 2 25 6C30 -1 42 1 43 8C52 6 58 14 53 19C55 25 48 27 44 25Z','#ffffff')+L('M17 15Q20 11 24 13M31 9Q36 7 38 11M40 18Q44 15 47 17','#bcd6f7',2.2)+P('M20.500 48H43.500V63H20.500Z','#ffffff','')+P('M25 60C22 60 22 56 25 55C25 51 31 50 32 53C36 51 40 54 38 57C40 59 38 60 37 60Z','#bfe0ff','stroke="#3f9dff" stroke-width="1.500"')),
 // علبة صلصال مفتوحة: العجينة طالعة منها، وجنبها كور ملونة.
 clay:()=>svg(P('M10 40C5 28 14 20 21 24C24 10 42 11 43 24C52 19 60 29 54 40Z','#ff5f9e')+L('M20 32Q24 27 29 31M34 24Q39 22 41 28','#c92f70',2.6)+P('M9 40H55L51 68C50.500 71 48 73 45 73H19C16 73 13.500 71 13 68Z','#ffd23f')+`<rect x="6" y="37" width="52" height="8" rx="4" fill="#ff8a1f" ${ln}/>`+B(24,59,6,'#35a7ff','stroke="#24103c" stroke-width="2"')+B(39,59,6,'#5fd06a','stroke="#24103c" stroke-width="2"')+L('M21.500 57Q23 55 25 56M36.500 57Q38 55 40 56','#fff',1.8)),
 // كوب شفاف مليان حبيبات فوم.
 beads:()=>{const c=['#ff5f8a','#ffd23f','#5fd0ff','#7ee07f','#ffffff','#b98bff'],top=[[20,24],[29,17],[38,20],[46,26],[33,27],[25,30],[41,31]],inn=[[18,38],[27,38],[36,38],[45,38],[20,47],[29,47],[38,47],[46,46],[21,56],[30,56],[39,56],[23,65],[32,65],[41,65]];return svg(top.map(([x,y],i)=>B(x,y,5.4,c[i%6],'stroke="#24103c" stroke-width="2"')).join('')+P('M10 30H54L48 69C47.500 72 45.500 73 43 73H21C18.500 73 16.500 72 16 69Z','#eafaff')+inn.map(([x,y],i)=>B(x,y,4.7,c[(i*5+2)%6],'stroke="#24103c55" stroke-width="1.200"')+B(x-1.5,y-1.6,1.2,'#fff','')).join('')+L('M10 30H54M10 30L16 69M54 30L48 69',K,2.6))},
 lotion:()=>svg(P('M20 5H36C41 5 44 8 44 12H37V11H33V20H27V11H20Z','#ff8a1f')+`<rect x="22" y="19" width="20" height="8" rx="3" fill="#ff8a1f" ${ln}/>`+P('M20 27H44C52 29 53 35 53 41V65C53 70 50 73 45 73H19C14 73 11 70 11 65V41C11 35 12 29 20 27Z','#7ee6c8')+P('M12.400 41H51.600V63H12.400Z','#fff','')+L('M18 52H46','#17a57f',4)+L('M23 47L17 52L23 57M41 47L47 52L41 57','#17a57f',3.6)+L('M18 35Q19 32 23 31.500','#ffffffd0',3.2)),
 snow:()=>svg(P('M10 36C8 26 17 21 22 24C26 12 41 13 43 23C51 20 57 29 54 36Z','#ffffff')+L('M20 30Q23 27 27 29M35 25Q39 22 42 26','#a9d4ff',2.4)+P('M8 36H56L50 68C49.500 71 47 73 44 73H20C17 73 14.500 71 14 68Z','#57b8ff')+L('M32 43V66M22 49L42 60M42 49L22 60M29 45L32 48L35 45M29 64L32 61L35 64','#fff',2.8)),
 cloud:()=>svg(P('M14 60C3 60 2 45 13 43C10 28 25 22 31 31C36 20 55 24 52 41C64 42 62 60 51 60Z','#ffffff')+L('M20 42Q24 36 29 40M38 36Q44 34 46 40','#b8d2f5',2.6)+B(26,50,2,K,'')+B(39,50,2,K,'')+L('M30 53Q32.500 56 35 53',K,2)+P('M6 60H58L54 70C53 72 51 73 49 73H15C13 73 11 72 10 70Z','#b98bff')),
 cubes:()=>svg(jar([[19,31,'#ff5f8a'],[33,30,'#5fd0ff'],[24,43,'#ffd23f'],[37,43,'#7ee07f'],[17,56,'#b98bff'],[31,57,'#ff8a1f'],[42,56,'#ff5f8a']].map(([x,y,c],i)=>`<g transform="rotate(${(i*23)%30-14} ${x+5} ${y+5})"><rect x="${x-1}" y="${y}" width="11.500" height="11.500" rx="2.500" fill="${c}" stroke="#24103c" stroke-width="1.600"/><path d="M${x+1.5} ${y+3}h4" stroke="#fff" stroke-width="2" stroke-linecap="round"/></g>`).join(''),'#5fd06a')),
 fruit:()=>svg(jar([[22,37,'#ff8a1f','#ffc868'],[40,37,'#6fbf3a','#d9f2a6'],[31,51,'#ffcf1f','#fff3a8'],[21,64,'#ff3b5c','#ffc2cf'],[43,60,'#ff8a1f','#ffc868']].map(([x,y,a,b])=>B(x,y,8,a,'stroke="#24103c" stroke-width="1.600"')+B(x,y,6,b,'')+L(`M${x-5} ${y}H${x+5}M${x-2.5} ${y-4.400}L${x+2.5} ${y+4.400}M${x-2.5} ${y+4.400}L${x+2.5} ${y-4.400}`,a,1.3)).join(''),'#ff4f6d')),
 loops:()=>svg(jar([[22,34,'#ff3b5c'],[34,33,'#ffd21f'],[44,38,'#35c96a'],[20,46,'#2f8dff'],[32,46,'#ff8a1f'],[43,51,'#b35cff'],[21,59,'#35c96a'],[33,60,'#ff3b5c'],[43,64,'#ffd21f'],[25,68,'#b35cff']].map(([x,y,c])=>`<circle cx="${x}" cy="${y}" r="4.200" fill="none" stroke="#24103c" stroke-width="5.600"/><circle cx="${x}" cy="${y}" r="4.200" fill="none" stroke="${c}" stroke-width="3.400"/>`).join(''),'#35a7ff'))
};
/* المنشط: قنينة قطّارة براسها المطاط وقطرة نازلة. */
const act=(body,bulb,mark)=>svg(P('M24 16C22 3 42 3 40 16Z',bulb)+`<rect x="21" y="15" width="22" height="8" rx="3" fill="#fff" ${ln}/>`+P('M26 23H38V30C49 33 54 41 54 50C54 64 45 73 32 73C19 73 10 64 10 50C10 41 15 33 26 30Z',body)+mark+L('M17 47Q18 40 23 37','#ffffffd0',3.6));
const ACT={
 norm:()=>act('#35a7ff','#ff3b5c',P('M36 35L22 53H31L27 68L43 48H34Z','#ffe14d','stroke="#24103c" stroke-width="2" stroke-linejoin="round"')),
 bub:()=>act('#7fe9ff','#2f8dff',B(27,56,8,'#ffffff80','stroke="#fff" stroke-width="2.600"')+B(41,47,5.4,'#ffffff80','stroke="#fff" stroke-width="2.400"')+B(42,61,3.6,'#ffffff80','stroke="#fff" stroke-width="2"')),
 star:()=>act('#8f5bff','#ffd23f',star(32,53,13,'#ffe14d')),
 hue:()=>act('#fff','#ff4f93',['#ff3b5c','#ffb13d','#ffe94d','#35c96a','#2f8dff','#a77bff'].map((c,i)=>{const a=i*TAU/6,b=a+TAU/6;return P(`M32 53L${(32+Math.cos(a)*14).toFixed(1)} ${(53+Math.sin(a)*14).toFixed(1)}A14 14 0 0 1 ${(32+Math.cos(b)*14).toFixed(1)} ${(53+Math.sin(b)*14).toFixed(1)}Z`,c,'')}).join('')+B(32,53,5,'#fff','')),
 gold:()=>act('#ffcf2e','#b87900',B(32,53,11,'#ffe98a','stroke="#a86a00" stroke-width="2.600"')+star(32,53,7,'#e09a00'))
};
export const PIC={g:GLUE,a:ADD,k:ACT};
// أدوات الرسم نفسها حق مقادير المختبر (lab.mjs).
export {svg,P,L,B,star,spark,drop,jar};
export const pic=(sec,id)=>(PIC[sec]?.[id]||ADD.none)();
// لون اللي ينزل من الأداة، وشكله.
export const FLOW={white:'#ffffff',clear:'#c9f1ff',jelly:'#ff9fb8',glit:'#ffc2ee',pearl:'#f1e4ff',glow:'#c6ff5a',rainbow:'#ff8cc6',lava:'#ff6a1f',gold:'#ffc21f',galaxy:'#7a4be0',crystal:'#d9f7ff'};
export const BLOBS={foam:['puff','#ffffff'],clay:['lump','#ff5f9e'],beads:['bead',''],lotion:['stream','#7ee6c8'],snow:['dust','#ffffff'],cloud:['puff','#e9f3ff'],cubes:['cube',''],fruit:['slice',''],loops:['ring','']};
export const MIXED=['#ff5f8a','#ffd23f','#5fd0ff','#7ee07f','#b98bff'];

/* الأوعية */
const ell=(c,x,y,a,b,f)=>{c.fillStyle=f;c.beginPath();c.ellipse(x,y,Math.max(.1,a),Math.max(.1,b),0,0,TAU);c.fill()};
const BOWL={pink:['#ffffff','#ff8cc6','#d9cdf0','#b7a6da'],cat:['#ffb35c','#ff8a1f','#ffd9ae','#e0a26a'],shell:['#ffd9ec','#ff9ec4','#fff1f8','#e9b3d0'],witch:['#3a2f52','#5fe08a','#6a5a90','#2a2140'],gold:['#ffcf2e','#c98300','#fff0a8','#d99a00'],ice:['#cdf4ff','#7fd4ff','#f2fdff','#9edcf5']};
export function bowlBack(c,X,Y,Z,id='pink'){
 const [, ,rim,inn]=BOWL[id]||BOWL.pink,rx=Z*1.12,ry=Z*.36;ell(c,X,Y+Z*.98,Z*.95,Z*.14,'#12061f55');
 c.strokeStyle='#33174e';c.lineWidth=Z*.04;c.lineJoin='round';
 if(id==='cat')for(const q of [-1,1]){c.fillStyle='#ffb35c';c.beginPath();c.moveTo(X+q*rx*.95,Y-Z*.02);c.lineTo(X+q*rx*.86,Y-Z*.62);c.lineTo(X+q*rx*.42,Y-Z*.26);c.closePath();c.fill();c.stroke();c.fillStyle='#ff9ec4';c.beginPath();c.moveTo(X+q*rx*.84,Y-Z*.12);c.lineTo(X+q*rx*.8,Y-Z*.44);c.lineTo(X+q*rx*.56,Y-Z*.25);c.closePath();c.fill()}
 ell(c,X,Y,rx,ry,rim);ell(c,X,Y+Z*.03,rx*.92,ry*.86,inn)
}
export function bowlFront(c,X,Y,Z,id='pink',t=0){
 const [body,band,rim]=BOWL[id]||BOWL.pink,rx=Z*1.12,ry=Z*.36,ink='#33174e';
 const shape=()=>{c.beginPath();c.moveTo(X-rx,Y);if(id==='witch'){c.bezierCurveTo(X-rx*1.25,Y+Z*.8,X-Z*.7,Y+Z*1.02,X,Y+Z*1.02);c.bezierCurveTo(X+Z*.7,Y+Z*1.02,X+rx*1.25,Y+Z*.8,X+rx,Y)}else{c.bezierCurveTo(X-rx*.95,Y+Z*.75,X-Z*.55,Y+Z,X,Y+Z);c.bezierCurveTo(X+Z*.55,Y+Z,X+rx*.95,Y+Z*.75,X+rx,Y)}c.ellipse(X,Y,rx,ry,0,0,Math.PI);c.closePath()};
 if(id==='witch')for(const q of [-1,1]){c.strokeStyle=ink;c.lineWidth=Z*.13;c.lineCap='round';c.beginPath();c.moveTo(X+q*Z*.6,Y+Z*.86);c.lineTo(X+q*Z*.72,Y+Z*1.08);c.stroke()}
 const g=c.createLinearGradient(X-rx,0,X+rx,0);if(id==='gold'){for(const [k,v] of [[0,'#d99a00'],[.25,'#fff0a8'],[.5,'#ffc21f'],[.8,'#ffe27a'],[1,'#b87900']])g.addColorStop(k,v)}else{g.addColorStop(0,body);g.addColorStop(1,body)}
 c.save();if(id==='ice')c.globalAlpha=.86;shape();c.fillStyle=g;c.fill();c.restore();
 c.save();shape();c.clip();
 if(id==='shell'){c.strokeStyle=band;c.lineWidth=Z*.05;for(let i=-3;i<4;i++){c.beginPath();c.moveTo(X+i*Z*.1,Y+Z*1.02);c.quadraticCurveTo(X+i*Z*.3,Y+Z*.6,X+i*Z*.36,Y+Z*.1);c.stroke()}}
 else if(id==='ice'){c.strokeStyle='#ffffffd0';c.fillStyle='#ffffff55';c.lineWidth=Z*.025;for(let i=-2;i<3;i++){c.beginPath();c.moveTo(X+i*Z*.44,Y+Z*.3);c.lineTo(X+i*Z*.44+Z*.22,Y+Z*.62);c.lineTo(X+i*Z*.3,Y+Z*.98);c.lineTo(X+i*Z*.44-Z*.22,Y+Z*.62);c.closePath();if(i%2)c.fill();c.stroke()}}
 else{c.fillStyle=band;c.beginPath();c.ellipse(X,Y+Z*.02,rx,ry,0,.28,Math.PI-.28);c.bezierCurveTo(X-Z*.5,Y+Z*.66,X+Z*.5,Y+Z*.66,X+rx*.96,Y+ry*.3);c.fill()}
 if(id==='witch'){c.fillStyle='#5fe08a';for(const [x,l] of [[-.72,.5],[-.42,.34],[.3,.46],[.62,.3],[.86,.42]]){c.beginPath();c.roundRect?.(X+x*Z-Z*.07,Y-Z*.05,Z*.14,Z*(l+.32),Z*.07);c.fill()}}
 if(id==='gold')for(const [x,k] of [[-.6,'#ff4f93'],[-.2,'#5ef0ff'],[.2,'#7ee07f'],[.6,'#ff4f93']]){ell(c,X+x*Z,Y+Z*(.44-x*x*.12),Z*.085,Z*.085,ink);ell(c,X+x*Z,Y+Z*(.44-x*x*.12),Z*.06,Z*.06,k)}
 ell(c,X-Z*.68,Y+Z*.52,Z*.05,Z*.17,id==='witch'?'#ffffff30':'#ffffffa0');c.restore();
 shape();c.strokeStyle=ink;c.lineWidth=Z*.04;c.lineJoin='round';c.stroke();c.beginPath();c.ellipse(X,Y,rx,ry,0,Math.PI,TAU);c.stroke();
 const eye=id==='witch'?'#fff':ink;for(const q of [-1,1])ell(c,X+q*Z*.22,Y+Z*.68,Z*.05,Z*.08,eye);c.strokeStyle=eye;c.lineWidth=Z*.035;c.lineCap='round';c.beginPath();
 if(id==='cat'){c.arc(X-Z*.045,Y+Z*.76,Z*.045,0,Math.PI);c.moveTo(X+Z*.09,Y+Z*.76);c.arc(X+Z*.045,Y+Z*.76,Z*.045,0,Math.PI);for(const q of [-1,1])for(const k of [-1,1]){c.moveTo(X+q*Z*.36,Y+Z*(.74+k*.03));c.lineTo(X+q*Z*.58,Y+Z*(.73+k*.07))}}else c.arc(X,Y+Z*.74,Z*.09,.2,Math.PI-.2);c.stroke()
}

/* خلفيات المصنع: ترسم مرة وحدة وتنحفظ. */
export const SKY={base:['#5b35a0','#2b1247'],candy:['#ff9fd0','#b04a9a'],sea:['#2bb8e0','#0d3f78'],space:['#2a1a6a','#07031c'],royal:['#7a2fb0','#2a0d4a'],aurora:['#0b2a4a','#07121f']};
export function roomArt(c,w,h,id){
 const [a,b]=SKY[id]||SKY.base,g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,a);g.addColorStop(1,b);c.fillStyle=g;c.fillRect(0,0,w,h);const u=Math.min(w,h)/100,r=(i,k)=>((Math.sin(i*127.1+k*311.7)*43758.5)%1+1)%1;c.lineCap='round';c.lineJoin='round';
 if(id==='candy'){
  for(let i=0;i<9;i++)ell(c,w*r(i,1),h*r(i,2)*.8,u*(4+r(i,3)*6),u*(4+r(i,3)*6),'#ffffff26');
  for(const [x,y,s] of [[.1,.62,1],[.9,.56,1.25]]){c.strokeStyle='#fff';c.lineWidth=u*3;c.beginPath();c.moveTo(w*x,h*y);c.lineTo(w*x,h);c.stroke();const R=u*13*s;ell(c,w*x,h*y,R*1.08,R*1.08,'#a02a78');for(let i=0;i<8;i++){c.fillStyle=i%2?'#fff':'#ff4f93';c.beginPath();c.moveTo(w*x,h*y);c.arc(w*x,h*y,R,i*TAU/8,(i+1)*TAU/8);c.fill()}}
  c.fillStyle='#fff0f8';c.beginPath();c.moveTo(0,h);for(let i=0;i<=8;i++)c.arc(w*i/8,h*.97,w/13,Math.PI,0);c.lineTo(w,h);c.fill()
 }else if(id==='sea'){
  for(let i=0;i<5;i++){c.fillStyle='#ffffff14';c.beginPath();c.moveTo(w*(.08+i*.22),0);c.lineTo(w*(.18+i*.22),0);c.lineTo(w*(.02+i*.24),h*.9);c.lineTo(w*(i*.24-.14),h*.9);c.fill()}
  for(let i=0;i<16;i++){c.strokeStyle='#ffffff66';c.lineWidth=u*.7;c.beginPath();c.arc(w*r(i,4),h*r(i,5)*.85,u*(1+r(i,6)*2.4),0,TAU);c.stroke()}
  for(const [x,y,k,q] of [[.14,.2,'#ffd23f',1],[.86,.3,'#ff8a5c',-1],[.8,.12,'#ff8cc6',1]]){const X=w*x,Y=h*y,s=u*6;c.fillStyle=k;c.beginPath();c.ellipse(X,Y,s,s*.62,0,0,TAU);c.fill();c.beginPath();c.moveTo(X-q*s*.8,Y);c.lineTo(X-q*s*1.6,Y-s*.6);c.lineTo(X-q*s*1.6,Y+s*.6);c.fill();ell(c,X+q*s*.45,Y-s*.12,s*.13,s*.13,K)}
  c.fillStyle='#f3d9a0';c.beginPath();c.ellipse(w*.5,h*1.02,w*.75,h*.12,0,0,TAU);c.fill();for(const [x,k] of [[.07,'#ff6f91'],[.93,'#ff9f5c']]){c.strokeStyle=k;c.lineWidth=u*3.2;for(const q of [-1,0,1]){c.beginPath();c.moveTo(w*x,h*.98);c.quadraticCurveTo(w*x+q*u*3,h*.88,w*x+q*u*8,h*(.8-Math.abs(q)*-.03));c.stroke()}}
 }else if(id==='space'){
  for(let i=0;i<70;i++)ell(c,w*r(i,7),h*r(i,8),u*(.25+r(i,9)*.6),u*(.25+r(i,9)*.6),i%5?'#ffffffb0':'#ffe27a');
  ell(c,w*.86,h*.2,u*12,u*12,'#ff9f5c');ell(c,w*.84,h*.185,u*9,u*9,'#ffb97e');c.strokeStyle='#ffe0b0';c.lineWidth=u*2;c.beginPath();c.ellipse(w*.86,h*.2,u*19,u*5,-.3,0,TAU);c.stroke();
  ell(c,w*.12,h*.42,u*8,u*8,'#5fd0ff');ell(c,w*.1,h*.41,u*2,u*1.6,'#37a5e0');ell(c,w*.15,h*.45,u*1.5,u*1.2,'#37a5e0');
  ell(c,w*.5,h*1.06,w*.8,h*.14,'#8d82b8');for(const [x,s] of [[.15,5],[.4,3],[.78,6]])ell(c,w*x,h*.985,u*s,u*s*.35,'#6f6499')
 }else if(id==='royal'){
  for(const x of [.05,.95]){c.fillStyle='#e9d9ff';c.fillRect(w*x-u*6,h*.1,u*12,h*.9);c.fillStyle='#ffd23f';c.fillRect(w*x-u*8,h*.08,u*16,u*4);c.fillStyle='#c7aee8';for(const q of [-3,0,3])c.fillRect(w*x+q*u-u*.5,h*.13,u,h*.87)}
  c.fillStyle='#d9234f';c.beginPath();c.moveTo(0,0);c.lineTo(w,0);c.lineTo(w,h*.06);for(let i=6;i>0;i--)c.quadraticCurveTo(w*(i-.5)/6,h*.2,w*(i-1)/6,h*.06);c.fill();c.strokeStyle='#ffd23f';c.lineWidth=u*1.6;c.beginPath();c.moveTo(w,h*.06);for(let i=6;i>0;i--)c.quadraticCurveTo(w*(i-.5)/6,h*.2,w*(i-1)/6,h*.06);c.stroke();
  for(let i=0;i<14;i++)ell(c,w*(.15+r(i,3)*.7),h*(.2+r(i,4)*.5),u*.8,u*.8,'#ffe27a');c.fillStyle='#b81f45';c.beginPath();c.moveTo(w*.34,h*.86);c.lineTo(w*.66,h*.86);c.lineTo(w*.84,h);c.lineTo(w*.16,h);c.fill();c.strokeStyle='#ffd23f';c.stroke()
 }else if(id==='aurora'){
  for(let i=0;i<50;i++)ell(c,w*r(i,1),h*r(i,2)*.7,u*(.2+r(i,3)*.5),u*(.2+r(i,3)*.5),'#ffffffb8');
  c.save();c.globalCompositeOperation='lighter';const n=60;for(const [y,k,q] of [[.2,'#2fffb0',0],[.3,'#3fa8ff',2],[.38,'#b45cff',4]])for(let i=0;i<n;i++){const m=h*(y+.045*Math.sin(i*.16+q)+.02*Math.sin(i*.5+q)),v=c.createLinearGradient(0,m-h*.12,0,m+h*.05);v.addColorStop(0,k+'00');v.addColorStop(.75,k+'88');v.addColorStop(1,k+'00');c.fillStyle=v;c.fillRect(w*i/n,m-h*.12,w/n+.6,h*.17)}c.restore();
  for(const [x,s] of [[.08,1.1],[.24,.75],[.8,.85],[.94,1.2]])for(let j=0;j<3;j++){c.fillStyle=j%2?'#0e3b3f':'#0a2c33';c.beginPath();c.moveTo(w*x,h*(1-.3*s)+j*u*7*s);c.lineTo(w*x+u*(8+j*3)*s,h*(1-.3*s)+u*(14+j*8)*s);c.lineTo(w*x-u*(8+j*3)*s,h*(1-.3*s)+u*(14+j*8)*s);c.fill()}c.fillStyle='#dff3ff';c.beginPath();c.ellipse(w*.5,h*1.05,w*.8,h*.1,0,0,TAU);c.fill()
 }
}
