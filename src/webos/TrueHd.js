// MPL-2.0. canPlayType is a container hint, never a measurement of HDMI output.
export function probeTrueHd(video) {
    try {
        const answer = video.canPlayType('audio/mp4; codecs="mlpa"');
        if (answer === 'probably' || answer === 'maybe') return answer;
    } catch {
        /* Older engines can reject the MIME type. */
    }
    return 'unknown';
}

const isTrueHd = (codec) => /^(truehd|mlp)$/i.test(codec);

// The generic Direct Play overrides replace whole profile lists. Keep the webOS
// opt-in scoped to native progressive video even after those replacements.
export function restrictTrueHd(profile, backend, setting) {
    for (const list of ['DirectPlayProfiles', 'DirectStreamProfiles', 'TranscodingProfiles']) {
        for (const entry of profile[list] || []) {
            if (!entry.AudioCodec) continue;
            const codecs = entry.AudioCodec.split(',');
            if (!codecs.some(isTrueHd)) continue;
            const progressive =
                list !== 'TranscodingProfiles' &&
                entry.Type === 'Video' &&
                !/\b(hls|m3u8)\b/i.test(entry.Container) &&
                entry.Protocol !== 'hls';
            if (progressive && backend === 'webos' && setting === 'enable') continue;
            entry.AudioCodec = codecs.filter((codec) => !isTrueHd(codec)).join(',');
        }
    }
}

// Only include fields useful for comparing client decisions with Jellyfin.
// The media URL can contain authorization and is never part of this report.
export function audioDecision(source, index, method, backend, setting) {
    const streams = (source.MediaStreams || []).filter((stream) => stream.Type === 'Audio');
    const chosen =
        streams.find((s) => s.Index === Number(index ?? source.DefaultAudioStreamIndex)) ||
        streams.find((s) => s.IsDefault) ||
        streams[0];
    const query = (name) => {
        const value = new RegExp('[?&]' + name + '=([^&#]*)', 'i').exec(source.TranscodingUrl || '')?.[1];
        try {
            return decodeURIComponent(value || '');
        } catch {
            return '';
        }
    };
    const reported = source.TranscodingInfo;
    const reasons = reported?.TranscodeReasons || source.TranscodingReasons || query('TranscodeReasons');
    const field = (value) => (/^[\w.,-]{1,160}$/.test(String(value || '')) ? String(value) : 'unknown');
    return {
        method,
        backend,
        trueHdSetting: setting,
        input: field(chosen?.Codec),
        channels: chosen?.Channels,
        index: chosen?.Index,
        container: field(source.Container),
        serverAudio: method === 'DirectPlay' ? 'original' : field(reported?.AudioCodec),
        requestedCodecs: method === 'DirectPlay' ? 'none' : field(query('AudioCodec')),
        reasons: method === 'DirectPlay' ? 'none' : field(reasons)
    };
}
