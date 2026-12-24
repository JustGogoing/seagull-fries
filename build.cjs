const fs=require('node:fs')
const path=require('node:path')
const esbuild=require('esbuild')
const modules=['art','coast','cast','title','play','summer','route','awards','prizes','ui','ocean','layout']
const code=modules.map(name=>fs.readFileSync('src/'+name+'.js','utf8')).join('\n')
const source=esbuild.buildSync({
 stdin:{contents:code,resolveDir:__dirname},
 write:false,minify:true,bundle:true,format:'iife',target:'es2021',legalComments:'inline',charset:'utf8'
}).outputFiles[0].text
const license=fs.readFileSync(path.resolve(require.resolve('three'),'../../LICENSE'),'utf8')
const compiled=(source+'\n/*'+license+'*/').split('\n').map(line=>line.trimEnd()).join('\n')
const template=fs.readFileSync('src/page.html','utf8')
const html=template.replace('GAME_CODE',()=>compiled)
 .replace('FONT_DATA',()=>fs.readFileSync('src/bold.ttf').toString('base64'))
 .replace('FONT_NOTICE',()=>fs.readFileSync('src/OFL.txt','utf8'))
fs.writeFileSync('index.html',html)
