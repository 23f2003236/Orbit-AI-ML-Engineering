"use strict";
// Interactive slider simulations embedded in core math, ML, and transformer lessons.
const demos={
 probability:['When do false alerts dominate?','Prevalence',1,50,1,1,'%',p=>{
  let a=p*90,b=(100-p)*5;
  return [[['True alerts',a,5000],['False alerts',b,5000],['Precision',(100*a/(a+b)).toFixed(1)+'%',100]],'Among 10,000 requests, sensitivity stays at 90% and the false-positive rate at 5%. '+(a>b?'Real incidents now make up the majority of alerts.':'Most alerts still come from clean requests.')]}],
 calculus:['Does gradient descent converge?','Learning rate η',0,1.2,.05,.25,'',r=>{
  let x=2,rows=[];
  // Simulate 7 gradient steps on L(w) = w^2 where w_next = w * (1 - 2*r).
  for(let i=0;i<=6;i++){rows.push(['Loss · step '+i,(x*x).toFixed(3),Math.max(4,4*Math.abs(1-2*r)**12)]);x*=1-2*r}
  return [rows,'Start at w = 2 and minimize w². Each update multiplies w by '+(1-2*r).toFixed(2)+'. '+(r===0?'The parameter stays frozen.':r===1?'The sign alternates at constant loss.':r>1?'The magnitude grows. Try a smaller step.':r===.5?'One step reaches the minimum.':'The distance to zero shrinks each step.')] }],
 evaluation:['Which alerts fit the queue?','Score threshold',0,1,.05,.6,'',t=>{
  let data=[[.9,1],[.8,0],[.6,1],[.4,0],[.3,1],[.1,0]],tp=0,fp=0;
  for(const [s,y] of data)if(s>=t){if(y)tp++;else fp++}
  return [[['True positives',tp,3],['False positives',fp,3],['Misses',3-tp,3],['Cost',8*(3-tp)+fp,27]],(tp+fp)+' of 3 review slots used. '+(tp+fp>3?'Over capacity. ':'Within capacity. ')+'Precision '+(tp+fp?(100*tp/(tp+fp)).toFixed(1)+'%':'undefined')+' · Recall '+(100*tp/3).toFixed(1)+'%. Scores in order are .90+, .80−, .60+, .40−, .30+, .10−. Each miss costs 8 and each false alert costs 1.']}],
 recsys:['When does the second result change?','Relevance weight λ',0,1,.01,.7,'',w=>{
  const b=1.90*w-.98,c=.9*w-.10;
  return [[['B score',b.toFixed(3),1],['C score',c.toFixed(3),1]],'A has already been chosen. '+(w===.88?'B and C tie.':b>c?'B wins on relevance.':'C wins on variety.')+' Bar lengths show absolute magnitude. The sign appears in the score.']}],
 cnn:['How far can the last filter see?','Final dilation',1,5,1,1,'',d=>[[['First conv',3,24],['After pool',4,24],['Final span',4+4*d,24]],'Widths are in input pixels. A 3 × 3 convolution follows a stride-two pool. The final kernel samples adjacent positions '+(2*d)+' input pixels apart. The outer span can include gaps.']],
 transformers:['Change a forbidden token','Future key score',-8,12,.5,10,'',s=>{
  const mask=(2+6*Math.E)/(1+Math.E),raw=(2+6*Math.E+100*Math.exp(s))/(1+Math.E+Math.exp(s));
  return [[['Masked',mask.toFixed(3),100],['Unmasked',raw.toFixed(3),100]],'The first two logits stay at 0 and 1. Values are 2, 6 and 100. Only the unmasked output can move when you change the future key.']}],
 llm:['What fits in a cache budget?','Tokens per sequence',1024,32768,1024,8192,'',n=>[[['1 sequence',(n/8192).toFixed(3)+' GiB',16],['4 sequences',(n/2048).toFixed(2)+' GiB',16]],'Assume 32 layers, 8 KV heads, width 128 and two bytes per value. Each token adds 128 KiB per sequence. Weights and temporary buffers are extra.']],
 finetune:['Count trainable adapter weights','Rank',1,128,1,8,'',r=>[[['Adapter',8192*r,8192*128],['Rank 128',8192*128,8192*128]],'Two thin factors for a 4096 × 4096 projection train '+(100*8192*r/4096**2).toFixed(3)+'% as many entries as its original weight. This counts one layer and excludes optimizer state.']],
 seaborn:['Compare models at the same traffic mix','Share of easy cases',0,100,5,50,'%',x=>{
  let a=40+.5*x,b=60+.4*x;
  return [[['Model A',a.toFixed(1)+'%',100],['Model B',b.toFixed(1)+'%',100]],'Both models now face the same mix. B leads by '+(b-a).toFixed(1)+' percentage points. Compare this with the original pooled rates of 85% for A and 64% for B.']}],
 matplotlib:['Watch the residual zero crossing','Constant forecast',7,13,.5,10,'',x=>{
  const y=[8,9,10,11,12],xs=[60,195,330,465,600],ys=y.map(a=>100-15*(a-x));
  // Build an inline SVG polyline plotting daily residuals (actual - constant forecast).
  const chart='<svg role="img" aria-label="Daily residuals '+y.map(a=>a-x).join(', ')+'" viewBox="0 0 660 240" style="width:100%;max-width:660px"><path d="M20 100H640" stroke="#999" stroke-dasharray="5 6"/><polyline fill="none" stroke="var(--acc)" stroke-width="3" points="'+xs.map((v,i)=>v+','+ys[i]).join(' ')+'"/>'+xs.map((v,i)=>'<circle cx="'+v+'" cy="'+ys[i]+'" r="5" fill="var(--acc)"/><text x="'+v+'" y="'+(ys[i]-10)+'" fill="#fff" text-anchor="middle">'+(y[i]-x)+'</text><text x="'+v+'" y="222" fill="#aaa" text-anchor="middle">Day '+(i+1)+'</text>').join('')+'</svg>';
  return [[], 'Mean residual '+(10-x).toFixed(1)+' units. MAE '+(y.reduce((a,b)=>a+Math.abs(b-x),0)/5).toFixed(1)+' units. A different constant shifts the line but cannot remove its slope.',chart]}]
};
// Render the shell HTML for an interactive range-slider widget.
function simulator(id){
  const [title,label,min,max,step,val]=demos[id];
  return '<section class="sim" data-sim="'+id+'"><small>Interactive experiment</small><h3>'+title+'</h3><label for="knob-'+id+'">'+label+'<output></output></label><input type="range" id="knob-'+id+'" min="'+min+'" max="'+max+'" step="'+step+'" value="'+val+'"><div class="bars"></div><p aria-live="polite"></p><button data-reset="'+val+'">Reset</button></section>';
}
// Recompute metric bars (or custom SVG), readout text, and reset handler when slider `value` changes.
function paint(a,value){
  const demo=demos[a.dataset.sim], [rows,text,picture]=demo[7](value);
  $('output',a).textContent=value+demo[6];
  $('.bars',a).innerHTML=picture||rows.map(([label,n,scale])=>'<div class="metricline"><span>'+label+'</span><i><i style="width:'+Math.min(100,100*Math.abs(parseFloat(n))/scale)+'%"></i></i><b>'+n+'</b></div>').join('');
  $('p',a).textContent=text;
  $('button',a).onclick=()=>{const x=$('input',a);x.value=x.defaultValue;x.oninput()};
}
// Additional Level 7 applied AI production-engineering simulations (deadlines, packing, retries, cascades, bursts).
Object.assign(demos,{
 backlogAI:['Can the request meet its deadline?','First call duration',100,900,25,300,' ms',x=>{
  const remain=Math.max(0,900-x-100-100);
  return [[['First call',x,900],['Retry budget',remain,900]],'The 900 ms deadline also needs 100 ms for backoff and 100 ms to return the result. '+(remain?'A second call can run for at most '+remain+' ms. Retry only if the operation is safe.':'Stop. The reserved time leaves no room for another attempt.')];
 }],
 packingAI:['Which passage falls out?','Tool schema size',0,2800,50,350,' tokens',x=>{
  const free=2800-x,n=Math.floor(free/700);
  return [[['Tools',x,2800],['Evidence',700*n,2800],['Unused',free-700*n,2800]],n+' complete passages fit. The answer is in the fourth ranked passage. '+(n>=4?'It reaches the model.':'It was dropped. Change the ranking or remove unnecessary overhead.')];
 }],
 recallAI:['How deep should you search?','Top k',1,8,1,3,'',x=>{
  const hit=[2,3,7].filter(r=>r<=x).length;
  return [[['Precision',(100*hit/x).toFixed(1)+'%',100],['Recall',(100*hit/3).toFixed(1)+'%',100]],'Three relevant documents appear at positions 2, 3 and 7. You retrieved '+hit+' of them. Adding an irrelevant document changes precision without changing recall.'];
 }],
 stepsAI:['Bound repeated tool attempts','Attempt limit',1,8,1,3,'',x=>{
  const tries=Math.min(4,x);
  return [[['Model calls',tries,8],['Total wait',tries*350+' ms',2800]],'In this example a read succeeds only on attempt four. '+(x<4?'The controller reaches its cap and escalates.':'Stop immediately after success, even when a larger budget remains.')+' Each attempt costs 350 ms including the decision.'];
 }],
 sliceAI:['Watch a failure disappear in the average','Correct routine cases',10,200,10,10,'',x=>{
  return [[['Overall',(100*x/(x+2)).toFixed(1)+'%',100],['Exceptions','0%',100]],'Two exception cases still fail. Adding '+(x-10)+' easy successes changes the denominator. A critical-slice gate should still hold the release.'];
 }],
 costAI:['Does the cascade actually save money?','Escalation rate',0,100,5,65,'%',x=>{
  const cost=100+5*x;
  return [[['Direct',500,600],['Cascade',cost,600]],'Cost for 100 requests at one credit per first call and five per large call. '+(cost===500?'Break-even.':cost<500?'Save '+(500-cost)+' credits if quality remains acceptable.':'Spend '+(cost-500)+' extra credits. Compare a direct route.')];
 }],
 consentAI:['What survives a permission change?','Revoked documents',0,6,1,2,'',x=>{
  return [[['Originally eligible',6,6],['Still eligible',6-x,6]],'A draft used all six records. '+(x?'Discard the draft and rebuild using the currently authorized documents. Removing citations alone leaves old content in the answer.':'Every source is still eligible. Check actual claim support before display.')];
 }],
 waitAI:['When will the burst clear?','Warm-up duration',0,60,5,30,' s',x=>{
  return [[['Waiting jobs',4*x,240],['Drain time',(x/2)+' s',30]],'With 12 arrivals and 8 completions each second during warm-up, four jobs accumulate per second. At 20 completions per second afterward, the queue shrinks by eight per second.'];
 }]
});

