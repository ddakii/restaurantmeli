const fs=require('fs'),exec=require('util').promisify(require('child_process').execFile),sharp=require('../outputs/meli/node_modules/sharp')
const jobs=[]
for(let i=0;i<50;i++){
let choices=['x','c',''].flatMap(p=>fs.existsSync(p+i+'.json')?require('./'+p+i+'.json').map(x=>x.thumburl||x):[])
if(!choices.length)continue
const name='list'+i+'.json'
const list=fs.existsSync(name)?require('./'+name):[...new Set(choices)]
fs.writeFileSync(name,JSON.stringify(list))
for(let j=+process.argv[2];j<Math.min(+process.argv[3],list.length);j++)if(!fs.existsSync('p'+i+'-'+j+'.jpg'))jobs.push([i,j,list[j]])
}
async function run(){while(jobs.length){let [i,j,url]=jobs.shift();try{
const {stdout}=await exec('curl.exe',['-sfL','--max-time','16',url],{maxBuffer:3000000,encoding:'buffer'})
await sharp(stdout).metadata();fs.writeFileSync('p'+i+'-'+j+'.jpg',stdout)
}catch(e){console.log(i,j,e.message.slice(0,40))}}}
Promise.all(Array.from({length:4},run))
