"use strict";
const motionPref=matchMedia('(prefers-reduced-motion: reduce)');
let paused=state.paused===undefined?motionPref.matches:state.paused;
const satellite=$('#satellite'),little=$('#smallmoon');
let anim=0,prevTime=0,elapsed=0;
function drawMotion(now){
 anim=0;if(paused||document.hidden)return;
 elapsed+=Math.min(50,now-prevTime);prevTime=now;
 const angle=elapsed*.00078-.70, c=Math.cos(angle),s=Math.sin(angle);
 satellite.setAttribute('cx',373+211*c+24*s);
 satellite.setAttribute('cy',365-94*c+52*s);
 satellite.setAttribute('r',26+4*s);
 satellite.style.opacity=(s<0&&Math.abs(c)<.53)?0:1;
 if(document.body.dataset.view==='home'&&scrollY<770){
   const a=elapsed*.00020+2.32, x=Math.cos(a),y=Math.sin(a);
   little.style.left=(59+49*x+1.7*y)+'%';
   little.style.top=(49-24*x+10.2*y)+'%';
   little.style.opacity=y<0&&Math.abs(x)<.41?'0':'1';
   little.style.transform='translate(-50%,-50%) scale('+(1+.27*y)+')';
 }
 anim=requestAnimationFrame(drawMotion);
}
function beginAnimation(){if(!anim&&!paused){prevTime=performance.now();anim=requestAnimationFrame(drawMotion)}}
document.addEventListener('visibilitychange',()=>{if(!document.hidden)beginAnimation()});
motionPref.addEventListener('change',e=>{if(e.matches&&!paused)toggleMotion()});
function initSky(){
 const particles=[];
 for(let i=0;i<115;i++){
  let x=Math.random()*100,y=Math.random()*100,sz=Math.random()*1.8+.5;
  particles.push('<i style="left:'+x+'%;top:'+y+'%;width:'+sz+'px;height:'+sz+'px;animation-delay:-'+(Math.random()*10)+'s;animation-duration:'+(3+Math.random()*5)+'s"></i>');
 }
 $('#stars').innerHTML=particles.join('');
 applyPrefs();beginAnimation();
}
