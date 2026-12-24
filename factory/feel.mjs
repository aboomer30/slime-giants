// ملمس وصوت كل سلايم. الأصوات تنصنع بالجهاز نفسه، بدون ملفات.
// الرقم الأول قوة الرجوع، والثاني الثقل، والثالث لوين ينمط، والرابع كم يبقى مكان الإصبع.
export const FEEL={classic:[140,9,1.3,0],jelly:[190,4.5,1.3,0],stretchy:[55,6,2.6,0],butter:[95,20,1.2,.55],fluffy:[110,13,1.1,.2],cloud:[100,13,1.2,.4],snow:[120,15,1,.35],crunchy:[150,12,1,.15],clear:[150,7,1.4,0]};
export const feelOf=t=>FEEL[t]||FEEL.classic;
// السلايم الشفاف والجيلي والمنشط أبو فقاعات: فقاعات تنفقع.
export const popsOf=s=>s.t==='clear'||s.t==='jelly'||s.ac==='bub';
const BELL=[1319,1568,1760,2093,2349,2637],SOFT=[659,784,880,1047,1175],rnd=(a,b)=>a+Math.random()*(b-a);
export function openFeel(audio){
 const sung=[];let noise=null,last=-99;
 function hiss(ac,at,dur,type,f0,f1,q,vol){
  if(noise?.sampleRate!==ac.sampleRate){noise=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);const d=noise.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}
  const s=ac.createBufferSource(),b=ac.createBiquadFilter(),g=ac.createGain();s.buffer=noise;b.type=type;b.Q.value=q;b.frequency.setValueAtTime(f0,at);b.frequency.exponentialRampToValueAtTime(f1,at+dur);
  g.gain.setValueAtTime(0,at);g.gain.linearRampToValueAtTime(vol,at+Math.min(.012,dur*.3));g.gain.exponentialRampToValueAtTime(.0001,at+dur);s.connect(b);b.connect(g);g.connect(ac.destination);s.start(at,rnd(0,.6));s.stop(at+dur+.02)
 }
 function tone(ac,at,dur,f0,f1,vol,type='sine'){
  const o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.setValueAtTime(f0,at);o.frequency.exponentialRampToValueAtTime(f1,at+dur*.8);
  g.gain.setValueAtTime(0,at);g.gain.linearRampToValueAtTime(vol,at+.008);g.gain.exponentialRampToValueAtTime(.0001,at+dur);o.connect(g);g.connect(ac.destination);o.start(at);o.stop(at+dur+.02)
 }
 // k: من ٠ إلى ١، كم مشدود.
 const VOICES={
  crunchy(ac,t,a,k){const n=a==='drag'?3:7;for(let i=0;i<n;i++)hiss(ac,t+i*rnd(.009,.024),rnd(.012,.03),'highpass',rnd(1800,4200),rnd(1500,3000),.8,rnd(.1,.24));if(a==='poke')hiss(ac,t,.08,'bandpass',900,500,1,.16)},
  snow(ac,t,a,k){hiss(ac,t,a==='drag'?.07:.15,'bandpass',rnd(1300,1700),rnd(700,900),2.4,.3);if(a!=='drag')hiss(ac,t+.05,.1,'bandpass',2100,1200,3,.17)},
  fluffy(ac,t,a,k){hiss(ac,t,a==='drag'?.1:.26,'lowpass',a==='drag'?900:1500,320,.4,a==='drag'?.2:.22);if(a==='snap')tone(ac,t,.16,210,330,.05)},
  cloud(ac,t,a,k){hiss(ac,t,a==='drag'?.14:.42,'lowpass',a==='drag'?600:950,190,.3,a==='drag'?.22:.24)},
  butter(ac,t,a,k){tone(ac,t,a==='drag'?.09:.2,a==='snap'?120:190,a==='snap'?170:85,a==='drag'?.05:.11);hiss(ac,t,.12,'lowpass',520,240,.6,.15)},
  jelly(ac,t,a,k){const n=a==='drag'?1:4;for(let i=0;i<n;i++)tone(ac,t+i*.065,.1,(a==='drag'?240+k*220:290)*(i%2?1.32:1),(i%2?300:390),.085/(1+i*.45),'triangle')},
  clear(ac,t,a,k){tone(ac,t,a==='drag'?.07:.13,a==='snap'?620:330,a==='snap'?250:720,.075);if(a==='poke')hiss(ac,t,.05,'bandpass',1700,900,4,.1)},
  stretchy(ac,t,a,k){if(a==='drag')tone(ac,t,.1,150+k*430,172+k*470,.055,'triangle');else if(a==='snap'){tone(ac,t,.09,640,140,.1,'triangle');[0,1,2].forEach(i=>tone(ac,t+.07+i*.075,.1,170-i*14,235-i*16,.08/(1+i*.6),'triangle'))}else tone(ac,t,.12,190,130,.08,'triangle')},
  glitter(ac,t,a,k){const n=a==='drag'?1:4;for(let i=0;i<n;i++){const f=BELL[Math.floor(rnd(0,6))];tone(ac,t+i*.045,.24,f,f,.026,'triangle')}if(a==='poke')VOICES.classic(ac,t,a,k)},
  pearl(ac,t,a,k){const f=SOFT[Math.floor(a==='drag'?k*4.9:rnd(0,5))];tone(ac,t,.34,f,f,.05);if(a!=='drag')tone(ac,t+.07,.36,f*1.5,f*1.5,.03)},
  glow(ac,t,a,k){const f=a==='drag'?196+k*200:a==='snap'?392:262;tone(ac,t,.3,f,f*1.02,.055);tone(ac,t,.3,f*1.5,f*1.52,.03)},
  classic(ac,t,a,k){if(a==='drag')return hiss(ac,t,.06,'bandpass',480+k*500,330,3,.17);hiss(ac,t,.11,'bandpass',a==='snap'?500:1100,a==='snap'?1300:380,3,.24);tone(ac,t,.09,a==='snap'?170:240,a==='snap'?330:120,.08)}
 };
 const pop=(ac,t)=>{tone(ac,t,.06,rnd(420,560),rnd(1100,1500),.1);hiss(ac,t,.03,'highpass',2400,1800,.7,.08)};
 return{sung,
  // a: poke لمسة، drag سحب، snap رجعة، pop فقاعة.
  sing(type,a,k=0){
   const now=performance.now();if(a==='drag'&&now-last<78)return;last=now;const v=VOICES[type]?type:'classic';sung.push(a==='pop'?a:v+':'+a);if(sung.length>60)sung.shift();
   const ac=audio?.();if(!ac)return;try{a==='pop'?pop(ac,ac.currentTime):VOICES[v](ac,ac.currentTime,a,Math.min(1,k))}catch{}
  }}
}
