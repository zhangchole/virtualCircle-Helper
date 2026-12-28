// Enumerate final unlocked regions, not permutations of the same unlock route.
// Player squares are mandatory. An isolated mandatory square needs a bridge.
function* regions(start,pos,size,random=false){
 const required=start.slice();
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
 const extra=s.expand||0,size=s.open.filter(Boolean).length+extra;
 if(size>36||size<4*s.n+pins.length)return report({error:'格数不足以容纳角色和固定卡，请调整可解锁格数。'});
 const full={...s,open:cells.map(()=>true)};
 const sets=roleSets(extra?full:s).filter(pos=>!extra||pos.flatMap(sq).filter(i=>!s.open[i]).length<=extra);
 const pool=Object.keys(s.pick).map(Number).filter(id=>!seed.includes(id)),free=size-4*s.n-pins.length;
 if(!sets.length)return report({error:'没有能容纳所有角色的 2×2 区域，请增加可解锁格数或减少上阵人数。'});
 const k=Math.min(free,pool.length);
 const slots=(pos,open)=>{const used=pos.flatMap(sq);return cells.filter(i=>open[i]&&!seed[i]&&!used.includes(i))};
 // Copies with the same card and base stars are interchangeable during search.
 const buckets=new Map();
 for(const uid of pool){
  const key=baseId(uid)+'/'+s.pick[uid];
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
 const minimum=extra?0:k;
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
   else for(const open of regions(s.open,pos,size))yield {pos,open}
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
 let best=-1,bg,bp,n=0,then=performance.now(),bo,active=s.open,score=makeScorer(s);
 function update(done=false){
  const now=performance.now();
  if(!done&&now-then<200)return;
  then=now;report({g:bg,pos:bp,open:bo,n,best,done,exact,capacity,elapsed:(now-start)/1000})
 }
 function trial(g,pos){
  const v=score(g,pos);
  if(v>best){best=v;bg=g.slice();bp=pos.slice();bo=active}
  if((++n&2047)===0)update();
  return v
 }
 // Keep an existing legal lineup as a baseline even while planning extra cells.
 if(valid(s)&&matchesInventory(s,s.grid)&&s.grid.filter(Boolean).length===k+pins.length){
  if(extra)active=regions(s.open,s.pos,size).next().value;
  if(active)trial(s.grid,s.pos);
  active=s.open
 }
 const rand=m=>Math.floor(Math.random()*m);
 if(exact){
  for(const {pos,open} of plans||layouts()){
   active=open;
   const spots=slots(pos,open),g=seed.slice();
   const used=groups.map(()=>0);
   function place(first,left){
    if(!left){trial(g,pos);return}
    for(let i=first;i<=spots.length-left;i++){
     const cell=spots[i];
     for(let j=0;j<groups.length;j++){
      if(used[j]===groups[j].length)continue;
      g[cell]=groups[j][used[j]++];
      place(i+1,left-1);
      used[j]--;g[cell]=0
     }
    }
   }
   for(let count=k;count>=minimum;count--)place(0,count)
  }
 }else{
  const shuffle=a=>{for(let i=a.length-1;i>0;i--){let j=rand(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
  let rounds=0;
  while(performance.now()-start<budget*1000||!bg){
   const reuse=bg&&Math.random()<.63;
   let pos=reuse&&Math.random()<.52?bp:sets[rand(sets.length)];
   active=s.open;
   if(extra){
    if(reuse&&Math.random()<.4){pos=bp;active=bo}
    else{
     let layout;
     if(!rounds||Math.random()<.15)layout=plans[rand(plans.length)];
     else{
      const open=regions(s.open,pos,size,true).next().value;
      layout=open?{pos,open}:plans[rand(plans.length)]
     }
     pos=layout.pos;active=layout.open
    }
   }
   if(reuse&&!s.fixed&&Math.random()<.38){
    const alt=bp.slice(),a=rand(s.n),b=rand(s.n);
    if(a!==b)[alt[a],alt[b]]=[alt[b],alt[a]];
    else alt[a]=sets[rand(sets.length)][a];
    if(valid({...s,open:active},alt))pos=alt
   }
   const spots=shuffle(slots(pos,active)),g=seed.slice();
   const order=shuffle(pool.slice());
   if(reuse){
    for(const j of spots)g[j]=bg[j];
    order.sort((a,b)=>Number(bg.includes(a))-Number(bg.includes(b))) // pop previously chosen cards first
   }
   const rest=order.filter(id=>!g.includes(id));
   let count=g.filter(Boolean).length-pins.length;
   for(const j of spots)if(!g[j]&&count<k){g[j]=rest.pop();count++}
   const occupied=spots.filter(i=>g[i]);
   let value=trial(g,pos);
   const steps=k?60+18*k:0;
   for(let t=0;t<steps;t++){
    const ai=rand(k),i=occupied[ai],outside=rest.length&&Math.random()<.32,j=outside?rand(rest.length):spots[rand(spots.length)];
    if(!outside&&j===i)continue;
    const old=g[i],target=outside?rest[j]:g[j];
    g[i]=target;if(!outside)g[j]=old;
    let newValue=trial(g,pos);
    if(newValue>=value||Math.random()<Math.exp((newValue-value)/(10000*(.02+5*(1-t/steps)**2)))){
     value=newValue;
     if(outside)rest[j]=old;
     else if(!target)occupied[ai]=j
    }else{g[i]=old;if(!outside)g[j]=target}
   }
   // Some cards benefit from empty neighbors. Keep pins, try omitting other copies.
   if(extra){
    let v=score(g,pos);
    for(const i of shuffle(occupied)){
     const id=g[i];g[i]=0;
     const next=trial(g,pos);
     if(next<v)g[i]=id;else v=next
    }
   }
   rounds++
  }
 }
 if(!bg)return report({error:'没有符合开格顺序及固定位置的排布，请增加可解锁格数。'});
 update(true)
}
onmessage=e=>solve(e.data,d=>postMessage(d));
