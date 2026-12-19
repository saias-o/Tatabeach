import * as T from 'three'
import {kit} from './landmarks.js'
import {pineForest} from './pines.js'
import {grove,lettering,shrubs} from './pipeline.js'
import {uniforms} from './ocean.js'

const {sin,cos,PI,abs}=Math
const white=0xfff2d9,iron=0x20232b,teak=0xad7550,umber=0x684838,red=0xc3402a,blue=0x2a7087
const pair=[-1,1]
function rail(k,x,y,z,length,along,paint=white,gap=1.6){
 const n=Math.ceil(length/gap)
 const bar=(offset,h,w,b)=>k.box(x+(along?0:offset),y+h,z+(along?offset:0),along?.11:w,b,along?w:.11,paint)
 for(let i=0;i<=n;i++)bar((i/n-.5)*length,.52,.112,1.08)
 for(const h of [.3,.64,1])bar(0,h,length+.1,h===1?.105:.055)
}
function windowFrame(k,x,y,z,w,h,trim=white){
 k.box(x,y,z,w+.2,h+.2,.13,trim)
 k.box(x,y,z+.08,w,h,.064,0x437087,4)
 k.box(x,y,z+.12,.064,h,.065,trim)
 k.box(x,y+.13,z+.12,w,.058,.065,trim)
 k.box(x,y-h*.5-.07,z+.13,w+.34,.12,.19,trim)
}

// A small Fresnel lamp. Its flash sweeps past the viewer once per revolution.
function lantern(root,x,y,z){
 const lamp=new T.Sprite(new T.ShaderMaterial({
  uniforms:{clock:uniforms.time},transparent:true,depthWrite:false,blending:T.AdditiveBlending,
  vertexShader:`varying vec2 p;
   void main(){
    p=uv-.5;
    vec4 c=modelViewMatrix*vec4(0.,0.,0.,1.);
    c.xy+=p*9.;c.z+=1.38;
    gl_Position=projectionMatrix*c;
   }`,
  fragmentShader:`varying vec2 p;uniform float clock;
   void main(){
    vec2 v=normalize(cameraPosition.xz-vec2(-30.,-74.));
    float t=.65*clock;
    float flash=pow(max(0.,dot(v,vec2(sin(t),cos(t)))),72.);
    float r=length(p);
    float bright=exp(-19.*r)+flash*(1.9*exp(-9.*r)+exp(-109.*abs(p.y)-7.*abs(p.x)));
    gl_FragColor=vec4(1.,.72,.34,bright);
   }`
 }))
 lamp.position.set(x,y,z);root.add(lamp)
}
function lighthouse(root,k,height,walls){
 const {tube,box,dome,branch}=k
 const x=-30,z=-74,y=height(x,z)
 const band=(b,r,t,h,c=iron,n=32,kind=0)=>tube(x,y+b,z,r,t,h,n,c,kind)
 walls.push([x,z,4.7,4.7])
 band(-1.6,4.9,4.9,1.97,0xa7a193,8,2)
 band(.37,4.7,4.7,.4,white,8)
 band(.77,4.55,4.55,3.52,0xc97945,8,2)
 for(let j=0;j<8;j++){
  const a=j*PI/4
  for(let i=0;i<8;i++)box(x+4.39*cos(a),y+1+i*.434,z+4.39*sin(a),.48,.404,i%2?.54:.73,0xedd4a7,1,a)
 }
 for(const [h,r] of [[4.29,4.68],[4.54,4.43],[4.8,4.18]])band(h,r,r-.04,.27,white,8)
 box(x,y+1.94,z+4.46,2.52,3.78,1.29,white,1)
 box(x,y+1.84,z+5.155,1.73,3.38,.14,0x3d2920,5)
 k.gable(x,y+3.85,z+4.57,2.59,1.33,.79,.18,iron,0,white,1,PI/2)
 for(let j=0;j<4;j++)box(x,y+.43-j*.18,z+5.38+j*.37,2.9,.26,.4,0xbca58e,2)
 walls.push([x,z+5.4,1.56,1.65])
 band(5.07,3.84,1.75,24.8,white,48,12)
 for(let j=0;j<6;j++){
  const h=7.1+j*3.86,r=3.84-(h-5.07)*2.09/24.8
  const a=j%2?.87:-.34
  const frame=(u,w,b,c)=>box(x+(r+u)*sin(a),y+h,z+(r+u)*cos(a),w,b,.19,c,0,-a)
  frame(.014,.63,1.32,0xc0ad8e);frame(.12,.44,1.08,iron);frame(.234,.47,.064,white)
 }
 band(29.87,1.78,2.01,.26)
 band(30.13,1.85,2.55,.97)
 band(31.1,2.67,2.67,.24)
 band(31.34,1.4,1.4,.74)
 band(32.08,1.21,1.21,1.93,0xffcb69,16)
 for(let i=0;i<24;i++){
  const pos=(n,r,h)=>new T.Vector3(x+r*cos(PI*n/12),y+h,z+r*sin(PI*n/12))
  branch(pos(i,2.45,31.28),pos(i,2.45,32.33),.042,.042,iron)
  for(const h of [31.78,32.31])branch(pos(i,2.45,h),pos(i+1,2.45,h),.039,.039,iron)
  if(i%2===0)branch(pos(i,1.23,31.97),pos(i,1.23,34.1),.064,.064,iron)
  if(i%2===0)branch(pos(i,1.86,30.05),pos(i,2.57,31.18),.112,.084,iron)
 }
 for(const h of [32.06,33.02,33.99])band(h,1.31,1.31,.084)
 band(34.06,1.62,1.62,.16)
 dome(x,y+34.22,z,1.58,1.14,24,iron)
 band(35.28,.25,.19,.56)
 dome(x,y+35.84,z,.27,.39,12,iron)
 band(36.17,.07,.02,.72)
 lantern(root,x,y+33,z)
}

