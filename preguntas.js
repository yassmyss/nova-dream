'use strict'
const I=require('./inquiry')
console.log('seed,method,budget,used,identified,correct,total,brier')
for(let seed=1;seed<=100;seed++) for(const active of [true,false]){
  const {frames}=I.run(seed,active)
  for(const budget of [0,10,20,30]){
    const used=Math.min(budget,frames.length-1)
    const f=frames[used]
    console.log([seed,active?'A':'B',budget,used,f.known.filter(v=>v!==null).length,f.correct,36,f.brier].join(','))
  }
}
