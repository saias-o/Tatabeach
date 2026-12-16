// Inspection camera for the village. This hook exists only in the test build.
const fs=require("fs"),{chromium}=require("playwright-core")
const input=fs.readFileSync('game.js','utf8')+`
window.inspectVillage=(x,z,h,view=0,p=.06,r=3.9)=>{
 if(!campaign){
  career.data.spot=0;career.data.started=true
  $('career').click()
 }
 w.x=x;w.z=z;w.h=w.goal=h;yaw=orbit=view;basePitch=pitch=p;look.pitch=0;look.idle=0;distance=r
 landFrame(0)
}`
const js=require('esbuild').buildSync({stdin:{contents:input,resolveDir:process.cwd()},bundle:true,write:false}).outputFiles[0].text
const pageHTML=fs.readFileSync("Tatabeach.html","utf8").replace(/<script>[\s\S]*?<\/script>/,()=>'<script>'+js+'</script>')
;(async()=>{
 const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 try{
 const errors=[]
 const page=await b.newPage({offline:true,viewport:{width:1440,height:840}})
 page.on("pageerror",e=>{errors.push(e.message);console.log(e.message)})
 page.on("console",e=>{if(e.type()==='error'){errors.push(e.text());console.log(e.text().slice(0,1200))}})
 await page.setContent('<script>window.requestAnimationFrame=f=>window.cb=f</script>'+pageHTML)
 await page.evaluate(()=>window.cb(40))
 for(const [name,...args] of [['estran',27.1,-45,2.5,.51,.012,3.8],['granit',26.2,-46.5,2.71,1.12,-.043,3.55],['quiberon',3.65,-93,2.29,-.13,-.018,3.98],['front',0,-95,2.87,.11,-.04,3.1],['dunes',-10,-87,1.58,.44,.03,4.35],['close',-20,-94,2.28,.025,.02,2.37]]){
  await page.evaluate(a=>window.inspectVillage(...a),args)
  await page.waitForTimeout(280)
  await page.screenshot({path:name+'.jpg',quality:94})
 }
 if(errors.length)throw Error('WebGL')
 }finally{await b.close()}
})()
