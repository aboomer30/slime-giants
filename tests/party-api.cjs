// غرفة الربع لكل الألعاب. يحتاج: wrangler dev tests/plaza-worker.mjs على 8784 مع --var RACE_FAST:20. ما يلمس الموقع المنشور.
const assert=require('node:assert/strict'),WS=require('ws'),all=[],sleep=n=>new Promise(r=>setTimeout(r,n)),lab='party'+Date.now();
async function check(f,ms=5000){const end=Date.now()+ms;while(Date.now()<end){if(f())return;await sleep(20)}throw Error('Timeout '+f)}
async function connect(){const w=new WS(`ws://127.0.0.1:8784/api/race?lab=${lab}&from=home`);all.push(w);w.last={};w.log=[];w.put=(t,d={})=>w.send(JSON.stringify({t,...d}));w.on('message',m=>{const d=JSON.parse(String(m));w.last[d.t]=d;w.log.push(d)});await check(()=>w.last.hi);return w}
const room=w=>w.last.room,me=w=>room(w).players.find(p=>p.id===room(w).me),table=w=>w.last.tables?.game,FACE={col:2,sk:9,hc:1,hd:'cat',out:'<b>'};
const party=async(n,game)=>{const ws=await Promise.all(Array.from({length:n},connect));ws[0].put('open',{party:true,game,face:FACE});await check(()=>room(ws[0]));for(const w of ws.slice(1)){w.put('enter',{code:room(ws[0]).code,party:true,face:FACE});await check(()=>room(w))}await check(()=>ws.every(w=>room(w).players.length===n));return ws};
const parts={
 // العملاق: ضرباتهم تنجمع، ويفوزون كلهم أول ما تخلص صحته أو يخسرون كلهم بالوقت.
 async giant(){
  const ws=await party(3,'boss'),[a,b,c]=ws,places=()=>ws.map(w=>me(w).place);a.put('go');await check(()=>ws.every(w=>room(w).phase==='race'));assert.equal(room(a).len,3.75);await sleep(3600);
  a.put('sc',{n:100});b.put('sc',{n:100});await sleep(380);assert.equal(room(a).phase,'race');a.put('sc',{n:120});await sleep(120);assert.equal(room(a).phase,'race');
  const t=Date.now();b.put('sc',{n:200});await check(()=>ws.every(w=>room(w).phase==='result'),700);assert(Date.now()-t<700);assert.deepEqual(places(),[1,1,1],'الكل يفوز، حتى اللي ما ضرب');
  a.put('go');await check(()=>room(b).phase==='race'&&me(b).n===0);await sleep(3600);a.put('sc',{n:300});await check(()=>ws.every(w=>room(w).phase==='result'),9000);assert.deepEqual(places(),[2,2,2]);
  // واحد قفل تلفونه: العملاق يصير على قد اللي باقين.
  a.put('go');await check(()=>room(b).phase==='race');c.put('away',{on:true});await sleep(3600);a.put('sc',{n:205});await sleep(150);assert.equal(room(a).phase,'race');b.put('sc',{n:10});await check(()=>room(a).phase==='result',700);assert.equal(me(a).place,1);console.log('Giant: one shared health, all win or all lose, fits who is really there OK')
 },
 async timed(){
  const [a,b,c]=await party(3,'merge');assert.equal(room(a).game,'merge');assert.deepEqual(me(a).face,{col:2,sk:0,hc:1,b:'',ey:'',hd:'cat',mo:'',hn:'',out:'',hat:'',acc:''});
  // الضيف ما يختار ولا يبدأ، والاسم الغلط ما يمر.
  b.put('game',{g:'run'});b.put('go');a.put('game',{g:'__proto__'});a.put('game',{g:'toString'});a.put('game',{g:7});await sleep(200);assert.equal(room(a).game,'merge');assert.equal(room(a).phase,'lobby');
  a.put('go');await check(()=>[a,b,c].every(w=>room(w).phase==='race'));assert(room(a).seed>0&&room(a).seed===room(b).seed);assert.equal(room(a).len,4.5);
  b.put('sc',{n:50});await sleep(150);assert(!a.last.sc,'score before the start');await sleep(3450);
  b.put('sc',{n:50});await check(()=>a.last.sc?.n===50&&a.last.sc.i===me(b).slot);await sleep(380);b.put('sc',{n:20});await sleep(150);assert.equal(a.last.sc.n,50,'score went down');
  b.put('fx');b.put('fx');await check(()=>c.last.fx);await sleep(100);assert.equal(c.log.filter(d=>d.t==='fx').length,1);for(const n of [-4,1.5,'9',1e9]){await sleep(360);c.put('sc',{n})}await sleep(150);assert(a.log.filter(d=>d.t==='sc'&&d.i===me(c).slot).every(d=>d.n===0));
  a.put('sc',{n:70,f:true});await sleep(100);assert.equal(room(a).phase,'race','finished too early');
  await sleep(1500);for(const [w,n] of [[a,90],[b,120],[c,90]])w.put('sc',{n,f:true});await check(()=>room(a).phase==='result',4000);assert.deepEqual([a,b,c].map(w=>[me(w).place,me(w).n]),[[2,90],[1,120],[2,90]]);
  // جولة ثانية نظيفة، وواحد ما يرد: تخلص بالوقت.
  a.put('go');await check(()=>room(b).phase==='race'&&me(b).n===0&&me(b).place===0);c.terminate();await sleep(3600);a.put('sc',{n:5});b.put('sc',{n:9});await check(()=>room(a).phase==='result',9000);assert.deepEqual([me(a).place,me(b).place],[2,1]);console.log('Timed game: same start, live scores, places, second round, silent player OK')
 },
 // الحلبة والغميضة: أماكن اللاعبين توصل للباقين بس وقت اللعب، ونسخة قديمة ما تدخلهم.
 async moves(){
  const make=async(n,game)=>{const ws=await Promise.all(Array.from({length:n},connect));ws[0].put('open',{party:true,game,trk:1,tr6:1,face:FACE});await check(()=>room(ws[0]));for(const w of ws.slice(1)){w.put('enter',{code:room(ws[0]).code,party:true,trk:1,tr6:1,face:FACE});await check(()=>room(w))}return ws},[a,b,c]=await make(3,'track'),mvs=w=>w.log.filter(d=>d.t==='mv').length;
  a.put('mv',{d:[1,2,3]});await sleep(120);assert.equal(mvs(b),0,'قبل اللعب');a.put('go');await check(()=>[a,b,c].every(w=>room(w).phase==='race'));assert.equal(room(a).len,4.5);await sleep(3600);
  a.put('mv',{d:[120,-40,175,0,1053,1]});await check(()=>mvs(b)===1&&mvs(c)===1);assert.deepEqual(b.last.mv,{t:'mv',i:me(a).slot,d:[120,-40,175,0,1053,1]});assert.equal(mvs(a),0);
  a.put('mv',{d:[1]});await sleep(150);assert.equal(mvs(b),1,'أسرع من المسموح');for(const d of [[1.5],['x'],[1e6],Array(8).fill(1),{x:1},null,[null]]){a.put('mv',{d});await sleep(135)}assert.equal(mvs(b),1,'أرقام غلط');
  // اللي ما وصل ما يخلص قبل الوقت، وأول ما يوصلون كلهم تخلص الجولة.
  a.put('sc',{n:800,f:true});b.put('sc',{n:5300,f:true});c.put('sc',{n:5100,f:true});await sleep(150);assert.equal(room(a).phase,'race');await sleep(350);a.put('sc',{n:5050,f:true});await check(()=>room(b).phase==='result',600);assert.deepEqual([a,b,c].map(w=>me(w).place),[3,1,2]);
  // الغميضة: الوقت على قد عددهم، وتخلص أول ما يخلصون أدوارهم.
  a.put('game',{g:'seek'});await check(()=>room(c).game==='seek');a.put('go');await check(()=>room(c).phase==='race');assert.equal(room(c).len,6.75);await sleep(3600);b.put('mv',{d:[1,2,3,4,5,6,7]});await check(()=>a.last.mv?.d.length===7);for(const w of [a,b,c])w.put('sc',{n:10,f:true});await check(()=>room(a).phase==='result',600);
  // ألعاب ثانية ما ترسل أماكن.
  a.put('game',{g:'merge'});a.put('go');await check(()=>room(b).phase==='race'&&room(b).game==='merge');await sleep(3600);const n=mvs(b);a.put('mv',{d:[1,2]});await sleep(150);assert.equal(mvs(b),n);
  const [o]=await party(1,'merge'),p=await connect();p.put('enter',{code:room(o).code,party:true,trk:1,tr6:1});await check(()=>room(p));o.put('game',{g:'track'});await check(()=>o.last.error?.reason==='old');assert.equal(room(o).game,'merge');o.last.error=null;o.put('game',{g:'diff'});await check(()=>o.last.error?.reason==='old');const nw=await connect();nw.put('open',{party:true,game:'diff',dif:1,face:FACE});await check(()=>room(nw)?.game==='diff');
  // الكورة: ١٦ رقم بالرسالة مو أكثر، والفريق نفس النتيجة ونفس المركز.
  nw.put('game',{g:'ball'});await check(()=>nw.last.error?.reason==='old');{const l=await Promise.all([0,1,2].map(connect)),bal={party:true,bal:1,face:FACE};l[0].put('open',{...bal,game:'ball'});await check(()=>room(l[0])?.game==='ball');for(const w of l.slice(1)){w.put('enter',{...bal,code:room(l[0]).code});await check(()=>room(w))}l[0].put('go');await check(()=>l.every(w=>room(w).phase==='race'));await sleep(3600);l[0].put('mv',{d:Array(16).fill(7)});await check(()=>mvs(l[1])===1);await sleep(140);l[0].put('mv',{d:Array(17).fill(7)});await sleep(150);assert.equal(mvs(l[1]),1);const end=room(l[0]).len*1000;await sleep(end-1000);for(const [w,n] of [[l[0],3],[l[1],1],[l[2],3]])w.put('sc',{n,f:true});await check(()=>room(l[0]).phase==='result',5000);assert.deepEqual(l.map(w=>me(w).place),[1,3,1])}
  // عرض الأزياء: نسخة قديمة ما تدخله، ١١ رقم بالكثير، ويخلص قبل الوقت إذا كلهم خلصوا.
  nw.put('game',{g:'show'});await check(()=>nw.last.error?.reason==='old');{const l=await Promise.all([0,1].map(connect)),sh={party:true,shw:1,face:FACE};l[0].put('open',{...sh,game:'show'});await check(()=>room(l[0])?.game==='show');l[1].put('enter',{...sh,code:room(l[0]).code});await check(()=>room(l[1]));l[0].put('go');await check(()=>l.every(w=>room(w).phase==='race'));const len=room(l[0]).len;await sleep(3600);l[0].put('mv',{d:Array(11).fill(1)});await check(()=>mvs(l[1])===1);await sleep(140);l[0].put('mv',{d:Array(12).fill(1)});await sleep(150);assert.equal(mvs(l[1]),1);assert(Math.abs(len-(60+22)/20)<.2,'وقت العرض '+len);for(const [w,n] of [[l[0],4],[l[1],2]])w.put('sc',{n,f:true});await check(()=>room(l[0]).phase==='result',3000);assert.deepEqual(l.map(w=>me(w).place),[1,2])}
  nw.put('game',{g:'park'});await check(()=>nw.last.error?.reason==='old');{const l=await Promise.all([0,1].map(connect)),sh={party:true,prk:1,face:FACE};l[0].put('open',{...sh,game:'park'});await check(()=>room(l[0])?.game==='park');l[1].put('enter',{...sh,code:room(l[0]).code});await check(()=>room(l[1]));l[0].put('go');await check(()=>l.every(w=>room(w).phase==='race'));const len=room(l[0]).len;await sleep(3600);l[0].put('mv',{d:Array(16).fill(1)});await check(()=>mvs(l[1])===1);await sleep(140);l[0].put('mv',{d:Array(17).fill(1)});await sleep(150);assert.equal(mvs(l[1]),1);assert(len>=100/20-.2&&len<=140/20,'وقت الملاهي '+len);for(const [w,n] of [[l[0],9],[l[1],3]])w.put('sc',{n,f:true});await check(()=>room(l[0]).phase==='result',3000);assert.deepEqual(l.map(w=>me(w).place),[1,2])}
  nw.put('game',{g:'hunt'});await check(()=>nw.last.error?.reason==='old');{const l=await Promise.all([0,1].map(connect)),sh={party:true,hnt:1,face:FACE};l[0].put('open',{...sh,game:'hunt'});await check(()=>room(l[0])?.game==='hunt');l[1].put('enter',{...sh,code:room(l[0]).code});await check(()=>room(l[1]));l[0].put('go');await check(()=>l.every(w=>room(w).phase==='race'));const len=room(l[0]).len;await sleep(3600);l[0].put('mv',{d:[1,2,3,0,1]});await check(()=>mvs(l[1])===1);await sleep(140);l[0].put('mv',{d:Array(6).fill(1)});await sleep(150);assert.equal(mvs(l[1]),1);assert(len>=90/20-.2&&len<=130/20,'وقت الكنز '+len);for(const [w,n] of [[l[0],2],[l[1],5]])w.put('sc',{n,f:true});await check(()=>room(l[0]).phase==='result',14000);assert.deepEqual(l.map(w=>me(w).place),[2,1])}
  nw.put('game',{g:'fair'});await check(()=>nw.last.error?.reason==='old');{const l=await Promise.all([0,1].map(connect)),sh={party:true,far:1,cok:1,face:FACE};l[0].put('open',{...sh,game:'fair'});await check(()=>room(l[0])?.game==='fair');l[1].put('enter',{...sh,code:room(l[0]).code});await check(()=>room(l[1]));l[0].put('go');await check(()=>l.every(w=>room(w).phase==='race'));const len=room(l[0]).len;await sleep(3600);l[0].put('mv',{d:Array(8).fill(1)});await check(()=>mvs(l[1])===1);await sleep(140);l[0].put('mv',{d:Array(9).fill(1)});await sleep(150);assert.equal(mvs(l[1]),1);assert(len>=150/20-.2&&len<=190/20,'وقت المدينة '+len);for(const [w,n] of [[l[0],7],[l[1],12]])w.put('sc',{n,f:true});await check(()=>room(l[0]).phase==='result',14000);assert.deepEqual(l.map(w=>me(w).place),[2,1])}console.log('Race and hide and seek: positions only while playing, only whole numbers, early finish, old versions kept out OK')
 },
 async tables(){
  const [a,b]=await party(2,'ludo');a.put('go');await check(()=>table(a)?.kind===7&&table(b)?.kind===7);assert.equal(table(a).players.length,2);assert.equal(room(a).phase,'table');
  const turn=()=>[a,b].find(w=>table(w).turn===table(w).i);let n=0;while(room(a).phase==='table'&&n++<30){const w=turn(),g=table(w),step=g.steps;w.put('pg',{op:'play',n:g.options.length?g.options[0]:4,turn:step});await check(()=>[a,b].every(x=>table(x).steps>step)||room(a).phase!=='table');await sleep(60)}
  // حركة مو بدورك ما تمر، والمتأخر ينتظر.
  const other=[a,b].find(w=>w!==turn()),steps=table(a).steps;other.put('pg',{op:'play',n:4,turn:steps});await sleep(120);assert.equal(table(a).steps,steps);
  const late=await connect();late.put('enter',{code:room(a).code,party:true});await check(()=>late.last.tables);assert.equal(table(late),null);assert.equal(me(late).on,false);
  // واحد طلع: لودو يكمل عنه بوت.
  b.put('bye');await check(()=>room(a).players.length===2);await sleep(150);assert.equal(room(a).phase,'table');assert.equal(table(a).phase,'play');
  // صاحب الغرفة يغير اللعبة وهم يلعبون: الورق مع المتأخر.
  a.put('game',{g:'cards'});await check(()=>room(late).game==='cards'&&room(late).phase==='lobby');a.put('go',{bots:true,lv:0});await check(()=>table(late)?.kind===8);assert.equal(table(late).players.length,4);assert.equal(table(late).hand.length,5);assert(!JSON.stringify(table(late)).includes('"hand":'+JSON.stringify(table(a).hand)));
  late.put('bye');await check(()=>room(a).phase==='lobby'&&room(a).players.length===1);a.put('go');await check(()=>a.last.error?.reason==='alone');console.log('Ludo with turns, late friend, a bot for who left, cards with bots OK');
  // كل ألعاب الطاولة تبدأ من نفس الغرفة.
  const [c,d]=await party(2,'');for(const [g,k,size] of [['fruit',0,2],['tune',1,2],['hide',2,2],['spy',3,3],['swap',4,2],['tag',5,2],['city',6,6]]){c.put('game',{g});await check(()=>room(d).game===g);d.last.tables=null;c.put('go');await check(()=>table(d)?.kind===k);assert.equal(table(d).players.length,size,g);c.put('stop');await check(()=>room(d).phase==='lobby');await sleep(200)}
  // لعبة تخلص: النتيجة توصل للاثنين.
  c.put('game',{g:'fruit'});c.put('go');await check(()=>table(c)?.kind===0&&table(c).phase==='play'&&table(d)?.phase==='play');for(const w of [c,d])for(let i=0;i<6;i++){await check(()=>table(w).players[table(w).i].score===i);w.put('pg',{op:'play',n:table(w).fruit,turn:i});await sleep(60)}
  await check(()=>room(d).phase==='result'&&me(c).place===1&&me(d).place===1);c.put('go');await check(()=>room(d).phase==='table'&&table(d).phase==='play');console.log('All nine table games start, finish and restart in one room OK')
 },
 async routes(){
  // رقم من نوع ثاني: الخدمة تقول وين.
  const [a,b]=await party(2,'run'),jump=await connect(),city=await connect(),old=await connect(),p=await connect();jump.put('open',{maps:1});city.put('open',{city:true});await check(()=>room(jump)&&room(city));
  for(const [w,go] of [[jump,'race'],[city,'city']]){p.last.error=null;p.put('enter',{code:room(w).code,party:true});await check(()=>p.last.error);assert.equal(p.last.error.go,go)}old.put('enter',{code:room(a).code});await check(()=>old.last.error);assert.deepEqual([old.last.error.reason,old.last.error.go],['missing','play']);
  // من غرفة الربع لتحدي القفز وراجعين.
  a.put('game',{g:'obby'});await check(()=>!room(b).party&&room(b).kin);old.last.error=null;old.put('enter',{code:room(a).code});await check(()=>old.last.error);const k=await connect();k.put('enter',{code:room(a).code,party:true,maps:1});await check(()=>room(k)?.players.length===3);
  a.put('stage',{n:1});await check(()=>room(k).stage===1);a.put('go');await check(()=>room(k).phase==='race');b.put('games');await sleep(100);assert.equal(room(k).phase,'race');a.put('games');await check(()=>room(k).party&&room(k).phase==='lobby'&&room(k).game==='');
  a.put('game',{g:'stack'});a.put('go');await check(()=>room(k).phase==='race'&&room(k).game==='stack');
  // انقطع ورجع بنص اللعب، وصاحب الغرفة يطلّع واحد.
  const sid=room(k).sid;k.terminate();await check(()=>room(a).players.some(x=>x.off));const back=await connect();back.put('resume',{sid});await check(()=>room(back)?.phase==='race'&&me(back).on);a.put('remove',{id:room(back).me});await check(()=>back.last.end?.reason==='removed');console.log('Numbers of other rooms are routed, jump game and back, reconnect and removal OK')
 }
};
(async()=>{const names=process.argv[2]?[process.argv[2]]:Object.keys(parts);await Promise.all(names.map(n=>parts[n]()));all.forEach(w=>w.terminate());process.exit(0)})().catch(e=>{console.error(e.message.slice(0,500));process.exit(1)});
