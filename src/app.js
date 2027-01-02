const $=id=>document.getElementById(id), tags=['全部','格挡','闪避','会心','破招'],ranks=['','绿','蓝','紫','金'];
const colors=rarityRGB.map(rgb=>rgb?['rgb('+rgb.join(',')+')','#fff','#303139']:[]);
const color=c=>'--tone:'+colors[c.rank][0]+';--wash:'+colors[c.rank][1]+';--txt:'+colors[c.rank][2];
// Horizontal centers and square viewports use the original screenshot coordinates.
const portraitCenters=new Map([
 ['宣小纸',99],['东爱璃',312],['星瞳',526],['七海',739],
 ['恬豆',952],['永雏塔菲',1166],['雪糕',1379],['早稻叽',1592]
]);
const portraitSheets=[
 {centers:portraitCenters,css:'',width:1694,height:290,size:186,top:35},
 {centers:new Map([['雫るる',873],['扇宝',1220],['白神遥',2260]]),css:'extra',width:2425,height:485,size:306,top:72},
 {centers:new Map([['折原露露',101]]),css:'lulu',width:212,height:305,size:190,top:42}
];
function roleArt(name,role){
 const key=aliases[name]??name;
 const sheet=portraitSheets.find(item=>item.centers.has(key));
 if(!sheet)return '<svg class="art" viewBox="0 0 100 100">'+art[role]+'</svg>';
 const {centers,css,width,height,size,top}=sheet;
 const x=100*(centers.get(key)-size/2)/(width-size);
 const y=100*top/(height-size);
 return '<span class="portrait" data-sheet="'+css+'" aria-hidden="true" style="background-position:'+x+'% '+y+'%;background-size:'+100*width/size+'% auto"></span>';
}
const art=[
'<path d="M11 18 34 28 50 24 66 28 89 18 80 54 88 65 64 72 50 94 36 72 12 65 20 54Z" fill="#fff"/><path fill="#dacaff" d="M11 18 35 40 20 54ZM89 18 65 40 80 54ZM20 54 50 67 80 54 64 72 50 94 36 72Z"/><path fill="#48288b" d="M16 25 33 39 22 47ZM84 25 67 39 78 47ZM24 52 42 57 45 64 32 60ZM76 52 58 57 55 64 68 60ZM44 75H56L50 82Z"/><path fill="#9770fb" d="M50 24 58 42 50 57 42 42Z"/>',
'<path fill="white" d="M3 33 33 44 45 59 49 26 59 15 79 23 61 26 58 53 96 28 78 65 52 73 16 86 33 66Z"/><path fill="#99eaff" d="M3 33 45 59 33 66ZM58 53 96 28 52 73 38 62ZM52 73 16 86 37 68Z"/><path fill="#14568e" d="M59 15 79 23 63 22ZM52 73 60 54 78 65Z"/><path fill="#d7f9ff" d="M58 54 42 35 20 11 33 44 45 59Z"/>',
'<path fill="#fff" d="M10 18 36 35 50 30 64 35 90 18 86 56 70 79 50 90 30 79 14 56Z"/><path fill="#ffb8d3" d="M10 18 36 35 22 49ZM90 18 64 35 78 49ZM14 56 49 75 86 56 70 79 50 90 30 79Z"/><path fill="#9b2763" d="M16 44 44 53 50 64 56 53 84 44 69 66 54 65 50 75 46 65 31 66Z"/><path fill="#ffe99d" d="M50 27 57 42 50 51 43 42ZM26 51 41 56 39 61 33 60ZM74 51 59 56 61 61 67 60Z"/>'];
const icons=['','M16 2 29 7 27 19 22 26 16 30 10 26 5 19 3 7ZM16 7 8 10 10 18 16 25Z','M1 12 24 3 17 14 31 12 9 30 14 18 3 21 9 14ZM4 25 10 22 6 28Z','M16 1 21 11 31 16 21 21 16 31 11 21 1 16 11 11ZM16 10 10 16 16 22 22 16ZM3 3 9 5 5 9ZM29 29 23 27 27 23Z','M29 2 27 11 15 22 19 26 16 29 10 23 4 30 1 27 8 20 3 15 6 12 10 16ZM2 3 10 5 15 10 11 14ZM20 20 24 16 30 22 27 25Z'];
function icon(t){return '<svg class="symbol" viewBox="0 0 32 32"><path fill="currentColor" fill-rule="evenodd" d="'+icons[t]+'"/></svg>'}
function cardIcon(uid){
 const tag=cards[baseId(uid)].tag;
 return '<span aria-hidden="true" class="symbol card-art card-art-'+baseId(uid)+'"></span><span class="card-tag" style="color:rgb('+tagRGB[tag].join(',')+')" aria-hidden="true">'+icon(tag)+'</span>'
}
const lockSvg='<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3M12 14v3"/></svg>';
const esc=t=>String(t).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const xy=i=>'ABCDEF'[i%6]+(1+Math.floor(i/6));
const rules={'三角进攻':'芯盒逻辑每满 240，闪避、会心卡 +1★，逻辑最多为每张卡加 5★。上阵 3 人时，同时相邻至少 2 名角色的卡再 +10★，援助增伤 +20%。','区域骑士':'全队感知每满 300，格挡、破招卡 +1★。每张最多 +5★。恰好 2 人时，特性格上的卡再 +4★。角色占用特性格时驻场增伤 +20%。','村好剑':'相邻角色最高意志每满 200，该卡 +1★。至少 2 人时，2 号位首次登场后全队驻场增伤 +15%。总星数达到 50 时，1 号位克制对手后，对应属性在对抗结束后 +25%。','聚光灯':'只上阵 1 人。角色意志每满 200，相邻卡 +1★。基础每星 +1 攻击、+15 抗压。独领风华每星额外 +1 攻击（最多 +300）、+15 抗压（最多 +6000）。万众加护每星 +0.1% 驻场增伤（最多 +30%）。','合锋破阵':'队伍感知每满 300，会心、破招卡各 +1★，感知最多加 5★。上阵 3 人时，邻接角落角色的卡额外 +5★。总星数达到 100 后，每星额外加 3 抗压和 0.1% 驻场增伤。'};
rules['聚光灯++']=rules['聚光灯'];
function startBoard(state,id,budget=0){
 // The current mode's manual override stays in teamSense for the solver.
 if(state.board!=null&&(state.board>=14000)!==(Number(id)>=14000)){
  [state.teamSense,state.otherSense]=[state.otherSense??null,state.teamSense??null]
 }
 state.expand=budget;state.planned=[];state.board=Number(id);state.open=boards[id].open.slice();state.steps=[];
 state.pins=[];state.rolePins={};state.requiredCells=[];state.fixed=false;state.grid.fill(0);
 const names=state.roles.map(r=>r[0]);
 state.bench=[...names.slice(boards[id].max),...(state.bench||[])];
 syncTeam(state,names.slice(0,boards[id].max));
 state.pos=roleSets(state,false)[0]||[];
 return state
}
let s=startBoard({shop:{unset:true,only:true,budgeted:false,offers:{},pt:null},grid:cells.map(()=>0),deep:'3',objective:'fit',pick:{},roles:[],members:{},n:0},13001),cardFilter=0,action='move',selected=-1,worker=null,historyStack=[],stats,toastTimer,pending=0;
const key='virtualring.box.v1',teamLimit=4;
function check(x){
 const num=(n,max)=>Number.isInteger(n)&&n>=0&&n<=max;
 if(!Object.hasOwn(boards,x.board)||!Number.isInteger(x.board)||!num(x.n,boards[x.board].max)||x.n<0||!['3','loop','15','60','all'].includes(x.deep)||typeof x.fixed!=='boolean'||!Array.isArray(x.roles)||x.roles.length!==x.n||!x.roles.every(r=>Array.isArray(r)&&r.length===4&&typeof r[0]==='string'&&r[0].length<=8&&r.slice(1).every(n=>num(n,9999))))throw Error();
 if(!Array.isArray(x.open)||x.open.length!==36||!x.open.every(b=>typeof b==='boolean')||!Array.isArray(x.grid)||x.grid.length!==36||!Array.isArray(x.pos)||x.pos.length&&(x.pos.length>x.n||!valid({...x,n:x.pos.length}))||!x.pick||Array.isArray(x.pick)||typeof x.pick!=='object'||!Object.keys(x.pick).every(id=>Number.isSafeInteger(+id)&&+id>0&&String(+id)===id&&Object.hasOwn(cards,baseId(id))&&num(x.pick[id],9)&&x.pick[id]>0))throw Error();
 if(x.shop){
  const {mode,offers,pt,prices,levels}=x.shop;
  const budgeted=x.shop.budgeted??(mode===1||mode===2);
  if(prices!==undefined&&(!Array.isArray(prices)||prices.length!==5||!prices.every(v=>num(v,999999))))throw Error();
  if(typeof budgeted!=='boolean'||!(pt===null&&!budgeted||num(pt,Number.MAX_SAFE_INTEGER)))throw Error();
  // Restore previously hidden copies, including their individual levels.
  for(const uid of Object.keys(offers)){
   if(!Number.isSafeInteger(+uid)||+uid<=0||String(+uid)!==uid||!cards[baseId(uid)])throw Error();
   x.pick[uid]??=levels?.[uid]||1;
   if(!num(x.pick[uid],9)||!x.pick[uid])throw Error();
   offers[uid]=true
  }
  x.shop={unset:!budgeted&&x.shop.unset===true,budgeted,offers,pt,prices,only:!budgeted&&x.shop.only===true,sell:budgeted&&x.shop.sell===true}
 }
 const ids=x.grid.filter(Boolean);
 if(new Set(ids).size!==ids.length||!x.grid.every((v,i)=>v===0||Number.isInteger(v)&&x.pick[v]&&x.open[i]&&!x.pos.flatMap(sq).includes(i)))throw Error();
 x.relay??={};
 x.relayEnabled??=true;
 if(typeof x.relayEnabled!=='boolean')throw Error();
 delete x.encountered;
 x.relayExcluded??=[];
 if(!Array.isArray(x.relayExcluded)||!x.relayExcluded.every(id=>Number.isInteger(id)&&Object.hasOwn(x.relay,id)))throw Error();
 x.relayExcluded=[...new Set(x.relayExcluded)];
 x.relayOpening??=x.relayPending||[];
 delete x.relayPending;
 if(!Array.isArray(x.relayOpening)||!x.relayOpening.every(id=>Number.isInteger(id)&&Object.hasOwn(cards,id)))throw Error();
 if(typeof x.relay!=='object'||Array.isArray(x.relay)||!Object.entries(x.relay).every(([id,level])=>Object.hasOwn(cards,id)&&num(level,9)&&level>0))throw Error();
 x.relayOpening=[...new Set(x.relayOpening)].filter(id=>x.pick[id]&&!x.shop?.offers[id]);
 return x
}
try{let saved=JSON.parse(localStorage.getItem(key));if(saved){
 if(saved.objective!=='stars')saved.objective='fit';
 delete saved.label;delete saved.limit;delete saved.resetBudget;
 if(saved.board===13003)saved.board=13009;
 if(!Number.isSafeInteger(saved.teamSense)||saved.teamSense<0)saved.teamSense=null;
 saved.pins=cells.filter(i=>saved.grid[i]&&Array.isArray(saved.pins)&&saved.pins.includes(i));
 if(!Number.isSafeInteger(saved.otherSense)||saved.otherSense<0)saved.otherSense=null;
 const legacy=!saved.members;
 saved.rolePins??={};
 saved.requiredCells=cells.filter(i=>!boards[saved.board].open[i]&&Array.isArray(saved.requiredCells)&&saved.requiredCells.includes(i));
 saved.bench=[...new Set(Array.isArray(saved.bench)?saved.bench:[])].filter(name=>Object.hasOwn(roster,name)&&saved.members?.[name]&&!saved.roles.some(r=>r[0]===name)).slice(0,teamLimit-saved.n);
 saved.must=[...new Set(Array.isArray(saved.must)?saved.must:[])].filter(id=>Number.isInteger(id)&&cards[id]?.battle&&Object.keys(saved.pick).map(baseId).includes(id));
 if(saved.fixed){
  saved.pos.forEach((p,k)=>saved.rolePins[saved.roles[k][0]]=p);
  saved.fixed=false
 }
 s=check(importTeam(saved));
 if(legacy&&!valid(s))repair();
 const route=unlockRoute(s.board,s.open,s.steps);
 s.steps=route.steps;
 s.expand=Number.isInteger(s.expand)?Math.max(0,Math.min(s.expand,36-route.open.filter(Boolean).length)):0;
 if(!route.legal){
  s.open=route.open;repair();
  setTimeout(()=>toast('已补回初始格并关闭孤立格，持有的卡片已保留'),0)
 }
}}catch{}
function persist(){try{localStorage.setItem(key,JSON.stringify(s))}catch{}}
function toast(t){clearTimeout(toastTimer);$('toast').textContent=t;toastTimer=setTimeout(()=>$('toast').textContent='',3200)}
function stop(){if(worker){worker.terminate();worker=null;historyButton();persist();$('go').textContent='自动排布';$('progress').textContent='已停止，保留当前最好摆法'}}
function before(){pending=0;stop();historyStack.push(JSON.stringify(s));if(historyStack.length>35)historyStack.shift();selected=-1;$('progress').textContent=''}
function undo(){pending=0;if(!historyStack.length)return;stop();const objective=s.objective;s=JSON.parse(historyStack.pop());s.objective=objective;selected=-1;$('progress').textContent='已撤销';render()}
function repair(){
 s.pins=s.pins.filter(i=>s.open[i]&&s.pick[s.grid[i]]);
 if(!valid(s)){
  const full=roleSets(s,false)[0];
  if(full)s.pos=full;
  else if(!Object.keys(s.rolePins).length||!valid({...s,n:s.pos.length}))s.pos=[]
 }
 if(!s.pos.length)s.fixed=false;
 const used=s.pos.flatMap(sq);
 s.grid=s.grid.map((v,i)=>s.pins.includes(i)?v:v&&s.pick[v]&&s.open[i]&&!used.includes(i)?v:0)
}
function changeBoard(id){
 before();startBoard(s,id);action='move';render();toast('已切换到新芯盒的初始格，持有卡片已保留')
}
function spentCells(){
 return s.open.filter((open,i)=>open&&!boards[s.board].open[i]).length
}
const resetPrefs={manual:false,pins:false,required:false};
for(const key of Object.keys(resetPrefs)){
 try{resetPrefs[key]=localStorage.getItem('virtualring.reset.'+key)==='1'}catch{}
}
function setResetPref(key,on){
 resetPrefs[key]=on;
 try{localStorage.setItem('virtualring.reset.'+key,on?'1':'0')}catch{}
}
function resetBoard(){
 const budget=spentCells()+s.expand;
 const requiredCells=resetPrefs.required?s.requiredCells.slice():[];
 const pins=resetPrefs.pins?s.pins.slice():[];
 const rolePins=resetPrefs.pins?{...s.rolePins}:{};
 const grid=s.grid.map((id,i)=>pins.includes(i)?id:0);
 const oldPos=s.pos.slice(),hadPins=pins.length||Object.keys(rolePins).length;
 // Treat every optional cell as removable, then reconnect the retained anchors.
 const steps=unlockRoute(s.board,s.open,s.steps).steps;
 const manual=new Set(resetPrefs.manual?steps.filter(i=>!s.planned?.includes(i)):[]);
 const keep=new Set([...manual,...pins,...Object.values(rolePins).flatMap(sq)]);
 const retained=()=>planningBase({...s,steps,planned:steps.filter(i=>!keep.has(i))});
 let base=retained();
 let pos=roleSets({...s,open:base.open,rolePins,pins,fixed:false},false)[0];
 // If a pinned character cannot be rendered alone, temporarily accommodate
 // the other characters. Their extra cells remain replannable.
 if(!pos&&Object.keys(rolePins).length&&valid(s)){
  oldPos.flatMap(sq).forEach(i=>keep.add(i));
  base=retained();pos=oldPos
 }
 before();startBoard(s,s.board,budget);action='move';
 Object.assign(s,{requiredCells,pins,rolePins,grid,pos:pos||[],open:base.open,steps:base.steps,
  planned:base.steps.filter(i=>!manual.has(i)),expand:budget-base.steps.length});
 render();
 toast('已重置'+(manual.size?' · 保留手动开格 '+manual.size+' 格':'')+(hadPins?' · 已保留固定位置':'')+(requiredCells.length?' · 保留必开 '+requiredCells.length+' 格':'')+' · 可撤销')
}
function syncTeam(state,names){
 for(const [name,m] of Object.entries(state.members)){
  if(!names.includes(name)&&!state.bench?.includes(name))delete m.styleId
 }
 state.roles=names.map(name=>{
  const m=state.members[name]??={};
  return [name,...[0,1,2].map(j=>m.actual?.[j]??0)]
 });
 state.n=names.length
}
function importTeam(state){
 delete state.protocols;
 if(state.members){
  for(const [name,m] of Object.entries(state.members)){
   const previous=state.roles.find(r=>r[0]===name);
   if(previous&&m.star!==undefined)m.actual=previous.slice(1);
   if(!memberStyle(name,m))delete m.styleId;
   delete m.star;delete m.level
  }
  syncTeam(state,state.roles.map(r=>r[0]));
  return state
 }
 state.members={};
 const names=[];
 for(const [k,r] of state.roles.entries()){
  const name=Object.hasOwn(aliases,r[0])?aliases[r[0]]:r[0];
  if(!Object.hasOwn(roster,name)||state.members[name])continue;
  state.members[name]={actual:r.slice(1),base:state.bases?.[k]};
  if(k<state.n)names.push(name)
 }
 if(names.length!==state.n){state.pos=[];state.fixed=false}
 syncTeam(state,names);delete state.bases;
 return state
}
function toggleMember(name){
 const names=s.roles.map(r=>r[0]),index=names.indexOf(name);
 const bench=s.bench??=[];
 if(index<0&&!bench.includes(name)&&names.length+bench.length>=teamLimit)return toast('队伍最多 4 人，请先移除一名队员');
 if(bench.includes(name)){before();s.teamOrder=teamNames().filter(n=>n!==name);s.bench=bench.filter(n=>n!==name);delete s.members[name].styleId;render();return}
 before();
 if(index>=0){s.teamOrder=teamNames().filter(n=>n!==name);delete s.rolePins[name];names.splice(index,1);s.pos.splice(index,1)}
 else if(names.length>=boards[s.board].max){
  s.members[name]??={};bench.push(name);render();toast('已加入替补，可在「上场人员」中换人');return
 }else names.push(name);
 syncTeam(s,names);
 if(index<0){
  const prev=s.pos;
  const spot=cells.find(i=>valid(s,[...prev,i])&&!sq(i).some(j=>s.grid[j]));
  if(spot!==undefined)s.pos=[...prev,spot];
  else s.fixed=false
 }
 if(!s.n)s.fixed=false;
 repair();render();
 if(!valid(s))toast('已选好阵容，请继续开格，每名角色需要 2×2 的空位')
}
function editRole(k,j,e){
 before();const name=teamNames()[k],row=s.roles.find(r=>r[0]===name);
 const m=s.members[name];
 m.actual??=[null,null,null];
 m.actual[j-1]=e.value===''?null:clamp(e.value);
 if(row)row[j]=m.actual[j-1]??0;
 e.value=m.actual[j-1]??'';
 draw()
}
function changeStyle(k,id){
 const name=teamNames()[k],m=s.members[name];
 if((m.styleId??0)===id||id&&!battleStyles[name].some(style=>style.id===id))return;
 before();
 if(id)m.styleId=id;else delete m.styleId;
 render()
}
function stylePicker(name,k,m){
 const options=battleStyles[name].map(style=>{
  const attr=['无','任意'].includes(style.attr)?'属性不限':style.attr;
  return '<option value="'+style.id+'" '+(m.styleId===style.id?'selected':'')+'>'+style.name+' · '+style.slot+' · '+attr+'</option>'
 });
 const current=memberStyle(name,m)?.name||'未选择';
 return '<label class="stylePicker">战斗风格：<span class="styleField"><span class="styleName" aria-hidden="true">'+esc(current)+'</span><select aria-label="'+esc(name)+'战斗风格" onchange="changeStyle('+k+',+this.value)"><option value="0">未选择</option>'+options.join('')+'</select></span></label>'
}
// Keep checkboxes and editors in the original order when someone sits out.
function teamNames(){
 const names=[...s.roles.map(r=>r[0]),...(s.bench||[])];
 const order=Array.isArray(s.teamOrder)?s.teamOrder:[];
 return [...new Set([...order.filter(name=>names.includes(name)),...names])]
}
function setStarter(k,box){
 const names=teamNames(),name=names[k],prev=s.roles.map(r=>r[0]);
 if(box.checked&&s.n>=boards[s.board].max){
  box.checked=false;
  return toast('该芯盒最多上场 '+boards[s.board].max+' 人，请先取消其他队员的勾选')
 }
 before();
 s.teamOrder=names;
 const active=names.filter(n=>n===name?box.checked:prev.includes(n));
 if(!box.checked&&s.rolePins[name]!=null){
  delete s.rolePins[name];toast(name+' 下场，已解除位置固定')
 }
 s.bench=names.filter(n=>!active.includes(n));
 // Rebuild positions by name so toggling an earlier slot never moves a pin.
 const positions=active.map(n=>s.pos[prev.indexOf(n)]);
 s.pos=positions.includes(undefined)?[]:positions;
 syncTeam(s,active);
 repair();render();
 $('lineup').querySelectorAll('input')[k]?.focus({preventScroll:true})
}
function drawTeam(){
 const bench=s.bench||[];
 $('teamCount').textContent='上场 '+s.n+' / 队伍 '+(s.n+bench.length)+' / '+teamLimit;
 $('pool').innerHTML=Object.keys(roster).map(name=>{
  const active=s.roles.some(r=>r[0]===name),off=bench.includes(name);
  return `<button class="${off?'bench':''}" aria-pressed="${active||off}" onclick="toggleMember('${name}')">${name}${off?'·替':''}</button>`
 }).join('');

 const names=teamNames();
 $('lineup').hidden=!names.length;
 $('lineup').innerHTML='<b>上场人员</b>'+names.map((name,k)=>
  `<label><input type="checkbox" ${bench.includes(name)?'':'checked'} onchange="setStarter(${k},this)">${esc(name)}</label>`).join('');
 $('players').innerHTML=names.map((name,k)=>{
  const m=s.members[name];
  return `<section class="member"><div class="line"><b>${name}</b><button class="scanRole" onclick="openScan(${k})">截图识别属性</button><button title="填写未加成的战斗面板" onclick="editBase(${k})"><span>战斗</span>属性 ✎</button></div>
   ${stylePicker(name,k,m)}
   <div class="training">${[3,1,2].map((j,i)=>{const a=['意志','逻辑','感知'][i];return `<label>${a}<input aria-label="${name}${a}" type="number" min="0" max="9999" placeholder="未填" value="${m.actual?.[j-1]??''}" onchange="editRole(${k},${j},this)"></label>`}).join('')}</div>
</section>`
 }).join('')||'<p>点击角色加入队伍，再点移除。默认全部上场，超出芯盒人数上限的队员留在场下。</p>'
 for(const select of $('players').querySelectorAll('.stylePicker select'))select.title='战斗风格 · '+select.selectedOptions[0].textContent
}
function controls(){
 $('presets').innerHTML='<select aria-label="芯盒预设" onchange="changeBoard(this.value)">'+[false,true].map(pvp=>'<optgroup label="'+(pvp?'PVP':'PVE')+'">'+Object.keys(boards).filter(k=>(k>=14000)===pvp).map(k=>'<option value="'+k+'" '+(k==s.board?'selected':'')+'>'+boards[k].name+' · '+(pvp?'PVP':'PVE')+'</option>').join('')+'</optgroup>').join('')+'</select><button aria-label="芯盒加星规则" onclick="modal(\'<h3>'+boards[s.board].name+' · 加星规则</h3>'+rules[boards[s.board].name]+'\')">?</button>';
 $('presets').querySelector('select').title=rules[boards[s.board].name];
 $('presets').querySelector('button').title=rules[boards[s.board].name];
 drawTeam();
 $('objective').value=s.objective;
 $('deep').value=s.deep
}
const clamp=(n,max=9999)=>Math.min(max,Math.max(0,Math.floor(+n||0)));

