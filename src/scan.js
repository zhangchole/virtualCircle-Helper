// Offline screenshot reader. Pixel buffers are transient and never persisted.
function scanPixels(image){
 const scale=Math.min(1,3600/image.width,2400/image.height);
 const canvas=document.createElement('canvas'),w=canvas.width=Math.round(image.width*scale),h=canvas.height=Math.round(image.height*scale);
 const ctx=canvas.getContext('2d',{willReadFrequently:true});
 ctx.drawImage(image,0,0,w,h);
 return {canvas,w,h,data:ctx.getImageData(0,0,w,h).data}
}
function scanRuns(a,b,has){
 const out=[];let start=-1;
 for(let i=Math.round(a);i<=Math.round(b);i++){
  if(i<b&&has(i)){if(start<0)start=i}
  else if(start>=0){out.push([start,i]);start=-1}
 }
 return out
}
function scanShape(w,h,test,size=24){
 const a=new Float32Array(size*size);
 for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(test(x,y)){
  const i=((y+.5)*size/h|0)*size+((x+.5)*size/w|0);
  a[i]+=size*size/(w*h)
 }
 let total=0;
 for(let i=0;i<a.length;i++)total+=a[i]=Math.min(1,a[i]);
 return {a,total}
}
function scanMatch(a,b){
 let n=0;for(let i=0;i<a.a.length;i++)n+=Math.min(a.a[i],b.a[i]);
 return 2*n/(a.total+b.total||1)
}
let digitModels;
function readNumber(mask,x1,y1,x2,y2,paren){
 const cols=scanRuns(x1,x2,x=>{for(let y=y1;y<y2;y++)if(mask(x,y))return true});
 if(paren){
  if(cols.length<3)return '';
  cols.pop();
  cols.shift()
 }
 if(!paren){
  const gap=cols.findIndex(([x],i)=>i>0&&x-cols[i-1][1]>(y2-y1)*.39);
  if(gap>0)cols.splice(gap)
 }
 if(!cols.length||cols.length>6)return '';
 function shape(mask,left,b,top,bot){
  let x1=b,x2=left,y1=bot,y2=top;
  for(let y=top;y<bot;y++)for(let x=left;x<b;x++)if(mask(x,y)){
   x1=Math.min(x,x1);x2=Math.max(x,x2);y1=Math.min(y,y1);y2=Math.max(y,y2)
  }
  const a=new Float32Array(120);
  if(x2<x1||y2<y1)return {a,total:0};
  let total=0;
  for(let y=0;y<48;y++)for(let x=0;x<40;x++){
   if(mask(x1+Math.floor((x+.5)*(x2-x1+1)/40),y1+Math.floor((y+.5)*(y2-y1+1)/48))){
    a[(y>>2)*10+(x>>2)]+=1/16;total+=1/16
   }
  }
  return {a,total}
 }
 if(!digitModels){
  digitModels=[];
  const c=document.createElement('canvas');c.width=c.height=56;
  const ctx=c.getContext('2d',{willReadFrequently:true});
  for(const font of ['Arial','Segoe UI','Microsoft YaHei','Roboto'])for(const weight of [400,600])for(let n=0;n<10;n++){
   ctx.clearRect(0,0,56,56);ctx.font=weight+' 42px '+font;ctx.fillText(n,5,44);
   const d=ctx.getImageData(0,0,56,56).data;
   digitModels.push([n,shape((x,y)=>d[4*(y*56+x)+3]>115,0,56,0,56)])
  }
 }
 let value='';
 for(const [a,b] of cols){
  const glyph=shape(mask,a,b,y1,y2);
  let best=.51,digit='';
  for(const [n,m] of digitModels){
   const score=scanMatch(glyph,m);
   if(score>best){best=score;digit=String(n)}
  }
  if(!digit)return '';
  // A zero has no crossbar. Six and nine have opposite side openings.
  if(digit==='0'){
   const ink=(x,y)=>glyph.a[10*y+x];
   const bar=Math.max(...[4,5,6,7].map(y=>ink(4,y)+ink(5,y)+ink(6,y)));
   const open=(x,y)=>[0,1,2].every(i=>ink(x+i,y)<.3);
   if(bar>1.05){
    if([3,4].some(y=>open(7,y)))digit='6';
    else if([7,8].some(y=>open(0,y)))digit='9'
   }
  }
  value+=digit
 }
 return /^0\d/.test(value)?'':value
}
function scanStats({w,h,data:d}){
 // Find a vertical stack of the four coloured combat symbols.
 function color(x,y){
  const i=4*(y*w+x),r=d[i],g=d[i+1],b=d[i+2];
  if(r>145&&r-g>65&&b-g>16&&r-b>20)return 1;
  if(b>155&&b-r>75&&g-r>40&&b-g>14)return 2;
  if(r>155&&g>155&&g-b>70&&r-b>70)return 3;
  if(b>145&&b-g>30&&b-r>20&&r>100&&r>=g-4)return 4;
  return 0
 }
 let best=0,anchor;
 for(let y=4;y<h-20;y+=2)for(let x=4;x<w-55;x+=2){
  if(color(x,y)!==2)continue;
  for(let u=16;u<Math.min(105,y/9.8,(h-y)/2.2,(w-x)/5);u++){
   if(color(x,y+u)!==3||color(x,y-u)!==1||color(x,y+2*u)!==4)continue;
   let n=0;
   for(let k=0;k<4;k++)for(let j=-4;j<=4;j++)for(let i=-4;i<=4;i++)
    if(color(Math.round(x+i*u*.09),Math.round(y+(k-1+j*.09)*u))===k+1)n++;
   if(n>best){best=n;anchor=[x,y,u]}
  }
 }
 if(!anchor||best<32)throw Error('未找到完整属性面板。请保留从养成属性到格挡的完整区域。');
 let [x,y,u]=anchor;
 for(let pass=0;pass<3;pass++){
 const centers=[];
 for(let k=0;k<4;k++){
  let left=w,right=0,top=h,bottom=0;
  for(let j=Math.round(y+(k-1.48)*u);j<y+(k-.52)*u;j++)for(let i=Math.max(0,Math.round(x-u*.48));i<x+u*.48;i++){
   if(color(i,j)!==k+1)continue;
   left=Math.min(left,i);right=Math.max(right,i);top=Math.min(top,j);bottom=Math.max(bottom,j)
  }
  centers.push([(left+right)/2,(top+bottom)/2])
 }
 x=centers.reduce((a,b)=>a+b[0],0)/4;u=(centers[3][1]-centers[0][1])/3;
 y=centers[0][1]+(pass<2?u:0);
 }
 const values=[-9.14,-8.31,-7.49,-5.06,-4.24,-3.43,-2.61,0,1,2,3].map((offset,k)=>{
  const mid=y+offset*u;
  const mask=(i,j)=>{
   const p=4*(j*w+i),r=d[p],g=d[p+1],b=d[p+2];
   return r>165&&g>155&&g-r<14&&(k>=3||Math.max(r,g,b)-Math.min(r,g,b)<40)
  };
  return readNumber(mask,Math.round(x+u*(k<3?2.38:k<7?1.48:2.46)),Math.round(mid-.36*u),Math.min(w,Math.round(x+u*(k<3?5.85:6))),Math.round(mid+.36*u),k<3)
 });
 if(values.filter(Boolean).length<4)throw Error('数字不够清晰，请换用游戏原图。');
 return {values,x,y,u}
}
const rarityRGB=[null,[97,211,112],[89,178,254],[176,115,254],[254,215,61]];
const tagRGB=[null,[184,166,254],[111,193,250],[254,78,138],[252,254,49]];
function pixelClass(palette,r,g,b,tolerance){
 let index=0,min=tolerance*tolerance;
 for(let k=1;k<palette.length;k++){
  const v=palette[k],dist=(r-v[0])**2+(g-v[1])**2+(b-v[2])**2;
  if(dist<min){index=k;min=dist}
 }
 return index
}
let scanTemplates;
async function cardModels(){
 if(!scanTemplates)scanTemplates=Promise.all(Object.keys(cards).map(async id=>{
  const el=document.createElement('span');el.className='card-art-'+id;document.body.append(el);
  const src=getComputedStyle(el).getPropertyValue('--image').match(/data:image[^"')]+/)[0];el.remove();
  const im=new Image();im.src=src;await im.decode();
  const {w,h,data}=scanPixels(im);
  return {id:+id,shape:scanShape(w,h,(x,y)=>data[(y*w+x)*4+3]>120)}
 }));
 return scanTemplates
}
async function scanCards({w,h,data:d}){
 const templates=await cardModels(),boxes=[];
 const strip=(x,y)=>{
  const i=(y*w+x)*4,r=d[i],g=d[i+1],b=d[i+2];
  if(Math.max(r,g,b)<165||Math.max(r,g,b)-Math.min(r,g,b)<55)return 0;
  return pixelClass(rarityRGB,r,g,b,64)
 };
 const light=(x,y)=>{
  const i=(y*w+x)*4;return d[i]>180&&d[i+1]>180&&d[i+2]>180
 };
 for(let y=20;y<h;y++){
  for(let x=0;x<w;){
   const rank=strip(x,y);
   if(!rank){x++;continue}
   const l=x;
   while(x<w&&strip(x,y)===rank)x++;
   const side=x-l;
   if(side<27||side>Math.min(w,420)||y<side*.7)continue;
   if(boxes.some(b=>l<b.x+b.side*.85&&x>b.x+b.side*.15&&Math.abs(b.y-y)<b.side*.45))continue;
   let whites=0;
   for(let j=1;j<=8;j++)for(let i=1;i<=9;i++)if(light(l+Math.floor(side*i/10),y-Math.round(side*j*.095)))whites++;
   if(whites<30)continue;
   const dark=(i,j)=>{
    const p=((j+y)*w+l+i)*4;
    return d[p]<133&&d[p+1]<133&&d[p+2]<133&&!(i>side*.625&&j<-.39*side)&&!(i<side*.29&&j<-.515*side)
   };
   let a=side,b=0,c=0,e=-side;
   for(let j=-Math.floor(.795*side);j<-side*.008;j++)for(let i=Math.ceil(.055*side);i<side*.945;i++)if(dark(i,j)){
    a=Math.min(a,i);b=Math.max(b,i);c=Math.min(c,j);e=Math.max(e,j)
   }
   if(b-a<side*.34||e-c<side*.34)continue;
   const votes=[0,0,0,0,0];
   for(let j=-Math.round(side*.76);j<-.43*side;j++)for(let i=Math.floor(.68*side);i<side;i++){
    const p=((y+j)*w+l+i)*4,r=d[p],g=d[p+1],b=d[p+2];
    const tag=pixelClass(tagRGB,r,g,b,75);
    if(tag)votes[tag]++
   }
   const tag=votes.indexOf(Math.max(...votes));
   if(!tag||votes[tag]<side*side*.002)continue;
   const query=scanShape(b-a+1,e-c+1,(i,j)=>dark(i+a,j+c));
   const matches=templates.filter(m=>cards[m.id].rank===rank&&cards[m.id].tag===tag).map(m=>[m.id,scanMatch(query,m.shape)]).sort((a,b)=>b[1]-a[1]);
   if(!matches.length||matches[0][1]<.37)continue;
   boxes.push({x:l,y,side,id:matches[0][0],score:matches[0][1],gap:matches[0][1]-(matches[1]?.[1]||0)})
  }
 }
 return boxes
}

let scanVersion=0;
function openScan(k=null){
 const statsMode=k!==null;
 const label=statsMode?esc(teamNames()[k])+' · 识别属性':'识别心得卡';
 const note=statsMode?'请截取未加成面板，保留养成属性和四个彩色对抗图标。只读主数值，不叠加绿色括号。':'截取棋盘、卡栏或商店，保留右上角图标和底部色条。商店中未购买的卡请手动排除。';
 const version=++scanVersion;
 modal('<section id="reader"><h3>'+label+'</h3><p>'+note+'</p><input hidden id="shotFile" type="file" accept="image/png,image/jpeg,image/webp"><button id="dropShot">选择截图 · 拖入图片或按 Ctrl + V</button><p id="scanMsg" role="status">仅在本机识别，确认前不会修改阵容。</p><div id="review"></div></section>');
 const dialog=$('dialog'),target=$('dropShot'),file=$('shotFile');
 let current=0;
 async function loadShot(blob){
  if(!blob)return;
  const seq=++current;
  $('review').replaceChildren();$('scanMsg').textContent='正在本地识别…';
  try{
   const im=await createImageBitmap(blob);
   const px=scanPixels(im);im.close();
   const result=statsMode?scanStats(px):await scanCards(px);
   if(seq!==current||version!==scanVersion)return;
   if(statsMode)reviewStats(k,px,result);
   else reviewCards(px,result)
  }catch(e){
   if(seq===current&&version===scanVersion)$('scanMsg').textContent=e.message.startsWith('未找到')||e.message.startsWith('数字')?e.message:'无法读取图片，请尝试清晰的 PNG 或 JPG 截图。'
  }
 }
 target.onclick=()=>file.click();
 file.onchange=()=>{loadShot(file.files[0]);file.value=''};
 dialog.ondragover=e=>e.preventDefault();
 dialog.ondrop=e=>{e.preventDefault();loadShot(e.dataTransfer.files[0])};
 function paste(e){
  const img=Array.from(e.clipboardData.files).find(f=>f.type.startsWith('image/'));
  if(img){e.preventDefault();loadShot(img)}
 }
 document.addEventListener('paste',paste);
 function closeReader(){
  if(dialog.open&&version===scanVersion)return;
  dialog.removeEventListener('close',closeReader);
  document.removeEventListener('paste',paste);
  if(version===scanVersion){scanVersion++;dialog.ondrop=dialog.ondragover=null;$('reader')?.remove()}
 }
 dialog.addEventListener('close',closeReader)
}
function scanPreview(el,px,x,y,w,h){
 const c=document.createElement('canvas');c.width=Math.round(w);c.height=Math.round(h);
 c.getContext('2d').drawImage(px.canvas,-Math.round(x),-Math.round(y));el.prepend(c)
}
function reviewStats(k,px,{values,x,y,u}){
 const labels=['意志','逻辑','感知',...fields];
 $('scanMsg').textContent='请对照原图检查 11 项数值，尤其是攻击和抗压。队伍感知总和仍需单独填写。';
 $('review').innerHTML='<div class="stat-review"><div>'+labels.map((n,i)=>'<label>'+n+'<input type="number" min="0" max="'+(i<3?9999:999999)+'" required value="'+values[i]+'"></label>').join('')+'</div></div><button id="applyShot" class="primary">确认填写角色属性</button>';
 scanPreview(document.querySelector('.stat-review'),px,x-.95*u,y-10.4*u,9.7*u,14.2*u);
 $('applyShot').onclick=()=>{
  const inputs=Array.from(document.querySelectorAll('.stat-review input'));
  for(const input of inputs)if(!input.reportValidity())return;
  const v=inputs.map(el=>el.valueAsNumber);
  before();
  const m=s.members[teamNames()[k]];
  m.actual=[v[1],v[2],v[0]];m.base=v.slice(3);
  syncTeam(s,s.roles.map(r=>r[0]));
  $('dialog').close();render()
 }
}
function reviewCards(px,hits){
 if(!hits.length){$('scanMsg').textContent='未找到完整心得卡，请检查色条和图标是否完整，或换用原图。';return}
 $('scanMsg').textContent='识别到 '+hits.length+' 张。请核对缩略图和卡名，橙色行需重点检查。结算星数不作为等级，新卡默认 1 级。';
 const options=Object.entries(cards).map(([id,c])=>'<option value="'+id+'">'+esc(c.name)+'</option>').join('');
 $('review').innerHTML='<div id="scanRows"></div><div class="line"><select id="scanPolicy" aria-label="导入方式"><option value="merge">补齐缺少的数量</option><option value="append">全部追加</option><option value="replace">替换已选卡库</option></select><span id="shotCount"></span></div><button id="applyShot" class="primary">确认导入</button>';
 const rows=$('scanRows');
 function count(){
  const ids=Array.from(rows.querySelectorAll('select'),el=>+el.value).filter(Boolean);
  $('shotCount').textContent=new Set(ids).size+' 种 · '+ids.length+' 张';
  $('applyShot').disabled=!ids.length;
  return ids
 }
 for(const hit of hits){
  const row=document.createElement('div');
  row.className='shot-card'+(hit.score<.57||hit.gap<.06?' unsure':'');
  row.innerHTML='<span class="icon"></span><select aria-label="核对卡名"><option value="0">不导入</option>'+options+'</select><button aria-label="忽略此卡">×</button>';
  const sel=row.querySelector('select'),mark=row.querySelector('.icon');
  sel.value=hit.id;
  const refresh=()=>{mark.innerHTML=+sel.value?cardIcon(sel.value):'';mark.style.cssText=+sel.value?color(cards[sel.value]):''};
  sel.onchange=()=>{refresh();count()};refresh();
  row.querySelector('button').onclick=()=>{row.remove();count()};
  scanPreview(row,px,hit.x,hit.y-hit.side*.8,hit.side,hit.side);
  rows.append(row)
 }
 count();
 $('applyShot').onclick=()=>{
  const policy=$('scanPolicy').value;
  const ids=count(),pick={...s.pick};
  for(const key in cards){
   const id=+key,old=copies(id),n=ids.filter(v=>v===id).length;
   if(policy==='replace'){
    old.sort((a,b)=>priority(b)-priority(a));
    function priority(uid){const i=s.grid.indexOf(uid);return s.pins.includes(i)?2:i>=0?1:0}
    for(const uid of old.slice(n)){
     if(priority(uid)===2){$('scanMsg').textContent='替换会移除固定卡「'+cards[id].name+'」，请改用补齐或先解除固定。';return}
     delete pick[uid]
    }
   }
   for(let j=policy==='append'?0:old.length;j<n;j++){
    let uid=id;while(pick[uid])uid+=100000;
    pick[uid]=1
   }
  }
  before();s.pick=pick;s.must=s.must?.filter(id=>copies(id).length);s.grid=s.grid.map(uid=>pick[uid]?uid:0);
  $('dialog').close();showPicks();draw()
 }
}
