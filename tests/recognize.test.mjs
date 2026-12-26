import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createServer } from 'vite';

test('локальний маршрут і перевірка розпізнавання', async () => {
  const server = await createServer({ optimizeDeps: { noDiscovery: true, include: [] }, server: { host: '127.0.0.1', port: 0 } });
  try {
    await server.listen();
    const address = server.httpServer.address();
    assert.ok(address && typeof address !== 'string');
    const base = 'http://127.0.0.1:' + address.port;

    assert.equal((await fetch(base + '/app/scan')).status, 200);
    assert.equal((await fetch(base + '/api/recognize')).status, 405);
    assert.equal((await fetch(base + '/api/recognize', {
      method: 'POST', body: JSON.stringify({ image: 'invalid' }),
    })).status, 400);

    const { default: Scan } = await server.ssrLoadModule('/src/pages/Scan.tsx');
    const { createElement } = await import('react');
    const { renderToString } = await import('react-dom/server');
    const { StaticRouter } = await import('react-router-dom/server.js');
    const markup = renderToString(createElement(StaticRouter, { location: '/app/scan' }, createElement(Scan)));
    assert.match(markup, /Сфотографуй іграшку/);
    assert.match(markup, /disabled=""/);
    const { recognizeRequest } = await server.ssrLoadModule('/api/recognize.ts');
    const image = 'data:image/png;base64,YQ==';
    const request = () => new Request(base + '/api/recognize', {
      method: 'POST', body: JSON.stringify({ image }),
    });
    const missing = await recognizeRequest(request(), undefined);
    assert.equal(missing.status, 503);
    assert.equal((await missing.json()).error, 'api_key_missing');

    const originalFetch = globalThis.fetch;
    try {
      let content = JSON.stringify({
        name: 'Ведмедик', type: 'плюшевий ведмідь', color: 'коричневий',
        traits: ['добрий', 'сміливий'], confidence: 0.9,
      });
      globalThis.fetch = async () => Response.json({ choices: [{ message: { content } }] });
      assert.equal((await (await recognizeRequest(request(), 'test-key')).json()).name, 'Ведмедик');
      content = JSON.stringify({ error: 'not_a_toy' });
      assert.equal((await (await recognizeRequest(request(), 'test-key')).json()).error, 'not_a_toy');
      content = '{';
      assert.equal((await recognizeRequest(request(), 'test-key')).status, 502);
    } finally {
      globalThis.fetch = originalFetch;
    }
  } finally {
    await server.close();
  }
});
