'use strict'
const test=require('node:test')
const assert=require('node:assert/strict')
const W=require('./social')
function setup(blind=false){
  const s=W.create(2,blind,true)
  const [a,b,c]=s.agents
  a.genes.fill(0)
  a.genes[65]=2
  a.bias=2
  W.share(s,[{a:c,b:a,give:true}])
  return {s,a,b,c,options:[{b,d:1},{b:c,d:4}]}
}
test('una transferencia puede cambiar el destinatario',()=>{
  const {s,a,b,c,options}=setup()
  assert.equal(W.choose(s,a,options).b,c)
  assert.equal(s.detours,1)
  a.bias=-2
  assert.equal(W.choose(s,a,options).b,b)
  assert.equal(s.choices,2)
})
test('el control oculta el historial pero conserva la capacidad de ceder',()=>{
  const {s,a,b,options}=setup(true)
  const plan=W.choose(s,a,options)
  assert.equal(plan.b,b)
  assert.equal(plan.give,true)
  W.share(s,[plan])
  assert.equal(b.received,1)
  assert.equal(s.detours,0)
})
test('saldo bilateral, decaimiento y caducidad',()=>{
  const {a,c}=setup()
  assert.equal(W.balance(a,c.id,0),1)
  assert.equal(W.balance(c,a.id,0),-1)
  assert.ok(W.balance(a,c.id,160)>0&&W.balance(a,c.id,160)<1)
  assert.equal(W.balance(a,c.id,161),0)
})
test('las dos ramas comienzan con la misma población y lluvia',()=>{
  const a=W.create(8,false,true,0),b=W.create(8,true,true,0)
  assert.deepEqual(a.agents,b.agents)
  W.step(a);W.step(b)
  assert.deepEqual(a.food,b.food)
  assert.deepEqual(a.agents,b.agents)
})
test('las copias de III se reanudan y no se mezclan con las de II',()=>{
  const pair=[W.create(2,false,true,1),W.create(2,true,true,1)]
  const rows=[pair.map(W.stats)]
  for(let i=1;i<=83;i++){
    pair.forEach(W.step)
    if(i%10===0) rows.push(pair.map(W.stats))
  }
  const text=W.encode(pair,rows,83)
  assert.throws(()=>W.decode(text))
  const copy=W.decode(text,true)
  for(let i=0;i<200;i++){
    pair.forEach(W.step)
    copy.pair.forEach(W.step)
  }
  assert.deepEqual(pair,copy.pair)
  assert.ok(pair[0].detours>0)
  assert.equal(pair[1].detours,0)
})
test('el último individuo muere y no reaparece en la estación siguiente',()=>{
  const s=W.create(1,false,true,0)
  s.time=799
  s.agents.forEach(a=>a.age=649)
  W.step(s)
  assert.equal(W.stats(s).extinct,1)
  assert.equal(s.minimum,0)
  assert.equal(W.step(s),false)
  assert.equal(s.time,800)
})
