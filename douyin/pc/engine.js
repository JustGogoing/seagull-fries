import * as THREE from 'three'
import * as effects from './effects.js'
import {RoundedBoxGeometry} from './RoundedBoxGeometry.js'
const screenCanvas=document.getElementById('game')
const renderer=new THREE.WebGLRenderer({canvas:screenCanvas,antialias:true,alpha:false})
const hudSheet=document.createElement('canvas')
const ctx=hudSheet.getContext('2d')
const overlay=new THREE.Scene()
const lens2D=new THREE.OrthographicCamera(-1,1,1,-1,.1,10)
lens2D.position.z=1
const coating=new THREE.MeshBasicMaterial({transparent:true,depthWrite:false,depthTest:false,toneMapped:false})
const panelMesh=new THREE.Mesh(new THREE.PlaneGeometry(2,2),coating)
overlay.add(panelMesh)
const portrait=false,touch=false,gentleMotion={matches:false}
let viewWidth=1600,viewHeight=900,safe,unit=1,paintScale=1
let mode='run',best=0,hotspots=[],pointerX=-1,pointerY=-1
let family='sans-serif',isFeed=true
const storage={}
function resize(snapshot,sceneName){
 const width=Math.max(1,window.innerWidth),height=Math.max(1,window.innerHeight)
 const ratio=Math.min(window.devicePixelRatio||1,2)
 unit=viewWidth/width
 viewHeight=Math.round(height*unit)
 const inset=Math.min(height*.13,Math.max(48,snapshot?.safeArea?.top||0,sceneName==='feed'?96:56))
 safe={top:inset*unit,bottom:(height-Math.min(height*.11,sceneName==='feed'?74:32))*unit}
 const pixelWidth=Math.round(width*ratio),pixelHeight=Math.round(height*ratio)
 const hudRatio=Math.min(ratio,Math.sqrt(2400000/(width*height)))
 const hudWidth=Math.round(width*hudRatio),hudHeight=Math.round(height*hudRatio)
 if(screenCanvas.width!==pixelWidth||screenCanvas.height!==pixelHeight)renderer.setSize(pixelWidth,pixelHeight,false)
 paintScale=hudWidth/viewWidth
 if(hudSheet.width!==hudWidth||hudSheet.height!==hudHeight||!coating.map){
 coating.map?.dispose()
 hudSheet.width=hudWidth;hudSheet.height=hudHeight
 const layer=new THREE.CanvasTexture(hudSheet)
 layer.minFilter=THREE.LinearFilter;layer.generateMipmaps=false;layer.colorSpace=THREE.SRGBColorSpace
 coating.map=layer;coating.needsUpdate=true
 }
}
function allowedWidth(){return viewWidth-64}
function beginFrame(){
 if(isFeed)hotspots=[]
 ctx.setTransform(1,0,0,1,0,0)
 ctx.clearRect(0,0,hudSheet.width,hudSheet.height)
 ctx.setTransform(paintScale,0,0,hudSheet.height/viewHeight,0,0)
 ctx.globalAlpha=1
 ctx.lineJoin=ctx.lineCap='round'
}
function endFrame(){
 if(lastFault)label(lastFault,viewWidth/2,safe.top+210,32,white,ink,6)
 coating.map.needsUpdate=true
 renderer.autoClear=false
 try{
 renderer.clearDepth()
 renderer.render(overlay,lens2D)
 }finally{renderer.autoClear=true}
}
let lastFault=''
const reportedFaults=new Set()
export function frameFault(stage,error){
 lastFault='08-'+stage
 if(reportedFaults.has(stage))return
 reportedFaults.add(stage)
 console.error(lastFault,mode,run?.time,error)
}
function dispose(){
 disposed=true
 coating.map?.dispose();coating.dispose();panelMesh.geometry.dispose()
 world3D?.dispose()
 renderer.dispose()
}
async function font(){
 const file='fonts/Heavy.ttf'
 const native=dy.loadFont?.(file)
 if(native){family=JSON.stringify(native);return}
 if(typeof FontFace==='function'&&document.fonts){
 const typeface=await new FontFace('GullBold','url('+file+')').load()
 document.fonts.add(typeface);family='GullBold'
 }
}

const ink='#112e50',white='#fffef4',gold='#ffcb30',blue='#126bb4',red='#ff5034'
const {sin,cos,PI,min,max,abs,floor,round,random,hypot}=Math
const tau=2*PI
const clamp=(value,low,high)=>min(high,max(low,value))
let seed=371
function rand(){seed=seed*16807%2147483647;return seed/2147483647}
function group(left,top,size,angle,draw,vertical=size){
 ctx.save()
 try{ctx.translate(left,top);ctx.rotate(angle);ctx.scale(size,vertical);draw()}
 finally{ctx.restore()}
}

function paint(color,stroke,width){
 if(color){ctx.fillStyle=color;ctx.fill()}
 if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.stroke()}
}
function path(data,color,stroke,width=4){
 const tokens=data.match(/[a-zA-Z]|[-+]?(?:\d*\.)?\d+(?:e[-+]?\d+)?/g)
 let xpos=0,ypos=0,cmd='',offset=0
 ctx.beginPath()
 while(offset<tokens.length){
 if(/^[a-z]$/i.test(tokens[offset]))cmd=tokens[offset++]
 const rel=cmd===cmd.toLowerCase()
 const dx=rel?xpos:0,dyBase=rel?ypos:0
 const nextX=()=>Number(tokens[offset++])+dx,nextY=()=>Number(tokens[offset++])+dyBase
 switch(cmd.toUpperCase()){
 case 'M':ctx.moveTo(xpos=nextX(),ypos=nextY());cmd=rel?'l':'L';break
 case 'L':ctx.lineTo(xpos=nextX(),ypos=nextY());break
 case 'H':ctx.lineTo(xpos=nextX(),ypos);break
 case 'V':ctx.lineTo(xpos,ypos=nextY());break
 case 'Q':ctx.quadraticCurveTo(nextX(),nextY(),xpos=nextX(),ypos=nextY());break
 case 'C':ctx.bezierCurveTo(nextX(),nextY(),nextX(),nextY(),xpos=nextX(),ypos=nextY());break
 case 'Z':ctx.closePath();cmd='';break
 default:throw new Error('Unsupported path '+cmd+' '+data)
 }
 }
 paint(color,stroke,width)
}
function box(left,top,width,height,color,radius=0,stroke,line=4){
 const corner=Math.min(Math.abs(width)/2,Math.abs(height)/2,radius)
 const right=left+width,bottom=top+height
 ctx.beginPath()
 if(corner){
 ctx.moveTo(left+corner,top);ctx.lineTo(right-corner,top);ctx.quadraticCurveTo(right,top,right,top+corner)
 ctx.lineTo(right,bottom-corner);ctx.quadraticCurveTo(right,bottom,right-corner,bottom)
 ctx.lineTo(left+corner,bottom);ctx.quadraticCurveTo(left,bottom,left,bottom-corner)
 ctx.lineTo(left,top+corner);ctx.quadraticCurveTo(left,top,left+corner,top);ctx.closePath()
 }else ctx.rect(left,top,width,height)
 paint(color,stroke,line)
}
function oval(left,top,radius,height,color,stroke,line=4,angle=0){
 ctx.save()
 try{
 ctx.translate(left,top);ctx.rotate(angle);ctx.scale(Math.max(.001,radius),Math.max(.001,height))
 ctx.beginPath();ctx.arc(0,0,1,0,tau)
 }finally{ctx.restore()}
 paint(color,stroke,line)
}

function grad(top,bottom,...colors){
 const fill=ctx.createLinearGradient(0,top,0,bottom)
 colors.forEach((color,index)=>fill.addColorStop(index/(colors.length-1),color));return fill
}
function label(str,left,top,size,color=white,stroke,width=6,align='center',face='Heavy'){
 ctx.font='900 '+size+'px '+family+', sans-serif'
 ctx.textAlign=align;ctx.textBaseline='middle'
 if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.strokeText(str,left,top)}
 ctx.fillStyle=color;ctx.fillText(str,left,top)
}
export function slogan(left,top){
 label('人生的意义，就是',left,top-66,50,white,ink,11)
 label('去码头整点薯条',left,top+4,74,gold,ink,16)
}
function spark(left,top,size,color=white){
 group(left,top,size/20,0,()=>path('M0 -24Q2 -2 18 0Q2 2 0 24Q-2 2 -18 0Q-2 -2 0 -24',color))
}
function birdDropping(left,top,scale,angle,edge=white){
 group(left,top,scale,angle,()=>{
 const splat='M-26 -11C-39 -14 -43 -29 -33 -31C-22 -34 -22 -18 -13 -23C-4 -28 -19 -48 -7 -51C6 -55 2 -26 12 -24C21 -22 26 -37 34 -30C43 -22 24 -13 31 -6C37 0 51 -7 51 5C51 17 35 10 31 18C26 28 42 35 33 42C23 50 17 32 7 34C-4 36 0 49 -13 46C-25 43 -13 29 -27 28C-42 27 -52 22 -48 12C-45 3 -30 10 -26 -11Z'
 path(splat,null,edge,10)
 path(splat,grad(-10,41,'#ffffff','#f6fbff','#b3d0e3'),ink,5)
 path('M-23 10C-24 -1 -14 0 -11 -11C-8 -23 8 -19 10 -11C12 -5 24 -6 23 9C22 24 11 19 2 24C-9 29 -24 22 -23 10Z',grad(-17,24,'#414957','#131722','#070911'))
 oval(-4,-9,6,3.5,'#8994a1',null,0,-.52)
 oval(-13,2,3,3,white)
 oval(17,-43,5,7,white,ink,3,.44)
 oval(-43,-6,5,4,white,ink,3)
 })
}
function chip(left,top,scale,angle){
 group(left,top,scale,angle,()=>{
 path('M-63 -9L-58 -14L60 -12L65 -7L64 11L-61 12Z',gold,'#843817',4)
 path('M-60 2L54 4L60 -9L63 10L-60 10Z','#f38619')
 path('M-59 -8L-54 -11L56 -10L49 -5L-54 -3Z','#fff29a')
 box(-35,3,9,3,'#ec7819',1);box(14,-1,13,3,'#feb11b',1)
 })
}
function fries(left,top,scale,angle){
 group(left,top,scale,angle,()=>{
 for(let index=0;index<7;index++)chip(-36+index*12,-26-sin(index*7)*10,.72,1.22+.108*index)
 path('M-54 -24Q2 -2 54 -24L43 56Q0 63 -43 56Z',red,ink,5)
 path('M-50 -19L-38 49L-7 55L-29 53L-38 -15M31 -13L22 56L41 54L51 -20','#c72e32')
 path('M-46 -17Q0 -1 49 -17',null,'#ff9870',5)
 path('M0 -3L6 10L21 12L10 22L13 37L0 30L-13 37L-10 22L-21 12L-6 10Z','#ffe758','#fff6d7',3)
 })
}
function wing(){
 path('M0 0Q35 -150 213 -188Q333 -213 477 -304Q502 -317 491 -284Q471 -230 425 -202Q513 -242 476 -186Q455 -159 403 -135Q466 -155 436 -111Q409 -80 349 -70Q399 -72 364 -37Q328 -8 271 -12Q308 0 275 20Q236 44 171 30Q207 52 153 68Q73 89 0 53Z','#b7d7ed',ink,8)
 path('M7 -8Q41 -143 216 -184Q360 -223 487 -302Q474 -253 420 -210Q349 -151 222 -105Q285 -112 323 -130Q295 -85 180 -62Q226 -51 252 -60Q213 -18 128 -22Q164 -10 166 -6Q95 30 25 36Z',white)
 path('M309 -214Q396 -249 487 -301Q482 -250 412 -194Q504 -236 469 -185Q452 -160 385 -130Q456 -150 429 -112Q408 -90 351 -77L333 -76Q354 -93 345 -100L309 -95Q357 -128 332 -134L295 -122Q345 -172 312 -168L267 -155Q339 -202 309 -214Z','#244465')
 path('M318 -204Q411 -242 485 -298Q437 -240 333 -192M355 -151L454 -207Q416 -167 355 -151','#4f7495')
 path('M77 -43Q100 -76 148 -80M161 -119Q198 -139 234 -144M231 -15Q268 -17 278 -26',null,'#88b6d8',5)
}

