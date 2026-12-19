// Offline views from the lineup and the beach on the US East Coast.
const fs=require('node:fs'),{chromium}=require('playwright-core')
const input=fs.readFileSync('game.js','utf8')+`
window.inspectWash=(spot,seconds,x,y,z,tx,ty,tz,fov)=>{
 if(!s||s.spot!==spot){
  if(mode!=='menu')menu()
  destinations.value=spot;start()
 }
 if(!beach.solid||beach.solid(0,14))throw Error('Lineup inaccessible')
 if(spot===6&&(!beach.solid(31,0)||beach.solid(34,0)||beach.solid(31,1.8)||!beach.solid(31,6)))throw Error('Pier collision')
 if(spot===7&&!Array.from({length:6},(_,i)=>beach.solid(-73+i,-27)).some(Boolean))throw Error('Missing groyne')
 s=new Session(71,undefined,spot)
 if(seconds===0){
  s.h=autoYaw=yaw=spot===7?0:Math.PI
  sessionFrame(0)
  camera.updateMatrixWorld();beach.updateStones(camera);renderer.render(scene,camera)
  return
 }
 s.t=seconds
 for(const wave of s.waves)wave.z-=s.t*3.65
 s.x=x;s.z=z
 clock.value=s.t;water.update(s,fx.px.value)
 shore.craft.position.set(-33,s.water(-33,-26)+.16,-26)
 rider.value.set(0,0,50);rope.visible=false
 prone[chosen].person.visible=false
 riders[chosen].board.visible=false
 camera.position.set(x,y,z);camera.lookAt(tx,ty,tz);camera.fov=fov;camera.updateProjectionMatrix();camera.updateMatrixWorld()
 beach.updateStones(camera);renderer.render(scene,camera)
}`
const js=require('esbuild').buildSync({stdin:{contents:input,resolveDir:process.cwd()},bundle:true,write:false}).outputFiles[0].text
const html=fs.readFileSync('Tatabeach.html','utf8').replace(/<script>[\s\S]*?<\/script>/,()=>'<script>'+js+'</script>')
;(async()=>{
 const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 try{
 const errors=[]
 const page=await b.newPage({offline:true,viewport:{width:1440,height:810}})
 page.on('pageerror',e=>errors.push(e.message))
 page.on('console',e=>{if(e.type()==='error')errors.push(e.text())})
 await page.setContent('<script>window.requestAnimationFrame=f=>window.cb=f</script>'+html)
 await page.evaluate(()=>window.cb(40))
 await page.addStyleTag({content:'body>*:not(canvas){display:none!important}'})
 fs.mkdirSync('Apercus',{recursive:true})
 for(const [name,...args] of [
  ['Hatteras-pic',7,0],
  ['Cocoa-pic',6,0],
  ['Hatteras',7,6,-3,4,-3,-18,11,-71,47],
  ['Hatteras-dune',7,5,-11,3.8,-47,-34,14,-76,66],
  ['Cocoa',6,5,-7,3.6,19,32,5,8,56],
  ['Cocoa-pier',6,6,6,2.4,29,30,6,58,51],
  ['Cocoa-plage',6,6,-16,3,-27,11,5,-59,56]
 ]){
  if(process.argv[2]&&!process.argv.slice(2).includes(name))continue
  const shot=()=>page.evaluate(a=>inspectWash(...a),args)
  await shot()
  if(errors.length)throw Error(errors.join('\n').slice(-2600))
  await page.waitForTimeout(170);await shot()
  await page.screenshot({path:('Apercus/'+name)+'.jpg',quality:94})
  console.log(name)
 }
 if(errors.length)throw Error(errors.join('\n').slice(-2600))
 }finally{await b.close()}
})()
