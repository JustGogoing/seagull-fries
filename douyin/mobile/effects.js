const clips={
 dive:['audio/whoosh-5.mp3',.55],
 grab:['audio/gull-grin.mp3',.34],
 chuckle:['audio/gull-chuckle.mp3',.31],
 fire:['audio/pop-4.mp3',.37],
 hit:['audio/splash-4.mp3',.67],
 dog:['audio/dog-2.mp3',.82],
 cart:['audio/explosionCrunch_000.mp3',.54],
 guard:['audio/impactWood_heavy_002.mp3',.65],
 hurt:['audio/slap-1.mp3',.54],
 dodge:['audio/whoosh-2.mp3',.51],
 perfect:['audio/pluck_002.mp3',.8],
 alert:['audio/drop_003.mp3',.72],
 record:['audio/handleCoins2.mp3',.82]
}
const players=new Map()
const warned=new Set()
let unlocked=false
let music=null,playing=false,alternate=false
let nextCall=0
export let level=1

function warn(name,error){
 if(warned.has(name)||error?.name==='AbortError')return
 warned.add(name)
 console.warn('音效播放失败',name,error?.message||error?.name)
}
export function unlock(){
 if(unlocked)return
 unlocked=true
 try{
  music=new Audio('audio/boardwalk.mp3')
  music.loop=true
  music.volume=.17
  music.onerror=()=>warn('music',music.error)
 }catch(error){warn('music',error)}
 for(const [name,[url]] of Object.entries(clips)){
  try{
   const player=new Audio(url)
   player.onerror=()=>warn(name,player.error)
   players.set(name,player)
  }catch(error){warn(name,error)}
 }
}
export function syncMusic(active){
 if(!music||playing===active)return
 playing=active
 try{
  if(active)music.play()?.catch(error=>warn('music',error))
  else music.pause()
 }catch(error){warn('music',error)}
}
export function play(name){
 if(name==='grab'){
  const now=performance.now()
  if(now<nextCall)return
  nextCall=now+560
  alternate=!alternate
  if(!alternate)name='chuckle'
 }
 const player=players.get(name)
 if(!player)return
 try{
  player.volume=clips[name][1]*[.34,.68,1][level]
  if(player.currentTime>0)player.currentTime=0
  player.play()?.catch(error=>warn(name,error))
 }catch(error){warn(name,error)}
}
export function setLevel(value){
 if(value===0||value===1||value===2)level=value
}
export function stop(){
 nextCall=0
 syncMusic(false)
 for(const [name,player] of players){
  try{player.pause()}catch(error){warn(name,error)}
 }
}
export function dispose(){
 stop()
 music=null
 players.clear()
 unlocked=false
}
