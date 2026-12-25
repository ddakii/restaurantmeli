const fs=require('fs'),sharp=require('../outputs/meli/node_modules/sharp')
;(async()=>{const input=[];for(let i=0;i<50;i++){let f='chosen/'+i+'.jpg';if(fs.existsSync(f))input.push({input:await sharp(f).resize(110,94).toBuffer(),left:i%5*111,top:Math.floor(i/5)*95})}
await sharp({create:{width:555,height:950,channels:3,background:'#111'}}).composite(input).jpeg().toFile('sample.jpg')})()
