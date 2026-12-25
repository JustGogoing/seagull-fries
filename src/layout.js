let viewWidth=1600,viewHeight=900,portrait=false,screenScale=1
function fitScreen(){
 const ratio=innerWidth/Math.max(innerHeight,1)
 portrait=ratio<1.12
 viewWidth=portrait?900:1600
 viewHeight=portrait?clamp(round(900/ratio),810,2320):900
 const width=min(innerWidth,innerHeight*viewWidth/viewHeight)
 const height=width*viewHeight/viewWidth
 document.body.style.setProperty('--width',width+'px')
 document.body.style.setProperty('--height',height+'px')
 if(screenCanvas.width!==viewWidth||screenCanvas.height!==viewHeight){
 screenCanvas.width=viewWidth;screenCanvas.height=viewHeight
 ctx.lineJoin=ctx.lineCap='round'
 }
 if(mode==='run'){drag=null;cancelDive()}
 hotspots=[]
}
fitScreen()
window.addEventListener('resize',fitScreen)
function snackHeight(item){
 return item.look>=0?(1.25+.19*coverFood(item))*guests[item.look].scale:1.02+.112*sin(run.time*4+item.phase)+.8*sin((item.toss||0)*PI/.44)
}
function menuLayer(){
 const scale=portrait?(mode==='book'?.77:min(.875,viewHeight/910)):1
 const top=(viewHeight-900*scale)/2
 if(portrait)box(0,0,viewWidth,viewHeight,'#082943a4')
 group(viewWidth/2-800*scale,top,scale,0,()=>{
 if(mode==='book')collection()
 else if(mode==='end')results()
 else panel()
 })
}
function uprightHome(now){
 const tall=viewHeight>1200

 const width=1600*viewHeight/900
 ctx.drawImage(panorama,450-width*.55,0,width,viewHeight)
 const scale=clamp(viewHeight/1580,.51,1.08)
 ctx.drawImage(logo,450-405*scale,viewHeight*.077,880*scale,570*scale)
 const heroScale=clamp(viewHeight/1710,.42,.82)
 group(456-1092*heroScale,viewHeight*.562-398*heroScale,heroScale,0,()=>hero(now))
 const over=region(45,20,252,98,openBook)
 box(45,29,252,79,over?blue:ink,38,white,6)
 medal(99,65,.51,grade(book.record))
 label('荣誉册',199,64,38,gold)
 circleButton(703,66,help,'help')
 circleButton(821,66,audioSwitch,'sound')
 primary(450,viewHeight*.811,'开始抢薯条',start,tall?1.36:1)
 label('最高分  '+String(best).padStart(5,'0'),450,viewHeight*.936,tall?45:34,white,ink,10)
}
function mobileHud(){
 if(run.lesson){lessonHud();return}
 const compact=viewHeight<1280
 const playY=viewHeight-147
 box(22,33,277,83,ink,32,white,5)
 fries(57,71,.54,-.1)
 label(String(run.score).padStart(5,'0'),181,67,52,white)
 label(ranks[grade(run.score)].name+(run.combo>1?' ×'+run.combo:''),151,150,32,gold,ink,8)
 box(357,30,161,93,ink,41,white,5)
 label(String(secondsLeft()).padStart(2,'0'),438,69,57,run.time>=doubleStart?gold:white)
 if(run.boost>0||run.time>=doubleStart)label('×2',439,158,34,gold,ink,8)
 circleButton(831,74,pause,'pause')
 const hoverCam=region(572,24,202,95,switchCamera)
 box(579,34,187,80,hoverCam?blue:ink,34,white,5)
 label(chase?'跟拍':'第一人称',672,70,34,white)
 box(620,135,242,63,'#112e50da',26,white,4)
 for(let count=0;count<5;count++){
 if(count<run.food)chip(652+count*44,167,.348,1.7)
 else box(645+count*44,148,15,38,'#526e87',6)
 }
 if(run.power!=='fries'||run.triple)label(run.power!=='fries'?powers[run.power].label:'连发 ×'+run.triple,738,233,31,gold,ink,8)
 if(run.heat>=1)label('通缉 '+floor(run.heat)+' 星',142,207,31,red,white,7)
 if(run.hitNotice)hitBanner(450,compact?236:min(315,viewHeight*.205))
 else if(run.messageTime>0)label(run.notice,450,viewHeight*.239,compact?36:51,gold,ink,12)
 else if(run.toast>0||run.time<4)label(run.toast>0?run.headline:missions[run.challenge].text,450,viewHeight*.243,37,white,ink,10)
 if(run.attack)group(-350,viewHeight*.33-260,1,0,warning)
 if(run.swoop&&!run.swoop.exit){
 const color=liftReady(run.swoop)?'#59fdb0':gold
 label(color===gold?'低空滑翔':'松手！',450,playY-179,32,color,ink,8)
 box(285,playY-153,330,22,ink,12)
 box(290,playY-148,320*liftRemaining(run.swoop),12,color,6)
 }
 portraitControls(playY)
}
function portraitControls(playY){
 const pad=drag?clamp(drag.origin,112,315):154
 oval(pad,playY,98,98,'#0b355785',white,5)
 oval(pad+(drag?clamp((drag.goal-drag.initial)*11,-55,55):0),playY,43,43,'#ffffffac',ink,4)
 path('M'+(pad-56)+' '+(playY-11)+'l-14 11l14 11M'+(pad+56)+' '+(playY-11)+'l14 11l-14 11',null,white,7)
 if(!run.lesson&&run.time<5)label('左右滑动',154,playY-135,32,white,ink,8)
 for(const [left,caption,action] of [[547,'投翔',fire],[769,'抢食',dive]]){
 const over=region(left-104,playY-116,208,222,action)
 const cooling=action===fire?!canThrow():run.recover>0
 oval(left,playY,99,99,ink,white,7)
 oval(left,playY-10,90,88,cooling?'#668299':over?gold:action===fire?blue:red,ink,5)
 actionLabel(action,caption,left,playY,102)
 }
}
function pickupFeedback(spatial){
 const width=spatial?viewWidth:1600,height=spatial?viewHeight:900
 const head=spatial&&chase?world3D.project(run.dive*2.54+.75,run.left,(portrait?3:2.34)-run.dive*(portrait?1.42:.93)):{x:width/2,y:height*(chase?.62:.85)}
 for(const pickup of run.pickups){
 const progress=clamp(pickup.age/.34,0,1)
 const start=spatial?world3D.project(pickup.distance,pickup.left,pickup.height):place(pickup.distance,pickup.left)
 if(!spatial)start.y-=pickup.height*130*start.size
 const arc=gentleMotion.matches?0:sin(PI*progress)
 const left=start.x+(head.x-start.x)*progress
 const top=start.y+(head.y-start.y)*progress-arc*85
 if(progress<1)snack(pickup.kind,left,top,(.72+arc*.22)*(1-progress**3),progress*.65)
 if(pickup.count>1&&pickup===run.pickups.at(-1)){
 label(pickup.count+' 连抢',head.x,head.y-142,45,gold,ink,10)
 }
 }
 if(!spatial||gentleMotion.matches||run.dive<.08)return
 group(width/2,height*.5,1,0,()=>{
 for(let index=0;index<18;index++){
 const angle=tau*index/18
 const offset=.47-((run.time*1.9+index*.37)%1)*.09
 group(width*offset*cos(angle),height*offset*sin(angle),run.dive,Math.atan2(height*sin(angle),width*cos(angle)),()=>{
 path('M-38 0L72 -4L99 3Z','#ffffff99')
 })
 }
 })
}
function markers3(){
 if(run.rival&&!run.rival.exit){
 const {distance,left,height,target:friesTarget}=run.rival
 const point=world3D.project(distance,left,height+.95)
 label('抢食对手',point.x,point.y,29,'#90ffde',ink,7)
 const prize=world3D.project(friesTarget.distance,foodLane(friesTarget),snackHeight(friesTarget))
 const radius=clamp(prize.size*75,35,98)
 oval(prize.x,prize.y,radius,radius,null,ink,10)
 oval(prize.x,prize.y,radius,radius,null,'#64ffda',6)
 }
 if(!run.lesson&&!run.attack){
 const fish=run.items.find(item=>item.kind==='fish'&&item.distance>13&&item.distance<31&&item.alternative?.kind==='burger')
 if(fish){
 for(const side of [-1,1]){
 const point=world3D.project(fish.distance,side<0?fish.left:foodLane(fish.alternative),3.7)
 const left=side<0?clamp(point.x,116,viewWidth/2-114):clamp(point.x,viewWidth/2+114,viewWidth-116)
 group(left,point.y,1,0,()=>{
 box(-104,-28,208,56,ink,24,white,4)
 label(side<0?'小鱼 降星':'右路 +25',0,-1,29,side<0?'#70ffe1':gold)
 })
 }
 }
 }
 const target=run.swoop?.target||(!run.recover&&grabTarget())
 const victim=run.aim?.target
 for(const item of run.items){
 if(item.distance<1.5||item.distance>23||item.look<0||item.dog)continue
 const point=world3D.project(item.distance,item.left,2.96*guests[item.look].scale)
 if(item.guarded)label(item===victim&&!run.aim.blocked?'即将收伞':'雨伞防护',point.x,point.y-32,30,white,ink,8)
 else if(item===victim&&!target)label(touch||portrait?'投翔':'空格投翔',point.x,point.y-24,34,white,ink,8)
 else if(item.angry||guests[item.look].counter)label('!',point.x,point.y,42,red,white,8)
 }
 if(victim?.dog){
 const dog=world3D.project(victim.distance,victim.left,2.34)
 label(portrait||touch?'对小狗投翔':'空格 对小狗投翔',dog.x,dog.y,34,white,ink,8)
 }
 if(target?.kind&&!run.swoop?.exit){
 const point=world3D.project(target.distance,foodLane(target),snackHeight(target))
 const radius=clamp(viewHeight/(target.distance+(chase?8:1.25))*(target.look>=0?.55:.8),37,111)
 group(point.x,point.y,1,0,()=>{
 const edge=radius*.52
 for(const side of [-1,1])for(const vertical of [-1,1]){
 const corner='M'+side*edge+' '+vertical*radius+'H'+side*radius+'V'+vertical*edge
 path(corner,null,ink,13);path(corner,null,gold,7)
 }
 })
 if(!run.lesson&&!run.swoop&&!run.attack){
 const side=point.x>viewWidth/2?-1:1
 const left=clamp(point.x+side*(radius+129),112,viewWidth-112)
 group(left,clamp(point.y,viewHeight*.37,viewHeight*.66),1,-.04,()=>{
 box(-107,-44,214,88,ink,23,white,5)
 const meal=snacks[target.kind]
 label(meal.name+' +'+mealValue(target),0,-19,28,gold)
 label(touch||portrait?'按住抢食':'按住 Shift',0,17,30,white)
 })
 }
 }
 for(const burst of run.bursts){
 const point=world3D.project(max(.6,burst.item.distance),burst.item.left,1.85)
 const progress=1-burst.life/.55
 group(point.x,point.y,1,0,()=>{ctx.globalAlpha=1-progress;oval(0,0,14+94*progress,14+94*progress,null,burst.color,10)})
 }
}
function landingMarks(){
 const marks=run.shots.map(shot=>({distance:shot.distance,left:shot.left,color:gold}))
 if(run.aim)marks.push({...run.aim,color:run.aim.blocked?red:run.aim.target?'#37ff95':'#45ecff'})
 return marks
}
function flightView(){
 run.aim=canThrow()?planThrow():null
 let rendered=false
 if(world3D){
 try{rendered=world3D.frame()}
 catch(error){console.error(error);world3D=null}
 }
 if(rendered){
 markers3()
 drawThrow(world3D.project)
 pickupFeedback(true)
 if(!chase){
 const center=viewWidth/2,base=viewHeight-(portrait?135:0)
 path('M'+(center-55)+' '+(base+145)+'Q'+center+' '+(base-322)+' '+(center+55)+' '+(base+145)+'Z',gold,ink,6)
 for(const side of [-1,1])group(center+side*viewWidth*.54,viewHeight*.94,-side*.58,-side*.15,wing,.56)
 }
 for(const part of run.sparks){
 const radius=(.55-part.life)*part.speed+24
 spark(viewWidth*.5+radius*cos(part.angle),viewHeight*.56+radius*sin(part.angle),part.life*39,part.angle>3?gold:white)
 }
 if(portrait)mobileHud()
 else hud()
 }else if(portrait){
 box(0,0,900,viewHeight,grad(0,viewHeight,'#18a9e7','#fdd578'))
 group(-350,(viewHeight-900)/2,1,0,()=>beach(true))
 mobileHud()
 }else beach()
}
function drawView(now){
 ctx.clearRect(0,0,viewWidth,viewHeight)
 const lobby=mode==='home'||mode==='help'||mode==='book'&&returnTo==='home'
 if(lobby){
 if(portrait)uprightHome(now)
 else home(now)
 }else flightView()
 if(mode!=='run'&&mode!=='home')menuLayer()
}