// Binary debugging decision trees mapped by lesson key and surfaced in My Library -> Decision trees.
const maps={
 'python:8':[
  'A script fails only on a teammate’s laptop',
  'Do both terminals run the same interpreter and dependencies?',
  ['Reproduce the environment','Compare sys.executable, Python version and python -m pip freeze. Recreate a clean environment from the recorded requirements before comparing results.','vscode:2'],
  'Does a tiny, fixed input reproduce the failure?',
  ['Trace the data boundary','Compare working directory, text encoding, input order and random state. Record the first row where the outputs differ. Reduce it to a small fixture.','python:7'],
  ['Stop at the first bad value','Read the exception from the bottom up. Find the first frame in your own code and inspect input types there. Keep the reduced failing case as a test.','vscode:5'],
  'A FileNotFoundError can come from running the same code in two different working directories. Printing the resolved path usually reveals the difference faster than reinstalling a package.'
 ],
 'stats:6':[
  'A new onboarding screen appears to win',
  'Was assignment randomized at the intended unit?',
  ['Limit the conclusion','Report an association. Look for assignment differences by device, customer type and date. A voluntary rollout may attract more motivated users.','stats:5'],
  'Does the analysis respect that unit and the stopping plan?',
  ['Rebuild the comparison','If users were assigned once, aggregate repeated visits per user or use a cluster-aware analysis. Repeated unplanned peeks invalidate ordinary fixed-sample error guarantees.','stats:2'],
  ['Report effect size and uncertainty','Show absolute change, its interval, sample sizes and guardrail metrics. Compare the interval with the smallest improvement worth shipping.','stats:4'],
  'Moving from 4% to 5% conversion is a one-percentage-point gain and a 25% relative lift. With 1,000 eligible visits the observed difference corresponds to ten conversions. An interval determines how precisely that difference is estimated.'
 ],
 'ml:3':[
  'Choose a validation split',
  'Will predictions be made on observations from a later period?',
  ['Check repeated entities','For unfamiliar customers, split by customer ID. For independent exchangeable rows, a shuffled split may work. Stratify if you need similar label proportions.','evaluation:5'],
  'Must the model also handle previously unseen entities?',
  ['Use forward evaluation','Train on earlier observations and score a later window. Keep only training labels available at the prediction date. Replay several cutoffs.','timeseries:7'],
  ['Combine time and group boundaries','Choose a future window and evaluate on entities absent from training. Compute every aggregate from eligible history. Report known entities separately.','ml:8'],
  'To predict next month’s visits to existing stores, holding out random stores answers a different question. If next month includes store launches, split the report into returning and new stores.'
 ],
 'pytorch:5':[
  'Training loss refuses to fall',
  'Can the model memorize a tiny, consistent batch?',
  ['Inspect the update path','Disable augmentation and dropout for the test. Check target IDs, shapes, finite loss, nonzero gradients and whether at least one parameter changes after step().','pytorch:2'],
  'Does the full training loss fall while validation stalls?',
  ['Inspect optimization and data','Compare class balance, batch statistics, input scale and learning rates. Verify a shuffled batch still pairs each sample with its intended label.','nn:5'],
  ['Diagnose the generalization gap','Verify train and evaluation transforms, switch to evaluation mode and inspect error slices. Then test regularization, data quality and distribution shift one change at a time.','nn:6'],
  'If parameters change but the loss is constant on eight rows, inspect a single forward pass and the target tensor. Two identical input rows with contradictory labels can make perfect memorization impossible.'
 ],
 'rag:1':[
  'An answer contradicts the policy',
  'Did search return a current, authorized supporting passage?',
  ['Inspect the index and query','Verify that the source exists, was parsed correctly and survived filtering. Try lexical search for exact IDs. Measure whether the correct passage enters the candidate pool.','rag:5'],
  'Did that passage reach the final model input intact?',
  ['Inspect context assembly','Print a redacted prompt trace. Check token limits, truncation, table headers and ordering. A correct chunk can lose the exception clause during packing.','rag:3'],
  ['Test the claim against the text','Use a small case containing only the supporting passage. Check for conflicting dates, incorrect units and citation mismatch. Allow abstention when the answer is unsupported.','rag:8'],
  'A returns policy says “30 days except clearance items”. A chunk ending after “30 days” loses the exception. Changing the generator cannot recover information that the prompt builder discarded.'
 ]
};
// Render a two-level binary diagnostic decision tree with links to the target lesson.
function mapDiagram(k){
  const [title,first,no,second,left,right,example]=maps[k];
  function leaf(row){
    return '<section class="leaf"><h4>'+esc(row[0])+'</h4><p>'+esc(row[1])+'</p><button class="minilink" data-visit="'+row[2]+'">'+esc(topicName(row[2]))+' ↗</button></section>';
  }
  function branch(question,l,r){
    return '<div class="decision"><div class="ask">'+esc(question)+'</div><div class="fork"><div><small>No</small>'+l+'</div><div><small>Yes</small>'+r+'</div></div></div>';
  }
  return '<section class="mapbox"><div class="kicker">Decision tree · choose a branch</div><h3>'+esc(title)+'</h3>'+branch(first,leaf(no),branch(second,leaf(left),leaf(right)))+'<p class="example">'+esc(example)+'</p></section>';
}
// Build the index list of all debugging decision trees for My Library -> Decision trees.
function mapLibrary(){
  return '<p>Start with a symptom and follow the evidence. Each branch leads to a lesson.</p>'+Object.keys(maps).map(k=>buttonList(k).replace(esc(topicName(k))+'</span>',esc(maps[k][0])+'</span>')).join('');
}

