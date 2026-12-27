"use strict";
// Synchronize UI completion badges, chapter trackbars, saved/done toggle buttons, and header status tooltips.
function syncStudy(){
 const n=completed(ready),k=CONTENT[state.last]?state.last:'start:0';
 $('#startStudy span').textContent=CONTENT[state.last]?'Resume reading':'Start reading';
 $('#startStudy').title=topicName(k);
 // Update all active lesson completion/save toggle buttons to reflect current local state.
 $$('[data-change]').forEach(b=>{
  let a=b.dataset.change,on=!!state[a][b.dataset.key];
  b.setAttribute('aria-pressed',String(on));
  b.innerHTML=ico(a==='done'?'check':'bookmark')+' '+(a==='done'?(on?'Completed':'Mark complete'):(on?'Saved':'Save lesson'));
 });
 // Update numbered rows/sidebar links with checkmarks when completed.
 $$('[data-row]').forEach(r=>{
  const key=r.dataset.row,done=!!state.done[key];
  r.classList.toggle('complete',done);
  $('.lessonNum',r).innerHTML=done?ico('check'):r.classList.contains('labentry')?ico('beaker'):pad2(+r.dataset.ti+1);
 });
 // Recompute progress fill widths on home-page chapter cards.
 $$('[data-trackbar]').forEach(b=>{
  const ch=byId(b.dataset.trackbar);const v=completed(keysOf(ch));
  $('i',b).style.width=pct(v,ch.topics.length)+'%';b.classList.toggle('earned',v>0);
 });
 $$('[data-countfor]').forEach(b=>{b.outerHTML=fraction(byId(b.dataset.countfor))});
 $('#settings').title='Reading settings · '+n+' / '+TOTAL_TP+' completed';
}
// Open the overall 9-level curriculum roadmap dialog with per-level progress bars.
function roadmap(){
 let n=completed(ready),p=pct(n,ready.length);
 const cards=DATA.levels.map((lv,i)=>{
  const cs=listOf(i),ks=cs.flatMap(keysOf),cnt=completed(ks);
  return '<button class="pathLevel" data-level="'+i+'" style="--tone:'+lv.color+'"><b>'+lv.num+'</b><div><strong>'+esc(lv.name)+'</strong><p>'+levelDesc[i]+'</p><span>'+cs.length+' chapters · '+cnt+' / '+ks.length+' lessons complete</span><div class="bar"><i style="width:'+pct(cnt,ks.length)+'%"></i></div></div>'+ico('chevron')+'</button>';
 }).join('');
 dialog('Learning path',pathButtons()+progressSummary()+hubNav()+'<div class="studyTotal"><div><span>'+n+' of '+ready.length+' lessons completed</span><strong>'+p+'%</strong></div><div class="bar"><i style="width:'+p+'%"></i></div><p>'+(persist?'Progress is saved in this browser.':'Browser storage is unavailable. Progress is session-only.')+'</p></div>'+cards+'<div class="tools"><button data-library="maps">'+ico('path')+' Decision trees</button><button data-qwguide>QueueWise guide</button></div>');
}
// Open the Reading Settings modal for typography size, serif/sans toggle, animation state, and JSON backup controls.
function settings(){
 dialog('Reading settings','<div class="prefs"><h3>Text size</h3><div class="tools">'+[16,18,20,22].map(s=>'<button data-pref="size" data-value="'+s+'" class="'+((state.size||18)===s?'primary':'')+'">'+s+' px</button>').join('')+'</div><h3>Reading font</h3><div class="tools"><button data-pref="serif" data-value="0" class="'+(!state.serif?'primary':'')+'">Sans serif</button><button data-pref="serif" data-value="1" class="'+(state.serif?'primary':'')+'" style="font-family:Georgia">Serif</button></div><p class="preview">Train a model, test its assumptions and explain how it makes a decision.</p><h3>Motion</h3><button data-move>'+ico(paused?'play':'pause')+(paused?' Play animations':' Pause animations')+'</button>'+progressControls()+'<h3>Shortcuts</h3><p>Press / or Ctrl K to search. Press Esc to close a panel or leave focus mode.</p><button data-road>View progress '+ico('arrow')+'</button></div>');
}
// Push saved reading font size, typeface, and animation pause state to document CSS custom properties.
function applyPrefs(){
 const r=document.documentElement.style;
 r.setProperty('--readSize',(state.size||18)+'px');
 r.setProperty('--readFont',state.serif?'Georgia,serif':'var(--ui)');
 document.body.classList.toggle('paused',paused);
 $('#motion').innerHTML=ico(paused?'play':'pause');
 $('#motion').title=paused?'Play animations':'Pause animations';
 $('#motion').setAttribute('aria-label',$('#motion').title);
}
// Flip orbital motion pause preference and resume animation loop when unpaused.
function toggleMotion(){
 paused=!paused;state.paused=paused;saveState();applyPrefs();
 if(!paused)beginAnimation();
}
// Open the responsive mobile menu drawer containing primary sections and settings shortcuts.
function mobileMenu(){
 dialog('Explore Orbit',hubNav()+'<div class="quicklinks"><button data-book>'+ico('book')+'Curriculum</button><button data-road>'+ico('path')+'Learning path</button><button data-library="labs">'+ico('beaker')+'Labs</button><button data-library="projects">'+ico('cube')+'Projects</button><button data-library="saved">'+ico('bookmark')+'My library</button><button data-settings>'+ico('settings')+'Reading settings</button></div>');
}
// Close open modals and switch to level `i` view.
function toLevel(i){
 closeReader();if(location.hash==='#/level/'+i)route();else setHash('#/level/'+i);
}
// Expand the header search bar, focus the input, and display initial chapter recommendations.
function openSearch(){
 document.body.classList.add('searching');sInput.focus();sInput.select();
 renderSov(sInput.value);
}
// Global click delegation for level tabs, layout toggle, reader settings, focus mode, and About dialog.
document.addEventListener('click',e=>{
 const b=e.target.closest('button');
 if(!e.target.closest('.searchwrap')&&!e.target.closest('[data-search]'))document.body.classList.remove('searching');
 if(!b)return;
 const d=b.dataset;
 if('level'in d)toLevel(+d.level);
 if('book'in d){const r=parseHash();toLevel(r.id&&byId(r.id)?levelIndex(byId(r.id)):activeLevel)}
 if('layout'in d){state.layout=d.layout;setLayout(d.layout);saveState()}
 if('road'in d)roadmap();
 if('menu'in d)mobileMenu();
 if('search'in d)openSearch();
 if('closeSearch'in d){closeSov();document.body.classList.remove('searching');$('.mobilook').focus()}
 if('settings'in d||b.id==='settings')settings();
 if('syllabus'in d){
   const c=byId(d.syllabus);dialog(c.name,'<div class="sidenav">'+itemRows(c,parseHash().ti,true)+'</div>',lvOf(c));
 }
 if('pref'in d){state[d.pref]=+d.value;applyPrefs();saveState();settings()}
 if('move'in d||b.id==='motion'){toggleMotion();if(modal.open)settings()}
 if('focus'in d){state.focus=!document.documentElement.classList.contains('focusRead');document.documentElement.classList.toggle('focusRead',state.focus);saveState()}
 if('credits'in d)about();
 if(b.id==='upTop')window.scrollTo(0,0);
});
// Open the About Orbit modal showing edition summary, references, icon credits, and fonts.
function about(){
 dialog('About Orbit','<h3>AI/ML Engineering</h3><p>Created by Jphnk. This edition brings together '+TOTAL_CH+' chapters, '+TOTAL_TP+' lessons and '+Object.keys(PROJECTS).length+' projects in V5. Reading history stays in this browser.</p><h3>Study sources</h3><p>The applied track follows the eight areas in AI Engineer Roadmap by @backendlore. The interview studio adapts the topic sequence of 223 AI Engineer Interview Questions with Answers into concise practice prompts and review notes. Numbers in the worked cases are teaching fixtures. Further references include <a href="https://a2a-protocol.org/latest/specification/">A2A</a>, <a href="https://docs.ollama.com/api/chat">Ollama Chat</a>, <a href="https://arxiv.org/abs/2309.06180">PagedAttention</a>, <a href="https://arxiv.org/abs/2211.17192">speculative decoding</a> and <a href="https://arxiv.org/abs/2212.10496">HyDE</a>.</p><h3>Artwork and tools</h3><p>The orbit emblem uses the supplied logo. The planetary cover was made with OpenAI ImageGen. Tool marks identify their respective projects and are credited to their owners.</p><p>SVG sources include <a href="https://devicon.dev/" target="_blank" rel="noopener">Devicon</a>, <a href="https://simpleicons.org/" target="_blank" rel="noopener">Simple Icons</a>, <a href="https://lobehub.com/icons" target="_blank" rel="noopener">LobeHub</a>, <a href="https://github.com/mingrammer/diagrams/tree/master/resources/aws" target="_blank" rel="noopener">Diagrams</a> and <a href="https://seaborn.pydata.org/" target="_blank" rel="noopener">Seaborn</a>. Additional marks come from <a href="https://www.trychroma.com/">Chroma</a>, <a href="https://www.pinecone.io/">Pinecone</a>, <a href="https://docs.ragas.io/">Ragas</a>, <a href="https://xgboost.ai/">XGBoost</a>, <a href="https://github.com/microsoft/LightGBM/">LightGBM</a> and <a href="https://catboost.ai/">CatBoost</a>.</p><details><summary>Font and icon licenses</summary><pre class="license">'+esc(orbitLicenses)+'</pre></details><details><summary>Cover artwork prompt</summary><p>'+esc(coverBrief)+'</p></details>');
}
// Show/hide back-to-top button on scroll and allow Esc to exit focus mode or close the modal dialog.
window.addEventListener('scroll',()=>$('#upTop').classList.toggle('visible',scrollY>960),{passive:true});
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'){document.body.classList.remove('searching');if(!modal.open&&document.documentElement.classList.contains('focusRead')){state.focus=false;document.documentElement.classList.remove('focusRead');saveState()}}
});
// Dismiss modal when clicking the outer backdrop or choosing a lesson inside the mobile syllabus sheet.
$('#reader').addEventListener('click',e=>{
 const r=modal.getBoundingClientRect();
 if(e.target===modal&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))closeReader();
 if(e.target.closest('a.sidetopic'))closeReader();
});
