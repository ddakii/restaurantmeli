const {chromium}=require('playwright'),sharp=require('../outputs/meli/node_modules/sharp'),assert=require('assert')
;(async()=>{
const b=await chromium.launch({channel:'chrome'})
try{
const p=await b.newPage(),url='http://localhost:3124'
p.on('pageerror',e=>console.log('error',e.message.slice(0,200)))
p.setDefaultTimeout(12000)
await p.goto(url)
await p.waitForTimeout(1600)
for(const width of [1440,390,375,430,768,1024,1920]){
await p.setViewportSize({width,height:width>960?900:844});await p.waitForTimeout(500)
console.log('home',width,await p.evaluate(()=>[document.body.scrollWidth,document.querySelector('header').offsetHeight,document.querySelectorAll('.scene img').length,document.querySelectorAll('.hero video,.controls button').length]))
if([1440,390].includes(width)){await p.screenshot({path:width===1440?'../outputs/Desktop.jpg':'../outputs/Mobile.jpg',quality:94})
await sharp(await p.screenshot()).resize(Math.min(width,720)).jpeg().toFile('nav'+width+'.jpg')}
}
await p.goto(url+'/menyja')
for(const width of [1440,390,375,430,768,1024,1920]){
await p.setViewportSize({width,height:width>960?940:844});await p.waitForTimeout(550)
console.log('menu',width,await p.evaluate(()=>[document.body.scrollWidth,document.querySelectorAll('figure img').length]))
if([1440,390].includes(width)){await p.screenshot({path:'../outputs/Menu'+width+'.jpg',quality:94});await sharp(await p.screenshot()).resize(Math.min(width,800)).jpeg().toFile('new'+width+'.jpg')}
}
await p.locator('.qrbutton').click()
const src=await p.locator('dialog img').getAttribute('src')
const png=Buffer.from(src.split(',')[1],'base64')
require('fs').writeFileSync('../outputs/Meli-QR.png',png)
const {data,info}=await sharp(png).ensureAlpha().raw().toBuffer({resolveWithObject:true})
const address=require('jsqr')(data,info.width,info.height).data
console.log('decoded',address)
await p.keyboard.press('Escape')
await p.locator('input[type=search]').fill('tiramisu')
console.log('search',await p.locator('figure').count())
await p.goto(address)
console.log('lan',await p.title(),await p.locator('figure').count(),await p.locator('header').getAttribute('class'))
console.log('admin access via LAN', (await p.request.get(new URL('/admin',address).href)).status())
console.log('images',await p.evaluate(async()=>{let imgs=Array.from(document.querySelectorAll('figure img'));return (await Promise.all(imgs.map(async x=>(await fetch(x.src)).ok))).filter(Boolean).length}))
}finally{await b.close()}
})()
