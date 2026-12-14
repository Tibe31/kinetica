import fs from 'node:fs'
import {gzipSync} from 'node:zlib'
const read=f=>fs.readFileSync('dist/'+f,'utf8')
const data=f=>fs.readFileSync('dist/'+f).toString('base64')
const meshes={}
for(const f of fs.readdirSync('dist/assets')){
 if(/\.stl$/i.test(f)) meshes[f]=gzipSync(fs.readFileSync('dist/assets/'+f)).toString('base64')
}
const script=read('index.html').match(/src="\/(assets\/[^"]+.js)"/)[1]
let html=read('index.html').replace(/<script [^>]+><\/script>/,'')
html=html.replace(/<link rel="stylesheet"[^>]+href="\/([^"]+)">/,(_,f)=>'<meta charset=utf-8><style>'+read(f).replace(/url\(\/?(assets\/[^)]+\.woff2?)\)/g,(_,name)=>'url(data:font/woff2;base64,'+data(name)+')')+'</style>')
const license=read('assets/LICENSE.txt')
const embedded='window.offlineModel='+JSON.stringify({xml:read('assets/R1.urdf'),meshes,license})+';'
html=html.replace('</body>','').replace('</html>','')+'<script type="module">'+embedded+read(script).replace(/<\/script/gi,'<\\/script')+'</script></body></html>'
fs.writeFileSync('Kinetica.html',html)

