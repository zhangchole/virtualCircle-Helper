const fs=require('node:fs'),assert=require('node:assert/strict');
const src=['data','attributes','panel','curves','fit','engine','solver'].map(f=>fs.readFileSync(__dirname+'/'+f+'.js','utf8')).join('\n');
const test=Function('assert',src+'\nreturn {matchesInventory,valid,makeScorer,solve,cards,boards,roleSets,cells,sq,canUnlock,unlockRoute,planningBase}') (assert);
const {valid,makeScorer,solve,cards,boards,roleSets,cells,sq,canUnlock,unlockRoute,planningBase}=test;
function sample(board,pos,units,lv=1,logic=0,sense=0,will=0){
 let grid=cells.map(i=>units[i]||0);
 return {board,grid,open:cells.map(()=>true),roles:pos.map(()=>['R',logic,sense,will]),n:pos.length,pos,fixed:true,pick:Object.fromEntries(Object.values(units).map(id=>[id,lv])),deep:'3'}
}
{
 const next=Function(src+';return nextSenseTier')();
 const hint=s=>next(s,makeScorer(s)(s.grid,s.pos,true));
 const board=sample(13002,[0],{2:93405,3:91101,4:91102},1,0,590);
 const tier=hint(board);
 assert.equal(tier.threshold,600);assert.equal(tier.needed,10);assert.equal(tier.gain,6);
 assert.deepEqual(new Set(tier.sources),new Set(['年功序列','区域骑士']));
 const solo=sample(14002,[0],{2:93405},1,0,600);
 assert.equal(hint(solo).threshold,1500);
 solo.teamSense=1500;assert.equal(hint(solo),null);
 const local=sample(14002,[0],{2:92201},1,0,0);
 local.pick[93405]=1;assert.equal(hint(local),null);
 const row=sample(14002,[0],{2:93202,3:92201,4:193202},1,0,0);
 assert.equal(hint(row).gain,12);assert.deepEqual(hint(row).sources,['掌控节奏']);
 row.teamSense=24000;assert.equal(hint(row),null);
 const limit=sample(14002,[0],{2:93404},1,0,3275);
 assert.equal(hint(limit).threshold,3600);assert.equal(hint(limit).needed,325);assert.equal(hint(limit).gain,1);
 const capped=sample(14002,[0],{2:93404},9,0,10000);
 assert.equal(hint(capped),null);
 console.log('Perception tiers, combined effects, adjacent-only exclusion and caps passed');
}
for(const styleId of [1,2]){
 const st=sample(14002,[0,4],{12:92201});
 st.roles[0][0]='永雏塔菲';st.roles[1][0]='星瞳';st.members={'永雏塔菲':{styleId}};
 st.objective='stars';st.fixed=false;
 const evaluate=makeScorer(st),near=evaluate(st.grid,[0,4],true),away=evaluate(st.grid,[4,0],true);
 assert.equal(near.total,away.total);assert(away.value>near.value);
 assert.equal(Math.floor(near.value/10000),near.total);
 assert(roleSets(st).some(([a,b])=>a===4&&b===0));
 st.pins=[12];st.deep='all';st.open=cells.map(i=>[0,1,6,7,4,5,10,11,12].includes(i));
 let answer;solve(st,d=>answer=d);assert.equal(answer.pos[0],4);
 st.rolePins={'永雏塔菲':0};solve(st,d=>answer=d);assert.equal(answer.pos[0],0);
 delete st.members['永雏塔菲'].styleId;
 const neutral=makeScorer(st);assert.equal(neutral(st.grid,[0,4]),neutral(st.grid,[4,0]))
}
// PVE 村好剑, two starters and a 717 PT budget, user screenshot.
{
const s={board:12004,n:2,pos:[15,6],roles:[['永雏塔菲',417,256,413],['宣小纸',304,173,289]],members:{永雏塔菲:{styleId:1},宣小纸:{styleId:1}},teamSense:664,objective:'fit',shop:{budgeted:true,pt:717,offers:{}},pick:{},grid:cells.map(()=>0),open:cells.map(()=>false),deep:'3'};
function add(id,paid,i){while(s.pick[id])id+=100000;s.pick[id]=1;if(paid)s.shop.offers[id]=true;if(i!=null)s.grid[i]=id}
for(let [i,id] of Object.entries({9:92102,10:92102,14:92302,20:93201,23:92202,27:91101,28:91103}))add(id,[10,20,23,28].includes(+i),+i);
for(let id of [91101,91201,91203,91303,91401])add(id,false);for(let id of [92402,91303,91401,92302,91303,91103,91302,91103])add(id,true);
s.open=cells.map(i=>!!s.grid[i]||s.pos.flatMap(sq).includes(i));

 const evaluate=makeScorer(s),original=evaluate(s.grid,s.pos,true);
 assert.equal(original.total,64);assert.equal(original.fit[0].deadDodge,2);
 const alt=s.grid.slice();alt[20]=91101;alt[23]=93201;alt[27]=191103;
 assert(test.matchesInventory(s,alt));assert(evaluate(alt,s.pos)>original.value);
 const shared=s.grid.slice();[shared[20],shared[14]]=[shared[14],shared[20]];
 const result=evaluate(shared,s.pos,true);assert.equal(result.fit[0].deadDodge,1);
 assert(result.fit[1].gain.some(x=>x.name==='闪避'&&!x.ignored));
}
function score(...args){const s=sample(...args);assert(valid(s));return makeScorer(s)(s.grid,s.pos,true)}
assert.equal(score(13001,[0,3,24],{2:93205}).total,9+1+8+10)
for(const board of [13001,14002]){
 for(const [logic,bonus] of [[239,0],[240,1],[1200,5],[1440,5]]){
  const r=score(board,[0],{2:92303,3:92203,4:92101,5:92401},1,logic);
  assert.deepEqual(r.rows.map(x=>x.bonus),[bonus,bonus,0,0]);
 }
 assert.equal(score(board,[0,3,24],{2:92303},1,480).rows[0].bonus,15);
 assert.equal(score(board,[0,3,24],{12:92101}).rows[0].bonus,0);
}
assert.equal(score(13001,[0,3],{2:93205}).total,6+1+8)
assert.equal(score(13001,[0],{14:93205}).total,4)
assert.equal(score(13001,[0],{2:92101,3:93101},1,100).total,3+2+2+2+4)
assert.equal(score(13002,[0,24],{4:92402}).total,6+1+4)
assert.equal(score(13009,[0],{2:94101},9,0,0,3000).total,33)
assert.equal(score(12004,[0],{2:91101},1,0,0,200).total,7)
assert.equal(score(13004,[0],{2:91101},1,0,300,0).total,6)
assert.equal(score(13001,[0],{2:92203,9:92101}).rows[0].score,7)
assert.equal(score(13001,[0],{2:92203,3:92101}).rows[0].score,3)
assert.equal(score(13001,[0],{2:93403,9:92101}).rows[1].score,3)
assert.equal(score(13001,[0],{2:92402,5:92401}).rows[0].score,6)
assert.equal(score(13001,[0],{2:94402,32:92401}).rows[1].score,6)
assert.equal(score(13001,[0],{2:93102,3:92101},1,0,0,480).rows[1].score,7)
assert.equal(Object.keys(cards).length,58)
for(const id of Object.keys(cards).map(Number)){
 const r=score(13001,[0,3,24],{2:id},9,3000,3000,3000);
 assert(Number.isFinite(r.total));assert(r.total<=19+5*cards[id].rank)
}
for(const [id,b] of Object.entries(boards)){
 const s=sample(+id,[0],{});
 s.open=b.open;s.fixed=false;
 assert(roleSets(s).length>0)
}
let s=sample(13001,[0],{2:93205,3:92101,4:93101});
s.open=cells.map(i=>[0,1,6,7,2,3].includes(i));s.grid[4]=0;
let result;solve(s,r=>result=r);assert(result.done&&result.exact&&result.capacity===6)
let brute=0,calc=makeScorer(s);
for(let i=2;i<=3;i++)for(let j=2;j<=3;j++)if(i!==j)
 for(const a of Object.keys(s.pick))for(const b of Object.keys(s.pick))if(a!==b)
 brute=Math.max(brute,calc(cells.map(x=>x===i?+a:x===j?+b:0),s.pos))