$('teamSense').oninput=e=>{
 const value=e.target.value===''?null:clamp(e.target.value,Number.MAX_SAFE_INTEGER);
 if((s.teamSense??null)===value)return;
 before();s.teamSense=value;draw()
};
function showSenseLocation(){
 modal(`<section class="senseLocation">
  <h3>游戏里怎么看队伍感知？</h3>
  <p>在芯盒界面，点击顶部「可解锁格子数」右侧的问号。弹窗右上角的<strong>「当前团队感知」</strong>就是要填写的总和。</p>
  <div class="senseImage"><img src="data:image/png;base64,/*SENSE_IMAGE*/" alt="芯盒顶部的问号用红圈标出，弹窗右上角的当前团队感知为 3720"><span aria-hidden="true">当前团队感知 3720</span></div>
  <p>图中示例为 <strong>3720</strong>。直接填入游戏显示的总和即可，包含替补，无需逐个相加。清空输入框可恢复自动合计。</p>
  <button class="primary" onclick="$('dialog').close();$('teamSense').focus()">返回填写</button>
 </section>`)
}
function showTeamSense(){
 const input=$('teamSense'),auto=s.teamSense==null;
 input.value=auto?stats.sense:s.teamSense;
 input.placeholder='全队总和';
 $('senseHint').textContent=auto?'可直接填游戏里的「当前团队感知」。自动合计时未填按 0 计算。':'已手动填写，清空后恢复自动合计。'
}
$('teamSense').onblur=showTeamSense;
function chooseObjective(value){
 if(!['fit','stars'].includes(value)||value===s.objective)return;
 stop();s.objective=value;$('objective').value=value;
 $('progress').textContent='';
 persist()
}
$('objective').onchange=e=>chooseObjective(e.target.value);
$('deep').onchange=e=>{
 stop();s.deep=e.target.value;persist();
 if(s.deep==='15')toast('15 秒的提升可能有限，可多试几次快排，或选 60 秒深入搜索。');
 if(s.deep==='all')toast('强制穷举适合小规模验证。组合多时建议选 3 秒或 60 秒，可随时停止。')
}
function expansionHint(){
 const opened=s.open.filter(Boolean).length,spent=spentCells();
 const input=$('expand');
 input.max=36-opened;
 const total=spent+s.expand;
 $('unlockSetup').title=$('expandNote').textContent=
  '填写游戏里当前剩余的可解锁格数。已额外开 '+spent+' 格，剩余 '+s.expand+' 格，累计 '+total+' 格。'+
  '规划后共 '+(opened+s.expand)+' 格，最多放 '+Math.max(0,opened+s.expand-4*s.n)+' 张卡。';
}
$('expand').oninput=e=>{
 stop();
 const previous=s.expand;
 s.expand=clamp(e.target.value,36-s.open.filter(Boolean).length);
 if((previous>0)!==(s.expand>0))draw(true);
 else{expansionHint();historyButton();persist()}
};
$('expand').onchange=e=>{e.target.value=spentCells()?s.expand:s.expand||''};
const dragUnlockKey='virtualring.dragUnlock';
let dragUnlock=false;
try{dragUnlock=localStorage.getItem(dragUnlockKey)==='1'}catch{}
function setRelayEnabled(enabled){
 before();
 s.relayEnabled=enabled;
 persist();
}
function selectedRelayCards(){
 if(s.relayEnabled===false)return {};
 return Object.fromEntries(Object.entries(s.relay||{}).filter(([id])=>!s.relayExcluded?.includes(+id)))
}
function toggleRelayCard(id,checked){
 if(!s.relay?.[id])return;
 before();
 const excluded=new Set(s.relayExcluded||[]);
 if(checked)excluded.delete(id);else excluded.add(id);
 s.relayExcluded=[...excluded];
 persist();updateRelayCount()
}
function updateRelayCount(){
 $('relayCount').textContent='下一局带入 '+Object.keys(selectedRelayCards()).length+' 张'
}
const relayWarning='<strong>中继空间测试中</strong>　开启后对所有芯盒和对局生效，请根据玩法自行开关。牌库截图识别可能出现意外错误，例如同名卡重复入库或漏算。请在确认导入前核对卡名、等级和张数。';
function openRelay(){
 modal(`<section class="relayEditor">
  <h3>中继空间</h3>
  <p class="advancedWarning">${relayWarning}</p>
  <p>${s.relayEnabled===false?'当前已关闭，仍可编辑预设。':'当前已开启。'}</p>
  <p>勾选下一局要带入的卡，每种按预设等级加入库存一张。取消勾选会保留预设。之后获得的同名卡默认 1 级，商店和待购买的卡也一样。修改预设从下一局生效。</p>
  <input type="search" id="relaySearch" placeholder="搜索卡名" aria-label="搜索中继心得卡" oninput="relayChoices()">
  <div class="relayAdd"><select id="relayChoice" aria-label="选择心得卡"></select><button onclick="addRelay()">加入中继</button></div>
  <div id="relayCount" role="status"></div>
  <div id="relayList"></div>
  <button onclick="advancedOptions()">返回高级选项</button>
 </section>`);
 drawRelay()
}
function relayChoices(){
 const query=$('relaySearch').value.trim();
 const ids=Object.keys(cards).filter(id=>!s.relay?.[id]&&cards[id].name.includes(query));
 $('relayChoice').innerHTML=ids.map(id=>'<option value="'+id+'">'+esc(cards[id].name)+'</option>').join('')||'<option value="">没有可加入的卡</option>';
 $('relayChoice').disabled=!ids.length
}
function drawRelay(){
 relayChoices();updateRelayCount();
 $('relayList').innerHTML=Object.keys(s.relay||{}).map(id=>`
  <div class="relayRow">
   <label><input type="checkbox" ${s.relayExcluded?.includes(+id)?'':'checked'} onchange="toggleRelayCard(${id},this.checked)">${esc(cards[id].name)}</label>
   ${levelSelect(0,+id,false,true)}
   <button onclick="removeRelay(${id})" aria-label="移除${esc(cards[id].name)}">移除</button>
  </div>`).join('')||'<p>还没有预设。先选择一张心得卡加入中继空间。</p>'
}
function addRelay(){
 const id=+$('relayChoice').value;
 if(!cards[id]||s.relay?.[id])return;
 before();s.relay={...s.relay,[id]:1};persist();
 $('relaySearch').value='';drawRelay()
}
function removeRelay(id){
 if(!s.relay?.[id])return;
 before();delete s.relay[id];s.relayExcluded=s.relayExcluded?.filter(v=>v!==id);persist();drawRelay()
}
// Display preference only. Both views use the same physical card IDs and
// inventory actions, and the preference stays outside exported game data.
const classicKey='virtualring.classicLibrary';
let classicLibrary=false;
try{classicLibrary=localStorage.getItem(classicKey)==='1'}catch{}
function setClassicLibrary(enabled){
 classicLibrary=enabled;
 try{localStorage.setItem(classicKey,enabled?'1':'0')}catch{}
 library();
 if($('picker').open)drawPicker()
}
function advancedOptions(){
 modal(`<h3>高级选项</h3>
  <p class="advancedWarning"><strong>⚠ 使用提醒</strong>　同时开启多个高级选项时，某些组合可能出现意外问题。若遇到异常，请尝试逐项关闭后重试。</p>
  <h4>牌库界面</h4>
  <label class="budgetSwitch"><input type="checkbox" ${classicLibrary?'checked':''} onchange="setClassicLibrary(this.checked)">使用经典竖排牌库</label>
  <p class="advancedWarning"><strong>旧版界面测试中</strong>　部分操作可能出现意外问题。遇到异常时可关闭此选项，切回方格牌库。切换会保留当前库存、等级和棋盘。</p>
  <h4>中继空间</h4>
  <label class="budgetSwitch"><input type="checkbox" ${s.relayEnabled===false?'':'checked'} onchange="setRelayEnabled(this.checked)">启用中继空间</label>
  <p class="advancedWarning">${relayWarning}</p>
  <button onclick="openRelay()">管理中继牌库 · ${Object.keys(s.relay||{}).length} 种</button>
  <p>开启后，点击「新一局」会将勾选的卡按设定等级加入库存。关闭后保留中继牌库和等级。</p>
  <h4>重置时保留</h4>
  <label class="budgetSwitch"><input type="checkbox" ${resetPrefs.manual?'checked':''} onchange="setResetPref('manual',this.checked)">保留手动开格</label>
  <p>保留自己点开或拖卡打开的格子，退回其余可回收的开格额度。</p>
  <label class="budgetSwitch"><input type="checkbox" ${resetPrefs.pins?'checked':''} onchange="setResetPref('pins',this.checked)">保留固定位置</label>
  <p>保留已加锁的角色和心得卡，以及放置和连通所需的格子。</p>
  <label class="budgetSwitch"><input type="checkbox" ${resetPrefs.required?'checked':''} onchange="setResetPref('required',this.checked)">保留必开格子</label>
  <p>重置后保留选中的目标格。下次自动排布时仍须开到这些格子，所需格数计入开格额度。</p>
  <h4>商店规划</h4><label class="budgetSwitch"><input type="checkbox" ${s.shop?.sell?'checked':''} ${s.shop?.budgeted?'':'disabled'} onchange="setSelling(this.checked)">允许出售未上场的库存卡</label>
  <p>请先选择「商店规划」，切换到其他模式自动关闭。每张回收 30 PT，不限等级。预算不足时优先建议出售低等级卡。确认交易后，清单中的出售卡会从库存移除。</p>
  <h4>拖动操作</h4>`+'<label class="budgetSwitch"><input type="checkbox" '+(dragUnlock?'checked':'')+' onchange="setDragUnlock(this.checked)">拖动心得卡开格</label>'+
  '<p><b>有剩余格数</b>　把备选栏或棋盘上的卡拖到粉框格，消耗 1 格并放卡，原格保持解锁。</p>'+
  '<p><b>剩余为 0</b>　只能移动棋盘上的卡。先收回原格，再开相邻的新格，不增加已开格数。初始格、固定格和收回后导致其他格断开的格子不能收回。</p>'+
  '<p>新格须与保留的已开格上下左右相邻。开格和放卡可一起撤销，角色不能拖动开格。</p>')
}
function setDragUnlock(on){
 dragUnlock=on;
 try{localStorage.setItem(dragUnlockKey,on?'1':'0')}catch{}
 draw()
}
function mode(m){
 pending=0;library();action=m;selected=-1;draw();
 if(m!=='pin')return;
 try{if(localStorage.getItem('virtualring.hidePinHelp')==='1')return}catch{}
 modal(`<h3>请点击要固定的角色或心得卡</h3>
 <p>「固定位置」只会进入选择模式。请再点击棋盘上的角色或心得卡，<b>出现锁标记后才会固定</b>。角色会锁住整个 2×2 区域。</p>
 <p>可连续点击多个目标，再点一次解除固定。选好后可直接自动排布。</p>
 <label class="check"><input type="checkbox" onchange="hidePinHelp(this.checked)">下次不再显示</label>
 <button class="primary" autofocus onclick="$('dialog').close()">去选择</button>`)
}
function hidePinHelp(hide){
 try{localStorage.setItem('virtualring.hidePinHelp',hide?'1':'0')}catch{}
}
function render(){controls();library();draw()}
function fitSummary(team){
 const hits=team.reduce((n,p)=>n+p.hits,0);
 const traits=new Set(team.flatMap(p=>p.traits));
 return '<details><summary>角色收益 · '+hits+' 处属性匹配 · '+traits.size+' 种推荐特性</summary>'+
 team.map(p=>{
  const unavailable=p.focus.length&&!Object.keys(s.pick).some(uid=>p.focus.includes(tags[cards[baseId(uid)].tag]));
  const gain=p.gain.map(x=>x.ignored?x.name+' +0（风格强制为 0）':x.name+' +'+x.v+(x.preferred?'（推荐）':'')).join('、');
  return '<p><b>'+esc(p.name)+' · '+(p.style||'未选风格')+'</b>　贴身 '+p.links+' 张<br>贴身攻击 +'+(+p.atk.toFixed(2))+'% · 抗压 +'+(+p.hp.toFixed(2))+'%'+
   (p.known?'<br>排布后攻击 '+p.totals.attack+' · 抗压 '+p.totals.hp:'')+
   (gain?'<br>'+gain:'')+(p.deadDodge?'<br>有 '+p.deadDodge+' 张闪避卡只贴着塔菲，已降低排布评分。':'')+(unavailable?'<br>当前卡池没有'+p.focus.join('或')+'卡，无法提供对应贴身加成。':'')+(p.traits.length?'<br>适配的队伍特性：'+p.traits.map(id=>cards[id].name).join('、'):'')+'</p>'
 }).join('')+'<p>攻击和抗压已计入芯盒与担当，战斗特性只参与评分。触发型特性参考全队相关属性，未计对手压制或策略胜利强化。'+
 (team.some(p=>!p.known)?'未填战斗属性的角色仅在评分时参考攻击 100、抗压 1500、对抗各 100。':'')+'</p></details>'
}
function draw(keepInput=false){
 shopBill();if(unitsOpen)drawUnits();
 hideTip();
 $('board').classList.toggle('moving',action==='move');
 stats=makeScorer(s)(s.grid,s.pos,true);
 const b=boards[s.board],used=s.pos.flatMap(sq),open=s.open.filter(Boolean).length;
 historyButton();
 showGuard();
 const required=s.must||[],missing=required.filter(id=>!stats.rows.some(r=>r.active&&r.cardId===id));
 $('mustChoose').classList.toggle('marking',marking);
 $('mustChoose').setAttribute('aria-pressed',String(marking));
 $('mustChoose').textContent=marking?'完成 · '+required.length:required.length?'必激活 '+(required.length-missing.length)+'/'+required.length:'必激活特性';
 $('mustChoose').classList.toggle('pending',missing.length>0);
 $('requiredNames').innerHTML=required.map(id=>'<span class="'+(missing.includes(id)?'needed':'covered')+'">'+(missing.includes(id)?'待激活 · ':'✓ ')+esc(cards[id].name)+'</span>').join('');
 $('mustChoose').title=marking?'完成多选，返回备选栏':missing.length?'未激活：'+missing.map(id=>cards[id].name).join('、'):'选择必须激活的心得卡特性';
 $('undo').disabled=!historyStack.length;
 if(document.activeElement!==$('teamSense'))showTeamSense();
 const tier=nextSenseTier(s,stats);
 const hint=$('senseTierHint');

 if(tier){
  hint.textContent='距下一档还差 '+tier.needed+' 感知 · '+tier.threshold+' 时预计 +'+tier.gain+'★（'+tier.sources.join('、')+'）';
 }else if(!stats.rows.length){
  hint.textContent='放入心得卡后，将显示当前排布的感知加星档位。';
 }else{
  hint.textContent='当前排布没有可继续加星的感知档位。';
 }
 hint.title=hint.textContent;
 $('attr').innerHTML='<span>芯盒逻辑 <b>'+stats.logic+'</b></span><span>队伍感知'+(s.teamSense==null?'（自动）':'')+' <b>'+stats.sense+'</b></span>';
 $('bname').textContent=b.name;$('unlocks').textContent=(s.board>=14000?'PVP':'PVE')+'　·　已解锁 '+open+' / 36';
 $('total').innerHTML='<span>总星数</span>★ '+(valid(s)?stats.total:'—');
 $('used').textContent='心得卡 '+stats.rows.length+' / '+Math.max(0,open-4*s.n);
 $('pin').className=action==='pin'?'on':'';
 const pinCount=s.pins.length+Object.keys(s.rolePins).length;
 $('pin').textContent='固定位置'+(pinCount?' · '+pinCount:'');
 $('pin').setAttribute('aria-pressed',action==='pin');
 $('move').className=action==='move'?'on':'';
 const specialMark='<svg class="special-mark" aria-hidden="true" viewBox="0 0 100 100"><path d="M50 8 96 88H4Z" pathLength="300" stroke-dasharray="85 15" stroke-dashoffset="46" stroke="currentColor" stroke-width="14" stroke-linejoin="bevel" fill="none"/></svg>';
 const flag='<span class="flag">◆</span>';
 $('board').innerHTML=cells.map(i=>{
  const role=s.pos.indexOf(i),id=s.grid[i],c=cards[baseId(id)],sp=b.special[i],shut=!s.open[i];
  if(role<0&&used.includes(i))return '';
  const isRole=role>=0;
  let cls=isRole?'role':shut?'shut':c?'filled':'empty';
  let style='grid-area:'+((i/6|0)+1)+'/'+(i%6+1)+'/span '+(isRole?2:1)+'/span '+(isRole?2:1)+';';
  let inner=shut?lockSvg:'',title=xy(i)+' '+(sp?'特性格 ':'');
  if(isRole){
   style+='--hi:'+['#986afe','#41badb','#ef75ad'][role]+';--lo:'+['#5734b9','#235db4','#a73777'][role];
   title='';inner='<span class="idx">0'+(role+1)+'</span>'+roleArt(s.roles[role][0],role)+'<span class="powerBadge">战力 '+(playerDetails(role).power??'—')+'</span><strong>'+esc(s.roles[role][0])+'</strong>'
  }else if(c){
   const badge=sp?boardBadge(id):'';
   style+=color(c);title+=copyLabel(id)+' · 等级 '+s.pick[id]+' · '+c.desc;
   const levelBadge=s.pick[id]>1?'<small class="boardLevel">Lv.'+s.pick[id]+'</small>':'';
   inner=levelBadge+(s.shop?.budgeted&&s.shop.offers[id]?'<span class="buyMark">'+(cardCost(s,id)?'购':'免')+'</span>':'')+badge+cardIcon(id)+'<span class="title">'+c.name+'</span><div class="score">'+stats.rows.find(t=>t.i===i).score+'</div>'+(sp?flag:'')
  }else title+=shut?'未解锁':'空格';
  let reach='';
  if(shut&&s.expand>0&&canUnlock(s.open,i)){
   reach=' unlockable';inner='可解锁';title=xy(i)+' 点击解锁'+(sp?' · 特性格':'')
  }else if(shut)title=xy(i)+(sp?' 特性格':'')+(s.expand>0?' 需要先解锁上下左右任一格':' 可解锁格数为 0');
  if(s.pins.includes(i)||(isRole&&pinnedRole(s,role)===i)){inner+='<span class="pinned">'+lockSvg+'</span>';title='已固定 · '+title}
  if(!isRole&&!c)inner=(sp?specialMark:'')+
    (shut?'<svg class="guides" viewBox="0 0 100 100" aria-hidden="true"><path d="M17 17 35 35M65 35 83 17M17 83 35 65M65 65 83 83" stroke="currentColor" stroke-width="1.7" stroke-dasharray="2 2"/></svg>':'')+
    '<span class="cell-id" aria-hidden="true">'+xy(i)+'</span>'+'<span class="cell-status">'+inner+'</span>';
  if(s.requiredCells.includes(i)){cls+=' requiredCell';title+=' · 必开格'}
  return '<button '+(!c&&!isRole?'aria-label="'+title+'" ':'')+'class="tile '+cls+reach+(sp?' special':'')+(selected===i?' sel':'')+'" style="'+style+'" title="'+title+'" data-i="'+i+'" draggable="false" onclick="clickCell('+i+')">'+inner+'</button>'
 }).join('');
 if(!keepInput)$('expand').value=spentCells()?s.expand:s.expand||'';
 expansionHint();
 $('nextLegend').hidden=!(s.expand>0);
 const unlockHint=s.expand>0?(dragUnlock?'点击粉框或拖卡开格':'点击粉框开格'):!spentCells()?'填写可解锁格数后可开格':dragUnlock?'剩余 0 格，可等量换格或填写新增格数':'格数已用完，可填写新增格数';
 $('hint').textContent=action==='pin'?'点击角色或心得卡固定位置，再点一次解除':!valid(s)?'角色需要 2×2 空间 · '+unlockHint:pending?'待上阵：'+copyLabel(pending)+'，点击空格或替换在场卡片。':selected>=0?'点击目标格移动或交换，再点原格取消。也可按住直接拖动。':(open<36?unlockHint+' · ':'')+'拖动角色或心得卡换位 · 点错可撤销';
 $('summary').innerHTML=Object.entries({'基础星':stats.base,'卡片联动':stats.cardSum,'芯盒与人数':stats.extra+3*s.pos.length,'封顶扣除':stats.overflow,'特性种类':stats.traits,'同接加成':stats.audience}).map(([k,v])=>'<div>'+k+'<b>'+v+'</b></div>').join('');
 $('fitInfo').innerHTML=valid(s)&&stats.fit.length?fitSummary(stats.fit):'';
 const active=[...new Set(stats.rows.filter(r=>r.active).map(r=>r.cardId))];
 $('activeTraits').innerHTML=active.length?'<details><summary>特性明细 · 金 '+stats.gold+' / 紫 '+stats.purple+' / 蓝 '+stats.blue+'</summary><p>同名只计一种。按芯盒逻辑估算，战斗中仍需满足触发条件。</p>'+active.map(id=>'<p><b>'+cards[id].name+'</b>　'+traitText(id)+'</p>').join('')+'</details>':'';
 const row=stats.rows.find(r=>r.i===selected);
 $('inspect').innerHTML=row?'<b>'+copyLabel(row.id)+' · '+xy(row.i)+'　★ '+row.score+'</b> '+levelSelect(row.id)+' <button onclick="togglePin('+row.i+')">'+(s.pins.includes(row.i)?'解除固定':'固定位置')+'</button> '+(s.pins.includes(row.i)?'':'<button onclick="removeAt('+row.i+')">撤下</button>')+'<br>'+cards[baseId(row.id)].desc+'<br>基础 '+row.star+'　'+row.trace.map(([j,v])=>(j===row.i?'自身':copyLabel(s.grid[j]))+' +'+v).join('　')+'　芯盒 +'+row.bonus+(row.raw>row.score?'　封顶扣除 '+(row.raw-row.score):'')+adjacentStats(row):action==='pin'?'角色固定后占用的四格都会保留。'+(pinCount?' <button onclick="before();s.pins=[];s.rolePins={};repair();render()">全部解除</button>':''):'';
 $('breakdown').innerHTML=stats.rows.map(r=>'<div class="line" onclick="mode(\'move\');clickCell('+r.i+')"><b>'+xy(r.i)+' '+copyLabel(r.id)+'</b><span>'+r.star+' 基础 + '+(r.raw-r.bonus-r.star)+' 联动 + '+r.bonus+' 芯盒'+(r.raw>r.score?' − '+(r.raw-r.score):'')+' = ★ '+r.score+'</span></div>').join('')+'<p>每名角色额外 +3★，共 '+s.pos.length*3+'★。相邻角色的卡片 '+stats.linked+' 张，共 '+stats.touch+' 对相邻关系。</p>';
 persist()
}

