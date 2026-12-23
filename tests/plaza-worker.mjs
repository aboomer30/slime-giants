// Local-only entry point, used by tests/plaza*.cjs and tests/race*.cjs.
export {Square,Race} from '../plaza/worker.js';
export default {fetch(req,env){
 const url=new URL(req.url),race=url.pathname==='/api/race';
 if(!race)return env.PLAZA.get(env.PLAZA.idFromName('test')).fetch(req);
 return env.RACE.get(env.RACE.idFromName(url.searchParams.get('lab')||'test')).fetch('https://internal/connect',{headers:{Upgrade:req.headers.get('Upgrade')||'','x-from':url.searchParams.get('from')||'local'}})
}};
