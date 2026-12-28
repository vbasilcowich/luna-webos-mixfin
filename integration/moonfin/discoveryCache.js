// MPL-2.0. Public discovery hints only. These entries never authorize a session.
const key = 'mixfin_discovery_v1';
const lifetime = 7 * 86400000;
function publicAddress(address) {
    try {
        const url = new URL(address);
        if (!/^https?:$/.test(url.protocol) || url.username || url.password || url.search || url.hash) return null;
        if (!/^\/(?:jellyfin\/?)?$/i.test(url.pathname)) return null;
        return url.href.replace(/\/$/, '');
    } catch {
        return null;
    }
}

function entry(server, seenAt) {
    const address = publicAddress(server?.address);
    if (!address || (server.serverType || 'jellyfin') !== 'jellyfin') return null;
    const name =
        typeof server.name === 'string' && !/[:@?&#\x00-\x1f]/.test(server.name)
            ? server.name.trim().slice(0, 100)
            : '';
    return { address, name: name || address, serverType: 'jellyfin', seenAt };
}

function store(entries) {
    try {
        if (entries.length) localStorage.setItem(key, JSON.stringify(entries.slice(0, 8)));
        else localStorage.removeItem(key);
    } catch {
        /* Optional, never block discovery. */
    }
}

export function recentServers(saved = [], now = Date.now()) {
    const seen = new Set(saved.map(publicAddress));
    const entries = [];
    try {
        const items = JSON.parse(localStorage.getItem(key) || '[]');
        if (Array.isArray(items)) {
            for (const item of items) {
                const time = item?.seenAt;
                if (!Number.isFinite(time) || time > now || now - time >= lifetime) continue;
                const hint = entry(item, time);
                if (!hint || seen.has(hint.address)) continue;
                seen.add(hint.address);
                entries.push(hint);
                if (entries.length === 8) break;
            }
        }
    } catch {
        /* Discard malformed entries. */
    }
    store(entries);
    return entries.map((item) => ({ ...item, cached: true }));
}

export function rememberServer(server, now = Date.now()) {
    const hint = entry(server, now);
    if (!hint) return;
    const previous = recentServers([hint.address], now).map(({ cached, ...item }) => item);
    store([hint, ...previous]);
}

export const forgetServer = (address) => recentServers([address]);
export const clearRecentServers = () => store([]);
