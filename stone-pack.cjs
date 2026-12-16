const fs=require('node:fs'),{chromium}=require('playwright-core')
const {MeshoptSimplifier:opt}=require('meshoptimizer')
const encode=a=>Buffer.from(a.buffer,a.byteOffset,a.byteLength).toString('base64')
;(async()=>{
 await opt.ready
 const browser=await chromium.launch({channel:'chrome'})
 try{
 const page=await browser.newPage({offline:true})
 const rocks=[]
 for(const name of ['namaqualand_boulder_04','namaqualand_boulder_03','namaqualand_boulder_06']){
  const path='raw/'+name
  const gltf=JSON.parse(fs.readFileSync(path+'.gltf')),bytes=fs.readFileSync(path+'.bin')
  const get=i=>{
   const a=gltf.accessors[i],b=gltf.bufferViews[a.bufferView]
   const C=a.componentType===5126?Float32Array:a.componentType===5123?Uint16Array:Uint32Array
   return new C(bytes.buffer,bytes.byteOffset+(b.byteOffset||0)+(a.byteOffset||0),a.count*({VEC2:2,VEC3:3}[a.type]||1))
  }
  const {attributes:A,indices}=gltf.meshes[0].primitives[0],pos=get(A.POSITION),normal=get(A.NORMAL),uv=get(A.TEXCOORD_0)
  const {min,max}=gltf.accessors[A.POSITION],span=max.map((x,j)=>x-min[j])
  const lod=[]
  let index=Uint32Array.from(get(indices))
  for(const tris of [5400,1120,220]){
   const [ids,error]=opt.simplifyWithAttributes(index,pos,3,uv,2,[.027,.027],null,tris*3,1,[])
   index=ids.slice()
   const [map,count]=opt.compactMesh(ids)
   const xyz=new Uint16Array(count*3),n=new Int8Array(count*3),st=new Uint16Array(count*2)
   map.forEach((v,i)=>{
    if(v>=count)return
    for(let k=0;k<3;k++){
     xyz[3*v+k]=Math.round(65535*(pos[3*i+k]-min[k])/span[k])
     n[3*v+k]=Math.round(127*normal[3*i+k])
     if(k<2)st[2*v+k]=Math.round(65535*Math.max(0,Math.min(1,uv[2*i+k])))
    }
   })
   console.log(name,ids.length/3,count,error)
   if(count>65535)throw Error('16 bit index exceeded')
   lod.push([xyz,n,st,Uint16Array.from(ids)].map(encode))
  }
  const textures=[]
  for(const kind of ['diff','nor_gl','arm']){
   const jpg=encode(fs.readFileSync(path+'-'+kind+'.jpg'))
   textures.push(await page.evaluate(async([jpg,kind])=>{
    const img=new Image();img.src='data:image/jpeg;base64,'+jpg;await img.decode()
    const c=document.createElement('canvas'),s=kind==='arm'?384:896;c.width=c.height=s
    const ctx=c.getContext('2d');ctx.imageSmoothingQuality='high';ctx.drawImage(img,0,0,s,s)
    return c.toDataURL('image/webp',kind==='nor_gl'?.9:.84).split(',')[1]
   },[jpg,kind]))
  }
  rocks.push({name,span,lod,textures})
 }
 fs.writeFileSync('stones.json',JSON.stringify(rocks))
 }finally{await browser.close()}
})()


