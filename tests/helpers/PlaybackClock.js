import assert from 'node:assert/strict';
import test from 'node:test';

// MPL-2.0. In Node there is no animation frame. Drive the real stop() fallback
// without running unrelated seek, retry or stall timers to completion.
export function stopWithMockClock(t, player) {
    const stopped = player.stop();
    t.mock.timers.tick(32);
    return stopped;
}

// A new play() can arrive during the compositor yield in stop(). Exercise
// both the hidden-tab timeout and a visible frame with a new audio graph.
export function registerStopRaceTests(name, createPlayer, playAndStart, movie, track, AudioContext) {
    test(name + ': a late stop timeout preserves the next video session', async (t) => {
        t.mock.timers.enable({ apis: ['setTimeout'] });
        const { player } = createPlayer();
        await playAndStart(player, movie);
        const stopping = player.stop();
        const next = { ...movie, url: 'http://srv/Videos/b/stream.mkv' };
        await playAndStart(player, next);
        t.mock.timers.tick(32);
        await stopping;

        assert.equal(player._currentPlayOptions, next);
        assert.equal(player._currentSrc, next.url);
        assert.equal(player._videoElement.paused, false);
        await stopWithMockClock(t, player);
        assert.equal(player._currentPlayOptions, null);
    });

    test(name + ': a movie starting during stop gets a fresh element after normalized audio', async (t) => {
        t.mock.timers.enable({ apis: ['setTimeout'] });
        window.AudioContext = AudioContext;
        t.after(() => {
            delete window.AudioContext;
        });
        const { player } = createPlayer();
        await playAndStart(player, track(-6));
        const old = player._videoElement;
        assert.ok(player._audioGraph);
        const stopping = player.stop();
        await playAndStart(player, movie);
        const active = player._videoElement;
        t.mock.timers.tick(32);
        await stopping;

        assert.notEqual(active, old);
        assert.equal(player._videoElement, active);
        assert.equal(player._audioGraph, null);
        assert.equal(active.paused, false);
        await stopWithMockClock(t, player);
    });

    test(name + ': a late stop frame leaves the next media element attached', async (t) => {
        t.mock.timers.enable({ apis: ['setTimeout'] });
        let paint;
        globalThis.requestAnimationFrame = (callback) => {
            paint = callback;
        };
        window.AudioContext = AudioContext;
        t.after(() => {
            delete globalThis.requestAnimationFrame;
            delete window.AudioContext;
        });
        const { player, container } = createPlayer();
        await playAndStart(player, movie);
        const stopping = player.stop();
        await playAndStart(player, track(-6));
        const active = player._videoElement;
        assert.ok(player._audioGraph);
        paint();
        await stopping;
        t.mock.timers.tick(32);

        assert.ok(container.children.includes(active));
        assert.equal(player._videoElement, active);
        assert.equal(player._audioGraph.element, active);
        await stopWithMockClock(t, player);
        assert.equal(player._audioGraph, null);
    });
}
