"use strict";
/* --- copy buttons + topic-to-topic navigation --- */
document.addEventListener('click', function(e){
  var btn = e.target.closest('.copybtn');
  if(btn){
    // Extract raw code text from the clicked block's <pre> element.
    var blk = btn.closest('.cblk'), pre = blk ? blk.querySelector('pre') : null;
    if(!pre) return;
    var text = pre.textContent || '';
    // Flash temporary confirmation feedback on the copy button.
    var done = function(){
      btn.classList.add('ok'); btn.textContent = 'copied ✓';
      setTimeout(function(){ btn.classList.remove('ok'); btn.textContent = 'copy'; }, 1500);
    };
    // Hidden textarea fallback for environments without navigator.clipboard support.
    var legacy = function(){
      var ta = document.createElement('textarea'); ta.value = text;
      ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy'); done(); } catch(_) {}
      document.body.removeChild(ta);
    };
    if(navigator.clipboard && navigator.clipboard.writeText){ navigator.clipboard.writeText(text).then(done, legacy); }
    else { legacy(); }
    return;
  }
  // Support legacy data-togo="t:chapter:index" inline links.
  var tg = e.target.closest('[data-togo]');
  if(tg){
    var p = (tg.dataset.togo||'').split(':');
    if(p[0] === 't' && p.length >= 3) openTopic(p[1], parseInt(p[2], 10));
  }
});

/* --- reading progress bar --- */
var rprog = document.getElementById('rprog');
function updProgress(){
  if(!rprog) return;
  // Show progress stripe only while a lesson view is active.
  var on = $('#view-topic').classList.contains('on');
  rprog.classList.toggle('on', on);
  if(!on){ rprog.style.width = '0%'; return; }
  // Scale scroll offset across total readable height.
  var h = document.documentElement;
  var max = h.scrollHeight - h.clientHeight;
  var p = max > 0 ? (h.scrollTop / max) * 100 : 0;
  rprog.style.width = p + '%';
}
window.addEventListener('scroll', updProgress, {passive:true});


/* ================= LOADER ================= */
function hideLoaderNow(){ $('#loader').classList.remove('show'); }

// Parse `#/`, `#/level/N`, `#/ch/id`, or `#/t/id/index` URL fragments into route descriptors.
function parseHash(){
  var h=location.hash||'';var match=h.match(/^#\/level\/([0-8])$/);if(match)return {t:'home',idx:+match[1]};
  var m = h.match(/^#\/ch\/([a-z0-9-]+)$/i);
  if(m) return {t:'ch', id:m[1]};
  m = h.match(/^#\/t\/([a-z0-9-]+)\/(\d+)$/i);
  if(m) return {t:'topic', id:m[1], ti:parseInt(m[2],10)};
  return {t:'home'};
}

// Resolve the current URL hash, render the matching view, and sync scroll/rail focus.
function route(){
  TOKEN++;
  var r = parseHash();
  if(r.t==='home'){
    hideLoaderNow();
    showView('home');switchLevel(r.idx===undefined?activeLevel:r.idx,r.idx!==undefined);updProgress();
    document.title='Orbit · AI/ML Engineering Masterbook';if(r.idx===undefined)window.scrollTo(0,0);
    return;
  }
  // Validate target chapter/topic existence before switching views.
  var icon='', label='', color='#ffffff', soft='rgba(255,255,255,.35)', ok=false;
  if(r.t==='ch'){
    var c = byId(r.id);
    if(c){ var lv = lvOf(c); icon=c.icon; label=c.name; color=lv.color; soft=lv.soft; ok=true; }
  } else {
    var c2 = byId(r.id);
    if(c2 && c2.topics[r.ti]){ var lv2 = lvOf(c2); icon=c2.icon; label=c2.name+' — '+c2.topics[r.ti]; color=lv2.color; soft=lv2.soft; ok=true; }
  }
  if(!ok){ hideLoaderNow(); location.hash = '#/'; return; }
  var tok = TOKEN;
  (function(){
    if(TOKEN!==tok) return;
    var good = (r.t==='ch') ? renderChapter(r.id) : renderTopic(r.id, r.ti);
    if(!good){ showView('home'); return; }
    showView(r.t==='ch' ? 'chapter' : 'topic');
    window.scrollTo(0,0);updProgress();
    // Center the active lesson item inside the desktop sticky chapter sidebar rail.
    const rail=$('.view.on .chapterRail');
    if(rail){const active=$('.sidetopic[aria-current]',rail);if(active)rail.scrollTop=Math.max(0,active.offsetTop-rail.clientHeight*.5)}
  })();
}

// Update location.hash or force re-routing when clicking the active route again.
function setHash(h){ if(location.hash===h){ route(); } else { location.hash = h; } }
function goHome(){ setHash('#/'); }
function openChapter(id){ setHash('#/ch/'+id); }
function openTopic(ch, ti){ setHash('#/t/'+ch+'/'+ti); }

/* ================= EVENTS (delegation) ================= */
$('#brand').addEventListener('click', goHome);
