'use strict'
const S=require('./signals')
console.log('seed,world,start,end,'+Object.keys(S.stats([])).join(','))
for(let seed=1;seed<=30;seed++){
  S.pair(seed,S.limit,process.argv.includes("--fija")).forEach(({log},i)=>{
    for(let start=0;start<S.limit;start+=3000){
      const m=S.stats(log.slice(start,start+3000))
      console.log([seed,'AB'[i],start+1,start+3000,...Object.values(m)].join(','))
    }
  })
}
