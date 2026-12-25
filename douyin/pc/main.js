import * as game from './engine.js'
import * as effects from './effects.js'
import * as detail from './scenes/detail.js'
const ready=dy.deferFeedReady()
let frameId,last,reported=false,visible=false,scene
function resize(){game.resize(dy.getSafeArea?.(),scene)}
function tick(now){
 frameId=null
 if(!visible)return
 const delta=last==null?0:Math.min(.1,Math.max(0,(now-last)/1000))
 last=now
 try{
  game.beginFrame()
  detail.frame(delta)
  effects.syncMusic(game.mode==='run')
  game.endFrame()
  if(!reported){ready();reported=true}
 }catch(error){game.frameFault('PC',error)}
 if(visible)frameId=requestAnimationFrame(tick)
}
function suspend(){
 game.cancel()
 if(game.mode==='run')game.pause()
}
function change(state){
 if(!state.visible||scene==='detail'&&state.scene==='feed')suspend()
 scene=state.scene
 visible=state.visible
 last=null
 if(!visible){
  if(frameId!=null)cancelAnimationFrame(frameId)
  frameId=null
  return
 }
 resize()
 if(frameId==null)tick(performance.now())
}
function mouse(type,event){
 if(!visible||type==='pointerdown'&&event.button>0)return
 if(type==='pointerdown')effects.unlock()
 detail.input(type,game.position(event),1)
}
dy.onMouseDown(event=>mouse('pointerdown',event))
dy.onMouseUp(event=>mouse('pointerup',event))
dy.onMouseMove(event=>mouse('pointermove',event))
dy.onKeyDown(event=>{
 if(!visible||event.repeat||event.metaKey||event.altKey||event.ctrlKey)return
 effects.unlock()
 game.keyboard(event.code,true)
})
dy.onKeyUp(event=>game.keyboard(event.code,false))
window.addEventListener('blur',suspend)
window.addEventListener('resize',resize)
dy.onWindowResize?.(resize)
dy.onSafeAreaChange?.(resize)
game.restore()
game.font().catch(error=>console.warn('加载字体失败',error))
resize()
detail.mount()
dy.onLifecycleChange(change)
