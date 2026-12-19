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
 ['label[for=market],#market,#closure','Pick a market','Choose Dharampeth in the evening or Sitabuldi in the morning. Try closing one row in Dharampeth for resident access.','change','#market,#closure input'],
 ['#film','Follow one shopper','The left map shows ordinary parking. The right adds guidance and trial bays. Follow a car or drag the time slider to compare the same moment.'],
 ['#bars','Read the results','Hover over a colour or tap its label to see how many people parked, stopped in traffic or left.'],
 ['#outcome','Check the trade-offs','Tap the small i beside a measure. Look at local travel time as well as the number who parked.'],
 ['#prototype','Try a booking','Download the Android demo. Use test in both boxes. Only the app lets you practise booking.']
]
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


// Same first-visit prompt, step controls and spotlight as the two playgrounds.
;(()=>{
const $=s=>document.querySelector(s)
const key='est.playground.intro.park'
const title='Find parking near the market'
const intro='See how drivers find a space with or without the app. Compare two Nagpur markets, then try a sample booking on Android.'
const stops=()=>steps
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const make=(tag,cls,parent=document.body)=>{const el=document.createElement(tag);el.className=cls;parent.append(el);return el};

el('start').onclick=()=>start(0,el('start'))
let current,frame,origin,step,root,card,ring,scrollFrame,targets=[],restore=[],observer;
const visible=e=>e?.getClientRects().length&&e.getBoundingClientRect().width;
function clear(){
 cancelAnimationFrame(frame);cancelAnimationFrame(scrollFrame);observer?.disconnect();
 for(const el of restore)el.inert=false;
 restore=[];root?.remove();root=null;targets=[];
}
function finish(returnFocus=true){
 dismiss();clear();if(returnFocus&&visible(origin))origin.focus({preventScroll:true});
}
function start(i,button){
 origin=button||$('.pt-launch');
 try{localStorage.setItem(key,'seen')}catch{}
 show(i);
}
function show(i){
 dismiss();clear();step=i;current=stops()[i];
 if(i>=0&&!current)return finish();
 root=make('div','pt-layer');root.dataset.stage=i<0?'intro':'step';
 ring=make('div','pt-ring',root);
 card=make('section','pt-card',root);card.setAttribute('role','dialog');card.setAttribute('aria-labelledby','pt-heading');card.setAttribute('aria-describedby','pt-body');
 const line=make('div','pt-top',card);
 make('strong','pt-count',line).textContent=i<0?'EST Park':'Step '+(i+1)+' of '+stops().length;
 const action=(parent,cls,label,fn)=>{const el=make('button',cls,parent);el.type='button';el.textContent=label;el.onclick=fn;return el};
 if(i>=0){
  const meter=make('span','pt-meter',line);meter.setAttribute('aria-hidden','true');
  for(let j=0;j<stops().length;j++)make('i',j<=i?'lit':'',meter);
  action(line,'pt-skip','Skip',()=>finish());
 }
 const heading=make('h2','',card);heading.id='pt-heading';heading.textContent=current?.[1]||title;
 const body=make('p','',card);body.id='pt-body';body.textContent=current?.[2]||intro;
 const buttons=make('div','pt-bottom',card);
 if(i<0)action(buttons,'pt-back','Explore myself',()=>finish(false));
 else if(i>0)action(buttons,'pt-back','← Back',()=>show(i-1));
 const next=action(buttons,'pt-next',i<0?'Take a tour':i===stops().length-1?'Finish':'Next →',()=>show(i+1));
 if(i>=0){
  targets=[...document.querySelectorAll(current[0])].filter(visible)
  if(!targets.length)return finish()
 }
 const keep=new Set([root,...targets]);
 function isolate(parent){
  for(const c of parent.children){
   if(c===pop||keep.has(c)||c.inert||c.matches('script,style,link'))continue;
   if([...keep].some(el=>c.contains(el)))isolate(c);
   else {c.inert=true;restore.push(c)}
  }
 }
 isolate(document.body);
 next.focus({preventScroll:true});
 if(i<0)return;
 if(bounds().height+card.offsetHeight+48>innerHeight){
  card.classList.add('pt-compact');

 }
 const box=bounds(),h=card.offsetHeight;
 const room=Math.max(70,innerHeight-h-56);
 const y=box.top+scrollY-Math.max(20,(innerHeight-h-18-Math.min(box.height,room))/2);
 const from=scrollY,delta=Math.max(0,y)-from,begin=performance.now();
 function move(now){
  const t=reduced.matches?1:Math.min(1,Math.max(0,(now-begin)/370));
  window.scrollTo({top:from+delta*t*t*(3-2*t),behavior:'instant'});
  position();
  if(t<1)scrollFrame=requestAnimationFrame(move);
  else {
   // The replay can finish loading and shift the controls during the scroll.
   const drift=bounds().top-Math.max(20,(innerHeight-h-18-Math.min(box.height,room))/2);
   if(Math.abs(drift)>1)window.scrollBy({top:drift,behavior:'instant'});
   position();root.dataset.ready='true';
  }
 }
 move(begin);
 position();observer=new ResizeObserver(schedule);[card,...targets].forEach(t=>observer.observe(t));
}
function bounds(){
 const r=targets.map(t=>t.getBoundingClientRect());
 const top=Math.min(...r.map(v=>v.top)),bottom=Math.max(...r.map(v=>v.bottom));
 return {top,bottom,height:bottom-top,left:Math.min(...r.map(v=>v.left)),right:Math.max(...r.map(v=>v.right))};
}
function position(){
 if(!root||!targets.length)return;
 const b=bounds(),w=innerWidth,h=innerHeight,c=card.offsetWidth,d=card.offsetHeight;
 const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
 const left=Math.max(6,b.left-6),right=Math.min(w-6,b.right+6);
 Object.assign(ring.style,{left:left+'px',top:b.top-6+'px',width:(right-left)+'px',height:(b.height+12)+'px'});
 let x=(left+right-c)/2,y=b.bottom+22;
 if(w-right>c+38){x=right+22;y=b.top+(b.height-d)/2}
 else if(left>c+38){x=left-c-22;y=b.top+(b.height-d)/2}
 else if(y+d>h-10&&b.top>d+32)y=b.top-d-22;
 else if(b.height+d+44>h&&b.bottom>h-d/2)y=h-d-12;
 card.style.left=clamp(x,12,w-c-12)+'px';card.style.top=clamp(y,12,h-d-12)+'px';
}
function schedule(){if(root&&targets.length){cancelAnimationFrame(frame);frame=requestAnimationFrame(position)}}
window.addEventListener('resize',schedule);window.addEventListener('scroll',schedule,{passive:true,capture:true});
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'){dismiss();if(root){e.preventDefault();finish()}return}
 if(!root||step<0||e.altKey||e.metaKey||e.ctrlKey||e.target.closest('input,select,textarea,[contenteditable]'))return
 if(e.key==='ArrowRight'){e.preventDefault();show(step+1)}
 if(e.key==='ArrowLeft'&&step>0){e.preventDefault();show(step-1)}
});
function interact(e){
 if(!root||!current||!targets.some(t=>t.contains(e.target)))return;
 if(e.type!==current[3]||!e.target.closest(current[4]))return;
 const prior=root;
 requestAnimationFrame(()=>{
  if(root!==prior)return;

  show(step+1);
 });
}
document.addEventListener('change',interact);document.addEventListener('click',interact);
let seen=false;try{seen=!!localStorage.getItem(key)}catch{}
if(!seen&&!location.hash)start(-1);

})()
