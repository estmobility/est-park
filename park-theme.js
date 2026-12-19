// Standalone copy of the demo's clock rule, without shared site dependencies.
(()=>{
const root=document.documentElement;
function time(){const d=new Date(),hr=d.getHours(),m=hr>=6&&hr<18?'day':'night';if(hr<6)d.setDate(d.getDate()-1);return [m,[d.getFullYear(),d.getMonth(),d.getDate(),m,d.getTimezoneOffset()].join('/')]}
let slot='',saved
function sync(){const [m,id]=time();if(id!==slot){slot=id;saved=m;try{if(localStorage.getItem('est-theme-slot')===id)saved=localStorage.getItem('est-theme')||m}catch{}}
if(root.dataset.theme!==saved){root.dataset.theme=saved;document.dispatchEvent(new CustomEvent('est-theme-change',{detail:saved}))}}
document.addEventListener('click',e=>{if(e.target.closest('[data-theme-switch]')){saved=saved==='day'?'night':'day';try{localStorage.setItem('est-theme-slot',slot);localStorage.setItem('est-theme',saved)}catch{}sync()}})
sync();setInterval(sync,30000);window.addEventListener('focus',sync)
})()
