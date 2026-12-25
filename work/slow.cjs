const fs=require('fs'),exec=require('util').promisify(require('child_process').execFile)
const queries='bruschetta|baked feta|speca me ajke|stuffed mushrooms|albanian meze|beef carpaccio|beef soup|chicken noodle soup|cream mushroom soup|shopska salad|greek salad|pear walnut salad|arugula parmesan salad|caesar salad|-|steak mushroom sauce|steak peppercorn sauce|-|T-bone steak grilled|tomahawk steak grilled|filet mignon rosemary|braised short ribs|beef medallions|mixed grilled meats|tave dheu|tavë kosi|fërgesë|flija|peka meat|cevapi|pljeskavica|sucuk grilled|mixed grill platter|tagliatelle beef|penne chicken|mushroom risotto|beef risotto|trilece|baklava|berry cheesecake|chocolate lava cake|tiramisu|glass water|sparkling water|lemonade mint|fresh orange juice|cola glass|espresso|caffe macchiato|cappuccino'.split('|')
async function get(url){const {stdout}=await exec('curl.exe',['-A','MeliMenuPhotoResearch/1.0 (Restaurant Meli website asset sourcing)','-sL','--max-time','28',url],{maxBuffer:5000000,encoding:'buffer'});return stdout}
const jobs=queries.map((q,i)=>[i,q]).filter(([i,q])=>q!=='-'&&!fs.existsSync(i+'.json'))
async function run(){while(jobs.length){await new Promise(r=>setTimeout(r,5500));let [i,q]=jobs.shift();try{
const data=JSON.parse(await get('https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrsearch='+encodeURIComponent(q)+'&gsrnamespace=6&gsrlimit=10&prop=imageinfo&iiprop=url%7Cextmetadata&iiurlwidth=500&format=json'))
if(!data.query){console.log(i,JSON.stringify(data).slice(0,130));continue}const items=Object.values(data.query.pages).sort((a,b)=>a.index-b.index).map(p=>p.imageinfo[0]).filter(x=>x.url.match(/\.jpe?g/i)&&x.extmetadata?.LicenseShortName)
if(!items.length)throw Error('empty')
fs.writeFileSync(i+'.json',JSON.stringify(items));console.log(i,items.length)
}catch(e){console.log(i,e.message.slice(0,40))}}}
Promise.all(Array.from({length:1},run))

