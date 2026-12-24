"use strict";
/* ================= SEARCH ================= */
var SIDX = [], cur = [], sel = -1;
var sov = $('#sov'), sRes = $('#sovRes'), sInput = $('#searchInput');

function searchText(c,i,t){
  const key=c.id+':'+i,l=CONTENT[key];
  if(!l)return t.toLowerCase();
  return [t,c.name,DEFS[key],...l.tags,...l.blocks.map(b=>b.h||b.label||b.p||b.task||b.mcap||''),...l.blocks.filter(b=>b.code).map(b=>b.code),CHECKS[key][0]].join(' ').replace(/<[^>]{1,70}>/g,' ').toLowerCase();
}
function buildIdx(){
  DATA.chapters.forEach(function(c, i){
    var lv = lvOf(c);
    SIDX.push({kind:'ch', label:c.name, sub:'Chapter '+pad2(i+1)+' · '+lv.name, icon:mark(c), soft:lv.soft, bg:lv.bg,
               href:'#/ch/'+c.id, hay:(c.name+' '+c.desc).toLowerCase()});
    c.topics.forEach(function(t, ti){
      SIDX.push({kind:'topic', label:t, sub:c.name+' · Topic '+(ti+1), icon:mark(c,ti), soft:lv.soft, bg:lv.bg,
                 href:'#/t/'+c.id+'/'+ti, hay:searchText(c,ti,t)});
    });
  });
}

function hiMark(label, q){if(!q)return esc(label);
  var i = label.toLowerCase().indexOf(q.toLowerCase());
  if(i<0) return esc(label);
  return esc(label.slice(0,i)) + '<mark>' + esc(label.slice(i, i+q.length)) + '</mark>' + esc(label.slice(i+q.length));
}

function sItem(x, q){
  return '<button class="sitem" data-href="'+x.href+'" style="--accSoft:'+x.soft+';--accBg:'+x.bg+'">'
    + '<span class="sicon">'+x.icon+'</span>'
    + '<span class="simain"><span class="silabel">'+hiMark(x.label, q)+'</span><span class="sisub">'+esc(x.sub)+'</span></span>'
    + '<span class="go">↵</span>'
    + '</button>';
}

function renderSov(q){
  var ql = q.trim().toLowerCase();
  if(!ql){cur=['python','ml','transformers','rag','fastapi'].map(k=>SIDX.find(x=>x.href==='#/ch/'+k));
   sRes.innerHTML='<div class="sogrp">Explore chapters</div>'+cur.map(x=>sItem(x,'')).join('');sov.classList.add('open');sel=-1;return}
  var score = function(x){
    let i=x.label.toLowerCase().indexOf(ql);return i===0?0:i>0?1:2;
  };
  var hits = SIDX.filter(function(x){ return x.hay.indexOf(ql)>=0; }).sort(function(a,b){ return score(a)-score(b); });
  var chs = hits.filter(function(x){ return x.kind==='ch'; }).slice(0,8);
  var tps = hits.filter(function(x){ return x.kind==='topic'; }).slice(0,10);
  cur = chs.concat(tps); sel = -1;
  if(!cur.length){
    sRes.innerHTML = '<div class="sovempty">No matches for \u201C'+esc(q)+'\u201D — try \u201Cpython\u201D, \u201Crag\u201D or \u201Cdocker\u201D.</div>';
    sov.classList.add('open'); return;
  }
  var html = '';
  if(chs.length) html += '<div class="sogrp">Chapters</div>' + chs.map(function(x){ return sItem(x,q); }).join('');
  if(tps.length) html += '<div class="sogrp">Topics</div>' + tps.map(function(x){ return sItem(x,q); }).join('');
  sRes.innerHTML = html;
  sov.classList.add('open');
}

function closeSov(){ sov.classList.remove('open'); sel = -1; }
function openSel(i){
  var it = cur[i]; if(!it||!sov.classList.contains('open')) return;
  closeSov(); sInput.blur();sInput.value='';document.body.classList.remove('searching');
  setHash(it.href);
}

sInput.addEventListener('input', function(){ renderSov(sInput.value); });
sInput.addEventListener('focus', function(){ renderSov(sInput.value); });
sInput.addEventListener('keydown', function(e){
  if(e.key==='ArrowDown' || e.key==='ArrowUp'){
    e.preventDefault();
    var items = $$('.sitem', sRes); if(!items.length) return;
    sel = e.key==='ArrowDown' ? (sel+1)%items.length : (sel-1+items.length)%items.length;
    items.forEach(function(it,i){ it.classList.toggle('sel', i===sel); });
    items[sel].scrollIntoView({block:'nearest'});
  } else if(e.key==='Enter'){
    e.preventDefault();
    if(cur.length) openSel(sel>=0 ? sel : 0);
  } else if(e.key==='Escape'){
    closeSov(); sInput.blur();
  }
});
sRes.addEventListener('click', function(e){
  var it = e.target.closest('.sitem'); if(!it) return;
  var href = it.dataset.href, i = -1;
  for(var k=0;k<cur.length;k++){ if(cur[k].href===href){ i=k; break; } }
  openSel(i<0 ? 0 : i);
});
document.addEventListener('click', function(e){ if(!e.target.closest('.searchwrap')&&!e.target.closest('[data-search]')) closeSov(); });
document.addEventListener('keydown', function(e){
  if(modal.open)return;
  var tag = (e.target.tagName||'').toLowerCase();
  if(e.key==='/' && tag!=='input' && tag!=='textarea'){ e.preventDefault(); openSearch(); }
  if((e.ctrlKey||e.metaKey) && (e.key||'').toLowerCase()==='k'){ e.preventDefault(); openSearch(); }
  if(e.key==='Escape') closeSov();
});

/* ================= BOOT ================= */
function countUp(el, target){
  var t0 = performance.now(), dur = 950;
  var step = function(t){
    var p = Math.min(1, (t-t0)/dur);
    el.textContent = String(Math.round(target*(1-Math.pow(1-p,3))));
    if(p<1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}
