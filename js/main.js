"use strict";
// Bootstrap the home grid, study shelf controls, progress sync, search index, and sky motion.
buildHome();$('.studyShelf').innerHTML=hubNav();syncStudy();buildIdx();initSky();
// Re-run the hash router whenever the browser URL fragment changes.
window.addEventListener('hashchange', route);
// Render the initial view from the current URL hash on startup.
route();
