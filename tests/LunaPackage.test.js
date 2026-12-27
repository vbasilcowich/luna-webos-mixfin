import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (file) => readFileSync(new URL('../' + file, import.meta.url), 'utf8');

test('Luna CX owns a distinct webOS application and service namespace', () => {
    const app = JSON.parse(read('appinfo.json'));
    const service = JSON.parse(read('services/services.json'));
    assert.equal(app.id, 'io.github.vbasilcowich.luna');
    assert.equal(app.disableBackHistoryAPI, true);
    assert.equal(service.id, app.id + '.service');
    assert.equal(service.services[0].name, service.id);
    assert.equal(JSON.parse(read('services/package.json')).name, service.id);
    for (const file of ['src/api/ApiClient.js', 'src/index.js']) {
        assert.ok(read(file).includes('luna://' + service.id));
        assert.ok(!read(file).includes('luna://org.litefin.app'));
    }
    assert.ok(read('src/webos/WebOSAdapter.js').includes(app.id + '-playback-keepalive'));
    assert.ok(read('NOTICE.txt').includes('Moonfin'));
});
