'use strict'
const test=require('node:test')
const assert=require('node:assert/strict')
const W=require('./social')
test('estaciones de 200 ciclos',()=>{
  assert.deepEqual([1,200,201,401,601,800,801].map(W.season),[0,0,1,2,3,3,0])
})
test('un vecino al otro lado del borde es alcanzable',()=>{
  const a={x:.3,y:.1}, b={x:95.9,y:59.9}, c={x:20,y:10}
  const nearest=W.neighbors([a,b,c])
  assert.equal(nearest(a),b)
  assert.equal(nearest(c),null)
})
test('la transferencia conserva energía y el recuerdo expira',()=>{
  const s=W.create()
  const [a,b]=s.agents
  W.share(s,[{a,b,give:true}])
  assert.deepEqual([a.energy,b.energy,s.gifts,s.cross],[40,44,1,1])
  assert.equal(W.remember(b,a,80),1)
  assert.equal(W.remember(b,a,81),0)
  W.share(s,[{a:b,b:a,give:true,reply:1}])
  assert.equal(s.returns,1)
  assert.equal(a.energy,42)
})
test('sin cesión no cambia el balance ni el recuerdo',()=>{
  const s=W.create(2,true)
  const [a,b]=s.agents
  W.share(s,[{a,b,give:true}])
  assert.deepEqual([a.energy,b.energy,b.giver,s.gifts],[42,42,0,0])
})
test('los dos canales se pueden interpretar por separado',()=>{
  const s=W.create(),a=s.agents[0]
  a.genes.fill(0)
  a.genes[4]=1
  a.genes[13+6]=1
  s.signal.fill(1)
  assert.ok(W.decide(s,a,null).speed>.45)
  assert.equal(W.decide(s,a,null).turn,0)
  s.violet.fill(1)
  assert.ok(W.decide(s,a,null).turn>0)
})
test('guardar en el ciclo 357 y reanudar hasta el 820 reproduce ambos mundos',()=>{
  const pair=[W.create(2),W.create(2,true)],rows=[pair.map(W.stats)]
  for(let i=1;i<=357;i++){
    pair.forEach(W.step)
    if(i%10===0) rows.push(pair.map(W.stats))
  }
  const copy=W.decode(W.encode(pair,rows,357))
  assert.deepEqual(copy.rows,rows)
  for(let i=358;i<=820;i++){
    pair.forEach(W.step)
    copy.pair.forEach(W.step)
  }
  assert.deepEqual(copy.pair,pair)
  assert.ok(pair[0].gifts>0&&pair[1].gifts===0)
  assert.ok(pair[0].agents.some(a=>a.generation>0&&a.association!==0))
})
test('se rechazan copias truncadas e incompatibles',()=>{
  assert.throws(()=>W.decode('{}'))
  const pair=[W.create(),W.create(2,true)]
  pair[1].agents[0].genes.pop()
  assert.throws(()=>W.decode(W.encode(pair,[pair.map(W.stats)],0)))
})
