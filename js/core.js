"use strict";
var $ = function(s,r){ return (r||document).querySelector(s); };
var $$ = function(s,r){ return Array.prototype.slice.call((r||document).querySelectorAll(s)); };
var esc = function(s){ return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;'); };
var byId = function(id){ for(var i=0;i<DATA.chapters.length;i++){ if(DATA.chapters[i].id===id) return DATA.chapters[i]; } return null; };
var lvOf = function(c){ for(var i=0;i<DATA.levels.length;i++){ if(DATA.levels[i].id===c.level) return DATA.levels[i]; } return DATA.levels[0]; };
var pad2 = function(n){ return String(n).length<2 ? '0'+n : String(n); };
var chNum = function(c){ return pad2(DATA.chapters.indexOf(c)+1); };

var TOTAL_CH = DATA.chapters.length;
var TOTAL_TP = DATA.chapters.reduce(function(a,c){ return a + c.topics.length; }, 0);
var TOKEN = 0;

const ready=Object.keys(CONTENT), chapters=DATA.chapters;
const dbKey='ai-book/v3/'+location.pathname;
let state={done:{},saved:{},wrong:{},last:''}, persist=true;
try {
  const db=JSON.parse(localStorage.getItem(dbKey)||'null');
  if(db && db.done && db.saved && db.wrong) state=db;
} catch(e){persist=false}
function saveState(){
  try { localStorage.setItem(dbKey,JSON.stringify(state)); }catch(e){persist=false}
  syncStudy();
}
function topicName(k){
  const [id,i]=k.split(':');
  return byId(id).topics[+i];
}
function labkey(id){return id+':'+(byId(id).topics.length-1)}
function visit(k){
  const [id,i]=k.split(':');closeReader();openTopic(id,+i);
}
