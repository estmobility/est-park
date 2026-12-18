import fs from 'node:fs'
import {fileURLToPath} from 'node:url'
const root=fileURLToPath(new URL('.',import.meta.url))
const load=x=>JSON.parse(fs.readFileSync(root+x))
const data=load('replays.json'),roads=load('osm.json').elements,context=load('context.json').elements
for(let d of data){
 const [a,b]=d.runs.map(r=>r.event)
 const eligible=(id)=>[a[id],b[id]].every(z=>z[2]>308&&z[3]<1160)
 const find=(where)=>Object.keys(b).filter(id=>b[id][4]&&where(b[id])&&eligible(id)).sort((i,j)=>Number(a[j][0]==='exit')-Number(a[i][0]==='exit')||Math.abs(a[i][2]-b[i][2])-Math.abs(a[j][2]-b[j][2]))[0]
 function make(id){
  if(!id)return null
  return {id:+id,entry:Math.min(a[id][2],b[id][2]),exits:[a[id][3],b[id][3]],starts:[a[id][2],b[id][2]],dest:[a[id][0],b[id][0]],kind:b[id][5]}
 }
 d.sample=make(find(z=>z[0]==='altCar'))||make(find(z=>z[0]==='altBike'))
 d.baySample=make(find(z=>/^S[123]$/.test(z[0])))
 console.log(d.location,d.sample,d.baySample)
 if(!d.sample||!d.baySample)throw Error('Missing example')
 const pt=p=>[Math.round((p.lon-d.origin[0])*103900),Math.round((p.lat-d.origin[1])*111200)]
 const paths=rows=>rows.filter(r=>r.geometry?.length>1).map(r=>[r,r.geometry.map(pt)]).filter(([,pp])=>pp.some(([x,y])=>Math.abs(x)<720&&Math.abs(y)<540))
 d.roads=paths(roads.filter(r=>r.tags?.highway)).map(([r,p])=>[/primary|secondary/.test(r.tags.highway)?2:/tertiary/.test(r.tags.highway)?1:0,p])
 d.features=paths(context).map(([r,p])=>[r.tags.building?0:r.tags.railway?2:r.tags.leisure||r.tags.natural||/grass|recreation/.test(r.tags.landuse)?1:3,p]).filter(q=>q[0]!==3)
}
const html=fs.readFileSync(root+'park.html','utf8').replace('ROWSHERE',()=>JSON.stringify(load('rows.json'))).replace('DATAHERE',()=>JSON.stringify(data))
new Function(html.split('<script>')[1].split('</script>')[0])
fs.writeFileSync(root+'replay.html',html)
console.log(html.length)

fs.writeFileSync(root+'results.js','const records='+fs.readFileSync(root+'rows.json','utf8'))
