'use strict'
const Inquiry=(()=>{
  const factors=['luz','lluvia','viento','calor','niebla','sonido']
  const phenomena=['se abrirá la flor','brillará la laguna','saldrán las luciérnagas']
  const on=(mask,i)=>Boolean(mask&(1<<i))
  const situations=Array.from({length:64},(_,i)=>i)
  function random(seed){
    let x=seed>>>0
    return n=>{
      x=(Math.imul(x,1664525)+1013904223)>>>0
      return Math.floor(n*x/4294967296)
    }
  }
  // Gramática común. Cada hipótesis se genera combinando hasta tres condiciones.
  const rules=[]
  for(const mask of situations.slice(1)){
    const terms=factors.map((_,i)=>i).filter(i=>on(mask,i))
    if(terms.length>3) continue
    for(const signs of situations){
      if((signs&mask)!==signs) continue
      for(const all of terms.length===1?[true]:[true,false]){
        const clauses=terms.map(i=>(on(signs,i)?'con ':'sin ')+factors[i])
        const test=x=>all?(x&mask)===signs:((x^signs)&mask)!==mask
        rules.push({id:rules.length,label:clauses.join(all?' y ':' o '),values:situations.map(test)})
      }
    }
  }
  function environment(seed){
    const roll=random(seed)
    const deck=situations.slice()
    for(let i=63;i>0;i--){
      const j=roll(i+1)
      ;[deck[i],deck[j]]=[deck[j],deck[i]]
    }
    const ids=phenomena.map(()=>roll(rules.length))
    const train=deck.slice(12),holdout=deck.slice(0,12)
    return {train,holdout,ids,observe:(k,x)=>rules[ids[k]].values[x]}
  }
  function learner(train,active,seed){
    const roll=random(seed)
    const pools=phenomena.map(()=>rules.slice())
    const remaining=phenomena.map(()=>train.slice())
    function ask(){
      let best=-1,options=[]
      for(let k=0;k<pools.length;k++){
        const pool=pools[k]
        if(pool.length===1) continue
        for(const x of remaining[k]){
          let yes=0
          for(const rule of pool) if(rule.values[x]) yes++
          const p=yes/pool.length
          const gain=p===0||p===1?0:-p*Math.log2(p)-(1-p)*Math.log2(1-p)
          const score=active?Math.round(gain*1e10):0
          if(score>best){best=score;options=[]}
          if(score===best) options.push({k,x,yes,total:pool.length,gain})
        }
      }
      if(!options.length||active&&best===0) return null
      const q=options[roll(options.length)]
      const pool=pools[q.k]
      q.forYes=pool.find(r=>r.values[q.x])?.id
      q.forNo=pool.find(r=>!r.values[q.x])?.id
      return q
    }
    function learn({k,x},value){
      const index=remaining[k].indexOf(x)
      if(index<0) throw Error('Prueba repetida')
      remaining[k].splice(index,1)
      pools[k]=pools[k].filter(r=>r.values[x]===value)
      if(!pools[k].length) throw Error('Observación incompatible con la gramática')
    }
    function predict(k,x){
      const pool=pools[k]
      return pool.reduce((n,r)=>n+Number(r.values[x]),0)/pool.length
    }
    return {ask,learn,predict,pools}
  }
  function question(q){
    const group=value=>{
      const items=factors.filter((_,i)=>on(q.x,i)===value)
      return value?new Intl.ListFormat('es').format(items):items.join(' ni ')
    }
    const context=[group(true)&&'con '+group(true),group(false)&&'sin '+group(false)].filter(Boolean).join(', pero ')
    return '¿'+phenomena[q.k].replace(/^./,c=>c.toUpperCase())+' '+context+'?'
  }
  function run(seed,active=true,budget=30){
    if(!Number.isInteger(seed)||seed<0||seed>4294967295) throw Error('Semilla no válida')
    const env=environment(seed)
    const agent=learner(env.train,active,seed^0x73ad7f)
    const frames=[]
    function record(q=null){
      let correct=0,error=0
      for(let k=0;k<3;k++) for(const x of env.holdout){
        const p=agent.predict(k,x),value=Number(env.observe(k,x))
        correct+=p===.5?.5:Number((p>.5)===Boolean(value))
        error+=(p-value)**2
      }
      frames.push({q,correct,brier:error/36,counts:agent.pools.map(p=>p.length),
        known:agent.pools.map(p=>p.length===1?p[0].id:null)})
    }
    record()
    for(let i=0;i<budget;i++){
      const q=agent.ask()
      if(!q) break
      q.result=env.observe(q.k,q.x)
      agent.learn(q,q.result)
      record(q)
    }
    return {frames,ids:env.ids,seed,active}
  }
  return {rules,environment,learner,run,question,factors,phenomena,on}
})()
if(typeof module!=='undefined') module.exports=Inquiry
