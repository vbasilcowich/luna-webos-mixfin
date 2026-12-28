// MPL-2.0. Exercise the pending move independently of the TV renderer.
import test from 'node:test';
import assert from 'node:assert/strict';
import { homeDown } from '../integration/moonfin/homeDown.js';

function setup(t) {
    t.mock.timers.enable({ apis: ['setTimeout', 'Date'] });
    const target = new EventTarget();
    const state = { selection: {}, ready: false, moves: 0 };
    const handler = homeDown(
        {
            selection: () => state.selection,
            ready: () => state.ready,
            move: () => state.moves++
        },
        target
    );
    return { ...handler, state, target };
}

test('Home moves immediately when content is available and ignores Down outside the bar', (t) => {
    const { state, press, rowsChanged } = setup(t);
    state.ready = true;
    press();
    rowsChanged();
    assert.equal(state.moves, 1);
    state.selection = null;
    press();
    assert.equal(state.moves, 1);
});

test('one Down survives empty rows and moves once after the first real row mounts', async (t) => {
    const { state, press, rowsChanged } = setup(t);
    press();
    rowsChanged();
    t.mock.timers.tick(1300);
    state.ready = true;
    rowsChanged();
    rowsChanged();
    assert.equal(state.moves, 0);
    await Promise.resolve();
    rowsChanged();
    await Promise.resolve();
    assert.equal(state.moves, 1);
});

test('repeated Down while waiting cannot queue several jumps', async (t) => {
    const { state, press, rowsChanged } = setup(t);
    press();
    press();
    state.ready = true;
    rowsChanged();
    press();
    await Promise.resolve();
    assert.equal(state.moves, 1);
});

test('a late row cannot steal focus after another action or a background transition', async (t) => {
    const { state, press, rowsChanged, target } = setup(t);
    for (const type of ['keydown', 'pointerdown', 'mousedown', 'wheel', 'blur', 'visibilitychange']) {
        state.ready = false;
        press();
        state.ready = true;
        rowsChanged();
        target.dispatchEvent(new Event(type));
        await Promise.resolve();
        assert.equal(state.moves, 0, type);
    }
});

test('stale selection, timeout and disposal discard a pending Down', async (t) => {
    const { state, press, rowsChanged, cancel } = setup(t);
    for (const action of [() => (state.selection = {}), () => t.mock.timers.tick(2500), cancel]) {
        state.ready = false;
        press();
        action();
        state.ready = true;
        rowsChanged();
        await Promise.resolve();
        assert.equal(state.moves, 0);
    }
});
