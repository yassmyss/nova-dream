'use strict'
const World=require('./social')
const seeds=Number(process.argv[2]??10),cycles=Number(process.argv[3]??3000)
if(![seeds,cycles].every(n=>Number.isSafeInteger(n)&&n>0)) throw Error('Usa dos enteros positivos')
console.log('seed,world,'+Object.keys(World.stats(World.create())).join(','))
for(let seed=1;seed<=seeds;seed++){
  for(const blocked of [false,true]){
    const s=World.create(seed,blocked)
    for(let i=0;i<cycles;i++) if(!World.step(s)) break
    console.log([seed,blocked?'B':'A',...Object.values(World.stats(s))].join(','))
  }
}
