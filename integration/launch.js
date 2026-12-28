// MPL-2.0. A broken or unavailable WebGL context must not strand the remote.
(function () {
    // Absolute resource URLs keep the frame's speculative loader in the app root.
    var root = new URL('../', document.baseURI).href;
    window.mixfinPlayerDocument = window.mixfinPlayerDocument
        .replace('<base href="../">', '<base href="' + root + '">')
        .replace(/(src|href)="(css|js|assets)\//g, '$1="' + root + '$2/');
    var started = false;
    function classic() {
        location.replace('../index.html');
    }
    function choose(event) {
        if (!started && (event.keyCode === 403 || event.keyCode === 82)) classic();
    }
    var timeout = setTimeout(classic, 45000);
    window.addEventListener('keydown', choose, true);
    window.mixfinStarted = function () {
        var welcome = document.getElementById('mixfin-welcome');
        if (welcome) welcome.remove();
        started = true;
        clearTimeout(timeout);
        window.removeEventListener('keydown', choose, true);
    };
    window.mixfinFallback = classic;
    window.__moonfinBundle = 'legacy';
})();
