// Run real input and physics with deterministic waves. Test-only camera for the coast.
const fs=require('fs'),{chromium}=require('playwright-core'),assert=require('node:assert/strict')
const input=fs.readFileSync('game.js','utf8')+`
import {channels,longSide} from './session.js'
window.trip=(i,seed)=>{
 if(mode!=='menu')menu()
 destinations.value=i
 start()
 s=new Session(seed,undefined,i)
 sessionFrame(0)
}
window.checkBeach=()=>{
 if(!beach.sign.root.visible)throw Error('Missing beach sign '+s.spot)
 for(const path of channels[s.spot]){
  if(beach.walls.some(([x,z,a,b])=>Math.abs(x-path.beach)<a&&z+b>=-48&&z-b<=-43))throw Error('Blocked entrance '+s.spot)
  for(let z=-42;z<=lineup+path.reach;z++){
   for(const edge of [0,.9,-.9]){
    const x=channelX(path,z)+path.radius*edge
    if(beach.solid?.(x,z))throw Error('Channel blocked at '+[s.spot,x,z])
   }
  }
 }
 // Timed, unassisted trim on the opening wave with actual rock/pier collisions.
 const ride=new Session(71,undefined,s.spot)
 ride.solid=beach.solid
 const tick=(drive=0,steer=0)=>ride.step(1/90,{drive,steer,slide:0,brake:0})
 ride.act('KeyR')
 for(let i=0;i<800&&ride.state!=='glide';i++)tick(1)
 for(let i=0;i<30;i++)tick()
 ride.act('Space')
 const start=ride.t
 for(let i=0;i<2600&&ride.standing;i++)tick(0,i<82?longSide(s.spot):0)
 return {seconds:ride.t-start,x:ride.x,state:ride.state}
}
window.freeMouse=()=>release()
window.advanceRide=n=>{
 const render=renderer.render;renderer.render=()=>{}
 try{for(let i=0;i<n;i++)sessionFrame(1/30)}
 finally{renderer.render=render}
 sessionFrame(0)
 return {move:s.celebration?.kind,state:s.state,grab:s.tubeGrab,slip:s.slip,deep:s.deep,
  warning:s.tubeWarning,risk:s.tubeRisk,scored:!!s.scoredTube}
}
window.inCurrent=()=>{
 const path=currentAt(s.spot,38,-42).path
 s.z=lineup+25;s.x=path.outlet;s.h=yaw=autoYaw=0
 sessionFrame(0)
}
window.inspect=(x,y,z,tx,ty,tz,fov=50)=>{
 camera.position.set(x,y,z);camera.fov=fov;camera.updateProjectionMatrix()
 camera.lookAt(tx,ty,tz);beach.updateStones(camera)
 renderer.render(scene,camera)
}
window.ride=(sign,until)=>{
 const real=renderer.render;renderer.render=()=>{}
 let out=false
 for(let j=0;j<600;j++){
  const w=s.local().coming
  if(w?.w.tube&&w.d<12&&s.h===Math.PI)press('KeyR')
  if(s.state==='paddle'&&!w?.w.tube&&w?.d<5&&s.h===Math.PI)press('Space')
  if(s.state==='glide'&&s.t-s.start>.28)press('Space')
  if(!s.standing&&(s.h>Math.PI||!w?.w.tube))keys.add('ArrowUp');else keys.delete('ArrowUp')
  const k=sign>0?'ArrowRight':'ArrowLeft'
  if(s.standing&&s.t-s.start<.91)keys.add(k);else keys.delete(k)
  sessionFrame(1/30)
  if(s.scoredTube){out=true;break}
  if(s.insideTime>=until&&s.inTube)break
 }
 renderer.render=real
 sessionFrame(0)
 const bones=riders[chosen].root.children.find(o=>o.isSkinnedMesh).skeleton.bones
 const samples=(sign===1?[18,20,34]:[15,17,33]).map(j=>{
  const p=bones[j].getWorldPosition(new V()),dy=p.y-s.water(p.x,p.z)
  return [dy,...riders[chosen].root.worldToLocal(p).toArray()].map(v=>Math.round(v*100)).join(',')
 })
 return {samples,out,time:s.insideTime,touch:s.touchTime,state:s.state,entered:s.inTube,cover:s.cover,button:!$('reach').hidden,pump:!$('pumpKey').hidden,boost:s.boost}
}`
const js=require('esbuild').buildSync({stdin:{contents:input,resolveDir:process.cwd()},bundle:true,write:false}).outputFiles[0].text
const html=fs.readFileSync("Tatabeach.html","utf8").replace(/<script>[\s\S]*?<\/script>/,()=>'<script>'+js+'</script>')
;(async()=>{
 const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 try{
 const errors=[]
 const page=await b.newPage({offline:true,viewport:{width:1280,height:720}})
 page.on("pageerror",e=>{errors.push(e.message);console.log(e.message)})
 page.on("console",e=>{if(e.type()==='error'){errors.push(e.text());console.log(e.text().slice(0,2000))}})
 await page.setContent('<script>window.requestAnimationFrame=f=>window.cb=f</script>'+html)
 const snap=async name=>{await page.waitForTimeout(140);await page.screenshot({path:name+'.jpg',quality:94})}
 await page.evaluate(()=>window.cb(40))
 await page.evaluate(()=>trip(1,71))
 await page.waitForTimeout(320)
 const view=async(name,...args)=>{await page.evaluate(a=>inspect(...a),args);await snap(name)}
 if(!process.argv.includes('--fast')){
  await page.keyboard.press('h')
  await view('gironde',-3,17,-2,6,6,-82,35)
  await view('plage',-4,2.1,-48,5,6.7,-88,54)
  await view('balcons',23,7.23,-84,12,10.65,-100,62)
  await page.keyboard.press('h')
 }
 for(const sign of [1,-1]){
  if(sign<0)await page.evaluate(()=>trip(1,71))
  const run=t=>page.evaluate(([d,t])=>ride(d,t),[sign,t])
  const entry=await run(.36);console.log(entry)
  assert(entry.entered&&entry.button&&entry.pump)
  await snap('entree'+sign)
  if(sign===1)await page.keyboard.down('t')
  else {
   // A captured mouse belongs to the camera: free it to press the on-screen button.
   await page.evaluate(()=>freeMouse())
   const box=await page.locator('#reach').boundingBox()
   await page.mouse.move(box.x+40,box.y+13);await page.mouse.down()
  }
  await page.keyboard.press('Control')
  const inside=await run(sign>0?1.38:.97);console.log(inside);await snap('tube'+sign)
  assert(inside.entered&&inside.boost>0,'pump under the lip')
  if(sign===1)await page.keyboard.up('t');else await page.mouse.up()
  assert(inside.touch>=.4)
  assert(Math.abs(parseInt(inside.samples[2]))<=9,'Finger missed the water')
  const exit=await run(12);console.log(exit)
  assert(exit.out&&!exit.button)
  await snap('sortie'+sign)
 }
 if(!process.argv.includes('--fast')){
  await page.evaluate(()=>trip(2,77));await view('torche',6,10,-10,-15,4,-86,44)
  await page.evaluate(()=>trip(4,77));await view('nazare',19,14,7,55,7,-66,46)
  await page.evaluate(()=>inCurrent())
  assert(await page.locator('#mapKey.danger').isVisible())
  assert.match(await page.locator('#hint').textContent(),/25 m derrière le pic.*travers/)
  await snap('courant')
  await page.keyboard.press('g')
  assert(await page.locator('#mapSheet').isVisible())
  await snap('carte-nazare')
  await page.keyboard.press('g')
  assert(await page.locator('#mapSheet').isHidden())
  await page.evaluate(()=>trip(5,71))
  await page.keyboard.press('h')
  await view('chenal-pipeline',-28,56,-58,-28,1,9,48)
  await page.keyboard.press('h')
  await page.keyboard.press('Space')
  await page.evaluate(()=>advanceRide(7))
  await page.keyboard.press('Space')
  await page.evaluate(()=>advanceRide(6))
  await page.keyboard.press('Space')
  assert((await page.evaluate(()=>advanceRide(9))).deep)
  await snap('canard-profond')
  for(const [index,name] of ['salute','cheer','flip'].entries()){
   await page.evaluate(()=>trip(3,71))
   assert((await page.evaluate(()=>ride(1,.4))).entered)
   await page.keyboard.down('Shift')
   const grab=await page.evaluate(()=>advanceRide(23))
   assert(grab.grab>.98&&grab.slip<.02)
   if(!index)await snap('grab-tube')
   await page.keyboard.up('Shift')
   await page.keyboard.press(String(index+1))
   assert((await page.evaluate(()=>ride(1,12))).out)
   const mid=await page.evaluate(()=>advanceRide(24))
   assert.equal(mid.move,name)
   await snap('sortie-'+name)
   const landed=await page.evaluate(n=>advanceRide(n),[23,32,30][index])
   assert.equal(landed.move,undefined)
   assert.equal(landed.state,'surf')
  }
  // Hold S through the same barrel. Shift should save the line, even
  // after the warning. A queued flip must not survive the failed ride.
  for(const save of [false,true]){
   await page.evaluate(()=>trip(3,71))
   assert((await page.evaluate(()=>ride(1,.32))).entered)
   await page.keyboard.down('s')
   const slow=await page.evaluate(()=>advanceRide(24))
   assert(slow.warning&&slow.risk>0)
   assert(await page.locator('#combo[data-phase=slow] #tubePace').isVisible())
   await page.keyboard.press('3')
   if(save)await page.keyboard.down('Shift')
   else await snap('tube-ralenti')
   // Allow the lip to close the remaining gap after the warning.
   const check=await page.evaluate(()=>advanceRide(48))
   assert(!check.warning&&!check.scored&&!check.move)
   if(save){
    assert(check.grab>.95&&check.risk<slow.risk&&check.state==='surf')
    await snap('tube-rail')
    assert((await page.evaluate(()=>ride(1,12))).out)
    await page.keyboard.up('Shift')
   }else assert.equal(check.state,'fall')
   await page.keyboard.up('s')
  }
  const rides=[]
  for(let i=0;i<9;i++){
   const r=await page.evaluate(i=>{trip(i,71);return checkBeach()},i)
   assert(r.seconds>18.5&&r.state==='paddle'&&Math.abs(r.x)>75,'Short or blocked ride '+i+' '+JSON.stringify(r))
   rides.push(r.seconds.toFixed(1))
  }
  console.log('Long shoulders passed (s)',rides.join(' / '))
 }
 assert.deepEqual(errors,[]);console.log('PASS')
 }finally{await b.close()}
})()
