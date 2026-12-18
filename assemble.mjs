import fs from 'node:fs'
import {fileURLToPath} from 'node:url'
const base=fileURLToPath(new URL('.',import.meta.url))
const read=p=>fs.readFileSync(base+p,'utf8')
const get=p=>JSON.parse(read(p))
const osm=get('osm.json').elements
const source=['Dharampeth','Sitabuldi'].map((name,i)=>{
 const folder='runs/reference/'+name+'/'
 const info=get(folder+'case.json')
 const choices=get(folder+'guided/decisions.json')
 const trips=get(folder+'demand.json')
 const site=info.origin
 const roads=osm.filter(r=>r.tags?.highway&&r.geometry?.length>1).map(r=>r.geometry.map(t=>[Math.round((t.lon-site[0])*103900),Math.round((t.lat-site[1])*111200)])).filter(p=>p.some(([x,y])=>Math.abs(x)<540&&Math.abs(y)<460))
 const pins={}
 for(let [key,l,m] of [['P1','side',66],['P2','back',48],...['S1','S2','S3','B'].map(k=>{let [l,a,b]=info.locations[k];return[k,l,(a+b)/2]})]){
  const a=info.lanes[l+'_0']
  for(let j=1;j<a.length;j++){
   const [x,y]=a[j-1],dx=a[j][0]-x,dy=a[j][1]-y,q=Math.hypot(dx,dy)
   if(q>=m){pins[key]=[Math.round(x+dx*m/q),Math.round(y+dy*m/q)];break}
   m-=q
  }
 }
 let records=[0,1].map(kind=>trips.filter(t=>t.group.startsWith('shop')&&t.kind===kind&&choices[t.id][2]).map(t=>{
  const [v,at]=choices[t.id]
  return [v==='cars'||v==='bikes'?'P1':v.startsWith('alt')?'P2':v,at,t.id,t.stay]
 }))
 return {name,roads,pins,main:Object.entries(info.lanes).filter(([k])=>k.endsWith('_0')).map(([,p])=>p),records}
})
const logo=fs.readFileSync(base+'wordmark.svg','utf8')
let html=read('app.html').replace('LOGO_HERE',()=>logo).replace('DATA_HERE',()=>JSON.stringify(source))
new Function(html.split('<script>')[1].split('</script>')[0])
fs.writeFileSync(base+'demo.html',html)
console.log('bytes',fs.statSync(base+'demo.html').size)
