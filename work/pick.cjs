const fs=require('fs'),exec=require('util').promisify(require('child_process').execFile),sharp=require('../outputs/meli/node_modules/sharp')
const sel=JSON.parse(process.argv[2]||fs.readFileSync('sel.json','utf8'))
const names={}
;(async()=>{for(const [k,p] of Object.entries(sel)){
let [i,j]=String(p).includes(':')?p.split(':'):[k,p]
const list=['list','x','c',''].find(a=>fs.existsSync(a+i+'.json'));if(list===undefined)continue
const item=require('./'+list+i+'.json')[j];if(!item)continue
let u=(item.thumburl||item).split('?')[0],name=decodeURIComponent(u.split('/').at(-2));names[k]=name
const dest='p'+i+'-'+j+'.jpg'
if(!fs.existsSync(dest)){try{await new Promise(r=>setTimeout(r,2000))
const {stdout}=await exec('curl.exe',['-sfL','--max-time','18',u],{maxBuffer:3000000,encoding:'buffer'});await sharp(stdout).metadata();fs.writeFileSync(dest,stdout)
}catch{console.log(k,'failed',name);continue}}
fs.copyFileSync(dest,'chosen/'+k+'.jpg');fs.writeFileSync('chosen/'+k+'.txt',name);console.log(k,name)
}})()
