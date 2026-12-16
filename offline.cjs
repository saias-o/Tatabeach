const {chromium}=require('playwright-core')
const assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 try{
 const page=await b.newPage({offline:true})
 const failures=[]
 page.on('pageerror',e=>failures.push(e.message))
 page.on('request',req=>{if(/^https?:/.test(req.url()))failures.push(req.url())})
 page.on('console',m=>{if(m.type()==='error')failures.push(m.text())})
 const url=require('url').pathToFileURL(process.cwd()+'/Tatabeach.html').href
 for(const [w,h] of [[390,844],[960,720],[1440,810]]){
  await page.setViewportSize({width:w,height:h})
  await page.goto(url)
  await page.waitForSelector('#boot[hidden]',{state:'attached'})
  await page.evaluate(()=>document.fonts.ready)
  assert.equal(await page.textContent('#hero h1'),'TATABEACH')
  const title=await page.locator('#hero h1').boundingBox()
  assert(title.x>=0&&title.x+title.width<=w,'Title clipped at '+w+'px')
  const snap=id=>page.screenshot({path:id+w+'.jpg',quality:94})
  const click=id=>page.evaluate(id=>document.getElementById(id).click(),id)
  await snap('home')
  await click('squad')
  await page.keyboard.press('ArrowRight')
  await page.waitForTimeout(1700)
  await snap('choice')
  await click('choose')
  await click('sound')
  await click('play')
  await page.waitForTimeout(2200)
  await snap('surf')
  await page.keyboard.press('Escape')
  await click('back')
  console.log(w,h,await page.textContent('#name'))
 }
 assert.deepEqual(failures,[])
 }finally{await b.close()}
})()
