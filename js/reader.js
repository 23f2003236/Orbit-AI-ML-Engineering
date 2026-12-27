"use strict";
// Build the top/bottom action toolbar shown inside every lesson article.
function controls(k){
  return '<div class="tools"><button data-change="done" data-key="'+k+'">Mark complete</button><button data-change="saved" data-key="'+k+'">Save lesson</button><button data-library="saved">My library</button><button data-gotoquiz>Quiz · 3 rounds</button><button data-workshop="'+k+'">Code practice</button></div>';
}
// Assemble the full lesson body: controls, plain-English intro, teaching blocks, quiz, lab/project links, and challenge button.
function wrapLesson(k,lesson){
  const [id]=k.split(':'), lab=labkey(id),isLab=lab===k;
  let html=controls(k)+(byId(id).level==='L6'?qwNav():'')+'<nav class="jump" aria-label="In this lesson"><span class="kicker">Jump to</span></nav>';
  html+=lessonIntro(k);
  // Move the first interview Q&A into the inline Round 3 quiz; keep remaining interview questions at the bottom.
  const fullIQ=lesson.blocks.find(b=>b.iq);
  const teaching=lesson.blocks.flatMap(b=>{
    if(b.iq)return b===fullIQ?(b.iq.length>1?[{iq:b.iq.slice(1)}]:[]):[b];
    if(!fullIQ && b.task)return [];
    return [b];
  });
  const rendered=renderBlocks(teaching);
  // Insert the 3-round lesson quiz right before remaining interview questions (except python:0 starter lesson).
  const pos=k==='python:0'?-1:rendered.indexOf('<section class="iqwrap">');
  html+=pos<0?rendered+checkBlock(k):rendered.slice(0,pos)+checkBlock(k)+rendered.slice(pos);
  // Link regular lessons to the chapter's worked lab; link labs to their owning level project.
  if(!isLab){
    html+='<div class="pathbox"><small>Chapter lab</small><h3>'+esc(topicName(lab))+'</h3><button class="minilink" data-visit="'+lab+'">Open worked lab →</button></div>';
  }else {
    const level=byId(id).level;
    const owner=Object.keys(PROJECTS).find(key=>byId(key).level===level);
    if(owner && (owner===id || listOf(+level.slice(1)).at(-1).id===id)){
      html+='<div class="pathbox"><small>Level project</small><h3>'+esc(PROJECTS[owner].title)+'</h3><button class="minilink" data-project="'+owner+'">Read the brief →</button></div>';
    }
  }
  // Append milestone pathway progress, Python-tested coding task shortcut (when available), and bottom controls.
  html+='<div id="planStep">'+planStep(k)+'</div>';
  if(codingTasks[k])html+='<div class="tools"><button data-challenge="'+k+'">Solve with tests · '+esc(codingTasks[k][0])+'</button></div>';
  return html+controls(k);
}
// Initialize newly rendered lesson DOM: persist last visited lesson, populate jump links, and activate sliders.
function setupLesson(k){
  state.last=k;saveState();
  showScore($('#view-topic [data-check]'));
  const root=$('#view-topic .lesson'), jump=$('.jump',root);
  $$('.qwplay',root).forEach(predictQW);
  // Build quick-jump chips for section dividers, interactives, quizzes, and the first code block.
  const targets=$$('.stage,.practice,.iqwrap,.hwwrap,.sim,.flow,.mapbox,.challenge,.cblk',root);
  let codeSeen=false;
  targets.forEach((a,i)=>{
    let name=a.matches('.stage')?$('.sbadge',a).textContent.replace(/^.*?([A-Za-z].*)$/,'$1').toLowerCase():a.matches('.qwplay')?'Try model':a.matches('.practice')?'Lesson quiz':a.matches('.iqwrap')?'Interview':a.matches('.hwwrap')?'Practice':a.matches('.sim')?'Experiment':a.matches('.flow')?'Diagram':a.matches('.mapbox')?'Decision tree':a.matches('.challenge')?'Challenge':'Code';
    if(name==='Code' && codeSeen)return;
    if(name==='Code')codeSeen=true;
    let b=document.createElement('button');
    b.textContent=name.charAt(0).toUpperCase()+name.slice(1);
    b.onclick=()=>{const group=a.closest('details');if(group)group.open=true;a.scrollIntoView({block:'start'});a.tabIndex=-1;a.focus({preventScroll:true})};
    jump.appendChild(b);
  });
  // Bind range sliders for all embedded interactive experiments and trigger an initial paint.
  $$('.sim',root).forEach(a=>{const input=$('input',a);input.oninput=()=>paint(a,+input.value);input.oninput()});
}
// Render an inline "Change the input" thought exercise with expandable reasoning.
function challenge(b){
  return '<section class="pathbox challenge"><small>Change the input</small><h3>'+esc(b.task)+'</h3><details><summary>Reveal the reasoning</summary><p>'+esc(b.solution)+'</p></details></section>';
}
// Render a reusable navigation row button linking to any 'chapter:index' lesson.
function buttonList(k){
  const c=byId(k.split(':')[0]),lv=lvOf(c);
  return '<button class="rowlink" data-visit="'+k+'" style="--acc:'+lv.color+'">'+mark(c)+'<small>'+chNum(c)+'</small><span>'+esc(topicName(k))+'</span><em>'+esc(c.name)+'</em>'+(state.done[k]?'✓':'↗')+'</button>';
}
// Shared native <dialog> element helpers for modal sheets, guides, and studio tools.
const modal=$('#reader');
function closeReader(){ if(modal.open)modal.close() }
function dialog(title,body,lv){
  $('#readerTitle').textContent=title;
  $('#readerBody').innerHTML=body;
  modal.style.setProperty('--acc',lv?lv.color:'#b7a1ff');
  if(!modal.open)modal.showModal();
  modal.scrollTop=0;$('#readerClose').focus({preventScroll:true});
}
// Open the tabbed My Library dialog (Labs, Decision trees, Projects, Saved, Retry, Completed).
function library(tab){
  const names={labs:'Chapter labs',maps:'Decision trees',projects:'Projects',saved:'Saved',wrong:'Retry',done:'Completed'};
  let body='<div class="tools">'+Object.keys(names).map(x=>'<button data-library="'+x+'" class="'+(x===tab?'primary':'')+'">'+names[x]+(state[x]?' · '+ready.filter(k=>state[x][k]).length:'')+'</button>').join('')+'</div>';
  if(tab==='projects'||tab==='labs')body+=qwNav()+'<div class="tools"><button data-studio>10 portfolio briefs and timed practice</button><button data-fieldkit>Field kit ↓</button></div>';
  if(tab==='maps'){body+=mapLibrary()}else if(tab==='projects'){
    // Show portfolio role tracks, integrated Field Kit capstones, and one level project per level.
    body+=progressSummary()+buildList()+'<h3>Integrated field projects</h3>'+['desk:0','operator:0','relay:0'].map(buttonList).join('')+'<div class="tools"><button data-visit="ship:1">Release rehearsal</button></div><p>One project for each level. Try the brief first, then check the runnable reference and explain your design choices.</p>';
    Object.entries(PROJECTS).forEach(([id,p])=>{const lv=lvOf(byId(id));body+='<button class="rowlink" style="--acc:'+lv.color+'" data-project="'+id+'"><small>'+lv.num+'</small><span>'+esc(p.title)+'</span><em>'+esc(p.tags)+'</em>↗</button>'});
  }else if(tab==='labs'){
    // Group every chapter's worked final lab under its parent level heading.
    body+='<p>Each lab starts with a small problem. Follow the diagram, predict the result, run the Python file and change one assumption.</p>';
    DATA.levels.forEach(lv=>{
      body+='<h3>'+lv.num+' · '+esc(lv.name)+'</h3>'+chapters.filter(c=>c.level===lv.id).map(c=>buttonList(labkey(c.id))).join('');
    });
  }else{
    // Filter lessons matching saved, wrong/retry, or completed localStorage maps.
    const rows=ready.filter(k=>state[tab][k]);
    body+='<p>'+({saved:'Save a lesson to revisit it here. Your list stays in this browser.',wrong:'Missed checks appear here until you answer them correctly. Use Quick check in the lesson navigation.',done:'Lessons you marked complete appear here. You can change the status at any time.'})[tab]+'</p>'+rows.map(buttonList).join('');
    if(!rows.length)body+='<h3>No entries yet.</h3>';
  }
  dialog('My library',hubNav()+body);
}
