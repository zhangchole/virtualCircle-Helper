const fields=['攻击','抗压','协同','积极','会心','闪避','破招','格挡'];
const grade=v=>gradeList.filter(([min])=>v>=min).at(-1)[1];
const aliases={'塔菲':'永雏塔菲','七海Nana7mi':'七海','东爱璃Lovely':'东爱璃','雫lulu':'雫るる','恬豆发芽了':'恬豆','伊万酱哒油':'伊万','雪糕cheese':'雪糕','宣小纸不怕火':'宣小纸','白神遥Haruka':'白神遥'};
// style_tbcharacterstyle: StyleID is scoped to the character.
const battleStyles={
 "星瞳":[{"id":1,"name":"七杀","duty":"生存担当","role":"输出/爆发","slot":"1/3号位","attr":"会心/闪避"},{"id":2,"name":"破军","duty":"进攻担当","role":"输出/连携","slot":"2/3号位","attr":"破招"}],
 "七海":[{"id":1,"name":"心之渊","duty":"生存担当","role":"承伤/恢复","slot":"1号位","attr":"格挡"},{"id":2,"name":"鲨之海","duty":"进攻担当","role":"输出/连携","slot":"2号位","attr":"破招"}],
 "扇宝":[{"id":1,"name":"铁壁","duty":"生存担当","role":"承伤/增益","slot":"1号位","attr":"格挡/闪避"},{"id":2,"name":"霸摔","duty":"进攻担当","role":"控制/位移","slot":"2/3号位","attr":"任意"}],
 "恬豆":[{"id":1,"name":"战豆","duty":"进攻担当","role":"伤害/增益","slot":"2号位","attr":"会心/破招"},{"id":2,"name":"奶豆","duty":"辅助担当","role":"承伤/位移","slot":"1/2号位","attr":"闪避"}],
 "雫るる":[{"id":1,"name":"砥牙","duty":"辅助担当","role":"承伤/恢复","slot":"3号位","attr":"任意"},{"id":2,"name":"武牙","duty":"生存担当","role":"输出/增益","slot":"1号位","attr":"闪避/会心"}],
 "东爱璃":[{"id":1,"name":"圣恩","duty":"生存担当","role":"承伤/输出","slot":"1号位","attr":"格挡"},{"id":2,"name":"王道","duty":"辅助担当","role":"辅助/位移","slot":"2/3号位","attr":"任意"}],
 "永雏塔菲":[{"id":1,"name":"不灭之塔","duty":"生存担当","role":"承伤/输出","slot":"1号位","attr":"格挡"},{"id":2,"name":"至高之塔","duty":"进攻担当","role":"输出/爆发","slot":"2号位","attr":"任意"}],
 "折原露露":[{"id":1,"name":"大馋麂子","duty":"生存担当","role":"承伤/控制","slot":"1号位","attr":"会心"},{"id":2,"name":"好大哥","duty":"进攻担当","role":"输出/恢复","slot":"2号位","attr":"破招"}],
 "雪糕":[{"id":1,"name":"运筹帷幄","duty":"进攻担当","role":"伤害/增益","slot":"2/3号位","attr":"破招/会心"},{"id":2,"name":"以身入局","duty":"生存担当","role":"承伤/增益","slot":"1号位","attr":"闪避/格挡"}],
 "早稻叽":[{"id":1,"name":"怠惰之罪","duty":"进攻担当","role":"减益/斩杀","slot":"2/3号位","attr":"无"},{"id":2,"name":"贪婪之罪","duty":"生存担当","role":"承伤/恢复","slot":"1号位","attr":"会心/破招"}],
 "白神遥":[{"id":1,"name":"傻子前辈","duty":"辅助担当","role":"承伤/增益","slot":"1号位","attr":"任意"},{"id":2,"name":"幸运豹豹","duty":"进攻担当","role":"输出/连携","slot":"2/3号位","attr":"会心/破招"}],
 "宣小纸":[{"id":1,"name":"不灭之纸","duty":"生存担当","role":"承伤/恢复","slot":"1号位","attr":"格挡"},{"id":2,"name":"冲锋之骑","duty":"进攻担当","role":"输出/斩杀","slot":"2号位","attr":"会心"}],
 "伊万":[{"id":1,"name":"街斗士","duty":"进攻担当","role":"承伤/连携","slot":"1号位","attr":"格挡"}]
};
function memberStyle(name,member){
 return battleStyles[name]?.find(style=>style.id===member?.styleId)
}
function baseStats(k){
 const custom=s.members[s.roles[k][0]].base;
 if(Array.isArray(custom)&&custom.length===8&&custom.every(x=>Number.isInteger(x)&&x>=0&&x<=999999))return custom;
 return null
}
// Formula.综合能力: estimate from available panel attributes. Unmodelled modifiers are neutral.
function estimatePower(v,mods={}){
 const [attack,hp,assist,positive,...counter]=v;
 const chances=counter.reduce((sum,x)=>sum+x/(x+2400),0);
 const raw=3*hp+30*attack+17500*chances+85*Math.max(0,assist/100-1)
  +330*Math.max(0,1-100/Math.max(1,positive))
  +170*(mods['驻场加成']||0)/100+110*(mods['连携加成']||0)/100+60*(mods['治疗效果']||0);
 return Math.floor(2.71828**(Math.max(0,raw)**(1/6)))
}
// Numeric skills unlock by individual willpower. The two rows at 30/900 stack.
function dutyRates(state,k){
 const rates={atk:0,hp:0,allyAtk:0,allyHp:0};
 state.roles.forEach(([name,,,will],i)=>{
  if(will<30)return;
  const duty=memberStyle(name,state.members?.[name])?.duty;
  const tiers=will>=900?2:1;
  if(i===k){
   if(duty==='进攻担当')rates.atk=tiers;
   if(duty==='生存担当')rates.hp=tiers*15
  }else if(duty==='辅助担当'){
   rates.allyAtk++;
   if(will>=900)rates.allyHp+=15
  }
 });
 return rates
}
function panelTotals(type,stars,rates,attack,hp,atkPct,hpPct){
 const ten=Math.floor(stars/10),twenty=Math.floor(stars/20);
 const dutyAtk=rates.atk*ten+rates.allyAtk*twenty;
 const dutyHp=rates.hp*ten+rates.allyHp*twenty;
 // Only the extra spotlight bonuses are capped, before adjacent card multipliers.
 const spotlight=type.startsWith('聚光灯');
 const bonus=stars+(spotlight?Math.min(stars,300):0);
 const hpBonus=stars*15+(spotlight?Math.min(stars*15,6000):0);
 const extraHp=type==='合锋破阵'&&stars>=100?3*stars:0;
 // Card percentages are in tenths of a percent. Round once after summing all sources.
 const apply=(v,pct)=>Math.round(v*(1000+Math.round(pct*10))/1000);
 return {attack:apply(attack+bonus+dutyAtk,atkPct),hp:apply(hp+hpBonus+extraHp+dutyHp,hpPct),
  dutyAtk,dutyHp,shared:twenty>0&&rates.allyAtk>0}
}
function playerDetails(k){
 const base=baseStats(k),pos=s.pos[k],effects=boardEffects(boards[s.board],s.pos,k,stats.total),mods={...effects};
 const links=stats.rows.filter(row=>areas[row.i][3].some(j=>sq(pos).includes(j)));
 for(const r of links){
  const [names,scale,values]=cardAttributes[baseId(r.id)];
  names.forEach((name,j)=>{
   const key=name.replace(/值$/,'');
   mods[key]=(mods[key]||0)+(scale[j]?stats.total:values[r.star-1][j])
  })
 }
 const totals=panelTotals(boards[s.board].name,stats.total,dutyRates(s,k),base?.[0]||0,base?.[1]||0,mods['攻击']||0,mods['抗压']||0);
 const values=fields.map((name,j)=>(base?.[j]||0)+(mods[name]||0));
 values[0]=totals.attack;values[1]=totals.hp;
 return {base,links,mods,effects,values,totals,power:base?estimatePower(values,mods):null}
}
function strategyNote(k,d){
 const type=boards[s.board].name;
 if(type==='合锋破阵'&&stats.total>=100)return '<div class="pnote">已计入额外抗压 +'+3*stats.total+'</div>';
 if(type!=='村好剑')return '';
 const notes=[];
 if(s.pos.length>=2)notes.push('2 号位首次登场后，全队驻场增伤 +15%');
 if(k===0&&stats.total>=50)notes.push('1 号位克制对手时，对抗结束后对应属性 +25%'+(d.base?' · '+d.values.slice(4).map((v,j)=>fields[j+4]+' '+Math.round(v*1.25)).join(' / '):''));
 return notes.length?'<div class="pnote">'+notes.join('<br>')+'</div>':''
}
function panelHTML(k,d){
 const [name,l,p,w]=s.roles[k],attrs=[w,l,p],{values,base,links,power}=d;
 function row(label,num,plus,sym=''){
  return '<div class="p-line"><span>'+sym+label+'</span><b>'+num+'</b><em>'+plus+'</em></div>'
 }
 const lines=fields.map((name,j)=>{
  const display=Math.round(values[j]);
  const delta=+(display-(base?.[j]||0)).toFixed(1);
  const mark=j>=4?icon([3,2,4,1][j-4]):'';
  return row(name,base?display:'—',base&&delta?'(+'+delta+')':'',mark)
 });
 const style=memberStyle(name,s.members[name]);
 return '<div class="ptop">'+esc(name)+' <small>估算</small></div>'+
 (style?'<div class="styleHint">'+style.name+' · '+style.role+' · 推荐 '+style.slot+'</div>':'')+'<h4>养成属性</h4>'+
 attrs.map((v,j)=>row(['意志','逻辑','感知'][j],grade(v),'('+v+')')).join('')+
 '<h4>角色属性</h4>'+lines.slice(0,4).join('')+'<h4>对抗属性</h4>'+lines.slice(4).join('')+
 (d.totals.dutyAtk||d.totals.dutyHp?'<div class="pnote">担当（百分比前）'+(d.totals.dutyAtk?' 攻击 +'+d.totals.dutyAtk:'')+(d.totals.dutyHp?' 抗压 +'+d.totals.dutyHp:'')+(d.totals.shared?' · 含辅助估算':'')+'</div>':'')+
 (Object.keys(d.effects).length?'<div class="pnote">芯盒 · '+Object.entries(d.effects).map(([a,v])=>(a==='连携加成'?'援助增伤':a==='驻场加成'?'驻场增伤':a)+' +'+v+'%').join('、')+'</div>':'')+
 strategyNote(k,d)+'<div class="power">综合战力 <b>'+(power??'—')+'</b></div><div class="pnote">'+
 (base?'相邻心得卡 '+links.length+' 张 · 绿色为相对基础值的增量':'请点击「战斗属性」填写面板数值')+'</div>'
}
const trainingFields=['意志','逻辑','感知'];
function editBase(k,draft){
 const name=teamNames()[k],member=s.members[name];
 const training=draft?.training??[2,0,1].map(i=>member.actual?.[i]??'');
 const base=draft?.base??member.base;
 const inputs=(labels,values,prefix,max)=>labels.map((label,i)=>
  `<label>${label}<input type="number" id="${prefix}${i}" min="0" max="${max}" value="${esc(values?.[i]??'')}"></label>`
 ).join('');
 const icon=$('scanIcon').outerHTML?.replace('id="scanIcon"','')||'';
 modal(`<section class="baseEditor">
  <div class="baseHeading"><h3>${esc(name)} · 基础属性</h3>
   <button class="scanAction" onclick="scanBase(${k})">${icon}识别截图</button>
  </div>
  <p>请填写角色当前未加成的面板数值。</p>
  <div class="basegrid trainingGrid">${inputs(trainingFields,training,'training',9999)}</div>
  <div class="basegrid">${inputs(fields,base,'base',999999)}</div>
  <p class="attrnote" id="baseError">排布后只叠加芯盒与心得卡效果。</p>
  <button onclick="saveBase(${k},true)">清空战斗属性</button>
  <button class="primary" onclick="saveBase(${k},false)">应用基础属性</button>
 </section>`)
}
function scanBase(k){
 const draft={training:trainingFields.map((_,i)=>$('training'+i).value),base:fields.map((_,i)=>$('base'+i).value)};
 openScan(k,draft)
}
function saveBase(k,reset){
 const training=trainingFields.map((_,i)=>$('training'+i).value);
 const values=fields.map((_,i)=>$('base'+i).valueAsNumber);
 const emptyBase=fields.every((_,i)=>$('base'+i).value==='');
 if(!reset){
  if(!training.every(v=>v===''||Number.isInteger(+v)&&+v>=0&&+v<=9999)){
   $('baseError').textContent='意志、逻辑和感知请填写 0 至 9999 的整数。';return
  }
  if(!emptyBase&&!values.every(v=>Number.isInteger(v)&&v>=0&&v<=999999)){
   $('baseError').textContent='请填写全部 8 个基础值，使用 0 至 999999 的整数。';return
  }
 }
 before();
 const member=s.members[teamNames()[k]];
 if(!reset){
  member.actual=[training[1],training[2],training[0]].map(v=>v===''?null:+v);
  syncTeam(s,s.roles.map(r=>r[0]))
 }
 member.base=reset||emptyBase?null:values;
 $('dialog').close();render()
}
function hideTip(){$('roleTip').hidden=true}
function showTip(node){
 if(!node||gesture||worker||action==='pin')return;
 const k=s.pos.indexOf(+node.dataset.i);
 if(k<0)return;
 const tip=$('roleTip'),rect=node.getBoundingClientRect();
 tip.innerHTML=panelHTML(k,playerDetails(k));tip.hidden=false;
 const width=tip.offsetWidth,height=tip.offsetHeight;
 const x=rect.right+width+18<innerWidth?rect.right+10:rect.left-width>10?rect.left-width-10:Math.max(8,Math.min(innerWidth-width-8,rect.left));
 tip.style.left=x+'px';tip.style.top=Math.max(6,Math.min(innerHeight-height-6,rect.top+rect.height/2-height/2))+'px'
}
function bindPanel(){
 const board=$('board');
 board.addEventListener('pointerover',e=>{if(e.pointerType==='mouse')showTip(e.target.closest('.tile.role'))});
 board.addEventListener('pointerout',e=>{if(e.pointerType==='mouse')hideTip()});
 board.addEventListener('focusin',e=>{if(e.target.matches('.role:focus-visible'))showTip(e.target)});
 board.addEventListener('focusout',hideTip);
 document.addEventListener('pointerdown',hideTip,true);
 window.addEventListener('scroll',hideTip,true);window.addEventListener('resize',hideTip);
 board.addEventListener('click',e=>{
  if(!matchMedia('(hover: none), (pointer: coarse)').matches||ignoreClick)return;
  const btn=e.target.closest('.role');if(!btn||action!=='move')return;
  const i=+btn.dataset.i;
  if(i===selected)showTip(board.querySelector('[data-i="'+i+'"]'))
 });
}