assert.equal(result.best,brute);
console.log('58 cards, 10 boards, placement rules and exhaustive subset test passed');
// Physical copies: independent stars, same trigger thresholds and stacking.
for(const id of Object.keys(cards).map(Number)){
 const a=score(12004,[0],{2:id,3:93103},3,150,200,300);
 const b=score(12004,[0],{2:id+100000,3:93103},3,150,200,300);
 assert.equal(a.total,b.total,id+' changed when duplicated')
}
const copies=sample(12004,[0],{2:92101,3:192101,4:292101},1,150);
copies.pick[192101]=7;
let scored=makeScorer(copies)(copies.grid,copies.pos,true);
assert.deepEqual(scored.rows.map(r=>r.score),[5,10,3]);
copies.open=cells.map(i=>[0,1,2,3,4,5,6,7].includes(i));
solve(copies,r=>result=r);
assert.equal(result.capacity,12);
assert.deepEqual(result.g.filter(Boolean).sort(),[92101,192101,292101].sort());
copies.open[4]=copies.open[5]=false;copies.grid[4]=0;
solve(copies,r=>result=r);
assert.equal(result.capacity,3);assert(result.g.includes(192101));
const full=sample(12004,[0],{});
for(let i=0;i<40;i++)full.pick[92101+i*100000]=1;
solve(full,r=>result=r);
assert.equal(result.capacity,1);assert.equal(new Set(result.g.filter(Boolean)).size,32);
console.log('Duplicate equivalence, stacking, selection and 32-card layout passed');
for(const id in boards){
 const mask=boards[id].open.slice(),full=unlockRoute(id,cells.map(()=>true));
 assert(full.legal);
 for(const i of full.steps){
  assert(!mask[i]);assert(canUnlock(mask,i));
  assert(cells.some(j=>mask[j]&&Math.abs(j%6-i%6)+Math.abs((j/6|0)-(i/6|0))===1));mask[i]=true
 }
 assert(mask.every(Boolean))
}
const start=boards[13001].open.slice();
assert(!canUnlock(start,7));assert(canUnlock(start,8));
assert(!canUnlock(cells.map(i=>i===5),6));
start[2]=true;assert(!unlockRoute(13001,start).legal);
start[8]=true;assert.deepEqual(unlockRoute(13001,start,[8,2]).steps,[8,2]);
console.log('Unlock routes passed for all 10 presets')
const panelSource=['roster','panel'].map(f=>fs.readFileSync(__dirname+'/'+f+'.js','utf8')).join('\n');
const {grade,estimatePower}=Function(panelSource+'\nreturn {grade,estimatePower}')();
assert.deepEqual([665,631,325].map(grade),['B-','B-','D+']);
assert.equal(estimatePower([74,879,100,100,44,90,128,134]),84);
console.log('Character panel reference values passed');
copies.pins=[2];
solve(copies,r=>result=r);
assert.equal(result.capacity,2);
assert.equal(result.g[2],92101);
assert.equal(result.g.filter(Boolean).length,2);
copies.pins=[2,3];
solve(copies,r=>result=r);
assert.equal(result.capacity,1);
assert.deepEqual(result.g,copies.grid);
const pinned=sample(13001,[0],{2:92101,3:192101,4:93101,5:92102,8:93205});
pinned.fixed=false;pinned.pins=[2,8];pinned.deep='.05';
assert(!valid(pinned,[1]));
solve(pinned,r=>result=r);
assert(result.done&&!result.exact&&valid(pinned,result.pos));
for(const i of pinned.pins)assert.equal(result.g[i],pinned.grid[i]);
assert.equal(new Set(result.g.filter(Boolean)).size,5);
console.log('Pinned copies, all pinned and timed search passed');
const matchesInventory=Function(src+';return matchesInventory')();
const filtered=sample(13002,[21],{20:93101,26:93402});
assert(matchesInventory(filtered,filtered.grid));
for(const other of [94101,93101,193402]){
 const bad=filtered.grid.slice();bad[26]=other;
 assert(!matchesInventory(filtered,bad))
}
console.log('Inventory guards passed');
// Independent check: grow from a partially opened board one legal step at a time.
const {regions,boardEffects}=Function(src+';return {regions,boardEffects}')();
for(const id of Object.keys(boards)){
 const opened=boards[id].open.slice();
 opened[cells.find(i=>canUnlock(opened,i))]=true;
 let reachable=new Map([[opened.join(),opened]]);
 for(let i=0;i<2;i++){
  const next=new Map();
  for(const mask of reachable.values())for(const j of cells)if(canUnlock(mask,j)){
   const m=mask.slice();m[j]=true;next.set(m.join(),m)
  }
  reachable=next
 }
 const masks=[...reachable.values()];
 // Independently evaluate required cells by growing every legal two-step route.
 const check=sample(+id,[0],{});
 Object.assign(check,{open:opened,expand:2,fixed:false,pos:[]});
 for(const i of cells){
  const targets=[i,(i*7+1)%36];
  const possible=masks.some(m=>targets.every(t=>m[t])&&cells.some(p=>p%6<5&&p<30&&sq(p).every(j=>m[j])));
  let reply;
  solve({...check,requiredCells:targets},d=>reply=d,true);
  assert.equal(!!reply.feasible,possible,'Required cells '+id+' / '+targets)
 }
 for(const p of cells.filter(i=>i%6<5&&i<30)){
  const actual=[...regions(opened,[p],opened.filter(Boolean).length+2)].map(m=>m.join());
  const expected=masks.filter(m=>sq(p).every(i=>m[i])).map(m=>m.join());
  assert.deepEqual(actual.sort(),expected.sort())
 }
}
{
 const a=sample(14002,[7],{1:93202});
 Object.assign(a,{open:boards[14002].open.slice(),requiredCells:[0],expand:1,objective:'stars',pins:[]});
 a.grid[1]=0;
 solve(a,d=>result=d);
 assert.match(result.error,/必开格子/); // A1 needs an intermediate cell.
 a.expand=2;a.requiredCells=[0,1,7];a.must=[93202];
 solve(a,d=>result=d);
 assert(result.exact&&result.open[0]&&result.open[1]&&result.open[7]);
 assert(unlockRoute(a.board,result.open).legal);
 a.open=result.open;a.steps=[1,0];a.planned=[1,0];a.pins=[1];a.grid[1]=93202;a.expand=0;
 solve(a,d=>result=d);
 assert(result.done&&result.open[0]&&result.g[1]===93202);
 a.requiredCells=[0,6];solve(a,d=>result=d);assert.match(result.error,/必开格子/);
 a.requiredCells=[6];a.pins=[];a.must=[];a.grid[1]=0;
 for(const id of [92101,92103,92201,92301,93304,93303,93302,94201])a.pick[id]=1;
 for(const objective of ['stars','fit']){
  solve({...a,objective,deep:0.1},d=>{
   assert(d.open[6]&&d.open.filter(Boolean).length===12);
   if(d.backup)assert(d.backup.open[6]);
   result=d
  });
  assert(result.done&&!result.exact)
 }
 console.log('Required cells: 360 reachability checks, overlap, fixed copies, traits, exact and timed plans passed')
}
const plan=sample(13002,[21],{20:93101,26:93402});
plan.open=boards[13002].open.slice();plan.open[20]=true;plan.pins=[20];plan.grid[26]=0;
plan.expand=2;plan.pick[93101]=5;
solve(plan,r=>result=r);
assert(result.done&&result.exact&&result.open[20]&&result.g[20]===93101);
let max=-1;
const evaluate=makeScorer(plan);
for(const i of cells)if(canUnlock(plan.open,i)){
 const open=plan.open.slice();open[i]=true;
 for(const j of cells)if(canUnlock(open,j)){
  for(const at of [i,j,-1]){
   const grid=plan.grid.slice();if(at>=0)grid[at]=93402;
   max=Math.max(max,evaluate(grid,[21]))
  }
 }
}
assert.equal(result.best,max);
assert.equal(boardEffects(boards[13002],[21],0,15)['驻场加成'],20);
assert.equal(boardEffects(boards[13002],[0],0,15)['驻场加成'],20);
assert.deepEqual(boardEffects(boards[13002],[1],0,15),{'驻场加成':20});
assert.deepEqual(boardEffects(boards[13002],[26],0,15),{'驻场加成':20});
assert.equal(score(13002,[0],{2:93101},1,0,3000).rows[0].bonus,5);
console.log('All 10 expansion masks, partial-board optimum, locked copies and special effects passed');
const mixed=sample(13002,[21,0],{20:93101,9:93402});
mixed.roles[0][0]='宣小纸';mixed.roles[1][0]='星瞳';mixed.fixed=false;
mixed.pins=[20];mixed.rolePins={'宣小纸':21};
assert(valid(mixed,[21,0])&&!valid(mixed,[0,21]));
assert(roleSets(mixed).some(([first,second])=>first===21&&second===0));
assert(roleSets(mixed).every(([first,second])=>first===21&&!sq(second).includes(20)));
mixed.deep='.03';mixed.open[35]=false;mixed.expand=1;
solve(mixed,r=>result=r);
assert(result.done&&result.pos[0]===21&&result.g[20]===93101);
for(const i of sq(21))assert(!result.g[i]);
console.log('Independent 2x2 character and card pins passed');

