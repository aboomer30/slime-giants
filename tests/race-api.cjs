// Run against wrangler dev tests/plaza-worker.mjs -c plaza/wrangler.toml --local --port 8784
const assert=require('node:assert/strict'),WS=require('ws'),all=[],sleep=n=>new Promise(r=>setTimeout(r,n));
const lab='lab'+Date.now();
async function check(f,ms=4000){const end=Date.now()+ms;while(Date.now()<end){if(f())return;await sleep(25)}throw Error('Timeout '+f)}
async function connect(from='home'){
 const w=new WS(`ws://127.0.0.1:8784/api/race?lab=${lab}&from=${from}`);all.push(w);w.last={};w.seen={};w.put=(t,d={})=>w.send(JSON.stringify({t,...d}));
 w.on('message',m=>{m=String(m);if(m==='pong'){w.pong=true;return}const d=JSON.parse(m);w.last[d.t]=d;w.seen[d.t]=(w.seen[d.t]||0)+1});
 await check(()=>w.last.hi);return w
}
const room=w=>w.last.room,me=w=>room(w).players.find(p=>p.id===room(w).me);
(async()=>{
 const {STAGES,World}=await import('../obby/world.mjs'),end=new World(0).path.length-1;
 const [a,b,c,d,e]=await Promise.all(Array.from({length:5},()=>connect()));
 // غرفة برقم، لين ٤، بدون قائمة عامة.
 a.put('open',{nick:'نورة',look:{skin:'#ffcc99',cloth:'#12ab34',head:'<img>',hood:true,evil:'x',pet:'red'}});await check(()=>room(a));const code=room(a).code;
 assert.match(code,/^\d{4}$/);assert.deepEqual(me(a).look,{skin:'#ffcc99',cloth:'#12ab34',hood:true,grow:0});assert.equal(me(a).nick,'نورة');
 b.put('enter',{code,nick:'نورة'});c.put('enter',{code,nick:'0555 رقمي'});d.put('enter',{code});await check(()=>room(d)?.players.length===4&&room(a).players.length===4);
 const names=room(a).players.map(p=>p.nick);assert.equal(new Set(names).size,4);assert(names.every(n=>/^[ء-ي ]{2,12}$/.test(n)));assert.equal(new Set(room(a).players.map(p=>p.slot)).size,4);
 e.put('enter',{code});await check(()=>e.last.error?.reason==='full');assert(!('device' in me(a))&&!('ref' in me(a)));
 a.send('ping');await check(()=>a.pong);
 console.log('Private code, four seats, cleaned looks and nicknames OK');
 // صاحب الغرفة بس يبدي، والحركة ما توصل قبل السباق.
 b.put('go');b.put('stage',{n:2});b.put('p',{d:[1,2,3,4,5,6,0]});await sleep(150);assert.equal(room(a).phase,'lobby');assert.equal(room(a).stage,0);assert(!a.last.p);
 a.put('stage',{n:1});await check(()=>room(d).stage===1);a.put('stage',{n:0});await check(()=>room(d).stage===0);
 a.put('go');await check(()=>[a,b,c,d].every(w=>room(w).phase==='race'));assert(room(b).since<0&&room(b).since>-3600);
 b.put('p',{d:[100,200,-300,400,50,3,1]});await check(()=>a.last.p&&c.last.p&&d.last.p);assert(!b.last.p&&!e.last.p);assert.deepEqual(a.last.p,{t:'p',i:me(b).slot,d:[100,200,-300,400,50,3,1]});
 const n=a.seen.p;for(const bad of [[1,2,3],[1.5,2,3,4,5,6,7],['x',2,3,4,5,6,7],[1e9,2,3,4,5,6,7],null]){b.put('p',{d:bad});await sleep(95)}assert.equal(a.seen.p,n);
 for(let i=0;i<12;i++)b.put('p',{d:[i,0,0,0,0,1,0]});await sleep(120);assert(a.seen.p-n<=2,'Flood was forwarded');await sleep(1000);
 // عبارة جاهزة بس، ما فيه كتابة.
 b.put('quick',{n:3,m:'hello'});b.put('say',{m:'سر'});await check(()=>a.last.quick);assert.deepEqual(a.last.quick,{t:'quick',id:room(b).me,n:3});assert(!a.last.say);
 console.log('Host only starts, moves are checked and limited, phrases only OK');
 // الوصول: ما ينحسب بدري ولا قبل آخر منصة.
 b.put('done');await sleep(120);assert(!me(b).place);
 e.put('enter',{code});await sleep(150);assert.equal(e.last.error.reason,'full');
 await sleep(9700);b.put('done');await sleep(150);assert(!me(b).place,'Finished without reaching the goal');
 b.put('p',{d:[0,0,0,0,0,end,0]});await sleep(100);b.put('done');await check(()=>me(b).place===1&&me(b).ms>6000);b.put('done');
 c.put('p',{d:[0,0,0,0,0,end,0]});await sleep(100);c.put('done');await check(()=>me(c).place===2);assert.equal(room(a).phase,'race');
 // انقطاع: المكان محفوظ والرجوع ياخذ نفس المقعد، وصاحب الغرفة ينتقل.
 const slot=me(a).slot,sid=room(a).sid,id=room(a).me;a.terminate();await check(()=>room(b).players.find(p=>p.id===id).off&&room(b).host!==id);
 const back=await connect();back.put('resume',{sid:'nope'});await check(()=>back.last.end?.reason==='expired');back.put('resume',{sid});await check(()=>room(back));assert.equal(me(back).slot,slot);assert.notEqual(room(back).sid,sid);assert.equal(room(back).phase,'race');
 await check(()=>!room(b).players.some(p=>p.off));
 for(const w of [back,d]){w.put('p',{d:[0,0,0,0,0,end,0]});await sleep(100);w.put('done')}await check(()=>room(d).phase==='result');
 assert.deepEqual(room(d).players.map(p=>p.place).sort(),[1,2,3,4]);
 console.log('Finish order, early finish refused, reconnect and host handover OK');
 // إخراج لاعب: ما يرجع بنفس الجهاز.
 const host=[b,c,d,back].find(w=>room(w).host===room(w).me),other=[b,c,d,back].find(w=>w!==host&&w!==back);
 const f=await connect(),dev='ab12cd34ef56ab78';other.put('remove',{id:room(host).me});await sleep(120);assert.equal(room(host).players.length,4);
 other.put('bye');await check(()=>room(host).players.length===3);f.put('enter',{code,device:dev});await check(()=>room(f)&&room(host).players.length===4);
 host.put('remove',{id:room(f).me});await check(()=>f.last.end?.reason==='removed');const g=await connect();g.put('enter',{code,device:dev});await check(()=>g.last.error?.reason==='denied');
 // جولة ثانية تبدأ من جديد.
 host.put('go');await check(()=>room(host).phase==='race'&&room(host).round===2);assert(room(host).players.every(p=>!p.place&&p.on));host.put('stop');await check(()=>room(host).phase==='result');
 for(const w of [b,c,d,back])if(w.readyState===1)w.put('bye');await sleep(200);const h=await connect();h.put('enter',{code});await check(()=>h.last.error?.reason==='missing');
 console.log('Removal, second round and closed empty room OK');
 // غرفة المدينة: يشوفون بعض يمشون، واللي داخل لعبة ما يرسل ولا ينسحب للسباق، وأي واحد يبدأ.
 const [t,u,v]=await Promise.all([1,2,3].map(()=>connect('town')));t.put('open',{city:true});await check(()=>room(t)?.city===true);const cc=room(t).code;for(const w of [u,v])w.put('enter',{code:cc});await check(()=>[t,u,v].every(w=>room(w)?.players.length===3));assert.equal(me(u).in,0);
 u.put('p',{d:[1,200,0,300,0,0,0]});await check(()=>t.last.p&&v.last.p);v.put('in',{n:5});await check(()=>room(t).players.find(p=>p.id===room(v).me).in===5);const heard=t.seen.p;v.put('p',{d:[2,1,0,1,0,0,0]});await sleep(150);assert.equal(t.seen.p,heard,'moved while inside a game');
 v.put('go');await sleep(150);assert.equal(room(t).phase,'lobby','started from inside a game');u.put('stage',{n:2});await check(()=>room(t).stage===2);u.put('go');await check(()=>room(t).phase==='race');assert(me(t).on&&me(u).on&&!me(v).on&&me(t).in===99);
 v.put('in',{n:0});await check(()=>me(v).in===0);v.put('p',{d:[3,1,0,1,0,0,0]});await check(()=>t.seen.p===heard+1);u.put('stop');await sleep(120);assert.equal(room(t).phase,'race','only the host stops it');
 u.put('in',{n:0});await check(()=>!me(u).on&&room(t).phase==='race');t.put('in',{n:0});await check(()=>room(u).phase==='result');for(const w of [t,u,v])w.put('bye');
 console.log('City room: walking, inside a game, anyone starts, back to the city OK');
 // تخمين الأرقام ينوقف، وما يوقف الناس من جهة ثانية.
 const x=await connect('bad');for(let i=0;i<9;i++){x.put('enter',{code:'0'+(100+i)});await sleep(60)}await check(()=>x.last.error?.reason==='slow');
 const y=await connect('good');y.put('open');await check(()=>room(y));const z=await connect('bad');z.put('enter',{code:room(y).code});await check(()=>z.last.error?.reason==='slow');const q=await connect('good');q.put('enter',{code:room(y).code});await check(()=>room(q)?.players.length===2);
 console.log('Code guessing limited per address OK');
 all.forEach(w=>w.terminate());process.exit(0)
})().catch(e=>{console.error(e);process.exit(1)});
