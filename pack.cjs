// Offline asset compiler. Raw downloads are never loaded by the shipped game.
const fs=require('node:fs'),{chromium}=require('playwright-core')
const list=['sand_02','gravelly_sand','sparse_grass','white_plaster_rough_01','roof_slates_02','rustic_stone_wall','wood_planks_grey','cliff_side','rock_06']
const to64=bytes=>Buffer.from(bytes).toString('base64')
const b64=a=>to64(new Uint8Array(a.buffer,a.byteOffset,a.byteLength))
;(async()=>{
 const b=await chromium.launch({channel:'chrome'})
 try{
 const page=await b.newPage({offline:true})
 async function pack(bytes,size,quality=0.86,displacement){
  return page.evaluate(async([bytes,size,q,height])=>{
   const read=async s=>createImageBitmap(new Blob([Uint8Array.from(atob(s),x=>x.charCodeAt(0))]))
   const canvas=document.createElement('canvas'),source=await read(bytes)
   canvas.width=Math.min(size,source.width);canvas.height=Math.round(source.height*canvas.width/source.width)
   const {width:w,height:h}=canvas,c=canvas.getContext('2d',{willReadFrequently:true})
   c.imageSmoothingQuality='high';c.drawImage(source,0,0,w,h);source.close()
   if(height){
    const arm=c.getImageData(0,0,w,h),img=await read(height)
    c.drawImage(img,0,0,w,h);img.close()
    const disp=c.getImageData(0,0,w,h)
    for(let i=0;i<arm.data.length;i+=4)arm.data[i+2]=disp.data[i]
    c.putImageData(arm,0,0)
   }
   return canvas.toDataURL('image/webp',q).split(',')[1]
  },[to64(bytes),size,quality,displacement?to64(displacement):null])
 }
 const cliffOnly=process.argv.includes('--cliff')
 const maps=process.argv.includes('--actors')||cliffOnly?require('./materials.json'):[]
 for(const [i,name] of list.entries()){
  if(process.argv.includes('--actors')||cliffOnly&&i<7)continue
  const get=k=>fs.readFileSync('maps/'+name+'-'+k+'.jpg')
  const s=name==='cliff_side'?1536:i===0||i===1||i===5||i===8?1024:512
  const set=[await pack(get('diff'),s,.86),await pack(get('nor_gl'),s,.91),await pack(get('arm'),name==='cliff_side'?1024:512,.91,get('disp'))]
  maps[i]=set
  console.log(name,set.map(x=>x.length))
 }
 fs.writeFileSync('materials.json',JSON.stringify(maps))
 if(cliffOnly)return
 const people=[]
 for(const [id,file] of ['carlos_casual','mei_casual','leo_smart','priya_casual'].entries()){
  const glb=fs.readFileSync('raw/'+file+'.glb'),off=20+glb.readUInt32LE(12)
  const doc=JSON.parse(glb.toString('utf8',20,off)),rigged=id>=2
  function bytes(i){
   const view=doc.bufferViews[i],start=off+8+(view.byteOffset||0)
   return glb.subarray(start,start+view.byteLength)
  }
  function attrib(k){
   const a=doc.accessors[k]
   if(a.sparse){const v=new Float32Array(3*a.count),sp=a.sparse,ix=bytes(sp.indices.bufferView),vs=bytes(sp.values.bufferView);for(let j=0;j<sp.count;j++)for(let h=0;h<3;h++)v[ix.readUInt16LE(j*2)*3+h]=vs.readFloatLE(j*12+4*h);return v}
   const buf=bytes(a.bufferView),Ctor=({5121:Uint8Array,5123:Uint16Array,5126:Float32Array})[a.componentType]
   if(!Ctor||a.sparse||a.byteOffset||doc.bufferViews[a.bufferView].byteStride)throw Error('Layout '+k)
   return new Ctor(buf.buffer,buf.byteOffset,buf.byteLength/Ctor.BYTES_PER_ELEMENT)
  }
  const person={parts:[],materials:{}}
  for(const name of id===2?['Body','Hair','Skin_tee','Top_tee','Trousers','Shoes']:rigged?['Body','Hair','Outfit_original','Skin_original']:['Body','Hair']){
   const mesh=doc.meshes[doc.nodes.find(o=>o.name===name).mesh],p=mesh.primitives[0],a=p.attributes
   const part={name,mat:p.material,position:b64(attrib(a.POSITION)),normal:b64(attrib(a.NORMAL)),uv:b64(attrib(a.TEXCOORD_0)),index:b64(Uint16Array.from(attrib(p.indices)))}
   if(name==='Body'){
    const left=attrib(p.targets[8].POSITION),right=attrib(p.targets[9].POSITION)
    part.blink=b64(Int16Array.from(left,(v,i)=>Math.round((v+right[i])*1e6)))
   }
   if(rigged){
    part.joints=b64(Uint8Array.from(attrib(a.JOINTS_0)))
    part.weights=b64(attrib(a.WEIGHTS_0))
   }
   person.parts.push(part)
   if(person.materials[p.material])continue
   const mat=doc.materials[p.material],props=mat.pbrMetallicRoughness
   const tex=async(info,size,q)=>info?pack(bytes(doc.images[doc.textures[info.index].extensions.EXT_texture_webp.source].bufferView),size,q):null
   person.materials[p.material]=[await tex(props.baseColorTexture,name==='Body'?1024:768,.91),await tex(mat.normalTexture,512,.9),await tex(props.metallicRoughnessTexture,384,.78)]
  }
  if(rigged){
   const skin=doc.skins[0],idle=doc.animations.find(a=>a.name==='Idle')
   person.joints=skin.joints
   person.inverse=b64(attrib(skin.inverseBindMatrices))
   person.bones=doc.nodes.slice(0,80).map(n=>({p:n.translation,q:n.rotation,c:n.children}))
   person.motion=[]
   for(const {target,sampler} of idle.channels){
    if(target.path!=='rotation'||target.node<36)continue
    const src=attrib(idle.samplers[sampler].output)
    const frames=[]
    for(let j=0;j<src.length;j+=8)frames.push(...src.slice(j,j+4))
    person.motion.push([target.node,b64(Int16Array.from(frames,v=>Math.round(v*32767)))])
   }
  }
  console.log(file,JSON.stringify(person).length)
  people.push(person)
 }
 fs.writeFileSync('people.json',JSON.stringify(people))
 }finally{await b.close()}
})().catch(err=>{console.error(err);process.exitCode=1})

