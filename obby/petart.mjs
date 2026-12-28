// رفيق كبير بوجه يتحرك: يفتح حلجه، ويغمض، ويسوي ثمان حركات. نفس لون وآذان وزينة الرفيق الصغير.
import {T} from './kit.mjs';
const PI=Math.PI,TAU=PI*2,two=f=>[-1,1].map(f),ease=k=>k*k*(3-2*k),hump=k=>Math.sin(PI*Math.min(1,Math.max(0,k)));
// كم ثانية تاخذ كل حركة.
export const SPAN={five:1,jump:.85,sit:1.3,roll:1.5,spin:1.1,dance:1.9,flip:1.05,fly:1.8,shake:.8,gulp:.75};
export function bigPet(kit,{pet='#50e7bf',petk='',grow=0}={},to){
 const {mesh,lined,toon,flat,ball,small,cone,tube}=kit,g=new T.Group,lift=new T.Group,b=new T.Group;to.add(g);g.add(lift);lift.add(b);lift.position.y=.58;b.position.y=-.58;
 const col=new T.Color(pet),pale='#'+col.clone().lerp(new T.Color('#ffffff'),.5).getHexString(),skin=toon(pet),light=toon(pale),dark=flat('#241038'),white=flat('#ffffff'),pink=toon('#ff9ab5'),gold=toon('#ffd23f');
 lined(ball,skin,b,0,.58,0,.64,.57,.57,.035);mesh(ball,light,b,0,.45,.19,.43,.36,.41);mesh(small,toon('#ffffff',{transparent:true,opacity:.55}),b,-.26,.93,.32,.12,.07,.06).rotation.z=.5;
 const eyes=two(s=>{const e=new T.Group;e.position.set(s*.22,.69,.5);b.add(e);const o=new T.Group;e.add(o);mesh(small,dark,o,0,0,0,.09,.125,.06);mesh(small,white,o,.03,.05,.05,.034,.042,.02);mesh(small,white,o,-.03,-.045,.052,.017);const c=mesh(kit.geo('ptShut',()=>new T.TorusGeometry(.085,.02,6,14,PI)),dark,e,0,-.02,.03);return{o,c}});
 two(s=>mesh(small,pink,b,s*.41,.53,.41,.075,.05,.04));
 const smile=mesh(kit.geo('ptSmile',()=>new T.TorusGeometry(.085,.02,6,14,PI)),dark,b,0,.57,.6);smile.rotation.z=PI;const mouth=new T.Group;mouth.position.set(0,.5,.575);b.add(mouth);mesh(small,flat('#5b1230'),mouth,0,0,0,.13,.15,.07);mesh(small,toon('#ff6f91'),mouth,0,-.06,.035,.085,.06,.045);
 const hands=two(s=>lined(ball,skin,b,s*.62,.46,.16,.15,.15,.15,.03)),feet=two(s=>lined(ball,skin,b,s*.27,.09,.2,.19,.11,.25,.03)),tail=lined(ball,skin,b,0,.36,-.6,.15,.15,.15,.03);
 // نفس الآذان بالرفيق الصغير، بس أكبر.
 const F=2.3,y=v=>.58+(v-.2)*F,e=(G,m,x,v,z,a,h=a,d=a,line=0)=>line?lined(G,m,b,x*F,y(v),z*F,a*F,h*F,d*F,.03):mesh(G,m,b,x*F,y(v),z*F,a*F,h*F,d*F),wings=[];
 if(petk==='cat'||petk==='tail')two(s=>{e(cone,skin,s*.14,.42,0,.08,.17,.06,1).rotation.z=-s*.3;e(cone,pink,s*.14,.41,.03,.045,.1,.035).rotation.z=-s*.3});
 else if(petk==='bear')two(s=>{e(ball,skin,s*.17,.38,0,.085,.085,.06,1);e(ball,pink,s*.17,.38,.035,.05,.05,.04)});
 else if(petk==='bunny')two(s=>{e(ball,skin,s*.09,.5,0,.05,.17,.04,1).rotation.z=-s*.15;e(ball,pink,s*.09,.5,.025,.027,.11,.03)});
 else if(petk==='unicorn')e(cone,gold,0,.49,.05,.05,.24,.05,1);
 else if(petk==='dragon')two(s=>{e(cone,gold,s*.12,.43,0,.045,.16,.045,1);const w=e(ball,toon('#a32242'),s*.32,.3,-.12,.17,.08,.02);w.rotation.z=s*.5;wings.push([w,s])});
 else if(petk==='wings'||petk==='bee')two(s=>{const w=e(ball,toon('#d8f4ff'),s*.31,.33,-.1,.16,.09,.02);w.rotation.z=s*.5;wings.push([w,s])});
 else if(petk==='crown'||petk==='stars')e(ball,gold,0,.46,0,.07);
 else{e(ball,toon('#99ce61'),.06,.46,0,.1,.035,.055).rotation.z=.5;e(tube,toon('#5a9b3a'),0,.42,0,.014,.07,.014)}
 if(grow>0){two(s=>{const c=e(cone,toon('#ff4fa3'),.17+s*.055,.38,.1,.045,.09,.03);c.rotation.z=s*PI/2});e(small,gold,.17,.38,.12,.02)}
 if(grow>1){const t=mesh(kit.geo('ptScarf',()=>new T.TorusGeometry(.575,.085,8,30).rotateX(PI/2)),gold,b,0,.36,0);t.scale.z=1.02;lined(kit.slab(.18,.09,.32,.05,.02),gold,b,.24,.35,.62,1,1,1,.02)}
 if(grow>2)mesh(ball,toon('#ff4f7f'),b,0,.52,-.4,.6,.5,.3);
 if(grow>3)for(let i=0;i<6;i++){const a=i/6*TAU;e(cone,gold,Math.cos(a)*.11,.47,Math.sin(a)*.11,.035,.12,.035)}
 const f={g,b,lift,size:1+Math.max(0,Math.min(4,grow|0))*.08};g.scale.setScalar(f.size);
 // o: act الحركة وk وين وصلت، run يمشي، joy ينط من الفرح، shut مغمض، open حلجه، squash مضغوط، lean يرجع ورا.
 f.pose=(t,{act='',k=0,run=0,joy=0,shut=false,open=0,squash=0,lean=0,wave=0}={})=>{
  let x=0,up=0,rx=-lean,ry=0,rz=0,sq=squash+Math.sin(t*2.6)*.05,h=[[0,0,0,1],[0,0,0,1]],kick=0;const both=(a,b,c,s=1)=>{h=two(q=>[q*a,b,c,s])},E=ease(Math.min(1,k));
  if(run){up=Math.abs(Math.sin(t*12))*.2*run;rz=Math.sin(t*12)*.08*run;kick=run;both(.02,.08*Math.sin(t*12),.1)}
  if(joy){up=Math.max(up,Math.abs(Math.sin(t*8))*.34*joy);both(.1,.5*joy,.05,1.1)}
  if(wave)h[1]=[.1,.55+Math.sin(t*12)*.08,.1,1.15];
  if(act==='five'){const p=Math.min(1,k*4,(1-k)*5);h[1]=[.12*p,.5*p,.42*p,1+p*.6];sq-=p*.1}
  else if(act==='jump'){up=hump(k)*1.35;sq+=k<.12||k>.9?.35:-.3;both(.05,.5*hump(k),.05)}
  else if(act==='sit'){const p=Math.min(1,k*5,(1-k)*5);up=-.12*p;sq+=.45*p;kick=-1.2*p;both(.02,-.12*p,.12*p)}
  else if(act==='roll'){const p=hump(k);x=p*1.05;rz=-p*TAU;up=.05*p}
  else if(act==='spin'){ry=E*TAU*2;up=hump(k)*.25;both(.14*hump(k),.12,0,1.1)}
  else if(act==='dance'){const a=k*PI*8;x=Math.sin(a/2)*.32;rz=Math.sin(a/2)*.26;up=Math.abs(Math.sin(a))*.2;h=[[-.05,.55*Math.max(0,Math.sin(a/2)),.1,1.1],[.05,.55*Math.max(0,-Math.sin(a/2)),.1,1.1]]}
  else if(act==='flip'){up=hump(k)*1.55;rx=-E*TAU;sq+=k<.1||k>.92?.35:0}
  else if(act==='fly'){const p=hump(k);x=Math.sin(k*TAU)*1.1;up=p*1.5+Math.sin(k*TAU*2)*.12;rx=.55*p;rz=-Math.cos(k*TAU)*.35*p;both(.3*p,.18*p,.05,1.2)}
  else if(act==='shake'){rz=Math.sin(k*48)*.22*(1-k);ry=Math.sin(k*40)*.3*(1-k)}
  else if(act==='gulp'){open=k<.25?k*4:Math.abs(Math.sin(k*PI*6))*.75*(1-k*.5);sq+=Math.sin(k*PI*6)*.12}
  if(act==='dance'||act==='spin'||joy>.4)shut=true;
  lift.position.set(x,.58+up,0);lift.rotation.set(rx,ry,rz);b.scale.set(1+sq*.22,1-sq*.26,1+sq*.22);
  hands.forEach((m,i)=>{const s=i?1:-1,q=h[i];m.position.set(s*.62+q[0],.46+q[1],.16+q[2]);m.scale.setScalar(.15*q[3])});feet.forEach((m,i)=>{m.position.set((i?1:-1)*.27,.09+(kick>0?Math.max(0,Math.sin(t*12+i*PI))*.14*kick:0),.2+(kick>0?Math.sin(t*12+i*PI)*.16*kick:-kick*.2))});
  tail.position.x=Math.sin(t*(joy||wave||act?14:4))*.09;tail.position.z=-.6;const lid=!shut&&t%3.6<.13;for(const q of eyes){q.o.visible=!shut;q.o.scale.y=lid?.12:1;q.c.visible=shut}
  mouth.visible=open>.06;mouth.scale.set(.75+open*.5,Math.max(.1,open*1.25),1);smile.visible=!mouth.visible;for(const [w,s] of wings)w.rotation.z=s*(.5+Math.sin(t*(up>.1||act==='fly'?26:5))*.35)
 };
 return f
}
