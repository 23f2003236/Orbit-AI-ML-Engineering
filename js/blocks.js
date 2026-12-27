"use strict";
// Badge styles for lesson progression stage dividers inside chapters.
var STAGES = {
  'BEGINNER':     {icon:'🟢', label:'Beginner',     color:'#22c55e'},
  'INTERMEDIATE': {icon:'🟡', label:'Intermediate', color:'#eab308'},
  'ADVANCED':     {icon:'🔴', label:'Advanced',     color:'#fb7185'}
};
// Styling classes and icons for editorial callout boxes.
var NOTE_META = {
  tip:    {icon:'💡', css:'t-tip'},
  info:   {icon:'ℹ️', css:'t-info'},
  warn:   {icon:'⚠️', css:'t-warn'},
  danger: {icon:'🚨', css:'t-danger'},
  win:    {icon:'🪟', css:'t-win'}
};

// Render a horizontal stage transition divider banner.
function stageDivider(name){
  var st = STAGES[name] || {icon:'▸', label:name, color:'#9a9a9a'};
  return '<div class="stage" style="--sc:'+st.color+'"><span class="sbadge">'+st.label+'</span></div>';
}
function inlineCode(s){ return String(s).replace(/`([^`]+)`/g, '<code>$1</code>'); }

/* --- tiny syntax highlighter: strings → comments → numbers → keywords --- */
// Per-language comment prefixes, string delimiters, and keyword sets for client-side tokenization.
var HL = {
  python: {c:['#'], q:['"',"'"], kw:'False None True and as assert async await break class continue def del elif else except finally for from global if import in is lambda match case nonlocal not or pass raise return try while with yield print len range enumerate zip sorted sum min max abs open isinstance super str int float list dict set tuple type self'.split(' ')},
  powershell: {c:['#'], q:['"',"'"], kw:'function param if else elseif switch foreach for while do return try catch finally throw begin process end in break continue where select measure'.split(' '), vars:true, cmdlet:true},
  sql: {c:['--'], q:["'",'"'], kw:'SELECT FROM WHERE GROUP BY ORDER HAVING JOIN LEFT RIGHT INNER OUTER FULL CROSS SELF ON AS AND OR NOT NULL INSERT INTO VALUES UPDATE SET DELETE CREATE TABLE INDEX PRIMARY KEY FOREIGN REFERENCES ALTER DROP UNION ALL DISTINCT LIMIT OFFSET WITH RECURSIVE MATERIALIZED CASE WHEN THEN ELSE END EXISTS IN BETWEEN LIKE IS OVER PARTITION ROW_NUMBER RANK DENSE_RANK NTILE LAG LEAD COALESCE COUNT SUM AVG MIN MAX ASC DESC COLLATE STRING_AGG GROUP_CONCAT EXPLAIN QUERY PLAN WINDOW BY INTEGER TEXT REAL DATE CHECK CONSTRAINT VIEW CASCADE NO ACTION DEFAULT UNIQUE'.split(' ')},
  bash: {c:['#'], q:['"',"'"], kw:'if then else elif fi for while do done case esac function in return exit local read shift break continue set export source unset trap nice chmod chown sudo apt kill pkill tmux grep sed awk find scp ssh ssh-keygen tail head'.split(' ')},
  javascript: {c:['//'], q:['"',"'",'`'], kw:'const let var function return if else for while do class new this async await export import from default try catch finally throw typeof instanceof null undefined true false of use db'.split(' ')},
  json: {c:[], q:['"'], kw:'true false null'.split(' ')},
  yaml: {c:['#'], q:['"',"'"], kw:'true false null on off'.split(' ')},
  toml: {c:['#'], q:['"',"'"], kw:'true false'.split(' ')},
  markdown: {c:[], q:[], kw:[]},
  text: {c:[], q:['"'], kw:[]}
};

