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
const definitions={
managed:'Shoppers who parked in either car park or in a marked temporary bay. A space can serve several shoppers in one run.',
kerb:'Shoppers who stopped in a traffic lane instead of using a parking space. Fewer stops leave more room for moving traffic.',
exit:'Shoppers who reached the market and drove away without parking.',
through:'Average time from scheduled arrival at the edge of the model until exit, for people driving through the area. Includes entry delays.',
access:'Average time until a shopper stopped in a space or in a lane. Shoppers who left without stopping are excluded.',
local:'Average travel time for through traffic on nearby streets and crossing roads. A longer time here can mean queues have shifted.',
inLots:'All car and two-wheeler visits to the first and second car parks, including spaces reused during the run.',
alt:'Visits to the second car park. These visits are already included in the combined total.',
managedCars:'Car visits to either car park or a marked temporary car space.',
managedBikes:'Two-wheeler visits to either car park or the temporary bike row.',
sideCars:'Car visits to the three temporary rows combined. Each row can take four cars at a time.',
sideBikes:'Visits to the temporary two-wheeler row, which fits ten bikes at a time.'
}
const pop=document.createElement('div');pop.id='explain';pop.role='tooltip';pop.hidden=true;document.body.append(pop)
let target
function dismiss(){pop.hidden=true;target=null}
function help(node,msg){
 node.setAttribute('aria-label',msg);node.setAttribute('aria-describedby','explain');node.tabIndex=0;node.removeAttribute('title')
 function show(){
  target=node;pop.textContent=msg;pop.hidden=false;const r=node.getBoundingClientRect()
  pop.style.left=Math.max(10,Math.min(innerWidth-pop.offsetWidth-10,r.x+r.width/2-pop.offsetWidth/2))+'px'
  pop.style.top=(r.top>pop.offsetHeight+14?r.top-pop.offsetHeight-9:r.bottom+9)+'px'
 }
 node.addEventListener('mouseenter',show);node.addEventListener('focus',show);node.addEventListener('click',show)
 node.addEventListener('mouseleave',()=>{if(target===node)dismiss()});node.addEventListener('blur',dismiss)
}
addEventListener('scroll',dismiss,true);addEventListener('resize',dismiss);document.addEventListener('pointerdown',e=>{if(target!==e.target)dismiss()})
function info(node,txt){let b=document.createElement('button');b.className='info';b.textContent='i';node.append(' ',b);help(b,txt)}
function annotate(ab){
 for(let [id,rr] of [['outcome',main],['visits',visits]])document.querySelectorAll('#'+id+' tbody th').forEach((n,i)=>{let k=rr[i][0];info(n,definitions[k]||'Visits to temporary car row '+k+'. Each of its four spaces can be reused after departure.')})
 const cats=['parked in a car park','used a temporary bay','stopped in a traffic lane','left without parking']
 document.querySelectorAll('#bars .bar').forEach((line,i)=>line.querySelectorAll('i').forEach((node,k)=>{
 let count=ab[i][['inLots','temp','kerb','exit'][k]];if(count)help(node,(i?'With est Park':'Normal parking')+' · '+count+' of '+ab[i].visitors+' shoppers '+cats[k]+' ('+(100*count/ab[i].visitors).toFixed(1)+'%).')
 }))
 document.querySelectorAll('#bars .keys span').forEach((node,k)=>{let key=['inLots','temp','kerb','exit'][k];help(node,'Shoppers who '+cats[k]+' · '+ab[0][key]+' with normal parking and '+ab[1][key]+' with est Park.')})
 document.querySelectorAll('#routes i').forEach((node,k)=>help(node,['Main entrance only','Split arrivals','West entrance for eligible trips'][k]+' · Local traffic took '+node.parentElement.nextElementSibling.textContent+' on average. Travel outside the map is excluded.'))
 document.querySelectorAll('#stress tr th').forEach((n,i)=>info(n,['About 22% fewer scheduled trips.','About 15% more scheduled trips.','Guidance is available, but all temporary rows are closed.','The second car park is closed for both runs.','Same demand level with a different random sequence of arrivals and stays.','Another random sequence to test whether the result changes.'][i]))
}
const sendTheme=()=>film.contentWindow.postMessage({theme:document.documentElement.dataset.theme},location.origin)
document.addEventListener('est-theme-change',sendTheme)
const steps=[
 ['.trip','Where to look','Both paths start with the car parks. If both are full, look for a signed temporary space. Only the app can hold it.'],
 ['#market','Pick a market','Choose Dharampeth in the evening or Sitabuldi in the morning. Try closing one row in Dharampeth for resident access.'],
 ['#film','Follow one shopper','The left map shows ordinary parking. The right adds guidance and trial bays. Follow a car or drag the time slider to compare the same moment.'],
 ['#bars','Read the results','Hover over a colour or tap its label to see how many people parked, stopped in traffic or left.'],
 ['#outcome','Check the trade-offs','Tap the small i beside a measure. Look at local travel time as well as the number who parked.'],
 ['#prototype','Try a booking','Download the Android demo. Use test in both boxes. Only the app lets you practise booking.']
]
let current=-1,prior
const tourBox=el('walkthrough')
function tour(i){
 if(prior)prior.classList.remove('spot')
 current=i;dismiss()
 if(i<0||i>=steps.length){tourBox.hidden=true;current=-1;el('start').focus({preventScroll:true});return}
 let [key,title,desc]=steps[i];prior=document.querySelector(key);prior.classList.add('spot')
 tourBox.hidden=false;tourBox.innerHTML='<div class="row"><b>'+(i+1)+' / 6 · '+title+'</b><button id="closeTour">Close ×</button></div><p>'+desc+'</p><div class="row"><button id="prev" '+(i?'':'disabled')+'>← Back</button><button id="next">'+(i===5?'Finish':'Next →')+'</button></div>'
 el('closeTour').onclick=()=>tour(-1);el('prev').onclick=()=>tour(i-1);el('next').onclick=()=>tour(i+1)
 scrollBy({top:prior.getBoundingClientRect().top-26,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})
 el('next').focus({preventScroll:true})
}
el('start').onclick=()=>tour(0);document.addEventListener('keydown',e=>{if(e.key==='Escape'){dismiss();if(current>=0)tour(-1)}if(current>=0&&e.key==='ArrowRight')tour(current+1);if(current>0&&e.key==='ArrowLeft')tour(current-1)})

const sync=()=>film.contentWindow.postMessage({site:+(select.value==='Sitabuldi'),closure:box.checked},location.origin)
film.onload=()=>{sync();sendTheme()}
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
 annotate(ab);sync();sendTheme()
}
select.onchange=box.onchange=update;window.addEventListener('pageshow',update);update()

