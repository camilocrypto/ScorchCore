const $=s=>document.querySelector(s), dialog=$('dialog'), key='scorch-farm-v1'
const names=['Trigo solar', 'Loto de agua', 'Hongo lunar']
const colors=['#ffcb54', '#52f6c4', '#e5a1ff']
const types={beast:'Bestia',mech:'Mecánica',aqua:'Agua',plant:'Planta',dawn:'Alba',dusk:'Ocaso',bird:'Ave',bug:'Insecto',reptile:'Reptil'}
const affinities=[['plant', 'dawn', 'beast'], ['aqua', 'mech', 'bird'], ['dusk', 'bug', 'reptile']]
const orders=[['Pan de la forja',[3,0,0],45],['Tónico de rocío',[1,3,0],80],['Cena de los mineros',[2,1,3],135],['Reserva de semillas',[4,4,4],260]]
const now=()=>Date.now()
function fresh(){return {cash:60,lv:[1,1,1],sound:true,miners:[16,-1,-1],plots:[{end:now()+18000,d:18000},null,null],stock:[0,0,0],order:0}}
let s=fresh(),local=true
try{if(localStorage.getItem(key))s=JSON.parse(localStorage.getItem(key))}catch{local=false}
const boost=(i,m=s.miners[i])=>m>=0&&affinities[i].includes(crew[m].nature)
const cost=i=>Math.ceil(25*1.65**(s.lv[i]-1))
function save(){try{localStorage.setItem(key,JSON.stringify(s))}catch{if(local){local=false;message('Sin almacenamiento. El progreso dura esta sesión.')}}}
function assign(i,m){if(s.plots[i]||m>=0&&s.miners.includes(m))return false;s.miners[i]=m;save();return true}
function upgrade(i){let c=cost(i);if(s.cash<c||s.lv[i]>=10||s.miners[i]<0||s.plots[i])return false;s.cash-=c;s.lv[i]++;save();return true}
const duration=i=>[36000,48000,60000][i]*(boost(i)?.7:1)
const yieldOf=i=>2+s.lv[i]+(boost(i)?1:0)
function crop(i){let j=i,p=s.plots[j];if(s.miners[i]<0)return
 let result
 if(!p){let d=duration(i);s.plots[j]={end:now()+d,d};result='Sembrado'}
 else if(now()>=p.end){let n=yieldOf(i);s.stock[j]+=n;s.plots[j]=null;result='+'+n+' · '+names[i]}
 else if(!p.water){p.end-=Math.min(12000,p.d*.35);p.water=true;result='Riego aplicado'}
 else return
 save();return result}
function order(){let [name,req,reward]=orders[s.order%orders.length];if(!req.every((n,i)=>s.stock[i]>=n))return 0;req.forEach((n,i)=>s.stock[i]-=n);s.cash+=reward;s.order++;save();return reward}
save()
function syncProgress(){
 try{let data=localStorage.getItem(key);if(!data)return
 let prev=JSON.stringify([s.miners,s.lv,s.plots,s.stock,s.order,s.sound])
 s=JSON.parse(data);
 if(prev!==JSON.stringify([s.miners,s.lv,s.plots,s.stock,s.order,s.sound])){dialog.close();render()}else tick()
 }catch{}
}
addEventListener('storage',e=>{if(e.key===key)syncProgress()})
document.addEventListener('visibilitychange',()=>{if(!document.hidden)syncProgress()})
