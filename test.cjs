const {chromium}=require("playwright-core")
const assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 const errors=[]
 try{
 const page=await b.newPage({offline:true,viewport:{width:1440,height:810}})
 page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
 page.on('pageerror',m=>errors.push(String(m)))
 page.on('request',req=>{if(/^https?:/.test(req.url()))errors.push(req.url())})
 await page.addInitScript(()=>{
  let cb,t=0
  const connect=AudioNode.prototype.connect
  AudioNode.prototype.connect=function(node,...rest){
   if(node instanceof AudioDestinationNode){
    window.meter=this.context.createAnalyser()
    connect.call(this,window.meter)
   }
   return connect.call(this,node,...rest)
  }
  window.requestAnimationFrame=f=>cb=f
  window.tick=(n,render=false)=>{
   const gl=WebGL2RenderingContext.prototype,orig=[gl.drawElements,gl.drawArrays]
   gl.drawElements=gl.drawArrays=()=>{}
   for(let i=0;i<n;i++){
    if(i===n-1&&render)[gl.drawElements,gl.drawArrays]=orig
    cb(t+=50)
   }
   ;[gl.drawElements,gl.drawArrays]=orig
  }
 })
 await page.goto(require('url').pathToFileURL(process.cwd()+'/Tatabeach.html').href)
 const step=(n,r=false)=>page.evaluate(([n,r])=>window.tick(n,r),[n,r])
 const snap=async name=>page.screenshot({path:name+'.jpg',quality:92,timeout:30000})
 const click=id=>page.evaluate(id=>document.getElementById(id).click(),id)
 const read=id=>page.locator('#'+id).textContent()
 await step(1,true)
 await click('squad')
 await step(24,true);await snap('kai')
 for(const v of [1,2]){
  await page.evaluate(v=>document.querySelector('[data-view="'+v+'"]').click(),v)
  await step(18,true);await snap('kai'+v)
 }
 await click('next');await step(24,true);await snap('naia')
 for(const v of [2,1,0]){
  await page.evaluate(v=>document.querySelector('[data-view="'+v+'"]').click(),v)
  await step(17,true);await snap('naia'+v)
 }
 await click('choose')
 assert.equal(await page.evaluate(()=>localStorage.getItem('Tatabeach.rider')),'1')
 await step(26,true);await snap('second')
 await click('help');await snap('help')
 const press=key=>page.keyboard.press(key),down=key=>page.keyboard.down(key),up=key=>page.keyboard.up(key)
 await click('go');await step(2,true);await snap('first')
 await page.waitForTimeout(360)
 const level=()=>page.evaluate(()=>{
  let samples=new Float32Array(window.meter.fftSize)
  window.meter.getFloatTimeDomainData(samples)
  return Math.sqrt(samples.reduce((v,x)=>v+x*x,0)/samples.length)
 })
 const heard=await level()
 await click('sound');await page.waitForTimeout(750)
 const muted=await level()
 console.log('Audio RMS',heard,muted)
 assert(heard>.0001&&muted<heard*.06)
 await click('sound')
 await press('r');await step(44,true);await snap('turn')
 await down('ArrowUp')
 for(let i=0;i<60&&!/Départ/.test(await read('state'));i++)await step(2)
 assert.equal(await read('state'),'Départ')
 await step(6,true);await snap('takeoff')
 await press('Space');await up('ArrowUp')
 await down('ArrowRight');await step(18,true);await snap('carve')
 await up('ArrowRight');await step(17,true);await snap('line')
 assert.equal(await read('state'),'En glisse')
 await down('ArrowRight');await step(13,true);await up('ArrowRight')
 for(let i=0;i<24&&!/Off the lip/.test(await read('hint'));i++)await step(1)
 assert.match(await read('hint'),/Off the lip/)
 await step(1,true);await snap('lip')
 await press('e');await step(8,true);await snap('lip2')
 assert.equal(await read('tricks'),'Off the lip')
 await step(9)
 await press('Control');await step(5)
 assert.equal(await page.locator('#pump').isVisible(),true)
 await step(5)
 assert.equal(await page.locator('#pump').isVisible(),false)
 await press('Control');await step(2)
 await press('Control');await step(2)
 assert.equal(await page.locator('#pump small').textContent(),'Poussée ×1,5')
 await step(7)
 assert.equal(await page.locator('#pump i').evaluate(el=>el.style.width),'100%')
 assert.equal(await read('state'),'En glisse')
 await press('f');await step(10,true);assert.equal(await read('state'),'Nage');await snap('swimming')
 await down('ArrowUp');await step(20,true);await snap('swimming2')
 await up('ArrowUp');await press('f');await step(13,true)
 await press('Space');await step(15,true);assert.equal(await read('state'),'Canard');await snap('duck')
 await step(25);await press('Escape');await step(17)
 assert.equal(await page.locator('#pauseMenu').isVisible(),true)
 assert.equal(await page.locator('#panel').isVisible(),false)
 assert.equal(await read('pauseTape'),'Quiberon · Surf libre')
 await press('ArrowDown');await press('Enter')
 await page.locator('#pauseItems .credits').click()
 assert.equal(await page.locator('#creditsText').isVisible(),true)
 assert.match(await read('creditsText'),/TATABEACH[\s\S]*2026[\s\S]*Evan Diberder[\s\S]*ATTRIBUTIONS/)
 await press('Escape');assert.equal(await page.locator('#creditsText').isVisible(),false)
 assert.equal(await page.locator('#pauseMenu').isVisible(),true)
 await press('Escape');assert.equal(await page.locator('#pauseMenu').isVisible(),true)
 assert.equal(await read('pauseItems'),'ReprendreParamètresRevenir à la plageRetour au menu')
 await press('Escape');await step(10,true)
 assert.equal(await page.locator('#pauseMenu').isVisible(),false)
 assert.equal(await page.evaluate(()=>document.body.classList.contains('playing')),true)
 await page.mouse.move(160,270);await page.mouse.down();await page.mouse.move(690,320);await page.mouse.up();await step(10,true);await snap('orbit')
 await press('c');await step(20,true)
 await press('h');assert.equal(await page.locator('#hud').isVisible(),false);await press('h')
 await click('pause');await page.locator('#pauseItems .quit').click()
 await step(24,true);await snap('return')
 assert.deepEqual(errors,[])
 console.log('OK')
 }finally{await b.close()}
})()
