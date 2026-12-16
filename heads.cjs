const {chromium}=require('playwright-core')
const js=require('esbuild').buildSync({stdin:{resolveDir:process.cwd(),contents:`
import * as T from 'three'
import {makeSurfer} from './rider.js'
const r=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})
document.body.style.margin=0
document.body.appendChild(r.domElement);r.setSize(1200,820)
const scene=new T.Scene(),camera=new T.PerspectiveCamera(26,1,.05,12)
scene.background=new T.Color(0x375261)
scene.add(new T.HemisphereLight(0xfffaff,0x68bdd4,1.66))
for(const [x,y,z,p,color] of [[.28,.13,-1,3.8,0xffdeb4],[-5,5,1,1.7,0xffeddb]]){
 const light=new T.DirectionalLight(color,p);light.position.set(x,y,z);scene.add(light)
}
r.setScissorTest(true)
for(let i=0;i<2;i++){
 const {head}=makeSurfer(i);scene.add(head);head.position.set(0,0,0);head.rotation.set(0,0,0)
 for(let j=0;j<3;j++){
  const a=-j*Math.PI/4;camera.position.set(.9*Math.sin(a),.024,-.9*Math.cos(a));camera.lookAt(0,.018,0)
  r.setViewport(j*400,(1-i)*410,400,410);r.setScissor(j*400,(1-i)*410,400,410);r.render(scene,camera)
 }
 scene.remove(head)
}`},bundle:true,write:false}).outputFiles[0].text
;(async()=>{const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 try{const p=await b.newPage({viewport:{width:1200,height:820}})
 p.on('pageerror',console.error)
 await p.addScriptTag({content:js})
 await p.screenshot({path:(process.argv[2]||'heads')+'.jpg',quality:96})}finally{await b.close()}})()
