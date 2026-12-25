const {chromium}=require('playwright'),sharp=require('../outputs/meli/node_modules/sharp'),fs=require('fs'),http=require('http')
const root='meli5/.sites-checkout/dist'
const srv=http.createServer((req,r)=>{const path=new URL(req.url,'http://localhost').pathname
const f=root+(path==='/'?'/index.html':path)
if(path.includes('..')||!fs.existsSync(f)){r.writeHead(404);r.end();return}
r.setHeader('Content-Type',({'css':'text/css','html':'text/html;charset=utf-8','js':'text/javascript','webp':'image/webp','jpg':'image/jpeg','woff2':'font/woff2'})[f.split('.').at(-1)]||'application/octet-stream')
fs.createReadStream(f).pipe(r)}).listen(3257,'127.0.0.1')
;(async()=>{const b=await chromium.launch({channel:'chrome'})
try{const p=await b.newPage();await p.goto('http://127.0.0.1:3257')
await p.evaluate(()=>document.fonts.ready)
for(const width of [1440,390,375,430,768,1024,1920]){
await p.setViewportSize({width,height:width>800?1020:844})
await p.waitForTimeout(150)
console.log(width,await p.evaluate(()=>[document.body.scrollWidth,document.querySelector('nav').scrollWidth]))
if([1440,390].includes(width)){await p.screenshot({path:'../outputs/Menu'+width+'.jpg',quality:95});await sharp(await p.screenshot()).resize(Math.min(850,width)).jpeg().toFile('book'+width+'.jpg')}}
await p.locator('input').fill('biftek')
console.log('search',await p.locator('article:visible').count())
}finally{await b.close();srv.close()}})()
