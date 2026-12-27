"use strict";
// Open the 10-point portfolio readiness checklist modal and sync checkbox state.
function evidenceReview(){
 dialog('Portfolio review',hubNav()+'<p>Use a project you actually built. Tick a requirement only when you can show the evidence. This local checklist is a study aid, not an employer assessment.</p><div class="studyTotal"><strong id="gateCount"></strong><div class="bar"><i id="gateProgress"></i></div></div>'+gates.map(([title,desc,k],i)=>'<section class="sheetRow"><label class="gate"><input type="checkbox" data-gate="'+i+'" '+(state.evidence?.[i]?'checked':'')+'>'+esc(title)+'</label><p>'+esc(desc)+'</p><div class="tools"><button data-visit="'+k+'">Review · '+esc(topicName(k))+' ↗</button></div></section>').join(''));
 paintGates();
}
// Update checked portfolio gate counter and percentage bar width.
function paintGates(){
 const n=$$('[data-gate]:checked').length;
 $('#gateCount').textContent=n+' / 10 evidence items ready';
 $('#gateProgress').style.width=n*10+'%';
}
// Persist portfolio evidence checkboxes and open the checklist modal from any [data-reviewwork] button.
document.addEventListener('change',e=>{
 if(!e.target.matches('[data-gate]'))return;
 state.evidence=state.evidence||{};state.evidence[e.target.dataset.gate]=e.target.checked;
 saveState();paintGates();
});
document.addEventListener('click',e=>{if(e.target.closest('[data-reviewwork]'))evidenceReview()});

