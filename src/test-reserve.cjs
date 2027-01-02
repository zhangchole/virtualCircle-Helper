const fs=require('node:fs'),assert=require('node:assert/strict');
const html=fs.readFileSync(__dirname+'/../docs/index.html','utf8');
const code=[...html.matchAll(/<script([^>]*)>([\s\S]*?)<\/script>/g)].filter(m=>!m[1].includes('text/plain')).map(m=>m[2]).join('\n');
assert(!html.split('<dialog id="picker"')[1].split('</dialog>')[0].includes('mustChoose'));
assert(html.split('<section class="right pane">')[1].split('</section>')[0].includes('mustChoose'));
assert(html.split('id="marketActions"')[1].split('</div>')[0].includes('onclick="openScan()"'));
const nodes={};
const noop=()=>{};
const element=()=>({append:noop,remove:noop,cloneNode:element,setPointerCapture:noop,getBoundingClientRect:()=>({left:0,top:0,width:600,height:600,right:600,bottom:600}),value:'',checked:false,style:{},classList:{contains:()=>false,toggle:noop,add:noop,remove:noop},setAttribute:noop,addEventListener:noop,querySelector:element,querySelectorAll:()=>[],showModal:noop,close:noop});
const document={body:element(),elementFromPoint:()=>null,createElement:element,addEventListener:noop,getElementById:id=>nodes[id]??=element()};
nodes.worker=element();
nodes.worker.textContent=['data','attributes','panel','curves','fit','engine','solver'].map(f=>fs.readFileSync(__dirname+'/'+f+'.js','utf8')).join('\n');
try{
 for(const [value,expected] of [['0',false],['1',true],[null,true]]){
  const saved={getItem:key=>key==='virtualring.traitGuard'?value:null,setItem:noop};
  const actual=Function('document','window','localStorage','setTimeout',code+';return guardEnabled')(document,{addEventListener:noop},saved,noop);
  assert.equal(actual,expected)
 }
 // Cold start with a saved team and unplaced cards with parameterized traits.
 const boot=Function('document','window','localStorage','setTimeout','assert',code+`
  if(!s.n){
   changeBoard(14002);
   for(const name of ['扇宝','早稻叽','雪糕'])toggleMember(name);
   for(const id of [93202,93302,93303,92301])pick(id);
   return JSON.stringify(s)
  }
  assert.equal(s.n,3);
  assert.equal($('catalog').innerHTML.match(/data-grip=/g).length,4);
  assert($('board').innerHTML.includes('data-i='));
  $('dialog').close();
  const next=cells.find(i=>canUnlock(s.open,i));
  assert(!expandable());
  function expandable(){return $('board').innerHTML.includes(' unlockable')}
  clickCell(next);assert(!s.open[next]);
  $('expand').value='1';$('expand').oninput({target:$('expand')});
  assert(expandable());clickCell(next);assert(s.open[next]&&!expandable()&&s.expand===0);
  browseCards();assert($('pickerList').innerHTML.includes('data-add='));
  addToStock(93202);assert.equal(copies(93202).length,2);
  assert.equal(stockOrder().at(-1),193202);
  return 'ready'
 `);
 const reload=raw=>boot(document,{addEventListener:noop},{getItem:k=>k==='virtualring.box.v1'?raw:null,setItem:noop},noop,assert);
 const snapshot=reload(null);
 assert.equal(reload(snapshot),'ready');
 console.log('Saved inventory reload, board unlock and picker passed');
 Function('document','window','localStorage','setTimeout','assert',code+`
  changeBoard(14002);
  for(const name of ['星瞳','扇宝','七海','雪糕'])toggleMember(name);
  s.open=cells.map(()=>true);s.steps=unlockRoute(s.board,s.open).steps;s.pos=[0,14,27];render();
  leftView(true);rightView(true);
  assert.equal($('units').innerHTML.match(/data-unit=/g).length,4);
  assert.equal(unitPlan('雪糕',4),null);
  s.rolePins['扇宝']=14;
  assert.equal(unitPlan('雪糕',14),null);assert.equal(unitPlan('扇宝',-1,true),null);
  delete s.rolePins['扇宝'];
  applyUnit(unitPlan('雪糕',14));assert(valid(s));assert.deepEqual(s.bench,['扇宝']);
  assert.equal(s.pos[s.roles.findIndex(r=>r[0]==='雪糕')],14);
  applyUnit(unitPlan('雪糕',-1,true));assert.equal(s.n,2);
  applyUnit(unitPlan('扇宝',14));assert.deepEqual(s.pos,[0,14,27]);
  undo();assert.equal(s.n,2);undo();assert.equal(s.n,3);
  atlasLevels[93202]=3;takeAtlas(93202);takeAtlas(93302,0);
  assert.equal(s.pick[93202],3);assert.equal(stockOrder()[0],93302);
  assert($('marketActions').hidden&&!$('atlasHint').hidden);
  leftView(false);changePool('shop');assert(!$('marketActions').hidden&&$('atlasHint').hidden);
  openScan();assert($('content').innerHTML.includes('免费卡提醒'));
  assert($('content').innerHTML.includes('补齐库存'));
  $('dialog').close();assert(marketOpen&&!$('topPT').hidden);pick(93202,2,true);
  assert($('goods').innerHTML.includes('data-copy="193202"'));
  assert(!$('catalog').innerHTML.includes('data-copy="193202"'));
  clearSide(false);assert.deepEqual(Object.keys(s.pick),['193202']);
  undo();clearSide(true);assert.deepEqual(Object.keys(s.pick),['93202','93302']);
  undo();changePool('free');assert.equal(copies(93202).length,2);
  assert($('catalog').innerHTML.includes('data-copy="193202"'));
  console.log('Independent sidebars, deployment, locks, shop separation and undo passed')
 `)(document,{addEventListener:noop},{getItem:()=>null,setItem:noop},noop,assert);

 Function('document','window','localStorage','assert','setTimeout',code+`
  changeBoard(14002);toggleMember('星瞳');pick(93202);
  assert.deepEqual(resetPrefs,{manual:false,pins:false,required:false});
  s.open=cells.map(()=>true);s.steps=unlockRoute(s.board,s.open).steps;
  s.planned=s.steps.filter(i=>i!==35);s.pos=[0];s.rolePins={'星瞳':0};
  s.grid[5]=93202;s.pins=[5];s.requiredCells=[34];
  const old=JSON.stringify(s);
  for(const manual of [false,true])for(const pins of [false,true])for(const required of [false,true]){
   setResetPref('manual',manual);setResetPref('pins',pins);setResetPref('required',required);
   resetBoard();
   assert.equal(s.open[35],manual);assert.equal(s.grid[5],pins?93202:0);
   assert.equal(s.rolePins['星瞳'],pins?0:undefined);
   if(pins)assert.equal(s.pos[0],0);
   assert.equal(s.open[5],pins);assert.deepEqual(s.requiredCells,required?[34]:[]);if(!manual&&!pins)assert(!s.open[34]);
   assert(unlockRoute(s.board,s.open).legal);
   assert.equal(spentCells()+s.expand,26);
   resetBoard();assert.equal(spentCells()+s.expand,26);assert.deepEqual(s.requiredCells,required?[34]:[]);
   undo();undo();assert.equal(JSON.stringify(s),old);
  }
  console.log('Reset settings: all eight combinations, connectivity, quota and undo passed')
 `)(document,{addEventListener:noop},{getItem:()=>null,setItem:noop},assert,noop);

 const squad=Function('document','window','localStorage','setTimeout','assert',code+`
  if(!teamNames().length){
   changeBoard(14002);
   for(const name of ['星瞳','扇宝','七海','雪糕','宣小纸'])toggleMember(name);
   teamNames().forEach((_,k)=>editRole(k,2,{value:String(100*(k+1))}));
   assert.equal(s.n,3);assert.equal(s.bench.length,1);
   assert.equal($('players').innerHTML.match(/class="member"/g).length,4);
   editRole(3,1,{value:'700'});editRole(3,3,{value:'900'});
   editBase(3);
   const form=$('content').innerHTML;
   assert(form.includes('识别截图'));
   for(const [i,value] of [900,700,400].entries()){
    assert(form.includes('id="training'+i+'" min="0" max="9999" value="'+value+'"'));
    $('training'+i).value=String(value)
   }
   $('training2').value='480';saveBase(3,false);
   assert.equal(teamPerception(s),1080);assert.equal(s.members['雪糕'].base,null);
   undo();assert.equal(teamPerception(s),1000);
   $('training2').value='400';
   fields.forEach((_,i)=>{$('base'+i).value=String(i+10);$('base'+i).valueAsNumber=i+10});
   saveBase(3,false);assert.equal(s.members['雪糕'].base[0],10);
   saveBase(3,true);assert.equal(s.members['雪糕'].base,null);assert.equal(teamPerception(s),1000);
   const style=battleStyles['雪糕'][0].id;
   changeStyle(3,style);
   setStarter(2,{checked:false});setStarter(3,{checked:true});
   assert.deepEqual(s.roles[2],['雪糕',700,400,900]);
   setStarter(3,{checked:false});setStarter(2,{checked:true});
   assert.equal(s.members['雪糕'].styleId,style);
   return JSON.stringify(s)
  }
  assert.equal(teamNames().length,4);
  assert.equal(teamPerception(s),1000);
  changeBoard(13002);
  assert.equal(teamNames().length,4);
  assert.equal(teamPerception(s),1000);
  $('teamSense').oninput({target:{value:'800'}});
  assert.equal(teamPerception(s),800);
  $('teamSense').oninput({target:{value:''}});
  assert.equal(teamPerception(s),1000);
  toggleMember('雪糕');assert.equal(teamPerception(s),600);
  toggleMember('宣小纸');assert.equal(teamNames().length,4);
  showGuide();assert($('content').innerHTML.includes('固定位置'));
  assert($('content').innerHTML.includes('id="guideNews" hidden'));
  assert($('content').innerHTML.includes(appVersion+' · 当前版本'));
  assert($('content').innerHTML.includes('v0.2.1'));
  switchGuide(true);assert(!$('guideNews').hidden&&$('guideUsage').hidden);
  switchGuide(false);assert($('guideNews').hidden&&!$('guideUsage').hidden);
  return 'ready'
 `);
 const loadSquad=raw=>squad(document,{addEventListener:noop},{getItem:k=>k==='virtualring.box.v1'?raw:null,setItem:noop},noop,assert);
 const four=loadSquad(null);
 assert.equal(loadSquad(four),'ready');
 const over=JSON.parse(four);
 over.bench.push('宣小纸');over.members['宣小纸']={actual:[0,500,0]};
 assert.equal(loadSquad(JSON.stringify(over)),'ready');
 Function('document','window','localStorage','assert','setTimeout','Worker',code+`
  changeBoard(14002);toggleMember('星瞳');pick(93202);
  s.expand=2;s.grid[15]=93202;draw();
  const original=JSON.stringify(s);
  editRequired();toggleRequired(7);toggleRequired(0);toggleRequired(1);
  assert.deepEqual([...requiredDraft],[0,1]);
  assert.equal($('requiredGrid').innerHTML.match(/<button/g).length,36);
  exitRequired();assert.equal(JSON.stringify(s),original);
  editRequired();toggleRequired(0);confirmRequired();
  const stale=requiredCheck;toggleRequired(1);stale.onmessage({data:{feasible:true}});
  assert.equal(JSON.stringify(s),original);
  confirmRequired();assert(requiredCheck.data.checkOnly);
  requiredCheck.onmessage({data:{feasible:true}});
  assert.deepEqual(s.requiredCells,[0,1]);assert.equal(s.grid[15],93202);
  assert.equal(s.expand,2);assert(!s.open[0]);
  const ctx=layoutContext(s);
  const old={group:ctx.group,mode:'stars',grid:s.grid,pos:s.pos,open:s.open.map((v,i)=>v||i===6||i===12)};
  assert(!restoreCandidate(s,old,ctx));
  old.open=s.open.map((v,i)=>v||i===0||i===1);
  assert(restoreCandidate(s,old,ctx));
  editRequired();clearRequired();confirmRequired();assert.deepEqual(s.requiredCells,[]);
  undo();assert.deepEqual(s.requiredCells,[0,1]);
  clickCell(1);clickCell(0);s.grid[0]=s.grid[15];s.grid[15]=0;
  assert.match(proposeUnlock(6,0).error,/必开格/);
  resetBoard();assert.deepEqual(s.requiredCells,[]);
  console.log('Required cells editor, cancellation, stale checks, history, undo and exchange guard passed')
 `)(document,{addEventListener:noop},{getItem:()=>null,setItem:noop},assert,noop,class{postMessage(data){this.data=data}terminate(){}});
 Function('document','window','localStorage','assert','setTimeout','Worker',code+`
  const getComputedStyle=()=>({columnGap:'0'});
  changeBoard(14002);toggleMember('星瞳');pick(93202);pick(93302);
  const count=()=>s.open.filter(Boolean).length;
  const set=n=>{$('expand').value=String(n);$('expand').oninput({target:$('expand')})};
  function move(from,to,uid=0,cancel=false){
   const node=document.createElement();
   node.dataset=uid?{grip:String(uid)}:{i:String(from)};
   const start=JSON.stringify(s),depth=historyStack.length;
   startGesture({target:{closest:()=>node},pointerId:4,button:0,isPrimary:true,clientX:300,clientY:300});
   const e={pointerId:4,clientX:to%6*100+50,clientY:Math.floor(to/6)*100+50,preventDefault(){}};
   dragMove(e);
   assert.equal(JSON.stringify(s),start);
   const ok=gesture.ok&&!gesture.blocked&&!cancel;
   if(cancel)cancelGesture();else finishGesture(e);
   if(!ok){assert.equal(JSON.stringify(s),start);assert.equal(historyStack.length,depth)}
   assert(unlockRoute(s.board,s.open,s.steps).legal);
   return ok
  }
  assert.equal(count(),10);assert.equal(dragUnlock,false);
  $('expand').id='expand';$('expand').min='0';
  const adjust=delta=>stepNumber({parentElement:{querySelector:()=>$('expand')}},delta);
  set(0);adjust(-1);assert.equal(s.expand,0);
  adjust(1);assert.equal(s.expand,1);
  set(99);adjust(1);assert.equal(s.expand,36-s.open.filter(Boolean).length);
  set(2);assert(!move(-1,1,93202));setDragUnlock(true);
  assert(!move(-1,0,93202));assert(!move(-1,1,93202,true));
  s.shop={budgeted:true,offers:{93202:true},pt:0};
  assert(!move(-1,1,93202));s.shop.budgeted=false;
  assert(move(-1,1,93202));assert.equal(s.expand,1);assert.equal(s.grid[1],93202);
  assert(!$('expand').readOnly);adjust(1);assert.equal(s.expand,2);
  set(9);assert.equal(s.expand,9);set(1);assert.equal(s.grid[1],93202);
  assert(move(1,2));assert(s.open[1]&&s.open[2]&&s.expand===0&&count()===12);
  assert(!move(-1,6,93302));assert(!move(2,3));
  s.planned=[1,2];const prior=JSON.stringify(s);
  assert(move(2,6));assert(!s.open[2]&&s.grid[6]===93202&&count()===12);
  assert(planningBase(s).open[6]);assert(!s.steps.includes(2));
  undo();assert.equal(JSON.stringify(s),prior);
  assert(move(2,1));assert(!move(1,0)); // only neighbor lost
  undo();s.planned=[];set(1);clickCell(0);assert(s.open[0]);assert.equal(s.expand,0);undo();set(0);
  resetBoard();assert.equal(s.expand,2);assert(!$('expand').readOnly);
  set(3);clickCell(1);clickCell(2);clickCell(0);assert(move(-1,2,93202));
  assert(move(2,1));assert(!move(1,12)); // A1 depends on B1
  assert(move(1,15));assert(!move(15,12)); // initial cell
  assert.equal(s.expand,0);assert($('nextLegend').hidden);
  changeBoard(14002);set(2);s.shop.unset=true;run();
  assert(!worker&&$('content').innerHTML.includes('请先选择规划模式'));changePool('stock');run();
  assert(!worker);assert($('content').innerHTML.includes('确认队伍感知'));
  $('acceptSense').onclick();assert(worker&&senseConfirmed);
  const planned=s.open.slice();planned[1]=planned[2]=true;
  worker.onmessage({data:{g:s.grid.slice(),pos:s.pos.slice(),open:planned,done:true,n:1,elapsed:.1}});
  assert.equal(s.expand,0);assert.equal(count(),12);
  const replay=readConfig(JSON.stringify(exportData()));assert.equal(replay.search.input.state.expand,2);assert.equal(replay.search.result.state.expand,0);
  assert(!$('board').innerHTML.includes(' unlockable'));clickCell(0);assert(!s.open[0]);
  const oldGrid=s.grid.slice(),oldOpen=s.open.slice();
  set(3);set(4);assert.equal(s.expand,4);assert.deepEqual(s.grid,oldGrid);assert.deepEqual(s.open,oldOpen);
  assert.equal(planningBase(s).expand,6);
  run();assert(worker);
  const next=oldOpen.slice();for(const i of [0,3,4,6])next[i]=true;
  worker.onmessage({data:{g:oldGrid,pos:s.pos.slice(),open:next,done:true,n:1,elapsed:.1}});
  assert.equal(count(),16);assert.equal(s.expand,0);
  set(0);assert.equal(planningBase(s).expand,6);
  run();assert(worker);worker.onmessage({data:{g:oldGrid,pos:s.pos.slice(),open:next,done:true,n:1,elapsed:.1}});
  assert.equal(count(),16);assert.equal(s.expand,0);
  s.resetBudget=9;resetBoard();assert.equal(s.expand,6);assert(!$('expand').readOnly);
  set(4);clickCell(1);assert(!$('expand').readOnly);assert.equal(s.expand,3);
  undo();assert(!$('expand').readOnly);assert.equal(s.expand,4);
  clickCell(1);resetBoard();assert.equal(s.expand,4);
  importDraft=replay;restoreConfig('input');assert.equal(s.expand,2);assert.equal(poolMode(),'stock');
  importDraft=replay;restoreConfig('result');assert.equal(s.expand,0);assert.equal(count(),12);
  replay.current.state.grid[0]=123456789;assert.throws(()=>readConfig(JSON.stringify(replay)));
  console.log('Quota, drag-to-open, PT rejection, bridge and initial protection, swap, cancellation and undo passed')
 `)(document,{addEventListener:noop},{getItem:()=>null,setItem:noop},assert,noop,class{postMessage(){}terminate(){}});
 Function('document','window','localStorage','assert','setTimeout','Worker',code+`
  changeBoard(14002);
  for(const name of ['星瞳','扇宝','七海'])toggleMember(name);
  pick(93202);
  s.open=cells.map(()=>true);s.steps=unlockRoute(s.board,s.open).steps;
  s.pos=[14,0,28];render();
  mode('pin');clickCell(0);
  assert.equal(s.rolePins['扇宝'],0);
  setStarter(0,{checked:false});assert.equal(s.pos[0],0);
  setStarter(0,{checked:true});assert.equal(s.pos[1],0);
  for(const extra of [0,1])for(const done of [false,true]){
   s.open=cells.map(i=>!extra||i!==35);s.steps=unlockRoute(s.board,s.open).steps;
   s.expand=extra;s.pos=[14,0,28];s.planned=[];draw();
   if(!poolMode())changePool("stock");run();
   if(!senseConfirmed&&!skipSense){
    assert(!worker);$('skipSense').checked=true;$('acceptSense').onclick();
    assert(skipSense);senseConfirmed=false
   }
   const old=JSON.stringify(s);
   worker.onmessage({data:{g:s.grid.slice(),pos:[0,14,28],open:cells.map(()=>true),done,n:1,elapsed:.01}});
   assert.deepEqual(s.pos,[14,0,28]);
   assert.equal(JSON.stringify(s),old);assert.equal(worker,null);
   assert($('toast').textContent.includes('扇宝'));
  }
  resetBoard();assert.deepEqual(s.rolePins,{});
  // A whole loop is one undo step, even when the best board changes.
  s.deep='loop';s.objective='stars';s.expand=1;s.open=cells.map(i=>i!==35);
  s.steps=unlockRoute(s.board,s.open).steps;s.planned=[];s.pos=[14,0,27];draw();
  const initial=JSON.stringify(s),depth=historyStack.length;
  run();assert(worker);const activeWorker=worker;
  const send=(value,at,done=true)=>{
   const grid=cells.map(()=>0);grid[at]=93202;
   activeWorker.onmessage({data:{g:grid,pos:s.pos.slice(),open:cells.map(()=>true),done,n:20,elapsed:1,best:value}});
  };
  send(100000,2);send(100100,3);
  assert.equal(s.grid[2],93202);assert($('progress').textContent.includes('1/2'));
  send(110000,3,false);assert.equal(s.grid[3],93202);
  send(110000,3);assert($('progress').textContent.includes('0/2'));
  send(100000,2);assert(worker);send(110100,2);
  assert(!worker);assert.equal(s.grid[3],93202);assert.equal(s.expand,0);
  assert($('progress').textContent.includes('连续两轮未提升，自动停止'));
  assert.equal(historyStack.length,depth+1);
  undo();assert.equal(JSON.stringify(s),initial);
  s.objective='fit';run();const fitWorker=worker;
  const fitGrid=cells.map(()=>0),fitScore=makeScorer(s);
  const reportFit=(at,done)=>{
   const g=fitGrid.slice();g[at]=93202;
   fitWorker.onmessage({data:{g,pos:s.pos.slice(),open:cells.map(()=>true),done,best:fitScore(g,s.pos),n:2,elapsed:1}})
  };
  reportFit(5,true);reportFit(2,false);
  assert($('progress').textContent.includes('本轮已提升'));run();
  assert(!worker&&$('progress').textContent.includes('手动停止'));
  const retained=JSON.stringify(s);reportFit(3,true);assert.equal(JSON.stringify(s),retained);
  undo();assert.equal(s.expand,1);
  console.log('Loop baseline, plateau reset, best retention, manual stop and one-step undo passed');
  console.log('Pinned A1 role survives starter reorder and rejected intermediate/final updates with and without expansion')
 `)(document,{addEventListener:noop},{getItem:()=>null,setItem:noop},assert,noop,class{postMessage(){}terminate(){}});
 Function('document','window','localStorage','assert','setTimeout',code+`
 assert($('content').innerHTML.includes('测试中'));
 assert($('content').innerHTML.includes('id="startBudget"'));
 const config=readConfig(JSON.stringify(exportData()));assert.equal(config.current.state.board,s.board);assert.equal(config.appVersion,appVersion);delete config.appVersion;assert(readConfig(JSON.stringify(config)));
 assert.throws(()=>readConfig('{"version":1}'));
 chooseObjective('stars');changePool('shop');
 assert.equal($('budgetToggle').value,'shop');
 assert.equal($('objective').value,'stars');
 changePool('free');chooseObjective('fit');
 $('dialog').close();
 assert.equal(guardEnabled,true);
 assert.equal($('traitGuard').textContent,'关闭限制保护');
 toggleGuard();
 assert.equal(guardEnabled,false);
 assert.equal($('traitGuard').textContent,'开启限制保护');
 changeBoard(14002);toggleMember('星瞳');
 pick(93202);pick(93202);pick(93302);
 showPicks();
 const list=()=>$('catalog').innerHTML;
 assert.equal(list().match(/data-grip=/g).length,3);
 const levelInput={value:'12',min:'1',max:'9',dataset:{uid:'193202'},onchange(){changeLevel(this)}};
 changeLevel(levelInput);assert.equal(s.pick[193202],9);
 levelInput.value='-2';changeLevel(levelInput);assert.equal(s.pick[193202],1);
 stepNumber({parentElement:{querySelector:()=>levelInput}},1);assert.equal(s.pick[193202],2);
 setStars(193202,5);
 chooseTraits();markTrait(93202);
 assert.equal(list().match(/mustBadge/g).length,2);
 markTrait(93302);chooseTraits();
 assert.deepEqual(s.must,[93202,93302]);
 const target=cells.find(i=>s.open[i]&&!s.pos.flatMap(sq).includes(i));
 const getComputedStyle=()=>({columnGap:'0'});
 function drag(uid,to){
  const node=document.createElement();node.dataset={grip:String(uid)};
  startGesture({target:{closest:()=>node},pointerId:1,button:0,isPrimary:true,clientX:700,clientY:300});
  dragMove({pointerId:1,clientX:650,clientY:300,preventDefault(){}});
  const original=JSON.stringify(s),previous=stats.total;
  dragMove({pointerId:1,clientX:to%6*100+50,clientY:Math.floor(to/6)*100+50,preventDefault(){}});
  assert.equal(JSON.stringify(s),original);
  const preview=gesture.blocked?null:Number(gesture.totalDelta.textContent);
  finishGesture({pointerId:1,clientX:to%6*100+50,clientY:Math.floor(to/6)*100+50,preventDefault(){}})
  assert.equal(stats.total-previous,preview??0)
 }
 drag(193202,target);
 assert.equal(s.grid[target],193202);
 assert($('board').innerHTML.includes('class="boardLevel">Lv.5'));
 assert(!$('board').innerHTML.includes('copybadge'));
 assert.equal(copyLabel(193202),cards[93202].name);
 assert(!list().includes('data-grip="193202"'));
 drag(93302,target);
 assert.equal(s.grid[target],93302);
 assert(!$('board').innerHTML.includes('class="boardLevel"'));
 assert(list().includes('data-grip="193202"'));
 assert.equal(s.pick[193202],5);
 chooseTraits();assert(list().includes(xy(target)));
 drawStock();
 const popup=$('stockList').innerHTML;
 assert(!/stockStatus|mustBadge|requiredCard/.test(popup));
 assert(popup.includes('removeCopy')&&popup.includes('等级 5'));
 assert(list().includes('mustBadge'));
 markTrait(93202);chooseTraits();
 assert.deepEqual(s.must,[93302]);
 assert(!boards[s.board].special[target]);
 assert(!$('board').innerHTML.includes('boardMust'));
 assert($('toast').textContent.includes('开启限制保护'));
 assert(list().includes('等级 5'));
 assert(list().includes('removeCopy'));
 function dragBack(copy,from=target){
  const node=document.createElement();node.dataset={i:String(from)};
  const tile=document.createElement();tile.dataset={copy:String(copy)};
  document.elementFromPoint=()=>({closest:sel=>sel==='#catalog'?$('catalog'):sel==='[data-copy]'&&copy?tile:null});
  startGesture({target:{closest:()=>node},pointerId:2,button:0,isPrimary:true,clientX:50,clientY:50});
  const e={pointerId:2,clientX:750,clientY:300,preventDefault(){}};
  const previous=stats.total;
  dragMove(e);
  const predicted=gesture.blocked?0:Number(gesture.totalDelta.textContent);
  finishGesture(e);assert.equal(stats.total-previous,predicted)
 }
 dragBack(193202);
 assert.equal(s.grid[target],193202);
 assert(list().includes('data-grip="93302"'));
 assert(!list().includes('data-grip="193202"'));
 assert.equal(s.pick[193202],5);
 assert.deepEqual(s.must,[93302]);
 dragBack(null);
 assert.equal(s.grid[target],0);
 assert.equal(s.pick[193202],5);
 assert.equal(list().match(/data-grip=/g).length,3);
 discard(93302);assert.deepEqual(s.must,[]);
 const special=cells.find(i=>s.open[i]&&boards[s.board].special[i]&&!s.pos.flatMap(sq).includes(i));
 chooseTraits();markTrait(93202);chooseTraits();
 toggleGuard();
 assert.equal($('traitGuard').textContent,'关闭限制保护');
 drag(93202,target);
 assert.equal(s.grid[target],0);
 drag(93202,special);
 assert.equal(s.grid[special],93202);
 const beforeBlocked=historyStack.length;
 dragBack(null,special);
 assert.equal(s.grid[special],93202);
 assert.equal(historyStack.length,beforeBlocked);
 assert($('toast').textContent.includes('关闭限制保护'));
 clickCell(special);clickCell(target);
 assert.equal(s.grid[special],93202);
 drag(193202,target);
 assert.equal(s.grid[target],193202);
 assert($('board').innerHTML.includes('class="boardLevel">Lv.5'));
 assert(!$('board').innerHTML.includes('copybadge'));
 assert.equal(copyLabel(193202),cards[93202].name);
 assert.equal($('board').innerHTML.match(/boardMust/g).length,1);
 clickCell(special);
 assert.equal(s.grid[special],193202);
 assert.equal(s.grid[target],93202);
 assert.equal($('board').innerHTML.match(/boardMust/g).length,1);
 pick(93302);
 dragBack(93302,special);
 assert.equal(s.grid[special],193202);
 toggleGuard();dragBack(93302,special);
 assert.equal(s.grid[special],93302);
 assert($('toast').textContent.includes('掌控节奏'));
 assert(!meetsTraits(s,s.grid));
 assert(!$('board').innerHTML.includes('boardMust'));
 undo();assert.equal(s.grid[special],193202);
 assert(!guardEnabled);
 s.pins=[];s.must=[];s.grid.fill(0);s.pick={};
 const offers=[{id:93202,paid:false},{id:93202,paid:true},{id:93302,paid:true}];
 Object.assign(s,planInventory(offers,false,360));
 assert.equal(copies(93202).length,2);assert.equal(copies(93302).length,1);
 assert.equal(Object.keys(s.shop.offers).length,2);
 assert(Object.keys(s.pick).every(uid=>cardCost(s,uid)===0));
 const again=planInventory(offers,true,360);
 assert.equal(Object.keys(again.pick).length,6);
 assert.equal(Object.keys(again.shop.offers).length,4);
 Object.assign(s,planInventory(offers,true,360,true));
 assert.equal(copies(93202).length,2);
 const paid=copies(93202).find(id=>cardCost(s,id));
 assert.equal(cardCost(s,paid),360);assert.equal(cardCost(s,93202),0);
 s.grid[special]=paid;s.pins=[special];
 changePool('free');assert.equal(s.grid[special],paid);assert.equal(layoutCost(s,s.grid),0);
 changePool('shop');assert.equal(layoutCost(s,s.grid),360);
 changePool('stock');assert.equal(poolMode(),'shop');
 const oldPT=s.shop.pt;s.shop.pt=330;setSelling(true);
 assert($('purchases').innerHTML.includes('建议出售'));assert.equal($('remainingPT').textContent,'剩余 0 PT');
 {
  const previous=JSON.stringify(s),depth=historyStack.length;
  reviewTrade();
  assert($('content').innerHTML.includes('出售 1 张'));
  $('applyTrade').onclick();
  assert.equal(s.shop.pt,0);
  assert.equal(s.grid[special],paid);
  assert.deepEqual(s.pins,[special]);
  assert.equal(s.pick[paid],1);
  assert.equal(s.pick[93202],undefined);
  assert.equal(s.shop.offers[paid],undefined);
  assert(s.shop.offers[93302]);
  assert.equal(layoutCost(s,s.grid),0);
  assert($('reviewTrade').disabled);
  assert.equal(historyStack.length,depth+1);
  undo();assert.deepEqual(s,JSON.parse(previous));
  reviewTrade();$('clearRemainingOffers').checked=true;
  $('applyTrade').onclick();
  assert.deepEqual(s.shop.offers,{});
  assert.deepEqual(stockOrder(),[paid]);
  undo();assert.deepEqual(s,JSON.parse(previous));
  $('clearRemainingOffers').checked=false;
  reviewTrade();s.shop.pt=329;$('applyTrade').onclick();
  assert(s.shop.offers[paid]);assert.equal(s.pick[93202],1);
  draw();assert($('reviewTrade').disabled);
  s.shop.pt=330;draw();
  console.log('Trade settlement, remaining offers, stale plan, budget and undo passed')
 }
 s.pins=[];changePool('stock');assert.equal(s.grid[special],0);assert(s.pick[paid]);assert(!s.shop.sell);
 setSelling(true);assert(!s.shop.sell);
 changePool('shop');s.shop.pt=oldPT;s.grid[special]=paid;
 assert.deepEqual(planInventory([],false,null).pick,s.pick);
 s.pins=[];draw();assert.equal($('spentPT').textContent,'预估花费 360 PT');
 assert.equal($('spentBar').style.width,'100%');
 assert.equal($('purchaseCount').textContent,'购买清单 · 1 张');
 assert($('purchases').innerHTML.includes('掌控节奏'));
 $('purchaseDetails').open=true;draw();assert($('purchaseDetails').open);
 changePool('free');assert($('shopBill').hidden);
 changePool('shop');assert(!$('shopBill').hidden);
 const tooMuch=s.grid.slice();tooMuch[target]=93302;manualLayout(tooMuch);
 assert.equal(s.grid[target],0);
 s.shop=undefined;s.pick={};s.grid.fill(0);s.must=[];
 browseCards();assert.equal(charge,false);
 $('search').value='掌控节奏';drawPicker();
 assert.equal($('pickerList').innerHTML.match(/data-card=/g).length,1);
 assert(!$('pickerList').innerHTML.includes('info('));
 assert($('pickerList').innerHTML.includes('draggable="true"'));
 assert.equal($('quality').innerHTML.match(/data-quality=/g).length,5);
 addToStock(93202);assert.equal(s.pick[93202],1);
 pickerLevels[93202]=6;addToStock(93202);assert.equal(s.pick[193202],6);
 discard(193202);setCharge(true);pickerLevels[93202]=7;
 const noop=()=>{},dt={setData:noop};
 $('pickerList').ondragstart({target:{closest:()=>({dataset:{add:'93202'}})},dataTransfer:dt});
 $('pickerStock').ondragover({dataTransfer:dt,preventDefault:noop});
 $('pickerStock').ondrop({preventDefault:noop});
 assert.equal(dragCard,0);assert.equal(Object.keys(s.shop.offers).length,1);
 assert($('stockList').innerHTML.includes('等级 7'));
 assert.equal(copies(93202).length,2);assert(list().includes('免费'));assert.equal($('pickerCount').textContent,'1 张');
 editPrice(3,{value:'275'});
 assert($('pickerList').innerHTML.includes('275 PT'));
 changePool('shop');changeBudget({value:'500'});
 const fee=+Object.keys(s.shop.offers)[0];assert.equal(s.pick[fee],7);s.grid[special]=fee;draw();
 assert.equal(cardCost(s,fee),275);assert.equal($('remainingPT').textContent,'剩余 225 PT');assert.equal($('topPT').textContent,'275 / 500 PT');
 changeBudget({value:'300'});assert.equal($('remainingPT').textContent,'剩余 25 PT');
 changeBudget({value:'250'});assert.equal(s.grid[special],fee);assert.equal($('remainingPT').textContent,'超出 25 PT');
 discard(fee);assert.equal(copies(93202).length,1);
 setCharge(false);assert.equal(s.pick[93202],1);
 chooseTraits();markTrait(93202);assert($('requiredNames').innerHTML.includes('掌控节奏'));
 chooseTraits();addToStock(93302);addToStock(92301);addToStock(93202);
 const visibleOrder=id=>Array.from($(id).innerHTML.matchAll(/data-copy="([0-9]+)"/g),m=>+m[1]);
 const expectedOrder=[93202,93302,92301,193202];
 for(const id of ['stockList','catalog'])assert.deepEqual(visibleOrder(id),expectedOrder);
 discard(93202);addToStock(93202);
 assert.deepEqual(visibleOrder('stockList'),[93302,92301,193202,93202]);
 setCharge(true);
 $('pickerList').ondragstart({target:{closest:()=>({dataset:{add:'92101'}})},dataTransfer:dt});
 $('pickerStock').ondrop({preventDefault:noop});
 drawStock();assert.deepEqual(visibleOrder('stockList'),[92101]);
 assert.equal($('stockHeading').textContent,'当前商店');
 assert.equal($('pickerHeading').textContent,'添加商品卡');
 assert.equal($('addStockLabel').textContent,'添加库存卡');
 const tiles=Array.from({length:5},(_,i)=>({
  getBoundingClientRect:()=>({left:i%3*100,right:i%3*100+90,top:Math.floor(i/3)*100,bottom:Math.floor(i/3)*100+90}),
  setAttribute(k,v){this.gap=v},removeAttribute(){delete this.gap}
 }));
 $('stockList').querySelectorAll=()=>tiles;
 assert.equal(stockGap(0,10).index,0);
 assert.equal(stockGap(95,10).index,1);
 assert.equal(stockGap(290,10).index,3);
 assert.equal(stockGap(10,120).index,3);
 assert.equal(stockGap(210,120).index,5);
 setCharge(false);
 $('pickerList').ondragstart({target:{closest:()=>({dataset:{add:'92301'}})},dataTransfer:dt});
 const dropEvent={preventDefault:noop,clientX:95,clientY:20,dataTransfer:dt};
 $('pickerStock').ondragover(dropEvent);assert.equal(tiles[1].gap,'before');
 $('pickerStock').ondrop(dropEvent);assert.equal(tiles[1].gap,undefined);
 assert.deepEqual(visibleOrder('stockList'),[93302,192301,92301,193202,93202]);
 assert.equal($('stockHeading').textContent,'当前库存');
 assert.equal($('pickerHeading').textContent,'添加库存卡');
 assert.deepEqual(visibleOrder('catalog'),[93302,192301,92301,193202,93202]);
 assert.deepEqual(visibleOrder('goods'),[92101]);
 for(const mode of [0,1,2,3]){
  const legacy=JSON.parse(JSON.stringify(s));
  legacy.shop={mode,offers:{193302:2,193301:1},levels:{193302:7},pt:2400,free:{1:true}};
  check(legacy);
  assert.equal(legacy.shop.budgeted,mode===1||mode===2);
  assert.equal(legacy.pick[193302],7);assert.equal(legacy.pick[193301],1);
  assert.equal(cardCost(legacy,193302),legacy.shop.budgeted?offerPrice(193302):0)
 }
 // A role pushes one card back, loses two neighbors and gains one.
 s.open=cells.map(()=>true);s.pos=[0];s.grid=cells.map(()=>0);
 s.pins=[];s.rolePins={};s.must=[];s.shop.budgeted=false;s.pick={};
 for(const [j,i] of [3,12,13,15].entries()){
  const id=91101+j*100000;s.grid[i]=id;s.pick[id]=1+j
 }
 action='move';pending=0;selected=-1;draw();
 document.elementFromPoint=()=>null;
 function beginMove(from,role){
  const node=document.createElement();node.dataset={i:String(from)};
  node.classList.contains=k=>role&&k==='role';
  startGesture({target:{closest:()=>node},pointerId:3,button:0,isPrimary:true,clientX:0,clientY:0})
 }
 const pointer=i=>({pointerId:3,clientX:i%6*100+3,clientY:Math.floor(i/6)*100+3,preventDefault(){}});
 const beforeMove=JSON.stringify(s),depth=historyStack.length,initialStars=stats.total;
 beginMove(0,true);dragMove(pointer(3));
 assert.equal(gesture.totalDelta.textContent,'-2');
 assert.equal(gesture.overlay.innerHTML.match(/cellDelta/g).length,3);
 assert(gesture.overlay.innerHTML.includes('★ +2')&&gesture.overlay.innerHTML.includes('★ -2'));
 assert.equal(JSON.stringify(s),beforeMove);assert.equal(historyStack.length,depth);
 cancelGesture();assert.equal(gesture,null);assert.equal(JSON.stringify(s),beforeMove);
 beginMove(12,false);dragMove(pointer(15));
 assert.equal(gesture.totalDelta.textContent,'0');
 assert.equal(gesture.delta.textContent,'★ -2');assert(gesture.overlay.innerHTML.includes('★ +2'));
 dragMove(pointer(1));assert.equal(gesture.overlay.innerHTML,'');assert.equal(gesture.delta.textContent,'');
 cancelGesture();
 beginMove(0,true);dragMove(pointer(3));finishGesture(pointer(3));
 assert.equal(stats.total,initialStars-2);assert.equal(s.pos[0],3);assert.equal(s.grid[0],91101);
 console.log('Live star previews: role displacement, same-name swaps, invalid targets, cancellation and drops passed');
 console.log('Unified budget switch, preserved levels and legacy migration passed');
 console.log('Click appends and drag inserts between copies across rows');
 console.log('Inventory, picker, prices, budget and inline requirements passed');
 console.log('Shop settings, duplicate inventory, pins and overspend checks passed');
 console.log('Guard, duplicate coverage, badge placement, undo and warnings passed');
 startNewRound();openRelay();
 $('relayChoice').value='93202';addRelay();addRelay();
 assert.equal(Object.keys(s.relay).length,1);
 changeLevel({dataset:{source:'relay',levelId:'93202'},value:'6'});
 assert.equal(s.relay[93202],6);assert.equal(Object.keys(s.pick).length,0);
 const batch=[{id:93202,paid:true},{id:93202,paid:false},{id:93202,paid:false}];
 setRelayEnabled(false);assert.equal(s.relay[93202],6);
 assert.deepEqual(Object.values(planInventory(batch,true,500).pick),[1,1,1]);
 startNewRound();assert.equal(s.relayEnabled,false);assert.equal(s.relay[93202],6);
 assert.equal(check(JSON.parse(localStorage.getItem(key))).relayEnabled,false);
 setRelayEnabled(true);
 toggleRelayCard(93202,false);startNewRound();
 assert.equal(s.relay[93202],6);assert.equal(copies(93202).length,0);assert.deepEqual(s.relayExcluded,[93202]);
 toggleRelayCard(93202,true);
 assert.equal(s.pick[pick(93202,undefined,true)],1);
 startNewRound();assert.equal(s.relay[93202],6);
 assert.equal(s.pick[93202],6);assert.equal(s.shop.offers[93202],undefined);
 const savedRound=check(JSON.parse(localStorage.getItem(key)));
 assert.deepEqual(savedRound.relay,{93202:6});assert.deepEqual(savedRound.relayOpening,[93202]);
 const onlyShop=planInventory([batch[0]],true,500);
 assert.deepEqual(Object.values(onlyShop.pick),[6,1]);assert.deepEqual(s.relayOpening,[93202]);
 const preview=planInventory(batch,true,500);
 assert.deepEqual(Object.values(preview.pick),[6,1,1]);assert.deepEqual(s.relayOpening,[93202]);
 assert.equal(preview.shop.offers[193202],true);
 assert.deepEqual(planInventory(batch,true,500,true).pick,preview.pick);
 Object.assign(s,preview);
 assert.deepEqual(planInventory(batch,true,500,true).pick,s.pick);
 assert.deepEqual(Object.values(planInventory(batch,true,500).pick),[6,1,1,1,1]);
 const one=[{id:93202,paid:false}];
 assert.deepEqual(planInventory(one,true,500).pick,s.pick);
 assert.equal(Object.keys(planInventory(one,true,500,false,undefined,[]).pick).length,4);
 assert.equal(Object.keys(planInventory(one,true,500,true).pick).length,3);
 assert(!$("relayClearHint").hidden);
 setStars(93202,7);
 clearSide(false);assert.deepEqual(s.pick,{93202:7,193202:1});
 assert.deepEqual(s.relayOpening,[93202]);assert.equal(s.shop.offers[193202],true);
 undo();assert.equal(copies(93202).length,3);
 changePool('free');clearSide(false);assert.deepEqual(s.pick,{93202:7});
 assert.deepEqual(s.relayOpening,[93202]);assert.deepEqual(s.shop.offers,{});
 toggleMember('星瞳');s.open=cells.map(()=>true);s.pos=[0];s.steps=unlockRoute(s.board,s.open).steps;
 s.grid[2]=93202;s.pins=[2];pick(93302);clearSide(false);
 assert.equal(s.grid[2],93202);assert.deepEqual(s.pins,[2]);
 const solve=Function(document.getElementById('worker').textContent+';return solve')();
 let result;solve({...s,objective:'stars'},d=>{result=d});
 assert(result.done&&result.g.includes(93202));s.pins=[];s.grid[2]=0;
 assert.equal(s.pick[pick(93202)],1);
 discard(93202);assert($("relayClearHint").hidden);assert.deepEqual(s.relayOpening,[]);assert.equal(copies(93202).length,1);
 startNewRound();assert.equal(s.pick[93202],6);assert.equal(s.pick[pick(93202)],1);
 undo();assert.equal(copies(93202).length,1);
 assert.equal(s.pick[pick(93202,4)],4);
 removeRelay(93202);assert(!s.relay[93202]);assert.equal(s.pick[93202],6);
 startNewRound();assert.equal(copies(93202).length,0);
 console.log('Opening relay cards, shop duplicates, preview, fill, clear and next round passed');
 {
 // Both display modes share the same inventory, even across shop changes.
 changeBoard(14002);toggleMember('星瞳');changePool('shop');s.shop.pt=720;
 pick(93202,2);pick(93202,5);pick(93202,7,true);
 const seat=cells.find(i=>s.open[i]&&!s.pos.flatMap(sq).includes(i));
 s.grid[seat]=93202;s.pins=[seat];s.must=[93202];render();
 const original=JSON.stringify(s),depth=historyStack.length;
 setClassicLibrary(true);assert.equal(JSON.stringify(s),original);
 assert.equal(historyStack.length,depth);assert.equal(localStorage.getItem(classicKey),'1');
 assert($('catalog').innerHTML.includes('classicRow')&&$('catalog').innerHTML.includes('等级 5'));
 assert($('goods').innerHTML.includes('等级 7')&&$('goods').innerHTML.includes('360 PT'));
 $('picker').open=true;browseCards(false);
 assert($('pickerList').innerHTML.includes('已固定'));
 assert($('pickerList').innerHTML.includes('data-copy="193202"'));
 assert(!$('pickerList').innerHTML.includes('data-copy="293202"'));
 pickerLevels[93202]=4;addToStock(93202);assert.equal(s.pick[393202],4);
 setStars(393202,8);assert.equal(s.pick[393202],8);assert.equal(s.pick[193202],5);
 discard(93202);assert.equal(s.pick[93202],2);discard(393202);
 setCharge(true);assert($('pickerList').innerHTML.includes('data-copy="293202"'));
 assert(!$('pickerList').innerHTML.includes('data-copy="193202"'));
 addToStock(93202);assert(s.shop.offers[393202]);discard(393202);
 $('picker').open=false;chooseTraits();assert($('catalog').innerHTML.includes('必 · 等级'));
 chooseTraits();setClassicLibrary(false);assert($('catalog').innerHTML.includes('squareCard'));
 assert.equal(s.grid[seat],93202);assert.deepEqual(s.pins,[seat]);assert.deepEqual(s.must,[93202]);
 assert.equal(s.shop.pt,720);assert.equal(s.pick[293202],7);
 setClassicLibrary(true);startNewRound();assert(classicLibrary);
 setClassicLibrary(false);assert.equal(localStorage.getItem(classicKey),'0');
 }
 console.log('Classic library: view switching, levels, pinned copies, shop, traits and new round passed');
 console.log('Built HTML: reserve copies, levels, trait selection, swap and return passed')
 `)(document,{addEventListener:noop},{getItem:k=>nodes['saved:'+k]??null,setItem:(k,v)=>{nodes['saved:'+k]=v},removeItem:k=>{delete nodes['saved:'+k]}},assert,noop)
}catch(e){console.error(e.stack.slice(0,700));process.exitCode=1}
