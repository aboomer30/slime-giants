// مراحل العيال: قواعد الخادم على قاعدة مؤقتة بالذاكرة. ما يلمس الموقع المنشور.
const {DatabaseSync}=require('node:sqlite'),assert=require('node:assert/strict'),fs=require('fs'),crypto=require('crypto');
(async()=>{
 const db=new DatabaseSync(':memory:');db.exec(fs.readFileSync('schema.sql','utf8'));db.exec('PRAGMA foreign_keys=ON');
 const worker=(await import('data:text/javascript;base64,'+fs.readFileSync('_worker.js').toString('base64'))).default,{isMade,LEAST,MOST}=await import('../obby/maker.mjs');
 function prepare(q,args=[]){const st=db.prepare(q);return{bind:(...a)=>prepare(q,a),run:()=>st.run(...args),first:()=>st.get(...args),all:()=>({results:st.all(...args)})}}
 const key=n=>crypto.randomBytes(n).toString('hex'),hash=s=>crypto.createHash('sha256').update(s).digest('hex'),owner=key(32);db.prepare('INSERT INTO admins(device) VALUES(?)').run(hash('device:'+owner));
 async function post(path,data,status=200,admin=false){const origin='https://slime-giants.pages.dev',body=JSON.stringify(data),r=await worker.fetch(new Request(origin+'/api/'+path,{method:'POST',headers:{Origin:origin,'Content-Type':'application/json','Content-Length':String(Buffer.byteLength(body)),cookie:admin?'__Host-sgOwner='+owner:''},body}),{GIFTS:{prepare,batch:jobs=>jobs.map(x=>x.run())}});assert.equal(r.status,status,path+' '+(data.action||data.op||'')+' HTTP '+r.status);return r.json()}
 const [a,b,c,z]=[1,2,3,4].map(()=>key(32)),maps=(auth,action,o={},s=200)=>post('cloud/maps',{auth,action,...o},s),crew=(auth,action,o={},s=200)=>post('cloud/crew',{auth,action,...o},s);
 for(const auth of [a,b,c]){await post('cloud/save',{auth,rev:0,body:key(64),op:key(16)});await post('cloud/panel',{auth,rev:1,stats:{done:1,made:1,sold:0,coins:1,gems:0,items:[]},received:[]})}
 const id=x=>db.prepare('SELECT player FROM player_profiles WHERE account=?').get(accounts.get(x)).player,accounts=new Map(db.prepare('SELECT account FROM player_profiles ORDER BY rowid').all().map((r,i)=>[[a,b,c][i],r.account]));
 // بدون حساب محفوظ ما ينشر ولا يشوف.
 await maps(z,'list',{},409);
 const card=(nick,more={})=>({nick,face:{b:'round',ey:'big',col:2,...more}}),code='da5b5c5d5h5';
 // النص بس: أقل من ٥ قطع أو أي شي ثاني ينرفض، واللي ينقبل ينبني باللعبة.
 for(const bad of ['da5b5c5d5','da5b5c5d5i5','xa5b5c5d5h5','da5b5c5d5h0','d'+'a5'.repeat(16),7,'<b>a</b>'])await maps(a,'put',{code:bad,card:card('نجمة')},400);
 assert(isMade(code)&&LEAST<=5&&MOST===15);let r=await maps(a,'put',{code,card:card('نجمة',{hat:'<x>'})});assert.deepEqual(r.mine,{code,plays:0,hearts:0});
 r=await maps(a,'list');assert.equal(r.mine.code,code);assert.deepEqual(r.maps,[],'مرحلته ما تطلع له مع الباقي');
 // الغريب: اللقب والوجه بس. ما فيه اسم ولا رقم حساب.
 db.prepare('INSERT INTO names(account,name) SELECT account,? FROM player_profiles WHERE player=?').run('اسم تجربة',id(a));
 r=await maps(b,'list');assert.equal(r.maps.length,1);const seen=r.maps[0];assert.deepEqual([seen.player,seen.code,seen.nick,seen.name,seen.pal,seen.played,seen.loved],[id(a),code,'نجمة',undefined,0,0,0]);assert.equal(seen.face.hat,'');assert(!JSON.stringify(r).includes('اسم تجربة')&&!JSON.stringify(r).includes(accounts.get(a)));
 // لقب مو مسموح ينمسح، والمرحلة تبقى.
 await maps(c,'put',{code:'na1a2a3a4a5',card:card('www واتس')});assert.equal((await maps(b,'list')).maps.find(m=>m.player===id(c)).nick,'');
 // الربع المقبولين يشوفون الاسم، ومراحلهم أول.
 await crew(a,'on');await crew(b,'on');await crew(a,'request',{to:id(b)});assert.equal((await maps(b,'list')).maps.find(m=>m.player===id(a)).name,undefined);await crew(b,'accept',{to:id(a)});
 r=await maps(b,'list');assert.deepEqual(r.maps.map(m=>[m.player,m.name]),[[id(a),'اسم تجربة'],[id(c),undefined]]);
 // اللعب والقلب: مرة وحدة لكل طفل، والقلب بعد اللعب، وما يحط لنفسه.
 await maps(b,'heart',{to:id(a)},409);assert.deepEqual(await maps(b,'play',{to:id(a)}),{plays:1,hearts:0});assert.deepEqual(await maps(b,'play',{to:id(a)}),{plays:1,hearts:0});assert.deepEqual(await maps(b,'heart',{to:id(a)}),{plays:1,hearts:1});assert.deepEqual(await maps(b,'heart',{to:id(a)}),{plays:1,hearts:1});
 await maps(a,'play',{to:id(a)},400);await maps(a,'play',{to:'x'},400);await maps(a,'play',{to:'0000000000'},404);await maps(c,'play',{to:id(a)});assert.deepEqual((await maps(a,'list')).mine,{code,plays:2,hearts:1});r=(await maps(b,'list')).maps.find(m=>m.player===id(a));assert.deepEqual([r.played,r.loved],[1,1]);
 // مرحلة وحدة لكل طفل: اليديدة تبدل القديمة، والقلوب تبقى. و٢٠ تبديل باليوم.
 r=await maps(a,'put',{code:'sa5b5c5d5h5',card:card('نجمة')});assert.deepEqual(r.mine,{code:'sa5b5c5d5h5',plays:2,hearts:1});assert.equal(db.prepare('SELECT count(*) n FROM kid_maps WHERE player=?').get(id(a)).n,1);
 for(let i=0;i<18;i++)await maps(a,'put',{code,card:card('نجمة')});await maps(a,'put',{code,card:card('نجمة')},429);db.prepare('UPDATE kid_maps SET day=day-1').run();await maps(a,'put',{code,card:card('قمر')});assert.equal((await maps(c,'list')).maps[0].nick,'قمر');
 // المحظور من بينهم، والمحظور من المالك، والمخفية: ما تطلع ولا تنلعب.
 await crew(c,'on');await crew(c,'block',{to:id(a)});assert.deepEqual((await maps(c,'list')).maps,[]);assert(!(await maps(a,'list')).maps.length);await maps(c,'play',{to:id(a)},404);await crew(c,'unblock',{to:id(a)});
 db.prepare('INSERT INTO plaza_bans(peer) VALUES(?)').run(id(c));assert(!(await maps(b,'list')).maps.some(m=>m.player===id(c)));db.prepare('DELETE FROM plaza_bans').run();
 await post('maps',{},403);r=await post('maps',{},200,true);assert.deepEqual(r.maps.map(m=>[m.player,m.name,m.hidden]).sort(),[[id(a),'اسم تجربة',0],[id(c),null,0]].sort());
 await post('maps',{op:'hide',player:id(a)},400,true);await post('maps',{op:'hide',player:id(a),hidden:true},200,true);assert(!(await maps(b,'list')).maps.some(m=>m.player===id(a)));await maps(b,'play',{to:id(a)},404);assert.equal((await maps(a,'put',{code,card:card('قمر')})).mine.code,code);assert(!(await maps(b,'list')).maps.some(m=>m.player===id(a)),'نشرها مرة ثانية ما يطلعها');await post('maps',{op:'hide',player:id(a),hidden:false},200,true);assert((await maps(b,'list')).maps.some(m=>m.player===id(a)));
 // يشيلها، أو يطفي الربع، أو ينمسح حسابه: تنشال ومعاها قلوبها.
 assert.equal((await maps(c,'drop')).mine,null);await crew(a,'off');assert.equal(db.prepare('SELECT count(*) n FROM kid_maps').get().n,0);assert.equal(db.prepare('SELECT count(*) n FROM map_plays').get().n,0);
 await maps(b,'put',{code,card:card('شمس')});await post('cloud/remove',{auth:b,rev:1});assert.equal(db.prepare('SELECT count(*) n FROM kid_maps').get().n,0);
 await maps(a,'nope',{},400);console.log('kids levels: one each, names for friends only, plays and hearts once, hide, block, ban, delete OK')
})().catch(e=>{console.error(e.message,e.stack?.split('\n').slice(1,4).join('\n').slice(0,500));process.exitCode=1});
