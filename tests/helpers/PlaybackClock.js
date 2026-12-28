// MPL-2.0. In Node there is no animation frame. Drive the real stop() fallback
// without running unrelated seek, retry or stall timers to completion.
export function stopWithMockClock(t, player) {
    const stopped = player.stop();
    t.mock.timers.tick(32);
    return stopped;
}
