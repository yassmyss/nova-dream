'use strict'
function drawHabitat(c,s,selected,visible){
  const w=c.canvas.width,h=c.canvas.height,u=w/World.W
  const g=c.createRadialGradient(w*.5,h*.45,0,w*.5,h*.45,w*.6)
  g.addColorStop(0,'#10323b')
  g.addColorStop(1,'#030916')
  c.fillStyle=g
  c.fillRect(0,0,w,h)
  c.save()
  c.globalCompositeOperation='lighter'
  for(let i=0;i<s.food.length;i++){
    const x=(i%World.W+.5)*u,y=(Math.floor(i/World.W)+.5)*u
    if(visible && s.signal[i]>.018){
      c.fillStyle='rgba(23,151,235,'+Math.min(.6,s.signal[i]*.32)+')'
      c.beginPath()
      c.arc(x,y,u*1.35,0,Math.PI*2)
      c.fill()
    }
    if(s.food[i]){
      c.fillStyle='#ffae3720'
      c.fillRect(x-3,y-3,6,6)
      c.fillStyle='#ffcd75'
      c.fillRect(x-1,y-1,2.4,2.4)
    }
  }
  for(const a of s.agents){
    c.save()
    c.translate(a.x*u,a.y*u)
    c.rotate(a.angle)
    const hue=a.family*137.508%360
    const radius=4+a.energy/23
    c.strokeStyle='hsl('+hue+',75%,65%)'
    c.lineWidth=1.6
    c.beginPath()
    c.moveTo(-radius,0)
    const wiggle=Math.sin(a.age*.4)*8
    c.bezierCurveTo(-13,wiggle,-16,-wiggle,-24,wiggle*.55)
    c.stroke()
    c.beginPath()
    c.ellipse(0,0,radius*1.5,radius,0,0,Math.PI*2)
    c.fillStyle='hsla('+hue+',90%,65%,.38)'
    c.fill()
    c.stroke()
    c.fillStyle='#d8fff1'
    c.beginPath()
    c.arc(3,0,2,0,Math.PI*2)
    c.fill()
    if(a.id===selected){
      c.strokeStyle='white'
      c.beginPath()
      c.arc(0,0,19,0,Math.PI*2)
      c.stroke()
    }
    c.restore()
  }
  c.restore()
}
