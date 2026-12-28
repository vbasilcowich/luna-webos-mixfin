// MPL-2.0. Both webOS entry points use the same interface and player.
/* eslint-disable no-var -- This inline loader must parse as ES5 before the polyfills load. */
(function () {
    var started = false;
    var lostDisplay = false;
    var failure;
    window.__moonfinBundle = 'legacy';

    function retry(event) {
        if (!failure || event.keyCode !== 13) return;
        event.preventDefault();
        event.stopImmediatePropagation();
        location.reload();
    }

    // SolidTV stops its draw loop on context loss. A subsequent route change
    // can still report Home ready even though that canvas cannot draw it.
    function displayLost(event) {
        if (started || event.target !== document.querySelector('#app canvas')) return;
        lostDisplay = true;
        window.mixfinStartupFailed();
    }

    // Only an actual startup failure gets a retry. Slow launches keep loading.
    window.mixfinStartupFailed = function () {
        if (started || failure) return;
        var welcome = document.getElementById('mixfin-welcome');
        if (welcome) welcome.setAttribute('data-error', '');
        failure = document.createElement('div');
        failure.setAttribute('role', 'alert');
        failure.style.cssText =
            'position:fixed;bottom:15%;width:100%;text-align:center;z-index:2;color:white;font:32px sans-serif';
        failure.textContent = /^es/i.test(navigator.language)
            ? 'Mixfin no ha podido iniciarse. Pulsa OK para reintentar.'
            : 'Mixfin could not start. Press OK to retry.';
        document.body.appendChild(failure);
    };

    window.mixfinStarted = function () {
        if (lostDisplay) return;
        started = true;
        window.removeEventListener('webglcontextlost', displayLost, true);
        var welcome = document.getElementById('mixfin-welcome');
        if (welcome) welcome.remove();
        if (failure) failure.remove();
        window.removeEventListener('keydown', retry, true);
    };

    // Reserve OK for an explicit failure before the canvas installs its own keys.
    window.addEventListener('keydown', retry, true);
    window.addEventListener('webglcontextlost', displayLost, true);

    window.mixfinLoad = function () {
        try {
            // Absolute resource URLs keep the frame's speculative loader in the app root.
            var root = new URL('../', document.baseURI).href;
            window.mixfinPlayerDocument = window.mixfinPlayerDocument
                .replace('<base href="../">', '<base href="' + root + '">')
                .replace(/(src|href)="(css|js|assets)\//g, '$1="' + root + '$2/');
            var entry = document.getElementById('vite-legacy-entry').getAttribute('data-src');
            window.System.import(entry).catch(window.mixfinStartupFailed);
        } catch (error) {
            window.mixfinStartupFailed();
        }
    };
})();
