const {chromium}=require('playwright-core'),fs=require('fs')
const input=`import * as T from 'three'
import {makeSurfer} from './rider.js'
const scene=new T.Scene(),renderer=new T.WebGLRenderer({antialias:true}),camera=new T.PerspectiveCamera(36,1,.05,12)
renderer.setSize(600,600);scene.background=new T.Color(0xcedbdc)
const sun=new T.DirectionalLight(0xffdfc4,2.4);sun.position.set(-2,3,-2)
scene.add(sun,new T.HemisphereLight(0xffffff,0x88aed9,2.12))
const canvas=document.createElement('canvas'),out=canvas.getContext('2d')
canvas.width=1440;canvas.height=1200
const rider=makeSurfer(window.alt),{root,deck}=rider
const bones=root.children.find(x=>x.isSkinnedMesh).skeleton.bones
scene.add(root)
const deltas={knees:[1,1],minKnee:[],hands:[]}
let last
window.draw=(row,i,frames,film)=>{
 const t=i/frames,land=row<2,water=row===2,launch=row===3
 root.position.set(0,0,0)
 deck.rotation.set(0,0,0);deck.position.set(0,0,0)
 deck.getObjectByName('leash').visible=row===4
 if(land){
  const speed=row===0?1.75:4.65
  const dt=film?1/30:(row===0?1.453:2.688)/speed/frames
  if(!i)for(let k=0;k<60;k++)rider.walk(.02,k*.02,speed)
  rider.walk(dt,t,speed)
  deck.position.set(.251,0,-.02)
  rider.body.localToWorld(deck.position)
  deck.rotation.set(.078,0,Math.PI/2,'YXZ')
  deck.quaternion.premultiply(rider.body.getWorldQuaternion(new T.Quaternion()))
 }else if(water){
  rider.paddle({stroke:t*Math.PI*2*(film?2:1),strokeWeight:.98,depth:0,turn:0})
 }else{
  const age=t*(film?1.3:.85)
  if(launch&&!i)rider.snapshot(rider)
  const turn=launch?0:Math.sin(t*6.28)
  rider.controls.rotation.y=.25-.41*turn
  rider.body.rotation.set(0,-turn*.27,.17*turn)
  rider.surf(launch?t*1.3:t*3+(film?1.3:0),turn*3,0,0,{age:launch?age:3})
  if(launch)rider.blend(T.MathUtils.smoothstep(age,0,.165))
 }
 root.updateMatrixWorld(true)
 if(launch&&i%10===0&&i<70)deltas.hands.push([i,...[17,20,3,7].map(j=>Math.round(bones[j].matrixWorld.elements[13]*100))])
 if(launch||water)for(let k=0;k<2;k++){
  const h=bones[3+k*4].matrixWorld.elements[13]
  if(h<deltas.knees[k]){deltas.knees[k]=h;deltas.minKnee[k]=i}
 }
 const pose=bones.map(b=>b.quaternion.clone())
 if(i>0&&last)pose.forEach((q,j)=>{
  const angle=q.angleTo(last[j])
  if(!deltas[row]||angle>deltas[row][0])deltas[row]=[angle,i,j]
 })
 last=pose
 if(!film&&i%Math.round(frames/6)!==0)return
 camera.position.set(land?-3.74:-3.67,water?2.16:1.16,land?-.78:1.11)
 camera.lookAt(0,water?.19:land?.9:.73,0)
 renderer.render(scene,camera)
 if(film)return renderer.domElement.toDataURL('image/jpeg',.92).split(',')[1]
 out.drawImage(renderer.domElement,Math.round(i/frames*6)*240,row*240,240,240)
}
window.inspect=()=>[canvas.toDataURL('image/jpeg',.91).split(',')[1],deltas]`
;(async()=>{
 const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 try{
 const page=await b.newPage({offline:true})
 await page.evaluate(a=>window.alt=a,process.argv.includes('--alt'))
 await page.addScriptTag({content:require('esbuild').buildSync({stdin:{contents:input,resolveDir:process.cwd()},bundle:true,write:false}).outputFiles[0].text})
 await page.waitForTimeout(380)
 const [result,stats]=await page.evaluate(()=>{
  for(let row=0;row<5;row++)for(let i=0;i<120;i++)window.draw(row,i,120,false)
  return window.inspect()
 })
 console.log(stats)
 for(const row of [0,1,2,3,4])if(!Number.isFinite(stats[row][0])||stats[row][0]>.46)throw Error('Discontinuous pose '+row)
 if(Math.min(...stats.knees)<.093)throw Error('Knee through board')
 fs.writeFileSync(process.argv.includes('--alt')?'postures-naia.jpg':'postures.jpg',Buffer.from(result,'base64'))
 if(process.argv.includes('--film')){
  const ff=require('child_process').spawn('ffmpeg',['-v','error','-y','-f','image2pipe','-framerate','30','-i','-','-pix_fmt','yuv420p','-c:v','libx264','-crf','16','-movflags','+faststart',process.argv.includes('--alt')?'mouvements-naia.mp4':'mouvements.mp4'],{stdio:['pipe','inherit','inherit']})
  for(const [row,n] of [74,66,74,39,90].entries()){
   for(let i=0;i<n;i++){
    const frame=await page.evaluate(args=>window.draw(...args),[row,i,n,true])
    ff.stdin.write(Buffer.from(frame,'base64'))
   }
  }
  ff.stdin.end()
  await new Promise((resolve,reject)=>ff.on('close',code=>code?reject(Error(code)):resolve()))
 }
 }finally{await b.close()}
})()
