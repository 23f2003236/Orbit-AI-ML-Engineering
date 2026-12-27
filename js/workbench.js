"use strict";
// Encapsulated workbench module providing line reconstruction, code step traces, scratchpad drafts, and transfer cases.
(()=>{
 // Step-by-step mental model execution traces shown in the workbench for tricky lessons.
 const traces={
 'python:1':['a = [[1]]     a → A → C[1]','b = a.copy()  b → B → C[1]\n              a → A ↗','b[0].append(2)\nA → C[1,2] ← B','b.append([3])\nA → C[1,2]\nB → C[1,2], D[3]\nOnly B has a second child.'],
 'dsa:5':['sum([2,3])\nframe 1 waits for 2 + sum([3])','sum([3])\nframe 2 waits for 3 + sum([])\nframe 1 paused','sum([]) → 0\nbase case ends descent','frame 2 returns 3 + 0 = 3','frame 1 returns 2 + 3 = 5\nSlicing every suffix also copies elements. Use an index to avoid those copies.'],
 'python:10':['t=0 · create tasks A, B\nready [A,B]    waiting []','A awaits slow I/O\nready [B]      waiting [A]','B awaits fast I/O\nready []       waiting [A,B]','B completes first\nready []       waiting [A]','A completes\nawait gather(A,B) returns [result A,result B] in input order. A blocking call before the first await delays both tasks.'],
 'transformers:1':['At token 2, raw scores [0, ln 3, 8]\nPosition 3 belongs to the future.','Mask → [0, ln 3, −∞]\nexp → [1, 3, 0]','Normalize by 4 → [0.25, 0.75, 0]\nValues [2,6,99]','Output 0.25 × 2 + 0.75 × 6 = 5\nChanging 99 cannot change this output.'],
 'sql:2':['orders [A,B]\nitems [(A,1),(A,2),(A,3)]','Match A → (A,1) (A,2) (A,3)','Preserve B → (B,NULL)','COUNT(*) → 4\nCOUNT(item_id) → 3\nCOUNT(DISTINCT order_id) → 2']
 };
 // Open the Code Practice modal for lesson `k` (missing line test, blank scratchpad, and numeric transfer case).
 function practice(k){
   const {blocks,workshop:w}=CONTENT[k],b=blocks[w.block],id=k.split(':')[0];
   const lines=b.code.split(/\r?\n/),target=lines[w.line].trim();
   const guides=Object.keys(w.guide).map(Number);
   const lab=labkey(id),[question,hint,gold,reason]=CONTENT[lab].transfer;
   // Suggest the highest-priority prerequisite or previous lesson when missed or incomplete.
   const deps=INTRO[id].slice(3);
   if(+k.split(':')[1])deps.push(id+':'+(+k.split(':')[1]-1));
   const prior=deps.find(a=>state.wrong[a])||deps.find(a=>!state.done[a]);
   const trace=traces[k];
   // Helper builders for disclosure panels and line-highlighted code snippets.
   const fold=(title,body)=>'<details><summary>'+title+'</summary>'+body+'</details>';
   const snippet=(i,hide)=>'<pre>'+lines.map((x,n)=>n===i?'<mark>'+esc(hide?x.replace(target,()=> '⟪ missing line ⟫'):x)+'</mark>':esc(x)).join('\n')+'</pre>';
   dialog('Code practice · '+topicName(k),'<section class="workpad" id="bench">'+
    '<div class="tools"><button data-coding>Tested coding tasks</button>'+(codingTasks[k]?'<button data-challenge="'+k+'">Solve · '+esc(codingTasks[k][0])+'</button>':'')+'</div>'+
    (prior?'<div class="tools"><button data-visit="'+prior+'">'+(state.wrong[prior]?'Repair a missed prerequisite':'Warm up first')+' · '+esc(topicName(prior))+'</button></div>':'')+
    (trace?'<h3>Step through the state</h3><pre id="traceState"></pre><div class="tools"><button id="backStep">Previous</button><button id="nextStep">Next step</button></div>':'')+
    '<p id="practiceState"></p><h3>1 · Restore the missing line</h3><p>'+esc(b.label)+' · '+esc(b.lang)+' · line '+(w.line+1)+'</p>'+
    snippet(w.line,true)+'<label>Write the original line without leading indentation<textarea rows="2" spellcheck="false" id="patchLine"></textarea></label>'+
    '<div class="tools"><button id="matchLine">Check text</button></div><p role="status" id="lineResult"></p>'+
    fold('Hint · role of the line','<p>'+esc(w.guide[w.line]||DEFS[k])+'</p>')+
    fold('Hint · first characters','<pre>'+esc(target.slice(0,Math.max(1,Math.floor(target.length/4))))+'…</pre>')+
    fold('Read the reference and trace the code','<pre>'+esc(target)+'</pre>'+(guides.length?'<label>Python statement<select id="whichLine">'+guides.map(i=>'<option value="'+i+'" '+(i===w.line?'selected':'')+'>L'+(i+1)+' · '+esc(lines[i].trim().slice(0,70))+'</option>').join('')+'</select></label><p id="walkNote"></p><div id="walkCode"></div>':'<p>'+esc(CHECKS[k][3])+'</p>')+(b.out?'<h4>Recorded output</h4><pre>'+esc(b.out)+'</pre>':''))+
    '<h3>2 · Rebuild from a blank file</h3><p>Recreate “'+esc(b.label)+'” from memory. Change one input and predict the result. Run in the lesson environment and compare. This scratchpad only downloads text. Closing it discards edits.</p>'+
    '<textarea id="scratch" aria-label="Practice file" rows="7" spellcheck="false"></textarea><div class="tools"><button id="saveDraft">Download draft</button><button id="selfCheck">I verified my result</button></div>'+
    fold('Compare with the source','<pre>'+esc(b.code)+'</pre>')+
    '<h3>3 · Chapter case · '+esc(byId(id).name)+'</h3><p>'+esc(question)+'</p><label>Enter a number without units<textarea id="caseValue" inputmode="decimal" rows="1"></textarea></label><div class="tools"><button id="checkCase">Check answer</button></div><p id="caseResult" role="status"></p>'+
    fold('Hint','<p>'+esc(hint)+'</p>')+fold('Worked solution','<p>'+gold+' · '+esc(reason)+'</p>')+
    '<div class="tools"><button data-visit="'+lab+'">Chapter lab →</button></div></section>');
   // Refresh the 3-bit practice status line (bit 1=line, bit 2=rebuild, bit 4 on lab=chapter case).
   function status(){
     const bits=state.practice[k]||0;
     $('#practiceState').textContent='Line '+(bits&1?'matched':'open')+' · Rebuild '+(bits&2?'self-verified':'open')+' · Shared case '+(state.practice[lab]&4?'solved':'open');
   }
   function credit(key,bit){state.practice[key]=(state.practice[key]||0)|bit;saveState();status()}
   status();
   // Auto-scroll highlighted target lines into vertical center inside <pre> viewports.
   const center=root=>{const mark=$('mark',root);if(mark){const pre=mark.closest('pre');pre.scrollTop=mark.getBoundingClientRect().top-pre.getBoundingClientRect().top-pre.clientHeight/2}};
   center($('#bench'));
   // Wire optional step-by-step state viewer buttons when a trace exists for this lesson.
   if(trace){
     let i=0;
     function paint(){ $('#traceState').textContent=(i+1)+' / '+trace.length+'\n'+trace[i];$('#backStep').disabled=!i;$('#nextStep').disabled=i===trace.length-1 }
     $('#backStep').onclick=()=>{i--;paint()};$('#nextStep').onclick=()=>{i++;paint()};paint();
   }
   // Wire statement inspector dropdown to display the line's explanatory note when opened.
   if(guides.length){
     const sel=$('#whichLine');
     sel.onchange=()=>{$('#walkNote').textContent=w.guide[sel.value];$('#walkCode').innerHTML=snippet(Number(sel.value),false);center($('#walkCode'))};
     sel.closest('details').ontoggle=()=>{if(sel.closest('details').open)sel.onchange()};
   }
   // Check literal line text reconstruction and report the first column of any mismatch.
   $('#matchLine').onclick=()=>{
     const typed=$('#patchLine').value.trim();
     let i=0;while(i<target.length&&typed[i]===target[i])i++;
     $('#lineResult').textContent=typed===target?'Reference matched. This checks text only.':'First text difference at column '+(i+1)+'. Equivalent code can differ. Test your version locally.';
     if(typed===target)credit(k,1);
   };
   // Validate numeric chapter transfer-case input within floating-point tolerance.
   $('#checkCase').onclick=()=>{
     const s=$('#caseValue').value.trim(),ok=/^[+-]?(?:\d+\.?\d*|\.\d+)$/.test(s)&&Math.abs(Number(s)-gold)<=1e-12;
     $('#caseResult').textContent=ok?'Correct. '+reason:'Try again. '+hint;
     if(ok)credit(lab,4);
   };
   // Record manual verification and export the scratchpad buffer with matching language extension.
   $('#selfCheck').onclick=()=>credit(k,2);
   $('#saveDraft').onclick=()=>{
     const a=document.createElement('a');
     a.href=URL.createObjectURL(new Blob([$('#scratch').value],{type:'text/plain'}));
     a.download='orbit-'+k.replace(':','-')+'.'+({python:'py',sql:'sql',json:'json',yaml:'yaml',bash:'sh',powershell:'ps1',javascript:'js',toml:'toml',markdown:'md'}[b.lang]||'txt');
     document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),15000);
   };
 }
 // Launch Code Practice modal whenever a lesson [data-workshop] trigger is clicked.
 document.addEventListener('click',e=>{
   const btn=e.target.closest('[data-workshop]');if(btn)practice(btn.dataset.workshop);
 });
})();