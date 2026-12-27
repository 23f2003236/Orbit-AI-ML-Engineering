"use strict";
// Active topic bucket index (-1 all, -2 retry, -3 unseen), prompt ID vector, and cursor position.
let interviewFilter=-1,ivec=[],cursor=0;
// Render the Interview Studio hub listing total progress across all 18 topic rounds.
function prep(){
 const ratings=state.ratings||{};
 // Count prompts marked "Practice again" (rating === 1) for quick retry filtering.
 const marked=Object.values(ratings).filter(x=>x===1).length;
 dialog('Interview studio',hubNav()+'<p>223 practice prompts across 18 areas, adapted from the supplied interview guide. Answer aloud before revealing the notes. Score your own response. Give a mechanism, a concrete example and a limitation. For project questions, use your own evidence.</p><div class="tools"><button data-screens>Readiness assessment</button><button data-mock>'+mockRounds.length+' mock interviews</button><button data-reviewwork>Portfolio review</button><button data-round="-1">All 223</button><button data-round="-2">Retry · '+marked+'</button><button data-round="-3">Unseen · '+(223-Object.keys(ratings).length)+'</button></div>'+sessions.map(([n,t],i)=>{
 // Determine the inclusive end ID for session i and count mastered prompts (rating === 2).
 let end=(sessions[i+1]?.[0]||224)-1, done=0;for(let j=n;j<=end;j++)if(ratings[j]===2)done++;
 return '<button class="rowlink" data-round="'+i+'"><small>'+pad2(i+1)+'</small><span>'+esc(t)+'</span><em>'+done+' / '+(end-n+1)+' ready</em> →</button>'
 }).join(''));
}
// Build the filtered queue of drill IDs for either a special filter (<0) or session range (>=0).
function startRound(i){
 interviewFilter=i;
 const rates=state.ratings||{};
 ivec=DRILLS.map((_,j)=>j+1).filter(n=>i===-1||i===-2&&rates[n]===1||i===-3&&!rates[n]||i>=0&&n>=sessions[i][0]&&n<(sessions[i+1]?.[0]||224));
 cursor=0;drill();
}
// Render the current oral interview flashcard or end-of-set summary when cursor reaches the end.
function drill(){
 const n=ivec[cursor];
 if(!n){dialog('Interview studio','<p>'+(ivec.length?'End of this set. Revisit the prompts you marked for another attempt.':'No questions in this set yet.')+'</p><div class="tools"><button data-drills>All topics</button><button data-round="-2">Review missed prompts</button></div>');return}
 // Resolve question/answer text and matching session metadata (last session whose start ID <= n).
 const [q,a]=DRILLS[n-1],ref=sessions.filter(x=>x[0]<=n).pop();
 dialog('Interview studio','<div class="tools"><button data-drills>← Topics</button><button data-visit="'+ref[2]+'">Related lesson ↗</button></div><div class="interviewCard"><small>'+esc(ref[1])+' · Q'+n+' · '+(cursor+1)+' of '+ivec.length+'</small><h3>'+esc(q)+'</h3><p>Try a 30-second answer, then give one concrete example.</p><details><summary>Compare your answer</summary><p>'+esc(a)+'</p><details><summary>Follow-up for this topic</summary><p>'+esc(V3FOLLOW[sessions.indexOf(ref)][0])+'</p><p>'+esc(V3FOLLOW[sessions.indexOf(ref)][1])+'</p><p>Give an example from your work, the failure you tested and the metric that changed.</p></details><div class="tools"><button data-rate="1">Practice again</button><button data-rate="2" class="primary">I can explain it →</button></div></details></div><div class="tools">'+(cursor?'<button data-slide="-1">← Previous</button>':'')+'<button data-slide="1">Skip →</button></div>');
}
// Open the timed 20-minute mock interview rounds dialog when any [data-mock] button is clicked.
document.addEventListener('click', e=>{
  if(!e.target.closest('[data-mock]'))return;
  dialog('Mock interviews', '<div class="tools"><button data-drills>All interviews</button></div><p>Take 20 minutes per round. Spend three clarifying the contract, ten building an answer, five on the follow-up and two scoring it. Give one point each for a clear contract, working approach, failure case, trade-off and a measurable check. Repeat below four or after a missed safety constraint.</p>'+
    mockRounds.map(([name,q,answer,example,follow,reply,key],i)=>
      '<section class="sheetRow"><h3>'+pad2(i+1)+' · '+esc(name)+'</h3><p>'+esc(q)+'</p><details><summary>Compare your approach</summary><p>'+esc(answer)+'</p>'+codeBlock({lang:'text',code:example})+'<p>'+esc(follow)+'</p><details><summary>Follow-up answer</summary><p>'+esc(reply)+'</p>'+buttonList(key)+'</details></details></section>'
    ).join(''));
});
