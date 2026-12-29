'use strict'
const el=id=>document.getElementById(id)
const tank=el('habitat'), graph=el('graph').getContext('2d')
let pair,historyRows,cycle,side=0,picked,playing=!matchMedia('(prefers-reduced-motion: reduce)').matches
function reset(){
  const seed=Number(el('seed').value)
  pair=[World.create(seed),World.create(seed,true)]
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
  if(!pair.some(s=>s.agents.length)) playing=false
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
  el('play').textContent=playing?'Pausar':'Iniciar'
  el('live').setAttribute('aria-pressed',String(side===0))
  el('silent').setAttribute('aria-pressed',String(side===1))
  el('a').textContent='A '+metrics[0].population
  el('b').textContent='B '+metrics[1].population
  el('metrics').innerHTML=Object.entries({families:'Linajes',generation:'Generación máx.',emission:'Emisión media',births:'Nacimientos',deaths:'Muertes',eaten:'Alimento ingerido'}).map(([k,label])=>
    '<tr><td>'+label+'</td>'+metrics.map(m=>'<td>'+(k==='emission'?m[k].toFixed(3):m[k])+'</td>').join('')+'</tr>').join('')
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
  el('info').textContent=a?'#'+a.id+' · Linaje '+a.family+' · Generación '+a.generation+' · Edad '+a.age+' ciclos · Energía '+a.energy.toFixed(1)+' · Emisión '+a.call.toFixed(2):
    !s.agents.length?'Extinción en el ciclo '+s.time+'.': 'Elige un organismo vivo para seguirlo.'
  drawHabitat(tank.getContext('2d'),s,picked[side],el('field').checked)
  plot()
}
el('reset').onsubmit=e=>{e.preventDefault();reset()}
el('live').onclick=()=>{side=0;render()}
el('silent').onclick=()=>{side=1;render()}
el('play').onclick=()=>{playing=!playing;advance(0)}
el('step').onclick=()=>{playing=false;advance(1)}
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
  const lines=['seed,cycle,world,'+Object.keys(rows[0][0]).join(',')]
  rows.forEach((row,i)=>row.forEach((m,k)=>lines.push([pair[0].seed,Math.min(i*10,cycle),'AB'[k],...Object.values(m)].join(','))))
  const link=document.createElement('a')
  link.href=URL.createObjectURL(new Blob([lines.join('\n')],{type:'text/csv'}))
  link.download='nova-'+pair[0].seed+'-'+cycle+'.csv'
  link.click()
  setTimeout(()=>URL.revokeObjectURL(link.href),1000)
}
reset()
setInterval(()=>{if(playing&&!document.hidden) advance(Number(el('speed').value))},50)
