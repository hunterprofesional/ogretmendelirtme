import {build} from 'esbuild'
import {existsSync,readFileSync,writeFileSync,readdirSync,mkdirSync} from 'node:fs'
import {extname} from 'node:path'
const js=(await build({entryPoints:['src/app.js'],bundle:true,format:'iife',target:'es2020',write:false,minify:true,legalComments:'inline'})).outputFiles[0].text
const data=f=>{
 const type={'.jpg':'image/jpeg','.webp':'image/webp','.woff2':'font/woff2','.ttf':'font/ttf','.mp3':'audio/mpeg'}[extname(f)]
 return 'data:'+type+';base64,'+readFileSync('assets/'+f).toString('base64')
}
const voices={}
for(let i=0;i<18;i++){
 const file='ses/'+String(i+1).padStart(2,'0')+'.mp3'
 if(existsSync('assets/'+file))voices[i]=data(file)
}
const credits=readdirSync('licenses').sort().map(f=>f+'\n'+readFileSync('licenses/'+f,'utf8')).join('\n\n').replaceAll('&','&amp;').replaceAll('<','&lt;')
const page=readFileSync('src/page.html','utf8')
 .replace('/*STYLE*/',()=>readFileSync('src/ui.css','utf8'))
 .replace(/@@([A-Za-z0-9.-]+)/g,(_,f)=>data(f))
 .replace('/*BUNDLE*/',()=>('window.voices='+JSON.stringify(voices)+';'+js).replace(/<\/script/ig,'<\\/script'))
 .replace('</body>',()=>'<pre hidden id="licenses">'+credits+'</pre></body>')
mkdirSync('public',{recursive:true});writeFileSync('public/index.html',page)
console.log('Son Sıra • '+Math.ceil(page.length/1024)+' KiB')
