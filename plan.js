'use strict'
const DAY = 86400000
const pad = n => String(n).padStart(2,'0')
function today() {
  const d = new Date()
  return Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())/DAY
}
const iso = day => new Date(day*DAY).toISOString().slice(0,10)
const dayOf = date => Date.parse(date+'T00:00:00Z')/DAY
const weekday = day => ((day+3)%7+7)%7
const monday = day => day-weekday(day)
const fmt = (day, options) => new Date(day*DAY).toLocaleDateString('de-DE',{timeZone:'UTC',...options})
const short = day => fmt(day,{day:'numeric',month:'short'})
const week = ['Mo','Di','Mi','Do','Fr','Sa','So']
const names = ['Frühschicht','Spätschicht']
const types = {
 light:['Lampe','bulb','Einschalten','Ausschalten'],
 cover:['Rollladen','blind','Öffnen','Schließen'],
 switch:['Steckdose','plug','Einschalten','Ausschalten'],
 fan:['Ventilator','fan','Einschalten','Ausschalten'],
 scene:['Szene','spark','Aktivieren']
}
function defaults() {
 return {
   anchor:monday(today()), first:0, period:1, days:[0,1,2,3,4],
   shifts:[['06:00','14:00'],['14:00','22:00']],
   devices:[
     {id:1,name:'Nachttischlampe',room:'Schlafzimmer',type:'light',entity:''},
     {id:2,name:'Rollladen',room:'Wohnzimmer',type:'cover',entity:''},
     {id:3,name:'Kaffeemaschine',room:'Küche',type:'switch',entity:''},
     {id:4,name:'Stehlampe',room:'Wohnzimmer',type:'light',entity:''}
   ],
   rules:[
     {id:1,name:'Sanft aufwachen',device:1,action:0,at:'start',offset:-75,enabled:true,shifts:[0,1]},
     {id:2,name:'Rollladen öffnen',device:2,action:0,at:'start',offset:-60,enabled:true,shifts:[0,1]},
     {id:3,name:'Kaffee kochen',device:3,action:0,at:'start',offset:-45,enabled:false,shifts:[0]},
     {id:4,name:'Willkommen zu Hause',device:4,action:0,at:'end',offset:30,enabled:true,shifts:[0,1]}
   ]
 }
}
function shiftFor(plan,day) {
 if(!plan.period) return plan.first
 return Math.abs(plan.first + Math.floor((day-plan.anchor)/(7*plan.period)))%2
}
function changeDay(plan,day) {
 if (!plan.period) return null
 const span = plan.period*7
 return plan.anchor+(Math.floor((day-plan.anchor)/span)+1)*span
}
function momentFor(plan,rule,shift) {
 const time = plan.shifts[shift][rule.at==='start'?0:1].split(':').map(Number)
 const minutes = time[0]*60+time[1]+rule.offset
 const local = ((minutes%1440)+1440)%1440
 return {time:pad(Math.floor(local/60))+':'+pad(local%60),delta:Math.floor(minutes/1440),minutes}
}
function automation(plan,rule,s) {
 const dev = plan.devices.find(d=>d.id===rule.device)
 const op = dev.type==='cover' ? ['open_cover','close_cover'] : ['turn_on','turn_off']
 const {time,delta}=momentFor(plan,rule,s)
 const date = '(now().date() - timedelta(days='+delta+'))'
 const tests = [date+'.weekday() in ['+plan.days.join(', ')+']']
 if(plan.period) tests.push('((('+date+" - as_datetime('"+iso(plan.anchor)+"').date()).days // "+7*plan.period+') % 2 == '+Number(s!==plan.first)+')')
 return [
   '- alias: '+JSON.stringify('Smart Home · '+rule.name+' · '+names[s]),
   '  triggers:', '    - trigger: time', '      at: "'+time+':00"',
   '  conditions:', '    - condition: template', '      value_template: >-',
   '        {{ '+tests.join(' and ')+' }}',
   '  actions:', '    - action: '+dev.type+'.'+op[rule.action],
   '      target:', '        entity_id: '+JSON.stringify(dev.entity), '  mode: single'
 ].join('\n')
}
function exportPlan(plan) {
 const result=[]
 for (const rule of plan.rules.filter(r=>r.enabled)) {
   for(const s of rule.shifts) {
     if (!plan.period && s!==plan.first) continue
     const dev = plan.devices.find(d=>d.id===rule.device)
     if(!dev.entity) throw new Error('Trage zuerst bei „'+dev.name+'“ die Home-Assistant-ID ein.')
     result.push(automation(plan,rule,s))
   }
 }
 if(!result.length) throw new Error('Aktiviere zuerst eine passende Routine.')
 return result.join('\n\n')+'\n'
}
