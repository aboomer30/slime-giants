// الرفيق الآلي لبيت الأسرار: يستعمله tests/secret.mjs وtests/stages.mjs.
const dt=1/30;
// يمشي للخطوة الجاية على الدرب الصح.
export const brain=()=>({way:null,to:'',wait:0});
export function think(g,m){
 const h=g.hint(),p=g.p,key=[Math.round(h.x*9),Math.round(h.z*9),h.act,g.at].join(),d=Math.hypot(h.x-p.x,h.z-p.z);m.wait-=dt;
 if(d<=h.r&&(h.i===undefined||g.near()?.i===h.i)){if(m.wait<=0){if(h.act==='do'){g.act(m.on);m.wait=.35}else if(h.act==='pet'){g.send(m.on);m.wait=.5}}return{x:0,z:0}}
 if(key!==m.to||!m.way||(m.age+=dt)>1.2){m.to=key;m.way=g.route(p,h);m.age=0}
 while(m.way.length&&Math.hypot(m.way[0].x-p.x,m.way[0].z-p.z)<.2)m.way.shift();const q=m.way[0]||h,l=Math.hypot(q.x-p.x,q.z-p.z)||1,s=Math.min(1,l/.2);return{x:(q.x-p.x)/l*s,z:(q.z-p.z)/l*s}
}
