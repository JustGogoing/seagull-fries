import * as game from './engine.js'
import * as effects from './effects.js'
import * as feed from './scenes/feed.js'
const ready=dy.deferFeedReady()
dy.setPreferredFramesPerSecond?.(60)
let snapshot,desired,active,detail,frameId,last,visible=false,reported=false,entering=false,destroyed=false
const canvas=game.screenCanvas
const subscription=dy.watchSafeArea(area=>{
 snapshot=area
 if(desired)game.resize(snapshot,desired)
})
function schedule(){
 if(!destroyed&&visible&&active&&frameId==null)frameId=requestAnimationFrame(tick)
}
function tick(now){
 frameId=null
 if(!visible||!active||destroyed)return
 const delta=last==null?0:Math.min(60,Math.max(0,(now-last)/1000))
 last=now
 let stage='B'
 try{
 game.beginFrame()
 stage='F'
 active.frame(delta)
 effects.syncMusic(game.mode==='run')
 stage='H'
 game.endFrame()
 if(!reported){
 ready()
 reported=true
 }
 }catch(error){
 game.frameFault(stage,error)
 }finally{schedule()}
}
function change(state){
 desired=state.scene||'feed'
 visible=state.visible
 if(!visible){
 game.cancel()
 if(frameId!=null)cancelAnimationFrame(frameId)
 frameId=null;last=null
 return
 }
 const next=desired==='detail'?detail:feed
 game.resize(snapshot,desired)
 if(!next){
 active=null
 import('./scenes/detail.js').then(module=>{
 detail=module
 if(visible&&desired==='detail')change({scene:'detail',visible:true})
 }).catch(error=>console.error('加载详情失败',error))
 return
 }
 if(next!==active){
 game.cancel()
 active=next
 active.mount()
 last=null
 }
 if(frameId==null)tick(performance.now())
}
for(const type of ['pointerdown','pointerup','pointermove','pointercancel','click']){
 canvas.addEventListener(type,event=>{
 if(!visible||!active)return
 const point=game.position(event)
 if(point?.valid&&type===(active===feed?'click':'pointerdown'))effects.unlock()
 const result=active.input(type,point,event.pointerId)
 if(point?.valid&&game.mode==='run')effects.syncMusic(true)
 if(result==='detail'&&!entering&&active===feed){
 entering=true
 dy.enterDetail().catch(error=>console.warn('未进入详情',error)).finally(()=>{entering=false})
 }
 })
}
window.addEventListener('resize',()=>{
 if(!subscription.supportsChanges)snapshot=dy.refreshSafeArea()
 if(desired)game.resize(snapshot,desired)
})
window.addEventListener('pagehide',event=>{
 if(event.persisted)return
 destroyed=true
 subscription.unsubscribe()
 if(frameId!=null)cancelAnimationFrame(frameId)
 game.dispose()
 effects.dispose()
 dy.disposePlatform?.({sceneOnly:false})
})
game.restore()
game.font().catch(error=>console.warn('加载字体失败',error))
dy.onLifecycleChange(change)
