// موسيقى خلفية للكشتة: ثلاث مقطوعات من عندنا (scripts/music/kashta.py)، كل وحدة تلف بدون قطعة، والانتقال بينهم ناعم. tests/winter.mjs يفحصها.
// [طول الدورة بالثواني]. الملف قبل الدورة وبعدها فيه M ثانية زيادة، عشان المتصفحات اللي تزيح بداية mp3.
export const TUNES={day:35.5556,night:43.6364,dawn:38.4},M=.25,LOUD=.34;
const FADE=1.1;
export function makeMusic(audio,get=n=>fetch(new URL(`./music/${n}.mp3`,import.meta.url)).then(r=>r.ok?r.arrayBuffer():Promise.reject(r.status))){
 let on=false,want='',a=null,now=null,dead=false;const got=new Map,left=new Map;// got: المقطوعة المفكوكة، left: وين وقفت
 const load=(n,c)=>{if(got.has(n))return;got.set(n,null);get(n).then(b=>new Promise((ok,no)=>{const p=c.decodeAudioData(b,ok,no);p?.then?.(ok,no)})).then(b=>{if(!dead&&got.has(n))got.set(n,b)}).catch(()=>{if(!dead)setTimeout(()=>{if(got.get(n)===null)got.delete(n)},8000)})};
 const end=(fade=FADE)=>{if(!now)return;const {s,g,n,t0,at}=now;now=null;try{const t=a.currentTime;left.set(n,(at+t-t0)%TUNES[n]);g.gain.cancelScheduledValues(t);g.gain.setTargetAtTime(0,t,fade/4);s.stop(t+fade)}catch{}};
 const begin=(n,b)=>{const s=a.createBufferSource(),g=a.createGain(),t=a.currentTime,at=left.get(n)||0;s.buffer=b;s.loop=true;s.loopStart=M;s.loopEnd=M+TUNES[n];g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(LOUD,t+FADE);s.connect(g);g.connect(a.destination);s.onended=()=>{try{g.disconnect()}catch{}};s.start(t,M+at);now={s,g,n,t0:t,at}};
 return{
  get on(){return on},get tune(){return now?.n||''},get ready(){return[...got].filter(x=>x[1]).map(x=>x[0])},
  // next: اللي بعدها، تتحمّل من بدري. ما نخلي بالذاكرة غيرهم.
  play(v,n,next=''){on=!!v&&!!TUNES[n];want=n;for(const k of got.keys())if(k!==n&&k!==next&&k!==now?.n)got.delete(k);if(a&&on){load(n,a);if(next&&got.get(n))load(next,a)}},
  // تنادى كل إطار: إذا انكتم الصوت أو طلع من الصفحة توقف، وترجع من نفس مكانها.
  step(){const c=audio?.();if(!c||!on)return end(c?FADE:.05);if(c!==a){now=null;got.clear();a=c;load(want,a);return}if(now?.n===want)return;const b=got.get(want);if(!b)return load(want,a);end();begin(want,b)},
  stop(){dead=true;on=false;end(.5);got.clear();left.clear()}
 }
}
