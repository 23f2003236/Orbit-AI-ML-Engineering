"use strict";
// Keep published chapter IDs and lesson offsets stable for saved progress and deep links.
// Top-level lookup maps populated from every registered chapter script.
const DATA = {levels, chapters: []};
const CONTENT = {}, CHECKS = {}, QUIZ = {}, PROJECTS = {};
const INTRO = {}, DEFS = {}, EXTRA = {}, synopsis = {};
// Iterate in canonical chapterOrder so chapter numbering stays deterministic.
for (const id of chapterOrder) {
  const file = chapterFiles.get(id);
  if (!file) throw new Error("Missing chapter " + id);
  // Split chapter-level metadata from per-lesson payloads.
  const {intro, project, lessons, synopsis: summary, ...meta} = file;
  DATA.chapters.push({...meta, topics: lessons.map(item => item.title)});
  // Register optional intro, synopsis card blurb, and level capstone project.
  INTRO[id] = intro;
  if (summary) synopsis[id] = summary;
  if (project) PROJECTS[id] = project;
  // Index each lesson by 'chapterId:index' so localStorage keys stay compact and stable.
  lessons.forEach(({title, definition, check, quiz, extra, ...body}, index) => {
    const key = id + ":" + index;
    CONTENT[key] = body;
    DEFS[key] = definition;
    CHECKS[key] = check;
    QUIZ[key] = quiz;
    // Attach optional transfer/extra metadata when present on a lesson.
    if (extra) EXTRA[key] = extra;
  });
}
// Free temporary script-registration map once all chapters are indexed.
chapterFiles.clear();
