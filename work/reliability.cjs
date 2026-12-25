const fs=require('fs')
const read=f=>fs.readFileSync(f,'utf8').replaceAll('\r','')
let h=read('app/Home.tsx')
.replace('const slides =','const slides =')
.replace('const { scrollY }','const scene=useRef<HTMLDivElement>(null); const { scrollY }')
.replace('const timer = setInterval(() => set((i) => (i + 1) % slides.length), 7200);',`const timer=setInterval(()=>{const imgs=scene.current?.querySelectorAll("img");if(!imgs||document.hidden)return;set(i=>{for(let j=1;j<slides.length;j++){const n=(i+j)%slides.length;if(imgs[n]?.complete&&imgs[n].naturalWidth)return n}return i})},7200);`)
.replace('<motion.div className="scene"', '<motion.div ref={scene} className="scene"')
.replace('loading={i ? "lazy" : "eager"}','loading="eager" fetchPriority={i===0?"high":"auto"} onError={e=>{if(e.currentTarget.classList.contains("show"))set((i+1)%slides.length)}}')
.replace(/<motion.div\s+initial=\{reduce[\s\S]*?className="headline"\s*>/,'<div className="headline">').replace('</motion.div>\n      <div className="controls">','</div>\n      <div className="controls">')
.replace(/<motion.div\s+initial=\{\{ opacity: 0.3[\s\S]*?<\/motion.div>/,'<div className="photo"><Image unoptimized fill src={src} alt={alt} onError={e=>{const img=e.currentTarget;if(!img.dataset.retry){img.dataset.retry="1";setTimeout(()=>img.src=src,800)}else img.src="/6.webp"}}/></div>')
.replace('{d} · {c.hours[i] || "Mbyllur"}','<span>{d}</span><span>{c.hours[i] || "Mbyllur"}</span>')
fs.writeFileSync('app/Home.tsx',h)
let c=read('app/style.css').replace(/main,\ndialog img \{[\s\S]*?button,\na \{/,'button,\na {')
fs.writeFileSync('app/style.css',c)
fs.writeFileSync('app/menyja/page.tsx',read('app/menyja/page.tsx').replace('site, base','site').replace(/const url = .*;/,'const url = process.env.PUBLIC_MENU_URL || "https://restaurant-meli-menyja.fernygull16.chatgpt.site/";'))
fs.writeFileSync('app/menyja/Carte.tsx',read('app/menyja/Carte.tsx').replace('<article key={i}>','<article key={d.name+i}>').replace('alt={d.name}',`onError={e=>{const img=e.currentTarget;if(!img.dataset.retry){img.dataset.retry="1";setTimeout(()=>img.src=src,800)}else img.closest('figure')?.setAttribute('hidden','')}} alt={d.name}`))
fs.appendFileSync("app/shell.css",`
.scene{background:#29170d url('/6.webp') center 55% / cover}
.headline{animation:rise .9s ease-out}
@keyframes rise{from{transform:translateY(12px)}}
footer>div,footer iframe{min-width:0;max-width:100%;overflow-wrap:anywhere}
footer>div:nth-child(3)>div{display:flex;gap:24px;justify-content:space-between;font-variant-numeric:tabular-nums}
footer a{min-height:40px}
@media(max-width:700px){
footer#kontakti{display:grid;grid-template-columns:100%;padding:36px 6vw calc(28px + env(safe-area-inset-bottom));gap:26px;font-size:15px;line-height:1.45}
footer>div:first-child{display:grid;grid-template-columns:1fr 1fr;gap:0 16px;align-items:center}
footer img{grid-column:1/-1;width:108px;margin:0 auto 22px}
footer a{min-height:44px}
footer>div+div,footer small{border-top:1px solid #c5a46d55;padding-top:22px}
footer h3{font-size:32px;margin:0 0 10px}
footer>div:nth-child(3)>div{padding:6px 0}
footer iframe{width:100%;height:210px}
footer small{text-align:center;color:#e9e0d3}
aside{padding-bottom:env(safe-area-inset-bottom);box-sizing:content-box}
}
`)
fs.appendFileSync('app/menyja/menu.css',`
.carte{padding-bottom:calc(106px + env(safe-area-inset-bottom))}
.plates figure[hidden]{display:none}
#burimet{padding:20px 0;border-top:1px solid #c5a46d77;scroll-margin:100px}
#burimet summary,#burimet a{padding:12px 0}
@media(max-width:700px){.plates p,.searchrow input{font-size:16px}.plates article{align-items:start}.plates h3{overflow-wrap:anywhere}}
`)
fs.writeFileSync('.env.example',read('.env.example').replace('MENU_ORIGIN=','PUBLIC_MENU_URL=https://restaurant-meli-menyja.fernygull16.chatgpt.site/'))

