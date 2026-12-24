"use strict";
buildHome();$('.studyShelf').innerHTML=hubNav();syncStudy();buildIdx();initSky();
window.addEventListener('hashchange', route);
route();
