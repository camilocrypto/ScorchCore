// Reuse two tiny, softly lit sprites instead of blurring the whole canvas
// or allocating a gradient for each ember on every animation frame.
function glow(violet){
 const sprite=document.createElement('canvas');
 sprite.width=sprite.height=64;
 const brush=sprite.getContext('2d');
 if(!brush)return null;
 const light=brush.createRadialGradient(32,32,0,32,32,32);
 light.addColorStop(0,'#ffffff');
 light.addColorStop(.18,violet?'#fff5ff':'#fffbdc');
 light.addColorStop(.24,violet?'#e2adff':'#ffce66');
 light.addColorStop(.33,violet?'#b045ff86':'#ff6a0d88');
 light.addColorStop(.47,violet?'#982cff32':'#ff48002e');
 light.addColorStop(1,violet?'#982cff00':'#ff480000');
 brush.fillStyle=light;
 brush.fillRect(0,0,64,64);
 return sprite;
}

let gold, violet;
function drawEmbers(ctx,motes,count,t,w,h,gate){
 // Keep the phone artwork and the original portrait particles independent.
 if(gold===undefined){
   gold=glow(false);
   violet=glow(true);
 }
 if(!gold || !violet)return false;
 // The main canvas is capped at 1800 pixels. Keep the glow legible when
 // a big display scales that buffer up again, including on ultrawide screens.
 const unit=Math.min(2.4,Math.max(.9,Math.min(w,h)/960,w/2200));
 const drift=Math.min(.009*w,.016*h);
 const gateWidth=Math.max(1,gate.w), gateHeight=Math.max(1,gate.h);
 for(let i=0;i<count;i++){
   const p=motes[i], depth=(p.size-.5)/1.3;
   // A bright 2–3 px hot core and a tight halo. Each spark starts at the floor,
   // crosses the room in 7–13 seconds and fades before recycling.
   const duration=13-6*depth;
   const d=(p.y+t/duration)%1;
   const x=p.x*w+Math.sin(d*6+p.phase)*drift;
   const y=h*(.99-.98*d);
   const r=unit*(6.1+3.0*depth);
   const fade=Math.min(1,d*24,(1-d)*10);
   const flicker=.85+.15*Math.sin(t*5+p.phase);
   // Keep the center readable without hiding the sparks against the artwork.
   const distance=Math.hypot((x-gate.x)/gateWidth,(y-gate.y)/gateHeight);
   const focus=.62+.38*Math.min(1,Math.max(0,(distance-.4)*2));
   ctx.globalAlpha=fade*flicker*focus;
   ctx.drawImage(p.violet?violet:gold,x-r,y-r,2*r,2*r);
 }
 return true;
}


// ScorchCore landing-page adapter. Uses only the small Gachapon embers.
// The layer stays decorative and never captures pointer events.
const preference = "scorchcore.glowing-sparks.v1";
class ScorchGlowingSparks extends HTMLElement {
 connectedCallback() {
   if (this.dispose) return;
   const root=this.shadowRoot || this.attachShadow({mode:"open"});
   if(!root.firstChild)root.innerHTML='<style>:host{display:block;position:absolute;inset:0;overflow:hidden;pointer-events:none}canvas{display:block;width:100%;height:100%}</style><canvas aria-hidden="true"></canvas>';
   const canvas=root.querySelector("canvas");
   let ctx;try{ctx=canvas.getContext("2d")}catch{}
   if(!ctx)return;
   const control=this.closest("[data-sparks-scene]")?.querySelector("[data-toggle-sparks]");
   const motion=matchMedia("(prefers-reduced-motion: reduce)");
   let enabled=true;try{enabled=localStorage.getItem(preference)!=="off"}catch{}
   let animateAgainstPreference=false;
   const mayAnimate=()=>!motion.matches || animateAgainstPreference;
   const particles=Array.from({length:155},()=>({x:Math.random(),y:Math.random(),size:.5+Math.random()*1.3,phase:Math.random()*Math.PI*2,violet:Math.random()<.34}));
   let width=0,height=0,frame=0,last=0,elapsed=0,visible=!window.IntersectionObserver;
   const canShow=()=>enabled && !document.hidden && visible && width>0 && height>0;
   const canRun=()=>canShow() && mayAnimate();
   const clear=()=>ctx.clearRect(0,0,width,height);
   function paint(){
       clear();
       const narrow=width<580;
       const count=narrow?56:Math.min(155,Math.max(80,Math.round(width/9)));
       const focus={x:width*(narrow ? .5:.51),y:height*(narrow ? .53:.48),w:width*(narrow ? .28:.25),h:height*.24};
       ctx.save();
       ctx.globalCompositeOperation="lighter";
       drawEmbers(ctx,particles,count,elapsed,width,height,focus);
       ctx.restore();
   }
   function tick(now){
     frame=0;
     if(!canRun()){last=0;return}
     if(!last || now-last>=1000/30){
       elapsed+=last ? Math.min(.1,(now-last)/1000) : 0;
       last=now;
       paint();
     }
     frame=requestAnimationFrame(tick);
   }
   function sync(){
     if(control){
       control.hidden=false;
       const state=!enabled?"Off":mayAnimate()?"On":"Still";
       control.textContent="Glowing sparks: "+state;
       control.setAttribute("aria-pressed",String(enabled&&mayAnimate()));
       control.title=state==="Still"?"Motion is reduced. Click to animate the sparks for this visit.":"Toggle ambient glowing sparks";
     }
     if(canRun()){if(!frame)frame=requestAnimationFrame(tick);}
     else {if(frame)cancelAnimationFrame(frame);frame=0;last=0;if(canShow())paint();else clear();}
   }
   const toggle=()=>{
     if(motion.matches && !animateAgainstPreference) {
       enabled=true;
       animateAgainstPreference=true;
     } else {
       enabled=!enabled;
     }
     try{localStorage.setItem(preference,enabled?"on":"off")}catch{}
     sync();
   };
   const motionChange=()=>{animateAgainstPreference=false;sync();};
   const measure=()=>{
     width=this.clientWidth;height=this.clientHeight;
     const ratio=Math.min(window.devicePixelRatio||1,1.5,1700/Math.max(1,width,height));
     canvas.width=Math.round(width*ratio);canvas.height=Math.round(height*ratio);
     ctx.setTransform(ratio,0,0,ratio,0,0);
     sync();
   };
   const resize=window.ResizeObserver?new ResizeObserver(measure):null;
   resize?.observe(this);window.addEventListener("resize",measure);
   const observer=window.IntersectionObserver?new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync()},{threshold:0}):null;
   observer?.observe(this);
   control?.addEventListener("click",toggle);
   motion.addEventListener("change",motionChange);document.addEventListener("visibilitychange",sync);
   measure();
   this.dispose=()=>{
     if(frame)cancelAnimationFrame(frame);
     resize?.disconnect();observer?.disconnect();window.removeEventListener("resize",measure);
     control?.removeEventListener("click",toggle);
     motion.removeEventListener("change",motionChange);document.removeEventListener("visibilitychange",sync);
     clear();
   };
 }
 disconnectedCallback(){this.dispose?.();this.dispose=null;}
}
if(!customElements.get("scorch-glowing-sparks"))customElements.define("scorch-glowing-sparks",ScorchGlowingSparks);
