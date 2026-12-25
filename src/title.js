const screenCanvas=document.querySelector('canvas')
let ctx=screenCanvas.getContext('2d')
ctx.lineJoin=ctx.lineCap='round'
const texture=drawTexture()
function cached(width,height,draw){
 const old=ctx
 const image=document.createElement('canvas')
 image.width=width;image.height=height
 ctx=image.getContext('2d')
 ctx.lineJoin=ctx.lineCap='round'
 draw();ctx=old;return image
}
const panorama=cached(1600,900,()=>landscape(true))
const horizon=cached(1600,900,()=>landscape(false))
let logo,hotspots=[],pointerX=-1,pointerY=-1,mode='home',muted=false,best=0
try{best=Number(localStorage.gullRecord)||0;muted=localStorage.gullQuiet==='1'}catch{}
function brand(){
 group(400,311,1,-.087,()=>{
 ctx.transform(1,0,-.145,1,0,0)
 const words=[['去码头',-77,149,139],['整点薯条',78,165,154]]
 for(let layer=0;layer<6;layer++)words.forEach(([text,top,size,gap],row)=>{
 Array.from(text).forEach((letter,index)=>{
 group((index-(text.length-1)*.5)*gap,top+[-4,4,-1,7][index],1,[-.056,.045,-.03,.075][index],()=>{
 const fill=row?grad(-69,69,'#fff790','#ffcf27','#ff941b'):grad(-66,73,'#fff','#fff','#a2eafa')
 const [offset,color,stroke,width]=[
 [20,'#0a5089','#0a5089',43],[10,white,white,43],[14,ink,ink,30],[7,'#155492',ink,20],[0,ink,ink,16],[0,fill,null,0]
 ][layer]
 label(letter,0,offset,size,color,stroke,width)
 })
 })
 })
 fries(244,-81,.94,.24)
 spark(334,-132,22);spark(-268,-114,30);spark(-318,-60,13)
 })
}
function region(left,top,width,height,action){
 const matrix=ctx.getTransform()
 left=matrix.a*left+matrix.e
 top=matrix.d*top+matrix.f
 width*=matrix.a;height*=matrix.d
 hotspots.push({left,top,width,height,action})
 return pointerX>=left&&pointerX<=left+width&&pointerY>=top&&pointerY<=top+height
}
function primary(left,top,text,action,scale=1){
 const over=region(left-222*scale,top-58*scale,444*scale,121*scale,action)
 group(left,top,scale*(over?1.047:1),-.035,()=>{
 ctx.transform(1,0,-.12,1,0,0)
 box(-220,-48,440,119,'#114875',34,ink,13)
 box(-220,-56,440,113,'#df3523',31,white,9)
 box(-215,-50,430,91,grad(-50,40,over?'#ffdd40':'#ffc52b','#ff7422','#ff4928'),27)
 path('M-197 -32Q-190 -43 -172 -42H175',null,'#ffe589',6)
 path('M-179 -26L-144 -4L-179 19Z',white,ink,6)
 label(text,12,1,56,white,ink,11)
 path('M147 -22L164 -2L147 18M169 -22L186 -2L169 18',null,'#ffe881',10)
 spark(203,-48,17)
 })
}
function circleButton(left,top,action,icon){
 const hover=region(left-39,top-40,78,81,action)
 group(left,top,hover?1.08:1,0,()=>{
 oval(0,5,36,36,blue,ink,6)
 oval(0,-1,36,36,hover?'#fff4ae':white,ink,5)
 if(icon==='sound'){
 path('M-19 -8H-10L2 -19V16L-10 6H-19Z',ink,ink,3)
 path(muted?'M10 -9L23 6M23 -9L10 6':'M11 -9Q19 -1 11 7M19 -16Q33 -1 19 14',null,ink,5)
 }else if(icon==='pause'){box(-13,-17,10,32,ink,3);box(3,-17,10,32,ink,3)}
 else if(icon==='close'){path('M-12 -13L12 11M12 -13L-12 11',null,ink,8)}
 else label('?',0,-4,46,ink)
 })
}
function home(now){
 ctx.drawImage(panorama,0,0)
 for(let index=0;index<7;index++)spark(180+index*64,514+sin(index*73)*18,5+5*sin(index*5+now*4))
 hero(now)
 chip(848,558+sin(now*3)*10,.61,1.08+sin(now*3)*.2)
 chip(917,611+sin(now*3+1)*15,.46,-.8-now*.38)
 for(const [left,top,scale] of [[1322,205,29],[751,192,21],[1125,573,18],[828,475,17],[877,103,12]])spark(left,top,scale*(1+sin(now*5+top)*.26),'#fff7ad')
 ctx.drawImage(logo,0,0)
 primary(392,632,'开始抢薯条',start)
 group(392,757,1,-.035,()=>{
 box(-149,-27,298,57,'#103459df',28,white,3)
 path('M-117 -9H-84Q-86 9 -100 8Q-115 8 -117 -9M-101 4V13M-111 14H-91M-116 -6H-124Q-123 4 -114 4M-85 -6H-78Q-78 3 -87 4',gold,gold,4)
 label('最高分',-35,-2,25,white)
 label(String(best).padStart(5,'0'),69,-2,29,gold)
 })
 const hoverBook=region(1165,23,207,98,openBook)
 group(1268,73,hoverBook?1.05:1,-.025,()=>{
 box(-96,-33,200,73,ink,31,white,5)
 medal(-59,-1,.43,grade(book.record))
 label('荣誉册',29,1,33,gold)
 })
 circleButton(1438,70,help,'help')
 circleButton(1534,70,audioSwitch,'sound')
}
function render(now){
 hotspots=[]
 drawView(now)
 box(0,0,viewWidth,viewHeight,texture)
 screenCanvas.style.cursor=underPointer()?'pointer':'default'
}
function underPointer(){
 return hotspots.findLast(area=>pointerX>=area.left&&pointerX<=area.left+area.width&&pointerY>=area.top&&pointerY<=area.top+area.height)
}
let lastFrame=0
function frame(timestamp){
 const delta=lastFrame===null?0:clamp((timestamp-lastFrame)/1000,0,roundSeconds)
 lastFrame=timestamp
 if(mode==='run'){
 const steps=Math.ceil(delta*60)
 const current=run
 for(let index=0;index<steps&&mode==='run'&&run===current;index++)update(delta/steps)
 }
 render(timestamp*.001);requestAnimationFrame(frame)
}
document.fonts.load('900 120px Heavy').catch(()=>{}).finally(()=>{
 logo=cached(880,570,brand)
 requestAnimationFrame(frame)
})
