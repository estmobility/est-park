const select=document.getElementById('market');
const main=[
 ['managed','Parked in a designated space',1],
 ['kerb','Stopped in a traffic lane',-1],
 ['exit','Left without parking',-1],
 ['through','Passing traffic · average time',-1,true],
 ['access','Time to stop · shoppers who stopped',-1,true],
 ['local','Local approach · average time',-1,true]
];
const visits=[
 ['inLots','Both lots combined',1],['alt','Of these, visits to P2',0],['S1','Car row S1',0],['S2','Car row S2',0],['S3','Car row S3',0],
 ['managedCars','Cars parked',1],
 ['managedBikes','Two-wheelers parked',1],
 ['sideCars','Of these, cars in temporary bays',0],
 ['sideBikes','Of these, two-wheelers in temporary bays',0]
];
function render(target,rows,values){
 const body=document.querySelector(target+' tbody');
 body.replaceChildren();
 for(const [key,label,better,time] of rows){
  const row=body.insertRow(),th=document.createElement('th');
  th.scope='row';th.textContent=label;row.append(th);
  const [a,b]=values[key],diff=Math.round((b-a)*1000)/1000;
  const fmt=x=>time? x.toFixed(x<1?3:1)+' s':String(x);
  for(const x of [a,b])row.insertCell().textContent=fmt(x);
  const cell=row.insertCell(),gain=Math.sign(diff)*better;
  cell.className='change '+(gain>0?'gain':gain<0?'loss':'note');
  const trend=diff>0?(time?'longer':'more'):(time?'shorter':'fewer');
  const direction=diff===0?'':gain>0?'↑ ':gain<0?'↓ ':'+';
  cell.textContent=diff===0?'No change':direction+fmt(Math.abs(diff))+(better?' '+trend:' visits');
  const detail=document.createElement('small');
  detail.textContent=a===0?(b?'New bays':''):(diff>0?'+':diff<0?'−':'')+(Math.abs(diff)*100/a).toFixed(2)+'%';
  cell.append(detail);
 }
}

const el=id=>document.getElementById(id),film=el('film'),box=el('closure').querySelector('input')
const pair=(test,site=select.value)=>records.filter(r=>r.site===site&&r.experiment===test)
const a=document.querySelector('.depart div'),z=document.querySelector('.finish div'),from=a.innerHTML,to=z.innerHTML
function path(walk){
 document.querySelectorAll('.switch button').forEach((b,i)=>b.setAttribute('aria-pressed',i===+walk))
 a.innerHTML=walk?'<h3>Look for signs</h3><p>Follow today’s parking arrows.</p>':from
 z.innerHTML=walk?'<h3>Walk in</h3><p>Staff check you in on arrival. No hold.</p>':to
 el('pathnote').textContent=walk?'Follow daily signs to an open lot or bay. The coordinator records your arrival and departure.':'Check before leaving. Only app users can hold a space until two minutes after their expected arrival.'
 const trip=document.querySelector('.trip')
 trip.classList.toggle('walk',walk);trip.getAnimations({subtree:true}).forEach(x=>{x.currentTime=0})
}
document.querySelectorAll('.switch button').forEach((b,i)=>b.onclick=()=>path(!!i))
path(false)
const sync=()=>film.contentWindow.postMessage({site:+(select.value==='Sitabuldi'),closure:box.checked},location.origin)
film.onload=sync
window.addEventListener('message',e=>{
 if(e.source!==film.contentWindow||e.origin!==location.origin)return
 if(e.data.height>50&&e.data.height<4000)film.height=e.data.height
 if(e.data.endTest){box.checked=false;update()}
})
function update(){
 const sit=select.value==='Sitabuldi';if(sit)box.checked=false
 el('closure').hidden=sit
 let ab=pair(box.checked?'withdraw':'reference'),[u,v]=ab
 let values=Object.fromEntries(Object.keys(u).map(k=>[k,[u[k],v[k]]]))
 el('finding').textContent=(v.managed-u.managed)+' more shoppers found designated parking. '+v.exit+' left without parking and '+v.kerb+' stopped in a traffic lane.'
 el('exact').textContent='Passing time includes delays at entry. Local time covers the local and cross-street through trips. Time to stop runs from scheduled entry to the first parking or lane stop. Drivers leaving without stopping are excluded. The model excludes travel before reaching the network.'
 el('caps').textContent=sit?'Initial free spaces, cars / two-wheelers · P1 11 / 40, P2 9 / 32.':'Initial free spaces, cars / two-wheelers · P1 6 / 34, P2 10 / 28.'
 render('#outcome',main,values);render('#visits',visits,values)
 let groups=[['inLots','P1 + P2'],['temp','Trial bays'],['kerb','In lane'],['exit','Left']]
 el('bars').innerHTML=ab.map((r,i)=>'<div class="bar">'+(i?'EST Park':'Normal')+'<div class="rail">'+groups.map(([k,t],j)=>'<i class="c'+j+'" style="width:'+100*r[k]/r.visitors+'%" title="'+t+' · '+r[k]+'"></i>').join('')+'</div></div>').join('')+'<div class="keys">'+groups.map(([k,t],j)=>'<span><i class="c'+j+'"></i>'+t+' · '+u[k]+' → '+v[k]+'</span>').join('')+'</div>'
 document.querySelector('.routing').hidden=!sit
 el('routes').innerHTML=['main','split','reference'].map((k,j)=>{const r=pair(k,'Sitabuldi')[1];return '<div class="bar">'+['Main only','Split','West'][j]+'<div class="rail"><i class="c'+(j===2?1:0)+'" style="width:'+r.local/4.1+'%"></i></div><b>'+Math.round(r.local)+' s</b></div>'}).join('')
 el('cost').textContent='Average local through time · '+Math.round(u.local)+' s with normal parking. The west approach diverts '+v.westCount+' guided trips. Local traffic still takes '+Math.round(v.local-u.local)+' s longer than normal. Off-map detours are excluded.'
 el('stress').innerHTML=Object.entries({light:'22% lighter',busy:'15% busier',noBays:'No bays',noAlt:'P2 closed',seed541:'Seed 541',seed817:'Seed 817'}).map(([k,t])=>{let [a,b]=pair(k);return '<tr><th>'+t+'</th><td>'+a.visitors+'</td><td>'+a.managed+' → '+b.managed+'</td><td>'+Math.round(a.local)+' → '+Math.round(b.local)+' s</td></tr>'}).join('')
 sync()
}
select.onchange=box.onchange=update;window.addEventListener('pageshow',update);update()

