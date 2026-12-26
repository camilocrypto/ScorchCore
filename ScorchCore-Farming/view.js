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
 <small><i></i> ${'PARCELA'} 0${j+1} <span>NV. ${s.lv[i]}</span></small><h2>${names[i]}</h2>
 ${free?`<button class="send" onclick="picker(${i})">${icon('plus')} Enviar</button>`:`<button class="worker" onclick="manage(${i})">${crew[m].name} <span>›</span></button>`}
 </div>
 ${free?`<button class="add" aria-label="Asignar a ${names[i]}" onclick="picker(${i})">${icon('plus')}</button>`:`<button class="actor" aria-label="Gestionar ${crew[m].name}" onclick="manage(${i})"></button>
 <button class="action" id="plant${i}" onclick="act(${i})"></button>
 ${s.lv[i]<10&&!(s.plots[j])?`<button class="direct" onclick="preview(${i})" aria-label="Mejorar ${names[i]}">${icon('up')}</button>`:''}`}
 <div class="track"><div id="p${i}"></div></div></article>`
}
function row(i){
 const m=s.miners[i],busy=s.plots[i]
 return `<div class="line" style="--c:${colors[i]}"><button class="person" onclick="manage(${i})"><div class="box">${portrait(m)}</div><div>${m<0?'Puesto libre':crew[m].name}<sub>${names[i]} ${m<0?'':'· Nv. '+s.lv[i]+(boost(i)?' ★':'')}</sub></div></button>${m<0?`<button class="mini" onclick="picker(${i})">Enviar</button>`:busy||s.lv[i]>=10?`<button class="mini" onclick="manage(${i})">Ver</button>`:`<button class="mini" aria-label="Mejorar ${names[i]} por ${cost(i)} IDL" onclick="preview(${i})">${icon('up')} ${cost(i)} ${coin}</button>`}</div>`
}
function preview(i){
 const n=s.lv[i],val=yieldOf(i),next=val+1
 const c=cost(i),lack=c-s.cash
 pop('Mejorar '+names[i],`<div class="upgrade" style="--c:${colors[i]}">${portrait(s.miners[i])}<div><small>NIVEL ${n} → ${n+1}</small><h3>${val} → ${next} ${'por cosecha'}</h3></div></div>
 <div class="stat">Saldo actual <b>${s.cash} IDL</b></div><div class="stat">Costo de mejora <b>${c} IDL</b></div><div class="stat">${lack>0?'Te faltan':'Saldo restante'} <b>${Math.abs(lack)} IDL</b></div>`+(lack>0?button('Volver a la granja','dialog.close();home()'):button('Confirmar mejora','level('+i+')'))+button('Cancelar','dialog.close()','alt'))
}
function render(){
 soundView();document.body.classList.add('farm')
 $('nav').innerHTML=`<button class="selected" onclick="home()">${icon('plant')} Granja</button><button onclick="picker(null)">${icon('users')} CoreMiners</button><button onclick="guide()">${icon('bag')} Guía</button>`
 let idx=[0,1,2],active=idx.filter(i=>s.miners[i]>=0).length
 $('#intro').innerHTML=`<h1>${'Granja'}</h1><div class="status">${icon('plant')} ${active+' / 3 parcelas'}</div>`
 $('#levels').innerHTML=idx.map(tile).join('')
 $('#side').innerHTML=(mission())+`<section class="team"><div class="head"><h3>${'Cultivadores'}</h3><small>${active} / 3</small></div>${idx.map(row).join('')}<button class="pool" onclick="picker(null)">${icon('users')} Ver los 63 CoreMiners <span>›</span></button></section>`
 tick()
}

function mission(){let [n,req,r]=orders[s.order%4],ok=req.every((q,i)=>s.stock[i]>=q)
 return `<section class="vault mission"><div class="head"><small>MISIÓN ${s.order+1}</small><strong>${coin} +${r} IDL</strong></div><h3>${n}</h3><div class="stock">${s.stock.map((v,j)=>`<div style="color:${colors[j]}">${['Trigo','Loto','Hongo'][j]} <b>${v} / ${req[j]||'–'}</b></div>`).join('')}</div><button class="primary" onclick="deliver()">${ok?'Entregar cosecha':'Ver misión'}</button></section>`}
function tick(){
 $('#balance').textContent=s.cash.toLocaleString('es-CL')
 for(let i=0;i<3;i++){
 let bar=$('#p'+i),p=s.plots[i],btn=$('#plant'+i)
 if(btn){let left=p?Math.max(0,Math.ceil((p.end-now())/1000)):0
 let text=!p?'Sembrar':!left?'Cosechar +'+yieldOf(i):p.water?'Crece · '+left+'s':'Regar · '+left+'s'
 btn.classList.toggle('ripe',!!p&&!left);if(btn.textContent!==text)btn.textContent=text
 bar.style.width=(p?Math.min(100,100*(1-(p.end-now())/p.d)):0)+'%'
 }}
}
function reward(n){beep(680,1.6);message('+'+n+' IDL al saldo');if(!reduced)$('#bank').animate([{transform:'scale(1.16)',background:'#804916'},{}],450)}
function level(i){if(upgrade(i)){dialog.close();beep(490,2);message(names[i]+' · Nivel '+s.lv[i]);render()}else preview(i)}
function act(i){let t=crop(i);if(t){render();beep(t.startsWith('+')?750:350);message(t)}else manage(i)}
function deliver(){let n=order();if(n){reward(n);render()}else{let [name,req]=orders[s.order%4];pop(name,'<p>Para completar el pedido aún necesitas</p>'+req.map((v,j)=>v>s.stock[j]?button((v-s.stock[j])+' × '+names[j],'manage('+(j)+')','alt'):'').join('')+'<p>Asigna un CoreMiner. Pulsa Sembrar, riega una vez para acelerar el cultivo y cosecha al madurar. La entrega consume solo lo solicitado.</p>')}}
const button=(t,f,cl='')=>`<button class="primary ${cl}" onclick="${f}">${t}</button>`
function pop(title,html){dialog.innerHTML=`<div class="head"><h3>${title}</h3><button class="close" aria-label="Cerrar" onclick="dialog.close()">${icon('close')}</button></div>${html}`;if(!dialog.open)dialog.showModal();dialog.scrollTop=0}
function manage(i){let m=s.miners[i];if(m<0)return picker(i)
 let p=s.plots[i],locked=!!p
 pop(names[i]+' · Nv. '+s.lv[i],`<div class="profile">${portrait(m)}<div>${crew[m].name}<sub>${types[crew[m].nature]} ${boost(i)?'· ★ Afinidad':''}</sub></div></div>
 <p>${yieldOf(i)+' unidades por cosecha · '+Math.ceil(duration(i)/1000)+' s sin riego'}.</p>`+
 (locked?'<p>Este CoreMiner cuida el cultivo hasta que lo coseches. El riego acelera el crecimiento una vez por siembra.</p>'+button('Volver a la parcela','dialog.close()'):
 (s.lv[i]<10?button('Mejorar por '+cost(i)+' IDL','preview('+i+')'):'Nivel máximo')+button('Cambiar CoreMiner','picker('+i+')','alt')+button('Retirar del puesto','place('+i+',-1)','alt')))}
function picker(i){
 let all=i===null
 pop(all?'CoreMiners · 63':'Enviar a '+names[i],(all?'<p>Cada CoreMiner puede ocupar un solo puesto.</p>':`<p>★ ${affinities[i].map(k=>types[k]).join(' · ')}<br>${'30% menos tiempo y +1 por cosecha'}</p>`)+`<div class="filters"><select id="type" aria-label="Clase" onchange="list(${i})"><option value="">Todas las clases</option>${Object.entries(types).map(([k,v])=>`<option value="${k}">${v}</option>`).join('')}</select><input id="search" placeholder="Buscar por nombre" aria-label="Nombre" oninput="list(${i})"></div><div id="list"></div>`)
 list(i)
}
function list(i){let a=$('#type').value,q=$('#search').value.toLowerCase(),all=i===null
 let score=m=>(s.miners.includes(m)?0:10)+(!all&&boost(i,m)?2:0)+(m%7)/10
 $('#list').innerHTML=crew.map((_,m)=>m).filter(m=>(!a||crew[m].nature===a)&&crew[m].name.toLowerCase().includes(q)).sort((a,b)=>score(b)-score(a)).map(m=>{
 let k=s.miners.indexOf(m),fav=!all&&boost(i,m)
 return `<button class="candidate" onclick="${k>=0?'inspect('+k+')':all?'whereTo('+m+')':'place('+i+','+m+')'}">${portrait(m)}<div>${crew[m].name}<sub>${types[crew[m].nature]} ${fav?'★':''}</sub></div><strong>${k>=0?names[k]:all?'Enviar ›':'Enviar ›'}</strong></button>`}).join('')||'<p>No hay coincidencias.</p>'}
function inspect(i){home();manage(i)}
function whereTo(m){pop(crew[m].name,'<p>Elige un puesto libre. Si todos están ocupados, retira un CoreMiner desde su puesto.</p>'+names.map((n,i)=>s.miners[i]<0?button((boost(i,m)?'★ ':'')+n,'place('+i+','+m+')','alt'):'').join(''))}
function place(i,m){if(!assign(i,m))return;dialog.close();arrival[i]=performance.now();home();message(m<0?'Puesto libre':crew[m].name+' → '+names[i])}
function guide(){pop('ScorchCore · Farming',`<p>Asigna un cultivador, siembra y cosecha. El riego acelera el cultivo. Entrega pedidos para obtener IDL.</p><p>★ La afinidad mejora el rendimiento. Usa IDL para subir de nivel.</p><p>IDL simulado. El progreso se guarda en este navegador.</p>`+button('Volver','dialog.close()'))}

const cache={}
function frame(g,m,action,k,x,y,w){
 let path=action?'motion/'+crew[m].id+'.webp':'petit/'+crew[m].id+'-walk.webp'
 let im=cache[path]
 if(!im){im=cache[path]=new Image();im.src=path}
 let aspect=Math.min(1.45,Math.max(.92,4*g.canvas.clientHeight/g.canvas.clientWidth));if(!im.naturalWidth){g.save();g.font='bold 58px sans-serif';g.textAlign='center';g.fillStyle='#fff5db';g.shadowColor='#291230';g.shadowBlur=15;g.fillText(crew[m].name.split(' ').map(v=>v[0]).join('').slice(0,2),x,y-45);g.restore();return}g.drawImage(im,k%4*144,Math.floor(k/4)*144,144,144,x-w*aspect/2,y-w*.89,w*aspect,w)
}
function glow(g,x,y,r,c){let h=g.createRadialGradient(x,y,0,x,y,r);h.addColorStop(0,c);h.addColorStop(1,c+'00');g.fillStyle=h;g.fillRect(x-r,y-r,r*2,r*2)}
function grow(g,i,u,t){
 for(let k=0;k<5;k++){let x=598+k*58,y=165-10*(k%2)
 g.save();g.translate(x,y);g.fillStyle='#39201c';g.fillRect(-20,0,40,7)
 if(u>0){let c=colors[i];g.scale(.34+.9*u,.25+.75*u);g.rotate(.06*Math.sin(t/370+k));g.fillStyle='#95cf49';g.fillRect(-4,-61,8,61)
 for(let z of [-1,1]){g.save();g.scale(z,1);g.fillStyle='#469343';g.fillRect(1,-32,15,10);g.fillStyle='#a4ef54';g.fillRect(11,-40,12,10);g.restore()}
 g.fillStyle=c
 if(i===0){for(let l=0;l<4;l++){g.fillStyle=l%2?'#ffb122':'#fff28a';g.fillRect(-11,-50-l*10,10,8);g.fillRect(0,-55-l*10,10,8)}}
 if(i===1){for(let n=-2;n<3;n++){g.save();g.translate(0,-54);g.rotate(n*.65);g.fillStyle=n%2?'#00bddd':'#80fff9';g.fillRect(-6,-27,12,27);g.restore()}g.fillStyle='#fffdbc';g.fillRect(-7,-62,14,10)}
 if(i===2){g.fillStyle='#f6cfff';g.fillRect(-8,-54,16,54);g.fillStyle='#8e32de';g.fillRect(-25,-59,50,21);g.fillStyle='#d76afa';g.fillRect(-17,-68,34,17);g.fillStyle='white';g.fillRect(-12,-58,7,7);g.fillRect(6,-52,6,6)}
 if(u===1)glow(g,0,-55,55,c)}
 g.restore()}}
function paint(i,t){
 let g=$('#cv'+i).getContext('2d'),m=s.miners[i],j=i%3,c=colors[i],v=(t/1400+j*.27)%1
 g.clearRect(0,0,900,224);g.imageSmoothingEnabled=false
 let p=s.plots[j],u=!p?0:Math.min(1,1-(p.end-now())/p.d)
 grow(g,i,u,t)
 if(m<0)return
 let enter=reduced?1:Math.min(1,Math.max(0,(t-(arrival[i]??-5000))/1150)),x=(456)-280*(1-enter)**2,y=(184)
 g.fillStyle='#100a1c99';g.beginPath();g.ellipse(x,y,75,12,0,0,Math.PI*2);g.fill()
 let move=enter<1,hit=!move&&v<.68&&(p&&u<1)
 frame(g,m,hit,hit?Math.floor(v/.68*16):Math.floor(t/(move?110:230))%4,x+(hit?14*Math.sin(v*4.6):0),y,171)
 if(move||reduced)return
 if(p&&u<1){for(let n=0;n<12;n++){let a=(n/12+t/1100)%1;g.fillStyle=p.water?'#82f6ff':c;g.fillRect(517+a*200,130+37*a-75*Math.sin(a*Math.PI)+n%4*6,5,6)}}
 for(let k=0;k<22;k++){let a=(k*.232+t/3500)%1;g.globalAlpha=Math.sin(a*Math.PI);g.fillStyle=k%2?c:'#ffefaf';g.fillRect(330+(k*137)%555+13*Math.sin(a*8+k),192-a*164,3+k%3,3+k%3)}g.globalAlpha=1
}
let last=0
function draw(t){if(t-last>(reduced?450:33)){last=t;for(let i=0;i<3;i++)paint(i,reduced?1100:t)}requestAnimationFrame(draw)}
render();setInterval(tick,250);requestAnimationFrame(draw)
if(!local) message('El navegador no permite guardar el progreso.')
