'use strict'
const R=require('./revision')
console.log('seed,case,method,readings,reopened,expanded,remaining,identified,correct,abstain,wrong')
for(const kind of R.cases) for(let seed=1;seed<=100;seed++){
  const run=R.run(seed,kind,process.argv.includes('--todo'))
  run.frames.at(-1).models.forEach((m,k)=>{
    const exact=m.rule!==null&&R.expanded()[m.rule].values.every((v,x)=>v===run.newRule.values[x])
    console.log([seed,kind,'ABC'[k],64+2*run.frames.filter(f=>f.repeat).length,+m.revised,+m.extended,m.count,+exact,m.hits,m.abstain,12-m.hits-m.abstain].join(','))
  })
}
