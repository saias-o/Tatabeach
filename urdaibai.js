import * as T from 'three'
import {fbm} from './cliff.js'
import {terrainDetail} from './detail.js'
import {smooth,mix} from './session.js'
import {uniforms} from './ocean.js'

const {sin,cos,PI}=Math
// Sketch the skyline from east to west. A low saddle runs up the estuary,
// in front of two offset ridgelines. Heights are in the compressed game scale.
const horizons=[
 [0,0,9,16,24,17,28,21,15,8,2,7,18,16,22,34,25,18,23,27,19,23,16,11,4,0,0],
 [0,8,24,34,30,43,38,26,34,22,14,24,35,39,37,48,31,29,44,37,33,45,21,12,5,0,0],
 [0,11,29,42,63,58,50,54,46,37,28,32,49,66,56,48,65,58,50,67,53,43,19,8,0,0,0]
]
function skyline(row,t){
 const i=Math.floor(t),u=t-i
 const a=row[i],b=row[i+1]??a,m=(b-(row[i-1]??a))*.5,n=((row[i+2]??b)-a)*.5
 return mix(a,b,u*u*(3-2*u))+u*(1-u)*((1-u)*m-u*n)
}

// Four silhouettes at the scale of whole trees. The alpha edge also breaks
// the skyline in the distance without drawing thousands of branch meshes.
function crowns(rand){
 const canvas=document.createElement('canvas'),s=128
 canvas.width=s*4;canvas.height=s
 const c=canvas.getContext('2d')
 for(let j=0;j<4;j++){
  c.save();c.translate(s*(j+.5),0)
  c.beginPath();c.rect(-63,1,126,126);c.clip()
  c.fillStyle='#242424';c.fillRect(-2,63,4,65)
  const clumps=[]
  for(let i=0;i<58;i++){
   const h=rand(),v=19+78*h
   const spread=j===3?46*h:Math.sqrt(1-(2*h-1)**2)*(j===2?31:41)
   const x=(rand()*2-1)*spread+5*sin(j+h*5)
   clumps.push([x,v,8+rand()*12])
  }
  clumps.sort((a,b)=>b[1]-a[1])
  for(const [x,y,r] of clumps){
   const value=183-y*.94+43*rand()-x*.52
   for(let i=0;i<38;i++){
    const a=rand()*2*PI,d=r*Math.sqrt(rand())
    const v=Math.floor(value-2.6*d*sin(a)+31*(rand()-.5))
    c.fillStyle='rgb('+v+','+v+','+v+')'
    c.beginPath();c.arc(x+cos(a)*d,y+sin(a)*d,1.3+rand()*4,0,PI*2);c.fill()
   }
  }
  c.restore()
 }
 return new T.CanvasTexture(canvas)
}

const haze=`
 vec3 mist(vec3 rgb,vec3 p,float layer){
  float range=length(p-cameraPosition);
  float veil=.045+.115*layer+.33*smoothstep(68.,285.,range);
  vec3 air=mix(vec3(.755,.836,.874),vec3(.475,.674,.808),smoothstep(4.,88.,p.y));
  return mix(rgb,air,veil);
 }`

