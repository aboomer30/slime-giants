// قواعد مصنع السلايم: الأنواع، خلط الألوان، طلبات الزباين، والمكاين. بدون رسم وبدون شبكة.
const MIN=6e4;
// النوع، والغراء والإضافات اللي يطلع منها بالمختبر، وسعر فتحه (0 = مفتوح من البداية)، وصورة صغيرة تدل عليه.
export const KINDS=[
 ['classic','g_white',[],0,'👋'],['fluffy','g_white',['f_shave'],0,'🐑'],['clear','g_clear',[],0,'🫧'],['jelly','g_jelly',[],0,'🍮'],['butter','g_white',['c_clay'],0,'🧈'],['crunchy','g_white',['c_foam'],0,'🍿'],
 ['stretchy','g_white',['f_hand'],20,'🪀'],['snow','g_white',['f_snow'],25,'❄️'],['cloud','g_white',['c_air'],30,'☁️'],['glitter','g_glit',[],35,'✨'],['pearl','g_pearl',[],45,'🐚'],['glow','g_glow',[],60,'💡']
].map(([id,base,adds,p,pic])=>({id,base,adds,p,pic}));
export const DROPS=[['r','أحمر','#ff3b5c'],['y','أصفر','#ffd21f'],['b','أزرق','#2f8dff'],['w','أبيض','#ffffff'],['k','أسود','#2b2533']].map(([id,n,c])=>({id,n,c}));
export const BITS=[['gl_star',0],['gl_heart',0],['gl_rb',0],['gl_bfly',10],['gl_moon',10],['gl_flake',15],['gl_pearl',20],['gl_gold',20]].map(([id,p])=>({id,p}));
const kind=id=>KINDS.find(k=>k.id===id);

