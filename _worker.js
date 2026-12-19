const hex=bytes=>Array.from(new Uint8Array(bytes),b=>b.toString(16).padStart(2,'0')).join('');
const random=n=>hex(crypto.getRandomValues(new Uint8Array(n)));
const hash=async s=>hex(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s)));
const reply=(data,status=200,headers={})=>Response.json(data,{status,headers:{'Cache-Control':'no-store','X-Content-Type-Options':'nosniff',...headers}});
const error=status=>reply({error:status},status);
const voucher=s=>typeof s==='string'&&/^[a-f0-9]{32}$/.test(s);
const valid=(x,m)=>Number.isInteger(x)&&x>=0&&x<=m;

// A random capability authorizes one encrypted save. Only its digest is stored.
async function cloudAPI(db,path,data){
  if(typeof data.auth!=='string'||!/^[a-f0-9]{64}$/.test(data.auth))return error(400);
  const account=await hash('sg-account-v1:'+data.auth);
  const {rev,body,op}=data;
  // Only an opaque, short-lived envelope crosses devices. Redemption is atomic.
  if(path==='pair-take'){
    const ticket=await hash('sg-link-v1:'+data.auth);
    const row=await db.prepare('DELETE FROM device_links WHERE ticket=? AND deadline>unixepoch() RETURNING envelope').bind(ticket).first();
    return row?reply(row):error(410);
  }
  if(path.startsWith('pair-')){
    if(typeof data.link!=='string'||!/^[a-f0-9]{64}$/.test(data.link))return error(400);
    const ticket=await hash('sg-link-v1:'+data.link);
    if(path==='pair-create'){
      if(!valid(rev,2147483647)||!rev||typeof body!=='string'||body.length!==96||!/^[a-zA-Z0-9+/]+={0,2}$/.test(body))return error(400);
      await db.prepare('DELETE FROM device_links WHERE deadline<=unixepoch()').run();
      const row=await db.prepare(`INSERT INTO device_links(account,ticket,envelope,deadline)
        SELECT account,?,?,unixepoch()+120 FROM game_saves WHERE account=? AND revision=?
        ON CONFLICT(account) DO UPDATE SET ticket=excluded.ticket,envelope=excluded.envelope,deadline=excluded.deadline
        RETURNING deadline`).bind(ticket,body,account,rev).first();
      return row?reply({ttl:120}):error(409);
    }
    if(path==='pair-cancel'){
      await db.prepare('DELETE FROM device_links WHERE account=? AND ticket=?').bind(account,ticket).run();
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

async function api(req,db,url){
  if(url.origin!=='https://slime-giants.pages.dev'||req.headers.get('Origin')!==url.origin||
     req.method!=='POST'||req.headers.get('Content-Type')!=='application/json')return error(403);
  const vault=url.pathname.startsWith('/api/cloud/');
  const limit=vault?601024:1024;
  if(!req.headers.has('Content-Length')||Number(req.headers.get('Content-Length'))>limit)return error(413);
  const data=await req.json().catch(()=>null);
  if(!data)return error(400);
  const route=url.pathname;
  if(vault)return cloudAPI(db,route.slice('/api/cloud/'.length),data);
  if(route==='/api/claim'){
    if(!voucher(data.code)||!voucher(data.recipient))return error(400);
    const owner=await hash('recipient:'+data.recipient);
    const gift=await db.prepare('UPDATE gifts SET claimed=? WHERE code=? AND canceled=0 AND (claimed IS NULL OR claimed=?) RETURNING coins,gems,extras').bind(owner,data.code,owner).first();
    return gift?reply(gift):error(409);
  }
  const cookie=(req.headers.get('cookie')||'').match(/(?:^|;\s*)__Host-sgOwner=([a-f0-9]{64})(?:;|$)/);
  const secret=cookie?.[1]||random(32),device=await hash('device:'+secret);
  const active=!!(cookie&&await db.prepare('SELECT 1 FROM admins WHERE device=?').bind(device).first());
  if(route==='/api/device')return reply({device,active},200,{'Set-Cookie':'__Host-sgOwner='+secret+'; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=15552000'});
  if(!active)return error(403);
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
export default {async fetch(req,env){
  const url=new URL(req.url);
  if(!url.pathname.startsWith('/api/'))return env.ASSETS.fetch(req);
  try{return await api(req,env.GIFTS,url)}catch{return error(503)}
}};
