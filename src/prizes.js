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
try{
 const chosen=Number(localStorage.friesOutfit)
 if(costumes[chosen]&&ranks[chosen].min<=book.record)outfit=chosen
}catch{}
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
 try{localStorage.friesOutfit=outfit}catch{}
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
function saveCard(){
 const rank=ranks[grade(run.score)]
 const card=cached(1000,1260,()=>{
 ctx.drawImage(panorama,0,0,1600,900)
 ctx.drawImage(logo,25,-12,600,387)
 box(32,378,936,844,ink,54)
 box(32,358,936,844,'#fff6db',54,ink,12)
 medal(795,279,1.4,grade(run.score))
 label('海鸥通缉令',500,436,54,ink)
 label(rank.name,500,557,110,rank.color,ink,15)
 label(run.score+' 分',500,699,94,ink)
 label(rank.line,500,805,36,'#95432a')
 const details=['抢走食物 '+run.stolen+' 份','投翔命中 '+run.hits+' 次','躲避追捕 '+run.dodges+' 次','连锁恶作剧 '+run.chaos+' 次']
 details.forEach((text,index)=>label(text,277+index%2*435,907+floor(index/2)*84,39,ink))
 label(costumes[run.outfit][0]+'  /  '+(run.missionDone?'完成本局挑战':'海滨飞行 '+roundSeconds+' 秒'),500,1110,34,blue)
 box(0,0,1000,1260,texture)
 })
 const anchor=document.createElement('a')
 anchor.href=card.toDataURL('image/png')
 anchor.download='海鸥通缉令-'+rank.name+'-'+run.score+'.png'
 anchor.click()
}
