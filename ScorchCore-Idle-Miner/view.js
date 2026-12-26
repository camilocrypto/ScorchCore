const coin='<svg class="coin"><use href="#coin"/></svg>',icons={pick:'M3 21 16 8m-9-4Q19 3 21 17l-6-8-8-5ZM9 15l-3-3',plant:'M12 22v-7C4 15 3 9 3 6q9 0 9 9c0-8 3-12 10-12q0 11-10 12',users:'M15 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0ZM3 21a8 7 0 0 1 16 0M18 4q5 4 0 7m1 4q4 1 4 6',sound:'M3 9h4l6-5v16l-6-5H3zM17 8q4 4 0 8m3-11q6 7 0 14',mute:'M3 9h4l6-5v16l-6-5H3zM17 9l5 6m0-6-5 6',up:'M4 13l8-8 8 8M4 20l8-8 8 8',plus:'M12 4v16M4 12h16',bag:'M5 4h14v5H5zM3 9h18v12H3zM9 13h6',bolt:'M14 2 4 14h7l-1 8 10-13h-7z',close:'M5 5l14 14M5 19 19 5'}
const icon=k=>`<svg viewBox="0 0 24 24"><path d="${icons[k]}"/></svg>`
const portrait=m=>m<0?icon('plus'):`<i class="face" style="background-image:url('petit/${crew[m].id}-walk.webp')"></i>`
let audioCtx,msgTimer,arrival={},reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
function beep(base=420,step=1.5){
 if(!s.sound||!window.AudioContext)return
 try{let c=audioCtx??=new AudioContext();c.resume();[base,base*step].forEach((f,j)=>{let o=c.createOscillator(),g=c.createGain(),t=c.currentTime+j*.08;o.type='triangle';o.frequency.value=f;g.gain.setValueAtTime(.09,t);g.gain.exponentialRampToValueAtTime(.0001,t+.19);o.connect(g).connect(c.destination);o.start(t);o.stop(t+.2)})}catch{}
}
function mute(){s.sound=!s.sound;save();beep();soundView()}
function soundView(){$('#sound').innerHTML=icon(s.sound?'sound':'mute');$('#sound').setAttribute('aria-pressed',s.sound)}
function message(t){clearTimeout(msgTimer);$('#notice').textContent=t;msgTimer=setTimeout(()=>$('#notice').textContent='',2600)}
function home(){window.scrollTo(0,0);render()}
function tile(i){
 const m=s.miners[i],j=i%3,free=m===-1
 return `<article class="${free?'free':''}" style="--c:${colors[i]};--y:${50*j}%">
 <div class="land"></div><canvas width="900" height="224" id="cv${i}"></canvas>
 <div class="label">
 <small><i></i> ${'MINA'} 0${j+1} <span>NV. ${s.lv[i]}</span></small><h2>${names[i]}</h2>
 ${free?`<button class="send" onclick="picker(${i})">${icon('plus')} Enviar</button>`:`<button class="worker" onclick="manage(${i})">${crew[m].name} <span>›</span></button>`}
 </div>
 ${free?`<button class="add" aria-label="Asignar a ${names[i]}" onclick="picker(${i})">${icon('plus')}</button>`:`<button class="actor" aria-label="Gestionar ${crew[m].name}" onclick="manage(${i})"></button>
 <button class="rate" onclick="manage(${i})">${coin} +${rate(i)} <em>/min</em></button>
 ${s.lv[i]<10?`<button class="direct" onclick="preview(${i})" aria-label="Mejorar ${names[i]}">${icon('up')}</button>`:''}`}
 <div class="track"><div id="p${i}"></div></div></article>`
}
function row(i){
 const m=s.miners[i],busy=false
 return `<div class="line" style="--c:${colors[i]}"><button class="person" onclick="manage(${i})"><div class="box">${portrait(m)}</div><div>${m<0?'Puesto libre':crew[m].name}<sub>${names[i]} ${m<0?'':'· Nv. '+s.lv[i]+(boost(i)?' ★':'')}</sub></div></button>${m<0?`<button class="mini" onclick="picker(${i})">Enviar</button>`:busy||s.lv[i]>=10?`<button class="mini" onclick="manage(${i})">Ver</button>`:`<button class="mini" aria-label="Mejorar ${names[i]} por ${cost(i)} IDL" onclick="preview(${i})">${icon('up')} ${cost(i)} ${coin}</button>`}</div>`
}
function preview(i){
 const n=s.lv[i],val=rate(i),next=val*(n+2)/(n+1)
 const c=cost(i),lack=c-s.cash
 pop('Mejorar '+names[i],`<div class="upgrade" style="--c:${colors[i]}">${portrait(s.miners[i])}<div><small>NIVEL ${n} → ${n+1}</small><h3>${val} → ${next} ${'IDL/min'}</h3></div></div>
 <div class="stat">Saldo actual <b>${s.cash} IDL</b></div><div class="stat">Costo de mejora <b>${c} IDL</b></div><div class="stat">${lack>0?'Te faltan':'Saldo restante'} <b>${Math.abs(lack)} IDL</b></div>`+(lack>0?button('Ir a recoger IDL','dialog.close();home()'):button('Confirmar mejora','level('+i+')'))+button('Cancelar','dialog.close()','alt'))
}
function vault(){
 return `<section class="vault"><img class="cart" src="cart.webp" alt=""><small>POR RECOGER</small><div class="amount"><b id="ore">0</b> <span>IDL</span></div><div class="meter"><div id="meter"></div></div><div class="stat"><span id="eta"></span><b>${total()} IDL/min</b></div><button class="primary" id="claim" onclick="take()">${icon('bag')} Recoger IDL</button></section>`
}
function render(){
 soundView();
 $('nav').innerHTML=`<button class="selected" onclick="home()">${icon('pick')} Minas</button><button onclick="picker(null)">${icon('users')} CoreMiners</button><button onclick="guide()">${icon('bag')} Guía</button>`
 let idx=[0,1,2],active=idx.filter(i=>s.miners[i]>=0).length
 $('#intro').innerHTML=`<h1>${'Distrito minero'}</h1><div class="status">${icon('bolt')} ${total()+' IDL/min'}</div>`
 $('#levels').innerHTML=idx.map(tile).join('')
 $('#side').innerHTML=(vault())+`<section class="team"><div class="head"><h3>${'Equipo minero'}</h3><small>${active} / 3</small></div>${idx.map(row).join('')}<button class="pool" onclick="picker(null)">${icon('users')} Ver los 63 CoreMiners <span>›</span></button></section>`
 tick()
}

