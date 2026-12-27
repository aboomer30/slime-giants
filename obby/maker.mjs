// ابنِ مرحلتك: مرحلة الطفل نص قصير، وهني يتحول لطريق. بدون رسم، وخدمة الغرف تفحص بنفس الكود.
// النص: حرف السماء، وبعده لكل قطعة حرفها ومكانها (١ إلى ٩ مثل أزرار الرقم: يسار ونص ويمين، وتحت ونفس المستوى وفوق).
export const KINDS='abcdefghijk',SKIES={d:'day',s:'sunset',n:'night',v:'lava',c:'candy'},MOST=15,LEAST=3;
export const MADE=new RegExp(`^[dsnvc](?:[a-k][1-9]){${LEAST},${MOST}}$`),DRAFT=new RegExp(`^[dsnvc](?:[a-k][1-9]){0,${MOST}}$`);
// القطع والعوالم اليديدة (SG-80): اللعبة القديمة ما ترسمها.
export const isNew=c=>/^[vc]|[i-k]/.test(c||'');
export const isMade=c=>typeof c==='string'&&MADE.test(c);
const SIDE=3,UP=1.2,TOP=14,LIFT=2.4,FAR=11;
const box=(w,d,o)=>({kind:'box',w,d,...o}),disc=(r,o)=>({kind:'disc',r,w:r*2,d:r*2,...o});
const SHAPE={
 a:()=>disc(1.7,{coins:1}),                                   // جزيرة
 b:()=>box(1.7,6,{coins:3}),                                  // جسر
 c:()=>box(3,3,{coins:1,move:['x',1.7,5]}),                   // منصة تتحرك
 d:()=>disc(1.5,{spring:1}),                                  // نطاطة
 e:i=>disc(4,{coins:2,spin:[2.5,i%2?-.9:.9]}),                // عصا تلف
 f:()=>box(2.5,2.5,{coins:1,fade:1}),                         // بلاط يطيح
 g:()=>box(3.4,7.4,{coins:2,fist:1}),                         // قبضة العملاق
 h:()=>box(5,4,{island:1,check:1}),                           // علم الحفظ
 i:()=>disc(1.8,{coins:3,gun:1}),                             // مدفع
 j:()=>disc(1.6,{coins:2,lift:[0,3.6,-8]}),                   // منطاد
 k:()=>box(3.6,12,{coins:3,slide:[2.4,1.2]})                  // زحليقة
};
export const split=c=>c.slice(1).match(/../g)||[];
// كل قطعة تنحط قدام اللي قبلها، فالطريق دايم لقدام وما يركب على نفسه، والمسافة دايم أقصر من نطة وحدة.
export function madeStage(code){
 if(typeof code!=='string'||!DRAFT.test(code))return null;
 const path=[{kind:'box',x:0,y:0,z:0,w:8,d:7,island:1}];
 // المدفع يوصّل بعيد وفوق، والمنطاد نكمل من وين يوقف، والزحليقة من آخرها.
 const put=(s,side,lift)=>{
  const p=path.at(-1),z=p.z+(p.lift?.[2]||0),y=p.y+(p.lift?.[1]||0)-(p.slide?.[1]||0);
  s.x=p.x+side*SIDE;s.y=Math.round(Math.min(TOP,Math.max(0,y+lift*UP+(p.spring||p.gun?LIFT:0)))*100)/100;s.z=Math.round((z-p.d/2-s.d/2-(p.gun?FAR:side?1.1:1.6))*100)/100;
  if(s.slide)s.slide=[s.slide[0],Math.min(s.slide[1],s.y)];if(s.lift)s.lift=[0,Math.round(Math.min(s.lift[1],TOP-s.y)*100)/100,s.lift[2]];path.push(s)
 };
 split(code).forEach(([k,n],i)=>{
  const s=SHAPE[k](i);put(s,(n-1)%3-1,Math.floor((n-1)/3)-1);
  if(s.fist){delete s.fist;s.fists=[[s.x,s.z,i%2*.5]];s.giant=[s.x-11,s.z-2.9,Math.PI/2]}
 });
 put({kind:'box',w:8,d:7,island:1,goal:1},0,0);
 return{name:'مرحلتي',sky:SKIES[code[0]],made:code,path}
}
// أسرع وقت معقول لمرحلة قصيرة، عشان الغرفة ما ترفض اللي وصل صح.
export const quickest=code=>Math.min(6000,split(code).length*600);
