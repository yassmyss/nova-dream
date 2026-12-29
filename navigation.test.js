'use strict'
const test=require('node:test')
const assert=require('node:assert/strict')
const fs=require('node:fs')
const path=require('node:path')
const pages={I:'origen.html',II:'otro.html',III:'confianza.html',IV:'mentiras.html',V:'retorno.html',VI:'aprendiz.html',VII:'index.html'}
const read=file=>fs.readFileSync(path.join(__dirname,file),'utf8')
test('cada enlace de retorno conduce a la etapa anunciada',()=>{
  const errors=[]
  for(const file of Object.values(pages)){
    for(const [,target,stage] of read(file).matchAll(/<a href="([^"]+)"[^>]*>Volver a (?:NOVA DREAM )?([IVX]+)<\/a>/g)){
      if(target!==pages[stage]) errors.push({file,target,stage})
    }
  }
  assert.deepEqual(errors,[])
})
test('la portada enlaza las otras seis etapas y todos los recursos se resuelven desde una subcarpeta',()=>{
  const base='https://example.org/nova-dream/'
  for(const file of Object.values(pages)){
    if(file!=='index.html') assert.ok(read('index.html').includes('href="'+file+'"'))
    for(const [,ref] of read(file).matchAll(/(?:src|href)="([^"]+)"/g)){
      const url=new URL(ref,base)
      assert.ok(url.href.startsWith(base),ref)
      assert.ok(read(url.pathname.slice('/nova-dream/'.length)).length>0,ref)
    }
  }
})
