// All coordinates are zero-based, row-major. A player's position is its top-left cell.
// A physical copy has its own key. The first copy retains the old card id for v1 saves.
const baseId=uid=>Number(uid)%100000;
const cells=Array.from({length:36},(_,i)=>i), sq=i=>[i,i+1,i+6,i+7];
const areas=cells.map(i=>{
 const dx=j=>Math.abs(i%6-j%6),dy=j=>Math.abs((i/6|0)-(j/6|0));
 return [[],cells.filter(j=>!dy(j)&&i!==j),cells.filter(j=>!dx(j)&&i!==j),
 cells.filter(j=>dx(j)+dy(j)===1),cells.filter(j=>i!==j),
 cells.filter(j=>Math.max(dx(j),dy(j))===1)]
});
function canUnlock(open,i){
 return !open[i]&&areas[i][3].some(j=>open[j])
}
function unlockRoute(board,target,order=[]){
 const open=boards[board].open.slice(),steps=[];
 function add(i){
  if(Number.isInteger(i)&&i>=0&&i<36&&target[i]&&canUnlock(open,i)){
   open[i]=true;steps.push(i)
  }
 }
 if(Array.isArray(order))order.forEach(add);
 const queue=cells.filter(i=>open[i]);
 for(const i of queue)for(const j of areas[i][3])if(target[j]&&!open[j]){
  add(j);queue.push(j)
 }
 return {open,steps,legal:cells.every(i=>open[i]===target[i])}
}
// Only suggestions may be replanned. Manual unlocks and initial cells stay open.
function planningBase(s){
 const open=s.open.slice(),initial=boards[s.board].open;
 for(const i of s.planned||[])if(!initial[i]&&s.steps?.includes(i))open[i]=false;
 // A manual unlock may depend on a suggested bridge. Keep the needed path.
 const steps=(s.steps||[]).filter(i=>open[i]);
 let route=unlockRoute(s.board,open,steps);
 if(!route.legal){
  const queue=cells.filter(i=>route.open[i]),parent=new Map(queue.map(i=>[i,null]));
  for(const i of queue)for(const j of areas[i][3])if(s.open[j]&&!parent.has(j)){
   parent.set(j,i);queue.push(j)
  }
  for(const i of steps)if(!route.open[i]){
   for(let j=parent.get(i);j!=null&&!route.open[j];j=parent.get(j))open[j]=true
  }
  route=unlockRoute(s.board,open,s.steps)
 }
 return {open,steps:route.steps,expand:(s.expand||0)+cells.filter(i=>s.open[i]&&!open[i]).length}
}
function pinnedRole(s,k){
 return s.fixed?s.pos[k]:s.rolePins?.[s.roles[k]?.[0]]
}
// style_tbcharacterstyle: 90009001, both tower passives force dodge to zero.
function zeroDodge(s,name){
 return name==='永雏塔菲'&&[1,2].includes(s.members?.[name]?.styleId)
}
function roleSets(s,all=true){
 // Equal training numbers alone do not make two styles interchangeable.
 const signatures=s.roles.map(([name,...training])=>s.objective==='stars'?training.join()+':'+Number(zeroDodge(s,name)):JSON.stringify([training,s.members?.[name]?.base,name,s.members?.[name]?.styleId]));
 const out=[],spots=cells.filter(i=>i<30&&i%6<5&&sq(i).every(j=>s.open[j]&&!s.pins?.includes(j)));
 function add(a){
  if(a.length===s.n){out.push(a);return}
  for(const i of spots){
   const anchor=pinnedRole(s,a.length);
   if(anchor!=null&&anchor!==i)continue;
   if(a.some(j=>Math.abs(j%6-i%6)<=1&&Math.abs((j/6|0)-(i/6|0))<=1))continue;
   if(anchor==null&&a.some((j,k)=>pinnedRole(s,k)==null&&j>i&&signatures[k]===signatures[a.length]))continue;
   add([...a,i]);if(!all&&out.length)return
  }
 }
 add([]);return out
}
function valid(s,pos=s.pos){
 return pos.length===s.n&&pos.every((i,k)=>(pinnedRole(s,k)==null||pinnedRole(s,k)===i)&&cells.includes(i)&&i%6<5&&i<30&&sq(i).every(j=>s.open[j]&&!s.pins?.includes(j)))&&new Set(pos.flatMap(sq)).size===s.n*4
}
function coversSpecial(board,p){return sq(p).some(i=>board.special[i])}
function boardEffects(board,pos,k,stars){
 const type=board.name,hit=coversSpecial(board,pos[k]),add={};
 if(type==='区域骑士'&&hit)add['驻场加成']=20;
 if(type==='合锋破阵'&&stars>=100)add['驻场加成']=stars/10;
 if(type==='三角进攻'&&pos.length===3)add['连携加成']=20;
 if(type.startsWith('聚光灯')&&pos.length===1)add['驻场加成']=Math.min(30,stars/10);
 return add
}
function teamPerception(state){
 const active=state.roles.reduce((sum,r)=>sum+r[2],0);
 const bench=(state.bench||[]).reduce((sum,name)=>sum+(state.members[name]?.actual?.[1]||0),0);
 return state.teamSense??(active+bench)
}
// Trait activation is independent of adjacent stat recipients and star bonuses.
function traitActive(kind,special){
 return !!(special&&cards[kind]?.battle)
}
function meetsTraits(state,grid){
 if(!state.must?.length)return true;
 const special=boards[state.board].special;
 return state.must.every(kind=>grid.some((uid,i)=>uid&&baseId(uid)===kind&&traitActive(kind,special[i])))
}
function teamLogic(s){
 return s.roles.slice(0,s.n).reduce((sum,row)=>sum+row[1],0)
}
// The optimistic caller supplies maximum neighbor counts. For absence and
// exact-count conditions allow the bonus even when that maximum is larger.
// Only team-wide perception thresholds belong here. The adjacent character's
// perception is evaluated separately by the individual card rules.
const senseRules={
 93202:{step:800,max:30},93203:{step:700,max:30},
 93402:{step:800,max:30},93404:{step:400,max:30},
 93405:{thresholds:[600,1500]}
};
const boardSenseRule={step:300,max:5};
function senseTier(rule,sense){
 if(rule.thresholds){
  let tier=0;
  for(const threshold of rule.thresholds)if(sense>=threshold)tier++;
  return tier
 }
 return Math.min(rule.max,Math.floor(sense/rule.step))
}
function nextSenseTier(s,current){
 const board=boards[s.board].name;
 const hasBoardRule=board==='区域骑士'||board==='合锋破阵';
 const tiers=new Map();
 function addRule(rule,name){
  const levels=rule.thresholds||Array.from({length:rule.max},(_,i)=>(i+1)*rule.step);
  for(const threshold of levels){
   if(threshold<=current.sense)continue;
   if(!tiers.has(threshold))tiers.set(threshold,new Set());
   tiers.get(threshold).add(name)
  }
 }
 if(hasBoardRule)addRule(boardSenseRule,board);
 for(const {cardId} of current.rows){
  if(senseRules[cardId])addRule(senseRules[cardId],cards[cardId].name)
 }
 if(!tiers.size||current.rows.every(row=>row.score>=10+cards[row.cardId].rank*5))return null;
 // Re-score just the existing layout. A nominal threshold may affect no
 // other card in the row, or only cards already at their star cap.
 for(const threshold of [...tiers.keys()].sort((a,b)=>a-b)){
  const next=makeScorer({...s,teamSense:threshold,objective:'stars'})(s.grid,s.pos,true);
  if(next.total<=current.total)continue;
  const sources=new Set();
  for(const [i,row] of next.rows.entries()){
   const old=current.rows[i];
   if(row.score<=old.score)continue;
   if(row.bonus>old.bonus)sources.add(board);
   for(const [cell] of row.trace){
    const name=cards[baseId(s.grid[cell])].name;
    if(!tiers.get(threshold).has(name))continue;
    const sum=(trace)=>trace.reduce((n,[j,v])=>n+(j===cell?v:0),0);
    if(sum(row.trace)>sum(old.trace))sources.add(name)
   }
  }
  return {threshold,needed:threshold-current.sense,gain:next.total-current.total,sources:[...sources]}
 }
 return null
}
function applyStarRule(id,t,r,l,p,w,logic,sense,count,give,optimistic){
   const same=()=>count(3,t),row=()=>count(1,t),floor=Math.floor;
   switch(baseId(id)){
    case 91101:case 91202:case 91303:case 91401:if(r)give(2);break;
    case 91102:case 91203:case 91301:case 91402:give(1,3,t);break;
    case 91103:case 91201:case 91302:case 91403:if(row())give(3);break;
    case 91304:give((r+row())*2+Math.min(30,floor(logic/450)));break;
    case 92101:case 92103:if(same())give(1,3,1);if(l>=(baseId(id)===92101?100:300))give(baseId(id)===92101?2:4);break;
    case 92102:if(row())give(4);if(l>=200)give(2);break;
    case 92104:if(r)give(3);if(l>=300)give(3);break;
    case 92201:if(optimistic||!count(2))give(4);if(p>=200)give(2);break;
    case 92202:if(r)give(3);if(p>=120)give(2);break;
    case 92203:if(r)give(2);if(optimistic||!count())give(4);break;
    case 92204:if(r)give(3);if(p>=300)give(3);break;
    case 92301:if(count(2,t))give(4);if(w>=100)give(2);break;
    case 92302:if(r)give(2);if(r>=2)give(3);break;
    case 92303:if(r)give(3);if(w>=300)give(3);break;
    case 92304:give(same()*2);break;
    case 92401:if(same())give(4);if(w>=300)give(2);break;
    case 92402:if(row())give(5);break;
    case 92403:if(same())give(1,3,t);if(w>=100)give(2);break;
    case 92404:if(optimistic||!count(3,1))give(3);if(w>=300)give(3);break;
    case 93101:give(2+(l>=400?3:0),3,t);break;
    case 93102:give(2,1);if(w>=480)give(3,1,t);break;
    case 93103:give(3+Math.min(30,floor(logic/650)),2,t);break;
    case 93104:give((!optimistic&&same()?0:4)+floor(w/350));break;
    case 93105:give((r?4:0)+floor(l/300));break;
    case 93201:if(optimistic||count(1)===1)give(3,1);if(l>=200)give(2,1,t);break;
    case 93202:if(r)give(2,1);give(senseTier(senseRules[93202],sense)*2,1,t);break;
    case 93203:if(count(5,t))give(2,5);give(2+senseTier(senseRules[93203],sense));break;
    case 93204:if(optimistic||count()===1)give(3,3);give(Math.min(30,floor(logic/650)));break;
    case 93205:give((r>=2?8:r?3:0)+floor(p/400));break;
    case 93206:give((same()?6:3)+floor(p/250));break;
    case 93301:if(optimistic||count(2)===count(2,t))give(4,2,t);give(Math.min(30,floor(logic/600)));break;
    case 93302:if(r)give(2,5);if(w>=480)give(1,3);break;
    case 93303:give(3,1,t);if(row())give(1,4,t);break;
    case 93304:if(count(5,t))give(3,5);if(r)give(2);break;
    case 93305:give(3+floor(l/400)*2);give(2,1,t,false);break;
    case 93401:give(2+count()*2);give(floor(l/350),3,t);break;
    case 93402:give(2,2);give(senseTier(senseRules[93402],sense),1,t);break;
    case 93403:give(2,5);give(floor(p/500),5,t);break;
    case 93404:if(optimistic||count(2)===1)give(3,2);give(senseTier(senseRules[93404],sense));break;
    case 93405:if(r)give(1,4,t);give(senseTier(senseRules[93405],sense),4);break;
    case 94101:if(r)give(9);give(floor(w/300),1);break;
    case 94102:give(5+floor(l/300),5,t);break;
    case 94201:give(4+floor(p/150),5);break;
    case 94202:give(optimistic||count()===0?12:count()===1?10:0);give(floor(l/150)*2);give(floor(l/150),5,0,false);break;
    case 94301:if(count(5,4))give(5,5,34);give(floor(w/200)*2);give(floor(w/200),5,34,false);break;
    case 94302:if(row()>=2)give(6,1);give(floor(l/200)*2,1);break;
    case 94401:give((r?5:0)+floor(l/300),1);break;
    case 94402:give(5+floor(p/150)*2,2);break;
   }
}
function boardStarBonus(type,n,t,r,logic,senseStars,special,corner,will){
   let bonus=0;
   if(type==='三角进攻')bonus=([2,3].includes(t)?Math.min(5,Math.floor(logic/240)):0)+(n>=3&&r>=2?10:0);
   else if(type==='区域骑士')bonus=([1,4].includes(t)?senseStars:0)+(n===2&&special?4:0);
   else if(type==='合锋破阵')bonus=([3,4].includes(t)?senseStars:0)+(n===3&&corner?5:0);
   else bonus=Math.floor(will/200);
   return bonus
}
function makeScorer(s){
 const board=boards[s.board], type=board.name,team=s.roles.slice(0,s.n);
 const logic=teamLogic(s),sense=teamPerception(s);
 const senseStars=senseTier(boardSenseRule,sense);
 const tag={},caps={};for(const id in s.pick){tag[id]=cards[baseId(id)].tag;caps[id]=10+cards[baseId(id)].rank*5}
 const starsOnly=s.objective==='stars';
 const tower=team.findIndex(([name])=>zeroDodge(s,name));
 const towerMask=tower<0?0:1<<tower;
 const seenTraits=new Set(),masks=new Uint8Array(36);
 let fit;
 const links=new Int8Array(36),L=new Int32Array(36),P=L.slice(),W=L.slice(),corner=new Uint8Array(36),star=L.slice();
 let last='',boosted=0;
 function evaluate(g,pos,detail=false){
  const key=pos.join();
  if(key!==last){
   last=key;
   boosted=type==='区域骑士'?pos.filter(p=>coversSpecial(board,p)).length:0;
   links.fill(0);masks.fill(0);corner.fill(0);L.fill(0);P.fill(0);W.fill(0);
   pos.forEach((r,k)=>{
    const [name,l,p,w]=team[k],occupied=sq(r),atCorner=[0,4,24,28].includes(r);
    for(const i of cells)if(areas[i][3].some(j=>occupied.includes(j))){
      if(atCorner)corner[i]=1;
      masks[i]|=1<<k;links[i]++;L[i]=Math.max(L[i],l);P[i]=Math.max(P[i],p);W[i]=Math.max(W[i],w)
    }
   })
  }
  seenTraits.clear();
  let gold=0,purple=0,blue=0;
  let total=pos.length*3,feat=0,wastedDodge=0,touch=0,linked=0,base=0,cardSum=0,extra=0,overflow=0;
  const list=[],trace=detail?cells.map(()=>[]):null;
  for(let i=0;i<36;i++)if(g[i]){list.push(i);star[i]=s.pick[g[i]];base+=star[i]}
  for(const i of list){
   const id=g[i],t=tag[id],a=areas[i],r=links[i],l=L[i],p=P[i],w=W[i];
   const count=(range=3,tg=0)=>{let n=0;for(const j of a[range])if(g[j]&&(!tg||tag[g[j]]===tg))n++;return n};
   const give=(v,range=0,tg=0,self=true)=>{
    if(!v)return;
    if(self){star[i]+=v;if(detail)trace[i].push([i,v])}
    if(range)for(const j of a[range])if(g[j]&&(!tg||tag[g[j]]===tg||tg===34&&tag[g[j]]>=3)){
      star[j]+=v;if(detail)trace[j].push([i,v])
    }
   }
   applyStarRule(id,t,r,l,p,w,logic,sense,count,give,false);
  }
  const rows=[];
  for(const i of list){
   const id=g[i],t=tag[id],r=links[i],special=board.special[i];const bonus=boardStarBonus(type,pos.length,t,r,logic,senseStars,special,corner[i],W[i]);
   const raw=star[i]+bonus,score=Math.min(caps[id],raw);
   total+=score;extra+=bonus;cardSum+=star[i]-s.pick[id];overflow+=raw-score;
   const kind=baseId(id),card=cards[kind];
   const active=traitActive(kind,special);
   if(active&&!seenTraits.has(kind)){
    seenTraits.add(kind);feat++;
    if(card.rank===4)gold++;
    else if(card.rank===3)purple++;
    else blue++
   }
   if(t===2&&(masks[i]&towerMask))wastedDodge++;
   touch+=r;if(r)linked++;
   if(detail)rows.push({id,cardId:baseId(id),i,score,raw,bonus,star:s.pick[id],r,special,active,trace:trace[i]})
  }
  const audience=30*Math.min(50,total)+60*Math.max(0,total-50);
  // Keep the original star-first ordering. Render the same benefit breakdown for both modes.
  // A 2x2 unit has at most eight edge neighbours. Keep all tie-breaks below one star.
  const secondary=feat*100+touch+boosted/10;
  const starValue=total*10000+(towerMask?(8-wastedDodge)*1000+secondary/4:secondary);
  if(starsOnly&&!detail)return starValue;
  fit??=makeFitModel(s,board,logic);
  const {utility,result}=fit(g,pos,list,masks,total,audience,seenTraits,detail);
  const value=starsOnly?starValue:utility*10000+total;
  return detail?{value,utility,fit:result,total,feat,traits:seenTraits.size,gold,purple,blue,boosted,audience,touch,linked,rows,base,extra,cardSum,overflow,logic,sense}:value
 }
 return evaluate
}
// Pricing follows each physical copy, independent of where it was recognized.
const ptPrices=[0,60,120,360,1000];
function offerPrice(uid,shop){return (shop?.prices||ptPrices)[cards[baseId(uid)].rank]}
function cardCost(s,uid){
 return s.shop?.budgeted&&s.shop.offers[uid]?offerPrice(uid,s.shop):0
}
function layoutCost(s,grid){
 return s.shop?.budgeted?grid.reduce((sum,id)=>sum+cardCost(s,id),0):0
}
function salePool(s,grid=[]){
 if(!s.shop?.budgeted||!s.shop.sell)return [];
 return Object.keys(s.pick).map(Number).filter(id=>!s.shop.offers[id]&&!grid.includes(id))
}
function budgetGap(s,grid){
 return layoutCost(s,grid)-salePool(s,grid).length*30-s.shop.pt
}
function matchesInventory(s,grid){
 if(!Array.isArray(grid)||grid.length!==36)return false;
 const ids=grid.filter(Boolean);
 return ids.every(id=>Object.hasOwn(s.pick,id)&&!(s.shop?.only&&s.shop.offers[id]))&&(!s.shop?.budgeted||budgetGap(s,grid)<=0)&&new Set(ids).size===ids.length&&
  (s.pins||[]).every(i=>grid[i]===s.grid[i])
}