function hatteras(root,k,height,walls,stones,rand){
 const {box,gable}=k,trees=[],rocks=[]
 lighthouse(root,k,height,walls)
 function cottage(x,z,w,floors,paint,keeper=false){
  const y=height(x,z)+(keeper?.52:1.88),top=y+3.1*floors
  walls.push([x,z+.9,w*.5+.32,5.2])
  for(const u of [-.46,0,.46])for(const v of [-3,3,5])box(x+u*w,y-1.11,z+v,.32,2.38,.32,umber,5)
  box(x,y-.07,z+1,w+.42,.32,8.85,0xc3b7a4,5)
  box(x,(top+y)/2,z,w,top-y,6.6,paint,1)
  gable(x,top,z,w,6.6,2.13,.45,keeper?0x9e3926:0x45535d,keeper?6:3,white,1)
  box(x,top-.12,z+3.5,w+.94,.23,.46,white)
  for(const s of pair){
   box(x+s*(w/2-.14),(top+y)/2,z+3.32,.23,top-y,.18,white)
   if(keeper)box(x+s*(w/2-1.3),top+1.29,z,.96,2.93,1.04,red,2)
   for(let j=0;j<floors;j++)for(const a of [.18,.38]){
    const u=x+s*w*a,h=y+1.62+j*3.1
    windowFrame(k,u,h,z+3.34,.88,1.5)
    for(const d of pair)box(u+d*.71,h,z+3.43,.34,1.67,.14,keeper?0x255548:blue,5)
   }
  }
  box(x,y+1.23,z+3.37,1.23,2.34,.19,keeper?0x21443d:red,5)
  for(let j=-2;j<=2;j++)box(x+j*w*.232,y+1.43,z+5.19,.15,2.74,.15,white)
  for(const s of pair)rail(k,x+s*w*.294,y,z+5.28,w*.36,false)
  k.frustum(x,y+2.6,z+4.38,w+.41,2.52,w+.41,.09,.43,keeper?red:blue,0,0,0,-1.15)
  for(let j=0;j<(keeper?4:12);j++)box(x,y-j*.19,z+5.61+j*.31,1.86,.19,.34,teak,5)
 }
 cottage(-49,-86,14,2,white,true)
 cottage(-65,-82,8.4,1,0xd66a48,true)
 const paints=[0x92bab9,0xf2d092,0xc5c0b3,0x8e9da8,0xf4e4d7]
 for(const [i,x] of [-96,-81,14,31,49,66,84,97].entries())cottage(x,-86-rand()*8,9+rand()*4,i%3?2:1,paints[i%5])
 // Sand fences follow the ridges in short, staggered runs, leaving gaps to walk through.
 for(const start of [-88,-68,-49,-34,23,43,65,84]){
  const n=36+Math.floor(rand()*21)
  for(let i=0;i<n;i++){
   const x=start+i*.255,z=-58+1.32*sin(x*.25)+.38*cos(x)
   const y=height(x,z),h=.84+.26*rand()
   k.frustum(x,y-.2,z,.135,.064,.125,.064,h+.2,i%3?0xb59c77:0x8d775c,5,0,.115*rand(),.14)
   for(const a of [.28,.66])box(x,y+a,z+.12,.29,.028,.034,0x5b534b,0,.3*cos(x*.25)-.34*sin(x))
   if(i%3===0)walls.push([x,z,.56,.42])
  }
 }
 for(const [x,w] of [[-52,28],[-23,9]]){
  rail(k,x,height(x,-69),-69,w,false)
  walls.push([x,-69,w/2+.24,.32])
 }
 for(let i=0;i<175;i++){
  const x=rand()*216-108,z=-98-rand()*11
  trees.push([x,z,5+rand()*9])
 }
 for(let i=0;i<50;i++){
  const x=rand()*195-97,z=-76-rand()*6
  if(abs(x+30)<9||abs(x+48)<9||abs(x+65)<5)continue
  trees.push([x,z,3+rand()*5]);walls.push([x,z,.56,.56])
 }
 // Two low rock groynes either side of the main take-off zone.
 for(const side of pair)for(let i=0;i<34;i++){
  const x=side*72+rand()*2.9-.76,z=-46+i*.94,r=.94+rand()*.83
  stones.add(x,-.14,z,r)
  rocks.push([x,z,r*.84])
  if(z<-41)walls.push([x,z,r,r])
 }
 const forest=pineForest(root,trees,height)
 const scrub=shrubs(root,rand)
 for(let i=0;i<350;i++){
  const x=rand()*216-108,z=-100-rand()*10,w=5+rand()*9
  scrub.tuft(x,height(x,z)-1.9,z,w,4.2+rand()*4,i%4)
 }
 for(let i=0;i<525;i++){
  const x=rand()*210-105,z=-72-rand()*7,w=1+rand()*3.4
  if(abs(x+30)<6||abs(x+49)<8||abs(x+65)<5)continue
  scrub.tuft(x,height(x,z)-.35,z,w,w*(.25+rand()*.45),i%4)
 }
 for(let i=0;i<470;i++){
  const x=rand()*205-102,z=-57-rand()*8+sin(x*.15)*2
  if(abs(x)<22||cos(z*.6+x*.31)<-.22)continue
  scrub.tuft(x,height(x,z)-.17,z,.58+rand()*1.27,.23+rand()*.56,2)
 }
 forest.triangles=scrub.finish()
 return {forest,solid:(x,z)=>abs(x)>68&&rocks.some(([u,v,r])=>(x-u)**2+(z-v)**2<r*r)}
}


