'use strict'
const el=id=>document.getElementById(id)
const trust=Boolean(el('winter'))
const tank=el('habitat'), graph=el('graph').getContext('2d')
let pair,historyRows,cycle,side=0,picked,playing=!matchMedia('(prefers-reduced-motion: reduce)').matches
let fast=false
function reset(){
  fast=false
  const seed=Number(el('seed').value)
  const winter=trust?Number(el('winter').value):3
  pair=[World.create(seed,false,trust,winter),World.create(seed,true,trust,winter)]
  cycle=0
  picked=[1,1]
  historyRows=[snapshot()]
  render()
}
function snapshot(){return pair.map(World.stats)}
function advance(n){
  while(n-- && pair.some(s=>s.agents.length)){
    pair.forEach(World.step)
    cycle++
    if(cycle%10===0) historyRows.push(snapshot())
  }
  if(!pair.some(s=>s.agents.length)||(fast&&cycle>=2400)){
    fast=false
    playing=false
  }
  render()
}
function plot(){
  const rows=historyRows.slice(-240)
  const peak=Math.max(1,...rows.flat().map(m=>m.population))
  graph.clearRect(0,0,540,180)
  for(const y of [10,90,170]){
    graph.fillStyle='#283944'
    graph.fillRect(0,y,540,2)
  }
  ;['#8cf2d3','#ffb385'].forEach((color,k)=>{
    graph.beginPath()
    graph.strokeStyle=color
    graph.lineWidth=3
    rows.forEach((row,i)=>graph.lineTo(i*540/Math.max(1,rows.length-1),170-row[k].population*160/peak))
    graph.stroke()
  })
  el('range').textContent='Ciclos '+(historyRows.length-rows.length)*10+' – '+(historyRows.length-1)*10+' · máx. '+peak
}
function render(){
  const s=pair[side], metrics=snapshot()
  el('clock').textContent='CICLO '+cycle.toLocaleString('es-ES')
  if(trust) el('finish').disabled=fast||cycle>=2400||!pair.some(s=>s.agents.length)
  el('play').textContent=playing?'Pausar':'Iniciar'
  el('live').setAttribute('aria-pressed',String(side===0))
  el('silent').setAttribute('aria-pressed',String(side===1))
  el('a').textContent='A '+metrics[0].population
  el('b').textContent='B '+metrics[1].population
  const extra=trust?{choices:'Con alternativas',detours:'Más lejos',minimum:'Mínimo de población'}:{}
  el('metrics').innerHTML=Object.entries({...extra,families:'Linajes',generation:'Generación máx.',gifts:'Cesiones',cross:'Entre linajes',returns:'Devoluciones',births:'Nacimientos',deaths:'Muertes',eaten:'Alimento ingerido'}).map(([k,label])=>
    '<tr><td>'+label+'</td>'+metrics.map(m=>'<td>'+m[k]+'</td>').join('')+'</tr>').join('')
  const target=el('target')
  if(document.activeElement!==target){
    const ids=s.agents.map(a=>a.id).sort((a,b)=>a-b)
    const key=ids.join(',')
    if(target.dataset.ids!==key){
      target.dataset.ids=key
      target.innerHTML='<option value="">Elegir</option>'+ids.map(id=>'<option value="'+id+'">#'+id+'</option>').join('')
    }
    target.value=ids.includes(picked[side])?String(picked[side]):''
  }
  const a=s.agents.find(a=>a.id===picked[side])
  el('info').textContent=a?'#'+a.id+' · Linaje '+a.family+' · Generación '+a.generation+' · Edad '+a.age+' ciclos · Energía '+a.energy.toFixed(1)+' · Dio '+a.donated+' · Recibió '+a.received+' · Último donante '+(a.giver && s.time-a.when<=80?'#'+a.giver:'—')+' · Asociación '+a.association.toFixed(2):
    !s.agents.length?'Extinción en el ciclo '+s.time+'.': 'Elige un organismo vivo para seguirlo.'
  if(trust){
    el('survival').textContent=pair.map((state,i)=>'AB'[i]+' · '+(state.agents.length?'En pie':'Extinción en '+state.time)).join('     /     ')
    const entries=a?.ledger.filter(r=>s.time-r.t<=160).reverse().slice(0,4)??[]
    el('ledger').textContent=a?'Peso heredado '+a.bias.toFixed(2)+(s.blind?' (inactivo)':'')+' · '+(entries.map(r=>'#'+r.id+' saldo '+World.balance(a,r.id,s.time).toFixed(2)).join(' · ')||'Sin intercambios recientes.'):'Selecciona una criatura.'
  }
  const phase=World.season(s.time)
  el('season').textContent=['Brote','Abundancia','Declive','Escasez'][phase]
  el('rain').textContent=[10,16,8,s.winter??3][phase]+' depósitos/ciclo · Año '+(1+Math.floor(Math.max(0,s.time-1)/800))
  el('which').textContent='· Mundo '+'AB'[side]
  el('events').textContent=s.events.slice(-6).reverse().map(e=>e.join('   ')).join('\n')||'Aún no hay acontecimientos.'
  drawHabitat(tank.getContext('2d'),s,picked[side],el('field').checked)
  plot()
}
el('reset').onsubmit=e=>{e.preventDefault();el('status').textContent='Nueva simulación.';reset()}
el('live').onclick=()=>{side=0;render()}
el('silent').onclick=()=>{side=1;render()}
if(trust) el('finish').onclick=()=>{fast=true;playing=true;render()}
el('play').onclick=()=>{fast=false;playing=!playing;advance(0)}
el('step').onclick=()=>{fast=false;playing=false;advance(1)}
el('field').onchange=render
el('target').onchange=e=>{picked[side]=Number(e.target.value);e.target.blur();render()}
el('track').onclick=()=>{
  const ids=pair[side].agents.map(a=>a.id).sort((a,b)=>a-b)
  picked[side]=ids.find(id=>id>picked[side])??ids[0]
  render()
}
tank.onclick=e=>{
  const box=tank.getBoundingClientRect()
  const x=(e.clientX-box.left)*World.W/box.width,y=(e.clientY-box.top)*World.H/box.height
  const d=a=>Math.hypot(x-a.x,y-a.y)
  const near=pair[side].agents.slice().sort((a,b)=>d(a)-d(b))[0]
  if(near){picked[side]=near.id;render()}
}
el('save').onclick=()=>{
  const rows=historyRows.slice()
  if(cycle%10) rows.push(snapshot())
  const lines=[(trust?'winter,':'')+'seed,cycle,world,'+Object.keys(World.stats(pair[0])).join(',')]
  rows.forEach((row,i)=>row.forEach((m,k)=>lines.push([...(trust?[pair[0].winter]:[]),pair[0].seed,Math.min(i*10,cycle),'AB'[k],...Object.keys(World.stats(pair[0])).map(k=>m[k])].join(','))))
  download(lines.join('\n'),'csv','text/csv')
}
function download(text,ext,type){
  const link=document.createElement('a')
  link.href=URL.createObjectURL(new Blob([text],{type}))
  link.download=(trust?'nova-III-'+pair[0].winter+'-':'nova-II-')+pair[0].seed+'-'+cycle+'.'+ext
  link.click()
  setTimeout(()=>URL.revokeObjectURL(link.href),10000)
}
el('log').onclick=()=>download(pair.map((s,i)=>'Mundo '+'AB'[i]+'\n'+s.events.map(e=>e.join(' · ')).join('\n')).join('\n\n'),'txt','text/plain')
el('backup').onclick=()=>{
  fast=false
  playing=false
  render()
  download(World.encode(pair,historyRows,cycle),'json','application/json')
  el('status').textContent='Copia solicitada · ciclo '+cycle+'. Pulsa Iniciar para continuar.'
}
el('restore').onclick=()=>el('file').click()
el('file').onchange=async e=>{
  const file=e.target.files[0]
  if(!file) return
  e.target.value=''
  try{
    const data=World.decode(await file.text(),trust)
    fast=false
    pair=data.pair
    historyRows=data.rows
    cycle=data.cycle
    playing=false
    picked=pair.map(s=>s.agents[0]?.id)
    el('seed').value=pair[0].seed
    if(trust) el('winter').value=pair[0].winter
    el('status').textContent='Mundos restaurados · ciclo '+cycle+'. Pulsa Iniciar para continuar.'
    render()
  }catch{
    el('status').textContent='No se pudo abrir la copia. Selecciona un JSON válido de NOVA DREAM '+(trust?'III.':'II.')
  }
}
reset()
setInterval(()=>{if(playing&&!document.hidden) advance(fast?Math.min(60,2400-cycle):Number(el('speed').value))},50)
