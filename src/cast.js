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
 path('M-65 -35Q-96 4 -54 -8Q-35 -24 -17 -8T24 -9Q44 -19 58 -8Q95 1 67 -37Z','#74ce3c',ink,5)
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
function walker(item,left,top,size,held){
 const style=guests[item.look]
 const {hat,shirt,skin,hair}=style
 const upset=item.angry
 const profile=!upset&&item.facing==='side'
 const back=!upset&&item.facing==='back'
 const step=sin(item.phase)
 const bounce=abs(step)*5
 group(left,top,size*item.direction,0,()=>{
 for(const side of [-1,1]){
 group(side*12,-43,1,side*step*.57,()=>{
 box(-8,-5,16,42,skin,8,ink,4)
 box(-10,30,26,11,hat==='guard'?ink:'#ff763c',5,ink,4)
 })
 }
 ctx.translate(0,-bounce)
 box(-28,-57,56,28,hat==='cap'?'#ea4933':'#354770',8,ink,4)
 path('M-23 -102Q-30 -85 -34 -48Q-8 -42 34 -48L22 -102Z',shirt,ink,5)
 if(hat==='straw'||hat==='swim')box(-29,-70,58,10,white,1)
 if(hat==='guard'){box(-30,-57,60,8,ink);oval(13,-77,7,9,gold,ink,2)}
 if(hat==='bow'||hat==='bun')path('M-30 -64L-46 -36Q0 -24 46 -36L30 -64Z',shirt,ink,4)
 for(const side of [-1,1]){
 group(side*23,-85,1,upset?-side*2.52:held&&side===1?-1.58:side*(.34+step*.44),()=>{
 box(-9,-6,18,47,skin,9,ink,4)
 box(-11,-7,22,21,shirt,6,ink,3)
 })
 }
 if(hat==='bow')for(const side of [-1,1])oval(39*side,-117,18,26,hair,ink,4)
 if(hat==='bun')oval(-23,-170,22,23,hair,ink,4)
 oval(0,-125,46,43,back?hair:skin,ink,4)
 if(!back){
 path(profile?'M-42 -112Q-59 -158 -9 -169Q31 -174 44 -141L20 -152Q18 -129 -6 -124L-6 -109Z':'M-44 -124Q-49 -157 -18 -166Q32 -177 44 -126L23 -142L5 -133L9 -147Q-16 -132 -44 -124Z',hair,ink,3)
 if(profile)oval(-6,-114,10,10,skin,ink,3)
 for(const spot of profile?[28]:[-17,17]){
 if((hat==='cap'||hat==='swim')&&!upset){
 box(spot-16,-132,32,23,hat==='swim'?'#24c9e7':ink,10,ink,4)
 path('M'+(spot-10)+' -116l10 -11',null,white,4)
 }else oval(spot,-122,5,8,ink)
 if(upset)path('M'+spot*.42+' -130L'+spot*1.45+' -138',null,ink,5)
 }
 if(upset)oval(0,-101,13,9,red,ink,4)
 else path(profile?'M24 -105Q31 -98 38 -105':'M-9 -104Q0 -95 10 -104',null,ink,3)
 if(hat==='guard'&&!upset)oval(profile?26:0,-106,17,6,hair)
 }
 if(hat==='beret'){
 oval(-7,-165,54,22,'#ce423b',ink,4,-.15)
 oval(-17,-187,6,7,ink)
 for(const side of [-1,1])oval(side*17,-122,15,14,null,ink,4)
 }else if(hat==='straw'){
 oval(0,-155,62,11,'#ffbf49',ink,4);box(-35,-189,70,33,'#ffdc6a',14,ink,4);box(-35,-168,70,10,red,4)
 }else if(hat==='guard'||hat==='cap'){
 box(-42,-177,84,35,shirt,16,ink,4)
 if(!back){box(profile?-13:-43,-151,profile?75:86,12,hat==='guard'?ink:'#ffa02a',6,ink,4);oval(profile?26:0,-164,9,8,gold,ink,3)}
 }else if(hat==='bow'){
 path('M-17 -165L-48 -185L-53 -149Z M-18 -165L9 -185L16 -149Z',shirt,ink,4)
 oval(-18,-164,10,10,gold,ink,4)
 }else if(hat==='swim')path('M-46 -136Q0 -144 45 -136',null,'#28d6ee',7)
 if(back){
 box(-25,-98,50,47,hat==='guard'?ink:'#ea8839',14,ink,4)
 box(-17,-78,34,18,gold,5,ink,3)
 }
 if(held&&item.kind)snack(item.kind,65-14*coverFood(item),-95-12*coverFood(item),.59,-.15)
 },size)
}
function chaseBird(drop){
 const beat=sin(run.time*5.2)
 const bank=run.tilt
 const flash=run.hurt>0?sin(run.time*46)*.1:0
 const center=800+bank*60+drop*run.aimX
 const height=734+beat*7+drop*(run.aimY-46)
 const fur=run.hurt>0?'#ffd5bd':outfit===5?'#ffdf74':white
 oval(center,855,95+drop*25,14+drop*5,'#73513044')
 group(center,height,.78-.16*drop,bank*.17+flash,()=>{
 for(const side of [-1,1]){
 group(side*33,-1,side*(.525-.17*drop),side*(.24+beat*.13+drop*.58),wing,.42)
 }
 for(const side of [-1,1]){
 group(side*19,56,side,0,()=>{
 path('M-7 -15L-8 44L4 37L12 48L19 35L28 40L13 -12Z','#ff9d1c',ink,5)
 },1)
 }
 path('M-35 39L-68 88Q-42 105 -16 91Q0 111 16 91Q38 103 68 88L35 39Z','#bad6e8',ink,6)
 path('M-33 41L-54 80Q-26 85 0 73Q30 85 54 80L30 41Z',fur)
 oval(0,9,72,72,'#b7d4e9',ink,7)
 oval(0,-4,62,63,fur)
 path('M-46 -8Q-4 11 16 42Q40 76 103 75L83 95L109 116Q44 119 -4 62Q-37 27 -68 28Z',red,ink,6)
 path('M15 51Q48 91 96 82',null,'#ffab50',7)
 group(bank*21,-51,1,bank*.12,()=>{
 if(abs(bank)>.24)group(0,0,Math.sign(bank),0,()=>path('M32 -15Q79 -11 93 9L40 13Z',gold,ink,5),1)
 oval(0,0,64,57,'#c1def1',ink,7)
 path('M-59 -8Q-58 -41 -19 -51Q-6 -58 -32 -76Q-4 -79 12 -58L30 -77Q37 -60 29 -49Q55 -38 58 -8Q46 39 0 36Q-50 32 -59 -8Z',fur,ink,5)
 path('M-63 -18Q0 2 63 -18',null,ink,17)
 for(const side of [-1,1]){
 oval(59*side,-21,11,19,gold,ink,5,.2*side)
 oval(61*side,-23,5,10,'#28d9ff')
 }
 box(-15,-17,30,19,gold,5,ink,4)
 accessory(outfit)
 if(abs(bank)>.24)oval(Math.sign(bank)*49,-3,6,8,ink)
 path('M-58 25Q0 56 58 25Q72 32 61 48Q0 75 -61 48Q-72 32 -58 25Z',costumes[outfit][1],ink,5)
 path('M-47 40Q-14 54 26 46',null,'#ff9265',5)
 })
 })
}
