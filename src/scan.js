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
// Compare stroke profiles as well as total overlapping ink. In particular,
// 3 has two left openings, 6 and 9 have opposite openings, 8 has two holes.
function digitFeatures(a,total,ratio){
 const profile=[],holes=[];
 for(let y=0;y<12;y++){
  const row=a.subarray(y*10,y*10+10);
  const left=row.findIndex(t=>t>=.4);
  let right=9;while(right>=0&&row[right]<.4)right--;
  profile.push(left<0?1:left/10,(9-right)/10)
 }
 // The centre bar distinguishes 0 from 8; top/bottom strokes separate 1/7
 // and 2/7. Compare against the actual font to accommodate open-top 4s.
 for(let y=0;y<12;y+=2)for(const x of [0,3,7]){
  const w=x===3?4:3;
  let ink=0;
  for(let j=y;j<y+2;j++)for(let i=x;i<x+w;i++)ink+=a[j*10+i];
  profile.push(ink/(2*w))
 }
 const seen=new Uint8Array(120);
 for(let i=0;i<120;i++){
  if(seen[i]||a[i]>=.4)continue;
  const queue=[i];seen[i]=1;
  let edge=false,sum=0;
  for(const j of queue){
   const x=j%10,y=j/10|0;sum+=y+.5;
   if(!x||x===9||!y||y===11)edge=true;
   for(const next of [j-10,j+10,j-1,j+1]){
    if(next<0||next>=120||seen[next]||a[next]>=.4||Math.abs(next%10-x)>1)continue;
    seen[next]=1;queue.push(next)
   }
  }
  if(!edge&&queue.length>=3)holes.push(sum/queue.length/12)
 }
 return {a,total,ratio,profile,holes}
}
function digitScore(g,m){
 let diff=0;
 for(let i=0;i<g.profile.length;i++)diff+=Math.abs(g.profile[i]-m.profile[i]);
 // Broken strokes may open a loop. Reward matching structure without a hard veto.
 const loops=g.holes.length===m.holes.length&&g.holes.every((y,i)=>Math.abs(y-m.holes[i])<.18);
 return scanMatch(g,m)-.55*diff/g.profile.length-.25*Math.min(.6,Math.abs(g.ratio-m.ratio))+(loops ? .055 : 0)
}
function readNumber(mask,x1,y1,x2,y2,paren,quality={}){
 const cols=scanRuns(x1,x2,x=>{for(let y=y1;y<y2;y++)if(mask(x,y))return true});
 if(paren){
  // A parenthesis merged with its neighbour would silently discard a digit.
  // Reject that threshold and let a clearer segmentation win.
  if(cols.length<3||[cols[0],cols.at(-1)].some(([l,r])=>r-l>(y2-y1)*.37))return '';
  cols.pop();
  cols.shift()
 }
 if(!paren&&!quality.pt){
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
  return digitFeatures(a,total,(x2-x1+1)/(y2-y1+1))
 }
 if(!digitModels){
  digitModels=[];
  const c=document.createElement('canvas');c.width=c.height=56;
  const ctx=c.getContext('2d',{willReadFrequently:true});
  for(const font of ['Arial','Segoe UI','Microsoft YaHei','Roboto','Tahoma'])for(const weight of [400,600])for(const size of [42,17])for(let n=0;n<10;n++){
   ctx.clearRect(0,0,56,56);ctx.font=weight+' '+size+'px '+font;ctx.fillText(n,5,44);
   const d=ctx.getImageData(0,0,56,56).data;
   digitModels.push([n,shape((x,y)=>d[4*(y*56+x)+3]>115,0,56,0,56)])
  }
 }
 let value='';quality.score=1;quality.margin=1;
 for(const [a,b] of cols){
  const glyph=shape(mask,a,b,y1,y2);
  if(!glyph.total)return '';
  const scores=new Float32Array(10);
  for(const [n,m] of digitModels){
   if(m.total)scores[n]=Math.max(scores[n],digitScore(glyph,m))
  }
  const best=Math.max(...scores),digit=scores.indexOf(best);
  if(best<.46)return '';
  scores[digit]=0;
  quality.score=Math.min(quality.score,best);
  quality.margin=Math.min(quality.margin,best-Math.max(...scores));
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
 const unsure=[];
 const values=[-9.14,-8.31,-7.49,-5.06,-4.24,-3.43,-2.61,0,1,2,3].map((offset,k)=>{
  const mid=y+offset*u;
  const bounds=[Math.round(x+u*(k<3?2.38:k<7?1.48:2.46)),Math.round(mid-.36*u),Math.min(w,Math.round(x+u*(k<3?5.85:6))),Math.round(mid+.36*u)];
  // Vote on complete readings, so split or fused digits cannot shift other positions.
  const votes=new Map();
  for(const shift of [0,-24,22]){
   const mask=(i,j)=>{
    const p=4*(j*w+i),r=d[p],g=d[p+1],b=d[p+2];
    return r>165+shift&&g>155+shift&&g-r<14&&(k>=3||Math.max(r,g,b)-Math.min(r,g,b)<40)
   };
   const quality={},value=readNumber(mask,...bounds,k<3,quality);
   if(!value||value.length>(k<3?4:6))continue;
   const vote=votes.get(value)||{value,count:0,weight:0,margin:0,score:0};
   vote.count++;
   vote.weight+=quality.score+Math.min(.2,quality.margin)+(shift===0 ? .13 : 0);
   vote.margin=Math.max(vote.margin,quality.margin);
   vote.score=Math.max(vote.score,quality.score);
   votes.set(value,vote)
  }
  const best=[...votes.values()].sort((a,b)=>b.weight-a.weight)[0];
  unsure.push(!best||best.count<2||votes.size>1||best.margin<.05||best.score<.61);
  return best?.value||''
 });
 if(values.filter(Boolean).length<4)throw Error('数字不够清晰，请换用游戏原图。');
 return {values,x,y,u,unsure}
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
  return {id:+id,ratio:w/h,shape:scanShape(w,h,(x,y)=>data[(y*w+x)*4+3]>120)}
 }));
 return scanTemplates
}
// Compare visible name strips within this screenshot, without assuming a font.
function cardNameShape({x,y,side},w,d){
 let left=side,right=0,top=side,bottom=0;
 const ink=(i,j)=>{
  const p=4*((y+j)*w+x+i);
  return Math.max(d[p],d[p+1],d[p+2])<155
 };
 for(let j=1;j<side*.19;j++)for(let i=1;i<side-1;i++)if(ink(i,j)){
  left=Math.min(left,i);right=Math.max(right,i);
  top=Math.min(top,j);bottom=Math.max(bottom,j)
 }
 if(right-left<side*.35||bottom-top<side*.09)return null;
 const width=right-left+1,height=bottom-top+1;
 const pixels=[];
 for(let j=0;j<height;j++)for(let i=0;i<width;i++)if(ink(left+i,top+j))pixels.push([i,j]);
 return {width,height,pixels,ink:(i,j)=>i>=0&&j>=0&&i<width&&j<height&&ink(left+i,top+j)}
}
function matchCardNames(a,b){
 if(Math.abs(a.width-b.width)>2||Math.abs(a.height-b.height)>2)return 0;
 let best=0;
 for(let dy=-2;dy<=2;dy++)for(let dx=-2;dx<=2;dx++){
  let shared=0;
  for(const [i,j] of a.pixels)if(b.ink(i+dx,j+dy))shared++;
  best=Math.max(best,2*shared/(a.pixels.length+b.pixels.length))
 }
 return best
}
function resolveCoveredCards(boxes,w,d){
 const references=boxes.filter(b=>!b.paid&&!b.glow&&b.score>=.44&&b.gap>=.035);
 for(const box of boxes){
  if(!box.overlay||box.gap>=.09)continue;
  const name=cardNameShape(box,w,d);
  if(!name)continue;
  const candidates=new Map();
  for(const ref of references){
   const a=cards[box.id],b=cards[ref.id];
   if(a.rank!==b.rank||a.tag!==b.tag||Math.abs(ref.side-box.side)>box.side*.08)continue;
   const other=cardNameShape(ref,w,d);
   if(other)candidates.set(ref.id,Math.max(candidates.get(ref.id)||0,matchCardNames(name,other)))
  }
  const ranked=[...candidates].sort((a,b)=>b[1]-a[1]);
  if(ranked[0]?.[1]>=.75&&ranked[0][1]-(ranked[1]?.[1]||0)>.1){
   box.id=ranked[0][0]
  }
 }
}
async function scanCards({w,h,data:d}){
 let anchor;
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
   // Resampling can leave one missing pixel across an otherwise solid band.
   while(x<w&&strip(x,y)===rank)x++;
   if(x-l>=10&&x-l<27&&x+6<w&&strip(x+1,y)===rank&&strip(x+6,y)===rank){
    x++;while(x<w&&strip(x,y)===rank)x++
   }
   const side=x-l;
   if(side<27||side>Math.min(w,420)||y<side*.7)continue;
   // A pending label itself can look like a small purple rarity strip.
   if(rank===3){
    let badgePixels=0;
    for(let i=l;i<x;i++)if(d[4*(y*w+i)]<155)badgePixels++;
    if(badgePixels>side*.25)continue
   }
   let band=0,tall=0,label=0,ownedTag=0,divider=0,bottom=0;
   for(let i=1;i<20;i++){
    const u=l+Math.floor(side*i/20);
    if(strip(u,y+Math.round(side*.17))===rank)band++;
    if(d[4*((y+Math.round(side*.23))*w+u)]<100)divider++;
    if(strip(u,y+Math.round(side*.45))===rank)bottom++;
    for(const f of [.34,.39,.44])if(strip(u,y+Math.round(side*f))===rank)tall++;
    for(let j=1;j<=9;j++){
     const z=4*((y-Math.round(side*j*.021))*w+u),r=d[z],g=d[z+1],b=d[z+2];
     if(i>=6&&b>198&&b-r>89&&r-g>12&&g<148)label++;
     if(i>=12&&g>190&&g-r>35&&g-b>40)ownedTag++
    }
   }
   const priceStrip=tall>=28,overlay=label>28;
   // Do not treat a cropped price strip as a free inventory card.
   if(band<5||y+side*.19>=h||priceStrip&&bottom<10||!priceStrip&&(divider>15&&tall>0||ownedTag>12))continue;
   const covered=(i,j)=>overlay&&!priceStrip?i>=side*.27&&j>=-side*.25:priceStrip&&ownedTag>12&&i>side*.59&&j>=-side*.19;
   if(boxes.some(b=>l<b.x+b.side*.85&&x>b.x+b.side*.15&&Math.abs(b.y-y)<b.side*.45))continue;
   let whites=0;
   for(let j=1;j<=8;j++)for(let i=1;i<=9;i++)if(light(l+Math.floor(side*i/10),y-Math.round(side*j*.095)))whites++;
   if(whites<(overlay?21:30))continue;
   // A true tag has a dark backing. Reject coloured fragments from portraits.
   let backing=0;
   for(let j=-Math.floor(.74*side);j<-.48*side;j++)for(let i=Math.floor(.72*side);i<side;i++){
    const z=4*((j+y)*w+l+i);
    if(Math.max(d[z],d[z+1],d[z+2])<110)backing++
   }
   if(backing<side*side*.025)continue;
   // A coloured glint brightens some channels much more than others.
   // Look only inside the artwork, outside the tag and purchase label.
   let tinted=0;
   for(let j=-Math.floor(side*.69);j<-side*.24;j++)for(let i=Math.ceil(side*.18);i<side*.62;i++){
    const p=((j+y)*w+l+i)*4,r=d[p],g=d[p+1],b=d[p+2];
    if(Math.max(r,g,b)>165&&Math.max(r,g,b)-Math.min(r,g,b)>70)tinted++
   }
   const glow=tinted>side*side*.009;
   // Thin strokes on small, downsampled cards blend with the white background.
   const inkLimit=side<55&&overlay?175:133;
   const dark=(i,j)=>{
    const p=((j+y)*w+l+i)*4;
    return !covered(i,j)&&(glow?Math.min(d[p],d[p+1],d[p+2])<145:Math.max(d[p],d[p+1],d[p+2])<inkLimit)&&!(i>side*.625&&j<-.39*side)&&!(i<side*.29&&j<-.515*side)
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
    if(tag&&Math.max(r,g,b)-Math.min(r,g,b)>52)votes[tag]++
   }
   const tag=votes.indexOf(Math.max(...votes));
   if(!tag||votes[tag]<side*side*.002)continue;
   const query=scanShape(b-a+1,e-c+1,(i,j)=>dark(i+a,j+c));
   function similarity(m){
    if(!covered(side,0))return scanMatch(query,m.shape);
    let best=0;
    for(let end=e;end<=0;end+=Math.max(1,Math.floor(side*.035))){
     const q=scanShape(b-a+1,end-c+1,(i,j)=>dark(i+a,j+c));
     let ink=0,shared=0;
     for(let k=0;k<576;k++){
      if(covered(a+(k%24+.5)*(b-a+1)/24,c+((k/24|0)+.5)*(end-c+1)/24))continue;
      ink+=q.a[k]+m.shape.a[k];shared+=Math.min(q.a[k],m.shape.a[k])
     }
     best=Math.max(best,2*shared/(ink||1))
    }
    return best
   }
   const matches=templates.filter(m=>cards[m.id].rank===rank&&cards[m.id].tag===tag).map(m=>[m.id,similarity(m)]).sort((a,b)=>b[1]-a[1]);
   // The badge cuts off the silhouette. Align the full template using its
   // original proportions and compare only pixels visible on this card.
   if(overlay&&!priceStrip&&matches.length>1&&matches[0][1]-matches[1][1]<.09){
    const aligned=templates.filter(m=>cards[m.id].rank===rank&&cards[m.id].tag===tag).map(m=>{
     let best=0;
     for(let scale=50;scale<=88;scale+=4)for(let cx=46;cx<=54;cx+=4)for(let cy=36;cy<=52;cy+=4){
      let ink=0,shared=0;
      for(let k=0;k<576;k++){
       const i=Math.round(side*(cx+scale*((k%24+.5)/24-.5))/100);
       const j=Math.round(side*(-cy+scale*((Math.floor(k/24)+.5)/24-.5)/m.ratio)/100);
       if(i<0||i>=side||j>=0||j<-.79*side||covered(i,j)||i>side*.625&&j<-.39*side||i<side*.29&&j<-.515*side)continue;
       const pixel=dark(i,j)?1:0;
       ink+=pixel+m.shape.a[k];
       shared+=pixel*m.shape.a[k]
      }
      best=Math.max(best,2*shared/(ink||1))
     }
     return [m.id,best]
    }).sort((a,b)=>b[1]-a[1]);
    if(aligned[0][1]>=.5&&aligned[0][1]-aligned[1][1]>.08)matches.splice(0,matches.length,...aligned)
   }
   if(!matches.length||matches[0][1]<.37)continue;
   if(priceStrip&&(!anchor||l<anchor.x))anchor={x:l,side};
   boxes.push({glow,overlay:overlay&&!priceStrip,paid:priceStrip||overlay,x:l,y,side,id:matches[0][0],score:matches[0][1],gap:matches[0][1]-(matches[1]?.[1]||0)})
  }
 }
 resolveCoveredCards(boxes,w,d);
 if(anchor){
  const votes=[100,110,140,170,180].map(t=>scanPT(w,h,d,anchor,t)).filter(Boolean);
  const weight=v=>votes.filter(u=>u.total===v.total).length*10+votes.filter(u=>u.spent===v.spent).length;
  boxes.pt=votes.sort((a,b)=>weight(b)-weight(a))[0]
 }
 return boxes
}

