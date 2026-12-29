'use strict'
const World=require('./social')
const seeds=Number(process.argv[2]??10),cycles=Number(process.argv[3]??2400)
if(![seeds,cycles].every(n=>Number.isSafeInteger(n)&&n>0)) throw Error('Usa dos enteros positivos')
console.log('winter,seed,world,'+Object.keys(World.stats(World.create(1,false,true))).join(','))
for(const winter of [3,1,0]){
  for(let seed=1;seed<=seeds;seed++){
    for(const blind of [false,true]){
      const s=World.create(seed,blind,true,winter)
      for(let i=0;i<cycles;i++) if(!World.step(s)) break
      console.log([winter,seed,blind?'B':'A',...Object.values(World.stats(s))].join(','))
    }
  }
}
