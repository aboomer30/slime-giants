// عرض الأزياء: المواضيع واللبس اللي يناسبها، والنجوم، ووقت كل واحد على المسرح. بدون رسم.
// كل موضوع: [الاسم، الصورة، صور الخلفية، لونين، رذاذ، لبس، قبعات، إكسسوارات]. الأسماء من خزانة اللعبة.
export const THEMES=[
 ['sea','🌊',['🐠','🐚','🐙','🌴','⛵'],['#3bb8f0','#0d4f9e'],['#c9f7ff','#8fe6ff'],['wavelet','shark','pirate','frog'],['straw','pirate','duck','cap'],['bubbles','sun','balloon']],
 ['snow','❄️',['⛄','❄️','🎿','🧊','🐧'],['#bfeaff','#4c7fd9'],['#ffffff','#dff6ff'],['icequeen','penguin','puffer','sweater','farwa','bunny'],['beanie','icecrown','muffs','pompom','shemagh'],['scarf','snow','snowpal','lamp']],
 ['royal','👑',['🏰','👑','🌹','🦢','💎'],['#ff9ad0','#8a3fb8'],['#ffd23f','#ffc4e6'],['princess','icequeen','king','unicorn','butter'],['crown','icecrown','flower','halo'],['bow','wings','sunwing','aurora','cape']],
 ['space','🚀',['🪐','🌟','🛸','🌙','☄️'],['#4a2a9a','#120a3a'],['#fff5aa','#c0a8ff'],['astro','galaxy','robot','pajama'],['phones','antenna','propeller'],['backpack','orbit','comet','board','aurora','bolt']],
 ['zoo','🐾',['🐻','🐰','🦊','🐸','🐼'],['#8be06a','#2f8a4c'],['#d9ffb8','#fff3a0'],['bee','dino','panda','mush','frog','fox','tiger','bunny','penguin','shark','unicorn','dragon'],['duck','flower','horns','beanie'],['balloon','wings','backpack']],
 ['hero','🦸',['⚡','💥','🛡️','⭐','🌆'],['#ff5b6e','#3a2a9a'],['#ffe84d','#ffffff'],['hero','ninja','knight','hunter','dawn','robot'],['flame','crown','antenna','cap'],['cape','sword','bolt','medal','board','sunwing']],
 ['kuwait','🌴',['⛺','🐪','☕','🌴','⭐'],['#ffcf7a','#b8642a'],['#fff0c0','#ffd76a'],['dishdasha','daraa','farwa','sdairi','qdaraa','kwsuit','rdaraa','bisht'],['ghutra','shemagh','flower','gahfiya','bukhnuq','flagcap','starband','hilal'],['lamp','marsh','medal','scarf','qbag','kwflag','fanous','eidbag']],
 ['sport','⚽',['🏆','⚽','🏀','🥇','🎽'],['#69dc7e','#1c7f4a'],['#ffffff','#ffd23f'],['jersey','ninja','hoodie','tiger'],['cap','phones','beanie'],['medal','backpack','board','sun']],
 ['party','🎂',['🎈','🎁','🎂','🍭','🎉'],['#ffb347','#e0418e'],['#ff6fae','#7ef3ff','#ffd23f'],['rainbow','butter','buddy','princess','unicorn','gold','eidfit'],['party','propeller','crown','flower','wizard','starband'],['balloon','bow','kite','wings','eidbag']],
 ['cook','🍳',['🍕','🍓','🧁','🍩','🥕'],['#ffe29a','#f08a3c'],['#fff4dd','#ff8a70'],['chef','mush','bee'],['straw','party','cowboy','flower'],['glasses','scarf','bow']],
 ['school','🎒',['📚','✏️','🚌','🎨','🔔'],['#8fd0ff','#3f62c9'],['#ffe14d','#ff9f45'],['hoodie','jersey','dishdasha'],['cap','phones','beanie','wizard'],['backpack','glasses','medal']],
 ['dragon','🐉',['🌋','🔥','🐉','🗡️','🏰'],['#ff8a3c','#5a1326'],['#ff6a1f','#ffd84a'],['dragon','lava','dino','knight','hunter'],['horns','flame','crown'],['dragonwing','sword','bolt','cape']]
].map(([id,e,art,col,dust,o,h,a])=>({id,e,art,col,dust,o,h,a}));
export const KINDS=['o','h','a'];
export const DRESS=60,WALK=11,IN=3,POSE=4.6,OUT=2,PICS=5;
// كم قطعة تناسب الموضوع، وكم منها ملكه.
export const fits=(t,look)=>KINDS.map((k,i)=>!!look[i]&&THEMES[t][k].includes(look[i]));
export const judge=(t,look)=>fits(t,look).map(f=>f?3:1);
export const starsOf=(t,look)=>{const n=fits(t,look).filter(Boolean).length;return n===3?3:n?2:1};
export const points=(t,look,mine,pics)=>fits(t,look).reduce((n,f,i)=>n+(f?100+(mine(KINDS[i]+':'+look[i])?20:0):0),0)+Math.min(PICS,pics)*10;
// الموضوع اللي عليه الدور: أقل نجوم، وبعدين الأقدم.
export const nextTheme=pages=>{let b=0;for(let i=1;i<THEMES.length;i++)if((pages[i]?.[0]||0)<(pages[b]?.[0]||0))b=i;return b};
// علّاقة الملابس: كل اللي عنده، وقطع يجربها ببلاش للعرض هذا بس. دايمًا فيها ثلاث يناسبون على الأقل.
export function rack(t,own,free,rand,need=3){
 const mix=l=>{l=[...l];for(let i=l.length-1;i>0;i--){const j=Math.floor(rand()*(i+1));[l[i],l[j]]=[l[j],l[i]]}return l};
 return KINDS.map((k,i)=>{
  const mine=own[i],fit=THEMES[t][k],has=mine.filter(x=>fit.includes(x)),lend=mix(free[i].filter(x=>fit.includes(x)&&!mine.includes(x))).slice(0,Math.max(0,need-Math.min(2,has.length))),odd=mix(free[i].filter(x=>!fit.includes(x)&&!mine.includes(x))).slice(0,Math.max(0,8-mine.length-lend.length));
  const good=mix([...has,...lend]),rest=mix([...mine.filter(x=>!has.includes(x)),...odd]),first=mix([...good.slice(0,4),...rest.splice(0,Math.max(2,8-Math.min(4,good.length)))]);
  return[...first,...good.slice(4),...rest].map(id=>({id,own:mine.includes(id)}))
 })
}
// وقت العرض مع الربع: لبس، وبعده كل واحد ينادونه بدوره. skip: كلهم خلصوا قبل الوقت.
export const span=n=>DRESS+WALK*n;
export function when(t,dress,n,k=1){
 if(t<dress)return{at:'dress',left:dress-t};const q=(t-dress)/(WALK*k),i=Math.floor(q);
 return i>=n?{at:'end'}:{at:'walk',i,t:(q-i)*WALK}
}
// مكانه على الممشى من ٠ (الستارة) لـ١ (قدام الجمهور)، ولفّته: ٠ يناظر الجمهور.
export function path(t){
 if(t<IN)return{s:t/IN,back:0,run:1};if(t<IN+POSE+1.4)return{s:1,back:0,run:0};
 const k=Math.min(1,(t-IN-POSE-1.4)/OUT);return{s:1-k,back:Math.min(1,k*6),run:k<1?1:0}
}
// رسالة الغرفة: أرقام بس. نجوم الربع لي = مجموع اللي أرسلوه، واللي نسى يعطي نجمتين.
export const pack=q=>[q.skip||0,q.ready?1:0,...q.look.map((x,i)=>q.keys[i].indexOf(x)+1),q.pose|0,q.poses|0,...[0,1,2,3].map(i=>q.votes[i]|0)];
export function read(d,keys){
 if(!Array.isArray(d)||d.length!==11||!d.every(Number.isInteger))return null;
 return{skip:Math.max(0,d[0]),ready:d[1]===1,look:[0,1,2].map(i=>keys[i][d[2+i]-1]||''),pose:Math.max(0,Math.min(9,d[5])),poses:Math.max(0,d[6]),votes:d.slice(7).map(n=>Math.max(0,Math.min(3,n)))}
}
export const received=(slot,peers)=>peers.reduce((n,p)=>n+(p?.votes[slot]||2),0);
