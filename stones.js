import * as T from 'three'
import data from './stones.json'
const decode=(s,C)=>new C(Uint8Array.from(atob(s),x=>x.charCodeAt(0)).buffer)
const assets=data.map(({textures,span,lod})=>{
 const [map,normalMap,arm]=textures.map((src,i)=>{
  const t=new T.TextureLoader().load('data:image/webp;base64,'+src)
  if(!i)t.colorSpace=T.SRGBColorSpace
  t.flipY=false;t.anisotropy=2
  return t
 })
 const mat=new T.MeshStandardMaterial({map,normalMap,aoMap:arm,roughnessMap:arm,roughness:.96})
 mat.onBeforeCompile=s=>{
  const vary='varying float baseHeight, tide;\n'
  s.vertexShader=vary+s.vertexShader.replace('#include <project_vertex>',`
   #include <project_vertex>
   baseHeight=position.y;
   tide=(instanceMatrix*vec4(position,1.)).y;
  `)
  s.fragmentShader=vary+s.fragmentShader.replace('#include <color_fragment>',`
   #include <color_fragment>
   float damp=1.-smoothstep(.06,.69,tide+.135*(diffuseColor.g-.26));
   diffuseColor.rgb*=mix(vec3(.23,.26,.24),vec3(1.),smoothstep(.1,.55,baseHeight));
   diffuseColor.rgb*=mix(vec3(1.),vec3(.39,.47,.44),damp);
  `).replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.24,damp*.84);')
   .replace('#include <colorspace_fragment>',`#include <colorspace_fragment>
    gl_FragColor.rgb=mix(gl_FragColor.rgb,vec3(.59,.53,.58),.8*smoothstep(38.,171.,length(vViewPosition)));
   `)
 }
 const geos=lod.map(([pos,n,uv,index])=>{
  const g=new T.BufferGeometry(),a=Float32Array.from(decode(pos,Uint16Array),(v,i)=>v/65535-(i%3===1?0:.5))
  g.setAttribute('position',new T.BufferAttribute(a,3))
  const normals=Float32Array.from(decode(n,Int8Array),(v,i)=>v*span[i%3]/127)
  g.setAttribute('normal',new T.BufferAttribute(normals,3));g.normalizeNormals()
  g.setAttribute('uv',new T.BufferAttribute(decode(uv,Uint16Array),2,true))
  g.setIndex(new T.BufferAttribute(decode(index,Uint16Array),1))
  return g
 })
 return {geos,mat,span}
})
// Scanned boulder maps, reused by the cliff faces: albedo, OpenGL normals, AO/roughness.
export function rockTextures(i){
 const m=assets[i].mat
 for(const t of [m.map,m.normalMap,m.roughnessMap]){t.wrapS=t.wrapT=T.RepeatWrapping;t.needsUpdate=true}
 return {map:m.map,normal:m.normalMap,arm:m.roughnessMap}
}
export function stoneField(root,north){
 let seed=north?7133:391
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const list=[],temp=new T.Object3D()
 function add(x,y,z,r,small=false,slab=false){
  const id=Math.floor(random()*3),span=assets[id].span
  const angle=random()*6.28,h=r*(.84+.54*random()),w=r*(1.72+.33*random()),d=w*Math.max(.68,span[0]/span[2])
  temp.rotation.set(.16*(random()-.5),angle,.14*(random()-.5),'YXZ')
  if(slab){
   temp.rotation.set(-.12-.13*random(),-.53+.35*(random()-.5),.09*(random()-.5),'YXZ')
   temp.scale.set(1.67*r,.88*h,2.62*r)
  }else temp.scale.set(d,h,w)
  temp.position.set(x,y-h*(slab?.53:.25),z);temp.updateMatrix()
  const color=new T.Color(slab?0xd4d8dc:north?0xc1d4e4:0x9aa59f).multiplyScalar(.66+.39*random())
  if(slab){color.g*=1.24;color.b*=1.57}
  const sphere=new T.Sphere(new T.Vector3(x,y+.22*h,z),(slab?1.9:1.53)*r)
  list.push({id,m:temp.matrix.clone(),color,sphere,r,x,z,w,d,h,angle,level:-1})
  if(!small&&!slab&&r<4)for(let i=0;i<4;i++){
   const a=random()*6.28,s=r*(.69+.55*random())
   add(x+Math.sin(a)*s,y-.014,z+Math.cos(a)*s,r*(.064+.21*random()),true)
  }
 }
 function shadows(c){
  for(const {x,z,w,d,angle,h} of list){
   c.save();c.translate((x+80)*12.8,(z+116)*12.8)
   c.transform(1,0,-.31,1,0,0)
   c.translate(0,h*4);c.rotate(-angle);c.scale(d*11.3,w*11.3+h*4)
   const g=c.createRadialGradient(0,0,0,0,0,1)
   g.addColorStop(0,'#000');g.addColorStop(.54,'#111111f5');g.addColorStop(1,'#1110')
   c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore()
  }
 }
 function finish(){
  const batches=assets.map(({geos,mat},id)=>geos.map(g=>{
   const m=new T.InstancedMesh(g,mat,list.filter(o=>o.id===id).length)
   m.frustumCulled=false;m.count=0;m.instanceMatrix.setUsage(T.DynamicDrawUsage)
   root.add(m);return m
  }))
  const frustum=new T.Frustum(),vp=new T.Matrix4()
  return camera=>{
   camera.updateMatrixWorld()
   frustum.setFromProjectionMatrix(vp.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
   for(const group of batches)for(const m of group)m.count=0
   for(const o of list){
    if(!frustum.intersectsSphere(o.sphere))continue
    const ratio=camera.position.distanceTo(o.sphere.center)/o.r
    if(ratio>175)continue
    o.level=ratio<(o.level===0?8:6.5)?0:ratio<(o.level===1?24:20)?1:2
    const m=batches[o.id][o.level],k=m.count++
    m.setMatrixAt(k,o.m);m.setColorAt(k,o.color)
   }
   for(const group of batches)for(const m of group)if(m.visible=m.count>0){
    m.instanceMatrix.needsUpdate=m.instanceColor.needsUpdate=true
   }
   return frustum
  }
 }
 return {add,shadows,finish}
}
