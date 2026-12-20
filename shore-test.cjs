// Capture the same physical set before, during and after landfall.
const movie=process.argv.includes('--movie')
const fs=require('node:fs'),{chromium}=require('playwright-core')
const input=fs.readFileSync('game.js','utf8')+`
import {waveSpeed} from './session.js'
window.inspectWash=(spot,fromLandfall,x,y,z,tx,ty,tz,fov)=>{
 if(!s||s.spot!==spot){
  if(mode!=='menu')menu()
  destinations.value=spot;start()
 }
 s=new Session(71,undefined,spot)
 s.t=fromLandfall===null?0:(s.waves[0].z+44)/waveSpeed+fromLandfall
 s.advanceWaves(s.t)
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
 const page=await b.newPage({offline:true,viewport:movie?{width:896,height:504}:{width:1152,height:648}})
 page.on('pageerror',e=>errors.push(e.message))
 page.on('console',e=>{if(e.type()==='error')errors.push(e.text())})
 await page.setContent('<script>window.requestAnimationFrame=f=>window.cb=f</script>'+html)
 await page.evaluate(()=>window.cb(40))
 await page.addStyleTag({content:'body>*:not(canvas){display:none!important}'})
 fs.mkdirSync('Apercus',{recursive:true})
 if(movie){
  const {spawn}=require('node:child_process'),{once}=require('node:events')
  const encoder=spawn('ffmpeg',['-loglevel','error','-y','-f','image2pipe','-framerate','20','-i','-','-an','-vcodec','libx264','-pix_fmt','yuv420p','-crf','17','-movflags','+faststart','Apercus/Rivage-Pipeline.mp4'],{stdio:['pipe','ignore','inherit'],windowsHide:true})
  const done=once(encoder,'close')
  try{
   for(let i=-1;i<150;i++){
    const url=await page.evaluate(i=>{
     inspectWash(5,-2.24+i/20,-8,2.1,-49,3,.32,-42,54)
     return document.querySelector('canvas').toDataURL('image/jpeg',.95)
    },i)
    if(i===-1){await page.waitForTimeout(430);continue}
    if(errors.length)throw Error(errors.join('\n').slice(-2600))
    if(!encoder.stdin.write(Buffer.from(url.split(',')[1],'base64')))await once(encoder.stdin,'drain')
    if(i%30===0)console.log(i)
   }
  }finally{encoder.stdin.end()}
  if((await done)[0])throw Error('ffmpeg')
  return
 }
 for(const [name,...args] of [
  ['Pipeline',5,.85,-8,2.1,-49,3,.32,-42,54],
  ['Torche',2,-1.29,-4,4,-51,12,.2,-40,49],
  ['Quiberon',0,null,-1,1.97,-47,9,.21,-41,53],
  ['Tahiti',3,.71,1,6,-36,3,.1,-45,47],
  ['Lacanau',1,2.61,0,3,-49,9,.21,-42,46],
  ['Nazare',4,-.09,31,5.3,-51,53,.81,-41,49],
  ['Large',5,1.01,-53,13,2,7,3,-61,39],
  ['Bord',5,-.89,0,1.9,-51,1,.42,-43,60],
  ['Retour',5,3.77,-8,2.1,-49,3,.32,-42,54]
 ]){
  if(process.argv[2]&&!process.argv.slice(2).includes(name))continue
  const shot=()=>page.evaluate(a=>inspectWash(...a),args)
  await shot()
  if(errors.length)throw Error(errors.join('\n').slice(-2600))
  await page.waitForTimeout(170);await shot()
  await page.screenshot({path:'Apercus/Rivage-'+name+'.jpg',quality:94})
  console.log(name)
 }
 if(errors.length)throw Error(errors.join('\n').slice(-2600))
 }finally{await b.close()}
})()
