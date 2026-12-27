"use strict";
// Inline SVG path definitions for crisp monochrome UI and topic emblems.
const uiPaths={
 book:'M12 6c-3-2-6-2-10-1v14c4-1 7-1 10 1 3-2 6-2 10-1V5c-4-1-7-1-10 1v14',
 beaker:'M9 3h6M10 3v7L4 20q-.5 1 1 1h14q1.5 0 1-1l-6-10V3M8 14h8',
 layers:'M12 3 2 8l10 5 10-5-10-5ZM2 12l10 5 10-5M2 16l10 5 10-5',
 folder:'M3 19h18V7H11L9 4H3zM3 10h18',
 bookmark:'M6 4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v17l-6-4-6 4z',
 search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0M15 15l6 6',
 clock:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 7v5l3 2',
 check:'m5 12 5 5L20 6',back:'M21 12H4m7-7-7 7 7 7',arrow:'M3 12h17m-7-7 7 7-7 7',arrowUp:'M6 18 18 6M6 6h12v12',
 chevron:'m9 6 6 6-6 6', down:'m6 9 6 6 6-6',up:'M12 20V4m-7 7 7-7 7 7',
 grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
 list:'M8 5h13M8 12h13M8 19h13M3 5h.3M3 12h.3M3 19h.3',
 path:'M7 18a2 2 0 1 1-4 0 2 2 0 1 1 4 0Zm14-12a2 2 0 1 1-4 0 2 2 0 1 1 4 0ZM7 18h10a3 3 0 0 0 0-6H7a3 3 0 0 1 0-6h10',
 file:'M5 3h9l5 5v13H5zM14 3v5h5M9 12h6M9 16h4',
 play:'m7 4 13 8-13 8z',pause:'M8 5v14M16 5v14',menu:'M3 6h18M3 12h18M3 18h18',x:'m6 6 12 12M6 18 18 6',
 settings:'M3 6h6m4 0h8M3 17h10m4 0h4M9 3v6h4V3zM13 14v6h4v-6z',
 bars:'M4 20v-5m5 5V9m6 11V5m5 15V2',
 target:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0Zm-5 0a4 4 0 1 1-8 0 4 4 0 1 1 8 0Z',
 sparkle:'M11 3c1 6 2 8 8 9-6 1-7 3-8 9-1-6-2-8-8-9 6-1 7-3 8-9ZM19 2v5m-2.5-2.5h5',
 cube:'m12 2 9 5v10l-9 5-9-5V7l9-5Zm0 10v10m0-10L3 7m9 5 9-5M7.5 4.5l9 5',
 panel:'M3 4h18v16H3zM9 4v16',code:'m7 7-5 5 5 5m10-10 5 5-5 5M14 4l-4 16',
 terminal:'M2 4h20v16H2zM6 9l3 3-3 3m6 0h5',
 // Custom domain icons keyed directly to chapter IDs without brand logos.
 dsa:'M10 2h4v4h-4zM3 17h4v4H3zM10 17h4v4h-4zM17 17h4v4h-4zM12 6v11M5 17v-6h14v6',
 sql:'M4 6c0-4 16-4 16 0s-16 4-16 0v12c0 4 16 4 16 0V6M4 12c0 4 16 4 16 0',
 stats:'M2 19c6 0 5-15 10-15s4 15 10 15H2M12 7v2m0 3v2m0 3v2',
 probability:'M4 4h16v16H4zM8 8h.4M16 8h.4M8 16h.4m8 0h.4M12 12h.4',
 linalg:'M8 3H3v18h5M16 3h5v18h-5M8 8h1m6 0h1M8 12h1m6 0h1M8 16h1m6 0h1',
 calculus:'M14 4c-4-4-6 2-6 8S6 24 2 20M4 10h9M14 13l7 7m0-7-7 7',
 supervised:'M3 3v18h18M6 17 20 5M8 9h.5M14 6h.5M13 16h.5M18 13h.5',
 ensembles:'m5 3-4 9h8L5 3Zm14 0-4 9h8l-4-9ZM5 12v4h14v-4M12 16v6M8 21h8',
 unsupervised:'M5 3h1m3 2h1M3 9h2m3 1h1M14 6h1m4-3h1m1 6h1M15 11h1M9 16h1m4-1h1m-2 5h1m-7 0h1',
 feateng:'M3 4h18l-7 9v6l-4 2v-8z',
 evaluation:'M3 12h4l3-7 4 14 3-7h4M4 6c4-5 12-5 16 0M4 18c4 5 12 5 16 0',
 timeseries:'M3 3v18h18M5 15l4-5 4 3 8-9m-5 0h5v5',
 recsys:'M12 2l3 6.5 7 .9-5.1 5 1.4 7.1-6.3-3.4-6.3 3.4 1.4-7.1-5.1-5 7-.9z',
 nn:'M3 6L12 3 21 6 12 12 3 6Zm0 12 9-6 9 6-9 3-9-3ZM12 3 3 18m9-15 9 15M3 6l9 15 9-15M3 6v12M21 6v12',
 cnn:'M3 4h18v16H3zM3 16l6-6 6 6 3-3 3 3M17 8a1.5 1.5 0 1 1-3 0 1.5 1.5 0 1 1 3 0Z',
 rnn:'M2 12C2 6 8 6 12 12s10 6 10 0S16 6 12 12 2 18 2 12Zm15-9 4 4-4 3',
 transformers:'M4 4v16m8-16v16m8-16v16M2 9h4v4H2zm8-5h4v4h-4zm8 10h4v4h-4z',
 nlp:'M3 4h18v13H9l-6 4zM7 9h10M7 13h6',
 speech:'M2 10v4M6 5v14M10 8v8M14 2v20M18 6v12M22 10v4',
 llm:'m3 7 9-5 9 5v10l-9 5-9-5V7Zm0 0 9 5 9-5m-9 5v10M3 17 21 7M3 7l18 10',
 prompting:'M3 5h18v14H3zM6 9l3 3-3 3m6 0h6',
 vectordb:'M4 5c0-4 16-4 16 0S4 9 4 5v13c0 4 16 4 16 0V5M8 16l8-5m-4 0h4v4',
 rag:'M11 21H4V3h10l4 4v3M13 3v5h5M8 10h2m-2 4h1m10 1a4 4 0 1 1-8 0 4 4 0 1 1 8 0Zm-1 3 4 4',
 agents:'M5 7h14v13H5zM12 3v4M9 3h6M9 12v2m6-2v2M2 11v5m20-5v5',
 finetune:'M3 5h5m5 0h8M3 12h12m5 0h1M3 19h2m5 0h11M8 3h5v4H8zM15 10h5v4h-5zM5 17h5v4H5z',
 multimodal:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3Zm14.5-1 4.5 8h-9z',
 rest:'M8 5H3v14h5M16 5h5v14h-5M10 9l-3 3 3 3m4-6 3 3-3 3',
 deploy:'M4 15a5 5 0 0 1 2-9 7 7 0 0 1 13 2 4 4 0 0 1 1 8h-3M8 14l4-4 4 4m-4-4v11',
 projects:'M3 6h18v14H3zM8 6V3h8v3M3 11l9 3 9-3M12 12v4',
 career:'M2 8 12 3l10 5-10 5L2 8Zm4 3v6q6 5 12 0v-6m4-3v8',
 info:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0ZM12 11v6M12 7h.1',
 alert:'M2 20 12 3l10 17H2ZM12 10v4m0 3h.1',compass:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0ZM16 8l-2.5 5.5L8 16l2.5-5.5L16 8Z'
};
// Render an SVG icon element from `uiPaths`, falling back to the book glyph.
function ico(id){
 return '<svg class="ico" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="'+(id==='unsupervised'?'2.6':'1.72')+'"><path d="'+(uiPaths[id]||uiPaths.book)+'"/></svg>';
}
// Alias Level 7 applied chapters to shared icon geometries and map chapter/topic brand emblems.
Object.assign(uiPaths,{backend:uiPaths.rest,inference:uiPaths.llm,evidence:uiPaths.rag,coord:uiPaths.agents,evals:uiPaths.evaluation,systems:uiPaths.path,safety:'M12 2 21 6v6q0 7-9 10Q3 19 3 12V6zM8 12l3 3 5-6',serving:uiPaths.deploy});
const chapterBrands={python:'python',vscode:'vscode',git:'git',linux:'linux',sql:'sqlite',numpy:'numpy',pandas:'pandas',matplotlib:'matplotlib',seaborn:'seaborn',ml:'scikitlearn',pytorch:'pytorch',langchain:'si-langchain',langgraph:'si-langgraph',fastapi:'fastapi',docker:'docker',k8s:'kubernetes',mlops:'si-mlflow',cloud:'amazonwebservices'};
const brandsByTopic={'backend:1':'postgresql','coord:2':'si-modelcontextprotocol','evidence:1':'postgresql','vscode:2':'anaconda','vscode:3':'jupyter','vscode:4':'si-googlecolab si-kaggle','vscode:6':'git','vscode:7':'githubcopilot','git:4':'github','git:5':'github','git:7':'githubactions','linux:8':'bash','sql:8':'si-mongodb','ml:7':'scikitlearn','pytorch:6':'si-nvidia','rest:5':'postman','k8s:8':'helm','mlops:4':'githubactions','deploy:0':'si-onnx','deploy:1':'fastapi','deploy:3':'streamlit','deploy:4':'ai-gradio-color','cloud:1':'awsec2 awss3','cloud:3':'googlecloud azure','cloud:7':'amazonwebservices','career:2':'python','career:3':'sqlite','career:6':'linkedin github','career:8':'sqlite python','fastapi:7':'si-jsonwebtokens','cnn:7':'si-yolo','agents:5':'si-modelcontextprotocol','langchain:7':'ai-langsmith','mlops:2':'si-dvc','vectordb:4':'chroma','vectordb:5':'ai-meta-color','vectordb:6':'pinecone si-qdrant','ensembles:5':'xgboost','ensembles:6':'lightgbm catboost','rag:6':'ragas','cloud:2':'sagemaker','multimodal:2':'ai-openai','llm:5':'ai-openai ai-gemini-color ai-meta-color ai-claude-color','vectordb:7':'postgresql','langchain:5':'si-langchain','transformers:5':'huggingface ai-openai','transformers:6':'huggingface','finetune:3':'huggingface','speech:2':'ai-openai'};
// Normalized tag -> CSS sprite icon map and chapter card accent colors.
const tagIcons={windows:'windows11',python:'python',powershell:'powershell',conda:'anaconda',git:'git',github:'github',docker:'docker',kubernetes:'kubernetes',aws:'amazonwebservices',pytorch:'pytorch',pandas:'pandas',numpy:'numpy',kaggle:'si-kaggle',sqlite:'sqlite',postgresql:'postgresql',copilot:'githubcopilot',vscode:'vscode',linux:'linux',bash:'bash',fastapi:'fastapi',huggingface:'huggingface',mlflow:'si-mlflow',streamlit:'streamlit',gradio:'ai-gradio-color',jupyter:'jupyter',langchain:'si-langchain',langgraph:'si-langgraph',cuda:'si-nvidia',azure:'azure',onnx:'si-onnx',openai:'ai-openai',chromadb:'chroma',dvc:'si-dvc',mongodb:'si-mongodb',seaborn:'seaborn',matplotlib:'matplotlib',helm:'helm',gemini:'ai-gemini-color',claude:'ai-claude-color',whisper:'ai-openai'};
const colorMap={python:'#65adff',git:'#ff714d',linux:'#f4be44',vscode:'#48b5ff',dsa:'#bc8bff',sql:'#56c9d6',pandas:'#e688cd',numpy:'#6cc5ff',ml:'#ffaf64',pytorch:'#ff6848',fastapi:'#4fe3ca',langgraph:'#7fc8ff',langchain:'#87e2c9',mlops:'#50a5ff',k8s:'#678cff',docker:'#5eb3ff',cloud:'#ffb456'};
const chapterTone=(c)=>colorMap[c.id]||['#ba96ff','#82a9ff','#73e1c0','#ed9cc9','#73cbe4','#f6bd7e'][DATA.chapters.indexOf(c)%6];
// Render either the CSS logo mark(s) for a chapter/lesson or its fallback inline SVG icon.
function mark(c,ti){
 let files=brandsByTopic[c.id+':'+ti]||chapterBrands[c.id];
 return '<span class="mark" style="--tone:'+chapterTone(c)+'" aria-hidden="true">'+(files?files.split(' ').map(f=>'<i class="logomark" data-brand="'+f+'"></i>').join(''):ico(c.id))+'</span>';
}
// Build inline CSS custom property overrides (--tone, --acc, --accBg, --accSoft) for a chapter.
function theme(c){
 const lv=lvOf(c);
 return '--tone:'+chapterTone(c)+';--acc:'+lv.color+';--accBg:'+lv.bg+';--accSoft:'+lv.soft;
}


