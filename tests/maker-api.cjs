// مرحلة الطفل بالغرفة. يحتاج wrangler dev tests/plaza-worker.mjs على 8784. ما يلمس الموقع المنشور.
const assert=require('node:assert/strict'),WS=require('ws'),all=[],sleep=n=>new Promise(r=>setTimeout(r,n)),lab='maps'+Date.now();
async function check(f,ms=5000){const end=Date.now()+ms;while(Date.now()<end){if(f())return;await sleep(25)}throw Error('Timeout '+f)}
async function connect(){const w=new WS(`ws://127.0.0.1:8784/api/race?lab=${lab}&from=home`);all.push(w);w.last={};w.put=(t,d={})=>w.send(JSON.stringify({t,...d}));w.on('message',m=>{const d=JSON.parse(String(m));w.last[d.t]=d});await check(()=>w.last.hi);return w}
const room=w=>w.last.room,me=w=>room(w).players.find(p=>p.id===room(w).me),spot=node=>({d:[0,0,0,0,0,node,0]});
(async()=>{
 const [a,b,old]=await Promise.all([1,2,3].map(connect)),code='sa5d6b4';
 a.put('open',{maps:1});await check(()=>room(a));const n=room(a).code;b.put('enter',{code:n,maps:1});await check(()=>room(b)?.players.length===2);
 // بس صاحب الغرفة يختار، والنص الغلط ما يمر.
 b.put('stage',{map:code});for(const bad of ['sa5','xa5a5a5','sa5a5a0','s'+'a5'.repeat(16),'<b>',7,null,{a:1}])a.put('stage',{map:bad});await sleep(250);assert.equal(room(a).map,undefined);
 a.put('stage',{map:code});await check(()=>room(b).map===code&&room(b).stage===0);a.put('stage',{n:2});await check(()=>room(b).stage===2&&!room(b).map);a.put('stage',{map:code});await check(()=>room(b).map===code);
 console.log('A checked stage reaches the room, bad text and guests refused OK');
 // لعبة قديمة: ترجع الغرفة لمرحلة جاهزة، وما تنحط مرحلة طفل وهو موجود.
 old.put('enter',{code:n});await check(()=>room(old)?.players.length===3&&!room(a).map);a.put('stage',{map:code});await check(()=>a.last.error?.reason==='old');assert(!room(a).map);assert(!('maps' in me(a)));old.put('bye');await check(()=>room(a).players.length===2);
 a.put('stage',{map:code});await check(()=>room(b).map===code);a.put('go');await check(()=>room(b).phase==='race');const late=await connect();late.put('enter',{code:n});await check(()=>late.last.error?.reason==='busy');
 // الوصول: مو قبل خط النهاية ولا أسرع من المعقول، والمرحلة القصيرة ما تنتظر ٦ ثواني.
 await sleep(3600);b.put('p',spot(4));await sleep(100);b.put('done');await sleep(100);assert(!me(b).place,'faster than possible');await sleep(1800);b.put('p',spot(3));await sleep(100);b.put('done');await sleep(100);assert(!me(b).place,'before the goal');
 b.put('p',spot(4));await sleep(100);b.put('done');await check(()=>me(b).place===1&&me(b).ms<6000);
 // انقطع ورجع: المرحلة نفسها.
 const sid=room(a).sid;a.terminate();await check(()=>room(b).players.some(p=>p.off));const back=await connect();back.put('resume',{sid});await check(()=>room(back)?.map===code);back.put('p',spot(4));await sleep(100);back.put('done');await check(()=>room(b).phase==='result');
 console.log('Older game kept safe, short stage finish and reconnect OK');
 // بالمدينة أي واحد يحط مرحلته.
 const [c,d]=await Promise.all([1,2].map(connect));c.put('open',{city:true,maps:1});await check(()=>room(c));d.put('enter',{code:room(c).code,maps:1});await check(()=>room(d));d.put('stage',{map:'na5h5c5'});await check(()=>room(c).map==='na5h5c5');d.put('go');await check(()=>room(c).phase==='race'&&me(c).on&&me(d).on);console.log('City room picks a stage OK');
 // SG-80: قطع وعوالم يديدة. اللي لعبته تعرف المراحل القديمة بس ما تنحط له.
 const [e,f]=await Promise.all([1,2].map(connect));e.put('open',{maps:2});await check(()=>room(e));const m=room(e).code;f.put('enter',{code:m,maps:1});await check(()=>room(e).players.length===2);
 for(const x of [{map:'da5i5h5'},{map:'va5b5h5'},{n:3}]){e.last.error=null;e.put('stage',x);await check(()=>e.last.error?.reason==='old')}e.put('stage',{map:'na5h5c5'});await check(()=>room(e).map==='na5h5c5');
 f.put('bye');await check(()=>room(e).players.length===1);const g=await connect();e.put('stage',{map:'ca5i5j5k5'});await check(()=>room(e).map==='ca5i5j5k5');g.put('enter',{code:m,maps:2});await check(()=>room(g)?.map==='ca5i5j5k5');e.put('stage',{n:4});await check(()=>room(g).stage===4&&!room(g).map);
 const o=await connect();o.put('enter',{code:m,maps:1});await check(()=>room(o)?.stage===0&&room(e).stage===0);console.log('New pieces and worlds wait for games that know them OK');
 all.forEach(w=>w.terminate());process.exit(0)
})().catch(e=>{console.error(e.message);process.exit(1)});
