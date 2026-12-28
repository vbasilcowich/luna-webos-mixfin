// MPL-2.0. Only the initial profile restore shares reads. All persistence,
// pending sign-outs, password filtering and DB8 conflict handling stay in durable.
export function startupReads(durable) {
    const reads = new Map();
    let open = false;
    let timer;

    function finish() {
        open = false;
        clearTimeout(timer);
        reads.clear();
    }

    function fetchOnce(key) {
        if (reads.has(key)) return reads.get(key);
        const pending = durable.read(key);
        reads.set(key, pending);
        pending.catch(() => {
            if (reads.get(key) === pending) reads.delete(key);
        });
        return pending;
    }

    return {
        start() {
            if (open) return;
            open = true;
            // Also expire on launches that end at the login or PIN prompt.
            timer = setTimeout(finish, 8000);
            // These are independent. Wait for DB8 initialization and any reset first.
            for (const key of [
                'settings',
                '_deviceId',
                'jellyfin_servers',
                'jellyfin_active_server',
                'jellyfin_active_user',
                'setupWizard'
            ]) {
                fetchOnce(key);
            }
        },
        async read(key) {
            if (!open) return durable.read(key);
            // The wizard still checks the current account after sign-in and PIN.
            // Only the stored answers are read ahead, like the other profile keys.
            const pending = fetchOnce(key);
            if (key === 'setupWizard') finish();
            const value = await pending;
            // Consumers can edit the server map before saving it. Never share a mutable object.
            return value && typeof value === 'object' ? JSON.parse(JSON.stringify(value)) : value;
        },
        save(key, value) {
            reads.delete(key);
            return durable.save(key, value);
        },
        finish
    };
}
