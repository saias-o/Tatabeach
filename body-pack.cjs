// CC0 MakeHuman body topology, adult macro targets and skinning weights.
const fs=require('fs'),T=require('three'),rig=require('./raw/rig.json'),mac=require('./raw/macros.json')
function decode(file,layout){
 const buf=require('zlib').gunzipSync(fs.readFileSync('raw/'+file+'.bin.gz')),view={}
 for(const [key,[off,count,k,fmt]] of Object.entries(layout)){
  const C={f:Float32Array,I:Uint32Array,h:Int16Array,H:Uint16Array}[k]
  const dst=new C(buf.buffer,buf.byteOffset+off,count)
  if(fmt==='planes'||fmt==='xyz'){
   const raw=buf.subarray(off,off+2*count).slice(),src=Buffer.from(raw)
   for(let j=0;j<count;j++){
    const from=fmt==='xyz'?j%3*(count/3)+Math.floor(j/3):j
    dst[j]=src[from]|(src[count+from]<<8)
   }
  }
  view[key]=dst
 }
 return view
}
const base=decode('base',require('./raw/base.json').layout),skin=decode('skin',rig.layout),targets=decode('macros',mac.layout)
const pack=a=>Buffer.from(a.buffer,a.byteOffset,a.byteLength).toString('base64')
const models=['male','female'].map((sex,alt)=>{
 const coords=base.positions.slice()
 for(const [name,w] of [[(alt?'asian':'caucasian')+'-'+sex+'-young',1],['universal-'+sex+'-young-maxmuscle-averageweight',alt?.46:.76]]){
  const gap=targets[name+':g'],v=targets[name+':d']
  let ix=-1
  for(let i=0;i<gap.length;i++){
   ix+=gap[i]
   for(let d=0;d<3;d++)coords[3*ix+d]+=mac.quant*w*v[3*i+d]
  }
 }
 const point=i=>new T.Vector3().fromArray(coords,3*i)
 const rest=rig.bones.map(b=>{
  const group=rig.cubes[b.head.cube]
  return group.reduce((v,j)=>v.add(point(j)),new T.Vector3()).divideScalar(group.length)
 })
 const foot=rest[0].clone(),ratio=(alt?1.69:1.817)/(Math.max(...Array.from(base.source,j=>coords[3*j+1]))-foot.y)
 const remap=p=>p.sub(foot).multiplyScalar(ratio).applyAxisAngle(new T.Vector3(0,1,0),Math.PI)
 rest.forEach(remap)
 console.log(sex,rest.slice(0,25).map((v,i)=>rig.bones[i].name+':'+v.toArray().map(n=>n.toFixed(3))).join(' '))
 const kept=new Map(),pos=[],idx=[],joints=[],weights=[]
 const points=Array.from(base.source,j=>remap(point(j)))
 const use=j=>{
  const i=base.source[j]
  if(kept.has(i))return kept.get(i)
  const k=kept.size;kept.set(i,k)
  pos.push(...points[j].toArray())
  joints.push(...skin.joints.slice(i*4,i*4+4))
  weights.push(...skin.weights.slice(i*4,i*4+4))
  return k
 }
 for(let i=0;i<base.indices.length;i+=3){
  const tri=base.indices.slice(i,i+3)
  if(tri.some(j=>points[j].y>rest[21].y+.006||points[j].y>rest[21].y-.055&&points[j].z<rest[21].z-.11))continue
  for(const j of tri)idx.push(use(j))
 }
 console.log(kept.size,idx.length/3,Math.min(...pos.filter((_,i)=>i%3===1)),Math.max(...weights))
 return {rest:rest.map(v=>v.toArray()),position:pack(Int16Array.from(pos,v=>Math.round(v*15000))),index:pack(new Uint16Array(idx)),joints:pack(new Uint8Array(joints)),weights:pack(Uint16Array.from(weights,v=>Math.round(v*65535)))}
})
fs.writeFileSync('bodies.json',JSON.stringify({parents:rig.bones.map(b=>b.parent),models}))
