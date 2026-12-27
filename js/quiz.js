"use strict";
function checkBlock(k){
 const q=CHECKS[k],seq=shuffleV3([1,2]),[label,choices]=QUIZ[k];
 const bs=CONTENT[k].blocks,iq=bs.find(b=>b.iq)?.iq?.[0],task=bs.find(b=>b.task);
 const prompt=iq?inlineCode(iq.q):esc(task.task),answer=iq?inlineCode(iq.a):esc(task.solution);
 return '<section class="practice" data-check="'+k+'"><small>Lesson quiz · 3 rounds</small><span class="quizResult" aria-live="polite"></span><div class="round"><h3>1 · '+(CONTENT[k].appliedQuiz?esc(label):'Which explanation belongs with “'+esc(label)+'”?')+'</h3><div class="answers">'+shuffleV3(choices.map((v,id)=>({v,id}))).map(({v,id},i)=>'<button data-pick="'+id+'" aria-pressed="false"><b>'+('ABC'[i])+'</b>'+esc(v)+'</button>').join('')+'</div><div class="feedback" role="status"></div></div><div class="round"><h3>2 · '+esc(q[0])+'</h3><div class="answers">'+seq.map((a,i)=>'<button data-answer="'+a+'" aria-pressed="false"><b>'+('AB'[i])+'</b>'+esc(q[a])+'</button>').join('')+'</div><div class="feedback" role="status"></div></div><div class="round"><h3>3 · Explain it aloud</h3><p>'+prompt+'</p><details><summary>Compare and self-score</summary><div class="oralAnswer">'+answer+'</div><div class="tools"><button data-grade="0">Need practice</button><button data-grade="1">Explained it</button></div></details><div class="feedback" role="status"></div></div><div class="tools"><button data-resetquiz>Retry quiz</button><button data-sheet="'+k.split(':')[0]+'">Review cheat sheet</button></div></section>';
}
function showScore(el){
 const k=el.dataset.check,results=state.scores?.[k]||[];
 $('.quizResult',el).textContent=results.filter(v=>v===1).length+' / 3 checks · oral self-rated';
 const rounds=$$('.round',el);
 if(rounds[0]&&(results[0]===0||results[0]===1)){
  if(results[0]===1){
   const b=$('[data-pick="'+QUIZ[k][2]+'"]',rounds[0]);
   if(b){b.setAttribute('aria-pressed','true');b.classList.add('right')}
   $('.feedback',rounds[0]).textContent='Correct. '+QUIZ[k][1][QUIZ[k][2]];
  }else $('.feedback',rounds[0]).textContent='Previously missed — try again.';
 }
 if(rounds[1]&&(results[1]===0||results[1]===1)){
  const ok=results[1]===1,b=$('[data-answer="'+(ok?1:2)+'"]',rounds[1]);
  if(b){b.setAttribute('aria-pressed','true');b.classList.toggle('right',ok)}
  $('.feedback',rounds[1]).textContent=(ok?'Correct. ':'Try again. ')+CHECKS[k][3];
 }
 if(rounds[2]&&(results[2]===0||results[2]===1)){
  const ok=results[2]===1,b=$('[data-grade="'+(ok?1:0)+'"]',rounds[2]);
  if(b){b.setAttribute('aria-pressed','true');b.classList.toggle('right',ok)}
  $('.feedback',rounds[2]).textContent=ok?'Self-assessed as ready.':'Saved for practice.';
 }
}
function grade(b){
 const d=b.dataset,a=b.closest('[data-check]'),k=a.dataset.check;
 state.scores=state.scores||{};
 if('resetquiz'in d){
  delete state.scores[k];delete state.pending[k];delete state.wrong[k];
  saveState();a.innerHTML=new DOMParser().parseFromString(checkBlock(k),'text/html').body.firstChild.innerHTML;
  const fresh=a;showScore(fresh);fresh.scrollIntoView({block:'start'});return
 }
 const i='pick'in d?0:'answer'in d?1:2;
 const ok=i===0?+d.pick===QUIZ[k][2]:i===1?d.answer==='1':d.grade==='1';
 const v=state.scores[k]=state.scores[k]||[];
 v[i]=+ok;
 const row=b.closest('.round');
 $$('button',row).forEach(x=>{x.setAttribute('aria-pressed',String(x===b));x.classList.toggle('right',x===b&&ok)});
 $('.feedback',row).textContent=(i===2?(ok?'Self-assessed as ready.':'Saved for practice.'):(ok?'Correct. ':'Try again. ')+(i?CHECKS[k][3]:QUIZ[k][1][QUIZ[k][2]]));
 recordSkill(k,i,ok);
 if(i===1&&!ok&&state.reviews[k])state.reviews[k]={streak:0,next:0};
 showScore(a);saveState();
}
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
 if('rate'in d){state.ratings=state.ratings||{};state.ratings[ivec[cursor]]=+d.rate;saveState();cursor++;drill()}
 if('slide'in d){cursor+=+d.slide;drill()}
 if(['answer','pick','grade','resetquiz'].some(k=>k in d))grade(b);
});
