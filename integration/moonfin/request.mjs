// MPL-2.0. Only Jellyfin identifiers and playback selections can cross into the route.
const itemId = /^[a-zA-Z0-9_-]{1,128}$/;
const index = (value, min) => {
    if (value == null || value === '' || !/^-?\d+$/.test(String(value))) return undefined;
    const n = Number(value);
    return Number.isSafeInteger(n) && n >= min ? n : undefined;
};

export function playbackRequest(props) {
    // Litefin handles its own intros. A Moonfin cinema queue starts with the prerolls.
    const queue = Array.isArray(props.queue) ? props.queue.slice(index(props.prerolls, 0) || 0) : [];
    const id = props.prerolls > 0 ? queue[0] : props.id;
    if (typeof id !== 'string' || !itemId.test(id)) throw new Error('Invalid item');
    const ticks = index(props.startPositionTicks, 0);
    const resume = props.resume !== false && ticks !== 0;
    return {
        path: '/player/' + id + '/' + resume + '?fromBrowse=true' + (resume && ticks ? '&startPositionTicks=' + ticks : ''),
        audio: index(props.audioStreamIndex, 0),
        subtitle: index(props.subtitleStreamIndex, -1),
        source: typeof props.mediaSourceId === 'string' && itemId.test(props.mediaSourceId) ? props.mediaSourceId : undefined,
        transcode: props.forceTranscode === true,
        bitrate: index(props.forceBitrate, 1),
        queue: queue.filter(q => typeof q === 'string' && itemId.test(q) && q !== id)
    };
}

export function sessionFor(current, tags, saved) {
    // Resolve alternate library accounts only against saved credentials. A server response
    // must never be able to redirect a token to a URL supplied on an item.
    let account = current;
    if (tags && tags._serverUrl && (tags._serverUrl !== current.url || tags._serverUserId !== current.userId)) {
        account = saved.find(s => s.url === tags._serverUrl && s.serverId === tags._serverId &&
            s.userId === tags._serverUserId && s.accessToken && s.accessToken === tags._serverAccessToken);
    }
    if (!account || account.serverType !== 'jellyfin' || !account.accessToken || !account.userId ||
        !/^https?:\/\//i.test(account.url)) throw new Error('Jellyfin session required');
    const url = new URL(account.url);
    if (url.username || url.password || url.search || url.hash) throw new Error('Invalid server');
    const { userId, accessToken } = account;
    const server = account.url.replace(/\/+$/, '');
    return {
        'litefin:serverUrl': server,
        'litefin:activeUserId': userId,
        'litefin:serverSessions': JSON.stringify({ [server]: [{ userId, accessToken, userName: account.username || '' }] })
    };
}
