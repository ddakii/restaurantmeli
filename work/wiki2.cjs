const fs=require('fs'),exec=require('util').promisify(require('child_process').execFile)
const cats='Bruschetta|Feta|Stuffed peppers|Stuffed mushrooms|Meze|Carpaccio|Beef soup|Chicken soup|Cream of mushroom soup|Shopska salad|Greek salad|Pear salads|Eruca vesicaria|Caesar salad|-|Steak Diane|Steak au poivre|-|T-bone steaks|Tomahawk steaks|Filet mignon|Short ribs|Tournedos Rossini|Mixed grill|Albanian cuisine|Tavë kosi|Fërgesë|Flia|Sač|Ćevapi|Pljeskavica|Sucuk|Mixed grill|Bolognese sauce|Penne|Risotto|Risotto|Tres leches cake|Baklava|Cheesecake|Molten chocolate cake|Tiramisu|Drinking water|Carbonated water|Lemonade|Orange juice|Cola|Espresso|Caffè macchiato|Cappuccino'.split('|')
async function get(url){const {stdout}=await exec('curl.exe',['-sfL','--max-time','20',url],{maxBuffer:6000000,encoding:'buffer'});return stdout}
const jobs=cats.map((q,i)=>[i,q]).filter(([i,q])=>q!=='-'&&!fs.existsSync('list'+i+'.json'))
async function run(){while(jobs.length){await new Promise(r=>setTimeout(r,3900));let [i,q]=jobs.shift();try{
const data=(await get('https://en.wikipedia.org/wiki/'+encodeURIComponent(q.replaceAll(' ','_')))).toString()
const items=[...new Set([...data.matchAll(/<img[^>]+src="([^"]+)"/g)].map(m=>m[1].split('?')[0]).filter(x=>x.match(/commons\/thumb\/.+\.jpe?g\//i)&&!x.includes('\.svg')).map(x=>x.replace(/^[/][/]/,'https://').replace(/\/\d+px-/,'/500px-')))]
if(!items.length)throw Error('empty')
fs.writeFileSync('x'+i+'.json',JSON.stringify(items));console.log(i,items.length)
}catch(e){console.log(i,'-')}}}
Promise.all(Array.from({length:1},run))


