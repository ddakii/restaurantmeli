const sharp=require('../outputs/meli/node_modules/sharp'),fs=require('fs')
;(async()=>{let input=[],y=0;for(let i=0;i<50;i++){const a=fs.readdirSync('.').filter(x=>x.startsWith('p'+i+'-')&&x.endsWith('.jpg')).filter(f=>parseInt(f.split('-')[1])>=+process.argv[2]);if(!a.length)continue
for(const f of a){const j=parseInt(f.split('-')[1]);input.push({input:await sharp(f).resize(89,70).toBuffer(),left:(j-process.argv[2])*90+30,top:y})}
input.push({input:Buffer.from('<svg width="30" height="30"><text x="1" y="20" fill="white" font-size="16">'+i+'</text></svg>'),left:0,top:y});y+=71}
await sharp({create:{width:30+90*+process.argv[3],height:y,channels:3,background:'#222'}}).composite(input).jpeg().toFile('sheet.jpg')})()