function withTotal(teamSense,...args){
 const v=sample(...args);v.teamSense=teamSense;
 return makeScorer(v)(v.grid,v.pos,true)
}
for(const id of [13002,14003]){
 for(const [p,stars] of [[0,0],[299,0],[300,1],[1500,5],[1800,5],[null,2]]){
  const r=withTotal(p,id,[0],{2:91101,3:91401,4:92303},1,0,600);
  assert.deepEqual(r.rows.map(x=>x.bonus),[stars,stars,0])
 }
 const v=sample(id,[0],{2:91101,3:92303});
 v.open=cells.map(i=>[0,1,2,6,7].includes(i));v.grid[3]=0;
 for(const total of [0,1500]){
  v.teamSense=total;solve(v,r=>result=r);
  assert.equal(result.g[2],total?91101:92303)
 }
}
for(const id of [13004,14005]){
 const r=withTotal(1800,id,[0,4,20],{2:91101,3:91401,14:92303,15:92201});
 assert.deepEqual(r.rows.map(x=>x.bonus),[5,10,5,0]);
 assert.equal(score(id,[0,4],{2:92101}).extra,0);
 assert.deepEqual(boardEffects(boards[id],[0],0,99),{});
 assert.equal(boardEffects(boards[id],[0],0,100)['驻场加成'],10)
}
assert.equal(withTotal(1500,12004,[0],{2:93405,3:91101}).rows[1].score,3);
assert.equal(withTotal(1500,12004,[0],{2:92201},1,0,0).rows[0].score,5);
assert.equal(withTotal(1500,12004,[0],{2:92201},1,0,200).rows[0].score,7);
assert.equal(boards[13009].open.filter(Boolean).length,8);
console.log('Team total, individual perception, optimizer and corner rules passed');

