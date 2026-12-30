// Recommendations inferred from the named styles, not combat multipliers.
// These are team traits. Being next to a card grants stats, not exclusive use of its trait.
const preferredTraits={
 七杀:[92301,92201,94301],破军:[92404,92402,93405],
 心之渊:[92101,93105,93103],鲨之海:[92404,92403,93405],
 铁壁:[92201,93203,92104],霸摔:[93205,94301,93302],
 战豆:[93205,94301,92301],奶豆:[92201,93203,93103],
 砥牙:[93103,94301,92101],武牙:[92201,92302,92303],
 圣恩:[93104,92101,93101],王道:[92104,93302,94301],
 不灭之塔:[93104,92101,93105],至高之塔:[93205,94301,93302],
 大馋麂子:[92301,93304,92303],好大哥:[93205,92404,93405],
 运筹帷幄:[92301,92404,94301],以身入局:[93202,93101,93205],
 怠惰之罪:[93205,93302,94402],贪婪之罪:[92404,92402,92301],
 傻子前辈:[93101,93203,93104],幸运豹豹:[92301,92404,94301],
 不灭之纸:[93104,93101,93103],冲锋之骑:[92301,93301,93205],
 街斗士:[92101,92104,93101]
};
const fitTags=['','格挡','闪避','会心','破招'];
const needsBackup=new Set([92104,92204,93205,93206,93302,94301,94302]);
const needsDodge=new Set([92201,92202,92203,92204,92302,93201,93203,93206]);
// Snapshot BattleElementConf: interpolate BEFORE converting integral parameters.
function normalParam(id,index,logic){
 const curve=traitCurves[id]?.[index];
 if(!curve)return null;
 const [integer,nodes]=curve,x=Math.max(0,Math.min(nodes.length-1,logic/50)),i=Math.floor(x);
 const y=nodes[i]+((nodes[i+1]??nodes[i])-nodes[i])*(x-i);
 return integer?Math.trunc(y):y
}
function normalStrength(id,logic){
 const series=traitCurves[id];
 if(!series)return 1;
 const keys=Object.keys(series);
 return keys.reduce((a,j)=>a+normalParam(id,j,logic)/series[j][1].at(-1),0)/keys.length
}
// Index by card trigger, not by the icon printed on the card.
const triggerType={91304:3,92104:1,92302:2,92303:3,92402:4,93101:1,93105:1,
 93203:2,93206:2,93303:3,93402:4,93403:4,94102:1,94302:3};