// Single-pass lexical highlighter returning escaped HTML wrapped in `.tok-*` spans.
function hl(code, lang){
  var cfg = HL[lang] || HL.text;
  var kw = {};
  var kwList = Array.isArray(cfg.kw) ? cfg.kw : String(cfg.kw || '').split(/\s+/);
  kwList.forEach(function(k){ if(k) kw[k.toLowerCase()] = 1; });
  var out = '', i = 0, n = code.length;
  var wordStart = /[A-Za-z_$]/, wordChars = /[A-Za-z0-9_$-]/;
  while(i < n){
    var ch = code.charAt(i);
    // Match single-line comments to end of line before scanning strings or numbers.
    var wasComment = false;
    for(var ci = 0; ci < cfg.c.length; ci++){
      var cs = cfg.c[ci];
      if(code.substr(i, cs.length) === cs){
        var j = code.indexOf('\n', i); if(j < 0) j = n;
        out += '<span class="tok-c">' + esc(code.slice(i, j)) + '</span>';
        i = j; wasComment = true; break;
      }
    }
    if(wasComment) continue;
    // Match quoted strings (including Python triple quotes) while honoring backslash escapes.
    if(cfg.q.indexOf(ch) >= 0){
      var q = ch, j = i + 1;
      if(lang === 'python' && code.substr(i, 3) === q+q+q){ q = q+q+q; j = i + 3; }
      while(j < n){
        if(code.charAt(j) === '\\'){ j += 2; continue; }
        if(code.substr(j, q.length) === q){ j += q.length; break; }
        j++;
      }
      if(j > n) j = n;
      out += '<span class="tok-s">' + esc(code.slice(i, j)) + '</span>';
      i = j; continue;
    }
    // Highlight numeric literals (ints, decimals, hex/octal suffixes).
    if(/[0-9]/.test(ch)){
      var j2 = i;
      while(j2 < n && /[0-9a-fA-FoO_.]/.test(code.charAt(j2))) j2++;
      out += '<span class="tok-n">' + esc(code.slice(i, j2)) + '</span>';
      i = j2; continue;
    }
    // Match identifiers and classify language keywords, PowerShell `$vars`, or `Verb-Noun` cmdlets.
    if(wordStart.test(ch)){
      var j3 = i;
      while(j3 < n && wordChars.test(code.charAt(j3))) j3++;
      var w = code.slice(i, j3), lw = w.toLowerCase();
      if(kw[lw]) out += '<span class="tok-k">' + esc(w) + '</span>';
      else if(cfg.vars && w.charAt(0) === '$') out += '<span class="tok-v">' + esc(w) + '</span>';
      else if(cfg.cmdlet && /^[A-Za-z]+-[A-Za-z]+$/.test(w)) out += '<span class="tok-f">' + esc(w) + '</span>';
      else out += esc(w);
      i = j3; continue;
    }
    out += esc(ch); i++;
  }
  return out;
}

