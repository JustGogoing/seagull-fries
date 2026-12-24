const coasts=['晴湾浴场','冲浪海滩','烧烤集市','木桥码头','落日游艇']
function prepareCoast(){
 const options=['外卖冲刺','冰淇淋派对','西瓜大战']
 const draw=()=>options.splice(floor(random()*options.length),1)[0]
 run.events=[{time:12,name:draw()},{time:26,name:'小狗冲摊'},{time:40,name:draw()},{time:roundSeconds-6,name:'最后的黄金大份'}]
 Object.assign(run,{outfit,fish:0,golden:0,lures:0,chaos:0,triple:0,zone:0,challenge:floor(random()*missions.length),missionDone:false})
}
function attackReach(attack){return attack.net?1.54:1.06}
function dropTrail(distance,lane,count){
 for(let index=0;index<count;index++){
 const ahead=distance+index*4.5
 if(run.items.filter(item=>item.kind&&item.distance>0&&item.distance<35).length>=5)break
 if(run.items.some(item=>item.kind&&abs(item.distance-ahead)<3&&abs(item.left-lane)<1.2))continue
 addItem(ahead,clamp(lane,-3,3),'fries').toss=.44
 }
}
function scatterCart(dog){
 dog.angry=true
 run.cart={time:.85,lane:dog.left}
 run.chaos++
}
function ricochet(attack){
 if(attack.patrol)return false
 const victim=run.items.find(item=>item.look>=0&&!item.angry&&!item.guarded&&item.kind&&item.distance>4&&item.distance<23&&abs(item.left-attack.left)<1.95)
 if(!victim)return false
 victim.angry=true;run.chaos++
 addItem(max(10,victim.distance+2),victim.left,victim.kind).bonus=true
 victim.kind=null
 run.bursts.push({item:victim,color:gold,life:.5})
 gain(95,'借刀抢食')
 return true
}
function raceForFries(delta){
 if(run.time<roundSeconds-30)return
 if(!run.rival&&run.time>=(run.nextRace||0)&&run.time<roundSeconds-2){
 const side=run.nextRace?-run.raceSide:1
 const target=run.items.find(item=>item.kind==='fries'&&item.distance>=16&&item.distance<=26&&!item.guarded)
   ||addItem(21,clamp(run.left+side*.95,-2.6,2.6),'fries')
 run.raceSide=side
 run.rival={target,side,start:target.distance}
 run.nextRace=run.time+6.5
 tell('海鸥来抢薯条了！',.85)
 }
 const rival=run.rival
 if(!rival)return
 const {target,side}=rival
 if(rival.exit){
 rival.exit-=delta
 rival.left-=side*delta*6
 rival.height+=delta*4.5
 rival.distance+=delta*6
 if(rival.exit<=0)run.rival=null
 return
 }
 if(target.kind!=='fries'||target.guarded){rival.exit=1;return}
 const progress=clamp((rival.start-target.distance)/(rival.start-3.1),0,1)
 rival.left=foodLane(target)+side*(.12+4*(1-progress))
 rival.height=1.36+3.3*(1-progress**2)
 rival.distance=target.distance-.7-2*(1-progress)
 if(progress>=1){
 target.kind=null
 if(target.look>=0)target.angry=true
 rival.exit=1;rival.carrying=true
 tell('薯条被抢走了',.7)
 }
}
function advanceCoast(delta){
 const area=run.time<10?0:run.time<22?1:run.time<34?2:run.time<doubleStart?3:4
 if(area!==run.zone){run.zone=area;announce(coasts[area])}
 if(run.cart){
 run.cart.time-=delta
 if(run.cart.time<=0){
 dropTrail(10,run.cart.lane,3)
 run.cart=null;gain(95,'小狗撞翻薯条摊')
 }
 }
 for(const event of run.events){
 if(event.active||run.time<event.time)continue
 event.active=true
 announce(event.name)
 const offset=event.time===roundSeconds-6?26:32
 if(event.name==='小狗冲摊'){
 addItem(offset,0,null,0,'side').dog=true
 }else if(event.name==='外卖冲刺'){
 addItem(offset,0,'burger',7)
 }else if(event.name==='西瓜大战'){
 addItem(offset,-1,'melon',3,'front')
 addItem(offset+5,1.5,'melon',1,'front',-1)
 }else if(event.name==='冰淇淋派对'){
 addItem(offset,-.55,'cream',1,'front')
 addItem(offset+7,.6,'cream')
 }else addItem(offset,0,'gold')
 }
 if(!run.missionDone&&missions[run.challenge].complete(run)){
 run.missionDone=true
 gain(100,'挑战完成')
 }
}
function actorProp(item,left,top,size){
 if(item.angry)return
 group(left,top,size*item.direction,0,()=>{
 if(item.look===6){
 if(item.guarded)parasol(30,-31,1.26,'#f54562')
 else{path('M-36 -62L-66 -202',null,ink,6);path('M-66 -211L-76 -97L-33 -105Z','#f25c87',ink,4)}
 }else if(item.look===9){
 path('M44 -103H78L73 -66H49Z',white,ink,4)
 box(42,-108,38,8,ink,3)
 box(46,-94,30,17,'#a85a2d',2)
 oval(61,-86,6,6,white)
 }else if(item.look===7){
 box(-66,-108,50,55,gold,6,ink,4);box(-59,-88,36,9,red)
 box(-53,-220,105,37,gold,18,ink,4)
 }else if(item.look===8){
 path('M-35 -175L-49 -213L-15 -201L2 -225L20 -201L47 -216L34 -175Z',gold,ink,5)
 }else if(item.look===4){
 box(-58,-126,28,51,ink,6,white,2);oval(-46,-118,4,4,white)
 if(sin(item.phase*.32)>.94)spark(-48,-135,24)
 }
 },size)
}
function beachDog(left,top,size,item){
 group(left,top,size*1.48,0,()=>{
 const fur='#da8142'
 oval(-30,-57,60,33,fur,ink,5)
 path('M-76 -63Q-125 -61 -115 -109Q-86 -107 -88 -88',fur,ink,6)
 for(const spot of [-60,5])oval(spot+sin(item.phase)*12,-24,14,25,white,ink,4,.4*sin(item.phase))
 oval(16,-94,49,44,fur,ink,5)
 for(const side of [-1,1]){
 oval(17+side*42,-117,16,28,'#814635',ink,4,-side*.66)
 oval(18+side*16,-102,5,8,ink)
 }
 oval(24,-74,25,19,white)
 oval(25,-84,11,7,ink)
 oval(26,-59,8,10,red,ink,2)
 if(item.angry)label('汪！',76,-142,38,white,ink,7)
 })
}
function stand(left,top,size,food){
 group(left,top,size,0,()=>{
 box(-113,-147,226,137,'#f98446',7,ink,5)
 box(-99,-133,198,78,'#92453a',2)
 for(const side of [-1,1])oval(78*side,-9,21,22,ink,white,4)
 for(let index=0;index<7;index++)box(-126+36*index,-166,36,53,index%2?white:red,12,ink,3)
 box(-100,-221,200,57,ink,14,white,5)
 label(food?'薯条铺':'海滨烧烤',0,-198,34,white)
 for(const spot of [-60,0,60])snack(food?'fries':'burger',spot,-75,.36)
 })
}
function yacht(left,top,scale){
 group(left,top,scale,.025*sin(run.time*2),()=>{
 path('M-190 -64H202L119 -4H-144Z',white,ink,5)
 path('M-168 -32H152L118 -5H-145Z',blue)
 path('M-103 -66L-86 -113H57L115 -66Z',white,ink,6)
 for(let index=0;index<4;index++)box(-73+index*36,-101,30,25,'#2e94be',4)
 path('M-45 -116V-184L25 -162L-45 -141',red,ink,4)
 oval(0,0,233,6,'#eeffff')
 })
}
function scenicObjects(objects){
 const zone=run.zone
 for(let index=0;index<6;index++){
 const distance=(index*17+102-run.distance%102)%102-4
 if(distance>55)continue
 const pos=place(distance,6.4+(index%2)*1.5)
 objects.push({distance,draw:()=>{
 if(pos.x>2060)return
 const {x:left,y:top,size}=pos
 oval(left,top,137*size,20*size,'#ce845951')
 if(zone===2&&index%2===0||run.cart&&distance<=20)stand(left,top,1.5*size,!!run.cart||index===2)
 else if(zone===1&&index%2===0){
 for(const side of [-1,1])group(left+side*51*size,top,size,side*.2,()=>{
 oval(0,-148,46,160,side>0?red:blue,ink,5)
 box(-9,-276,18,250,white,9)
 path('M-44 -168H45V-120H-44Z',gold)
 })
 }else if(index%3===0)palm(left,top,2.08*size,-.12)
 else parasol(left,top,1.92*size,index%2?red:'#0ab7cc')
 }})
 }
 if(zone===3){
 for(let index=0;index<26;index++){
 const distance=(index*2.2+57.2-run.distance%57.2)%57.2-4
 const near=place(distance,4.45),far=place(distance+2.21,4.45)
 objects.push({distance:distance+80,draw:()=>{
 path('M'+near.x+' '+near.y+'H2048V'+far.y+'H'+far.x+'Z',index%2?'#d79b65':'#eab77a','#a66a4b',1.7)
 if(index%3===0){
 box(near.x,near.y-110*near.size,27*near.size,110*near.size,'#874a3d',6)
 oval(near.x+14*near.size,near.y-102*near.size,19*near.size,9*near.size,white)
 }
 }})
 }
 }
 if(zone===4||zone===3)yacht(258+65*sin(run.time*.44),390+sin(run.time*4)*4,zone===4?.94:.55)
 if(run.cart){
 const progress=1-run.cart.time/.85
 const point=place(8+7*progress,run.cart.lane+(5.8-run.cart.lane)*progress)
 beachDog(point.x,point.y,point.size,{phase:run.time*29,angry:true})
 }
}
function routeUI(){
 const mission=missions[run.challenge]
 if(!run.hitNotice&&(run.time<4||run.missionDone&&run.time<6)){
 label(mission.text,800,150,30,white,ink,8)
 }
 if(run.left< -3.55||run.left>2.55){
 const sea=run.left<0
 label(sea?'海面 · 降星':'摊位 · 高分',184,594,29,white,ink,7)
 }
 if(run.triple)label('连发 ×'+run.triple,1314,206,26,gold,ink,7)
 if(run.time>=roundSeconds-5&&run.messageTime<=0&&!run.hitNotice)label(secondsLeft()+' 秒冲刺',800,205,43,gold,ink,9)
}