function tick(){
 settle();$('#balance').textContent=s.cash.toLocaleString('es-CL')
 {let ready=Math.floor(s.ore)>0;$('#claim').classList.toggle('waiting',!ready);$('#eta').textContent=total()?'Próximo IDL en '+Math.ceil((1-s.ore%1)*60/total())+' s':'Sin producción';$('#ore').textContent=Math.floor(s.ore).toLocaleString('es-CL');$('#meter').style.width=(s.ore%1*100)+'%'}
 for(let i=0;i<3;i++){
 let bar=$('#p'+i)
 bar.style.width=(s.miners[i]<0?0:100)+'%'
 }
}
function take(){let n=collect();if(n)fly();if(!n)return message(total()?'Espera a que se complete 1 IDL':'Envía un CoreMiner a una mina');reward(n);tick()}
function reward(n){beep(680,1.6);message('+'+n+' IDL al saldo');if(!reduced)$('#bank').animate([{transform:'scale(1.16)',background:'#804916'},{}],450)}
function level(i){if(upgrade(i)){dialog.close();beep(490,2);message(names[i]+' · Nivel '+s.lv[i]);render()}else preview(i)}
const button=(t,f,cl='')=>`<button class="primary ${cl}" onclick="${f}">${t}</button>`
function pop(title,html){dialog.innerHTML=`<div class="head"><h3>${title}</h3><button class="close" aria-label="Cerrar" onclick="dialog.close()">${icon('close')}</button></div>${html}`;if(!dialog.open)dialog.showModal();dialog.scrollTop=0}
function manage(i){let m=s.miners[i];if(m<0)return picker(i)
 let locked=false
 pop(names[i]+' · Nv. '+s.lv[i],`<div class="profile">${portrait(m)}<div>${crew[m].name}<sub>${types[crew[m].nature]} ${boost(i)?'· ★ Afinidad':''}</sub></div></div>
 <p>${rate(i)+' IDL/min'}.</p>`+
 (
 (s.lv[i]<10?button('Mejorar por '+cost(i)+' IDL','preview('+i+')'):'Nivel máximo')+button('Cambiar CoreMiner','picker('+i+')','alt')+button('Retirar del puesto','place('+i+',-1)','alt')))}
