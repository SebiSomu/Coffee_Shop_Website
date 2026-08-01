"use strict";
// Displays a warning banner if the site is opened via file:// instead of a real server.
document.addEventListener("DOMContentLoaded", function () {
    if (window.location.protocol === 'file:') {
        const corsWarning = document.createElement('div');
        corsWarning.style.cssText = 'position:fixed; top:0; left:0; width:100%; background:#ff4444; color:white; text-align:center; padding:10px; z-index:9999; font-weight:bold; font-family:sans-serif;';
        corsWarning.innerHTML = 'CORS Error: Please open this site via http://localhost/ (XAMPP) instead of opening the file directly.';
        document.body.prepend(corsWarning);
    }
});
//# sourceMappingURL=cors-warning.js.map