'use strict'
const el=id=>document.getElementById(id)
const kinds=['ring','copy','open']
const labels={return:'Retorno probable',copy:'Paisaje repetido',unknown:'Sin conclusión',ambiguous:'Origen incierto'}
const names=['Círculo','Triángulo','Cuadrado','Rombo','Cruz']
const glyphs=['●','▲','■','◆','✚']
const colors=['#88edce','#efae7b','#94c7ff','#d7a4ff','#f4e697']
let runs,passive,config,side=0,t=0,playing=false,show=false
function reset(){
  config=[Number(el('seed').value),Number(el('axis').value),Number(el('minimum').value)]
  const [seed,axis,min]=config
  const trials=active=>kinds.map(k=>Horizon.run(seed,k,axis,active,min))
  runs=trials(true)
  passive=trials(false)
  t=0
  playing=false
  show=false
  render()
}
function draw(frames){
  const c=el('path').getContext('2d')
  const sky=c.createLinearGradient(0,0,0,370)
  sky.addColorStop(0,'#080e23')
  sky.addColorStop(.64,'#29405a')
  sky.addColorStop(1,'#060d18')
  c.fillStyle=sky
  c.fillRect(0,0,1080,370)
  for(let i=1;i<=280;i++){
    c.fillStyle='rgba(200,232,255,'+(.2+i%8/12)+')'
    c.fillRect(i*773%1080,i*i*97%214,1+i%2,1+i%2)
  }
  for(let j=0;j<3;j++){
    c.fillStyle=['#24354c','#17273b','#091320'][j]
    c.beginPath()
    c.moveTo(0,370)
    for(let x=0;x<=1080;x+=5){
      const u=x/120+3*j
      c.lineTo(x,165+52*j+25*Math.sin(u)+17*Math.cos(3*u)+5*Math.sin(13*u))
    }
    c.lineTo(1080,370)
    c.fill()
  }
  c.textAlign='center'
  frames.slice(-11).reverse().forEach((f,i)=>{
    const x=975-90*i
    c.fillStyle=i?'#122036':'#223d51'
    c.fillRect(x-36,213,72,80)
    c.strokeStyle=i?'#53657b':'#eaffff'
    c.strokeRect(x-36,213,72,80)
    c.font='40px sans-serif'
    c.fillStyle=colors[f.symbol]
    c.fillText(glyphs[f.symbol],x,266)
    c.font='22px monospace'
    c.fillStyle='#bad0db'
    c.fillText(String(f.at+1),x,330)
    if(f.mark||f.write){
      c.fillStyle='#ffcf70'
      c.fillText('◆',x,201)
    }
  })
  const g=c.createRadialGradient(975,122,3,975,122,74)
  g.addColorStop(0,'#fff')
  g.addColorStop(.17,'#adfff2')
  g.addColorStop(.3,'#77f1e98f')
  g.addColorStop(1,'#44e9fe00')
  c.fillStyle=g
  c.fillRect(900,47,150,150)
}
function render(){
  const run=runs[side],frames=run.frames.slice(0,t+1),f=frames.at(-1)
  if(f.answer) playing=false
  el('clock').textContent='Lectura '+(f.at+1)+' · '+names[f.symbol]
  el('time').max=run.frames.length;el('time').value=f.at+1
  el('play').textContent=playing?'Pausar':'Iniciar'
  el('play').disabled=el('step').disabled=!!f.answer
  el('finish').disabled=el('event').disabled=!!f.answer
  kinds.forEach((k,i)=>{
    const b=el(k),frame=runs[i].frames[Math.min(t,runs[i].frames.length-1)]
    b.setAttribute('aria-pressed',String(i===side))
    b.textContent='ABC'[i]+' · '+(labels[frame.answer]||'Explorando')
  })
  el('current').textContent='Camino '+'ABC'[side]+' · '+(f.at+1)+' lecturas'
  el('summary').textContent=labels[f.answer]||f.reason||'Buscando una regularidad.'
  const stats={'Período propuesto':f.period??'—','Aciertos seguidos':f.hits,'Hipótesis descartadas':f.rejections,'Próxima predicción':names[f.next]??'—','Marca al llegar':f.mark?'Sí':'No'}
  el('metrics').innerHTML=Object.entries(stats).map(([k,v])=>'<dt>'+k+'</dt><dd>'+v+'</dd>').join('')
  el('passive').textContent=labels[passive[side].frames[Math.min(t,passive[side].frames.length-1)].answer]||'Observando los mismos símbolos.'
  el('notes').textContent=frames.filter(x=>x.reason&&x.reason!=='Predicción acertada.').reverse().map(x=>(x.at+1)+' · '+x.reason.trim()).join('\n')||'Todavía no hay hipótesis.'
  el('truth').hidden=!show
  el('truth').textContent=['Anillo de '+run.size+' celdas. La marca permanece en la celda original.','Camino de celdas distintas. El paisaje se repite cada '+run.size+' pasos.','Camino aleatorio sin repetición programada.'][side]
  el('reveal').textContent=show?'Ocultar la estructura':'Mostrar la estructura'
  draw(frames)
}
function jump(n){playing=false;t=Math.min(n,255);render()}
el('settings').onsubmit=e=>{e.preventDefault();reset()}
el('play').onclick=()=>{playing=!playing;render()}
el('step').onclick=()=>jump(t+1)
el('finish').onclick=()=>jump(runs[side].frames.length-1)
el('event').onclick=()=>{
  const next=runs[side].frames.find(x=>x.at>t&&x.reason&&x.reason!=='Predicción acertada.')
  if(next) jump(next.at)
}
el('time').oninput=e=>jump(Number(e.target.value)-1)
el('reveal').onclick=()=>{show=!show;render()}
kinds.forEach((k,i)=>el(k).onclick=()=>{side=i;show=false;render()})
el('save').onclick=()=>{
  const lines=['seed,route,minimum,world,active,reading,symbol,mark,write,predicted,period,hits,rejections,answer']
  for(const group of [runs,passive]) group.forEach((r,i)=>{
    for(const f of r.frames) lines.push([config[0],config[1]+1,config[2],kinds[i],Number(group===runs),f.at+1,f.symbol,+f.mark,+f.write,f.predicted,f.period,f.hits,f.rejections,f.answer].join(','))
  })
  const a=document.createElement('a')
  a.href=URL.createObjectURL(new Blob([lines.join('\n')],{type:'text/csv'}))
  a.download='nova-V-'+config.join('-')+'.csv'
  a.click()
  setTimeout(()=>URL.revokeObjectURL(a.href),10000)
}
reset()
setInterval(()=>{if(playing&&!document.hidden){t++;if(t>=runs[side].frames.length-1) playing=false;render()}},220)
