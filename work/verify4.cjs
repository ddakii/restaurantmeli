const {chromium}=require('playwright'),sharp=require('../outputs/meli/node_modules/sharp'),assert=require('assert'),jsqr=require('jsqr')
async function decode(f){const {data,info}=await sharp(f).ensureAlpha().raw().toBuffer({resolveWithObject:true});return jsqr(data,info.width,info.height).data}
;(async()=>{
const b=await chromium.launch({channel:'chrome'})
try{
const url=await decode('../outputs/Meli-QR.png')
console.log(url)
if(process.argv[2]==='public'){
const p=await b.newPage({viewport:{width:390,height:844}})
p.on('pageerror',e=>console.log('error',e.message.slice(0,140)))
await p.goto(url,{waitUntil:'domcontentloaded'})
await p.waitForTimeout(2000)
console.log(await p.title(),await p.locator('article').count())
await p.screenshot({path:'live.jpg'})
console.log('missing images',await p.locator('article img').evaluateAll(async imgs=>{await Promise.all(imgs.map(i=>{i.loading='eager';return i.decode().catch(()=>{})}));return imgs.filter(i=>!i.naturalWidth).map(i=>i.alt)}))
await p.locator('input').fill('tiramisu')
console.log('search count',await p.locator('article:visible').count())
return}
const base='http://localhost:3124'
const p=await b.newPage({viewport:{width:390,height:844}})
p.on('pageerror',e=>console.log('error',e.message.slice(0,140)))
await p.goto(base)
for(const width of [375,390,430,768,1440]){
await p.setViewportSize({width,height:844})
await p.evaluate(()=>window.scrollTo({top:document.body.scrollHeight,behavior:'instant'}))
await p.waitForTimeout(550)
console.log(width,await p.evaluate(()=>[document.body.scrollWidth,document.querySelector('footer small').getBoundingClientRect().bottom,document.querySelector('aside')?.offsetHeight]))
if(width===390)await p.screenshot({path:'footer.jpg'})
}
const nojs=await b.newPage({javaScriptEnabled:false,viewport:{width:390,height:844}})
await nojs.goto(base)
console.log('no JS visibility',await nojs.evaluate(()=>['.photo','.headline'].map(x=>getComputedStyle(document.querySelector(x)).opacity)))
await p.goto(base+'/menyja')
await p.locator('.qrbutton').click()
assert.equal(await decode(Buffer.from((await p.locator('dialog img').getAttribute('src')).split(',')[1],'base64')),url)
console.log('site QR matches')
}finally{await b.close()}
})()