export function urdaibai(root,k){
 let seed=812
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const patches=[],trees=[],size=[],tone=[]
 const ground=new T.ShaderMaterial({uniforms,side:T.DoubleSide,vertexShader:`
  attribute vec4 hillside;
  varying vec4 info;
  varying vec3 p;
  void main(){
   p=position;info=hillside;
   gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
  }`,fragmentShader:`
  uniform sampler2D tex;
  varying vec4 info;
  varying vec3 p;
  ${haze}
  void main(){
   vec2 q=vec2(p.x-.41*p.z,p.z+.41*p.x);
   vec4 grain=texture2D(tex,q*.053);
   vec4 brush=texture2D(tex,q*.0092);
   float crown=grain.g+.23*grain.a+.24*brush.a;
   vec3 shade=mix(vec3(.051,.132,.095),vec3(.23,.36,.176),info.z);
   vec3 wood=shade*(.53+.66*crown+.27*brush.g);
   vec3 pasture=mix(vec3(.30,.445,.18),vec3(.61,.666,.297),brush.g);
   pasture*=.86+.25*grain.a+.14*(grain.g-.5);
   float edge=smoothstep(.22,.80,info.y+.31*(grain.g-.51));
   vec3 land=mix(wood,pasture,edge)*info.x;
   land=mix(vec3(.218,.24,.218),land,smoothstep(.32,1.8,p.y+.77*grain.g));
   gl_FragColor=vec4(mist(land,p,info.w),1.);
  }`})
 for(let layer=0;layer<3;layer++){
  const cols=[540,480,420][layer],rows=60,N=cols+1
  const g=new T.PlaneGeometry(1,1,cols,rows),p=g.attributes.position
  const hill=new T.BufferAttribute(new Float32Array(p.count*4),4)
  g.setAttribute('hillside',hill)
  for(let i=0;i<=cols;i++){
   const a=2.6-5.2*i/cols,u=a*5+13
   const foot=[108,146,193][layer]+6*sin(a*7+layer)+9*cos(a*3+layer)
   const summit=skyline(horizons[layer],u)
   const rim=fbm(17*a,layer,1,273,4)-.5
   for(let j=0;j<=rows;j++){
    const v=j/rows,id=j*N+i
    const radius=foot+v*(layer===0?78:95)
    const x=sin(a)*radius,z=-cos(a)*radius
    const folds=fbm(a*8+v,1.6*v,layer,457,4)-.5
    const spur=fbm(a*23+1.6*folds,v*3,layer,541,3)-.5
    const ridge=.71+.11*sin(5*a+layer)+.12*folds
    const q=v/ridge+.45*folds+.12*spur
    const climb=smooth(-.1,1,q)*(1-smooth(ridge,1,v))
    const y=-5+climb*(summit+5+6*rim+5*folds+2.7*spur)
    p.setXYZ(id,x,y,z)
    // Sloping pastures occupy small clearings bounded by hedgerows.
    const field=fbm(.033*x,layer,.038*z,19,3)
    const meadow=smooth(.56,.64,field)*smooth(1,6,y)*(1-smooth(.5,.71,v))*(layer===2?0:1)
    hill.setXYZW(id,0,meadow,smooth(.23,.79,fbm(.052*x,0,.052*z,92,3)),layer)
   }
  }
  g.computeVertexNormals()
  const n=g.attributes.normal,normal=new T.Vector3(),farms=[]
  for(let id=0;id<p.count;id++){
   normal.fromBufferAttribute(n,id)
   const x=p.getX(id),y=p.getY(id),z=p.getZ(id)
   const sun=normal.dot(uniforms.sun.value)
   const lit=.47+.61*smooth(-.12,.86,sun)+.12*normal.y
   const field=hill.getY(id)*smooth(.56,.83,normal.y)
   hill.setXY(id,lit,field)
   if(y<1.6||id>N*48||id%N===cols)continue
   if(!layer&&field>.75&&rand()<.13&&farms.every(([a,b])=>(x-a)**2+(z-b)**2>420)){
    farms.push([x,z])
    const a=Math.atan2(x,-z),w=2.2+rand()*1.7,h=1.34+.42*rand()
    k.box(x,y-.56,z,w,2*h+1.12,2,0xf5ebd7,1,a)
    k.hip(x,y+h,z,w+.34,2.4,.74,0xa85532,6,a)
    const R=k.turn(x,z,a)
    for(const s of [-1,1])k.box(...R([x+s*.26*w,y+h-.48,z+1.04]),.39,.58,.11,0x414437,0,a)
   }
   if(field>.35||rand()>[.54,.36,.17][layer])continue
   // Barycentric placement on the very same terrain as the grass.
   let r=rand(),t=rand()
   if(r+t>1){r=1-r;t=1-t}
   for(let c=0;c<3;c++){
    const j=id*3+c
    trees.push(p.array[j]*(1-r-t)+r*p.array[j+3]+t*p.array[j+N*3])
   }
   const pine=rand()<.19
   const w=(1.87+rand()*2.5)*(pine?.72:1)
   size.push(w,w*(pine?1.86:.92+rand()*.41),pine?3:Math.floor(3*rand()),layer)
   tone.push((.78+.38*rand())*lit,.68*hill.getZ(id)+.32*rand())
  }
  root.add(new T.Mesh(g,ground))
  patches.push(terrainDetail(g,[57,295,359]))
 }
 const geometry=new T.InstancedBufferGeometry().copy(new T.PlaneGeometry(1,1))
 geometry.setAttribute('base',new T.InstancedBufferAttribute(new Float32Array(trees),3))
 geometry.setAttribute('tree',new T.InstancedBufferAttribute(new Float32Array(size),4))
 geometry.setAttribute('tone',new T.InstancedBufferAttribute(new Float32Array(tone),2))
 geometry.instanceCount=trees.length/3
 const forest=new T.Mesh(geometry,new T.ShaderMaterial({
  uniforms:{atlas:{value:crowns(rand)}},vertexShader:`
   attribute vec3 base;
   attribute vec4 tree;
   attribute vec2 tone;
   varying vec2 coord;
   varying vec3 tint,air;
   ${haze}
   void main(){
    vec3 side=normalize(vec3(cameraPosition.z-base.z,0.,base.x-cameraPosition.x));
    vec3 p=base+side*position.x*tree.x;
    p.y+=(position.y+.15)*tree.y;
    coord=vec2((tree.z+.01+.98*uv.x)*.25,uv.y);
    vec3 rgb=mix(vec3(.08,.209,.154),vec3(.357,.472,.193),tone.y)*tone.x;
    air=mist(vec3(0.),base,tree.w);
    tint=mist(rgb,base,tree.w)-air;
    gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
   }`,fragmentShader:`
   uniform sampler2D atlas;
   varying vec2 coord;
   varying vec3 tint,air;
   void main(){
    vec4 leaf=texture2D(atlas,coord);
    if(leaf.a<.43)discard;
    gl_FragColor=vec4(air+tint*(.08+1.39*leaf.r),1.);
   }`}))
 forest.frustumCulled=false
 root.add(forest)
 return (camera,frustum)=>patches.forEach(update=>update(camera,frustum))
}
