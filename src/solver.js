// Enumerate final unlocked regions, not permutations of the same unlock route.
// Player squares are mandatory. An isolated mandatory square needs a bridge.
function* regions(start,pos,size,random=false,pins=[],rng=Math.random){
 const required=start.slice();
 for(const i of pins)required[i]=true;
 for(const p of pos)for(const j of sq(p))required[j]=true;
 const blocked=cells.map(()=>false);
 function* visit(left,available){
  if(left<0||left>available)return;
  const reached=start.slice(),queue=cells.filter(i=>reached[i]),front=[];
  for(const i of queue)for(const j of areas[i][3]){
   if(reached[j]||blocked[j])continue;
   if(required[j]){reached[j]=true;queue.push(j)}
   else if(!front.includes(j))front.push(j)
  }
  if(!left){
   if(queue.length===size)yield required.slice();
   return
  }
  if(!front.length)return;
  // Even if all remaining cells form one bridge, they must reach a required island.
  if(queue.length<size-left&&!front.some(i=>cells.some(j=>required[j]&&!reached[j]&&
      Math.abs(i%6-j%6)+Math.abs((i/6|0)-(j/6|0))<=left)))return;
  if(left===available){
   const target=blocked.map(v=>!v);
   for(const i of queue)for(const j of areas[i][3])if(!reached[j]&&target[j]){
    reached[j]=true;queue.push(j)
   }
   if(queue.length===size)yield target;
   return
  }
  // Visit each frontier cell once, excluding earlier alternatives in siblings.
  if(random)for(let i=front.length-1;i>0;i--){
   const j=Math.floor(rng()*(i+1));[front[i],front[j]]=[front[j],front[i]]
  }
  for(const i of front){
   if(available<left)break;
   required[i]=true;
   yield* visit(left-1,--available);
   required[i]=false;blocked[i]=true
  }
  for(const i of front)blocked[i]=false
 }
 const count=required.filter(Boolean).length;
 yield* visit(size-count,36-count)
}
// Greedily grow several compact legal regions, one per distinct role footprint.
// This is only an ordering heuristic. Never use its score to rule out layouts.
function starStarts(s,sets,size,pins,edges,triangle,deadline){
 const found=[],seen=new Set(),special=boards[s.board].special;
 for(const pos of sets){
  if(performance.now()>deadline)break;
  const key=pos.slice().sort((a,b)=>a-b).join();
  if(seen.has(key))continue;
  seen.add(key);
  const open=s.open.slice(),role=new Uint8Array(36),links=new Uint8Array(36);
  for(const p of pos){
   for(const i of sq(p))role[i]=open[i]=true;
   for(const i of edges[p])links[i]++
  }
  for(const i of pins)open[i]=true;
  let left=size-open.filter(Boolean).length;
  if(left<0)continue;
  function priority(i){
   let v=(triangle&&links[i]>=2?100:0)+(links[i]?9:0)+links[i]+(special[i]?1:0);
   for(const j of areas[i][1])if(open[j]&&!role[j])v+=2;
   for(const j of areas[i][5])if(open[j]&&!role[j])v+=2;
   return v
  }
  while(left>0){
   let best=-1,at=-1;
   for(const i of cells)if(canUnlock(open,i)){
    const v=priority(i);
    if(v>best){best=v;at=i}
   }
   if(at<0)break;
   open[at]=true;left--
  }
  if(left||!unlockRoute(s.board,open).legal)continue;
  let rank=0;
  for(const i of cells)if(open[i]&&!role[i])rank+=priority(i);
  found.push({pos,open,rank})
 }
 return found.sort((a,b)=>b.rank-a.rank).slice(0,128)
}
// Minimum PT to attain each sum of quality caps, ignoring spatial constraints.
// Index by multiples of five stars so an arbitrary PT balance cannot inflate memory.
function capBound(pool,k,costs,pt,cap){
 if(!k)return 0;
 if(!pool.some(id=>costs[id]))return pool.map(cap).sort((a,b)=>b-a).slice(0,k).reduce((a,b)=>a+b,0);
 const dp=Array.from({length:k+1},()=>new Float64Array(6*k+1).fill(Infinity));
 dp[0][0]=0;
 let count=0,high=0;
 for(const id of pool){
  const v=cap(id)/5;
  for(let j=Math.min(k,++count);j>0;j--){
   for(let a=3*(j-1);a<=6*(j-1);a++){
    const cost=dp[j-1][a]+costs[id];
    if(cost<=pt&&cost<dp[j][a+v]){
     dp[j][a+v]=cost;high=Math.max(high,a+v)
    }
   }
  }
 }
 return high*5
}
// Relax connectivity and role identity, but keep role footprints and the
// number of cells that can have a positional bonus. Tier 2 includes tier 1.
function starSeatLimits(s,sets,size,pins,deadline){
 const board=boards[s.board],seen=new Set(),links=new Uint8Array(36);
 const edges=cells.map(p=>cells.filter(i=>areas[i][3].some(j=>sq(p).includes(j))));
 let near=0,premium=0;
 for(const pos of sets){
  if(performance.now()>deadline)return null;
  const key=pos.slice().sort((a,b)=>a-b).join();
  if(seen.has(key))continue;
  seen.add(key);links.fill(0);
  for(const p of pos){
   const corner=board.name==='合锋破阵'&&[0,4,24,28].includes(p);
   for(const i of edges[p])links[i]+=corner?2:1
  }
  for(const p of pos)for(const i of sq(p))links[i]=255;
  let room=size,a=0,b=0,c=0,d=0;
  for(const i of cells){
   const locked=!s.open[i]&&links[i]!==255&&!pins.includes(i);
   if(!locked)room--;
   if(links[i]===255)continue;
   const high=links[i]>=2||board.name==='区域骑士'&&board.special[i];
   if(high||links[i]){if(locked)b++;else a++}
   if(high){if(locked)d++;else c++}
  }
  if(room<0)continue;
  near=Math.max(near,a+Math.min(b,room));
  premium=Math.max(premium,c+Math.min(d,room))
 }
 return {near,premium}
}
function spatialBound(s,sets,size,pins,costs,pt,ceiling,deadline,geometry=null){
 const ids=Object.keys(s.pick).map(Number),slots=Math.min(size-4*s.n,ids.length);
 if(!slots||ids.length>80)return ceiling;
 const limits=geometry||starSeatLimits(s,sets,size,pins,deadline);
 if(!limits)return ceiling;
 const near=Math.min(slots,limits.near),high=Math.min(slots,limits.premium);
 const logic=teamLogic(s),sense=teamPerception(s),type=boards[s.board].name;
 const max=k=>Math.max(0,...s.roles.slice(0,s.n).map(row=>row[k]));
 const l=max(1),p=max(2),w=max(3),tags=ids.map(id=>cards[baseId(id)].tag);
 const ranges=[0,5,5,4,35,8],counts=tags.map(t=>tags.filter(x=>x===t).length);
 // A source is allowed to give its best possible bonus to every recipient.
 // Never count a copy as its own neighbor, or more than slots-1 neighbors.
 const rows=ids.map((id,i)=>{
  const t=tags[i],gifts=tags.map(()=>0),self=[];
  const count=(range=3,tg=0)=>Math.min(slots-1,ranges[range],!tg?ids.length-1:
    tg===t?counts[i]-1:tags.filter(x=>x===tg).length);
  for(let tier=0;tier<=2;tier++){
   const r=tier===2?s.n:tier;
   let value=s.pick[id]+boardStarBonus(type,s.n,t,r,logic,senseTier(boardSenseRule,sense),tier===2,tier===2,r?w:0);
   applyStarRule(id,t,r,r?l:0,r?p:0,r?w:0,logic,sense,count,(v,range,tg,own=true)=>{
    if(own)value+=v;
    if(tier===2&&range)for(let j=0;j<ids.length;j++)
     if(i!==j&&(!tg||tg===tags[j]||tg===34&&tags[j]>=3))gifts[j]+=v
   },true);
   self.push(value)
  }
  return {id,self,gifts,cap:10+5*cards[baseId(id)].rank}
 });
 // Assign each copy at most once to a remote, neighboring or premium seat.
 // Descending count prevents a single card from occupying multiple seats.
 const stride=high+1,width=(near+1)*stride;
 function bound(chosen,all){
  const dp=new Int16Array((slots+1)*width).fill(-1);dp[0]=0;
  let best=0,n=0;
  for(const i of chosen){
   const row=rows[i],incoming=chosen.map(j=>rows[j].gifts[i]).sort((a,b)=>b-a)
    .slice(0,slots-1).reduce((a,b)=>a+b,0);
   const v=row.self.map(x=>Math.min(row.cap,x+incoming));
   n++;
   for(let m=Math.min(slots,n);m>=(all?n:1);m--){
    const base=(m-1)*width;
    for(let a=0;a<=Math.min(m-1,near);a++)for(let b=0;b<=Math.min(a,high);b++){
     const j=base+a*stride+b,x=dp[j];
     if(x<0)continue;
     const next=j+width;
     dp[next]=Math.max(dp[next],x+v[0]);best=Math.max(best,dp[next]);
     if(a<near){
      dp[next+stride]=Math.max(dp[next+stride],x+v[1]);best=Math.max(best,dp[next+stride]);
      if(b<high){
       dp[next+stride+1]=Math.max(dp[next+stride+1],x+v[2]);best=Math.max(best,dp[next+stride+1])
      }
     }
    }
   }
  }
  return best+3*s.n
 }
 const order=rows.map((_,i)=>i).sort((a,b)=>rows[b].cap-rows[a].cap);
 const coarse=Math.min(ceiling,bound(order,false));
 if(geometry||ids.length>19||slots>12)return coarse;
 // Refine by affordable subsets. A partial traversal is NOT an upper bound.
 const selected=[],fixed=pins.map(i=>s.grid[i]);
 let best=0,visited=0;
 function visit(at,spent,caps){
  if(best===coarse)return true;
  if(++visited>15000||performance.now()>deadline)return false;
  let possible=caps;
  for(let j=at;j<Math.min(order.length,at+slots-selected.length);j++)possible+=rows[order[j]].cap;
  if(possible<=best)return true;
  if(caps>best&&fixed.every(id=>selected.some(i=>ids[i]===id))&&
     (s.must||[]).every(id=>selected.some(i=>baseId(ids[i])===id)))best=Math.max(best,bound(selected,true));
  if(selected.length===slots)return true;
  for(let j=at;j<order.length;j++){
   const i=order[j],cost=spent+costs[ids[i]];
   if(cost>pt)continue;
   selected.push(i);
   if(!visit(j+1,cost,caps+rows[i].cap))return false;
   selected.pop()
  }
  return true
 }
 return visit(0,0,3*s.n)&&best?Math.min(coarse,best):coarse
}
function solve(s,report,checkOnly=false){
 const pins=s.pins||[],seed=cells.map(i=>pins.includes(i)?s.grid[i]:0);
 if(s.shop?.only){
  if(seed.some(id=>s.shop.offers[id]))return report({error:'固定的商品卡不能参与仅库存卡排布，请解除固定或切换模式。'});
  s={...s,pick:Object.fromEntries(Object.entries(s.pick).filter(([id])=>!s.shop.offers[id]))}
 }
 const original=s;
 if(s.planned?.length)s={...s,...planningBase(s)};
 const extra=s.expand||0,size=s.open.filter(Boolean).length+extra;
 // A required cell may hold a role, card or nothing. Only pinned cards
 // reserve a card slot. Count overlaps once when budgeting unlocks.
 const required=s.requiredCells||[],anchors=[...new Set([...pins,...required])];
 const locked=anchors.filter(i=>!s.open[i]);
 const cellError=reason=>report({error:'无法满足必开格子。'+reason});
 if(required.length&&locked.length>extra)return cellError('必开格与固定卡还需要 '+locked.length+' 格，当前可分配 '+extra+' 格。请增加格数或减少选择。');
 if(size>36||size<4*s.n+pins.length)return report({error:'格数不足以容纳角色和固定卡，请调整可解锁格数。'});
 const full={...s,open:cells.map(()=>true)};
 const sets=roleSets(extra?full:s).filter(pos=>!extra||locked.length+pos.flatMap(sq).filter(i=>!s.open[i]&&!locked.includes(i)).length<=extra);
 const pool=Object.keys(s.pick).map(Number).filter(id=>!seed.includes(id)),free=size-4*s.n-pins.length;
 if(!sets.length)return required.length?cellError('当前格数不能同时容纳所选格和角色的 2×2 位置，请增加格数或调整固定位置。'):report({error:'没有能容纳所有角色的 2×2 区域，请增加可解锁格数或减少上阵人数。'});
 const shopping=!!s.shop?.budgeted,limitPT=shopping?s.shop.pt+30*salePool(s).length:0;
 // Credit all inventory once, then charge back 30 PT for every retained copy.
 const costOf=g=>g.reduce((sum,id)=>id?sum+costs[id]:sum,0);
 const costs=Object.fromEntries(Object.keys(s.pick).map(uid=>[uid,shopping&&s.shop.sell&&!s.shop.offers[uid]?30:cardCost(s,uid)]));
 const pinnedCost=costOf(seed);
 if(shopping&&(!Number.isSafeInteger(s.shop.pt)||s.shop.pt<0||!Number.isSafeInteger(limitPT)||limitPT<0))return report({error:'请先填写有效的 PT 总预算。'});
 if(pinnedCost>limitPT)return report({error:s.shop.sell?'卖出全部未固定库存卡后仍无法支付固定卡费用。':'固定卡需要 '+pinnedCost+' PT，超过预算。请解除固定或调整预算。'});
 const k=Math.min(free,pool.length);
 const slots=(pos,open)=>{const used=pos.flatMap(sq);return cells.filter(i=>open[i]&&!seed[i]&&!used.includes(i))};
 // A mandatory trait needs one physical copy.
 const must=[...new Set(s.must||[])],special=boards[s.board].special;
 const constrained=must.length>0;
 const fail=msg=>report({error:'无法同时激活所选特性。'+msg});
 if(constrained){
  const available=Object.keys(s.pick).map(baseId);
  if(must.some(id=>!cards[id]?.battle||!available.includes(id)))return fail('请检查已选心得卡。');
  if(must.length>size-4*s.n)return fail('角色占位后只剩 '+(size-4*s.n)+' 个卡位，需要 '+must.length+' 个。');
  if(must.length>special.filter(Boolean).length)return fail('整个芯盒只有 '+special.filter(Boolean).length+' 个特性格。');
 }
 const missing=must.filter(id=>!pins.some(i=>baseId(seed[i])===id&&traitActive(id,special[i])));
 const blockedTraits=missing.filter(id=>!pool.some(uid=>baseId(uid)===id));
 if(blockedTraits.length)return fail(blockedTraits.map(id=>cards[id].name).join('、')+' 已全部固定在普通格，请解除固定或增加同名卡。');
 const byCost=(a,b)=>costs[a]-costs[b];
 const affordable=pool.slice().sort(byCost);
 const minPT=missing.reduce((sum,id)=>sum+costs[affordable.find(uid=>baseId(uid)===id)],pinnedCost);
 if(minPT>limitPT)return fail(s.shop.sell?'即使出售其余库存卡，预算仍不足以满足固定卡和必激活特性。':'固定卡及必激活特性至少需要 '+minPT+' PT，当前预算 '+limitPT+' PT。');
 function needSeats(pos,open){
  const used=pos.flatMap(sq);
  const seats=cells.filter(i=>special[i]&&open[i]&&!used.includes(i)&&!seed[i]);
  return seats.length>=missing.length?seats:null
 }
 let maxSpecial=0;
 function firstFeasible(){
  const seen=new Set();
  for(const pos of sets){
   const key=pos.slice().sort((a,b)=>a-b).join(',');
   if(seen.has(key))continue;
   seen.add(key);
   const occupied=pos.flatMap(sq);
   const room=extra-locked.length-occupied.filter(i=>!s.open[i]&&!locked.includes(i)).length;
   if(room<0)continue;
   // Already open special cells are interchangeable. Enumerate only the
   // remaining locked ones and check that a connected unlock route exists.
   const seats=cells.filter(i=>special[i]&&!occupied.includes(i)&&!seed[i]);
   const optional=seats.filter(i=>!s.open[i]&&!anchors.includes(i));
   const ready=seats.length-optional.length;
   maxSpecial=Math.max(maxSpecial,must.length-missing.length+ready+Math.min(room,optional.length));
   const need=Math.max(0,missing.length-ready);
   if(need>room||need>optional.length)continue;
   if(!extra)return {pos,open:s.open};
   const chosen=[];
   function search(first){
    if(chosen.length===need)return regions(s.open,pos,size,false,anchors.concat(chosen)).next().value;
    for(let i=first;i<=optional.length-(need-chosen.length);i++){
     chosen.push(optional[i]);const open=search(i+1);chosen.pop();
     if(open)return open
    }
   }
   const open=search(0);
   if(open)return {pos,open}
  }
 }
 const witness=constrained||required.length?firstFeasible():null;
 if(required.length&&!witness)return cellError('已检查角色位置、固定卡、必激活特性和连通路径。请增加可解锁格数或减少限制。');
 if(constrained&&!witness){
  if(maxSpecial<must.length)return fail('需要 '+must.length+' 个特性格，当前格数和固定位置下最多可用 '+maxSpecial+' 个。普通格不能激活特性。');
  return fail('已检查所有允许的角色位置、特性格和开格路径。可增加可解锁格数、解除固定位置或减少必选特性。')
 }
 if(checkOnly)return report({feasible:true});
 // Copies with the same card and base stars are interchangeable during search.
 const buckets=new Map();
 for(const uid of pool){
  const key=baseId(uid)+'/'+s.pick[uid]+'/'+costs[uid];
  if(!buckets.has(key))buckets.set(key,[]);
  buckets.get(key).push(uid)
 }
 const groups=[...buckets.values()];
 let ways=Array(k+1).fill(0);ways[0]=1;
 for(const group of groups){
  for(let total=k;total>0;total--){
   let choose=1;
   for(let take=1;take<=Math.min(total,group.length);take++){
    choose=choose*(total-take+1)/take;
    ways[total]+=ways[total-take]*choose
   }
  }
 }
 const stars=s.objective==='stars',cap=id=>10+5*cards[baseId(id)].rank;
 const fixedStars=3*s.n+pins.reduce((sum,i)=>sum+(seed[i]?cap(seed[i]):0),0);
 let ceiling=stars?fixedStars+capBound(pool,k,costs,limitPT-pinnedCost,cap):null;
 const minimum=shopping||stars?missing.length:extra?0:k;
 let combos=0,choose=1;
 for(let i=0;i<=k;i++){
  if(i)choose=choose*(free-i+1)/i;
  if(i>=minimum)combos+=choose*ways[i]
 }
 const perLayout=Math.round(combos),budget=Number(s.deep)||3;
 const start=performance.now();
 function* layouts(){
  for(const pos of sets){
   if(!extra)yield {pos,open:s.open};
   else for(const open of regions(s.open,pos,size,false,anchors))yield {pos,open}
  }
 }
 let capacity=sets.length*perLayout,exact=s.deep==='all'||capacity<=350000;
 let plans;
 if(extra&&s.deep!=='all'){
  plans=[];exact=true;
  for(const plan of layouts()){
   plans.push(plan);
   if(plans.length*perLayout>350000||plans.length>12000||performance.now()-start>budget*250){exact=false;break}
  }
  capacity=plans.length*perLayout;
  if(!plans.length)return report({error:'按当前开格次数无法连通角色位，请增加可解锁格数。'})
 }else if(extra)capacity=0;
 // Big exhaustive runs can spend hours in the first region. Find a useful
 // incumbent across the whole board before traversing the complete tree.
 let warming=s.deep==='all'&&sets.length*perLayout>350000;
 const fallbackPlan=warming&&extra?layouts().next().value:null;
 if(warming&&extra&&!fallbackPlan)return report({error:'按当前开格次数无法连通角色位，请增加可解锁格数。'});
 let bestCost=Infinity,backup,best=-1,bg,bp,n=0,rejected=0,then=performance.now(),bo,active=s.open,score=makeScorer(s);
 let restarts=0,branches=0,lastBest=start,enumerated=0,repairs=0,skipped=0,pruned=0;
 function update(done=false){
  const now=performance.now();
  if(!bg||(!done&&now-then<200))return;
  const upper=stars&&done&&exact?Math.floor(best/10000):ceiling;
  then=now;report({g:bg,pos:bp,open:bo,backup,n,best,done,exact:exact&&!warming,upper,capacity,elapsed:(now-start)/1000,
   warming,restarts,branches,enumerated,repairs,skipped,pruned,stalled:(now-lastBest)/1000})
 }
 function trial(g,pos){
  const cost=shopping?costOf(g):0;
  if(cost>limitPT||constrained&&!meetsTraits(s,g)){
   if((++rejected&2047)===0)update();
   return -Infinity
  }
  const v=score(g,pos);
  const purchase=s.shop?.sell&&v>=best?layoutCost(s,g):cost;
  if(v>best||v===best&&purchase<bestCost){
   if(!stars||Math.floor(v/10000)>Math.floor(best/10000))lastBest=performance.now();
   bestCost=purchase;best=v;bg=g.slice();bp=pos.slice();bo=active
  }
  if((++n&2047)===0)update();
  return v
 }
 // Keep an existing legal lineup as a baseline even while planning extra cells.
 if(valid(original)&&matchesInventory(s,s.grid)&&(stars||shopping||extra||s.grid.filter(Boolean).length===k+pins.length)&&s.grid.every((id,i)=>!id||original.open[i]&&!s.pos.some(p=>sq(p).includes(i)))){
  if(extra)active=regions(original.open,s.pos,size,false,anchors).next().value;
  if(active)trial(s.grid,s.pos);
  active=s.open
 }
 // Score a complete feasible layout before any timed/heuristic exploration.
 if(witness){
  active=witness.open;
  const seats=needSeats(witness.pos,active),g=seed.slice();
  for(const id of missing)g[seats.pop()]=affordable.find(uid=>baseId(uid)===id);
  const rest=pool.filter(uid=>!g.includes(uid));
  if(shopping)rest.sort(byCost).reverse();
  for(const i of slots(witness.pos,active))if(!g[i]&&rest.length&&(!shopping||costOf(g)+costs[rest.at(-1)]<=limitPT))g[i]=rest.pop();
  trial(g,witness.pos);
  then=-Infinity;update()
 }
 // Keep single runs reproducible. Loop rounds use a fresh nonzero seed.
 let state=s.loopSeed||1;
 // Reproducible opening, independent restarts afterwards.
 function rng(){
  if(!stars||n>=240000)return Math.random();
  state^=state<<13;state^=state>>>17;state^=state<<5;
  return (state>>>0)/4294967296
 }
 const rand=m=>Math.floor(rng()*m);
 function enumerate(){
  const bounds=new Map();
  const stopAtCap=stars&&s.deep==='all'&&(capacity>350000||!capacity);
  if(stars)groups.sort((a,b)=>cap(b[0])-cap(a[0]));
  const caps=groups.map(group=>cap(group[0]));
  for(const {pos,open} of plans||layouts()){
   if((++enumerated&255)===0)update();
   active=open;
   if(constrained&&!needSeats(pos,open))continue;
   // With every open cell known, the optimistic seat counts tighten.
   // Only these two counts vary in the coarse DP for this inventory.
   if(stars&&bg&&perLayout>500&&pool.length+pins.length<=80){
    const limits=starSeatLimits({...s,open},[pos],size,pins,Infinity);
    const key=37*limits.near+limits.premium;
    if(!bounds.has(key))bounds.set(key,spatialBound(s,[pos],size,pins,costs,limitPT,ceiling,Infinity,limits));
    if(bounds.get(key)<Math.floor(best/10000)){pruned++;continue}
   }
   const spots=slots(pos,open),g=seed.slice();
   const used=groups.map(()=>0);
   function place(first,left,spent=pinnedCost,bound=fixedStars){
    if((++branches&16383)===0)update();
    if(stars&&bg){
     if(stopAtCap&&Math.floor(best/10000)===ceiling)return;
     let high=bound,need=left;
     for(let j=0;need&&j<groups.length;j++){
      const take=Math.min(need,groups[j].length-used[j]);
      high+=take*caps[j];need-=take
     }
     // Preserve ties for traits, adjacency and cheaper purchases.
     if(high<Math.floor(best/10000))return
    }
    if(!left){trial(g,pos);return}
    for(let i=first;i<=spots.length-left;i++){
     const cell=spots[i];
     for(let j=0;j<groups.length;j++){
      if(used[j]===groups[j].length)continue;
      const cost=costs[groups[j][0]];
      if(spent+cost>limitPT)continue;
      g[cell]=groups[j][used[j]++];
      place(i+1,left-1,spent+cost,bound+caps[j]);
      used[j]--;g[cell]=0
     }
    }
   }
   for(let count=k;count>=minimum;count--)place(0,count)
   if(stopAtCap&&bg&&Math.floor(best/10000)===ceiling)break
  }
 }
 if(!exact||warming){
  const shuffle=a=>{for(let i=a.length-1;i>0;i--){let j=rand(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
  // One representative per distinct board geometry, ranked by the active objective.
  const elite=[],limit=16;
  // For Triangle Offense, each shared edge-neighbor is a possible +10.
  // Sample several legal starts without excluding lower-link arrangements.
  const triangle=s.n===3&&boards[s.board].name==='三角进攻';
  const edges=cells.map(p=>cells.filter(i=>!sq(p).includes(i)&&areas[i][3].some(j=>sq(p).includes(j))));
  const starts=stars&&budget>=1?starStarts(s,sets,size,anchors,edges,triangle,start+budget*100):[];
  if(stars&&budget>=1)ceiling=spatialBound(s,sets,size,pins,costs,limitPT,ceiling,start+budget*180);
  function shared(pos){
   const links=new Uint8Array(36);
   for(const p of pos)for(const i of edges[p])links[i]++;
   let room=extra,count=0,optional=0;
   for(const i of pos.flatMap(sq)){links[i]=0;if(!s.open[i])room--}
   for(const i of cells)if(links[i]>=2){if(s.open[i])count++;else optional++}
   return count+Math.min(room,optional)
  }
  let rounds=0,stale=0,local,nextReset=start+3000;
  const deep=budget>3;
  const end=start+budget*1000,tabu=new Set(),groupOf=new Map();
  groups.forEach((group,j)=>group.forEach(id=>groupOf.set(id,j+1)));
  // Recent local optima only. Never suppress a global trial or an exact branch.
  function repeated(entry){
   const key=entry.pos.join()+':'+cells.map(i=>entry.open[i]?groupOf.get(entry.g[i])||0:-1).join();
   if(tabu.has(key)){skipped++;return true}
   if(tabu.size>=4096)tabu.delete(tabu.values().next().value);
   tabu.add(key);return false
  }
  // Freeze the rest of a promising board and search a small neighborhood
  // jointly, including replacements from the bench and empty seats.
  function repair(entry){
   const {pos,open}=entry,g=entry.g.slice(),free=slots(pos,open);
   if(free.length<2)return;
   const pivot=free[rand(free.length)],kind=repairs++%3;
   const edge=edges[pos[rand(pos.length)]]||[];
   const weight=i=>kind===0?+edge.includes(i):kind===1?+special[i]:+areas[pivot][5].includes(i);
   const patch=shuffle(free).sort((a,b)=>weight(b)-weight(a)).slice(0,budget>=60?5:4);
   const items=patch.map(i=>g[i]);
   items.push(...shuffle(pool.filter(id=>!g.includes(id))).slice(0,2));
   if(!items.includes(0)&&(stars||shopping||extra))items.push(0);
   active=open;
   let tried=0;
   function place(at){
    if(at===patch.length){tried++;visit(g,pos);return}
    const seen=new Set();
    for(let j=at;j<items.length;j++){
     const id=items[j],key=groupOf.get(id);
     if(seen.has(key))continue;
     seen.add(key);items[j]=items[at];items[at]=id;
     g[patch[at]]=id;place(at+1);
     items[at]=items[j];items[j]=id;
     if(tried>=1600||performance.now()>=end)return
    }
   }
   place(0)
  }
  let tour=[],cursor=0;
  function visit(g,pos){
   const v=trial(g,pos);
   if(!local||v>local.v)local={v,g:g.slice(),pos,open:active};
   return v
  }
  function retain(entry){
   if(elite.length===limit&&entry.v<=elite[limit-1].v)return;
   entry.key=entry.pos.join(',')+'/'+entry.open.map(Number).join('');
   const i=elite.findIndex(e=>e.key===entry.key);
   if(i>=0){
    if(elite[i].v>=entry.v)return;
    elite.splice(i,1)
   }
   elite.push(entry);elite.sort((a,b)=>b.v-a.v);
   if(elite.length>limit)elite.pop()
  }
  if(bg)retain({v:best,g:bg,pos:bp,open:bo});
  while(performance.now()-start<budget*1000||!bg){
   if(stars&&bg&&Math.floor(best/10000)===ceiling)break;
   // A fresh population can explore a different basin without competing
   // against the previous top 16. Keep the global winner separately.
   if(deep&&performance.now()>=nextReset&&performance.now()-lastBest>=2000){
    elite.length=0;restarts++;stale=0;
    nextReset=performance.now()+2500
   }
   const prior=best;
   local=null;
   // Reserve independent restarts even when a very good early solution exists.
   const extended=deep&&performance.now()-start>=3000;
   const opening=!restarts&&rounds<starts.length*4?starts[rounds%starts.length]:null;
   const parent=elite.length&&!opening&&rounds%4&&stale%40<32?elite[Math.floor(rng()**2*elite.length)]:null;
   const explore=!parent&&restarts%2===1;
   let pos=parent?parent.pos:sets[rand(sets.length)];
   if(explore){
    if(cursor>=tour.length){
     tour=shuffle(sets.slice());cursor=0;
     if(extended&&stars){
      const potential=new Map(starts.map(x=>[x.pos.slice().sort((a,b)=>a-b).join(),x.rank]));
      const priority=new Map(tour.map(p=>[p,potential.get(p.slice().sort((a,b)=>a-b).join())||0]));
      tour.sort((a,b)=>priority.get(b)-priority.get(a))
     }
    }
    pos=tour[cursor++]
   }
   if(opening)pos=opening.pos;
   else if(!parent&&!explore&&triangle&&rounds%12!==8){
    let rank=shared(pos);
    for(let j=0;j<16;j++){
     const candidate=sets[rand(sets.length)],v=shared(candidate);
     if(v>rank){rank=v;pos=candidate}
    }
   }
   active=s.open;
   const mode=rand(4);
   if(parent&&mode===0&&s.n&&!s.fixed){
    const alt=pos.slice(),a=rand(s.n),b=rand(s.n);
    if(a!==b&&rng()<.3)[alt[a],alt[b]]=[alt[b],alt[a]];
    else alt[a]=sets[rand(sets.length)][a];
    if(valid(extra?full:s,alt))pos=alt
   }
   if(extra){
    if(opening)active=opening.open;
    else if(parent&&mode===1)active=parent.open;
    else{
     // Keep part of a successful region, then regrow the rest around roles and pins.
     const fixed=anchors.slice();
     if(parent&&mode===2){
      const movable=shuffle(cells.filter(i=>parent.open[i]&&!s.open[i]&&!anchors.includes(i)&&!pos.some(p=>sq(p).includes(i))));
      fixed.push(...movable.slice(1+rand(3)))
     }
     if(!parent&&!explore&&triangle&&rounds%12!==8){
      const used=pos.flatMap(sq);
      const sharedCells=shuffle(cells.filter(i=>!s.open[i]&&!used.includes(i)&&!anchors.includes(i)&&pos.filter(p=>edges[p].includes(i)).length>=2));
      const room=extra-locked.length-used.filter(i=>!s.open[i]&&!locked.includes(i)).length;
      fixed.push(...sharedCells.slice(0,Math.max(0,room)))
     }
     const open=regions(s.open,pos,size,true,fixed,rng).next().value;
     if(open)active=open;
     else if(parent){pos=parent.pos;active=parent.open}
     else {const plan=fallbackPlan||plans[rand(plans.length)];pos=plan.pos;active=plan.open}
    }
   }
   let seats;
   if(constrained){
    seats=needSeats(pos,active);
    if(!seats){
     const fallback=parent||witness;
     pos=fallback.pos;active=fallback.open;seats=needSeats(pos,active)
    }
   }
   const spots=shuffle(slots(pos,active)),g=seed.slice();
   const order=shuffle(pool.slice());
   if(constrained){
    shuffle(seats);
    for(const id of missing)g[seats.pop()]=(shopping?affordable:order).find(uid=>baseId(uid)===id)
   }
   if(parent){
    const remove=mode===1?3+rand(4):rand(3);
    for(const j of spots.slice(remove))if(!g[j]&&parent.g[j]&&!g.includes(parent.g[j])&&(!shopping||costOf(g)+costs[parent.g[j]]<=limitPT))g[j]=parent.g[j];
   }
   let rest=order.filter(id=>!g.includes(id));
   if(shopping){
    let left=limitPT-costOf(g);
    for(const i of spots)if(!g[i]){
     const j=rest.findIndex(uid=>costs[uid]<=left);
     if(j<0)break;
     g[i]=rest.splice(j,1)[0];left-=costs[g[i]]
    }
   }
   let count=g.filter(Boolean).length-pins.length;
   if(!shopping)for(const j of spots)if(!g[j]&&count<k){g[j]=rest.pop();count++}
   const occupied=spots.filter(i=>g[i]);
   let value=visit(g,pos);
   const steps=occupied.length?60+18*occupied.length:0;
   for(let t=0;t<steps;t++){
    // Move three copies in one proposal, crossing barriers where both
    // intermediate swaps would lose stars or violate a mandatory trait.
    if(restarts&&occupied.length>=3&&t%6===0){
     const i=occupied[rand(occupied.length)],j=occupied[rand(occupied.length)],h=occupied[rand(occupied.length)];
     if(i!==j&&j!==h&&i!==h){
      const a=g[i],b=g[j],c=g[h];g[i]=b;g[j]=c;g[h]=a;
      const v=visit(g,pos);
      if(v>=value||rng()<Math.exp((v-value)/(10000*(.02+8*(1-t/steps)**2))))value=v;
      else{g[i]=a;g[j]=b;g[h]=c}
      continue
     }
    }
    const ai=rand(occupied.length),i=occupied[ai],outside=rest.length&&rng()<.32,j=outside?rand(rest.length):spots[rand(spots.length)];
    if(!outside&&j===i)continue;
    const old=g[i],target=outside?rest[j]:g[j];
    g[i]=target;if(!outside)g[j]=old;
    let newValue=visit(g,pos);
    if(newValue>=value||rng()<Math.exp((newValue-value)/(10000*(.02+5*(1-t/steps)**2)))){
     value=newValue;
     if(outside)rest[j]=old;
     else if(!target)occupied[ai]=j
    }else{g[i]=old;if(!outside)g[j]=target}
   }
   // An identical local optimum has already had a complete polishing pass.
   if(extended&&local&&local.v>-Infinity&&repeated(local)){
    stale+=4;rounds++;continue
   }
   // Finish promising small layouts with a complete swap/substitution pass.
   if(k&&k<=12&&pool.length<=24&&local.v>=(elite[limit-1]?.v??0)){
    const candidate=local.g.slice(),bench=pool.filter(id=>!candidate.includes(id));
    for(const i of spots)if(candidate[i]){
     const id=candidate[i];
     for(const j of spots)if(i<j||!candidate[j]){
      if(id===candidate[j])continue;
      candidate[i]=candidate[j];candidate[j]=id;
      visit(candidate,pos);
      candidate[j]=candidate[i];candidate[i]=id
     }
     for(const other of bench){candidate[i]=other;visit(candidate,pos)}
     candidate[i]=id
    }
   }
   // Improve the best state from this round by moving an unlocked boundary
   // square together with its card. A move must admit a legal unlock order.
   if(extra&&size<36&&local.v>=(elite[limit-1]?.v??0)){
    const base=local;
    for(const i of occupied){
     if(s.open[i]||anchors.includes(i))continue;
     const candidate=base.g.slice(),id=candidate[i];candidate[i]=0;
     for(const j of cells)if(canUnlock(base.open,j)){
      candidate[j]=id;
      n++;
      if(score(candidate,pos)>local.v){
       const target=base.open.slice();target[i]=false;target[j]=true;
       if(unlockRoute(s.board,target).legal){active=target;visit(candidate,pos)}
      }
      candidate[j]=0
     }
    }
    active=base.open
   }
   // Some cards benefit from empty neighbors. Keep pins, try omitting other copies.
   if(extra||shopping||stars){
    let v=score(g,pos);
    for(const i of shuffle(occupied)){
     const id=g[i];g[i]=0;
     const next=visit(g,pos);
     if(next<v)g[i]=id;else v=next
    }
   }
   if(extended&&local&&local.v>-Infinity&&rounds%4===0&&performance.now()<end)repair(local)
   retain(local);
   stale=best>prior?0:stale+1;
   rounds++
  }
  const alt=elite.find(e=>e.pos.join()!==bp.join()||e.open.some((v,i)=>v!==bo[i]));
  if(alt)backup={g:alt.g,pos:alt.pos,open:alt.open}
 }
 if(exact){
  warming=false;
  enumerate()
 }
 if(!bg&&constrained)return fail("未找到符合条件的布局。");
 if(!bg)return report({error:'没有符合开格顺序及固定位置的排布，请增加可解锁格数。'});
 // A star ceiling proves only the primary score. Check local ties even after early exit.
 if(stars&&s.roles.slice(0,s.n).some(([name])=>zeroDodge(s,name))){
  active=bo;
  for(let pass=0;pass<8;pass++){
   const prior=best,g=bg,pos=bp,occupied=new Set(pos.flatMap(sq));
   const tower=pos[s.roles.findIndex(([name])=>zeroDodge(s,name))];
   for(let k=0;k<pos.length;k++)if(pos[k]!==tower){
    const swapped=pos.map(p=>p===tower?pos[k]:p===pos[k]?tower:p);
    if(valid({...s,open:bo},swapped))trial(g,swapped)
   }
   const slots=cells.filter(i=>bo[i]&&!occupied.has(i)&&!pins.includes(i));
   for(const i of slots){
    if(!g[i]||cards[baseId(g[i])].tag!==2||!areas[i][3].some(j=>sq(tower).includes(j)))continue;
    for(const j of slots)if(i!==j){
     const next=g.slice();next[i]=g[j];next[j]=g[i];trial(next,pos)
    }
    for(const uid of pool)if(!g.includes(uid)&&cards[baseId(uid)].tag!==2){
     const next=g.slice();next[i]=uid;trial(next,pos)
    }
   }
   if(best===prior)break
  }
 }
 update(true)
}
onmessage=e=>solve(e.data,d=>postMessage(d),e.data.checkOnly===true);
