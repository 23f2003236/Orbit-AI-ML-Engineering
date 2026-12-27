"use strict";
// Global click delegation for header controls, topic links, project modals, downloads, and status toggles.
document.addEventListener('click',e=>{
  // Ignore clicks that do not originate inside a button element.
  const b=e.target.closest('button');if(!b)return;
  const d=b.dataset;
  // Handle modal close and resume/start study shortcut buttons.
  if(b.id==='readerClose')closeReader();
  if(b.id==='startStudy')visit(CONTENT[state.last]?state.last:'start:0');
  // Open library tabs, navigate directly to a lesson, or open a level project modal.
  if(d.library)library(d.library);
  if(d.visit)visit(d.visit);
  if(d.project)openProject(d.project);

  // Trigger downloadable Python script export for a chapter lab or level project.
  if(d.file)downloadCode(d.file,d.kind==='project');
  // Toggle boolean lesson status flags ('done' or 'saved') and persist to localStorage.
  if(d.change){
    const map=state[d.change];if(map[d.key])delete map[d.key];else map[d.key]=true;
    saveState();
  }

});
// Automatically close any open reader dialog when navigating to another hash route.
window.addEventListener('hashchange',closeReader);
