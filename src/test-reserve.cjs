const fs=require('node:fs'),assert=require('node:assert/strict');
const html=fs.readFileSync(__dirname+'/../docs/index.html','utf8');
const code=[...html.matchAll(/<script([^>]*)>([\s\S]*?)<\/script>/g)].filter(m=>!m[1].includes('text/plain')).map(m=>m[2]).join('\n');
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
 Function('document','window','localStorage','assert','setTimeout',code+`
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
  finishGesture({pointerId:1,clientX:to%6*100+50,clientY:Math.floor(to/6)*100+50,preventDefault(){}})
 }
 drag(193202,target);
 assert.equal(s.grid[target],193202);
 assert(!list().includes('data-grip="193202"'));
 drag(93302,target);
 assert.equal(s.grid[target],93302);
 assert(list().includes('data-grip="193202"'));
 assert.equal(s.pick[193202],5);
 chooseTraits();assert(list().includes(xy(target)));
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
  dragMove(e);finishGesture(e)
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
 console.log('Guard, duplicate coverage, badge placement, undo and warnings passed');
 console.log('Built HTML: reserve copies, levels, trait selection, swap and return passed')
 `)(document,{addEventListener:noop},{getItem:()=>null,setItem:noop},assert,noop)
}catch(e){console.error(e.stack.slice(0,700));process.exitCode=1}
