"use strict";
// Map chapter IDs to human-readable display names (expanding compact IDs like vscode).
const niceName=c=>c.id==='vscode'?'VS Code & Environments':c.name;
// Integer percentage helper and per-chapter / per-level lesson key utilities.
const pct=(n,d)=>Math.round(n*100/d);
const keysOf=c=>c.topics.map((_,i)=>c.id+':'+i);
const listOf=i=>DATA.chapters.filter(c=>c.level==='L'+i);
const completed=ks=>ks.filter(k=>state.done[k]).length;
// Sum total reading minutes for a chapter and format hours/minutes labels.
const duration=c=>c.topics.reduce((m,t,i)=>m+CONTENT[c.id+':'+i].mins,0);
const timeLabel=m=>(m>=60?Math.floor(m/60)+'h ':'')+(m%60?m%60+'m':'');
const levelIndex=c=>+c.level.slice(1);
const levelLink=c=>'#/level/'+c.level.slice(1);
function mins(c,i){return CONTENT[c.id+':'+i].mins+' min'}
// Generate a deterministic decorative SVG contour mesh based on the chapter's global index.
function mesh(idx){
 let curves='';
 const type=idx%5;
 for(let j=0;j<21;j++){
   const t=j/20;
   const paths=[
    'M-5 '+(82+28*t)+' C 76 '+(80+22*t)+' 104 '+(-55+160*t)+' 200 '+(22+32*t)+' S 265 '+(79+16*t)+' 334 '+(-55+128*t),
    'M-5 '+(110-27*t)+' C45 '+(118-65*t)+' 130 '+(30+110*t)+' 184 '+(46+18*t)+' S 236 '+(-28+58*t)+' 320 '+(19+50*t),
    'M-5 '+(22+52*t)+' C80 '+(97-60*t)+' 156 '+(133-150*t)+' 218 '+(59-46*t)+' S 312 '+(49+102*t)+' 340 '+(95-15*t),
    'M0 '+(48+21*t)+' Q80 '+(122-104*t)+' 169 '+(80-30*t)+' T329 '+(-80+180*t),
    'M-4 '+(15+91*t)+' C 142 '+(147-111*t)+' 228 '+(-67+97*t)+' 330 '+(39+38*t)
   ];curves+='<path d="'+paths[type]+'"/>';
 }
 return '<svg class="contour" viewBox="0 0 300 120" preserveAspectRatio="none" aria-hidden="true" fill="none" stroke="currentColor" stroke-width=".8">'+curves+'</svg>';
}
// Build a home-page chapter card link with emblem, blurb, duration, lab badge, and progress bar.
function chapterCard(c){
 const lv=lvOf(c),idx=DATA.chapters.indexOf(c),done=completed(keysOf(c));
 return '<a class="ccard" data-ch="'+c.id+'" href="#/ch/'+c.id+'" style="'+theme(c)+'">'+mesh(idx)
 +'<div class="cardTop">'+mark(c)+'<span class="chNum">CH '+chNum(c)+'</span>'+ico('arrowUp')+'</div>'
 +'<div class="cardText"><h3>'+esc(niceName(c))+'</h3><p>'+esc(synopsis[c.id]||c.desc)+'</p></div>'
 +'<div class="cardFoot"><span>'+ico('book')+c.topics.length+' lessons</span><span>'+ico('clock')+timeLabel(duration(c))+'</span><span class="smallLab">'+ico('beaker')+'Lab</span></div>'
 +'<div class="bar chapterbar" data-trackbar="'+c.id+'"><i style="width:'+pct(done,c.topics.length)+'%"></i></div></a>';
}
// Track the active level tab and populate all level sections + quick-jump strip on startup.
let activeLevel=0;
function buildHome(){
 $('#leveljump').innerHTML=titles.map((t,i)=>'<button data-level="'+i+'"><span>'+pad2(i)+'</span>'+t+'</button>').join('');
 $('#levels').innerHTML=DATA.levels.map((lv,i)=>{
  const cs=listOf(i), count=cs.reduce((n,c)=>n+c.topics.length,0);
  return '<section class="lvl" data-section="'+i+'" hidden><header class="stageHeader"><div><h2>'+esc(lv.name)+'</h2><span class="sectioncount">'+cs.length+' chapters</span></div>'
   +'<div class="layoutBtns"><button data-layout="grid" title="Grid view" aria-label="Grid view">'+ico('grid')+'</button><button data-layout="list" title="List view" aria-label="List view">'+ico('list')+'</button></div></header>'
   +(i===6?'<div class="qwbanner"><div><strong>QueueWise</strong><p>84 lessons, one example service. Get the code and try the model in your browser.</p></div>'+qwNav()+'</div>':'')
   +'<div class="chapterGrid">'+cs.map(chapterCard).join('')+'</div></section>';
 }).join('');
 setLayout(state.layout||'grid');
 switchLevel(0,false);
}
// Toggle home chapter cards between grid and compact list layouts.
function setLayout(layout){
 $('#levels').classList.toggle('asList',layout==='list');
 $$('[data-layout]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.layout===layout)));
}
// Activate level `i` section, sync level tab buttons, update footer navigation, and center the active pill.
function switchLevel(i,scroll){
 if(i<0||i>=DATA.levels.length||!Number.isInteger(i))i=0;
 activeLevel=i;
 $$('.lvl').forEach((el,j)=>el.hidden=j!==i);
 $$('#leveljump button').forEach((b,j)=>{b.setAttribute('aria-pressed',String(i===j));b.classList.toggle('current',i===j)});
 const next=$('.levelMove');
 next.innerHTML=(i?'<button data-level="'+(i-1)+'">'+ico('back')+titles[i-1]+'</button>':'<span></span>')+'<button data-road>All levels</button>'+(i<DATA.levels.length-1?'<button data-level="'+(i+1)+'">'+titles[i+1]+ico('arrow')+'</button>':'<button data-project="productstudio">Final project '+ico('arrow')+'</button>');
 {
  const n=$('#leveljump'),b=$('#leveljump .current');
  n.scrollLeft=b.offsetLeft-(n.clientWidth-b.clientWidth)/2;
  if(scroll)$('#curriculum').scrollIntoView({block:'start'});
 }
}
// Switch active top-level view ('home', 'chapter', or 'topic') and apply focus reading class when active.
function showView(name){
 $$('.view').forEach(v=>v.classList.toggle('on',v.id==='view-'+name));
 document.body.dataset.view=name;
 $('#upTop').classList.remove('visible');
 document.documentElement.classList.toggle('focusRead',name==='topic'&&!!state.focus);
}
// Build breadcrumb navigation links back to the parent level and chapter.
function breadcrumb(c,topic){
 return '<nav class="bread" aria-label="Breadcrumb"><a href="'+levelLink(c)+'">'+ico('back')+esc(lvOf(c).name)+'</a>'+(topic?ico('chevron')+'<a href="#/ch/'+c.id+'">'+esc(c.name)+'</a>':'')+'</nav>';
}
// Render topic links for either the chapter syllabus page or the compact sidebar rail.
function itemRows(c,active=-1,side=false){
 return c.topics.map((t,i)=>{
  const key=c.id+':'+i,isLab=i===c.topics.length-1;
  return '<a class="'+(side?'sidetopic':'tbig')+(state.done[key]?' complete':'')+(isLab?' labentry':'')+'" data-ti="'+i+'" data-row="'+key+'" href="#/t/'+c.id+'/'+i+'" '+(active===i?'aria-current="page"':'')+'><span class="lessonNum">'+(state.done[key]?ico('check'):isLab?ico('beaker'):pad2(i+1))+'</span><span class="topicName">'+esc(t)+'</span>'
  +(side?'':(brandsByTopic[key]?mark(c,i):'')+(isLab?'<small>Lab</small>':'')+'<span class="mins">'+mins(c,i)+'</span>'+ico('chevron'))+'</a>';
 }).join('');
}
// Render chapter completion counter and horizontal progress meter.
function fraction(c){
 const n=completed(keysOf(c)),p=pct(n,c.topics.length);
 return '<div class="fraction" data-countfor="'+c.id+'"><div><span>'+n+' of '+c.topics.length+' complete</span><b>'+p+'%</b></div><div class="bar"><i style="width:'+p+'%"></i></div></div>';
}
// Populate the chapter overview view (summary sidebar, lesson syllabus, optional project CTA, prev/next links).
function renderChapter(id){
 const c=byId(id);if(!c)return false;
 const next=DATA.chapters[DATA.chapters.indexOf(c)+1],prev=DATA.chapters[DATA.chapters.indexOf(c)-1];
 const first=keysOf(c).find(k=>!state.done[k])||id+':0';
 const target=$('#view-chapter');target.dataset.ch=id;
 target.innerHTML='<div class="shell inner" style="'+theme(c)+'">'+breadcrumb(c,false)+'<div class="chapterSplit"><aside class="summaryCard">'+mesh(+chNum(c)-1)+mark(c)+'<div class="micro">Chapter '+chNum(c)+' / '+TOTAL_CH+'</div><h1>'+esc(niceName(c))+'</h1><p>'+esc(synopsis[id]||c.desc)+'</p><div class="chapterMeta">'+ico('clock')+' '+timeLabel(duration(c))+' <i></i> '+c.topics.length+' lessons</div>'+fraction(c)
 +'<button data-visit="'+first+'" class="cta">'+(completed(keysOf(c))===c.topics.length?'Read again':first===id+':0'?'Start chapter':'Continue chapter')+ico('arrow')+'</button>'+(c.level==='L6'?qwNav():'')+'</aside>'
 +'<div class="syllabus">'+chapterIntro(c)+'<h2>In this chapter</h2><div class="rows">'+itemRows(c)+'</div>'
 +(PROJECTS[c.id]?'<button data-project="'+c.id+'" class="bonus">'+ico('cube')+'<strong>Level project · '+esc(PROJECTS[c.id].title)+'</strong>'+ico('arrowUp')+'</button>':'')
 +'<div class="levelMove">'+(prev?'<a href="#/ch/'+prev.id+'">'+ico('back')+' Previous chapter</a>':'<span></span>')+(next?'<a href="#/ch/'+next.id+'">Next chapter '+ico('arrow')+'</a>':'<a href="#/">Back to Orbit '+ico('arrow')+'</a>')+'</div></div></div></div>';
 document.title=c.name+' · Orbit';
 return true;
}
// Render a topic tag pill with a matching brand icon when mapped in `tagIcons`.
function topicTag(tag){
 const key=tag.toLowerCase().replace(/\s+v?[0-9].*$/,'').replace(/[- ]/g,'');
 const f=Object.hasOwn(tagIcons,key)?tagIcons[key]:null;
 return '<span class="tag">'+(f?'<i aria-hidden="true" class="logomark" data-brand="'+f+'"></i>':'')+esc(tag)+'</span>';
}
// Populate the full lesson reading view with left chapter rail, lesson content, KaTeX math, and next/prev footer.
function renderTopic(chId,ti){
 const c=byId(chId),k=chId+':'+ti,lesson=CONTENT[k];
 if(!c||!lesson)return false;
 const t=c.topics[ti],lv=lvOf(c),idx=DATA.chapters.indexOf(c),prev=ti?c:DATA.chapters[idx-1],next=ti+1<c.topics.length?c:DATA.chapters[idx+1];
 const back=ti?ti-1:prev?prev.topics.length-1:null,forward=next===c?ti+1:0;
 const rp=$('#rprog');rp.style.setProperty('--acc',lv.color);
 let page='<div class="shell inner" style="'+theme(c)+'">'+breadcrumb(c,true)
 +'<div class="readSplit"><aside class="chapterRail"><a href="#/ch/'+c.id+'" class="railTitle">'+mark(c)+'<div><span class="micro">CHAPTER '+chNum(c)+'</span><h3>'+esc(c.name)+'</h3></div></a>'+fraction(c)
 +'<div class="sidenav">'+itemRows(c,ti,true)+'</div></aside>'
 +'<article class="textpage"><div class="articleTop"><span class="micro">'+(ti===c.topics.length-1?'CHAPTER LAB':'LESSON '+pad2(ti+1)+' / '+pad2(c.topics.length))+'</span><span class="duration">'+ico('clock')+mins(c,ti)+'</span><button class="square focusbtn" data-focus aria-label="Toggle focus mode" title="Toggle focus mode">'+ico('panel')+'</button><button data-syllabus="'+c.id+'" class="mobileIndex">'+ico('list')+' Lessons</button></div>'
 +'<div class="articleTitle"><h1>'+esc(t)+'</h1>'+mark(c,ti)+'</div>'
 +'<div class="tagrow">'+lesson.tags.map(topicTag).join('')+'</div>'
 +'<div class="lesson">'+wrapLesson(k,lesson)+'</div><div class="nextbar">'
 +(prev?'<a href="#/t/'+prev.id+'/'+back+'"><small>← Previous lesson</small>'+esc(prev.topics[back])+'</a>':'<span></span>')
 +(next?'<a href="#/t/'+next.id+'/'+forward+'"><small>Next lesson →</small>'+esc(next.topics[forward])+'</a>':'<button data-road>Review learning path '+ico('arrow')+'</button>')+'</div></article></div></div>';
 $('#view-topic').innerHTML=page;setupLesson(k);renderMathIn($('#view-topic'));
 document.title=t+' · '+c.name+' · Orbit';
 return true;
}

// Chapter completeness helpers used for diagnostics and navigation guards.
function hasLesson(cid, ti){ return !!CONTENT[cid+':'+ti]; }
function lessonsIn(cid){ var n=0; for(var k in CONTENT){ if(k.indexOf(cid+':')===0) n++; } return n; }
function chapterFull(cid){ var c=byId(cid); return !!c && lessonsIn(cid)===c.topics.length; }
