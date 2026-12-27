"use strict";
// Build the 3-round lesson check HTML: Round 1 (concept match), Round 2 (scenario choice), Round 3 (oral recall).
function checkBlock(k){
 const q=CHECKS[k],seq=shuffleV3([1,2]),[label,choices]=QUIZ[k];
 const bs=CONTENT[k].blocks,iq=bs.find(b=>b.iq)?.iq?.[0],task=bs.find(b=>b.task);
 // Use the first interview Q&A as the oral prompt when present, otherwise fall back to the lesson task.
 const prompt=iq?inlineCode(iq.q):esc(task.task),answer=iq?inlineCode(iq.a):esc(task.solution);
 return '<section class="practice" data-check="'+k+'"><small>Lesson quiz · 3 rounds</small><span class="quizResult" aria-live="polite"></span><div class="round"><h3>1 · '+(CONTENT[k].appliedQuiz?esc(label):'Which explanation belongs with “'+esc(label)+'”?')+'</h3><div class="answers">'+shuffleV3(choices.map((v,id)=>({v,id}))).map(({v,id},i)=>'<button data-pick="'+id+'" aria-pressed="false"><b>'+('ABC'[i])+'</b>'+esc(v)+'</button>').join('')+'</div><div class="feedback" role="status"></div></div><div class="round"><h3>2 · '+esc(q[0])+'</h3><div class="answers">'+seq.map((a,i)=>'<button data-answer="'+a+'" aria-pressed="false"><b>'+('AB'[i])+'</b>'+esc(q[a])+'</button>').join('')+'</div><div class="feedback" role="status"></div></div><div class="round"><h3>3 · Explain it aloud</h3><p>'+prompt+'</p><details><summary>Compare and self-score</summary><div class="oralAnswer">'+answer+'</div><div class="tools"><button data-grade="0">Need practice</button><button data-grade="1">Explained it</button></div></details><div class="feedback" role="status"></div></div><div class="tools"><button data-resetquiz>Retry quiz</button><button data-sheet="'+k.split(':')[0]+'">Review cheat sheet</button></div></section>';
}
// Reflect previously saved quiz round outcomes onto the DOM buttons and feedback banners.
function showScore(el){
 const k=el.dataset.check,results=state.scores?.[k]||[];
 $('.quizResult',el).textContent=results.filter(v=>v===1).length+' / 3 checks · oral self-rated';
 const rounds=$$('.round',el);
 // Restore Round 1 multiple-choice feedback (highlight only when already answered correctly).
 if(rounds[0]&&(results[0]===0||results[0]===1)){
  if(results[0]===1){
   const b=$('[data-pick="'+QUIZ[k][2]+'"]',rounds[0]);
   if(b){b.setAttribute('aria-pressed','true');b.classList.add('right')}
   $('.feedback',rounds[0]).textContent='Correct. '+QUIZ[k][1][QUIZ[k][2]];
  }else $('.feedback',rounds[0]).textContent='Previously missed — try again.';
 }
 // Restore Round 2 scenario check button state and explanation text.
 if(rounds[1]&&(results[1]===0||results[1]===1)){
  const ok=results[1]===1,b=$('[data-answer="'+(ok?1:2)+'"]',rounds[1]);
  if(b){b.setAttribute('aria-pressed','true');b.classList.toggle('right',ok)}
  $('.feedback',rounds[1]).textContent=(ok?'Correct. ':'Try again. ')+CHECKS[k][3];
 }
 // Restore Round 3 oral self-assessment button state.
 if(rounds[2]&&(results[2]===0||results[2]===1)){
  const ok=results[2]===1,b=$('[data-grade="'+(ok?1:0)+'"]',rounds[2]);
  if(b){b.setAttribute('aria-pressed','true');b.classList.toggle('right',ok)}
  $('.feedback',rounds[2]).textContent=ok?'Self-assessed as ready.':'Saved for practice.';
 }
}
// Handle quiz button clicks: reset quiz rounds or score a round and persist pending retry bits.
function grade(b){
 const d=b.dataset,a=b.closest('[data-check]'),k=a.dataset.check;
 state.scores=state.scores||{};
 if('resetquiz'in d){
  // Clear stored scores/retry flags for this lesson and re-render freshly shuffled choices.
  delete state.scores[k];delete state.pending[k];delete state.wrong[k];
  saveState();a.innerHTML=new DOMParser().parseFromString(checkBlock(k),'text/html').body.firstChild.innerHTML;
  const fresh=a;showScore(fresh);fresh.scrollIntoView({block:'start'});return
 }
 // Identify round index (0=pick, 1=scenario, 2=oral) and check correctness against gold keys.
 const i='pick'in d?0:'answer'in d?1:2;
 const ok=i===0?+d.pick===QUIZ[k][2]:i===1?d.answer==='1':d.grade==='1';
 const v=state.scores[k]=state.scores[k]||[];
 v[i]=+ok;
 // Update pressed button classes and round-level explanatory feedback.
 const row=b.closest('.round');
 $$('button',row).forEach(x=>{x.setAttribute('aria-pressed',String(x===b));x.classList.toggle('right',x===b&&ok)});
 $('.feedback',row).textContent=(i===2?(ok?'Self-assessed as ready.':'Saved for practice.'):(ok?'Correct. ':'Try again. ')+(i?CHECKS[k][3]:QUIZ[k][1][QUIZ[k][2]]));
 // Update retry bitmask and reset spaced-repetition streak if scenario check was missed.
 recordSkill(k,i,ok);
 if(i===1&&!ok&&state.reviews[k])state.reviews[k]={streak:0,next:0};
 showScore(a);saveState();
}
// Route lesson quiz, cheat sheet, study plan, concepts, and oral drill interactions via click delegation.
document.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return;
 const d=b.dataset;
 if('gotoquiz'in d)$('#view-topic [data-check]').scrollIntoView({block:'start'});
 if('track'in d)plan();
 if('sheet'in d)sheet(d.sheet);
 if('sheets'in d)sheets();
 if('concepts'in d)concepts();
 if('drills'in d)prep();
 if('round'in d)startRound(+d.round);
 // Persist oral drill self-rating (1 = retry, 2 = mastered) and advance to the next card.
 if('rate'in d){state.ratings=state.ratings||{};state.ratings[ivec[cursor]]=+d.rate;saveState();cursor++;drill()}
 if('slide'in d){cursor+=+d.slide;drill()}
 if(['answer','pick','grade','resetquiz'].some(k=>k in d))grade(b);
});
