'use strict'
const H=require('./horizon')
const test=require('node:test')
const assert=require('node:assert/strict')
test('sin intervención no hay diferencias observables entre los caminos periódicos',()=>{
  for(let seed=1;seed<=50;seed++){
    const run=k=>H.run(seed,k,0,false,8)
    assert.deepEqual(run('ring').frames,run('copy').frames)
    assert.equal(run('ring').final.answer,'ambiguous')
  }
})
test('la marca persiste aunque la decoración sea idéntica',()=>{
  const a=H.terrain(17,'ring',0),b=H.terrain(17,'copy',0)
  for(let i=0;i<a.size;i++){
    assert.deepEqual(a.read(),b.read())
    a.move(i===0);b.move(i===0)
  }
  assert.equal(a.read().mark,true)
  assert.equal(b.read().mark,false)
})
test('el caso 17 reproduce una conclusión precipitada y una rectificación',()=>{
  assert.equal(H.run(17,'ring').final.answer,'copy')
  const f=H.run(17,'ring',0,true,8).final
  assert.deepEqual([f.answer,f.period,f.at,f.rejections],['return',28,83,1])
})
test('cada predicción se registra antes de la observación correspondiente',()=>{
  for(const k of ['ring','open','copy']){
    const {frames}=H.run(5,k,1,true,8)
    frames.slice(1).forEach((f,i)=>assert.equal(f.predicted,frames[i].next))
  }
})
test('el explorador funciona con observaciones manuales y sin mapa',()=>{
  const agent=H.explorer(true,1)
  const events=[1,2,1,2,1,2].map((symbol,i)=>agent.observe({symbol,mark:i===5}))
  assert.equal(events[3].write,true)
  assert.equal(events[5].answer,'return')
})
test('el límite de búsqueda admite quedarse sin respuesta',()=>{
  const f=H.run(17,'open',0,true,8).final
  assert.equal(f.at,255)
  assert.equal(f.answer,'unknown')
})
