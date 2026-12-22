'use strict'
const icons={
 home:'<path d="M3 10 12 3l9 7v9a2 2 0 0 1-2 2h-5v-7h-4v7H5a2 2 0 0 1-2-2Z"/>',
 calendar:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 3v4m10-4v4M3 10h18M8 14h.1m3.9 0h.1m3.9 0h.1M8 17h.1m3.9 0h.1"/>',
 bolt:'<path d="M13 2 4 14h7l-1 8 10-13h-8Z"/>',
 grid:'<rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/>',
 gear:'<path d="m9 4 1-2h4l1 2 2 1 2-.2 2 3.4-1.3 2V14l1.3 2-2 3.3-2-.3-2 1-1 2h-4l-1-2-2-1-2 .3L3 16l1.3-2v-3.8L3 8.2l2-3.4L7 5Z"/><circle cx="12" cy="12" r="3.3"/>',
 clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
 right:'<path d="m9 6 6 6-6 6"/>',left:'<path d="m15 6-6 6 6 6"/>',
 plus:'<path d="M5 12h14M12 5v14"/>',close:'<path d="m6 6 12 12M6 18 18 6"/>',
 edit:'<path d="m4 15 12-12a2 2 0 0 1 3 0l2 2a2 2 0 0 1 0 2L9 19l-6 2Z M14 5l5 5"/>',
 loop:'<path d="M3 10V9a4 4 0 0 1 4-4h13m-4-4 4 4-4 4M21 14v1a4 4 0 0 1-4 4H4m4-4-4 4 4 4"/>',
 sun:'<circle cx="12" cy="12" r="4.4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>',
 moon:'<path d="M20.7 14A9 9 0 1 1 10 3.3 8.5 8.5 0 0 0 20.7 14Z"/>',
 bulb:'<path d="M9 17c0-4-4-4-4-9a7 7 0 1 1 14 0c0 5-4 5-4 9ZM10 20h4m-3 2h2"/>',
 blind:'<rect x="3" y="3" width="18" height="4" rx="1"/><path d="M5 7v14m14-14v14M5 10h14M5 13h14M5 16h14M12 16v4"/>',
 plug:'<path d="M8 3v6m8-6v6M5 9h14v2a7 7 0 0 1-14 0Zm7 9v4"/>',
 fan:'<circle cx="12" cy="12" r="2"/><path d="M10 10Q4-1 14 2q4 2-1 8m1 1q12-1 6 7-3 3-7-4m-2 0Q5 25 3 15q0-4 7-3"/>',
 spark:'<path d="m10 3 2 7 7 2-7 2-2 7-2-7-7-2 7-2Zm9-2v6m-3-3h6"/>',
 coffee:'<path d="M3 9h14v6a5 5 0 0 1-5 5H8a5 5 0 0 1-5-5Zm14 1h2a3 3 0 0 1 0 6h-2M6 3v2m4-2v2m4-2v2"/>',
 down:'<path d="M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4"/>'
}
const icon=(key,size=21)=>`<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${icons[key]}</svg>`
const esc=value=>String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const $=s=>document.querySelector(s)
const modal=$('#modal'), page=$('#page')
const key='smart-home:plan-v1'
let data=defaults(), selected=today(), lastDay=today(), filter=2, timer, storageOK=true
try {
 const existing=localStorage.getItem(key)
 if(existing)data=JSON.parse(existing)
 else localStorage.setItem(key,JSON.stringify(data))
} catch { storageOK=false }
const tabs={home:['home','Übersicht'],plan:['calendar','Schichtplan'],rules:['bolt','Routinen'],devices:['grid','Geräte']}
function route(){return Object.hasOwn(tabs,location.hash.slice(1))?location.hash.slice(1):'home'}
function toast(msg){
 clearTimeout(timer)
 $('#toast').textContent=msg
 timer=setTimeout(()=>$('#toast').textContent='',2900)
}
function save(msg){
 try{localStorage.setItem(key,JSON.stringify(data));storageOK=true}catch{storageOK=false}
 if(modal.open)modal.close()
 render()
 toast(storageOK?msg:'Speichern gesperrt. Änderungen gelten nur bis zum Neuladen.')
}
function btn(action,label,ic,cl='square',txt=''){
 return `<button class="${cl}" data-do="${action}" aria-label="${esc(label)}">${ic?icon(ic,19):''}${txt}</button>`
}
function pill(i){return `<span class="tag shift${i}">${icon(i?'moon':'sun',17)}${names[i]}</span>`}
const findDevice=id=>data.devices.find(d=>d.id===id)
const work=day=>data.days.includes(weekday(day))
const dayLabel=day=>day===today()?'Heute':day===today()+1?'Morgen':week[weekday(day)]+', '+short(day)
const shiftTime=s=>data.shifts[s].join(' – ')+' Uhr'
const editPlan=(cl='primary')=>btn('editPlan','Schichtplan bearbeiten','edit',cl,'Schichtplan bearbeiten')
const add=(type,label)=>btn(type,label,'plus','primary',label)
function hero(){
 const s=shiftFor(data,selected),free=!work(selected)
 return `<section class="hero ${s?'late':''}">${landscape(s)}
 <div class="summary">
 <button class="status" data-do="editPlan"><i class="${data.period?'on':''}"></i>Schichtwechsel ${data.period?'aktiv':'pausiert'}</button>
 <h2>${free?'Schichtfrei':names[s]}</h2>
 <div class="time">${icon(free?'calendar':'clock',20)}${free?names[s]+' · Freier Tag':shiftTime(s)}</div>
 ${editPlan('white')}</div></section>`
}
function calendar(){
 const m=monday(selected),next=changeDay(data,selected),s=shiftFor(data,selected)
 const inWeek=m===monday(today())
 return `<section class="card calendar"><div class="head"><h2>${inWeek?'Diese Woche':short(m)+' – '+short(m+6)}</h2>
 <div class="arrows">${btn('prev','Vorherige Woche','left')}${btn('next','Nächste Woche','right')}</div></div>
 <div class="days">${week.map((w,i)=>{
  const d=m+i, on=d===selected
  return `<button class="day ${on?'selected':''} ${d===today()?'today':''}" data-do="day:${d}" aria-pressed="${on}" aria-label="${w} ${short(d)}, ${work(d)?names[s]:'frei'}"><span>${w}</span><b>${new Date(d*DAY).getUTCDate()}</b>${work(d)?`<span class="shift${s}">${icon(s?'moon':'sun',18)}</span>`:'<small>Frei</small>'}</button>`
 }).join('')}</div>
 <button class="change" data-do="${next?'day:'+next:'editPlan'}"><span class="tile purple">${icon(next?(s?'sun':'moon'):'loop',22)}</span><span><small>${next?'Nächster Wechsel':'Wechsel pausiert'}</small><strong>${next?short(next)+' · '+names[1-s]:names[s]}</strong></span>${icon('right',19)}</button>
 </section>`
}
function deviceIcon(d){
 const coffee=d.name.toLowerCase().includes("kaffee")
 return `<span class="tile ${coffee?'brown':d.type}">${icon(coffee?'coffee':types[d.type][1],23)}</span>`
}
function ruleList(scope){
 const home=scope==='home',s=home?shiftFor(data,selected):filter
 const list=data.rules.filter(r=>s===2||r.shifts.includes(s))
 if(home&&!work(selected))return '<div class="empty">Für diesen freien Tag sind keine Schichtroutinen geplant.<a href="#rules">Alle Routinen</a></div>'
 if(!list.length)return `<div class="empty">Noch keine Routinen für diese Auswahl.${btn('rule','Routine erstellen','plus','plain','Routine erstellen')}</div>`
 list.sort((a,b)=>momentFor(data,a,s===2?a.shifts[0]:s).minutes-momentFor(data,b,s===2?b.shifts[0]:s).minutes)
 return list.map(r=>{
  const d=findDevice(r.device), t=momentFor(data,r,s===2?r.shifts[0]:s)
  const when=s===2?r.shifts.map(i=>names[i]).join(' & '):(t.delta<0?'Vortag':t.delta>0?'Folgetag':'')
  return `<div class="row"><button class="item" data-do="rule:${r.id}">${deviceIcon(d)}
  <span class="desc"><strong>${esc(r.name)}</strong><small>${esc(home?d.room:d.name)} · ${types[d.type][2+r.action]}</small>${s===2?'<small>'+when+'</small>':''}</span>
  <span class="hour">${s===2?r.shifts.map(i=>momentFor(data,r,i).time).join('<br>'):t.time}${s!==2&&when?'<small>'+when+'</small>':''}</span></button>
  <button class="switch" role="switch" aria-label="${esc(r.name)}" aria-checked="${r.enabled}" data-do="toggle:${r.id}"><span></span></button></div>`
 }).join('')
}
function overview(){
 return `${hero()}<div class="columns"><section class="card routines"><div class="head"><h2>Routinen <em>· ${dayLabel(selected)}</em></h2>${btn('rule','Routine hinzufügen','plus','circle')}</div>${ruleList('home')}</section>
 <div class="side">${calendar()}<a class="card deviceLink" href="#devices"><span class="tile mint">${icon('grid')}</span><span><strong>Meine Geräte</strong><small>${data.devices.length} ${data.devices.length===1?'Gerät':'Geräte'} eingerichtet</small></span>${icon('right')}</a></div></div>`
}
function planPage(){
 const m=monday(selected)
 return `<div class="columns"><section class="card"><div class="head"><h2>Schichtwechsel</h2>${btn('editPlan','Schichtplan bearbeiten','edit','circle')}</div>
 <p class="muted">${data.period?data.period===1?'Jeden Montag': 'Alle '+data.period+' Wochen, montags':'Pausiert'} · ${data.days.slice().sort().map(i=>week[i]).join(', ')}</p>
 ${[0,1].map(s=>`<button class="line" data-do="editPlan">${pill(s)}<strong>${shiftTime(s)}</strong></button>`).join('')}
 <h3>Vier Wochen im Überblick</h3>
 ${[0,7,14,21].map(i=>`<button class="line" data-do="preview:${m+i+data.days.slice().sort()[0]}"><strong>${short(m+i)} – ${short(m+i+6)}</strong>${pill(shiftFor(data,m+i))}</button>`).join('')}
 </section><div class="side">${calendar()}<button class="card deviceLink" data-do="preview:${selected}"><span class="tile light">${icon("clock")}</span><span><strong>Tag ansehen</strong><small>${dayLabel(selected)} · ${work(selected)?names[shiftFor(data,selected)]:'Frei'}</small></span>${icon('right')}</button></div></div>`
}
function devicesPage(){
 return `<div class="devices">${data.devices.map(d=>`<button class="card deviceLink" data-do="device:${d.id}">${deviceIcon(d)}<span><strong>${esc(d.name)}</strong><small>${esc(d.room)} · ${types[d.type][0]}</small></span>${icon('edit',18)}</button>`).join('')}</div>
 <section class="card info"><h2>Home Assistant & Alexa</h2><p>Diese Vorschau sendet keine Befehle. Für den Export hinterlegst du pro Gerät die Entitäts-ID aus Home Assistant. Alexa lässt sich dort separat einrichten.</p>${btn('export','Automationen exportieren','down','primary','Automationen exportieren')}</section>`
}
function render(){
 const view=route()
 document.title='Smart Home · '+tabs[view][1]
 $('nav').innerHTML=Object.keys(tabs).map(t=>`<a href="#${t}" ${view===t?'aria-current="page"':''}>${icon(tabs[t][0],20)}${tabs[t][1]}</a>`).join('')
 const title=view==='home'?'Mein Zuhause':tabs[view][1]
 const date=fmt(selected,{weekday:'long',day:'numeric',month:'long',year:'numeric'})
 const dateAction=selected!==today()?btn('today','Heute anzeigen','loop','plain','Heute'):''
 const action=view==='devices'?add('device','Gerät hinzufügen'):view==='rules'?add('rule','Routine erstellen'):dateAction
 page.innerHTML=`<div class="pageTitle"><h1>${title}</h1>${view==='home'||view==='plan'?`<span class="date">${icon('calendar',18)}${date}</span>`:''}${action}</div>
 ${storageOK?'':'<p role="alert">Lokales Speichern ist blockiert. Änderungen sind nur vorübergehend verfügbar.</p>'}
 ${view==='home'?overview():view==='plan'?planPage():view==='devices'?devicesPage():
 `<section class="card all"><div class="filters">${[2,0,1].map(i=>`<button data-do="filter:${i}" aria-pressed="${i===filter}">${names[i]||'Alle'}</button>`).join('')}</div>${ruleList()}</section>`}`
}

