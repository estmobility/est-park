import fs from 'node:fs'
const read=k=>fs.readFileSync(new URL(k,import.meta.url),'utf8')
const html=read('app.html').replace('LOGO_HERE',()=>read('wordmark.svg'))
fs.writeFileSync(new URL('demo.html',import.meta.url),html)
