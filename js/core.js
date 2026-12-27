"use strict";
// Lightweight DOM query helpers scoped to the whole document or an optional root node.
var $ = function(s,r){ return (r||document).querySelector(s); };
var $$ = function(s,r){ return Array.prototype.slice.call((r||document).querySelectorAll(s)); };
// Escape HTML special characters before interpolating untrusted or code text into templates.
var esc = function(s){ return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;'); };
// Look up a chapter metadata object by its string ID.
var byId = function(id){ for(var i=0;i<DATA.chapters.length;i++){ if(DATA.chapters[i].id===id) return DATA.chapters[i]; } return null; };
// Resolve the parent level metadata for a chapter, defaulting to Level 0 if unmatched.
var lvOf = function(c){ for(var i=0;i<DATA.levels.length;i++){ if(DATA.levels[i].id===c.level) return DATA.levels[i]; } return DATA.levels[0]; };
// Zero-pad single-digit numbers for consistent lesson/chapter badges.
var pad2 = function(n){ return String(n).length<2 ? '0'+n : String(n); };
// Compute the 1-based display number of a chapter across the full book.
var chNum = function(c){ return pad2(DATA.chapters.indexOf(c)+1); };

// Global curriculum totals and race-guard token for route transitions.
var TOTAL_CH = DATA.chapters.length;
var TOTAL_TP = DATA.chapters.reduce(function(a,c){ return a + c.topics.length; }, 0);
var TOKEN = 0;

// Cached list of all published lesson keys ('chapterId:index') and chapter descriptors.
const ready=Object.keys(CONTENT), chapters=DATA.chapters;
// Persist learner state to localStorage (gracefully degrading when storage is unavailable) and sync UI.
function saveState(){
  try { localStorage.setItem(dbKey,JSON.stringify(state)); }catch(e){persist=false}
  syncStudy();
}
// Return the human-readable lesson title for a 'chapter:index' key.
function topicName(k){
  const [id,i]=k.split(':');
  return byId(id).topics[+i];
}
// Resolve the final lesson key in a chapter, which always holds the worked chapter lab.
function labkey(id){return id+':'+(byId(id).topics.length-1)}
// Close any open modal dialog and navigate directly to a 'chapter:index' lesson.
function visit(k){
  const [id,i]=k.split(':');closeReader();openTopic(id,+i);
}