// Level 6 QueueWise companion simulations (threshold tuning, HPA scaling, tail latency, pricing, cost).
Object.assign(demos,{
 qwthreshold:['Tune the policy on validation tickets','Score cutoff',.05,1,.05,.15,'',cut=>{
  let fp=0,fn=0,alerts=0;
  for(const [p,y] of QW.valid){
   const hit=p>=cut; if(hit)alerts++; if(hit&&!y)fp++; if(!hit&&y)fn++;
  }
  return [[['Alerts',alerts,100],['False alerts',fp,100],['Misses',fn,100],['Cost',fp+5*fn,200]],'On 100 synthetic validation rows, each miss costs 5 and each false alert costs 1. '+(alerts>40?'Over capacity by '+(alerts-40)+' tickets.':'Within the example limit of 40 alerts.')+' Final test labels stay out of this decision.'];
 }],
 qwhpa:['Estimate horizontal scaling','Mean CPU per Pod',0,200,5,90,'m',cpu=>{
  const raw=Math.ceil(2*cpu/60),n=Math.max(2,Math.min(5,raw));
  return [[['Current Pods',2,7],['Raw estimate',raw,7],['After bounds',n,7]],'Each of two Pods requests 100m. The target is 60% of the request. The estimate is bounded to 2–5 Pods. The real controller also accounts for readiness, tolerance, missing measurements and stabilization.'];
 }],
 qwcold:['See the jump in tail latency','Cold requests',0,150,1,20,' of 1,000',n=>{
  const p95=n>50?2080:80,p99=n>10?2080:80;
  return [[['Mean',80+2*n,2080],['p95',p95,2080],['p99',p99,2080]],'All values in milliseconds. Warm calls take 80 ms. Cold calls take 2,080 ms. Try 10 and 11 cold calls to see the nearest-rank p99 change.'];
 }],
 qwprice:['Find the cheaper serving plan','Monthly requests',0,500000,10000,200000,'',n=>{
  const price=12+n*.0003;
  return [[['Warm capacity',72,165],['Metered',price.toFixed(2),165]],(n===200000?'Both cost 72 units.':n>200000?'Warm capacity costs less.':'Metered service costs less.')+' Assumes equal service quality and enough capacity. All rates are fictional.'];
 }],
 qwcost:['Choose a policy by the cost of a miss','Cost per missed case',1,20,1,5,'',m=>{
  const costs=[32*m,68,41+2*m],winner=['Never review','Always review','QueueWise'][costs.indexOf(Math.min(...costs))];
  return [[['Never review',costs[0],Math.max(...costs)],['Review all',68,Math.max(...costs)],['Model',costs[2],Math.max(...costs)]],winner+' has the lowest error cost at this setting. Decisions are held fixed. The calculation ignores the separate staffing limit.'];
 }]
});
maps['deploy:1']=[
 'A new deployment times out',
 'Does the intended revision answer its own readiness check?',
 ['Check startup','Inspect the logs, artifact path, runtime dependencies and peak memory. Compare required startup time with the configured probe window.','k8s:2'],
 'Does a small request succeed directly against a ready replica?',
 ['Check the inference path','Reproduce with the known fixture. Trace feature conversion, queue delay and model execution separately. Verify the active revision.','fastapi:8'],
 ['Check the path to the replica','Compare Service selectors, endpoint readiness, port mappings, proxy timeouts and actual client traffic. A direct call bypasses several layers.','k8s:4'],
 'A 100 ms server measurement and a 2 s client timeout can coexist when waiting happens in an upstream queue. Correlate the same request before comparing clocks.'
];
// Interactive simulations for prompt caching, GPU VRAM budgets, LLM-as-a-judge kappa, and RAG chunking.
Object.assign(demos,{
 promptcacheAI:['How much does prefix caching cut input spend?','Cache hit rate',0,100,5,75,'%',hit=>{
  const uncached=300, shared=240, dynamic=60;
  const eff=dynamic+(shared*(1-hit/100))+(shared*(hit/100)*0.1);
  const save=(100*(uncached-eff)/uncached).toFixed(1);
  return [[['Uncached units',uncached,300],['With prefix cache',eff.toFixed(1),300],['Input savings',save+'%',100]],'Assume 2,400 shared system/tool prefix tokens and 600 dynamic query tokens per request, with cached reads priced at 10%. Putting dynamic timestamps before the prefix drops hit rate to 0%.'];
 }],
 vramAI:['Will this model fit in GPU VRAM?','Bits per weight',4,16,4,8,'-bit',bits=>{
  const params=32, weights=params*bits/8, kv=8.5, overhead=2.5, total=weights+kv+overhead;
  return [[['Weights (32B)',weights.toFixed(1)+' GB',80],['KV + overhead',(kv+overhead).toFixed(1)+' GB',80],['Total VRAM',total.toFixed(1)+' GB',80]],total<=24?'Fits a single 24 GB GPU.':total<=48?'Fits a 48 GB GPU (L40S/A40).':total<=80?'Fits a single 80 GB A100/H100.':'Exceeds 80 GB — needs tensor parallelism or 4-bit quantization.'];
 }],
 judgeAI:['When does a lenient judge hide regressions?','Judge false-approval rate',0,60,5,20,'%',fp=>{
  const pos=70, neg=30, tp=68, tn=Math.round(neg*(1-fp/100)), fpc=neg-tn, fn=pos-tp;
  const acc=((tp+tn)/100), pe=((tp+fpc)*(tp+fn)+(tn+fn)*(tn+fpc))/10000;
  const kappa=((acc-pe)/(1-pe||1)).toFixed(2);
  return [[['Raw agreement',(100*acc).toFixed(1)+'%',100],['Cohen kappa',kappa,1],['Missed unsafe',fpc+' of 30',30]],'On 70 valid and 30 unsafe outputs, raw agreement looks high even when '+fpc+' unsafe outputs pass. Track Cohen kappa and false-approval rate separately.'];
 }],
 chunkAI:['Balance chunk size against context precision','Chunk tokens',128,1024,64,384,'',size=>{
  const doc=3200, overlap=Math.min(64,Math.floor(size/4)), step=size-overlap;
  const chunks=Math.ceil((doc-overlap)/step), stored=chunks*size;
  return [[['Chunks produced',chunks,35],['Indexed tokens',stored,5000],['Overlap share',(100*overlap/size).toFixed(1)+'%',25]],'A 3,200-token document with '+overlap+'-token overlap yields '+chunks+' chunks. Smaller chunks sharpen retrieval precision; larger chunks keep cross-sentence context intact.'];
 }]
});
