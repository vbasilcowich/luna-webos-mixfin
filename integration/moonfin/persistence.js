// MPL-2.0. Keep the Alpha 1 keys readable across in-place updates.
const objects = ['settings', 'setupWizard', 'jellyfin_servers'];
const ids = ['_deviceId', 'jellyfin_active_server', 'jellyfin_active_user'];
const marker = (key) => 'pending.' + key;
const valid = (key, value) =>
    objects.includes(key)
        ? value !== null && typeof value === 'object' && !Array.isArray(value)
        : typeof value === 'string' && value.length > 0;

export function snapshot(value) {
    return JSON.parse(
        JSON.stringify(value, (name, field) =>
            /^(?:pw|passwd|(?:current|new|user)?_?password)$/i.test(name) ? undefined : field
        )
    );
}

// DB8 can be absent, denied or empty after an update. A pending local operation
// takes priority over an older DB8 row, including when a user signs out offline.
export function persistentStorage(local, db) {
    const queues = new Map();
    function enqueue(key, action) {
        const previous = queues.get(key) || Promise.resolve();
        const result = previous.then(action, action);
        queues.set(
            key,
            result.then(
                () => {},
                () => {}
            )
        );
        return result;
    }

    async function commit(key, value, row) {
        const ok = value === null ? await db.remove(key) : await db.write(key, value, row);
        if (ok) local.remove(marker(key));
        return ok;
    }

    function stage(key, value) {
        if (value === null) {
            const marked = local.write(marker(key), 'delete');
            return local.remove(key) && marked;
        }
        // Never allow stale data to override the database after a quota failure.
        if (!local.write(key, value)) {
            local.remove(key);
            local.remove(marker(key));
            return false;
        }
        return local.write(marker(key), 'save');
    }

    function save(key, value) {
        if (value !== null && !valid(key, value)) return Promise.resolve(false);
        const copy = snapshot(value);
        return enqueue(key, async () => {
            const staged = stage(key, copy);
            return (await commit(key, copy)) || staged;
        });
    }

    function read(key) {
        return enqueue(key, async () => {
            const pending = local.read(marker(key));
            if (pending === 'delete') {
                local.remove(key);
                await commit(key, null);
                return null;
            }
            const backup = local.read(key);
            const row = await db.find(key);
            const useDB = pending !== 'save' && valid(key, row?.value);
            const source = useDB ? row.value : backup;
            if (!valid(key, source)) return null;
            const copy = snapshot(source);
            const changed = JSON.stringify(source) !== JSON.stringify(copy);
            if (useDB && !changed) {
                if (!local.write(key, copy)) local.remove(key);
            } else {
                stage(key, copy);
                if (row !== null) await commit(key, copy, row);
            }
            return copy;
        });
    }

    return {
        handles: (key) => objects.includes(key) || ids.includes(key),
        save,
        read,
        drain: () => Promise.all(Array.from(queues.values()))
    };
}
