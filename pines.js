import * as T from 'three'
import {uniforms} from './ocean.js'

const V=T.Vector3,{cos,sin,PI}=Math
const rng=seed=>()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)

// Draw a forked spray of twigs once, with light catching the new growth.
function needles(){
 const canvas=document.createElement('canvas'),rand=rng(843)
 canvas.width=512;canvas.height=384
 const ctx=canvas.getContext('2d')
 ctx.lineCap='round'
 function twig(x,y,angle,len,depth){
  const u=x+len*sin(angle),v=y-len*cos(angle)
  ctx.strokeStyle='#443726';ctx.lineWidth=depth*1.65+.8
  ctx.beginPath();ctx.moveTo(x,y);ctx.quadraticCurveTo(x+(u-x)*.67,y+(v-y)*.34,u,v);ctx.stroke()
  if(depth>0){
   for(const s of [-1,1])twig(u,v,.68*angle+s*(.22+.89*rand()),len*(.55+.25*rand()),depth-1)
   return
  }
  const tone=12+rand()*12+(310-v)*.036
  for(let i=0;i<78;i++){
   const a=rand()*6.28,r=Math.sqrt(rand()),dx=r*29*cos(a),dy=r*21*sin(a)
   const light=tone-dy*.48+10*rand()-8
   ctx.fillStyle='hsl('+(82+rand()*44)+' 32% '+light+'%)'
   ctx.beginPath();ctx.ellipse(u+dx,v+dy,1.3+rand()*3,3+rand()*9,angle+dx*.045+rand()-.5,0,2*PI);ctx.fill()
  }
 }
 for(let i=0;i<9;i++)twig(256,381,(i-4)*.277,77+rand()*24,5)
 const map=new T.CanvasTexture(canvas)
 map.premultiplyAlpha=true;map.anisotropy=4
 return map
}

// Use the same trunk path and branch endpoints for all three levels.
function pine(seed,level){
 const rand=rng(seed),xyz=[],uv=[],tone=[],index=[]
 const vert=(p,u,v,k)=>{xyz.push(...p.toArray());uv.push(u,v);tone.push(k)}
 function limb(a,b,r,s,n){
  const dir=b.clone().sub(a).normalize(),right=new V(0,0,1).cross(dir).normalize()
  const back=dir.clone().cross(right)
  const offset=xyz.length/3
  for(let i=0;i<=n;i++){
   const angle=i*2*PI/n
   const d=right.clone().multiplyScalar(cos(angle)).addScaledVector(back,sin(angle))
   const shade=-.65-.38*Math.max(0,d.x*.6+d.y*.5-d.z*.6)
   vert(a.clone().addScaledVector(d,r),i/n,0,shade)
   vert(b.clone().addScaledVector(d,s),i/n,1,shade)
   const j=offset+i*2
   if(i<n)index.push(j,j+2,j+1,j+1,j+2,j+3)
  }
 }
 function spray(p,a,w,h,k,tilt){
  const side=new V(cos(a),0,sin(a)),up=new V(-sin(a)*tilt,1,cos(a)*tilt).normalize()
  const i=xyz.length/3
  for(const t of [0,1])for(const s of [-1,1]){
   const tip=p.clone().addScaledVector(side,s*w*(t?.55:.39)).addScaledVector(up,h*t)
   vert(tip,(s+1)/2,t,k)
  }
  index.push(i,i+1,i+2,i+1,i+3,i+2)
 }
 const lean=.08+.15*rand(),bend=rand()*.07
 const axis=t=>new V(lean*t*t+bend*sin(t*7),t,.038*sin(8*t))
 const trunk=[0,.12,.32,.49,.63,.74,.85]
 for(let j=1;j<trunk.length;j++){
  const t=trunk[j-1],s=trunk[j]
  limb(axis(t),axis(s),t?.019-.014*t:.031,.019-.014*s,[8,5,3][level])
 }
 for(let i=0;i<15;i++){
  const a=i*2.4+.55*rand(),t=i/14
  const slot=1+Math.floor(t*3.89+rand()*.46)
  const root=axis(trunk[slot]).lerp(axis(trunk[slot+1]),.34+.63*rand())
  const r=(.24+.095*rand())*(1-.89*t*t)
  const tip=axis(.49+.33*t+.08*rand()).add(new V(cos(a)*r,0,sin(a)*r))
  const elbow=root.clone().lerp(tip,.63);elbow.y-=.036;elbow.x+=.04*sin(7*a)
  const width=.24+.15*rand(),h=.17+.1*rand(),shade=.62+.34*t+.16*rand()
  if(level===2&&i%2)continue
  if(level===0){
   limb(root,elbow,.009,.005,4);limb(elbow,tip,.005,.002,3)
   const fork=elbow.clone().lerp(tip,.65).add(new V(.09*sin(a),.04,-.09*cos(a)))
   limb(elbow,fork,.004,.001,3)
   spray(fork,a+.37,width*.74,h*.79,shade*.95,-.47)
  }else limb(root,tip,.008,.002,3)
  const scale=level===2?1.27:1
  spray(tip,a,width*scale,h,shade,.36)
  spray(tip,a+1.57,width*scale,h*.96,shade*.94,-.66)
  if(level===0)spray(tip,a-.63,width*.88,h,shade,1.43)
 }
 const g=new T.BufferGeometry()
 for(const [name,data,size] of [['position',xyz,3],['uv',uv,2],['tone',tone,1]])g.setAttribute(name,new T.Float32BufferAttribute(data,size))
 g.setIndex(index)
 return g
}

