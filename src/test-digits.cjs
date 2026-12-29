const assert=require('node:assert/strict'),fs=require('node:fs');
// Deterministic 5x7 glyphs keep the test independent of installed system fonts.
const patterns=[
 [14,17,17,17,17,17,14],[4,12,4,4,4,4,14],
 [14,17,1,2,4,8,31],[30,1,1,14,1,1,30],
 [2,6,10,18,31,2,2],[31,16,16,30,1,1,30],
 [14,16,16,30,17,17,14],[31,1,2,4,8,8,8],
 [14,17,17,14,17,17,14],[14,17,17,15,1,1,14]
];
function ink(n,x,y){return !!(patterns[n][y]&(16>>x))}
const ctx={clearRect(){},fillText(n){this.n=n},getImageData(){
 const data=new Uint8Array(56*56*4);
 for(let y=0;y<7;y++)for(let x=0;x<5;x++)if(ink(this.n,x,y))data[4*(56*y+x)+3]=255;
 return {data}
}};
const read=Function('document',fs.readFileSync(__dirname+'/scan.js','utf8')+';return readNumber')({createElement:()=>({getContext:()=>ctx})});
function number(text,paren=false,noise=[]){
 const offset=paren?3:0,w=text.length*6+offset*2;
 const mask=(x,y)=>{
  if(noise.some(([a,b])=>a===x&&b===y))return true;
  if(paren&&(x===0||x===w-1))return true;
  x-=offset;
  return x>=0&&x<6*text.length&&x%6<5&&ink(+text[Math.floor(x/6)],x%6,y)
 };
 return read(mask,0,0,w,7,paren)
}
for(const value of ['0','1','2','3','4','5','6','7','8','9','385','803','140','267','690','245','179','3588']){
 assert.equal(number(value),value);
 assert.equal(number(value,true),value)
}
assert.equal(number('3',false,[[0,1],[0,4]]),'3');
assert.equal(number('480',true,[[1,3],[2,3]]),'');
assert.equal(number('03'),'');
console.log('Digit recognition: 0–9, noisy 3, mixed readings and merged parentheses passed')