function picker(i){
 let all=i===null
 pop(all?'CoreMiners · 63':'Enviar a '+names[i],(all?'<p>Cada CoreMiner puede ocupar un solo puesto.</p>':`<p>★ ${affinities[i].map(k=>types[k]).join(' · ')}<br>${'+50% de producción'}</p>`)+`<div class="filters"><select id="type" aria-label="Clase" onchange="list(${i})"><option value="">Todas las clases</option>${Object.entries(types).map(([k,v])=>`<option value="${k}">${v}</option>`).join('')}</select><input id="search" placeholder="Buscar por nombre" aria-label="Nombre" oninput="list(${i})"></div><div id="list"></div>`)
 list(i)
}
function list(i){let a=$('#type').value,q=$('#search').value.toLowerCase(),all=i===null
 let score=m=>(s.miners.includes(m)?0:10)+(!all&&boost(i,m)?2:0)+(m%7)/10
 $('#list').innerHTML=crew.map((_,m)=>m).filter(m=>(!a||crew[m].nature===a)&&crew[m].name.toLowerCase().includes(q)).sort((a,b)=>score(b)-score(a)).map(m=>{
 let k=s.miners.indexOf(m),fav=!all&&boost(i,m)
 return `<button class="candidate" onclick="${k>=0?'inspect('+k+')':all?'whereTo('+m+')':'place('+i+','+m+')'}">${portrait(m)}<div>${crew[m].name}<sub>${types[crew[m].nature]} ${fav?'★':''}</sub></div><strong>${k>=0?names[k]:all?'Enviar ›':rate(i,m)+' /min ›'}</strong></button>`}).join('')||'<p>No hay coincidencias.</p>'}
function inspect(i){home();manage(i)}
function whereTo(m){pop(crew[m].name,'<p>Elige un puesto libre. Si todos están ocupados, retira un CoreMiner desde su puesto.</p>'+names.map((n,i)=>s.miners[i]<0?button((boost(i,m)?'★ ':'')+n,'place('+i+','+m+')','alt'):'').join(''))}
function place(i,m){if(!assign(i,m))return;dialog.close();arrival[i]=performance.now();home();message(m<0?'Puesto libre':crew[m].name+' → '+names[i])}
function guide(){pop('ScorchCore · Idle Miner',`<p>Envía un CoreMiner y recoge IDL cuando se llene la barra. Las minas acumulan hasta 8 horas por ausencia.</p><p>★ La afinidad mejora el rendimiento. Usa IDL para subir de nivel.</p><p>IDL simulado. El progreso se guarda en este navegador.</p>`+button('Volver','dialog.close()'))}

