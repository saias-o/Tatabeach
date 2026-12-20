// The inspection camera is injected only in the offline test bundle.
const fs=require('node:fs'),{chromium}=require('playwright-core')
const input=fs.readFileSync('game.js','utf8')+`
window.ridePipe=()=>{
 const render=renderer.render;renderer.render=()=>{}
 try{
  for(let j=0;j<600;j++){
   const w=s.local().coming
   if(w?.w.tube&&w.d<12&&s.h===Math.PI)press('KeyR')
   if(s.state==='paddle'&&!w?.w.tube&&w?.d<5&&s.h===Math.PI)press('Space')
   if(s.state==='glide'&&s.t-s.start>.28)press('Space')
   if(!s.standing&&(s.h>Math.PI||!w?.w.tube))keys.add('ArrowUp');else keys.delete('ArrowUp')
   if(s.standing&&s.t-s.start<.91)keys.add('ArrowRight');else keys.delete('ArrowRight')
   sessionFrame(1/30)
   if(s.inTube&&s.insideTime>.5)return [s.x,s.water(s.x,s.z),s.z]
  }
  throw Error('Pipeline tube entry')
 }finally{renderer.render=render}
}
window.inspectPoint=(x,y,z,tx,ty,tz,fov)=>{
 if(!s||s.spot!==5){
  destinations.value='5';start();s=new Session(71,undefined,5);sessionFrame(0)
 }
 camera.position.set(x,y,z??lineup);camera.lookAt(tx,ty,tz);camera.fov=fov;camera.updateProjectionMatrix();camera.updateMatrixWorld()
 beach.updateStones(camera);renderer.render(scene,camera)
 return [renderer.info.render.triangles,beach.triangles]
}`
const js=require('esbuild').buildSync({stdin:{contents:input,resolveDir:process.cwd()},bundle:true,write:false}).outputFiles[0].text
const html=fs.readFileSync('Tatabeach.html','utf8').replace(/<script>[\s\S]*?<\/script>/,()=>'<script>'+js+'</script>')
;(async()=>{
 const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 try{
 const errors=[]
 const page=await b.newPage({offline:true,viewport:{width:1280,height:720}})
 page.on('pageerror',e=>errors.push(e.message))
 page.on('console',e=>{if(e.type()==='error')errors.push(e.text())})
 await page.setContent('<script>window.requestAnimationFrame=f=>window.cb=f</script>'+html)
 await page.evaluate(()=>window.cb(40))
 await page.addStyleTag({content:'body>*:not(canvas){display:none!important}'})
 fs.mkdirSync('Apercus',{recursive:true})
 for(const [name,...args] of [
  ['cote',-61,14,7,9,6,-82,39],
  ['plage',-4,2,-49,-34,5,-77,49],
  ['pic',0,3,null,18,5,-78,42],
  ['palmes',49,2.1,-56,46,8,-89,52],
  ['parc',6.9,2.97,-77,4.1,3.8,-49,48],
  ['large',-2,28,45,43,1,-17,40]
 ]){
  const shot=()=>page.evaluate(a=>inspectPoint(...a),args)
  console.log(name,await shot());await page.evaluate(()=>Promise.all(Array.from(document.images,i=>i.decode().catch(()=>{}))))
  await shot()
  if(errors.length)throw Error(errors.join('\n').slice(-2000))
  await page.screenshot({path:'Apercus/Pipeline-'+name+'.jpg',quality:94})
 }
 const [x,y,z]=await page.evaluate(()=>ridePipe())
 console.log('Tube',x,y,z)
 for(const [name,...args] of [
  ['tube',x+8,y+1,z+.13,x,y+.8,z,44],
  ['face',x+15,y+2,z-12,x,y+1,z,35]
 ]){
  await page.evaluate(a=>inspectPoint(...a),args)
  if(errors.length)throw Error(errors.join('\n').slice(-2000))
  await page.screenshot({path:'Apercus/Pipeline-'+name+'.jpg',quality:94})
 }
 }finally{await b.close()}
})()