const teamStat={92101:1,92201:2,92301:3,92404:4};
function fitProfile(s,k){
 const name=s.roles[k][0],member=s.members?.[name],style=memberStyle(name,member);
 const values=member?.base,known=Array.isArray(values)&&values.length===8&&values.every(x=>Number.isFinite(x)&&x>=0);
 const [atk,hp,,,focus,dodge,crush,block]=known?values:[100,1500,100,100,100,100,100,100];
 const role=style?.role||'',attr=style?.attr||'',slot=style?.slot||'';
 const tank=role.includes('承伤'),damage=/输出|伤害|斩杀/.test(role);
 const front=s.n===1||slot==='1号位'?1:slot&&!slot.includes('1')?0.15:0.6;
 const noDodge=zeroDodge(s,name);
 const preferred=fitTags.map((tag,t)=>t>0&&attr.includes(tag));
 const weight=preferred.map((yes,t)=>noDodge&&t===2?0:yes?2.4:preferred.some(Boolean) ? 0.5:1);
 const extras={'驻场加成':front,'连携加成':s.n===1?0:1-front*.85,'同接减伤':front*1.3,
  '治疗效果':role.includes('恢复') ? 0.55:.08,'抗压穿透':damage?1:.65,'积极':.55,'协同':s.n>1 ? 0.5:0};
 return {name,known,style,preferred,noDodge,weight,extras,atk,hp,front,
  counter:[0,block,dodge,focus,crush],attackW:damage?1.25:tank ? 0.85:1,hpW:tank?1.25:damage ? 0.85:1,
  priority:preferredTraits[style?.name]||[]}
}
function makeFitModel(s,board,logic){
 const profiles=s.roles.slice(0,s.n).map((_,k)=>fitProfile(s,k));
 const anyDodge=profiles.some(p=>!p.noDodge);
 // Cache level effects for each physical card and each recipient, including duplicate copies.
 const effects={},traitValues={},matches={},teamRates={},affinity={};
 for(const uid of Object.keys(s.pick)){
  const id=baseId(uid),card=cards[id],t=card.tag;
  const [names,scales,levels]=cardAttributes[id],row=levels[s.pick[uid]-1];
  effects[uid]=profiles.map(p=>{
   let atk=0,hp=0,other=0;
   for(let j=0;j<names.length;j++){
    if(scales[j])continue;
    if(names[j]==='攻击')atk+=row[j];
    else if(names[j]==='抗压')hp+=row[j];
    else other+=row[j]*(p.extras[names[j]]||0)
   }
   return {atk,hp,other,t}
  });
  if(!card.battle||id in traitValues)continue;
  const useful=!(s.n<2&&needsBackup.has(id)||!anyDodge&&needsDodge.has(id));
  const partners=profiles.filter(p=>p.priority.includes(id));
  const aligned=profiles.some(p=>p.preferred[t]);
  // One bonus per unique active trait; synergy depends on the entire team.
  matches[id]=useful?partners.map(p=>p.name):[];
  // Direct team percentages enter only the combat estimate, never the visible panel.
  if(teamStat[id]||id===94101)teamRates[id]=useful?normalParam(id,0,logic)/100:0;
  const scale=normalStrength(id,logic);
  // A style preference is distinct from the percentage itself. Reward it once per team.
  affinity[id]=useful&&partners.length?(6+2*(partners.length-1))*scale:0;
  const recipients=(id===92104||id===93206)?Math.min(1,(s.n-1)/2):1;
  traitValues[id]=useful?(2+card.rank+(aligned?1:0))*scale*recipients:0
 }
 const boost=new Float64Array(5),potential=new Float64Array(5);
 const counters=profiles.map(()=>new Uint8Array(5));
 const linked=profiles.map(()=>[]);
 const rating=(x,base)=>100*Math.log1p(x/base);
 const chance=x=>x/(2400+x);
 const rates=profiles.map((_,k)=>dutyRates(s,k));
 return function(g,pos,tiles,masks,total,audience,traits,detail){
  for(let k=0;k<pos.length;k++)linked[k].length=0;
  let deadDodge=0;
  for(const i of tiles)for(let k=0;k<pos.length;k++)if(masks[i]&(1<<k)){
   linked[k].push(g[i]);
   if(profiles[k].noDodge&&masks[i]===(1<<k)&&effects[g[i]][k].t===2)deadDodge++
  }
  const result=detail?[]:null;
  let sum=0;
  boost.fill(0);potential.fill(0);
  for(const id of traits)if(teamStat[id])boost[teamStat[id]]=teamRates[id];
  const guard=traits.has(94101)?teamRates[94101]:0;
  let weightSum=0;
  for(let k=0;k<pos.length;k++){
   const p=profiles[k],count=counters[k];count.fill(0);
   let atk=0,hp=0,extra=0;
   for(const uid of linked[k]){
    const e=effects[uid][k];atk+=e.atk;hp+=e.hp;extra+=e.other;count[e.t]++
   }
   const totals=panelTotals(board.name,total,rates[k],p.atk,p.hp,atk,hp);
   const fixedAtk=totals.attack-p.atk,fixedHp=totals.hp-p.hp;
   // Diminishing returns on panel growth; floors prevent tiny/zero input from dominating.
   let points=p.attackW*rating(fixedAtk,Math.max(80,p.atk))+p.hpW*rating(fixedHp,Math.max(1200,p.hp));
   // No enemy inputs: estimate unsuppressed single-stat potential, not proc odds.
   const exposure=0.5+p.front;
   weightSum+=exposure;
   for(let t=1;t<=4;t++){
    if(t===2&&p.noDodge)continue;
    const x=p.counter[t],final=(x+total*count[t])*(1+boost[t]);
    const prob=chance(final);
    points+=140*p.weight[t]*(prob-chance(x));
    potential[t]+=prob*exposure
   }
   if(guard)points+=p.hpW*rating(guard,1);
   const boardMod=boardEffects(board,pos,k,total);
   extra+=(boardMod['驻场加成']||0)*p.extras['驻场加成']+(boardMod['连携加成']||0)*p.extras['连携加成'];
   sum+=points+extra;
   if(detail)result.push({totals,name:p.name,style:p.style?.name,deadDodge:p.noDodge?deadDodge:0,known:p.known,atk,hp,
    focus:fitTags.slice(1).filter((_,j)=>p.preferred[j+1]),links:linked[k].length,
    hits:count.reduce((sum,n,t)=>sum+(p.preferred[t]?n:0),0),
    gain:fitTags.slice(1).map((name,j)=>({name,v:count[j+1]*total,preferred:p.preferred[j+1],ignored:p.noDodge&&j===1})).filter(x=>x.v),
    traits:[...traits].filter(id=>matches[id]?.includes(p.name))})
  }
  let traitPoints=0;
  for(let t=1;t<=4;t++)potential[t]/=Math.max(.001,weightSum);
  for(const id of traits){
   if(teamStat[id]||id===94101){traitPoints+=affinity[id];continue}
   const t=triggerType[id];
   // Smooth trigger weighting. 15% is a heuristic reference, not a game threshold.
   const opportunity=id===93304?potential[1]+potential[2]+potential[4]:potential[t];
   const relevance=opportunity==null?1:2*opportunity/(opportunity+.15);
   traitPoints+=(traitValues[id]+affinity[id])*relevance
  }
  // A percentage-like utility scale for search, not a prediction of win probability.
  // Heuristic opportunity cost for a dodge slot that benefits no adjacent recipient.
  // Keep the card's real attack, HP, star and team effects intact.
  const utility=-10*deadDodge+sum/Math.max(1,pos.length)+traitPoints+12*Math.log1p(audience/1500);
  return {utility,result}
 }
}
