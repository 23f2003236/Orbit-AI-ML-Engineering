"use strict";
// Render the inline callout block directing learners to the downloadable Python 3.13 Field Kit.
function fieldBlock(b){
 return '<div class="pathbox"><small>Field kit · Python 3.13</small><p>Extract once. From the folder with pyproject.toml run <code>uv sync --frozen --extra ops --extra data</code>. Follow README.md for service configuration, optional model weights and hardware. Use the packaged files together.</p><p><code>'+esc(b.cmd)+'</code></p><div class="tools"><button data-fieldkit>Download field kit ↓</button><button data-studio>Setup and assignments</button></div></div>';
}
// Open the Practice Studio modal summarizing timed exam history, coding tasks, and 10 portfolio tracks.
function v3home(){
 const history=state.reviews||{},due=ready.filter(k=>(state.pending[k]&2)||history[k]?.next<=Date.now());
 const answered=ready.filter(k=>history[k]),earned=answered.filter(k=>history[k].streak>=2);
 dialog('Practice studio','<div class="tools"><button data-fieldkit class="primary">Download field kit ↓</button><button data-exam="mix">Timed test · 10 questions</button>'+(due.length?'<button data-exam="retry">Review due · '+due.length+'</button>':'')+'<button data-drills>Interview prep</button></div><p>Reading and assessment are tracked separately. '+answered.length+' lessons tested in timed practice. '+earned.length+' passed on two or more scheduled attempts. Missed scenarios return here. Revisit missed definitions and oral answers through My Library → Retry. Correct answers return after 1, 3, 7, then 14 days. Closing a test discards that attempt.</p><details class="learner"><summary>First run and troubleshooting</summary><p>Extract the ZIP and open a terminal in the folder containing README.md. For the coding test, Python alone is enough. For the application install uv and run the following commands. The first setup needs internet for packages. Models and Docker services are optional.</p>'+codeBlock({lang:'powershell',code:'uv sync --frozen --extra ops --extra data\nuv run --frozen --no-sync python -m pytest -q\nuv run --frozen --no-sync python -m orbitdesk.policy --demo'})+'<p>Expect the regression line v5 (12, 0, 0). A missing orbitdesk module usually means the wrong interpreter or folder. Check the package location and read the first error in the install log.</p></details><div class="tools"><button data-coding>Tested coding tasks</button><button data-screens>Readiness assessment</button></div><h3>45-minute Python and SQL screen</h3><p>Open CHALLENGES.md in the kit for 30 additional Python, SQL and AI service tickets. For the scored screen, start a timer. Spend 25 minutes on the seven functions in candidates.py, 15 minutes on its three SQLite queries and five explaining a failure. Run <code>python verify.py</code>. The cases and reference key are local, so treat this as self-practice. Aim for ten passing tasks and one extra boundary test per function.</p><h3>10 portfolio assignments</h3><p>Choose one. Keep a README, test fixtures, a source diagram and a short recording of the failure and recovery. These briefs build on the reference modules. Score one point each for reproducibility, correct scope, measured baseline, failure recovery and an explained trade-off. A scope violation blocks sign-off.</p>'+V3TRACKS.map(([name,k,brief,fail,goal],i)=>'<details class="learner"><summary>'+pad2(i+1)+' · '+esc(name)+'</summary><p>'+esc(brief)+'</p><p><b>Break it. </b>'+esc(fail)+'</p><p><b>Evidence to present. </b>'+esc(goal)+'</p><div class="tools"><button data-visit="'+k+'">Open reference module ↗</button></div></details>').join('')+'<div class="tools"><button data-project="productstudio">Final release gate</button><button data-reviewwork>Portfolio review</button></div>');
}
// Active timed-test state and interval handle for the countdown clock.
let v3test=null,v3timer;
// Return a Fisher-Yates shuffled shallow copy so question/option orders never repeat predictably.
function shuffleV3(arr){
 const a=arr.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a;
}
// Launch a 10-question timed practice exam (mix, due retry, or single chapter) with 45s per item.
function examStart(id){
 let ks=id==='mix'?ready:id==='retry'?ready.filter(k=>(state.pending[k]&2)||state.reviews?.[k]?.next<=Date.now()):keysOf(byId(id));
 if(!ks.length){v3home();return}
 // Sample up to 10 lessons and randomize the two binary choices while recording the correct index.
 const items=shuffleV3(ks).slice(0,10).map(k=>{
   let q=CHECKS[k],a=shuffleV3([q[1],q[2]]);
   return {k,prompt:q[0],a,gold:a.indexOf(q[1]),why:q[3]};
 });
 v3test={items,id,deadline:Date.now()+items.length*45000};
 dialog('Timed practice','<p>45 seconds per scenario. Submit once. Unanswered questions count as missed. <b id="v3clock"></b></p>'+items.map(({prompt,a},i)=>'<section class="sheetRow"><h3>'+ (i+1)+' · '+esc(prompt)+'</h3>'+a.map((t,j)=>'<label style="display:block;padding:10px;cursor:pointer"><input type="radio" name="exam'+i+'" value="'+j+'"> '+esc(t)+'</label>').join('')+'</section>').join('')+'<div class="tools"><button data-finish class="primary">Submit for review</button></div>');
 // Start a 250 ms timer loop that auto-submits when the exam deadline expires.
 clearInterval(v3timer);
 const tick=()=>{const clock=$('#v3clock');if(!modal.open||!clock){clearInterval(v3timer);v3test=null;return}const left=Math.ceil((v3test.deadline-Date.now())/1000);if(left<=0)examEnd();else clock.textContent=left+' seconds left'};
 v3timer=setInterval(tick,250);tick();
}
// Grade all submitted exam answers, update spaced-repetition intervals, and display rationales.
function examEnd(){
 if(!v3test)return;
 clearInterval(v3timer);
 const {items,id}=v3test;v3test=null;let count=0;state.reviews=state.reviews||{};
 const body=items.map(({k,prompt,a,gold,why},i)=>{
   const chosen=$('input[name="exam'+i+'"]:checked'),ok=chosen&&+chosen.value===gold;
   const row=state.reviews[k]||{streak:0,next:0};
   // Advance spaced-repetition interval (1 -> 3 -> 7 -> 14 days) on correct recall, else reset to due.
   if(ok){
    count++;
    if(Date.now()>=row.next){row.streak++;row.next=Date.now()+86400000*[1,3,7,14][Math.min(row.streak-1,3)]}
    }else{row.streak=0;row.next=0}
   // Sync timed outcome with round-2 skill flags and lesson quiz score.
   recordSkill(k,1,!!ok);
   if(state.scores[k]?.[1]===0&&ok)state.scores[k][1]=1;
   state.reviews[k]=row;
   return '<section class="sheetRow"><h3>'+(ok?'Correct':'Review')+' · '+esc(prompt)+'</h3><p>Your answer · '+(chosen?esc(a[+chosen.value]):'Skipped')+'</p><p><b>'+esc(a[gold])+'</b> '+esc(why)+'</p>'+buttonList(k)+'</section>';
 }).join('');
 saveState();dialog('Result · '+count+' / '+items.length,'<div class="tools"><button data-studio>Practice studio</button><button data-exam="'+id+'">Try again</button></div>'+body);
}
// Clear any running exam timer when the dialog is dismissed manually.
modal.addEventListener('close',()=>{clearInterval(v3timer);v3test=null});
// Delegate clicks inside the Practice Studio and exam screens.
document.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return;
 const d=b.dataset;
 if('studio'in d)v3home();
 if('fieldkit'in d)v3download();
 if(d.exam)examStart(d.exam);
 if('finish'in d)examEnd();
});