/* الألوان تختلط مثل ألوان الرسم: أصفر + أزرق = أخضر. */
const hex=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)),out=v=>'#'+v.map(x=>Math.round(Math.max(0,Math.min(255,x))).toString(16).padStart(2,'0')).join('');
export const lerp=(a,b,t)=>{a=hex(a);b=hex(b);return out(a.map((v,i)=>v+(b[i]-v)*t))};
const PURE={r:'#ff3b5c',y:'#ffd21f',b:'#2f8dff'},PAIR={ry:'#ff8a1f',rb:'#9b4dff',yb:'#35c96a'},BROWN='#8f5a3a',PINK='#ff8cc6';
const count=d=>{const n={r:0,y:0,b:0,w:0,k:0};for(const c of d)if(c in n)n[c]++;return n};
export function mix(d){
 const n=count(d),p=['r','y','b'].filter(k=>n[k]).sort((a,b)=>n[b]-n[a]);
 if(!p.length)return n.w?n.k?'#aaa6ba':'#ffffff':n.k?'#352d45':'';
 let c=PURE[p[0]];
 if(p[1]){const pair=['r','y','b'].filter(k=>k===p[0]||k===p[1]).join('');c=lerp(c,PAIR[pair],n[p[1]]/n[p[0]])}
 if(p[2])c=lerp(c,BROWN,Math.min(1,.4+n[p[2]]/n[p[0]]*.6));
 for(let i=0;i<n.w;i++)c=p.length===1&&p[0]==='r'&&!i?PINK:lerp(c,'#ffffff',i?.4:.5);
 for(let i=0;i<n.k;i++)c=lerp(c,'#1d1730',.42);
 return c
}
// عائلة اللون: اللي يطلبه الزبون. درجة أفتح أو أغمق تمشي.
export function family(d){const n=count(d),p=['r','y','b'].filter(k=>n[k]).join('');return p==='r'&&n.w?'rw':p||(n.w?n.k?'wk':'w':n.k?'k':'')}
const SHOW={r:'#ff3b5c',y:'#ffd21f',b:'#2f8dff',ry:'#ff8a1f',rb:'#9b4dff',yb:'#35c96a',ryb:BROWN,rw:PINK,w:'#ffffff',k:'#352d45',wk:'#aaa6ba'};
export function nearest(c){
 if(!/^#[0-9a-f]{6}$/i.test(c||''))return '';
 const a=hex(c);let best='',bd=1e9;for(const [f,s] of Object.entries(SHOW)){const b=hex(s),v=a.reduce((t,x,i)=>t+(x-b[i])**2,0);if(v<bd){bd=v;best=f}}return best
}

/* الزباين */
export const PAID=12,CROWD=3;
const pick=(a,r)=>a[Math.floor(r()*a.length)%a.length];
export function newWish(f,open,r=Math.random){
 const lv=f.n<3?0:f.n<8?1:2,last=f.q.map(q=>q.t),kinds=open.kinds.filter(k=>!last.includes(k)),t=pick(kinds.length?kinds:open.kinds,r);
 const d=pick([['r','y','b'],['r','y','b','ry','yb','rb','rw'],['ry','yb','rb','rw','r','y','b','k','w']][lv],r);
 return {t,d,g:lv&&r()<(lv>1?.75:.5)?pick(open.bits,r):'',i:Math.floor(r()*1e6)}
}
const famOf=s=>typeof s.f==='string'?s.f:nearest(s.c);
export const fits=(s,q)=>!!s&&!!q&&s.t===q.t&&(q.d===undefined||famOf(s)===family(q.d))&&(!q.g||(s.b||[]).includes(q.g));
// أول ١٢ زبون باليوم يدفعون كامل، وبعدها ذهبة وحدة. اللي ما يطابق الطلب ذهبتين.
export function pay(f,s,q,boost=1){
 if(f.d.c>=PAID)return 1;
 if(!fits(s,q))return 2;
 return Math.round((5+(new Set(q.d).size>1?1:0)+(q.g?2:0)+(kind(q.t)?.p?2:0))*boost)
}

/* المكاين: تطلّع من نفس السلايم علبة علبة، وتوقف إذا امتلت أو خلص حد اليوم. */
export const LOTS=[0,60,150,300],UPS=[40,90],SPEED=[10*MIN,8*MIN,6*MIN],HOLD=[6,9,12],JARS=60;
export const left=f=>Math.max(0,JARS-f.d.j);
export const stock=(f,m,now)=>m&&m.s?Math.min(HOLD[m.l],left(f),Math.max(0,Math.floor((now-m.at)/SPEED[m.l]))):0;
export const nextIn=(m,now)=>SPEED[m.l]-(now-m.at)%SPEED[m.l];
export function collect(f,m,now){
 const n=stock(f,m,now);if(!n)return 0;
 m.at=n>=HOLD[m.l]?now:m.at+n*SPEED[m.l];f.d.j+=n;return n
}

const int=(v,m)=>Math.max(0,Math.min(m,Math.floor(+v||0)));
const paint=s=>s&&typeof s==='object'&&/^#[0-9a-f]{6}$/i.test(s.c||'')&&kind(s.t)?s:null;
export function clean(f,now,day){
 if(!f||typeof f!=='object'||Array.isArray(f))f={};
 f.n=int(f.n,1e6);f.k=int(f.k,4095);f.w=int(f.w,99);
 f.u=(Array.isArray(f.u)?f.u:[]).filter(kind);f.b=(Array.isArray(f.b)?f.b:[]).filter(id=>BITS.some(b=>b.id===id));
 f.m=(Array.isArray(f.m)?f.m:[]).slice(0,LOTS.length).filter(m=>m&&typeof m==='object');
 if(!f.m.length)f.m.push({});
 for(const m of f.m){m.l=int(m.l,2);m.s=paint(m.s);m.at=Number.isFinite(m.at)?Math.min(m.at,now):now}
 f.q=(Array.isArray(f.q)?f.q:[]).filter(q=>q&&kind(q.t)&&typeof q.d==='string'&&family(q.d)&&(!q.g||BITS.some(b=>b.id===q.g))).slice(0,CROWD);
 if(!f.d||f.d.d!==day)f.d={d:day,c:0,j:0};f.d.c=int(f.d.c,999);f.d.j=int(f.d.j,JARS);
 return f
}
export const isOpen=(mine,have)=>x=>!x.p||mine.includes(x.id)||have(x);
export const kindOf=kind;
