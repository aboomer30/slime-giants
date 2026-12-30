const hex=bytes=>Array.from(new Uint8Array(bytes),b=>b.toString(16).padStart(2,'0')).join('');
const random=n=>hex(crypto.getRandomValues(new Uint8Array(n)));
const hash=async s=>hex(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s)));
const reply=(data,status=200,headers={})=>Response.json(data,{status,headers:{'Cache-Control':'no-store','X-Content-Type-Options':'nosniff',...headers}});
const error=status=>reply({error:status},status);
const voucher=s=>typeof s==='string'&&/^[a-f0-9]{32}$/.test(s);
const valid=(x,m)=>Number.isInteger(x)&&x>=0&&x<=m;

// A random capability authorizes one encrypted save. Only its digest is stored.
const uidOK=s=>typeof s==='string'&&/^[a-f0-9]{64}$/.test(s);
const playerOK=s=>typeof s==='string'&&/^[0-9A-F]{10}$/.test(s);
const catalogGift=({coins,gems,extras})=>valid(coins,50000)&&valid(gems,5000)&&Array.isArray(extras)&&extras.length<=5&&extras.every(k=>['shoes','drill','royal','galaxy','moves'].includes(k))&&!!(coins||gems||extras.length);
// Times and week rollover use Kuwait time. No display names, email addresses or free text.
const eventThemes=['stars','spring','friends','feast','rainbow'];
const todaySG=()=>Math.floor((Date.now()+10800000)/86400000);
const weekSG=()=>Math.floor((todaySG()+4)/7);
const rankSG=`WITH podium AS (SELECT account,ms,label,row_number() OVER(ORDER BY ms,finished,account) AS place FROM island_race WHERE week=? AND ms IS NOT NULL)`;
async function enqueueSG(db,account,id,gift){
 const key=(await hash('sg-event-v1:'+id+':'+account)).slice(0,32);
 const row=await db.prepare(`INSERT INTO inbox(id,account,coins,gems,extras) VALUES(?,?,?,?,?) ON CONFLICT(id) DO NOTHING RETURNING id`).bind(key,account,gift.coins,gift.gems,gift.extras).first();
 if(row)return {claimed:false};
 const old=await db.prepare('SELECT claimed FROM inbox WHERE account=? AND id=?').bind(account,key).first();
 return {claimed:!!old?.claimed}
}
async function activeSG(db,account){
 const active=await db.prepare('SELECT id,theme,coins,gems,extras,ends FROM island_events WHERE stopped=0 AND begins<=unixepoch() AND ends>unixepoch() AND code IS NULL ORDER BY created DESC LIMIT 8').all();
 const events=[];
 for(const g of active.results){
  const state=await enqueueSG(db,account,g.id,g);
  if(!state.claimed)events.push({theme:g.theme,ends:g.ends})
 }
 return events
}
async function islandAPI(db,account,d){
 if(!await db.prepare('SELECT 1 FROM player_profiles WHERE account=?').bind(account).first())return error(403);
 const week=weekSG(),day=todaySG();
 const now=Date.now();
 switch(d.action){
 case 'redeem':{
  if(typeof d.code!=='string'||!/^[A-Z0-9]{4,16}$/.test(d.code))return error(400);
  const g=await db.prepare('SELECT * FROM island_events WHERE stopped=0 AND begins<=unixepoch() AND ends>unixepoch() AND code=?').bind(d.code).first();
  return g?reply({...await enqueueSG(db,account,g.id,g),theme:g.theme}):error(404)
 }
 case 'board':{
  const rows=await db.prepare(rankSG+'SELECT ms,label,account=? AS mine FROM podium ORDER BY place LIMIT 20').bind(week,account).all();
  const mine=await db.prepare(rankSG+'SELECT place,ms FROM podium WHERE account=?').bind(week,account).first();
  const previous=await db.prepare(rankSG+'SELECT place FROM podium WHERE account=? AND place<=3').bind(week-1,account).first();
  let reward=false;
  if(previous)reward=!(await enqueueSG(db,account,'podium-'+(week-1),{coins:0,gems:[0,10,6,3][previous.place],extras:''})).claimed;
  return reply({rows:rows.results,mine,reward})
 }
 case 'start':{
  const ticket=random(16),label='نجم '+random(3).toUpperCase();
  await db.prepare('DELETE FROM island_race WHERE week<?').bind(week-1).run();
  await db.prepare(`INSERT INTO island_race(week,account,label,ticket,start_ms) VALUES(?,?,?,?,?) ON CONFLICT(week,account) DO UPDATE SET ticket=excluded.ticket,start_ms=excluded.start_ms`).bind(week,account,label,ticket,now).run();
  return reply({week,ticket})
 }
 case 'finish':{
  if(!voucher(d.ticket))return error(400);
  const result=await db.prepare(`UPDATE island_race SET ticket=NULL, finished=CASE WHEN ms IS NULL OR ?-start_ms<ms THEN ? ELSE finished END,ms=min(coalesce(ms,3600000),?-start_ms)
    WHERE week=? AND account=? AND ticket=? AND ?-start_ms BETWEEN 4000 AND 3600000 RETURNING ms`).bind(now,now,now,week,account,d.ticket,now).first();
  return result?reply(result):error(409)
 }
 case 'leave':await db.prepare('DELETE FROM island_race WHERE week=? AND account=?').bind(week,account).run();return reply({ok:true});
 case 'stats':{
  if(!valid(d.stage,200)||!d.stage||!valid(d.seconds,3600)||!d.seconds||typeof d.lost!=='boolean'||!voucher(d.run))return error(400);
  await db.prepare('INSERT OR IGNORE INTO island_rounds(account,run,day,stage,seconds,lost) VALUES(?,?,?,?,?,?)').bind(account,d.run,day,d.stage,d.seconds,+d.lost).run();
  await db.prepare('DELETE FROM island_rounds WHERE day<?').bind(day-29).run();
  return reply({ok:true})
 }
 case 'clear':await db.prepare('DELETE FROM island_rounds WHERE account=?').bind(account).run();return reply({ok:true});
 default:return error(400)
 }
}
async function eventAdmin(db,d){
 if(!voucher(d.op))return error(400);
 if(d.stop===true){
  const x=await db.prepare('UPDATE island_events SET stopped=1 WHERE id=? RETURNING id').bind(d.op).first();
  return x?reply({ok:true}):error(404)
 }
 if(!catalogGift(d)||!eventThemes.includes(d.theme)||!valid(d.delay,720)||!valid(d.hours,720)||!d.hours||typeof d.code!=='string'||(d.code&&!/^[A-Z0-9]{4,16}$/.test(d.code)))return error(400);
 const row=await db.prepare(`INSERT INTO island_events(id,theme,code,begins,ends,coins,gems,extras)
 SELECT ?,?,?,unixepoch()+?,unixepoch()+?,?,?,? WHERE ? IS NOT NULL OR (SELECT count(*) FROM island_events WHERE code IS NULL AND stopped=0 AND ends>unixepoch())<8 ON CONFLICT DO NOTHING RETURNING id`)
 .bind(d.op,d.theme,d.code||null,d.delay*3600,(d.delay+d.hours)*3600,d.coins,d.gems,d.extras.join(','),d.code||null).first();
 if(!row&&!await db.prepare('SELECT 1 FROM island_events WHERE id=?').bind(d.op).first())return error(409);
 return reply({ok:true})
}
async function islandReport(db){
 const cutoff=todaySG()-29;
 const events=await db.prepare('SELECT * FROM island_events ORDER BY (stopped=0 AND ends>unixepoch()) DESC,created DESC,rowid DESC LIMIT 40').all();
 const totals=await db.prepare(`SELECT count(*) AS players,sum(seconds) AS duration,sum(rounds) AS rounds,sum(days>1) AS repeat_players FROM (SELECT account,sum(seconds) AS seconds,count(*) AS rounds,count(distinct day) AS days FROM island_rounds WHERE day>=? GROUP BY account)`).bind(cutoff).first();
 const stages=await db.prepare('SELECT stage,sum(lost) AS losses,count(*) AS rounds FROM island_rounds WHERE day>=? GROUP BY stage HAVING sum(lost)>0 ORDER BY losses DESC,stage LIMIT 10').bind(cutoff).all();
 return {events:events.results,totals,stages:stages.results}
}

