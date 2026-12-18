/* Home screen — games register themselves; this boots the app */
(function () {
  'use strict';
  // Register order = home screen order
  // games self-register in their own files (loaded after data files)
  window.addEventListener('load', () => {
    if (window.hsHome) window.hsHome();
  });
})();