export function pineForest(root,trees,height){
 const material=new T.ShaderMaterial({
  uniforms:{time:uniforms.time,noiseMap:uniforms.tex,sprayMap:{value:needles()}},
  side:T.DoubleSide,
  vertexShader:`
   attribute float tone;
   uniform float time;
   varying vec2 st;
   varying vec3 world;
   varying float shade;
   void main(){
    st=uv;shade=tone;
    world=(instanceMatrix*vec4(position,1.)).xyz;
    if(tone>0.)world.x+=.064*uv.y*sin(.85*world.x+world.z*.41+time*1.6);
    gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
   }`,
  fragmentShader:`
   uniform sampler2D noiseMap,sprayMap;
   varying vec2 st;
   varying vec3 world;
   varying float shade;
   void main(){
    vec3 col;
    float dist=length(world-cameraPosition);
    if(shade>0.){
     vec4 sprig=texture2D(sprayMap,st);
     if(sprig.a<.32)discard;
     col=sprig.rgb/max(sprig.a,.57)*shade*(.67+.55*st.y);
     col+=vec3(.11,.075,.026)*smoothstep(.59,.98,st.y);
    }else{
     vec4 bark=texture2D(noiseMap,vec2(world.x+world.z,world.y*.13)*1.61);
     col=mix(vec3(.129,.085,.064),vec3(.52,.36,.25),.57*bark.g+.43*bark.a)*(-shade);
     col*=.78+.22*smoothstep(.03,.24,bark.b);
    }
    gl_FragColor=vec4(mix(col,vec3(.58,.68,.75),.7*smoothstep(29.,178.,dist)),1.);
   }`
 })
 const rand=rng(102)
 const variants=[0,1,2].map(i=>[0,1,2].map(level=>{
  const mesh=new T.InstancedMesh(pine(31+i*88,level),material,Math.ceil(trees.length/3))
  mesh.frustumCulled=false;mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
  root.add(mesh);return mesh
 }))
 const batches=variants.flat()
 const list=trees.map(([x,z,h],i)=>{
  const y=height(x,z)-.19
  const matrix=new T.Matrix4().compose(new V(x,y,z),new T.Quaternion().setFromAxisAngle(new V(0,1,0),rand()*6.28),new V(h*(.84+.37*rand()),h,h))
  return {matrix,batch:variants[i%3],sphere:new T.Sphere(new V(x,y+h*.54,z),h*.84),level:2}
 })
 return {
  update(camera,frustum){
   for(const m of batches)m.count=0
   for(const tree of list){
    if(!frustum.intersectsSphere(tree.sphere))continue
    const d=camera.position.distanceTo(tree.sphere.center)
    tree.level=d<(tree.level===0?25:22)?0:d<(tree.level===1?61:55)?1:2
    const mesh=tree.batch[tree.level]
    mesh.setMatrixAt(mesh.count++,tree.matrix)
   }
   for(const m of batches)if(m.visible=m.count>0)m.instanceMatrix.needsUpdate=true
  },
  shadows(c){
   c.save();c.setTransform(12.8,0,0,12.8,1024,116*12.8)
   for(const [x,z,h] of trees){
    c.strokeStyle='#47423e';c.lineWidth=.029*h
    c.beginPath();c.moveTo(x,z);c.lineTo(x-.36*h,z+.59*h);c.stroke()
    for(let i=0;i<9;i++){
     const a=i*2.4
     c.fillStyle='rgba(25,27,29,.48)';c.beginPath()
     c.ellipse(x-h*(.39+.22*cos(a)),z+h*(.6+.24*sin(a)),h*.18,h*.21,a,0,2*PI);c.fill()
    }
   }
   c.restore()
  }
 }
}