const cache={}
function frame(g,m,action,k,x,y,w){
 let path=action?'motion/'+crew[m].id+'.webp':'petit/'+crew[m].id+'-walk.webp'
 let im=cache[path]
 if(!im){im=cache[path]=new Image();im.src=path}
 let aspect=Math.min(1.45,Math.max(.92,4*g.canvas.clientHeight/g.canvas.clientWidth));if(!im.naturalWidth){g.save();g.font='bold 58px sans-serif';g.textAlign='center';g.fillStyle='#fff5db';g.shadowColor='#291230';g.shadowBlur=15;g.fillText(crew[m].name.split(' ').map(v=>v[0]).join('').slice(0,2),x,y-45);g.restore();return}g.drawImage(im,k%4*144,Math.floor(k/4)*144,144,144,x-w*aspect/2,y-w*.89,w*aspect,w)
}
function glow(g,x,y,r,c){let h=g.createRadialGradient(x,y,0,x,y,r);h.addColorStop(0,c);h.addColorStop(1,c+'00');g.fillStyle=h;g.fillRect(x-r,y-r,r*2,r*2)}
function paint(i,t){
 let g=$('#cv'+i).getContext('2d'),m=s.miners[i],j=i%3,c=colors[i],v=(t/1400+j*.27)%1
 g.clearRect(0,0,900,224);g.imageSmoothingEnabled=false
 if(m<0)return
 let enter=reduced?1:Math.min(1,Math.max(0,(t-(arrival[i]??-5000))/1150)),x=(492)-280*(1-enter)**2,y=(174)
 g.fillStyle='#100a1c99';g.beginPath();g.ellipse(x,y,75,12,0,0,Math.PI*2);g.fill()
 let move=enter<1,hit=!move&&v<.68
 frame(g,m,hit,hit?Math.floor(v/.68*16):Math.floor(t/(move?110:230))%4,x+(hit?14*Math.sin(v*4.6):0),y,171)
 if(move||reduced)return
 {
 let kind=crew[m].nature,beam=['mech','dawn','dusk'].includes(kind),wave=['plant','aqua','bug'].includes(kind),tx=679,ty=117
 if(v<.58){g.save();g.globalCompositeOperation='lighter';glow(g,548,111,20+v*66,c)
 if(v>.22){for(let k=-1;k<=1;k++){g.beginPath();g.moveTo(540,110);for(let n=1;n<=18;n++){let z=n/18
 g.lineTo(540+139*z,110+z*7+Math.sin(z*Math.PI)*(beam?Math.sin(n*1.8+t/55)*8:wave?Math.sin(z*7+t/90)*21:k*33-16)+k*6)}
 g.strokeStyle=k===0?'#fff7da':c;g.lineWidth=k===0?4:7;g.stroke()}
 glow(g,tx,ty,77,c)}g.restore()}
 if(v>.31){let a=(v-.31)/.69;g.globalAlpha=1-a
 for(let k=0;k<18;k++){let px=tx+Math.sin(k*17)*a*149,py=ty-(80+(k*19)%140)*a+201*a*a;g.fillStyle=k%2?c:'#fff3bd';g.fillRect(px,py,6,6)}
 g.fillStyle='#fff3a2';g.font='bold 32px title';g.fillText('✦',tx-8,ty-a*93);g.globalAlpha=1}
 }
 for(let k=0;k<22;k++){let a=(k*.232+t/3500)%1;g.globalAlpha=Math.sin(a*Math.PI);g.fillStyle=k%2?c:'#ffefaf';g.fillRect(330+(k*137)%555+13*Math.sin(a*8+k),192-a*164,3+k%3,3+k%3)}g.globalAlpha=1
}
let last=0
function draw(t){if(t-last>(reduced?450:33)){last=t;for(let i=0;i<3;i++)paint(i,reduced?1100:t)}requestAnimationFrame(draw)}
render();setInterval(tick,250);requestAnimationFrame(draw)
if(!local) message('El navegador no permite guardar el progreso.')
else if(offline>60000)message('De vuelta · '+Math.floor(s.ore)+' IDL por recoger')

function fly(){
 if(reduced||!Element.prototype.animate)return
 const a=$('#claim').getBoundingClientRect(),b=$('#bank').getBoundingClientRect()
 for(let j=0;j<6;j++){
 let el=document.createElement('div');el.innerHTML=coin
 el.style.cssText='position:fixed;pointer-events:none;z-index:9;left:'+(a.left+a.width/2-13)+'px;top:'+(a.top+8)+'px'
 document.body.append(el)
 let x=b.left+b.width/2-a.left-a.width/2,y=b.top-a.top
 el.animate([{transform:'scale(.6)'},{transform:`translate(${x*.35+(j-3)*21}px,${y*.4-40}px)`},{transform:`translate(${x}px,${y}px) scale(.6)`,opacity:0}],{duration:560,delay:j*48,easing:'ease-in',fill:'both'}).onfinish=()=>el.remove()
 }
}

