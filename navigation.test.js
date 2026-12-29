'use strict'
const test=require('node:test')
const assert=require('node:assert/strict')
const fs=require('node:fs')
const path=require('node:path')
const pages={I:'origen.html',II:'otro.html',III:'confianza.html',IV:'mentiras.html',V:'retorno.html',VI:'aprendiz.html',VII:'index.html'}
const read=file=>fs.readFileSync(path.join(__dirname,file),'utf8')
test('todas las etapas ofrecen Inicio directo y el mismo menú',()=>{
  for(const [stage,file] of Object.entries(pages)){
    const header=read(file).match(/<header>([\s\S]*?)<\/header>/)[1]
    assert.match(header,/<a href="index.html" class="home"[^>]*>Inicio<\/a>/,file)
    const links=[...header.matchAll(/<a href="([^"]+)"([^>]*)>/g)]
    assert.deepEqual(links.map(m=>m[1]),['index.html',...Object.values(pages).slice(0,6)],stage)
    assert.deepEqual(links.filter(m=>m[2].includes('aria-current="page"')).map(m=>m[1]),[file])
  }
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
