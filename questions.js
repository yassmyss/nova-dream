'use strict'
const el=id=>document.getElementById(id)
const titles=['Flor','Laguna','Luciérnagas']
let runs,side=0,t=0,revealed=false
function reset(){
  const seed=Number(el('seed').value)
  runs=[Inquiry.run(seed),Inquiry.run(seed,false)]
  el('truth').hidden=true
  side=0
  go(0)
}
function go(n){
  t=n
  revealed=false
  render()
}
function render(){
  const run=runs[side],frames=run.frames
  const metrics=runs.map(r=>r.frames[Math.min(t,r.frames.length-1)])
  const current=metrics[side]
  const last=revealed&&t>0&&t<frames.length
  const q=frames[last?t:t+1]?.q
  const observed=last?q.result:null
  el('active').setAttribute('aria-pressed',String(side===0))
  el('random').setAttribute('aria-pressed',String(side===1))
  el('timeline').value=t
  el('clock').textContent='Paso de comparación · '+t+' de 30'
  el('back').disabled=t===0
  el('step').disabled=!q
  el('step').textContent=last?'Siguiente pregunta':'Hacer la prueba'
  el('number').textContent=q?'PRUEBA '+(last?t:t+1)+' · '+titles[q.k]:'Ensayo terminado'
  el('gain').textContent=q?'Información esperada · '+q.gain.toFixed(3)+' bits':''
  el('question').textContent=q?Inquiry.question(q):current.counts.every(n=>n===1)?'Las tres reglas han quedado identificadas.':'Quedan varias explicaciones compatibles.'
  garden(el('garden').getContext('2d'),q,observed)
  el('reading').textContent=!q?'Consulta el cuaderno y compara los dos grupos.':last?
    'Respuesta · '+(q.result?'Sí':'No')+'. Se descartan '+(q.total-current.counts[q.k])+' reglas.':
    (side?'Prueba elegida al azar.':'Prueba que más reduce la incertidumbre esperada.')+' Antes de observar, las reglas se reparten así.'
  for(const id of ['split','positive','negative','examples']) el(id).hidden=!q
  if(q){
    el('yes').style.width=100*q.yes/q.total+'%'
    el('positive').textContent='Sí · '+q.yes
    el('negative').textContent='No · '+(q.total-q.yes)
    el('examples').textContent=[['Sí',q.forYes],['No',q.forNo]].map(([label,id])=>label+' · '+(id===undefined?'Ninguna regla':Inquiry.rules[id].label)).join('\n')
  }
  metrics.forEach((f,i)=>el('ab'[i]).textContent='AB'[i]+' '+(f.correct/36*100).toFixed(1)+' %')
  el('metrics').innerHTML=titles.map((title,i)=>'<tr><td>'+title+'</td><td>'+metrics[0].counts[i]+'</td><td>'+metrics[1].counts[i]+'</td></tr>').join('')
  el('focus').textContent='Grupo '+'AB'[side]+' · '+Math.min(t,frames.length-1)+' pruebas'
  const describe=ids=>ids.map((id,i)=>'<p>'+titles[i]+' · '+(id===null?'En estudio':Inquiry.rules[id].label)+'</p>').join('')
  el('learned').innerHTML=describe(current.known)
  el('truth').innerHTML=describe(run.ids)
  el('reveal').textContent=el('truth').hidden?'Mostrar reglas reales':'Ocultar reglas reales'
  el('journal').textContent=frames.slice(1,t+1).map(({q},i)=>(i+1)+' · '+Inquiry.question(q)+' '+(q.result?'Sí':'No')+'.').reverse().join('\n')||'Aún no se ha hecho ninguna prueba.'
}
el('step').onclick=()=>{
  if(!revealed) t++
  revealed=!revealed
  render()
}
el('finish').onclick=()=>go(30)
el('timeline').oninput=e=>go(Number(e.target.value))
el('back').onclick=()=>go(t-1)
el('settings').onsubmit=e=>{e.preventDefault();reset()}
el('active').onclick=()=>{side=0;go(t)}
el('random').onclick=()=>{side=1;go(t)}
el('reveal').onclick=()=>{el('truth').hidden=!el('truth').hidden;render()}
el('save').onclick=()=>{
  const lines=['seed,method,trial,phenomenon,mask,yes,no,expectedBits,result,flower,lake,fireflies,correct,total,brier']
  runs.forEach((run,i)=>run.frames.slice(1).forEach(({q,counts,correct,brier},j)=>{
    lines.push([run.seed,'AB'[i],j+1,titles[q.k],q.x,q.yes,q.total-q.yes,q.gain,+q.result,...counts,correct,36,brier].join(','))
  }))
  const a=document.createElement('a')
  a.href=URL.createObjectURL(new Blob([lines.join('\n')],{type:'text/csv;charset=utf-8'}))
  a.download='nova-VI-'+runs[0].seed+'.csv'
  a.click()
  setTimeout(()=>URL.revokeObjectURL(a.href),10000)
}
reset()
