'use strict'
const Horizon=(()=>{
  // El entorno conserva las posiciones y las marcas. El explorador solo recibe dos lecturas.
  function terrain(seed,kind,axis){
    let state=(seed+Math.imul(axis+1,2654435761))>>>0
    function roll(n){
      state=(Math.imul(state,1664525)+1013904223)>>>0
      return Math.floor(state*n/4294967296)
    }
    for(let i=0;i<5;i++) roll(1)
    const size=9+roll(24)
    const tiles=Array.from({length:257},()=>roll(5))
    const marks=new Set()
    let x=0
    function location(){return kind==='ring'?x%size:x}
    return {
      read(){return {symbol:tiles[kind==='open'?x:x%size],mark:marks.has(location())}},
      move(write){if(write) marks.add(location()); x++},
      size:kind==='open'?null:size
    }
  }

  // Sin semilla, índice de celda, longitud real ni tipo de mundo.
  function explorer(active=true,minimum=1){
    const memory=[]
    let proposal=null,answer=null,rejections=0
    function observe({symbol,mark}){
      if(answer) throw Error('Ensayo terminado')
      const at=memory.length
      const predicted=proposal?memory[at-proposal.period]:null
      memory.push(symbol)
      let write=false,reason=''
      if(proposal){
        if(predicted!==symbol){
          reason='La predicción falló. Descarto el patrón.'
          proposal=null
          rejections++
        }else{
          proposal.hits++
          if(proposal.hits>=minimum&&proposal.hits%proposal.period===0){
            answer=active?(mark?'return':'copy'):'ambiguous'
            reason=!active?'La secuencia se repite. Falta una prueba física.':
              mark?'La marca sigue aquí. Hay evidencia de retorno.':'Falta la marca. Se repite el paisaje.'
          }else reason='Predicción acertada.'
        }
      }
      if(!proposal&&!answer){
        // Candidato mínimo compatible con todo el recorrido y dos vueltas completas.
        for(let p=1;p*2<=memory.length;p++){
          let ok=true
          for(let i=p;i<memory.length;i++) if(memory[i]!==memory[i-p]){ok=false;break}
          if(!ok) continue
          proposal={period:p,hits:0,start:at}
          write=active
          reason+=' Patrón de '+p+' pasos. '+(write?'Dejo una marca.':'Sigo observando.')
          break
        }
      }
      if(!answer&&memory.length>=256){
        answer='unknown'
        reason='Límite de observación. Sin conclusión.'
      }
      return {at,symbol,mark,predicted,write,reason,answer,rejections,
        period:proposal?.period??null,hits:proposal?.hits??0,start:proposal?.start??null,
        next:proposal&&!answer?memory[memory.length-proposal.period]:null}
    }
    return {observe}
  }
  function run(seed,kind,axis=0,active=true,minimum=1){
    if(!Number.isInteger(seed)||seed<0||seed>4294967295||!['ring','copy','open'].includes(kind)||![0,1].includes(axis))
      throw Error('Configuración inválida')
    const world=terrain(seed,kind,axis),agent=explorer(active,minimum),frames=[]
    while(true){
      const f=agent.observe(world.read())
      frames.push(f)
      if(f.answer) return {frames,size:world.size,final:f}
      world.move(f.write)
    }
  }
  return {run,explorer,terrain}
})()
if(typeof module!=='undefined') module.exports=Horizon