/* --- block renderers --- */
// Render a macOS-framed code block with copy button, syntax highlighting, and optional stdout block.
function codeBlock(b){
  var lang = b.lang || 'text';
  var code = (b.code || '').replace(/^\n/, '').replace(/\s+$/, '');
  return '<figure class="cblk" data-lang="'+lang+'">'
    + '<figcaption class="cbhead"><span class="cbdots"><i></i><i></i><i></i></span>'
    + '<span class="cblang">'+esc(lang)+'</span>'
    + '<span class="cblabel">'+(b.label ? esc(b.label) : '')+'</span>'
    + '<button class="copybtn" type="button" aria-label="Copy code">copy</button></figcaption>'
    + '<pre><code>'+hl(code, lang)+'</code></pre>'
    + (b.out ? '<div class="cbout"><div class="cbo-h">OUTPUT</div><pre>'+esc(b.out.replace(/^\n/, '').replace(/\s+$/, ''))+'</pre></div>' : '')
    + '</figure>';
}
// Render a responsive scrollable comparison table with optional footer caption.
function tableBlock(tb){
  return '<div class="tblwrap"><table class="tbl"><thead><tr>'
    + tb.head.map(function(hd){ return '<th>'+hd+'</th>'; }).join('')
    + '</tr></thead><tbody>'
    + tb.rows.map(function(r){ return '<tr>'+r.map(function(cd){ return '<td>'+cd+'</td>'; }).join('')+'</tr>'; }).join('')
    + '</tbody></table>'
    + (tb.cap ? '<div class="tblcap">'+esc(tb.cap)+'</div>' : '')
    + '</div>';
}
// Render a styled editorial tip/info/warn/danger/Windows callout block.
function noteBlock(n){
  var m = NOTE_META[n.t] || NOTE_META.info;
  return '<div class="callout '+m.css+'"><div class="cicon">'+ico(n.t==='warn'||n.t==='danger'?'alert':n.t==='tip'?'sparkle':'info')+'</div><div class="cbody2">'
    + '<div class="ct">'+(n.t==='win' ? '<span class="wbadge">WINDOWS</span>' : '')+n.title+'</div>'
    + '<div class="cx">'+n.text+'</div></div></div>';
}
// Dispatch each heterogeneous lesson block object to its specialized HTML renderer.
function renderBlocks(blocks){
  var out = '';
  blocks.forEach(function(b){
    if(b.field){out+=fieldBlock(b);return}
    if(b.fold){out+='<details class="learner"><summary>'+esc(b.fold)+'</summary>';return}
    if(b.endfold){out+='</details>';return}
    if(b.qwplay){out+=qwForm();return}
    if(b.sources6){out+='<div class="sources6">Reference · '+b.sources6+'</div>';return}
    if(b.map){out+=mapDiagram(b.map);return}
    if(b.flow){out+=stepFlow(b.flow);return}
    if(b.setup){out+=runHelp(b.setup,false);return}
    if(b.sim){out+=simulator(b.sim);return}
    if(b.task){out+=challenge(b);return}
    if(b.bridge){out+='<div class="pathbox"><small>Connect the concepts</small><div class="tools"><button data-visit="'+b.bridge+'">Revisit '+esc(b.name)+' ↗</button></div>'+(b.source?'<a href="'+b.source[1]+'" target="_blank" rel="noopener noreferrer">Further reading · '+esc(b.source[0])+' ↗</a>':'')+'</div>';return}
    if(b.stage !== undefined){ out += stageDivider(b.stage); return; }
    if(b.h !== undefined){ out += '<h2 class="lh">'+b.h+'</h2>'; return; }
    if(b.sub !== undefined){ out += '<h3 class="lsh">'+b.sub+'</h3>'; return; }
    if(b.p !== undefined){ out += '<p class="lp">'+b.p+'</p>'; return; }
    if(b.list){ out += '<ul class="llist">'+b.list.map(function(x){ return '<li>'+x+'</li>'; }).join('')+'</ul>'; return; }
    if(b.steps){ out += '<ol class="lsteps">'+b.steps.map(function(x){ return '<li>'+x+'</li>'; }).join('')+'</ol>'; return; }
    if(b.code){ out += codeBlock(b); return; }
    if(b.table){ out += tableBlock(b.table); return; }
    if(b.note){ out += noteBlock(b.note); return; }
    if(b.kgrid){
      out += '<div class="kgrid">'+b.kgrid.map(function(cd){
        return '<div class="kcard"><div class="ki">'+cd.i+'</div><div class="kt">'+cd.t+'</div><div class="kd">'+cd.d+'</div></div>';
      }).join('')+'</div>';
      return;
    }
    if(b.fig){
      out += '<figure class="fig"><div class="ft">'+b.fig.t+'</div>'+b.fig.svg
           + (b.fig.cap ? '<figcaption class="fcap">'+b.fig.cap+'</figcaption>' : '') + '</figure>';
      return;
    }
    if(b.math !== undefined){ out += '<div class="mathblk"><div class="mx">$$' + b.math + '$$</div>'
      + (b.mcap ? '<div class="mcap">' + b.mcap + '</div>' : '') + '</div>'; return; }
    if(b.iq){
      out += '<section class="iqwrap"><div class="iqhead">Interview corner · '+b.iq.length+' questions</div>'
        + b.iq.map(function(qa, i){
            return '<details class="iq"><summary><span class="iqn">Q'+(i+1)+'</span><span class="iqq">'+inlineCode(qa.q)+'</span><span class="chev">›</span></summary><div class="iqa">'+inlineCode(qa.a)+'</div></details>';
          }).join('') + '</section>';
      return;
    }
    if(b.hw){
      out += '<section class="hwwrap"><div class="hwhead">Practice exercises</div><ol>'
        + b.hw.map(function(x){ return '<li>'+x+'</li>'; }).join('') + '</ol></section>';
      return;
    }
  });
  return out;
}

/* ================= MATH ENGINE (KaTeX · Data & Math for ML) ================= */
// Typeset `$$...$$` and `\(...\)` TeX expressions inside `root` while ignoring code/pre elements.
function renderMathIn(root){
  if(!root) return;
  if(typeof katex === 'undefined' || typeof renderMathInElement !== 'function') return;
  try {
    renderMathInElement(root, {
      delimiters: [
        {left: '$$', right: '$$', display: true},
        {left: '\\(', right: '\\)', display: false}
      ],
      ignoredTags: ['script', 'noscript', 'style', 'textarea', 'pre', 'code', 'option'],
      throwOnError: false
    });
  } catch(e) { /* keep raw TeX visible rather than breaking the lesson */ }
}
// Render a sequential step-by-step worked pipeline flow card.
function stepFlow(data){
  return '<figure class="flow"><figcaption class="kicker">Worked example · follow the data</figcaption><ol>'+data.map((d,i)=>'<li><small>'+pad2(i+1)+'</small><strong>'+esc(d[0])+'</strong><span>'+esc(d[1])+'</span></li>').join('')+'</ol></figure>';
}
