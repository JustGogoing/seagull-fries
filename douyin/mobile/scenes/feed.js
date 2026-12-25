import * as game from '../engine.js'
let entry
export function mount(){
 game.mount(true)
 game.run.items=[]
 game.addItem(8,0,'fries')
 game.addItem(19,0,'fries')
 game.addItem(28,-2.1,'cream',1,'front')
}
export function frame(delta){
 const run=game.run
 game.advance(delta)
 const snacks=run.items.filter(item=>item.look<0&&item.kind)
 if(snacks.length<3)game.addItem(Math.max(10,...snacks.map(item=>item.distance+10)),0,'fries')
 if(!run.items.some(item=>item.look>=0&&item.distance>14))game.addItem(30,Math.sin(run.distance)>.1?2.4:-2.4,'burger',2,'front')
 game.paintSea()
 const top=game.safe.top+98
 const limit=Math.min(1,game.allowedWidth(top-94,top+108)/710)
 game.group(450,top,limit,0,()=>{
 game.slogan(0,0)
 if(run.stolen)game.label('抢到 '+run.stolen+' 份  ·  '+run.score+' 分',0,77,40,game.white,game.ink,10)
 })
 const bottom=game.safe.bottom-92
 const scale=Math.min(1.16,game.allowedWidth(bottom-87,bottom+87)/464)
 entry={left:450-222*scale,right:450+222*scale,top:bottom-58*scale,bottom:bottom+63*scale}
 game.primary(450,bottom,'挑战60秒',()=>{},scale)
}
export function input(type,point){
 if(type!=='click'||!point?.valid)return
 if(entry&&point.x>=entry.left&&point.x<=entry.right&&point.y>=entry.top&&point.y<=entry.bottom)return 'detail'
 if(game.run.swoop)return
 if(!game.run.items.some(item=>item.look<0&&item.distance>2.2&&item.distance<9))game.addItem(7,0,'fries')
 game.dive()
 game.endDive()
}
