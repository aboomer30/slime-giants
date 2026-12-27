// تحدّى صاحبك: قواعد الخادم على قاعدة مؤقتة بالذاكرة. ما يلمس الموقع المنشور.
const {DatabaseSync}=require('node:sqlite'),assert=require('node:assert/strict'),fs=require('fs'),crypto=require('crypto');
(async()=>{
 const db=new DatabaseSync(':memory:');db.exec(fs.readFileSync('schema.sql','utf8'));db.exec('PRAGMA foreign_keys=ON');
 const worker=(await import('data:text/javascript;base64,'+fs.readFileSync('_worker.js').toString('base64'))).default,{OK,MOST}=await import('../play/ghost.mjs');
 function prepare(q,args=[]){const st=db.prepare(q);return{bind:(...a)=>prepare(q,a),run:()=>st.run(...args),first:()=>st.get(...args),all:()=>({results:st.all(...args)})}}
 const key=n=>crypto.randomBytes(n).toString('hex');
 async function post(path,data,status=200){const origin='https://slime-giants.pages.dev',body=JSON.stringify(data),r=await worker.fetch(new Request(origin+'/api/'+path,{method:'POST',headers:{Origin:origin,'Content-Type':'application/json','Content-Length':String(Buffer.byteLength(body))},body}),{GIFTS:{prepare,batch:jobs=>jobs.map(x=>x.run())}});assert.equal(r.status,status,JSON.stringify(data).slice(0,200)+' '+r.status);return r.json()}
 const [a,b,c]=[1,2,3].map(()=>key(32)),crew=(auth,action,o={},s=200)=>post('cloud/crew',{auth,action,...o},s),ids={};
 for(const auth of [a,b,c]){await post('cloud/save',{auth,rev:0,body:key(64),op:key(16)});await post('cloud/panel',{auth,rev:1,stats:{done:1,made:1,sold:0,coins:1,gems:0,items:[]},received:[]});ids[auth]=(await crew(auth,'on')).id}
 const [A,B,C]=[a,b,c].map(x=>ids[x]),run={game:'run',stage:0,seed:4294967295,score:321,path:'jAApAZ~Bc'};
 // مو ربع: ما يوصل تحدي.
 await crew(a,'dare',{to:B,...run},403);await crew(a,'request',{to:B});await crew(a,'dare',{to:B,...run},403);await crew(b,'accept',{to:A});
 // كل خانة تنفحص.
 for(const bad of [{game:'merge'},{stage:-1},{stage:100},{seed:-1},{seed:2**32},{score:0},{score:1.5},{score:1e7},{path:''},{path:'<b>'},{path:'مرحبا'},{path:'a b'},{path:'a'.repeat(6001)},{path:7}])await crew(a,'dare',{to:B,...run,...bad},400);
 assert(OK.test(run.path)&&MOST===6000);await crew(a,'dare',{to:A,...run},400);await crew(a,'dare',{to:C,...run},403);
 await crew(a,'dare',{to:B,...run});
 let p=await crew(b,'pulse');assert.equal(p.duels,1);assert.equal((await crew(a,'pulse')).duels,0);assert.equal((await crew(c,'pulse')).duels,0);
 let l=await crew(b,'dares');assert.deepEqual(l.back,[]);assert.equal(l.mine.length,1);assert.deepEqual([l.mine[0].player,l.mine[0].game,l.mine[0].stage,l.mine[0].score,l.mine[0].path,l.mine[0].result],[A,'run',0,321,undefined,null]);
 assert.deepEqual(await crew(b,'take',{to:A}),run);await crew(a,'take',{to:B},404);await crew(c,'take',{to:A},403);
 // يلعبه وتوصل النتيجة لصاحبها مرة وحدة.
 await crew(b,'beat',{to:A,score:-1},400);await crew(b,'beat',{to:A,score:400});await crew(b,'beat',{to:A,score:999},404);await crew(b,'take',{to:A},404);
 assert.equal((await crew(b,'pulse')).duels,0);assert.equal((await crew(a,'pulse')).duels,1);l=await crew(a,'dares');assert.deepEqual([l.mine.length,l.back[0].player,l.back[0].score,l.back[0].result],[0,B,321,400]);
 // ما تنمسح نتيجة لين تنشاف، وغيره ما يقدر يمسحها.
 await crew(b,'seen',{to:A});assert.equal((await crew(a,'dares')).back.length,1);await crew(a,'seen',{to:B});assert.equal((await crew(a,'dares')).back.length,0);
 // تحديين بنفس الوقت: كل واحد يتحدى الثاني.
 await crew(b,'dare',{to:A,...run,game:'track',stage:2});await crew(a,'dare',{to:B,...run,game:'obby',stage:1});assert.equal((await crew(a,'take',{to:B})).game,'track');assert.equal((await crew(b,'take',{to:A})).game,'obby');
 // «مو الحين» يمسحه من عندي بس.
 await crew(b,'skip',{to:A});assert.equal((await crew(b,'dares')).mine.length,0);assert.equal((await crew(a,'dares')).mine.length,1);
 // اليديد ياخذ مكان القديم، وعشر باليوم لكل صاحب.
 for(let i=0;i<10;i++)await crew(a,'dare',{to:B,...run,score:i+1});await crew(a,'dare',{to:B,...run},429);l=await crew(b,'dares');assert.deepEqual([l.mine.length,l.mine[0].score],[1,10]);
 db.exec('UPDATE duels SET day=day-1');await crew(a,'dare',{to:B,...run});assert.equal(db.prepare('SELECT n FROM duels WHERE sender=?').get(A).n,1);
 // بعد أسبوعين يروح بروحه.
 db.exec('UPDATE duels SET at=at-1209601');assert.equal((await crew(b,'pulse')).duels,0);await crew(b,'take',{to:A},404);await crew(b,'dares');assert.equal(db.prepare('SELECT count(*) n FROM duels').get().n,0);
 // ينمسح مع الصداقة، والحظر، وإيقاف المشاركة.
 const left=()=>db.prepare('SELECT count(*) n FROM duels').get().n,bond=async(x,y)=>{await crew(x,'request',{to:ids[y]});await crew(y,'accept',{to:ids[x]})},both=async()=>{await crew(a,'dare',{to:B,...run});await crew(b,'dare',{to:A,...run});assert.equal(left(),2)};
 await both();await crew(b,'drop',{to:A});assert.equal(left(),0);await bond(a,b);await both();await crew(a,'off');assert.equal(left(),0);await crew(a,'on');await bond(a,b);await both();await crew(b,'block',{to:A});assert.equal(left(),0);
 // الحساب المحذوف ما يخلي وراه شي.
 await crew(b,'unblock',{to:A});await bond(a,b);await both();db.prepare('DELETE FROM crew WHERE player=?').run(A);assert.equal(left(),0);
 console.log('duels api OK')
})().catch(e=>{console.error(e);process.exit(1)});
