const ctx = document.querySelector('canvas').getContext('2d')
let seed = 174
function random(){return (seed = seed * 16807 % 2147483647) / 2147483647}
function block(x,y,w,h,color){
  ctx.fillStyle=color
  ctx.fillRect(Math.floor(x),Math.floor(y),Math.ceil(w),Math.ceil(h))
}
const ink='#122957', blue='#2556bc', ice='#eaf4ff', sun='#ff8945'
for(let y=-18;y<=18;y++){
  const w=Math.floor(Math.sqrt(335-y*y))
  block(126-w,36+y,2*w,1,sun)
}
for(const [x,y,w] of [[24,39,34],[53,21,22],[137,43,40],[7,53,19],[153,28,18],[99,49,19]]){
  for(let i=0;i<w;i++){
    const h=Math.max(1,Math.sin(i/w*Math.PI)*w*.18+random()*2-1)
    block(x+i,y-h,1,Math.ceil(h),'#cfdef7')
  }
  block(x-4,y+2,w*.6,1,'#abc7f7')
}
for(const [x,y] of [[94,26],[102,20],[109,29]]){
  for(let i=-3;i<=3;i++)block(x+i,y-Math.min(2,Math.abs(i)),1,1,ink)
}
// Faceted ridges with broken snow lines
function ridge(points,light,dark,snow){
  let jitter=0
  for(let i=1;i<points.length;i++){
    const [a,b]=points[i-1], [c,d]=points[i]
    for(let x=a;x<c;x++){
      jitter=jitter*.72+random()*2-1
      const top=Math.floor(b+(d-b)*(x-a)/(c-a)+jitter)
      for(let y=top;y<94;y++){
        const depth=y-top
        const shade=d>b ? x-a>depth*.28+random()*3 : c-x<depth*.21+random()*2
        const white=snow && y<55+Math.sin(x)*3+random()*5 && depth<(shade?3:10)+random()*6
        block(x,y,1,1,white?(shade?'#a6c6fd':ice):shade?dark:light)
      }
    }
  }
}
ridge([[18,84],[48,50],[59,60],[72,46],[97,69],[115,54],[123,61],[150,39],[178,72],[185,89]],'#97baf5','#6495ed',true)
ridge([[15,90],[42,65],[49,70],[80,31],[92,49],[96,46],[124,79],[145,63],[153,69],[166,58],[186,86]],'#568bf0',blue,true)
ridge([[12,91],[34,73],[71,85],[85,77],[110,90],[139,77],[147,79],[172,66],[190,90]],'#275cca','#2149a1',false)
// Lake and reflections
for(let y=94;y<137;y++){
  const inset=(y-94)*1.58+random()*7
  block(14+inset,y,174-2*inset,1,y<105?'#8dbbf9':'#588fea')
  for(let i=0;i<12;i++){
    const x=14+inset+random()*(165-2*inset)
    block(x,y,random()*9,1,Math.abs(x-122)<9? '#ffbf81':random()<.6?ice:blue)
  }
}
function pine(x,y,h,color){
  block(x,y-h,1,h,color)
  for(let i=3;i<h*.92;i++){
    const w=Math.floor(i*.18*(.55+(i%5)*.13)+random())
    block(x-w,y-h+i,w*2+1,1,color)
  }
}
for(const side of [-1,1]){
  for(let x=0;x<77;x++){
    const pos=100+side*(x+15)
    const y=98-x*.24+Math.sin(x*.14)*2
    block(pos,y,1,104-y,blue)
    if(random()<.6)pine(pos,y,4+random()*x*.27,blue)
  }
  for(let x=0;x<87;x++){
    const pos=100+side*(x+9)
    const y=128-x*.46+Math.sin(x*.12)*3+random()*2
    const end=136-x*.31+Math.sin(x*.09)*3+random()*3
    block(pos,y,1,end-y,ink)
    if(random()<.32)pine(pos,y,5+random()*x*.42,ink)
    if(random()<.35)block(pos,end+2,4,1,blue)
  }
}
pine(28,109,58,ink)
pine(174,106,62,ink)
pine(156,113,43,ink)
