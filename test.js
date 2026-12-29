'use strict'
const test=require('node:test')
const assert=require('node:assert/strict')
const W=require('./world')
test('misma semilla, misma trayectoria',()=>{
  const a=W.create(2),b=W.create(2)
  for(let i=0;i<100;i++){W.step(a);W.step(b)}
  assert.deepEqual(a,b)
})
test('el control coincide hasta que hay señal disponible',()=>{
  const a=W.create(7),b=W.create(7,true)
  W.step(a);W.step(b)
  assert.deepEqual(a.agents,b.agents)
  W.step(a);W.step(b)
  assert.notDeepEqual(a.agents,b.agents)
})
test('B ignora el campo y sigue pagando la emisión',()=>{
  const a=W.create(8,true),b=W.create(8,true)
  a.signal.fill(4)
  W.step(a);W.step(b)
  assert.deepEqual(a.agents,b.agents)
  const s=W.create(2,true)
  s.agents=s.agents.slice(0,1)
  s.agents[0].genes.fill(0)
  const t=structuredClone(s)
  t.agents[0].genes[14]=1
  W.step(s);W.step(t)
  assert.ok(Math.abs(s.agents[0].energy-t.agents[0].energy-.16*Math.tanh(1))<1e-10)
})
test('población, energía, herencia y límites',()=>{
  const s=W.create(2)
  for(let i=0;i<800;i++){
    W.step(s)
    assert.equal(s.agents.length,s.serial-s.deaths)
    for(const a of s.agents){
      assert.ok(a.x>=0&&a.x<W.W&&a.y>=0&&a.y<W.H)
      assert.ok(a.energy>0&&a.energy<84&&a.family<=72)
    }
  }
  assert.ok(W.stats(s).generation>0)
  assert.equal(W.cell(-1,-1),W.H*W.W-1)
})
test('la extinción es irreversible',()=>{
  const s=W.create()
  s.agents.forEach(a=>a.age=649)
  W.step(s)
  assert.equal(s.agents.length,0)
  assert.equal(W.step(s),false)
})
