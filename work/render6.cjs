const fs=require("fs"),{chromium}=require('playwright'),sharp=require('../outputs/meli/node_modules/sharp')
;(async()=>{
const b=await chromium.launch({channel:'chrome'}),p=await b.newPage({viewport:{width:1440,height:940}}),url='http://localhost:3136'
p.setDefaultTimeout(12000)
p.on('pageerror',e=>console.log('error',e.message.slice(0,90)))
async function shot(f,w=740){const buf=await p.screenshot({type:'jpeg',quality:93});await sharp(buf).resize(w).toFile(f+'.jpg');if(['Desktop','Mobile','Dashboard'].includes(f))fs.writeFileSync('../outputs/'+f+'.jpg',buf)}
try{
await p.goto(url)
await p.waitForTimeout(1200)
await shot('Desktop')
await p.setViewportSize({width:390,height:844})
await p.waitForTimeout(650);await shot('Mobile',390)
await p.emulateMedia({reducedMotion:'reduce'})
for(let id of ['rreth','galeria','rezervo']){await p.locator('#'+id).evaluate(e=>e.scrollIntoView());await p.waitForTimeout(220);await shot('m6'+id,390)}
await p.setViewportSize({width:1440,height:950})
for(let id of ['#rreth','.dishes','#galeria','#rezervo','#kontakti']){await p.locator(id).evaluate(e=>e.scrollIntoView());await p.waitForTimeout(220);await shot('d6'+id.slice(1),560)}
await p.goto(url+'/admin')
await shot('login6')
await p.locator('[name=password]').fill(fs.readFileSync('testkey','utf8').trim())
await p.locator('form button').click()
await p.locator('.railTabs').waitFor()
await p.waitForTimeout(400)
await shot('Dashboard',900)
for(const width of [1440,390,375,430,768,1024,1920]){
 await p.setViewportSize({width,height:864})
 for(let i=0;i<6;i++){
 await p.locator('.railTabs button').nth(i).click()
 const w=await p.evaluate(()=>document.documentElement.scrollWidth)
 if(w>width)console.log('overflow',width,i,w)
 if(width===390&&[0,2,3].includes(i))await shot('panel6'+i,390)
 }
 console.log(width,'all tabs')
}
}finally{await b.close()}})()
