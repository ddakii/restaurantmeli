const fs=require('fs'),meta=require('./meta.json'),sharp=require('../outputs/meli/node_modules/sharp')
const dir='../outputs/meli/',photos={}
const esc=x=>x.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
;(async()=>{
const {defaults}=await import('../outputs/meli/lib/defaults.ts')
let html='<!doctype html><html lang="sq"><meta name="viewport" content="width=device-width,initial-scale=1"><meta charset="utf-8"><title>Fotografitë · Meli</title><style>body{max-width:920px;background:#f8f4ed;color:#4a0a16;margin:5vw auto;padding:24px;font:16px/1.7 system-ui}a{color:#720f20}article{padding:15px 0;border-bottom:1px solid #c5a46d;overflow-wrap:anywhere}</style><a href="/menyja">← Menyja</a><h1>Autorët dhe licencat</h1><p>Fotografitë ilustruese nga Wikimedia Commons shfaqen me prerje për ekran. Për secilën vlen licenca e shënuar. Fotografitë e tjera janë nga Restaurant Meli.</p>'
fs.mkdirSync(dir+'public/ushqime',{recursive:true})
for(const [i,d] of defaults.categories.flatMap(c=>c.items).entries()){
if(d.image)continue
const name=fs.readFileSync('chosen/'+i+'.txt','utf8'),x=meta[name]
if(!x)throw Error(name)
const info=x.extmetadata,lic=info.LicenseShortName.value,link=info.LicenseUrl?.value,artist=info.Artist?.value.replace(/<[^>]*>/g,'').trim()||'Wikimedia Commons'
if(!/^CC/.test(lic))throw Error(lic)
if(!link||artist.length>110)console.log(i,lic,artist.slice(0,100))
html+='<article><b>'+esc(d.name)+'</b> · '+esc(artist)+' · <a href="https://commons.wikimedia.org/wiki/File:'+encodeURIComponent(name)+'">'+esc(name.replaceAll('_',' '))+'</a> · <a href="'+esc(link||'https://creativecommons.org/publicdomain/zero/1.0/')+'">'+esc(lic)+'</a></article>'
photos[d.name]='/ushqime/'+i+'.jpg'
fs.copyFileSync('chosen/'+i+'.jpg',dir+'public'+photos[d.name])
await sharp('chosen/'+i+'.jpg').metadata()
}
fs.writeFileSync(dir+'public/fotografite.html',html+'</html>')
fs.writeFileSync(dir+'lib/photos.json',JSON.stringify(photos,null,2));console.log(Object.keys(photos).length)
})()
