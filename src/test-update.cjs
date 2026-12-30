const fs=require('node:fs'),assert=require('node:assert/strict');
const html=fs.readFileSync(__dirname+'/../docs/index.html','utf8');
const block=html.slice(html.indexOf('const appVersion='),html.indexOf('function showGuide()'));
const store=new Map(),els={},$=id=>els[id]??={};
let calls=0,offline=false;
async function mock(url,options){
 calls++;
 assert.equal(url,'https://zhangchole.github.io/virtualCircle-Helper/version.json');
 assert.equal(options.credentials,'omit');
 if(offline)throw Error();
 return {ok:true,json:async()=>({version:'v0.10.0',notes:['<img>']})}
}
const api=Function('$','localStorage','fetch','esc',block+';return {appVersion,versionNumber,checkUpdates,skipRelease,preferUpdates}')($,{getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v)},mock,s=>s.replaceAll('<','&lt;'));
(async()=>{
 assert.equal(api.appVersion,require('../docs/version.json').version);
 assert(api.versionNumber('v0.10.0')>api.versionNumber('v0.9.9'));
 assert.throws(()=>api.versionNumber('v2.0.0<script>'));
 await api.checkUpdates();assert.equal(els.updateBanner.hidden,false);assert(!els.updateBanner.innerHTML.includes('<img>'));
 api.skipRelease();await api.checkUpdates();assert(els.updateBanner.hidden);
 await api.checkUpdates(true);assert(!els.guideRelease.hidden);
 api.preferUpdates(false);await api.checkUpdates();assert.equal(calls,3);
 offline=true;await api.checkUpdates(true);assert.match(els.updateStatus.textContent,/暂时无法/);
 console.log('Update, skip, manual override, disabled mode and offline fallback passed')
})()
