"use strict";
document.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;
  const d=b.dataset;
  if(b.id==='readerClose')closeReader();
  if(b.id==='startStudy')visit(CONTENT[state.last]?state.last:'start:0');
  if(d.library)library(d.library);
  if(d.visit)visit(d.visit);
  if(d.project)openProject(d.project);

  if(d.file)downloadCode(d.file,d.kind==='project');
  if(d.change){
    const map=state[d.change];if(map[d.key])delete map[d.key];else map[d.key]=true;
    saveState();
  }

});
modal.addEventListener('click',e=>{if(e.target===modal&&e.clientX<modal.getBoundingClientRect().left)closeReader()});
window.addEventListener('hashchange',closeReader);
