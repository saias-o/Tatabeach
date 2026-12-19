import * as T from 'three'

const {smoothstep:smooth}=T.MathUtils
const bell=(v,center,width)=>Math.exp(-(((v-center)/width)**2))

// Shape Tane in the bind pose. Use the same profile at seams between the
// sleeves and arms, and keep the shirt draped over the waistband.
export function coachShape(g,name){
 const p=g.attributes.position
 if(name==='Shoes'||name==='Hair')return
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),y=p.getY(i),z=p.getZ(i),u=Math.abs(x)
  let a=x,b=y,c=z
  if(name==='Body'){
   const cheek=bell(y,1.623,.063)
   const neck=1-smooth(y,1.56,1.637)
   a*=1+.34*cheek+.23*neck
   c+=.013*cheek*smooth(u,.013,.047)+.023*neck
   b-=.016*bell(y,1.577,.03)
   // Lift the corners of his smile.
   b+=.009*bell(y,1.609,.015)*bell(u,.028,.013)*smooth(z,.09,.11)
  }else if(name==='Trousers'){
   const waist=smooth(y,.57,1.02)
   a*=1+.46*waist
   c*=1+.49*waist
  }else{
   const shirt=name==='Top_tee'
   const torso=shirt?1-smooth(u,.156,.226):0
   const belly=bell(y,1.115,.205)
   const bulk=(.27+.38*belly)*(1-smooth(y,1.396,1.52))
   a+=x*bulk*torso
   c+=((z-.012)*bulk+.089*belly)*torso
   b-=.033*torso*belly*smooth(z,0,.13)
   // Thicken the limbs perpendicular to their relaxed A-pose.
   const arm=(1-torso)*(1-smooth(u,.48,.59))
   const normal=(u-.21)*.69+(y-1.428)*.72
   a+=Math.sign(x)*.69*normal*.41*arm
   b+=.72*normal*.41*arm
   c+=(z+.024)*.44*arm
   if(shirt){
    const collar=smooth(y,1.455,1.5)*(1-smooth(u,.07,.155))
    a+=x*.22*collar
    c+=.024*collar
   }
  }
  p.setXYZ(i,a,b,c)
 }
 if(name!=='Body')g.computeVertexNormals()
}

// A faded two-colour surf club print follows the shirt as the spine turns.
export function coachPrint(material){
 const canvas=document.createElement('canvas')
 canvas.width=512;canvas.height=320
 const ctx=canvas.getContext('2d')
 ctx.fillStyle='#ffedc2'
 ctx.font='italic 1000 124px Arial'
 ctx.textAlign='center'
 ctx.fillText('COACH',256,120,490)
 ctx.fillStyle='#ffc241'
 ctx.beginPath();ctx.arc(256,234,91,Math.PI,2*Math.PI);ctx.fill()
 for(let i=0;i<3;i++){
  const y=229+25*i
  ctx.lineWidth=14;ctx.strokeStyle=i===0?'#ffedc2':'#113e4a'
  ctx.beginPath();ctx.moveTo(48+i*39,y)
  ctx.bezierCurveTo(172,y-46,298,y+45,464-i*39,y-10);ctx.stroke()
 }
 const ink=new T.CanvasTexture(canvas)
 ink.colorSpace=T.SRGBColorSpace
 material.onBeforeCompile=shader=>{
  shader.uniforms.ink={value:ink}
  shader.vertexShader='varying vec3 shirt;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nshirt=position;')
  shader.fragmentShader='varying vec3 shirt; uniform sampler2D ink;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
   #include <color_fragment>
   vec2 label=(shirt.xy-vec2(0.,1.288))/vec2(.362,.226)+.5;
   vec4 pigment=texture2D(ink,label);
   if(shirt.z>.075)diffuseColor.rgb=mix(diffuseColor.rgb,pigment.rgb,.96*pigment.a);
  `)
 }
}

export function outfitCoach(bones,headInverse){
 // Shoulder joints carry the whole arm and hand clear of the wider torso.
 bones[55].position.z+=.107
 bones[74].position.z-=.107
 const face=new T.Group()
 face.applyMatrix4(headInverse)
 bones[36].add(face)
 const add=(g,color)=>{
  const mesh=new T.Mesh(g,new T.MeshStandardMaterial({color,roughness:.89}))
  mesh.castShadow=true
  face.add(mesh)
  return mesh
 }
 const band=add(new T.LatheGeometry([
  [.96,-.021],[1,-.019],[1.01,0],[1,.019],[.96,.021],[.89,.02],[.89,-.02],[.96,-.021]
 ].map(v=>new T.Vector2(...v)),48),0xffbd30)
 band.position.set(0,1.741,.019);band.scale.set(.089,1,.106);band.rotation.z=-.048
 for(const y of [-.01,.01]){
  const stripe=add(new T.CylinderGeometry(1.013,1.013,.005,48,1,true),0xfff0cc)
  stripe.position.copy(band.position);stripe.position.y+=y
  stripe.scale.copy(band.scale);stripe.rotation.copy(band.rotation)
 }
 // Two tapered halves sweep from below the nose around the corners of the mouth.
 for(const side of [-1,1]){
  const curve=new T.CatmullRomCurve3([
   [0,1.627,.131],[.014,1.625,.135],[.034,1.62,.129],[.049,1.607,.121],[.059,1.606,.115]
  ].map(([x,y,z])=>new T.Vector3(x*side,y,z)))
  const tuft=new T.TubeGeometry(curve,20,.014,10,false)
  const p=tuft.attributes.position,v=new T.Vector3()
  for(let i=0;i<p.count;i++){
   const t=Math.floor(i/11)/20
   const scale=(.68+.37*Math.sin(t*Math.PI))*(1-smooth(t,.54,1))
   v.fromBufferAttribute(p,i).lerp(curve.getPointAt(t),1-scale)
   p.setXYZ(i,v.x,v.y,v.z)
  }
  add(tuft,0x46281d)
 }
}
