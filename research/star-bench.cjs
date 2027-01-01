'use strict';
// Offline experiment, run with node research/star-bench.cjs [--timed].
// No dependency on the UI, user save data or a network connection.
const fs = require('node:fs');
const assert = require('node:assert/strict');
const path = require('node:path');
const read = name => fs.readFileSync(path.join(__dirname,'../src',name+'.js'),'utf8').replaceAll('\r','');
const engine = ['data','attributes','panel','curves','fit','engine'].map(read).join('\n');
const solver = read('solver');
function random(seed){
 let x = seed || 1;
 return () => {
  x ^= x << 13; x ^= x >>> 17; x ^= x << 5;
  return (x >>> 0) / 4294967296;
 };
}
function replaceOnce(code,needle,change){
 assert.equal(code.split(needle).length,2,needle);
 return code.replace(needle,change);
}
// Instrument only the in-memory copy. The baseline uses the same evaluator,
// random stream and stopping rules. The learned action changes only start order.
let instrumented=replaceOnce(solver,'let state=s.loopSeed||1;', 'let state=experiment.seed;');
instrumented=replaceOnce(instrumented,'if(!stars||n>=240000)return Math.random();','if(!stars||n>=240000)return experiment.random();');
instrumented=replaceOnce(instrumented,'const opening=!restarts&&rounds<starts.length*4?starts[rounds%starts.length]:null;',`const opening=experiment.choose(starts,rounds,restarts);`);
instrumented=replaceOnce(instrumented,'while(performance.now()-start<budget*1000||!bg){','while((experiment.limit ? n+rejected<experiment.limit : performance.now()-start<budget*1000)||!bg){');
instrumented=replaceOnce(instrumented,'let warming=s.deep', 'if(experiment.limit)exact=false;\n let warming=s.deep');
const experiment={};
const runtime=Function('experiment',engine+'\n'+instrumented+'\nreturn {solve,boards,cards,cells,sq,valid,canUnlock,unlockRoute,makeScorer,matchesInventory,meetsTraits,roleSets}') (experiment);
const {boards,cards,cells,sq,valid,canUnlock,unlockRoute,makeScorer,matchesInventory,meetsTraits,roleSets}=runtime;
const ids=Object.keys(cards).map(Number);
const boardIds=Object.keys(boards).map(Number);
const revised=process.argv.includes('--revised');
const choose=(r,a)=>a[Math.floor(r()*a.length)];
function generate(seed,small=false){
 const r=random(seed);
 const board=boardIds[seed%boardIds.length], b=boards[board];
 const open=b.open.slice(),initial=open.filter(Boolean).length;
 const n=small?1:revised?1+Math.floor(r()*b.max):Math.min(b.max,seed%3+1);
 const roles=Array.from({length:n},(_,k)=>['R'+k,Math.floor(r()*1500),Math.floor(r()*1500),Math.floor(r()*1500)]);
 const size=small?Math.max(initial,9):Math.min(36,Math.max(initial,4*n+7+(revised?Math.floor(r()*15):seed%8)));
 const pick={},grid=cells.map(()=>0),offers={};
 const family=ids.filter(id=>cards[id].tag===1+seed%4);
 const pool=seed%4===0?family:ids;
 const shopping=revised?r()<.4:seed%3===0;
 const count=small?6:Math.min(25,size-4*n+seed%7);
 for(let i=0;i<count;i++){
  let id=choose(r,pool);
  while(pick[id])id+=100000;
  pick[id]=1+Math.floor(r()*9);
  if(!small&&shopping&&r()<.45)offers[id]=true;
 }
 const target=small?size:initial+Math.floor((size-initial)*(revised?choose(r,[0,.33,.66,1]):(seed%4)/3));
 while(open.filter(Boolean).length<target){
  open[choose(r,cells.filter(i=>canUnlock(open,i)))]=true;
 }
 const s={board,open,grid,roles,n,pick,objective:'stars',deep:'3',pos:[],expand:size-target,pins:[],rolePins:{},must:[],requiredCells:[],fixed:false};
 if(Object.keys(offers).length)s.shop={budgeted:true,pt:240+seed%7*120,offers,sell:seed%2===0};
 if(small&&!roleSets(s).length)return generate(seed+1000,true);
 if(revised&&!small&&seed%6===0){
  const positions=roleSets({...s,open:cells.map(()=>true)}).filter(pos=>pos.flatMap(sq).filter(i=>!open[i]).length<=s.expand);
  if(positions.length)s.rolePins[roles[0][0]]=choose(r,positions)[0];
 }
 if(!small&&seed%5===0){
  const seat=cells.find(i=>open[i]&&b.special[i]);
  const id=Object.keys(pick).map(Number).find(id=>cards[id%100000].battle&&!offers[id]);
  if(seat!==undefined&&id){s.grid[seat]=id;s.pins=[seat];s.must=[id%100000]}
 }
 if(!small&&seed%7===0&&s.expand>0)s.requiredCells=[choose(r,cells.filter(i=>canUnlock(open,i)))];
 return s;
}
function verify(s,d){
 assert(d.done&&d.g,d.error);
 assert(valid({...s,open:d.open},d.pos));
 assert(matchesInventory(s,d.g)&&meetsTraits(s,d.g));
 assert(unlockRoute(s.board,d.open).legal);
 assert.equal(d.open.filter(Boolean).length,s.open.filter(Boolean).length+s.expand);
 assert(s.open.every((v,i)=>!v||d.open[i])&&s.requiredCells.every(i=>d.open[i]));
 assert(d.g.every((id,i)=>!id||d.open[i]&&!d.pos.some(p=>sq(p).includes(i))));
 const stars=Math.floor(makeScorer(s)(d.g,d.pos)/10000);
 assert.equal(stars,Math.floor(d.best/10000));assert(stars<=d.upper);
 return stars;
}
// Independent enumeration of card permutations, including empty slots.
// Only the game scoring function is shared with the production solver.
function oracle(s){
 const score=makeScorer(s),g=s.grid.slice(),cardsLeft=Object.keys(s.pick).map(Number);
 let best=-1;
 for(const pos of roleSets(s)){
  const spots=cells.filter(i=>s.open[i]&&!pos.some(p=>sq(p).includes(i)));
  function visit(k){
   if(k===spots.length){best=Math.max(best,Math.floor(score(g,pos)/10000));return}
   visit(k+1);
   for(const id of cardsLeft)if(!g.includes(id)){
    g[spots[k]]=id;visit(k+1);g[spots[k]]=0;
   }
  }
  visit(0);
 }
 return best;
}
function run(s,action,seed,limit){
 const exp={seed,random:random(seed+77),limit,choose(starts,round,restarts){
  if(restarts||round>=starts.length*4)return null;
  const k=starts.length;
  if(action===1)return starts[round%Math.min(k,8)];
  if(action===2)return starts[Math.floor(round/4)%k];
  if(action===3)return starts[(round*17)%k];
  if(action===4)return starts[round%Math.min(k,24)];
  if(action===5)return round<12?starts[round%k]:null;
  return starts[round%k];
 }};
 Object.assign(experiment,exp);
 let d;
 const t=performance.now();
 runtime.solve(s,x=>{d=x});
 const elapsed=performance.now()-t;
 if(d.error)return null;
 return {stars:verify(s,d),elapsed,n:d.n,upper:d.upper};
}
// Contextual bandit: reward is the final star count. Train on paired runs
// with the same seed, then freeze the policy before evaluating fresh cases.
function context(s){
 return [boards[s.board].name,s.n===3,s.expand>0,!!s.shop].join('/');
}
function train(){
 const scores=new Map(),global=Array(revised?6:4).fill(0);
 let count=0;
 for(let i=0;i<(revised?180:120);i++){
  const s=generate((revised?60001:10001)+i),key=context(s);
  const runs=global.map((_,a)=>run(s,a,31+i,4500));
  if(runs.some(x=>!x))continue;
  const v=scores.get(key)||global.map(()=>0);
  for(let a=1;a<global.length;a++){
   const gain=runs[a].stars-runs[0].stars;
   v[a]+=gain;global[a]+=gain;
  }
  scores.set(key,v);count++;
 }
 console.log('train',count,'gains',global);
 return s=>{
  const local=scores.get(context(s));
  const values=local||global;
  if(revised&&local){
   const adjusted=local.map((v,a)=>v+global[a]*.025);
   return adjusted.indexOf(Math.max(...adjusted));
  }
  return values.indexOf(Math.max(...values));
 };
}
function compare(policy,start,count,limit){
 const results={win:0,tie:0,loss:0,base:0,learned:0,baseMs:0,learnedMs:0,skipped:0,actions:Array(revised?6:4).fill(0),improvement:0,regression:0,baseProof:0,learnedProof:0};
 for(let i=0;i<count;i++){
  const s=generate(start+i),a=policy(s);
  const pair=[0,a];
  if(i%2)pair.reverse();
  const runs=pair.map(action=>run(s,action,1000+i,limit));
  if(i%2)runs.reverse();
  const [x,y]=runs;
  if(!x||!y){results.skipped++;continue}
  results.actions[a]++;
  results.improvement+=Math.max(0,y.stars-x.stars);
  results.regression+=Math.max(0,x.stars-y.stars);
  results.baseProof+=Number(x.upper===x.stars);
  results.learnedProof+=Number(y.upper===y.stars);
  results.base+=x.stars;results.learned+=y.stars;
  results.baseMs+=x.elapsed;results.learnedMs+=y.elapsed;
  results[y.stars>x.stars?'win':y.stars<x.stars?'loss':'tie']++;
 }
 console.log('comparison',start,count,limit,JSON.stringify(results));
}
const policy=train();
if(revised)compare(policy,90001,160,9000);
else if(process.argv.includes('--timed'))compare(policy,50001,12,0);
else{
 let base=0,learned=0,exact=0;
 for(let i=0;i<30;i++){
  const s=generate(30001+i,true),truth=oracle(s);
  const a=run(s,0,100+i,3500),b=run(s,policy(s),100+i,3500);
  assert(a.stars<=truth&&b.stars<=truth);
  base+=Number(a.stars===truth);learned+=Number(b.stars===truth);
  const normal=run(s,0,100+i,0);assert.equal(normal.stars,truth);exact++;
 }
 console.log('oracle',exact,base,learned);
 compare(policy,40001,100,9000);
}
