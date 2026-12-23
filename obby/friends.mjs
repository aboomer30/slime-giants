// اللعب مع الربع: الاتصال بغرفة السباق ومكان كل لاعب. بدون رسم.
import {at} from './world.mjs';
export const COLORS=['#ffd23f','#5ef0bf','#ff9ecb','#8fe3ff'],PHRASES=['يلا!','كفو!','انتظرني','الحقني!','هههه','حظ أوفر','شكراً','باي'];
export const WHY={old:'واحد من ربعك لعبته قديمة. خله يحدّثها، وبعدها اختاروا المرحلة.',missing:'ما لقينا غرفة بهالرقم. تأكد منه واكتبه مرة ثانية.',full:'الغرفة فيها 4 لاعبين، ما فيها مكان.',slow:'جرّبت أرقام واجد. انتظر دقيقة وحاول.',busy:'الغرف كلها مشغولة. جرّب بعد شوي.',rest:'خلص اللعب الجماعي لليوم. يرجع الساعة 3 الفجر، وتقدر تلعب بروحك الحين.',denied:'ما تقدر تدخل هالغرفة.',check:'ما قدرنا نتأكد من حسابك. اضغط «زامن الآن» من «حسابي» وجرّب.',net:'ما ضبط الاتصال. تأكد من النت وجرّب.',removed:'صاحب الغرفة طلّعك منها.',expired:'طوّلت برا الغرفة، بس تقدر ترجع لها.',badNick:'اللقب من حرفين إلى 12 حرف، بدون أرقام.',taken:'اللقب مستخدم بالغرفة. اختار غيره.'};
export const digits=v=>String(v).replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[۰-۹]/g,d=>'۰۱۲۳۴۵۶۷۸۹'.indexOf(d)).replace(/\D/g,'').slice(0,4);
export function makeLink({url,hello,heard,Socket=WebSocket}){
 let ws=null,sid='',want=null,off=false,tries=0,beat=0,last=0,again=0,late=0,looking=true;
 const now=()=>performance.now(),put=(t,d)=>{if(ws?.readyState!==1)return false;ws.send(JSON.stringify({t,...d}));return true};
 const drop=()=>{const w=ws;ws=null;clearTimeout(late);if(w){w.onclose=w.onmessage=w.onerror=null;try{w.close()}catch{}}};
 const over=(reason,t='error',go)=>{sid='';want=null;clearTimeout(again);drop();heard(go?{t,reason,go}:{t,reason})};
 const retry=()=>{drop();if(off)return;if(!sid)return over('net');if(++tries>9)return over('net','end');heard({t:'lost'});clearTimeout(again);again=setTimeout(join,Math.min(5000,350*2**(tries-1)))};
 function join(){
  if(off)return;drop();let w;try{w=ws=new Socket(url)}catch{return retry()}last=now();late=setTimeout(retry,9000);
  w.onclose=w.onerror=retry;
  w.onmessage=e=>{
   last=now();if(e.data==='pong')return;let d;try{d=JSON.parse(e.data)}catch{return}
   if(d.t==='hi')return put(sid?'resume':want?.t,sid?{sid}:want?.d);
   if(d.t==='room'){clearTimeout(late);tries=0;sid=d.sid;want=null;if(!looking)put('away',{on:true});return heard(d)}
   if(d.t==='end')return over(d.reason,'end');
   if(d.t==='error'&&!sid)return over(d.reason,'error',d.go);
   heard(d)
  }
 }
 const pulse=setInterval(()=>{if(!sid||ws?.readyState!==1)return;if(now()-last>23000)return retry();try{++beat%3?ws.send('ping'):put('up')}catch{}},10000);
 return{put,listen(f){heard=f},
  async enter(t,d){if(want||sid)return;const mine=want={t,d};let me;try{me=await hello()}catch{if(want===mine){want=null;heard({t:'error',reason:'check'})}return}if(off||want!==mine)return;mine.d={...me,...d};tries=0;join()},
  leave(){put('bye');sid='';want=null;clearTimeout(again);drop()},
  // التلفون انقفل أو رجع: نتأكد إن الاتصال للحين حي.
  look(on){looking=on;if(!sid)return;if(!on)return put('away',{on:true});if(ws?.readyState!==1)return retry();put('away',{on:false});const mark=last;setTimeout(()=>{if(looking&&sid&&last===mark)retry()},3000)},
  close(){off=true;clearInterval(pulse);this.leave()}}
}
// مكان لاعب ثاني من آخر رسايله، متأخر شوي عشان تطلع حركته ناعمة.
export const pack=w=>{const p=w.p;return[Math.round(w.t*100),Math.round(p.x*100),Math.round(p.y*100),Math.round(p.z*100),Math.round(Math.atan2(Math.sin(p.face),Math.cos(p.face))*100),w.node,(p.ground<0?1:0)|(p.dead?2:0)|(p.boost?0:4)]};
export class Track{
 constructor(){this.q=[];this.lag=null;this.node=0}
 add(d,now){
  const s={t:d[0]*10,x:d[1]/100,y:d[2]/100,z:d[3]/100,face:d[4]/100,node:d[5],air:!!(d[6]&1),dead:!!(d[6]&2),slime:!!(d[6]&4)},l=this.q.at(-1),lag=now-s.t;
  this.node=s.node;if(this.lag===null||Math.abs(lag-this.lag)>1500){this.lag=lag;this.q=[]}else{this.lag=Math.min(this.lag+1,lag);if(l&&s.t<=l.t)return;if(l&&s.t-l.t>260)this.q.push({...l,t:s.t-125})}
  this.q.push(s);if(this.q.length>16)this.q.shift()
 }
 get(w,now){
  const q=this.q;if(!q.length)return null;const t=now-this.lag-190;while(q.length>1&&q[1].t<=t)q.shift();
  // اللي واقف على منصة متحركة يتحرك معاها بوقتي أنا.
  const put=s=>{const o=!s.air&&w.path[s.node];if(!o?.move)return s;const a=at(o,s.t/1000),b=at(o,w.t);return{...s,x:s.x+b.x-a.x,y:s.y+b.y-a.y,z:s.z+b.z-a.z}};
  const a=put(q[0]);if(q.length<2)return{...a,vx:0,vy:0,vz:0};const b=put(q[1]),span=(b.t-a.t)/1000,k=Math.max(0,Math.min(1,(t-a.t)/(b.t-a.t))),far=Math.hypot(b.x-a.x,b.y-a.y,b.z-a.z)>5;
  if(far)return{...(k<.5?a:b),vx:0,vy:0,vz:0};
  return{x:a.x+(b.x-a.x)*k,y:a.y+(b.y-a.y)*k,z:a.z+(b.z-a.z)*k,face:a.face+Math.atan2(Math.sin(b.face-a.face),Math.cos(b.face-a.face))*k,vx:(b.x-a.x)/span,vy:(b.y-a.y)/span,vz:(b.z-a.z)/span,air:a.air||b.air,dead:a.dead,slime:b.slime,node:a.node}
 }
}
