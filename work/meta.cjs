const fs=require('fs'),exec=require('util').promisify(require('child_process').execFile)
const file=key=>'chosen/'+key+'.txt'
const extra=JSON.parse(process.argv[2]||'{}')
const map=Object.fromEntries(fs.readdirSync('chosen').filter(f=>f.endsWith('.txt')).map(f=>[parseInt(f),fs.readFileSync('chosen/'+f,'utf8')]))
const meta=fs.existsSync('meta.json')?require('./meta.json'):{}
const key=t=>t.replace(/^File:/,'').replaceAll(' ','_').normalize('NFC')
async function main(){
const q=[...new Set(Object.values({...map,...extra}).map(key))].filter(n=>!meta[n])
for(let a=0;a<q.length;a+=12){
const url='https://commons.wikimedia.org/w/api.php?action=query&titles='+encodeURIComponent(q.slice(a,a+12).map(n=>'File:'+n).join('|'))+'&prop=imageinfo&iiprop=url%7Cextmetadata&iiurlwidth=500&format=json'
try{const {stdout}=await exec('curl.exe',['-sL','--max-time','25',url],{maxBuffer:5000000})
for(const p of Object.values(JSON.parse(stdout).query.pages))if(p.imageinfo)meta[key(p.title)]=p.imageinfo[0];else console.log('missing',p.title)
fs.writeFileSync('meta.json',JSON.stringify(meta))}catch(e){console.log(e.message.slice(0,100))}
await new Promise(r=>setTimeout(r,2500))
}
for(let [i,n] of Object.entries(extra)){let u=meta[key(n)]?.thumburl;if(!u){console.log('no url',i);continue}
try{await exec('curl.exe',['-sfL','--max-time','22',u,'-o','chosen/'+i+'.jpg']);fs.writeFileSync(file(i),key(n));console.log(i,n)}catch{console.log('failed',i)}
await new Promise(r=>setTimeout(r,1700))}
}
main()