let scanVersion=0;
function openScan(k=null,draft=null){
 const statsMode=k!==null;
 const label=statsMode?esc(teamNames()[k])+' · 识别属性':'识别心得卡';
 const note=statsMode?'请截取未加成面板，保留养成属性和四个彩色对抗图标。只读主数值，不叠加绿色括号。':'请保留右上角图标、底部色条和交易金额。商店只识别完整卡图，卡面或价格栏被截断时默认跳过。';
 const importMode=statsMode?'':`<div class="importMode" role="radiogroup" aria-label="导入方式">
  <label><input type="radio" name="stockMode" checked>追加库存<small>全部新增，适合分批截图</small></label>
  <label><input type="radio" name="stockMode" id="fillStock">补齐库存<small>只补缺少的数量，适合重扫</small></label></div>`;
 const version=++scanVersion;
 modal('<section id="reader"><h3>'+label+'</h3>'+importMode+(!statsMode&&(s.relayOpening?.length||s.relayEnabled!==false&&Object.keys(s.relay||{}).length)?'<p class="advancedWarning"><strong>中继空间测试中</strong>　开启后识图可能重复或漏算同名卡，请核对开局卡勾选和新增张数。</p>':'')+'<p>'+note+'</p>'+(statsMode?'':'<p class="advancedWarning"><strong>免费卡提醒</strong>　目前无法识别商店中的免费卡。若星瞳的「大厂人设」使卡牌免费，建议先买入再截图，避免误计购买费用。</p>')+'<input hidden id="shotFile" type="file" accept="image/png,image/jpeg,image/webp"><button id="dropShot">选择截图 · 拖入图片或按 Ctrl + V</button><p id="scanMsg" role="status">仅在本机识别，确认前不会修改阵容。</p><div id="review"></div></section>');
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
  disposeReader()
 }
 function disposeReader(){
  dialog.removeEventListener('close',closeReader);
  document.removeEventListener('paste',paste);
  if(version===scanVersion){scanVersion++;dialog.ondrop=dialog.ondragover=null;$('reader')?.remove()}
 }
 dialog.addEventListener('close',closeReader);
 if(draft){
  const back=document.createElement('button');
  back.textContent='返回基础属性';
  back.onclick=()=>{
   disposeReader();
   editBase(k,draft)
  };
  $('reader').append(back)
 }
}
function scanPreview(el,px,x,y,w,h){
 const c=document.createElement('canvas');c.width=Math.round(w);c.height=Math.round(h);
 c.getContext('2d').drawImage(px.canvas,-Math.round(x),-Math.round(y));el.prepend(c)
}
function reviewStats(k,px,{values,x,y,u,unsure}){
 const labels=['意志','逻辑','感知',...fields];
 $('scanMsg').textContent=unsure.some(Boolean)?'请对照原图重点核对橙色项：'+labels.filter((_,i)=>unsure[i]).join('、')+'。':'请对照原图检查 11 项数值后确认。';
 $('review').innerHTML='<div class="stat-review"><div>'+labels.map((n,i)=>'<label'+(unsure[i]?' class="unsure"':'')+'>'+n+'<input type="number" min="0" max="'+(i<3?9999:999999)+'" required value="'+values[i]+'"></label>').join('')+'</div></div><button id="applyShot" class="primary">确认填写角色属性</button>';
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

 const pt=hits.pt;
 $('review').innerHTML='<div class="scanBudget"><select aria-label="规划模式" id="scanCost">'+poolOptions()+'</select><label id="scanMoney">总预算 PT <input id="ptInput" type="number" min="0" value="'+(pt?.total??s.shop?.pt??'')+'"></label></div>'+
  '<div id="shotCount"></div><div id="relayMatch"></div><div id="scanRows"></div><div id="shopError" role="alert"></div><button id="applyShot" class="primary">确认导入</button>';
 const rows=$('scanRows');
 const includeOpening=new Map();
 function openingMatches(list,fill){
  const panel=$('relayMatch');
  const ids=(s.relayOpening||[]).filter(id=>s.pick[id]&&list.some(o=>!o.paid&&o.id===id));
  panel.hidden=fill||!ids.length;
  if(panel.hidden)return [];
  panel.innerHTML='<b>截图中包含已入库的开局中继卡？</b><p>勾选后，同名库存卡少追加一张。若只截了新卡，请取消勾选。</p>'+
   ids.map(id=>'<label><input type="checkbox" data-opening="'+id+'" '+(includeOpening.get(id)===false?'':'checked')+'>'+esc(cards[id].name)+' · 等级 '+s.pick[id]+'</label>').join('');
  return ids.filter(id=>includeOpening.get(id)!==false)
 }
 $('relayMatch').onchange=e=>{
  includeOpening.set(+e.target.dataset.opening,e.target.checked);
  count()
 };
 function entries(){
  return Array.from(rows.children,row=>({id:+row.querySelector('select').value,paid:row.querySelector('.origin').value==='1'})).filter(o=>o.id)
 }
 function count(){
  const list=entries(),enabled=$('scanCost').value==='shop';
  $('scanMoney').hidden=!enabled;
  const n=list.filter(o=>o.paid).length;
  $('shotCount').textContent='库存卡 '+(list.length-n)+' 张 · 商品卡 '+n+' 张'+(enabled?(pt?'　交易 '+pt.spent+'/'+pt.total+' PT':'　未读到 PT，请核对预算'):$('scanCost').value!=='free'?'　商品卡暂存':'　所有卡均免费参与');
  const fill=$('fillStock').checked;
  const matched=openingMatches(list,fill);
  const next=planInventory(list,false,null,fill,s.shop?.prices,matched);
  const added=Object.keys(next.pick).length-Object.keys(s.pick).length;
  if(matched.length)$('shotCount').textContent+=' · 已扣除 '+matched.length+' 张开局中继卡';
  $('applyShot').textContent='确认导入 · 新增 '+added+' 张';
  $('applyShot').disabled=!list.length
 }
 $('scanCost').onchange=()=>{for(const row of rows.children)row.onchange();count()};
 for(const hit of hits.sort((a,b)=>a.paid-b.paid)){
  const row=document.createElement('div');
  row.className='shot-card'+(hit.score<.57||hit.gap<.06?' unsure':'');
  row.innerHTML='<select aria-label="核对卡名"><option value="0">不导入</option>'+options+'</select>'+originMenu(hit.paid)+'<small></small><button aria-label="忽略此卡">×</button>';
  const sel=row.querySelector('select'),source=row.querySelector('.origin');
  sel.value=hit.id;
  const refresh=()=>{row.querySelector('small').textContent=+sel.value&&+source.value&&$('scanCost').value==='shop'?offerPrice(sel.value,s.shop)+' PT':+source.value&&$('scanCost').value!=='free'?'暂存':'免费'};
  row.onchange=()=>{refresh();count()};refresh();
  row.querySelector('button').onclick=()=>{row.remove();count()};
  scanPreview(row,px,hit.x,hit.y-hit.side*.8,hit.side,hit.side);
  rows.append(row)
 }
 $('reader').querySelector('.importMode').onchange=count;
 count();
 $('applyShot').onclick=()=>{
  const budgeted=$('scanCost').value==='shop',raw=$('ptInput').value;
  try{
   const list=entries(),fill=$('fillStock').checked;
   const next=planInventory(list,budgeted,raw===''?null:+raw,fill,s.shop?.prices,openingMatches(list,fill));
   next.shop.unset=!$('scanCost').value;next.shop.only=next.shop.unset||$('scanCost').value==='stock';next.shop.sell=budgeted&&!!s.shop?.sell;if(!allowPool(next.shop))return;before();Object.assign(s,next);applyPool();$('dialog').close();if(budgeted)leftView(true);showPicks();draw()
  }catch(e){$('shopError').textContent=e.message}
 }
}
function scanPT(w,h,d,{x,side},threshold){
 // The transaction bar is two card widths wide and sits below the shop.
 const l=Math.round(x+side*1.27),r=Math.round(x+side*3.15);
 if(r>=w)return;
 const white=(u,v)=>{const i=4*(v*w+u);return d[i]>threshold&&d[i+1]>threshold&&d[i+2]>threshold};
 const rows=scanRuns(h*.6,h,y=>{
  let dark=0,n=0;
  for(let i=l;i<r;i++){if(d[4*(y*w+i)]<59)dark++;if(white(i,y))n++}
  return dark>(r-l)*.48&&n>1
 });
 for(const [a,b] of rows.reverse()){
  if(b-a<side*.085||b-a>side*.17)continue;
  const cols=scanRuns(l,r,u=>{for(let v=a;v<b;v++)if(white(u,v))return true});
  if(cols.length<5||cols.at(-2)[0]-cols.at(-3)[1]<(b-a)*.36)continue;
  for(let i=1;i<cols.length-3;i++){
   const [lo,hi]=cols[i];
   if(hi-lo>(b-a)*.64)continue;
   let slope=0,n=0;
   for(let v=a;v<b;v++)for(let u=lo;u<hi;u++)if(white(u,v)){slope+=(u-(lo+hi-1)/2)*((a+b-1)/2-v);n++}
   if(slope/n<(b-a)**2*.018)continue;
   const spent=readNumber(white,l,a,lo,b,false,{pt:true}),total=readNumber(white,hi,a,cols.at(-3)[1],b,false,{pt:true});
   if(spent&&total)return {spent:+spent,total:+total}
  }
 }
}
function originMenu(paid){
 return '<select class="origin" aria-label="卡片归属"><option value="0">库存卡</option><option value="1" '+(paid?'selected':'')+'>商品卡</option></select>'
}
function priceLabel(uid,shop){
 const price=shop?.budgeted?offerPrice(uid,shop):0;
 return price?price+' PT':'免费'
}
function planInventory(list,budgeted,pt,fill=false,prices=s.shop?.prices,matched=s.relayOpening||[]){
 if((budgeted||pt!==null)&&(!Number.isSafeInteger(pt)||pt<0))throw Error('请输入非负整数 PT 总预算。');
 const pick={...s.pick},offers={...s.shop?.offers};
 const pending=new Set(matched.filter(id=>pick[id]&&!offers[id]));
 const remaining=new Map();
 if(fill)for(const uid of Object.keys(s.pick)){
  const key=baseId(uid)+':'+!!offers[uid];
  remaining.set(key,(remaining.get(key)||0)+1)
 }
 for(const {id,paid} of list){
  const key=id+':'+!!paid;
  if(!fill&&!paid&&pending.delete(id))continue;
  if(remaining.get(key)>0){
   remaining.set(key,remaining.get(key)-1);continue
  }
  let uid=id;while(pick[uid])uid+=100000;
  pick[uid]=1;
  if(paid)offers[uid]=true
 }
 return {shop:{budgeted,pt,offers,prices},pick}
}
function poolMode(){return s.shop?.unset?'':s.shop?.budgeted?'shop':s.shop?.only?'stock':'free'}
function poolOptions(){
 return (poolMode()?'':'<option value="" selected>请选择规划模式</option>')+[['stock','仅库存卡'],['free','全部免费'],['shop','商店规划']].map(([v,label])=>'<option value="'+v+'" '+(poolMode()===v?'selected':'')+'>'+label+'</option>').join('')
}
function allowPool(shop){
 if(shop.only&&s.pins.some(i=>shop.offers[s.grid[i]])){
  toast('请先解除棋盘上商品卡的固定位置');shopBill();return false
 }
 return true
}
function applyPool(){
 if(!s.shop.only)return;
 s.grid=s.grid.map(uid=>s.shop.offers[uid]?0:uid);
 const old=s.must||[];
 s.must=old.filter(id=>copies(id).some(uid=>!s.shop.offers[uid]));
 if(old.length!==s.must.length)toast('已取消仅商品卡拥有的必激活要求，可撤销恢复')
}
function changePool(mode){
 const shop={offers:{},...s.shop,unset:false,budgeted:mode==='shop',only:mode==='stock',sell:mode==='shop'&&!!s.shop?.sell};
 shop.pt??=0;
 if(!allowPool(shop))return;
 before();s.shop=shop;applyPool();
 if(shop.budgeted)leftView(true);
 library();draw()
}
function setSelling(on){
 if(!s.shop?.budgeted)return;
 before();s.shop.sell=on;library();draw()
}
// Preview and settlement share the same physical copies, including zero-price offers.
function tradePlan(){
 const bought=s.grid.filter(uid=>sideOffers(uid));
 const spent=layoutCost(s,s.grid);
 const needed=Math.max(0,Math.ceil((spent-s.shop.pt)/30));
 const sold=salePool(s,s.grid).sort((a,b)=>s.pick[a]-s.pick[b]||a-b).slice(0,needed);
 const income=sold.length*30;
 return {bought,sold,spent,income,balance:s.shop.pt+income-spent}
}
function tradeCardName(uid){
 const relay=s.relayOpening?.includes(uid)?' · 中继卡':'';
 return esc(copyLabel(uid))+' Lv.'+s.pick[uid]+relay
}
function shopBill(){
 const enabled=!!s.shop?.budgeted;
 $('budgetToggle').value=poolMode();
 for(const v of ['stock','free','shop'])if($('plan-'+v))$('plan-'+v).checked=poolMode()===v;
 $('topPT').hidden=!enabled;
 $('shopBill').hidden=!enabled;
 if(!enabled)return;
 if(document.activeElement!==$('balancePT'))$('balancePT').value=s.shop.pt;
 const {bought,sold,spent,income,balance}=tradePlan();
 $('reviewTrade').disabled=!bought.length||balance<0;
 $('reviewTrade').title=balance<0?'预算不足，请调整排布或预算':'核对本次交易并更新助手库存';
 $('topPT').textContent=spent+' / '+(s.shop.pt+income)+' PT';
 $('topPT').classList.toggle('overBudget',balance<0);
 const items=bought.map(uid=>cards[baseId(uid)].name+'（'+priceLabel(uid,s.shop)+'）');
 $('remainingPT').textContent=balance>=0?'剩余 '+balance+' PT':'超出 '+(-balance)+' PT';
 $('shopBill').classList.toggle('overBudget',balance<0);
 $('spentBar').style.width=(balance<0?100:(s.shop.pt+income)?100*spent/(s.shop.pt+income):0)+'%';
 $('spentPT').textContent='预估花费 '+spent+' PT'+(income?' · 出售 +'+income+' PT':'');
 $('purchaseCount').textContent=income?'买 '+items.length+' · 卖 '+sold.length+' 张':'购买清单 · '+items.length+' 张';
 $('purchases').innerHTML=items.length?'购买：'+items.map(esc).join('、'):'当前排布无需购买';
 if(income)$('purchases').innerHTML+='<br>建议出售：'+sold.map(tradeCardName).join('、')+'（每张 30 PT）';

}
function reviewTrade(){
 if(!s.shop?.budgeted)return;
 stop();
 const plan=tradePlan();
 if(!plan.bought.length)return toast('请先将要购买的商品卡放入棋盘。');
 if(plan.balance<0)return toast('预算不足，还差 '+(-plan.balance)+' PT。');
 const remaining=Object.keys(s.shop.offers).length-plan.bought.length;
 const rows=plan.bought.map(uid=>'<li>'+tradeCardName(uid)+' · '+xy(s.grid.indexOf(uid))+'<b>'+priceLabel(uid,s.shop)+'</b></li>').join('');
 const sales=plan.sold.map(uid=>'<li>'+tradeCardName(uid)+'<b>+30 PT</b></li>').join('');
 modal(`<section class="tradeReview">
 <h3>确认交易</h3>
 <p>仅更新助手中的库存和预算。买入的卡保留棋盘位置、等级和固定状态。</p>
 <h4>购买 ${plan.bought.length} 张 · ${plan.spent} PT</h4>
 <ul>${rows}</ul>
 ${sales?'<h4>出售 '+plan.sold.length+' 张 · 回收 '+plan.income+' PT</h4><ul>'+sales+'</ul>':''}
 <div class="tradeBalance">交易前 ${s.shop.pt} PT <strong>剩余 ${plan.balance} PT</strong></div>
 ${remaining?'<label class="check"><input id="clearRemainingOffers" type="checkbox">清空本轮未购买的 '+remaining+' 张商品卡</label>':''}
 <div class="snapActions"><button autofocus onclick="$('dialog').close()">取消</button><button class="primary" id="applyTrade">确认并更新库存</button></div>
 </section>`);
 const snapshot=JSON.stringify(s);
 $('applyTrade').onclick=()=>{
  if(snapshot!==JSON.stringify(s)||worker){
   $('dialog').close();
   return toast('排布或预算已变化，请重新核对交易清单。')
  }
  const clear=remaining>0&&$('clearRemainingOffers').checked;
  settleTrade(plan,clear)
 }
}
function settleTrade(plan,clear){
 const removed=new Set(plan.sold);
 const offers={...s.shop.offers};
 for(const uid of plan.bought)delete offers[uid];
 if(clear)for(const uid of Object.keys(offers))removed.add(+uid);
 const order=stockOrder().filter(uid=>!removed.has(uid));
 before();
 for(const uid of removed)delete s.pick[uid];
 s.stockOrder=order;
 s.shop.offers=clear?{}:offers;
 s.shop.pt=plan.balance;
 s.relayOpening=s.relayOpening?.filter(uid=>!removed.has(uid));
 s.must=(s.must||[]).filter(id=>copies(id).length);
 marking=false;
 $('dialog').close();
 render();
 toast('已购买 '+plan.bought.length+' 张，出售 '+plan.sold.length+' 张，剩余 '+plan.balance+' PT。可撤销。')
}
function changeBudget(el){
 const pt=el.value===''?null:+el.value;
 if(pt===s.shop.pt)return;
 try{updatePricing(pt,s.shop.prices)}
 catch(e){el.value=s.shop.pt;toast(e.message)}
}
function updatePricing(pt,prices){
 if((s.shop?.budgeted||pt!==null)&&(!Number.isSafeInteger(pt)||pt<0))throw Error('请输入非负整数 PT 总预算。');
 before();s.shop={budgeted:false,offers:{},...s.shop,pt,prices};library();draw()
}
