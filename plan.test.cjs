// Ausführen mit node plan.test.cjs
const assert=require('node:assert/strict')
const vm=require('node:vm')
const fs=require('node:fs')
const context=vm.createContext({})
vm.runInContext(fs.readFileSync(__dirname+'/plan.js','utf8'),context)
const {defaults,shiftFor,changeDay,momentFor,exportPlan}=context
const dayOf=vm.runInContext('dayOf',context)
const p=defaults()
for(const date of ['2026-03-23','2026-10-19','2026-12-28']){
 p.anchor=dayOf(date)
 for(const period of [0,1,2,3,4]){
  p.period=period
  for(const first of [0,1]){
   p.first=first
   for(let delta=-76;delta<=76;delta++){
    const d=p.anchor+delta
    const n=period?Math.floor(delta/(period*7)):0
    assert.equal(shiftFor(p,d),n%2===0?first:1-first)
    assert.equal(changeDay(p,d),period?p.anchor+(n+1)*period*7:null)
   }
  }
 }
}
assert.equal(momentFor(p,p.rules[0],0).time,'04:45')
assert.equal(momentFor(p,p.rules[0],1).time,'12:45')
assert.equal(momentFor(p,{at:'start',offset:-370},0).delta,-1)
assert.equal(momentFor(p,{at:'end',offset:120},1).delta,1)
assert.throws(()=>exportPlan(p),/Home-Assistant-ID/)
p.devices.forEach(d=>d.entity=d.type+'.test_'+d.id)
assert.equal(exportPlan(p).match(/- alias:/g).length,6)
assert.doesNotMatch(exportPlan(p),/Kaffee/)
p.period=0
assert.equal(exportPlan(p).match(/- alias:/g).length,3)
console.log('Schichtwechsel, Tagesgrenzen und Export OK')
