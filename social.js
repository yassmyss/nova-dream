'use strict'
// Tiempo discreto. El mapa se cierra sobre sí mismo en los dos ejes.
const World = (() => {
  const W=96, H=60, N=W*H, TAU=2*Math.PI
  const wrap=(v,m)=>(v+m)%m
  const cell=(x,y)=>wrap(Math.floor(x),W)+W*wrap(Math.floor(y),H)
  function random(s){
    s.rng=(Math.imul(s.rng,1664525)+1013904223)>>>0
    return s.rng/4294967296
  }
  function born(s,p){
    const id=++s.serial
    const genes=p?p.genes.map(x=>random(s)<.08?Math.max(-4,Math.min(4,x+random(s)-.5)):x)
      :Array.from({length:78},()=>2*random(s)-1)
    const traits=s.trust?{ledger:[],bias:p?Math.max(-2,Math.min(2,p.bias+(random(s)-.5)*.24)):random(s)*4-2}:{}
    return {...traits,id,family:p?.family??id,generation:p?p.generation+1:0,
      x:p?.x??random(s)*W,y:p?.y??random(s)*H,angle:random(s)*TAU,
      age:0,energy:p?.energy??42,genes,memory:0,association:p?p.association*.5:0,
      giver:0,when:-100,donated:0,received:0,call:0,echo:0}
  }
  function create(seed=2,blocked=false,trust=false,winter=3){
    const s={seed,rng:seed>>>0,blocked,time:0,serial:0,deaths:0,eaten:0,
      gifts:0,cross:0,returns:0,events:[],links:[],agents:[],food:new Uint8Array(N),
      signal:new Float32Array(N),violet:new Float32Array(N)}
    if(trust) Object.assign(s,{trust:true,blind:blocked,blocked:false,winter,choices:0,detours:0,minimum:72})
    for(let i=0;i<960;i++) s.food[Math.floor(random(s)*N)]=1
    for(let i=0;i<72;i++) s.agents.push(born(s))
    return s
  }
  function season(t){return Math.floor(Math.max(0,t-1)/200)%4}
  function diffuse(field){
    const next=new Float32Array(N)
    for(let i=0;i<N;i++){
      const left=i%W===0?i+W-1:i-1,right=i%W===W-1?i-W+1:i+1
      next[i]=.42*field[i]+.11*(field[left]+field[right]+field[(i+W)%N]+field[(i+N-W)%N])
    }
    return next
  }
  // Cuadrícula de celdas de lado 3. Todas las decisiones preceden al movimiento.
  function neighbors(agents,all=false){
    const bins=new Map(),key=(x,y)=>wrap(x,32)+32*wrap(y,20)
    for(const a of agents){
      const k=key(Math.floor(a.x/3),Math.floor(a.y/3))
      if(!bins.has(k)) bins.set(k,[])
      bins.get(k).push(a)
    }
    return a=>{
      let nearest=null,best=9
      const options=all?[]:null
      for(let x=-1;x<=1;x++) for(let y=-1;y<=1;y++){
        const bin=bins.get(key(Math.floor(a.x/3)+x,Math.floor(a.y/3)+y))
        if(!bin) continue
        for(const b of bin){
          if(a===b) continue
          const dx=Math.abs(a.x-b.x),dy=Math.abs(a.y-b.y)
          const d=Math.min(dx,W-dx)**2+Math.min(dy,H-dy)**2
          if(all&&d<9) options.push({b,d})
          if(d<best){nearest=b;best=d}
        }
      }
      return all?options:nearest
    }
  }
  function remember(a,b,t){return b && a.giver===b.id && t-a.when<=80?1:0}
  // Una cuenta por pareja. La confianza aprendida se desvanece sin contacto.
  function balance(a,id,time){
    const row=a.ledger.find(r=>r.id===id)
    return row && time-row.t<=160 ? row.value*Math.pow(.985,time-row.t):0
  }
  function update(a,id,time,delta){
    const value=balance(a,id,time)+delta
    a.ledger=a.ledger.filter(r=>r.id!==id&&time-r.t<=160).slice(-11)
    a.ledger.push({id,t:time,value})
  }
  function choose(s,a,options){
    let best=-Infinity, target=null, input=0, distance=Infinity
    for(const {b,d} of options){
      const signal=s.blind?0:Math.tanh(balance(a,b.id,s.time)/3)
      const score=a.bias*signal-d/9
      if(score>best){
        best=score
        target=b
        input=signal
        distance=d
      }
    }
    const plan=decide(s,a,target,input)
    if(plan.give&&options.length>1){
      s.choices++
      if(options.some(o=>o.d<distance)){
        s.detours++
        if(s.detours===1) note(s,'Primera cesión a alguien más lejano · #'+a.id+' → #'+target.id)
      }
    }
    return plan
  }
  function decide(s,a,b,input=remember(a,b,s.time)){
    const sample=d=>cell(a.x+1.55*Math.cos(a.angle+d),a.y+1.55*Math.sin(a.angle+d))
    const f=sample(0),l=sample(-.78),r=sample(.78)
    const blue=s.signal,purple=s.violet
    const inputs=[1,a.energy/45-1,s.food[f],s.food[r]-s.food[l],
      Math.tanh(blue[f]),Math.tanh(blue[r]-blue[l]),Math.tanh(purple[f]),
      Math.tanh(purple[r]-purple[l]),a.memory,b?1:0,b?b.energy/45-1:0,
      input,a.association]
    function out(k){
      let sum=0
      for(let i=0;i<13;i++) sum+=inputs[i]*a.genes[13*k+i]
      return Math.tanh(sum)
    }
    return {a,b,speed:.45+.35*out(0),turn:.96*out(1),call:Math.max(0,out(2)),
      echo:Math.max(0,out(3)),memory:out(4),give:out(5)>.65 && a.energy>2,
      cue:inputs[4]-inputs[6],reply:remember(a,b,s.time)}
  }
  function note(s,text){s.events.push([s.time,text])}
  function share(s,plans){
    s.links=[]
    if(s.blocked) return
    for(const {a,b,give,reply} of plans){
      if(!give||!b) continue
      a.energy-=2
      b.energy+=2
      if(s.trust){
        update(a,b.id,s.time,-1)
        update(b,a.id,s.time,1)
      }
      a.donated++
      b.received++
      b.giver=a.id
      b.when=s.time
      s.gifts++
      if(a.family!==b.family) s.cross++
      if(reply) s.returns++
      s.links.push([a.id,b.id])
      if(s.gifts===1||s.gifts%500===0||reply&&s.returns===1||a.family!==b.family&&s.cross===1)
        note(s,'Cesión '+s.gifts+' · #'+a.id+' → #'+b.id+(reply?' · devolución':'')+(a.family!==b.family?' · entre linajes':''))
    }
  }
  function step(s){
    if(!s.agents.length) return false
    s.time++
    const phase=season(s.time)
    if(s.time%200===1) note(s,['Brote','Abundancia','Declive','Escasez'][phase])
    let rain=(s.seed+Math.imul(s.time,2654435761))>>>0
    for(let i=0;i<[10,16,8,s.winter??3][phase];i++){
      rain=(Math.imul(rain,1664525)+1013904223)>>>0
      s.food[Math.floor(rain*N/4294967296)]=1
    }
    const nearest=neighbors(s.agents,s.trust)
    const plans=s.agents.map(a=>s.trust?choose(s,a,nearest(a)):decide(s,a,nearest(a)))
    share(s,plans)
    s.signal=diffuse(s.signal)
    s.violet=diffuse(s.violet)
    const living=[],families=new Set(s.agents.map(a=>a.family))
    for(let i=plans.length-1;i>=0;i--){
      const j=Math.floor(random(s)*(i+1))
      const {a,speed,turn,call,echo,memory,cue}=plans[j]
      plans[j]=plans[i]
      a.angle=(a.angle+turn)%TAU
      a.x=wrap(a.x+speed*Math.cos(a.angle),W)
      a.y=wrap(a.y+speed*Math.sin(a.angle),H)
      a.call=call
      a.echo=echo
      a.memory=memory
      a.age++
      const pos=cell(a.x,a.y)
      s.signal[pos]+=call
      s.violet[pos]+=echo
      a.energy-=.19+.23*speed+.12*(call+echo)
      a.association=.97*a.association+.03*cue*(s.food[pos]?1:-.1)
      if(s.food[pos]){s.food[pos]=0;s.eaten++;a.energy+=6}
      if(a.energy<=0||a.age>=650){s.deaths++;continue}
      families.delete(a.family)
      living.push(a)
      if(a.energy>=84){
        a.energy/=2
        const child=born(s,a)
        living.push(child)
        if(child.generation>(s.record||0)){
          s.record=child.generation
          note(s,'Generación '+s.record+' · #'+a.id+' → #'+child.id+' · linaje '+a.family)
        }
      }
    }
    for(const id of families) note(s,'Fin del linaje '+id)
    if(!living.length) note(s,'Extinción total')
    if(s.trust) s.minimum=Math.min(s.minimum,living.length)
    s.agents=living
    return true
  }
  function stats(s){
    const extra=s.trust?{choices:s.choices,detours:s.detours,minimum:s.minimum,extinct:Number(!s.agents.length)}:{}
    return {...extra,time:s.time,population:s.agents.length,families:new Set(s.agents.map(a=>a.family)).size,
      generation:s.record||0,gifts:s.gifts,cross:s.cross,returns:s.returns,births:s.serial-72,deaths:s.deaths,eaten:s.eaten}
  }
  function encode(pair,rows,cycle){
    return JSON.stringify({format:pair[0].trust?'nova-III-1':'nova-II-1',pair,rows,cycle},(k,v)=>ArrayBuffer.isView(v)?Array.from(v):v)
  }
  function decode(text,trust=false){
    const data=JSON.parse(text)
    function check(ok){if(!ok) throw Error('Archivo incompatible o incompleto')}
    const nat=x=>Number.isSafeInteger(x)&&x>=0
    const list=(a,n)=>Array.isArray(a)&&a.length===n&&a.every(Number.isFinite)
    check(data?.format===(trust?'nova-III-1':'nova-II-1')&&nat(data.cycle)&&data.pair?.length===2)
    const keys=Object.keys(stats(create(2,false,trust)))
    check(Array.isArray(data.rows)&&data.rows.length===1+Math.floor(data.cycle/10))
    for(const row of data.rows) check(Array.isArray(row)&&row.length===2&&row.every(m=>keys.every(k=>nat(m[k]))))
    data.pair.forEach((s,i)=>{
      check(Boolean(s.trust)===trust)
      if(trust){
        check(s.blind===Boolean(i)&&[0,1,3].includes(s.winter)&&s.winter===data.pair[0].winter)
        check([s.choices,s.detours,s.minimum].every(nat))
      }else check(s.winter===undefined)
      check(s.blocked===(!trust&&Boolean(i))&&s.seed===data.pair[0].seed&&s.seed<=4294967295)
      check(['seed','rng','time','serial','deaths','eaten','gifts','cross','returns'].every(k=>nat(s[k])))
      check(nat(s.record??0)&&s.time<=data.cycle&&Array.isArray(s.agents)&&s.agents.length===s.serial-s.deaths)
      check(!s.agents.length||s.time===data.cycle)
      check(list(s.food,N)&&s.food.every(x=>x===0||x===1))
      s.food=Uint8Array.from(s.food)
      for(const field of ['signal','violet']){
        check(list(s[field],N)&&s[field].every(x=>x>=0&&x<1e6))
        s[field]=Float32Array.from(s[field])
      }
      check(Array.isArray(s.events)&&s.events.every(e=>nat(e[0])&&typeof e[1]==='string'))
      check(Array.isArray(s.links)&&s.links.every(e=>list(e,2)))
      for(const a of s.agents){
        if(trust){
          check(Number.isFinite(a.bias)&&Math.abs(a.bias)<=2&&Array.isArray(a.ledger)&&a.ledger.length<=12)
          check(a.ledger.every(r=>nat(r.id)&&nat(r.t)&&r.t<=s.time&&Number.isFinite(r.value)))
        }
        check(list(a.genes,78)&&['id','age','generation','family','giver','received','donated'].every(k=>nat(a[k])))
        check(['x','y','energy','when','memory','association','angle','call','echo'].every(k=>Number.isFinite(a[k])))
        check(a.x>=0&&a.x<W&&a.y>=0&&a.y<H&&a.energy>0&&a.energy<1000)
      }
    })
    return data
  }
  return {W,H,create,step,stats,season,encode,decode,neighbors,share,remember,decide,choose,balance}
})()
if(typeof module!=='undefined') module.exports=World
