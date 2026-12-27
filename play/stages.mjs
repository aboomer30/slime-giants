// خريطة المراحل: ٣٠ مرحلة لكل لعبة، كل مرحلة هدف واحد واضح بالصورة، وتصعب شوي شوي. قواعد بس، بدون شاشة، وtests/stages.mjs يلعبها كلها.
export const STAGES=30,EVERY=5,STAGED=['run','merge','blocks','stack','math','car','sea','beat','boss','abc','secret'];
const mix=(l,a,b,p=1)=>a+(b-a)*((Math.min(STAGES,Math.max(1,l))-1)/(STAGES-1))**p,int=Math.round;
// الدمج: أي سلايم وكم مرة. الصياد: سمك أي نوع، أو نوع معين، أو تنظيف، أو لؤلؤ.
const MERGE=[[3,1],[3,2],[4,1],[4,2],[5,1],[4,3],[5,1],[5,2],[4,4],[6,1],[5,2],[5,3],[6,1],[4,5],[6,2],[5,4],[6,1],[6,2],[5,5],[7,1],[6,2],[6,3],[7,1],[5,6],[7,1],[6,3],[7,1],[6,4],[7,2],[8,1]];
const SEA=['f6','f10',[1,4],'j2','f14',[0,6],'f17','p2',[2,4],'f20',[3,5],'j3','f23',[1,8],'p2',[5,5],'f26',[2,6],'j4','f29',[0,10],'p3',[3,7],'f32',[5,7],'j5','f36',[2,8],'p4','f42'];
// صيد الحروف: النوع، وكم صيدة، وكم فقاعة، والحروف أو أكبر رقم. sh الحرف مكتوب، وبعدين بالصوت بس. sm معاه اللي يشبهه.
const L1=[0,1,4,7,11],L2=[23,26,21,22,25],L3=[9,24,17,19,27],L4=[5,13,15,20,12],L5=[2,3,6,8,10,14,16,18],A10=[...L1,...L2],A20=[...A10,...L3,...L4],ALL=[...A20,...L5];
const ABC=[['one',5,3,L1,'sh'],['one',5,4,L2,'sh'],['num',5,4,5,'sh'],['count',5,4,5],['pic',5,4,A10],['one',6,4,L3,'sh'],['one',6,5,L4,'sh'],['num',6,5,10,'sh'],['count',6,5,8],['word',2,5,[0,13],'sh'],
 ['one',7,5,L5,'sh'],['one',7,5,A10],['up',10,5,10,'sh'],['pic',7,5,A20],['word',2,5,[0,13],'sh'],['one',7,5,[1,2,3,24,27],'sh','sm'],['one',8,5,A20],['sum',6,5,5],['pic',8,5,ALL,'','',1],['word',2,5,[14,23],'sh'],
 ['one',8,6,[4,5,6,17,18],'','sm'],['down',10,6,10,'sh'],['sum',7,6,9],['pic',8,6,ALL,'','',2],['word',2,6,[14,23]],['one',9,6,ALL,'','sm',1],['take',8,6,8],['pic',9,6,ALL,'','sm',2],['sum',9,6,10],['word',3,6,[14,29]]];
