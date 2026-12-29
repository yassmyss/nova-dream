'use strict'
const H=require('./horizon')
console.log('seed,axis,world,active,size,observations,period,hits,rejections,outcome')
const second=process.argv.includes("--reserva")
for(let seed=second?101:1;seed<=(second?200:100);seed++) for(const axis of [0,1]){
  for(const kind of ['ring','copy','open']) for(const active of [true,false]){
    const {size,frames,final:f}=H.run(seed,kind,axis,active,process.argv.includes("--prudente")?8:1)
    console.log([seed,axis,kind,+active,size,frames.length,f.period,f.hits,f.rejections,f.answer].join(','))
  }
}
