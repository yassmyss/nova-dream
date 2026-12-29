'use strict'
const Revision=(()=>{
  const I=typeof module==='undefined'?Inquiry:require('./inquiry')
  const cases=['noise','switch','novel','outside']
  const names=['Fallo del sensor','Cambio conocido','Regla nueva','Fuera de alcance']
  const xs=Array.from({length:64},(_,i)=>i)
  const base=I.rules
  const key=values=>values.map(Number).join('')
  function compose(){
    const seen=new Set(base.map(r=>key(r.values)))
    const extra=[]
    const literals=base.filter(r=>!r.label.includes(' y ')&&!r.label.includes(' o '))
    for(let i=0;i<6;i++) for(const yes of literals) for(const no of literals){
      const values=xs.map(x=>(I.on(x,i)?yes:no).values[x])
      if(seen.has(key(values))) continue
      seen.add(key(values))
      extra.push({id:base.length+extra.length,values,
        label:'Si hay '+I.factors[i]+', se abre '+yes.label+'. Si no, se abre '+no.label+'.'})
    }
    return extra
  }
  let cache
  const expanded=()=>cache??=base.concat(compose())
  const label=id=>id==null?'Sin regla única':(id<base.length?base:expanded())[id].label
  function world(seed,kind){
    if(!cases.includes(kind)||!Number.isInteger(seed)||seed<0||seed>4294967295) throw Error('Configuración inválida')
    const {train,holdout,ids}=I.environment(seed)
    const old=base[ids[0]]
    // El generador del entorno no consulta las propuestas del agente.
    const axes=[0,1,2,3,4,5].sort((a,b)=>train[a]-train[b])
    const [a,b,c]=axes
    const newRule={
      noise:old,
      switch:base[(old.id+137)%base.length],
      novel:{label:'Con '+I.factors[a]+' depende de '+I.factors[b]+'. Sin '+I.factors[a]+' depende de '+I.factors[c]+'.',
        values:xs.map(x=>I.on(x,I.on(x,a)?b:c))},
      outside:{label:'Número impar de factores activos entre '+axes.slice(0,4).map(i=>I.factors[i]).join(', ')+'.',
        values:xs.map(x=>axes.slice(0,4).filter(i=>I.on(x,i)).length%2===1)}
    }[kind]
    const rows=train.slice(-12).concat(train).map((x,i)=>{
      const actual=(i<12?old:newRule).values[x]
      const glitch=i%11===5
      return {x,actual,reading:glitch?!actual:actual}
    })
    return {old,newRule,rows,holdout}
  }
  // Este lado solo recibe la regla de partida y las lecturas confirmadas.
  function agent(old,mode){
    let pool=[old],revised=false,extended=false
    const evidence=[]
    function predict(x){
      if(!pool.length) return null
      const yes=pool.reduce((n,r)=>n+Number(r.values[x]),0)
      return yes*2===pool.length?null:yes*2>pool.length
    }
    function learn(x,value){
      if(mode==='fixed'||!revised&&old.values[x]===value) return
      if(!revised){revised=true;pool=base}
      evidence.push({x,value})
      pool=pool.filter(r=>r.values[x]===value)
      if(!pool.length&&mode==='build'&&!extended){
        extended=true
        pool=expanded().slice(base.length).filter(r=>evidence.every(e=>r.values[e.x]===e.value))
      }
    }
    function state(){
      return {count:pool.length,rule:pool.length===1?pool[0].id:null,revised,extended}
    }
    return {predict,learn,state}
  }
  function run(seed,kind,audit=false){
    const env=world(seed,kind)
    const models=['fixed','revise','build'].map(m=>agent(env.old,m))
    const frames=env.rows.map(({x,actual,reading},i)=>{
      const prior=models.map(m=>m.predict(x))
      // Mismo protocolo de verificación para todos. Las dos réplicas son limpias.
      const repeat=audit||prior.some(v=>v!==reading)
      const readings=repeat?[reading,actual,actual]:[reading]
      const value=readings.filter(Boolean).length>readings.length/2
      const modelsAfter=models.map((m,k)=>{
        const before=m.state()
        m.learn(x,value)
        const state=m.state()
        const truth=i<12?env.old:env.newRule
        let hits=0,abstain=0
        for(const y of env.holdout){
          const p=m.predict(y)
          if(p===null) abstain++
          else if(p===truth.values[y]) hits++
        }
        let event=''
        if(!before.revised&&state.revised) event='Reabre la investigación'
        if(!before.extended&&state.extended) event='Combina reglas'
        if(before.count&&!state.count) event='Sin explicación compatible'
        if(state.rule!==null&&before.rule!==state.rule) event='Identifica una regla'
        return {...state,event,prior:prior[k],hits,abstain}
      })
      return {round:i+1,x,reading,readings,repeat,value,actual,models:modelsAfter}
    })
    return {seed,kind,audit,old:env.old,newRule:env.newRule,frames}
  }
  return {agent,world,run,cases,names,label,expanded}
})()
if(typeof module!=='undefined') module.exports=Revision
