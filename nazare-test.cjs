// The inspection camera is injected only in the offline test bundle.
const fs=require('node:fs'),{chromium}=require('playwright-core')
const input=fs.readFileSync('game.js','utf8')+`
window.inspectPoint=(x,y,z,tx,ty,tz,fov)=>{
 if(!s||s.spot!==4){
  destinations.value='4';start();s=new Session(71,undefined,4);sessionFrame(0)
 }
 if(!beach.solid(96,-15)||!beach.solid(95,12)||beach.solid(55,0)||beach.solid(96,3.8))throw Error('Incorrect shoreline')
 camera.position.set(x,y,z);camera.lookAt(tx,ty,tz);camera.fov=fov;camera.updateProjectionMatrix();camera.updateMatrixWorld()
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
  ['pointe',-10,3,-23,86,8,-40,36],
  ['large',9,4,36,81,9,-26,40],
  ['fort',55,3,18,93,9,-10,36],
  ['plage',-13,2.1,-48,90,7,-46,35],
  ['roche',66,2.4,-12,82,6,-17,46],
  ['dunes',20,3,-49,76,9,-65,48],
  ['cap',9,6.2,3,84,8,-16,34],
  ['versant',14,8,-31,69,13,-95,29]
 ]){
  const shot=()=>page.evaluate(a=>inspectPoint(...a),args)
  console.log(name,await shot());await page.evaluate(()=>Promise.all(Array.from(document.images,i=>i.decode().catch(()=>{}))))
  await shot()
  if(errors.length)throw Error(errors.join('\n').slice(-2000))
  await page.screenshot({path:'Apercus/Nazare-'+name+'.jpg',quality:94})
 }
 }finally{await b.close()}
})()
