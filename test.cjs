const {chromium}=require('playwright')
;(async()=>{
const browser=await chromium.launch({channel:'chrome'})
try{
const page=await browser.newPage({viewport:{width:390,height:844}})
page.on('pageerror',console.error)
await page.goto(process.argv[2]||'http://127.0.0.1:8792/')
await page.waitForSelector('#status:has-text("Offline ready")',{timeout:10000})
await page.context().setOffline(true)
await page.reload()
await page.click('#five')
await page.waitForTimeout(4000)
console.log(await page.innerText('#times'),await page.innerText('#result'))
console.log(await page.evaluate(()=>['JDJS403','JDJS4O3','JDJS43','JDJS4403','99999999','JD'].map(batch=>match({batch})[0])))
}finally{await browser.close()}
})()

