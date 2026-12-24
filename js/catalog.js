"use strict";
// Keep published chapter IDs and lesson offsets stable for saved progress and deep links.
const DATA = {levels, chapters: []};
const CONTENT = {}, CHECKS = {}, QUIZ = {}, PROJECTS = {};
const INTRO = {}, DEFS = {}, EXTRA = {}, synopsis = {};
for (const id of chapterOrder) {
  const file = chapterFiles.get(id);
  if (!file) throw new Error("Missing chapter " + id);
  const {intro, project, lessons, synopsis: summary, ...meta} = file;
  DATA.chapters.push({...meta, topics: lessons.map(item => item.title)});
  INTRO[id] = intro;
  if (summary) synopsis[id] = summary;
  if (project) PROJECTS[id] = project;
  lessons.forEach(({title, definition, check, quiz, extra, ...body}, index) => {
    const key = id + ":" + index;
    CONTENT[key] = body;
    DEFS[key] = definition;
    CHECKS[key] = check;
    QUIZ[key] = quiz;
    if (extra) EXTRA[key] = extra;
  });
}
chapterFiles.clear();
