"use strict";
// Preserve published lesson offsets. The lab is the last lesson in each chapter.
// Expand a chapter ID into a space-separated string of all its lesson keys ('id:0 id:1 ...').
const wholeChapter = id => DATA.chapters.find(c=>c.id===id).topics.map((_,i)=>id+':'+i).join(' ');
// Shared five-stage foundation sequence completed before branching into AI vs ML specialization.
const commonPath = [
  tracks[0],
  ['01','Programming and tests',tracks[1][2],tracks[1][3]+' python:9 python:10 git:2 git:5 git:7 dsa:0 dsa:1 dsa:3 dsa:4 dsa:8 dsa:10',tracks[1][4]],
  ['02','SQL, arrays and dataframes','Build a reconciled decision table. Run the Python and SQL screen in Practice studio.',
   [wholeChapter('sql'),wholeChapter('numpy'),wholeChapter('pandas'),'matplotlib:2 matplotlib:4 seaborn:3'].join(' '),
   'Retain customers with no events and detect a join that doubles revenue.'],
  ['03','Math, uncertainty and data quality','Compute a gradient and audit the ordered campaign file.',
   'probability:0 probability:1 probability:2 probability:5 stats:0 stats:2 stats:3 stats:4 stats:6 stats:8 linalg:0 linalg:2 linalg:3 linalg:8 calculus:3 calculus:4 calculus:5 calculus:8 '+wholeChapter('dataquality'),
   'Deliver a data card, three training-only findings and a frozen split.'],
  ['04','From baseline to model decision','Train a first classifier and measure the cost of mistakes.',
   'ml:0 ml:2 ml:3 ml:4 ml:6 ml:8 supervised:0 supervised:2 supervised:3 supervised:7 ensembles:2 feateng:0 feateng:1 feateng:2 evaluation:0 evaluation:1 evaluation:2 evaluation:3 evaluation:5 evaluation:8 '+wholeChapter('sklearn')+' diagnosis:0 diagnosis:1 diagnosis:5',
   'Explain the baseline, decision time, held-out cost and one model failure.']
];
// Role-specific study plans combining common foundations with either Applied AI or Classical/DL ML tracks.
const rolePaths = {
  ai:[...commonPath,...tracks.slice(3).map((t,i)=>[padPath(i+5),...t.slice(1)])],
  ml:[...commonPath,
    ['05','Compare models and inspect slices','Check residuals, validate explanations and defend release criteria.',
     'ml:5 supervised:4 supervised:5 supervised:6 ensembles:0 ensembles:1 ensembles:3 ensembles:4 ensembles:5 ensembles:6 ensembles:7 ensembles:8 unsupervised:1 unsupervised:4 unsupervised:6 feateng:3 feateng:4 feateng:6 feateng:7 feateng:8 evaluation:4 evaluation:6 evaluation:7 diagnosis:2 diagnosis:3 diagnosis:4 diagnosis:6 diagnosis:7',
     'Submit a paired comparison, local explanation and model card.'],
    ['06','Train and debug networks','Start with a small CPU model and then train on held-out images.',
     ['nn','pytorch','cnn'].map(wholeChapter).join(' ')+' nlp:2 nlp:4 nlp:7',
     'Show an overfit check, a seed comparison and checkpoint parity.'],
    ['07','Serve your model','Extend QueueWise with your own artifact and verify batch and API agreement.',
     'rest:0 rest:1 rest:2 fastapi:0 fastapi:2 fastapi:3 fastapi:8 fastapi:9 docker:0 docker:2 docker:3 docker:6 '+wholeChapter('mlops')+' '+wholeChapter('deploy')+' cloud:0 cloud:5 cloud:6 cloud:7',
     'Reject malformed inputs, replay a batch and roll back a regression.'],
    ['08','Defend the work','Run the timed assessments and open the independent projects.',
     wholeChapter('projects')+' '+wholeChapter('career')+' ship:1 ship:2',
     'Hand a clean checkout to a peer. Explain a rejected experiment and one monitoring trigger.']
  ]
};
// Zero-pad stage numbers for consistent UI headings ('01'..'08').
function padPath(i){return String(i).padStart(2,'0')}
// Independent portfolio project specifications backed by runnable Field Kit baselines.
const builds = {
  campaign:{
    name:'Campaign prediction · data to API', key:'dataquality:7',
    brief:'Rank pre-call opportunities using the original UCI bank-full.csv. Use the data quality lab to freeze chronology. The campaign file has no stable customer ID. State exactly what the split can establish.',
    steps:[
      'Audit missing categories, duplicates and history. Compare a rule, logistic regression and a tree booster on development data. Add duration only in a deliberately leaky validation run.',
      'Freeze the clean policy, inspect permutation importance and explain a single case. Compare average precision, calibration, top-decile recall and slice counts on untouched rows.',
      'Run campaign.py from the kit as a baseline. Expose your own versioned batch and FastAPI interfaces. Containerize the service and verify that the same row receives the same score after reload.',
      'Replay a late batch and a malformed request. Demonstrate one failed promotion and rollback. Document which data revision triggered retraining.'
    ],
    run:'python campaign.py bank-full.csv --export-linear campaign.json',proof:'Dataset card, feature allowlist, split manifest, threshold policy, baseline table, API parity test and release memo.',
    fail:'A post-call feature in production, tuning on test rows or inconsistent online scores blocks sign-off.'
  },
  vision:{
    name:'Image classification · training to inference',key:'cnn:5',
    brief:'Build a CPU-friendly Fashion-MNIST classifier. Compare a linear model and a small CNN before trying a pretrained feature extractor.',
    steps:[
      'Use vision.py --smoke for an offline shape check. Run vision.py --fashion for the real experiment. The first dataset download requires network access.',
      'Hold out validation rows from training. Overfit 32 examples, inspect normalization and compare at least two seeds. Keep the final test sealed while tuning.',
      'Log epoch curves and per-class errors. Show five mistakes, compare the two most confused classes and test an augmentation hypothesis.',
      'Export the winning state, reload in evaluation mode and test identical logits. Add a single-image prediction command that rejects malformed input.'
    ],
    run:'python vision.py --smoke',proof:'Training configuration, learning curves, confusion matrix, error gallery, saved weights and reproducible inference.',
    fail:'Synthetic smoke results cannot substitute for the held-out dataset. Reject checkpoints that fail parity.'
  },
  multilingual:{
    name:'Multilingual RAG · Hindi, English and Hinglish',key:'rag:6',
    brief:'Build an evidence assistant with versioned policy documents. It must cite an approved passage or decline the question.',
    steps:[
      'Start with multilingual.py. Collect 30 new intents, translate each into three variants and keep each intent family in one split. Include unsupported and expired answers.',
      'Compare lexical, multilingual dense and rank-fused retrieval on the same IDs. Inspect exact identifiers, paraphrases, spelling variants and conflicting versions.',
      'Generate answers from a bounded context using an authorized model. Review every cited claim against the passage. Separate retrieval misses from unsupported generation.',
      'Run a revoked-source test, measure p95 latency and cost per supported answer. Report per-language counts and hold back at least one independently authored set.'
    ],
    run:'python multilingual.py',proof:'Versioned questions, Recall@k, unsupported answer rate, claim support, refusal counts, latency and cost by language. Label model and simulated runs separately.',
    fail:'A revoked citation or cross-account disclosure blocks release even if aggregate quality improves.'
  }
};
// Self-assessed interview readiness drills (timed coding/SQL, ML take-home, debugging, project defence).
const screens = [
 ['45 min · Python and SQL','Use candidates.py and interview_lab.py in the field kit. Solve without the answer key. Handle duplicates, missing values and timestamp ties.','All ten verify.py checks pass and you can explain one query plan.'],
 ['150 min · ML take-home','Use a fresh dataset. Freeze splits before EDA, build a rule and fitted model, and submit a short decision memo with one failed idea.','A peer can rerun one command and reproduce the baseline, slices and decision.'],
 ['30 min · Debugging','Ask a peer to introduce a future feature, missing scaler or train-mode inference. Isolate the first broken boundary and repair it.','A regression test fails before the patch and passes after it.'],
 ['10 min · Project defence','Show a real failure, a metric trade-off and a rollback rule. Answer a changed capacity requirement and request a peer pull request review.','Explain which result would change your recommendation and respond to review feedback.']
];
