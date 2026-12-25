import * as THREE from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
let world3D=null
function harbor(){
 const surface=document.createElement('canvas')
 const gl=surface.getContext('webgl2',{antialias:true,alpha:false,powerPreference:'high-performance'})
 if(!gl)return null
 const renderer=new THREE.WebGLRenderer({canvas:surface,context:gl,alpha:false,antialias:true})
 surface.addEventListener('webglcontextlost',event=>event.preventDefault())
 const scene=new THREE.Scene()
 const camera=new THREE.PerspectiveCamera(54,16/9,.08,230)
 const vector=new THREE.Vector3()
 const matrix=new THREE.Matrix4(),part=new THREE.Object3D()
 const colors=new Map()
 function tint(color){
 if(!colors.has(color))colors.set(color,new THREE.Color(color))
 return colors.get(color)
 }
 const forms={
 round:new THREE.SphereGeometry(1,18,12),
 puff:new THREE.SphereGeometry(1,10,7),
 brick:new THREE.BoxGeometry(),
 soft:new RoundedBoxGeometry(1,1,1,2,.14),
 pole:new THREE.CylinderGeometry(1,1,1,18),
 flare:new THREE.CylinderGeometry(1,.7,1,20),
 cone:new THREE.ConeGeometry(1,1,18),
 tile:new THREE.CylinderGeometry(1,1,1,6),
 rim:new THREE.TorusGeometry(1,.105,7,30),
 stripe:new THREE.CylinderGeometry(.025,1,1,6,1,false,0,PI/4)
 }
 const batches={},strokes={}
 let outlining=false
 const contour=new THREE.ShaderMaterial({
 side:THREE.BackSide,
 vertexShader:`
 void main(){
 mat4 combined=modelViewMatrix*instanceMatrix;
 vec3 normalEye=normalize(transpose(inverse(mat3(combined)))*normal);
 vec4 clip=projectionMatrix*combined*vec4(position,1.);
 clip.xy+=normalize(normalEye.xy+vec2(.00001))*.004*min(clip.w,7.)*vec2(projectionMatrix[0][0]/projectionMatrix[1][1],1.);
 gl_Position=clip;
 }`,
 fragmentShader:'void main(){gl_FragColor=vec4(.06,.15,.25,1.);}'
 })
 const paint3=new THREE.MeshStandardMaterial({roughness:1})
 const ramp=new Uint8Array([50,136,218,254])
 const bands=new THREE.DataTexture(ramp,4,1,THREE.RedFormat)
 bands.magFilter=bands.minFilter=THREE.NearestFilter;bands.needsUpdate=true
 const toon=new THREE.MeshToonMaterial({gradientMap:bands})
 const skyLight=new THREE.HemisphereLight(0xfffafa,0x92b7fa,1.61)
 const sunlight=new THREE.DirectionalLight(0xfff4d9,1.66)
 sunlight.position.set(-5,10,4)
 scene.add(skyLight,sunlight)
 scene.fog=new THREE.FogExp2(0xb6ecff,.0115)
 let frameParent=new THREE.Matrix4()
 const hierarchy=Array.from({length:11},()=>new THREE.Matrix4())
 let stack=0
 function pose(left,up,depth,width,height,length,pitch,yaw,roll){
 part.position.set(left,up,depth)
 part.rotation.set(pitch,yaw,roll,'YXZ')
 part.scale.set(width,height,length)
 part.updateMatrix()
 return part.matrix
 }
 function nest(left,up,depth,size,yaw,draw,pitch=0,roll=0){
 const parent=frameParent
 frameParent=hierarchy[stack++].multiplyMatrices(parent,pose(left,up,depth,size,size,size,pitch,yaw,roll))
 draw()
 frameParent=parent;stack--
 }
 function form(shape,color,left,up,depth,width,height,length,pitch=0,yaw=0,roll=0){
 let batch=batches[shape]
 if(!batch){
 const material=shape==='brick'||shape==='puff'?paint3:toon
 batch=new THREE.InstancedMesh(forms[shape],material,shape==='brick'||shape==='puff'?960:450)
 batch.frustumCulled=false;batch.count=0
 batch.instanceMatrix.setUsage(THREE.DynamicDrawUsage)
 batches[shape]=batch;scene.add(batch)
 }
 const index=batch.count++
 matrix.multiplyMatrices(frameParent,pose(left,up,depth,width,height,length,pitch,yaw,roll))
 batch.setMatrixAt(index,matrix)
 batch.setColorAt(index,tint(color))
 if(outlining&&Math.max(width,height,length)>.19){
 let stroke=strokes[shape]
 if(!stroke){
 stroke=new THREE.InstancedMesh(forms[shape],contour,280)
 stroke.count=0;stroke.frustumCulled=false
 strokes[shape]=stroke;scene.add(stroke)
 }
 if(stroke.count<280)stroke.setMatrixAt(stroke.count++,matrix)
 }
 }
 function ball(color,left,up,depth,width,height=width,length=width,pitch=0,yaw=0,roll=0){
 form('round',color,left,up,depth,width,height,length,pitch,yaw,roll)
 }
 function block(color,left,up,depth,width,height,length,pitch=0,yaw=0,roll=0){
 form('brick',color,left,up,depth,width,height,length,pitch,yaw,roll)
 }
 function tube(color,left,up,depth,radius,height,pitch=0,roll=0){
 form('pole',color,left,up,depth,radius,height,radius,pitch,0,roll)
 }
 const softShadow=new THREE.InstancedMesh(new THREE.CircleGeometry(1,26),new THREE.MeshBasicMaterial({color:0x643e52,transparent:true,opacity:.22,depthWrite:false}),100)
 softShadow.frustumCulled=false;scene.add(softShadow)
 function shade(left,depth,width,length,up=.028){
 softShadow.setMatrixAt(softShadow.count++,pose(left,up,depth,width,length,1,-PI/2,0,0))
 }
 const uniforms={scroll:{value:0},clock:{value:0},sunset:{value:0},angle:{value:0}}
 const sea=new THREE.Mesh(new THREE.PlaneGeometry(420,235),new THREE.ShaderMaterial({
 uniforms,vertexShader:`
 varying vec3 pos;
 void main(){
 pos=(modelMatrix*vec4(position,1.)).xyz;
 gl_Position=projectionMatrix*viewMatrix*vec4(pos,1.);
 }`,
 fragmentShader:`
 varying vec3 pos;
 uniform float scroll,clock,sunset,angle;
 float hash(vec2 spot){return fract(sin(dot(spot,vec2(127.1,311.7)))*43758.545);}
 void main(){
 float along=scroll-pos.z;
 float bend=-.00255*pos.z*pos.z+sin(along*.052)*1.55-sin(scroll*.052)*1.55+pos.z*angle;
 float across=pos.x-bend+3.92;
 float edge=across+.31*sin(along*.57+clock*1.7)+.1*sin(along*1.79-clock)+.27*sin(clock*2.1);
 vec2 uv=vec2(across,along);
 float foam=sin(5.*edge+clock*3.+sin(along*2.))+.5*sin(along*4.+clock);
 float wave=sin(along*3.+sin(across*2.5+clock)+clock*2.)+.42*sin(across*6.+along*4.-clock*2.);
 float grain=hash(floor(uv*32.));
 vec3 ocean=mix(vec3(.0,.41,.78),vec3(.04,.84,.85),smoothstep(-24.,-.7,edge));
 ocean=mix(ocean,vec3(.57,.99,.91),smoothstep(-3.,0.,edge));
 ocean+=vec3(.11,.10,.1)*smoothstep(.79,.91,wave);
 ocean+=vec3(.45,.39,.39)*smoothstep(1.29,1.39,wave);
 float streak=sin(2.5*along+sin(4.*across));
 vec3 sand=mix(vec3(.93,.68,.38),vec3(1.,.865,.55),smoothstep(.24,1.4,edge));
 sand+=grain*.027+.018*streak;
 vec3 color=mix(ocean,sand,smoothstep(.0,.13,edge));
 color=mix(color,vec3(.99,1.,.96),1.-smoothstep(.105,.16,abs(edge)));
 color=mix(color,vec3(.98,1.,.94),smoothstep(1.,1.18,foam)*smoothstep(-1.5,-.2,edge)*step(edge,0.));
 color=mix(color,vec3(.74,.92,.99),smoothstep(41.,110.,length(pos)));
 color=mix(color,color*vec3(1.12,.78,.68)+vec3(.12,.04,.04),sunset);
 gl_FragColor=vec4(color,1.);
 }`
 }))
 sea.rotation.x=-PI/2;sea.position.z=-102;scene.add(sea)
 const sky=new THREE.Mesh(new THREE.SphereGeometry(170,32,24),new THREE.ShaderMaterial({
 side:THREE.BackSide,depthWrite:false,uniforms,
 vertexShader:`varying vec3 dir;void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`varying vec3 dir;uniform float clock,sunset;
 void main(){
 vec3 ray=normalize(dir);
 float height=clamp(ray.y*1.62,0.,1.);
 vec3 day=mix(vec3(.79,.94,1.),vec3(.02,.51,.96),pow(height,.63));
 vec3 dusk=mix(vec3(1.,.68,.39),vec3(.45,.27,.66),height);
 vec3 color=mix(day,dusk,sunset);
 float sun=length(ray.xy-vec2(-.23,.24-.14*sunset));
 color+=vec3(.7,.49,.23)*pow(max(0.,1.-sun*3.),3.);
 color=mix(color,vec3(1.,1.,.85),1.-smoothstep(.047,.049,sun));
 gl_FragColor=vec4(color,1.);
 }`
 }))
 scene.add(sky)
 function bend(distance){
 return -.00255*distance*distance+sin((run.distance+distance)*.052)*1.55-sin(run.distance*.052)*1.55-distance*uniforms.angle.value
 }
 function project(distance,lane,height=0){
 vector.set(lane+bend(distance),height,-distance).project(camera)
 return {x:(vector.x+1)*viewWidth/2,y:(1-vector.y)*viewHeight/2,size:clamp(9/(distance+camera.position.z),.1,1.65)}
 }
 let lastWidth=0,lastHeight=0
 function lens(){
 const aspect=viewWidth/viewHeight
 if(lastWidth!==viewWidth||lastHeight!==viewHeight){
 lastWidth=viewWidth;lastHeight=viewHeight
 const scale=min(1,Math.sqrt(1430000/(viewWidth*viewHeight)),max(.6,innerWidth*devicePixelRatio/viewWidth))
 renderer.setSize(round(viewWidth*scale),round(viewHeight*scale),false)
 }
 camera.aspect=aspect
 camera.fov=(portrait?clamp(73+(0.65-aspect)*30,64,82):55)+run.dive*6+(chase?0:7)
 camera.updateProjectionMatrix()
 const height=chase?(portrait?7.55:5.9)-run.dive*1.85:3.55-run.dive*1.48
 const offset=chase?(portrait?9.9:7.95):1.25
 camera.position.set(run.left-run.tilt*.49,height,offset)
 camera.rotation.set(chase?-(portrait?.30:.245)+.025*run.dive:-.285-.07*run.dive,-run.tilt*.042,-run.tilt*.061,'YXZ')
 camera.updateMatrixWorld()
 const night=clamp((run.time-sunsetStart)/8,0,1)
 uniforms.clock.value=run.time;uniforms.scroll.value=run.distance
 uniforms.angle.value=.0806*cos(run.distance*.052)
 uniforms.sunset.value=night
 skyLight.color.copy(tint(0xfffaff)).lerp(tint(0xffc1ae),night)
 sunlight.color.copy(tint(0xfff4de)).lerp(tint(0xffab68),night)
 scene.fog.color.copy(tint(0xb6ecff)).lerp(tint(0xffbd8b),night)
 }
 function palm3(){
 for(let joint=0;joint<7;joint++){
 form('flare',joint%2?'#9b5134':'#be7640',joint*joint*.015,.42+joint*.69,0,.18,.86,.18,0,0,-joint*.037)
 }
 for(let leaf=0;leaf<9;leaf++){
 nest(.65,4.78,0,1,leaf*.71,()=>{
 const tone=['#37a641','#158e5d','#83c93c'][leaf%3]
 const high=leaf%2*.36
 for(let segment=0;segment<4;segment++){
 const place=segment*.52
 form('puff',tone,place+.27,.23+place*(.83+high)-.58*place*place,0,.51,.094,.49-place*.18,0,0,.91+high-segment*.5)
 }
 })
 }
 for(const side of [-1,1])ball('#834629',.63+side*.21,4.68,.19,.22)
 }
 function umbrella3(color){
 tube('#b07442',0,1.17,0,.048,2.34)
 for(let slice=0;slice<8;slice++){
 const tone=slice%2?white:color
 form('stripe',tone,0,2.27,0,1.7,.64,1.7,0,slice*PI/4)
 const angle=(slice+.5)*PI/4
 form('puff',tone,1.52*sin(angle),1.94,1.52*cos(angle),.646,.174,.115,0,angle)
 }
 ball(gold,0,2.62,0,.11)
 }
 function stall3(){
 block('#f29941',0,.71,0,3.35,1.4,1.76)
 block('#9a4f2b',0,1.39,0,3.66,.17,2)
 for(const side of [-1,1]){
 block('#7f4528',side*1.56,2.2,.18,.13,2.9,.13)
 tube(ink,side*1.14,.39,.9,.43,.19,PI/2)
 tube(gold,side*1.14,.39,1.02,.25,.13,PI/2)
 }
 for(let panel=0;panel<9;panel++){
 const tone=panel%2===0?red:white
 block(tone,(panel-4)*.43,3.43,0,.436,.15,2.6,.32)
 ball(tone,(panel-4)*.43,2.99,1.21,.22,.23,.11)
 }
 for(const side of [-1,0,1])nest(side*.87,1.79,.68,.51,0,()=>meal3(side===0?'burger':'fries'))
 }
 function yacht3(){
 form('soft',white,0,1,0,13,1.9,4)
 block(blue,0,.73,0,12.8,.4,4.05)
 form('soft',white,-.65,2.74,0,8,2.3,3.45)
 block('#1d5779',-.65,3.03,0,7.86,1.12,3.55)
 for(let count=-3;count<=2;count++)block(white,count*1.31,3,1.81,.16,1.18,.06)
 tube(ink,-1.52,5.55,0,.064,3.6)
 block(red,-.51,6.58,0,1.95,1.16,.07,0,.25)
 }
 function surroundings(){
 const time=run.time,scroll=run.distance
 for(let count=0;count<11;count++){
 const distance=42+12*sin(count*7)
 const lateral=(count-5)*13
 for(let lump=0;lump<4;lump++){
 form('puff','#fffef0',lateral+sin(time*.036)*5+lump*2.3,13+sin(count*12)*3+sin(lump*1.7),-distance,3.7,1.46+sin(count+lump)*.85,3.5)
 }
 }
 for(let index=0;index<18;index++){
 const distance=(index*8+144-scroll%144)%144-11
 const lane=bend(distance)+25+sin(index*8)*4
 form('puff',index%2?'#64aa63':'#389974',lane,-2,-distance,10,8+5*sin(index*.8)**2,9)
 const front=lane-10
 const height=4+sin(index*12)*1.7
 block(index%2?'#fff3bb':'#fff8e9',front,height/2,-distance,5,height,6.2)
 block(index%3?'#e05c34':'#128ba2',front,height,-distance,5.6,.51,6.66)
 for(let bay=-1;bay<=1;bay++){
 block('#3c8299',front-2.52,height-.99,-distance+bay*1.83,.08,1.07,1)
 block('#347a95',front+bay*1.57,height-.99,-distance+3.13,.91,1.07,.08)
 }
 for(let bush=0;bush<4;bush++)form('puff',bush%2?'#63b349':'#369454',front-3.7,.16,-distance+2*bush,1.4,1.2,1.55)
 }
 const beacon=(130-scroll%140+140)%140-12
 nest(bend(beacon)+9.85,0,-beacon,1,0,()=>{
 for(let level=0;level<5;level++)tube(level%2?red:white,0,level*2+1,0,1.75-.14*level,2.03)
 tube(ink,0,10,0,1.54,.26)
 tube(gold,0,10.96,0,.89,1.85)
 form('cone',red,0,12.51,0,1.55,1.73,1.55)
 tube(ink,0,13.47,0,.06,1.46)
 for(let level=1;level<5;level++)block(ink,-1.75+.14*level,level*2+.85,0,.085,1.05,.56)
 })
 for(let index=0;index<8;index++){
 const distance=(index*16+128-scroll%128)%128-9
 const left=bend(distance)+6.5+index%3
 const stall=run.zone===2&&index%2===0
 shade(left,-distance,1.87,1.35)
 nest(left,0,-distance,1,-.65,()=>{
 if(stall)stall3()
 else if(index%3===0)palm3()
 else if(run.zone===1){
 for(const side of [-1,1]){
 ball(side>0?red:blue,side*.68,1.23,0,.47,1.57,.14,0,0,-side*.24)
 ball(white,side*.68,1.23,.12,.09,1,.047,0,0,-side*.24)
 }
 }else if(run.zone!==3){
 umbrella3(index%2?'#ff5235':'#16b6c4')
 block(index%2?'#ff8762':'#239bac',0,.019,.6,1.18,.034,2.42)
 }
 })
 }
 if(run.zone>=3){
 for(let plank=0;plank<74;plank++){
 const distance=(plank*.87+64.38-scroll%64.38)%64.38-9
 const lateral=bend(distance)+6.88
 block(plank%2?'#bb7951':'#d79c62',lateral,.13,-distance,4.5,.25,.88)
 if(plank%4===0){
 tube('#87442d',lateral-2.18,.72,-distance,.12,1.36)
 tube(white,lateral-2.18,1.35,-distance,.14,.21)
 }
 }
 nest(-14,0,-22+sin(time*.36)*7,1,.46,yacht3,0,sin(time)*.03)
 }
 for(let index=0;index<6;index++){
 const distance=(index*24+144-scroll%144)%144-14
 const left=bend(distance)-16-index%3*9
 nest(left,.36+sin(index+time)*.11,-distance,1,.4,()=>{
 ball(white,0,0,0,2.27,.54,.85)
 tube(ink,0,3,0,.044,6)
 form('cone',index%2?gold:white,-.5,3.1,0,1.13,4.9,.12,0,0,-.19)
 form('cone',index%2?red:'#24c4d5',.74,2.56,0,.58,3.8,.13,0,0,.23)
 })
 }
 for(let index=0;index<138;index++){
 const distance=(index*.69+95.22-scroll%95.22)%95.22-9
 const spot=(index*7.88)%11-3.1
 form('puff',index%2?'#ffedaa':'#de9954',bend(distance)+spot,.018,-distance,.082,.019,.047)
 }
 }
 function meal3(kind){
 if(kind==='fries'||kind==='gold'){
 const tone=kind==='gold'?gold:'#f43525'
 form('flare',tone,0,-.11,0,.48,.8,.32)
 for(let index=0;index<8;index++){
 const shift=index%4-.5*3
 block(index%2?'#ffca24':'#ffad17',shift*.208,.43+sin(index*7)*.09,index<4?.09:-.11,.147,.82,.156,0,.08,-shift*.16)
 }
 ball(white,0,-.09,.324,.217,.23,.037)
 for(let arm=0;arm<5;arm++)ball(tone,.064*sin(arm*tau/5),-.09+.064*cos(arm*tau/5),.364,.035,.087,.01,0,0,-arm*tau/5)
 if(kind==='gold')form('rim',gold,0,1.2,0,.32,.32,.32,PI/2)
 }else if(kind==='burger'){
 ball('#ff9e28',0,.24,0,.61,.31,.61)
 tube('#7cca32',0,.036,0,.65,.083)
 tube('#742c1c',0,-.121,0,.62,.226)
 block(gold,0,-.238,0,.96,.064,.96,0,.32)
 ball('#fc9127',0,-.346,0,.61,.17,.61)
 for(let seed=0;seed<9;seed++)ball(white,.39*sin(seed*3),.49,.35*cos(seed*3),.065,.022,.04)
 }else if(kind==='cream'){
 form('cone','#e18c28',0,-.19,0,.367,1,.367,PI)
 ball('#ff7496',0,.34,0,.44)
 ball('#fff3b6',0,.74,0,.31)
 ball(red,.07,1.06,0,.115)
 }else if(kind==='tea'){
 form('flare','#ed9d5d',0,0,0,.378,.93,.378)
 tube(white,0,.47,0,.42,.116)
 tube('#bd2730',.09,.7,0,.042,.53,0,-.27)
 for(let count=0;count<5;count++)ball(ink,.29*sin(count),-.28,.29*cos(count),.064)
 }else if(kind==='fish'){
 ball('#16acd5',0,0,0,.57,.29,.25)
 form('cone','#11dada',-.55,0,0,.26,.36,.12,0,0,-PI/2)
 ball(ink,.3,.07,.2,.06)
 }else{
 ball('#229754',0,0,0,.61,.48,.21)
 ball('#ff4840',0,.052,.052,.534,.385,.196)
 for(let count=-1;count<=1;count++)ball(ink,count*.22,.1,.24,.031,.068,.024)
 }
 }
 function visitor(item){
 const {shirt,skin,hair,hat}=guests[item.look]
 const upset=item.angry,step=sin(item.phase)
 const broad=hat==='guard'||item.look===2
 const skirt=hat==='bow'||hat==='bun'
 const glasses=hat==='cap'||hat==='swim'||hat==='beret'
 const holding=item.facing==='side'?0:item.facing==='back'?-item.direction:item.direction
 for(const side of [-1,1]){
 const stride=side*step*.18
 ball(skin,side*.174,.37,stride,.14,.27,.14,.3*step*side)
 ball(ink,side*.174,.143,stride+.061,.168,.104,.221)
 ball(white,side*.174,.08,stride+.061,.165,.045,.209)
 const carrying=!upset&&(item.kind&&side===holding||side===1&&[4,6,9].includes(item.look)||item.kind&&!holding&&side===1)
 if(carrying){
 const guard=coverFood(item)
 ball(skin,side*(.53-.064*guard),1.135+.11*guard,.09,.28,.124,.13,.1,-side*.55,side*guard*.37)
 ball(skin,side*(.698-.18*guard),1.176+.19*guard,.218,.146)
 }else{
 ball(skin,side*(upset?.638:.412),upset?1.56:1.011,-stride,.125,.315,.125,0,0,side*(upset?-.73:.38))
 ball(skin,side*(upset?.796:.505),upset?1.764:.785,-stride,.131)
 }
 ball(shirt,side*(broad?.414:.34),1.223,0,.184,.195,.178)
 }
 ball(ink,0,.64,0,.41,.27,.334)
 form('flare',shirt,0,1,0,broad?.53:.426,.694,.345,broad?0:PI)
 if(skirt)form('flare',shirt,0,.692,0,.556,.33,.438,PI)
 if(hat==='guard'){
 block(ink,0,1,.33,.047,.67,.044)
 ball(gold,-.21,1.114,.31,.093,.119,.047)
 }else if(hat==='swim'){
 tube(white,0,1.095,0,.368,.075)
 tube(gold,0,.735,0,.433,.113)
 }else if(item.look===2||item.look===9){
 for(const side of [-1,1])block(white,.123*side,1.21,.319,.268,.093,.087,0,0,side*.78)
 }else if(skirt){
 for(const side of [-1,1])ball(white,side*.116,1.216,.303,.143,.102,.065)
 ball(gold,0,1.049,.342,.043)
 }
 tube(hat==='guard'?ink:white,0,.867,0,.41,.09)
 nest(0,1.757,0,1,upset?0:.17*sin(item.phase*.34),()=>{
 nest(0,-1.757,0,1,0,()=>{
 ball(skin,0,1.757,0,.61,.597,.552)
 ball(hair,0,1.94,-.105,.643,.555,.546)
 for(const side of [-1,1]){
 ball(skin,side*.588,1.756,0,.111,.141,.098)
 if(!glasses||upset)ball(hair,side*.311,2.102,.363,.191,.185,.118,0,0,-side*.49)
 ball(ink,side*.208,1.774,.524,.061,.107,.036)
 ball(white,side*.21,1.814,.55,.019)
 ball('#ff866d',side*.31,1.63,.462,.081,.038,.026)
 if(hat==='bow')ball(hair,side*.55,1.95,-.179,.239)
 if(glasses&&!upset){
 form('rim',hat==='swim'?gold:ink,side*.218,1.787,.56,.196,.153,.18)
 if(hat!=='beret'){
 ball(hat==='cap'?ink:'#1383b0',side*.218,1.787,.55,.191,.151,.052)
 block('#a5f9f5',side*.215-.052,1.835,.602,.106,.035,.015,0,0,.84)
 }
 }
 if(upset)block(ink,side*.201,1.928,.514,.265,.05,.044,0,0,side*.38)
 }
 if(glasses&&!upset)block(ink,0,1.792,.574,.124,.042,.043)
 ball(upset?'#a33330':ink,0,1.557,.52,upset?.147:.103,upset?.125:.056,.026)
 ball(upset?red:white,0,upset?1.495:1.58,.543,upset?.087:.078,upset?.044:.019,.012)
 if(hat==='guard')for(const side of [-1,1])ball(hair,side*.091,1.639,.556,.129,.05,.039,0,0,-side*.32)
 if(hat==='straw'){
 tube('#ffcd68',0,2.071,0,.906,.086)
 tube('#ffbd47',0,2.274,0,.549,.385)
 tube(red,0,2.164,0,.568,.125)
 }else if(hat==='cap'||hat==='guard'){
 ball(shirt,0,2.117,0,.661,.424,.602)
 ball(hat==='guard'?ink:shirt,0,2.057,.403,.59,.082,.506)
 ball(gold,0,2.234,.566,.111,.115,.053)
 }else if(hat==='beret'){
 ball('#d63331',-.091,2.292,0,.701,.262,.61,0,0,.2)
 ball(ink,-.131,2.552,0,.074)
 }else if(hat==='bun')ball(hair,0,2.41,-.25,.276)
 else if(hat==='bow'){
 for(const side of [-1,1])ball(shirt,side*.187,2.352,.23,.212,.125,.11,0,0,side*.42)
 ball(gold,0,2.37,.251,.102)
 }
 if(item.look===8)for(let spike=0;spike<6;spike++)form('cone',gold,.41*sin(spike*PI/3),2.55,.41*cos(spike*PI/3),.175,.47,.175)
 })
 },upset?-.18:0,step*.048)
 if(item.look===7||item.facing==='back'){
 form('soft',item.look===7?gold:'#c96a23',0,1,-.35,.68,.69,.31)
 form('soft',item.look===7?red:'#ffa532',0,.924,-.53,.46,.266,.087)
 }
 if(item.look===4&&!upset)form('soft',ink,.69,1.395,.295,.257,.45,.086)
 if(hat==='beret'&&!upset){
 form('flare',white,.79,1.392,.286,.192,.461,.192)
 tube('#935033',.79,1.398,.286,.183,.206)
 tube(ink,.79,1.633,.286,.214,.076)
 ball(white,.79,1.398,.47,.069,.081,.027)
 }
 if(item.guarded)nest(.67,1.176,.218,.81,0,()=>umbrella3('#ed4364'),0,.241)
 else if(item.look===6&&!upset){
 tube(ink,.72,1.45,.246,.045,.94)
 form('cone','#ed4364',.72,1.7,.246,.16,.85,.16)
 }
 if(item.freeze>0)for(let index=0;index<5;index++)form('cone','#63eaff',sin(index)*.65,.4,cos(index)*.65,.23,1.2,.23)
 }
 function dog3(item){
 const fur='#e89844'
 ball(fur,0,.66,0,.75,.362,.361)
 for(const side of [-1,1]){
 ball(white,side*.444,.29,sin(item.phase)*.15,.14,.285,.14)
 ball('#934520',.35+side*.335,1.21,0,.156,.31,.19,0,0,side*.41)
 }
 ball(fur,.42,1.06,.02,.48)
 ball(white,.487,.995,.39,.253,.201,.161)
 ball(ink,.507,1.043,.546,.076)
 for(const side of [-1,1])ball(ink,.44+side*.185,1.191,.431,.058)
 ball(fur,-.73,.867,0,.129,.343,.133,0,0,.56)
 }
 function actors(){
 for(const mark of landingMarks()){
 const lateral=mark.left+bend(mark.distance)
 form('rim',ink,lateral,.048,-mark.distance,impactWidth,.1+impactDepth,.31,PI/2)
 form('rim',mark.color,lateral,.11,-mark.distance,impactWidth,impactDepth,.34,PI/2)
 for(const side of [-1,1]){
 block(white,lateral+impactWidth*side,.139,-mark.distance,.52,.055,.15)
 block(white,lateral,.139,-mark.distance+impactDepth*side,.15,.055,.52)
 }
 }
 for(const item of run.items){
 const distance=item.distance
 if(distance>48||distance<-.15||(!item.kind&&item.look<0))continue
 const left=item.left+bend(distance)
 if(item.look>=0){
 const size=guests[item.look].scale
 const surprise=item.reaction?sin(PI*clamp((.95-item.reaction)/.29,0,1)):0
 const flee=item.angry&&item.flee&&!guests[item.look].counter?item.flee*clamp((.78-item.reaction)*6,0,1):0
 const wobble=item.stumble>0?sin(item.stumble*15)*.24:0
 const yaw=item.angry?flee*2.14:item.facing==='back'?PI:item.facing==='side'?item.direction*1.16:0
 shade(left,-distance,.71,.54)
 nest(left,abs(sin(item.phase))*(item.angry?.106:.042)+surprise*.32,-distance,size,yaw,()=>item.dog?dog3(item):visitor(item),surprise*-.24+flee*.09,surprise*.17+wobble)
 }
 if(item.kind){
 const lane=foodLane(item)+bend(distance)
 const height=snackHeight(item)
 const size=item.look>=0?.61:.94
 if(item.look<0){
 shade(lane,-distance,.54,.353)
 form('rim',white,lane,.045,-distance,.52,.52,.42,PI/2)
 }
 nest(lane,height,-distance,size,.29*sin(run.time*3+item.phase),()=>meal3(item.kind),0,.12*sin(item.phase+run.time*2.7))
 }
 }
 if(run.cart){
 const progress=1-run.cart.time/.85
 nest(run.cart.lane+(5.6-run.cart.lane)*progress,.06,-8,1,0,()=>dog3({phase:run.time*26}))
 nest(5.6,0,-8,.85,-.42,stall3)
 }
 }
 function rivalGull(rival){
 const {distance,height,side,carrying}=rival
 const lateral=rival.left+bend(distance)
 shade(lateral,-distance,.82,.31)
 nest(lateral,height,-distance,.73,side*(rival.exit?.72:.29),()=>{
 ball(white,0,0,0,.412,.374,.747)
 ball(white,0,.331,-.47,.412)
 tube('#1cd1b0',0,.16,-.385,.449,.2)
 ball('#ffab18',0,.212,-.892,.171,.097,.26)
 for(const wingSide of [-1,1]){
 ball(ink,wingSide*.372,.393,-.591,.057)
 ball(white,wingSide*.17,.07,.765,.235,.066,.55,0,wingSide*.34)
 nest(wingSide*.266,.08,0,1,0,()=>{
 ball('#d5eafa',wingSide*.72,.132,0,.94,.139,.39,0,0,wingSide*.12)
 for(let index=0;index<6;index++){
 ball(index>=4?ink:white,wingSide*(1.2+.169*index),.24,.08+index*.04,.206,.085,.441-index*.027,0,-wingSide*.48)
 }
 },0,wingSide*(.15+.38*sin(run.time*11)))
 }
 if(carrying)nest(0,-.22,-1.07,.72,0,()=>meal3('fries'))
 },rival.exit?.39:-.21,side*.15)
 }
 function gull(){
 const beat=sin(run.time*5.54)*.21+sin(run.time*11.08)*.041
 const bank=run.tilt,drop=run.dive
 const tone=run.hurt>0?'#ffbaa0':outfit===5?gold:white
 const cloth=costumes[outfit][1]
 const altitude=(portrait?2.63:1.94)-drop*(portrait?1.42:.93)+.08*sin(run.time*5.54)
 const forward=drop*2.54
 const lateral=run.left+bend(forward)+drop*clamp(run.aimX*.004,-.72,.72)
 shade(lateral,-forward,1.15,.42)
 nest(lateral,altitude,-forward,portrait?.88:1,-bank*.22,()=>{
 for(const side of [-1,1]){
 nest(side*.235,.099,0,1,-side*drop*.74,()=>{
 ball(tone,side*.65,.138,0,.823,.134,.41,0,0,side*.16)
 for(let index=0;index<8;index++){
 const along=1.07+index*.15
 const tip=index>=5
 const height=.24+(index-3)**2*.009
 ball(tip?'#203b5c':'#d4e6ef',side*along,height,.151-index*.032,.185,.061,.493-index*.016,0,side*(.18+index*.078),side*.13)
 ball(index===7?'#324968':tone,side*(along-.06),height+.047,-.034-index*.027,.196,.069,.306,0,side*.41,side*.11)
 }
 },0,side*beat*(1-drop*.87))
 ball('#ff9f19',side*.194,-.243,.65,.087,.063,.268,0,side*.2)
 ball(tone,side*.189,0,.735,.245,.069,.559,0,side*.27)
 }
 ball(tone,0,0,0,.414,.367,.732)
 ball(tone,0,.372,-.351,.42,.442,.414)
 ball('#ffac24',0,.312,-.781,.182,.11,.258)
 tube(cloth,0,.238,-.271,.43,.174)
 for(let index=0;index<10;index++)ball(cloth,.223+.064*index+.074*sin(index*.54+run.time*6),.35+.053*sin(index*.66+run.time*7),index*.11,.147,.056,.184)
 tube(ink,0,.496,-.35,.423,.10)
 for(const side of [-1,1]){
 ball(gold,side*.39,.486,-.50,.084,.135,.155)
 ball(blue,side*.424,.485,-.535,.065,.103,.117)
 }
 if(outfit===1)tube(ink,0,.55,-.35,.433,.149)
 if(outfit===2)ball(gold,0,.646,-.36,.481,.303,.451)
 if(outfit===3||outfit===4){
 tube(ink,0,.77,-.36,.552,.082)
 tube(ink,0,.93,-.36,.392,outfit===4?.58:.355)
 tube(red,0,.85,-.36,.402,.085)
 if(outfit===3)ball(white,0,.978,.02,.073)
 }
 if(outfit===5)for(let index=0;index<6;index++)form('cone',gold,.31*sin(index*PI/3),.89,-.36+.31*cos(index*PI/3),.173,.42,.174)
 },-drop*.19,-bank*.36)
 }
 function frame3(){
 if(gl.isContextLost())return false
 for(const batch of Object.values(batches))batch.count=0
 softShadow.count=0
 lens()
 surroundings()
 for(const stroke of Object.values(strokes))stroke.count=0
 outlining=true
 actors()
 if(run.rival)rivalGull(run.rival)
 if(chase)gull()
 outlining=false
 for(const stroke of Object.values(strokes))stroke.instanceMatrix.needsUpdate=true
 for(const batch of Object.values(batches)){
 batch.instanceMatrix.needsUpdate=true
 batch.instanceColor.needsUpdate=true
 }
 softShadow.instanceMatrix.needsUpdate=true
 renderer.render(scene,camera)
 ctx.drawImage(surface,0,0,viewWidth,viewHeight)
 return true
 }
 return {frame:frame3,project}
}
