// Run with Node 20+ from any directory. No packages required.
import {readFileSync, readdirSync, writeFileSync, statSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {dirname, resolve} from 'node:path';
import {createContext, runInContext, Script} from 'node:vm';
import assert from 'node:assert/strict';

// Resolve repo root and create an isolated VM sandbox for loading non-module content scripts.
const root = fileURLToPath(new URL('../', import.meta.url));
const read = path => readFileSync(resolve(root, path),'utf8').replaceAll('\r\n','\n');
const context = createContext({});
function load(path) {
  runInContext(read(path),context,{filename:path});
}
// Load curriculum registry first so chapter levels, titles, and chapterFiles map exist.
load('content/curriculum.js');
const {chapterOrder, levels, titles, levelDesc, chapterFiles} =
  runInContext('({chapterOrder,levels,titles,levelDesc,chapterFiles})', context);
assert.equal(levels.length, titles.length);
assert.equal(levels.length, levelDesc.length);
// Discover and execute every chapter file under content/level-*, verifying its level matches folder placement.
const paths = new Map();
for (const {id} of levels) {
  const dir = 'content/level-' + id.slice(1);
  for (const file of readdirSync(resolve(root,dir)).filter(f=>f.endsWith('.js'))) {
    const path = dir + '/' + file;
    const key = file.slice(0,-3);
    load(path);
    assert.equal(chapterFiles.get(key)?.level,id,path);
    paths.set(key,path);
  }
}
// Ensure chapterOrder matches the exact set of discovered chapter files with no duplicates.
assert.equal(paths.size,chapterOrder.length);
assert.equal(new Set(chapterOrder).size,paths.size);
const tags = chapterOrder.map(id=>{
  assert(paths.has(id),'Unknown chapter '+id);
  return '<script defer src="'+paths.get(id)+'"></script>';
});
// Build unified CONTENT/QUIZ/CHECKS/PROJECTS indexes and load pathway/interview/challenge registries.
load('js/catalog.js');
load('content/study-plan.js');
load('content/pathways.js');
load('content/challenges.js');
load('content/interviews.js');
load('content/mock-interviews.js');
const {CONTENT,INTRO,DEFS,QUIZ,CHECKS,PROJECTS,tracks,sessions,V3TRACKS} =
  runInContext('({CONTENT,INTRO,DEFS,QUIZ,CHECKS,PROJECTS,tracks,sessions,V3TRACKS})',context);
const visit = key=>assert(Object.hasOwn(CONTENT,key),'Broken lesson link '+key);
const chapters = runInContext('DATA.chapters',context);
// Verify chapter prerequisite links and confirm every chapter ends with a worked lab + transfer case.
for (const id of chapterOrder) {
  INTRO[id].slice(3).forEach(visit);
  const count = chapters.find(c=>c.id===id).topics.length;
  assert(CONTENT[id+':'+(count-1)].transfer,'Missing transfer '+id);
  assert(CONTENT[id+':'+(count-1)]?.blocks.some(b=>b.code),'Missing lab '+id);
}
// Validate per-lesson definitions, quizzes, bridge links, workshop line indices, and transfer values.
for (const [key,lesson] of Object.entries(CONTENT)) {
  assert(DEFS[key] && CHECKS[key]?.length===5 && QUIZ[key]?.[1]?.length===3,key);
  for(const block of lesson.blocks) if(block.bridge) visit(block.bridge);
  const w=lesson.workshop, code=lesson.blocks[w.block].code.split(/\r?\n/);
  assert(code[w.line]?.trim(),'Missing reconstruction '+key);
  for(const row of Object.keys(w.guide))assert(code[row]?.trim(),key+' '+row);
  if(lesson.transfer)assert(Number.isFinite(lesson.transfer[2])&&lesson.transfer.length===4,key);
}
// Verify all study track, interview session, and mock round lesson pointers resolve cleanly.
tracks.forEach(t=>t[3].split(' ').forEach(visit));
sessions.forEach(t=>visit(t[2]));
runInContext('mockRounds',context).forEach(t=>visit(t[6]));
const route=tracks.flatMap(t=>t[3].split(' '));
// Ensure every Level 8 studio chapter appears after all of its prerequisites in the study route.
for (const chapter of chapters.filter(c=>c.level==='L8')) {
  const offset=route.indexOf(chapter.id+':0');
  assert(offset>=0,chapter.id);
  for (const prerequisite of INTRO[chapter.id].slice(3)) {
    assert(route.slice(0,offset).includes(prerequisite),'Missing prerequisite '+prerequisite);
  }
}
V3TRACKS.forEach(t=>visit(t[1]));
// Validate role-specific paths (AI & ML), uniqueness, core ML chapters, portfolio builds, and coding tasks.
const {rolePaths, builds, codingTasks}=runInContext('({rolePaths,builds,codingTasks})',context);
for (const [role,stages] of Object.entries(rolePaths)) {
  const lessons=stages.flatMap(t=>t[3].split(' '));
  lessons.forEach(visit);
  assert.equal(new Set(lessons).size,lessons.length,'Duplicate path lesson in '+role);
  for(const id of ['dataquality','supervised','sklearn','ensembles','diagnosis'])
    assert(lessons.some(k=>k.startsWith(id+':')),role+' missing '+id);
  console.log(role,lessons.length,'path lessons');
}
for(const project of Object.values(builds))visit(project.key);
for(const [key,task] of Object.entries(codingTasks)){
  visit(key);
  assert(task[3].length>=2,key);
}
// Recompute expected chapter script tags and summary counts inside index.html.
const total = Object.keys(CONTENT).length;
const counts={Levels:levels.length,Chapters:paths.size,Lessons:total,Labs:paths.size};
const original = read('index.html');
const html = original.replace(/<!-- chapters:start -->[\s\S]*?<!-- chapters:end -->/,
  ['<!-- chapters:start -->',...tags,'<!-- chapters:end -->'].join('\n'))
  .replace(/<b>\d+<\/b> (Levels|Chapters|Lessons|Labs)/g,(_,key)=>'<b>'+counts[key]+'</b> '+key)
  .replace(/Study \d+ lessons with worked diagrams, practice checks and \w+ level projects/,
    'Study '+total+' lessons with worked diagrams, practice checks and '+Object.keys(PROJECTS).length+' level projects');
// Syntax-check every referenced local JS file and verify CSS url(...) assets exist on disk.
for(const [,path] of html.matchAll(/(?:src|href)="([^"#]+)"/g)){
  if(path.includes(':')) continue;
  assert(statSync(resolve(root,path)).isFile(),path);
  if(path.endsWith('.js')) new Script(read(path),{filename:path});
  if(path.endsWith('.css')) for(const [,url] of read(path).matchAll(/url\(["']?([^"')]+)["']?\)/g)){
    assert(statSync(resolve(root,dirname(path),url)).isFile(),url);
  }
}
// Confirm both downloadable companion archives exist and are non-empty.
for(const kit of ['Orbit-V5-Field-Kit.zip','QueueWise-Level-6.zip'])
  assert(statSync(resolve(root,'assets/downloads',kit)).size>0);
// Fail unless index.html is already synced or caller passed --write to update it.
if (original!==html) {
  assert(process.argv.includes('--write'),'Run node tools/check.mjs --write to update index.html');
  writeFileSync(resolve(root,'index.html'),html);
}
console.log('Verified', counts, 'Projects', Object.keys(PROJECTS).length);