const field=(label,key,value,type='text',extra='')=>`<label>${label}<input required name="${key}" type="${type}" value="${esc(value)}" ${type==='text'?'maxlength="48" pattern=".*\\S.*"':''} ${extra}></label>`
function select(label,key,options,value){
 return `<label>${label}<select name="${key}">${Object.entries(options).map(([v,n])=>`<option value="${v}" ${String(value)===v?'selected':''}>${esc(n)}</option>`).join('')}</select></label>`
}
function checks(key,labels,values){
 return `<div class="checks">${labels.map((n,i)=>`<label><input type="checkbox" name="${key}" value="${i}" ${values.includes(i)?'checked':''}><span>${n}</span></label>`).join('')}</div>`
}
function show(title,body,submit,button='Speichern'){
 modal.innerHTML=`<form><div class="head"><h2 id="modalTitle">${title}</h2>${btn('close','Schließen','close')}</div>
 ${body}<div role="alert" id="error"></div>${submit?`<button class="primary submit" type="submit">${button}</button>`:''}</form>`
 modal.querySelectorAll('[data-do]').forEach(b=>b.type='button')
 modal.querySelector('form').onsubmit=e=>{
   e.preventDefault()
   const fd=new FormData(e.target)
   if(submit)submit(Object.fromEntries(fd),fd)
 }
 if(!modal.open)modal.showModal()
 modal.scrollTop=0
}
function error(msg){$('#error').textContent=msg;$('#error').scrollIntoView({block:'nearest'})}
function editShift(){
 show('Schichtplan bearbeiten',`
 ${select('Schichtwechsel','period',{1:'Wöchentlich',2:'Alle 2 Wochen',3:'Alle 3 Wochen',4:'Alle 4 Wochen',0:'Pausiert · feste Schicht'},data.period)}
 <div class="pair">${field('Bezugswoche ab','anchor',iso(data.anchor),'date','min="2000-01-03" max="2099-12-31"')}${select('Schicht dieser Woche','first',names,data.first)}</div>
 <small>Der Montag der gewählten Woche ist der Bezugspunkt. Der Plan gilt auch für die Zeit davor.</small>
 <fieldset><legend>Arbeitstage</legend>${checks('days',week,data.days)}</fieldset>
 ${names.map((n,i)=>`<fieldset><legend>${n}</legend><div class="pair">${field('Beginn','start'+i,data.shifts[i][0],'time')}${field('Ende','end'+i,data.shifts[i][1],'time')}</div></fieldset>`).join('')}`,
 (v,fd)=>{
  const days=fd.getAll('days').map(Number)
  if(!days.length)return error('Wähle mindestens einen Arbeitstag.')
  if(v.start0>=v.end0||v.start1>=v.end1)return error('Das Ende muss nach dem Beginn am selben Tag liegen.')
  Object.assign(data,{anchor:monday(dayOf(v.anchor)),period:+v.period,first:+v.first,days,shifts:[[v.start0,v.end0],[v.start1,v.end1]]})
  save('Schichtplan gespeichert')
 })
}
function editRule(id){
 if(!data.devices.length)return show('Erstes Gerät einrichten','<p>Füge zuerst ein Gerät für deine Routine hinzu.</p>'+add('device','Gerät hinzufügen'))
 const r=data.rules.find(r=>r.id===id)||{name:'',device:data.devices[0].id,action:0,at:'start',offset:-30,shifts:route()==='rules'&&filter!==2?[filter]:[0,1],enabled:true}
 const devices=Object.fromEntries(data.devices.map(d=>[d.id,d.name+' · '+d.room]))
 show(id?'Routine bearbeiten':'Neue Routine',`
 ${field('Name','name',r.name,'text','placeholder="z. B. Licht einschalten"')}
 ${select('Gerät','device',devices,r.device)}<div id="actions"></div>
 <fieldset><legend>Gilt für</legend>${checks('shifts',names,r.shifts)}</fieldset>
 <div class="pair">${field('Minuten','minutes',Math.abs(r.offset),'number','min="0" max="720" step="1"')}${select('Zeitpunkt','sign',{'-1':'vor',1:'nach'},r.offset<0?-1:1)}</div>
 ${select('Bezug','at',{start:'Schichtbeginn',end:'Schichtende'},r.at)}<p class="hint" id="times"></p>
 ${id?btn('deleteRule:'+id,'Routine löschen',null,'danger','Routine löschen'):''}`,
 (v,fd)=>{
 const shifts=fd.getAll('shifts').map(Number)
 if(!shifts.length)return error('Wähle eine Schicht.')
 Object.assign(r,{name:v.name.trim(),device:+v.device,action:+v.action,shifts,offset:v.sign*v.minutes,at:v.at})
 if(!id)data.rules.push({...r,id:Date.now()})
 save('Routine gespeichert')
 })
 const form=modal.querySelector('form')
 function updateAction(){
  const type=findDevice(+form.elements.device.value).type
  $('#actions').innerHTML=select('Aktion','action',types[type].slice(2),r.action)
 }
 function updateTimes(){
  const fd=new FormData(form),v=Object.fromEntries(fd)
  $('#times').textContent=fd.getAll('shifts').map(s=>{
   const t=momentFor(data,{offset:v.minutes*v.sign,at:v.at},s)
   return names[s]+' '+t.time+(t.delta<0?' (Vortag)':t.delta>0?' (Folgetag)':'')
  }).join(' · ')
 }
 form.elements.device.onchange=updateAction
 form.oninput=updateTimes
 updateAction();updateTimes()
}
function editDevice(id){
 const d=findDevice(id)||{name:'',room:'',type:'light',entity:''}
 const used=data.rules.some(r=>r.device===id)
 show(id?'Gerät bearbeiten':'Gerät hinzufügen',`
 ${field('Gerätename','name',d.name)}${field('Raum','room',d.room)}
 ${select('Gerätetyp','type',Object.fromEntries(Object.keys(types).map(t=>[t,types[t][0]])),d.type)}
 ${used?'<small>Der Typ bleibt fest, solange Routinen dieses Gerät verwenden.</small>':''}
 <label>Home-Assistant-ID (optional)<input name="entity" value="${esc(d.entity)}" autocomplete="off" autocapitalize="none" spellcheck="false" maxlength="160"></label>
 <small>Nur die Entitäts-ID für den Export eintragen. Keine Passwörter oder Zugriffsschlüssel.</small>
 ${id?btn('deleteDevice:'+id,'Gerät löschen',null,'danger','Gerät löschen'):''}`,
 v=>{
 const entity=v.entity.trim(),type=used?d.type:v.type
 if(entity&&(!/^[a-z]+\.[a-z0-9_]+$/.test(entity)||!entity.startsWith(type+'.')))return error('Die ID muss zum Typ passen, z. B. '+type+'.wohnzimmer.')
 Object.assign(d,{name:v.name.trim(),room:v.room.trim(),type,entity})
 if(!id)data.devices.push({...d,id:Date.now()})
 save('Gerät gespeichert')
 })
 const form=modal.querySelector('form')
 form.elements.type.disabled=used
 const update=()=>form.elements.entity.placeholder=form.elements.type.value+'.wohnzimmer'
 form.elements.type.onchange=update;update()
}
function remove(kind,id){
 if(kind==='devices'&&data.rules.some(r=>r.device===id))return error('Ändere oder lösche zuerst die zugehörigen Routinen.')
 const item=data[kind].find(d=>d.id===id)
 show('Wirklich löschen?',`<p>„${esc(item.name)}“ wird aus deiner lokalen Konfiguration gelöscht.</p>`,()=>{
  data[kind]=data[kind].filter(d=>d.id!==id)
  save('Eintrag gelöscht')
 },'Löschen')
}
function settings(){
 show('Einstellungen',`<h3>Web-App installieren</h3><p>Auf dem iPhone in Safari „Teilen“ und „Zu Home-Bildschirm hinzufügen“ wählen. Auf Android im Browsermenü „App installieren“ oder „Zum Startbildschirm hinzufügen“ wählen.</p>
 <h3>Lokaler Speicher</h3><p>Deine Einstellungen bleiben in diesem Browser. Installiere die App am besten vor dem Einrichten. Es gibt keine Synchronisierung zwischen Geräten.</p>
 <h3>Geräte verbinden</h3><p>In der Demo steuerst du keine echten Geräte. Exportiere aktive Routinen für einen laufenden Home-Assistant-Server. Änderungen erfordern einen neuen Export.</p>${btn('export','Automationen exportieren','down','primary','Automationen exportieren')}
 <p><a href="https://www.home-assistant.io/integrations/alexa/" target="_blank" rel="noopener noreferrer">Alexa mit Home Assistant verbinden ↗</a></p>`)
}
function download(){
 let file
 try {file=exportPlan(data)} catch(e){
  show('Automationen exportieren',`<p>${esc(e.message)}</p><a class="primary" data-do="close" href="#devices">Geräte anzeigen</a>`)
  return
 }
 show('Home Assistant',`<p>Die Datei enthält aktive Routinen für deine Geräte. Prüfe Geräte, Uhrzeiten und Zeitzone vor der Übernahme in die automations.yaml. Ersetze bei Änderungen die vorherigen Einträge. Sichere deinen bestehenden Plan.</p>
 <p>Schalte nur Geräte automatisch ein, die dafür geeignet sind. Teste den Ablauf zuerst unter Aufsicht.</p>`,()=>{
 const link=document.createElement('a')
 link.href=URL.createObjectURL(new Blob([file],{type:'text/yaml'}))
 link.download='smart-home-automationen.yaml'
 link.click();setTimeout(()=>URL.revokeObjectURL(link.href),30000)
 modal.close()
 },'YAML herunterladen')
}
document.addEventListener('click',e=>{
 const target=e.target.closest('[data-do]')
 if(!target)return
 const [action,value]=target.dataset.do.split(':'),id=Number(value)
 switch(action){
 case 'close':modal.close();break
 case 'editPlan':editShift();break
 case 'rule':editRule(id);break
 case 'device':editDevice(id);break
 case 'deleteRule':remove('rules',id);break
 case 'deleteDevice':remove('devices',id);break
 case 'export':download();break
 case 'settings':settings();break
 case 'demo':show('Demo-Modus','<p>Hier kannst du deinen Schichtplan und die Reaktionen deiner Geräte ausprobieren. Es ist kein Gerät verbunden. Dein Plan wird nur in diesem Browser gespeichert.</p>'+btn('settings','Einstellungen','gear','primary','Einstellungen'));break
 case 'toggle':{
  const r=data.rules.find(r=>r.id===id)
  r.enabled=!r.enabled
  save(r.enabled?'Routine aktiviert':'Routine pausiert')
  const b=document.querySelector('[data-do="toggle:'+id+'"]')
  if(b)b.focus({preventScroll:true})
  break
 }
 case 'filter':filter=id;render();break
 case 'prev':selected-=7;render();break
 case 'next':selected+=7;render();break
 case 'today':selected=today();render();break
 case 'day':selected=id;render();break
 case 'preview':selected=id;location.hash='home';break
 }
})
modal.addEventListener('click',e=>{if(e.target===modal)modal.close()})
window.addEventListener('hashchange',()=>{if(modal.open)modal.close();render();window.scrollTo(0,0)})
function refreshDay(){
 if(lastDay!==today()){
  if(selected===lastDay)selected=today()
  lastDay=today();render()
 }
}
document.addEventListener('visibilitychange',refreshDay)
setInterval(refreshDay,30000)
$('#settings').innerHTML=icon('gear',23)
render()
if('serviceWorker' in navigator&&location.protocol!=='file:')navigator.serviceWorker.register('./sw.js').catch(()=>toast('Offline-Modus nicht verfügbar'))
