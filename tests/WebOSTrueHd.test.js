// MPL-2.0
import assert from 'node:assert/strict';
import test from 'node:test';
import { audioDecision, probeTrueHd, restrictTrueHd } from '../src/webos/TrueHd.js';

test('report separates server evidence from URL candidates and omits credentials', () => {
    const source = {
        Container: 'mkv',
        MediaStreams: [
            { Type: 'Audio', Index: 0, Codec: 'truehd', Channels: 8 },
            { Type: 'Audio', Index: 2, Codec: 'ac3', Channels: 6, IsDefault: true }
        ],
        TranscodingUrl:
            '/private/master.m3u8?api_key=synthetic&AudioCodec=ac3%2Caac&TranscodeReasons=AudioCodecNotSupported%2CAudioChannelsNotSupported'
    };
    const decision = audioDecision(source, 0, 'Transcode', 'webos', 'auto');
    assert.equal(decision.input, 'truehd');
    assert.equal(decision.channels, 8);
    assert.equal(decision.serverAudio, 'unknown');
    assert.equal(decision.requestedCodecs, 'ac3,aac');
    assert.equal(decision.reasons, 'AudioCodecNotSupported,AudioChannelsNotSupported');
    assert.doesNotMatch(JSON.stringify(decision), /synthetic|private|api_key/);
    source.TranscodingInfo = { AudioCodec: 'ac3' };
    assert.equal(audioDecision(source, 0, 'Transcode', 'webos', 'auto').serverAudio, 'ac3');
    assert.equal(audioDecision(source, 0, 'DirectPlay', 'webos', 'auto').serverAudio, 'original');
});

test('probe failure and explicit override never leak TrueHD to HLS or HTML5', () => {
    assert.equal(
        probeTrueHd({
            canPlayType() {
                throw new Error();
            }
        }),
        'unknown'
    );
    for (const backend of ['html5', 'webos']) {
        const profile = {
            DirectPlayProfiles: ['mkv', 'hls'].map((Container) => ({
                Type: 'Video',
                Container,
                AudioCodec: 'truehd,mlp,ac3,eac3,dts,dtshd,flac,aac'
            }))
        };
        restrictTrueHd(profile, backend, 'enable');
        const [raw, hls] = profile.DirectPlayProfiles;
        assert.equal(raw.AudioCodec.includes('truehd'), backend === 'webos');
        assert.equal(hls.AudioCodec, 'ac3,eac3,dts,dtshd,flac,aac');
    }
});
