// MPL-2.0. Remember one Down press while the featured bar has no selectable row.
const cancelEvents = ['keydown', 'pointerdown', 'mousedown', 'wheel', 'blur', 'visibilitychange'];
const lifetime = 2500;

export function homeDown({ selection, ready, move }, events = window) {
    let pending = null;

    function cancel() {
        if (!pending) return;
        clearTimeout(pending.timer);
        pending = null;
        for (const type of cancelEvents) events.removeEventListener(type, cancel, true);
    }

    function press() {
        cancel();
        const from = selection();
        if (!from) return;
        if (ready()) return move();
        pending = { from, expires: Date.now() + lifetime, timer: setTimeout(cancel, lifetime) };
        for (const type of cancelEvents) events.addEventListener(type, cancel, true);
    }

    function rowsChanged() {
        if (!pending || !ready() || pending.scheduled) return;
        // Let Solid mount the rows and settle any focus change from this update.
        const request = pending;
        request.scheduled = true;
        Promise.resolve().then(() => {
            if (pending !== request) return;
            cancel();
            if (Date.now() < request.expires && selection() === request.from && ready()) move();
        });
    }

    return { press, rowsChanged, cancel };
}