// A repeated trait counts once, while adjacent copies still grant separate stats.
const traitRows=JSON.parse(fs.readFileSync(__dirname+'/traits.json','utf8'));
assert.deepEqual(Object.keys(traitRows),Object.keys(cards).filter(id=>cards[id].battle));
const duplicateState=sample(13001,[2],{1:92101,4:192101});
duplicateState.members={R:{base:[115,1592,100,100,113,125,123,215]}};
const adjacent=makeScorer(duplicateState)(duplicateState.grid,duplicateState.pos,true);
assert.equal(adjacent.traits,1);
assert.equal(adjacent.rows.filter(t=>t.active).length,2);
assert.equal(score(13001,[2],{34:92101}).traits,1);
assert.equal(score(13001,[2],{34:93303}).traits,1);
const checkPanel=Function('s','stats',src+'\nreturn playerDetails(0)');
const vals=checkPanel(duplicateState,adjacent).values;
assert.equal(vals[7],215+adjacent.total*2);
assert.equal(vals[1],Math.round((1592+15*adjacent.total)*1076/1000));
console.log('Trait coverage and adjacent percentage order passed');

// Same unlocked cells and inventory. Compare each style, then replay the 25 vs 20 star example.
const fitCase=sample(13002,[21],{20:92101,19:92301},3,400,100,400);
fitCase.roles[0][0]='宣小纸';
fitCase.members={'宣小纸':{styleId:1,base:[120,1800,100,100,100,100,100,200]}};
fitCase.open=cells.map(i=>[19,20,21,22,27,28].includes(i));
function chooseLayout(state){
 let end;solve(state,r=>end=r);assert(end.done);
 const stats=makeScorer(state)(end.g,end.pos,true);
 assert.equal(stats.value,end.best);
 return {end,stats}
}
assert.equal(chooseLayout(fitCase).end.g[20],92101);
fitCase.members['宣小纸'].styleId=2;
assert.equal(chooseLayout(fitCase).end.g[20],92301);
fitCase.members['宣小纸'].styleId=1;
fitCase.open[29]=true;fitCase.teamSense=600;
fitCase.grid[20]=93101;fitCase.grid[19]=92101;fitCase.pick={93101:3,92101:3};
assert.equal(makeScorer(fitCase)(fitCase.grid,fitCase.pos,true).total,25);
const tilted=chooseLayout(fitCase).stats;
assert.equal(tilted.total,20);
assert.equal(tilted.fit[0].links,2);
assert.equal(tilted.fit[0].gain[0].v,40);
assert.deepEqual(tilted.fit[0].traits,[93101]);
const reversed=sample(14001,[0,3],{});
reversed.roles=[['宣小纸',100,100,100],['星瞳',100,100,100]];
reversed.fixed=false;
reversed.open=cells.map(i=>[0,1,3,4,6,7,9,10].includes(i));
assert.equal(roleSets(reversed).length,2);
const {styles,bestTraits}=Function(src+';return {styles:battleStyles,bestTraits:preferredTraits}')();
for(const [name,options] of Object.entries(styles))for(const option of options){
 const a=sample(13002,[21],{20:93101,29:93205},3,400,100,400);
 a.roles[0][0]=name;a.members={[name]:{styleId:option.id}};
 const r=makeScorer(a)(a.grid,a.pos,true);
 assert(Number.isFinite(r.value));assert.equal(r.fit[0].style,option.name);
 assert(bestTraits[option.name].every(id=>cards[id].battle));
 assert(!r.fit[0].traits.includes(93205));
}
console.log('Style swaps, 20 vs 25 stars, distinct recipients and all 25 profiles passed');

const starCase={...fitCase,objective:'stars'};
const high=chooseLayout(starCase).stats;
const certified=chooseLayout(starCase).end;
assert(certified.exact&&certified.upper===high.total);
assert.equal(high.total,25);
assert.equal(high.fit[0].links,1);
assert.equal(high.value,high.total*10000+high.traits*100+high.touch+0.1);
assert.equal(chooseLayout({...starCase,objective:'fit'}).stats.total,20);
for(const objective of ['stars','fit']){
 const a={...plan,objective};
 const {end}=chooseLayout(a);
 assert(end.open[20]&&end.g[20]===93101&&unlockRoute(a.board,end.open).legal);
}
console.log('Both objectives passed: star-first 25, role benefits 20, pinned expansion legal');