// Register icons, brand marks, and accent colors for Level 0, Level 8, and added V5/depth chapters.
Object.assign(uiPaths,{dataquality:uiPaths.layers,diagnosis:uiPaths.search,craft:uiPaths.book,desk:uiPaths.search,operator:uiPaths.agents,relay:uiPaths.path,ship:uiPaths.cube,start:uiPaths.path,machine:uiPaths.layers,firstai:uiPaths.beaker,engineering:uiPaths.book,services:uiPaths.rest,modelops:uiPaths.llm,retrievalstudio:uiPaths.search,agentsstudio:uiPaths.agents,opsstudio:uiPaths.bars,delivery:uiPaths.cube,productstudio:uiPaths.layers,jsonschemas:uiPaths.code,sklearn:uiPaths.ml,llmapis:uiPaths.rest,apps:uiPaths.panel,llmoops:uiPaths.evals});
Object.assign(chapterBrands,{engineering:'python',services:'fastapi',retrievalstudio:'si-qdrant',delivery:'docker',sklearn:'scikitlearn',apps:'streamlit',llmapis:'ai-openai'});
Object.assign(brandsByTopic,{'jsonschemas:0':'python','apps:2':'ai-gradio-color','llmapis:0':'ai-openai ai-claude-color ai-gemini-color','llmoops:2':'ragas'});
Object.assign(colorMap,{jsonschemas:'#65adff',sklearn:'#ffaf64',llmapis:'#fb7185',apps:'#fb923c',llmoops:'#b9a2ff'});
