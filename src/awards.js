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
try{
 const saved=JSON.parse(localStorage.gullAwardsV3)
 if(saved&&Array.isArray(saved.unlocked)&&Number.isFinite(saved.record))book=saved
}catch{}
function grade(score){return ranks.findLastIndex(entry=>entry.min<=score)}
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
 try{localStorage.gullAwardsV3=JSON.stringify(book)}catch{}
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
 box(0,0,1600,900,'#0826449f')
 for(let count=0;count<50;count++){
 const left=(count*457+sin(age*2+count)*70)%1660
 const top=(count*173+age*114)%973
 group(left,top,1,age*3+count,()=>box(-6,-12,13,27,[gold,red,white,'#68e6ed'][count%4],2))
 }
 box(325,100,950,703,ink,55)
 box(325,85,950,698,'#fff6db',55,ink,12)
 box(344,103,912,657,null,43,'#f6cd78',5)
 label(run.newBest?'新纪录！':'本局称号',800,101,71,gold,ink,15)
 medal(520,269,1.22+.04*sin(age*3),index)
 group(893,239,1,-.045,()=>{
 label(rank.name,0,4,90,ink,ink,17)
 label(rank.name,0,-4,90,rank.color,ink,13)
 })
 label(Math.round(run.score*min(1,age*1.7))+' 分',886,354,65,ink)
 label(rank.line,800,429,31,'#794325')
 const stats=[['抢食',run.stolen],['完美拉升',run.perfect],['最多连抢',run.chain],['成功闪避',run.dodges]]
 stats.forEach(([name,value],index)=>{
 const left=501+index*200
 label(name,left,493,26,'#55778d')
 label(value,left,539,40,ink)
 })
 label(next?'再拿 '+(next.min-run.score)+' 分晋级「'+next.name+'」':'最高称号已达成',800,600,31,blue)
 if(run.earned.length)label('新成就  '+run.earned.join(' · '),800,650,run.earned.length>3?21:26,'#ab4329')
 else label((run.missionDone?'挑战完成  ':'挑战未完成  ')+missions[run.challenge].text,800,650,26,ink)
 primary(800,750,'再来一局',start,.84)
 circleButton(1244,104,goHome,'close')
 const saving=region(656,816,288,75,saveCard)
 box(656,819,288,66,saving?gold:white,31,ink,6)
 label('保存通缉令',800,849,32,ink)
 region(339,696,222,73,openBook);label('荣誉册',450,727,34,ink)
 region(1040,696,217,73,goHome);label('回码头',1148,727,34,ink)
}