// The open walkway, restaurant and pavilion all share the same 4 m pile grid.
// The surf shader uses these centres to break up the foam around each pair.
function pier(root,k,walls,rand){
 const {box,tube,branch,hip,quad}=k,x=34,y=5.45
 const pileSpan=z=>z>=52?7:z<=-12?6:3
 for(let z=-68;z<=64;z+=4){
  const r=pileSpan(z)
  box(x,y-.55,z,2*r+1,.49,.43,umber,5)
  box(x,y-.17,z,2*r+1.6,.33,4,0xab8768,5)
  for(const s of pair){
   const u=x+s*r
   tube(u,-6.8,z,.36,.28,12.41,10,0x6a5646,5)
   tube(u,-.76,z,.374,.337,1.96,9,0x383d32,5)
   tube(u,1.16,z,.34,.31,2.38,10,0xe4dbba,7)
   for(const a of [1.35,3.41,4.59])tube(u,a,z,.36,.36,.12,10,iron)
   if(z<-41)walls.push([u,z,.59,.59])
   if(z<64&&pileSpan(z+4)===r&&z%12!==0){
    if(z<-41)walls.push([u+s*.28,z+2,.5,2.1])
    for(const dir of pair)branch(new T.Vector3(u+s*.28,.91,z+2+dir*2),new T.Vector3(u+s*.28,4.82,z+2-dir*2),.132,.132,dir>0?0x876349:umber)
   }
   box(u+s*.41,y-.14,z,.23,.43,4,teak,5)
   rail(k,u+s*.41,y,z,4,true,0xc79968)
   if(z%8===0){
    tube(u+s*.41,y,z,.135,.119,2.52,8,umber,5)
    box(u+s*.41,y+2.55,z,.34,.47,.34,0xffcb67)
    hip(u+s*.41,y+2.79,z,.58,.58,.26,0x2d4647,0)
   }
  }
 }
 // Steps from the back of the beach up to the restaurant.
 for(let i=0;i<16;i++){
  box(x,y-.16-i*.18,-70.18-.36*i,6,.34,.39,teak,5)
  for(const s of pair){
   box(x+s*2.88,y+.47-i*.18,-70.18-.36*i,.13,1.08,.14,white)
   if(i===0)branch(new T.Vector3(x+s*2.88,y+1,-70.18),new T.Vector3(x+s*2.88,y-1.7,-75.58),.08,.08,white)
  }
 }
 walls.push([x,-72.9,3.21,3.12])
 // Exposed joists bridge the changes in width.
 for(const [z,len,r] of [[-40,60,6],[20,60,3],[58,16,7]]){
  for(let i=-r+1;i<=r-1;i+=2)box(x+i,y-.54,z,.23,.58,len,0x5c4337,5)
 }
 rail(k,x,y,65.72,14.7,false,teak)
 for(const [z,d,color,roof] of [[-55,16,0x54b1ae,0x287583],[-36,20,0xffba57,0xc55036],[-18,10,0x49a8ad,0x236270]]){
  box(x,y+1.79,z,10.6,3.58,d,color,1)
  hip(x,y+3.68,z,Math.max(d,11)+1.4,11.9,2.3,roof,0,PI/2)
  for(const s of pair){
   const u=x+5.31*s
   for(let j=1;j<d/2;j++){
    const v=z-d/2+2*j
    box(u,y+1.95,v,.18,2,1.91,white)
    box(u+s*.09,y+1.95,v,.075,1.78,1.7,blue,4)
    box(u+s*.14,y+2.22,v,.09,.07,1.81,white)
   }
   for(const h of [.46,3.49])box(u,y+h,z,.27,.25,d+.25,white)
  }
  for(const i of [-4,-2,0,2,4])windowFrame(k,x+i,y+1.97,z+d/2,1.56,1.66)
 }
 for(const s of pair){
  box(x+s*4,y+4.77,-12.45,.29,2.95,.28,white)
  box(x+s*5.7,y+4.68,-35,.22,1.99,14,blue,5)
  lettering(root,x+s*5.83,y+4.68,-35,13.3,1.96,['COCOA BEACH PIER'],'#086177','#fff4cc',s*PI/2)
 }
 box(x,y+4.75,-12.3,10.3,1.94,.26,blue)
 lettering(root,x,y+4.75,-12.14,10.2,1.85,['COCOA BEACH PIER'],'#117c8d','#fff3c9')
 // Palm thatch on the open end pavilion. Short overlapping courses follow the eave.
 for(const s of pair){
  for(let i=-2;i<=2;i++){
   const u=x+s*5.9,z=58+i*2.85
   tube(u,y,z,.178,.158,3.68,9,teak,5)
   for(const t of pair)branch(new T.Vector3(u,y+2.38,z),new T.Vector3(u,y+3.41,z+t*.99),.106,.094,umber)
   box(x+i*2.92,y+1.81,58+s*5.7,.28,3.54,.28,teak,5)
  }
  box(x+s*5.9,y+3.47,58,.38,.31,13.7,umber,5)
  box(x,y+3.47,58+s*5.7,13.5,.31,.38,umber,5)
 }
 for(let i=0;i<5;i++){
  const w=17.6-i*2.9
  hip(x,y+3.57+i*.62,58,w,w-2,3.37-i*.62,0xbb884a+i*0x030403,11)
 }
 for(const s of pair)for(let i=0;i<132;i++){
  const a=i/132,l=.23+rand()*.32
  for(const side of [0,1]){
   const at=(t,h,r)=>side?[x+s*(8.8+r),y+3.585+h,50.2+t*15.6]:[x-8.8+t*17.6,y+3.585+h,58+s*(7.8+r)]
   quad(at(a,0,0),at(a+.008,0,0),at(a+.008,-l,.14),at(a,-l,.16),i%3?0xb5894d:0x986237,11)
  }
 }
 box(x,y+.67,58,8,1.34,4.8,0x419598,5)
 box(x,y+1.39,58,9,.12,5.5,teak,5)
 for(const s of pair)for(let i=-3;i<=3;i++){
  tube(x+1.23*i,y,58+s*3.4,.09,.09,.86,6,iron)
  tube(x+1.23*i,y+.85,58+s*3.4,.37,.37,.12,9,red)
 }
 for(const u of [-1,1]){
  const z=58+u*5.93
  box(x,y+2.89,z,5.9,1.04,.21,umber,5)
  lettering(root,x,y+2.89,z+u*.121,5.78,.93,['RIKKI TIKI'],'#753622','#ffde82',u===1?0:PI)
 }
 return (u,v)=>{
  const z=Math.round(v/4)*4
  const a=4*Math.floor(v/4),r=pileSpan(a)
  const brace=a<64&&a%12!==0&&r===pileSpan(a+4)&&abs(abs(u-x)-r-.28)<.59
  return brace||z<=64&&(abs(u-x)-pileSpan(z))**2+(v-z)**2<.82**2
 }
}
function cocoa(root,k,height,walls,rand){
 const {box,hip,quad,tube,branch}=k,solid=pier(root,k,walls,rand)
 // Space Coast beachfront motels with recessed galleries and pastel stucco fins.
 const palette=[0xffbd9c,0x9dd4cb,0xffdea1,0x87bfca,0xffceac]
 for(const [i,x] of [-98,-73,-46,-19,8,39,68,95].entries()){
  const z=-90-12*rand(),w=19+5*rand(),n=[3,6,4,2,3,2,5,4][i],paint=palette[i%5]
  box(x,2+n*1.63,z,w,n*3.26+2,12,paint,1)
  walls.push([x,z+1,w/2+.5,7.54])
  for(let j=0;j<n;j++){
   const y=3+j*3.26
   for(const a of [-2,-1,0,1,2]){
    const u=x+a*w*.191
    windowFrame(k,u,y+1.51,z+6.04,3,2.46)
    box(u+1.76,y+1.65,z+6.86,.19,3.28,1.95,white)
   }
   box(x,y,z+6.75,w+.7,.24,2.52,white)
   rail(k,x,y,z+7.86,w,false,0xedead8,2.8)
  }
  const top=n*3.26+3
  box(x,top,z,w+1,.56,16,white)
  for(const t of [-1,1])box(x+t*w*.44,top*.5,z+7.44,1.53,top+2.77,1.87,paint,1)
  box(x,top+.81,z,w*.62,1.68,9,paint,1)
 }
 // Elevated rescue stand on the sand.
 const x=-29,z=-54,y=height(x,z)+2.53
 for(const s of pair)for(const t of pair){
  box(x+s*1.64,y-1.42,z+t*1.17,.23,3.18,.23,teak,5)
  branch(new T.Vector3(x+s*1.64,y-2.44,z+t*1.17),new T.Vector3(x-s*1.64,y,z+t*1.17),.094,.094,white)
 }
 walls.push([x,z,2.41,2.54])
 box(x,y,z,5.34,.27,4.65,teak,5)
 box(x,y+.74,z-.52,3.85,1.37,2.75,0x18a5bd)
 box(x,y+1.93,z-.52,3.86,1.05,2.75,blue,4)
 for(let j=-2;j<=2;j++)box(x+j*.94,y+1.95,z+.87,.094,1.21,.094,white)
 hip(x,y+2.51,z-.48,5,4,1.32,red,0)
 lettering(root,x,y+.82,z+.89,3.39,.75,['OCEAN RESCUE'],'#fff4d8','#ce3628')
 rail(k,x,y+.12,z+2.28,5.2,false)
 for(const t of pair)rail(k,x+t*2.61,y+.12,z,4.53,true)
 tube(x+1.91,y,z,.048,.048,5.22,7,white)
 quad([x+1.91,y+5.15,z],[x+3.36,y+4.96,z+.19],[x+3.4,y+4.09,z+.21],[x+1.91,y+4.28,z],0xffc72b)
 for(let i=0;i<12;i++)box(x+2.35+i*.33,y-.21*i,z, .36,.18,1.52,white)
 walls.push([x+4.27,z,2.31,.86])
 // Alternating cloth gores, scalloped hems and matching low deck chairs.
 for(const [i,u] of [-94,-84,-79,-66,-61,-50,-44,-38,-19,21,49,55,67,75,79,90].entries()){
  const v=-50-7*rand(),base=height(u,v),h=base+2.27,c=[red,blue,0xeb9939,0x11a3aa][i%4]
  walls.push([u,v,.42,.42])
  tube(u,base-.17,v,.055,.047,2.62,7,white)
  const p=(j,r,y)=>[u+cos(j*PI/12)*r,y,v+sin(j*PI/12)*r]
  for(let j=0;j<24;j++){
   const color=j%4<2?c:white
   const edge=a=>p(a,1.57,h-.58-.07*(a%2))
   quad(p(j,0,h),p(j+1,0,h),p(j+1,.93,h-.19),p(j,.93,h-.19),color)
   quad(p(j,.93,h-.19),p(j+1,.93,h-.19),edge(j+1),edge(j),color)
   quad(edge(j),edge(j+1),p(j+1,1.56,h-.73-.1*((j+1)%2)),p(j,1.56,h-.73-.1*(j%2)),color)
  }
  for(const s of pair){
   box(u+s*.67,base+.24,v+1,.82,.16,1.72,white)
   k.frustum(u+s*.67,base+.29,v+.32,.8,.13,.8,.13,.67,c,0,0,0,-.43)
   for(const d of pair)box(u+s*.67,base+.06,v+1+d*.65,.78,.28,.09,umber,5)
  }
 }
 const forest=grove(root,height,walls,k,(palm,tree,tuft)=>{
  for(let j=0;j<36;j++){
   const x=-105+j*6.08+rand()*2.9,z=-72+rand()*4
   if(abs(x-34)<8)continue
   palm(x,z,7+rand()*11)
   if(j%3===0)palm(x+2.3,z-2.5,8+rand()*6)
  }
  for(const x of [-36,-22,-9,8,19,46,61,83])palm(x,-62-rand()*3,9+rand()*6)
  for(let j=0;j<50;j++){
   const u=rand()*211-106
   if(abs(u-34)>5)tree(u,-78-rand()*6,5+rand()*7)
  }
  for(let j=0;j<105;j++){
   const x=rand()*209-104,z=-104-5*rand()
   tuft(x,height(x,z)-2,z,12,8+rand()*5,j%4)
  }
  for(let j=0;j<470;j++){
   const x=rand()*217-109,z=-70-11*rand(),w=1.6+rand()*5.4
   if(abs(x-34)>6)tuft(x,height(x,z)-.35,z,w,w*(.28+rand()*.54),j%4)
  }
 })
 return {forest,solid}
}

export function eastCoast(root,spot,height,walls,stones){
 let seed=spot*897
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const k=kit(height)
 const {forest,solid}=spot===6?cocoa(root,k,height,walls,rand):hatteras(root,k,height,walls,stones,rand)
 const group=k.mesh(119)
 root.add(group)
 group.userData.shadow.layers.enable(1)
 return {meshes:[group.userData.shadow],solid,triangles:group.userData.triangles+(forest.triangles||0),
  shadows:forest.shadows,
  update(camera,frustum){
   group.userData.update(camera)
   forest.update?.(camera,frustum)
  }}
}
