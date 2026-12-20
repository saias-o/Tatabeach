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
 // Cash in at Tane's, then play two real waves via the journal, including
 // a full rendering of the third win for the photo stored in this profile.
 await key('b');await step();await key('m');await snap('journey')
 assert.equal(await page.locator('#book .route').count(),9)
 assert.equal(await page.locator('[data-do="spot2"]').count(),0)
 await key('m');await walk('ArrowUp',64);await key('e');await act('reward')
 assert.equal(await page.locator('#chapter').textContent(),'Première marée')
 const beforeReply=await data()
 await act('askCoach')
 assert.match(await page.locator('.coachReply').textContent(),/Ah non moi je suis coach !/)
 assert.deepEqual(await data(),beforeReply)
 await act('lesson');assert.equal((await data()).money,170)
 assert((await data()).active[0])
 for(const mission of [1,2]){
  await walk('ArrowDown',mission===1?80:12);await key('e');await step()
  await key('r');await page.keyboard.down('ArrowUp')
  for(let n=0;n<40&&await page.locator('#state').textContent()!=='Départ';n++)await step(3)
  assert.equal(await page.locator('#state').textContent(),'Départ')
  await page.keyboard.up('ArrowUp');await step(4);await key('Space')
  await page.keyboard.down('ArrowRight');await step(18);await page.keyboard.up('ArrowRight')
  await step(18)
  for(let j=0;j<52&&!(await data()).progress[0];j++)await step()
  assert.equal((await data()).progress[0],1)
  await snap('mission-gagnee'+mission);await key('m');await act('reward')
  assert.equal((await data()).stages[0],mission+1)
  if(mission===1)await act('lesson')
 }
 assert((await data()).money>=730)
 await act('album');await snap('voyage-album')
 const capture=await page.locator('#book img').getAttribute('src')
 assert(capture.startsWith('data:image/')&&capture.length>5000)
 await act('photo1');assert(await page.locator('.blankPhoto').isVisible())
 await act('route');await snap('voyage-carnet')
 await key('Escape');await step()
 const funds=(await data()).money
 await walk('ArrowUp',64)
 await walk('ArrowRight',105);await key('e');await act('board1');await key('Escape');await step();await snap('newboard')
 assert.equal((await data()).money,funds-150)
 await walk('ArrowLeft',210);await key('e');await snap('cabin');await act('board0');await act('board1');await act('route');await act('spot2')
 await step();await snap('torche-arrivee');assert.equal((await data()).money,funds-730);assert.equal((await data()).spot,2)
 await walk('ArrowDown',65);await step();await snap('paddling')
 assert(!await page.evaluate(()=>document.body.classList.contains('onfoot')))
 await key('f');await key('r');await step(22);await page.keyboard.down('ArrowUp');await step(62);await page.keyboard.up('ArrowUp');await step();await snap('landed')
 assert(await page.evaluate(()=>document.body.classList.contains('onfoot')))
 await key('m');await act('spot0');await step();assert.equal((await data()).money,funds-730);assert.equal((await data()).spot,0)
 await key('Escape');await click('#back');await step()
 // Free surf has its own equipment even at a locked beach. Both paths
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
 await key('b')
 assert.equal(await page.locator('#book .model').count(),4)
 assert.equal(await page.locator('#book [data-equipped=true]').getAttribute('data-type'),'basic')
 await snap('planches-choix')
 for(const [width,height] of [[390,844],[844,390],[320,568],[568,320]]){
  await page.setViewportSize({width,height})
  assert(await page.locator('#book').evaluate(el=>el.scrollWidth<=el.clientWidth&&el.scrollHeight<=el.clientHeight))
 }
 await page.setViewportSize({width:1280,height:720})
 await act('board1');await key('e');await step()
 await key('Space');await step()
 assert.equal(await page.locator('#state').textContent(),'Longboard · Lagune')
 assert(await page.locator('#action').evaluate(el=>el.hidden))
 await key('Escape');await click('#pauseItems .settings');await click('#pauseItems .keys')
 const longKeys=await page.locator('#pauseKeys').textContent()
 assert.match(longKeys,/Longboard/)
 assert.doesNotMatch(longKeys,/Canard|Aérien|Backflip|Salto/)
 await key('Escape');await key('Escape')
 await key('b');await step();await click('#beachGear');await key('3')
 await key('e');await step()
 assert.equal(await page.locator('#state').textContent(),'Fish · Éclair')
 assert.equal(await page.locator('#action').textContent(),'Plonger')
 await key('b');await step()
 assert.deepEqual(await data(),savedTrip)
 await key('Escape');await click('#back');await click('#squad');await click('#next');await click('#choose');await click('#career');await step(2)
 assert.equal((await data()).equipped,1)
 await key('r');await step(16);await snap('naia-beach')
 await page.setViewportSize({width:390,height:844});await step();await key('m');await snap('mobile-book')
 assert(await page.evaluate(()=>document.getElementById('book').scrollWidth<=document.getElementById('book').clientWidth))
 // Visit the complete route and the coach at his new location in Lacanau.
 await page.setViewportSize({width:1152,height:720})
 // Ticket gates and balances are tested end to end by missions.cjs.
 // Unlock the remaining beaches here to check each coach's physical location.
 await page.evaluate(()=>{let d=JSON.parse(localStorage['Tatabeach.voyage.2']);d.access.fill(true);localStorage['Tatabeach.voyage.2']=JSON.stringify(d)})
 await page.reload();await step();await click('#career');await step();await key('m')
 assert.equal(await page.locator('#freeBoardName').textContent(),'Fish · Éclair')
 assert.equal((await data()).equipped,1)
 await act('album');assert.equal(await page.locator('#book img').getAttribute('src'),capture);await act('route')
 for(const i of [2,1,6,7,3,5,4,8,0]){
  await act('spot'+i);await step();assert.equal((await data()).spot,i)
  if(i===1){
   await page.keyboard.down('Shift');await page.keyboard.down('ArrowLeft');await step(203)
   await page.keyboard.up('ArrowLeft');await page.keyboard.up('Shift');await step(7)
   await walk('ArrowUp',97);await key('e');await snap('coach-lacanau')
   assert.equal(await page.locator('#chapter').textContent(),'Un peu de travers')
   await act('lesson');assert((await data()).active[1])
  }else if(i===2){
   await page.keyboard.down('Shift');await page.keyboard.down('ArrowUp');await step(142)
   await page.keyboard.up('ArrowUp');await page.keyboard.up('Shift');await step(7)
   await key('e')
   assert.equal(await page.locator('#chapter').textContent(),'Le passage du blockhaus')
   await act('lesson');assert((await data()).active[2])
  }else if(i>=6){
   await walk('ArrowUp',67);await key('e')
   assert.equal(await page.locator('#chapter').textContent(),['Un poisson sous le ponton','Sortie de courant','Vers Laida'][i-6])
   await act('lesson');assert((await data()).active[i])
  }else if(i===5){
   await walk('ArrowUp',158);await key('e')
   assert.equal(await page.locator('#chapter').textContent(),'Sous le marteau')
   await act('lesson');assert((await data()).active[5])
   await walk('ArrowRight',105);await key('e')
   assert.equal(await page.locator('#chapter').textContent(),'Les planches')
   await key('Escape');await walk('ArrowDown',234)
   assert(!await page.evaluate(()=>document.body.classList.contains('onfoot')))
   await key('b');await step()
  }
  await key('m')
 }
 assert.equal((await data()).money,funds-730)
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

