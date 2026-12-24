const powers={
 tea:{label:'奶茶连发',color:'#f1ac75',radius:6},
 fries:{label:'命中',color:white,radius:0},
 cream:{label:'冰冻',color:'#67edff',radius:11},
 melon:{label:'西瓜飞溅',color:'#69e793',radius:17},
 burger:{label:'炸出薯条',color:'#ff702a',radius:9},
 gold:{label:'黄金双倍',color:gold,radius:21}
}
function livingSky(){
 const time=run.time
 const travel=sin(run.distance*.012+run.sky)*33-run.left*6
 const day=clamp((time-53)/28,0,1)
 ctx.drawImage(horizon,travel-69,-183,1738,930)
 const sunX=330+time*1.2,sunY=57+day*214
 const glow=ctx.createRadialGradient(sunX,sunY,20,sunX,sunY,153)
 glow.addColorStop(0,'#fff8aecc');glow.addColorStop(1,'#ffe99d00')
 oval(sunX,sunY,152,152,glow)
 oval(sunX,sunY,41,41,'#fffbd5')
 for(let index=0;index<4;index++){
 const offset=(time*27+index*53)%1950-200
 group(offset,125+index*27+sin(time*2+index)*9,.62+index*.11,sin(time+index)*.16,()=>{
 const flap=8+11*sin(time*4+index)
 path('M-24 '+(-flap)+'Q-7 -6 0 5Q9 -6 24 '+(-flap),null,'#23577f',4)
 })
 }
 for(let index=0;index<46;index++){
 const depth=(index*17+time*11)%112
 const offset=(index*73+time*27)%650
 oval(offset,309+depth,21+sin(time+index)*10,1.6,'#d4ffffaf')
 }
 boat(435-((time*13+130)%593),349+3*sin(time*2),.57)
}
function icePrism(left,top,scale){
 group(left,top,scale,0,()=>{
 path('M-64 -32L-51 -164L-9 -196L51 -175L73 -37L39 1L-39 -6Z','#57eaff7d','#e5ffff',6)
 path('M-42 -110L15 -173M-51 -63L-13 -104M1 -20L54 -79',null,white,6)
 spark(-47,-178,22)
 })
}
function drawSplashes(){
 for(const burst of run.bursts){
 const progress=1-burst.life/.55
 const point=place(max(0,burst.item.distance),burst.item.left)
 group(point.x,point.y-240*point.size,point.size*1.9,0,()=>{
 ctx.globalAlpha=1-progress
 oval(0,0,24+progress*149,25+progress*112,null,burst.color,14)
 for(let index=0;index<10;index++){
 const angle=tau*index/10
 const spread=progress*(136+41*cos(index*5))
 oval(cos(angle)*spread,sin(angle)*spread+progress**2*95,9,20,burst.color,white,3,angle+PI/2)
 }
 })
 }
}
function indicators(){
 const rank=grade(run.score)
 const next=ranks[rank+1]
 const level=ranks[rank]
 group(69,151,1,0,()=>{
 box(-16,-24,271,54,'#112e50ee',22,white,3)
 label(level.name,55,-1,23,white)
 box(125,-6,111,12,'#4d7289',6)
 box(125,-6,next?111*(run.score-level.min)/(next.min-level.min):111,12,gold,6)
 })
 if(run.toast>0){
 group(800,run.attack?345:270,1,-.035,()=>{
 box(-164,-25,328,54,ink,25,white,4)
 label(run.headline,0,-2,29,gold)
 })
 }
 if(run.power!=='fries'){
 const power=powers[run.power]
 group(1317,145,1,0,()=>{
 box(-97,-22,194,50,ink,22,white,3)
 snack(run.power,-68,3,.32)
 label(power.label,16,0,25,power.color)
 })
 }
 if(run.heat>=1){
 group(72,260,1,0,()=>{
 for(let index=0;index<5;index++){
 group(index*38,0,.69,0,()=>path('M0 -24L7 -8L24 -6L11 6L15 23L0 15L-16 23L-12 5L-24 -6L-7 -9Z',index<floor(run.heat)?red:'#d4dbde',ink,4))
 }

 })
 }
 const flight=run.swoop
 if(flight&&!flight.exit&&flight.elapsed>.16){
 const perfect=flight.elapsed-flight.lastHit<=.34
 const remaining=clamp(1-flight.elapsed/1.85,0,1)
 const color=perfect?'#53ffbc':remaining>.23?gold:red
 group(800,817,1,0,()=>{
 box(-130,-14,260,27,ink,12,white,3)
 box(-121,-7,242*remaining,13,color,6)
 label(perfect?'松手！':flight.count?flight.count+' 连抢':'低空滑翔',0,-44,31,color,ink,8)
 })
 }else if(run.recover>.2)label('恢复中',800,843,28,white,ink,7)
}
function waterJet(progress,offset){
 const shift=800+offset
 group(shift,270+progress*410,.45+progress,0,()=>{
 for(let index=0;index<6;index++){
 const drift=sin(run.time*20+index)*23
 oval(drift,-index*19,21-index*2,29,'#39cafd',white,3)
 }
 oval(0,1,29,37,'#46dfff',ink,4)
 oval(-7,-10,9,15,white)
 })
}
