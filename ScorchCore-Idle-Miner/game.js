const $=s=>document.querySelector(s), dialog=$('dialog'), key='scorch-mine-v1'
const names=['Magma', 'Glaciar', 'Abismo']
const colors=['#ff9844', '#4beaff', '#d897ff']
const types={beast:'Bestia',mech:'Mecánica',aqua:'Agua',plant:'Planta',dawn:'Alba',dusk:'Ocaso',bird:'Ave',bug:'Insecto',reptile:'Reptil'}
const affinities=[['beast', 'mech', 'dawn'], ['aqua', 'bird', 'reptile'], ['dusk', 'bug', 'plant']]
const now=()=>Date.now()
function fresh(){return {cash:60,lv:[1,1,1],sound:true,miners:[6,13,-1],ore:0,time:now()}}
let s=fresh(),local=true
try{if(localStorage.getItem(key))s=JSON.parse(localStorage.getItem(key))}catch{local=false}
const boost=(i,m=s.miners[i])=>m>=0&&affinities[i].includes(crew[m].nature)
const rate=(i,m=s.miners[i])=>m<0?0:(i+2)*(s.lv[i]+1)*(boost(i,m)?1.5:1)
const total=()=>rate(0)+rate(1)+rate(2)
const cost=i=>Math.ceil(40*1.65**(s.lv[i]-1))
function settle(){let t=now();s.ore+=Math.min(28800000,Math.max(0,t-s.time))*total()/60000;s.time=t}
function save(){try{localStorage.setItem(key,JSON.stringify(s))}catch{if(local){local=false;message('Sin almacenamiento. El progreso dura esta sesión.')}}}
function assign(i,m){if(false||m>=0&&s.miners.includes(m))return false;settle();s.miners[i]=m;save();return true}
function collect(){settle();let n=Math.floor(s.ore);s.cash+=n;s.ore-=n;save();return n}
function upgrade(i){let c=cost(i);if(s.cash<c||s.lv[i]>=10||s.miners[i]<0||false)return false;settle();s.cash-=c;s.lv[i]++;save();return true}
const offline=now()-s.time;settle();save()
function syncProgress(){
 try{let data=localStorage.getItem(key);if(!data)return
 let prev=JSON.stringify([s.miners,s.lv,s.sound])
 s=JSON.parse(data);settle()
 if(prev!==JSON.stringify([s.miners,s.lv,s.sound])){dialog.close();render()}else tick()
 }catch{}
}
addEventListener('storage',e=>{if(e.key===key)syncProgress()})
document.addEventListener('visibilitychange',()=>{if(!document.hidden)syncProgress()})
