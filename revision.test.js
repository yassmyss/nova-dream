'use strict'
const test=require('node:test')
const assert=require('node:assert/strict')
const R=require('./revision'),I=require('./inquiry')
test('las reglas compuestas tienen comportamientos distintos',()=>{
  const keys=R.expanded().map(r=>r.values.map(Number).join(''))
  assert.equal(new Set(keys).size,964)
  assert.equal(I.rules.length,452)
})
test('un fallo aislado confirmado no destruye una regla válida',()=>{
  const f=R.run(8,'noise').frames
  assert.ok(f[5].repeat&&f[5].value!==f[5].reading)
  assert.ok(f.every(v=>v.models.every(m=>!m.revised&&m.hits===12)))
})
test('la nueva regla no estaba en el repertorio inicial',()=>{
  const r=R.run(17,'novel')
  const [a,b,c]=r.frames.at(-1).models
  assert.equal(a.rule,r.old.id)
  assert.equal(b.count,0)
  assert.equal(c.extended,true)
  assert.ok(c.rule>=452)
  assert.deepEqual(R.expanded()[c.rule].values,r.newRule.values)
})
test('la semilla 8 reproduce la falsa confirmación y su corrección',()=>{
  const x=R.run(8,'novel'),y=R.run(8,'novel',true)
  const f=x.frames[16]
  assert.ok(f.models.every(m=>m.prior===f.reading))
  assert.equal(f.repeat,false)
  assert.notEqual(f.value,f.actual)
  assert.equal(y.frames[16].value,f.actual)
  assert.equal(x.frames.at(-1).models[2].abstain,12)
  assert.equal(y.frames.at(-1).models[2].hits,12)
})
test('sin una regla compatible la criatura se abstiene',()=>{
  const f=R.run(17,'outside',true).frames.at(-1)
  assert.equal(f.models[2].count,0)
  assert.equal(f.models[2].abstain,12)
})
test('ambos protocolos reciben los mismos casos y la reserva se mantiene separada',()=>{
  for(const kind of R.cases){
    const a=R.run(3,kind),b=R.run(3,kind,true)
    a.frames.forEach((f,i)=>{
      assert.equal(f.reading,b.frames[i].reading)
      assert.equal(f.x,b.frames[i].x)
      assert.ok(!I.environment(3).holdout.includes(f.x))
      assert.equal(b.frames[i].readings.length,3)
      assert.ok(f.models.every(m=>m.hits+m.abstain<=12))
    })
  }
})
