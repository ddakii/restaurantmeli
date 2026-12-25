const {chromium}=require('playwright'),sharp=require('../outputs/meli/node_modules/sharp')
;(async()=>{
const b=await chromium.launch({channel:'chrome'})
try{
const p=await b.newPage({viewport:{width:1440,height:920}})
await p.goto('http://localhost:3124')
await p.waitForTimeout(1800)
await p.addStyleTag({content:require('fs').readFileSync('../outputs/meli/app/style.css','utf8').split('@media (min-width: 701px)').pop().replace(/^/,'@media (min-width: 701px)')})
await p.emulateMedia({reducedMotion:'reduce'})
for(const id of ['rreth','galeria','rezervo']){
 await p.locator('#'+id).scrollIntoViewIfNeeded()
 await p.waitForTimeout(900)
 await sharp(await p.screenshot()).resize(600).jpeg().toFile(id+'.jpg')
}
await p.locator('.gridPhotos button').first().click()
await p.keyboard.press('ArrowRight')
console.log('gallery',await p.locator('dialog img').getAttribute('src'))
await p.keyboard.press('Escape')
await p.setViewportSize({width:375,height:812})
await p.goto('http://localhost:3124/menyja')
await p.waitForTimeout(900)
await p.screenshot({path:'menu.jpg'})
console.log('menu width',await p.evaluate(()=>document.body.scrollWidth))
}finally{await b.close()}
})()