const span=([a,b])=>Array.from({length:b-a+1},(_,i)=>a+i);
export function stageOf(id,l){
 const q={id,l,seed:l*7919+[...id].reduce((n,c)=>n*31+c.charCodeAt(0),7)%99991};
 if(id==='run')return{...q,icon:'🏁',need:int(mix(l,130,440)),start:200+3400*(Math.floor((l-1)/3)%4),v0:mix(l,165,272),gap:mix(l,1.5,1.02),kinds:l<3?['puddle','box']:l<6?['puddle','box','tall']:['puddle','box','tall','bee']};
 if(id==='stack')return{...q,icon:'🎂',need:int(mix(l,5,20)),w:mix(l,190,155),v:mix(l,105,185),up:mix(l,3,4.6)};
 if(id==='merge'){const [k,n]=MERGE[l-1];return{...q,k,need:n,pre:l<4?0:Math.min(6,1+Math.floor(l/5))}}
 if(id==='blocks')return{...q,icon:'💎',need:int(mix(l,2,10)),rows:Math.min(5,1+Math.floor(l/6)),wild:l>7,extra:l<12?0:Math.floor((l-8)/4)};
 if(id==='math')return{...q,icon:'✅',need:int(mix(l,5,12)),hard:mix(l,0,1)};
 if(id==='car'){const need=int(mix(l,1.6,8.4));return{...q,icon:'📦',need,secs:int(16+need*mix(l,15,11)),cars:Math.min(5,Math.floor(l/4)),goo:mix(l,.03,.15)}}
 if(id==='sea'){const g=SEA[l-1],n=Array.isArray(g)?g[1]:+g.slice(1),secs=int(18+n*({f:1.5,j:9,p:14}[g[0]]||6));return Array.isArray(g)?{...q,kind:'one',want:g[0],need:g[1],secs}:{...q,kind:{f:'any',j:'junk',p:'pearl'}[g[0]],icon:{j:'♻️',p:'⚪'}[g[0]],want:g[0]==='f'?1:-1,need:+g.slice(1),secs}}
 if(id==='beat')return{...q,icon:'🥁',secs:int(mix(l,22,46)),lev:l<7?0:l<17?1:2,ramp:l>3&&l%2===0};
 if(id==='abc'){const [kind,k,n,v,sh,sm,cloud]=ABC[l-1],word=kind==='word';return{...q,kind,n,v:mix(l,16,40),show:!!sh,same:!!sm,cloud:cloud||0,need:word?k*(l<16?3:4)+(l===30?2:0):k,...word?{count:k,words:span(v)}:Array.isArray(v)?{pool:v}:{max:v},icon:{one:'اب',num:'12',count:'🍎',pic:'🖼️',word:'✏️',up:'123',down:'🚀',sum:'➕',take:'➖'}[kind]}}
 if(id==='secret')return{...q,icon:'🗝️',need:1};
 if(id==='boss')return{...q,icon:'👹',kind:(l-1)%5,hp:int(mix(l,1000,2250)/10)*10,need:1};
 return q
}
// كم نجمة: نفس الدالة للشاشة وقت اللعب (كم باقي له) وللنتيجة.
const cut=(v,a,b)=>v<=a?3:v<=b?2:1;
export const PIECES=q=>[int(q.need*1.5+q.rows*2+3+q.extra),q.need*2+q.rows*4+8+q.extra*2],DROPS=q=>{const n=2+3.1*Math.sqrt(2**q.k*q.need);return[int(n),int(n*1.4+4)]};
export function stars(q,s){
 if(q.id==='run')return Math.max(1,Math.min(3,s.hearts));
 if(q.id==='stack')return s.w>=q.w*.6?3:s.w>=q.w*.32?2:1;
 if(q.id==='merge')return cut(s.n,...DROPS(q));
 if(q.id==='blocks')return cut(s.n,...PIECES(q));
 if(q.id==='math')return cut(s.bad,1,3);
 if(q.id==='abc')return cut(s.bad,1,4);
 if(q.id==='secret')return cut(s.bad,1,4);
 if(q.id==='car'||q.id==='sea')return cut(s.t/q.secs,q.id==='car'?.45:.36,.7);
 if(q.id==='boss')return cut(s.t,46,61);
 if(q.id==='beat')return s.k>=.9?3:s.k>=.7?2:s.k>=.45?1:0;
 return 1
}
// هدية كل خمس مراحل. ما تدخل بحد ذهب اليوم.
export const gift=l=>l%EVERY?null:l===STAGES?{c:50,g:3,e:2}:l%10?{c:25}:{c:25,g:1};
