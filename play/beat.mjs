// إيقاع السلايم: ثلاث طبول، الكورة تنزل واللحن يطلع من ضغطة الطفل. القواعد بدون شاشة، والرسم والصوت تحت.
import {HUES,dark,rr,dot,star,face} from './art.mjs';
const TAU=Math.PI*2,clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export const BEAT=.64,LEAD=1.9,EARLY=.24,LATE=.28,FEVER=16;
// ربع نغمة لكل خطوة: الأغنية تبدأ هادية وتتحمس، وكل جملة لحن تتكرر عشان الأذن تحفظها.
const SHAPES=[
 [[1,0,0,0,1,0,0,0],[1,0,0,0,1,0,0,0]],
 [[1,0,1,0,1,0,0,0],[1,0,1,0,1,0,1,0],[1,0,0,0,1,0,1,0]],
 [[1,0,1,1,1,0,1,0],[1,1,1,0,1,0,1,0],[1,0,1,0,1,1,1,0],[1,0,1,1,1,0,0,0]]];
export const LANES=['#ff5f7e','#ffcf33','#3fc3ff'],SCALE=[0,2,4,7,9,12,14,16,19];
export class Beat{
 constructor(rand=Math.random,secs=60,stage=null){this.stage=stage;this.rand=rand;this.secs=secs;this.t=-1.2;this.notes=[];this.bar=0;this.score=0;this.combo=0;this.best=0;this.hits=0;this.missed=0;this.fever=0;this.over=false;this.beat=-2;this.motif=null;this.count=0;this.fill(6)}
 // جملة من مقياسين، ثم نفسها، ثم جواب، ثم ترجع.
 phrase(level){
  const r=this.rand,deg=[],bars=[];let d=2+Math.floor(r()*5);
  for(let b=0;b<2;b++){const shape=SHAPES[level][Math.floor(r()*SHAPES[level].length)];bars.push(shape.map(on=>{if(!on)return -1;d=clamp(d+[-2,-1,-1,0,1,1,2,3,-3][Math.floor(r()*9)],0,8);return d}))}
  return bars
 }
 fill(until){
  const L=BEAT*4;while(this.bar*L<until){
   const at=this.bar*L,Q=this.stage,level=Q?Math.min(2,Q.lev+(Q.ramp&&at>this.secs*.55?1:0)):at<13?0:at<34?1:2,part=this.bar%8;
   if(!this.motif||this.lev!==level||part===0){this.lev=level;this.motif=this.phrase(level);this.reply=this.phrase(level)}
   const use=(part>>1)===2?this.reply:this.motif;
   use[part%2].forEach((d,i)=>{if(d<0)return;const t=at+i*BEAT/2;if(t<LEAD-1.2||t>this.secs-.9)return;this.count++;this.notes.push({t,d,lane:Math.floor(d/3),gold:this.count%14===0,s:0})});
   this.bar++
  }
 }
 // أقرب كورة ما انضربت بهالطبل.
 near(lane){let q=null;for(const n of this.notes)if(!n.s&&n.lane===lane&&(!q||Math.abs(n.t-this.t)<Math.abs(q.t-this.t)))q=n;return q}
 hit(lane){
  if(this.over)return null;const n=this.near(lane),off=n?n.t-this.t:9;
  if(off>EARLY||off<-LATE){if(!(off>0&&off<.5))this.combo=Math.floor(this.combo/2);return{k:'air',lane}}
  const a=Math.abs(off),fine=a<.1,p=((fine?15:a<.18?10:6)+(n.gold?25:0)+Math.min(10,Math.floor(this.combo/5)*2))*(this.fever>0?2:1);
  n.s=1;n.at=this.t;this.hits++;this.combo++;this.best=Math.max(this.best,this.combo);this.score+=p;
  const lit=this.fever<=0&&this.combo%FEVER===0;if(lit)this.fever=8;return{k:'hit',lane,n,p,fine,lit}
 }
 step(dt,on=()=>{}){
  if(this.over)return;this.t+=dt;this.fever=Math.max(0,this.fever-dt);this.fill(this.t+LEAD+3);
  const h=Math.floor(this.t/(BEAT/2));while(this.beat<h){this.beat++;on('beat',this.beat)}
  for(const n of this.notes)if(!n.s&&n.t<this.t-LATE){n.s=2;n.at=this.t;this.missed++;this.combo=0;on('miss',n)}
  while(this.notes[0]?.s&&this.notes[0].t<this.t-1)this.notes.shift();
  if(this.t>=this.secs)this.over=true
 }
}
// آلات بسيطة من نفس المتصفح: طبل، طقة، صفقة، ونغمة مرواس ناعمة للحن.
export function band(audio){
 let noise=null;const go=(f,v)=>{const a=audio();if(a)try{f(a,a.currentTime,v)}catch{}};
 const osc=(a,t,type,f0,f1,len,vol)=>{const o=a.createOscillator(),g=a.createGain();o.type=type;o.frequency.setValueAtTime(f0,t);if(f1)o.frequency.exponentialRampToValueAtTime(f1,t+len*.6);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+.006);g.gain.exponentialRampToValueAtTime(.0001,t+len);o.connect(g);g.connect(a.destination);o.start(t);o.stop(t+len+.02)};
 const hiss=(a,t,f,len,vol)=>{if(!noise||noise.sampleRate!==a.sampleRate){noise=a.createBuffer(1,Math.floor(a.sampleRate*.3),a.sampleRate);const d=noise.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}const s=a.createBufferSource(),q=a.createBiquadFilter(),g=a.createGain();s.buffer=noise;q.type='bandpass';q.frequency.value=f;q.Q.value=.9;g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.0001,t+len);s.connect(q);q.connect(g);g.connect(a.destination);s.start(t);s.stop(t+len+.02)};
 return{
  dum:(v=1)=>go((a,t)=>osc(a,t,'sine',150,52,.28,.2*v)),
  tak:(v=1)=>go((a,t)=>{osc(a,t,'triangle',420,260,.07,.05*v);hiss(a,t,2400,.06,.09*v)}),
  clap:()=>go((a,t)=>{hiss(a,t,1500,.1,.14);hiss(a,t+.018,1700,.1,.1)}),
  note:(d,fine=true)=>go((a,t)=>{const f=293.66*2**(SCALE[d]/12);osc(a,t,'triangle',f,0,.42,fine?.17:.11);osc(a,t,'sine',f*2,0,.26,.045);osc(a,t,'sine',170,70,.16,.12)}),
  bass:d=>go((a,t)=>osc(a,t,'triangle',146.83*2**(d/12)/1,0,.5,.07))
 }
}
// الكورة: كل طبل له لون وعلامة، عشان اللي ما يفرق بين الألوان.
function ball(c,x,y,r,lane,gold,t){
 c.fillStyle='#24103c';dot(c,x,y,r+2.5);const col=gold?'#ffd84a':LANES[lane],g=c.createRadialGradient(x-r*.35,y-r*.4,r*.1,x,y,r);g.addColorStop(0,'#fff');g.addColorStop(.32,col);g.addColorStop(1,gold?'#e09a10':dark(col,.25));c.fillStyle=g;dot(c,x,y,r);
 mark(c,x,y+r*.05,r*.5,gold?3:lane,'#fff');if(gold)for(let i=0;i<4;i++){const a=t*3+i*TAU/4;star(c,x+Math.cos(a)*r*1.35,y+Math.sin(a)*r*1.35,r*.24,'#fff6b8')}
}
function mark(c,x,y,r,k,col){c.fillStyle=col;if(k===3)return star(c,x,y,r*1.15,col);c.beginPath();if(k===0){c.moveTo(x,y+r*.9);c.bezierCurveTo(x-r*1.7,y-r*.3,x-r*.7,y-r*1.4,x,y-r*.45);c.bezierCurveTo(x+r*.7,y-r*1.4,x+r*1.7,y-r*.3,x,y+r*.9)}else if(k===1){c.moveTo(x,y-r);c.lineTo(x+r,y+r*.75);c.lineTo(x-r,y+r*.75);c.closePath()}else c.rect(x-r*.8,y-r*.8,r*1.6,r*1.6);c.fill()}
export const drumAt=(W,H,lane)=>{const w=Math.min(W,430),gap=w/3;return{x:W/2+(lane-1)*gap,y:H-Math.min(112,H*.24),r:Math.min(50,gap*.42)}};
const top=(W,H)=>Math.min(120,H*.2);
// المسرح: ستارة سدو، أنوار، وطريق لكل طبل.
export function stageArt(c,W,H,g,t,pulse){
 const hot=g.fever>0,sky=c.createLinearGradient(0,0,0,H);sky.addColorStop(0,hot?`hsl(${t*70%360},70%,34%)`:'#2a1458');sky.addColorStop(.6,hot?`hsl(${(t*70+60)%360},68%,44%)`:'#5a2f94');sky.addColorStop(1,'#1d0d38');c.fillStyle=sky;c.fillRect(0,0,W,H);
 for(let i=0;i<4;i++){const x=W*(.1+i*.27),a=Math.sin(t*.9+i*1.7)*.35;c.save();c.translate(x,-10);c.rotate(a);c.globalAlpha=.1+pulse*.1;c.fillStyle=HUES[(i*2+1)%8];c.beginPath();c.moveTo(-6,0);c.lineTo(6,0);c.lineTo(H*.17,H*.85);c.lineTo(-H*.17,H*.85);c.closePath();c.fill();c.restore()}
 c.globalAlpha=1;
 const n=Math.ceil(W/22);for(const [y,h] of [[0,26]]){c.fillStyle='#b3202f';c.fillRect(0,y,W,h);c.fillStyle='#24103c';c.fillRect(0,y+h-5,W,5);c.fillStyle='#fff';for(let i=0;i<n;i++){const x=i*22+11;c.beginPath();c.moveTo(x-9,y+11);c.lineTo(x,y+3);c.lineTo(x+9,y+11);c.lineTo(x,y+19);c.closePath();c.fill()}c.fillStyle='#ffcf33';for(let i=0;i<n;i++)dot(c,i*22+11,y+11,3)}
 for(let i=0;i<=n;i++){c.fillStyle=HUES[(i+Math.max(0,g.beat>>1))%8];dot(c,i*22,32+Math.sin(i*1.3)*2,3.6+pulse*1.6)}
 const T=top(W,H);for(let l=0;l<3;l++){const s=drumAt(W,H,l),u=W/2+(l-1)*(s.r*1.35),near=g.notes.some(q=>!q.s&&q.lane===l&&q.t-g.t<.3&&q.t-g.t>-.1),q=c.createLinearGradient(0,T,0,s.y);q.addColorStop(0,LANES[l]+'10');q.addColorStop(1,LANES[l]+(near?'90':'48'));c.fillStyle=q;c.beginPath();c.moveTo(u-s.r*.42,T);c.lineTo(u+s.r*.42,T);c.lineTo(s.x+s.r*.92,s.y);c.lineTo(s.x-s.r*.92,s.y);c.closePath();c.fill()}
 c.fillStyle='#8a4f2d';c.fillRect(0,H-34,W,34);c.fillStyle='#b9713f';c.fillRect(0,H-38,W,8);c.fillStyle='#00000022';for(let i=0;i<W;i+=46)c.fillRect(i,H-30,2,30)
}
export function drum(c,W,H,l,t,hit,near,slime){
 const {x,y,r}=drumAt(W,H,l),q=Math.max(0,1-hit*5),h=Math.min(66,H-30-y),col=LANES[l];
 c.fillStyle='#0000003a';dot(c,x,H-30,r*1.05,9);
 // جسم الطبل بحباله
 c.fillStyle='#24103c';c.beginPath();c.moveTo(x-r-3,y);c.lineTo(x-r*.8-3,y+h);c.quadraticCurveTo(x,y+h+18,x+r*.8+3,y+h);c.lineTo(x+r+3,y);c.closePath();c.fill();
 c.fillStyle=col;c.beginPath();c.moveTo(x-r,y);c.lineTo(x-r*.8,y+h-2);c.quadraticCurveTo(x,y+h+14,x+r*.8,y+h-2);c.lineTo(x+r,y);c.closePath();c.fill();
 c.strokeStyle='#fff';c.lineWidth=2.5;c.beginPath();for(let i=0;i<=6;i++)c.lineTo(x-r*.96+i*r*.32,i%2?y+h*.86:y+h*.2);c.stroke();mark(c,x,y+h*.56,r*.24,l,'#24103c');
 c.fillStyle='#24103c';dot(c,x,y,r+4,r*.36+3);c.fillStyle='#f5e2bd';dot(c,x,y+q*3,r,r*.33);c.fillStyle='#fff6df';dot(c,x,y+q*3-2,r*.72,r*.2);
 if(near){c.strokeStyle='#fff';c.lineWidth=5;c.beginPath();c.ellipse(x,y,r+7,r*.4+6,0,0,TAU);c.stroke()}
 if(q){c.globalAlpha=q;c.strokeStyle=col;c.lineWidth=7*q+1;c.beginPath();c.ellipse(x,y,r+10+(1-q)*34,r*.4+8+(1-q)*14,0,0,TAU);c.stroke();c.globalAlpha=1}
}
// كورة بمكانها من الطريق: تكبر كل ما قربت، وتنط لما تنضرب.
export function balls(c,W,H,g,t){
 const T=top(W,H);for(const n of [...g.notes].reverse()){
  if(n.s===1)continue;const s=drumAt(W,H,n.lane),k=1-(n.t-g.t)/LEAD;if(k<0)continue;const e=k<1?k*k*.45+k*.55:k,u=W/2+(n.lane-1)*(s.r*1.35),x=u+(s.x-u)*Math.min(1.1,e),y=T+(s.y-6-T)*Math.min(1.25,e),r=s.r*(.26+.3*Math.min(1.1,e));
  c.globalAlpha=n.s===2?Math.max(0,1-(g.t-n.at)*4):Math.min(1,k*5);ball(c,x,y,r,n.lane,n.gold,t);c.globalAlpha=1
 }
}
export {face}
