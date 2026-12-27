"use strict";
// Keep old storage untouched. Import only known fields and published lesson IDs.
// Namespace localStorage by pathname so multiple local/GitHub Pages copies stay isolated.
const dbKey='ai-book/v5/'+location.pathname;
// Sanitize and normalize imported or legacy (v2-v5) progress objects into the v5 schema.
function normalizeProgress(raw) {
  if (!raw || !raw.done || !raw.saved || !raw.wrong ||
      ![raw.done,raw.saved,raw.wrong].every(x=>typeof x==='object'&&!Array.isArray(x)))
    throw Error('Expected an Orbit progress backup');
  const result={practice:{},done:{},saved:{},wrong:{},reviews:{},scores:{},pending:{},ratings:{},evidence:{},last:''};
  // Preserve last visited lesson and active role track ('ai' or 'ml') when valid.
  if (typeof raw.last==='string' && Object.hasOwn(CONTENT,raw.last)) result.last=raw.last;
  result.role=raw.role==='ml'?'ml':'ai';
  // Filter coding task, portfolio build, and readiness screen flags to known IDs only.
  for(const [key,items] of Object.entries({solved:codingTasks,built:builds,screens})){
    result[key]={};
    for(const id of Object.keys(items))if(raw[key]?.[id]===true)result[key][id]=true;
  }
  // Copy valid per-lesson completion, quiz scores, spaced-repetition schedules, and retry bitmasks.
  for(const k of ready){
    if(Number.isInteger(raw.practice?.[k]))result.practice[k]=raw.practice[k]&7;
    for(const field of ['done','saved']) if(raw[field][k]) result[field][k]=true;
    const score=raw.scores?.[k], review=raw.reviews?.[k];
    if(Array.isArray(score)) result.scores[k]=score.slice(0,3).map(n=>n===1||n===0?n:null);
    if(Number.isSafeInteger(review?.next)&&review.next>=0&&Number.isSafeInteger(review?.streak)&&review.streak>=0)
      result.reviews[k]={next:review.next,streak:review.streak};
    let mask=Number.isInteger(raw.pending?.[k])?raw.pending[k]&7:0;
    result.scores[k]?.forEach((v,i)=>{if(v===0)mask|=1<<i});
    if(!mask&&raw.wrong[k])mask=2;
    if(mask){result.pending[k]=mask;result.wrong[k]=true}
  }
  // Restore interview prompt ratings, portfolio evidence gates, and reader display preferences.
  for(let i=1;i<=DRILLS.length;i++) if([1,2].includes(raw.ratings?.[i])) result.ratings[i]=raw.ratings[i];
  for(let i=0;i<gates.length;i++) if(raw.evidence?.[i]) result.evidence[i]=true;
  if([16,18,20,22].includes(raw.size)) result.size=raw.size;
  if(['list','grid'].includes(raw.layout)) result.layout=raw.layout;
  for(const k of ['paused','focus'])if(typeof raw[k]==='boolean')result[k]=raw[k];
  if([0,1,true,false].includes(raw.serif))result.serif=+raw.serif;
  return result;
}
// Probe localStorage access and migrate the newest saved state across versions 5 -> 2.
let state=normalizeProgress({done:{},saved:{},wrong:{}}),persist=true;
try {
  localStorage.getItem(dbKey);
} catch(e){persist=false}
if (persist) {
  for(const version of [5,4,3,2]){
    try {
      const raw=localStorage.getItem('ai-book/v'+version+'/'+location.pathname);
      if(!raw)continue;
      state=normalizeProgress(JSON.parse(raw));
      if(version!==5){
        try { localStorage.setItem(dbKey,JSON.stringify(state)); } catch(_){ persist=false; }
      }
      break;
    } catch(_){}
  }
}
// Maintain the 3-bit per-lesson retry mask (bit 0=pick, bit 1=scenario, bit 2=oral) and wrong flag.
function recordSkill(key,index,ok){
  const bit=1<<index;
  const mask=state.pending[key]||0;
  const next=ok?mask&~bit:mask|bit;
  if(next){state.pending[key]=next;state.wrong[key]=true}
  else {delete state.pending[key];delete state.wrong[key]}
}
// Render backup export/import buttons used inside Reading Settings.
function progressControls(){
  return '<h3>Progress backup</h3><p>Export before changing devices or filenames. Import replaces progress for this copy after confirmation.</p><div class="tools"><button data-backup>Export JSON</button><button data-restore>Import JSON</button><input type="file" hidden id="progressFile" accept=".json"></div><p id="backupMessage" role="status"></p>';
}
// Handle JSON export download and hidden file picker trigger.
document.addEventListener('click',e=>{
  if(e.target.closest('[data-backup]')){
    const a=document.createElement('a');
    a.href=URL.createObjectURL(new Blob([JSON.stringify({version:5,state})],{type:'application/json'}));
    a.download='orbit-progress.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000);
  }
  if(e.target.closest('[data-restore]'))$('#progressFile').click();
});
// Validate and import an uploaded Orbit progress JSON backup after user confirmation.
document.addEventListener('change',async e=>{
  if(e.target.id!=='progressFile')return;
  const message=$('#backupMessage'),file=e.target.files[0];
  if(!file)return;
  try{
    if(file.size>2000000)throw Error('Backup is too large');
    const data=JSON.parse(await file.text());
    if(data.version!==undefined&&![2,3,4,5].includes(data.version))throw Error('Unknown backup version');
    const fresh=normalizeProgress(data.state??data);
    if(!confirm('Replace current progress with this backup? '+Object.keys(fresh.done).length+' completed lessons.'))return;
    localStorage.setItem(dbKey,JSON.stringify(fresh));
    location.reload();
  }catch{message.textContent='Import failed. Check the backup format and browser storage.'}
  finally{e.target.value=''}
});