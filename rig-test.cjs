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
   // Follow each arm through the reach, the jump and the grab on both rails.
   // Measure the actual bones after IK, including the first knuckle of the hand.
   const pos=i=>bones[i].getWorldPosition(v.clone())
   let wristBend=0,elbowBend=0,wetError=0,armStep=0
   for(const side of [-1,1])for(const mode of ['tube','air','grab']){
    const height=p=>p.y-.04-.16*(side*p.x-.65)
    let prev
    for(let j=0;j<=50;j++){
     const u=j/50,flight=mode==='tube'?0:mode==='air'?u:1
     const grab=mode==='grab'?u:0,width=side>0?.91:1.1
     a.surf(2+u*.36,side,flight,0,{flight,twist:side*flight,rise:1-2*u,grab,grabSide:side,width,
      hand:mode==='tube'?side*u:0,cover:+(mode==='tube'),bank:side*.6,height})
     a.root.updateMatrixWorld(true)
     for(const i of [15,18]){
      const upper=pos(i+1).sub(pos(i)),lower=pos(i+2).sub(pos(i+1)),palm=pos(i===15?29:30).sub(pos(i+2))
      wristBend=Math.max(wristBend,lower.angleTo(palm)*180/Math.PI)
      elbowBend=Math.max(elbowBend,upper.angleTo(lower)*180/Math.PI)
     }
     const arms=bones.slice(15,21).map(b=>b.quaternion.clone())
     if(prev)arms.forEach((q,i)=>armStep=Math.max(armStep,q.angleTo(prev[i])*180/Math.PI))
     prev=arms
     if(j===50&&mode==='tube')wetError=Math.max(wetError,Math.abs(height(a.fingerTip(side))))
     if(grab===1)gripError=Math.max(gripError,pos(17).distanceTo(v.set(-side*.274*width,.115,.091)))
    }
   }
   // Measure the rail hold in the tube separately from the banked air.
   let tubeError=0
   for(const side of [-1,1])for(const width of [.94,1,1.1]){
    a.surf(1,0,0,0,{grab:1,grabSide:side,width,tubeGrab:true,bank:.78*side,cover:1})
    a.root.updateMatrixWorld(true)
    tubeError=Math.max(tubeError,pos(17).distanceTo(v.set(-side*.274*width,.115,.091)))
   }
   for(const kind of ['salute','cheer','flip'])for(let j=0;j<=100;j++){
    const duration=kind==='flip'?1.78:1.55
    a.surf(1+j*.02,0,0,0,{celebration:{kind,duration,elapsed:j*duration/100}})
    a.root.updateMatrixWorld(true)
    if(bones.some(b=>!b.matrixWorld.elements.every(Number.isFinite)))throw Error('Nonfinite gesture')
    if(kind!=='flip'||j<=20||j>=76)for(const k of [4,8]){
     maxDrift=Math.max(maxDrift,pos(k).distanceTo(v.set(.016,.129,k===4?.389:-.29)))
    }
    if(j===48){
     if(kind==='flip')assertPose(pos(1).y>1.8&&pos(22).y<pos(1).y&&pos(4).y>pos(1).y)
     if(kind==='cheer')assertPose(Math.min(pos(17).y,pos(20).y)>pos(22).y)
     if(kind==='salute')assertPose(pos(20).y>pos(19).y+.18&&pos(17).distanceTo(pos(19))<.32)
    }
    function assertPose(ok){if(!ok)throw Error('Invalid pose '+kind+' '+alt)}
   }
   return {bones:bones.length,vertices:w.count,triangles:g.index.count/3,err,maxDrift,gripError,tubeError,frames,hips,wristBend,elbowBend,wetError,armStep}
  })
 })
 console.log(results)
 for(const r of results){
  assert.equal(r.bones,55);assert(r.err<.001);assert(r.maxDrift<.006);assert(r.gripError<.025);assert(r.tubeError<.025)
  assert(r.wristBend<18&&r.elbowBend<120,'Arm folded back during a reach or a trick')
  assert(r.armStep<16,'Arm snapped between poses')
  assert(r.wetError<.025,'Fingertips missed the face of the wave')
  const [trim,low,high]=r.hips
  assert(trim-low>.24&&high-trim>.12)
 }
 }finally{await b.close()}
})()
