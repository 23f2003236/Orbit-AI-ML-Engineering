"use strict";
// Respect OS prefers-reduced-motion unless the user explicitly toggled motion state.
const motionPref=matchMedia('(prefers-reduced-motion: reduce)');
let paused=state.paused===undefined?motionPref.matches:state.paused;
// Cache orbital SVG/DOM nodes and frame loop timing accumulators.
const satellite=$('#satellite'),little=$('#smallmoon');
let anim=0,prevTime=0,elapsed=0;
// Advance orbital ellipse coordinates per animation frame while visible and unpaused.
function drawMotion(now){
 anim=0;if(paused||document.hidden)return;
 // Clamp frame deltas to 50 ms so tab switches do not cause abrupt position jumps.
 elapsed+=Math.min(50,now-prevTime);prevTime=now;
 // Compute foreground satellite ellipse position, apparent depth radius, and back-side occlusion.
 const angle=elapsed*.00078-.70, c=Math.cos(angle),s=Math.sin(angle);
 satellite.setAttribute('cx',373+211*c+24*s);
 satellite.setAttribute('cy',365-94*c+52*s);
 satellite.setAttribute('r',26+4*s);
 satellite.style.opacity=(s<0&&Math.abs(c)<.53)?0:1;
 // Animate the secondary moon only while the hero section on the home view is near the viewport.
 if(document.body.dataset.view==='home'&&scrollY<770){
   const a=elapsed*.00020+2.32, x=Math.cos(a),y=Math.sin(a);
   little.style.left=(59+49*x+1.7*y)+'%';
   little.style.top=(49-24*x+10.2*y)+'%';
   little.style.opacity=y<0&&Math.abs(x)<.41?'0':'1';
   little.style.transform='translate(-50%,-50%) scale('+(1+.27*y)+')';
 }
 anim=requestAnimationFrame(drawMotion);
}
// Schedule the animation loop once when active and unpaused.
function beginAnimation(){if(!anim&&!paused){prevTime=performance.now();anim=requestAnimationFrame(drawMotion)}}
// Resume motion smoothly when the browser tab becomes visible again or OS motion changes.
document.addEventListener('visibilitychange',()=>{if(!document.hidden)beginAnimation()});
motionPref.addEventListener('change',e=>{if(e.matches&&!paused)toggleMotion()});
// Populate randomized twinkling background star nodes, apply saved preferences, and start orbiting.
function initSky(){
 const particles=[];
 for(let i=0;i<115;i++){
  let x=Math.random()*100,y=Math.random()*100,sz=Math.random()*1.8+.5;
  particles.push('<i style="left:'+x+'%;top:'+y+'%;width:'+sz+'px;height:'+sz+'px;animation-delay:-'+(Math.random()*10)+'s;animation-duration:'+(3+Math.random()*5)+'s"></i>');
 }
 $('#stars').innerHTML=particles.join('');
 applyPrefs();beginAnimation();
}
