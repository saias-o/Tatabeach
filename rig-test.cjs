const assert=require('node:assert/strict')
const esbuild=require('esbuild'),{chromium}=require('playwright-core')
;(async()=>{
 const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 try{
 const page=await b.newPage({offline:true})
 const bundle=esbuild.buildSync({entryPoints:['athlete.js'],bundle:true,format:'iife',globalName:'rigTest',write:false}).outputFiles[0].text
 await page.addScriptTag({content:bundle})
 const results=await page.evaluate(()=>{
  return [false,true].map(alt=>{
   const a=rigTest.athlete(alt),m=a.root.children.find(n=>n.isSkinnedMesh),g=m.geometry
   const bones=m.skeleton.bones,v=m.position.clone(),w=g.attributes.skinWeight
   let err=0,maxDrift=0,gripError=0,frames=0
   for(let j=0;j<w.count;j++)err=Math.max(err,Math.abs(1-w.getX(j)-w.getY(j)-w.getZ(j)-w.getW(j)))
   for(let j=0;j<120;j++){
    const t=j*.21,turn=Math.sin(t)
    if(j<30)a.walk(.05,t,2.7+2.6*turn)
    else if(j<60)a.surf(t,turn*2,.1,.9*Math.abs(turn))
    else if(j>=90){
     const grabSide=j<105?-1:1,grab=Math.min(1,(j%15)/9)
     a.surf(t,turn,1,.25,{grab,grabSide,flight:1,rail:.3*turn})
    }
    else a.paddle({stroke:t,strokeWeight:.9,depth:.42,swimming:j>75,turn})
    a.root.updateMatrixWorld(true)
    if(bones.some(b=>!b.matrixWorld.elements.every(Number.isFinite)))throw Error('Nonfinite transform')
    if(j>=90&&j%15>=9){
     bones[17].getWorldPosition(v)
     gripError=Math.max(gripError,Math.hypot(v.x-(j<105?.274:-.274),v.y-.115,v.z-.091))
    }
    if(j>=30&&j<60||j>=90)for(const k of [4,8]){
     bones[k].getWorldPosition(v)
     maxDrift=Math.max(maxDrift,Math.abs(v.y-.129))
    }
    for(let i=0;i<w.count;i+=113){
     m.getVertexPosition(i,v)
     if(!Number.isFinite(v.length())||v.length()>2.3)throw Error('Invalid deformation')
    }
    frames++
   }
   // Exercise the deep squat and full extension with both feet planted,
   // including the shorter rider leaning through a loaded turn.
   const hips=[]
   for(const turn of [0,-3,3])for(const [coil,extension] of [[0,0],[1,0],[0,1]]){
    a.surf(1,turn,0,0,{coil,extension,rail:turn/3,drive:1})
    a.root.updateMatrixWorld(true)
    if(!turn)hips.push(bones[1].getWorldPosition(v).y)
    for(const k of [4,8]){
     bones[k].getWorldPosition(v)
     maxDrift=Math.max(maxDrift,Math.hypot(v.x-.016,v.y-.129,v.z-(k===4?.389:-.29)))
    }
   }
   return {bones:bones.length,vertices:w.count,triangles:g.index.count/3,err,maxDrift,gripError,frames,hips}
  })
 })
 console.log(results)
 for(const r of results){
  assert.equal(r.bones,55);assert(r.err<.001);assert(r.maxDrift<.006);assert(r.gripError<.025)
  const [trim,low,high]=r.hips
  assert(trim-low>.24&&high-trim>.12)
 }
 }finally{await b.close()}
})()
