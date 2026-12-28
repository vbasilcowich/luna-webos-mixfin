// MPL-2.0
import assert from 'node:assert/strict';
import test from 'node:test';
import { playbackRequest, sessionFor } from '../integration/moonfin/request.mjs';

test('Mixfin passes ticks, source, queue, zero audio and explicit subtitles off', () => {
    const start = playbackRequest({
        id: 'm1',
        startPositionTicks: 150000000,
        queue: ['m1', 'e2', 'e3'],
        audioStreamIndex: 0,
        subtitleStreamIndex: -1,
        mediaSourceId: 'v-2'
    });
    assert.equal(start.path, '/player/m1/true?fromBrowse=true&startPositionTicks=150000000');
    assert.deepEqual([start.source, start.audio, start.subtitle], ['v-2', 0, -1]);
    assert.deepEqual(start.queue, ['e2', 'e3']);
});

test('Mixfin keeps explicit restart and absent selections distinct', () => {
    const start = playbackRequest({ id: 'movie', resume: false, startPositionTicks: 40000 });
    assert.equal(start.path, '/player/movie/false?fromBrowse=true');
    assert.equal(start.audio, undefined);
    assert.equal(start.subtitle, undefined);
    assert.equal(start.transcode, false);
    assert.equal(playbackRequest({ id: 'movie', forceTranscode: true, forceBitrate: 5000000 }).bitrate, 5000000);
});

test('Mixfin uses the feature after cinema prerolls and rejects route fragments', () => {
    const start = playbackRequest({ id: 'intro', prerolls: 1, queue: ['intro', 'movie', 'next'] });
    assert.match(start.path, /^\/player\/movie\//);
    assert.deepEqual(start.queue, ['next']);
    for (const id of ['/details', '?foo', 'video#42', '', undefined]) assert.throws(() => playbackRequest({ id }));
});

test('only an authenticated saved account can supply an alternate Jellyfin session', () => {
    const active = { url: 'https://one.test/base/', userId: 'a', serverType: 'jellyfin', accessToken: 'one' };
    const alt = { ...active, url: 'https://two.test', userId: 'b', accessToken: 'two', serverId: 'local' };
    const tags = { _serverUrl: alt.url, _serverUserId: 'b', _serverId: 'local', _serverAccessToken: 'two' };
    assert.equal(sessionFor(active)['litefin:serverUrl'], 'https://one.test/base');
    assert.equal(sessionFor(active, tags, [alt])['litefin:activeUserId'], 'b');
    assert.throws(() => sessionFor(active, tags, []));
    assert.throws(() => sessionFor(active, { ...tags, _serverUrl: 'https://different.test' }, [alt]));
    assert.throws(() => sessionFor({ ...active, serverType: 'plex' }));
});
