const $=id=>document.getElementById(id), tags=['全部','格挡','闪避','会心','破招'],ranks=['','绿','蓝','紫','橙'];
const colors=[[],['#369772','#d9f5e6','#145941'],['#3189cd','#d9edff','#195d91'],['#8761da','#ebe1ff','#5433a4'],['#dc8429','#ffebc9','#9a500b']];
const color=c=>'--tone:'+colors[c.rank][0]+';--wash:'+colors[c.rank][1]+';--txt:'+colors[c.rank][2];
const art=[
'<path d="M11 18 34 28 50 24 66 28 89 18 80 54 88 65 64 72 50 94 36 72 12 65 20 54Z" fill="#fff"/><path fill="#dacaff" d="M11 18 35 40 20 54ZM89 18 65 40 80 54ZM20 54 50 67 80 54 64 72 50 94 36 72Z"/><path fill="#48288b" d="M16 25 33 39 22 47ZM84 25 67 39 78 47ZM24 52 42 57 45 64 32 60ZM76 52 58 57 55 64 68 60ZM44 75H56L50 82Z"/><path fill="#9770fb" d="M50 24 58 42 50 57 42 42Z"/>',
'<path fill="white" d="M3 33 33 44 45 59 49 26 59 15 79 23 61 26 58 53 96 28 78 65 52 73 16 86 33 66Z"/><path fill="#99eaff" d="M3 33 45 59 33 66ZM58 53 96 28 52 73 38 62ZM52 73 16 86 37 68Z"/><path fill="#14568e" d="M59 15 79 23 63 22ZM52 73 60 54 78 65Z"/><path fill="#d7f9ff" d="M58 54 42 35 20 11 33 44 45 59Z"/>',
'<path fill="#fff" d="M10 18 36 35 50 30 64 35 90 18 86 56 70 79 50 90 30 79 14 56Z"/><path fill="#ffb8d3" d="M10 18 36 35 22 49ZM90 18 64 35 78 49ZM14 56 49 75 86 56 70 79 50 90 30 79Z"/><path fill="#9b2763" d="M16 44 44 53 50 64 56 53 84 44 69 66 54 65 50 75 46 65 31 66Z"/><path fill="#ffe99d" d="M50 27 57 42 50 51 43 42ZM26 51 41 56 39 61 33 60ZM74 51 59 56 61 61 67 60Z"/>'];
const icons=['','M16 2 29 7 27 19 22 26 16 30 10 26 5 19 3 7ZM16 7 8 10 10 18 16 25Z','M1 12 24 3 17 14 31 12 9 30 14 18 3 21 9 14ZM4 25 10 22 6 28Z','M16 1 21 11 31 16 21 21 16 31 11 21 1 16 11 11ZM16 10 10 16 16 22 22 16ZM3 3 9 5 5 9ZM29 29 23 27 27 23Z','M29 2 27 11 15 22 19 26 16 29 10 23 4 30 1 27 8 20 3 15 6 12 10 16ZM2 3 10 5 15 10 11 14ZM20 20 24 16 30 22 27 25Z'];
function icon(t){return '<svg class="symbol" viewBox="0 0 32 32"><path fill="currentColor" fill-rule="evenodd" d="'+icons[t]+'"/></svg>'}
const lockSvg='<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3M12 14v3"/></svg>';
const esc=t=>String(t).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const xy=i=>'ABCDEF'[i%6]+(1+Math.floor(i/6));
const rules={'三角进攻':'芯盒逻辑每满 240，闪避、会心卡 +1★，逻辑最多为每张卡加 5★。上阵 3 人时，同时相邻至少 2 名角色的卡再 +10★，援助增伤 +20%。','区域骑士':'全队感知每满 300，格挡、破招卡 +1★。每张最多 +5★。恰好 2 人时，特性格上的卡再 +4★。角色占用特性格时驻场增伤 +20%。','村好剑':'相邻角色最高意志每满 200，该卡 +1★。至少 2 人时，2 号位首次登场后全队驻场增伤 +15%。总星数达到 50 时，1 号位克制对手后，对应属性在对抗结束后 +25%。','聚光灯':'只上阵 1 人。角色意志每满 200，相邻卡 +1★。每星共加 2 攻击、30 抗压和 0.1% 驻场增伤。','合锋破阵':'队伍感知每满 300，会心、破招卡各 +1★，感知最多加 5★。上阵 3 人时，邻接角落角色的卡额外 +5★。总星数达到 100 后，每星额外加 3 抗压和 0.1% 驻场增伤。'};
rules['聚光灯++']=rules['聚光灯'];
function demo(){
 const pos=[14,24,4],grid=cells.map(()=>0),open=cells.map(i=>![0,1,6,7,12,23,28,29,33,34,35].includes(i));
 const pick={92101:5,92102:3,92201:5,92303:5,92401:4,92402:4,93101:6,93102:6,93205:5,93301:4,93403:6,94301:7,94402:5};
 [2,3,8,9,18,13,16,17,19,22,26,27,32].forEach((j,k)=>grid[j]=[92402,92401,92303,94301,93301,92101,93403,92201,93101,94402,93205,93102,92102][k]);
 return {board:13001,n:3,roles:[['星瞳',500,420,350],['七海',400,360,500],['扇宝',320,450,300]],pick,grid,pos,open,pins:[],rolePins:{},fixed:false,limit:0,deep:'3',label:'示例 · 可编辑'}
}
function startBoard(state,id){
 state.expand=0;state.planned=[];state.board=Number(id);state.open=boards[id].open.slice();state.steps=[];
 state.pins=[];state.rolePins={};state.fixed=false;state.grid.fill(0);
 syncTeam(state,state.roles.slice(0,boards[id].max).map(r=>r[0]));
 state.pos=roleSets(state,false)[0]||[];state.label='初始布局';
 return state
}
let s=startBoard({...demo(),pick:{},roles:[],members:{},n:0},13001),cardFilter=0,action='move',selected=-1,worker=null,historyStack=[],stats,toastTimer,pending=0;
const key='virtualring.box.v1';
function check(x){
 const num=(n,max)=>Number.isInteger(n)&&n>=0&&n<=max;
 if(!Object.hasOwn(boards,x.board)||!Number.isInteger(x.board)||!num(x.n,boards[x.board].max)||x.n<0||!num(x.limit,32)||!['3','15','60','all'].includes(x.deep)||typeof x.fixed!=='boolean'||!Array.isArray(x.roles)||x.roles.length!==x.n||!x.roles.every(r=>Array.isArray(r)&&r.length===4&&typeof r[0]==='string'&&r[0].length<=8&&r.slice(1).every(n=>num(n,9999))))throw Error();
 if(!Array.isArray(x.open)||x.open.length!==36||!x.open.every(b=>typeof b==='boolean')||!Array.isArray(x.grid)||x.grid.length!==36||!Array.isArray(x.pos)||x.pos.length&&(x.pos.length>x.n||!valid({...x,n:x.pos.length}))||!x.pick||Array.isArray(x.pick)||typeof x.pick!=='object'||!Object.keys(x.pick).every(id=>Number.isSafeInteger(+id)&&+id>0&&String(+id)===id&&Object.hasOwn(cards,baseId(id))&&num(x.pick[id],9)&&x.pick[id]>0))throw Error();
 const ids=x.grid.filter(Boolean);
 if(new Set(ids).size!==ids.length||ids.length>(x.limit||36)||!x.grid.every((v,i)=>v===0||Number.isInteger(v)&&x.pick[v]&&x.open[i]&&!x.pos.flatMap(sq).includes(i)))throw Error();
 return x
}
try{let saved=JSON.parse(localStorage.getItem(key));if(saved){
 if(saved.board===13003)saved.board=13009;
 if(!Number.isSafeInteger(saved.teamSense)||saved.teamSense<0)saved.teamSense=null;
 saved.pins=cells.filter(i=>saved.grid[i]&&Array.isArray(saved.pins)&&saved.pins.includes(i));
 const legacy=!saved.members;
 saved.rolePins??={};
 if(saved.fixed){
  saved.pos.forEach((p,k)=>saved.rolePins[saved.roles[k][0]]=p);
  saved.fixed=false
 }
 s=check(importTeam(saved));
 if(legacy&&!valid(s))repair();
 const route=unlockRoute(s.board,s.open,s.steps);
 s.steps=route.steps;
 if(!route.legal){
  s.open=route.open;repair();s.label='已校正锁格';
  setTimeout(()=>toast('已补回初始格并关闭孤立格，持有的卡片已保留'),0)
 }
}}catch{}
function persist(){try{localStorage.setItem(key,JSON.stringify(s))}catch{}}
function toast(t){clearTimeout(toastTimer);$('toast').textContent=t;toastTimer=setTimeout(()=>$('toast').textContent='',3200)}
function stop(){if(worker){worker.terminate();worker=null;s.label='已停止 · 当前最佳';$('state').textContent=s.label;persist();$('go').textContent='✦　自动排布';$('progress').textContent='已停止，保留当前最好摆法'}}
function before(){pending=0;stop();historyStack.push(JSON.stringify(s));if(historyStack.length>35)historyStack.shift();s.label='手动配置';selected=-1;$('progress').textContent='优先总星数，其次特性格与相邻关系'}
function undo(){pending=0;if(!historyStack.length)return;stop();s=JSON.parse(historyStack.pop());selected=-1;$('progress').textContent='已撤销';render()}
function resetDemo(){before();s=importTeam(demo());s.steps=unlockRoute(s.board,s.open).steps;action='move';cardFilter=0;$('only').checked=false;$('quality').value='0';$('search').value='';render()}
function repair(){
 s.pins=s.pins.filter(i=>s.open[i]&&s.pick[s.grid[i]]);
 if(!valid(s)){
  const full=roleSets(s,false)[0];
  if(full)s.pos=full;
  else if(!Object.keys(s.rolePins).length||!valid({...s,n:s.pos.length}))s.pos=[]
 }
 if(!s.pos.length)s.fixed=false;
 const used=s.pos.flatMap(sq);let n=s.pins.length;
 s.grid=s.grid.map((v,i)=>s.pins.includes(i)?v:v&&s.pick[v]&&s.open[i]&&!used.includes(i)&&++n<=(s.limit||36)?v:0)
}
function changeBoard(id){
 before();startBoard(s,id);action='move';render();toast('已切换到新芯盒的初始格，持有卡片已保留')
}
function setOpen(all){
 before();s.expand=0;s.planned=[];
 if(all){
  const route=unlockRoute(s.board,cells.map(()=>true),s.steps);
  s.open=route.open;s.steps=route.steps;repair()
 }else{
  startBoard(s,s.board);action='move';toast('已回到初始格，卡片留在候选区')
 }
 render()
}
function syncTeam(state,names){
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
 if(index<0&&names.length>=boards[s.board].max)return toast('当前芯盒最多上阵 '+boards[s.board].max+' 人，请先点选一名已上阵角色下阵');
 before();
 if(index>=0){delete s.rolePins[name];names.splice(index,1);s.pos.splice(index,1)}
 else names.push(name);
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
 before();const row=s.roles[k];
 const m=s.members[row[0]];
 m.actual??=[null,null,null];
 m.actual[j-1]=e.value===''?null:clamp(e.value);
 row[j]=m.actual[j-1]??0;
 e.value=m.actual[j-1]??'';
 draw()
}
function drawTeam(){
 const max=boards[s.board].max;
 $('teamCount').textContent=s.n+' / '+max;
 $('pool').innerHTML=Object.keys(roster).map(name=>{
  const k=s.roles.findIndex(r=>r[0]===name);
  return `<button aria-pressed="${k>=0}" onclick="toggleMember('${name}')">${name}</button>`
 }).join('');

 $('players').innerHTML=s.roles.map(([name],k)=>{
  const m=s.members[name];
  return `<section class="member"><div class="line"><b>${name}</b><button title="填写未加成的战斗面板" onclick="editBase(${k})">战斗属性 ✎</button></div>
   <div class="training">${[3,1,2].map((j,i)=>{const a=['意志','逻辑','感知'][i];return `<label>${a}<input aria-label="${name}${a}" type="number" min="0" max="9999" placeholder="未填" value="${m.actual?.[j-1]??''}" onchange="editRole(${k},${j},this)"></label>`}).join('')}</div>
</section>`
 }).join('')||'<p>点击角色上阵，再点一次下阵。</p>'
}
function controls(){
 $('presets').innerHTML='<select aria-label="芯盒预设" onchange="changeBoard(this.value)">'+[false,true].map(pvp=>'<optgroup label="'+(pvp?'PVP':'PVE')+'">'+Object.keys(boards).filter(k=>(k>=14000)===pvp).map(k=>'<option value="'+k+'" '+(k==s.board?'selected':'')+'>'+boards[k].name+' · '+(pvp?'PVP':'PVE')+'</option>').join('')+'</optgroup>').join('')+'</select><button aria-label="芯盒加星规则" onclick="modal(\'<h3>'+boards[s.board].name+' · 加星规则</h3>'+rules[boards[s.board].name]+'\')">?</button>';
 $('presets').querySelector('select').title=rules[boards[s.board].name];
 $('presets').querySelector('button').title=rules[boards[s.board].name];
 drawTeam();
 $('teamSense').value=s.teamSense??'';
 $('limit').value=s.limit||'';$('deep').value=s.deep
}
const clamp=(n,max=9999)=>Math.min(max,Math.max(0,Math.floor(+n||0)));

