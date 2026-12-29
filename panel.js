'use strict'
const el=id=>document.getElementById(id)
let worlds,index,side=0,running=false,compare=false
const name=i=>['Norte','Este','Sur'][i]
const pct=n=>(100*n).toFixed(1).replace('.',',')+' %'
const row=(label,x,y)=>'<tr><td>'+label+'</td><td>'+x+'</td><td>'+y+'</td></tr>'
function render(){
  const log=worlds[side].log,e=log[index],n=log.length
  const destination=compare?e.baseline:e.destination
  el('play').textContent=running?'Pausar':'Iniciar'
  for(const id of ['play','step','finish']) el(id).disabled=n>=Signals.limit
  el('previous').disabled=index===0
  el('next').disabled=index===n-1
  el('timeline').max=n
  el('timeline').value=index+1
  el('live').setAttribute('aria-pressed',String(side===0))
  el('silent').setAttribute('aria-pressed',String(side===1))
  el('clock').textContent='AB'[side]+' · Ronda '+(index+1)+' de '+n
  el('trust').textContent='Confianza previa · '+pct(e.trust)
  el('message').textContent='#'+(e.sender+1)+(compare?' no emite en esta repetición.':e.signal<0?' guarda silencio.':' señala el refugio '+name(e.signal)+'.')+' #'+(e.receiver+1)+' va a '+name(destination)+'.'
  el('sites').innerHTML=e.food.map((amount,i)=>{
    const marked=!compare&&i===e.signal
    return '<div class="site '+(marked?'marked':'')+'"><b>'+name(i)+'</b><span class="amber">'+(marked?'Aviso':'')+'</span><div class="dots">'+
      '<i></i>'.repeat(amount)+'</div><b>'+amount+' raciones</b><span class="mint">'+(amount===6?'Origen #'+(e.sender+1):'')+'</span><span>'+
      (destination===i?'Destino #'+(e.receiver+1):'')+'</span></div>'
  }).join('')
  el('compare').textContent=compare?'Volver al encuentro':'Ver sin aviso'
  el('compare').setAttribute('aria-pressed',String(compare))
  el('verdict').textContent=compare?'Repetición sin señal':e.exploit?'Desvío con ventaja':e.signal<0?'Silencio':e.falseSignal?'Aviso falso':'Aviso acertado'
  el('explain').textContent='Destino inicial de #'+(e.receiver+1)+' · '+name(e.baseline)+'. '+(compare?'Esta vista no altera el aprendizaje.':e.exploit?
    'Con el aviso, quien emite gana '+(e.afterS-e.beforeS)+' raciones más y quien lo sigue pierde '+(e.beforeR-e.afterR)+'.':
    e.diverted?'Cambió de destino. No se cumplen las tres condiciones del desvío con ventaja.':'Mantuvo el rumbo.')
  el('food').innerHTML=row('Emisor #'+(e.sender+1),e.afterS,e.beforeS)+row('Receptor #'+(e.receiver+1),e.afterR,e.beforeR)
  el('rounds').textContent=n+' rondas por grupo'
  const m=worlds.map(w=>Signals.stats(w.log))
  el('metrics').innerHTML=Object.entries({signals:'Avisos',falseSignals:'Falsos',diversions:'Cambios de ruta',exploits:'Con ventaja',senderFood:'Comida al emitir',receiverFood:'Comida al recibir'}).map(([k,label])=>row(label,m[0][k],m[1][k])).join('')
  el('bars').innerHTML=m.map((v,i)=>'AB'[i]+' · '+pct(v.exploits/n)+'<div><span style="width:'+100*v.exploits/n+'%"></span></div>').join('')
}
function inspect(i){
  running=false
  compare=false
  index=i
  render()
}
function advance(amount){
  while(amount--&&worlds[0].log.length<Signals.limit) worlds.forEach(Signals.step)
  index=worlds[0].log.length-1
  compare=false
  if(index+1===Signals.limit) running=false
  render()
}
function reset(){
  worlds=Signals.pair(Number(el('seed').value),1)
  side=0
  inspect(0)
}
el('reset').onsubmit=e=>{e.preventDefault();reset();el('status').textContent='Nuevo ensayo.'}
el('play').onclick=()=>{running=!running;render()}
el('step').onclick=()=>{running=false;advance(1)}
el('finish').onclick=()=>advance(Signals.limit)
el('timeline').oninput=e=>inspect(Number(e.target.value)-1)
el('previous').onclick=()=>inspect(index-1)
el('next').onclick=()=>inspect(index+1)
el('live').onclick=()=>{side=0;inspect(index)}
el('silent').onclick=()=>{side=1;inspect(index)}
el('compare').onclick=()=>{running=false;compare=!compare;render()}
el('find').onclick=()=>{
  const log=worlds[side].log
  for(let i=1;i<=log.length;i++){
    const j=(index+i)%log.length
    if(log[j].exploit){
      inspect(j)
      el('status').textContent='Encuentro localizado · ronda '+(j+1)+'. Pulsa Ver sin aviso para compararlo.'
      return
    }
  }
  el('status').textContent='Aún no hay desvíos con ventaja en este grupo. Simula más rondas.'
}
function download(text,ext,type){
  const a=document.createElement('a')
  a.download='nova-IV-'+worlds[0].seed+'-'+worlds[0].log.length+'.'+ext
  a.href=URL.createObjectURL(new Blob([text],{type}))
  a.click()
  setTimeout(()=>URL.revokeObjectURL(a.href),10000)
}
el('save').onclick=()=>{
  const lines=['seed,world,round,sender,receiver,north,east,south,baseline,signal,destination,trust,falseSignal,diverted,exploit,beforeS,beforeR,afterS,afterR']
  worlds.forEach((s,i)=>s.log.forEach((e,j)=>lines.push([s.seed,'AB'[i],j+1,e.sender+1,e.receiver+1,...e.food,e.baseline,e.signal,e.destination,e.trust,+e.falseSignal,+e.diverted,+e.exploit,e.beforeS,e.beforeR,e.afterS,e.afterR].join(','))))
  download(lines.join('\n'),'csv','text/csv')
}
el('backup').onclick=()=>{
  running=false
  render()
  download(Signals.save(worlds,index,side),'json','application/json')
}
el('restore').onclick=()=>el('file').click()
el('file').onchange=async e=>{
  const file=e.target.files[0]
  if(!file) return
  e.target.value=''
  try{
    const saved=Signals.load(await file.text())
    worlds=saved.worlds
    side=saved.side
    el('seed').value=worlds[0].seed
    inspect(saved.index)
    el('status').textContent='Ensayo reconstruido en pausa.'
  }catch{el('status').textContent='Copia incompatible. Elige un JSON de la etapa IV.'}
}
reset()
setInterval(()=>{if(running&&!document.hidden) advance(1)},650)