const snacks={
 fish:{name:'小鱼',score:35,fill:1},
 tea:{name:'奶茶',score:55,fill:1},
 fries:{name:'薯条',score:20,fill:1},
 cream:{name:'冰淇淋',score:40,fill:1},
 melon:{name:'西瓜',score:50,fill:2},
 burger:{name:'汉堡',score:80,fill:2},
 gold:{name:'黄金大份',score:150,fill:3}
}
function snack(kind,left,top,size,angle=0){
 group(left,top,size,angle,()=>{
 if(kind==='fish'){
 path('M-35 0L-85 -40L-85 40Z','#35cae3',ink,6)
 oval(9,0,58,39,'#29b6e2',ink,6)
 path('M-35 11Q8 57 53 10Q10 24 -35 11',white)
 oval(33,-9,9,10,ink);oval(35,-12,3,4,white)
 }else if(kind==='tea'){
 path('M10 -60L25 -105H52',null,ink,13)
 path('M-42 -50H42L29 59H-29Z','#e58861',ink,6)
 box(-49,-64,98,24,white,10,ink,5)
 box(-33,-25,66,34,'#fff3ae',4)
 for(const spot of [-20,0,20])oval(spot,30,8,8,ink)
 }else if(kind==='fries'||kind==='gold'){
 if(kind==='gold'){
 oval(0,-14,81,81,'#ffbc00bf',white,5)
 path('M-58 -76L-77 -118L-32 -101L-2 -132L29 -101L74 -118L58 -76Z',gold,ink,6)
 }
 fries(0,6,1,0)
 }else if(kind==='cream'){
 path('M-44 -10H44L5 71Q0 76 -5 71Z','#ffb243',ink,6)
 path('M-33 2L7 53M-6 0L19 32M32 2L-7 53M5 0L-19 32',null,'#cc6329',4)
 oval(0,-27,52,40,'#ff819a',ink,6)
 oval(-3,-62,39,37,'#fff0c4',ink,6)
 path('M-45 -34Q-19 -54 12 -31Q28 -20 43 -29',null,'#fff4eb',9)
 oval(0,-96,15,15,red,ink,5);oval(-6,-101,4,4,white)
 }else if(kind==='melon'){
 path('M-83 -45H83C79 88 -79 88 -83 -45Z','#42b967',ink,6)
 path('M-69 -41H69C65 64 -65 64 -69 -41Z','#ff494a','#fff4be',7)
 for(const spot of [-38,0,38])oval(spot,spot?-20:3,5,8,ink)
 }else{
 box(-67,9,134,45,'#ee8626',23,ink,6)
 box(-74,-12,148,41,'#91402f',20,ink,6)
 path('M-66 -12L-7 16L16 -2L66 3V-22Z',gold,ink,5)
 path('M-65 -35Q-96 4 -54 -8Q-35 -24 -17 -8Q1 8 24 -9Q44 -19 58 -8Q95 1 67 -37Z','#74ce3c',ink,5)
 path('M-71 -31C-71 -99 71 -99 71 -31Z','#ffa62c',ink,6)
 for(const spot of [-40,-16,7,32])oval(spot,-53+sin(spot)*9,7,3,'#fffacc',null,0,spot)
 }
 })
}
const guests=[
 {hat:'straw',shirt:'#12a8a9',skin:'#ffbb80',hair:'#643b26',scale:1},
 {hat:'bow',shirt:'#fa6489',skin:'#ffce96',hair:'#573246',scale:.93},
 {hat:'cap',shirt:'#ef4834',skin:'#d88856',hair:'#473036',scale:1.07,counter:true},
 {hat:'swim',shirt:'#228ae6',skin:'#bc744f',hair:'#432c31',scale:.94},
 {hat:'bun',shirt:'#9567e7',skin:'#ffd9ae',hair:'#754738',scale:1.04},
 {hat:'guard',shirt:'#3567b1',skin:'#eaa372',hair:'#323341',scale:1.12,counter:true},
 {hat:'straw',shirt:'#f5a338',skin:'#f7b573',hair:'#8f5338',scale:1.02},
 {hat:'cap',shirt:'#fdba15',skin:'#efb58c',hair:'#413a32',scale:.97},
 {hat:'cap',shirt:'#753388',skin:'#d69770',hair:'#473036',scale:1.08,counter:true},
 {hat:'beret',shirt:'#288a75',skin:'#ffbf85',hair:'#482731',scale:1.06,counter:true}
]

function region(left,top,width,height,action){
 left=uiFrame.left+uiFrame.scale*left
 top=uiFrame.top+uiFrame.scale*top
 width*=uiFrame.scale;height*=uiFrame.scale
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
 if(icon==='pause'){box(-13,-17,10,32,ink,3);box(3,-17,10,32,ink,3)}
 else if(icon==='close'){path('M-12 -13L12 11M12 -13L-12 11',null,ink,8)}
 else label('?',0,-4,46,ink)
 })
}

function underPointer(){
 return hotspots.slice().reverse().find(area=>pointerX>=area.left&&pointerX<=area.left+area.width&&pointerY>=area.top&&pointerY<=area.top+area.height)
}

const roundSeconds=60
const doubleStart=roundSeconds-15
const sunsetStart=doubleStart-8
function secondsLeft(){return Math.ceil(roundSeconds-run.time)}
let run,drag,divePointer
const keys=new Set()
let chase=true
function switchCamera(){
 chase=!chase
 saveProgress()
 
}

