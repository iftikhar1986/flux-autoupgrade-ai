const {calculate}=require('./services/pricing'),assert=require('node:assert/strict')
const a={score:90,amount:50000,mileageKm:40000,history:{service:"partial"},findings:[{code:"Roof",score:60}],rules:{adjustments:[
{code:"paint",item:"Roof",group:"roof",category:"body",maxScore:70,percent:2},
{code:"mileage",minMileageKm:40000,group:"distance",category:"history",fixed:350},
{code:"service",service:"partial",group:"service",category:"history",fixed:100}],categoryCaps:{body:700},maxDeductions:1100,approvedBonus:200}}
assert.equal(calculate(a).value,"49100.00")
assert.equal(calculate({...a,rules:{...a.rules,ceiling:45000}}).value,"45000.00")
assert.equal(calculate({...a,rules:{...a.rules,floor:49500}}).value,"49500.00")
assert.throws(()=>calculate({...a,rules:{adjustments:[a.rules.adjustments[0],a.rules.adjustments[0]]}}))
console.log('PASS policy adjustments, caps, floor, ceiling, bonus and overlapping groups held for review')
