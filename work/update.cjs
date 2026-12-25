const fs=require('fs')
let h=fs.readFileSync('app/Home.tsx','utf8').replace('  Pause,','').replace('  Play,','').replace('"/grill.mp4", ','').replace(/,\s*\[pause, stop\][\s\S]*?const \{ scrollY/,'; const { scrollY').replace(/if \(reduce \|\| pause\)[\s\S]*?\[pause, index, reduce\]\);/,`if(reduce)return;
const timer=setInterval(()=>set(i=>(i+1)%slides.length),7200)
return ()=>clearInterval(timer)
},[reduce]);`).replace(/i === 1 \? \([\s\S]*?\) : \(\s*<Image/,'( <Image').replace(/<div className="counter">[\s\S]*?<\/section>/,'</div></section>')
fs.writeFileSync('app/Home.tsx',h)
let nav=fs.readFileSync('app/Nav.tsx','utf8').replace('CalendarDays, Menu, X, Phone','CalendarDays, X, Phone, ArrowUpRight').replace('<Menu size={30} />','<span className="hamb"><i/><i/></span>').replace('        <Reserve />\n        <button','        <a className="booklink" href="/#rezervo">Rezervo <ArrowUpRight size={19}/></a>\n        <button').replace('        <Reserve />\r\n        <button','        <a className="booklink" href="/#rezervo">Rezervo <ArrowUpRight size={19}/></a>\n        <button')
fs.writeFileSync('app/Nav.tsx',nav)
let css=fs.readFileSync('app/style.css','utf8').replace(/\.menu \{[\s\S]*?@media \(max-width: 950px\)/,'@media (max-width: 950px)').replace(/  \.menu section \{[\s\S]*?  footer \{/,'  footer {')
fs.writeFileSync('app/style.css',css)

