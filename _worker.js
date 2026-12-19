const hex=bytes=>Array.from(new Uint8Array(bytes),b=>b.toString(16).padStart(2,'0')).join('');
const random=n=>hex(crypto.getRandomValues(new Uint8Array(n)));
const hash=async s=>hex(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s)));
const reply=(data,status=200,headers={})=>Response.json(data,{status,headers:{'Cache-Control':'no-store','X-Content-Type-Options':'nosniff',...headers}});
const error=status=>reply({error:status},status);
const voucher=s=>typeof s==='string'&&/^[a-f0-9]{32}$/.test(s);
const valid=(x,m)=>Number.isInteger(x)&&x>=0&&x<=m;

async function api(req,db,url){
  if(url.origin!=='https://slime-giants.pages.dev'||req.headers.get('Origin')!==url.origin||
     req.method!=='POST'||req.headers.get('Content-Type')!=='application/json')return error(403);
  if(Number(req.headers.get('Content-Length')||0)>1024)return error(413);
  const data=await req.json().catch(()=>null);
  if(!data)return error(400);
  const route=url.pathname;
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