const game=sample(14002,[14,22,0],{8:93303,9:93304,13:93302,16:92104,19:92301,27:91201,33:191201,34:93202,35:193202});
game.roles=[['星瞳',660,1320,1320],['扇宝',1350,600,1350],['折原露露',480,1800,1020]];
game.teamSense=3720;
game.members={'星瞳':{styleId:1,base:[112,1535,100,100,252,175,137,171]},
 '扇宝':{styleId:1,base:[114,1535,100,100,125,175,200,250]},
 '折原露露':{styleId:2,base:[112,1547,100,100,185,192,171,130]}};
const panels=Function('s','stats',src+';return s.pos.map((_,i)=>playerDetails(i))');
const gameStats=makeScorer(game)(game.grid,game.pos,true);
assert.equal(gameStats.total,185);
const observed=panels(game,gameStats);
assert.deepEqual(observed.map(p=>p.values),[[337,5781,100,100,992,360,137,356],[318,5587,100,100,125,730,200,435],[352,4573,100,100,555,192,171,130]]);
assert.deepEqual(observed.map(p=>p.totals),gameStats.fit.map(p=>p.totals));
console.log('185-star panel and optimizer matched',observed.map(p=>p.power));
const spotlightTotals=Function(src+';return panelTotals')();
for(const id of [13009,14004]){
 const type=boards[id].name,rates={atk:0,hp:0,allyAtk:0,allyHp:0};
 for(const [stars,atk,hp,dmg] of [[299,598,8970,29.9],[300,600,9000,30],[301,601,9030,30],[399,699,11970,30],[400,700,12000,30],[401,701,12015,30],[500,800,13500,30]]){
  const r=spotlightTotals(type,stars,rates,0,0,0,0);
  assert.equal(r.attack,atk);assert.equal(r.hp,hp);
  assert.equal(boardEffects(boards[id],[0],0,stars)['驻场加成'],dmg);
 }
 const boosted=spotlightTotals(type,500,{...rates,hp:15},100,1500,10,10);
 assert.equal(boosted.attack,990);assert.equal(boosted.hp,17325);
 const st=sample(id,[0],{});st.members={R:{base:[100,1500,100,100,100,100,100,100]}};
 const model=Function(src+';return makeFitModel')()(st,boards[id],0);
 const evalAt=n=>model(st.grid,st.pos,[],new Uint8Array(36),n,0,new Set(),true);
 const high=evalAt(500);assert.equal(high.result[0].totals.attack,900);assert.equal(high.result[0].totals.hp,15000);
 assert(Math.abs(high.utility-(100*Math.log(9)+100*Math.log(10)+30))<1e-6)
}
console.log('Spotlight caps: panel, duty, multipliers and fit scoring passed');
const dutyTest=Function('s','stars',src+';return s.roles.map((_,k)=>panelTotals("",stars,dutyRates(s,k),0,0,0,0))');
for(const [w,n] of [[29,0],[30,1],[899,1],[900,2]]){
 game.roles.forEach(r=>r[3]=w);
 for(const stars of [9,10,19,20]){
  const [tank,,attacker]=dutyTest(game,stars);
  assert.equal(tank.dutyHp,15*n*Math.floor(stars/10));
  assert.equal(attacker.dutyAtk,n*Math.floor(stars/10))
 }
}
game.roles[1][0]='恬豆';game.members['恬豆']={styleId:2};
assert.deepEqual(dutyTest(game,20).map(v=>[v.dutyAtk,v.dutyHp]),[[1,75],[0,0],[5,15]]);
console.log('Willpower, star thresholds and ally-only support passed')

// Two copies each of 掌控节奏、意志避险、狮子防守, plus seven singles.
const rerun=sample(14002,[27,9,6],{0:191201,1:93202,2:91201,4:193202,8:92104,14:93304,20:92301,21:93302,22:93303});
Object.assign(rerun.pick,{91301:1,92102:1,92103:1,192103:1});
Object.assign(rerun,{roles:[['星瞳',660,1320,1320],['扇宝',1350,600,1350],['折原露露',480,1800,1020]],fixed:false,objective:'stars',deep:0.1,expand:0,pins:[]});
rerun.open=cells.map(i=>!!rerun.grid[i]||rerun.pos.some(p=>sq(p).includes(i)));
rerun.steps=unlockRoute(14002,rerun.open,[1]).steps;
rerun.planned=rerun.steps.slice(1);
assert.equal(makeScorer(rerun)(rerun.grid,rerun.pos,true).total,201);
assert.equal(planningBase(rerun).expand,10);
assert.deepEqual(planningBase(rerun).steps,[1]);
// A genuine cold start: do not hand the optimizer the known 201-star solution.
if(process.env.STAR_BENCH){
 const cold={...rerun,...planningBase(rerun),grid:cells.map(()=>0),pos:[],planned:[],deep:'3'};
 const histogram={};
 for(let i=0;i<Number(process.env.STAR_BENCH);i++){
  let d;solve(structuredClone(cold),v=>d=v);
  assert(d.done&&d.upper<=214&&valid({...cold,open:d.open},d.pos));
  assert(d.open[1]&&d.open.filter(Boolean).length===21&&unlockRoute(14002,d.open,[1]).legal);
  const total=makeScorer(cold)(d.g,d.pos,true).total;
  assert(total<=d.upper&&total===Math.floor(d.best/10000));
  histogram[total]=(histogram[total]||0)+1
 }
 console.log('Cold starts by star total',histogram)
}
for(const mode of ['stars','fit']){
 rerun.objective=mode;
 rerun.pins=[4];rerun.rolePins={'星瞳':27};
 const startValue=makeScorer(rerun)(rerun.grid,rerun.pos);
 let final;
 solve(rerun,d=>{
  assert(!d.error);assert(d.best>=startValue);
  assert(d.open[1]&&d.open[4]);assert.equal(d.g[4],193202);assert.equal(d.pos[0],27);
  assert.equal(d.open.filter(Boolean).length,21);assert(unlockRoute(14002,d.open,[1]).legal);
  assert(valid({...rerun,open:d.open},d.pos));assert.equal(d.best,makeScorer(rerun)(d.g,d.pos));
  final=d
 });
 assert(final.done)
}
console.log('13-card pool: 201 stars, repeat search, manual unlocks and pins passed')

