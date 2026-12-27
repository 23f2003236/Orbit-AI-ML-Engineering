"use strict";
// Render the interactive synthetic QueueWise ticket scorer widget inside lessons or guides.
function qwForm(){
 return '<section class="practice qwplay"><small>Local experiment · QueueWise qw-1</small><h3>Send a synthetic ticket through the model</h3><div class="qwfields"><label>Wait in minutes<input type="number" min="0" max="60" step="1" value="42" data-wait></label><label>Repeat contacts<input type="number" min="0" max="4" step="1" value="2" data-repeat></label></div><div class="tools"><button data-fixture="good">Reference case</button><button data-fixture="low">Short wait</button><button data-fixture="bad">Invalid input</button></div><div class="qwmeter"><i></i></div><p class="qwresult" aria-live="polite"></p><pre></pre><p>Runs in the browser using the fitted weights and cutoff. This illustrates the API contract without sending any data. Download the companion to run the Python server.</p></section>';
}
// Validate integer inputs, evaluate the fitted logistic regression weights, and update the meter + JSON preview.
function predictQW(el){
 const w=$('[data-wait]',el).valueAsNumber,r=$('[data-repeat]',el).valueAsNumber;
 // Enforce the same schema bounds as the Python FastAPI endpoint (0..60 min, 0..4 repeats).
 const valid=Number.isInteger(w)&&Number.isInteger(r)&&w>=0&&w<=60&&r>=0&&r<=4;
 // Standardize features around training midpoints (30, 2) and pass the logit through sigmoid.
 const [a,b,c]=QW.weights, logit=a+b*(w-30)/30+c*(r-2)/2,p=1/(1+Math.exp(-logit));
 $('.qwmeter i',el).style.width=valid?100*p+'%':'0%';
 $('.qwresult',el).textContent=valid?'Logit '+logit.toFixed(4)+' · Score '+p.toFixed(6)+' · Cutoff 0.15 · '+(p>=.15?'Review':'No review'):'422 · Use whole minutes from 0 to 60 and a repeat count from 0 to 4.';
 $('pre',el).textContent=valid?JSON.stringify({score:+p.toFixed(6),review:p>=.15,version:'qw-1'},null,2):'Validation failed before scoring.';
}
// Live-recompute predictions when numeric inputs change.
document.addEventListener('input',e=>{const p=e.target.closest('.qwplay');if(p)predictQW(p)});
// Handle preset fixture buttons, companion ZIP downloads, and opening the Level 6 guide modal.
document.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return;
 if(b.dataset.fixture){
  const box=b.closest('.qwplay'),[w,r]=({good:[42,2],low:[2,0],bad:[61,2]})[b.dataset.fixture];
  $('[data-wait]',box).value=w;$('[data-repeat]',box).value=r;predictQW(box);
 }
 if(b.hasAttribute('data-qwzip')){
  const a=document.createElement('a');a.download='QueueWise-Level-6.zip';
  a.href='assets/downloads/'+a.download;document.body.append(a);a.click();a.remove();
 }
 if(b.hasAttribute('data-qwguide'))qwGuide();
});
// Build the shared two-button toolbar linking to the Level 6 guide and ZIP download.
function qwNav(){
 return '<div class="tools"><button data-qwguide>Level 6 guide & files</button><button data-qwzip>Download QueueWise ↓</button></div>';
}
// Open the Level 6 QueueWise companion guide listing run commands and completion counts per L6 chapter.
function qwGuide(){
 const chs=DATA.chapters.filter(x=>x.level==='L6');
 let body='<small>Level 06 · Engineering, deployment & career</small><h3>From a trained model to a release decision</h3><p>QueueWise scores synthetic support tickets. Start by sending a case through the model below. Then run the local API, inspect its release files and decide whether its policy fits a team with 40 review slots.</p><div class="tools"><button class="primary" data-qwzip>Download QueueWise ↓</button><button data-visit="fastapi:0">Start chapter 39 →</button><button data-project="career">Final project →</button></div>'+qwForm();
 body+='<h3>Run the companion</h3><ol><li>Extract the ZIP. Open the QueueWise folder containing app.py and README.md. Use Python 3.13 in a fresh virtual environment.</li><li>Install the dependencies, then train and test with the commands below. The two local server adapters are covered by seven tests.</li><li>Visit http://127.0.0.1:8000/docs. Use POST /v1/predict with the supplied request.json. Stop the server with Ctrl+C.</li></ol>';
 body+=codeBlock({lang:'powershell',label:'From an activated Python 3.13 environment',code:'python -m pip install -r requirements-test.txt\npython model.py\npython -m unittest -v\npython capacity.py\npython -m uvicorn app:app --host 127.0.0.1 --port 8000'});
 body+='<p>Use synthetic inputs only. The teaching service has no login. Docker, Kubernetes, optional dashboards and cloud resources are separate exercises. You can finish the local project without a cloud account.</p><h3>Chapter route</h3>';
 for(const c of chs){
  const i=c.topics.filter((_,i)=>state.done[c.id+":"+i]).length;
  body+='<button class="rowlink" data-visit="'+c.id+':0"><small>'+chNum(c)+'</small><span>'+esc(c.name)+'</span><em>'+i+' / '+c.topics.length+' complete</em>↗</button>';
 }
 dialog('QueueWise · Level 6',body,DATA.levels[6]);predictQW($('.qwplay',modal));
}
