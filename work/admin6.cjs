const fs=require('fs'),f="app/admin/Panel.tsx"
let code=fs.readFileSync(f,'utf8').replaceAll('\r','\n').replace(/\n\n/g,'\n')
code=code.replace('import "./panel.css";',`import {LayoutDashboard,CalendarDays,Armchair,BookOpen,Settings2,Images,LogOut,Users,Clock3,CalendarCheck,Plus,ExternalLink,CalendarClock} from 'lucide-react'
import photos from "../../lib/photos.json"
import "./panel.css";
const icons=[LayoutDashboard,CalendarDays,Armchair,BookOpen,Settings2,Images]
const metrics=[CalendarDays,CalendarCheck,Users,Clock3,Armchair]`)
.replace('pad wine min-h-screen','login wine')
.replace('<h3>Restaurant Meli</h3>','<a href="/" className="logo">MELI<small>RESTAURANT</small></a><div className="engraving"/><h3>Administrimi</h3>')
.replace('<input required name="password"','<input autoComplete="current-password" required name="password"')
.replace('const group = c.categories[cat];',`const group=c.categories[cat];
const volume=chart.map(d=>rows.filter(r=>on(r,d)&&![2,5].includes(r.status)).length)
const pending=active.filter(r=>r.status===0)
const freeCount=c.tables.filter(t=>t.enabled&&free(t.id)).length
const statusText=(t:Config["tables"][number])=>!t.enabled?"Joaktive":free(t.id)?"E lirë":"E zënë"
const stamp=local(today).setLocale("sq").toFormat("dd LLLL yyyy")`)
.replace(/\{local\(r.start\).toFormat\("dd.MM.yyyy HH:mm"\)\}[\s\S]*?\{statuses\[r.status\]\}/,`<time>{local(r.start).toFormat("HH:mm")}<small>{local(r.start).toFormat("dd.MM.yyyy")}</small></time><span><b>{r.name}</b><small>{r.guests} veta · {r.seat} · {r.phone}</small></span><em data-status={r.status}>{statuses[r.status]}</em>`)
.replace('<p>Pa rezervime</p>','<div className="vacant"><CalendarClock size={30}/><p>Pa rezervime</p></div>')
.replace('<div className="toolbar">','<div className="rail"><a className="logo" href="/">MELI<small>RESTAURANT</small></a><div className="engraving"/><div className="railTabs">')
.replace('{tabs.map((t, i) => (','{tabs.map((t, i) => {const Icon=icons[i];return (')
.replace('            {t}\n          </button>\n        ))}',`<Icon size={20}/>{t}{i===1&&pending.length>0&&<span>{pending.length}</span>}
</button>)})}</div><a href="/" className="toSite"><ExternalLink size={18}/>Faqja e restorantit</a>`)
.replace('          Dil\n','          <LogOut size={18}/>Dil\n')
.replace('<div className="notice">','<div className="workspace"><div className="notice"><div className="dateMark">{days[local(today).weekday-1]} · {stamp}</div>')
.replace('{tab >= 2 && (','{tab===0&&<button className="btn" onClick={()=>{day(today);select(1);open({})}}><Plus size={17}/>Rezervim i ri</button>}{tab >= 2 && (')
.replace('<h2>{tabs[tab]}</h2>','<h2>{tabs[tab]}</h2>')
.replace('<div className="cards">','<div className="numbers">')
.replace('].map((v, i) => (\n              <article key={i}>','].map((v, i) => {const Metric=metrics[i]; return (\n              <article key={i}><Metric size={23}/>')
.replace(/\)\)\}\s*<\/div>\s*<h3>Këtë javë<\/h3>[\s\S]*?\{listing\(active.filter\(\(r\) => !r.status\)\)\}/,` )})}</div>
<div className="overview">
<section><h3>Këtë javë</h3><div className="weekplot">{chart.map((d,i)=><button className={today===d?"now":""} key={d} aria-label={days[i]+" · "+d+" · "+volume[i]} onClick={()=>{day(d);select(1);show(false);view(false);find("");status("")}}><strong>{volume[i]}</strong><span><i style={{height:(100*volume[i]/Math.max(1,...volume))+"%"}}/></span><b>{["Hën","Mar","Mër","Enj","Pre","Sht","Die"][i]}</b><small>{local(d).toFormat("dd")}</small></button>)}</div></section>
<section><h3>Tavolinat <small>{freeCount} të lira tani</small></h3><div className="seats">{c.tables.map((t,i)=><button key={i} data-open={t.enabled?free(t.id)?"yes":"no":"off"} onClick={()=>select(2)} title={t.area+" · "+statusText(t)}><Armchair size={17}/>{t.id}</button>)}</div><div className="key"><span>E lirë</span><span>E zënë</span><span>Joaktive</span></div></section>
</div>
<section className="pending"><h3>Në pritje <small>{pending.length}</small></h3>{listing(pending)}</section>`)
.replace('<button onClick={() => open({})}>+ Rezervim','<button className="btn" onClick={() => open({})}>+ Rezervim')
.replace('                    view(false);','                    view(false);')
.replace('<button onClick={() => show(true)}>Të gjitha','<button aria-pressed={all} onClick={() => show(true)}>Të gjitha')
.replace('<button\n                  onClick={() => {\n                    view(false);','<button aria-pressed={!all&&!week}\n                  onClick={() => {\n                    view(false);')
.replace('<button\n                  onClick={() => {\n                    view(true);','<button aria-pressed={!all&&week}\n                  onClick={() => {\n                    view(true);')
.replace('{x.image && <img width="100" alt="" src={x.image} />}','{(x.image||(photos as Record<string,string>)[x.name]) && <img className="productPhoto" alt={x.name} src={x.image||(photos as Record<string,string>)[x.name]} />}')
.replace(/\n    <\/main>\s*\);\s*}\s*$/, '\n </div></main>);}\n')
fs.writeFileSync(f,code) 
