"use strict";
(()=>{
 const worker='https://orbit-ai-ml-engineering.23f2003236.workers.dev';
 const cloud=[worker,'https://23f2003236.github.io'].includes(location.origin);
 const skip=new Set('a an i can you this that and are to in how why when does what for is the me explain with my of please do or hai kya ka se ki ko bhai samjhao kaise aur matlab hota batao example give lesson about'.split(' '));
 const tokens=s=>[...new Set((s.toLowerCase().match(/[\p{L}\p{M}\d_]+/gu)||[]).filter(t=>!skip.has(t)))];
 const plain=t=>String(t).replace(/<[^>]*>/g,' ').replace(/\s+/g,' ').trim();
 let index,df;
 function lookup(q,focus){
   if(!index){
     df=new Map();
     index=ready.map(k=>{
       const c=byId(k.split(':')[0]);
       const parts=CONTENT[k].blocks.filter(b=>b.p).map(b=>plain(b.p));
       const weights=new Map();
       for(const [text,score] of [[parts.join(' '),1],[c.name,2],[DEFS[k],4],[topicName(k),8]]){
         for(const word of tokens(text))weights.set(word,score);
       }
       for(const word of weights.keys())df.set(word,(df.get(word)||0)+1);
       return {k,parts,weights};
     });
   }
   const words=tokens(q);
   const weight=w=>Math.log(1+ready.length/(df.get(w)||1));
   const scored=index.map(({k,parts,weights})=>{
     let score=words.reduce((n,w)=>n+weight(w)*(weights.get(w)||0),0);
     if(k===focus)score+=score?6:0.1;
     return {k,parts,score};
   }).filter(x=>x.score>0).sort((a,b)=>b.score-a.score).slice(0,3);
   const match=s=>tokens(s).reduce((n,w)=>n+(words.includes(w)?weight(w):0),0);
   return scored.map(({k,parts})=>({k,excerpt:parts.slice().sort((a,b)=>match(b)-match(a))[0]}));
 }
 let active,context,previous='',pending;
 const cancel=()=>{pending?.abort();pending=null};
 modal.addEventListener('close',cancel);
 function tutor(k){
   cancel();context=active=k;previous='';
   dialog('Orbit tutor','<section class="workpad" id="tutor"><small>Reading · '+esc(topicName(k))+'</small>'+
    '<div id="thread" role="log" aria-live="polite"></div><form><label>Ask in English or Hinglish<textarea rows="3" maxlength="900" required placeholder="Can you walk me through an example?"></textarea></label>'+
    (cloud?'<label><input type="checkbox" name="ai"> Ask NVIDIA AI</label><p>With AI enabled, Cloudflare and NVIDIA receive your question, previous AI question and a lesson excerpt. Avoid secrets or personal details. Check generated answers against the book.</p>':'<p>Offline study mode · answers are excerpts from the book.</p>')+
    '<div class="tools"><button class="primary" type="submit">Ask</button><button type="button" id="clearChat">Clear</button><button type="button" id="stopChat" disabled>Stop</button></div></form></section>');
   const log=$('#thread'),form=$('#tutor form'),box=$('textarea',form),submit=$('[type=submit]',form);
   const busy=on=>{submit.disabled=on;$('#stopChat',form).disabled=!on};
   function add(label,answer,refs=[]){
     const row=document.createElement('article');
     row.innerHTML='<small>'+esc(label)+'</small><div class="reply"></div><div class="tools">'+refs.map(({k})=>'<button data-visit="'+k+'">'+esc(topicName(k))+' ↗</button>').join('')+'</div>';
     $('.reply',row).textContent=answer;
     log.append(row);while(log.children.length>14)log.firstChild.remove();
     log.scrollTop=log.scrollHeight;
     return row;
   }
   const reset=()=>{cancel();busy(false);previous='';active=context;log.replaceChildren();box.value='';box.focus()};
   $('#clearChat').onclick=reset;
   $('#stopChat').onclick=()=>{cancel();busy(false);add('Stopped','You can ask a new question.')};
   form.onkeydown=e=>{e.stopPropagation();if(e.target===box&&e.key==='Enter'&&!e.shiftKey&&!e.isComposing){e.preventDefault();if(!pending)form.requestSubmit()}};
   form.onsubmit=async e=>{
     e.preventDefault();
     const question=box.value.trim();
     if(pending||!question)return;
     if(/(?:nvapi-|sk-|bearer\s+)\S{12}/i.test(question)){box.value='';add('Private information','Remove the credential and rotate it before continuing.');return}
     add('You',question);box.value='';
     const refs=lookup(question,active);
     const {k,excerpt}=refs[0];active=k;
     let label='Book excerpt · local';
     if(cloud&&form.elements.ai.checked){
       const request=pending=new AbortController();
       const timer=setTimeout(()=>request.abort(),28000);
       const loading=add('Orbit','Thinking…');busy(true);
       try{
         const lesson=byId(k.split(':')[0]).level.slice(1)+'/'+k;
         const r=await fetch(worker+'/api/tutor',{method:'POST',credentials:'omit',referrerPolicy:'no-referrer',
           headers:{'Content-Type':'application/json'},body:JSON.stringify({question,lesson,previous}),signal:request.signal});
         if(r.status===429)label='AI busy · retry in a minute · local excerpt';
         if(!r.ok)throw Error();
         const {answer}=await r.json();
         if(!answer||typeof answer!=='string')throw Error();
         if(pending!==request)return;
         previous=question.slice(0,500);
         add('NVIDIA AI · lesson context below',answer,refs.slice(0,1));return;
       }catch{
         if(pending!==request)return;
         if(!label.includes('busy'))label='AI unavailable · local excerpt';
       }finally{
         clearTimeout(timer);loading.remove();
         if(pending===request){pending=null;busy(false);box.focus()}
       }
     }
     const clue=/quiz|practice|test me/i.test(question)?'\n\nTry this · '+CHECKS[k][0]:'\n\n'+excerpt.slice(0,720)+(excerpt.length>720?'…':'');
     add(label,topicName(k)+'\n'+plain(DEFS[k])+clue,refs);box.focus();
   };
   box.focus();
 }
 document.addEventListener('click',e=>{
   const btn=e.target.closest('[data-tutor]');
   if(btn)tutor(btn.closest('.hubnav')&&state.last?state.last:btn.dataset.tutor);
 });
})();