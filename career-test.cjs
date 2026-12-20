const {chromium}=require('playwright-core')
const assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 const errors=[]
 try{
 const page=await b.newPage({offline:true,viewport:{width:1280,height:720}})
 page.on('console',m=>{if(m.type()==='error'){errors.push(m.text());console.log(m.text().slice(0,600))}})
 page.on('pageerror',m=>{errors.push(String(m));console.log(m.stack)})
 page.on('request',req=>{if(/^https?:/.test(req.url()))errors.push(req.url())})
 await page.addInitScript(()=>{
  let cb,t=0
  window.requestAnimationFrame=f=>cb=f
  window.tick=(n)=>{
   const gl=WebGL2RenderingContext.prototype,orig=[gl.drawElements,gl.drawArrays]
   gl.drawElements=gl.drawArrays=()=>{}
   for(let i=0;i<n;i++){
    if(i===n-1)[gl.drawElements,gl.drawArrays]=orig
    cb(t+=50)
   }
   ;[gl.drawElements,gl.drawArrays]=orig
  }
 })
 await page.goto(require('url').pathToFileURL(process.cwd()+'/Tatabeach.html').href)
 const step=(n=1)=>page.evaluate(n=>window.tick(n),n)
 const snap=async name=>{await page.waitForTimeout(300);await page.screenshot({path:name+'.jpg',quality:92,timeout:30000})}
 const click=selector=>page.evaluate(sel=>document.querySelector(sel).click(),selector)
 const act=k=>click('[data-do="'+k+'"]')
 const key=k=>page.keyboard.press(k)
 const walk=async(k,n)=>{await page.keyboard.down(k);await step(Math.round(n*2.86/1.75));await page.keyboard.up(k)}
 const data=()=>page.evaluate(()=>JSON.parse(localStorage['Tatabeach.voyage.2']))
 await step();await snap('start');await click('#career');await snap('prologue')
 await act('begin');await step();await snap('isle')
 await walk('ArrowUp',22)
 assert.match(await page.locator('#talk').textContent(),/Lire la carte/)
 await key('e');assert(await page.locator('#mapSheet').isVisible())
 await key('Escape');assert(await page.locator('#mapSheet').isHidden())
 await walk('ArrowUp',45);await snap('tane');await key('e');await snap('mission')
 await act('lesson');assert((await data()).active[0])
 await walk('ArrowRight',105);await snap('mila');await key('e');await snap('shop')
 await act('board1');assert.equal((await data()).money,50)
 await key('Escape');await walk('ArrowDown',81);await key('e');await step();await snap('atsea')
 assert(!await page.evaluate(()=>document.body.classList.contains('onfoot')))
 await page.keyboard.down('ArrowUp');await step(33);await key('Space');await step(26)
 await page.keyboard.up('ArrowUp')
 console.log('After duck',await data())
 assert.equal((await data()).progress[0],1)
 await key('b');await step();await key('m');await snap('journey')
 await act('spot1');assert.equal((await data()).spot,0)
 await page.evaluate(()=>{let d=JSON.parse(localStorage['Tatabeach.voyage.2']);d.money=750;d.progress[0]=1;localStorage['Tatabeach.voyage.2']=JSON.stringify(d)})
 await page.reload();await step();await click('#career');await step()
 await walk('ArrowUp',64);await key('e');await act('lesson')
 assert.equal(await page.locator('#chapter').textContent(),'Première marée')
 const beforeReply=await data()
 await act('askCoach')
 assert.match(await page.locator('.coachReply').textContent(),/Ah non moi je suis coach !/)
 assert.deepEqual(await data(),beforeReply)
 await act('lesson');assert.equal((await data()).money,870)
 assert((await data()).active[0])
 await walk('ArrowRight',105);await key('e');await act('board1');await key('Escape');await step();await snap('newboard')
 assert.equal((await data()).money,720)
 await walk('ArrowLeft',210);await key('e');await snap('cabin');await act('board0');await act('board1');await act('route');await act('spot1')
 await step();await snap('lacanau');assert.equal((await data()).money,140);assert.equal((await data()).spot,1)
 await walk('ArrowDown',36);await step();await snap('paddling')
 assert(!await page.evaluate(()=>document.body.classList.contains('onfoot')))
 await key('f');await key('r');await step(22);await page.keyboard.down('ArrowUp');await step(62);await page.keyboard.up('ArrowUp');await step();await snap('landed')
 assert(await page.evaluate(()=>document.body.classList.contains('onfoot')))
 await key('m');await act('spot0');await step();assert.equal((await data()).money,140);assert.equal((await data()).spot,0)
 await key('Escape');await click('#back');await step()
 // Free surf can visit a locked beach with the original board. Both paths
 // across the waterline must leave the adventure and its equipment intact.
 const savedTrip=await data()
 await page.selectOption('#destination','8')
 await click('#play');await step();await snap('returnfree')
 const onFoot=()=>page.evaluate(()=>document.body.classList.contains('onfoot'))
 assert(!await onFoot()&&await page.locator('#ashore').isVisible())
 await key('b');await step()
 assert(await onFoot()&&await page.locator('#journal').isHidden())
 assert.equal(await page.locator('#dir').textContent(),'Mundaka')
 await key('m');assert(await page.locator('#story').isHidden())
 await key('e');await step();assert(!await onFoot())
 await click('#ashore');await step();assert(await onFoot())
 await walk('ArrowDown',42);assert(!await onFoot())
 await key('f');await key('r');await step(22);await walk('ArrowUp',38)
 assert(await onFoot()&&await page.locator('#ashore').isHidden())
 assert.equal(await page.locator('#dir').textContent(),'Mundaka')
 assert.deepEqual(await data(),savedTrip)
 await key('Escape');await click('#back');await click('#squad');await click('#next');await click('#choose');await click('#career');await step(2)
 assert.equal((await data()).equipped,1)
 await key('r');await step(16);await snap('naia-beach')
 await page.setViewportSize({width:390,height:844});await step();await key('m');await snap('mobile-book')
 assert(await page.evaluate(()=>document.getElementById('book').scrollWidth<=document.getElementById('book').clientWidth))
 // Visit the complete route and the coach at his new location in Lacanau.
 await page.setViewportSize({width:1152,height:720})
 await page.evaluate(()=>{let d=JSON.parse(localStorage['Tatabeach.voyage.2']);d.money=10950;localStorage['Tatabeach.voyage.2']=JSON.stringify(d)})
 await page.reload();await step();await click('#career');await step();await key('m')
 for(const i of [1,2,3,4,5,6,7,8,0]){
  await act('spot'+i);await step();assert.equal((await data()).spot,i)
  if(i===1){
   await page.keyboard.down('Shift');await page.keyboard.down('ArrowLeft');await step(203)
   await page.keyboard.up('ArrowLeft');await page.keyboard.up('Shift');await step(7)
   await walk('ArrowUp',97);await key('e');await snap('coach-lacanau')
   assert.equal(await page.locator('#chapter').textContent(),'Dans le bleu')
   await act('lesson');assert((await data()).active[1])
  }else if(i===2){
   await page.keyboard.down('Shift');await page.keyboard.down('ArrowUp');await step(142)
   await page.keyboard.up('ArrowUp');await page.keyboard.up('Shift');await step(7)
   await key('e')
   assert.equal(await page.locator('#chapter').textContent(),'Le vent du large')
   await act('lesson');assert((await data()).active[2])
  }else if(i>=6){
   await walk('ArrowUp',67);await key('e')
   assert.equal(await page.locator('#chapter').textContent(),['Sous les palmiers','Le cap des tempêtes','La gauche de Mundaka'][i-6])
   await act('lesson');assert((await data()).active[i])
  }else if(i===5){
   await walk('ArrowUp',158);await key('e')
   assert.equal(await page.locator('#chapter').textContent(),'Au-dessus du reef')
   await act('lesson');assert((await data()).active[5])
   await walk('ArrowRight',105);await key('e')
   assert.equal(await page.locator('#chapter').textContent(),'Les planches')
   await key('Escape');await walk('ArrowDown',234)
   assert(!await page.evaluate(()=>document.body.classList.contains('onfoot')))
   await key('b');await step()
  }
  await key('m')
 }
 assert.equal((await data()).money,1780)
 await snap('carnet-neuf')
 // One physical Z press must drive both walking and paddling. The stamina
 // gauge only drains when the surfer is actively sprint-paddling.
 await key('m');await key('r');await step(20)
 await page.keyboard.down('z');await step(110)
 assert(!await page.evaluate(()=>document.body.classList.contains('onfoot')))
 const stamina=()=>page.locator('#stamina i').evaluate(el=>parseFloat(el.style.width))
 await page.keyboard.down('Shift');await step(6)
 const first=await stamina()
 assert(first<97,'Z dropped at the waterline')
 await key('m');await key('m');await step(5)
 const second=await stamina()
 assert(second<first,'Z dropped after closing the journal')
 await page.keyboard.up('z');await step(6)
 assert(await stamina()>second,'Z stuck after keyup')
 await page.keyboard.up('Shift')
 assert.deepEqual(errors,[]);console.log('PASS')
 }finally{await b.close()}
})().catch(err=>{console.error(err);process.exitCode=1})

