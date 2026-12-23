// طريق غرف السباق بالموقع: من صفحة اللعبة بس، والحظر يوصل للغرف.
import assert from 'node:assert/strict';import worker from '../_worker.js';
const seen=[],env={ASSETS:{fetch:()=>new Response('page')},RACE:{idFromName:n=>n,get:n=>({fetch:(u,o)=>{seen.push([n,u,o]);return new Response('joined')}})}};
const ask=(url,h={})=>worker.fetch(new Request(url,{headers:h}),env),home='https://slime-giants.pages.dev',ok={Origin:home,Upgrade:'websocket','CF-Connecting-IP':'2001:db8:1:2:aaaa:bbbb:cccc:1'};
assert.equal(await (await ask(home+'/api/race',ok)).text(),'joined');assert.equal(seen[0][0],'race-v1');assert.equal(seen[0][2].headers['x-from'],'2001:db8:1:2');
const lab='https://tajruba.slime-giants.pages.dev';assert.equal(await (await ask(lab+'/api/race',{...ok,Origin:lab})).text(),'joined');
for(const [u,h] of [[home,{...ok,Origin:'https://evil.example'}],[home,{Origin:home}],[home,{Upgrade:'websocket'}],['https://slime-giants.pages.dev.evil.example',{...ok,Origin:'https://slime-giants.pages.dev.evil.example'}],[lab,ok]])assert.equal((await ask(u+'/api/race',h)).status,403);
assert.equal((await worker.fetch(new Request(home+'/api/race',{headers:ok}),{...env,RACE:undefined})).status,503);assert.equal(seen.length,2);
console.log('Race route: own pages only, address shortened, missing service refused OK');