// Run the same history functions as the page with a reloadable in-memory store.
const appText=fs.readFileSync(__dirname+'/app.js','utf8');
const savedSource=appText.slice(appText.indexOf('// History stores layouts'),appText.indexOf('function historyButton()'));
const historyApi=Function('s','localStorage',src+'\n'+savedSource+'\nreturn {saveLayout,historyFor,restoreCandidate,layoutContext,setKept}');
const memory=new Map(),store={getItem:k=>memory.get(k),setItem:(k,v)=>memory.set(k,v)};
const team=structuredClone(rerun);
team.pins=[];team.rolePins={};
const snapshots=historyApi(team,store);
snapshots.saveLayout();snapshots.saveLayout();
assert.equal(snapshots.historyFor(team).length,1);
for(const i of [1,2,4,8,14,20]){
 [team.grid[0],team.grid[i]]=[team.grid[i],team.grid[0]];
 snapshots.saveLayout()
}
const loaded=historyApi(team,store);
team.objective='stars';
const entries=loaded.historyFor(team);
assert.equal(entries.length,5);
assert.deepEqual(loaded.restoreCandidate(team,entries[0],loaded.layoutContext(team)).grid,team.grid);
team.pins=[0];
assert.equal(loaded.historyFor(team).length,1);
team.pins=[];
team.pick[92103]=2;
assert.equal(loaded.historyFor(team).length,0);
team.pick[92103]=1;
team.roles[0][1]++;
assert.equal(loaded.historyFor(team).length,0);
console.log('Layout history: reload, deduplication, capacity, pins, roster and inventory passed')

team.roles[0][1]--;
loaded.setKept(entries[0],true);
loaded.saveLayout();
for(const i of [1,2,4,8,14,20,21,22]){
 [team.grid[0],team.grid[i]]=[team.grid[i],team.grid[0]];
 loaded.saveLayout()
}
const afterKeep=historyApi(team,store);
const held=afterKeep.historyFor(team);
assert.equal(held.length,6);
assert(held[0].kept);
assert.deepEqual(held[0].grid,entries[0].grid);
afterKeep.setKept(held[0],false);
assert.equal(afterKeep.historyFor(team).length,5);
assert(!afterKeep.historyFor(team).some(e=>e.kept));
console.log('Kept layout survived repeated searches, eviction and reload')

const {normalParam,normalStrength,traitCurves,makeFitModel}=Function(src+';return {normalParam,normalStrength,traitCurves,makeFitModel}')();
assert.equal(Object.keys(traitCurves).length,43);
assert.equal(Object.values(traitCurves).flatMap(Object.keys).length,51);
assert.equal(normalParam(92301,0,25),2.0625);
assert.equal(normalParam(92103,0,25),412);
assert.equal(normalParam(93202,0,1200),30);
assert.equal(normalParam(93202,0,9999),30);
assert(normalStrength(93206,2400)>normalStrength(93206,1200));
for(const id of Object.keys(traitRows)){
 for(const logic of [0,25,162,1200,2490,3000,9000]){
  const scale=normalStrength(id,logic);
  assert(Number.isFinite(scale)&&scale>0&&scale<=1);
 }
 for(const [j,nodes] of traitRows[id].slice(1).entries()){
  if(new Set(nodes).size===1){assert.equal(normalParam(id,j,0),null);continue}
  nodes.forEach((n,i)=>assert(Math.abs(normalParam(id,j,50*i)-parseFloat(n))<=(id==='93302' ? .51 : .051)));
 }
}
// Isolate a passive: same board, same links, no change to the panel or total stars.
function passiveDelta(id,block,logic=1200){
 const st=sample(13001,[0],{2:id},1,logic);
 st.members={R:{base:[110,1600,100,100,100,100,100,block]}};
 const f=makeFitModel(st,boards[13001],logic);
 const evalTrait=ids=>f(st.grid,st.pos,[],new Uint8Array(36),30,900,new Set(ids),true);
 const off=evalTrait([]),on=evalTrait([id]);
 assert.deepEqual(on.result[0].totals,off.result[0].totals);
 return on.utility-off.utility
}
assert.equal(passiveDelta(93101,0),0);
assert(passiveDelta(93101,800)>passiveDelta(93101,100));
assert(passiveDelta(92101,800)>passiveDelta(92101,100));
assert.equal(passiveDelta(92104,800),0);
assert(passiveDelta(94101,100,1200)>passiveDelta(94101,100,0));
console.log('Normal trait curves, trigger relevance, team effects and panel isolation passed')

const {meetsTraits,teamPerception,baseId}=Function(src+';return {meetsTraits,teamPerception,baseId}')();
function checkMust(st,feasible){
 let end;
 solve(st,d=>{
  end=d;
  if(d.error)return;
  assert(meetsTraits(st,d.g,d.pos));
  assert(valid({...st,open:d.open},d.pos));
  assert(matchesInventory(st,d.g));
  assert(unlockRoute(st.board,d.open).legal);
  assert(d.g.every((uid,i)=>!uid||d.open[i]&&!d.pos.flatMap(sq).includes(i)));
  const detail=makeScorer(st)(d.g,d.pos,true);
  for(const id of st.must)assert(detail.rows.some(r=>r.cardId===id&&r.active));
  if(d.backup)assert(meetsTraits(st,d.backup.g,d.backup.pos))
 });
 assert(feasible?end.done:!!end.error,JSON.stringify(end))
}
const req=sample(14002,[7],{15:92101,22:93303});
Object.assign(req,{pins:[],must:[92101,93303],open:boards[14002].open.slice(),expand:0});
checkMust(req,false); // Only 22 free and special, remote from 7.
req.expand=1;checkMust(req,true); // Unlock B1, leave one card at E4.
req.pins=[15];checkMust(req,false);
req.pick[192101]=2;checkMust(req,true);
req.pins=[22];checkMust(req,true);
req.pins=[];req.expand=0;req.must=[93303];checkMust(req,true);
req.must=[92101];checkMust(req,true);
for(const objective of ['fit','stars']){
 const st=structuredClone(rerun);
 Object.assign(st,{objective,deep:0.12,must:[92301,93202,92104,93303,93302],pins:[],rolePins:{}});
 checkMust(st,true);
 st.must=[...new Set(Object.keys(st.pick).map(baseId).filter(id=>cards[id].battle))];
 checkMust(st,true);
 st.pick[92404]=1;st.pick[94101]=1;
 st.must.push(92404,94101);
 checkMust(st,false)
}
const sub=sample(14003,[7],{9:92101},1,180,250,100);
sub.bench=['A','B'];sub.members={A:{actual:[800,100,900]},B:{actual:[600,260,1200]}};
assert.equal(teamPerception(sub),610);
const partial=makeScorer(sub)(sub.grid,sub.pos,true);
assert.equal(partial.logic,180);assert.equal(partial.rows[0].bonus,2);
sub.teamSense=0;assert.equal(teamPerception(sub),0);
sub.teamSense=null;sub.board=13002;assert.equal(teamPerception(sub),610);
console.log('Required traits, remote activation, pinned duplicates, bench perception and active-only logic passed')

