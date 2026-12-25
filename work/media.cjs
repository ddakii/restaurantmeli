const sharp=require('../outputs/meli/node_modules/sharp'),fs=require('fs'),dir='C:/Users/hello/Downloads/restaurantmeli/'
fs.readdirSync(dir).filter(x=>x.endsWith('.png')).sort().forEach(async(f,i)=>{
if(i===1)return
const a=sharp(dir+f),{width,height}=await a.metadata(),top=i===0||i===8?0:Math.round(height*.13)
await a.extract({width,height:height-top,left:0,top}).webp({quality:90}).toFile('public/'+i+'.webp')
})
