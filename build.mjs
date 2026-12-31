import {readFileSync,writeFileSync,readdirSync,mkdirSync} from 'node:fs'
import {extname} from 'node:path'
const files={}
for(const f of readdirSync('src/pages',{recursive:true})){
 const type={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.mp4':'video/mp4','.webp':'image/webp','.jpg':'image/jpeg','.png':'image/png','.ttf':'font/ttf','.txt':'text/plain; charset=utf-8','.xml':'application/xml; charset=utf-8'}[extname(f)]
 if(type)files['/'+f]=[type,readFileSync('src/pages/'+f,'base64')]
}
mkdirSync('dist/server',{recursive:true})
writeFileSync('dist/server/index.js',readFileSync('src/entry.mjs','utf8')+'\nconst files='+JSON.stringify(files))
