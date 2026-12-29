'use strict'
function garden(c,q,observed){
  const light=q&&Inquiry.on(q.x,0)
  const sky=c.createLinearGradient(0,0,0,340)
  sky.addColorStop(0,light?'#44658d':'#090f28')
  sky.addColorStop(.63,light?'#f8bc99':'#21425c')
  sky.addColorStop(1,'#051827')
  c.fillStyle=sky
  c.fillRect(0,0,1000,340)
  function oval(x,y,w,h,angle,color){
    c.fillStyle=color
    c.beginPath()
    c.ellipse(x,y,w,h,angle,0,Math.PI*2)
    c.fill()
  }
  for(let i=0;i<180;i++) oval(i*719%1000,i*i*43%165,1,1,0,'#ffffff8a')
  oval(790,70,34,34,0,light?'#fff5ce':'#b0def0')
  for(let j=0;j<3;j++){
    c.fillStyle=['#294464','#183448','#0d2632'][j]
    c.beginPath()
    c.moveTo(0,340)
    for(let x=0;x<=1000;x+=3) c.lineTo(x,149+30*j+26*Math.sin(x/90+j*2)+11*Math.cos(x/37+j))
    c.lineTo(1000,340)
    c.fill()
  }
  const lake=q?.k===1&&observed
  oval(525,260,307,54,0,lake?'#32dfcb':'#1f5369')
  for(let i=0;i<120;i++) oval(525+Math.cos(i*25)*(i%29)*9,260+Math.sin(i*25)*39,3+i%15,1,0,'#acffff88')
  for(let i=0;i<140;i++) oval(i*173%1000,340,6,9+i%34,Math.sin(i),i%2?'#123f40':'#0a242d')
  c.fillStyle='#78c497'
  c.fillRect(177,152,6,154)
  oval(155,246,36,13,.52,'#409775')
  oval(208,212,37,14,-.6,'#6abf90')
  const bloom=q?.k===0&&observed
  if(bloom){
    for(let i=0;i<10;i++){
      const a=i*Math.PI/5
      oval(180+33*Math.cos(a),154+33*Math.sin(a),40,15,a,i%2?'#ff8b89':'#ffc5ae')
    }
    oval(180,154,21,21,0,'#ffdc84')
  }else oval(180,146,17,32,-.15,'#ed968c')
  if(q?.k===2&&observed) for(let i=1;i<=38;i++){
    const x=735+i*113%231,y=105+i*i*31%152
    oval(x,y,11,11,0,'#f9ed7829')
    oval(x,y,3,3,0,'#ffe79d')
  }
  if(q&&Inquiry.on(q.x,1)) for(let i=1;i<=170;i++) oval(i*733%1000,i*127%340,1,8,.28,'#b7d4ff70')
  if(q&&Inquiry.on(q.x,4)){
    c.fillStyle='#d5efff24'
    c.fillRect(0,0,1000,340)
  }
  if(q){
    const x=[180,517,855][q.k]
    oval(x,42,23,23,0,'#071c29')
    c.fillStyle='#a6f8db'
    c.textAlign='center'
    c.font='bold 30px sans-serif'
    c.fillText(observed===null?'?':observed?'✓':'×',x,52)
  }
}
