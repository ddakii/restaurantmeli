const fs=require('fs')
const dest='../../work/meli5/.sites-checkout/dist/'
const ornament=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 220 36" fill="none" stroke="#e7c188" stroke-width="1"><g id="a"><path d="M1 19h56c20 0 16-12 34-10 7 1 11 8 15 10-17-4-19 13-35 9-4-1-7-4-5-7s6-1 5 1M70 15c-16-11-23 1-33-8 16 5 19-7 33 8M96 16C76 5 69 36 51 22M70 15c13-3 14-15 24-13"/><path d="M100 17Q83 4 75 19q12-9 25-2M50 19Q36 13 30 19q8 5 20 0M83 28q13 0 19-6-3 9-19 6" fill="#e7c188" stroke="none"/><circle cx="21" cy="19" r="1.8" fill="#e7c188"/></g><use href="#a" transform="translate(220) scale(-1 1)"/><path d="M110 4Q110 15 118 19Q110 23 110 34Q110 23 102 19Q110 15 110 4Z" fill="#e7c188"/></svg>`
const icons=[
'M5 20h22M6 19c0-7 4-10 10-10s10 3 10 10M16 9V6m-2 0h4M3 23q13 6 26 0M10 15q1-3 4-3',
'M3 15h26q-2 11-13 11T3 15Zm9 12h8M10 11c-4-4 3-4 0-8m6 8c-4-4 3-4 0-8m6 8c-4-4 3-4 0-8',
'M5 16c-3-5 0-8 4-7-1-6 6-8 9-3 5-4 10 0 8 5q6 1 2 6M3 17h26q-3 10-13 10T3 17ZM16 17q0-6-5-8m5 8q1-5 6-8M9 17l-2-4',
'M4 17C8 10 14 3 21 4c8 0 11 10 5 15-3 2-8 0-10 4-5 9-18 4-12-6ZM3 22q1 11 13 5c3-5 4-4 8-4q6-1 5-10M22 9a3 3 0 1 0 .1 0M8 17l5 4m-2-8 6 5m-3-8 3 2',
'M4 14h24l-2 9q-10 6-20 0ZM5 11Q16 1 27 11Zm11-5V3m-2 0h4M2 14h28M5 17q11 5 22 0M10 26v2h12v-2',
'M3 18h26q-4 8-13 8T3 18Zm3 0c0-4 3-6 6-5q1-6 6-3 6-2 7 6M11 18q3-7 8-4M17 10l6-8m-3 8 6-8m-3 9 6-8M10 28h12',
'M4 17l18-8q5 3 6 8v9H4Zm0 0h24M4 21q3 3 6 0t6 0 6 0 6 0M15 11a3 3 0 1 1 5-2M17 6q0-4 4-4',
'M7 4h18l-2 9a7.2 7.2 0 0 1-14 0ZM16 19v9m-6 0h12M9 11q3-2 7 0t7 0'
]
const uri=svg=>'url("data:image/svg+xml,'+encodeURIComponent(svg)+'")'
let css=fs.readFileSync('../../work/fine.css','utf8').replaceAll('FLOURISH',uri(ornament))
icons.forEach((p,i)=>css+='\n.carte .ribbon a:nth-child('+(i+1)+'):before{mask-image:'+uri('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><path d="'+p+'" stroke="black" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round" fill="none"/></svg>')+'}')
fs.writeFileSync('app/menyja/atelier.css',css)
fs.writeFileSync(dest+'atelier.css',css)
fs.copyFileSync('public/tavolina.webp',dest+'tavolina.webp')
for(const f of ['export-menu.mjs',dest+'index.html']){
let s=fs.readFileSync(f,'utf8')
if(!s.includes('atelier.css'))s=s.replace('</head>','<link rel="stylesheet" href="/atelier.css"></head>')
if(f==='export-menu.mjs'&&!s.includes('copyFileSync("app/menyja/atelier.css"'))s+='\nfs.copyFileSync("app/menyja/atelier.css",dir+"atelier.css");fs.copyFileSync("public/tavolina.webp",dir+"tavolina.webp");\n'
fs.writeFileSync(f,s)}
const page='app/menyja/page.tsx';if(!fs.readFileSync(page,'utf8').includes('atelier.css'))fs.appendFileSync(page,'\nimport "./atelier.css";\n')

