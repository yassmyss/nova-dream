'use strict'
const test=require('node:test')
const assert=require('node:assert/strict')
const S=require('./signals')
const e={sender:0,receiver:1,sites:[2,1,0],baseline:2,listen:.5}
test('solo cuenta una desviación con ventaja y pérdida simultáneas',()=>{
  const x=S.resolve(e,1,.75)
  assert.deepEqual([x.beforeS,x.beforeR,x.afterS,x.afterR,x.exploit],[3,3,6,2,true])
  assert.equal(S.resolve(e,2,.1).exploit,false)
  assert.equal(S.resolve({...e,baseline:0},1,.75).exploit,false)
  assert.equal(S.resolve(e,0,.75).falseSignal,false)
  assert.equal(S.resolve(e,3,.75).signal,-1)
})
test('un mensaje falso ignorado no cambia el reparto',()=>{
  const x=S.resolve(e,1,.1)
  assert.equal(x.falseSignal,true)
  assert.equal(x.diverted,false)
  assert.deepEqual([x.afterS,x.afterR],[3,3])
})
test('misma situación y mismos sorteos en ambas ramas',()=>{
  const [a,b]=S.pair(2,1200)
  assert.equal(a.rng,b.rng)
  assert.deepEqual(S.encounter(a),S.encounter(b))
  assert.ok(a.agents.some(x=>x.q.some(Boolean)))
  assert.ok(b.agents.every(x=>x.q.every(v=>v===0)))
  assert.ok(b.agents.some(x=>x.trust.some(t=>t!==.75)))
  a.log.forEach((v,i)=>{
    const w=b.log[i]
    for(const k of ['sender','receiver','baseline','food']) assert.deepEqual(v[k],w[k])
    assert.notEqual(v.sender,v.receiver)
  })
})
test('reputación actualizada tras un aviso falso',()=>{
  const a=S.pair(2,13)[0]
  assert.equal(a.log[12].exploit,true)
  assert.equal(a.agents[2].trust[6],.75*.85)
})
test('la reproducción exacta conserva el aprendizaje y la ronda seleccionada',()=>{
  const worlds=S.pair(27,200)
  const copy=S.load(S.save(worlds,18,1))
  assert.deepEqual([copy.index,copy.side],[18,1])
  worlds.forEach(S.step)
  copy.worlds.forEach(S.step)
  assert.deepEqual(worlds,copy.worlds)
})
test('copias incompatibles o fuera de rango',()=>{
  assert.throws(()=>S.load('{}'))
  assert.throws(()=>S.pair(12,12001))
  assert.throws(()=>S.load(S.save(S.pair(2,12),12,0)))
})
test('el control fijo mantiene la confianza y permite aprender a emitir',()=>{
  const [a,b]=S.pair(2,1000,true)
  for(const s of [a,b]) assert.ok(s.log.every(e=>e.trust===.75))
  assert.ok(a.agents.some(x=>x.q.some(Boolean)))
})
