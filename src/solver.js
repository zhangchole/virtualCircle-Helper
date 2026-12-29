// Enumerate final unlocked regions, not permutations of the same unlock route.
// Player squares are mandatory. An isolated mandatory square needs a bridge.
function* regions(start,pos,size,random=false,pins=[]){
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
   const j=Math.floor(Math.random()*(i+1));[front[i],front[j]]=[front[j],front[i]]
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
function solve(s,report){
 const pins=s.pins||[],seed=cells.map(i=>pins.includes(i)?s.grid[i]:0);
 const original=s;
 if(s.planned?.length)s={...s,...planningBase(s)};
 const extra=s.expand||0,size=s.open.filter(Boolean).length+extra;
 if(size>36||size<4*s.n+pins.length)return report({error:'格数不足以容纳角色和固定卡，请调整可解锁格数。'});
 const full={...s,open:cells.map(()=>true)};
 const sets=roleSets(extra?full:s).filter(pos=>!extra||pos.flatMap(sq).filter(i=>!s.open[i]).length<=extra);
 const pool=Object.keys(s.pick).map(Number).filter(id=>!seed.includes(id)),free=size-4*s.n-pins.length;
 if(!sets.length)return report({error:'没有能容纳所有角色的 2×2 区域，请增加可解锁格数或减少上阵人数。'});
 const shopping=!!s.shop?.budgeted,limitPT=shopping?s.shop.pt:0;
 const costs=Object.fromEntries(Object.keys(s.pick).map(uid=>[uid,cardCost(s,uid)]));
 const pinnedCost=layoutCost(s,seed);
 if(shopping&&(!Number.isSafeInteger(limitPT)||limitPT<0))return report({error:'请先填写有效的 PT 总预算。'});
 if(pinnedCost>limitPT)return report({error:'固定卡需要 '+pinnedCost+' PT，超过预算。请解除固定或调整预算。'});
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
 if(minPT>limitPT)return fail('固定卡及必激活特性至少需要 '+minPT+' PT，当前预算 '+limitPT+' PT。');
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
   const room=extra-[...occupied,...pins].filter(i=>!s.open[i]).length;
   if(room<0)continue;
   // Already open special cells are interchangeable. Enumerate only the
   // remaining locked ones and check that a connected unlock route exists.
   const seats=cells.filter(i=>special[i]&&!occupied.includes(i)&&!seed[i]);
   const locked=seats.filter(i=>!s.open[i]);
   const ready=seats.length-locked.length;
   maxSpecial=Math.max(maxSpecial,must.length-missing.length+ready+Math.min(room,locked.length));
   const need=Math.max(0,missing.length-ready);
   if(need>room||need>locked.length)continue;
   if(!extra)return {pos,open:s.open};
   const chosen=[];
   function search(first){
    if(chosen.length===need)return regions(s.open,pos,size,false,pins.concat(chosen)).next().value;
    for(let i=first;i<=locked.length-(need-chosen.length);i++){
     chosen.push(locked[i]);const open=search(i+1);chosen.pop();
     if(open)return open
    }
   }
   const open=search(0);
   if(open)return {pos,open}
  }
 }
 const witness=constrained?firstFeasible():null;
 if(constrained&&!witness){
  if(maxSpecial<must.length)return fail('需要 '+must.length+' 个特性格，当前格数和固定位置下最多可用 '+maxSpecial+' 个。普通格不能激活特性。');
  return fail('已检查所有允许的角色位置、特性格和开格路径。可增加可解锁格数、解除固定位置或减少必选特性。')
 }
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
 const minimum=shopping?missing.length:extra?0:k;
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
   else for(const open of regions(s.open,pos,size,false,pins))yield {pos,open}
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
 let bestCost=Infinity,backup,best=-1,bg,bp,n=0,rejected=0,then=performance.now(),bo,active=s.open,score=makeScorer(s);
 function update(done=false){
  const now=performance.now();
  if(!bg||(!done&&now-then<200))return;
  then=now;report({g:bg,pos:bp,open:bo,backup,n,best,done,exact,capacity,elapsed:(now-start)/1000})
 }
 function trial(g,pos){
  const cost=shopping?layoutCost(s,g):0;
  if(cost>limitPT||constrained&&!meetsTraits(s,g)){
   if((++rejected&2047)===0)update();
   return -Infinity
  }
  const v=score(g,pos);
  if(v>best||v===best&&cost<bestCost){bestCost=cost;best=v;bg=g.slice();bp=pos.slice();bo=active}
  if((++n&2047)===0)update();
  return v
 }
 // Keep an existing legal lineup as a baseline even while planning extra cells.
 if(valid(original)&&matchesInventory(s,s.grid)&&(shopping||extra||s.grid.filter(Boolean).length===k+pins.length)&&s.grid.every((id,i)=>!id||original.open[i]&&!s.pos.some(p=>sq(p).includes(i)))){
  if(extra)active=regions(original.open,s.pos,size).next().value;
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
  for(const i of slots(witness.pos,active))if(!g[i]&&rest.length&&(!shopping||layoutCost(s,g)+costs[rest.at(-1)]<=limitPT))g[i]=rest.pop();
  trial(g,witness.pos);
  then=-Infinity;update()
 }
 const rand=m=>Math.floor(Math.random()*m);
 if(exact){
  for(const {pos,open} of plans||layouts()){
   active=open;
   if(constrained&&!needSeats(pos,open))continue;
   const spots=slots(pos,open),g=seed.slice();
   const used=groups.map(()=>0);
   function place(first,left,spent=pinnedCost){
    if(!left){trial(g,pos);return}
    for(let i=first;i<=spots.length-left;i++){
     const cell=spots[i];
     for(let j=0;j<groups.length;j++){
      if(used[j]===groups[j].length)continue;
      const cost=costs[groups[j][0]];
      if(spent+cost>limitPT)continue;
      g[cell]=groups[j][used[j]++];
      place(i+1,left-1,spent+cost);
      used[j]--;g[cell]=0
     }
    }
   }
   for(let count=k;count>=minimum;count--)place(0,count)
  }
 }else{
  const shuffle=a=>{for(let i=a.length-1;i>0;i--){let j=rand(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
  // One representative per distinct board geometry, ranked by the active objective.
  const elite=[],limit=16;
  // For Triangle Offense, each shared edge-neighbor is a possible +10.
  // Sample several legal starts without excluding lower-link arrangements.
  const triangle=s.n===3&&boards[s.board].name==='三角进攻';
  const edges=cells.map(p=>cells.filter(i=>!sq(p).includes(i)&&areas[i][3].some(j=>sq(p).includes(j))));
  function shared(pos){
   const links=new Uint8Array(36);
   for(const p of pos)for(const i of edges[p])links[i]++;
   let room=extra,count=0,optional=0;
   for(const i of pos.flatMap(sq)){links[i]=0;if(!s.open[i])room--}
   for(const i of cells)if(links[i]>=2){if(s.open[i])count++;else optional++}
   return count+Math.min(room,optional)
  }
  let rounds=0,stale=0,local;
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
   const prior=best;
   local=null;
   // Reserve independent restarts even when a very good early solution exists.
   const parent=elite.length&&rounds%4&&stale%40<32?elite[Math.floor(Math.random()**2*elite.length)]:null;
   let pos=parent?parent.pos:sets[rand(sets.length)];
   if(!parent&&triangle&&rounds%12!==8){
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
    if(a!==b&&Math.random()<.3)[alt[a],alt[b]]=[alt[b],alt[a]];
    else alt[a]=sets[rand(sets.length)][a];
    if(valid(extra?full:s,alt))pos=alt
   }
   if(extra){
    if(parent&&mode===1)active=parent.open;
    else{
     // Keep part of a successful region, then regrow the rest around roles and pins.
     const fixed=pins.slice();
     if(parent&&mode===2){
      const movable=shuffle(cells.filter(i=>parent.open[i]&&!s.open[i]&&!pins.includes(i)&&!pos.some(p=>sq(p).includes(i))));
      fixed.push(...movable.slice(1+rand(3)))
     }
     if(!parent&&triangle&&rounds%12!==8){
      const used=pos.flatMap(sq);
      const sharedCells=shuffle(cells.filter(i=>!s.open[i]&&!used.includes(i)&&!pins.includes(i)&&pos.filter(p=>edges[p].includes(i)).length>=2));
      const room=extra-[...used,...pins].filter(i=>!s.open[i]).length;
      fixed.push(...sharedCells.slice(0,Math.max(0,room)))
     }
     const open=regions(s.open,pos,size,true,fixed).next().value;
     if(open)active=open;
     else if(parent){pos=parent.pos;active=parent.open}
     else {const plan=plans[rand(plans.length)];pos=plan.pos;active=plan.open}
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
    for(const j of spots.slice(remove))if(!g[j]&&parent.g[j]&&!g.includes(parent.g[j])&&(!shopping||layoutCost(s,g)+costs[parent.g[j]]<=limitPT))g[j]=parent.g[j];
   }
   let rest=order.filter(id=>!g.includes(id));
   if(shopping){
    let left=limitPT-layoutCost(s,g);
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
    const ai=rand(occupied.length),i=occupied[ai],outside=rest.length&&Math.random()<.32,j=outside?rand(rest.length):spots[rand(spots.length)];
    if(!outside&&j===i)continue;
    const old=g[i],target=outside?rest[j]:g[j];
    g[i]=target;if(!outside)g[j]=old;
    let newValue=visit(g,pos);
    if(newValue>=value||Math.random()<Math.exp((newValue-value)/(10000*(.02+5*(1-t/steps)**2)))){
     value=newValue;
     if(outside)rest[j]=old;
     else if(!target)occupied[ai]=j
    }else{g[i]=old;if(!outside)g[j]=target}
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
     if(s.open[i])continue;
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
   if(extra||shopping){
    let v=score(g,pos);
    for(const i of shuffle(occupied)){
     const id=g[i];g[i]=0;
     const next=visit(g,pos);
     if(next<v)g[i]=id;else v=next
    }
   }
   retain(local);
   stale=best>prior?0:stale+1;
   rounds++
  }
  const alt=elite.find(e=>e.pos.join()!==bp.join()||e.open.some((v,i)=>v!==bo[i]));
  if(alt)backup={g:alt.g,pos:alt.pos,open:alt.open}
 }
 if(!bg&&constrained)return fail("未找到符合条件的布局。");
 if(!bg)return report({error:'没有符合开格顺序及固定位置的排布，请增加可解锁格数。'});
 update(true)
}
onmessage=e=>solve(e.data,d=>postMessage(d));
