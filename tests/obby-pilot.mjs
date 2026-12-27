// لاعب آلي: يمشي الطريق بنفس أزرار اللاعب. slip يخلي توقيته غير دقيق.
import {at,fistAt,jetAt,hill,RUN,GRAV,FIST,JET,R} from '../obby/world.mjs';
export function pilot(w,{boost=true,slip=0,rand=Math.random}={}){
 let hold=0,late=0,node=-1;
 return dt=>{
  const p=w.p,i=w.node,o=w.path[i],n=w.path[Math.min(i+1,w.path.length-1)],here=at(o,w.t);
  if(p.dead||p.load>0||p.fly)return[0,0,false];
  if(o.lift&&p.ground===i&&o.k<1)return[0,0,false];
  if(node!==i){node=i;late=rand()*slip;hold=rand()*slip*3}
  if(hold>0&&p.ground>=0&&!o.fade&&!o.spin){hold-=dt;return[0,0,false]}
  if(o.goal){const d=Math.hypot(o.x-p.x,o.z-p.z)||1;return[(o.x-p.x)/d,(o.z-p.z)/d,false]}
  const gap=Math.hypot(n.x-p.x,n.z-p.z),q={...at(n,w.t+Math.min(.7,gap/RUN))};
  // تحت القبضة خطر، فالنزول على أول الجسر.
  if((n.fists||n.jets)&&p.ground!==i+1){if(n.d>n.w)q.z+=n.d/2-1.4;else q.x-=n.w/2-1.4}
  // على شي طويل: امش لآخره أول، وبعدها لف للمنصة الجاية.
  if(p.ground===i&&o.kind==='box'&&o.d>o.w*1.8&&n.z<here.z-o.d/2&&p.z>here.z-o.d/2+.8){q.x=here.x;q.z=here.z-o.d/2+.3}
  const dx=q.x-p.x,dz=q.z-p.z,d=Math.hypot(dx,dz)||1,ux=dx/d,uz=dz/d;
  if(p.ground<0){
   // بالجو: امش للمنصة، ونطة السلايم إذا بتنزل قبلها.
   const drop=p.y-q.y,fall=(p.vy+Math.sqrt(Math.max(0,p.vy*p.vy+2*GRAV*drop)))/GRAV,reach=(n.kind==='disc'?n.r:Math.min(n.w,n.d)/2)-.1;
   const short=d-reach>Math.max(0,fall)*RUN*.96||drop<0&&p.vy<=0;
   return[ux*Math.min(1,d/.6),uz*Math.min(1,d/.6),boost&&p.boost&&p.vy<1.5&&short]
  }
  // قبضة قدام: وقف لين ترتفع.
  for(const [x,z,shift] of [...(o.fists||[]),...(n.fists||[])]){
   const ahead=(x-p.x)*ux+(z-p.z)*uz,side=Math.abs((x-p.x)*uz-(z-p.z)*ux);
   if(side<2.2&&ahead>-FIST.w/2-.5&&ahead<FIST.w/2+1.4){
    const inside=ahead<FIST.w/2+.3,need=(ahead+FIST.w/2+.7)/RUN+.05,k=Math.ceil(need/.05);let bad=false;
    for(let j=0;j<=k;j++)if(['slam','rest'].includes(fistAt(shift,w.t+j*.05).mode)||fistAt(shift,w.t+j*.05).y<2&&fistAt(shift,w.t+j*.05).mode==='lift')bad=true;
    if(bad&&!inside)return[0,0,false]
   }
  }
  // نافورة لافا: وقف قبلها لين تنزل.
  for(const [x,z,shift] of [...(o.jets||[]),...(n.jets||[])]){
   const ahead=(x-p.x)*ux+(z-p.z)*uz,side=Math.abs((x-p.x)*uz-(z-p.z)*ux),near=JET.r+R*.6+.1;
   if(side<near&&ahead>-near&&ahead<near+.9){let bad=false;const need=(ahead+near)/RUN+.08;for(let j=0;j<=need;j+=.05)if(jetAt(shift,w.t+j).h>.05)bad=true;if(bad&&ahead>near)return[0,0,false]}
  }
  // العصا: لف حول العمود، ونط لما تقرب.
  if(o.spin){
   const [l,v]=o.spin,rx=p.x-here.x,rz=p.z-here.z,r=Math.hypot(rx,rz),me=Math.atan2(rz,rx),g=((me-w.t*v)*Math.sign(v)%Math.PI+Math.PI)%Math.PI,soon=(g*r-R-.2)/(Math.abs(v)*Math.max(r,.3));
   const tx=n.x-here.x,tz=n.z-here.z,tl=Math.hypot(tx,tz),along=(rx*tx+rz*tz)/tl;let gx=ux,gz=uz;
   if(along<.6){const px=here.x-tz/tl*2.1-p.x,pz=here.z+tx/tl*2.1-p.z,pl=Math.hypot(px,pz)||1;gx=px/pl;gz=pz/pl}
   if(r<l+.5&&soon<.2)return[gx,gz,true];
   if(along<.6)return[gx,gz,false]
  }
  const ex=p.x+ux*.32,ez=p.z+uz*.32,edge=!w.inside(o,here,ex,ez,.1);
  if(!edge)return[ux,uz,false];
  // على الحافة: انتظر المنصة المتحركة لين تقرب.
  if(n.move){const at2=at(n,w.t+.6),far=Math.hypot(at2.x-p.x,at2.z-p.z)-(n.kind==='disc'?n.r:1.5);if(far>3.4||at2.y-p.y>1.5)return[0,0,false]}
  if(n.spin){const [,v]=n.spin,a=(w.t+.75)*v,me=Math.atan2(p.z-n.z,p.x-n.x),g=((me-a)*Math.sign(v)%Math.PI+Math.PI)%Math.PI;if(g<.9)return[0,0,false]}
  if(late>0&&!o.fade){late-=dt;return[ux*.15,uz*.15,false]}
  return[ux,uz,true]
 }
}
