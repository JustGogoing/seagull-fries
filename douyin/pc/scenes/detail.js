import * as game from '../engine.js'
export function mount(){game.mount(false)}
export function frame(delta){
 game.advance(delta)
 try{game.paintSea()}catch(error){game.frameFault('V',error)}
 game.renderControls()
}
export function input(type,point,id){
 if(type==='pointerup'||type==='pointercancel')game.release(id,type==='pointercancel')
 else if(point?.valid){
 if(type==='pointerdown')game.press(point,id)
 if(type==='pointermove')game.move(point,id)
 }
}
