const {chromium}=require("playwright-core")
;(async()=>{
 const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader','--disable-dev-shm-usage']})
 try{
 const page=await b.newPage({viewport:{width:1280,height:720}})
 page.on('console',m=>console.log(m.text().slice(0,2000)))
 page.on('pageerror',m=>console.log(m))
 await page.goto(require('url').pathToFileURL(process.cwd()+'/Tatabeach.html').href)
 await page.waitForSelector('#boot[hidden]',{state:'attached',timeout:12000})
 const snap=async name=>page.screenshot({path:name+'.jpg',quality:92,timeout:30000})
 await snap('menu')
 if(process.argv[2]){
 await page.click('#play')
 await page.waitForTimeout(3000)
 await snap('ride')
 }
 }finally{await b.close()}
})()