// Top-ups: a player can only ask, any time, with one request waiting. No money: the prices on the page are pretend. Coins move after an approved owner device says yes.
// why 11 to 16 is one of these packs (gold, gems). 0 to 6 comes from a page that was open before the packs.
const PACKS=[[50,1],[200,4],[450,8],[700,12],[1000,18],[1500,25]];
const askOf=(db,account)=>db.prepare('SELECT id,coins,gems,why,wish,created,state FROM asks WHERE account=?').bind(account).first();
const nick=s=>typeof s==='string'&&s.length>0&&s.length<=14&&s===s.trim()&&!/[\p{C}<>]/u.test(s);
async function askAPI(db,account,d){
 const pack=PACKS[d.why-11],fits=pack?d.coins===pack[0]&&d.gems===pack[1]:d.why<7&&valid(d.coins,200)&&valid(d.gems,10)&&(d.coins>0)!==(d.gems>0);
 if(!voucher(d.op)||!nick(d.name)||!valid(d.why,16)||!fits||typeof d.wish!=='boolean')return error(400);
 await db.prepare(`INSERT INTO asks(account,id,name,coins,gems,why,wish) SELECT account,?,?,?,?,?,? FROM player_profiles WHERE account=?
  ON CONFLICT(account) DO UPDATE SET id=excluded.id,name=excluded.name,coins=excluded.coins,gems=excluded.gems,why=excluded.why,wish=excluded.wish,created=unixepoch(),state=0,decided=NULL
  WHERE asks.state!=0 AND asks.id!=excluded.id`).bind(d.op,d.name,d.coins,d.gems,d.why,+d.wish,account).run();
 const ask=await askOf(db,account);
 return !ask?error(403):ask.id===d.op?reply({ask}):error(409)
}
// The balance lives on the player's device, so this is a hint for the founder and never blocks anyone.
// Best cases in the game: about 70 gold and 1 gem a mix, 145 gold and 5 gems a sale. The rest covers daily prizes, the road and orders.
async function watchGold(db,account,rev,prev,now){
 const known=!!prev.player,was=k=>known?prev[k]:0,coins=now.coins-was('coins'),gems=now.gems-was('gems'),base=known?[800,40]:[1500,80];
 if(coins<=base[0]&&gems<=base[1])return;
 const got=await db.prepare('SELECT coalesce(sum(coins),0) AS c,coalesce(sum(gems),0) AS g FROM inbox WHERE account=? AND claimed>=?').bind(account,was('last_seen')).first();
 const made=Math.max(0,now.made-was('made')),sold=Math.max(0,now.sold-was('sold')),days=known?Math.min(30,Math.max(0,(Date.now()/1000-prev.last_seen)/86400)):0;
 if(coins<=base[0]+400*days+72*made+145*sold+got.c&&gems<=base[1]+10*days+3*made+5*sold+got.g)return;
 await db.prepare(`INSERT INTO odd(account,revision,coins,gems,first) VALUES(?,?,?,?,?)
  ON CONFLICT(account) DO UPDATE SET revision=excluded.revision,coins=excluded.coins+iif(seen,0,coins),gems=excluded.gems+iif(seen,0,gems),first=iif(seen,0,first),created=unixepoch(),seen=0
  WHERE odd.revision!=excluded.revision`).bind(account,rev,Math.max(0,coins),Math.max(0,gems),+!known).run()
}
// SG-26. One founder account. Only an approved owner device chooses it; the linked email is fixed at that moment.
async function founderAdmin(db,d){
 if(!playerOK(d.player))return error(400);
 const r=await db.prepare(`INSERT INTO founder(one,account,guardian) SELECT 1,p.account,l.guardian FROM player_profiles p LEFT JOIN parent_links l USING(account) WHERE p.player=?
  ON CONFLICT(one) DO UPDATE SET account=excluded.account,guardian=excluded.guardian RETURNING guardian IS NOT NULL AS linked`).bind(d.player).first();
 return r?reply(r):error(409)
}
// SG-49. The owner links children they know as friends. A child who turned friends off stays off until the owner confirms, and blocks are kept.
async function friendsAdmin(db,d){
 const all=async(q,...a)=>(await db.prepare(q).bind(...a).all()).results;
 if(d.op==='link'){
  const ids=Array.isArray(d.players)?[...new Set(d.players)]:[],list=JSON.stringify(ids);
  if(ids.length<2||ids.length>24||!ids.every(playerOK))return error(400);
  const rows=await all('SELECT p.player,c.enabled FROM player_profiles p LEFT JOIN crew c USING(player) WHERE p.player IN (SELECT value FROM json_each(?))',list);
  if(rows.length!==ids.length)return error(409);
  const off=rows.filter(r=>r.enabled===0).map(r=>r.player);
  if(off.length&&d.force!==true)return reply({off});
  await db.prepare('INSERT INTO crew(player,enabled) SELECT value,1 FROM json_each(?) WHERE true ON CONFLICT(player) DO UPDATE SET enabled=1').bind(list).run();
  await db.prepare(`INSERT INTO bonds(a,b,sender,accepted) SELECT x.value,y.value,x.value,1 FROM json_each(?1) x JOIN json_each(?1) y ON x.value<y.value
   WHERE NOT EXISTS(SELECT 1 FROM plaza_blocks WHERE (actor=x.value AND peer=y.value) OR (actor=y.value AND peer=x.value)) ON CONFLICT(a,b) DO UPDATE SET accepted=1,updated=unixepoch()`).bind(list).run()
 }else if(d.op==='unlink'){
  if(!playerOK(d.a)||!playerOK(d.b))return error(400);
  const [a,b]=[d.a,d.b].sort();await db.prepare('DELETE FROM bonds WHERE a=? AND b=?').bind(a,b).run();await db.prepare('DELETE FROM invites WHERE (sender=? AND target=?) OR (sender=? AND target=?)').bind(a,b,b,a).run()
 }else if(d.op!==undefined)return error(400);
 const players=await all('SELECT p.player,coalesce(n.name,a.name) AS name FROM player_profiles p LEFT JOIN asks a USING(account) LEFT JOIN names n USING(account) ORDER BY p.last_seen DESC LIMIT 100'),
  pairs=await all('SELECT b.a,b.b,(SELECT coalesce(n.name,k.name) FROM player_profiles p LEFT JOIN asks k USING(account) LEFT JOIN names n USING(account) WHERE p.player=b.a) AS an,(SELECT coalesce(n.name,k.name) FROM player_profiles p LEFT JOIN asks k USING(account) LEFT JOIN names n USING(account) WHERE p.player=b.b) AS bn FROM bonds b WHERE b.accepted=1 ORDER BY b.updated DESC LIMIT 1500');
 return reply({players,pairs})
}
async function askAdmin(db,d){
 if(d.op==='seen'){
  if(!playerOK(d.player))return error(400);
  await db.prepare('UPDATE odd SET seen=1 WHERE account=(SELECT account FROM player_profiles WHERE player=?)').bind(d.player).run()
 }else if(d.op!==undefined){
  if(!voucher(d.id)||!['yes','no'].includes(d.op))return error(400);
  const yes=d.op==='yes';
  // The founder may give any amount up to the gift limits. The request id is the gift id, so a second tap never pays twice.
  if(yes&&(!valid(d.coins,50000)||!valid(d.gems,5000)||!(d.coins||d.gems)))return error(400);
  if(yes)await db.prepare(`INSERT INTO inbox(id,account,coins,gems,extras) SELECT id,account,?,?,'' FROM asks WHERE id=? AND state=0 ON CONFLICT(id) DO NOTHING`).bind(d.coins,d.gems,d.id).run();
  if(yes)await db.prepare(`UPDATE asks SET state=1,approved=approved+1,decided=unixepoch(),coins=g.coins,gems=g.gems FROM inbox g WHERE g.id=asks.id AND asks.id=? AND asks.state=0`).bind(d.id).run();
  else await db.prepare(`UPDATE asks SET state=2,decided=unixepoch() WHERE id=? AND state=0 AND NOT EXISTS(SELECT 1 FROM inbox WHERE inbox.id=asks.id)`).bind(d.id).run();
  const now=await db.prepare('SELECT state,coins,gems FROM asks WHERE id=?').bind(d.id).first();
  if(!now||now.state!==(yes?1:2)||yes&&(now.coins!==d.coins||now.gems!==d.gems))return error(409)
 }
 const rows=await db.prepare(`SELECT a.id,coalesce(n.name,a.name) AS name,a.coins,a.gems,a.why,a.wish,a.created,a.approved,p.player,p.done,p.made,p.coins AS gold,p.gems AS jewels
  FROM asks a JOIN player_profiles p USING(account) LEFT JOIN names n USING(account) WHERE a.state=0 ORDER BY a.created LIMIT 100`).all();
 const odd=await db.prepare('SELECT o.coins,o.gems,o.first,o.created,coalesce(n.name,a.name) AS name,p.player,p.coins AS gold,p.gems AS jewels,p.done FROM odd o JOIN player_profiles p USING(account) LEFT JOIN asks a USING(account) LEFT JOIN names n USING(account) WHERE o.seen=0 ORDER BY o.created DESC LIMIT 100').all();
 return reply({asks:rows.results,odd:odd.results})
}
async function playerAPI(db,path,account,d){
 const {rev,stats}=d;
 if(path==='panel'){
  if(!valid(rev,2147483647)||!stats||!valid(stats.done,200)||![stats.made,stats.sold,stats.coins,stats.gems].every(v=>valid(v,1000000000)))return error(400);
  const inventory=stats.items;
  if(!Array.isArray(inventory)||inventory.length>240||inventory.some(v=>!Array.isArray(v)||v.length!==2||typeof v[0]!=='string'||!/^[a-z0-9_:]{1,32}$/i.test(v[0])||!valid(v[1],1000000000)))return error(400);
  const row=await db.prepare(`SELECT p.player,p.coins,p.gems,p.made,p.sold,p.last_seen,g.revision FROM game_saves g LEFT JOIN player_profiles p ON p.account=g.account WHERE g.account=?`).bind(account).first();
  if(!row||row.revision!==rev)return error(409);
  const player=row.player||random(5).toUpperCase();
  await db.prepare(`INSERT INTO player_profiles(account,player,done,made,sold,coins,gems,inventory)
   SELECT account,?,?,?,?,?,?,? FROM game_saves WHERE account=? AND revision=?
   ON CONFLICT(account) DO UPDATE SET done=excluded.done,made=excluded.made,sold=excluded.sold,coins=excluded.coins,gems=excluded.gems,inventory=excluded.inventory,last_seen=unixepoch()
   WHERE player_profiles.last_seen<=unixepoch()-300 OR player_profiles.done!=excluded.done OR player_profiles.made!=excluded.made OR player_profiles.sold!=excluded.sold OR player_profiles.coins!=excluded.coins OR player_profiles.gems!=excluded.gems OR player_profiles.inventory!=excluded.inventory`)
   .bind(player,stats.done,stats.made,stats.sold,stats.coins,stats.gems,JSON.stringify(inventory),account,rev).run();
  const ids=Array.isArray(d.received)?d.received.filter(voucher).slice(-50):[];
  if(ids.length)await db.prepare(`UPDATE inbox SET claimed=unixepoch() WHERE account=? AND claimed IS NULL AND id IN (SELECT value FROM json_each(?)) AND EXISTS (SELECT 1 FROM game_saves WHERE account=? AND revision=?)`).bind(account,JSON.stringify(ids),account,rev).run();
  if(nick(d.name))await db.prepare(`INSERT INTO names(account,name) SELECT account,? FROM player_profiles WHERE account=?
   ON CONFLICT(account) DO UPDATE SET name=excluded.name WHERE names.name!=excluded.name`).bind(d.name,account).run();
  await watchGold(db,account,rev,row,stats);
  const who=await db.prepare(`SELECT p.player, l.guardian IS NOT NULL AS linked, EXISTS(SELECT 1 FROM founder f WHERE f.account=p.account) AS founder,
   (SELECT count(*) FROM bonds b JOIN crew c ON c.player=p.player AND c.enabled=1 WHERE (b.a=p.player OR b.b=p.player) AND b.accepted=1) AS pals, r.stars,r.note FROM player_profiles p LEFT JOIN parent_links l USING(account) LEFT JOIN reviews r USING(account) WHERE p.account=?`).bind(account).first();
  if(!who)return error(409);
  const events=await activeSG(db,account);
  const gifts=await db.prepare('SELECT id,coins,gems,extras,created FROM inbox WHERE account=? AND claimed IS NULL AND canceled=0 ORDER BY created LIMIT 20').bind(account).all();
  return reply({...who,events,gifts:gifts.results,ask:await askOf(db,account)})
 }
 if(path==='rate'){
  if(!valid(d.stars,5)||d.stars===0||!['fun','more','hard','easy','bug','shop','friends',''].includes(d.note))return error(400);
  const r=await db.prepare(`INSERT INTO reviews(account,stars,note) SELECT account,?,? FROM player_profiles WHERE account=?
   ON CONFLICT(account) DO UPDATE SET stars=excluded.stars,note=excluded.note,updated=unixepoch() RETURNING stars,note`).bind(d.stars,d.note,account).first();
  return r?reply(r):error(403)
 }
 return error(400)
}
async function dashboard(db,d){
 const counts=await db.prepare(`SELECT count(*) AS total,count(l.account) AS registered,count(DISTINCT l.guardian) AS parents,
  count(CASE WHEN last_seen>=unixepoch()-86400 THEN 1 END) AS active,count(r.stars) AS rated,round(avg(r.stars),1) AS average
  FROM player_profiles p LEFT JOIN parent_links l USING(account) LEFT JOIN reviews r USING(account)`).first();
 const term=String(d.search||'').trim().replace(/[%_\p{C}]/gu,'').slice(0,20);
 const rows=await db.prepare(`WITH ranked AS (SELECT row_number() OVER (ORDER BY done DESC,made DESC,player) AS rank,* FROM player_profiles)
 SELECT p.rank,p.player,p.done,p.made,p.sold,p.last_seen,p.joined,p.coins,p.gems,p.inventory,coalesce(n.name,a.name) AS name,EXISTS(SELECT 1 FROM founder f WHERE f.account=p.account) AS founder,l.guardian IS NOT NULL AS linked,r.stars,r.note FROM ranked p
 LEFT JOIN asks a USING(account) LEFT JOIN names n USING(account) LEFT JOIN parent_links l USING(account) LEFT JOIN reviews r USING(account)
 WHERE p.player LIKE ?1 OR coalesce(n.name,a.name) LIKE ?1 ORDER BY p.rank LIMIT 51 OFFSET ?2`).bind('%'+term+'%',valid(d.offset,1000000)?d.offset:0).all();
 const sent=await db.prepare('SELECT i.coins,i.gems,i.extras,i.created,i.claimed,p.player,coalesce(n.name,a.name) AS name FROM inbox i JOIN player_profiles p USING(account) LEFT JOIN asks a USING(account) LEFT JOIN names n USING(account) ORDER BY i.created DESC,i.rowid DESC LIMIT 30').all();
 const notes=await db.prepare('SELECT p.player,n.name,r.stars,r.note,r.updated FROM reviews r JOIN player_profiles p USING(account) LEFT JOIN names n USING(account) ORDER BY r.updated DESC LIMIT 30').all();
 return reply({island:await islandReport(db),counts,players:rows.results.slice(0,50),more:rows.results.length>50,sent:sent.results,notes:notes.results})
}
async function deliver(db,d){
 if(!playerOK(d.player)||!catalogGift(d)||!voucher(d.op))return error(400);
 const r=await db.prepare(`INSERT INTO inbox(id,account,coins,gems,extras) SELECT ?,account,?,?,? FROM player_profiles WHERE player=? ON CONFLICT(id) DO NOTHING RETURNING id`)
  .bind(d.op,d.coins,d.gems,d.extras.join(','),d.player).first();
 if(!r){
  const prev=await db.prepare('SELECT i.id FROM inbox i JOIN player_profiles p USING(account) WHERE i.id=? AND p.player=? AND i.coins=? AND i.gems=? AND i.extras=?').bind(d.op,d.player,d.coins,d.gems,d.extras.join(',')).first();
  if(!prev)return error(409)
 }
 return reply({ok:true})
}
// Firebase checks the ID token. A verified email, by password or by Google, is required for backup and recovery.
const identity=['password','google.com'];
async function parentAPI(env,path,d,device){
 if(typeof d.token!=='string'||d.token.length>8192||!env.SG_PARENT_WRAP)return error(401);
 const response=await fetch('https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=AIzaSyDXWHATpksTbBXiPQD3gRjQuY7HxAgr7gc',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({idToken:d.token})});
 if(!response.ok)return error(401);
 const user=(await response.json()).users?.[0];
 if(!user||user.disabled||!user.emailVerified||!user.providerUserInfo?.some(x=>identity.includes(x.providerId)))return error(403);
 let payload;
 try{payload=JSON.parse(atob(d.token.split('.')[1].replace(/-/g,'+').replace(/_/g,'/')))}catch{return error(401)}
 const now=Date.now()/1000;
 if(payload.aud!=='slime-giants'||payload.iss!=='https://securetoken.google.com/slime-giants'||payload.sub!==user.localId||!payload.email_verified||!identity.includes(payload.firebase?.sign_in_provider)||!(payload.exp>now)||!(payload.auth_time>=now-900)||payload.auth_time>now+60||Number(user.validSince)>payload.auth_time)return error(401);
 const db=env.GIFTS,guardian=await hash('sg-parent-v1:'+user.localId);
 // The founder's verified email approves the browser or installed app it signs in from.
 if(path==='owner'){
  if(!device)return error(401);
  if(!await db.prepare('SELECT 1 FROM founder WHERE guardian=?').bind(guardian).first())return error(409);
  await db.prepare('INSERT INTO admins(device) VALUES(?) ON CONFLICT(device) DO NOTHING').bind(device).run();
  return reply({ok:true})
 }
 if(path==='session'){
  const enc=new TextEncoder();
  const k=await crypto.subtle.importKey('raw',enc.encode(env.SG_PARENT_WRAP),{name:'HMAC',hash:'SHA-256'},false,['sign']);
  const wrap=hex(await crypto.subtle.sign('HMAC',k,enc.encode('sg-wrap-v1:'+user.localId)));
  const list=await db.prepare('SELECT p.player,p.done,l.envelope FROM parent_links l JOIN player_profiles p USING(account) WHERE l.guardian=? ORDER BY l.created DESC').bind(guardian).all();
  return reply({wrap,profiles:list.results})
 }
 if(!uidOK(d.auth))return error(400);
 const account=await hash('sg-account-v1:'+d.auth);
 if(path==='policy'){
  const p=await db.prepare('SELECT p.player,c.policy FROM parent_links l JOIN player_profiles p USING(account) LEFT JOIN crew c USING(player) WHERE l.guardian=? AND l.account=?').bind(guardian,account).first();
  if(!p)return error(403);
  if(!valid(d.policy,3))return reply({policy:p.policy??3});
  await db.prepare('INSERT INTO crew(player,policy) VALUES(?,?) ON CONFLICT(player) DO UPDATE SET policy=excluded.policy').bind(p.player,d.policy).run();
  if(env.PLAZA)await env.PLAZA.get(env.PLAZA.idFromName('squares-v1')).fetch('https://internal/policy',{method:'POST',body:JSON.stringify({player:p.player,policy:d.policy})});
  return reply({policy:d.policy})
 }
 if(path==='link'&&typeof d.envelope==='string'&&/^[a-zA-Z0-9+/]{94,96}={0,2}$/.test(d.envelope)){
  const row=await db.prepare(`INSERT INTO parent_links(account,guardian,envelope) SELECT account,?,? FROM player_profiles WHERE account=? ON CONFLICT(account) DO NOTHING RETURNING created`).bind(guardian,d.envelope,account).first();
  if(!row&&!await db.prepare('SELECT 1 FROM parent_links WHERE account=? AND guardian=?').bind(account,guardian).first())return error(409);
  return reply({ok:true})
 }
 if(path==='unlink'){
  const row=await db.prepare('DELETE FROM parent_links WHERE account=? AND guardian=? RETURNING created').bind(account,guardian).first();
  return row?reply({ok:true}):error(403)
 }
 return error(400)
}

