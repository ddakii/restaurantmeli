const groups=[...document.querySelectorAll('.course')],nav=document.querySelector('nav'),links=[...nav.children],clean=t=>t.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()
function update(){
const showing=groups.filter(x=>!x.hidden)
const current=showing.filter(x=>x.getBoundingClientRect().top<130).pop()||showing[0]
const a=links[groups.indexOf(current)]
if(a&&!a.classList.contains('chosen')){
links.forEach(l=>l.classList.toggle('chosen',l===a))
nav.scrollLeft=a.offsetLeft-nav.clientWidth/2+a.clientWidth/2
}}
addEventListener('scroll',update,{passive:true});update()
document.querySelector('input').oninput=e=>{
const q=clean(e.target.value.trim())
groups.forEach((g,i)=>{
const rows=[...g.querySelectorAll('article')]
rows.forEach(r=>r.hidden=!clean(r.textContent+' '+links[i].textContent).includes(q))
links[i].hidden=g.hidden=rows.every(r=>r.hidden)})
document.querySelector('#empty').hidden=groups.some(g=>!g.hidden);update()
}
document.addEventListener('error',e=>{if(e.target.tagName==='IMG'){if(!e.target.dataset.retry){e.target.dataset.retry='1';setTimeout(()=>e.target.src=e.target.src,800)}else e.target.closest('figure').hidden=true}},true)