// A user preference, independent of layout history and solver constraints.
const guardKey='virtualring.traitGuard';
let guardEnabled=true;
try{guardEnabled=localStorage.getItem(guardKey)!=='0'}catch{}
function showGuard(){
 const button=$('traitGuard');
 button.textContent=guardEnabled?'关闭限制保护':'开启限制保护';
 button.setAttribute('aria-pressed',String(guardEnabled));
 button.title=(guardEnabled?'已开启，阻止手动破坏必激活特性':'已关闭，手动违规时仅提示')+'。自动排布始终遵守必激活条件。'
}
function toggleGuard(){
 guardEnabled=!guardEnabled;
 try{localStorage.setItem(guardKey,guardEnabled?'1':'0')}catch{}
 showGuard();
 toast(guardEnabled?'已开启限制保护，手动调整不能破坏必激活特性':'已关闭限制保护，手动违规时会提示。自动排布仍遵守限制。')
}
// Check the full proposed board, including any displaced cards, before saving undo.
function manualChecks(grid){
 const over=s.shop?.budgeted&&budgetGap(s,grid)>Math.max(0,budgetGap(s,s.grid));
 const missing=(s.must||[]).filter(id=>!meetsTraits({...s,must:[id]},grid));
 // An incomplete board must still be buildable one card at a time.
 const violated=missing.filter(id=>grid.some((uid,i)=>uid!==s.grid[i]&&
  (uid&&baseId(uid)===id||s.grid[i]&&baseId(s.grid[i])===id&&boards[s.board].special[i])));
 return {over,missing,violated}
}
function manualLayout(grid,pos=s.pos,focus=-1,unlock=null){
 const {over,missing,violated}=manualChecks(grid);
 if(over)return toast('本次摆放超出 PT 预算，请调整总预算');
 if(guardEnabled&&violated.length){
  pending=0;selected=-1;library();draw();
  toast('已阻止调整：'+violated.map(id=>cards[id].name).join('、')+' 需要放在特性格。要继续，请点击「关闭限制保护」。');
  return false
 }
 before();
 if(unlock)Object.assign(s,unlock);
 s.grid=grid;s.pos=pos;selected=focus;render();
 if(!guardEnabled&&missing.length)toast('未激活：'+missing.map(id=>cards[id].name).join('、')+'。请放回特性格，或点击「开启限制保护」防止误移。');
 return true
}
function pinWarning(){toast('这张心得卡已固定，请先解除固定')}
function togglePin(i){
 const k=s.pos.indexOf(i);
 if(k>=0){
  const name=s.roles[k][0];
  before();
  if(pinnedRole(s,k)===i)delete s.rolePins[name];
  else s.rolePins[name]=i;
  draw();return
 }
 if(!s.grid[i])return toast('请点击棋盘上的角色或心得卡');
 before();
 if(s.pins.includes(i))s.pins=s.pins.filter(j=>j!==i);
 else s.pins.push(i);
 if(action==='move')selected=i;
 draw()
}
function removeAt(i){
 if(s.pins.includes(i))return pinWarning();
 const grid=s.grid.slice();grid[i]=0;
 return manualLayout(grid)
}
// Return a proposed change only. Commit after budget and trait checks, so
// a failed or cancelled drag cannot spend a cell or alter the unlock route.
function proposeUnlock(to,from=-1){
 const open=s.open.slice(),spend=s.expand>0;
 if(open[to])return {error:'该格已解锁'};
 if(!spend){
  if(from<0||!s.grid[from])return {error:'可解锁格数为 0，请先填写格数'};
  if(boards[s.board].open[from])return {error:'初始格不能收回'};
  if(s.requiredCells.includes(from))return {error:'必开格不能收回，请先在「必开格子」中取消选择'};
  if(s.pins.includes(from))return {error:'固定格不能收回'};
  open[from]=false;
  if(!unlockRoute(s.board,open,s.steps).legal)return {error:'收回原格会使其他格断开'}
 }
 if(!canUnlock(open,to))return {error:'新格必须与保留的已开格上下左右相邻'};
 open[to]=true;
 const route=unlockRoute(s.board,open,[...(s.steps||[]),to]);
 if(!route.legal)return {error:'无法形成合法开格路径'};
 const change={open,steps:route.steps,expand:spend?s.expand-1:0,
  planned:(s.planned||[]).filter(i=>open[i]&&i!==to)};
 const base=planningBase({...s,...change});
 change.planned=change.steps.filter(i=>!base.open[i]);
 return change
}
function clickCell(i){
 if(marking&&s.grid[i])return markTrait(baseId(s.grid[i]));
 stop();
 const ri=s.pos.indexOf(i);
 if(!s.open[i]){
  const change=proposeUnlock(i);
  if(change.error)return toast(change.error);
  before();Object.assign(s,change);repair();render();return
 }
 if(action==='pin')return togglePin(i);
 if(ri>=0&&pinnedRole(s,ri)===i)return toast('该角色的四格已固定，请先解除固定');
 if(pending)return placeReserve(pending,i);
 if(selected===i){selected=-1;draw();return}
 if(selected<0){
  if(ri<0&&!s.grid[i])return toast('选择棋子后再移动，或从卡库选择心得卡');
  selected=i;draw();return
 }
 if(s.pins.includes(i)||s.pins.includes(selected))return pinWarning();
 const move=boardMove(selected,i);
 if(!move)return toast(ri>=0?'请先选择角色，再把角色移到目标格':'角色不能重叠、跨入锁格或覆盖已固定的位置');
 manualLayout(move.grid,move.pos)
}
function boardMove(from,i){
 const ri=s.pos.indexOf(i),r=s.pos.indexOf(from),grid=s.grid.slice(),pos=s.pos.slice();
 if(r>=0){
  pos[r]=i;
  if(ri>=0)pos[ri]=from;
  if(!valid(s,pos))return null;
  const displaced=sq(i).filter(j=>s.grid[j]).map(j=>s.grid[j]);
  if(ri<0){for(const j of sq(i))grid[j]=0;for(const j of sq(from))if(!sq(i).includes(j)&&displaced.length)grid[j]=displaced.shift()}
 }else{
  if(ri>=0)return null;
  [grid[i],grid[from]]=[grid[from],grid[i]]
 }
 return {grid,pos}
}
// Compare physical copies, not cells: identical names can have different levels.
function dragPreview(d){
 const key=d.unitChange?(d.plan?'unit/'+d.to:''):d.dropNode?'reserve/'+d.swapUid:d.ok&&d.to!==d.from?'board/'+d.to:'';
 if(key===d.previewKey)return;
 d.previewKey=key;d.blocked=false;
 d.overlay.innerHTML='';d.delta.textContent='';d.totalDelta.remove();
 d.ghost.classList.remove('previewing');
 if(!key||!valid(s)&&!d.plan)return;
 let move;
 if(d.plan)move=d.plan;
 else if(d.dropNode||d.from<0){
  const grid=s.grid.slice();
  if(d.dropNode)grid[d.from]=d.swapUid;
  else grid[d.to]=d.uid;
  move={grid,pos:s.pos}
 }else move=boardMove(d.from,d.to);
 if(!move)return;
 const {over,violated}=manualChecks(move.grid);
 if(over||guardEnabled&&violated.length){
  d.blocked=true;
  d.delta.className='dragDelta loss';
  d.delta.textContent=over?'超预算':'特性受限';
  return
 }
 const next=(d.plan?makeScorer(d.plan):d.scorer)(move.grid,move.pos,true);
 const sign=v=>v>0?'+'+v:String(v);
 const tone=v=>v>0?'gain':v<0?'loss':'even';
 const diff=next.total-stats.total;
 d.totalDelta.className='totalDelta '+tone(diff);
 d.totalDelta.textContent=sign(diff);
 $('total').append(d.totalDelta);
 d.ghost.classList.add('previewing');
 const previous=new Map(stats.rows.map(r=>[r.id,r]));
 const current=new Map(next.rows.map(r=>[r.id,r]));
 const moving=d.from<0?d.uid:s.grid[d.from];
 let labels='';
 for(const id of new Set([...previous.keys(),...current.keys()])){
  const old=previous.get(id),now=current.get(id),v=(now?.score??0)-(old?.score??0);
  if(!v)continue;
  if(id===moving){
   d.delta.className='dragDelta '+tone(v);d.delta.textContent='★ '+sign(v)
  }else{
   const i=old?.i??now.i;
   labels+='<b class="cellDelta '+tone(v)+'" style="grid-area:'+((i/6|0)+1)+'/'+(i%6+1)+'">★ '+sign(v)+'</b>'
  }
 }
 d.overlay.innerHTML=labels
}
// Pointer capture keeps the move alive across nested SVGs and gaps between cells.
let gesture=null,ignoreClick=false;
function cancelGesture(){
 if(!gesture)return;
 if(gesture.atlas||gesture.reorder)clearStockGap();
 $('unitReturn').classList.remove('retiring');
 for(const tile of gesture.exchangeTiles||[])tile.classList.remove('exchangeTarget');
 gesture.dropNode?.classList.remove('reserveDrop');
 if(gesture.help!==undefined)$('cardHelp').textContent=gesture.help;
 gesture.ghost?.remove();
 gesture.overlay?.remove();gesture.totalDelta?.remove();
 gesture.mark?.remove();
 gesture.node.classList.remove('lifted');
 document.body.classList.remove('dragging');gesture=null
}
function canLand(from,to){
 if(to<0||to>=36||!s.open[to]||s.pins.includes(to)||s.pins.includes(from))return false;
 const ri=s.pos.indexOf(from),other=s.pos.indexOf(to);
 if(ri<0)return !s.pos.flatMap(sq).includes(to);
 const pos=s.pos.slice();pos[ri]=to;
 if(other>=0)pos[other]=from;
 return valid(s,pos)
}
function placeReserve(uid,to){
 if(!s.pick[uid]||s.grid.includes(uid))return;
 if(s.pins.includes(to))return pinWarning();
 if(!valid(s)||!canLand(-1,to))return toast('请选择已解锁且未被角色占用或固定的格子。');
 const grid=s.grid.slice();grid[to]=uid;
 return manualLayout(grid,s.pos,to)
}
function startGesture(e){
 if(marking||e.button!==0||!e.isPrimary||gesture)return;
 const node=e.target.closest('[data-grip],[data-atlas],[data-unit],.tile.filled,.tile.role');
 if(!node||requiredDraft||action!=='move'&&node.dataset.i!=null)return;
 stop();
 const atlas=+node.dataset.atlas||0,unit=node.dataset.unit!=null?teamNames()[+node.dataset.unit]:null;
 let uid=Number(node.dataset.grip||atlas);
 if(atlas)while(s.pick[uid]||s.shop?.offers[uid])uid+=100000;
 const from=unit?(s.pos[s.roles.findIndex(r=>r[0]===unit)]??-1):uid?s.grid.indexOf(uid):+node.dataset.i;
 if(s.pins.includes(from)||Object.values(s.rolePins).includes(from))return;
 const rect=node.getBoundingClientRect(),role=!!unit||node.classList.contains('role');
 gesture={node,uid,from,role,atlas,unit,pointer:e.pointerId,x:e.clientX,y:e.clientY,
  dx:uid||unit ? 0.5 : (e.clientX-rect.left)/rect.width,dy:uid||unit ? 0.5 : (e.clientY-rect.top)/rect.height};
 node.setPointerCapture(e.pointerId)
}
function dragMove(e){
 const d=gesture;
 if(!d||d.pointer!==e.pointerId)return;
 if(!d.ghost&&Math.hypot(e.clientX-d.x,e.clientY-d.y)<5)return;
 e.preventDefault();
 const board=$('board'),rect=board.getBoundingClientRect(),gap=parseFloat(getComputedStyle(board).columnGap);
 const step=(rect.width+gap)/6,w=step*(d.role?2:1)-gap;
 if(!d.ghost){
  hideTip();
  if(d.from>=0&&!d.unit)rightView(d.role);
  if(d.from>=0&&!d.uid&&sideOffers(s.grid[d.from])&&!marketOpen)leftView(true);
  if(d.atlas)rightView(false);
  if(d.atlas)d.added={pick:{...s.pick,[d.uid]:atlasLevels[d.atlas]??1}};
  d.scorer=makeScorer(d.added?{...s,...d.added}:s);
  d.totalDelta=document.createElement('b');
  d.delta=document.createElement('b');
  d.delta.style.left=w/2+'px';
  d.overlay=document.createElement('div');d.overlay.className='starOverlay';
  document.body.append(d.overlay);
  if(!d.role&&d.from>=0){
   d.help=$('cardHelp').textContent;
   $('cardHelp').textContent='拖到这里撤回备选栏'
  }
  d.node.classList.add('lifted');document.body.classList.add('dragging');
  d.ghost=document.createElement('div');d.ghost.className='floatPiece';d.ghost.style.width=rect.width+'px';
  let clone=d.node.cloneNode(true);
  if(d.unit){
   clone=document.createElement('div');clone.className='tile role';clone.style.cssText='--hi:#8365ee;--lo:#5033a3';
   clone.innerHTML=roleArt(d.unit,0)+'<strong>'+esc(d.unit)+'</strong>'
  }
  if(d.uid){
   const card=cards[baseId(d.uid)];
   clone=document.createElement('div');clone.className='tile filled';clone.style.cssText=color(card);
   clone.innerHTML=cardIcon(d.uid)+'<span class="title">'+card.name+'</span><div class="dragLevel">等级 '+(d.added?.pick||s.pick)[d.uid]+'</div>'
  }
  clone.classList.remove('lifted','sel');clone.style.width=clone.style.height=w+'px';
  d.ghost.append(clone,d.delta);document.body.append(d.ghost);
  d.mark=document.createElement('div');d.mark.className='landing';board.append(d.mark)
  if(dragUnlock&&!d.role&&d.from>=0&&!s.expand&&valid(s)){
   d.exchangeTiles=[];
   for(const tile of board.querySelectorAll('.tile.shut')){
    const to=Number(tile.dataset.i);
    if(proposeUnlock(to,d.from).error)continue;
    const grid=s.grid.slice();grid[to]=grid[d.from];grid[d.from]=0;
    if(guardEnabled&&manualChecks(grid).violated.length)continue;
    tile.classList.add('exchangeTarget');d.exchangeTiles.push(tile)
   }
  }
 }
 const left=e.clientX-d.dx*w,top=e.clientY-d.dy*w;
 d.ghost.style.transform='translate3d('+left+'px,'+top+'px,0)';
 let col=Math.round((left-rect.left)/step),row=Math.round((top-rect.top)/step);
 const under=document.elementFromPoint(e.clientX,e.clientY);
 const hit=under?.closest('.tile.role');
 if(!d.role&&d.from>=0){
  const area=under?.closest('#cardHelp')||under?.closest('#catalog')||(sideOffers(s.grid[d.from])?under?.closest('#goods'):null);
  const copy=area&&area!==$('goods')&&under.closest('[data-copy]');
  const drop=copy||area;
  if(drop!==d.dropNode){
   d.dropNode?.classList.remove('reserveDrop');
   drop?.classList.add('reserveDrop');d.dropNode=drop
  }
  d.swapUid=copy?Number(copy.dataset.copy):0
 }
 if(d.atlas||(d.uid&&d.from<0&&!sideOffers(d.uid))){
  clearStockGap();d.insert=undefined;d.reorder=null;
  const target=under?.closest(d.atlas?'#stockPane':'#catalog');
  if(target){
   const gap=stockGap(e.clientX,e.clientY,'catalog');
   if(d.atlas){
    d.insert=gap?stockOrder().indexOf(+gap.node.dataset.copy)+Number(gap.side==='after'):null;
   }else if(gap){
    d.reorder=gap;
   }
   if(gap){gapMarker=gap.node;gapMarker.setAttribute('data-gap',gap.side)}
  }
 }
 if(d.role&&hit&&+hit.dataset.i!==d.from){col=+hit.dataset.i%6;row=Math.floor(+hit.dataset.i/6)}
 const inside=e.clientX>=rect.left&&e.clientX<rect.right&&e.clientY>=rect.top&&e.clientY<rect.bottom;
 const max=d.role?4:5;
 if(inside){col=Math.max(0,Math.min(max,col));row=Math.max(0,Math.min(max,row))}
 d.to=inside?row*6+col:-1;
 d.retire=!!(d.role&&!d.unit&&d.from>=0&&under?.closest('#unitsPane'));
 $('unitReturn').classList.toggle('retiring',d.retire);
 d.unitChange=d.retire||!!d.unit&&d.from<0;
 d.plan=d.unitChange&&(d.retire||inside&&(hit||!s.pos.includes(d.to)))?unitPlan(d.unit||s.roles[s.pos.indexOf(d.from)][0],d.to,d.retire):null;
 // A 2×2 piece can straddle four possible anchors under the pointer.
 if(inside&&d.unitChange&&!hit&&!d.plan){
  const x=(e.clientX-rect.left+gap/2)/step,y=(e.clientY-rect.top+gap/2)/step;
  const candidates=cells.filter(i=>i%6<5&&i<30&&Math.abs(i%6+1-x)<=1&&Math.abs((i/6|0)+1-y)<=1);
  const distance=i=>(i%6+1-x)**2+((i/6|0)+1-y)**2;
  for(const i of candidates.sort((a,b)=>distance(a)-distance(b))){
   if(s.pos.includes(i))continue;
   const plan=unitPlan(d.unit,i);
   if(plan){d.plan=plan;d.to=i;col=i%6;row=i/6|0;break}
  }
 }
 d.unlock=null;
 if(inside&&dragUnlock&&!d.role&&!s.open[d.to]&&valid(s)){
  d.unlock=proposeUnlock(d.to,d.from)
 }
 d.ok=d.unitChange?!!d.plan:d.unlock?!d.unlock.error:inside&&canLand(d.from,d.to)&&(d.from>=0||valid(s));
 d.mark.hidden=!inside;
 Object.assign(d.overlay.style,{left:rect.left+'px',top:rect.top+'px',width:rect.width+'px',height:rect.height+'px',gap:gap+'px'});
 dragPreview(d);
 d.mark.textContent=d.unlock&&d.ok&&!d.blocked?(s.expand>0?'开格 −1':'换格'):'';
 d.mark.classList.toggle('bad',!d.ok||d.blocked);
 Object.assign(d.mark.style,{left:col*step+'px',top:row*step+'px',width:w+'px',height:w+'px'})
}
function finishGesture(e){
 const d=gesture;
 if(!d||e.pointerId!==d.pointer)return;
 if(!d.ghost){cancelGesture();return}
 dragMove(e);cancelGesture();
 ignoreClick=true;setTimeout(()=>ignoreClick=false,0);
 if(d.atlas&&d.insert!==undefined)return takeAtlas(d.atlas,d.insert);
 if(d.reorder)return moveStock(d.uid,d.reorder.index);
 if(d.unitChange){
  if(!d.plan&&d.to>=0){
   if(s.pos.some((p,k)=>p===d.to&&pinnedRole(s,k)!=null))return toast('该角色已固定，请先解除固定位置');
   if(s.n>=boards[s.board].max&&!s.roles.some(r=>r[0]===d.unit))return toast('上场人数已满，请拖到未固定的角色上换人')
  }
  if(d.retire||d.to>=0)applyUnit(d.plan);
  return
 }
 if(d.dropNode){
  if(!s.grid[d.from]||s.pins.includes(d.from))return;
  if(d.swapUid)return placeReserve(d.swapUid,d.from);
  removeAt(d.from);
  return
 }
 if(d.to<0)return;
 if(d.unlock?.error)return toast(d.unlock.error);
 if(!d.ok)return toast(!s.open[d.to]&&!d.role&&!dragUnlock?'请先开格，或在「高级选项」开启拖动心得卡开格':'不能放在这里，请检查锁格、角色占位和固定位置');
 action='move';pending=0;
 if(d.atlas){
  const grid=s.grid.slice();grid[d.to]=d.uid;
  return manualLayout(grid,s.pos,d.to,{...d.unlock,...d.added,stockOrder:[...stockOrder(),d.uid]})
 }
 if(d.unlock){
  const grid=s.grid.slice();
  if(d.from<0){
   if(!s.pick[d.uid]||grid.includes(d.uid))return;
   grid[d.to]=d.uid
  }else{
   if(!grid[d.from]||s.pins.includes(d.from))return;
   grid[d.to]=grid[d.from];grid[d.from]=0
  }
  return manualLayout(grid,s.pos,d.to,d.unlock)
 }
 if(d.from<0)return placeReserve(d.uid,d.to);
 selected=d.from;
 if(d.to!==d.from)clickCell(d.to);
 else draw()
}
for(const el of [$('board'),$('catalog'),$('goods'),$('units')]){
 el.addEventListener('pointerdown',startGesture);
 el.addEventListener('dragstart',e=>e.preventDefault());
 el.addEventListener('lostpointercapture',e=>{if(e.pointerId===gesture?.pointer)cancelGesture()})
}
window.addEventListener('pointermove',dragMove,{passive:false});
window.addEventListener('pointerup',finishGesture);
window.addEventListener('pointercancel',cancelGesture);
window.addEventListener('blur',cancelGesture);
document.addEventListener('click',e=>{
 if(ignoreClick){e.preventDefault();e.stopImmediatePropagation();return}
 const grip=e.target.closest('[data-grip]');
 if(!grip)return;
 const uid=+grip.dataset.grip,wasPending=pending===uid;action='move';selected=-1;
 const at=s.grid.indexOf(uid);
 if(at>=0)selected=at;else pending=wasPending?0:uid;
 library();draw();
 if(matchMedia('(max-width:980px)').matches)$('board').scrollIntoView({block:'center'})
},true);
function copies(id){return Object.keys(s.pick).map(Number).filter(uid=>baseId(uid)===id)}
function copyLabel(uid){
 return cards[baseId(uid)].name
}
$('types').addEventListener('click',event=>{
 const button=event.target.closest('button[data-tag]');
 if(!button)return;
 cardFilter=Number(button.dataset.tag);
 drawPicker(true)
});
function showPicks(){
 library();$('catalog').scrollTop=0
}
let marking=false;
function chooseTraits(){
 if(!marking&&!Object.keys(s.pick).some(uid=>cards[baseId(uid)].battle))return toast('请先添加带战斗特性的心得卡');
 stop();pending=0;selected=-1;
 marking=!marking;if(marking&&s.shop?.budgeted)leftView(true);
 showPicks();draw()
}
function markTrait(id){
 if(!marking||!cards[id]?.battle||!copies(id).length)return;
 before();
 const required=new Set(s.must||[]);
 if(required.has(id))required.delete(id);else required.add(id);
 s.must=[...required];library();draw()
}
function boardBadge(uid){
 return s.must?.includes(baseId(uid))?'<span class="boardMust" aria-label="必激活">必</span>':''
}
function stepNumber(button,delta){
 const input=button.parentElement.querySelector('input');
 const value=Number(input.value||input.min);
 input.value=Math.max(+input.min,Math.min(+input.max,value+delta));
 if(input.id==='expand'){
  input.oninput({target:input});
  input.onchange({target:input})
 }else changeLevel(input)
}
function changeLevel(input){
 const {uid,levelId,source}=input.dataset;
 const value=Math.max(1,clamp(input.value,9));
 input.value=value;
 if(source==='relay'){
  if(!s.relay?.[levelId])return;
  if(s.relay[levelId]!==value){
   before();s.relay[levelId]=value;persist()
  }
  input.closest?.('.stepper')?.setAttribute('title','等级 '+value);
 }else if(uid){
  if(s.pick[uid]!==value)setStars(+uid,value);
 }else{
  const levels=source==='atlas'?atlasLevels:pickerLevels;
  levels[levelId]=value
 }
}
function levelSelect(uid,id=baseId(uid),atlas=false,relay=false){
 const label=esc(uid?copyLabel(uid):cards[id].name);
 const lv=relay?s.relay[id]:uid?s.pick[uid]||1:((atlas?atlasLevels:pickerLevels)[id]??1);
 return `<span class="stepper" title="等级 ${lv}">
  <button type="button" aria-label="降低${label}等级" onclick="stepNumber(this,-1)">−</button>
  <label class="levelInput">等级<input type="number" min="1" max="9" step="1" inputmode="numeric" value="${lv}" aria-label="${label}等级" data-uid="${uid||''}" data-level-id="${id}" data-source="${relay?'relay':atlas?'atlas':'picker'}" onchange="changeLevel(this)" onkeydown="if(event.key==='Enter')this.blur()"></label>
  <button type="button" aria-label="提高${label}等级" onclick="stepNumber(this,1)">+</button>
 </span>`
}
function classicLevel(id,uid,atlas=false){
 const level=uid?s.pick[uid]:(atlas?atlasLevels:pickerLevels)[id]??1;
 const change=uid?'setStars('+uid+',this.value)':(atlas?'atlasLevels':'pickerLevels')+'['+id+']=+this.value';
 const options=Array.from({length:9},(_,i)=>'<option value="'+(i+1)+'" '+(level===i+1?'selected':'')+'>等级 '+(i+1)+'</option>').join('');
 return '<select aria-label="'+esc(cards[id].name)+'等级" onchange="'+change+'">'+options+'</select>'
}
function classicCard(id,uid,atlas=false){
 const card=cards[id],name=esc(card.name),at=uid?s.grid.indexOf(uid):-1;
 const mark=uid&&s.must?.includes(id);
 const price=uid?s.shop?.offers[uid]?priceLabel(uid,s.shop):'':!atlas&&charge?offerPrice(id,s.shop)+' PT':'';
 const title=esc(card.desc+(card.battle?' · '+traitText(id):''));
 const icon='<span class="icon">'+cardIcon(id)+'</span>';
 const info='<span class="classicName">'+name+'<small>'+tags[card.tag]+' · '+ranks[card.rank]+'卡'+(price?' · '+price:'')+'</small></span>';
 const attrs=uid?' data-copy="'+uid+'"':'';
 const head='<div class="classicRow'+(mark?' requiredCard':'')+(uid&&pending===uid?' readyCard':'')+'" style="'+color(card)+'" data-card="'+id+'"'+attrs+'>';
 if(uid&&marking){
  return head+'<button class="classicFace" aria-pressed="'+!!mark+'" '+(card.battle?'':'disabled')+' onclick="markTrait('+id+')" title="'+title+'">'+icon+info+'<small>'+(mark?'必 · ':'')+'等级 '+s.pick[uid]+(at<0?'':' · '+xy(at))+'</small></button></div>'
 }
 const action=uid?'data-grip="'+uid+'"':atlas?'data-atlas="'+id+'" onclick="takeAtlas('+id+')"':'onclick="addToStock('+id+')"';
 const face='<button class="classicFace '+(uid||atlas?'grip':'')+'" '+action+' title="'+title+'">'+icon+info+(mark?'<span class="mustBadge">必</span>':'')+'</button>';
 const remove=uid?'<button class="del" aria-label="移除'+name+'" '+(s.pins.includes(at)?'disabled':'')+' onclick="discard('+uid+')">×</button>':'<button class="plus" aria-label="添加'+name+'" onclick="'+(atlas?'takeAtlas':'addToStock')+'('+id+')">+</button>';
 return head+face+classicLevel(id,uid,atlas)+remove+'</div>'
}
function classicPickerRow(id,ids){
 const owned=ids.filter(uid=>baseId(uid)===id);
 const rows=owned.map(uid=>{
  const at=s.grid.indexOf(uid);
  const locked=s.pins.includes(at);
  return '<div class="classicCopy" data-copy="'+uid+'"><span>'+(at<0?'备选':xy(at))+(locked?' · 已固定':'')+'</span>'+
   classicLevel(id,uid)+'<button class="del" aria-label="移除'+esc(cards[id].name)+'" '+(locked?'disabled':'')+' onclick="discard('+uid+')">×</button></div>'
 }).join('');
 return '<div class="classicGroup">'+classicCard(id,0)+'<div class="classicCopies">'+rows+'</div></div>'
}
function cardSquare(id,uid,inPicker=false,atlas=false){
 if(classicLibrary&&!inPicker)return classicCard(id,uid,atlas);
 const c=cards[id],at=uid?s.grid.indexOf(uid):-1,marked=!inPicker&&s.must?.includes(id);
 const name=uid?copyLabel(uid):c.name;
 const label=esc(name),title=esc(c.name+' · '+tags[c.tag]+' · '+ranks[c.rank]+'卡　'+c.desc+(c.battle?'　战斗特性：'+traitText(id):''));
 const face=cardIcon(id)+'<span class="faceName">'+c.name+'</span>';
 const badge=uid&&marked?'<span class="mustBadge">必</span>':'';
 const head='<span class="cardTop">'+badge+(s.shop?.offers[uid]?'<small class="priceTag">'+priceLabel(uid,s.shop)+'</small>':!uid&&!atlas&&charge?'<small class="priceTag">'+offerPrice(id,s.shop)+' PT'+'</small>':'')+'</span>';
 const wrap='<div class="squareCard'+(marked?' requiredCard':'')+(uid&&pending===uid?' readyCard':'')+'" style="'+color(c)+'" data-card="'+id+'"'+(uid?' data-copy="'+uid+'"':'')+'>';
 if(uid&&inPicker){
  const locked=at>=0&&s.pins.includes(at);
  return wrap+`<div class="squareFace" title="${title}">${head}${face}</div>
   <button class="removeCopy" aria-label="移除${label}" title="${locked?'请先解除固定位置':'移除这张卡'}" ${locked?'disabled':''} onclick="discard(${uid})">×</button><div class="stockBar">${levelSelect(uid)}</div></div>`
 }
 if(uid&&marking){
  return wrap+`<button class="squareFace traitFace" aria-label="${label} 必激活" aria-pressed="${!!marked}" ${c.battle?'':'disabled'} title="${c.battle?esc(traitText(id)):'无战斗特性'}" onclick="markTrait(${id})">${head}${face}<span class="levelBar">${c.battle?'等级 '+s.pick[uid]+(at<0?'':' · '+xy(at)):'无特性'}</span></button></div>`
 }
 if(atlas)return wrap+`<button class="squareFace grip" data-atlas="${id}" title="${title}" aria-label="添加${label}" onclick="takeAtlas(${id})">${head}${face}</button><div class="stockBar">${levelSelect(0,id,true)}</div></div>`;
 if(!uid){
  return wrap+`<button class="squareFace" draggable="true" data-add="${id}" title="${title}" aria-label="添加${label}" onclick="addToStock(${id})">${head}${face}</button>
   <div class="stockBar">${levelSelect(0,id)}</div></div>`
 }
 return wrap+`<button class="squareFace grip" data-grip="${uid}" title="${title}" aria-label="摆放${label} 等级 ${s.pick[uid]}">${head}${face}</button>
  <button class="removeCopy" aria-label="移除${label}" title="从库存移除此张" onclick="discard(${uid})">×</button><div class="stockBar">${levelSelect(uid)}</div></div>`
}
// Keep insertion order independently of numeric copy IDs and shop eligibility.
function stockOrder(){
 const all=new Set(Object.keys(s.pick).map(Number));
 const kept=Array.isArray(s.stockOrder)?s.stockOrder.filter(uid=>all.delete(uid)):[];
 return [...kept,...all]
}
// Only reorder visible copies. Equipped cards and shop offers retain their slots.
function inventoryCopies(order=stockOrder()){
 return order.filter(uid=>!sideOffers(uid)&&!(s.shop?.only&&s.shop.offers[uid]))
}
function reserveCopies(){
 return inventoryCopies().filter(uid=>!s.grid.includes(uid))
}
function applyReserveOrder(next){
 const current=reserveCopies();
 if(marking||current.length!==next.length||current.every((uid,i)=>uid===next[i]))return;
 const visible=new Set(current);
 let index=0;
 before();
 s.stockOrder=stockOrder().map(uid=>visible.has(uid)?next[index++]:uid);
 library();
 $('undo').disabled=false;
 persist()
}
function moveStock(uid,gap){
 const next=reserveCopies(),from=next.indexOf(uid);
 if(from<0||gap===from||gap===from+1)return;
 next.splice(from,1);
 next.splice(gap>from?gap-1:gap,0,uid);
 applyReserveOrder(next)
}
function sortStock(){
 const next=reserveCopies();
 next.sort((a,b)=>cards[baseId(b)].rank-cards[baseId(a)].rank||s.pick[b]-s.pick[a]||baseId(b)-baseId(a));
 applyReserveOrder(next)
}
let marketOpen=false,unitsOpen=false,atlasType=0,atlasRank=0;
const atlasLevels={};
function leftView(open){
 marketOpen=open;
 $('market').hidden=!open;$('teamEditorPane').hidden=open;
 $('teamTab').setAttribute('aria-pressed',String(!open));
 $('marketTab').setAttribute('aria-pressed',String(open));
 if(open)drawMarket()
}
function rightView(open){
 if(open&&marking){marking=false;library();draw()}
 unitsOpen=open;
 $('unitsPane').hidden=!open;$('stockPane').hidden=open;
 $('cardsTab').setAttribute('aria-pressed',String(!open));
 $('unitsTab').setAttribute('aria-pressed',String(open));
 if(open)drawUnits()
}
function drawUnits(){
 const names=teamNames();
 $('unitCount').textContent='队伍 '+names.length+' / 4 · 上场 '+s.n+' / '+boards[s.board].max;
 $('units').innerHTML=names.map((name,k)=>{
  const i=s.roles.findIndex(r=>r[0]===name),placed=s.pos[i]!=null,locked=s.rolePins[name]!=null;
  const status=locked?'已固定':placed?'0'+(i+1)+' 上场':i>=0?'待摆放':'替补';
  return `<div class="unitCard ${i>=0?'inTeam':''}">
  <button class="unitPic role" data-unit="${k}" title="拖入 2×2 空位或替换角色" aria-label="${esc(name)} ${status}" ${locked?'disabled':''}>${roleArt(name,k%3)}<small>${status}</small></button>
  <div><b>${esc(name)}</b><button onclick="toggleUnit(${k})" ${locked?'disabled':''}>${i<0?'上场':'下场'}</button></div></div>`
 }).join('')||'<p class="stockEmpty">请先在左侧「阵容设置」中选择队员。</p>';
}
function toggleUnit(k){
 const name=teamNames()[k];
 if(s.rolePins[name]!=null)return toast('请先解除角色固定位置');
 setStarter(k,{checked:s.bench.includes(name)})
}
function sideOffers(uid){return !!(s.shop?.budgeted&&s.shop.offers[uid])}
function clearSide(paid){
 const separate=s.shop?.budgeted||s.shop?.only;
 clearPool(separate?paid:null)
}
function clearPool(paid=null){
 // Protect the actual opening copies, including any later level edits.
 // Same-name purchases and other copies remain eligible for removal.
 const opening=new Set(s.relayOpening||[]);
 const removed=new Set(stockOrder().filter(uid=>
  !opening.has(uid)&&(paid===null||!!s.shop?.offers[uid]===paid)
 ));
 const keepNotice=paid!==true&&opening.size?'已保留 '+opening.size+' 张中继卡，单张移除请点 ×':'';
 if(!removed.size){
  if(keepNotice)toast(keepNotice);
  return
 }
 if(s.pins.some(i=>removed.has(s.grid[i])))return pinWarning();
 before();
 s.grid=s.grid.map(uid=>removed.has(uid)?0:uid);
 s.stockOrder=stockOrder().filter(uid=>!removed.has(uid));
 for(const uid of removed){
  delete s.pick[uid];
  if(s.shop)delete s.shop.offers[uid]
 }
 s.must=(s.must||[]).filter(id=>copies(id).length);
 marking=false;library();draw();
 if(keepNotice)toast(keepNotice)
}
function drawMarket(){
 const paid=!!s.shop?.budgeted;
 $('marketTab').textContent=paid?'心得商店':'心得图鉴';
 $('marketActions').hidden=!paid;$('atlasFilters').hidden=paid;$('atlasHint').hidden=paid;
 $('marketName').textContent=paid?'商品卡':'心得卡图鉴';
 $('marketHint').hidden=!paid;
 if(!paid){if(marketOpen)drawAtlas();else $('goods').innerHTML='';return}
 const ids=stockOrder().filter(sideOffers);
 $('marketCount').textContent=ids.length+' 张 · 已选购 '+ids.filter(uid=>s.grid.includes(uid)).length;
 $('goods').innerHTML=ids.map(uid=>{
  const id=baseId(uid),on=s.grid.includes(uid);
  const badge=on?'已选购':copies(id).some(u=>!sideOffers(u))?'已有':'';
  const card=cardSquare(id,uid);
  if(classicLibrary&&badge)return '<div class="product'+(on?' chosen':'')+'">'+card.replace('</small>',' · '+badge+'</small>')+'</div>';
  return '<div class="product'+(on?' chosen':'')+'">'+card+(badge?'<b>'+badge+'</b>':'')+'</div>'
 }).join('')||'<p class="stockEmpty">识别完整商品卡或待购买卡，或点击「添加商品卡」。</p>'
}
function filterAtlas(type,rank){
 atlasType=type;atlasRank=rank;drawAtlas();$('goods').scrollTop=0
}
function drawAtlas(){
 const q=$('atlasSearch').value.trim();
 $('atlasTypes').innerHTML=tags.map((t,i)=>`<button aria-pressed="${atlasType===i}" onclick="filterAtlas(${i},atlasRank)">${t}</button>`).join('');
 $('atlasRanks').innerHTML=[0,4,3,2,1].map(i=>`<button aria-pressed="${atlasRank===i}" onclick="filterAtlas(atlasType,${i})">${i?ranks[i]+'色':'全部'}</button>`).join('');
 const ids=Object.keys(cards).map(Number).filter(id=>{
  const c=cards[id];return (!atlasType||atlasType===c.tag)&&(!atlasRank||atlasRank===c.rank)&&c.name.includes(q)
 }).sort((a,b)=>cards[b].rank-cards[a].rank||a-b);
 $('marketCount').textContent=ids.length+' 种';
 $('goods').innerHTML=ids.map(id=>cardSquare(id,0,false,true)).join('')||'<p class="stockEmpty">没有匹配的心得卡</p>'
}
function takeAtlas(id,index=null){
 if(s.shop?.budgeted||marking)return toast('请先退出商店规划或必激活选择');
 rightView(false);pick(id,atlasLevels[id],false,index)
}
// Build a candidate without changing team order, members or the live board.
function unitPlan(name,to,retire=false){
 const names=teamNames(),old=s.roles.map(r=>r[0]),i=old.indexOf(name);
 if(!names.includes(name)||s.rolePins[name]!=null)return null;
 const at=s.pos.indexOf(to),places=new Map(old.map((n,k)=>[n,s.pos[k]]));
 if(retire){
  if(i<0)return null;
  places.delete(name)
 }else{
  if(to<0||to%6===5||to>=30)return null;
  if(at>=0&&at!==i){
   if(pinnedRole(s,at)!=null)return null;
   if(i>=0&&s.pos[i]!=null)places.set(old[at],s.pos[i]);
   else places.delete(old[at])
  }
  places.set(name,to)
 }
 if(places.size>boards[s.board].max)return null;
 const active=names.filter(n=>places.has(n)).sort((a,b)=>Number(places.get(a)==null)-Number(places.get(b)==null));
 const pos=active.map(n=>places.get(n)).filter(p=>p!=null);
 const next={...s,teamOrder:names,bench:names.filter(n=>!places.has(n)),pos,fixed:false,
  roles:active.map(n=>[n,...[0,1,2].map(j=>s.members[n]?.actual?.[j]??0)]),n:active.length};
 if(!valid({...next,n:pos.length},pos)||pos.flatMap(sq).some(j=>s.grid[j]))return null;
 return next
}
function applyUnit(next){
 if(!next)return toast('请检查 2×2 空位、固定位置和上场人数，也可拖到未固定角色上替换');
 before();s=next;action='move';render()
}

