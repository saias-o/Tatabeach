import * as T from 'three'
import people from './people.json'
import {coachShape,coachPrint,outfitCoach} from './coach.js'
const cache=new Map()
const arr=(s,C=Float32Array)=>new C(Uint8Array.from(atob(s),x=>x.charCodeAt(0)).buffer)
function texture(data,sRGB=false){
 if(!data)return null
 const tex=new T.TextureLoader().load('data:image/webp;base64,'+data)
 tex.flipY=false
 if(sRGB)tex.colorSpace=T.SRGBColorSpace
 tex.anisotropy=4
 return tex
}
function parts(id){
 if(cache.has(id))return cache.get(id)
 const data=people[id],mats={}
 const meshes=data.parts.map(part=>{
  const hair=part.name==='Hair',face=part.name==='Body'
  const g=new T.BufferGeometry()
  const set=(key,v,n,C)=>g.setAttribute(key,new T.BufferAttribute(arr(v,C),n))
  set('position',part.position,3);set('normal',part.normal,3);set('uv',part.uv,2)
  g.setIndex(new T.BufferAttribute(arr(part.index,Uint16Array),1))
  if(id===2)coachShape(g,part.name)
  if(id<2&&(face||hair)){
   const p=g.attributes.position
   for(let j=0;j<p.count;j++){
    const dy=(id?1.626:1.70)-p.getY(j),z0=id?-.064:.016
    const f=T.MathUtils.smoothstep(dy,.10,.15)
    const x=p.getX(j),z=p.getZ(j)-z0
    const k=hair?1:1-f*(1-Math.min(1,.046/Math.max(.001,Math.hypot(x,z))))
    p.setXYZ(j,x*k,p.getY(j),z0+z*k)
   }
  }
  if(id<2){
   const list=g.index.array,p=g.attributes.position
   const bottom=(id?1.626:1.70)-(hair?.211:.17)
   const keep=[]
   for(let j=0;j<list.length;j+=3){
    if(Math.min(p.getY(list[j]),p.getY(list[j+1]),p.getY(list[j+2]))>bottom)keep.push(list[j],list[j+1],list[j+2])
   }
   g.setIndex(keep)
  }
  if(part.blink){
   g.morphTargetsRelative=true
   g.morphAttributes.position=[new T.BufferAttribute(Float32Array.from(arr(part.blink,Int16Array),v=>v*.000001),3)]
  }
  if(part.joints){
   set('skinIndex',part.joints,4,Uint8Array)
   set('skinWeight',part.weights,4)
  }
  if(!mats[part.mat]){
   const [base,normal,rough]=data.materials[part.mat]
   const m=new T.MeshStandardMaterial({
    color:part.name==="Top_tee"?0xff6a31:face&&id<2?0xf9dfca:0xffffff,map:texture(base,true),normalMap:texture(normal),roughnessMap:texture(rough),
    normalScale:new T.Vector2(.71,-.71),roughness:hair?.78:face?.94:1,
    side:T.DoubleSide,alphaTest:hair?.36:0,alphaToCoverage:hair
   })
   if(id===2&&part.name==='Top_tee')coachPrint(m)
   mats[part.mat]=m
  }
  return {g,m:mats[part.mat],face,hair}
 })
 cache.set(id,meshes)
 return meshes
}
function blink(obj,t){
 if(obj.morphTargetInfluences)obj.morphTargetInfluences[0]=Math.max(0,1-Math.abs(t%4.54-3.52)*10)
}
// A shared, rigid local head follows each existing sports rig. Bind pose looks along +Z.
export function athleteHead(alt){
 const root=new T.Group(),mount=new T.Group()
 root.add(mount);mount.rotation.y=Math.PI
 const y=alt?1.626:1.70,z=alt?-.064:.016
 for(const {g,m,face} of parts(+alt)){
  const obj=new T.Mesh(g,m)
  obj.position.set(0,-y,-z);obj.castShadow=true;obj.receiveShadow=!face
  mount.add(obj)
  if(face)obj.onBeforeRender=()=>blink(obj,performance.now()*.001)
 }
 return root
}
export function localPerson(shop){
 const id=shop?3:2,data=people[id],root=new T.Group()
 const bones=data.bones.map(b=>{
  const bone=new T.Bone()
  if(b.p)bone.position.fromArray(b.p)
  if(b.q)bone.quaternion.fromArray(b.q)
  return bone
 })
 data.bones.forEach((b,i)=>b.c?.forEach(j=>bones[i].add(bones[j])))
 const inv=arr(data.inverse)
 const skeleton=new T.Skeleton(data.joints.map(i=>bones[i]),data.joints.map((_,i)=>new T.Matrix4().fromArray(inv,i*16)))
 root.add(...bones.filter(b=>!b.parent))
 if(!shop)outfitCoach(bones,skeleton.boneInverses[data.joints.indexOf(36)])
 const tracks=data.motion.map(([i,seq])=>[bones[i],Float32Array.from(arr(seq,Int16Array),x=>x/32767)])
 let head
 for(const {g,m,face} of parts(id)){
  const mesh=new T.SkinnedMesh(g,m)
  mesh.frustumCulled=false
  mesh.castShadow=true;mesh.receiveShadow=!face
  mesh.bind(skeleton,new T.Matrix4());root.add(mesh)
  if(face)head=mesh
 }
 const a=new T.Quaternion(),b=new T.Quaternion()
 return {root,bones,pose(dt,t){
  const time=t+(shop?3:0)
  for(const [bone,values] of tracks){
   const f=time*7.5%(values.length/4),i=Math.floor(f)
   a.fromArray(values,4*i);b.fromArray(values,(4*i+4)%values.length)
   bone.quaternion.slerpQuaternions(a,b,f-i).normalize()
  }
  blink(head,time)
 }}
}


parts(2);parts(3)
