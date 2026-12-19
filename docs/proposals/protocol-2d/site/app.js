import {miners} from './petit.js';
import {copy} from './copy.js';

const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const icon=id=>`<svg aria-hidden="true"><use href="#${id}"/></svg>`;
const keys=['mech','aqua','beast','plant','bird','bug','reptile','dawn','dusk'];
const tones=['#ff8e48','#65d9ff','#ffbc56','#98ed88','#f89cec','#ff8775','#cfa8fe','#ffe08b','#a4b3ff'];
const steps=['input-ice-chamber','alchemical-forge-core','vessel','petit-seal'];
const motion=matchMedia('(prefers-reduced-motion: reduce)');
const modal=$('#modal'),screen=$('#screen'),langButton=$('#language');
let active='mech',choice='mech',stage=-1,t,lang,token=0,unit=null;
const name=id=>t.names[keys.indexOf(id)],color=id=>tones[keys.indexOf(id)];
const group=id=>miners.filter(m=>m.group===id);
const selectedByClass=new Map();
const num=m=>'#'+String(m.number).padStart(3,'0');
const tagline=s=>`<div class="kicker center"><i></i>${s}<i></i></div>`;
const btn=(id,label,type='brass',symbol='')=>`<button id="${id}" class="btn ${type}">${symbol?icon(symbol):''}<span>${label}</span></button>`;
function setOpen(button,open){
 const region=document.getElementById(button.getAttribute('aria-controls'));
 if(button.id==='burger'){
   region.classList.toggle('open',open);
   button.querySelector('use').setAttribute('href',open?'#close':'#menu');
 }else region.hidden=!open;
 button.setAttribute('aria-expanded',String(open));
}
function escapeMenus(){
 const opened=['#language','#learn','#burger'].map($).find(b=>b.getAttribute('aria-expanded')==='true');
 if(opened){setOpen(opened,false);opened.focus()}
}
const hideMenus=()=>[$('#learn'),langButton,$('#burger')].forEach(el=>setOpen(el,false));
for(const b of [$('#learn'),langButton,$('#burger')])b.onclick=()=>{
 const on=b.getAttribute('aria-expanded')!=='true';
 if(b.id==='learn')setOpen(langButton,false);else hideMenus();
 setOpen(b,on);
};
document.addEventListener('click',e=>{if(!e.composedPath().includes($('header'))||e.target.closest('header a'))hideMenus()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!modal.open)escapeMenus()});
document.addEventListener('focusin',e=>{if(!e.target.closest('header'))hideMenus()});
function navLocation(){
 const lim=window.innerHeight*.44;let selected='home';
 for(const s of ['miners','survivor','early'])if($('#'+s).getBoundingClientRect().top<lim)selected=s;
 $$('#mainnav>a').forEach(a=>{a.classList.toggle('active',a.hash==='#'+selected);if(a.classList.contains('active'))a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')});
}
addEventListener('scroll',navLocation,{passive:true});
addEventListener('resize',()=>{navLocation();if(innerWidth>950)setOpen($('#burger'),false)});
function showStage(index){
 stage=index;
 $$('.station').forEach((b,i)=>b.setAttribute('aria-expanded',String(stage===i)));
 const block=$('#stageInfo');block.hidden=index===-1;
 if(index<0){block.replaceChildren();return}
 block.innerHTML=`<p>${t.stages[index][2]}</p>`+(index===3?`<a class="btn brass small" href="#miners">${t.all}</a>`:btn('explore',t.try,'brass small','hammer'));
 if(index!==3)$('#explore').onclick=()=>startForge(active);
}
function buildPath(){
 $('#path').innerHTML=t.stages.map(([a,b],i)=>`<button class="station" aria-controls="stageInfo" aria-expanded="false"><img src="art/${steps[i]}.webp" alt=""><span><b>${a}</b><small>${b}${icon('down')}</small></span></button>`).join('');
 $$('.station').forEach((b,i)=>b.onclick=()=>{showStage(i===stage?-1:i);
 if(stage!==-1)$('#stageInfo').scrollIntoView({block:'nearest',behavior:motion.matches?'instant':'smooth'})});
 showStage(stage);
}
function classButtons(el,selected,callback){
 el.innerHTML=keys.map(id=>`<button class="seal" data-key="${id}" aria-pressed="${id===selected}" style="--tone:${color(id)}"><img src="art/${id}.webp" alt="" width="46" height="46">${name(id)}</button>`).join('');
 for(const b of el.children){
  b.onclick=()=>{
   for(const other of el.children)other.setAttribute('aria-pressed',String(other===b));
   callback(b.dataset.key);
   if(el.scrollWidth>el.clientWidth)el.scrollTo({left:b.offsetLeft-el.clientWidth/2+b.offsetWidth/2,behavior:motion.matches?'instant':'smooth'});
  };
 }
}
// Each transparent sheet holds eight game frames in two rows.
function sprite(m){
 return `<span class="sprite" aria-hidden="true" style="--sheet:url('sprites/${m.id}-walk.webp')"></span>`;
}
function crest(id,m){
 return `<div class="crest" aria-hidden="true">
   <div class="astrolabe"><i></i><i></i><i></i><i></i></div>
   ${sprite(m)}
   <span class="crest-badge"><img src="art/${id}.webp" alt=""></span>
 </div>`;
}
function listClass(id){
 active=id;
 const outcomes=$('#outcomes');
 outcomes.style.setProperty('--tone',color(id));
 const candidates=group(id);
 const first=selectedByClass.get(id)??candidates[0];
 const paths=candidates.map((_,i)=>{
   const y=20+40*i;
   return `<path d="M0 ${140+(i-3)*10} C88 ${140+(i-3)*10} 76 ${y} 181 ${y} L200 ${y}"/>`;
 }).join('');
 outcomes.innerHTML=`<div class="class-detail" aria-live="polite"></div>
  <svg class="veins" viewBox="0 0 200 280" preserveAspectRatio="none" aria-hidden="true">${paths}</svg>
  <ul class="names">${candidates.map(m=>`<li><button type="button" aria-pressed="false">
   <span class="node"></span>${sprite(m)}<span>${m.name}</span>
  </button></li>`).join('')}</ul>`;
 const controls=$$('.names button');
 const lines=$$('.veins path');
 function pick(m){
   selectedByClass.set(id,m);
   controls.forEach((b,i)=>{
    const selected=candidates[i]===m;
    b.setAttribute('aria-pressed',String(selected));
    lines[i].classList.toggle('lit',selected);
   });
   $('.class-detail').innerHTML=crest(id,m)+`<h3>${m.name}<small>${name(id)} · Petit · ${num(m)}</small></h3>`;
 }
 controls.forEach((b,i)=>b.onclick=()=>pick(candidates[i]));
 pick(first);
 $('#tryClass').innerHTML=icon('hammer')+'<span>'+t.tryClass.replace('{name}',name(id))+'</span>';
}
function buildCollection(){
 classButtons($('#classes'),active,listClass);
 listClass(active);
 const tab=$('#classes [aria-pressed=true]');
 $('#classes').scrollLeft=tab.offsetLeft-$('#classes').clientWidth/2+tab.offsetWidth/2;
}
function changeLanguage(code,save){
 lang=code;t=copy[lang];
 document.documentElement.lang=lang;
 document.title=lang==='es'?'ScorchCore Protocol · La forja elemental':'ScorchCore Protocol · The Elemental Forge';
 $('#locale').textContent=lang.toUpperCase();
 $$('[data-locale]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.locale===lang)));
 $$('[data-t]').forEach(el=>el.textContent=t[el.dataset.t]);
 $('.stone').setAttribute('aria-label',t.try);
 $('.journey').setAttribute('aria-label',t.stages[1][1]);
 $('#classes').setAttribute('aria-label',t.choose);
 $('#closeModal').setAttribute('aria-label',t.close);
 $('#answers').innerHTML=t.questions.map(([q,a])=>`<details><summary>${q}${icon('plus')}</summary><p>${a}</p></details>`).join('');
 buildPath();buildCollection();navLocation();hideMenus();
 if(save)try{localStorage.setItem('scp.lang',lang)}catch{}
}


function openModal(){
 hideMenus();token++;
 if(!modal.open)modal.showModal();
 modal.scrollTop=0;
 $('#closeModal').focus({preventScroll:true});
}
function startForge(id='mech'){
 choice=id;
 openModal();
 screen.innerHTML=tagline(t.demo)+`<h2 id="dt">${t.classTitle}</h2>
 <p>${t.introDemo}</p>
 <div class="visual"><img class="still" src="art/egg.webp" alt=""><img class="stoneSeal" alt=""></div>
 <div class="classes" id="sampleClasses" role="group" aria-label="${t.choose}"></div>
 ${btn('transmute',t.transmute,'primary','hammer')}
 <div id="status" role="status" aria-live="polite" hidden></div>
 <small class="micro">${t.sample}</small>`;
 function select(k){
  choice=k;$('#screen .visual').style.setProperty('--tone',color(k));
  $('.stoneSeal').src='art/'+k+'.webp';
 }
 classButtons($('#sampleClasses'),choice,select);select(choice);
 $('#transmute').onclick=()=>reveal();
}
function reveal(){
 const current=++token;
 const options=group(choice).filter(m=>m!==unit);
 unit=options[Math.floor(Math.random()*options.length)];
 const portrait=new Image();portrait.src="sprites/"+unit.id+"-walk.webp";

 $('#transmute').hidden=true;$('#status').hidden=false;$('#status').textContent=t.loading;
 $$('#sampleClasses button').forEach(b=>b.disabled=true);
 $('#screen .visual').classList.add('making');
 const delayed=(callback,duration)=>setTimeout(()=>{if(token===current&&modal.open)callback()},motion.matches?duration*.16:duration);
 delayed(()=>{$('#status').textContent=t.opening},850);
 delayed(showResult,1610);
}
function showResult(){
 modal.scrollTop=0;
 screen.innerHTML=tagline(t.awake)+
 `<div class="reveal" style="--tone:${color(choice)}">
   ${crest(choice,unit)}
   <h2 id="dt" aria-live="polite">${unit.name}</h2>
   <p>${name(choice)} · Petit · ${num(unit)}</p>
  </div>
  <div class="actions">${btn('repeat',t.again,'primary','hammer')}${btn('goTo',t.all)}</div>
  <small class="micro">${t.demoInfo}</small>`;
 $('#repeat').onclick=()=>startForge(choice);
 $('#goTo').onclick=()=>{
   active=choice;selectedByClass.set(choice,unit);buildCollection();modal.close();
   $('#miners').scrollIntoView({block:'start'});
   $('#classes [aria-pressed=true]').focus({preventScroll:true});
 };
 $('#closeModal').focus({preventScroll:true});
}
modal.addEventListener('close',()=>{token++;screen.replaceChildren()});
modal.addEventListener('click',e=>{if(e.target===modal)modal.close()});
$('#closeModal').onclick=()=>modal.close();
$$('[data-forge]').forEach(b=>b.onclick=()=>startForge(active));
$('#tryClass').onclick=()=>startForge(active);
$$('[data-locale]').forEach(b=>b.onclick=()=>{changeLanguage(b.dataset.locale,true);langButton.focus({preventScroll:true})});
let start='en';try{if(localStorage.getItem('scp.lang')==='es')start='es'}catch{}
changeLanguage(start,false);
$('#squad').innerHTML=['serene-flow','tenacious-tracker','sharp-thorn'].map(id=>sprite(miners.find(m=>m.id===id))).join('');
const rnd=(lo,hi)=>Math.floor(lo+Math.random()*(hi-lo));
$('#embers').innerHTML=Array.from({length:40},()=>`<i style="--x:${rnd(36,97)}%;--bottom:${rnd(0,54)}%;--size:${rnd(1,4)}px;--speed:${rnd(5,13)}s;--delay:-${rnd(1,12)}s;--drift:${rnd(-60,42)}px"></i>`).join('');