// SG-15. Friend codes are public player numbers. A one-use pass links a
// socket to a profile without sending a save key to a room or another player.
// The account name, for accepted friends only. Strangers and pending requests get the nickname. Phone numbers and links never pass.
const CALLED='(SELECT coalesce(n.name,q.name) FROM player_profiles p LEFT JOIN asks q USING(account) LEFT JOIN names n USING(account) WHERE p.player=c.player) AS name';
const called=s=>typeof s==='string'&&/^[\p{L}\p{M}\p{Extended_Pictographic}\d\u200d\ufe0f' _.-]{1,14}$/u.test(s.trim())&&!/[\d٠-٩]{4}|https?|www|سناب|انستا|واتس|إدارة|ادارة|المشرف|admin|moderator/i.test(s.replaceAll(' ',''))?s.trim():undefined;
// The room nickname and the drawn face: short words and small numbers only, same rules as the rooms service.
function cardOf(c){
 if(!c||typeof c!=='object')return null;const int=(x,n)=>valid(x,n)?x:0,f=c.face||{};
 let nick=typeof c.nick==='string'&&c.nick.length<37?c.nick.normalize('NFKC').trim().replace(/ +/g,' '):'';
 if(!/^[a-zA-Zء-غف-ي ]{2,12}$/.test(nick)||/https?|www|سناب|انستا|واتس|إدارة|ادارة|المشرف|admin|moderator/i.test(nick.replaceAll(' ','')))nick='';
 const face={col:int(f.col,5),sk:int(f.sk,5),hc:int(f.hc,5)};for(const k of ['b','ey','hd','mo','hn','out','hat','acc'])face[k]=typeof f[k]==='string'&&/^[a-z]{1,14}$/.test(f[k])?f[k]:'';
 return {nick,face:JSON.stringify(face)}
}
// SG-47. What accepted friends see of a shop: short art words, colours and small numbers only.
const WORD=/^[a-z0-9_]{1,16}$/,HEXA=/^#[a-f0-9]{6}$/i;
// بيت الطفل المجسم: ترتيب أثاثه بحروف قصيرة، ولون الجدار والأرض، وسلايمات العرض.
const roomOf=h=>h&&typeof h==='object'&&typeof h.r==='string'&&/^(?:[\w-]{3}[0-3]){0,30}$/.test(h.r)?{r:h.r,f:valid(h.f,9)?h.f:0,w:valid(h.w,9)?h.w:0,s:Array.from({length:Math.min(6,Array.isArray(h.s)?h.s.length:0)},(_,i)=>slimeOf(h.s[i]))}:null;
function slimeOf(s){
 if(!s||typeof s!=='object'||typeof s.c!=='string'||!HEXA.test(s.c)||typeof s.t!=='string'||!WORD.test(s.t))return null;const o={c:s.c,t:s.t,seed:valid(s.seed,1e9)?s.seed:1};
 for(const k of ['m','e','gk','x','rr'])if(typeof s[k]==='string'&&WORD.test(s[k]))o[k]=s[k];for(const k of ['gl','w','dy'])if(s[k])o[k]=1;
 if(typeof s.a==='number'&&s.a>=.3&&s.a<1)o.a=Math.round(s.a*100)/100;if([10,20,30,50,100].includes(s.big))o.big=s.big;if(valid(s.pal,4)&&s.pal)o.pal=s.pal;if(typeof s.sw==='string'&&/^[rybwk]{0,3}[1-3]$/.test(s.sw))o.sw=s.sw;
 if(Array.isArray(s.h))o.h=s.h.filter(x=>typeof x==='string'&&WORD.test(x)).slice(0,3);
 if(Array.isArray(s.g))o.g=s.g.filter(q=>Array.isArray(q)&&typeof q[0]==='string'&&WORD.test(q[0])&&typeof q[1]==='string'&&HEXA.test(q[1])).slice(0,3).map(q=>[q[0],q[1],q[2]?1:0]);return o
}
function farmOf(v){const l=v&&valid(v.l,5)?v.l:0;return l?{l,p:Array.isArray(v.p)?v.p.slice(0,12).map(n=>valid(n,30)?n:0):[]}:null}
function shopOf(v){
 if(!v||typeof v!=='object')return null;const fm=farmOf(v.fm),k=valid(v.k,4)?v.k:0,b=slimeOf(v.b),word=x=>typeof x==='string'&&WORD.test(x)?x:'';
 return k||b?.big||fm?{...(fm?{fm}:{}),k,st:word(v.st),l:valid(v.l,5)?v.l:0,pl:word(v.pl),t:[0,1,2,3].map(i=>slimeOf(v.t?.[i])),b:b?.big?b:null,w:valid(v.w,9999)?v.w:0,n:valid(v.n,99999)?v.n:0}:null
}
const DUELS=['run','track','obby'];
const ROOMGAMES=['slime','','fruit','tune','hide','spy','swap','tag','city','ludo','cards','run','stack','math','merge','blocks','ice','sort','boss','car','obby','race','town','sea','beat','track','seek','diff','ball','show','park','hunt','fair','cook','abc','house','secret','freej','isle','pet','draw','jobs','pens','ramadan','winter'];
// SG-76. The children's own levels. A level is its short code: no words, and any order of pieces can be finished (obby/maker.mjs).
// The real name reaches accepted friends only. Everyone else sees the room nickname, or nothing.
const KIDMAP=/^[dsnvc](?:[a-k][1-9]){5,15}$/;
async function mapsAPI(db,account,d){
 const one=(q,...a)=>db.prepare(q).bind(...a).first(),all=async(q,...a)=>(await db.prepare(q).bind(...a).all()).results;
 const id=(await one('SELECT player FROM player_profiles WHERE account=?',account))?.player,to=d.to;
 if(!id)return error(409);
 const COUNTS='(SELECT count(*) FROM map_plays v WHERE v.target=c.player) AS plays,(SELECT count(*) FROM map_plays v WHERE v.target=c.player AND v.heart=1) AS hearts';
 const mine=()=>one(`SELECT c.code,${COUNTS} FROM kid_maps c WHERE c.player=?`,id);
 if(d.action==='put'){
  const card=cardOf(d.card);if(!card||typeof d.code!=='string'||!KIDMAP.test(d.code))return error(400);
  const row=await one(`INSERT INTO kid_maps(player,code,nick,face,day) VALUES(?,?,?,?,?) ON CONFLICT(player) DO UPDATE SET code=excluded.code,nick=excluded.nick,face=excluded.face,
   updated=unixepoch(),n=CASE WHEN day=excluded.day THEN n+1 ELSE 1 END,day=excluded.day WHERE day<>excluded.day OR n<20 RETURNING player`,id,d.code,card.nick,card.face,todaySG());
  return row?reply({mine:await mine()}):error(429)
 }
 if(d.action==='drop'){await db.prepare('DELETE FROM kid_maps WHERE player=?').bind(id).run();return reply({mine:null})}
 if(d.action==='list'){
  const card=cardOf(d.card);
  if(card)await db.prepare('UPDATE kid_maps SET nick=?,face=? WHERE player=? AND (nick<>? OR face<>?)').bind(card.nick,card.face,id,card.nick,card.face).run();
  const rows=await all(`SELECT c.player,c.code,c.nick,c.face,b.a IS NOT NULL AS pal,CASE WHEN b.a IS NOT NULL THEN ${CALLED.replace(/ AS name$/,'')} END AS name,${COUNTS},p.sender IS NOT NULL AS played,coalesce(p.heart,0) AS loved
   FROM kid_maps c LEFT JOIN bonds b ON b.accepted=1 AND ((b.a=?1 AND b.b=c.player) OR (b.b=?1 AND b.a=c.player)) LEFT JOIN map_plays p ON p.target=c.player AND p.sender=?1
   WHERE c.player<>?1 AND c.hidden=0 AND NOT EXISTS(SELECT 1 FROM plaza_bans x WHERE x.peer=c.player) AND NOT EXISTS(SELECT 1 FROM plaza_blocks x WHERE (x.actor=?1 AND x.peer=c.player) OR (x.actor=c.player AND x.peer=?1))
   ORDER BY pal DESC,played,hearts DESC,c.updated DESC LIMIT 60`,id);
  // A page from before SG-80 cannot draw the new worlds and pieces, so it does not get them.
  return reply({mine:await mine(),maps:rows.filter(x=>d.v===2||!/^[vc]|[i-k]/.test(x.code)).map(x=>({...x,name:called(x.name),face:JSON.parse(x.face)}))})
 }
 // Starting a level counts once for each child. The heart is one for each child too, and only after playing.
 if((d.action==='play'||d.action==='heart')&&playerOK(to)&&to!==id){
  if(!await one('SELECT 1 FROM kid_maps WHERE player=? AND hidden=0 AND NOT EXISTS(SELECT 1 FROM plaza_blocks WHERE (actor=? AND peer=?) OR (actor=? AND peer=?))',to,id,to,to,id))return error(404);
  if(d.action==='play')await db.prepare('INSERT OR IGNORE INTO map_plays(target,sender) VALUES(?,?)').bind(to,id).run();
  else if(!await one('UPDATE map_plays SET heart=1 WHERE target=? AND sender=? RETURNING heart',to,id))return error(409);
  return reply(await one(`SELECT ${COUNTS} FROM kid_maps c WHERE c.player=?`,to))
 }
 return error(400)
}
// The owner sees every level with the child's name, and can hide it from everyone.
async function mapsAdmin(db,d){
 if(d.op!==undefined){if(!playerOK(d.player)||typeof d.hidden!=='boolean'||d.op!=='hide')return error(400);await db.prepare('UPDATE kid_maps SET hidden=? WHERE player=?').bind(+d.hidden,d.player).run()}
 const rows=await db.prepare(`SELECT c.player,c.code,c.nick,c.hidden,c.updated,${CALLED},(SELECT count(*) FROM map_plays v WHERE v.target=c.player) AS plays,(SELECT count(*) FROM map_plays v WHERE v.target=c.player AND v.heart=1) AS hearts FROM kid_maps c ORDER BY c.updated DESC LIMIT 200`).all();
 return reply({maps:rows.results})
}
async function crewAPI(db,account,d){
 const one=(q,...a)=>db.prepare(q).bind(...a).first(),all=async(q,...a)=>(await db.prepare(q).bind(...a).all()).results;
 const id=(await one('SELECT player FROM player_profiles WHERE account=?',account))?.player;
 if(!id)return error(409);
 const action=d.action,to=d.to;
 const me=await one('SELECT enabled,policy FROM crew WHERE player=?',id);
 if(action==='pass'){
  const pass=random(16);
  await db.prepare('INSERT INTO crew(player,pass,expires) VALUES(?,?,unixepoch()+60) ON CONFLICT(player) DO UPDATE SET pass=excluded.pass,expires=excluded.expires').bind(id,pass).run();
  return reply({pass})
 }
 if(action==='off'){
  await db.batch([db.prepare("UPDATE crew SET enabled=0,seen=0,home='{}' WHERE player=?").bind(id),
   db.prepare('DELETE FROM bonds WHERE a=? OR b=?').bind(id,id),db.prepare('DELETE FROM invites WHERE sender=? OR target=?').bind(id,id),db.prepare('DELETE FROM cards WHERE player=?').bind(id),db.prepare('DELETE FROM hearts WHERE target=? OR sender=?').bind(id,id),db.prepare('DELETE FROM waters WHERE target=? OR sender=?').bind(id,id),db.prepare('DELETE FROM kid_maps WHERE player=?').bind(id),db.prepare('DELETE FROM kid_isles WHERE player=?').bind(id),db.prepare('DELETE FROM duels WHERE target=? OR sender=?').bind(id,id)]);
  return reply({id,enabled:false})
 }
 if(action==='on'||me?.enabled&&(action==='pulse'||action==='list')){
  const h=d.home||{},int=(x,n)=>valid(x,n)?x:0,shop=shopOf(h.shop),hm=roomOf(h.hm);
  const home=JSON.stringify({pet:int(h.pet,60),stage:int(h.stage,4),decor:int(h.decor,63),album:int(h.album,255),display:int(h.display,255),
   paints:Array.isArray(h.paints)?h.paints.filter(v=>typeof v==='string'&&/^#[a-f0-9]{6}$/i.test(v)).slice(0,4):[],
   layout:Array.from({length:6},(_,i)=>int(h.layout?.[i],9)),zone:int(h.zone,3),vip:int(h.vip,3),...(hm?{hm}:{}),...(shop?{shop}:{})});
  if(action==='on')await db.prepare('INSERT INTO crew(player,enabled,seen,home) VALUES(?,1,unixepoch(),?) ON CONFLICT(player) DO UPDATE SET enabled=1,seen=unixepoch(),home=excluded.home').bind(id,home).run();
  else await db.prepare('UPDATE crew SET seen=unixepoch(),home=? WHERE player=? AND enabled=1 AND (seen<unixepoch()-45 OR home<>?)').bind(home,id,home).run();
 }else if(!me?.enabled)return reply({id,enabled:false});
 const card=cardOf(d.card);
 if(card&&['on','pulse','list','near','ring'].includes(action))await db.prepare('INSERT INTO cards(player,nick,face) VALUES(?,?,?) ON CONFLICT(player) DO UPDATE SET nick=excluded.nick,face=excluded.face WHERE nick<>excluded.nick OR face<>excluded.face').bind(id,card.nick,card.face).run();
 // An open room shows to accepted friends only, for two minutes. The game keeps it alive while the room is open.
 if(action==='ring'){
  if(typeof d.room!=='string'||!/^\d{4}$/.test(d.room)||!ROOMGAMES.includes(d.game))return error(400);
  return await one('UPDATE cards SET room=?,game=?,until=unixepoch()+130 WHERE player=? RETURNING player',d.room,d.game,id)?reply({ok:true}):error(409)
 }
 if(action==='unring'){await db.prepare("UPDATE cards SET room=NULL,game=NULL,until=0 WHERE player=? AND until>0").bind(id).run();return reply({ok:true})}
 const mates=(more='')=>all(`SELECT c.player,c.seen>unixepoch()-105 AS online,${CALLED},k.nick,k.face,CASE WHEN k.until>unixepoch() THEN k.room END AS room,CASE WHEN k.until>unixepoch() THEN k.game END AS game
  FROM bonds b JOIN crew c ON c.player=CASE WHEN b.a=? THEN b.b ELSE b.a END LEFT JOIN cards k ON k.player=c.player
  WHERE (b.a=? OR b.b=?) AND b.accepted=1 AND c.enabled=1 ${more} ORDER BY k.until>unixepoch() DESC,online DESC,c.seen DESC LIMIT 24`,id,id,id).then(r=>r.map(x=>({...x,name:called(x.name),face:x.face?JSON.parse(x.face):null})));
 // Four digits instead of the long letters. Showing them on an open page is the consent; they stop two minutes after the page closes.
 if(action==='code'){
  let row=await one('SELECT code,until-unixepoch() AS left FROM pal_codes WHERE player=? AND code IS NOT NULL AND (until>unixepoch() OR NOT EXISTS(SELECT 1 FROM pal_codes o WHERE o.code=pal_codes.code AND o.player<>pal_codes.player AND o.until>unixepoch()))',id);
  for(let i=0;!row&&i<8;i++){
   const n=String(crypto.getRandomValues(new Uint32Array(1))[0]%9000+1000);
   row=await one('INSERT INTO pal_codes(player,code,until) SELECT ?,?,unixepoch()+120 WHERE NOT EXISTS(SELECT 1 FROM pal_codes WHERE code=? AND until>unixepoch()-2592000) ON CONFLICT(player) DO UPDATE SET code=excluded.code,until=excluded.until RETURNING code,120 AS left',id,n,n)
  }
  if(!row)return error(409);
  if(row.left<80)await db.prepare('UPDATE pal_codes SET until=unixepoch()+120 WHERE player=?').bind(id).run();
  return reply({code:row.code,pals:(await mates('AND b.updated>unixepoch()-25')).map(({player,name,nick,face})=>({player,name,nick,face}))})
 }
 if(action==='add'){
  if(typeof d.code!=='string'||!/^\d{4}$/.test(d.code))return error(400);
  if(!(await one('SELECT (SELECT COALESCE(sum(miss),0) FROM pal_codes WHERE hour=unixepoch()/3600)<200 AND NOT EXISTS(SELECT 1 FROM pal_codes WHERE player=? AND hour=unixepoch()/3600 AND miss>=15) AS ok',id)).ok)return error(429);
  const pal=await one(`SELECT c.player,${CALLED},k.nick,k.face FROM pal_codes o JOIN crew c ON c.player=o.player LEFT JOIN cards k ON k.player=c.player WHERE o.code=?1 AND o.until>unixepoch() AND o.player<>?2 AND c.enabled=1
   AND NOT EXISTS(SELECT 1 FROM plaza_blocks WHERE (actor=?2 AND peer=o.player) OR (actor=o.player AND peer=?2))
   AND (SELECT count(*) FROM bonds WHERE a=?2 OR b=?2)<50 AND (SELECT count(*) FROM bonds WHERE a=o.player OR b=o.player)<50`,d.code,id);
  if(!pal){await db.prepare('INSERT INTO pal_codes(player,miss,hour) VALUES(?,1,unixepoch()/3600) ON CONFLICT(player) DO UPDATE SET miss=CASE WHEN hour=excluded.hour THEN miss+1 ELSE 1 END,hour=excluded.hour').bind(id).run();return error(404)}
  const [a,b]=[id,pal.player].sort();await db.prepare('INSERT INTO bonds(a,b,sender,accepted) VALUES(?,?,?,1) ON CONFLICT(a,b) DO UPDATE SET accepted=1,updated=unixepoch()').bind(a,b,id).run();
  return reply({player:pal.player,name:called(pal.name),nick:pal.nick,face:pal.face?JSON.parse(pal.face):null})
 }
 // SG-87. The child's built island: block numbers only, and only accepted friends can open it. An empty island takes the row away.
 if(action==='build'){
  if(typeof d.code!=='string'||!/^[\w-]{0,6000}$/.test(d.code)||!valid(d.grow,3))return error(400);
  if(!d.code){await db.prepare('DELETE FROM kid_isles WHERE player=?').bind(id).run();return reply({ok:true})}
  return await one(`INSERT INTO kid_isles(player,code,grow,day) VALUES(?,?,?,?) ON CONFLICT(player) DO UPDATE SET code=excluded.code,grow=excluded.grow,updated=unixepoch(),n=CASE WHEN day=excluded.day THEN n+1 ELSE 1 END,day=excluded.day WHERE day<>excluded.day OR n<60 RETURNING n`,id,d.code,d.grow,todaySG())?reply({ok:true}):error(429)
 }
 if(action==='near')return reply({id,enabled:true,friends:await mates()});
 const loves=async who=>(await one('SELECT COALESCE(sum(n),0) AS n FROM hearts WHERE target=?',who)).n,waters=async who=>(await one('SELECT COALESCE(sum(n),0) AS n FROM waters WHERE target=?',who)).n;
 if(action==='pulse'){
  const counts=await one('SELECT (SELECT count(*) FROM invites WHERE target=? AND deadline>unixepoch())+(SELECT count(*) FROM bonds WHERE (a=? OR b=?) AND sender<>? AND accepted=0) AS n,(SELECT count(*) FROM bonds WHERE (a=? OR b=?) AND accepted=1) AS pals,(SELECT count(*) FROM duels WHERE target=? AND result IS NULL AND at>unixepoch()-1209600)+(SELECT count(*) FROM duels WHERE sender=? AND result IS NOT NULL) AS duels',id,id,id,id,id,id,id,id);
  return reply({...counts,loves:await loves(id),waters:await waters(id),rooms:counts.pals?await mates('AND k.until>unixepoch()'):[]})
 }
 // Challenges waiting for me, and what my friends did with mine. Each answer is shown once. The movement text comes only with 'take'.
 if(action==='dares'){
  const show=(where,who)=>all(`SELECT c.player,d.game,d.stage,d.score,d.result,${CALLED},k.nick,k.face FROM duels d JOIN crew c ON c.player=d.${who} LEFT JOIN cards k ON k.player=c.player WHERE ${where} AND c.enabled=1 ORDER BY d.at DESC LIMIT 24`,id).then(r=>r.map(x=>({...x,name:called(x.name),face:x.face?JSON.parse(x.face):null})));
  await db.prepare('DELETE FROM duels WHERE (target=?1 OR sender=?1) AND at<=unixepoch()-1209600').bind(id).run();
  return reply({mine:await show('d.target=? AND d.result IS NULL','sender'),back:await show('d.sender=? AND d.result IS NOT NULL','target')})
 }
 if(action==='list'||action==='on'){
  const rows=await all(`SELECT c.player,c.seen>unixepoch()-105 AS online,c.home,b.accepted,b.sender,i.room,i.game,${CALLED},k.nick,k.face,CASE WHEN k.until>unixepoch() THEN k.room END AS open,
    EXISTS(SELECT 1 FROM founder f JOIN player_profiles p USING(account) WHERE p.player=c.player) AS founder,
    (SELECT COALESCE(sum(n),0) FROM hearts WHERE target=c.player) AS loves,EXISTS(SELECT 1 FROM kid_isles WHERE player=c.player) AS isle,EXISTS(SELECT 1 FROM hearts WHERE target=c.player AND sender=? AND day=?) AS loved,EXISTS(SELECT 1 FROM waters WHERE target=c.player AND sender=? AND day=?) AS watered
    FROM bonds b JOIN crew c ON c.player=CASE WHEN b.a=? THEN b.b ELSE b.a END
    LEFT JOIN invites i ON i.sender=c.player AND i.target=? AND i.deadline>unixepoch() LEFT JOIN cards k ON k.player=c.player
    WHERE (b.a=? OR b.b=?) AND c.enabled=1 ORDER BY b.accepted,online DESC,b.updated DESC LIMIT 60`,id,todaySG(),id,todaySG(),id,id,id,id);
  const friends=rows.map(x=>x.accepted?{...x,name:called(x.name),home:JSON.parse(x.home),face:x.face?JSON.parse(x.face):null}:{player:x.player,sender:x.sender,accepted:0,...(x.sender!==id?{nick:x.nick,face:x.face?JSON.parse(x.face):null}:{})});
  const ids=[id,...friends.filter(f=>f.accepted).map(f=>f.player)];
  const wins=await all('SELECT player,game,wins FROM weekly_wins WHERE week=? AND player IN (SELECT value FROM json_each(?))',weekSG(),JSON.stringify(ids));
  const blocks=await all('SELECT peer FROM plaza_blocks WHERE actor=? LIMIT 100',id);
  return reply({id,enabled:true,loves:await loves(id),waters:await waters(id),friends,wins,blocks:blocks.map(x=>x.peer)})
 }
 if(typeof to!=='string'||to===id||!(/^[0-9A-F]{10}$/.test(to)||/^g[a-f0-9]{24}$/.test(to)))return error(400);
 const [a,b]=[id,to].sort();
 if(action==='unblock'){await db.prepare('DELETE FROM plaza_blocks WHERE actor=? AND peer=?').bind(id,to).run();return reply({ok:true})}
 if(action==='dismiss'){await db.prepare('DELETE FROM invites WHERE target=? AND sender=?').bind(id,to).run();return reply({ok:true})}
 if(action==='drop'||action==='block'){
  const jobs=[db.prepare('DELETE FROM bonds WHERE a=? AND b=?').bind(a,b),db.prepare('DELETE FROM invites WHERE (sender=? AND target=?) OR (sender=? AND target=?)').bind(a,b,b,a),db.prepare('DELETE FROM duels WHERE (sender=? AND target=?) OR (sender=? AND target=?)').bind(a,b,b,a)];
  if(action==='block')jobs.push(db.prepare('INSERT OR IGNORE INTO plaza_blocks(actor,peer) VALUES(?,?)').bind(id,to));
  await db.batch(jobs);return reply({ok:true})
 }
 if(!await one('SELECT player FROM crew WHERE player=? AND enabled=1 AND NOT EXISTS(SELECT 1 FROM plaza_blocks WHERE (actor=? AND peer=?) OR (actor=? AND peer=?))',to,a,b,b,a))return error(404);
 if(action==='request'){
  const add=await one(`INSERT OR IGNORE INTO bonds(a,b,sender) SELECT ?,?,?
   WHERE (SELECT count(*) FROM bonds WHERE a=? OR b=?)<50 AND (SELECT count(*) FROM bonds WHERE a=? OR b=?)<50 RETURNING a`,a,b,id,id,id,to,to);
  return add?reply({ok:true}):error(409)
 }
 if(action==='accept')return await one('UPDATE bonds SET accepted=1,updated=unixepoch() WHERE a=? AND b=? AND sender=? AND accepted=0 RETURNING a',a,b,to)?reply({ok:true}):error(403);
 if(!await one('SELECT 1 FROM bonds WHERE a=? AND b=? AND accepted=1',a,b))return error(403);
 if(action==='invite'&&typeof d.room==='string'&&/^\d{4}$/.test(d.room)&&valid(d.game,9)){
  await db.prepare(`INSERT INTO invites(sender,target,room,game,deadline) VALUES(?,?,?,?,unixepoch()+600)
   ON CONFLICT(target,sender) DO UPDATE SET room=excluded.room,game=excluded.game,deadline=excluded.deadline`).bind(id,to,d.room,d.game).run();return reply({ok:true})
 }
 // A round played now and answered later. A new one takes the place of the old one; ten a day for each friend while it waits for an answer.
 if(action==='dare'){
  if(!DUELS.includes(d.game)||!valid(d.stage,99)||!valid(d.seed,4294967295)||!valid(d.score,1e6)||!d.score||typeof d.path!=='string'||!/^[\w.~-]{3,6000}$/.test(d.path))return error(400);
  return await one(`INSERT INTO duels(target,sender,game,stage,seed,score,path,day) VALUES(?,?,?,?,?,?,?,?) ON CONFLICT(target,sender) DO UPDATE SET game=excluded.game,stage=excluded.stage,seed=excluded.seed,score=excluded.score,path=excluded.path,result=NULL,at=unixepoch(),n=CASE WHEN day=excluded.day THEN n+1 ELSE 1 END,day=excluded.day WHERE day<>excluded.day OR n<10 RETURNING n`,to,id,d.game,d.stage,d.seed,d.score,d.path,todaySG())?reply({ok:true}):error(429)
 }
 if(action==='take'){const row=await one('SELECT game,stage,seed,score,path FROM duels WHERE target=? AND sender=? AND result IS NULL AND at>unixepoch()-1209600',id,to);return row?reply(row):error(404)}
 if(action==='beat')return valid(d.score,1e6)?await one('UPDATE duels SET result=? WHERE target=? AND sender=? AND result IS NULL RETURNING score',d.score,id,to)?reply({ok:true}):error(404):error(400);
 // The answer was shown to the one who sent it, or the friend does not want this round: the row goes.
 if(action==='seen'){await db.prepare('DELETE FROM duels WHERE sender=? AND target=? AND result IS NOT NULL').bind(id,to).run();return reply({ok:true})}
 if(action==='skip'){await db.prepare('DELETE FROM duels WHERE target=? AND sender=? AND result IS NULL').bind(id,to).run();return reply({ok:true})}
 if(action==='isle'){const row=await one('SELECT code,grow FROM kid_isles WHERE player=?',to);return row?reply(row):error(404)}
 // One heart a day for each friend's shop.
 if(action==='heart')return await one('INSERT INTO hearts(target,sender,day) VALUES(?,?,?) ON CONFLICT(target,sender) DO UPDATE SET n=n+1,day=excluded.day WHERE day<excluded.day RETURNING n',to,id,todaySG())?reply({ok:true,loves:await loves(to)}):error(429);
 // One watering a day for each friend's farm.
 if(action==='water')return await one('INSERT INTO waters(target,sender,day) VALUES(?,?,?) ON CONFLICT(target,sender) DO UPDATE SET n=n+1,day=excluded.day WHERE day<excluded.day RETURNING n',to,id,todaySG())?reply({ok:true}):error(429);
 if(action==='parcel'&&valid(d.item,2)){
  const dest=await one('SELECT account FROM player_profiles WHERE player=?',to);
  const key=(await hash('parcel:'+id+':'+to+':'+todaySG())).slice(0,32);
  const gift=await one('INSERT OR IGNORE INTO inbox(id,account,coins,gems,extras) VALUES(?,?,0,0,?) RETURNING id',key,dest.account,['wavelet','flower','jelly'][d.item]);
  return gift?reply({ok:true}):error(429)
 }
 return error(400)
}
async function safetyAdmin(db,d,env){
 if(d.action==='review'&&valid(d.id,Number.MAX_SAFE_INTEGER)&&['resolve','ban','allow'].includes(d.op)){
  const row=await db.prepare('SELECT peer FROM plaza_flags WHERE id=?').bind(d.id).first();
  if(!row)return error(404);
  if(d.op==='ban')await db.prepare('INSERT OR IGNORE INTO plaza_bans(peer) VALUES(?)').bind(row.peer).run();
  if(d.op==='ban'&&env.PLAZA)await env.PLAZA.get(env.PLAZA.idFromName('squares-v1')).fetch('https://internal/suspend',{method:'POST',body:JSON.stringify({player:row.peer})});
  if(d.op==='ban'&&env.RACE)await env.RACE.get(env.RACE.idFromName('race-v1')).fetch('https://internal/suspend',{method:'POST',body:JSON.stringify({player:row.peer})});
  if(d.op==='allow')await db.prepare('DELETE FROM plaza_bans WHERE peer=?').bind(row.peer).run();
  await db.prepare('UPDATE plaza_flags SET resolved=1 WHERE id=?').bind(d.id).run()
 }
 const rows=await db.prepare(`SELECT f.id,f.reason,f.created,f.resolved,CASE WHEN length(f.peer)=10 THEN f.peer ELSE 'guest' END AS player,
 b.since AS banned FROM plaza_flags f LEFT JOIN plaza_bans b ON b.peer=f.peer WHERE f.resolved=0 OR b.since IS NOT NULL ORDER BY f.resolved,f.id DESC LIMIT 100`).all();
 return reply({flags:rows.results})
}
async function cloudAPI(db,path,data){
  if(typeof data.auth!=='string'||!/^[a-f0-9]{64}$/.test(data.auth))return error(400);
  const account=await hash('sg-account-v1:'+data.auth);
  const {rev,body,op}=data;
  // Only an opaque, short-lived envelope crosses devices. Redemption is atomic.
  if(path==='crew')return crewAPI(db,account,data);
  if(path==='island')return islandAPI(db,account,data);
  if(path==='maps')return mapsAPI(db,account,data);
  if(path==='ask')return askAPI(db,account,data);
  if(path==='panel'||path==='rate')return playerAPI(db,path,account,data);
  if(path==='pair-take'){
    const ticket=await hash('sg-link-v1:'+data.auth);
    const row=await db.prepare('DELETE FROM device_links WHERE ticket=? AND deadline>unixepoch() RETURNING envelope,account').bind(ticket).first();
    if(!row)return error(410);
    await db.prepare('DELETE FROM device_numbers WHERE account=?').bind(row.account).run();
    return reply({envelope:row.envelope});
  }
  // The typed number is short, so everyone together gets 12 tries a minute. The device_links row stays the single use.
  if(path==='pair-number'){
    if(!await db.prepare(`INSERT INTO number_tries(minute,n) VALUES(unixepoch()/60,1)
      ON CONFLICT(minute) DO UPDATE SET n=n+1 WHERE n<12 RETURNING n`).first())return error(429);
    const ticket=await hash('sg-number-v1:'+data.auth);
    const row=await db.prepare('DELETE FROM device_links WHERE deadline>unixepoch() AND account=(SELECT account FROM device_numbers WHERE ticket=?) RETURNING account').bind(ticket).first();
    const box=row&&await db.prepare('DELETE FROM device_numbers WHERE account=? AND ticket=? RETURNING envelope').bind(row.account,ticket).first();
    return box?reply(box):error(410);
  }
  if(path.startsWith('pair-')){
    if(typeof data.link!=='string'||!/^[a-f0-9]{64}$/.test(data.link))return error(400);
    const ticket=await hash('sg-link-v1:'+data.link);
    if(path==='pair-create'){
      const sealed=v=>typeof v==='string'&&v.length===96&&/^[a-zA-Z0-9+/]+={0,2}$/.test(v),short=data.number;
      if(!valid(rev,2147483647)||!rev||!sealed(body)||short!==undefined&&(!sealed(short?.body)||typeof short.link!=='string'||!/^[a-f0-9]{64}$/.test(short.link)))return error(400);
      await db.batch([db.prepare('DELETE FROM device_links WHERE deadline<=unixepoch()'),
        db.prepare('DELETE FROM device_numbers WHERE account=? OR account NOT IN(SELECT account FROM device_links)').bind(account),
        db.prepare('DELETE FROM number_tries WHERE minute<unixepoch()/60')]);
      const row=await db.prepare(`INSERT INTO device_links(account,ticket,envelope,deadline)
        SELECT account,?,?,unixepoch()+300 FROM game_saves WHERE account=? AND revision=?
        ON CONFLICT(account) DO UPDATE SET ticket=excluded.ticket,envelope=excluded.envelope,deadline=excluded.deadline
        RETURNING deadline`).bind(ticket,body,account,rev).first();
      if(!row)return error(409);
      const number=short&&await db.prepare('INSERT OR IGNORE INTO device_numbers(account,ticket,envelope) SELECT account,?,? FROM device_links WHERE account=? AND ticket=? RETURNING account')
        .bind(await hash('sg-number-v1:'+short.link),short.body,account,ticket).first();
      return reply({ttl:300,number:!!number});
    }
    if(path==='pair-cancel'){
      if(await db.prepare('DELETE FROM device_links WHERE account=? AND ticket=? RETURNING account').bind(account,ticket).first())await db.prepare('DELETE FROM device_numbers WHERE account=?').bind(account).run();
      return reply({ok:true})
    }
    if(path==='pair-status'){
      const row=await db.prepare('SELECT deadline-unixepoch() AS remaining FROM device_links WHERE account=? AND ticket=?').bind(account,ticket).first();
      return reply({remaining:row?Math.max(0,row.remaining):0})
    }
    return error(400)
  }
  if(path==='pull'||path==='previous'){
    const row=await db.prepare(path==='pull'?
      'SELECT revision,operation,CASE WHEN revision=? THEN NULL ELSE payload END AS body FROM game_saves WHERE account=?':
      'SELECT revision,operation,previous AS body FROM game_saves WHERE revision=? AND account=?')
      .bind(valid(rev,2147483647)?rev:0,account).first();
    return row?reply(row):error(404);
  }
  if(!valid(rev,2147483646))return error(400);
  if(path==='remove'&&rev>0){
    const gone=await db.prepare('DELETE FROM game_saves WHERE account=? AND revision=? RETURNING revision').bind(account,rev).first();
    return gone?reply({ok:true}):error(409);
  }
  if(path!=='save'||!voucher(op)||typeof body!=='string'||body.length<64||body.length>600000||!/^[a-zA-Z0-9+/]+={0,2}$/.test(body))return error(400);
  const row=rev===0?
    await db.prepare('INSERT INTO game_saves(account,revision,payload,operation) VALUES(?,1,?,?) ON CONFLICT(account) DO NOTHING RETURNING revision').bind(account,body,op).first():
    await db.prepare('UPDATE game_saves SET revision=revision+1, previous=payload, payload=?, operation=?, updated=unixepoch() WHERE account=? AND revision=? RETURNING revision').bind(body,op,account,rev).first();
  if(row)return reply(row);
  // A lost response can be retried using the same operation.
  const known=await db.prepare('SELECT revision FROM game_saves WHERE account=? AND operation=? AND revision=?').bind(account,op,rev+1).first();
  return known?reply(known):error(409);
}

async function api(req,db,url,env){
  // The trial site has its own empty database, so its accounts never touch the players' ones.
  if(!(url.origin==='https://slime-giants.pages.dev'||env.LAB==='1'&&/^https:\/\/[a-z0-9-]+\.slime-giants\.pages\.dev$/.test(url.origin))||req.headers.get('Origin')!==url.origin||
     req.method!=='POST'||req.headers.get('Content-Type')!=='application/json')return error(403);
  const vault=url.pathname.startsWith('/api/cloud/');
  const limit=vault?601024:url.pathname.startsWith('/api/parent/')?12288:1024;
  if(!req.headers.has('Content-Length')||Number(req.headers.get('Content-Length'))>limit)return error(413);
  const data=await req.json().catch(()=>null);
  if(!data)return error(400);
  const route=url.pathname;
  const cookie=(req.headers.get('cookie')||'').match(/(?:^|;\s*)__Host-sgOwner=([a-f0-9]{64})(?:;|$)/);
  if(route.startsWith('/api/parent/'))return parentAPI(env,route.slice('/api/parent/'.length),data,route==='/api/parent/owner'&&cookie?await hash('device:'+cookie[1]):null);
  if(vault)return cloudAPI(db,route.slice('/api/cloud/'.length),data);
  if(route==='/api/claim'){
    if(!voucher(data.code)||!voucher(data.recipient))return error(400);
    const owner=await hash('recipient:'+data.recipient);
    const gift=await db.prepare('UPDATE gifts SET claimed=? WHERE code=? AND canceled=0 AND (claimed IS NULL OR claimed=?) RETURNING coins,gems,extras').bind(owner,data.code,owner).first();
    return gift?reply(gift):error(409);
  }
  const secret=cookie?.[1]||random(32),device=await hash('device:'+secret);
  const active=!!(cookie&&await db.prepare('SELECT 1 FROM admins WHERE device=?').bind(device).first());
  if(route==='/api/device')return reply({device,active},200,{'Set-Cookie':'__Host-sgOwner='+secret+'; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=15552000'});
  if(!active)return error(403);
  if(route==='/api/safety')return safetyAdmin(db,data,env);
  if(route==='/api/asks')return askAdmin(db,data);
  if(route==='/api/founder')return founderAdmin(db,data);
  if(route==='/api/friends')return friendsAdmin(db,data);
  if(route==='/api/maps')return mapsAdmin(db,data);
  if(route==='/api/events')return eventAdmin(db,data);
  if(route==='/api/dashboard')return dashboard(db,data);
  if(route==='/api/deliver')return deliver(db,data);
  if(route==='/api/issue'){
    const {coins,gems,extras}=data;
    if(!valid(coins,50000)||!valid(gems,5000)||!Array.isArray(extras)||
       extras.some(k=>!['shoes','drill','royal','galaxy','moves'].includes(k))||
       (!coins&&!gems&&!extras.length))return error(400);
    const code=random(16);
    await db.prepare('INSERT INTO gifts(code,coins,gems,extras) VALUES (?,?,?,?)').bind(code,coins,gems,[...new Set(extras)].join(',')).run();
    return reply({code});
  }
  if(route==='/api/list'){
    const rows=await db.prepare('SELECT code,coins,gems,extras,created,claimed IS NOT NULL AS used,canceled FROM gifts ORDER BY created DESC,rowid DESC LIMIT 30').all();
    return reply(rows.results);
  }
  if(route==='/api/cancel'&&voucher(data.code)){
    const row=await db.prepare('UPDATE gifts SET canceled=1 WHERE code=? AND claimed IS NULL AND canceled=0 RETURNING canceled').bind(data.code).first();
    return row?reply({ok:true}):error(409);
  }
  return error(400);
}
// الجهة تستخدم بالذاكرة لحد تخمين الأرقام بس، وما تنحفظ. عنوان IPv6 نجمعه بأول أربع خانات.
const fromOf=req=>{const ip=req.headers.get('CF-Connecting-IP')||'';return ip.includes(':')?ip.split(':').slice(0,4).join(':'):ip};
export default {async fetch(req,env){
  const url=new URL(req.url);
  if(!url.pathname.startsWith('/api/'))return env.ASSETS.fetch(req);
  if(url.pathname==='/api/plaza'){
    if(url.origin!=='https://slime-giants.pages.dev'||req.headers.get('Origin')!==url.origin||
       req.method!=='GET'||req.headers.get('Upgrade')?.toLowerCase()!=='websocket')return error(403);
    const lobby=env.PLAZA.get(env.PLAZA.idFromName('squares-v1'));
    return lobby.fetch('https://internal/connect',{headers:{Upgrade:'websocket','x-from':fromOf(req)}});
  }
  if(url.pathname==='/api/race'){
    if(!/^https:\/\/([a-z0-9-]+\.)?slime-giants\.pages\.dev$/.test(url.origin)||req.headers.get('Origin')!==url.origin||
       req.method!=='GET'||req.headers.get('Upgrade')?.toLowerCase()!=='websocket')return error(403);
    if(!env.RACE)return error(503);
    return env.RACE.get(env.RACE.idFromName('race-v1')).fetch('https://internal/connect',{headers:{Upgrade:'websocket','x-from':fromOf(req)}});
  }
  try{return await api(req,env.GIFTS,url,env)}catch{return error(503)}
}};
