"use strict";
// Canonical metadata for all 9 Orbit curriculum levels (IDs L0..L8, display order, theme colors).
const levels = [
  {
    "id": "L0",
    "num": "00",
    "name": "Start from zero",
    "desc": "Follow a request through a computer and train your first tiny classifier.",
    "color": "#fb7185",
    "soft": "rgba(251,113,133,0.33)",
    "bg": "rgba(251,113,133,0.09)"
  },
  {
    "id": "L1",
    "num": "01",
    "name": "Programming Foundations",
    "desc": "Code, tools & computer-science basics — the entry gate of AI engineering.",
    "color": "#22c55e",
    "soft": "rgba(34,197,94,0.33)",
    "bg": "rgba(34,197,94,0.09)"
  },
  {
    "id": "L2",
    "num": "02",
    "name": "Data & Math for ML",
    "desc": "NumPy to calculus — the math & data language every model speaks.",
    "color": "#38bdf8",
    "soft": "rgba(56,189,248,0.33)",
    "bg": "rgba(56,189,248,0.09)"
  },
  {
    "id": "L3",
    "num": "03",
    "name": "Core Machine Learning",
    "desc": "Classical ML end-to-end — the heart of every data science & ML interview.",
    "color": "#facc15",
    "soft": "rgba(250,204,21,0.33)",
    "bg": "rgba(250,204,21,0.09)"
  },
  {
    "id": "L4",
    "num": "04",
    "name": "Deep Learning",
    "desc": "Neural networks to transformers — the engine behind modern AI.",
    "color": "#a78bfa",
    "soft": "rgba(167,139,250,0.33)",
    "bg": "rgba(167,139,250,0.09)"
  },
  {
    "id": "L5",
    "num": "05",
    "name": "GenAI · LLMs & Agents",
    "desc": "LLMs, RAG, LangChain, LangGraph & agents — the hottest skills in AI hiring.",
    "color": "#fb7185",
    "soft": "rgba(251,113,133,0.33)",
    "bg": "rgba(251,113,133,0.09)"
  },
  {
    "id": "L6",
    "num": "06",
    "name": "Engineering, Deploy & Career",
    "desc": "Build an API, package a model, evaluate a release and defend your engineering choices.",
    "color": "#fb923c",
    "soft": "rgba(251,146,60,0.33)",
    "bg": "rgba(251,146,60,0.09)"
  },
  {
    "id": "L7",
    "num": "07",
    "name": "Applied AI Engineering",
    "desc": "Build and evaluate reliable AI applications.",
    "color": "#b9a2ff",
    "soft": "rgba(176,150,255,.33)",
    "bg": "rgba(176,150,255,.09)"
  },
  {
    "id": "L8",
    "num": "08",
    "name": "AI engineering studio",
    "desc": "Build, measure and defend a complete AI service.",
    "color": "#38bdf8",
    "soft": "rgba(56,189,248,0.33)",
    "bg": "rgba(56,189,248,0.09)"
  }
];
// Global chapter load and display sequence; keep chapter IDs stable for saved progress keys.
const chapterOrder = [
  "start",
  "machine",
  "firstai",
  "python",
  "vscode",
  "git",
  "linux",
  "dsa",
  "sql",
  "jsonschemas",
  "numpy",
  "pandas",
  "matplotlib",
  "seaborn",
  "stats",
  "probability",
  "linalg",
  "calculus",
  "dataquality",
  "ml",
  "supervised",
  "ensembles",
  "unsupervised",
  "feateng",
  "evaluation",
  "timeseries",
  "recsys",
  "sklearn",
  "diagnosis",
  "nn",
  "pytorch",
  "cnn",
  "rnn",
  "transformers",
  "nlp",
  "speech",
  "llm",
  "prompting",
  "vectordb",
  "rag",
  "langchain",
  "langgraph",
  "agents",
  "finetune",
  "multimodal",
  "llmapis",
  "fastapi",
  "rest",
  "docker",
  "k8s",
  "mlops",
  "deploy",
  "cloud",
  "projects",
  "career",
  "apps",
  "backend",
  "inference",
  "evidence",
  "coord",
  "evals",
  "systems",
  "safety",
  "serving",
  "llmoops",
  "engineering",
  "services",
  "modelops",
  "retrievalstudio",
  "agentsstudio",
  "opsstudio",
  "delivery",
  "productstudio",
  "craft",
  "desk",
  "operator",
  "relay",
  "ship"
];
// Registry populated by each chapter script via registerChapter({...}).
const chapterFiles = new Map();
function registerChapter(chapter) {
  if (chapterFiles.has(chapter.id)) throw new Error("Duplicate chapter " + chapter.id);
  chapterFiles.set(chapter.id, chapter);
}
// Short navigation strip labels and plain-English descriptions indexed by level number (0..8).
const titles=['Start here','Foundations','Data & Math','ML Core','Deep Learning','GenAI','Deploy','Applied AI','Studio'];
const levelDesc=['Read your first program and build a small classifier.','Write, run and debug the code behind AI systems.','Explore data and understand the mathematics behind learning.','Train, evaluate and improve predictive models.','Build neural networks for vision, language and audio.','Design, evaluate and adapt generative AI applications.','Package a service, plan a release and present your work.','Design, evaluate and operate a complete AI application.','Integrate and test real components in the field kit.'];
