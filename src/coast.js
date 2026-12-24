function cloud(left,top,scale){
 group(left,top,scale,0,()=>{
 const outline='M-310 0Q-306 -20 -247 -24Q-231 -64 -182 -56Q-189 -109 -120 -108Q-143 -198 -57 -188Q-43 -277 41 -242Q120 -222 108 -138Q153 -148 175 -97Q243 -111 245 -45Q300 -45 331 -7Q-81 33 -310 0'
 path(outline,'#fffdf3')
 path('M-309 0Q-284 -25 -228 -21Q-159 -89 -88 -38Q-61 -105 36 -73Q46 -139 121 -101Q149 -126 175 -97Q230 -89 244 -44Q301 -42 326 -6Q23 11 -309 0','#c1e9fa')
 path('M-277 1Q-223 -16 -112 -7Q-84 -45 -36 -36Q-4 -49 35 -22Q106 -93 147 -46Q228 -66 262 -26Q194 -42 132 -3Z','#e2f6fa')
 for(let index=0;index<36;index++){
 const spot=rand()*620-310
 oval(spot,-9-rand()*38,15+rand()*60,rand()*8,'#fffefa80')
 }
 })
}
function tower(left,top,scale){
 group(left,top,scale,0,()=>{
 const border='#4c7390'
 path('M-39 0L-23 -144L24 -144L39 0Z','#fff7df',border,3)
 path('M-28 -101L28 -101L32 -61L-32 -61Z',red)
 path('M-35 -33L35 -33L39 0H-39Z',red)
 path('M10 -144L23 -144L38 -1L6 -1Z','#4f527c45')
 box(-32,-147,64,10,border,3)
 box(-23,-181,46,34,'#ffeaa3',2,border,4)
 box(6,-180,14,29,'#559eb9')
 path('M-34 -181L0 -205L34 -181Z',red,border,3)
 box(-2,-217,4,16,border)
 for(let index=0;index<3;index++)box(-9,-125+index*45,9,17,border,4)
 path('M-36 -145V-161H36V-145M-14 -161V-145M14 -161V-145',null,border,3)
 })
}
function palm(left,top,scale,angle){
 group(left,top,scale,angle,()=>{
 path('M-13 0Q-8 -110 13 -202L24 -202Q7 -106 16 0Z','#ab6443','#74453a',3)
 path('M-8 -3Q-6 -123 17 -199',null,'#efae67',5)
 for(let index=0;index<9;index++)box(1+index*index*.18-11,-12-index*20,20-index*.9,4,'#794734')
 for(let index=0;index<8;index++)group(19,-192,index%2?1:-1,(.75-floor(index/2)*.55)*(index%2?1:-1),()=>{
 path('M-3 0Q65 -78 143 2L102 -5L113 -15L86 -8L73 -5L71 -22L67 -6L35 2L41 -9L24 4Z',index<4?'#117b68':'#289848','#1f735c',3)
 path('M-2 -2Q55 -70 142 1Q79 -41 -2 -2',index<4?'#65be52':'#a7d74b')
 },1)
 })
}
function boat(left,top,scale){
 group(left,top,scale,-.04,()=>{
 path('M-50 -11L50 -11L30 2L-34 2Z','#b84935')
 path('M0 -18L-3 -115L-49 -18Z',white)
 path('M6 -18L6 -100Q41 -60 41 -19Z',gold)
 box(-2,-119,4,110,ink);path('M0 -118L25 -115L0 -108',red)
 oval(0,3,93,3,'#f4ffff')
 })
}
function landscape(isTitle){
 seed=777
 box(0,0,1600,900,grad(0,495,'#0876dc','#15b4f8','#72dbff','#fff6ce'))
 for(let index=0;index<55;index++)oval(rand()*1600,rand()*390,rand()*130,rand()*2,'#ffffff38',null,0,-.1)
 cloud(35,310,1.44);cloud(273,336,.6);cloud(709,383,.5);cloud(920,285,.32);cloud(1580,312,1.54);cloud(1180,370,.77)
 for(let count=0;count<2;count++){
 const left=count?680:-151
 const countHills=count?10:3
 for(let hill=0;hill<countHills;hill++){
 const center=left+hill*125
 const wide=115+rand()*125
 const high=32+rand()*70+max(0,center-920)*.23
 oval(center,493,wide,high,count?'#5caac2':'#60accd')
 for(let layer=0;layer<100;layer++){
 const offset=rand()*2-1
 const top=493-high*Math.sqrt(1-offset*offset)
 oval(center+offset*wide,top+rand()*66,rand()*26+5,6+rand()*11,layer%3?'#569ec0':'#77bbbe')
 }
 }
 }
 for(let index=0;index<500;index++){
 const pos=780+rand()*900
 const top=478-(pos-775)*(.04+rand()*.18)
 oval(pos,top,rand()*36+8,rand()*15+8,['#398c92','#5aa894','#83bb7d','#489479'][index%4])
 }
 for(let row=0;row<4;row++)for(let index=0;index<17;index++){
 const pos=845+index*48+rand()*12
 const top=444-(pos-845)*(.16-.038*row)+rand()*24
 const width=31+rand()*33
 box(pos,top,width,53,['#ffe6ae','#fff7dc','#f9ba76','#fffce5'][index%4])
 box(pos+width*.7,top,width*.3,49,'#b3c8cc')
 path('M'+(pos-5)+' '+top+'l10 -12h'+(width-3)+'l5 14Z',['#cb6155','#4a789a','#e28450'][index%3])
 for(let col=0;col<3;col++)box(pos+5+col*width*.27,top+8,6,11,'#51859e')
 }
 tower(isTitle?1410:1040,isTitle?379:442,isTitle?1.03:.89)
 for(let index=0;index<185;index++){
 const pos=820+rand()*855
 const peak=473-rand()*39-(pos-850)*.06
 oval(pos,peak,15+rand()*22,rand()*16+9,['#267c73','#328960','#6bac58','#8bbd52'][index%4])
 }
 box(0,467,1600,470,grad(467,900,'#268bd3','#13cce0','#54e6dd','#048ad4'))
 for(let index=0;index<900;index++){
 const pos=rand()*1600,depth=rand()
 oval(pos,468+depth*423,(10+rand()*73)*(.3+depth),.9+depth*2.3,['#a7fff595','#0079ae36','#ffffff80','#ffffffb0'][index%4],null,0,sin(pos)*.02)
 }
 for(let index=0;index<2;index++)boat(80+index*560,523-index*22,.65-index*.24)
 group(825,468,1,0,()=>{
 for(let index=0;index<24;index++){
 box(index*37,-3,8,34,'#6b5350')
 box(index*37-2,-28,6,28,'#845d4b')
 }
 box(-16,-10,900,15,'#9d6551');box(-16,-31,894,5,'#ffdc9d');box(-16,-11,900,5,'#ffb870')
 })
 if(isTitle){
 path('M1660 484Q739 490 1001 564C1212 664 808 634 685 752Q605 832 397 909H1630Z','#c0f8e5',white,17)
 path('M1650 486Q810 495 1072 565C1243 648 904 637 779 767Q708 844 514 909H1630Z',grad(498,870,'#ffebad','#ffdf89','#ffad53'),'#ffca72',35)
 for(let index=0;index<200;index++)oval(1210+rand()*430,514+rand()*388,rand()*9,rand()*3,'#d8873f59')
 palm(1530,551,1.34,.19);palm(1462,528,.78,-.21)
 parasol(1274,586,.61,'#15acc9');parasol(1571,704,1.43)
 person(1483,624,.48,false,'#da5252')
 parasol(1056,879,1.12,'#ff7245')
 for(const [left,top,size] of [[1372,853,1.22],[1200,737,.76],[895,861,.61]]){
 oval(left,top,60*size,9*size,'#ce744c75')
 person(left,top,size,true,left>1300?'#159ea8':left>1000?'#fa6346':'#5273b9')
 label('!',left+64*size,top-184*size,62*size,gold,ink,6)
 }
 for(let index=0;index<42;index++)spark(rand()*760,530+rand()*380,3+rand()*13)
 }
}
function drawTexture(){
 const paper=document.createElement('canvas')
 paper.width=paper.height=192
 const surface=paper.getContext('2d'),sheet=surface.createImageData(192,192)
 for(let pos=0;pos<sheet.data.length;pos+=4){
 const tint=rand()>.5?255:5
 sheet.data[pos]=sheet.data[pos+1]=sheet.data[pos+2]=tint
 sheet.data[pos+3]=rand()*17
 }
 surface.putImageData(sheet,0,0)
 return ctx.createPattern(paper,'repeat')
}