// Six card slots remain. B2:C3 covers two special cells and only E4 remains.
// C2:D3 would change coverage, so pin the role and verify the geometric failure.
const few=sample(14002,[7],{15:92101,22:93303});
Object.assign(few,{open:boards[14002].open.slice(),pins:[],must:[92101,93303]});
assert.equal(few.open.filter(Boolean).length-4,6);
let message;
solve(few,d=>message=d.error);
assert.match(message,/特性格/);
assert(!meetsTraits({...few,must:[93303]},cells.map(i=>i===15?93303:0),[7]));
assert(meetsTraits({...few,must:[92101]},cells.map(i=>i===22?92101:0),[7]));
assert(meetsTraits({...few,must:[93303]},cells.map(i=>i===22?93303:0),[7]));
console.log('Ordinary spaces cannot substitute for special squares, even for 93303')

for(const id of [93302,93202,93303]){
 const far=sample(13001,[2],{34:id});
 Object.assign(far,{must:[id],pins:[34]});
 const detail=makeScorer(far)(far.grid,far.pos,true);
 assert.equal(detail.linked,0);
 assert.equal(detail.traits,1);
 checkMust(far,true)
}
// Exercise the same checkbox handler as the inline roster.
const lineupCode=['repair','syncTeam','teamNames','setStarter'].map(name=>{
 const start=appText.indexOf('function '+name+'(');
 return appText.slice(start,appText.indexOf('\n}',start)+2)
}).join('\n');
const controlsFor=Function('s','$','before','render','toast',src+'\n'+lineupCode+'\nreturn {teamNames,setStarter}');
const teamState=sample(14002,[0,14,28],{2:93202});
teamState.roles=[['A',50,100,100],['B',250,200,200],['C',400,300,300]];
Object.assign(teamState,{fixed:false,rolePins:{A:0,C:28},pins:[],must:[93202],members:Object.fromEntries(teamState.roles.map(([n,...actual])=>[n,{actual}]))});
const noop=()=>{};
const ui=controlsFor(teamState,()=>({querySelectorAll:()=>[]}),noop,noop,noop);
function toggle(k,checked,names){
 ui.setStarter(k,{checked});
 assert.deepEqual(ui.teamNames(),['A','B','C']);
 assert.deepEqual(teamState.roles.map(r=>r[0]),names);
 assert.equal(teamState.n,names.length);
 assert.equal(teamPerception(teamState),600);
 assert(valid(teamState));
 if(names.length)checkMust(teamState,true)
}
toggle(0,false,['B','C']);
assert.deepEqual(teamState.rolePins,{C:28});
toggle(1,false,['C']);
toggle(0,true,['A','C']);
assert.equal(makeScorer(teamState)(teamState.grid,teamState.pos,true).logic,450);
toggle(1,true,['A','B','C']);
console.log('Remote traits and inline PvP lineup 3 → 2 → 1 → 2 → 3 passed')