// Shared navigation strip rendered across study modals (plans, concepts, cheat sheets, interviews, studio).
function hubNav(){
 return '<div class="tools hubnav"><button data-track>'+ico('path')+' Study plans</button><button data-concepts>'+ico('layers')+' 160 concepts</button><button data-sheets>'+ico('file')+' Cheat sheets</button><button data-drills>'+ico('target')+' Interview prep</button><button data-project="serving">'+ico('cube')+' PolicyDesk</button><button data-studio>'+ico('beaker')+' Practice studio</button></div>';
}
// Render the collapsible chapter orientation panel with prerequisite review links.
function chapterIntro(c){
 const a=INTRO[c.id];
 return '<details class="learner" open><summary>Before you start</summary><p>'+esc(a[0])+'</p><p><b>Try this. </b>'+esc(a[1])+'</p><div class="tools">'+(a[3]?[a[3],a[4]].map(k=>'<button data-visit="'+k+'">Review '+esc(topicName(k))+'</button>').join(''):'')+'<button data-sheet="'+c.id+'">'+ico('file')+' Cheat sheet</button><button data-exam="'+c.id+'">Timed practice</button><button data-track>Study plans</button></div></details>';
}
// Render the plain-English summary card at the top of each lesson, plus the starter slider on python:0.
function lessonIntro(k){
 const [id,i]=k.split(':'),a=INTRO[id];
 const prev=+i?id+':'+(+i-1):a[3];
 const walk=k==='python:0'?starter():'';
 return '<section class="learner"><span class="kicker">In plain English</span><p>'+esc(DEFS[k])+'</p>'+(!+i?'<p>'+esc(a[0])+'</p>':'')+walk+'<div class="tools">'+(prev?'<button data-visit="'+prev+'">Review · '+esc(topicName(prev))+'</button>':'<button data-track>Start from zero</button>')+'<button data-sheet="'+id+'">'+ico('file')+' Chapter cheat sheet</button></div></section>';
}
// Interactive beginner trace widget showing how changing `tickets` updates `tickets * 4` on `python:0`.
function starter(){
 return '<details class="firstSteps"><summary>My first 10 minutes · no setup needed</summary><p>A program is text that a computer can follow. Read the three lines top to bottom. The equals sign stores a result under a name. The last line displays it. Before moving the slider, predict what happens if you change the number of tickets to five.</p><label>Tickets <input type="range" min="0" max="10" value="3" data-tickets></label><pre data-trace>tickets = 3\nminutes = tickets * 4\nprint(minutes)   # 12</pre><p>The slider illustrates this one calculation. To run real Python, create a plain text file named hello.py, copy the three lines and open a terminal in that folder. With Python installed, type <code>python hello.py</code> or <code>py hello.py</code> on Windows. The terminal is the window where you enter commands. A line starting with &gt;&gt;&gt; means you are inside Python. Type <code>exit()</code> to return to the terminal.</p><p>If the file cannot be found, check the folder and make sure the filename does not end in .txt. If Python itself is missing, follow the installation steps below. Change the multiplier from four to six and check the new answer by hand.</p></details>';
}
// Re-render the live Python snippet trace whenever the beginner ticket slider moves.
document.addEventListener('input',e=>{
 if(e.target.matches('[data-tickets]')){
  let n=+e.target.value;
  $('[data-trace]',e.target.closest('.firstSteps')).textContent='tickets = '+n+'\nminutes = tickets * 4\nprint(minutes)   # '+4*n;
 }
});
// Open the role-aware study plan modal (AI / GenAI Engineer vs ML Engineer) expanding the next incomplete milestone.
function plan(){
 const ml=state.role==='ml';
 let body=pathButtons()+progressSummary()+'<p>Both paths share five foundation milestones. Switch anytime without losing lesson progress. '+(ml?'Compare, diagnose and deploy predictive models.':'Build and evaluate retrieval and agent services.')+'</p>';
 const milestones=rolePaths[state.role];
 const pending=milestones.find(t=>t[3].split(' ').some(k=>!state.done[k]));
 for(const row of milestones){
  const [num,title,desc,keys,test]=row;
  const ks=keys.split(' '),next=ks.find(k=>!state.done[k]);
  body+='<details class="milestone" '+(row===pending?'open':'')+'><summary>'+num+' · '+title+' · '+completed(ks)+'/'+ks.length+'</summary><p>'+desc+'</p><div class="tools"><button class="primary" data-visit="'+(next||ks[0])+'">'+(next?'Next · '+esc(topicName(next)):'Review milestone')+' →</button></div><div class="trackRows">'+ks.map(buttonList).join('')+'</div><p><b>Ready to move on?</b> '+test+'</p></details>';
 }
 dialog(ml?'ML Engineer study plan':'AI / GenAI Engineer study plan',body+buildList()+'<div class="tools"><button data-project="'+(ml?'career':'serving')+'">'+(ml?'QueueWise':'PolicyDesk')+' →</button><button data-reviewwork>Portfolio review</button><button data-road>All levels</button></div>');
}
// Show all 78 chapters grouped by level for quick cheat-sheet navigation.
function sheets(){
 dialog('Chapter cheat sheets',hubNav()+DATA.levels.map((lv,i)=>'<h3>'+lv.num+' · '+esc(lv.name)+'</h3>'+listOf(i).map(c=>'<button class="rowlink" data-sheet="'+c.id+'">'+mark(c)+'<small>'+chNum(c)+'</small><span>'+esc(c.name)+'</span>↗</button>').join('')).join(''));
}
// Render a compact chapter summary cheat sheet containing definitions and expandable scenario recall checks.
function sheet(id){
 const c=byId(id),a=INTRO[id];
 let body='<div class="tools"><button data-sheets>← All cheat sheets</button><button data-visit="'+labkey(id)+'">Chapter lab →</button></div><p>'+esc(a[0])+'</p><div class="quickref">'+esc(a[2])+'</div><p><b>Practice. </b>'+esc(a[1])+'</p>';
 body+=keysOf(c).map((k,i)=>'<section class="sheetRow"><button class="minilink" data-visit="'+k+'">'+pad2(i+1)+' · '+esc(topicName(k))+' ↗</button><p>'+esc(DEFS[k])+'</p>'+(EXTRA[k]?'<p>'+esc(EXTRA[k][1])+' '+esc(EXTRA[k][2][2])+'</p>':'')+'<details><summary>Recall · '+esc(CHECKS[k][0])+'</summary><p><b>'+esc(CHECKS[k][1])+'</b> '+esc(CHECKS[k][3])+'</p></details></section>').join('');
 dialog('Cheat sheet · '+c.name,body,lvOf(c));
}
// List the 160 applied AI engineering concepts organized by the eight roadmap domains.
function concepts(){
 const cs=listOf(7);
 let body=hubNav()+'<p>Eight areas from the supplied AI Engineer Roadmap by @backendlore. Expand a section to check definitions or open its worked cases. Progress follows the linked lessons.</p>';
 ROAD.forEach((area,j)=>{
  body+='<details class="milestone"><summary>'+pad2(j+1)+' · '+esc(cs[j].name)+'</summary>'+area.map(([num,t,d,k])=>'<button data-visit="'+k+'" class="conceptRow"><b>'+pad2(num)+' · '+esc(t)+' ↗</b><span>'+esc(d)+'</span></button>').join('')+'<button data-visit="'+cs[j].id+':5">Run the lab →</button></details>';
 });
 dialog('160 AI engineering concepts',body);
}
