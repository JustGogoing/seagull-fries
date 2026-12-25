const roundSeconds=60
const doubleStart=roundSeconds-15
const sunsetStart=doubleStart-8
function secondsLeft(){return Math.ceil(roundSeconds-run.time)}
let run,synth,drag,divePointer
const keys=new Set()
let chase=true
try{chase=localStorage.gullCamera!=='pilot'}catch{}
function switchCamera(){
 chase=!chase
 try{localStorage.gullCamera=chase?'chase':'pilot'}catch{}
 sound([490,660],.04)
}
function sound(notes,duration=.085,type='sine'){
 if(muted)return
 try{
 synth??=new AudioContext()
 if(synth.state==='suspended')synth.resume()
 notes.forEach((note,index)=>{
 const tone=synth.createOscillator(),vol=synth.createGain(),when=synth.currentTime+index*duration
 tone.type=type;tone.frequency.value=note
 vol.gain.setValueAtTime(.001,when);vol.gain.exponentialRampToValueAtTime(.078,when+.014)
 vol.gain.exponentialRampToValueAtTime(.001,when+duration*1.65)
 tone.connect(vol).connect(synth.destination);tone.start(when);tone.stop(when+duration*1.7)
 })
 }catch{}
}
function audioSwitch(){
 muted=!muted
 try{localStorage.gullQuiet=muted?'1':'0'}catch{}
 sound([523,784])
}
function help(){mode='help';sound([440,660])}
function pause(){
 if(mode==='run'){cancelDive();mode='pause';drag=null;keys.clear()}
 else if(mode==='pause'){lastFrame=null;mode='run'}
}
function goHome(){mode='home';keys.clear();drag=null}
let learned=false
try{learned=localStorage.gullLesson==='done'}catch{}
function finishLesson(){
 if(!run?.lesson||mode!=='run')return
 learned=true
 try{localStorage.gullLesson='done'}catch{}
 start(false)
}
function start(practice=!learned){
 if(!world3D){try{world3D=harbor()}catch(issue){console.error(issue)}}
 run={time:0,distance:0,score:0,combo:0,comboTime:0,food:2,stolen:0,hits:0,items:[],left:0,tilt:0,dive:0,shots:[],notice:'',messageTime:0,pickups:[],next:73,stage:0,flash:0,sparks:[],newBest:false,aimX:0,aimY:0,hurt:0,attack:null,swoop:null,spawn:0,
 perfect:0,dodges:0,chain:0,multi:0,damage:0,empty:0,recover:0,cooldown:0,miss:null,boost:0,power:'fries',bursts:[],events:[],earned:[],toast:0,hold:false,sky:random()*tau,heat:0,patrol:0}
 divePointer=null
 mode='run';drag=null;keys.clear()
 prepareCoast()
 if(practice){
 run.lesson={step:1,elapsed:0}
 }else{
 addItem(15,0,'fries')
 addItem(20,-.32,'fries')
 addItem(36,-2.15,'cream',1,'side',1)
 addItem(57,1.8,'burger',2,'front',-1)
 }
 run.next=76
 sound([392,523,659,784])
}
function addItem(distance,left,kind,look=-1,facing='side',direction=1){
 const item={distance,left,kind,look,facing,direction,phase:random()*tau,pace:.66+random()*.26,guarded:look===6&&distance>4.5}
 run.items.push(item)
 return item
}
function spawnWave(){
 const index=run.spawn++
 const gap=run.time>=doubleStart?16:19
 const distance=run.next
 run.next+=gap+random()*3
 if(run.time>=roundSeconds-9||run.events.some(event=>!event.active&&event.time-run.time>0&&abs(distance-(event.time-run.time)*10-32)<13))return
 if(index%9===2){
 const lane=index%2===0?-2.65:2.55
 for(let count=0;count<3;count++)addItem(distance+count*4.5,lane+count*.16,'fries')
 run.next+=6
 return
 }
 if(index%8===5||index%12===4){
 const fish=addItem(distance,-4.15,'fish')
 fish.alternative=addItem(distance+1,2.34,'burger',2,'front',1)
 return
 }
 const look=[9,6,3,1,2,3,5,6,7,8,4,0][index%12]
 const direction=random()<.5?-1:1
 const facing=look===1||look===3?'side':look===0?'back':'front'
 const kind=[null,null,'cream','tea','burger','fries',null,'melon','burger','gold',null,'fries'][index%12]
 const left=facing==='side'?-direction*3.35:look===8?2.42:random()*4.4-2.2
 const guest=addItem(distance,left,kind,look,facing,direction)
 if(look===8)guest.direction=1
 if(index%10===3)addItem(distance+5,-2.1,'melon',0,'back',1)
}
function startle(item){
 item.angry=true
 item.reaction=.95
 item.flee=item.left<run.left?-1:1
}
function bumpGuests(){
 for(const runner of run.items){
 if(!runner.reaction||runner.reaction>.74||runner.bumped||runner.freeze>0)continue
 const other=run.items.find(item=>item.look>=0&&!item.angry&&!item.dog&&!item.guarded&&item.distance>1&&hypot(item.distance-runner.distance,item.left-runner.left)<1.32)
 if(!other)continue
 runner.bumped=true
 runner.flee*=-1
 other.nudge=other.left>runner.left?1:-1
 other.stumble=.42
 run.bursts.push({item:other,color:gold,life:.4})
 }
}
function walk(item,delta){
 if(item.freeze>0){item.freeze-=delta;return}
 item.phase+=delta*(item.angry?13:7)
 if(item.angry){
 if(!item.reaction)return
 item.reaction=max(0,item.reaction-delta)
 if(item.reaction<.74){
 const chasing=guests[item.look].counter
 item.distance+=delta*(chasing?-2.1:1.8)
 item.left=clamp(item.left+delta*(chasing?clamp(run.left-item.left,-1,1)*1.7:item.flee*1.3),-3.75,3.85)
 }
 return
 }
 if(item.dog){item.left=sin(item.phase*.22)*1.05;return}
 if(item.stumble>0){
 item.stumble=max(0,item.stumble-delta)
 item.left=clamp(item.left+item.nudge*delta*1.5,-3.6,3.6)
 return
 }
 if(item.look===4)item.facing=sin(item.phase*.32)>0?'front':'back'
 if(item.look===7)item.left=2.32*sin(item.phase*.32)
 if(item.look===6)item.guarded=item.distance>4.5
 if(item.look===5&&item.distance<20)item.left+=clamp(run.left-item.left,-1,1)*delta*.84
 if(item.facing==='side'){
 item.left+=item.direction*item.pace*delta
 if(abs(item.left)>3.6)item.direction=item.left>0?-1:1
 }else item.distance+=(item.facing==='front'?-1:1)*item.pace*delta
}
function tell(text,seconds=.8){run.notice=text;run.messageTime=seconds}
function gain(points,caption){
 run.combo=min(3,run.combo+1);run.comboTime=3.4
 const value=points*run.combo*(run.time>=doubleStart||run.boost>0?2:1)
 const previous=grade(run.score)
 run.score+=value
 run.heat=min(5,run.heat+.38)
 if(grade(run.score)>previous){announce('晋级  '+ranks[grade(run.score)].name)}
 tell(caption+'  +'+value)
 run.flash=.32
 for(let index=0;index<20;index++)run.sparks.push({angle:random()*tau,speed:260+random()*500,life:.55})
}
function coverFood(item){
 return item.look>=0&&item.kind&&!item.dog&&!item.guarded?clamp((12-item.distance)/4,0,1):0
}
function foodLane(item){
 return item.left+(item.look<0||item.dog?0:item.direction*(.9-.24*coverFood(item))*guests[item.look].scale)
}
function mealValue(item){
 const lane=foodLane(item)
 const extra=item.kind!=='fish'&&lane>=2.35&&run.left>=1.8?25:0
 return snacks[item.kind].score+(item.source?30:0)+extra
}
const throwRange=15,throwInterval=.3,impactWidth=1.55,impactDepth=2.15
function flightSpeed(){return run.lesson?0:(run.time>=doubleStart?11.5:9.5)+run.dive*1.8}
function planThrow(){
 let target=null,priority=Infinity
 for(const item of run.items){
 if(item.look<0||item.angry||item.distance<1||item.distance>19.5)continue
 if(run.shots.some(shot=>shot.target===item))continue
 const lateral=abs(item.left-run.left)
 if(lateral>1.75)continue
 const cost=item.distance+lateral*2
 if(cost<priority){target=item;priority=cost}
 }
 const distance=target?target.distance:throwRange
 const duration=min(run.triple?.38:.5,max(.09,distance*.034),distance/(flightSpeed()+2)*.85)
 if(!target)return {distance,left:run.left,duration,target}
 const predicted={...target}
 for(let elapsed=0;elapsed<duration;elapsed+=1/60){
 const step=min(1/60,duration-elapsed)
 predicted.distance-=flightSpeed()*step
 walk(predicted,step)
 }
 return {distance:predicted.distance+flightSpeed()*duration,left:predicted.left,duration,target,blocked:predicted.guarded}
}
function findTarget(distance,left){
 let nearest=null,bestDistance=1
 for(const item of run.items){
 if(item.look<0||item.angry||item.distance<=0)continue
 const offset=hypot((item.left-left)/impactWidth,(item.distance-distance)/impactDepth)
 if(offset<bestDistance){nearest=item;bestDistance=offset}
 }
 return nearest
}
function canThrow(){
 if(run.lesson&&(run.lesson.step!==3||run.shots.length))return false
 return !run.cooldown&&run.hurt<=.4&&!!(run.food||run.triple)
}
function grabTarget(){
 return run.items.find(item=>item.kind&&!item.guarded&&item.distance>.45&&item.distance<=11&&abs(foodLane(item)-run.left)<1.5)
}
function dive(){
 if(run.lesson&&(run.lesson.step!==2||run.stolen))return
 if(run.swoop||run.recover>0||run.hurt>.4)return
 run.hold=true
 if(touch)run.pulse={action:dive,start:performance.now()}
 haptic('dive')
 run.swoop={elapsed:0,count:0,perfect:false,exit:0,lastHit:-10,target:grabTarget()}
 run.aimX=0;run.aimY=38
}
const liftWindow=.34,diveLimit=1.85
function liftReady(flight){
 return !!flight&&run.hold&&!flight.exit&&flight.elapsed<diveLimit&&flight.elapsed-flight.lastHit<=liftWindow
}
function liftRemaining(flight){
 const remaining=diveLimit-flight.elapsed
 return liftReady(flight)?clamp(min(remaining,liftWindow+flight.lastHit-flight.elapsed)/liftWindow,0,1):clamp(remaining/diveLimit,0,1)
}
function cancelDive(){
 divePointer=null
 run.hold=false
 run.swoop=null
 run.dive=0
}
function endDive(){
 divePointer=null
 if(!run||!run.hold)return
 if(run.swoop)run.swoop.perfect=liftReady(run.swoop)
 run.hold=false
}
function fire(){
 if(run.cooldown)return
 if(!run.food&&!run.triple){tell('先抢食物',.48);return}
 if(!canThrow())return
 const {left,distance,duration,target}=planThrow()
 if(run.triple)run.triple--
 else run.food--
 run.shots.push({left,distance,target,origin:run.left,duration,time:duration,kind:run.power})
 if(touch)run.pulse={action:fire,start:performance.now()}
 haptic('fire')
 run.cooldown=throwInterval;run.power='fries'
}
function splash(target,kind){
 if(target.guarded){
 run.bursts.push({item:target,color:'#58d4ff',life:.48})
 tell('雨伞挡住了',.65)
 return
 }
 const power=powers[kind]
 const victims=run.items.filter(item=>item===target||(item.look>=0&&!item.angry&&!item.guarded&&item.distance>0&&
 hypot((item.left-target.left)*2.2,item.distance-target.distance)<power.radius))
 for(const victim of victims){
 if(victim.dog){scatterCart(victim);continue}
 if(victim.kind){
 const spilled=addItem(max(10,victim.distance+3),victim.left,victim.kind)
 spilled.source='throw';spilled.toss=.42;victim.kind=null
 }
 if(kind==='cream')victim.freeze=1.9
 provoke(victim)
 run.bursts.push({item:victim,color:power.color,life:.55})
 }
 if(kind==='tea')run.triple=2
 if(kind==='burger'||kind==='gold'){
 const side=target.left>0?-1:1
 dropTrail(max(15,target.distance+7),target.left+side*1.1,2)
 }
 if(kind==='cream')run.attack=null
 if(kind==='gold')run.boost=5
 if(victims.length>1)run.multi++
 run.hits+=victims.length
 haptic('hit')
 const before=run.score
 gain(15*victims.length+(kind==='gold'?45:0),victims.length>1?'连环命中 ×'+victims.length:power.label)
 run.hitNotice={text:(victims.length>1?'连环命中 ×'+victims.length:kind==='fries'?'命中':power.label+'命中')+' +'+(run.score-before),time:.78}
 run.messageTime=0
}
function provoke(item){
 startle(item)
 if(item.look===7)dropTrail(11,item.left,2)
 if(item.look===4)run.heat=max(0,run.heat-.6)
 if(guests[item.look].counter&&!run.attack&&!item.freeze){
 run.attack={left:run.left,time:1.48,from:item.left,patrol:item.look===5,coffee:item.look===9}
 sound([360,260,360],.09,'triangle')
 }
}
function take(item){
 const meal=snacks[item.kind]
 const flight=run.swoop
 flight.count++;flight.lastHit=flight.elapsed
 run.chain=max(run.chain,flight.count)
 run.pickups.push({kind:item.kind,distance:item.distance,left:foodLane(item),height:snackHeight(item),count:flight.count,age:0})
 run.stolen++
 haptic('grab')
 run.food=min(5,run.food+meal.fill)
 if(item.kind==='fish'){run.heat=max(0,run.heat-2);run.fish++}
 else if(item.kind!=='fries')run.power=item.kind
 if(item.kind==='gold')run.golden++
 if(item.source==='throw')run.lures++
 const bonus=flight.count>1?min(80,flight.count*15):0
 gain(mealValue(item)+bonus,flight.count>1?flight.count+' 连抢':item.source?'调虎离山':meal.name)
 item.kind=null
 if(item.look>=0)provoke(item)
 else item.distance=-10
}
function resolveDive(delta){
 const flight=run.swoop
 if(!flight)return
 flight.elapsed+=delta
 if(flight.exit>0){
 flight.exit-=delta
 run.dive=max(0,flight.exit/.28)
 if(flight.exit<=0){run.swoop=null;run.dive=0}
 return
 }
 const target=grabTarget()
 flight.target=target
 run.dive=min(1,flight.elapsed/.24)
 if(target){
 const point=foodSpot(target)
 run.aimX=clamp(point.x-800-run.tilt*60,-170,170)
 run.aimY=clamp(point.y-653,-146,46)
 }else{run.aimX*=.86;run.aimY*=.86}
 if(target&&(!flight.count||run.hold)&&flight.elapsed>=.14&&target.distance<=6.9&&flight.elapsed-flight.lastHit>.14){
 take(target)
 }
 const exhausted=flight.elapsed>=diveLimit
 if(exhausted||(!run.hold&&(flight.count||flight.elapsed>=.53))){
 if(flight.perfect){
 run.perfect++
 haptic('perfect')
 const reward=80*(run.time>=doubleStart||run.boost>0?2:1)
 const previous=grade(run.score);run.score+=reward
 if(grade(run.score)>previous)announce('晋级  '+ranks[grade(run.score)].name)
 run.flash=.25
 tell((flight.count>1?flight.count+' 连抢 · ':'')+'完美拉升 +'+reward,.68)
 }else if(!flight.count){
 run.combo=0;run.empty++;run.recover=.82
 tell('扑空，连击中断',.46)
 }else if(exhausted){run.recover=.82;tell('展翅恢复',.42)}
 flight.exit=.28;run.hold=false
 }
}
function resolveAttack(delta){
 const attack=run.attack
 if(!attack)return
 attack.time-=delta
 if(attack.time>0)return
 if(abs(run.left-attack.left)<attackReach(attack)){
 run.food=max(0,run.food-1);run.combo=0;run.hurt=.75;run.damage++;run.heat=max(0,run.heat-2)
 haptic('hurt')
 tell(attack.net?'被捕鸟网拦住！':attack.patrol?'被水枪喷中！':attack.coffee?'被咖啡泼中！':'被拖鞋砸中！');sound([190,110,70],.09,'triangle')
 }else{run.dodges++;haptic('dodge');if(!ricochet(attack))gain(25,'闪避');sound([520,800])}
 run.attack=null
}
function advanceLesson(delta){
 const lesson=run.lesson
 lesson.elapsed+=delta
 if(lesson.step===1&&abs(run.left)>=.65){
 lesson.step=2
 drag=null
 addItem(6.6,run.left,'fries')
 }else if(lesson.step===2&&run.stolen&&!run.swoop){
 lesson.step=3
 addItem(12,run.left,'melon',0,'front').pace=0
 }else if(lesson.step===3&&run.hits){
 lesson.step=4
 lesson.elapsed=0
 }else if(lesson.step===4&&lesson.elapsed>=1.65)finishLesson()
}
function update(delta){
 const speed=flightSpeed()
 if(run.hitNotice&&(run.hitNotice.time-=delta)<=0)run.hitNotice=null
 if(!run.lesson){
 run.time+=delta
 if(abs(run.time-round(run.time))<1e-9)run.time=round(run.time)
 }
 if(run.time>=roundSeconds){
 run.time=roundSeconds;finishRecords();mode='end';drag=null;keys.clear()
 run.newBest=run.score>best;best=max(run.score,best)
 if(run.newBest)haptic('record')
 try{localStorage.gullRecord=best}catch{}
 sound([523,659,784,1047],.14);return
 }
 if(run.time>=doubleStart&&run.stage<2){run.stage=2;tell('落日双倍！',1.4);sound([523,784,1047])}
 else if(run.time>=roundSeconds/3&&run.stage<1){run.stage=1;addItem(28,1.05,'gold')}
 const move=Number(keys.has('ArrowRight')||keys.has('KeyD'))-Number(keys.has('ArrowLeft')||keys.has('KeyA'))
 let axis=drag?clamp((drag.goal-run.left)*2,-1,1):move
 if(run.lesson)axis=run.lesson.step===1?run.lesson.turn||axis:0
 run.left=clamp(run.left+axis*delta*5.65,-5.65,3.75)
 run.tilt+=(axis-run.tilt)*(1-Math.exp(-delta*6))
 run.hurt=max(0,run.hurt-delta);run.flash=max(0,run.flash-delta)
 if(run.pickups.length)run.pickups=run.pickups.filter(pickup=>(pickup.age+=delta)<.39)
 run.recover=max(0,run.recover-delta)
 run.cooldown=run.cooldown<=delta+1e-9?0:run.cooldown-delta
 run.toast=max(0,run.toast-delta);run.boost=max(0,run.boost-delta)
 run.heat=max(0,run.heat-delta*(run.left< -3.65?1.35:.095))
 if(!run.lesson)advanceCoast(delta)
 run.patrol-=delta
 if(run.heat>=3&&!run.attack&&run.patrol<=0&&run.time>12){
 run.attack={left:run.left,time:1.48,from:3.5,patrol:true,net:run.heat>=4.3}
 run.patrol=run.heat>=4?7:11
 }
 run.bursts=run.bursts.filter(burst=>(burst.life-=delta)>0)
 run.messageTime-=delta;run.comboTime-=delta
 if(run.comboTime<=0)run.combo=0
 run.distance+=delta*speed;run.next-=delta*speed
 if(run.next<=56)spawnWave()
 for(const item of run.items){
 item.distance-=delta*speed
 if(item.look>=0)walk(item,delta)
 }
 bumpGuests()
 if(run.miss){
 run.miss.time-=delta
 run.miss.distance-=delta*speed
 if(run.miss.time<=0)run.miss=null
 }
 for(const shot of run.shots){
 shot.distance-=delta*speed
 shot.time-=delta
 }
 for(let index=0;index<run.shots.length;){
 const shot=run.shots[index]
 if(shot.time>0){index++;continue}
 run.shots.splice(index,1)
 const target=findTarget(shot.distance,shot.left)
 if(target){
 run.miss=null
 splash(target,shot.kind)
 }else{
 run.hitNotice=null
 run.miss={left:shot.left,distance:shot.distance,time:.7}
 }
 }
 for(const item of run.items)if(item.toss)item.toss=max(0,item.toss-delta)
 resolveDive(delta);resolveAttack(delta)
 raceForFries(delta)
 run.items=run.items.filter(item=>item.distance>-2.5).sort((first,second)=>first.distance-second.distance)
 run.sparks=run.sparks.filter(part=>(part.life-=delta)>0)
 if(run.lesson)advanceLesson(delta)
}
function depth(distance){return chase?10/(11+distance):8/(8+distance)}
function place(distance,lateral){
 const size=depth(distance)
 const x=800+(lateral-run.left+run.tilt*.46)*size*135-(1-size)**2*225+100*(1-size)*sin(.022*run.distance+distance*.012)
 return {x,y:326+594*size,size}
}
function seashore(){
 const stretch=run.distance
 const boundary=(distance)=>place(distance,-3.92+.22*sin((distance+stretch)*.38))
 for(const [offset,color] of [[-1.35,'#b7ffed'],[-.92,'#fffef1'],[-.27,'#ffc56a'],[.7,grad(350,888,'#ffedb4','#ffde8e','#ffcb70')]]){
 ctx.beginPath();ctx.moveTo(1700,330)
 for(let index=0;index<=90;index++){
 const size=.047+index*.0125
 const distance=chase?10/size-11:8/size-8
 const pos=boundary(distance)
 ctx.lineTo(pos.x+offset*size*96,pos.y)
 }
 ctx.lineTo(1800,1080);ctx.closePath();ctx.fillStyle=color;ctx.fill()
 }
 for(let index=0;index<180;index++){
 const distance=(index*.693+120-stretch%60)%60
 const {x,y,size}=place(distance,-5+((index*7.781)%16))
 oval(x,y,12*size,3.5*size,index%2?'#fff1af':'#edab55')
 if(index%3)continue
 const edge=boundary(distance)
 oval(edge.x-size*(170+index%6*86),y,101*size,3*size,'#efffff')
 }
 for(let index=0;index<22;index++){
 const distance=(index*3.37+80-stretch%40)%40
 const point=boundary(distance)
 spark(point.x-(167+index%6*133)*point.size,point.y,point.size*(9+8*sin(stretch+index)))
 }
}
function foodSpot(item){
 const point=place(item.distance,item.left)
 const size=point.size
 if(item.look>=0){
 const scale=size*1.88*guests[item.look].scale
 return {x:point.x+item.direction*65*scale,y:point.y-(95+5*abs(sin(item.phase)))*scale,size}
 }
 return {...point,y:point.y-(154+sin(run.time*5+item.phase)*17)*size-95*sin((item.toss||0)*PI/.42)}
}
function backdrop(){
 const objects=[]
 scenicObjects(objects)
 for(let index=0;index<3;index++){
 const direction=index%2?-1:1
 const distance=(index*32+96-(run.distance+direction*run.time*.5)%96)%96-2
 if(distance>46||run.items.some(item=>abs(item.distance-distance)<5)||run.zone===3&&index%2)continue
 const spot=place(distance,(index%2?4.95:-3.68)+sin(run.time+index)*.44)
 const bystander={phase:run.time*6+index,look:[3,4,0][index],direction,facing:['back','side','front'][index]}
 objects.push({distance,draw:()=>{
 oval(spot.x,spot.y,80*spot.size,14*spot.size,'#9c4a3444')
 walker(bystander,spot.x,spot.y,spot.size*1.65,false)
 }})
 }
 const grab=run.recover>0?null:run.swoop?run.swoop.target:grabTarget()
 const target=!run.attack&&run.aim?.target
 for(const item of run.items){
 if(item.distance>48||item.look<0&&!item.kind)continue
 const {x,y,size}=place(item.distance,item.left)
 objects.push({distance:item.distance,draw:()=>{
 if(x< -240||x>1840)return
 ctx.globalAlpha=clamp((48-item.distance)/9,0,1)
 oval(x,y,101*size,16*size,'#a45d3f54')
 if(item.dog){beachDog(x,y,size,item);return}
 if(item.look>=0){
 const style=guests[item.look]
 const scale=1.88*size*style.scale
 walker(item,x,y,scale,!!item.kind||item.look===9)
 actorProp(item,x,y,scale)
 if(item.freeze>0)icePrism(x,y,scale)
 else if(item.angry||style.counter&&item.distance<23){
 label('!',x-59*scale,y-172*scale,55*scale,red,white,7*scale)
 }
 }else{
 const point=foodSpot(item)
 oval(x,y-5*size,106*size,19*size,null,white,6*size)
 snack(item.kind,x,point.y,1.42*size,.11*sin(run.time*5))
 spark(x-102*size,point.y-81*size,26*size)
 spark(x+92*size,point.y+28*size,22*size,'#fff9a9')
 }
 }})
 }
 if(run.rival){
 const rival=run.rival
 const point=place(rival.distance,rival.left)
 objects.push({distance:rival.distance,draw:()=>{
 group(point.x,point.y-135*point.size*rival.height,point.size*.78,0,()=>{
 for(const side of [-1,1])group(side*28,0,side*.7,side*sin(run.time*11)*.34,wing,.52)
 oval(0,0,51,40,white,ink,5)
 oval(0,0,38,13,'#16b8a1',ink,4)
 oval(0,-24,34,32,white,ink,5)
 if(rival.carrying)fries(0,33,.52,.2)
 })
 }})
 }
 for(const mark of landingMarks()){
 const point=place(mark.distance,mark.left)
 oval(point.x,point.y,135*point.size*impactWidth,60*point.size*impactDepth,mark.color+'42',ink,10)
 oval(point.x,point.y,135*point.size*impactWidth,60*point.size*impactDepth,null,mark.color,6)
 }
 objects.sort((first,second)=>second.distance-first.distance).forEach(obj=>{ctx.save();obj.draw();ctx.restore()})
 if(grab?.kind&&!run.swoop?.exit){
 const spot=foodSpot(grab)
 const radius=clamp(spot.size*113,46,117)
 group(spot.x,spot.y,radius/100,0,()=>{
 const bracket='M-100 -52V-94H-56M100 -52V-94H56M-100 52V94H-56M100 52V94H56'
 path(bracket,null,ink,16);path(bracket,null,gold,9)
 })
 if(!run.lesson&&!run.swoop&&!run.attack){
 const sign=spot.x>812?-1:1
 const caption=snacks[grab.kind]
 group(spot.x+sign*(radius+131),min(551,spot.y),1,-.045,()=>{
 box(-103,-41,206,82,ink,21,white,4)
 label(caption.name+' +'+mealValue(grab),0,-17,26,gold)
 label(touch?'按住抢食':'按住 Shift',0,16,28,white)
 })
 }
 }
 if(target&&(!grab||target===grab)){
 const spot=place(target.distance,target.left)
 const high=spot.y-(target.dog?196:362)*spot.size*guests[target.look].scale
 label(run.aim.blocked?'雨伞防护':target.dog?(touch?'对小狗投翔':'空格 对小狗投翔'):touch?'投翔':'空格投翔',spot.x,high-31,30,white,ink,9)
 path('M'+(spot.x-12)+' '+(high-10)+'l12 12l12 -12',null,ink,7)
 }
 drawThrow((distance,left,height)=>{
 const point=place(distance,left)
 return {x:point.x,y:point.y-height*136*point.size}
 })
}
function drawThrow(project){
 const {miss}=run
 if(miss){
 const point=project(max(3,miss.distance),miss.left,.16)
 const limit=portrait&&world3D?900:1600
 const offset=point.x<limit/2?-125:125
 group(clamp(point.x+offset,85,limit-85),min(point.y,viewHeight*.68)-65*(.7-miss.time),1,-.12,()=>{
 ctx.globalAlpha=min(1,miss.time*5)
 label('MISS!',0,0,portrait?37:32,white,ink,8)
 })
 }
 for(const shot of run.shots){
 const progress=1-shot.time/shot.duration
 const arc=sin(progress*PI)
 const height=2.65*(1-progress)+arc*(chase?2.5:1.75)
 const point=project(shot.distance*progress,shot.origin+(shot.left-shot.origin)*progress,height)
 const size=(portrait?1.22:1)*(.94-.45*progress+.12*arc)
 birdDropping(point.x,point.y,size,.32*sin(progress*tau),powers[shot.kind].color)
 }
}
function beach(noHUD=false){
 const drop=run.dive
 group(800,450,1.09,run.tilt*.052,()=>{
 ctx.translate(-800,-450-drop*55)
 box(-50,714,1800,400,grad(714,1120,'#078dd2','#08accb'))
 livingSky()
 seashore()
 backdrop()
 drawSplashes()
 })
 if(run.time>sunsetStart){
 ctx.save();ctx.globalAlpha=min(1,(run.time-sunsetStart)/8)
 box(0,0,1600,900,grad(0,900,'#ff60669c','#ff953661','#ff805538'));ctx.restore()
 }
 if(chase)chaseBird(drop)
 else{
 for(const side of [-1,1]){
 group(800+side*855,920+drop*66+side*run.tilt*50,-.82*side,-side*(.18+.04*sin(run.time*3.5)),wing,.73)
 }

 path('M732 912Q778 787 800 781Q831 803 868 912Z','#ffac12',ink,8)
 path('M755 898Q785 802 800 789L800 906','#ffdd47')
 oval(783,865,6,13,'#c16c22',null,0,.21)
 oval(817,865,6,13,'#c16c22',null,0,-.21)
 }
 pickupFeedback(false)
 if(!gentleMotion.matches&&drop>.04)for(let index=0;index<16;index++){
 const angle=index*2.4
 const length=1-(index*.09+run.time*2.6)%1*.35
 group(800,440,1,angle,()=>path('M'+(830*length)+' 0l'+(-200*drop)+' 3L850 8','#fffff6bc'),.6)
 }
 for(const part of run.sparks){
 const distance=(.55-part.life)*part.speed+45
 spark(800+distance*cos(part.angle),540+distance*sin(part.angle),part.life*37,part.angle>3?gold:white)
 }
 if(!noHUD)hud()
}