// Shop prices apply per copy, including cards in pinned positions.
{
 const st=sample(14002,[0],{2:93202,3:193202});
 st.shop={budgeted:true,offers:{193202:true},pt:359};
 st.must=[93202];
 const run=()=>{let end;solve(st,d=>end=d);return end};
 let end=run();assert(end.done);assert(end.g.includes(93202));assert(!end.g.includes(193202));
 st.shop.pt=360;end=run();assert(end.g.includes(193202));
 st.shop.prices=[0,60,120,420,1000];end=run();assert(!end.g.includes(193202));
 st.shop.prices[3]=280;st.shop.pt=280;end=run();assert(end.g.includes(193202));
 delete st.shop.prices;
 st.pins=[3];st.shop.pt=300;assert.match(run().error,/360 PT/);
 st.must=[];st.shop.sell=true;st.shop.pt=330;st.pick[93202]=5;
 const sold=run();assert(sold.g,sold.error);assert(sold.g.includes(193202)&&!sold.g.includes(93202));assert(matchesInventory(st,sold.g));
 assert(!matchesInventory(st,st.grid));st.shop.pt=329;assert(run().error);
 st.shop={only:true,offers:{193202:true},budgeted:false,pt:330};assert(run().error);
 st.pins=[];assert(!run().g.includes(193202));
 st.shop={budgeted:true,offers:{193202:true},pt:300};
 st.must=[93202];st.pins=[];delete st.pick[93202];st.grid[2]=0;
 assert.match(run().error,/至少需要 360 PT/);
 st.shop.pt=0;assert.match(run().error,/360 PT/);
 st.shop.budgeted=false;assert(run().g.includes(193202));
 st.shop.budgeted=true;st.must=[];assert(!run().g.some(Boolean));
 st.deep=.06;st.shop.pt=360;st.must=[93202];
 for(const id of [93302,93303,92301,92401,92104,92101,92303]){
  st.pick[id]=1;st.shop.offers[id]=true
 }
 for(const objective of ['fit','stars']){
  st.objective=objective;end=run();assert(end.done&&!end.exact);
  assert.deepEqual(end.g.filter(Boolean),[193202])
 }
 console.log('Exact and timed searches enforce purchase budgets and mandatory traits')
}
{
 const bound=Function(src+';return capBound')();
 const costs=[0,1000,360,120,60,0],caps=[0,30,25,20,15,20];
 for(const pt of [0,60,120,360,420,480,1000,1540])for(let k=0;k<=5;k++){
  const pool=[1,2,3,4,5];
  let best=0;
  for(let mask=0;mask<32;mask++){
   const chosen=pool.filter((id,i)=>mask&(1<<i));
   if(chosen.length<=k&&chosen.reduce((a,id)=>a+costs[id],0)<=pt)
    best=Math.max(best,chosen.reduce((a,id)=>a+caps[id],0))
  }
  assert.equal(bound(pool,k,costs,pt,id=>caps[id]),best)
 }
 console.log('Budget upper bounds match all subsets')
}
{
 const spatial=Function(src+';return spatialBound')();
 const bound=(st,sets,size,costs={},pt=0,limit=999)=>{
  const prices=Object.fromEntries(Object.keys(st.pick).map(id=>[id,costs[id]||0]));
  return spatial(st,sets,size,st.pins||[],prices,pt,limit,Infinity)
 };
 const cold={...rerun,...planningBase(rerun),pins:[],rolePins:{},objective:'stars'};
 const positions=roleSets({...cold,open:cells.map(()=>true)}).filter(pos=>pos.flatMap(sq).filter(i=>!cold.open[i]).length<=10);
 const high=bound(cold,positions,21,{},0,214);
 assert(high>=201&&high<=210);
 // Corner role has four edge neighbors. Eight copies cannot all receive +2.
 const corner=sample(14002,[0],{});
 for(let i=0;i<8;i++)corner.pick[91101+100000*i]=1;
 corner.objective='stars';
 let proof;
 solve(corner,d=>proof=d);
 assert(proof.done&&!proof.exact&&proof.upper===19&&Math.floor(proof.best/10000)===19);
 solve({...corner,deep:'all'},d=>proof=d);
 assert(proof.done&&proof.exact&&proof.upper===19&&proof.branches<100);
 const kinds=Object.keys(cards).map(Number);
 let checked=0;
 for(const board of Object.keys(boards).map(Number))for(const [i,id] of kinds.entries()){
  const pos=[0,3,19].slice(0,1+i%3),spots=[2,8,14,35];
  const st=sample(board,pos,{2:id,8:id+100000,14:kinds[(i+11)%kinds.length],35:kinds[(i+23)%kinds.length]},
    1+i%5,300+i*7,200+i*11,400+i*5);
  st.open=cells.map(j=>pos.flatMap(sq).includes(j)||spots.includes(j));
  st.objective='stars';st.pins=i%2?[2]:[];
  const price={[id+100000]:360,[st.grid[35]]:120},pt=i%4===0?360:480;
  const upper=bound(st,[pos],pos.length*4+4,price,pt);
  const score=makeScorer(st),g=cells.map(()=>0);
  function check(j,spent){
   if(j===spots.length){
    const actual=Math.floor(score(g,pos)/10000);
    assert(actual<=upper,board+' / '+id+' actual '+actual+' bound '+upper);checked++;return
   }
   const cell=spots[j];
   for(const uid of st.pins.includes(cell)?[id]:[0,...Object.keys(st.pick).map(Number)]){
    const cost=spent+(price[uid]||0);
    if(cost>pt||uid&&g.includes(uid))continue;
    g[cell]=uid;check(j+1,cost);g[cell]=0
   }
  }
  check(0,0)
 }
 console.log('Spatial upper bound',high,'checked against',checked,'small layouts')
}
// Advance a test clock to cover long search schedules without a real minute's wait.
{
 let clock=0;
 const search=Function('performance',src+';return solve')({now:()=>clock+=120});
 const a=sample(14002,[0],{},1,800,4800,500);
 a.open=cells.map(i=>i<23);
 for(let i=0;i<19;i++)a.pick[93202+i*100000]=9;
 a.pins=[];a.objective='stars';a.deep='all';
 let end,peak=-Infinity;
 search(a,d=>{
  assert(d.best>=peak);peak=d.best;end=d;
  if(d.warming)assert(!d.exact&&!d.done)
 });
 assert(end.done&&end.exact&&end.branches>0&&end.capacity===2**19);
 assert.equal(end.upper,3+19*25);
 for(const deep of ['15','60']){
  a.objective='fit';a.deep=deep;
  a.pick[93202]=1;
  // Different levels make the full-board choice exceed the automatic
  // enumeration threshold when the inventory also contains reserve cards.
  for(const id of [91101,92102,92103,93302,93304])a.pick[id]=1;
  peak=-Infinity;
  search(a,d=>{
   assert(d.best>=peak&&valid(a,d.pos));peak=d.best;end=d;
  });
  assert(end.done&&!end.exact&&end.restarts>0&&end.elapsed>=Number(deep))
 }
 console.log('Deep restarts preserve the best score and exhaustive search completes after warm-up')
}
{
 let ticks=0,result;
 const search=Function('performance',src+';return solve')({now:()=>ticks+=0.15});
 const s={...rerun,planned:[],deep:'15',fixed:true,pins:[1],must:[93202]};
 search(s,d=>result=d);
 assert(result.done&&result.repairs>0&&result.skipped>0);
 assert.deepEqual(result.pos,s.pos);
 assert.equal(result.g[1],s.grid[1]);
 assert.equal(new Set(result.g.filter(Boolean)).size,result.g.filter(Boolean).length);
 assert.equal(makeScorer(s)(result.g,result.pos),result.best);
 console.log('Deep repairs and duplicate filtering preserve pinned roles and a mandatory card')
}
