"use strict";
// Render role switcher buttons (ML Engineer vs AI / GenAI Engineer) and studio assessment links.
function pathButtons(){
 return '<div class="tools">'+[['ml','ML Engineer'],['ai','AI / GenAI Engineer']].map(([id,title])=>
   '<button data-rolepath="'+id+'" class="'+(state.role===id?'primary':'')+'">'+title+'</button>').join('')+
   '<button data-screens>Readiness assessment</button><button data-coding>Tested coding tasks</button></div>';
}
// Build the bottom footer bar showing the next lesson in the learner's active role pathway.
function planStep(k){
 const keys=rolePaths[state.role].flatMap(t=>t[3].split(' '));
 const i=keys.indexOf(k);
 if(i<0)return '';
 const next=keys[i+1];
 return '<div class="tools"><button data-track>'+(state.role==='ml'?'ML':'AI')+' Engineer path</button>'+
   (next?'<button data-visit="'+next+'">Next in plan · '+esc(topicName(next))+' →</button>':'<button data-screens>Assess readiness →</button>')+'</div>';
}
// Summarize independent achievement metrics: lessons read, coding tasks passed, and projects built.
function progressSummary(){
 return '<p>Read · '+completed(ready)+' / '+ready.length+' &nbsp; Solved with tests · '+Object.keys(state.solved).length+' / '+Object.keys(codingTasks).length+
   ' &nbsp; Built independently · '+Object.keys(state.built).length+' / '+Object.keys(builds).length+'</p>';
}
// Render the list of independent portfolio project specifications inside Library -> Projects.
function buildList(){
 return '<h3>Independent portfolio projects</h3><p>Build the campaign system and one specialization. Start with your own implementation, then compare the field kit baselines.</p>'+
 Object.entries(builds).map(([id,b])=>'<button class="rowlink" data-build="'+id+'"><small>'+(state.built[id]?'Built':'Build')+'</small><span>'+esc(b.name)+'</span> →</button>').join('');
}
// Open the detail sheet for an independent portfolio project with commands, evidence rules, and checkbox.
function openBuild(id){
 const b=builds[id];
 dialog(b.name,'<div class="tools"><button data-library="projects">← Projects</button><button data-visit="'+b.key+'">Review lesson</button><button data-fieldkit>Field kit ↓</button></div>'+
 '<p>'+esc(b.brief)+'</p><ol>'+b.steps.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ol><h3>Compare the baseline</h3><p>Extract the kit. See BUILDS.md for setup and data sources.</p>'+
 codeBlock({lang:'powershell',code:b.run})+'<h3>What to submit</h3><p>'+esc(b.proof)+'</p><p>'+esc(b.fail)+'</p><label class="gate"><input type="checkbox" data-built="'+id+'" '+(state.built[id]?'checked':'')+'>Built independently · I can show the evidence</label><div class="tools"><button data-reviewwork>Portfolio review</button><button data-screens>Project defence</button></div>');
}
// Open the self-assessed interview readiness checklist covering debugging, coding, system design, and build defence.
function readiness(){
 dialog('Interview readiness',pathButtons()+progressSummary()+'<p>Work without a reference answer. Mark a round only after reproducing the evidence. This checklist is self-assessed.</p>'+
 screens.map(([name,task,pass],i)=>'<section class="sheetRow"><label class="gate"><input type="checkbox" data-screen="'+i+'" '+(state.screens[i]?'checked':'')+'>'+name+'</label><p>'+task+'</p><p><b>Pass when</b> '+pass+'</p></section>').join('')+
 '<div class="tools"><button data-fieldkit>Field kit ↓</button><button data-mock>Mock interviews</button><button data-track>Study plan</button></div>'+buildList());
}
// Open the list of Python-tested coding tasks and accept imported passing `.json` result reports.
function codingHome(){
 dialog('Tested coding tasks',progressSummary()+'<p>Write a solution, download the test file and run it locally with Python 3.13. Import the result here. Only passed tasks generate a result. Local files are self-practice evidence.</p>'+
 '<label>Import passed result <input type="file" accept=".json" data-results></label><p role="status" id="resultStatus"></p>'+
 Object.entries(codingTasks).map(([k,t])=>'<button class="rowlink" data-challenge="'+k+'"><small>'+(state.solved[k]?'Solved':'Try')+'</small><span>'+esc(t[0])+'</span><em>'+esc(topicName(k))+'</em> →</button>').join(''));
}
// Generate a self-contained runnable Python script bundling the learner's solution with strict output assertions.
function taskFile(k,solution){
 const [title,prompt,signature,cases]=codingTasks[k];
 const sql=signature==='SQL';
 // Embed SQLite queries as a JSON-encoded string so quotes/newlines remain safe inside Python source.
 const source=sql?'query = json.loads('+JSON.stringify(JSON.stringify(solution))+')':solution;
 return '# '+title+'\n# '+prompt+'\n'+`import copy, json, math, sqlite3
from pathlib import Path

${source}

# Deserialize hidden test cases and compare outputs while preserving exact types and float tolerances.
cases = json.loads(${JSON.stringify(JSON.stringify(cases))})
def matches(a,b):
    if isinstance(b,list):
        return isinstance(a,(list,tuple)) and len(a)==len(b) and all(matches(x,y) for x,y in zip(a,b))
    if type(b) in (float,int):
        return type(a) in (float,int) and math.isclose(a,b,abs_tol=1e-9)
    if isinstance(b,dict):
        return isinstance(a,dict) and a.keys()==b.keys() and all(matches(a[k],v) for k,v in b.items())
    return type(a) is type(b) and a == b

# Execute each test case against an immutable copy of args to catch in-place input mutation.
for index,(args,expected) in enumerate(cases,1):
    before = copy.deepcopy(args)
${sql?`    db = sqlite3.connect(":memory:")
    db.executescript("CREATE TABLE accounts(id); INSERT INTO accounts VALUES ('c'),('b'),('a'); CREATE TABLE events(owner,at,seq,status);")
    db.executemany("INSERT INTO events VALUES (?,?,?,?)",args)
    db.execute("PRAGMA query_only=ON")
    db.set_progress_handler(lambda: 1, 100000)
    got = db.execute(query).fetchall()
    db.close()`:'    got = '+signature.split('(')[0]+'(*args)'}
    if args != before or not matches(got,expected):
        raise AssertionError(f"Case {index}: {before!r} expected {expected!r}, got {got!r}. Preserve inputs.")
# Emit the verifiable completion report JSON only after every case passes.
report = Path(__file__).with_suffix(".json")
report.write_text(json.dumps(dict(orbit=1,task="${k}",passed=len(cases))),encoding="utf-8")
print("Passed",len(cases),"cases. Import",report)
`;
}
// Open an individual coding challenge editor and wire its Python test script download button.
function openChallenge(k){
 const [title,prompt,signature,cases]=codingTasks[k];
 const starter=signature==='SQL'?'SELECT ...':'def '+signature+':\n    raise NotImplementedError';
 const file='practice-'+k.replace(':','-')+'.py';
 dialog(title,'<section class="workpad"><div class="tools"><button data-coding>← Tasks and results</button><button data-visit="'+k+'">Review lesson</button></div><p>'+esc(prompt)+'</p>'+
 '<p>Example · '+esc(JSON.stringify(cases[0][0]))+' → '+esc(JSON.stringify(cases[0][1]))+'</p><label>Write your solution<textarea id="taskAnswer" rows="9" spellcheck="false">'+esc(starter)+'</textarea></label>'+
 '<p>Download before closing. Run <code>python '+file+'</code> in its folder. Import the matching JSON file under Tasks and results. Only run code you have reviewed.</p><div class="tools"><button id="getTask">Download solution + tests ↓</button></div></section>');
 $('#getTask').onclick=()=>{
   const a=document.createElement('a');
   a.href=URL.createObjectURL(new Blob([taskFile(k,$('#taskAnswer').value)],{type:'text/plain;charset=utf-8'}));
   // Append the temporary anchor before clicking so headless and strict browsers trigger the download.
   a.download=file;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),5000);
 };
}
// Handle role switching, build sheets, readiness screens, coding tasks, and test-result imports.
document.addEventListener('click',e=>{
 const d=e.target.closest('button')?.dataset;
 if(!d)return;
 if(d.rolepath){state.role=d.rolepath;saveState();
   const step=$('#planStep'),current=$('#view-topic [data-check]')?.dataset.check;
   if(step && current)step.innerHTML=planStep(current);
   plan()}
 if(d.build)openBuild(d.build);
 if('screens' in d)readiness();
 if('coding' in d)codingHome();
 if(d.challenge)openChallenge(d.challenge);
});
document.addEventListener('change',async e=>{
 const d=e.target.dataset;
 if('built' in d || 'screen' in d){
   const map=d.built?state.built:state.screens,key=d.built||d.screen;
   if(e.target.checked)map[key]=true;else delete map[key];
   saveState();
 }
 if(!('results' in d))return;
 const file=e.target.files[0],status=$('#resultStatus');
 if(!file)return;
 try{
   if(file.size>2048)throw Error();
   const r=JSON.parse(await file.text());
   if(r.orbit!==1||typeof r.task!=='string'||!Object.hasOwn(codingTasks,r.task)||r.passed!==codingTasks[r.task][3].length)throw Error();
   state.solved[r.task]=true;saveState();
   if(status.isConnected){codingHome();$('#resultStatus').textContent='Solved · '+codingTasks[r.task][0]}
 }catch{status.textContent='Use the JSON file produced by a passing Orbit coding task.'}
});
