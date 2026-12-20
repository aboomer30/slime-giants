// Run against wrangler dev tests/plaza-worker.mjs -c plaza/wrangler.toml --local --port 8784
const assert=require('node:assert/strict'),WS=require('ws'),all=[],sleep=n=>new Promise(r=>setTimeout(r,n));
async function check(f){for(let i=0;i<100;i++){if(f())return;await sleep(30)}throw Error('Timeout '+f)}
async function connect(){
 const w=new WS('ws://127.0.0.1:8784/');all.push(w);w.last={};w.sendObj=(t,d={})=>w.send(JSON.stringify({t,...d}));
 w.on('message',(m,binary)=>{if(binary){w.audio=m;w.received=(w.received||0)+1;return}const d=JSON.parse(m);w.last[d.t]=d});
 await check(()=>w.last.list);return w
}
(async()=>{
 const a=await connect(),b=await connect(),c=await connect(),d=await connect(),s=w=>w.last.state;
 a.sendObj('create',{title:2,mode:'private',max:2});await check(()=>s(a));const code=s(a).code;
 assert(!b.last.list.rooms.some(x=>x.code===code));
 b.sendObj('enter',{code});await check(()=>b.last.wait&&s(a).pending.length===1);
 assert(!s(b));a.sendObj('accept',{id:s(a).pending[0].id});await check(()=>s(b));
 c.sendObj('enter',{code});await check(()=>c.last.error?.reason==='full');
 a.sendObj('prefs',{listen:true,chat:true});b.sendObj('prefs',{listen:true,chat:true});await sleep(60);
 b.sendObj('say',{m:'هلا'});await check(()=>a.last.say);assert(!c.last.say);
 b.send(Buffer.alloc(2560));await check(()=>a.audio);assert.equal(a.audio.length,2561);assert(!c.audio);
 a.sendObj('mute',{id:s(b).me,on:true});a.audio=null;await sleep(110);b.send(Buffer.alloc(2560));await sleep(60);assert(!a.audio);
 a.sendObj('remove',{id:s(b).me});await check(()=>b.last.end?.reason==='denied');
 a.sendObj('endRoom');await check(()=>a.last.end);
 console.log('Private admission, silence outside, text, voice forwarding, mute, removal and end OK');
 d.sendObj('create',{mode:'open',max:24});await check(()=>s(d)&&c.last.list.rooms.some(x=>x.code===s(d).code));
 const friends=await Promise.all(Array.from({length:23},connect));
 for(const f of friends)f.sendObj('enter',{code:s(d).code});
 await check(()=>s(d).players.length===24&&friends.every(f=>s(f)?.players.length===24));
 assert.equal(new Set(s(d).players.map(u=>u.slot)).size,24);
 const extra=await connect();extra.sendObj('enter',{code:s(d).code});await check(()=>extra.last.error?.reason==='full');
 // One full twelve-seat table and a thirteenth listener in the same room.
 const city=[d,...friends.slice(0,11)],outside=friends[11],game=x=>x.last.tables?.game;
 for(const x of [...city,outside])x.sendObj('prefs',{chat:true,listen:true});
 const pg=(w,op,n)=>w.sendObj('pg',{op,n,id:s(d).me,turn:game(w)?.steps});
 pg(d,'make',6);await check(()=>game(d));
 for(let i=1;i<12;i++){pg(city[i],'join');await check(()=>game(city[i]))}
 pg(d,'start',12);await check(()=>city.every(x=>game(x)?.phase==='night'));
 const mafia=city.filter(x=>game(x).role===0),victim=city.find(x=>game(x).role===3);
 const doc=city.find(x=>game(x).role===2),cop=city.find(x=>game(x).role===1),speaker=mafia[0];
 assert.equal(mafia.length,3);assert.equal(game(outside),null);
 speaker.sendObj('say',{m:'اختبار'});speaker.sendObj('micStart',{seq:1});
 await check(()=>speaker.last.busyMic);assert(!doc.last.say);
 for(const x of city)pg(x,'play',[game(victim).i,game(speaker).i,game(doc).i,12][game(x).role]);
 await check(()=>city.every(x=>game(x).phase==='discuss'));
 assert(game(cop).checks[game(speaker).i]);assert(!game(doc).checks);
 assert(game(victim).players[game(victim).i].out);
 victim.sendObj('say',{m:'بره'});victim.sendObj('micStart',{seq:1});
 await check(()=>victim.last.busyMic);assert(!doc.last.say);
 speaker.sendObj('say',{m:'مناقشة'});speaker.sendObj('micStart',{seq:2});
 await check(()=>speaker.last.micReady&&doc.last.say?.m==='مناقشة');
 speaker.send(Buffer.alloc(2560,1));await check(()=>doc.audio&&victim.audio);
 outside.sendObj('say',{m:'الساحة'});outside.send(Buffer.alloc(2560,2));await sleep(120);
 assert(!outside.audio&&!outside.last.say?.m?.includes('مناقشة'));
 assert.equal(doc.received,1);assert.equal(doc.last.say.m,'مناقشة');
 for(const x of city)if(x!==victim)pg(x,'play',12);
 await check(()=>city.every(x=>game(x).phase==='vote'));
 speaker.send(Buffer.alloc(2560,3));await sleep(100);assert.equal(doc.received,1);
 for(const x of city)pg(x,'leave');await check(()=>city.every(x=>!game(x)));
 console.log('12-seat Mafia, private roles, night and vote silence, observer and outsider separation over WS OK');
 d.sendObj('lock',{on:true});await check(()=>s(d).locked);d.close();
 await check(()=>s(friends[0]).players.length===23&&s(friends[0]).host!==s(d).me);
 const h=friends.find(f=>s(f).me===s(friends[0]).host);h.sendObj('round',{n:1});await check(()=>friends.every(f=>s(f).game));
 for(let j=0;j<friends.length;j++)friends[j].sendObj('vote',{id:s(friends[(j+1)%friends.length]).me});
 await check(()=>s(h).game.done);assert.equal(s(h).game.winners.length,23);
 h.sendObj('endRoom');await check(()=>friends.every(f=>f.last.end));
 console.log('Public directory, 24 simultaneous sockets, 25th refused, lock, new host, voting OK');
 const host=await connect(),guest=await connect(),later=await connect();
 host.sendObj('create',{mode:'ask',max:5});
 await check(()=>s(host)&&guest.last.list.rooms.some(x=>x.code===s(host).code&&x.mode==='ask'&&x.max===5));
 const inv={code:s(host).code};guest.sendObj('enter',inv);await check(()=>guest.last.wait&&s(host).pending.length===1);
 assert(!s(guest));host.sendObj('accept',{id:s(host).pending[0].id});await check(()=>s(guest));
 host.sendObj('lock',{on:true});await check(()=>s(guest).locked);
 later.sendObj('enter',inv);await check(()=>later.last.error?.reason==='locked');
 guest.sendObj('walk',{x:520,y:175});await check(()=>host.last.walk?.x===520);
 guest.sendObj('prefs',{chat:true,listen:false});guest.sendObj('say',{m:'1234'});await check(()=>guest.last.error?.reason==='filter');
 host.sendObj('nick',{nick:'قمر'});await check(()=>host.last.nickSaved?.value==='قمر');
 guest.sendObj('nick',{nick:'قمر'});await check(()=>guest.last.error?.reason==='taken');
 await sleep(950);guest.sendObj('nick',{nick:'test7.com'});await check(()=>guest.last.error?.reason==='badNick');
 host.sendObj('prefs',{listen:true});guest.sendObj('prefs',{listen:true});guest.sendObj('micStart',{seq:1});
 await check(()=>guest.last.micReady?.seq===1);
 for(let i=0;i<5;i++)guest.send(Buffer.alloc(2560,i));
 await check(()=>host.received===5);
 guest.sendObj('micStop',{seq:1});host.sendObj('endRoom');await check(()=>guest.last.end);
 console.log('Duplicate and link/digit nickname refused, five bunched audio packets delivered OK');
 console.log('Listed five-seat approval, lock refusal, walk and digit filter OK')
})().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>all.forEach(w=>w.close()));
