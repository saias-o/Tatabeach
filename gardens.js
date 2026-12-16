import * as T from 'three'
import {clock} from './ocean.js'
const {cos,sin,PI}=Math
function plants(rand){
 const canvas=document.createElement('canvas')
 canvas.width=2560;canvas.height=512
 const c=canvas.getContext('2d')
 for(let k=0;k<5;k++){
  c.save();c.translate(k*512+256,508);c.beginPath();c.rect(-255,-506,510,506);c.clip()
  if(k<2){
   for(let j=0;j<320;j++){
    const x=(rand()-.5)*291,lean=(rand()-.44)*222-x*.23
    const h=(.21+.79*rand())*431*(1-Math.abs(x)*.002)
    c.beginPath();c.moveTo(x,7);c.quadraticCurveTo(x+lean*.33,-h*.71,x+lean,-h)
    c.quadraticCurveTo(x+lean*.33+5+rand()*13,-h*.68,x+4,7)
    const g=c.createLinearGradient(0,0,0,-h)
    g.addColorStop(0,'#383920');g.addColorStop(.42,k?'#826f35':'#52632a')
    g.addColorStop(1,'hsl('+(k?38+rand()*11:58+rand()*30)+' 44% '+(43+38*rand())+'%)')
    c.fillStyle=g;c.fill()
    if(k&&j%9===0){
     c.beginPath();c.ellipse(x+lean,-h,4.2,24,lean*.003,0,PI*2)
     c.fillStyle='#dbc899';c.fill()
    }
   }
  }else if(k<4){
   for(let j=0;j<1850;j++){
    const a=rand()*PI,r=Math.sqrt(rand()),x=226*cos(a)*r,y=-343*sin(a)*r-43
    c.fillStyle='hsl('+(72+rand()*55)+' 38% '+(9+rand()*21-y*.035)+'%)'
    c.beginPath();c.ellipse(x,y,6+rand()*9,12+rand()*17,rand()*3,0,2*PI);c.fill()
   }
   for(let j=0;j<31;j++){
    const x=(rand()-.5)*405,y=-78-(.1+rand()*.91)*(294-.004*x*x)
    const h=k===2?211+rand()*33:316+rand()*26
    for(let i=0;i<115;i++){
     const a=rand()*PI*2,r=Math.sqrt(rand())*(19+rand()*24)
     c.fillStyle='hsl('+h+' 56% '+(51+rand()*24-r*sin(a)*.62)+'%)'
     c.beginPath();c.arc(x+cos(a)*r,y+sin(a)*r,3+rand()*6,0,2*PI);c.fill()
    }
   }
  }else{
   // Wind-shaped maritime pines behind the garden walls.
   const tips=[]
   function branch(x,y,a,len,width,depth){
    const u=x+len*Math.sin(a),v=y-len*Math.cos(a)
    c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+(u-x)*.63,y+(v-y)*.34,u,v)
    c.lineWidth=width;c.strokeStyle='#392d28';c.stroke()
    if(depth>0){
     for(const side of [-1,1])branch(u,v,a*.71+side*(.21+rand()*.63),len*(.6+.26*rand()),width*.61,depth-1)
    }else tips.push([u,v])
   }
   for(let j=0;j<7;j++)branch(0,0,(rand()-.41)*.63,99+rand()*39,13,5)
   for(const [x,y] of tips){
    for(let i=0;i<96;i++){
     const a=rand()*6.28,r=Math.sqrt(rand())
     const dx=40*r*cos(a),dy=24*r*sin(a)
     c.fillStyle='hsl('+(94+rand()*49)+' 23% '+(11+rand()*14-.37*dy)+'%)'
     c.beginPath();c.ellipse(x+dx,y+dy,1+rand()*8,1+rand()*4,-.23,0,2*PI);c.fill()
    }
   }
  }
  c.restore()
 }
 const t=new T.CanvasTexture(canvas);t.anisotropy=4;t.premultiplyAlpha=true;return t
}
let atlas
function foliage(root,xyz,uv,rgb,idx,rand,summer,scrub=false){
 const g=new T.BufferGeometry()
 for(const [key,data,size] of [['position',xyz,3],['uv',uv,2],['tone',rgb,1]])g.setAttribute(key,new T.Float32BufferAttribute(data,size))
 g.setIndex(idx)
 atlas??=plants(rand)
 const mesh=new T.Mesh(g,new T.ShaderMaterial({uniforms:{atlas:{value:atlas},time:clock,summer:{value:+summer}},side:T.DoubleSide,
 vertexShader:`
 uniform float time;
 attribute float tone;
 varying vec2 st;varying float light,fog;
 void main(){
  vec3 p=position;
  st=uv;light=tone*(.72+.35*st.y);
  p.x+=.043*uv.y*sin(p.x*1.6+p.z*.51+time*2.3);
  fog=smoothstep(${scrub?'57.,217.':'12.,73.'},length(cameraPosition-p));
  gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
 }`,
 fragmentShader:`
 uniform sampler2D atlas;uniform float summer;
 varying vec2 st;varying float light,fog;
 void main(){
  vec4 leaf=texture2D(atlas,st);
  ${scrub?'leaf.rgb=vec3(.69,.75,.32)*dot(leaf.rgb,vec3(.32,.44,.24))*(.63+.52*st.y);':''}
  if(leaf.a<.32+.29*fog-.22*summer)discard;
  gl_FragColor=vec4(mix(leaf.rgb/max(leaf.a,.38)*light*(.67+.33*smoothstep(.04,.44,st.y)),vec3(.59,.652,.72),.04+${scrub?'.53':'(.56-.29*summer)'}*fog),1.);
 }`}))
 root.add(mesh)
}
// Place scrub on the actual upper surface, including the low rim where the
// cliff has several different heights at the same horizontal coordinates.
export function coastalScrub(root,geometry,rand){
 const p=geometry.attributes.position,soil=geometry.attributes.geology,n=geometry.attributes.normal
 const xyz=[],uv=[],rgb=[],idx=[]
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),z=p.getZ(i),y=p.getY(i)
  if(soil.getX(i)<.37||n.getY(i)<.45||x>93||z< -128||z> -13||x>83&&z> -33)continue
  const patch=.5+.36*sin(.62*z+.32*x)+.27*cos(.78*x-.2*z)+.1*sin(1.7*x+1.4*z)
  if(rand()>patch*.78)continue
  const bush=rand()<.44,k=bush?2:rand()>.42?0:1
  const w=(bush?2.08:1.55)*(.48+rand()),h=w*(.18+.31*rand())
  const a=rand()*PI,r=rand()*.36+.64
  for(let j=0;j<2;j++){
   const u=.5*w*cos(a+j*PI/2),v=.5*w*sin(a+j*PI/2)
   const start=xyz.length/3
   const dy=Math.max(-h*.42,Math.min(h*.42,-(u*n.getX(i)+v*n.getZ(i))/n.getY(i)))
   for(let f=0;f<4;f++){
    const side=f%2?1:-1
    xyz.push(x+u*side,y+(f<2?dy*side-h*.75:h*.64),z+v*side)
    uv.push((k+(side>0?.998:.002))*.2,f<2?0:1)
    rgb.push(r)
   }
   idx.push(start,start+1,start+2,start+1,start+3,start+2)
  }
 }
 foliage(root,xyz,uv,rgb,idx,rand,true,true)
 return idx.length/3
}
export function gardens(root,land,height,coast=null){
 let seed=35323
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const mask=document.createElement('canvas')
 mask.width=2048;mask.height=768
 const c=mask.getContext('2d')
 c.fillStyle='black';c.fillRect(0,0,2048,768)
 c.setTransform(12.8,0,0,12.8,1024,1446.4)
 function spot(x,z,w,d,r,road=false){
  c.save();c.translate(x,z);c.scale(w,d)
  const g=c.createRadialGradient(0,0,0,0,0,1)
  g.addColorStop(0,road?'rgba(255,0,0,'+r+')':'rgba(0,255,0,'+r+')')
  g.addColorStop(.56,road?'#fa0000cf':'#00e20055');g.addColorStop(1,'transparent')
  c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore()
 }
 const xyz=[],uv=[],rgb=[],idx=[]
 function plant(x,z,w,h,k){
  const y=height(x,z)-.091,turn=rand()*PI
  const shade=(k>1?.79:.86)*(.72+rand()*.39)
  for(let j=0;j<2;j++){
   const a=turn+j*PI*.5,s=w*.5*sin(a),d=w*.5*cos(a)
   const start=xyz.length/3
   for(let i=0;i<4;i++){
    const side=i&1?1:-1
    xyz.push(x+s*side,i>=2?y+h:height(x+s*side,z+d*side)-.145,z+d*side)
    uv.push((k+(side>0?.998:.002))*.20,i>=2?1:0)
    rgb.push(shade)
   }
   idx.push(start,start+1,start+2,start+1,start+3,start+2)
  }
  if(k>1&&!coast)spot(x,z,w*.81,w*.63,.86)
 }
 if(coast){
  for(const [x,z,h] of coast.trees)plant(x,z,h*.93,h,4)
  if(coast.torche){
   for(let i=0;i<85;i++){
    const x=-39+rand()*3.6,z=-69-rand()*3+.65*(x+38)
    plant(x,z,.4+rand()*.5,.23+rand()*.51,rand()<.48?1:0)
   }
  }
  if(coast.port)for(let i=0;i<2100;i++){
   const x=-100+142*rand(),z=-81-rand()*28
   if(Math.abs(x+4*sin(z*.18))<3||sin(x*.6-z*.5)+.74*cos(z*.76+x*.22)<-.52)continue
   plant(x,z,.67+1.6*rand(),.47+rand()*1.34,rand()<.8?0:1)
  }
  else for(let i=0;i<1950;i++){
   const x=(rand()-.5)*208,z=coast.torche?-94-rand()*12:-70.3-rand()*10.4
   if(coast.lac&&([-76,-17,27,73].some(a=>Math.abs(a-x)<2.57)||Math.abs(x-15)<6))continue
   if(sin(x*.49+z*.31)+.75*sin(x*2+z)<-.7)continue
   plant(x,z,.49+rand()*.78,.29+rand()*.69,rand()>.42?1:0)
  }
  foliage(root,xyz,uv,rgb,idx,rand,true)
  return
 }
 for(let i=-150;i<=150;i++)spot(i*.5,-93.16+.57*sin(i*.137),2.3,1.96,1,true)
 for(const {x,z,W} of land.houses){
  for(let j=0;j<12;j++)spot(x,z+j*.54,1.22,1.43,1,true)
  for(const s of [-1,1]){
   spot(x+s*W*.76,z+1.86,W*.84,1.12,.8)
   for(let j=0;j<112;j++){
    const u=x+s*(1.16+rand()*(W-.54)),v=z+.23+rand()*3.24
    plant(u,v,.39+.46*rand(),.22+.35*rand(),rand()<.21?1:0)
   }
  }
 }
 for(const [x,z] of land.gardens){
  const k=rand()>.42?2:3
  for(let j=0;j<4;j++)plant(x+(rand()-.5)*1.06,z+rand()*.34,1.16+rand()*.83,.81+rand()*.65,k)
 }
 for(let i=0;i<5600;i++){
  const x=(rand()-.5)*156,z=-91+rand()*17
  if(z<-90.72+.57*sin(x*.274)||Math.abs(x-16)<2.1&&z<-89.6)continue
  if(i%13===0)spot(x,z,1.2,.51,.4)
  const k=rand()>.54?1:0
  plant(x,z,.36+rand()*.69,.28+rand()*.64,k)
 }
 for(let i=-9;i<=9;i++){
  const h=7.85+rand()*5.28,x=i*9.15+4.1,z=-106-rand()*4
  plant(x,z,h*.91,h,4)
  if(i%2===0)plant(x-2,z+2,h*.67,h*.66,4)
 }
 foliage(root,xyz,uv,rgb,idx,rand,false)
 const t=new T.CanvasTexture(mask);t.flipY=false;t.anisotropy=4
 return t
}