$('teamSense').oninput=e=>{
 const value=e.target.value===''?null:clamp(e.target.value,Number.MAX_SAFE_INTEGER);
 if((s.teamSense??null)===value)return;
 before();s.teamSense=value;draw()
};
$('teamSense').onchange=e=>{e.target.value=s.teamSense??''};
$('limit').onchange=e=>{
 const limit=clamp(e.target.value,32);
 if(limit&&limit<s.pins.length){e.target.value=s.limit||'';return toast('上限不能低于已固定的卡片数')}
 before();s.limit=clamp(e.target.value,32);repair();render()}
$('deep').onchange=e=>{stop();s.deep=e.target.value;persist()}
function expansionHint(){
 const opened=s.open.filter(Boolean).length,remaining=36-opened;
 const input=$('expand');
 input.max=remaining;input.disabled=!remaining;
 const n=clamp(input.value,remaining);
 $('expandNote').textContent=!remaining?'全部格子已解锁':n?'已开 '+opened+' 格，规划后共 '+(opened+n)+' 格，最多放 '+Math.max(0,opened+n-4*s.n)+' 张卡':'填剩余开格次数，留空只用已开格';
}
$('expand').oninput=e=>{stop();s.expand=clamp(e.target.value,36-s.open.filter(Boolean).length);expansionHint();persist()};
$('expand').onchange=e=>{e.target.value=s.expand||''};
function mode(m){pending=0;action=m;selected=-1;draw()}
function render(){controls();library();draw()}
function draw(){
 hideTip();
 $('board').classList.toggle('moving',action==='move');
 stats=makeScorer(s)(s.grid,s.pos,true);
 const b=boards[s.board],used=s.pos.flatMap(sq),open=s.open.filter(Boolean).length;
 $('state').textContent=s.label;$('undo').disabled=!historyStack.length;
 $('teamSense').placeholder=s.teamSense==null?'估算 '+stats.sense:'全队总和';
 $('attr').innerHTML='<span>芯盒逻辑 <b>'+stats.logic+'</b></span><span>队伍感知'+(s.teamSense==null?'（按上阵估算）':'')+' <b>'+stats.sense+'</b></span>';
 $('bname').textContent=b.name;$('unlocks').textContent=(s.board>=14000?'PVP':'PVE')+'　·　已解锁 '+open+' / 36';
 $('total').innerHTML='<span>总星数</span>★ '+(valid(s)?stats.total:'—');
 $('used').textContent='心得卡 '+stats.rows.length+' / '+Math.min(s.limit||36,Math.max(0,open-4*s.n));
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
  const cls=isRole?'role':shut?'shut':c?'filled':'empty';
  let style='grid-area:'+((i/6|0)+1)+'/'+(i%6+1)+'/span '+(isRole?2:1)+'/span '+(isRole?2:1)+';';
  let inner=shut?lockSvg:sp?'◇':'＋',title=xy(i)+' '+(sp?'特性格 ':'');
  if(isRole){
   style+='--hi:'+['#986afe','#41badb','#ef75ad'][role]+';--lo:'+['#5734b9','#235db4','#a73777'][role];
   title='';inner='<span class="idx">0'+(role+1)+'</span><svg class="art" viewBox="0 0 100 100">'+art[role]+'</svg><span class="powerBadge">战力 '+(playerDetails(role).power??'—')+'</span><strong>'+esc(s.roles[role][0])+'</strong>'
  }else if(c){
   style+=color(c);title+=copyLabel(id)+' · 基础 ★'+s.pick[id]+' · '+c.desc;
   const family=copies(baseId(id));
   inner=(family.length>1?'<small class="copybadge">#'+(family.indexOf(id)+1)+'</small>':'')+icon(c.tag)+'<span class="title">'+c.name+'</span><div class="score">'+stats.rows.find(t=>t.i===i).score+'</div>'+(sp?flag:'')
  }else title+=shut?'未解锁':'空格';
  let reach='';
  if(shut&&canUnlock(s.open,i)){
   reach=' unlockable';inner='＋';title=xy(i)+' 点击解锁'+(sp?' · 特性格':'')
  }else if(shut)title=xy(i)+(sp?' 特性格':'')+' 需要先解锁上下左右任一格';
  if(s.pins.includes(i)||(isRole&&pinnedRole(s,role)===i)){inner+='<span class="pinned">'+lockSvg+'</span>';title='已固定 · '+title}
  if(sp&&!isRole&&!c)inner=specialMark+'<span class="cell-status">'+inner+'</span>';
  return '<button class="tile '+cls+reach+(sp?' special':'')+(selected===i?' sel':'')+'" style="'+style+'" title="'+title+'" data-i="'+i+'" draggable="false" onclick="clickCell('+i+')">'+inner+'</button>'
 }).join('');
 $('expand').value=s.expand||'';expansionHint();
 $('planRoute').hidden=!s.planned?.length;
 if(s.planned?.length){
  const mini=cells.map(i=>{
   const step=s.planned.indexOf(i)+1;
   return '<span title="'+xy(i)+'" class="'+(step?'next':s.open[i]?'prior':'')+'">'+(step||'')+'</span>'
  }).join('');
  $('planRoute').innerHTML='<div class="miniRoute" aria-hidden="true">'+mini+'</div><div><b>本次开格顺序 · '+s.planned.length+' 格</b><div>'+s.planned.map(xy).join(' → ')+'</div><small>浅色为原已开格，按数字顺序解锁</small></div>'
 }
 $('route').hidden=!s.steps.length;
 $('route').querySelector('summary').textContent='开格顺序 · '+s.steps.length+' 步';
 $('steps').textContent='初始格：'+cells.filter(i=>b.open[i]).map(xy).join('、')+(s.steps.length?'。随后：'+s.steps.map(xy).join(' → '):'');
 $('hint').textContent=action==='pin'?'点击角色或心得卡固定位置，再点一次解除':!valid(s)?'角色需要 2×2 空间，请点绿色 ＋ 或填写可解锁格数后自动排布。':pending?'待上阵：'+copyLabel(pending)+'，点击空格或替换在场卡片。':selected>=0?'点击目标格移动或交换，再点原格取消。也可按住直接拖动。':'点绿色 ＋ 开格 · 拖动角色或心得卡换位 · 点错可撤销';
 $('summary').innerHTML=Object.entries({'基础星':stats.base,'卡片联动':stats.cardSum,'芯盒与人数':stats.extra+3*s.pos.length,'封顶扣除':stats.overflow,'特性格卡':stats.feat,'同接加成':stats.audience}).map(([k,v])=>'<div>'+k+'<b>'+v+'</b></div>').join('');
 const row=stats.rows.find(r=>r.i===selected);
 $('inspect').innerHTML=row?'<b>'+copyLabel(row.id)+' · '+xy(row.i)+'　★ '+row.score+'</b> <button onclick="togglePin('+row.i+')">'+(s.pins.includes(row.i)?'解除固定':'固定位置')+'</button> '+(s.pins.includes(row.i)?'':'<button onclick="removeAt('+row.i+')">撤下</button>')+'<br>'+cards[baseId(row.id)].desc+'<br>基础 '+row.star+'　'+row.trace.map(([j,v])=>(j===row.i?'自身':copyLabel(s.grid[j]))+' +'+v).join('　')+'　芯盒 +'+row.bonus+(row.raw>row.score?'　封顶扣除 '+(row.raw-row.score):'')+adjacentStats(row):action==='pin'?'角色固定后占用的四格都会保留。'+(pinCount?' <button onclick="before();s.pins=[];s.rolePins={};repair();render()">全部解除</button>':''):'';
 $('breakdown').innerHTML=stats.rows.map(r=>'<div class="line" onclick="mode(\'move\');clickCell('+r.i+')"><b>'+xy(r.i)+' '+copyLabel(r.id)+'</b><span>'+r.star+' 基础 + '+(r.raw-r.bonus-r.star)+' 联动 + '+r.bonus+' 芯盒'+(r.raw>r.score?' − '+(r.raw-r.score):'')+' = ★ '+r.score+'</span></div>').join('')+'<p>每名角色额外 +3★，共 '+s.pos.length*3+'★。相邻角色的卡片 '+stats.linked+' 张，共 '+stats.touch+' 对相邻关系。</p>';
 persist()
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
function removeAt(i){if(s.pins.includes(i))return pinWarning();before();s.grid[i]=0;draw();library()}
function clickCell(i){
 stop();
 const ri=s.pos.indexOf(i);
 if(!s.open[i]){
  if(!canUnlock(s.open,i))return toast('只能解锁与已开格上下左右相邻的格子');
  before();s.planned=[];if(s.expand)s.expand--;
  s.open[i]=true;s.steps.push(i);repair();render();return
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
 const from=selected,r=s.pos.indexOf(from);
 if(r>=0){
  const pos=s.pos.slice();pos[r]=i;
  if(ri>=0)pos[ri]=from;
  if(!valid(s,pos))return toast('角色不能重叠、跨入锁格或覆盖已固定的位置');
  const displaced=sq(i).filter(j=>s.grid[j]).map(j=>s.grid[j]);
  before();s.pos=pos;
  if(ri<0){for(const j of sq(i))s.grid[j]=0;for(const j of sq(from))if(!sq(i).includes(j)&&displaced.length)s.grid[j]=displaced.shift()}
 }else{
  if(ri>=0)return toast('请先选择角色，再把角色移到目标格');
  before();[s.grid[i],s.grid[from]]=[s.grid[from],s.grid[i]]
 }
 render()
}
// Pointer capture keeps the move alive across nested SVGs and gaps between cells.
let gesture=null,ignoreClick=false;
function cancelGesture(){
 if(!gesture)return;
 gesture.ghost?.remove();
 gesture.mark?.remove();
 gesture.node.classList.remove('lifted');
 document.body.classList.remove('dragging');gesture=null
}
function canLand(from,to){
 if(to<0||to>=36||!s.open[to]||s.pins.includes(to)||s.pins.includes(from))return false;
 const ri=s.pos.indexOf(from),other=s.pos.indexOf(to);
 if(ri<0)return !s.pos.flatMap(sq).includes(to)&&
    (from>=0||s.grid[to]||!s.limit||s.grid.filter(Boolean).length<s.limit);
 const pos=s.pos.slice();pos[ri]=to;
 if(other>=0)pos[other]=from;
 return valid(s,pos)
}
function placeReserve(uid,to){
 if(!s.pick[uid]||s.grid.includes(uid))return;
 if(s.pins.includes(to))return pinWarning();
 if(!valid(s)||!canLand(-1,to))return toast('需要已解锁的单格。达到上限时请覆盖另一张卡。');
 before();s.grid[to]=uid;selected=to;render()
}
function startGesture(e){
 if(e.button!==0||!e.isPrimary||gesture)return;
 const node=e.target.closest('[data-grip],.tile.filled,.tile.role');
 if(!node||action!=='move'&&!node.dataset.grip)return;
 stop();
 const uid=Number(node.dataset.grip||0),from=uid?s.grid.indexOf(uid):+node.dataset.i;
 if(s.pins.includes(from)||Object.values(s.rolePins).includes(from))return;
 const rect=node.getBoundingClientRect(),role=node.classList.contains('role');
 gesture={node,uid,from,role,pointer:e.pointerId,x:e.clientX,y:e.clientY,
  dx:uid ? 0.5 : (e.clientX-rect.left)/rect.width,dy:uid ? 0.5 : (e.clientY-rect.top)/rect.height};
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
  d.node.classList.add('lifted');document.body.classList.add('dragging');
  d.ghost=document.createElement('div');d.ghost.className='floatPiece';d.ghost.style.width=rect.width+'px';
  let clone=d.node.cloneNode(true);
  if(d.uid){
   const card=cards[baseId(d.uid)];
   clone=document.createElement('div');clone.className='tile filled';clone.style.cssText=color(card);
   clone.innerHTML=icon(card.tag)+'<span class="title">'+card.name+'</span><div class="score">'+s.pick[d.uid]+'</div>'
  }
  clone.classList.remove('lifted','sel');clone.style.width=clone.style.height=w+'px';
  d.ghost.append(clone);document.body.append(d.ghost);
  d.mark=document.createElement('div');d.mark.className='landing';board.append(d.mark)
 }
 const left=e.clientX-d.dx*w,top=e.clientY-d.dy*w;
 d.ghost.style.transform='translate3d('+left+'px,'+top+'px,0)';
 let col=Math.round((left-rect.left)/step),row=Math.round((top-rect.top)/step);
 const hit=document.elementFromPoint(e.clientX,e.clientY)?.closest('.tile.role');
 if(d.role&&hit&&+hit.dataset.i!==d.from){col=+hit.dataset.i%6;row=Math.floor(+hit.dataset.i/6)}
 const inside=e.clientX>=rect.left&&e.clientX<rect.right&&e.clientY>=rect.top&&e.clientY<rect.bottom;
 const max=d.role?4:5;
 if(inside){col=Math.max(0,Math.min(max,col));row=Math.max(0,Math.min(max,row))}
 d.to=inside?row*6+col:-1;
 d.ok=inside&&canLand(d.from,d.to)&&(d.from>=0||valid(s));
 d.mark.hidden=!inside;d.mark.classList.toggle('bad',!d.ok);
 Object.assign(d.mark.style,{left:col*step+'px',top:row*step+'px',width:w+'px',height:w+'px'})
}
function finishGesture(e){
 const d=gesture;
 if(!d||e.pointerId!==d.pointer)return;
 if(!d.ghost){cancelGesture();return}
 dragMove(e);cancelGesture();
 ignoreClick=true;setTimeout(()=>ignoreClick=false,0);
 if(d.to<0)return;
 if(!d.ok)return toast('不能放在这里，请检查锁格、角色占位和上卡上限');
 action='move';pending=0;
 if(d.from<0)return placeReserve(d.uid,d.to);
 selected=d.from;
 if(d.to!==d.from)clickCell(d.to);
 else draw()
}
for(const el of [$('board'),$('catalog')]){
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
 const uid=+grip.dataset.grip;mode('move');
 const at=s.grid.indexOf(uid);
 if(at>=0)selected=at;else pending=uid;
 draw();
 if(matchMedia('(max-width:980px)').matches)$('board').scrollIntoView({block:'center'})
},true);
function copies(id){return Object.keys(s.pick).map(Number).filter(uid=>baseId(uid)===id)}
function copyLabel(uid){
 const id=baseId(uid),items=copies(id);
 return cards[id].name+(items.length>1?' #'+(items.indexOf(uid)+1):'')
}
$('types').addEventListener('click',event=>{
 const button=event.target.closest('button[data-tag]');
 if(!button)return;
 cardFilter=Number(button.dataset.tag);
 library();
 $('catalog').scrollTop=0;
});
function showPicks(){
 $('only').checked=true;$('quality').value='0';$('search').value='';cardFilter=0;
 library();$('catalog').scrollTop=0
}
function library(){
 const inventory=new Map();
 for(const key of Object.keys(s.pick)){
  const id=baseId(key);
  if(!inventory.has(id))inventory.set(id,[]);
  inventory.get(id).push(+key)
 }
 $('types').innerHTML=tags.map((n,k)=>`<button type="button" data-tag="${k}" aria-pressed="${cardFilter===k}" class="${cardFilter===k?'on':''}">${n}</button>`).join('');
 $('selected').textContent=inventory.size+' 种 · '+Object.keys(s.pick).length+' 张';
 const q=$('search').value.trim(),rank=+$('quality').value;
 const ids=Object.keys(cards).map(Number).filter(i=>{
  const c=cards[i];return (!cardFilter||c.tag===cardFilter)&&(!rank||c.rank===rank)&&(!$('only').checked||inventory.has(i))&&(c.name+c.desc+c.battle+i).includes(q)
 }).sort((i,j)=>cards[j].rank-cards[i].rank||i-j);
 const visible=new Set(ids),hidden=[...inventory].filter(([id])=>!visible.has(id));
 const notice=$('hiddenPicks');
 notice.hidden=!hidden.length;
 if(hidden.length){
  const count=hidden.reduce((n,[,uids])=>n+uids.length,0);
  notice.querySelector('span').textContent='另有 '+count+' 张已选卡被筛选隐藏，仍参与排布';
  notice.title=hidden.map(([id,uids])=>cards[id].name+' ×'+uids.length).join('、')
 }
 const scroll=$('catalog').scrollTop;
 $('catalog').innerHTML=ids.map(id=>{
  const c=cards[id],items=inventory.get(id)||[],count=items.length;
  const countOn=items.filter(uid=>s.grid.includes(uid)).length;
  const lines=items.map((uid,j)=>{
   const at=s.grid.indexOf(uid),label=c.name+' #'+(j+1);
   return `<div class="copyline" data-copy="${uid}">
    <button class="grip ${at<0?'reserve':''}" data-grip="${uid}" title="按住拖到棋盘或点击后选格" aria-label="摆放${label}">⠿ #${j+1}　${at<0?'候选':xy(at)}</button>
    <select aria-label="${label}基础星" title="基础星数" onchange="setStars(${uid},this.value)">${Array.from({length:9},(_,k)=>'<option value="'+(k+1)+'" '+(s.pick[uid]===k+1?'selected':'')+'>★ '+(k+1)+'</option>').join('')}</select>
    <button class="del" aria-label="移除${label}" title="移除此张" onclick="discard(${uid})">×</button>
   </div>`
  }).join('');
  return `<div class="stock ${count?'picked':''}" data-card="${id}" style="${color(c)}">
   <div class="cardrow"><div class="icon">${icon(c.tag)}</div>
   <button class="desc" title="${c.desc}" onclick="info(${id})">${c.name}<span>${tags[c.tag]} · ${ranks[c.rank]}卡${count?' · 上阵 '+countOn:''}</span></button>
   <div class="counter">${count?'<button title="减少一张，优先移除候选" onclick="less('+id+')">−</button><b>×'+count+'</b>':''}
   <button class="plus" aria-label="增加${c.name}" title="增加一张" onclick="pick(${id})">+</button></div></div>${lines}</div>`
 }).join('')||'<p class="note">没有匹配的卡片</p>';
 $('catalog').scrollTop=scroll
}
$('only').onchange=()=>{if($('only').checked)showPicks();else{library();$('catalog').scrollTop=0}}
for(const id of ['quality','search'])$(id).oninput=()=>{library();$('catalog').scrollTop=0}
function setStars(uid,v){before();s.pick[uid]=Number(v);library();draw()}
function discard(uid){
 if(s.pins.includes(s.grid.indexOf(uid)))return pinWarning();
 before();delete s.pick[uid];s.grid=s.grid.map(x=>x===uid?0:x);
 draw();library()
}
function less(id){
 const list=copies(id).reverse();
 discard(list.find(uid=>!s.grid.includes(uid))||list.find(uid=>!s.pins.includes(s.grid.indexOf(uid)))||list[0])
}
function pick(id){
 before();let uid=id;
 while(s.pick[uid])uid+=100000;
 s.pick[uid]=1;
 const used=s.pos.flatMap(sq),free=cells.find(i=>s.open[i]&&!used.includes(i)&&!s.grid[i]);
 if(valid(s)&&free!==undefined&&(!s.limit||s.grid.filter(Boolean).length<s.limit))s.grid[free]=uid;
 else toast('已加入候选，可拖到卡片上替换，或自动排布择优上卡')
 draw();library()
}
function clearPool(){if(s.pins.length)return toast('请先在「固定位置」中全部解除，再清空卡库');before();s.pick={};s.grid.fill(0);$('only').checked=false;library();draw()}
function modal(html){$('content').innerHTML=html;$('dialog').showModal()}
function statValue(name,scales,v){
 if(scales)return valid(s)?'+'+stats.total:'总星数';
 return '+'+v+(['协同','积极'].includes(name)?' 点':'%')
}
function attrTable(id){
 const [names,scales,levels]=cardAttributes[id];
 const active=new Set(copies(id).map(uid=>s.pick[uid]));
 return '<h4>相邻角色加成 · 每人每张</h4><p class="attrnote">对抗属性按芯盒总星数 × 1 计算，当前'+(valid(s)?stats.total+' 星':'布局未完成')+'。按默认倍率 1 估算，不含战斗特性。高亮行为已选副本的基础星。</p>'+
 '<table class="attrtable"><thead><tr><th>基础星</th>'+names.map(name=>'<th>'+name+'</th>').join('')+'</tr></thead><tbody>'+
 levels.map((row,i)=>'<tr class="'+(active.has(i+1)?'owned':'')+'"><td>★ '+(i+1)+'</td>'+row.map((v,j)=>'<td>'+statValue(names[j],scales[j],v)+'</td>').join('')+'</tr>').join('')+
 '</tbody></table>'+ (names.some(n=>['协同','积极'].includes(n))?'<p class="attrnote">协同、积极按 IntPercent 显示为配置值 × 100，面板取整待实测。</p>':'')
}
function adjacentStats(row){
 const [names,scales,levels]=cardAttributes[baseId(row.id)];
 const targets=s.pos.map((p,k)=>areas[row.i][3].some(j=>sq(p).includes(j))?esc(s.roles[k][0]):'').filter(Boolean);
 return '<div class="attrnote">'+(targets.length?'相邻角色 '+targets.join('、')+' 各获得：'+levels[row.star-1].map((v,j)=>names[j]+statValue(names[j],scales[j],v)).join('，')+'（倍率 1）':'没有相邻角色，此卡不直接提供角色属性。')+' <button onclick="info('+baseId(row.id)+')">各星属性</button></div>'
}
function info(id){
 const c=cards[id];
 modal('<h3>'+c.name+'</h3>'+tags[c.tag]+' · '+ranks[c.rank]+'卡 · 上限 '+(10+c.rank*5)+'★　#'+id+'<h4>摆放加成</h4>'+c.desc+attrTable(id)+'<h4>战斗特性 · 技能表静态描述</h4>'+(c.battle||'没有独立的被动技能记录。')+'<p>战斗数值可能随芯盒逻辑变化，不计入星数。</p><button class="primary" onclick="$(\'dialog\').close();pick('+id+')">'+(copies(id).length?'再增加一张':'加入候选')+'</button>')
}
function help(){modal(`<h3>排布规则</h3>
<h4>如何使用</h4>点击角色上阵或下阵，填写面板数值。用 + 选卡，再次点 + 可增加同名卡，各张可单独选 1–9 星。拖动棋子可换位，拖动卡库中带 ⠿ 的副本可上阵或替换，× 删除该张。
<h4>开格顺序</h4>在棋盘直接点绿色 ＋ 可解锁相邻格，斜角不算。点错使用「撤销」。「重置」回到芯盒初始格，保留角色和卡库。「全解锁」按相邻规则打开全部格子。开格顺序随布局保存。
<h4>开格规划</h4>填写游戏中剩余的可解锁格数。自动排布会保留所有已开格，并按顺序打开新格。规划完成后次数归零，撤销可回到规划前。<h4>搜索目标</h4>每位角色占 2×2，每张卡占 1 格，同名卡可重复，每张有独立星数，同名摆放效果按各自满足的条件累加。规划新格时允许少放卡以保留空位收益。只排已开格时按容量、上限和库存尽量放满。先最大化总星数，再优先让有特性的卡覆盖更多特性格，再比较卡与角色的相邻对数，仍相同则优先让区域骑士中可获得驻场加成的角色覆盖特性格。特性格计数仅代表覆盖，不保证已激活。未估算战斗胜率。
<h4>如何加星</h4>普通相邻按上下左右，周围 8 格含对角，同一角色只算一次。每名角色另加 3 星。基础星、卡片效果和芯盒加成相加后，绿 / 蓝 / 紫 / 橙卡分别封顶 15 / 20 / 25 / 30 星。芯盒逻辑取上阵角色逻辑之和。队伍感知总和包含场下角色，留空时仅按上阵角色估算。相邻角色感知按个人填写值计算。前 50 星每星同接 +30，之后每星 +60。空特性格始终显示三角底纹，放入心得卡后以 ◆ 标记，没有通用倍率。三角进攻每满 240 逻辑，闪避、会心卡各加 1 星，最多加 5 星。上阵 3 人时，同时相邻至少 2 名角色的心得卡额外加 10 星。头像仅标记位置。<h4>角色属性与综合战力</h4>悬停棋盘中的角色查看面板，触屏可在移动模式轻点。请在左侧填写未加成面板。加成来自芯盒和直接相邻的心得卡，攻击与抗压先叠加固定值，再乘百分比。综合战力为估算，未计入风格、突破、被动、对手和局内临时效果。未知角色需填写基础值。
<h4>结果可信度</h4>小规模自动穷举（最多约 35 万种），大规模使用多次随机重启、局部交换和模拟退火。只有完成穷举才会标明模型内最优。强制穷举可能非常久，可随时停止。未用游戏实测逐项校准，未纳入角色专属技能、战斗加成或局内临时修正。
`)}
function run(){
 if(worker){stop();return}
 if(!s.n)return toast('请先从角色池选择上阵角色');
 const extra=s.expand||0,opened=s.open.filter(Boolean).length;
 if(!Object.keys(s.pick).length&&!extra)return toast('请先在心得卡库里选择卡片');
 const need=4*s.n+Math.max(s.pins.length,!extra&&Object.keys(s.pick).length?1:0);
 if(opened+extra<need)return toast('至少需要 '+need+' 格，请再增加 '+(need-opened-extra)+' 个可解锁格');
 if(!extra&&!valid(s))return toast('没有足够的 2×2 区域，请填写可解锁格数');
 const previous=s.steps.slice(),origin=s.open.slice();
 if(!$('hiddenPicks').hidden)showPicks();
 const initial=stats.total;before();action='move';s.label='搜索中';draw();
 const source=['data','engine','worker'].map(k=>$(k).textContent).join('\n');
 const url=URL.createObjectURL(new Blob([source],{type:'text/javascript'}));
 const w=worker=new Worker(url);URL.revokeObjectURL(url);
 $('go').textContent='■　停止搜索';$('progress').textContent='正在生成合法排布…';
 w.onmessage=e=>{
  if(w!==worker)return;
  const d=e.data;
  if(d.error){stop();s.label='配置待调整';toast(d.error);draw();return}
  if(!matchesInventory(s,d.g)){
   stop();s.label='排布未应用';toast('排布与已选卡片不一致，已保留原布局');draw();return
  }
  if(extra){
   const route=unlockRoute(s.board,d.open,previous);
   if(!route.legal||route.steps.length!==previous.length+extra||origin.some((v,i)=>v&&!d.open[i])||
      !valid({...s,open:d.open},d.pos)||d.g.some((id,i)=>id&&(!d.open[i]||d.pos.some(p=>sq(p).includes(i))))){
     stop();toast('开格路径校验未通过，保留原布局');return
   }
   s.steps=route.steps;s.planned=route.steps.slice(previous.length);s.open=d.open;s.expand=0
  }
  const changed=!!extra||s.grid.join()!=d.g.join()||s.pos.join()!=d.pos.join();
  s.grid=d.g;s.pos=d.pos;
  if(d.done){stop();s.label=d.exact?'已穷举 · 模型最优':'限时搜索 · 当前最佳'}
  else s.label=d.exact?'穷举中':'搜索中';
  if(changed||d.done){draw();library();}
  $('progress').textContent='已评分 '+d.n.toLocaleString()+' 次 · '+d.elapsed.toFixed(1)+' 秒'+(d.done?' · 较原阵容 '+(stats.total>=initial?'+':'')+(stats.total-initial)+' 星':'')+(d.exact&&d.capacity&&!d.done?' · 约 '+Math.min(99,Math.floor(d.n/d.capacity*100))+'%':'')
 };
 w.onerror=e=>{stop();s.label='计算中断';draw();toast('计算异常，请检查浏览器是否允许本地 Worker')};
 w.postMessage(s)
}
document.addEventListener('keydown',e=>{if(e.key==='Escape'){cancelGesture();pending=0;selected=-1;draw()}});
bindPanel();
$('progress').textContent='优先总星数，其次特性格与相邻关系';
render();