function help(){mode='help'}
function pause(){
 if(mode==='run'){effects.stop();cancelDive();mode='pause';drag=null;keys.clear()}
 else if(mode==='pause')mode='run'
}
function goHome(){mode='home';keys.clear();drag=null}
let learned=false
function finishLesson(){
 if(!run?.lesson||mode!=='run')return
 learned=true
 saveProgress()
 start(false)
}
function start(practice=!learned){
 if(!world3D)world3D=harbor()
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
 feedback('dive')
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
 feedback('fire')
 run.cooldown=throwInterval;run.power='fries'
}
function splash(target,kind){
 if(target.guarded){
 effects.play('guard')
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
 feedback('hit',victims.some(item=>item.dog)?'dog':'hit')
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
 
 }
}
function take(item){
 const meal=snacks[item.kind]
 const flight=run.swoop
 flight.count++;flight.lastHit=flight.elapsed
 run.chain=max(run.chain,flight.count)
 run.pickups.push({kind:item.kind,distance:item.distance,left:foodLane(item),height:snackHeight(item),count:flight.count,age:0})
 run.stolen++
 feedback('grab')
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
 feedback('perfect')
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
function finishRound(caught=false){
 if(mode!=='run'||run.lesson||isFeed)return
 run.caught=caught
 run.attack=null
 cancelDive()
 drag=null
 keys.clear()
 mode='end'
 run.newBest=run.score>best
 best=max(run.score,best)
 finishRecords()
 if(caught)feedback('hurt')
 else if(run.newBest)feedback('record')
}
function resolveAttack(delta){
 const attack=run.attack
 if(!attack)return
 attack.time-=delta
 if(attack.time>0)return
 if(abs(run.left-attack.left)<attackReach(attack)){
 if(attack.net){
 run.damage++
 finishRound(true)
 return
 }
 run.food=max(0,run.food-1);run.combo=0;run.hurt=.75;run.damage++;run.heat=max(0,run.heat-2)
 feedback('hurt')
 tell(attack.patrol?'被水枪喷中！':attack.coffee?'被咖啡泼中！':'被拖鞋砸中！');
 }else{run.dodges++;feedback('dodge');if(!ricochet(attack))gain(25,'闪避');}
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
 run.time=isFeed?(run.time+delta)%9:run.time+delta
 if(abs(run.time-round(run.time))<1e-9)run.time=round(run.time)
 }
 if(run.time>=roundSeconds){
 run.time=roundSeconds
 finishRound()
 return
 }
 if(run.time>=doubleStart&&run.stage<2){run.stage=2;tell('落日双倍！',1.4);}
 else if(run.time>=roundSeconds/3&&run.stage<1){run.stage=1;addItem(28,1.05,'gold')}
 const move=Number(keys.has('KeyD')||keys.has('ArrowRight'))-Number(keys.has('KeyA')||keys.has('ArrowLeft'))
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
 if(!run.lesson&&!isFeed)advanceCoast(delta)
 run.patrol-=delta
 if(run.heat>=3&&!run.attack&&run.patrol<=0&&run.time>12){
 run.attack={left:run.left,time:1.48,from:3.5,patrol:true,net:run.heat>=4.3}
 if(run.attack.net)effects.play('alert')
 run.patrol=run.heat>=4?7:11
 }
 run.bursts=run.bursts.filter(burst=>(burst.life-=delta)>0)
 run.messageTime-=delta;run.comboTime-=delta
 if(run.comboTime<=0)run.combo=0
 run.distance+=delta*speed;run.next-=delta*speed
 if(!isFeed&&run.next<=56)spawnWave()
 for(const item of run.items){
 if(item===run.cart?.dog){
 const progress=1-run.cart.time/cartDuration
 item.left=run.cart.lane+(5.6-run.cart.lane)*progress
 item.distance=run.cart.distance+(8-run.cart.distance)*progress
 item.phase+=delta*26
 continue
 }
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
 if(mode!=='run')return
 if(!isFeed)raceForFries(delta)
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

function foodSpot(item){
 const point=place(item.distance,item.left)
 const size=point.size
 if(item.look>=0){
 const scale=size*1.88*guests[item.look].scale
 return {x:point.x+item.direction*65*scale,y:point.y-(95+5*abs(sin(item.phase)))*scale,size}
 }
 return {...point,y:point.y-(154+sin(run.time*5+item.phase)*17)*size-95*sin((item.toss||0)*PI/.42)}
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

const powers={
 tea:{label:'奶茶连发',color:'#f1ac75',radius:6},
 fries:{label:'命中',color:white,radius:0},
 cream:{label:'冰冻',color:'#67edff',radius:11},
 melon:{label:'西瓜飞溅',color:'#69e793',radius:17},
 burger:{label:'炸出薯条',color:'#ff702a',radius:9},
 gold:{label:'黄金双倍',color:gold,radius:21}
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
const cartDuration=.85
function scatterCart(dog){
 if(run.cart||dog.angry)return
 dog.angry=true
 run.cart={dog,time:cartDuration,lane:dog.left,distance:dog.distance}
 run.chaos++
}
function ricochet(attack){
 if(attack.patrol)return false
 const victim=run.items.find(item=>item.look>=0&&!item.angry&&!item.guarded&&item.kind&&item.distance>4&&item.distance<23&&abs(item.left-attack.left)<1.95)
 if(!victim)return false
 startle(victim);run.chaos++
 addItem(max(10,victim.distance+2),victim.left,victim.kind).source='ricochet'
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
   ||addItem(21,side*2.45,'fries')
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
 if(target.look>=0)startle(target)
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
 run.items=run.items.filter(item=>item!==run.cart.dog)
 dropTrail(10,run.cart.lane,3)
 run.cart=null;gain(95,'小狗撞翻薯条摊');effects.play('cart')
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

const ranks=[
 {min:0,name:'码头萌新',color:'#82cfe1',line:'薯条还没凉，明天接着抢。'},
 {min:800,name:'薯条惯犯',color:'#64d5a6',line:'摊主开始把薯条藏进柜子了。'},
 {min:2500,name:'海湾大盗',color:'#59afff',line:'游客纷纷改用带盖餐盒。'},
 {min:5000,name:'沙滩恶霸',color:'#ff834c',line:'整片沙滩都在找另一只拖鞋。'},
 {min:9000,name:'码头霸主',color:'#cb87ff',line:'保安申请加装防空网。'},
 {min:15000,name:'海鸥传说',color:'#ffc535',line:'码头刚刚以你的名字命名。'}
]
const feats=[
 ['开张大吉','抢到第一份食物',state=>state.stolen>0],
 ['一掠三吃','一次俯冲连抢 3 份',state=>state.chain>=3],
 ['贴海飞行','一局完美拉升 5 次',state=>state.perfect>=5],
 ['闪避大师','一局躲过 5 次反击',state=>state.dodges>=5],
 ['一石二鸟','一次投翔命中多人',state=>state.multi>0],
 ['全身而退','零受击拿到 2500 分',state=>state.damage===0&&state.score>=2500]
]
let book={record:0,unlocked:[],games:0},returnTo='home',albumPage=0,endedAt=0

function grade(score){return ranks.filter(entry=>entry.min<=score).length-1}
function announce(text){run.headline=text;run.toast=1.15}
function finishRecords(){
 endedAt=performance.now()
 run.earned=[]
 for(const [name,rule,met] of feats){
 if(met(run)&&!book.unlocked.includes(name)){
 run.earned.push(name);book.unlocked.push(name)
 }
 }
 const previous=book.games?grade(book.record):-1
 run.promoted=grade(run.score)>previous
 book.games++;book.record=max(book.record,run.score)
 saveProgress()
}
function medal(left,top,scale,index,active=true){
 group(left,top,scale,0,()=>{
 const color=active?ranks[index].color:'#9cacbc'
 for(const side of [-1,1])group(0,0,side,0,()=>{
 path('M0 38L36 21L61 86L33 77L16 101Z',active?red:'#8296ab',ink,6)
 path('M24 46L40 72',null,active?gold:white,6)
 },1)
 oval(0,0,68,68,active?'#ffbe23':'#a2b6c7',ink,7)
 oval(0,-5,63,61,active?'#ffeb87':'#cfdae4',ink,4)
 oval(0,-5,52,50,color,ink,5)
 if(active){
 path('M-41 15Q-47 -38 -6 -39Q24 -38 23 -16L45 -4L20 9Q14 34 -17 36Z',white,ink,5)
 path('M16 -15L44 -5L15 3Z',gold,ink,4)
 oval(3,-15,5,6,ink)
 if(index>0)path('M-34 -25L10 -31L11 -15Q-3 -3 -12 -18L-33 -18Z',ink,ink,3)
 if(index>1)path('M-39 10Q-7 33 19 8L17 24Q-11 46 -40 23Z',red,ink,4)
 if(index>2)path('M-36 -35L-48 -65L-23 -55L-9 -79L3 -59L26 -69L12 -39Z',gold,ink,5)
 if(index>3){spark(48,-49,20);spark(-57,14,15)}
 if(index===5)spark(-14,-52,13,white)
 }else{
 oval(0,-15,16,20,null,ink,7)
 box(-24,-13,48,38,ink,9);oval(0,4,5,6,white)
 }
 })
}
function openBook(){
 returnTo=mode;mode='book';albumPage=0
}
function closeBook(){mode=returnTo}
function collection(){
 hotspots=[]
 box(0,0,1600,900,'#032847ab')
 box(254,93,1092,723,ink,52)
 box(254,76,1092,724,'#fff8de',52,ink,12)
 label('海鸥荣誉册',800,98,74,gold,ink,16)
 for(const [index,caption] of ['评分称号','挑战成就','海鸥衣橱'].entries()){
 const left=347+index*308
 const over=region(left,173,290,64,()=>albumPage=index)
 box(left,173,290,64,albumPage===index?ink:over?'#ffcf58':'#f3deb1',29)
 label(caption,left+145,201,34,albumPage===index?white:ink)
 }
 if(albumPage===2)wardrobe()
 else ranks.forEach((rank,index)=>{
 const left=465+(index%3)*334,top=337+floor(index/3)*220
 const earned=albumPage?book.unlocked.includes(feats[index][0]):book.games&&book.record>=rank.min
 medal(left,top,.79,index,!!earned)
 label(albumPage?feats[index][0]:rank.name,left,top+102,34,earned?ink:'#587087')
 label(albumPage?feats[index][1]:rank.min+' 分',left,top+147,26,earned?blue:'#647686')
 })
 label('已完成 '+book.games+' 局    本版最高分 '+book.record,800,763,25,ink)
 circleButton(1314,94,closeBook,'close')
}
function results(){
 hotspots=[]
 const age=(performance.now()-endedAt)/1000
 const index=grade(run.score)
 const rank=ranks[index],next=ranks[index+1]
 for(let count=0;count<50;count++){
 const left=(count*457+sin(age*2+count)*70)%1000
 const top=(count*173+age*114)%1280
 group(left,top,1,age*3+count,()=>box(-6,-12,13,27,[gold,red,white,'#68e6ed'][count%4],2))
 }
 box(26,107,948,1054,ink,60)
 box(26,89,948,1050,'#fff6db',60,ink,12)
 box(46,110,908,1007,null,44,'#f6cd78',5)
 label(run.caught?'被网住了！':run.newBest?'新纪录！':'本局称号',500,96,86,run.caught?'#ff9862':gold,ink,16)
 medal(217,283,1.42+.04*sin(age*3),index)
 group(625,242,1.1,-.045,()=>{
 label(rank.name,0,4,90,ink,ink,17)
 label(rank.name,0,-4,90,rank.color,ink,13)
 })
 label(Math.round(run.score*min(1,age*1.7))+' 分',625,357,79,ink)
 label(run.caught?'中网出局  ·  坚持了 '+floor(run.time)+' 秒':rank.line,500,466,41,'#794325')
 box(81,522,838,161,'#ffebba',32)
 const stats=[['抢食',run.stolen],['完美拉升',run.perfect],['最多连抢',run.chain],['成功闪避',run.dodges]]
 stats.forEach(([name,value],index)=>{
 const left=188+index*208
 label(name,left,564,35,'#48627c')
 label(value,left,632,53,ink)
 })
 label(next?'再拿 '+(next.min-run.score)+' 分晋级「'+next.name+'」':'最高称号已达成',500,735,39,blue)
 if(run.earned.length){
 label('新成就  '+run.earned.slice(0,3).join(' · '),500,run.earned.length>3?789:809,36,'#ab4329')
 if(run.earned.length>3)label(run.earned.slice(3).join(' · '),500,837,36,'#ab4329')
 }else label((run.missionDone?'挑战完成  ':'挑战未完成  ')+missions[run.challenge].text,500,809,36,ink)
 primary(500,930,'再来一局',start,1.23)
 circleButton(884,152,goHome,'close')
 label('最高分  '+book.record,500,1063,36,ink)
 region(77,999,247,117,openBook);label('荣誉册',200,1063,41,blue)
 region(676,999,247,117,goHome);label('回码头',800,1063,41,blue)
 label('人生的意义，就是去码头整点薯条',500,1221,44,white,ink,10)
}
const missions=[
 {text:'抢到 10 份食物',complete:state=>state.stolen>=10},
 {text:'成功躲避 3 次反击',complete:state=>state.dodges>=3},
 {text:'完成 3 次完美拉升',complete:state=>state.perfect>=3},
 {text:'投翔命中 5 次',complete:state=>state.hits>=5},
 {text:'一趟俯冲抢到 3 份',complete:state=>state.chain>=3},
 {text:'投翔后抢回 2 份食物',complete:state=>state.lures>=2}
]
const costumes=[
 ['飞行员','#f04734'],['墨镜鸥','#0b99ac'],['外卖鸥','#faae16'],
 ['海盗鸥','#922c63'],['绅士鸥','#273047'],['黄金鸥','#efa711']
]
let outfit=0

function accessory(index){
 if(index===1){
 path('M-73 -21L-35 -20L-42 8Q-67 23 -73 -21M73 -21L35 -20L42 8Q67 23 73 -21',ink,ink,6)
 path('M-63 -12L-55 -4M51 -11L59 -4',null,'#5afcff',5)
 }else if(index===2){
 path('M-70 -20Q-61 -95 0 -92Q63 -93 70 -20Z',gold,ink,6)
 box(-73,-29,146,17,'#ff8616',7,ink,5)
 path('M-6 -78L-21 -49H-4L-8 -30L18 -61H2L11 -78Z',ink)
 }else if(index===3){
 path('M-62 -18L-97 -78Q-52 -50 -24 -87Q0 -111 24 -87Q53 -50 97 -78L62 -18Z','#29334b',ink,7)
 path('M-70 -49Q0 -17 70 -49',null,gold,6)
 oval(0,-65,15,12,white);box(-7,-59,14,12,white)
 oval(-6,-66,4,5,ink);oval(6,-66,4,5,ink)
 }else if(index===4){
 box(-49,-108,98,83,'#293651',11,ink,7)
 box(-46,-59,92,18,red)
 oval(0,-31,79,16,'#354564',ink,6)
 }else if(index===5){
 path('M-53 -23L-69 -87L-30 -62L0 -105L31 -63L69 -87L53 -23Z',gold,ink,6)
 box(-56,-39,112,16,'#ff9413',7,ink,4)
 oval(0,-57,10,15,red,ink,3);spark(43,-82,15)
 }
}
function wardrobe(){
 costumes.forEach(([name,color],index)=>{
 const left=465+index%3*334,top=338+floor(index/3)*220
 const ready=book.record>=ranks[index].min
 const over=region(left-147,top-81,294,203,()=>{
 if(!ready)return
 outfit=index
 saveProgress()
 })
 if(index===outfit||over&&ready)box(left-144,top-79,288,196,'#ffedaa',22,'#f9ad28',5)
 group(left,top,.66,-.07,()=>{
 oval(0,0,66,66,white,ink,7)
 path('M-59 29Q0 64 59 29L53 61Q0 91 -53 61Z',color,ink,6)
 path('M-65 -13Q0 7 65 -13',null,ink,13)
 box(-15,-13,30,18,gold,6,ink,4)
 if(!index){for(const side of [-1,1])oval(side*57,-10,13,24,gold,ink,6)}
 accessory(index)
 })
 label(name,left,top+71,28,ink)
 label(ready?(outfit===index?'已穿戴':'点击穿戴'):ranks[index].min+' 分解锁',left,top+103,21,ready?blue:'#835d42')
 })
}

let vibrationOn=true
const canBuzz=false
function toggleBuzz(){vibrationOn=!vibrationOn;saveProgress()}
function feedback(event,sound=event){
 effects.play(sound)
}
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
function netWarning(attack){
 const progress=clamp(1-attack.time/1.48,0,1)
 const reach=attackReach(attack)
 const danger=abs(attack.left-run.left)<reach
 const color=danger?'#ff4c32':'#12aa87'
 const center=viewWidth*.5
 const top=viewHeight*.332
 const targetY=chase?world3D.project(run.dive*2.54+.75,run.left,3-run.dive*1.42).y:viewHeight*.66
 const radius=min(202,viewWidth*.22)
 const lockedX=center+(attack.left-run.left)*radius/reach
 const direction=run.left===attack.left?(attack.left>-.95?-1:1):Math.sign(run.left-attack.left)
 const pulse=.5+.5*sin(progress*PI*12)
 const scale=.31+.69*progress**1.45
 const height=radius*.73
 oval(lockedX,targetY,radius,height,'#ffffff12','#21496142',7)
 oval(lockedX,targetY,radius,height,null,'#ffffffae',3+pulse*2)
 if(danger){
 group(lockedX+direction*(radius+61),targetY,direction*(1+pulse*.12),0,()=>{
 path('M-29 -44L21 0L-29 44',null,'#173d60a6',25)
 path('M-29 -44L21 0L-29 44',null,'#ffffffef',14)
 },1+pulse*.12)
 }
 group(lockedX,top+85+(targetY-top-85)*progress**1.5,scale,0,()=>{
 const billow=20*sin(progress*PI)
 oval(0,0,radius,height,'#ffffff25','#24536d66',13)
 oval(0,0,radius,height,null,'#ffffffd6',8)
 ctx.beginPath()
 for(const side of [-1,1]){
 for(let index=-4;index<=4;index++){
 const offset=index/5
 const half=Math.sqrt(1-offset*offset)
 const middleX=radius*offset*Math.SQRT1_2
 const middleY=side*height*offset*Math.SQRT1_2
 const spanX=radius*half*Math.SQRT1_2
 const spanY=side*height*half*Math.SQRT1_2
 ctx.moveTo(middleX-spanX,middleY+spanY)
 ctx.quadraticCurveTo(middleX,middleY+billow*half*half,middleX+spanX,middleY-spanY)
 }
 }
 paint(null,'#143c5740',6)
 paint(null,'#ffffffb8',3.8)
 for(let index=0;index<12;index++){
 const angle=index*PI/6
 oval(radius*cos(angle),height*sin(angle),5,5,'#ffffffe0')
 }
 })
 group(center,top,1,0,()=>{
 box(-259,-53,518,106,ink,34,white,5)
 box(-248,-44,496,66,color,26)
 label(danger?'捕鸟网！快横移，中网出局':'已避开，保持距离',0,-11,38,white,ink,5)
 box(-206,31,412*(1-progress),10,gold,5)
 })
}
function warning(){
 const attack=run.attack
 const danger=abs(attack.left-run.left)<attackReach(attack)
 const warningColor=danger?red:'#079975'
 const progress=1-attack.time/1.48
 const offset=(attack.left-run.left)*130
 group(800,260,1,0,()=>{
 box(-163,-33,326,66,warningColor,26,ink,5)
 label(danger?attack.patrol?'水枪！左右移动':attack.coffee?'躲咖啡！左右移动':'躲拖鞋！左右移动':'已避开，保持距离',0,-6,30,white,ink,4)
 box(-123,16,246,7,ink,4)
 box(-123,16,246*attack.time/1.48,7,gold,4)
 })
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

function lessonHud(){
 const {step,elapsed}=run.lesson
 const mobile=portrait||touch
 const pulse=gentleMotion.matches?0:sin(elapsed*5)
 const center=800
 const top=portrait?clamp(viewHeight*.16,166,310):113
 const complete=step===4
 const releasing=step===2&&liftReady(run.swoop)
 let title,tip
 if(step===1){
 title=mobile?'左右滑动，试着转向':'按 A 或 D，试着转向'
 tip='对准前方的食物，抢得越多分越高'
 }else if(step===2){
 title=releasing?'抢到了，松手拉升！':run.stolen?(run.hold?'松手继续练习':'薯条到手！'):mobile?'按住「抢食」':'按住 Shift 抢食'
 tip=run.stolen?'抢食也能补充投翔次数':'看到黄框就按住，绿条亮起时松手'
 }else if(step===3){
 title=mobile?'瞄准绿圈，点「投翔」':'瞄准绿圈，按空格投翔'
 tip='命中能让游客掉食物，红圈会被伞挡住'
 }else{
 title='命中！准备起飞'
 tip='正式开局，'+roundSeconds+' 秒内尽量多抢食物'
 }

 
 circleButton(portrait?831:1522,74,pause,'pause')
 const skipLeft=portrait?32:62
 const hover=region(skipLeft-10,18,213,102,finishLesson)
 box(skipLeft,36,193,67,hover?blue:ink,33,white,4)
 label(complete?'立即开局':mobile?'跳过练习':'回车跳过',skipLeft+96,67,33,white)
 group(center,top,portrait?1:.94,0,()=>{
 box(-374,-69,748,159,ink,37,white,6)
 box(-371,-67,742,61,'#20527d',33)
 box(-349,-47,104,110,complete||releasing?'#64faca':gold,27,ink,5)
 if(complete)path('M-328 3L-308 25L-269 -14',null,ink,13)
 else label(step+' / 3',-297,5,40,ink)
 label(title,61,-18,43,complete||releasing?'#64faca':white,ink,7)
 label(tip,61,40,30,'#fff1ae')
 for(let index=0;index<3;index++)box(-202+index*138,75,128,10,index<step?gold:'#4c7496',5)
 })
 if(complete)return
 const controlY=portrait?viewHeight-147:760
 if(mobile){
 const controlX=step===1?(portrait?154:240):step===2?(portrait?769:1450):(portrait?547:1250)
 if(step===1&&!portrait){
 oval(controlX,controlY,110,71,'#143553aa',white,5)
 path('M176 760H304M199 738L176 760L199 782M281 738L304 760L281 782',null,white,8)
 oval(controlX+pulse*52,controlY,24,24,gold,ink,4)
 }else{
 const radius=(portrait?111:98)+pulse*5
 oval(controlX,controlY,radius,radius,null,releasing?'#64faca':gold,9)
 }
 const arrowTop=controlY-156+pulse*6
 group(controlX,arrowTop,.85,0,()=>path('M-15 -27H15V-4H35L0 32L-35 -4H-15Z',gold,ink,6))
 }else{
 const key=step===1?'A   /   D':step===2?'Shift':'空格'
 box(685,731,230,92,ink,26,white,5)
 label(key,800,774,51,gold)
 }
 if(releasing&&run.hold){
 const barY=portrait?viewHeight-303:681
 box(center-152,barY,304,25,ink,12)
 box(center-147,barY+5,294*liftRemaining(run.swoop),15,'#64faca',8)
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
 const rows=touch?[['滑动','左右飞行'],['抢食','长按连抢，绿条时松手'],['投翔','绿圈可打，红圈有伞']]:[['A / D','左右飞行'],['Shift','长按连抢，绿条时松手'],['空格','绿圈投翔，红圈有伞']]
 rows.forEach(([key,action],index)=>{
 box(502,262+index*76,144,60,ink,15)
 label(key,574,289+index*76,31,white)
 label(action,684,289+index*76,32,ink,null,0,'left')
 })
 const over=region(480,477,317,88,()=>start(true))
 box(497,491,284,63,over?blue:ink,31)
 label('新手练习  ›',638,521,34,white)
 label(touch?'右上角切换视角':'按 C 切换视角',951,521,29,blue)
 }else if(run.lesson){
 label('新手练习',800,305,55,ink)
 label('正式开局后开始计时',800,389,34,blue)
 }else{
 label('还剩 '+secondsLeft()+' 秒',800,278,54,ink)
 label((run.missionDone?'已完成':'本局挑战'),800,350,32,blue)
 label(missions[run.challenge].text,800,410,35,ink)
 }
 if(mode==='pause'){
 const volumeX=canBuzz?645:800
 region(volumeX-150,448,300,110,()=>{
 effects.setLevel((effects.level+1)%3)
 effects.play('grab')
 saveProgress()
 })
 box(volumeX-143,464,286,76,ink,38)
 label('音效',volumeX-69,498,35,white)
 for(let index=0;index<3;index++)box(volumeX-9+index*22,515-index*10,14,12+index*10,index<=effects.level?gold:'#526580',5)
 label(['低','中','高'][effects.level],volumeX+89,498,35,gold)
 if(canBuzz){
 region(805,448,300,110,toggleBuzz)
 box(812,464,286,76,ink,38)
 label('震动',897,498,35,white)
 box(974,477,110,50,vibrationOn?'#28b581':'#526580',25)
 oval(vibrationOn?1058:1000,502,20,20,white)
 label(vibrationOn?'开':'关',vibrationOn?1006:1049,499,26,white)
 }
 }
 primary(800,639,mode==='pause'?'继续飞行':'开始抢薯条',mode==='pause'?pause:start,.92)
 circleButton(1126,182,mode==='pause'?pause:goHome,'close')
 circleButton(480,180,openBook,'help')
 if(mode!=='help'){
 region(671,777,258,78,goHome)
 label('返回码头',800,813,38,white,ink,9)
 label('版本 0.0.8',800,882,31,white,ink,7)
 }
}

let world3D=null
function harbor(){
 const gl=renderer.getContext()
 const scene=new THREE.Scene()
 const camera=new THREE.PerspectiveCamera(54,16/9,.08,230)
 const vector=new THREE.Vector3()
 const matrix=new THREE.Matrix4(),part=new THREE.Object3D()
 const colors=new Map()
 function tint(color){
 if(!colors.has(color))colors.set(color,new THREE.Color(color))
 return colors.get(color)
 }
 const forms={
 round:new THREE.SphereGeometry(1,18,12),
 puff:new THREE.SphereGeometry(1,10,7),
 brick:new THREE.BoxGeometry(),
 soft:new RoundedBoxGeometry(1,1,1,2,.14),
 pole:new THREE.CylinderGeometry(1,1,1,18),
 flare:new THREE.CylinderGeometry(1,.7,1,20),
 cone:new THREE.ConeGeometry(1,1,18),
 tile:new THREE.CylinderGeometry(1,1,1,6),
 rim:new THREE.TorusGeometry(1,.105,7,30),
 stripe:new THREE.CylinderGeometry(.025,1,1,6,1,false,0,PI/4)
 }
 const batches={},strokes={}
 let outlining=false
 const contour=new THREE.ShaderMaterial({
 side:THREE.BackSide,
 vertexShader:`
 void main(){
 mat4 combined=modelViewMatrix*instanceMatrix;
 vec3 normalEye=normalize(transpose(inverse(mat3(combined)))*normal);
 vec4 clip=projectionMatrix*combined*vec4(position,1.);
 clip.xy+=normalize(normalEye.xy+vec2(.00001))*.004*min(clip.w,7.)*vec2(projectionMatrix[0][0]/projectionMatrix[1][1],1.);
 gl_Position=clip;
 }`,
 fragmentShader:'void main(){gl_FragColor=vec4(.06,.15,.25,1.);}'
 })
 const paint3=new THREE.MeshStandardMaterial({roughness:1})
 const ramp=new Uint8Array([50,136,218,254])
 const bands=new THREE.DataTexture(ramp,4,1,THREE.RedFormat)
 bands.magFilter=bands.minFilter=THREE.NearestFilter;bands.needsUpdate=true
 const toon=new THREE.MeshToonMaterial({gradientMap:bands})
 const skyLight=new THREE.HemisphereLight(0xfffafa,0x92b7fa,1.61)
 const sunlight=new THREE.DirectionalLight(0xfff4d9,1.66)
 sunlight.position.set(-5,10,4)
 scene.add(skyLight,sunlight)
 scene.fog=new THREE.FogExp2(0xb6ecff,.0115)
 let frameParent=new THREE.Matrix4()
 const hierarchy=Array.from({length:11},()=>new THREE.Matrix4())
 let stack=0
 function pose(left,up,depth,width,height,length,pitch,yaw,roll){
 part.position.set(left,up,depth)
 part.rotation.set(pitch,yaw,roll,'YXZ')
 part.scale.set(width,height,length)
 part.updateMatrix()
 return part.matrix
 }
 function nest(left,up,depth,size,yaw,draw,pitch=0,roll=0){
 const parent=frameParent
 frameParent=hierarchy[stack++].multiplyMatrices(parent,pose(left,up,depth,size,size,size,pitch,yaw,roll))
 draw()
 frameParent=parent;stack--
 }
 function form(shape,color,left,up,depth,width,height,length,pitch=0,yaw=0,roll=0){
 let batch=batches[shape]
 if(!batch){
 const material=shape==='brick'||shape==='puff'?paint3:toon
 batch=new THREE.InstancedMesh(forms[shape],material,shape==='brick'||shape==='puff'?960:450)
 batch.frustumCulled=false;batch.count=0
 batch.instanceMatrix.setUsage(THREE.DynamicDrawUsage)
 batches[shape]=batch;scene.add(batch)
 }
 const index=batch.count++
 matrix.multiplyMatrices(frameParent,pose(left,up,depth,width,height,length,pitch,yaw,roll))
 batch.setMatrixAt(index,matrix)
 batch.setColorAt(index,tint(color))
 if(outlining&&Math.max(width,height,length)>.19){
 let stroke=strokes[shape]
 if(!stroke){
 stroke=new THREE.InstancedMesh(forms[shape],contour,280)
 stroke.count=0;stroke.frustumCulled=false
 strokes[shape]=stroke;scene.add(stroke)
 }
 if(stroke.count<280)stroke.setMatrixAt(stroke.count++,matrix)
 }
 }
 function ball(color,left,up,depth,width,height=width,length=width,pitch=0,yaw=0,roll=0){
 form('round',color,left,up,depth,width,height,length,pitch,yaw,roll)
 }
 function block(color,left,up,depth,width,height,length,pitch=0,yaw=0,roll=0){
 form('brick',color,left,up,depth,width,height,length,pitch,yaw,roll)
 }
 function tube(color,left,up,depth,radius,height,pitch=0,roll=0){
 form('pole',color,left,up,depth,radius,height,radius,pitch,0,roll)
 }
 const softShadow=new THREE.InstancedMesh(new THREE.CircleGeometry(1,26),new THREE.MeshBasicMaterial({color:0x643e52,transparent:true,opacity:.22,depthWrite:false}),100)
 softShadow.frustumCulled=false;scene.add(softShadow)
 function shade(left,depth,width,length,up=.028){
 softShadow.setMatrixAt(softShadow.count++,pose(left,up,depth,width,length,1,-PI/2,0,0))
 }
 const uniforms={scroll:{value:0},clock:{value:0},sunset:{value:0},angle:{value:0}}
 const sea=new THREE.Mesh(new THREE.PlaneGeometry(420,235),new THREE.ShaderMaterial({
 uniforms,vertexShader:`
 varying vec3 pos;
 void main(){
 pos=(modelMatrix*vec4(position,1.)).xyz;
 gl_Position=projectionMatrix*viewMatrix*vec4(pos,1.);
 }`,
 fragmentShader:`
 varying vec3 pos;
 uniform float scroll,clock,sunset,angle;
 float hash(vec2 spot){return fract(sin(dot(spot,vec2(127.1,311.7)))*43758.545);}
 void main(){
 float along=scroll-pos.z;
 float bend=-.00255*pos.z*pos.z+sin(along*.052)*1.55-sin(scroll*.052)*1.55+pos.z*angle;
 float across=pos.x-bend+3.92;
 float edge=across+.31*sin(along*.57+clock*1.7)+.1*sin(along*1.79-clock)+.27*sin(clock*2.1);
 vec2 uv=vec2(across,along);
 float foam=sin(5.*edge+clock*3.+sin(along*2.))+.5*sin(along*4.+clock);
 float wave=sin(along*3.+sin(across*2.5+clock)+clock*2.)+.42*sin(across*6.+along*4.-clock*2.);
 float grain=hash(floor(uv*32.));
 vec3 ocean=mix(vec3(.0,.41,.78),vec3(.04,.84,.85),smoothstep(-24.,-.7,edge));
 ocean=mix(ocean,vec3(.57,.99,.91),smoothstep(-3.,0.,edge));
 ocean+=vec3(.11,.10,.1)*smoothstep(.79,.91,wave);
 ocean+=vec3(.45,.39,.39)*smoothstep(1.29,1.39,wave);
 float streak=sin(2.5*along+sin(4.*across));
 vec3 sand=mix(vec3(.93,.68,.38),vec3(1.,.865,.55),smoothstep(.24,1.4,edge));
 sand+=grain*.027+.018*streak;
 vec3 color=mix(ocean,sand,smoothstep(.0,.13,edge));
 color=mix(color,vec3(.99,1.,.96),1.-smoothstep(.105,.16,abs(edge)));
 color=mix(color,vec3(.98,1.,.94),smoothstep(1.,1.18,foam)*smoothstep(-1.5,-.2,edge)*step(edge,0.));
 color=mix(color,vec3(.74,.92,.99),smoothstep(41.,110.,length(pos)));
 color=mix(color,color*vec3(1.12,.78,.68)+vec3(.12,.04,.04),sunset);
 gl_FragColor=vec4(color,1.);
 }`
 }))
 sea.rotation.x=-PI/2;sea.position.z=-102;scene.add(sea)
 const sky=new THREE.Mesh(new THREE.SphereGeometry(170,32,24),new THREE.ShaderMaterial({
 side:THREE.BackSide,depthWrite:false,uniforms,
 vertexShader:`varying vec3 dir;void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`varying vec3 dir;uniform float clock,sunset;
 void main(){
 vec3 ray=normalize(dir);
 float height=clamp(ray.y*1.62,0.,1.);
 vec3 day=mix(vec3(.79,.94,1.),vec3(.02,.51,.96),pow(height,.63));
 vec3 dusk=mix(vec3(1.,.68,.39),vec3(.45,.27,.66),height);
 vec3 color=mix(day,dusk,sunset);
 float sun=length(ray.xy-vec2(-.23,.24-.14*sunset));
 color+=vec3(.7,.49,.23)*pow(max(0.,1.-sun*3.),3.);
 color=mix(color,vec3(1.,1.,.85),1.-smoothstep(.047,.049,sun));
 gl_FragColor=vec4(color,1.);
 }`
 }))
 scene.add(sky)
 function bend(distance){
 return -.00255*distance*distance+sin((run.distance+distance)*.052)*1.55-sin(run.distance*.052)*1.55-distance*uniforms.angle.value
 }
 function project(distance,lane,height=0){
 vector.set(lane+bend(distance),height,-distance).project(camera)
 return {x:(vector.x+1)*viewWidth/2,y:(1-vector.y)*viewHeight/2,size:clamp(9/(distance+camera.position.z),.1,1.65)}
 }
 function lens(){
 const aspect=viewWidth/viewHeight
 camera.aspect=aspect
 camera.fov=(portrait?clamp(73+(0.65-aspect)*30,64,82):55)+run.dive*6+(chase?0:7)
 camera.updateProjectionMatrix()
 const height=chase?(portrait?7.55:5.9)-run.dive*1.85:3.55-run.dive*1.48
 const offset=chase?(portrait?9.9:7.95):1.25
 camera.position.set(run.left-run.tilt*.49,height,offset)
 camera.rotation.set(chase?-(portrait?.30:.245)+.025*run.dive:-.285-.07*run.dive,-run.tilt*.042,-run.tilt*.061,'YXZ')
 camera.updateMatrixWorld()
 const night=clamp((run.time-sunsetStart)/8,0,1)
 uniforms.clock.value=run.time;uniforms.scroll.value=run.distance
 uniforms.angle.value=.0806*cos(run.distance*.052)
 uniforms.sunset.value=night
 skyLight.color.copy(tint(0xfffaff)).lerp(tint(0xffc1ae),night)
 sunlight.color.copy(tint(0xfff4de)).lerp(tint(0xffab68),night)
 scene.fog.color.copy(tint(0xb6ecff)).lerp(tint(0xffbd8b),night)
 }
 function palm3(){
 for(let joint=0;joint<7;joint++){
 form('flare',joint%2?'#9b5134':'#be7640',joint*joint*.015,.42+joint*.69,0,.18,.86,.18,0,0,-joint*.037)
 }
 for(let leaf=0;leaf<9;leaf++){
 nest(.65,4.78,0,1,leaf*.71,()=>{
 const tone=['#37a641','#158e5d','#83c93c'][leaf%3]
 const high=leaf%2*.36
 for(let segment=0;segment<4;segment++){
 const place=segment*.52
 form('puff',tone,place+.27,.23+place*(.83+high)-.58*place*place,0,.51,.094,.49-place*.18,0,0,.91+high-segment*.5)
 }
 })
 }
 for(const side of [-1,1])ball('#834629',.63+side*.21,4.68,.19,.22)
 }
 function umbrella3(color){
 tube('#b07442',0,1.17,0,.048,2.34)
 for(let slice=0;slice<8;slice++){
 const tone=slice%2?white:color
 form('stripe',tone,0,2.27,0,1.7,.64,1.7,0,slice*PI/4)
 const angle=(slice+.5)*PI/4
 form('puff',tone,1.52*sin(angle),1.94,1.52*cos(angle),.646,.174,.115,0,angle)
 }
 ball(gold,0,2.62,0,.11)
 }
 function stall3(){
 block('#f29941',0,.71,0,3.35,1.4,1.76)
 block('#9a4f2b',0,1.39,0,3.66,.17,2)
 for(const side of [-1,1]){
 block('#7f4528',side*1.56,2.2,.18,.13,2.9,.13)
 tube(ink,side*1.14,.39,.9,.43,.19,PI/2)
 tube(gold,side*1.14,.39,1.02,.25,.13,PI/2)
 }
 for(let panel=0;panel<9;panel++){
 const tone=panel%2===0?red:white
 block(tone,(panel-4)*.43,3.43,0,.436,.15,2.6,.32)
 ball(tone,(panel-4)*.43,2.99,1.21,.22,.23,.11)
 }
 for(const side of [-1,0,1])nest(side*.87,1.79,.68,.51,0,()=>meal3(side===0?'burger':'fries'))
 }
 function yacht3(){
 form('soft',white,0,1,0,13,1.9,4)
 block(blue,0,.73,0,12.8,.4,4.05)
 form('soft',white,-.65,2.74,0,8,2.3,3.45)
 block('#1d5779',-.65,3.03,0,7.86,1.12,3.55)
 for(let count=-3;count<=2;count++)block(white,count*1.31,3,1.81,.16,1.18,.06)
 tube(ink,-1.52,5.55,0,.064,3.6)
 block(red,-.51,6.58,0,1.95,1.16,.07,0,.25)
 }
 function surroundings(){
 const time=run.time,scroll=run.distance
 for(let count=0;count<11;count++){
 const distance=42+12*sin(count*7)
 const lateral=(count-5)*13
 for(let lump=0;lump<4;lump++){
 form('puff','#fffef0',lateral+sin(time*.036)*5+lump*2.3,13+sin(count*12)*3+sin(lump*1.7),-distance,3.7,1.46+sin(count+lump)*.85,3.5)
 }
 }
 for(let index=0;index<18;index++){
 const distance=(index*8+144-scroll%144)%144-11
 const lane=bend(distance)+25+sin(index*8)*4
 form('puff',index%2?'#64aa63':'#389974',lane,-2,-distance,10,8+5*sin(index*.8)**2,9)
 const front=lane-10
 const height=4+sin(index*12)*1.7
 block(index%2?'#fff3bb':'#fff8e9',front,height/2,-distance,5,height,6.2)
 block(index%3?'#e05c34':'#128ba2',front,height,-distance,5.6,.51,6.66)
 for(let bay=-1;bay<=1;bay++){
 block('#3c8299',front-2.52,height-.99,-distance+bay*1.83,.08,1.07,1)
 block('#347a95',front+bay*1.57,height-.99,-distance+3.13,.91,1.07,.08)
 }
 for(let bush=0;bush<4;bush++)form('puff',bush%2?'#63b349':'#369454',front-3.7,.16,-distance+2*bush,1.4,1.2,1.55)
 }
 const beacon=(130-scroll%140+140)%140-12
 nest(bend(beacon)+9.85,0,-beacon,1,0,()=>{
 for(let level=0;level<5;level++)tube(level%2?red:white,0,level*2+1,0,1.75-.14*level,2.03)
 tube(ink,0,10,0,1.54,.26)
 tube(gold,0,10.96,0,.89,1.85)
 form('cone',red,0,12.51,0,1.55,1.73,1.55)
 tube(ink,0,13.47,0,.06,1.46)
 for(let level=1;level<5;level++)block(ink,-1.75+.14*level,level*2+.85,0,.085,1.05,.56)
 })
 for(let index=0;index<8;index++){
 const distance=(index*16+128-scroll%128)%128-9
 const left=bend(distance)+6.5+index%3
 const stall=run.zone===2&&index%2===0
 shade(left,-distance,1.87,1.35)
 nest(left,0,-distance,1,-.65,()=>{
 if(stall)stall3()
 else if(index%3===0)palm3()
 else if(run.zone===1){
 for(const side of [-1,1]){
 ball(side>0?red:blue,side*.68,1.23,0,.47,1.57,.14,0,0,-side*.24)
 ball(white,side*.68,1.23,.12,.09,1,.047,0,0,-side*.24)
 }
 }else if(run.zone!==3){
 umbrella3(index%2?'#ff5235':'#16b6c4')
 block(index%2?'#ff8762':'#239bac',0,.019,.6,1.18,.034,2.42)
 }
 })
 }
 if(run.zone>=3){
 for(let plank=0;plank<74;plank++){
 const distance=(plank*.87+64.38-scroll%64.38)%64.38-9
 const lateral=bend(distance)+6.88
 block(plank%2?'#bb7951':'#d79c62',lateral,.13,-distance,4.5,.25,.88)
 if(plank%4===0){
 tube('#87442d',lateral-2.18,.72,-distance,.12,1.36)
 tube(white,lateral-2.18,1.35,-distance,.14,.21)
 }
 }
 nest(-14,0,-22+sin(time*.36)*7,1,.46,yacht3,0,sin(time)*.03)
 }
 for(let index=0;index<6;index++){
 const distance=(index*24+144-scroll%144)%144-14
 const left=bend(distance)-16-index%3*9
 nest(left,.36+sin(index+time)*.11,-distance,1,.4,()=>{
 ball(white,0,0,0,2.27,.54,.85)
 tube(ink,0,3,0,.044,6)
 form('cone',index%2?gold:white,-.5,3.1,0,1.13,4.9,.12,0,0,-.19)
 form('cone',index%2?red:'#24c4d5',.74,2.56,0,.58,3.8,.13,0,0,.23)
 })
 }
 for(let index=0;index<138;index++){
 const distance=(index*.69+95.22-scroll%95.22)%95.22-9
 const spot=(index*7.88)%11-3.1
 form('puff',index%2?'#ffedaa':'#de9954',bend(distance)+spot,.018,-distance,.082,.019,.047)
 }
 }
 function meal3(kind){
 if(kind==='fries'||kind==='gold'){
 const tone=kind==='gold'?gold:'#f43525'
 form('flare',tone,0,-.11,0,.48,.8,.32)
 for(let index=0;index<8;index++){
 const shift=index%4-.5*3
 block(index%2?'#ffca24':'#ffad17',shift*.208,.43+sin(index*7)*.09,index<4?.09:-.11,.147,.82,.156,0,.08,-shift*.16)
 }
 ball(white,0,-.09,.324,.217,.23,.037)
 for(let arm=0;arm<5;arm++)ball(tone,.064*sin(arm*tau/5),-.09+.064*cos(arm*tau/5),.364,.035,.087,.01,0,0,-arm*tau/5)
 if(kind==='gold')form('rim',gold,0,1.2,0,.32,.32,.32,PI/2)
 }else if(kind==='burger'){
 ball('#ff9e28',0,.24,0,.61,.31,.61)
 tube('#7cca32',0,.036,0,.65,.083)
 tube('#742c1c',0,-.121,0,.62,.226)
 block(gold,0,-.238,0,.96,.064,.96,0,.32)
 ball('#fc9127',0,-.346,0,.61,.17,.61)
 for(let seed=0;seed<9;seed++)ball(white,.39*sin(seed*3),.49,.35*cos(seed*3),.065,.022,.04)
 }else if(kind==='cream'){
 form('cone','#e18c28',0,-.19,0,.367,1,.367,PI)
 ball('#ff7496',0,.34,0,.44)
 ball('#fff3b6',0,.74,0,.31)
 ball(red,.07,1.06,0,.115)
 }else if(kind==='tea'){
 form('flare','#ed9d5d',0,0,0,.378,.93,.378)
 tube(white,0,.47,0,.42,.116)
 tube('#bd2730',.09,.7,0,.042,.53,0,-.27)
 for(let count=0;count<5;count++)ball(ink,.29*sin(count),-.28,.29*cos(count),.064)
 }else if(kind==='fish'){
 ball('#16acd5',0,0,0,.57,.29,.25)
 form('cone','#11dada',-.55,0,0,.26,.36,.12,0,0,-PI/2)
 ball(ink,.3,.07,.2,.06)
 }else{
 ball('#229754',0,0,0,.61,.48,.21)
 ball('#ff4840',0,.052,.052,.534,.385,.196)
 for(let count=-1;count<=1;count++)ball(ink,count*.22,.1,.24,.031,.068,.024)
 }
 }
 function visitor(item){
 const {shirt,skin,hair,hat}=guests[item.look]
 const upset=item.angry,step=sin(item.phase)
 const broad=hat==='guard'||item.look===2
 const skirt=hat==='bow'||hat==='bun'
 const glasses=hat==='cap'||hat==='swim'||hat==='beret'
 const holding=item.facing==='side'?0:item.facing==='back'?-item.direction:item.direction
 for(const side of [-1,1]){
 const stride=side*step*.18
 ball(skin,side*.174,.37,stride,.14,.27,.14,.3*step*side)
 ball(ink,side*.174,.143,stride+.061,.168,.104,.221)
 ball(white,side*.174,.08,stride+.061,.165,.045,.209)
 const carrying=!upset&&(item.kind&&side===holding||side===1&&[4,6,9].includes(item.look)||item.kind&&!holding&&side===1)
 if(carrying){
 const guard=coverFood(item)
 ball(skin,side*(.53-.064*guard),1.135+.11*guard,.09,.28,.124,.13,.1,-side*.55,side*guard*.37)
 ball(skin,side*(.698-.18*guard),1.176+.19*guard,.218,.146)
 }else{
 ball(skin,side*(upset?.638:.412),upset?1.56:1.011,-stride,.125,.315,.125,0,0,side*(upset?-.73:.38))
 ball(skin,side*(upset?.796:.505),upset?1.764:.785,-stride,.131)
 }
 ball(shirt,side*(broad?.414:.34),1.223,0,.184,.195,.178)
 }
 ball(ink,0,.64,0,.41,.27,.334)
 form('flare',shirt,0,1,0,broad?.53:.426,.694,.345,broad?0:PI)
 if(skirt)form('flare',shirt,0,.692,0,.556,.33,.438,PI)
 if(hat==='guard'){
 block(ink,0,1,.33,.047,.67,.044)
 ball(gold,-.21,1.114,.31,.093,.119,.047)
 }else if(hat==='swim'){
 tube(white,0,1.095,0,.368,.075)
 tube(gold,0,.735,0,.433,.113)
 }else if(item.look===2||item.look===9){
 for(const side of [-1,1])block(white,.123*side,1.21,.319,.268,.093,.087,0,0,side*.78)
 }else if(skirt){
 for(const side of [-1,1])ball(white,side*.116,1.216,.303,.143,.102,.065)
 ball(gold,0,1.049,.342,.043)
 }
 tube(hat==='guard'?ink:white,0,.867,0,.41,.09)
 nest(0,1.757,0,1,upset?0:.17*sin(item.phase*.34),()=>{
 nest(0,-1.757,0,1,0,()=>{
 ball(skin,0,1.757,0,.61,.597,.552)
 ball(hair,0,1.94,-.105,.643,.555,.546)
 for(const side of [-1,1]){
 ball(skin,side*.588,1.756,0,.111,.141,.098)
 if(!glasses||upset)ball(hair,side*.311,2.102,.363,.191,.185,.118,0,0,-side*.49)
 ball(ink,side*.208,1.774,.524,.061,.107,.036)
 ball(white,side*.21,1.814,.55,.019)
 ball('#ff866d',side*.31,1.63,.462,.081,.038,.026)
 if(hat==='bow')ball(hair,side*.55,1.95,-.179,.239)
 if(glasses&&!upset){
 form('rim',hat==='swim'?gold:ink,side*.218,1.787,.56,.196,.153,.18)
 if(hat!=='beret'){
 ball(hat==='cap'?ink:'#1383b0',side*.218,1.787,.55,.191,.151,.052)
 block('#a5f9f5',side*.215-.052,1.835,.602,.106,.035,.015,0,0,.84)
 }
 }
 if(upset)block(ink,side*.201,1.928,.514,.265,.05,.044,0,0,side*.38)
 }
 if(glasses&&!upset)block(ink,0,1.792,.574,.124,.042,.043)
 ball(upset?'#a33330':ink,0,1.557,.52,upset?.147:.103,upset?.125:.056,.026)
 ball(upset?red:white,0,upset?1.495:1.58,.543,upset?.087:.078,upset?.044:.019,.012)
 if(hat==='guard')for(const side of [-1,1])ball(hair,side*.091,1.639,.556,.129,.05,.039,0,0,-side*.32)
 if(hat==='straw'){
 tube('#ffcd68',0,2.071,0,.906,.086)
 tube('#ffbd47',0,2.274,0,.549,.385)
 tube(red,0,2.164,0,.568,.125)
 }else if(hat==='cap'||hat==='guard'){
 ball(shirt,0,2.117,0,.661,.424,.602)
 ball(hat==='guard'?ink:shirt,0,2.057,.403,.59,.082,.506)
 ball(gold,0,2.234,.566,.111,.115,.053)
 }else if(hat==='beret'){
 ball('#d63331',-.091,2.292,0,.701,.262,.61,0,0,.2)
 ball(ink,-.131,2.552,0,.074)
 }else if(hat==='bun')ball(hair,0,2.41,-.25,.276)
 else if(hat==='bow'){
 for(const side of [-1,1])ball(shirt,side*.187,2.352,.23,.212,.125,.11,0,0,side*.42)
 ball(gold,0,2.37,.251,.102)
 }
 if(item.look===8)for(let spike=0;spike<6;spike++)form('cone',gold,.41*sin(spike*PI/3),2.55,.41*cos(spike*PI/3),.175,.47,.175)
 })
 },upset?-.18:0,step*.048)
 if(item.look===7||item.facing==='back'){
 form('soft',item.look===7?gold:'#c96a23',0,1,-.35,.68,.69,.31)
 form('soft',item.look===7?red:'#ffa532',0,.924,-.53,.46,.266,.087)
 }
 if(item.look===4&&!upset)form('soft',ink,.69,1.395,.295,.257,.45,.086)
 if(hat==='beret'&&!upset){
 form('flare',white,.79,1.392,.286,.192,.461,.192)
 tube('#935033',.79,1.398,.286,.183,.206)
 tube(ink,.79,1.633,.286,.214,.076)
 ball(white,.79,1.398,.47,.069,.081,.027)
 }
 if(item.guarded)nest(.67,1.176,.218,.81,0,()=>umbrella3('#ed4364'),0,.241)
 else if(item.look===6&&!upset){
 tube(ink,.72,1.45,.246,.045,.94)
 form('cone','#ed4364',.72,1.7,.246,.16,.85,.16)
 }
 if(item.freeze>0)for(let index=0;index<5;index++)form('cone','#63eaff',sin(index)*.65,.4,cos(index)*.65,.23,1.2,.23)
 }
 function dog3(item){
 const fur='#e89844'
 ball(fur,0,.66,0,.75,.362,.361)
 for(const side of [-1,1]){
 ball(white,side*.444,.29,sin(item.phase)*.15,.14,.285,.14)
 ball('#934520',.35+side*.335,1.21,0,.156,.31,.19,0,0,side*.41)
 }
 ball(fur,.42,1.06,.02,.48)
 ball(white,.487,.995,.39,.253,.201,.161)
 ball(ink,.507,1.043,.546,.076)
 for(const side of [-1,1])ball(ink,.44+side*.185,1.191,.431,.058)
 ball(fur,-.73,.867,0,.129,.343,.133,0,0,.56)
 }
 function actors(){
 for(const mark of landingMarks()){
 const lateral=mark.left+bend(mark.distance)
 form('rim',ink,lateral,.048,-mark.distance,impactWidth,.1+impactDepth,.31,PI/2)
 form('rim',mark.color,lateral,.11,-mark.distance,impactWidth,impactDepth,.34,PI/2)
 for(const side of [-1,1]){
 block(white,lateral+impactWidth*side,.139,-mark.distance,.52,.055,.15)
 block(white,lateral,.139,-mark.distance+impactDepth*side,.15,.055,.52)
 }
 }
 for(const item of run.items){
 const distance=item.distance
 if(distance>48||distance<-.15||(!item.kind&&item.look<0))continue
 const left=item.left+bend(distance)
 if(item.look>=0){
 const size=guests[item.look].scale
 const surprise=item.reaction?sin(PI*clamp((.95-item.reaction)/.29,0,1)):0
 const flee=item.angry&&item.flee&&!guests[item.look].counter?item.flee*clamp((.78-item.reaction)*6,0,1):0
 const wobble=item.stumble>0?sin(item.stumble*15)*.24:0
 const yaw=item===run.cart?.dog?1.16*clamp(run.cart.time/cartDuration*5-4,0,1):item.angry?flee*2.14:item.facing==='back'?PI:item.facing==='side'?item.direction*1.16:0
 shade(left,-distance,.71,.54)
 nest(left,abs(sin(item.phase))*(item.angry?.106:.042)+surprise*.32,-distance,size,yaw,()=>item.dog?dog3(item):visitor(item),surprise*-.24+flee*.09,surprise*.17+wobble)
 }
 if(item.kind){
 const lane=foodLane(item)+bend(distance)
 const height=snackHeight(item)
 const size=item.look>=0?.61:.94
 if(item.look<0){
 shade(lane,-distance,.54,.353)
 form('rim',white,lane,.045,-distance,.52,.52,.42,PI/2)
 }
 nest(lane,height,-distance,size,.29*sin(run.time*3+item.phase),()=>meal3(item.kind),0,.12*sin(item.phase+run.time*2.7))
 }
 }
 if(run.cart)nest(5.6+bend(8),0,-8,.85,-.42,stall3)
 }
 function rivalGull(rival){
 const {distance,height,side,carrying}=rival
 const lateral=rival.left+bend(distance)
 shade(lateral,-distance,.82,.31)
 nest(lateral,height,-distance,.73,side*(rival.exit?.72:.29),()=>{
 ball(white,0,0,0,.412,.374,.747)
 ball(white,0,.331,-.47,.412)
 tube('#1cd1b0',0,.16,-.385,.449,.2)
 ball('#ffab18',0,.212,-.892,.171,.097,.26)
 for(const wingSide of [-1,1]){
 ball(ink,wingSide*.372,.393,-.591,.057)
 ball(white,wingSide*.17,.07,.765,.235,.066,.55,0,wingSide*.34)
 nest(wingSide*.266,.08,0,1,0,()=>{
 ball('#d5eafa',wingSide*.72,.132,0,.94,.139,.39,0,0,wingSide*.12)
 for(let index=0;index<6;index++){
 ball(index>=4?ink:white,wingSide*(1.2+.169*index),.24,.08+index*.04,.206,.085,.441-index*.027,0,-wingSide*.48)
 }
 },0,wingSide*(.15+.38*sin(run.time*11)))
 }
 if(carrying)nest(0,-.22,-1.07,.72,0,()=>meal3('fries'))
 },rival.exit?.39:-.21,side*.15)
 }
 function gull(){
 const beat=sin(run.time*5.54)*.21+sin(run.time*11.08)*.041
 const bank=run.tilt,drop=run.dive
 const tone=run.hurt>0?'#ffbaa0':outfit===5?gold:white
 const cloth=costumes[outfit][1]
 const altitude=(portrait?2.63:1.94)-drop*(portrait?1.42:.93)+.08*sin(run.time*5.54)
 const forward=drop*2.54
 const lateral=run.left+bend(forward)+drop*clamp(run.aimX*.004,-.72,.72)
 shade(lateral,-forward,1.15,.42)
 nest(lateral,altitude,-forward,portrait?.88:1,-bank*.22,()=>{
 for(const side of [-1,1]){
 nest(side*.235,.099,0,1,-side*drop*.74,()=>{
 ball(tone,side*.65,.138,0,.823,.134,.41,0,0,side*.16)
 for(let index=0;index<8;index++){
 const along=1.07+index*.15
 const tip=index>=5
 const height=.24+(index-3)**2*.009
 ball(tip?'#203b5c':'#d4e6ef',side*along,height,.151-index*.032,.185,.061,.493-index*.016,0,side*(.18+index*.078),side*.13)
 ball(index===7?'#324968':tone,side*(along-.06),height+.047,-.034-index*.027,.196,.069,.306,0,side*.41,side*.11)
 }
 },0,side*beat*(1-drop*.87))
 ball('#ff9f19',side*.194,-.243,.65,.087,.063,.268,0,side*.2)
 ball(tone,side*.189,0,.735,.245,.069,.559,0,side*.27)
 }
 ball(tone,0,0,0,.414,.367,.732)
 ball(tone,0,.372,-.351,.42,.442,.414)
 ball('#ffac24',0,.312,-.781,.182,.11,.258)
 tube(cloth,0,.238,-.271,.43,.174)
 for(let index=0;index<10;index++)ball(cloth,.223+.064*index+.074*sin(index*.54+run.time*6),.35+.053*sin(index*.66+run.time*7),index*.11,.147,.056,.184)
 tube(ink,0,.496,-.35,.423,.10)
 for(const side of [-1,1]){
 ball(gold,side*.39,.486,-.50,.084,.135,.155)
 ball(blue,side*.424,.485,-.535,.065,.103,.117)
 }
 if(outfit===1)tube(ink,0,.55,-.35,.433,.149)
 if(outfit===2)ball(gold,0,.646,-.36,.481,.303,.451)
 if(outfit===3||outfit===4){
 tube(ink,0,.77,-.36,.552,.082)
 tube(ink,0,.93,-.36,.392,outfit===4?.58:.355)
 tube(red,0,.85,-.36,.402,.085)
 if(outfit===3)ball(white,0,.978,.02,.073)
 }
 if(outfit===5)for(let index=0;index<6;index++)form('cone',gold,.31*sin(index*PI/3),.89,-.36+.31*cos(index*PI/3),.173,.42,.174)
 },-drop*.19,-bank*.36)
 }
 function updateInstances(attribute,count){
 if(!count)return
 attribute.clearUpdateRanges()
 attribute.addUpdateRange(0,count*attribute.itemSize)
 attribute.needsUpdate=true
 }
 function frame3(){
 if(gl.isContextLost())return false
 for(const batch of Object.values(batches))batch.count=0
 softShadow.count=0
 lens()
 surroundings()
 for(const stroke of Object.values(strokes))stroke.count=0
 outlining=true
 actors()
 if(run.rival)rivalGull(run.rival)
 if(chase)gull()
 outlining=false
 for(const stroke of Object.values(strokes))updateInstances(stroke.instanceMatrix,stroke.count)
 for(const batch of Object.values(batches)){
 updateInstances(batch.instanceMatrix,batch.count)
 updateInstances(batch.instanceColor,batch.count)
 }
 updateInstances(softShadow.instanceMatrix,softShadow.count)
 renderer.render(scene,camera)
 
 return true
 }
 return {frame:frame3,project,dispose(){
 for(const shape of Object.values(forms))shape.dispose()
 for(const batch of [...Object.values(batches),...Object.values(strokes),softShadow])batch.dispose()
 scene.traverse(mesh=>{mesh.geometry?.dispose();mesh.material?.dispose()})
 bands.dispose()
 }}
}
function snackHeight(item){
 return item.look>=0?(1.25+.19*coverFood(item))*guests[item.look].scale:1.02+.112*sin(run.time*4+item.phase)+.8*sin((item.toss||0)*PI/.44)
}

function hud(){
 if(run.lesson){lessonHud();return}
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
 box(-81,29,162,9,'#406184',5);box(-81,29,162*(roundSeconds-run.time)/roundSeconds,9,run.time>=doubleStart?red:gold,4)
 oval(-52,-4,25,25,gold);oval(-52,-4,17,17,white)
 path('M-52 -15V-4L-42 2',null,ink,5);box(-61,-36,18,7,gold,2)
 label(String(secondsLeft()).padStart(2,'0'),20,-12,56,run.time<doubleStart?white:gold)
 if(run.time>=doubleStart||run.boost>0)label('×2',146,0,39,gold,ink,9)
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
 label(ranks[grade(run.score)].name,188,156,32,gold,ink,8)
 if(run.heat>=1)label('通缉 '+floor(run.heat)+' 星',187,260,31,red,white,7)
 if(run.power!=='fries'||run.triple)label(run.power!=='fries'?powers[run.power].label:'连发 ×'+run.triple,1320,145,31,gold,ink,8)
 if(run.hitNotice)hitBanner(800,180)
 else if(run.messageTime>0)label(run.notice,800,174,48,gold,ink,12)
 else if(run.toast>0||run.time<4)label(run.toast>0?run.headline:missions[run.challenge].text,800,165,34,white,ink,9)
 if(run.swoop&&!run.swoop.exit){
  const color=liftReady(run.swoop)?'#59fdb0':gold
  label(color===gold?'低空滑翔':'松手！',800,viewHeight-160,32,color,ink,8)
  box(635,viewHeight-128,330,22,ink,12)
  box(640,viewHeight-123,320*liftRemaining(run.swoop),12,color,6)
 }
 const bottom=viewHeight-58
 for(const [left,width,caption,action] of [[162,266,'A / D  转向'],[1030,358,'Shift  按住抢食',dive],[1340,226,'空格  投翔',fire],[435,190,'C  视角',switchCamera],[655,176,'P  暂停',pause]]){
  const over=action&&region(left-width/2,bottom-40,width,80,action)
  const base=action===dive?red:action===fire?(canThrow()?blue:'#617c93'):ink
  box(left-width/2,bottom-32,width,64,over?gold:base,26,white,4)
  label(caption,left,bottom-3,30,over?ink:white)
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
 if(pickup.count>1&&pickup===run.pickups[run.pickups.length-1]){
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
 ctx.beginPath()
 ctx.moveTo(side*edge,vertical*radius)
 ctx.lineTo(side*radius,vertical*radius)
 ctx.lineTo(side*radius,vertical*edge)
 paint(null,ink,13);paint(null,gold,7)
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

function paintSea(){
 run.aim=!isFeed&&canThrow()?planThrow():null
 world3D.frame()
 if(!isFeed){
 try{markers3()}catch(error){frameFault('M',error)}
 }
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

 if(!isFeed&&run.attack){
 if(run.attack.net)netWarning(run.attack)
 else group(viewWidth/2-800,viewHeight*.33-260,1,0,warning)
 }
}
let loaded=false,pending=false,saving=false,nextWrite=0,retries=0,disposed=false
async function restore(){
 try{
 const result=await dy.loadArchive()
 if(!result.ok){console.warn('读取存档失败',result.code);return}
 if(result.exist&&result.archive){
 const saved=JSON.parse(result.archive)
 if(saved.book&&Number.isFinite(saved.book.record)&&Array.isArray(saved.book.unlocked)){
 book={games:book.games+(saved.book.games||0),record:max(book.record,saved.book.record),unlocked:[...new Set([...book.unlocked,...saved.book.unlocked])]}
 best=book.record
 }
 if(!pending){
 learned=!!saved.learned
 vibrationOn=saved.vibration!==false
 effects.setLevel(saved.effectsLevel)
 if(costumes[saved.outfit]&&ranks[saved.outfit].min<=best)outfit=saved.outfit
 storage.camera=saved.chase!==false
 }
 }
 loaded=true
 if(pending)writeArchive()
 }catch(error){console.warn('存档暂不可用',error)}
}
function saveProgress(){
 if(!isFeed)storage.camera=chase
 retries=0
 pending=true
 writeArchive()
}
async function writeArchive(){
 if(!loaded||!pending||saving||disposed)return
 saving=true
 const delay=max(0,nextWrite-performance.now())
 if(delay)await new Promise(resolve=>setTimeout(resolve,delay))
 if(disposed)return
 pending=false;nextWrite=performance.now()+3200
 try{
 const result=await dy.saveArchive(JSON.stringify({book,learned,vibration:vibrationOn,effectsLevel:effects.level,outfit,chase:storage.camera!==false}))
 if(!result.ok)throw new Error(result.code+' '+(result.logid||''))
 retries=0
 }catch(error){
 console.warn('存档失败',error)
 if(!pending&&retries<2){
 pending=true
 retries++
 nextWrite=performance.now()+3200*retries
 }
 }
 saving=false
 if(pending)writeArchive()
}
let uiFrame={left:0,top:0,scale:1}
function board(width,height,top,scale,draw){
 const previous=uiFrame,oldHeight=viewHeight
 uiFrame={left:(viewWidth-width*scale)/2,top,scale}
 viewHeight=height
 try{group(uiFrame.left,top,scale,0,draw)}
 finally{viewHeight=oldHeight;uiFrame=previous}
}
function renderControls(){
 const previous=hotspots
 hotspots=[]
 try{drawControls()}catch(error){
 hotspots=previous
 throw error
 }
}
function drawControls(){
 const gap=32
 const width=min(viewWidth-2*gap,allowedWidth(safe.top,safe.top+200),allowedWidth(safe.bottom-265,safe.bottom))
 const scale=min(1,width/900,(safe.bottom-safe.top)/830)
 if(mode==='run'){
 const fit=min(1,(safe.bottom-safe.top)/900)
 board(1600,(safe.bottom-safe.top)/fit,safe.top,fit,hud)
 return
 }
 if(mode==='home'){
 board(900,800,(safe.top+safe.bottom)/2-400*scale,scale,()=>{
 box(30,0,840,800,ink,55,white,7)
 fries(450,111,1.06,.1)
 slogan(450,297)
 label('最高分  '+best,450,398,48,white)
 primary(450,545,'挑战60秒',start,1.4)
 for(const [left,title,action] of [[252,'荣誉册',openBook],[648,'飞行指南',help]]){
 region(left-150,670,300,108,action)
 label(title,left,720,49,white)
 }
 })
 return
 }
 if(mode==='end'){
 box(0,0,viewWidth,viewHeight,'#0826449f')
 const height=safe.bottom-safe.top
 const cardScale=min(height/1280,allowedWidth(safe.top,safe.bottom)/1000,(viewWidth-2*gap)/920)
 board(1000,1280,safe.top+(height-1280*cardScale)/2,cardScale,results)
 return
 }
 const menuScale=min((safe.bottom-safe.top)/915,width/(mode==='pause'||mode==='help'?780:1100))
 board(1600,900,(safe.top+safe.bottom-900*menuScale)/2,menuScale,()=>{
 if(mode==='book')collection()
 else panel()
 })
}
function position(event){
 const x=(event.clientX??event.x)*unit,y=(event.clientY??event.y)*unit
 return {x,y,valid:x>=0&&x<=viewWidth&&y>=0&&y<=viewHeight}
}
function press(point,id){
 pointerX=point.x;pointerY=point.y
 const over=underPointer()
 if(over){
 if(over.action===dive){
 if(run.hold)return
 dive()
 if(run.hold)divePointer=id
 }else over.action()
 return
 }
 if(mode==='run'&&!drag)drag={id,origin:pointerX,initial:run.left,goal:run.left}
}
function move(point,id){
 pointerX=point.x;pointerY=point.y
 if(!drag||drag.id!==id)return
 drag.goal=clamp(drag.initial+(point.x-drag.origin)/42,-5.65,3.75)
 if(run.lesson?.step===1&&abs(drag.goal-drag.initial)>.7)run.lesson.turn=Math.sign(drag.goal-drag.initial)
}
function release(id,cancelled){
 if(id===divePointer){if(cancelled)cancelDive();else endDive()}
 if(drag?.id===id)drag=null
 pointerX=-1
}
function cancel(){
 effects.stop()
 if(run)cancelDive()
 drag=null;pointerX=-1;keys.clear()
}
function mount(inFeed){
 isFeed=inFeed
 chase=inFeed||storage.camera!==false
 start(false)
 goHome()
}
export {pause}
export function keyboard(code,down){
 const shift=code==='ShiftLeft'||code==='ShiftRight'
 if(!down){
  if(keys.delete(code)&&shift&&!keys.has('ShiftLeft')&&!keys.has('ShiftRight')&&mode==='run'&&divePointer==null)endDive()
  return
 }
 if(keys.has(code))return
 if(code==='Enter'||code==='NumpadEnter'){
  if(mode==='home'||mode==='end'||mode==='help')start()
  else if(mode==='pause')pause()
  else if(mode==='run'&&run.lesson)finishLesson()
  return
 }
 if(code==='KeyP'&&(mode==='run'||mode==='pause')){pause();return}
 if(mode!=='run')return
 keys.add(code)
 if(shift&&!run.hold)dive()
 if(code==='Space')fire()
 if(code==='KeyC')switchCamera()
}
function advance(delta){
 if(mode!=='run')return
 const steps=Math.ceil(delta*60)
 const current=run
 for(let index=0;index<steps&&mode==='run'&&current===run;index++)update(delta/steps)
}
export {screenCanvas,resize,beginFrame,endFrame,dispose,font,restore,position,press,move,release,cancel,advance,paintSea,renderControls,mount,run,mode,viewHeight,safe,allowedWidth,box,label,fries,ink,white,gold,red,blue,group,primary,region,addItem,dive,endDive}
