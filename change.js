'use strict'
const el=id=>document.getElementById(id)
const say=v=>v===null?'sin predicción':v?'abierta':'cerrada'
const titles=['A · Conserva','B · Revisa','C · Construye']
let runs,side=0,t=0
function reset(){
  const seed=Number(el('seed').value),kind=el('kind').value
  runs=[false,true].map(a=>Revision.run(seed,kind,a))
  t=0
  side=0
  el('truth').hidden=true
  render()
}
function cost(run){return run.frames.slice(0,t+1).reduce((n,f)=>n+f.readings.length,0)}
function note(f){
  const events=f.models.flatMap((m,i)=>m.event?['ABC'[i]+' · '+m.event]:[])
  if(f.value!==f.reading) events.unshift('Sensor corregido')
  return events.join(' / ')
}
function render(){
  const run=runs[side],f=run.frames[t]
  el('step').disabled=el('end').disabled=el('jump').disabled=t===63
  el('timeline').value=t+1
  el('round').textContent='Observación '+(t+1)+' de 64'
  el('cost').textContent=cost(run)+' lecturas del sensor'
  el('selective').setAttribute('aria-pressed',String(side===0))
  el('all').setAttribute('aria-pressed',String(side===1))
  const q={x:f.x,k:0}
  el('question').textContent=Inquiry.question(q)
  garden(el('garden').getContext('2d'),q,f.value)
  el('reading').textContent='Lecturas · '+f.readings.map(say).join(' → ')+'. Se registra la flor '+say(f.value)+'.'
  el('alert').textContent=note(f)||(f.repeat?'Se confirma la lectura inicial.':'Ninguna estrategia solicita repetir.')
  el('journal').textContent=run.frames.slice(0,t+1).filter(note).reverse().map(v=>v.round+' · '+note(v)).join('\n')||'Aún no se han registrado cambios.'
  el('metrics').innerHTML=f.models.map((m,i)=>'<tr><td>'+'ABC'[i]+'</td><td>'+m.hits+'</td><td>'+(12-m.hits-m.abstain)+'</td><td>'+m.abstain+'</td></tr>').join('')
  el('models').innerHTML=f.models.map((m,i)=>'<section><strong>'+titles[i]+'</strong><p>Predicción previa · '+say(m.prior)+'</p><p>'+
    (m.rule!==null?Revision.label(m.rule):m.count?m.count+' reglas posibles':'Sin explicación compatible')+'</p></section>').join('')
  el('compare').textContent=runs.map((r,i)=>['Si hay dudas','Siempre'][i]+' · '+cost(r)+' lecturas, '+r.frames[t].models[2].hits+' aciertos de C.').join(' ')
  el('truth').textContent='Flor '+say(f.actual)+'. '+(f.actual!==f.value?'Se aceptó un dato falso. ':'El dato aceptado es correcto. ')+
    'Regla vigente · '+(t<12?run.old:run.newRule).label
  el('reveal').textContent=el('truth').hidden?'Mostrar la realidad':'Ocultar la realidad'
}
el('settings').onsubmit=e=>{e.preventDefault();reset()}
el('step').onclick=()=>{t++;render()}
el('end').onclick=()=>{t=63;render()}
el('jump').onclick=()=>{
  const next=runs[side].frames.findIndex((f,i)=>i>t&&note(f))
  t=next===-1?63:next
  render()
}
el('timeline').oninput=e=>{t=Number(e.target.value)-1;render()}
el('selective').onclick=()=>{side=0;render()}
el('all').onclick=()=>{side=1;render()}
el('reveal').onclick=()=>{el('truth').hidden=!el('truth').hidden;render()}
el('demo').onclick=()=>{
  el('seed').value=8
  el('kind').value='novel'
  reset()
  t=16
  el('truth').hidden=false
  render()
}
el('save').onclick=()=>{
  const rows=['seed,case,audit,round,mask,first,repeated,accepted,actual,group,prediction,remaining,rule,hits,abstain']
  for(const r of runs) for(const f of r.frames) f.models.forEach((m,k)=>{
    rows.push([r.seed,r.kind,+r.audit,f.round,f.x,+f.reading,+f.repeat,+f.value,+f.actual,'ABC'[k],m.prior===null?'':+m.prior,m.count,m.rule,m.hits,m.abstain].join(','))
  })
  const a=document.createElement('a')
  a.href=URL.createObjectURL(new Blob([rows.join('\n')],{type:'text/csv'}))
  a.download='nova-VII-'+runs[0].kind+'-'+runs[0].seed+'.csv'
  a.click()
  setTimeout(()=>URL.revokeObjectURL(a.href),10000)
}
reset()
