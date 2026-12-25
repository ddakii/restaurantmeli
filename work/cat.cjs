const fs=require('fs'),exec=require('util').promisify(require('child_process').execFile)
const cats='Bruschetta|Baked feta|Peppers in cream|Stuffed mushrooms|Meze|Carpaccio|Beef soup|Chicken noodle soup|Cream of mushroom soup|Shopska salad|Greek salad|Pear salads|Arugula salads|Caesar salad|-|Steaks with mushrooms|Steak au poivre|-|T-bone steaks|Tomahawk steaks|Filet mignon|Short ribs|Beef tenderloin|Mixed grill|Albanian cuisine|Tavë kosi|Fërgesë|Flia|Peka|Ćevapi|Pljeskavica|Sucuk|Grilled meat|Tagliatelle al ragù|Penne|Mushroom risotto|Risotto|Tres leches cake|Baklava|Cheesecakes|Molten chocolate cake|Tiramisu|Glasses of water|Carbonated water|Lemonade|Orange juice|Cola|Espresso|Caffè macchiato|Cappuccino'.split('|')
async function get(url){const {stdout}=await exec('curl.exe',['-sfL','--max-time','20',url],{maxBuffer:6000000,encoding:'buffer'});return stdout}
const jobs=cats.map((q,i)=>[i,q]).filter(([i,q])=>q!=='-'&&!fs.existsSync('c'+i+'.json'))
async function run(){while(jobs.length){let [i,q]=jobs.shift();try{
const data=(await get('https://commons.wikimedia.org/wiki/Category:'+encodeURIComponent(q.replaceAll(' ','_')))).toString()
const items=[...new Set([...data.matchAll(/<img[^>]+src="([^"]+)"/g)].map(m=>m[1].split('?')[0]).filter(x=>x.match(/commons\/thumb\/.+\.jpe?g\//i)&&!x.includes('\.svg')).map(x=>x.replace(/\/\d+px-/,'/500px-')))]
if(!items.length)throw Error('empty')
fs.writeFileSync('c'+i+'.json',JSON.stringify(items));console.log(i,items.length)
}catch(e){console.log(i,'-')}}}
Promise.all(Array.from({length:3},run))
