const T=require('three'),fs=require('fs'),{BVHLoader}=require('three/addons/loaders/BVHLoader.js')
function load(name){
 const {skeleton,clip}=new BVHLoader().parse(fs.readFileSync('raw/'+name+'.bvh','utf8'))
 const root=skeleton.bones[0],tracks=clip.tracks.map(t=>[root.getObjectByName(t.name.split('.')[0])[t.name.split('.')[1]],t.values,t.getValueSize()])
 const frames=[]
 for(let i=0;i<clip.tracks[0].times.length;i++){
  for(const [prop,values,size] of tracks)prop.fromArray(values,i*size)
  root.updateMatrixWorld(true)
  const frame={}
  for(const b of skeleton.bones)frame[b.name]=new T.Vector3().setFromMatrixPosition(b.matrixWorld).multiplyScalar(.056444)
  frames.push(frame)
 }
 return frames
}
module.exports=load
if(require.main===module)for(const id of process.argv.slice(2)){
 const frames=load(id);console.log(id,frames.length)
 const v=a=>a.toArray().map(x=>Math.round(x*100)).join(',')
 for(let i=1;i<frames.length;i+=Math.ceil(frames.length/5)){
  const f=frames[i];console.log(i,v(f.Hips),...['Head','LeftFoot','RightFoot','LeftHand','RightHand','LeftArm'].map(k=>v(f[k].clone().sub(f.Hips))))
 }
}
