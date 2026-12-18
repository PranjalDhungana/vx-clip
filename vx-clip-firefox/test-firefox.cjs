const vm = require('node:vm'), fs = require('node:fs'), assert = require('node:assert/strict');
const raw = 'https://x.com/user/status/123?s=3&t=abc#xyz';
let text = raw, click, focus, tick, stored, reads = 0;
const context = vm.createContext({URL, setInterval(fn){tick=fn},clearInterval(){tick=null},
 navigator:{clipboard:{async readText(){reads++;return text},async writeText(v){text=v}}},
 browser:{browserAction:{setTitle(){},setBadgeText(){},setBadgeBackgroundColor(){},onClicked:{addListener(fn){click=fn}}},
 storage:{local:{get:x=>x,set:x=>stored=x.enabled}},
 windows:{getAll:()=>[{focused:true}],WINDOW_ID_NONE:-1,onFocusChanged:{addListener(fn){focus=fn}}}}});
for(const file of ['clean','background'])vm.runInContext(fs.readFileSync('firefox/'+file+'.js','utf8'),context);
const wait = ()=>new Promise(resolve=>setImmediate(resolve));
(async()=>{
 await wait(); await tick();assert.equal(text,raw);
 for(const s of ['ordinary text','https://x.com.fake.com/foo','https://x.com@other.com','hi x.com/test','https://vxtwitter.com/u/status/1']){
 text=s;await tick();assert.equal(text,s);}
 for(const domain of ['x.com','mobile.twitter.com','twitter.com','www.x.com','vxtwitter.com']){
 text=raw.replace('x.com',domain);await tick();assert.equal(text,'https://vxtwitter.com/user/status/123');}
 click();assert.equal(stored,false);assert.equal(tick,null);
 text=raw;click();await wait();await tick();assert.equal(text,raw);assert.equal(stored,true);
 focus(-1);assert.equal(tick,null);focus(1);await wait();
 text=raw+'2';const pending=tick();click();await pending;assert.equal(text,raw+'2');
 console.log('Passed conversion, exclusions, baseline, saved toggle, focus and pending pause tests');
})();
