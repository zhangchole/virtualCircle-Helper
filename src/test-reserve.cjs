const fs=require('node:fs'),assert=require('node:assert/strict');
const html=fs.readFileSync(__dirname+'/../docs/index.html','utf8');
const code=[...html.matchAll(/<script([^>]*)>([\s\S]*?)<\/script>/g)].filter(m=>!m[1].includes('text/plain')).map(m=>m[2]).join('\n');
assert(!html.split('<dialog id="picker"')[1].split('</dialog>')[0].includes('mustChoose'));
assert(html.split('<section class="right pane">')[1].split('</section>')[0].includes('mustChoose'));
const nodes={};
const noop=()=>{};
const element=()=>({append:noop,remove:noop,cloneNode:element,setPointerCapture:noop,getBoundingClientRect:()=>({left:0,top:0,width:600,height:600,right:600,bottom:600}),value:'',checked:false,style:{},classList:{contains:()=>false,toggle:noop,add:noop,remove:noop},setAttribute:noop,addEventListener:noop,querySelector:element,querySelectorAll:()=>[],showModal:noop,close:noop});
const document={body:element(),elementFromPoint:()=>null,createElement:element,addEventListener:noop,getElementById:id=>nodes[id]??=element()};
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
  clickCell(next);assert(s.open[next]);
  browseCards();assert($('pickerList').innerHTML.includes('data-add='));
  addToStock(93202);assert.equal(copies(93202).length,2);
  assert.equal(stockOrder().at(-1),193202);
  return 'ready'
 `);
 const reload=raw=>boot(document,{addEventListener:noop},{getItem:k=>k==='virtualring.box.v1'?raw:null,setItem:noop},noop,assert);
 const snapshot=reload(null);
 assert.equal(reload(snapshot),'ready');
 console.log('Saved inventory reload, board unlock and picker passed');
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
   run();
   const old=JSON.stringify(s);
   worker.onmessage({data:{g:s.grid.slice(),pos:[0,14,28],open:cells.map(()=>true),done,n:1,elapsed:.01}});
   assert.deepEqual(s.pos,[14,0,28]);
   assert.equal(JSON.stringify(s),old);assert.equal(worker,null);
   assert($('toast').textContent.includes('扇宝'));
  }
  resetBoard();assert.deepEqual(s.rolePins,{});
  console.log('Pinned A1 role survives starter reorder and rejected intermediate/final updates with and without expansion')
 `)(document,{addEventListener:noop},{getItem:()=>null,setItem:noop},assert,noop,class{postMessage(){}terminate(){}});
 Function('document','window','localStorage','assert','setTimeout',code+`
 assert($('content').innerHTML.includes('测试中'));
 assert($('content').innerHTML.includes('id="startBudget"'));
 chooseObjective('stars');toggleBudget(true);
 assert.equal($('budgetToggle').checked,true);
 assert.equal($('objective').value,'stars');
 toggleBudget(false);chooseObjective('fit');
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
 assert(!list().includes('data-grip="193202"'));
 drag(93302,target);
 assert.equal(s.grid[target],93302);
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
 Object.assign(s,planInventory(offers,true,360));
 assert.equal(copies(93202).length,2);
 const paid=copies(93202).find(id=>cardCost(s,id));
 assert.equal(cardCost(s,paid),360);assert.equal(cardCost(s,93202),0);
 s.grid[special]=paid;s.pins=[special];
 toggleBudget(false);assert.equal(s.grid[special],paid);assert.equal(layoutCost(s,s.grid),0);
 toggleBudget(true);assert.equal(layoutCost(s,s.grid),360);
 assert.deepEqual(planInventory([],false,null).pick,s.pick);
 s.pins=[];draw();assert.equal($('spentPT').textContent,'预估花费 360 PT');
 assert.equal($('spentBar').style.width,'100%');
 assert.equal($('purchaseCount').textContent,'购买清单 · 1 张');
 assert($('purchases').innerHTML.includes('掌控节奏'));
 $('purchaseDetails').open=true;draw();assert($('purchaseDetails').open);
 toggleBudget(false);assert($('shopBill').hidden);
 toggleBudget(true);assert(!$('shopBill').hidden);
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
 assert.equal(copies(93202).length,2);assert(list().includes('免费'));
 editPrice(3,{value:'275'});
 assert($('pickerList').innerHTML.includes('275 PT'));
 toggleBudget(true);changeBudget({value:'500'});
 const fee=+Object.keys(s.shop.offers)[0];assert.equal(s.pick[fee],7);s.grid[special]=fee;draw();
 assert.equal(cardCost(s,fee),275);assert.equal($('remainingPT').textContent,'剩余 225 PT');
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
 drawStock();assert.deepEqual(visibleOrder('stockList'),[93302,92301,193202,93202,92101]);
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
 assert.deepEqual(visibleOrder('stockList'),[93302,192301,92301,193202,93202,92101]);
 assert.deepEqual(visibleOrder('catalog'),[93302,192301,92301,193202,93202,92101]);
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
 console.log('Built HTML: reserve copies, levels, trait selection, swap and return passed')
 `)(document,{addEventListener:noop},{getItem:()=>null,setItem:noop},assert,noop)
}catch(e){console.error(e.stack.slice(0,700));process.exitCode=1}
