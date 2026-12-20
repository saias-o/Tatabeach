// Offline views and a full left-hand barrel with the real controls and camera.
const fs=require('node:fs'),assert=require('node:assert/strict'),{chromium}=require('playwright-core')
const input=fs.readFileSync('game.js','utf8')+`
window.launchMundaka=()=>{
 destinations.value='8';destinations.onchange()
 start()
 if(!beach.solid(39,-17)||!beach.solid(27,-37)||beach.solid(0,lineup))throw Error('Harbour collision')
 s=new Session(71,undefined,8)
 s.solid=beach.solid
 sessionFrame(0)
 return [$('waveInfo').textContent,beach.triangles]
}
window.inspectMundaka=(x,y,z,tx,ty,tz,fov)=>{
 camera.position.set(x,y,z??lineup);camera.lookAt(tx,ty,tz);camera.fov=fov;camera.updateProjectionMatrix()
 beach.updateStones(camera);mirror();renderer.render(scene,camera)
}
window.takeLeft=until=>{
 const render=renderer.render;renderer.render=()=>{}
 try{
  for(let i=0;i<500;i++){
   const w=s.local().coming
   if(w?.w.tube&&w.d<12&&s.h===Math.PI)press('KeyR')
   if(s.state==='glide'&&s.t-s.start>.28)press('Space')
   if(!s.standing&&s.h>Math.PI)keys.add('ArrowUp');else keys.delete('ArrowUp')
   if(s.standing&&s.t-s.start<.91)keys.add('ArrowLeft');else keys.delete('ArrowLeft')
   if(s.inTube)keys.add('KeyT');else keys.delete('KeyT')
   sessionFrame(1/30)
   if(s.scoredTube||until<0&&s.t>=-until||s.inTube&&s.insideTime>=until)break
  }
 }finally{renderer.render=render}
 sessionFrame(0)
 return {inside:s.inTube,exit:s.scoredTube===s.waves[0],x:s.x,y:s.water(s.x,s.z),z:s.z,time:s.insideTime,touch:s.touchTime}
}`
const js=require('esbuild').buildSync({stdin:{contents:input,resolveDir:process.cwd()},bundle:true,write:false}).outputFiles[0].text
const html=fs.readFileSync('Tatabeach.html','utf8').replace(/<script>[\s\S]*?<\/script>/,()=>'<script>'+js+'</script>')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 try{
  const errors=[]
  const page=await browser.newPage({offline:true,viewport:{width:1440,height:810}})
  page.on('pageerror',e=>errors.push(e.message))
  page.on('console',e=>{if(e.type()==='error')errors.push(e.text())})
  await page.setContent('<script>window.requestAnimationFrame=f=>window.cb=f</script>'+html)
  await page.evaluate(()=>window.cb(40))
  const [hint,triangles]=await page.evaluate(()=>launchMundaka())
  console.log(hint,triangles)
  assert.match(hint,/Tube à gauche/)
  await page.waitForTimeout(220)
  await page.evaluate(()=>window.cb(40))
  fs.mkdirSync('Apercus',{recursive:true})
  const check=()=>{if(errors.length)throw Error(errors.join('\n').slice(-2600))}
  const shot=async(name,...args)=>{
   if(process.argv[2]&&!process.argv.slice(2).includes(name))return
   if(args.length)await page.evaluate(a=>inspectMundaka(...a),args)
   await page.waitForTimeout(140);check()
   await page.screenshot({path:'Apercus/Mundaka-'+name+'.jpg',quality:94})
   console.log(name)
  }
  await shot('depart')
  await page.addStyleTag({content:'body>*:not(canvas){display:none!important}'})
  await shot('pic',0,3.8,null,9,12.9,-55,53)
  await shot('port',38,6.6,-4,60,8,-40,48)
  await shot('village',-16,6.6,-18,23,14,-54,54)
  await shot('chapelle',5,9,47,50,12.6,75,28)
  await shot('atalaya',9,4,-21,31,11,-40,53)
  await shot('eglise',2,5,-12,30,16,-40,56)
  await shot('escalier',13,3.8,-58,23,4.2,-46,42)
  await shot('quai',43,3.8,-14,45,5,-32,41)
  await shot('estuaire',0,4.4,11,-127,10,-64,40)
  await shot('plage',-7,3,-49,7,6,-74,54)
  await shot('large',-52,47,63,16,9,-11,56)
  const run=t=>page.evaluate(t=>takeLeft(t),t)
  await run(-2.39)
  await shot('rame')
  await run(-3.3)
  await shot('decollage')
  const inside=await run(1.7)
  console.log(inside);assert(inside.inside&&inside.touch>.4)
  await shot('tube')
  const {x,y,z}=inside
  await shot('gauche',x-24,y+1.6,z-1,x+2,y+1,z-.34,29)
  await shot('barre',x-16,y+11,z-27,x+8,y+1,z+5,43)
  const exit=await run(15)
  console.log(exit);assert(exit.exit&&exit.x< -55&&exit.time>5)
  await shot('sortie')
  check()
 }finally{await browser.close()}
})()
