let touch=navigator.maxTouchPoints>0||matchMedia('(any-pointer: coarse)').matches||matchMedia('(pointer: coarse)').matches
const canBuzz=typeof navigator.vibrate==='function'
let vibrationOn=true,nextBuzz=0
try{vibrationOn=localStorage.gullHaptics!=='off'}catch{}
const pulses={tap:9,dive:12,fire:14,grab:24,hit:[22,34,18],perfect:[16,30,34],dodge:16,hurt:[55,38,40],record:[22,42,28,42,50]}
function haptic(event){
 if(!touch||!canBuzz||!vibrationOn||document.hidden)return
 const now=performance.now()
 if(now<nextBuzz&&!['hurt','record','perfect'].includes(event))return
 const pattern=pulses[event]
 try{
 navigator.vibrate(pattern)
 nextBuzz=now+(Array.isArray(pattern)?pattern.reduce((sum,duration)=>sum+duration,0):60)
 }catch{}
}
function cancelBuzz(){
 if(touch&&canBuzz&&nextBuzz>performance.now()){
 try{navigator.vibrate(0)}catch{}
 }
 nextBuzz=0
}
function toggleBuzz(){
 vibrationOn=!vibrationOn
 try{localStorage.gullHaptics=vibrationOn?'on':'off'}catch{}
 cancelBuzz()
 if(vibrationOn)haptic('grab')
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)cancelBuzz()})
function touchRipple(action,left,top,radius){
 if(!run.pulse||run.pulse.action!==action)return
 const progress=(performance.now()-run.pulse.start)/260
 if(progress>=1)return
 ctx.save()
 ctx.globalAlpha=1-progress
 const size=radius*(1+progress*.26)
 oval(left,top,size,size,null,gold,9)
 ctx.restore()
}
function actionLabel(action,caption,left,top,radius){
 const size=radius*.51
 if(action===fire){
 label('投',left-size*.62,top-radius*.14,size,white,ink,8)
 birdDropping(left+size*.56,top-radius*.14,size/88,.23)
 if(run.cooldown>0){
 ctx.beginPath()
 ctx.arc(left,top,radius-6,-PI/2,tau*(1-run.cooldown/throwInterval)-PI/2)
 ctx.lineWidth=9;ctx.strokeStyle=gold;ctx.stroke()
 }
 }else label(caption,left,top-radius*.14,size,white,ink,8)
 touchRipple(action,left,top,radius)
}
function warning(){
 const attack=run.attack
 const danger=abs(attack.left-run.left)<attackReach(attack)
 const warningColor=danger?red:'#079975'
 const progress=1-attack.time/1.48
 const offset=(attack.left-run.left)*130
 group(800,260,1,0,()=>{
 box(-163,-33,326,66,warningColor,26,ink,5)
 label(danger?attack.net?'捕鸟网！快横移':attack.patrol?'水枪！左右移动':attack.coffee?'躲咖啡！左右移动':'躲拖鞋！左右移动':'已避开，保持距离',0,-6,30,white,ink,4)
 box(-123,16,246,7,ink,4)
 box(-123,16,246*attack.time/1.48,7,gold,4)
 })
 if(attack.net){
 group(800+offset,305+progress*382,.28+progress*.9,progress*.45,()=>{
 oval(0,0,153,103,'#fc4b3838',red,8)
 for(let index=-3;index<=3;index++){
 const extent=Math.sqrt(1-index*index/16)
 box(index*38,-103*extent,4,206*extent,white);box(-152*extent,index*25,304*extent,4,white)
 }
 });return
 }
 if(attack.patrol){waterJet(progress,offset);return}
 const px=800+offset+(attack.from-attack.left)*110*(1-progress)
 const py=310+progress**2*360
 if(attack.coffee){
 group(px,py+110,.48+progress,-.42,()=>{
 for(let index=0;index<9;index++){
 const spread=sin(index*3.7)*index*10
 oval(spread,20-index*19,17-index,27-index,'#91451f',ink,4,spread*.006)
 oval(spread-5,14-index*19,4,7,'#ffd398')
 }
 })
 return
 }
 group(px,py,.52+progress,progress*14,()=>{
 box(-20,-46,40,90,'#ff5931',20,ink,5)
 path('M-17 0L0 -25L17 0',null,white,8)
 oval(0,23,10,14,'#df3a28')
 })
}
function hitBanner(left,top){
 const {text,time}=run.hitNotice
 const size=min(78,(portrait?720:870)/text.length)
 group(left,top,1+.13*sin(PI*clamp((.78-time)/.2,0,1)),-.035,()=>{
 ctx.globalAlpha=min(1,time*6)
 label(text,0,5,size,'#ff8241',ink,18)
 label(text,0,-2,size,'#ffe452',ink,10)
 })
}
function hud(){
 group(55,53,1,-.034,()=>{
 box(8,-12,265,94,ink,27,white,5)
 box(15,-4,252,37,'#1d4c74',18)
 fries(28,36,.74,-.18)
 label(String(run.score).padStart(5,'0'),166,29,58,white)
 if(run.combo>=2){
 label('连击 ×'+run.combo,124,157,32,gold,ink,10)
 }
 })
 group(798,70,1,0,()=>{
 box(-97,-39,194,85,ink,42,white,5)
 box(-81,29,162,9,'#406184',5);box(-81,29,162*(90-run.time)/90,9,run.time>=75?red:gold,4)
 oval(-52,-4,25,25,gold);oval(-52,-4,17,17,white)
 path('M-52 -15V-4L-42 2',null,ink,5);box(-61,-36,18,7,gold,2)
 label(String(Math.ceil(90-run.time)).padStart(2,'0'),20,-12,56,run.time<75?white:gold)
 if(run.time>=75||run.boost>0)label('×2',146,0,39,gold,ink,9)
 })
 group(1250,66,1,0,()=>{
 box(-29,-26,200,66,'#112e50de',32,white,4)
 for(let index=0;index<5;index++){
 if(index>=run.food)box(-5+index*35,-14,15,42,'#476483',6,'#9bb6cb',2)
 else chip(4+index*35,5,.37,1.71)
 }
 })
 const hoverCam=region(1082,23,115,97,switchCamera)
 box(1087,34,104,68,hoverCam?'#246496':ink,26,white,4)
 label(chase?'跟拍':'第一人称',1139,65,chase?26:21,white)
 circleButton(1522,74,pause,'pause')
 routeUI()
 indicators()
 if(run.attack)warning()
 if(run.hitNotice)hitBanner(800,run.attack?170:181)
 else if(run.messageTime>0)group(800,run.attack?176:205,1+run.flash*.38,-.055,()=>label(run.notice,0,0,52,gold,ink,13))
 if(touch){
 for(const [x,caption,action] of [[1250,'投翔',fire],[1450,'抢食',dive]]){
 const hover=region(x-88,672,176,176,action)
 oval(x,760,83,83,ink,white,6)
 const cooling=action===fire?!canThrow():run.recover>0
 oval(x,751,74,71,cooling?'#58758b':hover?'#ffce27':x===1450?red:blue,ink,5)
 actionLabel(action,caption,x,760,86)
 }
 if(run.time<5)label('左右滑动',281,749,33,white,ink,8)
 }else if(run.time<6){
 label('A / D  左右飞行',190,695,29,white,ink,8)
 }
}
function panel(){
 hotspots=[]
 box(0,0,1600,900,'#06284692')
 box(436,164,728,609,ink,60,ink,12)
 box(436,145,728,608,'#fff7da',60,ink,12)
 box(452,162,696,574,null,48,'#f4c978',6)
 const title=mode==='help'?'飞行指南':'暂停一下'
 group(800,166,1,-.045,()=>{
 label(title,0,8,86,ink,white,30)
 label(title,0,0,86,gold,ink,17)
 })
 if(mode==='help'){
 const rows=touch?[['滑动','左右飞行'],['抢食','长按连抢，绿条时松手'],['投翔','绿圈可打，红圈有伞']]:[['A / D','左右飞行'],['空格','长按连抢，绿条时松手'],['E','绿圈投翔，红圈有伞']]
 rows.forEach(([key,action],index)=>{
 box(502,262+index*76,144,60,ink,15)
 label(key,574,289+index*76,31,white)
 label(action,684,289+index*76,32,ink,null,0,'left')
 })
 label(touch?'点右上角视角按钮切换镜头':'按 C 切换镜头，红色叹号会反击',800,535,30,blue)
 }else{
 const settings=touch&&canBuzz
 label('还剩 '+Math.ceil(90-run.time)+' 秒',800,settings?278:322,54,ink)
 label((run.missionDone?'已完成':'本局挑战'),800,settings?350:413,32,blue)
 label(missions[run.challenge].text,800,settings?410:492,35,ink)
 if(settings){
 region(626,450,348,110,toggleBuzz)
 box(647,464,306,76,ink,38)
 label('震动',742,498,35,white)
 box(818,477,110,50,vibrationOn?'#28b581':'#526580',25)
 oval(vibrationOn?902:844,502,20,20,white)
 label(vibrationOn?'开':'关',vibrationOn?850:893,499,26,white)
 }
 }
 primary(800,639,mode==='pause'?'继续飞行':'开始抢薯条',mode==='pause'?pause:start,.92)
 circleButton(1126,182,mode==='pause'?pause:goHome,'close')
 circleButton(480,180,audioSwitch,'sound')
 if(mode!=='help'){
 region(671,777,258,78,goHome)
 label('返回码头',800,813,38,white,ink,9)
 }
}
function pointer(event){
 const area=screenCanvas.getBoundingClientRect()
 pointerX=(event.clientX-area.left)*viewWidth/area.width
 pointerY=(event.clientY-area.top)*viewHeight/area.height
}
for(const name of ['selectstart','dragstart','contextmenu','dblclick'])document.addEventListener(name,event=>event.preventDefault())
screenCanvas.addEventListener('pointerdown',event=>{
 if(event.cancelable)event.preventDefault()
 if(event.button!==0)return
 pointer(event)
 if(event.pointerType==='touch')touch=true
 const over=underPointer()
 if(over){
 if(event.pointerType==='touch'&&over.action!==toggleBuzz&&over.action!==dive&&over.action!==fire)haptic('tap')
 if(over.action===dive){divePointer=event.pointerId;screenCanvas.setPointerCapture(event.pointerId)}
 over.action();return
 }
 if(mode==='run'){
 drag={id:event.pointerId,origin:pointerX,initial:run.left,goal:run.left}
 screenCanvas.setPointerCapture(event.pointerId)
 }
})
screenCanvas.addEventListener('pointermove',event=>{
 pointer(event)
 if(drag&&drag.id===event.pointerId)drag.goal=clamp(drag.initial+(pointerX-drag.origin)/(portrait?42:66),-5.65,3.75)
})
for(const name of ['pointerup','pointercancel','lostpointercapture'])screenCanvas.addEventListener(name,event=>{
 if(divePointer===event.pointerId)endDive()
 if(drag&&drag.id===event.pointerId)drag=null
 if(event.pointerType==='touch')pointerX=-1
})
screenCanvas.addEventListener('pointerleave',()=>pointerX=-1)
window.addEventListener('keydown',event=>{
 const code=event.code
 if((event.ctrlKey||event.metaKey)&&code==='KeyA'){event.preventDefault();return}
 if(['Space','ArrowLeft','ArrowRight','Enter'].includes(code))event.preventDefault()
 if(event.repeat)return
 keys.add(code)
 if(code==='KeyC'&&mode==='run'){switchCamera();return}
 if(code==='KeyM'){audioSwitch();return}
 if(code==='Escape'||code==='KeyP'){
 if(mode==='book')closeBook()
 else if(mode==='end'||mode==='help')goHome()
 else pause()
 return
 }
 if(mode==='run'){
 if(code==='Space')dive()
 if(['KeyE','ShiftRight','ShiftLeft'].includes(code))fire()
 }else if(code==='Enter'||(code==='Space'&&mode!=='end')){
 if(mode==='book'){albumPage=(albumPage+1)%3;return}
 if(mode==='pause')pause()
 else start()
 }
})
window.addEventListener('keyup',event=>{keys.delete(event.code);if(event.code==='Space'&&mode==='run')endDive()})
window.addEventListener('blur',()=>{cancelBuzz();keys.clear();if(mode==='run')pause()})
