const ink='#112e50',white='#fffef4',gold='#ffcb30',blue='#126bb4',red='#ff5034'
const {sin,cos,PI,min,max,abs,floor,round,random,hypot}=Math
const tau=2*PI
const clamp=(value,low,high)=>min(high,max(low,value))
let seed=371
function rand(){seed=seed*16807%2147483647;return seed/2147483647}
function group(left,top,size,angle,draw,vertical=size){
 ctx.save();ctx.translate(left,top);ctx.rotate(angle);ctx.scale(size,vertical);draw();ctx.restore()
}
function paint(shape,color,stroke,width){
 if(color){ctx.fillStyle=color;ctx.fill(shape)}
 if(stroke){ctx.lineWidth=width;ctx.strokeStyle=stroke;ctx.stroke(shape)}
}
const shapeCache=new Map()
function path(data,color,stroke,width=4){
 if(data.includes('.')){paint(new Path2D(data),color,stroke,width);return}
 if(!shapeCache.has(data)){
 if(shapeCache.size>=384)shapeCache.clear()
 shapeCache.set(data,new Path2D(data))
 }
 paint(shapeCache.get(data),color,stroke,width)
}
function box(left,top,width,height,color,radius=0,stroke,line=4){
 const shape=new Path2D();shape.roundRect(left,top,width,height,radius);paint(shape,color,stroke,line)
}
function oval(left,top,radius,height,color,stroke,line=4,angle=0){
 const shape=new Path2D();shape.ellipse(left,top,radius,height,angle,0,tau);paint(shape,color,stroke,line)
}
function grad(top,bottom,...colors){
 const fill=ctx.createLinearGradient(0,top,0,bottom)
 colors.forEach((color,index)=>fill.addColorStop(index/(colors.length-1),color));return fill
}
function label(str,left,top,size,color=white,stroke,width=6,align='center',face='Heavy'){
 ctx.font='900 '+size+'px '+face+', "PingFang SC", "Microsoft YaHei", sans-serif'
 ctx.textAlign=align;ctx.textBaseline='middle'
 if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.strokeText(str,left,top)}
 ctx.fillStyle=color;ctx.fillText(str,left,top)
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
function hero(now){
 group(1092,398+sin(now*2.5)*11,1,.035*sin(now*2.5),()=>{
 group(-24,-20,-.74,.37+sin(now*3)*.046,wing,.78)
 path('M110 58Q237 40 332 57Q377 72 302 86Q356 99 302 114Q247 120 164 108Z',white,ink,7)
 path('M123 91Q192 145 248 115L292 126L268 132L285 148Q249 145 218 159L125 127Z','#ffad25',ink,7)
 path('M-92 -91Q84 -143 250 53Q158 214 -62 140Q-163 95 -92 -91Z','#b9d8ec',ink,8)
 path('M-87 -70Q22 -114 223 50Q179 101 118 111Q-32 143 -100 68Z',white)
 group(119,-7,1.03,-.024+sin(now*3+.3)*.055,wing)
 path('M44 29C151 -6 210 76 300 30Q369 -6 481 32L407 54L439 86Q353 45 308 78C212 148 108 59 33 88Z','#fe4233',ink,8)
 path('M124 40Q223 104 307 56Q360 21 417 34Q341 20 295 49Q225 91 124 40','#ff9364')
 path('M159 64Q228 109 311 66Q240 148 159 64','#bf2540')
 path('M-96 60Q51 102 98 -19Q178 3 106 96Q32 181 -95 118Z','#cf2635',ink,9)
 path('M-104 71Q41 123 99 -12Q134 -2 121 32Q63 154 -98 107Z','#ff4934')
 path('M27 117Q97 89 119 6',null,'#ff9c63',7)
 path('M-198 -52Q-191 -154 -79 -168Q-59 -201 -109 -229Q-65 -239 -23 -201Q-29 -235 -3 -244Q6 -201 24 -194Q61 -224 99 -197Q57 -171 68 -145C162 -32 98 92 -39 113C-150 129 -238 74 -198 -52Z','#c0dcec',ink,9)
 path('M-194 -48Q-179 -150 -72 -162Q-51 -199 -99 -227Q-67 -229 -12 -188Q-18 -217 -6 -232Q10 -189 24 -188Q60 -216 89 -197Q45 -175 61 -144C121 -54 73 58 -61 78Q-244 94 -194 -48Z',white)
 path('M-210 -54Q-156 -151 -29 -135L91 -92L99 -53Q5 -125 -204 -20Z','#244063',ink,7)
 group(-64,-122,1,-.2,()=>{
 for(const side of [-1,1])group(side*67,0,side,0,()=>{
 oval(0,0,65,55,'#ee7822',ink,8);oval(0,-6,61,50,'#ffcf37',ink,5)
 oval(0,-6,48,39,grad(-46,33,'#233862','#147fb4','#54eaf0'),ink,7)
 path('M-42 -12Q-36 -42 7 -41L-30 1M19 -38L29 -32L-9 7L-21 6Z','#e7ffff')
 path('M-22 23Q6 38 34 11',null,'#b9ffff',5)
 },1)
 box(-14,-13,28,24,gold,9,ink,5)
 })
 oval(-167,-5,12,23,ink,null,0,.05);oval(-49,1,17,30,ink,null,0,.18)
 oval(-171,-12,4,6,white);oval(-54,-9,6,9,white)
 path('M-190 -44L-146 -29M-77 -26L-25 -39',null,ink,11)
 oval(3,33,26,12,'#ff9e88',null,0,-.25)
 path('M-14 26L-20 41M-2 25L-7 40M10 24L6 38',null,'#f47762',3)
 path('M-190 20Q-150 -2 -81 36Q-40 27 -76 62Q-164 155 -212 83Z','#e57519',ink,8)
 path('M-194 50L-91 47Q-151 110 -199 83Z','#952832')
 chip(-162,63,1.76,.26)
 path('M-192 15Q-157 -2 -100 30Q-82 40 -65 35Q-85 65 -157 55Q-222 42 -264 66Q-257 36 -192 15Z','#ffbe19',ink,8)
 path('M-247 51Q-170 -2 -111 31Q-194 20 -247 51','#fff293')
 oval(-179,25,7,3,'#a75118',null,0,-.26)
 })
}
function parasol(left,top,scale,shade=red){
 group(left,top,scale,-.11,()=>{
 box(-3,-114,6,116,'#a2614d',2)
 path('M-106 -78Q-81 -136 -2 -147Q82 -139 106 -78Q89 -59 69 -77Q45 -53 1 -73Q-34 -53 -66 -78Q-97 -58 -106 -78Z',shade,'#743e3e',3)
 path('M-66 -78Q-55 -130 -3 -146Q-32 -116 1 -73Q-34 -53 -66 -78M69 -77Q50 -132 0 -146Q79 -133 105 -78Q89 -59 69 -77',white)
 path('M-103 -77Q-86 -88 -66 -78Q-39 -96 1 -73Q29 -96 69 -77Q92 -91 104 -79Q90 -64 69 -77Q45 -54 1 -73Q-34 -53 -66 -78Q-97 -59 -103 -77','#69285240')
 oval(0,-147,5,6,'#edc16c')
 })
}
function person(left,top,scale,angry=false,shirt='#159ea8'){
 group(left,top,scale,0,()=>{
 const skin='#ffbd82'
 for(const side of [-1,1])group(0,0,side,0,()=>{
 box(5,-33,16,30,skin,7,ink,3);box(5,-9,24,10,'#554268',5,ink,3)
 path(angry?'M25 -74Q40 -85 53 -112Q74 -123 68 -101L44 -62Q27 -49 25 -74Z':'M24 -82Q47 -72 48 -44Q35 -25 30 -47L16 -69Z',skin,ink,4)
 },1)
 box(-29,-54,58,30,'#364771',7,ink,4)
 path('M-17 -93Q-46 -83 -44 -65L-33 -61L-34 -39Q-1 -34 33 -39L32 -61L44 -65Q43 -84 16 -93Z',shirt,ink,4)
 path('M-31 -58L31 -58L31 -49L-31 -49Z',white)
 oval(0,-114,46,39,skin,ink,4)
 path('M-39 -127Q-38 -173 1 -162Q44 -157 44 -120Q21 -120 11 -138Q-10 -117 -39 -127Z','#643a38',ink,4)
 for(const side of [-1,1])group(0,0,side,0,()=>{
 oval(16,-113,5,8,ink);oval(30,-102,8,4,'#ff856d')
 if(angry)path('M7 -121L24 -128',null,ink,5)
 },1)
 if(angry)oval(0,-94,11,10,'#a62e33',ink,3)
 else path('M-7 -99Q0 -94 7 -99',null,ink,3)
 oval(0,-141,58,10,'#ffce53',ink,4)
 path('M-35 -146Q-35 -182 0 -180Q33 -179 35 -146Z','#ffdf74',ink,4)
 box(-33,-154,66,10,red,2)
 })
}
