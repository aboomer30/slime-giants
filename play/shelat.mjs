// شيلة الكشتة: لحن من عندنا، مو مأخوذ من أحد. طبل وصفقة وكورال رجال بحروف بدون كلام، كله ينعمل من المتصفح. tests/winter.mjs يفحصها.
// السلم: الثانية فيها ربع تون، نفس روح البيات.
export const STEP=[0,1.5,3,5,7,8,10,12],BASE=130.81,EIGHTH=.285;
const V={a:[720,1180,2550],o:[430,820,2550],e:[480,1900,2550]};
// كل مازورة ثمان دقات: [درجة السلم (أو -1 سكتة)، كم دقة، الحرف].
export const TUNE=[
 [[4,1,'a'],[4,1,'a'],[4,1,'e'],[3,1,'a'],[2,2,'o'],[3,2,'a']],[[4,1,'e'],[3,1,'a'],[2,1,'a'],[1,1,'e'],[0,3,'o'],[-1,1]],
 [[4,1,'a'],[4,1,'a'],[5,1,'e'],[4,1,'a'],[3,2,'o'],[2,2,'a']],[[3,1,'e'],[2,1,'a'],[1,1,'a'],[1,1,'e'],[0,3,'o'],[-1,1,'hey']],
 [[6,2,'e'],[5,1,'a'],[4,1,'a'],[5,2,'o'],[4,2,'a']],[[4,1,'a'],[3,1,'a'],[4,1,'e'],[5,1,'a'],[4,3,'o'],[-1,1]],
 [[6,1,'e'],[6,1,'e'],[5,1,'a'],[4,1,'a'],[3,2,'o'],[4,2,'a']],[[3,1,'a'],[2,1,'a'],[1,1,'e'],[1,1,'a'],[0,3,'o'],[-1,1,'hey']]
];
export const DRUM=['D','t','C','D','D','t','C','t'];
export function makeShelat(audio){
 let on=false,next=0,beat=0,bus=null,a=null,noise=null,soft=1,live=[];
 const keep=(o,t,len)=>{o.start(t);o.stop(t+len);live.push(o);if(live.length>160)live=live.slice(-120)};
 const env=(t,len,vol,rise=.012)=>{const g=a.createGain();g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+rise);g.gain.setValueAtTime(vol,t+Math.max(rise,len*.7));g.gain.exponentialRampToValueAtTime(.0001,t+len);g.connect(bus);return g};
 const hiss=(t,f,len,vol)=>{if(!noise||noise.sampleRate!==a.sampleRate){noise=a.createBuffer(1,Math.floor(a.sampleRate*.25),a.sampleRate);const d=noise.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}const s=a.createBufferSource(),q=a.createBiquadFilter(),g=a.createGain();s.buffer=noise;q.type='bandpass';q.frequency.value=f;q.Q.value=1.1;g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.0001,t+len);s.connect(q);q.connect(g);g.connect(bus);keep(s,t,len+.02)};
 const thump=(t,v)=>{const o=a.createOscillator(),g=a.createGain();o.type='sine';o.frequency.setValueAtTime(140,t);o.frequency.exponentialRampToValueAtTime(48,t+.16);g.gain.setValueAtTime(.5*v,t);g.gain.exponentialRampToValueAtTime(.0001,t+.3);o.connect(g);g.connect(bus);keep(o,t,.32)};
 // الكورال: ثلاث أصوات قريبة من بعض، تمر على فلاتر تخليها حرف.
 const sing=(t,f,len,vowel,vol)=>{const g=env(t,len,vol,.035),mix=a.createGain();mix.gain.value=1;for(const [i,F] of V[vowel].entries()){const q=a.createBiquadFilter();q.type='bandpass';q.frequency.value=F;q.Q.value=[6,9,10][i];const k=a.createGain();k.gain.value=[1,.55,.25][i];mix.connect(q);q.connect(k);k.connect(g)}
  for(const [d,v] of [[-9,.5],[8,.5],[-1200,.35]]){const o=a.createOscillator(),k=a.createGain();o.type='sawtooth';o.frequency.setValueAtTime(f*.975,t);o.frequency.exponentialRampToValueAtTime(f,t+.06);o.detune.value=d;k.gain.value=v;o.connect(k);k.connect(mix);keep(o,t,len+.03)}};
 // كل دقة: الطبل والصفقة، وأول كل درجة صوتها.
 const tick=(t,n)=>{
  const bar=Math.floor(n/8),e=n%8,intro=bar===0,h=DRUM[e];if(h==='D')thump(t,e?0.75:1);else if(h==='C'){hiss(t,1500,.09,.34);hiss(t+.014,1900,.09,.26)}else hiss(t,3400,.04,.1);
  if(intro)return;const B=TUNE[(bar-1)%TUNE.length];let k=0;for(const [d,len,v] of B){if(k===e){if(d>=0)sing(t,BASE*2**(STEP[d]/12),len*EIGHTH*.94,v,.5);else if(v==='hey'){sing(t,BASE*2,EIGHTH*.7,'e',.5);hiss(t,1400,.1,.3)}}k+=len}
 };
 const hush=()=>{for(const o of live)try{o.stop()}catch{}live=[];next=0};
 return{
  get on(){return on},get beat(){return next?beat:-1},
  play(v,quiet=false){soft=quiet?.55:1;if(bus&&a)bus.gain.setTargetAtTime(.16*soft,a.currentTime,.2);if(on===v)return;on=v;if(!v)hush();else beat=0},
  // تنادى كل إطار: تجهز الدقات الجاية قبل وقتها بشوي، وإذا انكتم الصوت توقف.
  step(){if(!on)return;const c=audio?.();if(!c){next=0;return}try{if(c!==a||!bus){a=c;bus=a.createGain();bus.gain.value=.16*soft;bus.connect(a.destination);noise=null}const now=a.currentTime;if(!next||next<now-.05)next=now+.06;while(next<now+.28){tick(next,beat++);next+=EIGHTH}}catch{next=0}},
  stop(){on=false;hush();try{bus?.disconnect()}catch{}bus=null}
 }
}
