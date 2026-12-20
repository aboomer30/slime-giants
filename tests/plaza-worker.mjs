// Local-only entry point, used by tests/plaza*.cjs.
export {Square} from '../plaza/worker.js';
export default {fetch(req,env){return env.PLAZA.get(env.PLAZA.idFromName('test')).fetch(req)}};
