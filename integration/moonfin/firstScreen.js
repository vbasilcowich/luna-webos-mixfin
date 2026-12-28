// MPL-2.0. Release the webOS launch artwork only for the current screen.
import { createEffect, createRoot, onCleanup } from 'solid-js';
import { current } from '../app/router.js';
import { shell, shellApp } from '../state/shell/shellState.js';
import { afterDraw } from '../ui/afterDraw.js';
import { whenHomeShown } from '../utils/homeReady.js';

function screenReady(entry, dialog) {
    // Never leave an exit dialog, offline notice or access gate behind the artwork.
    if (dialog) return;
    if (entry.path === '/home') return whenHomeShown();
    // Solid shares this promise with the lazy login, PIN and setup components.
    return entry.route.component.preload?.();
}

export function watchFirstScreen(renderer) {
    createRoot((dispose) => {
        createEffect(() => {
            const entry = current();
            const dialog = shellApp()?.overlay || shell.timesUp || shell.offline || shell.saver;
            if (!dialog && (!entry || entry.path === '/')) return;

            let cancelled = false;
            let cancelDraw;
            onCleanup(() => {
                cancelled = true;
                if (cancelDraw) cancelDraw();
            });
            Promise.resolve(screenReady(entry, dialog))
                .then(() => {
                    if (cancelled) return;
                    cancelDraw = afterDraw(renderer, () => {
                        if (cancelled) return;
                        dispose();
                        window.mixfinStarted();
                    });
                })
                .catch(() => {
                    if (cancelled) return;
                    dispose();
                    window.mixfinStartupFailed();
                });
        });
    });
}
