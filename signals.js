'use strict'
const Signals=(()=>{
  const population=12,limit=12000
  function create(seed=2,learning=true){
    return {seed,rng:seed,learning,log:[],agents:Array.from({length:population},()=>({
      q:[0,0,0,0],trust:Array(population).fill(.75),food:0
    }))}
  }
  function random(s){
    s.rng=(Math.imul(s.rng,1664525)+1013904223)>>>0
    return s.rng/4294967296
  }
  // Sorteos fijos por ronda para compartir condiciones entre las dos ramas.
  function encounter(s){
    const roll=n=>Math.floor(random(s)*n)
    const sender=roll(population),receiver=(sender+1+roll(population-1))%population
    const sites=[0,1,2]
    for(let i=2;i>0;i--){
      const j=roll(i+1)
      ;[sites[i],sites[j]]=[sites[j],sites[i]]
    }
    const baseline=random(s)<.6?sites[0]:sites[1+roll(2)]
    return {sender,receiver,sites,baseline,listen:random(s),explore:random(s),pick:random(s)}
  }
  function select(q,explore,pick){
    if(explore<.15) return Math.floor(pick*4)
    const max=Math.max(...q)
    const candidates=[0,1,2,3].filter(i=>q[i]===max)
    return candidates[Math.floor(pick*candidates.length)]
  }
  function resolve(e,action,trust){
    const {sender,receiver,sites,baseline,listen}=e
    const signal=action===3?-1:sites[action]
    const destination=signal>=0&&listen<trust?signal:baseline
    const food=[0,0,0]
    food[sites[0]]=6
    food[sites[1]]=2
    const payout=i=>i===sites[0]?[3,3]:[6,food[i]]
    const [beforeS,beforeR]=payout(baseline)
    const [afterS,afterR]=payout(destination)
    const falseSignal=signal>=0&&signal!==sites[0]
    const diverted=destination!==baseline
    const exploit=falseSignal&&diverted&&afterS>beforeS&&afterR<beforeR
    return {sender,receiver,food,baseline,signal,destination,trust,action,falseSignal,
      diverted,exploit,beforeS,beforeR,afterS,afterR}
  }
  function step(s,fixed=false){
    if(s.log.length>=limit) return false
    const e=encounter(s),a=s.agents[e.sender],b=s.agents[e.receiver]
    const action=select(a.q,e.explore,e.pick)
    const event=resolve(e,action,b.trust[e.sender])
    // Solo se refuerza el alimento propio, sin recompensa por engañar.
    if(s.learning) a.q[action]+=.12*(event.afterS-a.q[action])
    if(event.signal>=0&&fixed!==true){
      const correct=Number(!event.falseSignal)
      b.trust[e.sender]=.85*event.trust+.15*correct
    }
    a.food+=event.afterS
    b.food+=event.afterR
    s.log.push(event)
    return true
  }
  function pair(seed,rounds=0,fixed=false){
    if(!Number.isInteger(seed)||seed<0||seed>4294967295||!Number.isInteger(rounds)||rounds<0||rounds>limit)
      throw Error('Semilla o ronda no válida')
    const worlds=[create(seed),create(seed,false)]
    for(let i=0;i<rounds;i++) worlds.forEach(s=>step(s,fixed))
    return worlds
  }
  function stats(log){
    const m={rounds:log.length,signals:0,falseSignals:0,diversions:0,exploits:0,senderFood:0,receiverFood:0}
    for(const e of log){
      m.signals+=Number(e.signal>=0)
      m.falseSignals+=Number(e.falseSignal)
      m.diversions+=Number(e.diverted)
      m.exploits+=Number(e.exploit)
      m.senderFood+=e.afterS
      m.receiverFood+=e.afterR
    }
    return m
  }
  function save(worlds,index,side){
    return JSON.stringify({format:'nova-IV-1',seed:worlds[0].seed,rounds:worlds[0].log.length,index,side})
  }
  function load(text){
    const {format,seed,rounds,index,side}=JSON.parse(text)
    if(format!=='nova-IV-1'||![0,1].includes(side)||!Number.isInteger(index)||index<0||index>=rounds)
      throw Error('Copia incompatible')
    return {worlds:pair(seed,rounds),index,side}
  }
  return {create,encounter,resolve,select,step,pair,stats,limit,save,load}
})()
if(typeof module!=='undefined') module.exports=Signals
