'use strict'
const I=require('./inquiry')
const test=require('node:test')
const assert=require('node:assert/strict')
test('la gramática genera 452 reglas funcionalmente distintas',()=>{
  assert.equal(new Set(I.rules.map(r=>r.values.join())).size,452)
})
test('la criatura elige sin consultar los casos reservados y no repite pruebas',()=>{
  for(const active of [true,false]){
    const {train,holdout}=I.environment(17),seen=new Set()
    for(const {q} of I.run(17,active).frames.slice(1)){
      assert.ok(train.includes(q.x)&&!holdout.includes(q.x))
      const id=q.k+'-'+q.x
      assert.ok(!seen.has(id))
      seen.add(id)
    }
  }
})
test('cada regla real sobrevive al descarte',()=>{
  for(let seed=1;seed<=10;seed++){
    const e=I.environment(seed),a=I.learner(e.train,true,seed)
    for(let i=0;i<30;i++){
      const q=a.ask()
      if(!q) break
      a.learn(q,e.observe(q.k,q.x))
      assert.ok(a.pools[q.k].some(r=>r.id===e.ids[q.k]))
    }
  }
})
test('las dos estrategias comparten entorno y el resultado es reproducible',()=>{
  assert.deepEqual(I.run(17).ids,I.run(17,false).ids)
  assert.deepEqual(I.run(17),I.run(17))
  assert.equal(I.run(17).frames.at(-1).correct,36)
})
test('las respuestas cambian las preguntas posteriores',()=>{
  function explore(v){
    const a=I.learner(I.environment(17).train,true,29),actions=[]
    for(let i=0;i<8;i++){
      const q=a.ask()
      if(!q) break
      actions.push([q.k,q.x])
      a.learn(q,I.rules[v].values[q.x])
    }
    return actions
  }
  assert.deepEqual(explore(0),explore(1))
  assert.notDeepEqual(explore(0),explore(2))
})