function library(){
 for(const zone of ['catalog','goods','picker'])$(zone).classList.toggle('classicLibrary',classicLibrary);
 $('relayClearHint').hidden=!s.relayOpening?.length;
 if(marking&&!Object.keys(s.pick).some(uid=>cards[baseId(uid)].battle))marking=false;
 drawMarket();
 s.stockOrder=stockOrder();
 const active=inventoryCopies(s.stockOrder);
 $('addStockLabel').textContent=s.shop?.budgeted?'添加库存卡':'添加心得卡';
 $('selected').textContent=new Set(active.map(baseId)).size+' 种 · '+active.length+' 张';
 const remaining=active.filter(uid=>!s.grid.includes(uid)).length;
 $('sortStock').disabled=marking||remaining<2;
 $('reserveLabel').innerHTML=marking?'<b>全部可选卡</b>':'<b>备选 '+remaining+'</b><span>已上场 '+(active.length-remaining)+'</span>';
 $('cardHelp').textContent=marking?'点卡切换必激活 · 同名任选一张生效':'库存内拖动排序 · 拖入棋盘上场或换卡 · 拖回撤下';
 const catalog=$('catalog'),scroll=catalog.scrollTop;
 const html=active.filter(uid=>marking||!s.grid.includes(uid)).map(uid=>cardSquare(baseId(uid),uid)).join('');
 catalog.innerHTML=(html||'<p class="stockEmpty">'+(active.length?'全部心得卡已上场':'点击上方「'+$('addStockLabel').textContent+'」或识别截图')+'</p>');
 catalog.scrollTop=scroll
}
let charge=false,qualityFilter=0,pickerLevels={},dragCard=0;
function browseCards(paid=false){
 stop();pending=0;cardFilter=0;
 qualityFilter=0;$('search').value='';
 pickerLevels={};setCharge(paid);$('picker').showModal();$('pickerList').scrollTop=0
}
function setCharge(paid){
 charge=paid;
 $('pickerHeading').textContent=paid?'添加商品卡':s.shop?.budgeted?'添加库存卡':'添加心得卡';
 $('stockHeading').textContent=paid?'当前商店':'当前库存';
 $('pickerStock').setAttribute('aria-label',paid?'商品卡放置区':'库存卡放置区');
 $('stockList').scrollTop=0;
 $('charge').querySelectorAll('button').forEach((el,i)=>{
  el.classList.toggle('on',i===+paid);el.setAttribute('aria-pressed',String(i===+paid))
 });
 $('priceFields').hidden=!paid;
 if(paid)renderPrices();
 drawPicker()
}
function renderPrices(){
 const prices=s.shop?.prices||ptPrices;
 $('priceFields').innerHTML='<b>单价 / PT</b>'+['绿','蓝','紫','金'].map((name,i)=>'<label>'+name+'<input type="number" min="0" max="999999" value="'+prices[i+1]+'" onchange="editPrice('+(i+1)+',this)"></label>').join('')+'<button onclick="editPrice(0)">恢复默认</button>'
}
function editPrice(rank,el){
 const prices=rank?[...(s.shop?.prices||ptPrices)]:[...ptPrices];
 try{
  if(rank){
   if(el.value===''||!Number.isInteger(+el.value)||+el.value<0||+el.value>999999)throw Error('价格应为 0 到 999999 的整数');
   prices[rank]=+el.value
  }
  updatePricing(s.shop?.pt??null,prices);
  if(!rank)renderPrices();
  drawPicker();
  if(s.shop.budgeted&&budgetGap(s,s.grid)>0)$('pickerHint').textContent='已更新单价，当前排布超出预算。';
 }catch(e){if(el)el.value=(s.shop?.prices||ptPrices)[rank];$('pickerHint').textContent=e.message}
}
function drawPicker(reset=false){
 $('types').innerHTML=tags.map((n,k)=>`<button type="button" data-tag="${k}" aria-pressed="${cardFilter===k}" class="${cardFilter===k?'on':''}">${n}</button>`).join('');
 $('quality').innerHTML=[0,4,3,2,1].map(i=>'<button data-quality="'+i+'" aria-pressed="'+(qualityFilter===i)+'">'+(i?ranks[i]+'色':'全部')+'</button>').join('');
 const q=$('search').value.trim(),rank=qualityFilter;
 const ids=Object.keys(cards).map(Number).filter(id=>{
  const c=cards[id];return (!cardFilter||c.tag===cardFilter)&&(!rank||c.rank===rank)&&c.name.includes(q)
 }).sort((a,b)=>cards[b].rank-cards[a].rank||a-b);
 const list=$('pickerList'),scroll=list.scrollTop;
 const owned=classicLibrary?pickerCopies():[];
 list.innerHTML=ids.map(id=>classicLibrary?classicPickerRow(id,owned):cardSquare(id,0)).join('')||'<p class="stockEmpty">没有匹配的卡片</p>';
 list.scrollTop=reset?0:scroll;
 drawStock()
}
function pickerCopies(){
 return stockOrder().filter(uid=>!!s.shop?.offers[uid]===charge)
}
function drawStock(added=0,append=true){
 const ids=pickerCopies();
 const list=$('stockList'),scroll=list.scrollTop,left=list.scrollLeft;
 $('pickerCount').textContent=ids.length+' 张';
 if(classicLibrary){
  $('pickerHint').textContent='经典牌库测试中 · 已有 '+ids.length+' 张。点击卡名或 + 添加，逐张选择等级。遇到异常可在高级选项切回方格。';
  return
 }
 list.innerHTML=ids.map(uid=>cardSquare(baseId(uid),uid,true)).join('')||'<p class="stockEmpty">点击左侧卡面<br>或拖到这里</p>';
 list.scrollTop=added&&append?list.scrollHeight:scroll;
 list.scrollLeft=added&&append?list.scrollWidth:left;
 if(added&&!append)list.querySelector('[data-copy="'+added+'"]')?.scrollIntoView?.({block:'nearest',inline:'nearest'});
 $('pickerHint').textContent=(added?'已添加 '+cards[baseId(added)].name+' · 等级 '+s.pick[added]+'　':'')+
  (charge&&s.shop?.only?'仅库存卡模式下，商品卡暂存，不参与排布。':charge&&!s.shop?.budgeted?'全部免费模式下，商品卡免费参与。':'点击追加到末尾，拖到右侧可插入指定位置。')
}
function addToStock(id,index=null){
 if(!cards[id])return;
 const level=pickerLevels[id];
 const target=index==null?null:pickerCopies()[index];
 const uid=pick(id,level,charge,target==null?null:stockOrder().indexOf(target));
 if(classicLibrary)drawPicker();else drawStock(uid,index===null)
}
$('quality').onclick=e=>{
 const btn=e.target.closest('[data-quality]');
 if(btn){qualityFilter=+btn.dataset.quality;drawPicker(true)}
};
$('search').oninput=()=>drawPicker(true);
const stockZone=$('pickerStock');
$('pickerList').ondragstart=e=>{
 const button=e.target.closest('[data-add]');
 if(!button)return;
 dragCard=+button.dataset.add;
 e.dataTransfer.effectAllowed='copy';
 e.dataTransfer.setData('text/plain',cards[dragCard].name)
};
// Select the nearest row, then the gap before or after the nearest card.
function stockGap(x,y,zone='stockList'){
 const nodes=Array.from($(zone).querySelectorAll('[data-copy]'));
 if(!nodes.length||!Number.isFinite(x)||!Number.isFinite(y))return null;
 const rects=nodes.map(node=>node.getBoundingClientRect());
 let nearest=0,best=Infinity;
 for(const [i,r] of rects.entries()){
  const distance=Math.abs(y-(r.top+r.bottom)/2);
  if(distance<best){nearest=i;best=distance}
 }
 if(classicLibrary&&zone==='catalog'){
  const r=rects[nearest],after=y>=(r.top+r.bottom)/2;
  return {node:nodes[nearest],index:nearest+Number(after),side:after?'after':'before'}
 }
 const top=rects[nearest].top;
 let end=nearest;
 for(let i=nearest;i<rects.length&&Math.abs(rects[i].top-top)<1;i++){
  const r=rects[i];end=i;
  if(y<=r.bottom+5&&x<(r.left+r.right)/2)return {node:nodes[i],index:i,side:'before'}
 }
 return {node:nodes[end],index:end+1,side:'after'}
}
let gapMarker;
function clearStockGap(){
 gapMarker?.removeAttribute('data-gap');gapMarker=null;
 stockZone.classList.remove('receiving')
}
function endStockDrag(){dragCard=0;clearStockGap()}
$('pickerList').ondragend=endStockDrag;
stockZone.ondragover=e=>{
 if(!dragCard)return;
 e.preventDefault();e.dataTransfer.dropEffect='copy';
 const gap=stockGap(e.clientX,e.clientY);
 clearStockGap();stockZone.classList.add('receiving');
 if(gap){gapMarker=gap.node;gapMarker.setAttribute('data-gap',gap.side)}
};
stockZone.ondragleave=e=>{if(!stockZone.contains(e.relatedTarget))clearStockGap()};
stockZone.ondrop=e=>{
 if(!dragCard)return;
 e.preventDefault();const id=dragCard,gap=stockGap(e.clientX,e.clientY);endStockDrag();addToStock(id,gap?.index??null)
};
$('picker').onclose=endStockDrag;
function setStars(uid,v){
 v=Math.max(1,clamp(v,9));
 if(!s.pick[uid]||s.pick[uid]===v)return;
 before();
 s.pick[uid]=v;
 library();draw();if($('picker').open){if(classicLibrary)drawPicker();else drawStock()}
}
function discard(uid){
 if(s.pins.includes(s.grid.indexOf(uid)))return pinWarning();
 before();s.relayOpening=s.relayOpening?.filter(id=>id!==uid);s.stockOrder=stockOrder().filter(id=>id!==uid);delete s.pick[uid];if(s.shop){delete s.shop.offers[uid];}if(!copies(baseId(uid)).length)s.must=s.must?.filter(id=>id!==baseId(uid));s.grid=s.grid.map(x=>x===uid?0:x);
 draw();library();if($('picker').open){if(classicLibrary)drawPicker();else drawStock()}
}
function pick(id,level,paid=false,index=null){
 before();let uid=id;
 while(s.pick[uid]||s.shop?.offers[uid])uid+=100000;
 s.stockOrder=stockOrder();
 s.stockOrder.splice(index??s.stockOrder.length,0,uid);
 if(paid){
  s.shop??={budgeted:false,pt:null,offers:{}};
  s.shop.offers[uid]=true
 }
 s.pick[uid]=level??1;
 draw();library();return uid
}
function modal(html){$('content').innerHTML=html;$('dialog').showModal()}
function statValue(name,scales,v){
 if(scales)return valid(s)?'+'+stats.total:'总星数';
 return '+'+v+(['协同','积极'].includes(name)?' 点':'%')
}
function adjacentStats(row){
 const [names,scales,levels]=cardAttributes[baseId(row.id)];
 const targets=s.pos.map((p,k)=>areas[row.i][3].some(j=>sq(p).includes(j))?esc(s.roles[k][0]):'').filter(Boolean);
 return '<div class="attrnote">'+(targets.length?'相邻角色 '+targets.join('、')+' 各获得：'+levels[row.star-1].map((v,j)=>names[j]+statValue(names[j],scales[j],v)).join('，')+'（倍率 1）':'没有相邻角色，此卡不直接提供角色属性。')+'</div>'
}
function traitText(id){
 const entry=traitTable[id];
 if(!entry)return '无独立战斗特性';
 // Inventory tooltips can render before the first board score on reload.
 const logic=teamLogic(s);
 const [template,...tiers]=entry;
 return esc(template.replace(/\{(\d+)\}/g,(_,j)=>{
  const value=normalParam(id,j,logic);
  if(value==null)return tiers[j]?.[0]??'待核实';
  return +value.toFixed(3)+(tiers[j][0].endsWith('%')?'%':'')
 }))
}
// History stores layouts only. Recompute scores and validate against today's constraints.
const archiveKey='virtualring.layouts.v1';
let archive=[],volatileArchive=false;
try{
 const list=JSON.parse(localStorage.getItem(archiveKey));
 if(Array.isArray(list))archive=list.filter(e=>e&&typeof e.group==='string'&&Number.isFinite(e.time))
}catch{}
function layoutContext(state){
 const base=planningBase(state),size=base.open.filter(Boolean).length+base.expand;
 const team=state.roles.map(row=>{
  const member=state.members?.[row[0]];
  return [row,member?.styleId,member?.base]
 });
 const sense=teamPerception(state);
 return {base,size,group:JSON.stringify([state.board,team,sense,state.pick,base.open.map(Number).join(''),size,...(state.shop?.budgeted||state.shop?.only?[state.shop]:[])])}
}
function layoutId(state){
 return JSON.stringify([state.pos,state.open.map(Number).join(''),state.grid.map(id=>id?[baseId(id),state.pick[id],...(state.shop?.budgeted?[state.shop.offers[id]||0]:[])]:0)])
}
function restoreCandidate(state,entry,ctx){
 if(entry.group!==ctx.group||!['fit','stars'].includes(entry.mode))return;
 const {grid,pos,open}=entry;
 if(!Array.isArray(open)||open.length!==36||open.some(v=>typeof v!=='boolean')||open.filter(Boolean).length!==ctx.size||
    ctx.base.open.some((v,i)=>v&&!open[i])||state.requiredCells?.some(i=>!open[i])||!Array.isArray(pos)||!valid({...state,open},pos)||
    !matchesInventory(state,grid)||grid.some((id,i)=>id!==0&&(!Number.isSafeInteger(id)||!open[i]||pos.some(p=>sq(p).includes(i)))))return;
 const route=unlockRoute(state.board,open,ctx.base.steps);
 if(!route.legal||!meetsTraits(state,grid))return;
 return {...state,grid:grid.slice(),pos:pos.slice(),open:open.slice(),steps:route.steps,planned:route.steps.slice(ctx.base.steps.length),expand:0}
}
function historyFor(state){
 const ctx=layoutContext(state);
 return archive.filter(e=>restoreCandidate(state,e,ctx)).sort((a,b)=>Number(!!b.kept)-Number(!!a.kept))
}
function storeLayouts(list){
 // Kept layouts are exempt from both the per-team and browser-wide rolling limits.
 const counts=new Map();
 let total=0;
 archive=list.filter(e=>{
  if(e.kept)return true;
  const n=counts.get(e.group)||0;
  if(n>=5||total>=40)return false;
  counts.set(e.group,n+1);total++;return true
 });
 try{localStorage.setItem(archiveKey,JSON.stringify(archive));volatileArchive=false}catch{volatileArchive=true}
}
function setKept(entry,keep){
 const updated={...entry,kept:keep};
 storeLayouts([updated,...archive.filter(e=>e!==entry)]);
 return updated
}
function saveLayout(backup){
 const ctx=layoutContext(s),group=ctx.group;
 const entry={group,time:Date.now(),mode:s.objective,grid:s.grid.slice(),pos:s.pos.slice(),open:s.open.slice()};
 if(!restoreCandidate(s,entry,ctx))return;
 const id=layoutId(s),current=archive.filter(e=>e.group===group);
 const matches=(e,key)=>Array.isArray(e.grid)&&Array.isArray(e.open)&&layoutId({...s,...e})===key;
 const repeated=current.some(e=>matches(e,id));
 const next=current.some(e=>e.kept&&matches(e,id))?[]:[entry];
 if(repeated&&backup){
  const alt={...entry,grid:backup.g,pos:backup.pos,open:backup.open,alternate:true};
  const candidate=restoreCandidate(s,alt,ctx);
  if(candidate&&!current.some(e=>matches(e,layoutId(candidate))))next.push(alt)
 }
 storeLayouts([...next,...archive.filter(e=>e.group!==group||e.kept||!matches(e,id))])
}
function historyButton(){
 const pick=$('requiredButton'),required=s.requiredCells||[];
 pick.disabled=!!worker;
 pick.textContent='必开格子'+(required.length?' · '+required.length:'');
 pick.title=required.length?'必开 '+required.map(xy).join('、'):'选择自动排布必须解锁的格子';
 pick.classList.toggle('active',required.length>0);
 const btn=$('savedLayouts');
 btn.disabled=!!worker;
 const n=s.n?historyFor(s).length:0;
 btn.textContent='历史方案'+(n?' · '+n:'')
}
function layoutPreview(state,detail){
 const used=state.pos.flatMap(sq);
 return '<div class="snapGrid">'+cells.map(i=>{
  const k=state.pos.indexOf(i),row=detail.rows.find(r=>r.i===i);
  if(k<0&&used.includes(i))return '';
  const loc='grid-row:'+((i/6|0)+1)+';grid-column:'+(i%6+1)+';';
  if(k>=0)return '<div class="snapRole role" style="'+loc+'">'+roleArt(state.roles[k][0],k)+'<b>'+esc(state.roles[k][0])+'</b></div>';
  if(!row)return '<div style="'+loc+'" class="'+(state.open[i]?'snapEmpty':'')+'">'+xy(i)+'</div>';
  const c=cards[row.cardId];
  return '<div class="snapCard" style="'+loc+color(c)+'"><span>'+c.name+'</span><b>★ '+row.score+'</b></div>'
 }).join('')+'</div>'
}
function openLayouts(index=0){
 if(worker)return;
 const entries=historyFor(s),ctx=layoutContext(s);
 const title='<h3>历史方案</h3>';
 const manual={group:ctx.group,time:Date.now(),mode:s.objective,manual:true,grid:s.grid.slice(),pos:s.pos.slice(),open:s.open.slice()};
 if(s.n&&restoreCandidate(s,manual,ctx)&&!entries.some(e=>layoutId({...s,...e})===layoutId(s)))entries.push(manual);
 if(!entries.length)return modal(title+'<p>当前阵容还没有可用的方案。</p><p>自动排布后可选择保留喜欢的方案，另外自动记录最近 5 种不同布局。芯盒、角色与属性、卡池、手动开格和总格数相同时，可在这里比较符合当前固定位置的方案。</p>');
 const views=entries.map(e=>{
  const state=restoreCandidate(s,e,ctx);
  return {state,detail:makeScorer(state)(state.grid,state.pos,true)}
 });
 const {state,detail}=views[index],entry=entries[index];
 const same=layoutId(state)===layoutId(s);
 const tabs=views.map(({detail:d},i)=>'<button aria-pressed="'+(i===index)+'" onclick="openLayouts('+i+')"><b>★ '+d.total+'</b>'+((entries[i].kept?'已保留':entries[i]===manual?'当前':entries[i].mode==='stars'?'总星数':'角色收益'))+'</button>').join('');
 const date=new Date(entry.time).toLocaleString('zh-CN',{month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit',second:'2-digit',hour12:false});
 const html=title+'<div class="snapTabs">'+tabs+'</div><div class="snapMeta">'+date+' · '+(entry.manual?'手动布局':entry.alternate?'备选布局':'搜索结果')+' · '+(entry.mode==='stars'?'总星数优先':'角色收益优先')+' · '+detail.traits+' 种特性</div>'+
  layoutPreview(state,detail)+'<div class="snapActions"><button id="keepLayout" aria-pressed="'+!!entry.kept+'">'+(entry.kept?'取消保留':'保留此方案')+'</button><button class="primary" '+(same?'disabled':'')+' id="applyLayout">'+(same?'当前布局':'应用此方案')+'</button></div>'+
  fitSummary(detail.fit)+'<small>'+(volatileArchive?'浏览器存储不可用，本次记录仅在当前页面保留。':'已保留的方案不会被新结果替换，另存最近 5 个普通方案。开始新一局会清空全部方案。')+'应用后可撤销。</small>';
 if($('dialog').open)$('content').innerHTML=html;else modal(html);
 const tabsEl=$('content').querySelector('.snapTabs'),active=tabsEl.children[index];
 tabsEl.scrollLeft=active.offsetLeft-tabsEl.offsetLeft-(tabsEl.clientWidth-active.offsetWidth)/2;
 $('keepLayout').onclick=()=>{
  const updated=setKept(entry,!entry.kept);
  historyButton();openLayouts(historyFor(s).indexOf(updated))
 };
 $('applyLayout').onclick=()=>applyLayout(entry);
}
function applyLayout(entry){
 if(worker)return;
 const next=restoreCandidate(s,entry,layoutContext(s));
 $('dialog').close();
 if(!next)return toast('当前配置已变化，无法应用这个方案');
 before();s=next;action='move';render();$('progress').textContent='已应用历史方案 · 可撤销'
}
const appVersion='/*VERSION*/';
$('buildInfo').textContent=appVersion+' · /*BUILD_DATE*/';
const feedbackLinks='<a href="https://space.bilibili.com/110928358" target="_blank" rel="noopener noreferrer">B 站主页</a><a href="https://github.com/zhangchole/virtualCircle-Helper" target="_blank" rel="noopener noreferrer">GitHub 仓库</a><a href="https://github.com/zhangchole/virtualCircle-Helper/issues" target="_blank" rel="noopener noreferrer">提交 Issue</a>';
const feedbackNote='<p class="feedbackNote">如果你的手动排布效果更好，欢迎从顶部「导入 / 导出」导出配置，连同手动排布截图通过 B 站私信或 GitHub Issue 发给我。每一次反馈都能帮助改进算法。</p><div class="contactLinks">'+feedbackLinks+'</div>';
function planCards(){
 return '<div id="startBudget" class="goalChoices planCards">'+[
 ['stock','仅库存卡','只用已拥有的卡。商品卡暂存，左栏可切换至心得图鉴。'],
 ['free','全部免费','库存卡和商品卡都参与，不限预算。左栏可切换至心得图鉴。'],
 ['shop','商店规划','库存卡免费，商品卡按预算选购。左栏切换为心得商店，可在高级选项开启卖卡。']
 ].map(([v,name,detail])=>'<label><input type="radio" name="plan" id="plan-'+v+'" value="'+v+'" '+(poolMode()===v?'checked':'')+' onchange="changePool(this.value)"><strong>'+name+'</strong><span>'+detail+'</span></label>').join('')+'</div>'
}
function askPool(){
 modal('<section class="start-notice"><h3>请先选择规划模式</h3><p>在这里选择，之后也可在页面右上角「规划模式」切换。</p>'+planCards()+'<button class="primary" onclick="continuePlan()">继续排布</button></section>')
}
function continuePlan(){
 if(!poolMode())return toast('请先选择一种规划模式');
 $('dialog').close();run()
}
// Offline update checks read data only. Never use remote links or HTML from the manifest.
const releaseSite='https://zhangchole.github.io/virtualCircle-Helper/';
let autoUpdate=true,latestRelease=null,updateRequest=null;
try{autoUpdate=localStorage.getItem('virtualring.autoUpdate')!=='0'}catch{}
function versionNumber(v){
 if(typeof v!=='string'||!/^v[0-9]{1,5}\.[0-9]{1,5}\.[0-9]{1,5}$/.test(v))throw Error();
 return v.slice(1).split('.').reduce((a,b)=>a*100000+Number(b),0)
}
function releaseBox(){
 if(!latestRelease)return '';
 return '<strong>发现新版 '+latestRelease.version+'</strong><ul>'+latestRelease.notes.map(n=>'<li>'+esc(n)+'</li>').join('')+'</ul><div><a href="'+releaseSite+'offline.zip?v='+latestRelease.version+'" download>下载新版 ZIP</a><button onclick="skipRelease()">跳过此版本</button></div>'
}
function displayRelease(){
 const html=releaseBox();
 for(const id of ['updateBanner','guideRelease','startRelease']){
  const el=$(id);
  if(el){el.innerHTML=html;el.hidden=!html}
 }
}
function skipRelease(){
 try{localStorage.setItem('virtualring.skipped',latestRelease.version)}catch{}
 latestRelease=null;displayRelease()
}
function preferUpdates(on){
 autoUpdate=on;
 try{localStorage.setItem('virtualring.autoUpdate',on?'1':'0')}catch{}
 if(!on){updateRequest?.abort();latestRelease=null;displayRelease()}
}
async function checkUpdates(manual=false){
 if(!manual&&!autoUpdate)return;
 const status=manual&&$('updateStatus');
 if(status)status.textContent='正在检查…';
 updateRequest?.abort();
 const ctl=updateRequest=new AbortController();
 const timeout=setTimeout(()=>ctl.abort(),6000);
 try{
  const response=await fetch(releaseSite+'version.json',{credentials:'omit',cache:'no-store',referrerPolicy:'no-referrer',signal:ctl.signal});
  if(!response.ok)throw Error();
  const data=await response.json();
  if(updateRequest!==ctl||!manual&&!autoUpdate)return;
  const newer=versionNumber(data.version)>versionNumber(appVersion);
  if(!Array.isArray(data.notes)||!data.notes.every(n=>typeof n==='string'))throw Error();
  try{if(!manual&&localStorage.getItem('virtualring.skipped')===data.version)return}catch{}
  latestRelease=newer?{version:data.version,notes:data.notes.slice(0,10).map(n=>n.slice(0,150))}:null;
  displayRelease();
  if(status)status.textContent=newer?'':'当前已是最新版本。'
 }catch{
  if(status&&updateRequest===ctl)status.textContent='暂时无法检查更新，请稍后重试。离线排布不受影响。'
 }finally{clearTimeout(timeout);if(updateRequest===ctl)updateRequest=null}
}
const releaseHistory=/*CHANGELOG*/;
function switchGuide(announcements){
 $('guideUsage').hidden=announcements;
 $('guideNews').hidden=!announcements;
 $('usageTab').setAttribute('aria-pressed',String(!announcements));
 $('newsTab').setAttribute('aria-pressed',String(announcements));
 $('dialog').scrollTop=0
}
function showGuide(){
 const history=releaseHistory.map(({version,date,notes},index)=>`
  <article class="releaseEntry">
   <h4>${esc(version)}${index===0?' · 当前版本':''}<time datetime="${esc(date)}">${esc(date)}</time></h4>
   <ul>${notes.map(note=>'<li>'+esc(note)+'</li>').join('')}</ul>
  </article>`).join('');
 modal(`<section class="usageGuide">
 <div class="guideHeading"><h3>公告与指南</h3><button onclick="showStart()">重新查看开局提示</button></div>
 <div class="seg guideTabs" role="group" aria-label="公告与指南">
  <button id="usageTab" aria-pressed="true" onclick="switchGuide(false)">使用指南</button>
  <button id="newsTab" aria-pressed="false" onclick="switchGuide(true)">更新公告</button>
 </div>
 <section id="guideNews" hidden>
 <div class="versionLine"><strong>当前版本 <span class="appVersion">${appVersion}</span></strong><span>构建日期 ${esc('/*BUILD_DATE*/')}</span></div>
 <div class="updateTools"><button onclick="checkUpdates(true)">检查更新</button><label><input type="checkbox" ${autoUpdate?'checked':''} onchange="preferUpdates(this.checked)">离线版启动时自动检查更新</label></div>
 <p>仅向 GitHub Pages 请求版本清单，不上传配置或截图。<span id="updateStatus" role="status"></span></p>
 <div class="releaseBox" id="guideRelease" ${latestRelease?'':'hidden'}>${releaseBox()}</div>
 ${history}
 </section>
 <section id="guideUsage">
 <h4>搜索建议 · 先试 3 秒，想深入再选 60 秒</h4>
 <p>「循环 · 3 秒」自动重复快排。首轮建立基线，后续按当前目标比较，连续两轮未提升就停止。可随时手动停止，保留最佳方案，撤销一次即可回到搜索前。</p>
 <p>建议先用「快速 · 3 秒」。想多试几种摆法，可以保存满意的方案，再重置并多跑几次。也可以直接选「深入 · 60 秒」，尝试更大范围的局部重排。多次搜索可能得到相同结果。</p>
 <p>目前不优先推荐 15 秒和强制穷举。15 秒有时比快排多等一会儿，星数却没变。强制穷举适合验证小规模排布，组合多时可能耗时很久。想提前结束可点「停止搜索」，保留已找到的最佳方案。</p>
 <p>重置默认清除手动开格、固定位置和必开格子，可在「高级选项」中分别选择保留。遇到满意的排布，记得先在「历史方案」里保存。</p>
 <h4>心得卡等级</h4><p>点击卡片下方的 − / + 或直接输入 1–9。添加卡片前可以先选等级，同名卡可以分别调整。</p>
 <h4>两侧栏可以独立切换</h4><p>左侧「心得图鉴」点卡入库，也能直接拖入棋盘或库存。顶部可选「仅库存卡」「全部免费」或「商店规划」。高级选项可允许每张未上场库存卡换取 30 PT，清单仅供参考。选择「商店规划」后，商品卡集中在左侧「心得商店」，只有上场商品卡计费。把商品拖回商店可取消选购。点「确认交易」核对买卖清单，确认后已购卡转为库存，出售卡移除，预算更新为剩余 PT。换轮时可勾选清空未购买商品。可用「撤销」恢复整笔交易。</p>
 <p>右侧「更换机体」显示已选队员。将替补拖到已解锁的 2×2 空位上场，或拖到角色上换人。棋盘上的角色可拖回机体栏下场。</p>
 <h4>中继空间 · 测试中</h4><p>在「高级选项」勾选下一局要带入的卡。开启后对所有芯盒生效，关闭时保留预设。追加截图时，如果画面里包含开局中继卡，保留对应勾选。只截到新增同名卡时，取消勾选。重扫整份库存时选「补齐库存」。识别可能出现重复或漏算，请核对张数和等级。</p>
 <h4>截图导入 · 默认追加</h4><p>分批截图时选「追加库存」，每张都会加入。截图有重叠时可删除重复行，或选「补齐库存」。例如已有 2 张，截图有 3 张，追加后共 5 张，补齐后共 3 张。库存卡和商品卡分开计数。</p>
 <h4>队伍与上场人员</h4><p>队伍最多 4 人（含替补）。点角色加入队伍，再点移除。上场名额满后，新队员自动成为替补。换人时先取消原队员的勾选，再勾选替补。</p>
 <h4>多轮开格</h4><p>下一轮直接填游戏显示的剩余可解锁格数，原棋盘和库存会保留。比如上轮已开 6 格，这轮还可开 4 格，就填 4。自动排布共可用 10 个额外格，手动开格保留，自动开格可重选。重置会返还收回的格数。</p>
 <h4>队伍感知</h4><p>在游戏芯盒顶部点击「可解锁格子数」旁的问号，查看「当前团队感知」。PVE 和 PVP 都会合计上场与替补的感知。手填总和会覆盖自动值，清空即可恢复。芯盒逻辑只计算上场角色。</p>
 <h4>如何锁定角色或心得卡</h4><p>先选「固定位置」，再点棋盘上的角色或卡，看到锁定标记才生效。再次点击可解锁。「必开格子」只保证格子打开，不固定格子上的内容。</p>
 ${feedbackNote}
 </section></section>`)
}
function confirmNewRound(){
 const count=Object.keys(selectedRelayCards()).length;
 modal(`<h3>开始新一局？</h3>
 <p>将清空上阵角色和手填属性、队伍感知、已选心得卡、开格记录、固定位置和撤销记录。</p>
 <p><strong>所有阵容的历史方案（含已保留方案）也会删除，无法撤销。</strong></p>
 <p>保留当前芯盒、排布目标、搜索方式，以及中继空间的开关、卡片和等级。</p>
 ${count?'<p>本局开场会按预设等级加入 '+count+' 张中继卡。</p>':''}
 <div class="snapActions"><button autofocus onclick="$('dialog').close()">取消</button><button id="startRound" onclick="startNewRound()">确认开始新一局</button></div>`)
}
function startNewRound(){
 rememberSearch(null);
 senseConfirmed=false;
 stop();cancelGesture();hideTip();
 historyStack=[];selected=-1;pending=0;action='move';cardFilter=0;
 const openingCards=selectedRelayCards();
 s=startBoard({relay:s.relay,relayEnabled:s.relayEnabled,relayExcluded:s.relayExcluded,relayOpening:Object.keys(openingCards).map(Number),shop:{unset:true,only:true,budgeted:false,offers:{},pt:null},grid:cells.map(()=>0),deep:s.deep,objective:s.objective,pick:openingCards,roles:[],members:{},n:0},s.board);
 archive=[];volatileArchive=false;
 try{localStorage.removeItem(archiveKey);localStorage.removeItem(key)}catch{volatileArchive=true}
 for(const id of Object.keys(atlasLevels))delete atlasLevels[id];
 marking=false;qualityFilter=0;$('search').value='';$('progress').textContent='';
 $('dialog').close();render();$('catalog').scrollTop=0;
 toast(volatileArchive?'新一局已开始，浏览器存储清理失败':'新一局已开始')
}
// End layout history
function solverWorker(){
 const source=['data','attributes','roleCode','fit','engine','worker'].map(k=>$(k).textContent).join('\n');
 const url=URL.createObjectURL(new Blob([source],{type:'text/javascript'}));
 try{return new Worker(url)}finally{URL.revokeObjectURL(url)}
}
// A temporary initial-board view. Editing never changes the actual unlock path.
let requiredDraft=null,requiredCheck=null;
function editRequired(){
 if(worker||requiredDraft)return;
 cancelGesture();hideTip();
 requiredDraft=new Set(s.requiredCells);
 $('boardPane').classList.add('choosingCells');$('requiredEditor').hidden=false;
 for(const el of document.body.querySelectorAll('header,.layout>.left,.layout>.right,.planner,.center>.calc'))el.inert=true;
 const b=boards[s.board];
 $('requiredGrid').innerHTML=cells.map(i=>{
  const initial=b.open[i],special=b.special[i];
  return '<button class="tile '+(initial?'empty':'shut')+'" '+(initial?'disabled':'onclick="toggleRequired('+i+')"')+
   ' aria-label="'+xy(i)+(initial?' 初始格':'')+(special?' 特性格':'')+'"><small>'+xy(i)+'</small>'+
   (special?'<span class="requiredSpecial">△</span>':'')+'<b>'+(initial?'初始':'✓')+'</b></button>'
 }).join('');
 refreshRequired()
}
function refreshRequired(){
 requiredCheck?.terminate();requiredCheck=null;$('requiredDone').disabled=false;
 $('requiredGrid').querySelectorAll('button').forEach((btn,i)=>{
  if(!btn.disabled)btn.setAttribute('aria-pressed',String(requiredDraft.has(i)))
 });
 const base=planningBase(s),need=[...requiredDraft].filter(i=>!base.open[i]).length;
 $('requiredCount').textContent='必开格子 · '+requiredDraft.size;
 $('requiredInfo').textContent='△ 特性格 · 选中目标还需开 '+need+' 格，连接路径另计。含可重选格共可分配 '+base.expand+' 格。';
}
function toggleRequired(i){
 if(!requiredDraft||!cells.includes(i)||boards[s.board].open[i])return;
 if(requiredDraft.has(i))requiredDraft.delete(i);else requiredDraft.add(i);
 refreshRequired()
}
function clearRequired(){requiredDraft.clear();refreshRequired()}
function exitRequired(){
 requiredCheck?.terminate();requiredCheck=null;requiredDraft=null;
 $('boardPane').classList.remove('choosingCells');$('requiredEditor').hidden=true;
 for(const el of document.body.querySelectorAll('header,.layout>.left,.layout>.right,.planner,.center>.calc'))el.inert=false;
 $('requiredButton').focus?.()
}
function confirmRequired(){
 if(!requiredDraft||requiredCheck)return;
 const requiredCells=cells.filter(i=>requiredDraft.has(i));
 function save(error){
  exitRequired();
  if(requiredCells.join()!==s.requiredCells.join()){
   before();s.requiredCells=requiredCells;draw()
  }
  if(error)modal('<h3>当前没有可行方案</h3><p>'+esc(error)+'</p><p>已保存选择，原棋盘和额度未变。可调整条件后再自动排布。</p>');
  else toast(requiredCells.length?'已保存必开格子，自动排布时生效':'已清空必开格子')
 }
 if(!requiredCells.length)return save();
 const w=requiredCheck=solverWorker();
 $('requiredDone').disabled=true;$('requiredInfo').textContent='正在检查开格路径和阵容限制…';
 w.onmessage=e=>{if(w===requiredCheck)save(e.data.error)};
 w.onerror=()=>{if(w===requiredCheck){refreshRequired();$('requiredInfo').textContent='检查失败，请重试或取消。'}};
 w.postMessage({...s,requiredCells,checkOnly:true})
}
let senseConfirmed=false,skipSense=false;
const skipSenseKey='virtualring.skipSenseConfirm';
try{skipSense=localStorage.getItem(skipSenseKey)==='1'}catch{}
function confirmTeamSense(){
 const total=teamPerception(s),manual=s.teamSense!=null;
 const active=s.roles.reduce((sum,r)=>sum+r[2],0);
 const bench=(s.bench||[]).reduce((sum,name)=>sum+(s.members[name]?.actual?.[1]??0),0);
 const missing=teamNames().filter(name=>s.members[name]?.actual?.[1]==null);
 modal(`<section class="senseConfirm" aria-labelledby="senseTitle">
  <h3 id="senseTitle">确认队伍感知</h3>
  <p class="senseIntro">队伍感知会影响部分芯盒和心得卡的加星效果。</p>
  <div class="senseStats">
   <div class="senseMain"><span>本次使用 <small>${manual?'手动填写':'自动合计'}</small></span><strong>${total}</strong></div>
   <div class="senseParts">
    <div><span>上场感知</span><b>${active}</b></div>
    <div><span>替补感知</span><b>${bench}</b></div>
    ${manual?'<div><span>自动合计</span><b>'+(active+bench)+'</b></div>':''}
   </div>
  </div>
  ${!manual&&missing.length?'<p class="advancedWarning">'+missing.map(esc).join('、')+' 未填感知，按 0 计算。</p>':
   '<p class="senseTip">'+(manual?'已采用手填总和，不会重复叠加个人感知。':'请确认所有替补队员的感知都已计入。')+'</p>'}
  <div class="senseActions">
   <label><input id="skipSense" type="checkbox">以后不再提示</label>
   <button id="editSense">返回修改</button>
   <button id="acceptSense" class="primary" autofocus>确认并排布</button>
  </div>
 </section>`);
 $('editSense').onclick=()=>{
  $('dialog').close();$('teamSense').focus();$('teamSense').select()
 };
 $('acceptSense').onclick=()=>{
  senseConfirmed=true;
  if($('skipSense').checked){
   skipSense=true;
   try{localStorage.setItem(skipSenseKey,'1')}catch{}
  }
  $('dialog').close();run()
 }
}
function run(){
 if(requiredDraft)return;
 if(worker){
  if(worker.hasLayout)saveLayout();
  const message=worker.loopStatus?.();
  stop();
  if(message)$('progress').textContent=message+' · 手动停止，已保留当前最佳方案';
  return
 }
 if(!poolMode())return askPool();
 if(!s.n)return toast('请先加入队员并勾选至少一名上场人员');
 const {open:origin,steps:previous,expand:extra}=planningBase(s),opened=origin.filter(Boolean).length;
 if(!Object.keys(s.pick).length&&!extra)return toast('请先在心得卡库里选择卡片');
 const need=4*s.n+Math.max(s.pins.length,!extra&&Object.keys(s.pick).length?1:0);
 if(opened+extra<need)return toast('至少需要 '+need+' 格，请再增加 '+(need-opened-extra)+' 个可解锁格');
 if(!extra&&!valid(s))return toast('没有足够的 2×2 区域，请填写可解锁格数');

 if(!senseConfirmed&&!skipSense)return confirmTeamSense();
 marking=false;pending=0;showPicks();
 const initial=stats.total;before();action='move';draw();
 rememberSearch({input:snapshot(),result:null});
 const w=worker=solverWorker();
 const looping=s.deep==='loop',stars=s.objective==='stars';
 const goal=stars?'总星数优先':'角色收益优先';
 // One undo entry and one immutable input for the entire search. In particular,
 // a round must not spend the previous round's planned unlocks a second time.
 const input=trace.input.state;
 const scoreBenefits=looping&&!stars?makeScorer(input):null;
 let round=1,stale=0,best=-Infinity,baseline=-Infinity,elapsedTotal=0,scoredTotal=0;
 let lastOutcome='';
 function startRound(){
  baseline=best;
  const seed=round===1?1:(Math.random()*4294967295|0)||1;
  w.postMessage({...input,deep:'3',loopSeed:seed})
 }
 function loopStatus(){
  const outcome=round===1?'建立基线':best>baseline?'本轮已提升':'本轮暂无提升';
  const previous=lastOutcome?' · 上轮'+lastOutcome:'';
  return goal+' · 第 '+round+' 轮 · '+outcome+previous+' · 连续无提升 '+stale+'/2'+
    (stars&&w.hasLayout?' · 最佳 '+stats.total+' 星':'')
 }
 if(looping)w.loopStatus=loopStatus;
 historyButton();
 $('go').textContent='■　停止搜索';$('progress').textContent=looping?loopStatus():'正在生成合法排布…';
 w.onmessage=e=>{
  if(w!==worker)return;
  const d=e.data;
  if(d.error){stop();draw();$('progress').textContent=d.error;modal('<h3>无法完成排布</h3><p>'+esc(d.error)+'</p><p>已保留原棋盘。</p>');return}
  if(!matchesInventory(s,d.g)||!meetsTraits(s,d.g)){
   stop();toast('排布与已选卡片不一致，已保留原布局');draw();return
  }
  // Check every intermediate and final result before changing the live board.
  const moved=s.roles.findIndex((_,k)=>pinnedRole(s,k)!=null&&pinnedRole(s,k)!==d.pos?.[k]);
  if(moved>=0){
   stop();toast('已拦截排布，'+s.roles[moved][0]+' 必须固定在 '+xy(pinnedRole(s,moved)));return
  }
  const open=extra?d.open:s.open;
  if(!Array.isArray(open)||s.requiredCells.some(i=>!open[i])||!Array.isArray(d.pos)||!valid({...s,open},d.pos)||
     d.g.some((id,i)=>id&&(!open[i]||d.pos.some(p=>sq(p).includes(i))))){
   stop();toast('排布位置校验未通过，已保留原布局');return
  }
  // Compare the primary objective only. Star-mode tie breakers do not
  // count as an improvement, and never replace the best layout on a tie.
  // Compare raw utility so a star-only tie breaker cannot extend a fit loop.
  const value=!looping?0:stars?Math.floor(d.best/10000):scoreBenefits(d.g,d.pos,true).utility;
  if(looping&&!Number.isFinite(value)){stop();return toast('搜索评分异常，已保留当前方案')}
  const accept=!looping||value>best;
  if(extra){
   const route=unlockRoute(s.board,d.open,previous);
   if(!route.legal||route.steps.length!==previous.length+extra||origin.some((v,i)=>v&&!d.open[i])){
     stop();toast('开格路径校验未通过，保留原布局');return
   }
   if(accept){s.steps=route.steps;s.planned=route.steps.slice(previous.length);s.open=d.open;s.expand=0}
  }
  if(looping){
   if(accept){
    best=value;s.grid=d.g;s.pos=d.pos;w.hasLayout=true;
    rememberSearch({...trace,result:snapshot(),elapsed:elapsedTotal+d.elapsed,scored:scoredTotal+d.n,complete:false});
    draw();library()
   }
   if(!d.done){
    $('progress').textContent=loopStatus()+' · '+d.elapsed.toFixed(1)+' / 3 秒';
    return
   }
   // Count completed rounds, never intermediate progress messages.
   if(round>1)stale=best>baseline?0:stale+1;
   elapsedTotal+=d.elapsed;scoredTotal+=d.n;
   const summary=loopStatus().replace('本轮暂无提升','本轮未提升');
   if(stale>=2){
    rememberSearch({...trace,elapsed:elapsedTotal,scored:scoredTotal,complete:true});
    saveLayout();stop();
    $('progress').textContent=summary+' · 连续两轮未提升，自动停止';
    return
   }
   lastOutcome=round===1?'建立基线':best>baseline?'有提升':'未提升';
   round++;
   $('progress').textContent=loopStatus();
   startRound();
   return
  }
  const changed=!!extra||s.grid.join()!=d.g.join()||s.pos.join()!=d.pos.join();
  s.grid=d.g;s.pos=d.pos;
  if(changed||d.done||!w.hasLayout)rememberSearch({...trace,result:snapshot(),elapsed:d.elapsed,scored:d.n,complete:!!d.done});
  w.hasLayout=true;
  if(d.done){saveLayout(d.backup);stop()}
  if(changed||d.done){draw();library();}
  const status=stars&&d.done
   ?(d.upper===stats.total?'总星数已证最优':'限时最佳 · 理论上限 '+d.upper+' 星 · 最多差 '+(d.upper-stats.total)+' 星')
   :d.done?(d.exact?'已遍历 · 推荐布局':'限时搜索 · 推荐布局'):(d.exact?'穷举中':'搜索中');
  const elapsed=d.elapsed.toFixed(1)+' 秒';
  const phase=d.warming?'穷举前快速选优':d.exact?'穷举中 · '+d.branches.toLocaleString()+' 个分支':
   d.repairs?'局部重排 '+d.repairs.toLocaleString()+' 次':d.restarts?'已换起点 '+d.restarts+' 次':'搜索中';
  const progress=d.exact||d.warming?elapsed:d.elapsed.toFixed(1)+' / '+s.deep+' 秒';
  $('progress').textContent=d.done
   ?goal+' · '+status+' · 已评分 '+d.n.toLocaleString()+' 次 · '+elapsed+' · 星数 '+(stats.total>=initial?'+':'')+(stats.total-initial)+(stars?'':' · 下方查看角色收益')
   :phase+' · '+progress+(stars?' · 最佳 '+stats.total+' 星 · 上限 '+d.upper+' 星':' · 已评分 '+d.n.toLocaleString()+' 次')+
    (d.stalled>=2?' · '+Math.floor(d.stalled)+' 秒未提升':'')
 };
 w.onerror=e=>{stop();draw();toast('计算异常，请检查浏览器是否允许本地 Worker')};
 if(looping)startRound();else w.postMessage(s)
}
document.addEventListener('keydown',e=>{if(e.key==='Escape'){if(requiredDraft)return exitRequired();cancelGesture();pending=0;selected=-1;library();draw()}});
bindPanel();
leftView(false);rightView(false);render();
function showStart(){
 modal(`<section class="start-notice">
 <h3>自动排布设置</h3><div class="releaseBox" id="startRelease" ${latestRelease?'':'hidden'}>${releaseBox()}</div>
 <section aria-labelledby="goalHeading">
  <h4 id="goalHeading"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/></svg>排布目标</h4>
  <div class="goalChoices">
   <label><input type="radio" name="goal" value="fit" ${s.objective==='fit'?'checked':''} onchange="chooseObjective(this.value)"><strong>角色收益优先</strong><span>优先匹配战斗风格、相邻属性加成和心得卡特性，总星数可能稍低。无法保证在给定时间内找到角色实际收益最大的排布，结果仅供参考。</span></label>
   <label><input type="radio" name="goal" value="stars" ${s.objective==='stars'?'checked':''} onchange="chooseObjective(this.value)"><strong>总星数优先</strong><span>优先提高总星数，同星时优先避开塔菲两种塔风格旁的闪避卡，再比较特性种类和相邻关系。无法保证在给定时间内找到实际总星数最高的排布，结果仅供参考。</span></label>
  </div>
  <p>角色收益模式下，未选风格时均衡评分，未填属性时使用参考值。</p>
 </section>
 <section aria-labelledby="shopHeading">
  <h4 id="shopHeading"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 11v10h16V11M3 8l2-5h14l2 5v1a3 3 0 0 1-6 0 3 3 0 0 1-6 0 3 3 0 0 1-6 0zM9 21v-6h6v6"/></svg>规划模式<span class="trialFlag">商店规划测试中</span></h4>
  ${planCards()}
 </section>
 <div class="startFooter"><strong>限时搜索不能保证最优解</strong>。建议先跑 3 秒，保存满意的方案后重置再试，或用 60 秒深入搜索。15 秒和强制穷举不一定更好。详见「公告与指南」，更多功能请看「高级选项」。</div>
 ${feedbackNote}
 <label class="noticeSkip"><input type="checkbox" ${hideStart?'checked':''} onchange="setStartHidden(this.checked)">下次不再显示开局提示</label>
 <button class="primary" autofocus onclick="$('dialog').close()">开始使用</button>
</section>`);
}
let hideStart=false;
function setStartHidden(value){
 hideStart=value;
 try{localStorage.setItem('virtualring.hideStart',value?'1':'0')}catch{}
}
try{hideStart=localStorage.getItem('virtualring.hideStart')==='1'}catch{}
if(!hideStart)showStart();

const traceKey='virtualring.lastSearch.v1';
let trace=null,importDraft=null;
function rememberSearch(next){
 trace=next;
 try{if(next)localStorage.setItem(traceKey,JSON.stringify(next));else localStorage.removeItem(traceKey)}catch{}
}
function snapshot(){
 return JSON.parse(JSON.stringify({state:s,options:{guard:guardEnabled,drag:dragUnlock,reset:{...resetPrefs}}}))
}
function exportData(){
 return {format:'virtualCircle-Helper',version:1,appVersion,created:new Date().toISOString(),current:snapshot(),search:trace}
}
function downloadConfig(){
 const blob=new Blob([JSON.stringify(exportData(),null,2)],{type:'application/json'});
 const url=URL.createObjectURL(blob),a=document.createElement('a');
 a.href=url;a.download='芯盒配置-'+appVersion+'-'+Date.now()+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),10000)
}
function validateFrame(frame){
 const {state:x,options:o}=frame;
 const require=ok=>{if(!ok)throw Error('配置内容不完整')};
 const list=(a,test)=>Array.isArray(a)&&a.every(test);
 const nat=n=>Number.isSafeInteger(n)&&n>=0;
 const record=v=>v&&typeof v==='object'&&!Array.isArray(v);
 require(record(x)&&record(x.members)&&record(x.rolePins)&&record(x.shop?.offers||{})&&['stars','fit'].includes(x.objective));
 require([o.guard,o.drag,...Object.keys(resetPrefs).map(k=>o.reset[k])].every(v=>typeof v==='boolean'));
 require(!x.shop||record(x.shop.offers)&&Object.keys(x.shop.offers).every(id=>Object.hasOwn(x.pick,id)));
 check(x);
 const names=x.roles.map(r=>r[0]).concat(x.bench||[]);
 require(list(x.bench||[],n=>typeof n==='string')&&names.length<=teamLimit&&new Set(names).size===names.length&&names.every(n=>Object.hasOwn(x.members,n)));
 require(list(x.teamOrder||[],n=>typeof n==='string'&&Object.hasOwn(roster,n)));
 for(const [name,m] of Object.entries(x.members)){
  require(Object.hasOwn(roster,name)&&record(m)&&(!m.styleId||memberStyle(name,m)));
  require(m.actual==null||list(m.actual,v=>v==null||nat(v)&&v<=9999)&&m.actual.length===3);
  require(m.base==null||list(m.base,v=>nat(v)&&v<=999999)&&m.base.length===8)
 }
 require(x.roles.every(([name,...a])=>a.every((v,i)=>v===(x.members[name].actual?.[i]??0))));
 require([x.teamSense,x.otherSense].every(v=>v==null||nat(v)));
 require(list(x.stockOrder||[],v=>nat(v))&&list(x.must||[],v=>nat(v)&&cards[v]?.battle&&Object.keys(x.pick).some(id=>baseId(id)===v)));
 for(const a of [x.steps,x.planned||[],x.pins,x.requiredCells])require(list(a,i=>cells.includes(i))&&new Set(a).size===a.length);
 require(x.pins.every(i=>x.grid[i])&&Object.entries(x.rolePins).every(([name,i])=>cells.includes(i)&&x.pos[x.roles.findIndex(r=>r[0]===name)]===i));
 const route=unlockRoute(x.board,x.open,x.steps);
 require(route.legal&&route.steps.join()===x.steps.join()&&(x.planned||[]).every(i=>x.steps.includes(i))&&nat(x.expand)&&x.expand+x.open.filter(Boolean).length<=36);
 require(!x.shop?.only||!x.grid.some(id=>x.shop.offers[id]));
 return frame
}
function readConfig(raw){
 const data=JSON.parse(raw);
 if(data.format!=='virtualCircle-Helper'||data.version!==1)throw Error();
 validateFrame(data.current);
 if(data.search){
  validateFrame(data.search.input);
  if(data.search.result)validateFrame(data.search.result)
 }
 return data
}
function configMenu(){
 if(worker||requiredDraft)return toast('请先结束搜索或完成必开格子选择');
 importDraft=null;
 modal('<section class="usageGuide"><h3>导入 / 导出配置</h3><p>导出当前棋盘、角色属性、卡池、预算、固定位置、必选条件和高级选项。若本局运行过搜索，也会附带最近一次搜索的输入及可用结果。不会包含截图或浏览器历史。</p><button class="primary" onclick="downloadConfig()">导出配置文件</button><h4>从文件恢复</h4><input type="file" accept=".json,application/json" onchange="previewConfig(this.files[0])"><div id="configPreview" role="status"></div><p>导入会替换当前配置与高级选项，请先导出备份。限时重跑可能得到不同结果。</p>'+feedbackNote+'</section>')
}
async function previewConfig(file){
 const target=$('configPreview');importDraft=null;target.textContent='';
 if(!file)return;
 try{
  if(file.size>4000000)throw Error();
  const data=readConfig(await file.text());
  if(target!==$('configPreview'))return;
  importDraft=data;
  target.innerHTML='<p>配置来源版本：'+(typeof data.appVersion==='string'?esc(data.appVersion):'未记录')+'</p>'+[['current','当前棋盘'],['input','上次搜索前'],['result','上次搜索结果']].map(([key,label])=>{
   const x=(key==='current'?data.current:data.search?.[key])?.state;
   return x?'<button class="configRow" onclick="restoreConfig(\''+key+'\')"><strong>恢复'+label+'</strong><span>'+esc(boards[x.board].name)+' · '+x.n+' 人 · '+Object.keys(x.pick).length+' 张 · '+(x.objective==='stars'?'总星数':'角色收益')+'</span></button>':''
  }).join('')
 }catch{target.textContent='无法读取，请选择本工具导出的完整 JSON 配置文件。'}
}
function restoreConfig(which){
 const frame=which==='current'?importDraft.current:importDraft.search[which];
 const {state,options}=frame;
 before();cancelGesture();hideTip();s=state;marking=false;action='move';senseConfirmed=false;
 for(const k of Object.keys(resetPrefs))setResetPref(k,options.reset[k]);
 guardEnabled=options.guard;dragUnlock=options.drag;
 try{localStorage.setItem(guardKey,guardEnabled?'1':'0');localStorage.setItem(dragUnlockKey,dragUnlock?'1':'0')}catch{}
 rememberSearch(importDraft.search?JSON.parse(JSON.stringify(importDraft.search)):null);
 importDraft=null;$('dialog').close();leftView(!!s.shop?.budgeted);rightView(false);render();persist();toast('已恢复配置')
}
try{
 const savedTrace=JSON.parse(localStorage.getItem(traceKey));
 if(savedTrace){validateFrame(savedTrace.input);if(savedTrace.result)validateFrame(savedTrace.result);trace=savedTrace}
}catch{}
if(typeof location!=='undefined'&&location.protocol==='file:'&&typeof fetch==='function'&&typeof AbortController==='function')checkUpdates();


function setupTheme() {
 const button = document.getElementById('themeToggle');
 const root = document.documentElement;
 const system = matchMedia('(prefers-color-scheme: dark)');
 function sync() {
  const dark = root.dataset.theme ? root.dataset.theme === 'dark' : system.matches;
  button.setAttribute('aria-pressed', String(dark));
  button.title = dark ? '切换到浅色模式' : '切换到深色模式';
 }
 button.onclick = () => {
  root.dataset.theme = button.getAttribute('aria-pressed') === 'true' ? 'light' : 'dark';
  try { localStorage.setItem(themeKey, root.dataset.theme); } catch {}
  sync();
 };
 system.addEventListener('change', sync);
 sync();
}
if (typeof matchMedia === 'function') setupTheme();
