"use strict";
// Fetch runnable Python source from either the level project or a chapter's final lab lesson.
function getCode(id,project){return project?PROJECTS[id].code:CONTENT[labkey(id)].blocks.find(b=>b.code).code}
// Export the selected lab or project code as a standalone UTF-8 Python file download.
function downloadCode(id,project){
  const blob=new Blob([getCode(id,project)+'\n'],{type:'text/plain;charset=utf-8'});
  const a=document.createElement('a');a.href=URL.createObjectURL(blob);
  a.download=(project?'project_':'lab_')+id+'.py';
  // Append before clicking so downloads work reliably across Chromium/Edge and Firefox, then clean up.
  document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),5000);
}
// Build the local execution box showing Python 3.13 install commands and download button.
function runHelp(id,project){
  const file=(project?'project_':'lab_')+id+'.py';
  // Map chapters/projects with third-party libraries to pinned or recommended pip packages.
  const pkg=(project?{recsys:'numpy scikit-learn',speech:'torch'}:{sklearn:'pandas==2.3.1 scikit-learn==1.8.0 numpy==2.2.6',fastapi:'fastapi==0.129.0 httpx==0.28.1',numpy:'numpy',linalg:'numpy',finetune:'numpy',pandas:'pandas',matplotlib:'matplotlib',pytorch:'torch'})[id];
  const setup=(pkg?'In a fresh environment, install once with <code>python -m pip install '+pkg+'</code>. ':'This example uses only the Python standard library. ');
  return '<div class="pathbox"><small>Run locally · tested on Python 3.13</small><p>Download the file and open a terminal in its folder. '+setup+'Run <code>python '+file+'</code>. On Windows, use <code>py</code> if that is your Python command. '+(id==='matplotlib'?'Open residuals.png in the same folder. ':'')+'Small numerical differences can occur across versions.</p><button class="minilink" data-file="'+id+'" data-kind="'+(project?'project':'lab')+'">Download '+file+' ↓</button></div>';
}
// Open the modal view for a level capstone project, including brief, reference output, and rubric.
function openProject(id){
  const p=PROJECTS[id],lv=lvOf(byId(id));
  dialog(p.title,(id==='career'?qwNav():'')+'<div class="tools"><button data-library="projects">← All projects</button><button data-reviewwork>Portfolio review</button><button data-visit="'+labkey(listOf(+lv.num).at(-1).id)+'">Level '+lv.num+' final lab ↗</button></div><small>'+esc(p.tags)+'</small><p>'+esc(p.brief)+'</p><h3>Build it</h3><ol>'+p.steps.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ol><h3>What to submit</h3><p>'+esc(p.give)+'</p><details><summary>Reference implementation and output</summary>'+runHelp(id,true)+codeBlock({code:p.code,out:p.out,lang:'python',label:'Local reference · synthetic data'})+'</details><h3>Defend your decisions</h3><p>'+esc(p.review)+'</p><h3>Self-review · 10 points</h3><ol><li>3 points for correct results and the requested comparisons.</li><li>2 for a clean rerun from the README.</li><li>2 for tests covering a failure case and a boundary.</li><li>2 for an interpretation that states assumptions and limitations.</li><li>1 for a short demo that explains a trade-off.</li></ol>',lv);
}
// Trigger a direct download of the packaged Orbit V5 Field Kit ZIP archive.
function v3download(){
 const a=document.createElement('a');a.download='Orbit-V5-Field-Kit.zip';a.href='assets/downloads/'+a.download;
 document.body.append(a);a.click();a.remove();
}
