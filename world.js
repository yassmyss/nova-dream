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
  function organism(s,parent){
    const r=()=>random(s)
    const genes=parent ? parent.genes.map(g=>r()<.08?Math.max(-4,Math.min(4,g+r()-.5)):g)
      :Array.from({length:28},()=>2*r()-1)
    const id=++s.serial
    return {id, family:parent?.family??id, generation:parent?parent.generation+1:0,
      x:parent?.x??r()*W,y:parent?.y??r()*H,angle:r()*TAU,
      energy:parent?.energy??42,age:0,memory:0,call:0,genes}
  }
  function create(seed=1,deaf=false){
    const s={seed,rng:seed>>>0,deaf,time:0,serial:0,deaths:0,eaten:0,
      food:new Uint8Array(N),signal:new Float32Array(N),next:new Float32Array(N),agents:[]}
    for(let i=0;i<960;i++) s.food[Math.floor(random(s)*N)]=1
    for(let i=0;i<72;i++) s.agents.push(organism(s))
    return s
  }
  // Cuatro neuronas leen los mismos siete estímulos. La última guarda memoria.
  function act(s,a){
    const sample=offset=>{
      const dir=a.angle+offset
      return cell(a.x+1.55*Math.cos(dir),a.y+1.55*Math.sin(dir))
    }
    const l=sample(-.78), f=sample(0), r=sample(.78)
    const sound=i=>s.deaf?0:Math.tanh(s.signal[i])
    const inputs=[1,a.energy/45-1,s.food[f],s.food[r]-s.food[l],
      sound(f),sound(r)-sound(l),a.memory]
    const output=k=>{
      let sum=0
      for(let j=0;j<7;j++) sum+=inputs[j]*a.genes[k*7+j]
      return Math.tanh(sum)
    }
    const speed=.45+.35*output(0)
    a.angle=(a.angle+.96*output(1))%TAU
    a.call=Math.max(0,output(2))
    a.memory=output(3)
    a.x=wrap(a.x+speed*Math.cos(a.angle),W)
    a.y=wrap(a.y+speed*Math.sin(a.angle),H)
    const pos=cell(a.x,a.y)
    a.energy-=.19+.23*speed+.16*a.call
    a.age++
    s.next[pos]+=a.call
    if(s.food[pos]){
      s.food[pos]=0
      s.eaten++
      a.energy+=6
    }
  }
  function step(s){
    if(!s.agents.length) return false
    s.time++
    // La lluvia usa un flujo independiente de la demografía.
    let rain=(s.seed+Math.imul(s.time,2654435761))>>>0
    for(let i=0;i<9;i++){
      rain=(Math.imul(rain,1664525)+1013904223)>>>0
      s.food[Math.floor(rain*N/4294967296)]=1
    }
    const field=s.signal
    for(let i=0;i<N;i++){
      const left=i%W===0?i+W-1:i-1, right=i%W===W-1?i-W+1:i+1
      s.next[i]=.42*field[i]+.11*(field[left]+field[right]+field[(i+W)%N]+field[(i+N-W)%N])
    }
    const living=[]
    // Sorteo del orden de acceso al alimento.
    for(let i=s.agents.length-1;i>=0;i--){
      const j=Math.floor(random(s)*(i+1))
      const a=s.agents[j]
      s.agents[j]=s.agents[i]
      s.agents[i]=a
      act(s,a)
      if(a.energy<=0 || a.age>=650){s.deaths++;continue}
      living.push(a)
      if(a.energy>=84){
        a.energy/=2
        living.push(organism(s,a))
      }
    }
    s.agents=living
    s.signal=s.next
    s.next=field
    return true
  }
  function stats(s){
    const n=s.agents.length
    return {time:s.time,population:n,families:new Set(s.agents.map(a=>a.family)).size,
      generation:s.agents.reduce((v,a)=>Math.max(v,a.generation),0),
      emission:s.agents.reduce((v,a)=>v+a.call,0)/(n||1), births:s.serial-72,deaths:s.deaths,eaten:s.eaten}
  }
  return {W,H,create,step,stats,cell}
})()
if(typeof module!=='undefined') module.exports=World
